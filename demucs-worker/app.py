"""Music in Style: Demucs separation worker.

Runs the open-source Demucs model on the CPU and returns one AAC (.m4a) file per instrument.
Default model: htdemucs_6s, six stems (vocals, drums, bass, guitar, piano, other).

Memory: the song is decoded once, then separated in blocks of BLOCK_SECONDS with a few seconds
of context on each side, and every block is written straight to disk. So memory stays about the
same for a 2-minute song and an 8-minute song (roughly the model plus one block), which lets the
worker run on a 2 GB instance.

API
  GET  /health     no token. {ok, engine, model, stems, readyForSeparation, busy, ...}
  POST /separate   multipart field "audio", header X-Worker-Token. Answers a ZIP with <stem>.m4a.
"""
import asyncio
import hmac
import os
import shutil
import subprocess
import tempfile
import threading
import time
import traceback
import zipfile
from pathlib import Path

from fastapi import FastAPI, File, Header, HTTPException, UploadFile
from fastapi.responses import FileResponse
from starlette.background import BackgroundTask

app = FastAPI(title="Music in Style Demucs worker", docs_url=None, redoc_url=None)

WORKER_TOKEN = os.environ.get("DEMUCS_WORKER_TOKEN", "").strip()
MODEL_NAME = os.environ.get("DEMUCS_MODEL", "htdemucs_6s").strip() or "htdemucs_6s"
MAX_BYTES = int(os.environ.get("MAX_UPLOAD_MB", "40")) * 1024 * 1024
MAX_SECONDS = int(os.environ.get("MAX_SECONDS", str(8 * 60)))
BLOCK_SECONDS = float(os.environ.get("BLOCK_SECONDS", "30"))
CONTEXT_SECONDS = float(os.environ.get("CONTEXT_SECONDS", "4"))
AAC_BITRATE = os.environ.get("AAC_BITRATE", "192k")
SR = 44100
ALLOWED_SUFFIXES = {".mp3", ".wav", ".flac", ".m4a", ".ogg", ".oga", ".opus", ".aac", ".mp4", ".m4v", ".mov",
                    ".webm", ".caf", ".aif", ".aiff", ".amr", ".3gp", ".wma"}

STATE = {"model": None, "loading": True, "error": None, "smoke": False, "smoke_seconds": None,
         "busy": False, "last_seconds": None, "last_duration": None, "progress": None}
LOCK = threading.Lock()


def cpus():
    """CPUs this container may really use: TORCH_THREADS, else the cgroup quota, else the affinity mask."""
    env = os.environ.get("TORCH_THREADS", "").strip()
    if env.isdigit() and int(env) > 0:
        return int(env)
    n = len(os.sched_getaffinity(0)) if hasattr(os, "sched_getaffinity") else (os.cpu_count() or 1)
    try:
        quota, period = Path("/sys/fs/cgroup/cpu.max").read_text().split()[:2]
        if quota != "max":
            n = min(n, max(1, round(int(quota) / int(period))))
    except (OSError, ValueError):
        pass
    return max(1, n)


def runtime_installed():
    return all(shutil.which(n) is not None for n in ("ffmpeg", "ffprobe"))


def load_model():
    """Load the model once, then separate a few seconds of test sound to prove the whole path works."""
    try:
        import numpy as np
        import torch
        from demucs.pretrained import get_model
        torch.set_num_threads(cpus())
        torch.set_num_interop_threads(1)
        model = get_model(MODEL_NAME)
        model.eval()
        STATE["model"] = model
        t = time.time()
        rng = np.random.default_rng(0)
        test = (rng.standard_normal((2, SR * 12)) * 0.1).astype(np.float32)
        out = separate_array(model, test)
        if out.shape[0] != len(model.sources) or not np.isfinite(out).all():
            raise RuntimeError("smoke test gave a wrong result")
        STATE["smoke"] = True
        STATE["smoke_seconds"] = round(time.time() - t, 1)
        print(f"Model {MODEL_NAME} ready, sources {model.sources}, smoke test {STATE['smoke_seconds']}s", flush=True)
    except Exception as err:  # keep the process up so /health can say what went wrong
        STATE["error"] = f"{type(err).__name__}: {err}"[:300]
        traceback.print_exc()
    finally:
        STATE["loading"] = False


def model_block(model, x):
    """Separate one block [2, n] (already normalised). Returns [sources, 2, n]."""
    import torch
    from demucs.apply import apply_model
    with torch.no_grad():
        y = apply_model(model, torch.from_numpy(x)[None], shifts=0, split=True, overlap=0.25, progress=False, device="cpu")
    return y[0].numpy()


def separate_array(model, wav):
    """Small helper for the smoke test: whole array at once."""
    import numpy as np  # noqa: F401
    ref = wav.mean(0)
    m, s = float(ref.mean()), float(ref.std()) or 1.0
    return model_block(model, (wav - m) / s) * s + m


def decode(src, raw):
    """Any audio or video file -> raw float32 stereo 44.1 kHz."""
    run = subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-y", "-i", str(src), "-vn", "-ac", "2", "-ar", str(SR),
                          "-f", "f32le", str(raw)], capture_output=True, text=True, timeout=180, check=False)
    if run.returncode != 0 or not raw.exists() or raw.stat().st_size < SR * 8:
        raise HTTPException(415, "Could not read the sound in this file.")


def separate_file(model, raw, out_dir):
    """Block by block: read a block plus context, separate, crop, append to one WAV per stem."""
    import numpy as np
    import soundfile as sf
    data = np.memmap(raw, dtype=np.float32, mode="r")
    n = data.shape[0] // 2
    wav = data[: n * 2].reshape(n, 2)
    # Same normalisation as demucs itself, over the whole song.
    mono = wav.mean(1)
    m, s = float(mono.mean()), float(mono.std()) or 1.0
    names = list(model.sources)
    writers = [sf.SoundFile(out_dir / f"{k}.wav", "w", samplerate=SR, channels=2, subtype="PCM_16") for k in names]
    blk, ctx = int(BLOCK_SECONDS * SR), int(CONTEXT_SECONDS * SR)
    try:
        for a in range(0, n, blk):
            b = min(n, a + blk)
            lo, hi = max(0, a - ctx), min(n, b + ctx)
            x = ((np.asarray(wav[lo:hi], dtype=np.float32).T - m) / s).astype(np.float32)
            y = model_block(model, x) * s + m
            y = y[:, :, a - lo: a - lo + (b - a)]
            for i, w in enumerate(writers):
                w.write(np.clip(y[i].T, -1, 1))
            STATE["progress"] = round(b / n, 3)
    finally:
        for w in writers:
            w.close()
        del data
    return names


def encode(wav, m4a):
    run = subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-y", "-i", str(wav), "-c:a", "aac", "-b:a", AAC_BITRATE,
                          "-movflags", "+faststart", str(m4a)], capture_output=True, text=True, timeout=300, check=False)
    if run.returncode != 0 or not m4a.exists() or m4a.stat().st_size < 1000:
        raise RuntimeError("AAC encoding failed: " + (run.stderr or "")[-300:])


if os.environ.get("MIS_NO_MODEL") != "1":
    threading.Thread(target=load_model, daemon=True).start()
else:
    STATE["loading"] = False


@app.get("/health")
def health():
    model = STATE["model"]
    ready = bool(model is not None and STATE["smoke"] and runtime_installed())
    return {
        "ok": runtime_installed() and STATE["error"] is None,
        "service": "mis-demucs-worker",
        "engine": "demucs",
        "device": "cpu",
        "cpus": cpus(),
        "model": MODEL_NAME,
        "stems": list(model.sources) if model is not None else None,
        "loading": STATE["loading"],
        "error": STATE["error"],
        "readyForSeparation": ready,
        "smokeTest": {"ok": STATE["smoke"], "seconds": STATE["smoke_seconds"], "stemCount": len(model.sources) if model is not None else 0},
        "busy": STATE["busy"],
        "progress": STATE["progress"] if STATE["busy"] else None,
        "last": {"seconds": STATE["last_seconds"], "songSeconds": STATE["last_duration"]},
    }


@app.post("/separate")
async def separate(audio: UploadFile = File(...), x_worker_token: str | None = Header(default=None)):
    if not WORKER_TOKEN:
        await audio.close()
        raise HTTPException(503, "Worker is not configured with an access token.")
    if not x_worker_token or not hmac.compare_digest(x_worker_token, WORKER_TOKEN):
        await audio.close()
        raise HTTPException(401, "Unauthorized.")
    if not runtime_installed():
        await audio.close()
        raise HTTPException(503, "ffmpeg is not installed.")
    if STATE["model"] is None:
        await audio.close()
        raise HTTPException(503, "The model is still loading. Try again in a minute." if STATE["loading"] else "The model could not be loaded.")
    suffix = Path(audio.filename or "").suffix.lower()
    if suffix not in ALLOWED_SUFFIXES:
        await audio.close()
        raise HTTPException(415, "Unsupported file type. Upload an audio or video file of the song.")
    if not LOCK.acquire(blocking=False):
        await audio.close()
        raise HTTPException(429, "Another song is being separated. Try again in a few minutes.")

    tmp = tempfile.mkdtemp(prefix="mis-demucs-")
    root = Path(tmp)
    handed_over = False
    try:
        STATE["busy"], STATE["progress"] = True, 0.0
        source = root / ("input" + suffix)
        size = 0
        with source.open("wb") as out:
            while True:
                chunk = await audio.read(1024 * 1024)
                if not chunk:
                    break
                size += len(chunk)
                if size > MAX_BYTES:
                    raise HTTPException(413, f"The file is larger than {MAX_BYTES // 1048576} MB.")
                out.write(chunk)
        await audio.close()
        if size == 0:
            raise HTTPException(400, "The uploaded file is empty.")

        raw = root / "input.f32"
        await asyncio.to_thread(decode, source, raw)
        source.unlink(missing_ok=True)
        duration = raw.stat().st_size / (SR * 2 * 4)
        if duration > MAX_SECONDS:
            raise HTTPException(413, f"The song must not be longer than {MAX_SECONDS // 60} minutes.")

        t = time.time()
        out_dir = root / "stems"
        out_dir.mkdir()
        names = await asyncio.to_thread(separate_file, STATE["model"], raw, out_dir)
        raw.unlink(missing_ok=True)
        archive = root / "stems.zip"
        with zipfile.ZipFile(archive, "w", compression=zipfile.ZIP_STORED) as zf:
            for k in names:
                wav, m4a = out_dir / f"{k}.wav", out_dir / f"{k}.m4a"
                await asyncio.to_thread(encode, wav, m4a)
                wav.unlink(missing_ok=True)
                zf.write(m4a, arcname=f"{k}.m4a")
        STATE["last_seconds"], STATE["last_duration"] = round(time.time() - t, 1), round(duration, 1)
        print(f"Separated {duration:.0f}s of audio in {STATE['last_seconds']}s", flush=True)
        handed_over = True
        return FileResponse(archive, media_type="application/zip", filename="music-in-style-stems.zip",
                            background=BackgroundTask(shutil.rmtree, tmp, ignore_errors=True))
    except HTTPException:
        raise
    except Exception as err:
        traceback.print_exc()
        raise HTTPException(503, f"Demucs could not separate this song: {type(err).__name__}")
    finally:
        STATE["busy"], STATE["progress"] = False, None
        LOCK.release()
        if not handed_over:
            shutil.rmtree(tmp, ignore_errors=True)
        await audio.close()
