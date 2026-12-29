"""Music in Style on Google Cloud Run: the website and the separation engine at one address.

The page uploads a song to this same server, a GPU separates it with Demucs, and the page fetches the instruments by itself.
Nobody downloads or re-uploads anything. Songs come only from files the user chooses; the server never fetches music from elsewhere.

  POST /api/uploads            raw file body, X-File-Name   -> {uploadId}
  GET  /api/stems/engine                                    -> {ready, model, device}
  POST /api/stems              {uploadId}                   -> 202 {jobId, status}
  GET  /api/stems/{job}                                     -> {status, progress, stems:[{name,url}]}
  GET  /api/stems/{job}/files/{name}                        -> audio/mp4
Everything except /health and the sign-in page needs the access code (ACCESS_CODE), kept in a cookie.
Jobs live in this one instance (max-instances 1) and are deleted after KEEP_MINUTES.
"""
import hashlib
import hmac
import html
import os
import re
import secrets
import shutil
import subprocess
import tempfile
import threading
import time
import traceback
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import unquote

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles

HERE = Path(__file__).parent
SITE = Path(os.environ.get("SITE_DIR", HERE / "site"))
CODE = os.environ.get("ACCESS_CODE", "").strip()
MODEL = os.environ.get("DEMUCS_MODEL", "htdemucs_6s")
MAX_BYTES = 30 * 1024 * 1024      # Cloud Run itself stops at 32 MB
MAX_SECONDS = 8 * 60
MAX_WAITING = 5
KEEP = int(os.environ.get("KEEP_MINUTES", "60")) * 60
SR = 44100
ROOT = Path(tempfile.mkdtemp(prefix="mis-"))
UPLOADS, JOBS = {}, {}
LOCK = threading.Lock()
POOL = ThreadPoolExecutor(1)       # one song at a time on the GPU
ENGINE = {"model": None, "device": None, "error": None}
COOKIE = "mis_key"
KEY = hashlib.sha256(("music-in-style:" + CODE).encode()).hexdigest() if CODE else ""
FAILS = {}

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)


def load_engine():
    if ENGINE["model"] is not None:
        return
    try:
        import torch
        from demucs.pretrained import get_model
        dev = "cuda" if torch.cuda.is_available() else "cpu"
        model = get_model(MODEL)
        model.eval()
        ENGINE.update(model=model, device=dev, error=None)
        print(f"engine ready: {MODEL} on {dev}", flush=True)
    except Exception as e:
        ENGINE["error"] = f"{type(e).__name__}: {e}"[:200]
        traceback.print_exc()


def separate(src: Path, out: Path, tell):
    """File -> one .m4a per instrument, 30 seconds at a time with context on both sides, so memory stays small."""
    import numpy as np
    import torch
    from demucs.apply import apply_model
    raw = out / "in.f32"
    r = subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-y", "-i", str(src), "-vn", "-ac", "2", "-ar", str(SR),
                        "-t", str(MAX_SECONDS + 5), "-f", "f32le", str(raw)], capture_output=True, text=True, timeout=180)
    if r.returncode or not raw.exists() or raw.stat().st_size < SR * 8:
        raise ValueError("unreadable")
    wav = np.fromfile(raw, dtype=np.float32).reshape(-1, 2)
    raw.unlink()
    if len(wav) > MAX_SECONDS * SR:
        raise ValueError("long")
    mono = wav.mean(1)
    mean, std = float(mono.mean()), float(mono.std()) or 1.0
    model, dev = ENGINE["model"], ENGINE["device"]
    names = list(model.sources)
    enc = [subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "aac",
                             "-b:a", "192k", "-movflags", "+faststart", str(out / f"{k}.m4a")], stdin=subprocess.PIPE) for k in names]
    blk, ctx = 30 * SR, 4 * SR
    try:
        for a in range(0, len(wav), blk):
            b, lo = min(len(wav), a + blk), max(0, a - ctx)
            x = torch.from_numpy(((wav[lo:min(len(wav), b + ctx)].T - mean) / std).astype(np.float32))[None]
            with torch.no_grad():
                y = apply_model(model, x, shifts=0, split=True, overlap=0.25, progress=False, device=dev)[0].cpu().numpy() * std + mean
            for i, p in enumerate(enc):
                p.stdin.write((np.clip(y[i][:, a - lo:a - lo + b - a].T, -1, 1) * 32767).astype("<i2").tobytes())
            tell(b / len(wav))
    finally:
        for p in enc:
            p.stdin.close()
        codes = [p.wait(timeout=120) for p in enc]
    if any(codes):
        raise RuntimeError("encode")
    return names


def work(jid):
    job = JOBS.get(jid)
    if not job:
        return
    try:
        load_engine()
        if ENGINE["model"] is None:
            raise RuntimeError("engine")
        t = time.time()
        job["stems"] = separate(job["src"], job["dir"], lambda x: job.update(progress=round(x, 3)))
        job.update(status="succeeded", progress=1, seconds=round(time.time() - t, 1))
        print(f"separated in {job['seconds']}s", flush=True)
    except Exception as e:
        job.update(status="failed", error=str(e) if str(e) in ("unreadable", "long") else "engine")
        traceback.print_exc()
    finally:
        job["at"] = time.time()


def sweep():
    now = time.time()
    for k in [k for k, u in UPLOADS.items() if now - u["at"] > KEEP and not any(j["src"] == u["path"] and j["status"] == "processing" for j in JOBS.values())]:
        UPLOADS.pop(k)["path"].unlink(missing_ok=True)
    for k in [k for k, j in JOBS.items() if j["status"] != "processing" and now - j["at"] > KEEP]:
        shutil.rmtree(JOBS.pop(k)["dir"], ignore_errors=True)


def signin(msg="", status=401):
    return HTMLResponse(f"""<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Music in Style</title>
<style>body{{margin:0;min-height:100dvh;display:grid;place-content:center;gap:16px;background:#070b0c;color:#eef3f2;font:17px/1.5 system-ui;text-align:center}}input,button{{font:inherit;box-sizing:border-box;width:280px;min-height:48px;border-radius:12px;border:1px solid #2c3a3b;background:#101617;color:inherit;text-align:center}}button{{background:#9bbfbd;color:#0a1112;font-weight:600;margin-top:10px}}p{{margin:0;color:#ffb09c}}</style>
<h1>Music in Style</h1><p role="alert">{html.escape(msg)}</p><form method="post" action="/signin"><label>קוד הכניסה<br><input name="code" type="password" autocomplete="current-password" required autofocus></label><br><button>כניסה</button></form></html>""", status)


@app.middleware("http")
async def guard(req: Request, nxt):
    p = req.url.path
    if p not in ("/health", "/signin"):
        if not CODE:
            return JSONResponse({"error": "ACCESS_CODE is not set"}, 503)
        if not hmac.compare_digest(req.cookies.get(COOKIE, ""), KEY):
            return JSONResponse({"error": "signin"}, 401) if p.startswith("/api/") else signin()
    if req.method == "POST" and req.headers.get("sec-fetch-site", "same-origin") not in ("same-origin", "none"):
        return JSONResponse({"error": "origin"}, 403)
    res = await nxt(req)
    res.headers["X-Content-Type-Options"] = "nosniff"
    res.headers["X-Frame-Options"] = "DENY"
    if not p.startswith("/api/") and "cache-control" not in res.headers:
        res.headers["Cache-Control"] = "no-cache"
    return res


@app.get("/health")
def health():
    return {"ok": True}


@app.get("/signin")
def signin_page():
    return RedirectResponse("/", 303)


@app.post("/signin")
async def signin_post(req: Request):
    now, who = time.time(), (req.headers.get("x-forwarded-for") or "?").split(",")[-1].strip()
    FAILS[who] = [t for t in FAILS.get(who, []) if now - t < 600]
    if len(FAILS[who]) >= 8:
        return signin("יותר מדי ניסיונות. נסה שוב בעוד עשר דקות", 429)
    if int(req.headers.get("content-length") or 0) > 2000:
        raise HTTPException(413)
    from urllib.parse import parse_qs
    code = parse_qs((await req.body()).decode("utf8", "replace")).get("code", [""])[0].strip()
    if not CODE or not hmac.compare_digest(code.encode(), CODE.encode()):
        FAILS[who].append(now)
        return signin("הקוד לא נכון")
    r = RedirectResponse("/", 303)
    r.set_cookie(COOKIE, KEY, max_age=31536000, httponly=True, secure=os.environ.get("INSECURE_COOKIE") != "1", samesite="lax")
    return r


@app.get("/api/stems/engine")
def engine():
    return {"ready": ENGINE["error"] is None, "loaded": ENGINE["model"] is not None, "model": MODEL, "device": ENGINE["device"]}


@app.post("/api/uploads")
async def upload(req: Request):
    sweep()
    if len(UPLOADS) >= 20:
        raise HTTPException(429)
    ext = re.sub(r"[^a-z0-9.]", "", Path(unquote(req.headers.get("x-file-name", ""))).suffix.lower())[:6]
    uid, size = secrets.token_urlsafe(16), 0
    path = ROOT / (uid + ext)
    try:
        with path.open("wb") as f:
            async for c in req.stream():
                size += len(c)
                if size > MAX_BYTES:
                    raise HTTPException(413)
                f.write(c)
        if size < 1000:
            raise HTTPException(415)
    except BaseException:
        path.unlink(missing_ok=True)
        raise
    UPLOADS[uid] = {"path": path, "at": time.time()}
    return {"uploadId": uid}


def view(jid, j):
    return {"jobId": jid, "status": j["status"], "progress": j["progress"], "error": j.get("error"),
            "stems": [{"name": k, "url": f"/api/stems/{jid}/files/{k}"} for k in j.get("stems", [])] if j["status"] == "succeeded" else []}


@app.post("/api/stems", status_code=202)
async def start(req: Request):
    try:
        u = UPLOADS.get(str((await req.json()).get("uploadId")))
    except Exception:
        u = None
    if not u:
        raise HTTPException(404)
    with LOCK:
        if sum(j["status"] == "processing" for j in JOBS.values()) >= MAX_WAITING:
            raise HTTPException(429)
        jid = secrets.token_urlsafe(16)
        d = ROOT / ("job-" + jid)
        d.mkdir()
        JOBS[jid] = {"src": u["path"], "dir": d, "status": "processing", "progress": 0, "at": time.time()}
    POOL.submit(work, jid)
    return view(jid, JOBS[jid])


@app.get("/api/stems/{jid}")
def poll(jid: str):
    if jid not in JOBS:
        raise HTTPException(404)
    return view(jid, JOBS[jid])


@app.get("/api/stems/{jid}/files/{name}")
def stem(jid: str, name: str):
    j = JOBS.get(jid)
    if not j or name not in j.get("stems", []):
        raise HTTPException(404)
    return FileResponse(j["dir"] / f"{name}.m4a", media_type="audio/mp4")


if os.environ.get("MIS_NO_MODEL") != "1":
    POOL.submit(load_engine)
app.mount("/", StaticFiles(directory=SITE, html=True))
