"""Music in Style: separation worker for a computer at home.
It asks the Music in Style server for the next song, separates it with separate.py and sends the six stems back.
It needs no open port and no tunnel: every call goes out from this computer. Stop it with Ctrl+C.

  python worker.py --server https://YOUR-SERVER.onrender.com --token THE_WORKER_TOKEN
The token can also come from the environment variable MIS_WORKER_TOKEN, so it doesn't sit in a command line."""
import argparse, io, os, sys, tempfile, time, traceback, zipfile, shutil
import requests
from separate import separate, STEMS


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--server", required=True)
    a.add_argument("--token", default=os.environ.get("MIS_WORKER_TOKEN", ""))
    a.add_argument("--models", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "models"))
    a.add_argument("--once", action="store_true", help="separate one song and stop (for tests)")
    o = a.parse_args()
    if not o.token:
        sys.exit("No token: pass --token or set MIS_WORKER_TOKEN")
    base = o.server.rstrip("/")
    H = {"X-Worker-Token": o.token}
    s = requests.Session()
    print("Music in Style worker: waiting for songs from", base, flush=True)
    pause = 2
    while True:
        try:
            r = s.get(f"{base}/api/worker/next", params={"wait": 25, "stems": ",".join(STEMS)}, headers=H, timeout=60)
            if r.status_code == 204:
                pause = 2
                continue
            if r.status_code == 401:
                sys.exit("The server refused the token")
            r.raise_for_status()
            job = r.json()
        except requests.RequestException as e:
            print("server not reachable:", e, flush=True)  # a free server that sleeps wakes up on the next call
            time.sleep(pause); pause = min(60, pause * 2)
            continue
        ref = job["ref"]
        print("song", ref, flush=True)
        work = tempfile.mkdtemp(prefix="misw-")
        try:
            song = os.path.join(work, "song." + job.get("ext", "mp3"))
            with s.get(base + job["audioUrl"], headers=H, timeout=300, stream=True) as d:
                d.raise_for_status()
                with open(song, "wb") as f:
                    shutil.copyfileobj(d.raw, f)
            def progress(x, phase):
                try: s.post(f"{base}/api/worker/jobs/{ref}/progress", json={"x": x, "phase": phase}, headers=H, timeout=20)
                except requests.RequestException: pass
            paths = separate(song, os.path.join(work, "stems"), models_dir=o.models, progress=progress)
            buf = io.BytesIO()
            with zipfile.ZipFile(buf, "w", zipfile.ZIP_STORED) as z:
                for p in paths:
                    z.write(p, arcname=os.path.basename(p))
            r = s.post(f"{base}/api/worker/jobs/{ref}/result", data=buf.getvalue(), headers={**H, "Content-Type": "application/zip"}, timeout=600)
            r.raise_for_status()
            print("done", ref, r.json().get("stems"), flush=True)
        except Exception as e:
            traceback.print_exc()
            try: s.post(f"{base}/api/worker/jobs/{ref}/fail", json={"error": str(e)[:300]}, headers=H, timeout=20)
            except requests.RequestException: pass
        finally:
            shutil.rmtree(work, ignore_errors=True)
        if o.once:
            return


if __name__ == "__main__":
    main()
