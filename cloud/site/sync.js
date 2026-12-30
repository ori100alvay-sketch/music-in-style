/* Music in Style: follows the original recording with the chords on the page (auto sync).
   The site listens to the recording on the device, and finds where every line of the page starts in it,
   so the lit line, the scrolling and the loops follow the singer, without tapping along.
   How: a chroma (12 notes) every 93 ms, from the tonal peaks only (drums and noise do not count), against the chords of every bar.
   A hidden Markov chain walks through the bars of the page in order; at the end of a part it may jump back to the start of any part
   (recordings repeat the verse and the chorus more times than the page writes them). Every bar lasts at least 80% of its length
   at the tempo of the recording, which is searched around the tempo of the page. Before the first bar and after the last one: "no chords".
   In: x mono Float32Array, sr its sample rate (11025 is enough), bars [{pcs:[pitch classes], b: bass or null, len: beats, line}],
   lines [{b0, b1, sec}], o {qpm: quarter notes a minute on the page, r: semitones the recording is above the page, tune: cents}.
   Out: {a: [[seconds, line], ...], q: how sure (0 to 1), bpm} or null. Nothing leaves the device. */
(function () {
  'use strict';
  const rest = () => new Promise(r => setTimeout(r, 0));
  function fft(re, im) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t } }
    for (let l = 2; l <= n; l <<= 1) {
      const a = -2 * Math.PI / l, wr = Math.cos(a), wi = Math.sin(a), h = l >> 1;
      for (let i = 0; i < n; i += l) { let cr = 1, ci = 0; for (let k = 0; k < h; k++) { const p = i + k, q = p + h, xr = re[q] * cr - im[q] * ci, xi = re[q] * ci + im[q] * cr; re[q] = re[p] - xr; im[q] = im[p] - xi; re[p] += xr; im[p] += xi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t } }
    }
  }
  /* chroma of every frame: C[t*12+pc] (notes 60 to 2200 Hz) and BQ[t*12+pc] (bass, 40 to 200 Hz), both of unit length; E[t] = 0 when nothing tonal sounds */
  async function chroma(x, sr, tune, N, H, stop) {
    const win = new Float32Array(N); for (let i = 0; i < N; i++) win[i] = .5 - .5 * Math.cos(2 * Math.PI * i / N);
    const T = Math.max(0, Math.floor((x.length - N) / H) + 1), lo = Math.max(2, Math.floor(40 * N / sr)), hi = Math.min(N / 2 - 2, Math.ceil(2200 * N / sr)), bb = Math.ceil(200 * N / sr), tl = Math.floor(60 * N / sr);
    const pc = new Int8Array(N / 2).fill(-1), pw = new Float32Array(N / 2);
    for (let k = lo; k <= hi; k++) { const m = 69 + 12 * Math.log2(k * sr / N / 440) - tune / 100, r = Math.round(m), d = Math.abs(m - r); if (d > .4) continue; pc[k] = ((r % 12) + 12) % 12; pw[k] = 1 - d * 1.5 }
    const C = new Float32Array(T * 12), BQ = new Float32Array(T * 12), E = new Float32Array(T), re = new Float32Array(N), im = new Float32Array(N), mg = new Float32Array(N / 2);
    for (let t = 0; t < T; t++) {
      const o = t * H; let e = 0;
      for (let i = 0; i < N; i++) { const v = x[o + i] * win[i]; re[i] = v; im[i] = 0; e += v * v }
      if (e < 1e-7) continue;
      fft(re, im); const sc = 1e3 / Math.sqrt(e);
      for (let k = lo - 6; k <= hi + 6; k++) mg[k] = Math.log1p(sc * Math.hypot(re[k], im[k]));
      let s = 0, sb = 0;
      for (let k = lo; k <= hi; k++) {
        if (pc[k] < 0 || !(mg[k] > mg[k - 1] && mg[k] >= mg[k + 1])) continue;
        const w = Math.max(3, Math.round(k * .06)); let a = 0; for (let j = k - w; j <= k + w; j++) a += mg[j];
        const v = mg[k] - a / (2 * w + 1); if (v <= .2) continue;
        const q = v * pw[k];
        if (k >= tl) { C[t * 12 + pc[k]] += q; s += q }
        if (k <= bb) { BQ[t * 12 + pc[k]] += q; sb += q }
      }
      if (s > 0) { let n = 0; for (let i = 0; i < 12; i++) { const v = Math.sqrt(C[t * 12 + i]); C[t * 12 + i] = v; n += v * v } n = Math.sqrt(n); for (let i = 0; i < 12; i++) C[t * 12 + i] /= n; E[t] = 1 }
      if (sb > 0) { let n = 0; for (let i = 0; i < 12; i++) { const v = Math.sqrt(BQ[t * 12 + i]); BQ[t * 12 + i] = v; n += v * v } n = Math.sqrt(n); for (let i = 0; i < 12; i++) BQ[t * 12 + i] /= n }
      if (!(t % 64)) { await rest(); if (stop && stop()) return null }
    }
    /* a little smoothing over time (3 frames), so one passing note does not move the chord */
    const S = new Float32Array(T * 12);
    for (let t = 0; t < T; t++) for (let i = 0; i < 12; i++) S[t * 12 + i] = .25 * (C[Math.max(0, t - 1) * 12 + i] + 2 * C[t * 12 + i] + C[Math.min(T - 1, t + 1) * 12 + i]);
    for (let t = 0; t < T; t++) { let n = 0; for (let i = 0; i < 12; i++) n += S[t * 12 + i] ** 2; n = Math.sqrt(n); if (n > 0) for (let i = 0; i < 12; i++) S[t * 12 + i] /= n }
    return { C: S, BQ, E, T };
  }
  /* the sound of a chord: its notes, with the overtones a recording also has (a fifth and a third above every note) */
  function tpl(B, r) {
    const t = new Float32Array(12), b = new Float32Array(12);
    (B.pcs || []).forEach((p, i) => { t[(p + r + 120) % 12] += i === 0 ? 1.3 : i === 2 ? 1 : .9 });
    const h = Float32Array.from(t, (v, i) => v + .5 * t[(i + 5) % 12] + .3 * t[(i + 8) % 12]);
    let n = 0; for (const v of h) n += v * v; n = Math.sqrt(n) || 1; for (let i = 0; i < 12; i++) h[i] /= n;
    const root = B.b != null ? B.b : (B.pcs && B.pcs.length ? B.pcs[0] : null); if (root != null) b[(root + r + 120) % 12] = 1;
    return { h, b, ok: !!(B.pcs && B.pcs.length), bs: root != null };
  }
  const BG = .62, JUMP = .9, LOOP = .025, MIN = .8, LAG = .06; /* LAG: the chroma hears a change a little late (smoothing, echo) */
  /* one pass of the chain at one tempo (fpb: frames a beat). With keep, also returns the path */
  function viterbi(cost, T, nb, bars, starts, ends, fpb, keep) {
    const m = new Int32Array(nb), off = new Int32Array(nb + 1);
    for (let b = 0; b < nb; b++) { m[b] = Math.max(1, Math.round(bars[b].len * fpb * MIN)); off[b + 1] = off[b] + m[b] }
    const S = off[nb], isS = new Uint8Array(nb), isE = new Uint8Array(nb); starts.forEach(b => isS[b] = 1); ends.forEach(b => isE[b] = 1);
    let pv = new Float32Array(S).fill(Infinity), cu = new Float32Array(S), bgA = 0, bgB = Infinity;
    const src = keep ? new Int32Array(T * nb) : null, slf = keep ? new Uint8Array(T * nb) : null, bgBs = keep ? new Int32Array(T) : null;
    for (let t = 0; t < T; t++) {
      const c = cost.subarray(t * nb, t * nb + nb);
      let je = Infinity, jb = -1; for (const e of ends) { const v = pv[off[e + 1] - 1]; if (v < je) { je = v; jb = off[e + 1] - 1 } }
      for (let b = 0; b < nb; b++) {
        const o = off[b], L = off[b + 1] - 1, cb = c[b];
        /* into the first frame of the bar */
        let ev = Infinity, es = -9;
        if (t === 0) { if (isS[b] || b === 0) { ev = 0; es = -1 } }
        else {
          if (b > 0) { const v = pv[off[b] - 1]; if (v < ev) { ev = v; es = off[b] - 1 } }
          if (isS[b]) { if (bgA < ev) { ev = bgA; es = -2 } if (je + JUMP < ev) { ev = je + JUMP; es = jb } if (bgB + JUMP < ev) { ev = bgB + JUMP; es = -4 } }
        }
        if (o === L) {
          const sv = pv[L] + LOOP; if (sv < ev) { cu[L] = sv + cb; if (keep) slf[t * nb + b] = 1 } else { cu[L] = ev + cb; if (keep) { src[t * nb + b] = es; slf[t * nb + b] = 0 } }
        } else {
          cu[o] = ev + cb; if (keep) src[t * nb + b] = es;
          for (let s = o + 1; s < L; s++) cu[s] = pv[s - 1] + cb;
          const a = pv[L - 1], sv = pv[L] + LOOP; if (sv < a) { cu[L] = sv + cb; if (keep) slf[t * nb + b] = 1 } else { cu[L] = a + cb; if (keep) slf[t * nb + b] = 0 }
        }
      }
      const nbB = Math.min(bgB, je) + BG; if (keep) bgBs[t] = bgB <= je ? -3 : jb; bgB = t ? nbB : Infinity; bgA = bgA + BG;
      const z = pv; pv = cu; cu = z;
    }
    let best = bgB, bs = -3; for (let s = 0; s < S; s++) if (pv[s] < best) { best = pv[s]; bs = s }
    if (!keep) return { cost: best / T };
    /* back through the frames */
    const barOf = new Int32Array(S); for (let b = 0; b < nb; b++) for (let s = off[b]; s < off[b + 1]; s++) barOf[s] = b;
    const path = new Int32Array(T); let s = bs;
    for (let t = T - 1; t >= 0; t--) {
      path[t] = s; if (t === 0) break;
      if (s === -3) { s = bgBs[t]; continue }
      if (s === -2) continue;
      const b = barOf[s], o = off[b], L = off[b + 1] - 1;
      if (s === L && slf[t * nb + b]) continue;
      if (s > o) { s = s - 1; continue }
      s = src[t * nb + b]; if (s === -1) s = o; else if (s === -4) s = -3;
    }
    return { cost: best / T, path, barOf, off };
  }
  async function align(x, sr, bars, lines, o, stop) {
    o = o || {}; const N = sr < 16e3 ? 4096 : 8192, H = N / 4, hs = H / sr;
    if (!bars.length || !lines.length || x.length < sr * 8) return null;
    const ch = await chroma(x, sr, o.tune || 0, N, H, stop); if (!ch) return null;
    const { C, BQ, E, T } = ch, nb = bars.length, tp = bars.map(B => tpl(B, o.r || 0));
    /* how far every frame is from every bar: 0 the same notes, 1 nothing in common */
    const cost = new Float32Array(T * nb);
    for (let t = 0; t < T; t++) for (let b = 0; b < nb; b++) {
      if (!E[t] || !tp[b].ok) { cost[t * nb + b] = .7; continue }
      let d = 0, q = 0; const h = tp[b].h, bq = tp[b].b;
      for (let i = 0; i < 12; i++) { d += C[t * 12 + i] * h[i]; q += BQ[t * 12 + i] * bq[i] }
      cost[t * nb + b] = tp[b].bs ? .8 * (1 - d) + .2 * (1 - q) : 1 - d;
    }
    /* parts: a run of lines with the same name. A recording may go back to the start of any of them */
    const starts = [], ends = []; let prev = null;
    lines.forEach((L, i) => { if (L.b1 <= L.b0) return; if (prev === null || L.sec !== lines[prev].sec) { starts.push(L.b0); if (prev !== null) ends.push(lines[prev].b1 - 1) } prev = i });
    if (prev === null) return null; ends.push(lines[prev].b1 - 1);
    /* the tempo: around the tempo of the page, from two thirds to one and a half */
    const fpb0 = 60 / (o.qpm || 100) / hs; let best = null;
    for (let f = .66; f <= 1.52; f *= 1.035) {
      const fpb = fpb0 * f; if (fpb * MIN < .6) continue;
      const r = viterbi(cost, T, nb, bars, starts, ends, fpb, false);
      if (!best || r.cost < best.cost) best = { cost: r.cost, fpb };
      await rest(); if (stop && stop()) return null;
    }
    const v = viterbi(cost, T, nb, bars, starts, ends, best.fpb, true);
    /* where every line starts: the first frame of its first bar, entered from another bar */
    const a = [], lineOf = new Int32Array(nb).fill(-1); lines.forEach((L, i) => { if (L.b1 > L.b0) lineOf[L.b0] = i });
    let pb = -9, used = 0, cs = 0;
    for (let t = 0; t < T; t++) {
      const s = v.path[t], b = s >= 0 ? v.barOf[s] : -1;
      if (b >= 0) { used++; cs += cost[t * nb + b] }
      if (b >= 0 && b !== pb && s === v.off[b] && lineOf[b] >= 0) a.push([+Math.max(0, (t * H + N / 2 - H / 2) / sr - LAG).toFixed(2), lineOf[b]]);
      pb = b;
    }
    /* how sure: the chords of the path against the average chord of the page, in the same frames */
    let avg = 0, n = 0; for (let t = 0; t < T; t++) { if (!E[t]) continue; let s = 0; for (let b = 0; b < nb; b++) s += cost[t * nb + b]; avg += s / nb; n++ }
    avg = n ? avg / n : 1; const pc = used ? cs / used : 1, q = Math.max(0, Math.min(1, (avg - pc) / Math.max(.05, avg)));
    /* the same frames with the chords of the page in any order (a change costs SW): a page that is not this song still finds its chords, but not their order */
    const u = [], key = new Map(); for (let b = 0; b < nb; b++) { const k = (bars[b].pcs || []).join() + '/' + bars[b].b; if (!key.has(k)) { key.set(k, u.length); u.push(b) } }
    const SW = .35; let fv = u.map(() => 0);
    for (let t = 0; t < T; t++) { let mn = Infinity; for (const v of fv) if (v < mn) mn = v; fv = u.map((b, j) => Math.min(fv[j], mn + SW) + cost[t * nb + b]) }
    const fr = Math.min(...fv) / T;
    /* the same chain with the bars of the page in a mixed order: this song fits its own order much better than a mixed one, another song does not */
    let sh = 0; const K = 3;
    for (let k = 0; k < K; k++) {
      let z = 9301 + k * 7919; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647, p = [...Array(nb).keys()];
      for (let i = nb - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [p[i], p[j]] = [p[j], p[i]] }
      const cP = new Float32Array(T * nb); for (let t = 0; t < T; t++) for (let b = 0; b < nb; b++) cP[t * nb + b] = cost[t * nb + p[b]];
      sh += viterbi(cP, T, nb, p.map(i => bars[i]), starts, ends, best.fpb, false).cost / K; await rest();
    }
    return { a, q: +q.toFixed(3), g: +(best.cost - fr).toFixed(3), d: +(sh - best.cost).toFixed(3), cover: +(used / T).toFixed(3) };
  }
  window.MSsync = { align };
})();
