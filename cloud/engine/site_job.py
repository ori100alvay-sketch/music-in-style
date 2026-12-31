"""The app's engine. python -u site_job.py JOB_FOLDER [first_sample] [--overlap 0.15]

JOB_FOLDER\\in.pcm is the song: 16-bit stereo, 44.1 kHz. As each passage is ready it writes b<k>.pcm:
six stereo 16-bit channels one after the other (vocals, guitar, piano, bass, drums, everything else).
It tells the app, a line at a time:  M loading  /  G <device>  /  B <k> <samples> <done> <total>  /  D  /  E <why>
"""
import os
import sys
from pathlib import Path

import numpy as np

import engine as E

ORDER = ["vocals", "guitar", "piano", "bass", "drums", "other"]
PICK = [E.STEMS.index(s) for s in ORDER]
BLOCK = 88200  # 2 s a file, about 2 MB


def say(*a):
    print(*a, flush=True)


def split(x, first, eng, overlap, emit):
    """x int16 [L, 2]; calls emit(int16 [6, m, 2]) for the samples from `first` on, in order, without gaps."""
    L, S = x.shape[0], E.SEG
    step = int(S * (1 - overlap))
    start = max(0, first - (S - step))
    up = np.minimum(np.arange(1, S + 1) / (S - step), 1).astype(np.float32)
    ramp = np.minimum(up, up[::-1])
    acc = np.zeros((6, 2, S), np.float32)
    wt = np.zeros(S, np.float32)
    a, done = start, first
    while True:
        p = x[a:a + S].T.astype(np.float32) / 32768
        m = p.shape[1]
        if m < S:
            p = np.pad(p, ((0, 0), (0, S - m)))
        acc += eng.window(p)[PICK] * ramp
        wt += ramp
        last = a + S >= L
        end = L if last else a + step  # from here on the next window still adds
        if end > done:
            i, j = done - a, end - a
            y = acc[:, :, i:j] / wt[i:j]
            src = x[done:end].T.astype(np.float32) / 32768
            y[5] = src - y[:5].sum(0)  # the last channel is what is left, so together they are the song
            emit(np.clip(np.rint(y * 32768), -32768, 32767).astype("<i2").transpose(0, 2, 1))
            done = end
        if last:
            return
        acc[:, :, :S - step] = acc[:, :, step:].copy()
        acc[:, :, S - step:] = 0
        wt[:S - step] = wt[step:].copy()
        wt[S - step:] = 0
        a += step


def main():
    a = sys.argv[1:]
    overlap = 0.15  # measured: the same quality as 0.5, in 40% fewer steps
    if "--overlap" in a:
        i = a.index("--overlap")
        overlap = float(a[i + 1])
        del a[i:i + 2]
    job = Path(a[0])
    first = int(a[1]) if len(a) > 1 else 0
    x = np.fromfile(job / "in.pcm", "<i2").reshape(-1, 2)
    if not 0 <= first < len(x):
        raise ValueError("empty song")
    say("M", "loading")
    eng = E.Engine()
    say("G", eng.name)
    k, done = 0, first

    def emit(y):
        nonlocal k, done
        for i in range(0, y.shape[1], BLOCK):
            b = np.ascontiguousarray(y[:, i:i + BLOCK])
            tmp = job / f"b{k}.tmp"
            b.tofile(tmp)
            os.replace(tmp, job / f"b{k}.pcm")
            done += b.shape[1]
            say("B", k, b.shape[1], done, len(x))
            k += 1

    split(x, first, eng, overlap, emit)
    say("D")


if __name__ == "__main__":
    try:
        main()
    except MemoryError:
        say("E", "memory")
        sys.exit(2)
    except Exception as e:  # the app shows its own words; this line is for the log
        say("E", type(e).__name__, str(e).replace("\n", " ")[:300])
        sys.exit(1)
