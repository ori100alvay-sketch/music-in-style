/* Music in Style: every instrument channel to notes, inside the browser. Runs as a Web Worker.
   Pitched channels go through Basic Pitch (Spotify, Apache-2.0; ICASSP 2022 model, notes.txt), one channel at a time, and the note decoding
   below follows the original basic_pitch/note_creation.py. Drums are read separately, from sudden energy in three frequency bands.
   Beats, bars, key and chords come from cx.js. Nothing leaves the device.

   Channels are asked for one at a time, so a phone never holds the whole song.
   Messages in:  {t:'run', ch:[names], n:samples per channel, sr:32000}  {t:'ch', x:Int16Array (one channel, answer to need)}
   Messages out: {t:'need', c:index}  {t:'p', x:0..1, s:stage}  {t:'done', r:{v, dur, bpm, key, beats, bars, tr:{name:{n:[[start,len,midi,vel]], w:Uint8Array}}}}  {t:'err', code, msg}
   For drums a note is [start, len, General MIDI number, vel]: 36 kick, 38 snare, 42 hi-hat, 49 cymbal. */
'use strict';
(function () {
  const VERSION = 1, SR = 22050, WIN = 43844, HOP = 256, EDGE = 15, KEEP = 142, STEP = WIN - 30 * HOP, PEAKS = 50;
  let ORT = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.23.0/dist/';
  const base = self.location ? self.location.href.replace(/[^/]*$/, '') : '';
  /* playable range, one note at a time or not, and the thresholds, for each instrument */
  const RANGE = {
    vocals: { lo: 40, hi: 86, mono: true, on: .5, fr: .3, min: 9 },
    bass: { lo: 23, hi: 62, mono: true, on: .5, fr: .3, min: 7, again: 1.05 },
    guitar: { lo: 38, hi: 90, on: .5, fr: .3, min: 8 },
    piano: { lo: 21, hi: 105, on: .5, fr: .3, min: 8 },
    strings: { lo: 28, hi: 100, on: .5, fr: .3, min: 11 }
  };
  const tick = () => new Promise(r => setTimeout(r, 0));

  /* one channel at another rate, through a short windowed sinc so nothing folds back */
  function resample(pcm, c, C, from, to) {
    const n = Math.floor(pcm.length / C), m = Math.floor(n * to / from), out = new Float32Array(m), q = from / to, cut = Math.min(1, to / from) * .95, H = 12, PH = 64, tab = [];
    for (let p = 0; p < PH; p++) { const t = new Float32Array(2 * H); let s = 0; for (let i = 0; i < 2 * H; i++) { const x = i - H + 1 - p / PH, a = Math.PI * x * cut, w = .5 + .5 * Math.cos(Math.PI * Math.max(-1, Math.min(1, x / H))); t[i] = (Math.abs(a) < 1e-9 ? 1 : Math.sin(a) / a) * w; s += t[i]; } for (let i = 0; i < 2 * H; i++) t[i] /= s; tab.push(t); }
    for (let i = 0; i < m; i++) { const x = i * q; let k = Math.floor(x), p = Math.round((x - k) * PH); if (p === PH) { p = 0; k++; } const t = tab[p]; let v = 0; for (let j = 0; j < 2 * H; j++) { const a = k + j - H + 1; if (a >= 0 && a < n) v += pcm[a * C + c] * t[j]; } out[i] = v / 32768; }
    return out;
  }

  const frameTime = f => (Math.floor(f / KEEP) * STEP + (f % KEEP) * HOP) / SR;

  /* model output (frames x 88) to notes */
  function decode(fr, on, T, o) {
    const K = 88, at = (t, k) => t * K + k, lo = Math.max(0, o.lo - 21), hi = Math.min(87, o.hi - 21), TOL = 11;
    for (let t = 0; t < T; t++) for (let k = 0; k < K; k++) if (k < lo || k > hi) { fr[at(t, k)] = 0; on[at(t, k)] = 0; }
    /* sudden rises count as onsets too */
    let mo = 0, md = 0; const df = new Float32Array(T * K);
    for (let i = 0; i < on.length; i++) if (on[i] > mo) mo = on[i];
    for (let t = 2; t < T; t++) for (let k = lo; k <= hi; k++) { const v = Math.min(fr[at(t, k)] - fr[at(t - 1, k)], fr[at(t, k)] - fr[at(t - 2, k)]); if (v > 0) { df[at(t, k)] = v; if (v > md) md = v; } }
    if (md > 0) for (let i = 0; i < on.length; i++) on[i] = Math.max(on[i], df[i] * mo / md);
    const en = fr.slice(), out = [];
    const clear = (a, b, k) => { for (let t = a; t < b; t++) { en[at(t, k)] = 0; if (k < 87) en[at(t, k + 1)] = 0; if (k > 0) en[at(t, k - 1)] = 0; } };
    const amp = (a, b, k) => { let s = 0; for (let t = a; t < b; t++) s += fr[at(t, k)]; return s / Math.max(1, b - a); };
    for (let t = T - 2; t > 0; t--) for (let k = hi; k >= lo; k--) {
      const v = on[at(t, k)]; if (v < o.on || v <= on[at(t - 1, k)] || v <= on[at(t + 1, k)]) continue;
      let i = t + 1, z = 0; while (i < T - 1 && z < TOL) { if (en[at(i, k)] < o.fr) z++; else z = 0; i++; } i -= z;
      if (i - t <= o.min) continue; clear(t, i, k); out.push([t, i, k + 21, amp(t, i, k)]);
    }
    /* long notes whose start was not heard: from the strongest point outwards */
    const left = []; for (let i = 0; i < en.length; i++) if (en[i] > o.fr) left.push(i); left.sort((a, b) => en[b] - en[a]);
    const e0 = en.slice();
    for (const ix of left) {
      if (en[ix] <= o.fr || en[ix] !== e0[ix]) continue; const m = Math.floor(ix / K), k = ix % K;
      let i = m + 1, z = 0; while (i < T - 1 && z < TOL) { if (en[at(i, k)] < o.fr) z++; else z = 0; i++; } const b = i - z;
      i = m - 1; z = 0; while (i > 0 && z < TOL) { if (en[at(i, k)] < o.fr) z++; else z = 0; i--; } const a = i + 1 + z;
      clear(a, b, k); en[ix] = 0; if (b - a <= o.min) continue; out.push([a, b, k + 21, amp(a, b, k)]);
    }
    return out.map(([a, b, p, v]) => [frameTime(a), frameTime(b) - frameTime(a), p, v]).sort((a, b) => a[0] - b[0] || a[2] - b[2]);
  }

  /* strength of one pitch (its first two harmonics) in one channel around time t */
  function tone(pcm, c, C, sr, t, len, p) {
    const f0 = 440 * 2 ** ((p - 69) / 12), a = Math.max(0, Math.floor(t * sr)), n = Math.min(Math.floor(pcm.length / C) - a, Math.floor(Math.max(.09, Math.min(.25, len)) * sr)); if (n < 200) return 0; let e = 0;
    for (const h of [1, 2]) { const w = 2 * Math.PI * f0 * h / sr; if (w > 2.8) continue; const k = 2 * Math.cos(w); let s1 = 0, s2 = 0; for (let i = 0; i < n; i++) { const v = pcm[(a + i) * C + c] * (.5 - .5 * Math.cos(2 * Math.PI * i / n)) + k * s1 - s2; s2 = s1; s1 = v; } e += Math.max(0, s1 * s1 + s2 * s2 - k * s1 * s2); }
    return Math.sqrt(e) / n;
  }

  /* one long note that was cut in two becomes one again, unless it was really struck again; and the overtones of a string are not notes of their own */
  function tidy(N, power, again) {
    const last = {}, out = [];
    for (const n of N) { const l = last[n[2]]; if (l && n[0] - (l[0] + l[1]) < .07) { const a = power(n[0] + .03, .1, n[2]), b = power(Math.max(l[0], n[0] - .13), .1, n[2]); if (a < again * b || l[1] < .12 && n[0] - l[0] < .16) { l[1] = Math.max(l[1], n[0] + n[1] - l[0]); l[3] = Math.max(l[3], n[3]); continue; } } last[n[2]] = n; out.push(n); }
    return out.filter(g => !out.some(h => { const d = g[2] - h[2]; return (d === 12 && g[3] < .72 * h[3] || (d === 19 || d === 24 || d === 28 || d === 31) && g[3] < .9 * h[3]) && h[0] < g[0] + .07 && h[0] + h[1] > g[0] + .03; }));
  }

  /* singing and bass: one note at a time, the clearer one wins */
  function mono(N) {
    const out = [];
    for (const n of N) {
      let keep = true;
      while (out.length) {
        const l = out[out.length - 1], ov = l[0] + l[1] - n[0]; if (ov <= 0) break;
        if (n[0] - l[0] < .06 || ov > .6 * n[1]) { if (l[3] * Math.min(1, l[1] / .25) >= n[3] * Math.min(1, n[1] / .25)) { keep = false; break; } if (n[0] - l[0] < .06) { out.pop(); continue; } }
        l[1] = n[0] - l[0]; break;
      }
      if (keep) out.push(n);
    }
    return out.filter(n => n[1] >= .05);
  }

  /* loudness every 1/PEAKS second: for the picture, and to drop notes found in near silence */
  function peaks(pcm, c, C, sr) { const n = Math.floor(pcm.length / C), b = sr / PEAKS, m = Math.ceil(n / b), o = new Float32Array(m); for (let i = 0; i < m; i++) { let p = 0; const z = Math.min(n, Math.floor((i + 1) * b)); for (let j = Math.floor(i * b); j < z; j++) { const a = Math.abs(pcm[j * C + c]); if (a > p) p = a; } o[i] = p / 32768; } return o; }
  const loud = pk => { const s = Array.from(pk).sort((a, b) => a - b); return s[Math.floor(s.length * .95)] || 0; };

  let S = null, lib = null;
  async function session() {
    if (S) return S;
    /* onnxruntime-web: the site's own copy (ort.js, ortj.js, ort.wasm), so it works offline; jsDelivr only as a fallback */
    let mjs = ORT + 'ort-wasm-simd-threaded.jsep.mjs';
    if (!self.ort) { try { importScripts(base + 'ort.js'); } catch (e) { } }
    if (self.ort) { try { await import(base + 'ortj.js'); mjs = base + 'ortj.js'; } catch (e) { } }
    else { try { importScripts(ORT + 'ort.min.js'); } catch (e) { } }
    lib = self.ort; if (!lib) throw Object.assign(new Error('runtime'), { code: 'runtime' });
    lib.env.wasm.numThreads = 1; lib.env.wasm.proxy = false; try { lib.env.logLevel = 'error'; } catch (e) { }
    lib.env.wasm.wasmPaths = { mjs };
    try { importScripts(base + 'gz.js'); lib.env.wasm.wasmBinary = await self.MSwasm(base + 'ort.wasm'); } catch (e) { throw Object.assign(new Error('runtime'), { code: 'runtime' }); }
    const b = await self.MStext(base + 'notes.txt', 230444);
    return S = await lib.InferenceSession.create(b, { executionProviders: ['wasm'], graphOptimizationLevel: 'all', logSeverityLevel: 3 });
  }
  async function pitched(x, o, say) {
    const s = await session(), W = Math.ceil((x.length + EDGE * HOP) / STEP), T = W * KEEP, fr = new Float32Array(T * 88), on = new Float32Array(T * 88), buf = new Float32Array(WIN);
    for (let w = 0; w < W; w++) {
      const a = w * STEP - EDGE * HOP; let any = 0; for (let i = 0; i < WIN; i++) { const j = a + i, v = j >= 0 && j < x.length ? x[j] : 0; buf[i] = v; if (Math.abs(v) > any) any = Math.abs(v); }
      if (any > .002) {
        const f = {}; f[s.inputNames[0]] = new lib.Tensor('float32', buf.slice(), [1, WIN, 1]); const r = await s.run(f);
        const n = r['StatefulPartitionedCall:1'].data, q = r['StatefulPartitionedCall:2'].data;
        fr.set(n.subarray(EDGE * 88, (EDGE + KEEP) * 88), w * KEEP * 88); on.set(q.subarray(EDGE * 88, (EDGE + KEEP) * 88), w * KEEP * 88);
      }
      say((w + 1) / W);
    }
    return decode(fr, on, T, o);
  }

  /* ---------- drums ---------- */
  function drums(pcm, c, C, sr) {
    const N = 1024, H = 256, n = Math.floor(pcm.length / C), F = Math.max(0, Math.floor((n - N) / H)), fps = sr / H, LG = 10;
    const cs = new Float32Array(N / 2), sn = new Float32Array(N / 2), rv = new Uint16Array(N), wn = new Float32Array(N); for (let i = 0; i < N / 2; i++) { cs[i] = Math.cos(2 * Math.PI * i / N); sn[i] = -Math.sin(2 * Math.PI * i / N); } for (let i = 0; i < N; i++) { let r = 0; for (let b = 0; b < LG; b++) r |= ((i >> b) & 1) << (LG - 1 - b); rv[i] = r; wn[i] = .5 - .5 * Math.cos(2 * Math.PI * i / N); }
    const re = new Float32Array(N), im = new Float32Array(N), bd = [[30, 110], [180, 420], [1500, 5000], [7000, 14000]].map(([a, b]) => [Math.max(1, Math.round(a * N / sr)), Math.round(b * N / sr)]), E = bd.map(() => new Float32Array(F));
    for (let f = 0; f < F; f++) {
      for (let i = 0; i < N; i++) { re[rv[i]] = pcm[(f * H + i) * C + c] / 32768 * wn[i]; im[i] = 0; }
      for (let s = 2; s <= N; s <<= 1) { const h = s >> 1, st = N / s; for (let i = 0; i < N; i += s) for (let j = 0, k = 0; j < h; j++, k += st) { const a = i + j, b = a + h, tr = re[b] * cs[k] - im[b] * sn[k], ti = re[b] * sn[k] + im[b] * cs[k]; re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti; } }
      bd.forEach(([a, b], z) => { let s = 0; for (let k = a; k <= b; k++) s += re[k] * re[k] + im[k] * im[k]; E[z][f] = Math.sqrt(s); });
    }
    const flux = E.map(e => { const o = new Float32Array(F); for (let f = 3; f < F; f++) o[f] = Math.max(0, e[f] - Math.min(e[f - 1], e[f - 2], e[f - 3])); return o; });
    const top = flux.map(v => { const s = Array.from(v).filter(q => q > 0).sort((a, b) => a - b); return s[Math.floor(s.length * .985)] || 1; });
    const pick = (z, th) => { const v = flux[z], o = []; let last = -99; for (let f = 2; f < F - 2; f++) { if (v[f] < th * top[z] || v[f] < v[f - 1] || v[f] < v[f + 1] || v[f] < v[f - 2] || v[f] < v[f + 2]) continue; let m = 0; for (let j = Math.max(0, f - 14); j < f + 15 && j < F; j++) m += v[j]; if (v[f] < 2.2 * m / 29) continue; if (f - last < fps * .06) continue; o.push(f); last = f; } return o; };
    const near = (z, f) => { let m = 0; for (let j = Math.max(0, f - 3); j <= f + 3 && j < F; j++) m = Math.max(m, flux[z][j]); return m / top[z]; };
    const out = [], add = (f, p, v) => out.push([(f * H + N * .5) / sr, .1, p, Math.max(.15, Math.min(1, v))]);
    for (const f of pick(0, .3)) add(f, 36, near(0, f));
    /* a snare rattles on after the hit; the click of a kick is gone at once */
    const snare = f => { const q = E[2][Math.min(F - 1, f + 9)], w = Math.max(E[2][f], E[2][Math.min(F - 1, f + 1)], 1e-9); return near(1, f) > .28 && near(2, f) > .3 && (q > .22 * w || near(1, f) > .8 && near(0, f) < .5); };
    const S = pick(2, .3).filter(snare); for (const f of S) add(f, 38, near(2, f));
    /* hi-hats and cymbals: a cymbal is still loud a quarter of a second later, right before the next hit */
    const T = pick(3, .1), all = [...new Set([...T, ...pick(2, .3), ...pick(0, .3)])].sort((a, b) => a - b);
    for (const f of T) {
      const nx = all.find(z => z > f + 4) || F, e = Math.min(F - 1, nx - 3, f + Math.round(fps * .3)), pk = Math.max(E[3][f], E[3][Math.min(F - 1, f + 1)], E[3][Math.min(F - 1, f + 2)], 1e-9), h = near(3, f);
      let m = 1e9; for (let z = Math.min(e, f + Math.round(fps * .14)); z <= e; z++) m = Math.min(m, E[3][z]);
      add(f, e - f > fps * .13 && m > .35 * pk && h > .7 ? 49 : 42, h);
    }
    return out.sort((a, b) => a[0] - b[0]);
  }

  let got = null; const need = c => new Promise(ok => { got = ok; self.postMessage({ t: 'need', c }); });
  /* one channel at 32 kHz, the rate everything here was tuned for */
  const LO = 8000; /* rate of the small copies that are used to compare channels */

  /* The beat tracker answers "about when"; a click has to be exactly on the drums. This finds how far, on the whole song, the hits really are
     from the beats that were found: the middle value over all the beats, in seconds (0 when it is not clear). */
  const EH = 64;
  function env(x) { const e = new Float32Array(Math.floor(x.length / EH)); for (let i = 0; i < e.length; i++) { let s = 0; for (let j = i * EH; j < (i + 1) * EH; j++) s += x[j] * x[j]; e[i] = s / EH; } return e; }
  function phase(e, sr, beats) {
    const h = EH / sr, w = Math.round(.075 / h), o = []; let mx = 0; for (const v of e) if (v > mx) mx = v;
    for (const b of beats) { const c = Math.round(b / h); if (c < w + 8 || c + w + 8 >= e.length) continue; let best = 0, at = 0; for (let i = c - w; i <= c + w; i++) { const a = (e[i - 1] + e[i - 2] + e[i - 3] + e[i - 4]) / 4, z = (e[i] + e[i + 1] + e[i + 2]) / 3; if (z < mx * .003) continue; const r = Math.log((z + mx * 1e-5) / (a + mx * 1e-5)); if (r > best) { best = r; at = i; } } if (best > 1.1) o.push(at * h - b); }
    if (o.length < Math.max(8, beats.length * .2)) return 0; o.sort((a, b) => a - b); const md = o[o.length >> 1], q = o.filter(v => Math.abs(v - md) < .02).length / o.length; return q > .45 ? +md.toFixed(4) : 0;
  }

  async function run(m, say) {
    const { ch } = m, sr = 32000, n = Math.floor(m.n * sr / m.sr), C = ch.length, one = async c => { const x = await need(c); if (m.sr === sr) return x; const r = resample(x, 0, 1, m.sr, sr), o = new Int16Array(n); for (let q = 0; q < n; q++) o[q] = Math.max(-32768, Math.min(32767, r[q] * 32768)); return o; }, tr = {}, pk = {}, lv = {}, low = [], D = {}, en = {}, only = m.only === 'grid', mix = new Float32Array(n);
    for (let c = 0; c < C; c++) {
      const k = ch[c], x = await one(c), g = (k === 'vocals' ? .4 : k === 'drums' ? .6 : 1) / 32768; for (let q = 0; q < n; q++) mix[q] += x[q] * g;
      if (k === 'drums') en.d = env(x);
      if (only) { say(.8 * (c + 1) / C, k); continue; }
      pk[k] = peaks(x, 0, 1, sr); lv[k] = loud(pk[k]); if (k === 'drums') D[k] = drums(x, 0, 1, sr); else { const r = resample(x, 0, 1, sr, LO), o = new Int16Array(r.length); for (let q = 0; q < o.length; q++) o[q] = Math.max(-32768, Math.min(32767, r[q] * 32768)); low[c] = o; }
      say(.08 * (c + 1) / C, k);
    }
    const mx = Math.max(...Object.values(lv), 1e-6), P = only ? [] : ch.filter(k => k !== 'drums' && lv[k] > mx * .02); let i = 0;
    if (!only) for (const k of ch) {
      const c = ch.indexOf(k); let N = [];
      if (k === 'drums') { if (lv[k] > mx * .02) N = D[k]; }
      else if (P.includes(k)) {
        const o = RANGE[k] || RANGE.strings, j = i++; N = await pitched(resample(await one(c), 0, 1, sr, SR), o, x => say(.08 + .74 * (j + x) / P.length, k));
        N = N.filter(q => { let p = 0; const a = Math.floor(q[0] * PEAKS), b = Math.min(pk[k].length, a + 8); for (let z = a; z < b; z++) p = Math.max(p, pk[k][z]); return p > lv[k] * .06; });
        /* separation always leaks a little: a note is kept only where its pitch is really strong, compared with the same moment in the other channels */
        const pow = z => (t, l, p) => tone(low[z], 0, 1, LO, t, l, p), mine = pow(c);
        N = N.filter(q => { const me = mine(q[0] + .02, q[1], q[2]); for (let z = 0; z < C; z++) if (z !== c && low[z] && pow(z)(q[0] + .02, q[1], q[2]) * .3 > me) return false; return true; });
        N = tidy(N, mine, o.again || 1.5); if (o.mono) N = mono(N).filter(q => k !== 'vocals' || q[1] >= .1);
      }
      const g = 255 / (Math.max(...pk[k], 1e-6)), w = new Uint8Array(pk[k].length); for (let z = 0; z < w.length; z++) w[z] = Math.round(pk[k][z] * g);
      tr[k] = { n: N.map(q => [+q[0].toFixed(3), +q[1].toFixed(3), q[2], +q[3].toFixed(2)]), w };
    }
    say(.82, 'chords'); await tick();
if (typeof chordx === 'undefined') importScripts(base + '../cx.js');
    const r = await chordx(mix, sr, q => say(.82 + .17 * q, 'chords'));
    let off = en.d ? phase(en.d, sr, r.beats) : 0; if (!off) { for (let q = 0; q < n; q++) mix[q] *= 32768; off = phase(env(mix), sr, r.beats); }
    return { v: VERSION, off, dur: n / sr, bpm: r.bpm, key: r.key, beats: Array.from(r.beats, t => +t.toFixed(3)), bars: r.bars.map(b => ({ t: +b.t.toFixed(3), c: b.c })), tr };
  }

  let busy = false;
  self.onmessage = async ev => {
    const m = ev.data || {}; if (m.t === 'ch') { const g = got; got = null; if (g) g(m.x); return; } if (m.t !== 'run' || busy) return; busy = true;
    if (typeof m.ort === 'string' && /^http:\/\/localhost(:\d+)?\//.test(m.ort)) ORT = m.ort; /* local tests only */
    try { let l = -1; const r = await run(m, (x, s) => { const q = Math.round(x * 200); if (q !== l) { l = q; self.postMessage({ t: 'p', x, s }); } }); self.postMessage({ t: 'done', r }); }
    catch (e) { self.postMessage({ t: 'err', code: e && e.code || 'error', msg: String(e && e.message || e) }); } finally { busy = false; }
  };
})();
