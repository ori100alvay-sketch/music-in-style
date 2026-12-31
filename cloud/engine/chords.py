"""Chords and beats of a song, from its clean instruments. BTC (Park et al. 2019, MIT) with a beat-synchronous path through its answers."""
import numpy as np
from pathlib import Path

ROOTS = "C C# D D# E F F# G G# A A# B".split()
QUAL = ["m", "", "dim", "aug", "m6", "6", "m7", "m(maj7)", "maj7", "7", "dim7", "m7b5", "sus2", "sus4"]
FLAT = {"C#": "Db", "D#": "Eb", "G#": "Ab", "A#": "Bb", "F#": "Gb"}
SR, HOP, T = 22050, 2048, 108
KEEP = {"": "", "m": "m", "7": "7", "m7": "m7", "maj7": "maj7", "sus4": "sus4", "sus2": "sus2", "dim": "dim", "dim7": "dim",
        "m7b5": "m7b5", "aug": "aug", "6": "", "m6": "m", "m(maj7)": "m"}


def features(y):
    """as the network was trained: a constant-Q picture of each 10 s, one after the other"""
    import librosa
    n = SR * 10
    f = [np.abs(librosa.cqt(np.pad(y[a:a + n], (0, max(0, n - len(y[a:a + n])))), sr=SR, n_bins=144, bins_per_octave=24, hop_length=HOP))
         for a in range(0, len(y), n)]
    return np.log(np.concatenate(f, 1) + 1e-6).T


def frames(y, model):
    import onnxruntime as ort
    s = ort.InferenceSession(str(model), providers=["CPUExecutionProvider"])
    f = features(y)
    out, w = np.zeros((len(f), 170), np.float32), np.zeros((len(f), 1), np.float32)
    # two passes half a window apart: the middle of a window knows more than its ends
    h = np.minimum(np.arange(1, T + 1), np.arange(T, 0, -1))[:, None].astype(np.float32)
    for a in range(-T // 2, len(f), T // 2):
        i = np.clip(np.arange(a, a + T), 0, len(f) - 1)
        p = s.run(None, {"cqt": f[i][None].astype(np.float32)})[0][0]
        for k, j in enumerate(range(a, a + T)):
            if 0 <= j < len(f):
                out[j] += p[k] * h[k]
                w[j] += h[k]
    return out / w, 10 / T


def beats(y):
    import librosa
    on = librosa.onset.onset_strength(y=y, sr=SR, hop_length=512, aggregate=np.median)
    bpm, b = librosa.beat.beat_track(onset_envelope=on, sr=SR, hop_length=512, start_bpm=100, tightness=100)
    return float(np.atleast_1d(bpm)[0]), librosa.frames_to_time(b, sr=SR, hop_length=512)


def path(lp, stay):
    """the best sequence of labels, when a change into step i costs stay[i]"""
    n, k = lp.shape
    s, back = lp[0].copy(), np.zeros((n, k), np.int32)
    for i in range(1, n):
        j = int(s.argmax())
        go = s[j] - stay[i]
        back[i] = np.where(s >= go, np.arange(k), j)
        s = np.maximum(s, go) + lp[i]
    o = [int(s.argmax())]
    for i in range(n - 1, 0, -1):
        o.append(int(back[i][o[-1]]))
    return o[::-1]


def simple(lp):
    """170 labels -> the ones a player reads: 12 roots x kept qualities, and silence"""
    names, col = ["N"], [np.logaddexp(lp[:, 169], lp[:, 168])]
    for r in range(12):
        g = {}
        for q, nm in enumerate(QUAL):
            v = lp[:, r * 14 + q]
            k = KEEP[nm]
            g[k] = v if k not in g else np.logaddexp(g[k], v)
        for k, v in g.items():
            names.append(ROOTS[r] + k)
            col.append(v)
    return names, np.stack(col, 1)


def key_of(seq):
    """major or minor key that fits the chords best, by how long each is held"""
    best = None
    for r in range(12):
        for mi in (0, 1):
            tri = {(0, ""): 1.3, (2, "m"): 1, (4, "m"): 1, (5, ""): 1, (7, ""): 1, (9, "m"): 1.1} if not mi else \
                {(0, "m"): 1.35, (3, ""): 1, (5, "m"): 1, (7, "m"): .9, (7, ""): 1.1, (8, ""): 1, (10, ""): 1}
            v = 0
            for name, d in seq:
                if name == "N":
                    continue
                root = name[:2] if name[1:2] == "#" else name[:1]
                q = name[len(root):]
                q = "m" if q.startswith("m") and not q.startswith("maj") or q.startswith("dim") else ""
                v += d * tri.get(((ROOTS.index(root) - r) % 12, q), 0)
            if best is None or v > best[0]:
                best = (v, r, mi)
    return best[1], best[2]


def spell(name, flats):
    root = name[:2] if name[1:2] == "#" else name[:1]
    return (FLAT[root] if flats and root in FLAT else root) + name[len(root):]


def bar_of(o):
    """beats in a bar (4 or 3) and which beat is the first one: where the chords change"""
    ch = np.array([i for i in range(1, len(o)) if o[i] != o[i - 1]])
    if len(ch) < 4:
        return 4, 0
    b4 = [((ch % 4 == p).sum() + .4 * (ch % 4 == (p + 2) % 4).sum()) / len(ch) for p in range(4)]
    b3 = [(ch % 3 == p).sum() / len(ch) for p in range(3)]
    return (3, int(np.argmax(b3))) if max(b3) > .75 and max(b3) > max(b4) + .1 else (4, int(np.argmax(b4)))


def chords(music, drums, model, stay=4.0):
    """music, drums: mono at 22050. -> {bpm, key, meter, first, beats:[s], chords:[name of every beat]}"""
    lp, dt = frames(music, model)
    bpm, b = beats(drums + .5 * music)
    end = len(music) / SR
    if len(b) < 8:
        b = np.arange(0, end, .5)
    g = np.median(np.diff(b))
    while b[0] > g:
        b = np.insert(b, 0, b[0] - g)
    edges = np.append(b, end)
    names, col = simple(lp)
    acc = np.stack([col[max(0, int(u / dt)):max(int(u / dt) + 1, int(v / dt))].mean(0) for u, v in zip(edges[:-1], edges[1:]) if v > u])
    # nothing plays: no chord
    e = np.array([np.sqrt((music[int(u * SR):int(v * SR) + 1] ** 2).mean() + 1e-12) for u, v in zip(edges[:-1], edges[1:]) if v > u])
    quiet = e < .03 * np.percentile(e, 90)
    acc[quiet] = -30
    acc[quiet, 0] = 0
    o = path(acc, np.full(len(acc), stay))
    # chords mostly change on the first beat of a bar, sometimes in its middle: found once, then used
    m, p = bar_of(o)
    pos = (np.arange(len(acc)) - p) % m
    o = path(acc, np.where(pos == 0, stay * .7, np.where((pos == 2) & (m == 4), stay * 1.2, stay * 2.2)))
    ev = []
    for u, v, k in zip(edges[:-1], edges[1:], o):
        if ev and ev[-1][2] == names[k]:
            ev[-1][1] = float(v)
        else:
            ev.append([float(u), float(v), names[k]])
    r, mi = key_of([(c, v - u) for u, v, c in ev])
    flats = (r, mi) in {(5, 0), (10, 0), (3, 0), (8, 0), (1, 0), (2, 1), (7, 1), (0, 1), (5, 1), (10, 1), (3, 1)}
    return {"bpm": round(bpm), "key": spell(ROOTS[r], flats) + ("m" if mi else ""), "meter": m, "first": p,
            "beats": [round(float(x), 3) for x in b], "chords": [spell(names[k], flats) if k else "N" for k in o]}


if __name__ == "__main__":
    import sys, librosa, time
    t = time.time()
    y = librosa.load(sys.argv[1], sr=SR, mono=True)[0]
    r = chords(y, y, Path(__file__).parent / "chords.onnx")
    print(r["bpm"], r["key"], r["meter"], r["first"], round(time.time() - t), "s", " ".join(r["chords"]))
