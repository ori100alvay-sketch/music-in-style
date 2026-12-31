"""The songs folder. While the app is open this program looks at the folder, and prepares every new song: the clean instruments
(site_job.split), the chords (chords.py), the words (Hebrew speech recognition on the clean voice), and the page (sheet.py).
Everything stays on this computer. It goes on from where it stopped, one song at a time, and gives way to a separation in the app.

python -u library.py        for each song a folder library/<key>/: song.flac, b<k>.pcm (2 s each, as site_job), state.json, sheet.json
It prints the whole list, one line of JSON after "S ", whenever something changes."""
import hashlib
import json
import os
import subprocess
import sys
import time
from pathlib import Path

import numpy as np

H = Path(__file__).resolve().parent
LIB = H / "library"
SONGS = Path(os.environ.get("MS_SONGS") or Path.home() / "Desktop" / "Music in Style Songs")
AUDIO = {".mp3", ".wav", ".m4a", ".flac", ".ogg", ".opus", ".aac", ".wma", ".aif", ".aiff", ".mp4", ".webm", ".mov"}
OLD = Path.home() / "MusicInStyle" / "songs"  # the first songs folder of the app
BLOCK, SR = 88200, 44100
FREE_GB = 20  # leave this much room on the disk


def load(p, d):
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return d


def save(p, d):
    t = p.with_suffix(".tmp")
    t.write_text(json.dumps(d, ensure_ascii=False), encoding="utf-8")
    os.replace(t, p)


def b36(n):
    s = ""
    while True:
        n, r = divmod(n, 36)
        s = "0123456789abcdefghijklmnopqrstuvwxyz"[r] + s
        if not n:
            return s


def sig_of(x):
    """the app's own mark of a recording (stSig in app.js), so that it finds the ready instruments"""
    n = len(x)
    s = max(1, n // 20000)
    a, b, M = 2166136261, 5381, 0xFFFFFFFF
    for l, r in x[::s].astype(np.int64) & 65535:
        a = ((a ^ int(l)) * 16777619) & M
        b = (b * 33 + int(r)) & M
    return f"{n}:{b36(a)}:{b36(b)}"


class Later(Exception):
    """another song was asked for first"""


class Library:
    def __init__(self):
        self.eng = self.words = None
        self.st = {}
        self.shown = None
        LIB.mkdir(exist_ok=True)
        SONGS.mkdir(parents=True, exist_ok=True)

    def scan(self):
        found = list(SONGS.rglob("*")) + list(OLD.glob("*")) + [Path(p) for p in load(LIB / "extra.json", [])]
        old, self.st = self.st, {}
        for f in found:
            try:
                if f.suffix.lower() not in AUDIO or f.name.startswith(".") or not f.is_file():
                    continue
                i = f.stat()
            except OSError:
                continue
            if time.time() - i.st_mtime < 4 and str(f) not in str(old):  # still being copied
                continue
            k = hashlib.sha1(f"{f.name}|{i.st_size}".encode()).hexdigest()[:12]
            if k in self.st:
                continue
            s = old.get(k) or load(LIB / k / "state.json", None)
            if not s:
                from sheet import name_of
                t, a = name_of(f.stem)
                s = {"k": k, "title": t, "artist": a, "step": "wait", "p": 0}
            s["file"], s["at"] = str(f), i.st_mtime
            self.st[k] = s

    def show(self):
        L = sorted(self.st.values(), key=lambda s: -s["at"])
        t = json.dumps([{q: s.get(q) for q in ("k", "title", "artist", "step", "p", "sig", "n", "err", "v", "q")} for s in L], ensure_ascii=False)
        if t != self.shown:
            self.shown = t
            print("S " + t, flush=True)

    def set(self, s, **v):
        s.update(v)
        (LIB / s["k"]).mkdir(exist_ok=True)
        save(LIB / s["k"] / "state.json", s)
        self.show()

    def first(self):
        n = load(LIB / "next.json", None)
        L = [s for s in self.st.values() if s["step"] not in ("done", "bad")]
        return min(L, key=lambda s: (s["k"] != n, s["step"] == "wait", -s["at"])) if L else None

    def rough(self):
        """nothing waits: the newest song whose second pass is not done"""
        import engine as E
        if not E.Polish.ready():
            return None
        L = [s for s in self.st.values() if s["step"] == "done" and s.get("v", 1) < 2 and s.get("bad", 0) < 2]
        return min(L, key=lambda s: (not s.get("q"), -s["at"])) if L else None

    def polish(self, s):
        """the second pass (engine.Polish) into c<k>.pcm; when all of it is there it takes the place of b<k>.pcm"""
        import soundfile as sf
        import engine as E
        import site_job as J
        d = LIB / s["k"]
        x = sf.read(d / "song.flac", dtype="int16")[0]
        n = -(-len(x) // BLOCK)
        size = lambda i: min(BLOCK, len(x) - i * BLOCK) * 24
        ok = lambda c, i: (d / f"{c}{i}.pcm").exists() and (d / f"{c}{i}.pcm").stat().st_size == size(i)
        # a swap that was cut in the middle: go on with it
        if not (d / "swap").exists():
            back = [J.ORDER.index(q) for q in E.STEMS]

            def parts(a, b):
                b = min(b, len(x))
                y = np.concatenate([np.fromfile(d / f"b{i}.pcm", "<i2").reshape(6, -1, 2) for i in range(a // BLOCK, (b - 1) // BLOCK + 1)], 1)
                y = y[back][:, a - a // BLOCK * BLOCK:][:, :b - a]
                return y.transpose(0, 2, 1).astype(np.float32) / 32768

            k = 0
            while k < n and ok("c", k):
                k += 1
            if k < n:
                self.eng = None  # room in memory for the other networks
                step = int(E.SEG * (1 - .15))
                e = E.Polish(parts, max(0, k * BLOCK - (E.SEG - step)), step)
                rest, at = [np.zeros((6, 0, 2), "<i2")], [k]

                def emit(y):
                    y = np.concatenate([rest[0], y], 1)
                    while y.shape[1] >= BLOCK or at[0] == n - 1 and y.shape[1] * 24 == size(n - 1):
                        t = d / "c.tmp"
                        y[:, :BLOCK].tofile(t)
                        os.replace(t, d / f"c{at[0]}.pcm")
                        at[0] += 1
                        y = y[:, BLOCK:]
                    rest[0] = y
                    self.set(s, q=round(at[0] / n, 3))
                    self.scan()
                    if at[0] < n and self.first():
                        raise Later  # a new song comes before a second pass
                    self.give_way(s)

                J.split(x, k * BLOCK, e, .15, emit)
                del e
            if not all(ok("c", i) for i in range(n)):
                raise RuntimeError("second pass")
            (d / "swap").touch()
        for i in range(n):
            if (d / f"c{i}.pcm").exists():
                os.replace(d / f"c{i}.pcm", d / f"b{i}.pcm")
        self.set(s, v=2, q=None)
        (d / "swap").unlink()

    def give_way(self, s):
        """the app separates a song itself: wait. Another song was asked for: go to it"""
        p = LIB / "pause"
        while p.exists() and time.time() - p.stat().st_mtime < 120:
            time.sleep(1)
        n = load(LIB / "next.json", None)
        if n and n != s["k"] and n in self.st and self.st[n]["step"] not in ("done", "bad"):
            raise Later

    def one(self, s):
        import soundfile as sf
        d = LIB / s["k"]
        d.mkdir(exist_ok=True)
        if s["step"] == "wait":
            import shutil
            if shutil.disk_usage(LIB).free < FREE_GB << 30:
                self.set(s, err="disk")
                time.sleep(30)
                return
            self.set(s, step="read", err=None)
        if s["step"] == "read":
            from imageio_ffmpeg import get_ffmpeg_exe
            raw = subprocess.run([get_ffmpeg_exe(), "-v", "error", "-i", s["file"], "-vn", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                                 stdout=subprocess.PIPE, check=True).stdout
            x = np.frombuffer(raw, "<f4").reshape(-1, 2)
            if not SR * 5 < len(x) < SR * 900:
                raise ValueError("length")
            x = x / max(1., float(np.abs(x).max()) * 1.0001)
            x = np.clip(np.rint(x * 32768), -32768, 32767).astype("<i2")
            sf.write(d / "song.flac", x, SR, subtype="PCM_16")
            f = (d / "song.flac").read_bytes()  # the app reads it in small parts
            for i in range(0, len(f), 2 << 20):
                (d / f"song.{i >> 21}").write_bytes(f[i:i + (2 << 20)])
            self.set(s, step="split", sig=sig_of(x), n=len(x), p=0)
        if s["step"] == "split":
            import engine as E
            import site_job as J
            x = sf.read(d / "song.flac", dtype="int16")[0]
            if self.eng is None:
                self.eng = E.Engine()
            k = 0
            while (d / f"b{k}.pcm").exists() and (d / f"b{k}.pcm").stat().st_size == BLOCK * 24:
                k += 1
            rest = [np.zeros((6, 0, 2), "<i2")]
            at = [k]

            def put(y):
                t = d / "b.tmp"
                y.tofile(t)
                os.replace(t, d / f"b{at[0]}.pcm")
                at[0] += 1

            def emit(y):
                y = np.concatenate([rest[0], y], 1)
                while y.shape[1] >= BLOCK:
                    put(y[:, :BLOCK])
                    y = y[:, BLOCK:]
                rest[0] = y
                self.set(s, p=round(.85 * min(1, at[0] * BLOCK / len(x)), 3))
                self.scan()
                if at[0] * BLOCK < len(x) - BLOCK:
                    self.give_way(s)

            if k * BLOCK < len(x):
                J.split(x, k * BLOCK, self.eng, .15, emit)
                if rest[0].shape[1]:
                    put(rest[0])
            self.set(s, step="chords", p=.86)
        if s["step"] in ("chords", "words"):
            import soxr
            n = -(-s["n"] // BLOCK)
            y = np.concatenate([np.fromfile(d / f"b{i}.pcm", "<i2").reshape(6, -1, 2).mean(2, dtype=np.float32) / 32768 for i in range(n)], 1)
        if s["step"] == "chords":
            import chords as C
            q = [soxr.resample(v, SR, C.SR) for v in (y[1] + y[2] + y[3] + y[5], y[4])]
            save(d / "chords.json", C.chords(*q, H / "models" / "chords.onnx"))
            self.set(s, step="words", p=.9)
        if s["step"] == "words":
            import sheet
            w = load(d / "words.json", None)
            if w is None:
                w = self.listen(soxr.resample(y[0], SR, 16000), s)
                if w is not None:
                    save(d / "words.json", w)
            r = sheet.make(load(d / "chords.json", {}), w or [])
            if r:
                save(d / "sheet.json", {**r, "title": s["title"], "artist": s["artist"]})
            self.set(s, step="done", p=1, nowords=w is None)

    def listen(self, v, s):
        """[[start, end, word, starts a sentence]]; None when the model is not here yet"""
        m = H / "models" / "words"
        if not (m / "model.bin").exists():
            subprocess.run([sys.executable, str(H / "get_words_model.py")], stdout=sys.stderr)
        if not (m / "model.bin").exists():
            return None
        if np.sqrt((v ** 2).mean()) < 10 ** (-50 / 20):  # nobody sings
            return []
        if self.words is None:
            from faster_whisper import WhisperModel
            self.words = WhisperModel(str(m), device="cpu", compute_type="int8", cpu_threads=8)
        he = any("א" <= c <= "ת" for c in s["title"] + s["artist"])
        g, _ = self.words.transcribe(v / max(1e-4, np.abs(v).max()) * .9, language="he" if he else None, beam_size=5, word_timestamps=True,
                                     condition_on_previous_text=False, vad_filter=True,
                                     vad_parameters={"threshold": .3, "min_silence_duration_ms": 1500, "speech_pad_ms": 500})
        o = []
        for q in g:
            if q.no_speech_prob > .85 and q.avg_logprob < -1 or q.compression_ratio > 2.6:
                continue
            for i, w in enumerate(q.words or []):
                t = w.word.strip().replace("[", "").replace("]", "")
                if t:
                    o.append([round(float(w.start), 2), round(float(w.end), 2), t, not i])
            self.set(s, p=round(.9 + .09 * min(1, q.end * SR / s["n"]), 3))
        return o

    def run(self, once=False):
        while True:
            self.scan()
            self.show()
            s = self.first()
            again = None if s else self.rough()
            if again:
                try:
                    self.polish(again)
                except Later:
                    pass
                except Exception:
                    import traceback
                    traceback.print_exc()
                    self.set(again, bad=again.get("bad", 0) + 1)
                continue
            if not s:
                if once:
                    return
                time.sleep(3)
                continue
            try:
                self.one(s)
            except Later:
                continue
            except Exception as e:
                import traceback
                traceback.print_exc()
                n = s.get("tries", 0) + 1
                self.set(s, tries=n, err=type(e).__name__, **({"step": "bad"} if n > 2 or isinstance(e, (ValueError, subprocess.CalledProcessError)) else {}))


if __name__ == "__main__":
    if os.name == "nt":  # the computer stays pleasant to use
        import ctypes
        ctypes.windll.kernel32.SetPriorityClass(ctypes.windll.kernel32.GetCurrentProcess(), 0x4000)
    Library().run("--once" in sys.argv)
