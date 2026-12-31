"""A song page, as the app's notebook keeps it: the words with the chords above them, bar by bar, and where every line starts."""
import re
from difflib import SequenceMatcher


def lines_of(words, beat):
    """[[start, end, word, new]] -> lines: a new one where the singer breathes, or where the recogniser ended a sentence"""
    L = []
    for i, (u, v, w, new) in enumerate(words):
        gap = u - words[i - 1][1] if i else 9
        n = len(L[-1]) if L else 0
        if not L or gap > max(.7, 1.2 * beat) or (new and n >= 3) or (n >= 6 and gap > .3) or n >= 9:
            L.append([])
        L[-1].append((u, v, w))
    return L


def norm(s):
    return re.sub(r"[^\w ]", "", s)


def make(ch, words):
    """ch: from chords.chords; words: [[start, end, word, new sentence]]. -> {text, a: [[seconds, line]], ...}"""
    B, C, m, p = ch["beats"], ch["chords"], ch["meter"], ch["first"]
    beat = 60 / max(1, ch["bpm"])
    i0 = p - m if p else 0
    bars = []
    for i in range(i0, len(C), m):
        c = [C[k] for k in range(max(0, i), min(len(C), i + m))]
        t = B[i] if i >= 0 else max(0., B[0] + i * beat)
        h = len(c) // 2
        a, b = max(c[:h] or c, key=(c[:h] or c).count), max(c[h:], key=c[h:].count)
        bars.append([t, [a] if a == b or m == 3 else [a, b]])
    while bars and bars[0][1] == ["N"]:
        bars.pop(0)
    while bars and bars[-1][1] == ["N"]:
        bars.pop()
    if not bars:
        return None
    last = next(c for b in bars for c in b[1] if c != "N")
    for b in bars:
        b[1] = [last := (c if c != "N" else last) for c in b[1]]
        if len(b[1]) == 2 and b[1][0] == b[1][1]:
            b[1] = b[1][:1]
    n, end = len(bars), bars[-1][0] + m * beat
    T = [b[0] for b in bars] + [end]
    words = [w for w in words if w[0] < end + 4]

    def bar_at(t):
        k = 0
        while k + 1 < n and T[k + 1] <= t + .12:
            k += 1
        return k

    # each line of words starts at the bar where it is sung; words sung just before that bar lead into it
    start, L = {}, lines_of(words, beat)
    txt, lead = [[] for _ in range(n)], {}
    for li in L:
        k = bar_at(li[0][0])
        into = (li[0][0] - T[k]) / max(.1, T[k + 1] - T[k])
        s = k + 1 if into > .55 and k + 1 < n and any(w[0] >= T[k + 1] - .12 for w in li) else k
        if s in start:  # two short lines in one bar stay together
            s = None
        else:
            start[s] = 1
        for u, _, w in li:
            j = bar_at(u)
            if s is not None and j < s:
                lead.setdefault(s, []).append(w)
            else:
                txt[j].append(w)
    # bars without words: a short rest stays in the line, a long one is a part of its own
    out, k = [], 0
    sung = [bool(txt[i]) or i in lead for i in range(n)]
    while k < n:
        j = k
        while j < n and not sung[j]:
            j += 1
        if j > k and (j - k >= 3 or k == 0 or j == n):
            for a in range(k, j, 4):
                out.append([a, min(j, a + 4), 0])
            k = j
            continue
        e = k + 1
        while e < n and e not in start:
            f = e
            while f < n and not sung[f]:
                f += 1
            if f - e >= 3 or f == n and f > e:
                break
            e += 1
            if e - k >= 8:
                break
        out.append([k, e, 1])
        k = e
    # parts: a stanza that comes back is the chorus
    st = []
    for a, b, s in out:
        w = " ".join(" ".join(txt[i]) for i in range(a, b))
        if not st or st[-1]["s"] != s or s and (len(st[-1]["l"]) >= 4):
            st.append({"s": s, "l": [], "w": ""})
        st[-1]["l"].append((a, b))
        st[-1]["w"] += " " + norm(w)
    sings = [x for x in st if x["s"]]
    for x in sings:
        x["r"] = sum(SequenceMatcher(None, x["w"], y["w"]).ratio() > .6 for y in sings if y is not x)
    top = max((x["r"] for x in sings), default=0)
    text, an, ln, v = [], [], 0, 0
    prev = None
    for q, x in enumerate(st):
        if not x["s"]:
            h = "פתיחה" if q == 0 else "סיום" if q == len(st) - 1 else "מעבר"
        elif top and x["r"] == top:
            h = "פזמון"
        else:
            v += 1
            h = "בית"
        if h != prev or x["s"]:
            text.append(h + ":")
        prev = h
        for a, b in x["l"]:
            s = " ".join(lead.get(a, []))
            s += " " if s else ""
            for i in range(a, b):
                w = " ".join(txt[i])
                s += "[" + " ".join(bars[i][1]) + "]" + (w + " " if w else "")
            text.append(s.rstrip())
            an.append([round(T[a], 2), ln])
            ln += 1
    return {"key": ch["key"], "bpm": max(40, min(220, ch["bpm"])), "meter": "3/4" if m == 3 else "4/4", "text": "\n".join(text), "a": an}


JUNK = re.compile(r"\((?:[^()]*(?:official|video|audio|lyric|clip|prod|קליפ|רשמי|מילים|הקליפ|הרשמי|feat)[^()]*)\)|\[[^\]]*\]|[\U0001F000-\U0001FFFF]", re.I)


def name_of(stem):
    """'artist - title (official video) English' -> title, artist"""
    s = JUNK.sub(" ", stem).replace("_", " ")
    if re.search("[א-ת]", s):  # the English after the Hebrew repeats it
        parts = [re.sub(r"\s+[A-Za-z][A-Za-z .,'&-]*$", "", x) for x in re.split(r"\s+[-–|]\s+", s)]
        parts = [x for x in parts if re.search("[א-ת]", x)] or parts
    else:
        parts = re.split(r"\s+[-–|]\s+", s)
    parts = [re.sub(r"\s+", " ", x).strip(" .-") for x in parts]
    parts = [x for x in parts if x]
    if not parts:
        return stem, ""
    return (parts[1], parts[0]) if len(parts) > 1 else (parts[0], "")
