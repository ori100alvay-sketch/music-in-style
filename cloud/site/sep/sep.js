/* Music in Style: separating the original song into vocals, guitar, piano, bass, drums and the rest, inside the browser.
   Runs as a Web Worker. The model is HT-Demucs v4, six instruments (htdemucs_6s, by Meta) in ONNX, with its weights stored as 16-bit numbers
   and widened back to 32-bit while it runs. Two changes in the file itself keep it small in memory (400 MB instead of 2.3 GB, same result):
   attention is worked out 336 queries at a time, and the batch size is left open, so the runtime cannot hold encoder buffers for the decoder.
   The spectrogram code around the model follows demucs-js by Kevin Gibbons (MIT), with the inverse STFT length
   fixed (the original read past the end of each row). Model runtime: onnxruntime-web 1.23.0 (MIT). See LICENSE.txt.

   Message in:  {t:'run', L:Int16Array, R:Int16Array, from?, gpu?}   (44.1 kHz stereo, transferred; from: first chunk, for a second worker)
                {t:'half', n}   (while running: stop at the middle of the song; answered with {t:'lim', k})
   Messages out: {t:'p', x:0..1, phase}   {t:'ep', ep}   {t:'blk', s:[Int16Array]}   {t:'done', ch:[...], n, ep}   {t:'err', msg, code}
   Each blk is the next stretch of the song: one interleaved stereo array per instrument, in the order of ch. The page writes it to the
   device at once, so a whole separated song is never held in memory. */
'use strict';
(function () {
  const SR = 44100, SEG = Math.floor(7.8 * SR), NFFT = 4096, HL = 1024, FR = 2048, PAD = 1536;
  const STRIDE = 292383; /* 6.63 s; the chunks (SEG) overlap by 15%: measured the same quality as 25%, in fewer steps */
  /* model output order, and the app's names for them (the app calls "the rest" strings) */
  const SRC = ['drums', 'bass', 'other', 'vocals', 'guitar', 'piano'];
  const OUT_CH = ['vocals', 'guitar', 'piano', 'bass', 'drums', 'strings'], PURE = [3, 4, 5, 1, 0]; /* the last one is made from what is left */
  const PART = 6000000, MODEL = { parts: 10, bytes: 59916173, key: 'htdemucs6-h-2' }, OLD = ['htdemucs-h-1', 'htdemucs6-h-1', 'htdemucs6-h-2:0', 'htdemucs6-h-2:1']; /* files m0.txt .. m9.txt */

  /* ---------- FFT (radix 2, tables made once) ---------- */
  const N = NFFT, LOG = 12, REV = new Uint16Array(N), COS = new Float64Array(N / 2), SIN = new Float64Array(N / 2);
  for (let i = 0; i < N; i++) { let r = 0; for (let b = 0; b < LOG; b++) r |= ((i >> b) & 1) << (LOG - 1 - b); REV[i] = r; }
  for (let i = 0; i < N / 2; i++) { COS[i] = Math.cos(2 * Math.PI * i / N); SIN[i] = -Math.sin(2 * Math.PI * i / N); }
  /* in place; sign -1 forward, +1 inverse (no 1/N scaling) */
  function fft(re, im, inv) {
    for (let i = 0; i < N; i++) { const j = REV[i]; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let size = 2; size <= N; size <<= 1) {
      const half = size >> 1, step = N / size;
      for (let i = 0; i < N; i += size) {
        for (let j = 0, k = 0; j < half; j++, k += step) {
          const c = COS[k], s = inv ? -SIN[k] : SIN[k], a = i + j, b = a + half;
          const xr = re[b] * c - im[b] * s, xi = re[b] * s + im[b] * c;
          re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
        }
      }
    }
  }
  const WIN = new Float64Array(N); for (let i = 0; i < N; i++) WIN[i] = 0.5 * (1 - Math.cos(2 * Math.PI * i / N));

  /* torch-style reflect padding of one row */
  function reflect(x, l, r) {
    const n = x.length, o = new Float32Array(n + l + r);
    o.set(x, l);
    for (let i = 0; i < l; i++) o[i] = x[l - i];
    for (let i = 0; i < r; i++) o[l + n + i] = x[n - 2 - i];
    return o;
  }

  /* demucs `spec`: per channel, pad, STFT (hann 4096, hop 1024, normalized, centred), drop the top bin, keep frames 2..2+le.
     Returns the magnitude-spectrogram input of the model: [1, 2*C, FR, le] with real/imag per channel. */
  function spec(rows, L) {
    const le = Math.ceil(L / HL), C = rows.length, out = new Float32Array(C * 2 * FR * le);
    const re = new Float64Array(N), im = new Float64Array(N), norm = 1 / Math.sqrt(N);
    for (let c = 0; c < C; c++) {
      const x = reflect(reflect(rows[c], PAD, PAD + le * HL - L), N / 2, N / 2);
      const oR = c * 2 * FR * le, oI = (c * 2 + 1) * FR * le;
      for (let t = 0; t < le; t++) {
        const st = (t + 2) * HL;
        for (let i = 0; i < N; i++) { re[i] = x[st + i] * WIN[i] * norm; im[i] = 0; }
        fft(re, im, false);
        for (let f = 0; f < FR; f++) { out[oR + f * le + t] = re[f]; out[oI + f * le + t] = im[f]; }
      }
    }
    return { data: out, le };
  }

  /* demucs `ispec` for two rows at once (same source, left and right channel), added into dst0/dst1.
     X is the model's frequency output [1,S,4,FR,le], read in place. */
  function ispecPair(X, s, le, L, dst0, dst1) {
    const T2 = le + 4, outLen = le * HL + 2 * PAD, y0 = new Float64Array(outLen), y1 = new Float64Array(outLen), ws = new Float64Array(outLen);
    const re = new Float64Array(N), im = new Float64Array(N), sc = Math.sqrt(N) / N;
    const plane = FR * le, base = s * 4 * plane;
    const r0 = base, i0 = base + plane, r1 = base + 2 * plane, i1 = base + 3 * plane;
    for (let f = 0; f < T2; f++) {
      const st = f * HL - N / 2;
      for (let i = 0; i < N; i++) { const j = st + i; if (j >= 0 && j < outLen) ws[j] += WIN[i] * WIN[i]; }
      const t = f - 2; if (t < 0 || t >= le) continue; /* padded frames are silent */
      /* Z = X0 + i*X1, both Hermitian; bin FR (Nyquist) is the padded zero */
      for (let k = 0; k < FR; k++) {
        const a = X[r0 + k * le + t], b = X[i0 + k * le + t], c = X[r1 + k * le + t], d = X[i1 + k * le + t];
        re[k] = a - d; im[k] = b + c;
        if (k > 0) { re[N - k] = a + d; im[N - k] = c - b; }
      }
      re[FR] = 0; im[FR] = 0;
      fft(re, im, true);
      for (let i = 0; i < N; i++) { const j = st + i; if (j >= 0 && j < outLen) { const w = WIN[i] * sc; y0[j] += re[i] * w; y1[j] += im[i] * w; } }
    }
    for (let n = 0; n < L; n++) { const j = n + PAD, w = ws[j] > 1e-8 ? ws[j] : 1; dst0[n] += y0[j] / w; dst1[n] += y1[j] / w; }
  }

  /* ---------- model download and session ---------- */
  const base = (typeof self !== 'undefined' && self.location) ? new URL('./', self.location.href).href : './';
  function idb(mode, fn) {
    return new Promise((ok, no) => {
      let r; try { r = indexedDB.open('mis-sep', 1); } catch (e) { return no(e); }
      r.onupgradeneeded = () => r.result.createObjectStore('f');
      r.onerror = () => no(r.error);
      r.onsuccess = () => {
        const d = r.result; let q;
        try { const t = d.transaction('f', mode); q = fn(t.objectStore('f')); t.oncomplete = () => { d.close(); ok(q && q.result); }; t.onerror = t.onabort = () => { d.close(); no(t.error); }; }
        catch (e) { d.close(); no(e); }
      };
    });
  }
  /* The model comes in ten parts (m0.txt .. m9.txt, base64 text, see gz.js). Each part is kept on the device as soon as it is complete,
     so a phone connection that drops in the middle of 60MB costs only the part it was in. */
  async function modelBytes(say) {
    try { const hit = await idb('readonly', s => s.get(MODEL.key)); if (hit && hit.byteLength === MODEL.bytes) return new Uint8Array(hit); } catch (e) { }
    const buf = new Uint8Array(MODEL.bytes), pk = i => MODEL.key + ':p' + i;
    for (let i = 0; i < MODEL.parts; i++) {
      const at = i * PART, size = Math.min(PART, MODEL.bytes - at);
      let b = null; try { const kept = await idb('readonly', s => s.get(pk(i))); if (kept && kept.byteLength === size) b = new Uint8Array(kept); } catch (e) { }
      if (!b) { b = await self.MStext(base + 'm' + i + '.txt', size, x => say((at + x * size) / MODEL.bytes)); if (i < MODEL.parts - 1) { try { await idb('readwrite', s => s.put(b.buffer, pk(i))); } catch (e) { } } }
      buf.set(b, at); say((at + size) / MODEL.bytes);
    }
    try { await idb('readwrite', s => { OLD.forEach(k => s.delete(k)); for (let i = 0; i < MODEL.parts; i++) s.delete(pk(i)); return s.put(buf.buffer, MODEL.key); }); } catch (e) { }
    return buf;
  }
  /* onnxruntime-web 1.23.0: the scripts (ort.js = ort.min.js, ortj.js = ort-wasm-simd-threaded.jsep.mjs) and the .wasm binary are
     files of this site, so the separation works without any other server and offline. The jsDelivr npm CDN is only a fallback
     for the scripts if the site's own copies can't be read. */
  let ORT_CDN = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.23.0/dist/';
  self.MSort = self.MSort || (async (b, cdn) => { /* loads ort into self.ort, returns the URL of its .mjs part */
    if (!self.ort) { try { importScripts(b + 'ort.js'); } catch (e) { } }
    if (!self.ort) { importScripts(cdn + 'ort.min.js'); return cdn + 'ort-wasm-simd-threaded.jsep.mjs'; }
    try { await import(b + 'ortj.js'); return b + 'ortj.js'; } catch (e) { return cdn + 'ort-wasm-simd-threaded.jsep.mjs'; }
  });
  let ORT_LOCAL = '', ortLib = null, sess = null, sessEp = '';
  async function session(say, avoidGpu) {
    if (sess && !(avoidGpu && sessEp === 'webgpu')) return sess;
    if (!ortLib) {
      let mjs; try { mjs = await self.MSort(ORT_LOCAL || base, ORT_CDN); } catch (e) { throw Object.assign(new Error('runtime'), { code: 'runtime' }); }
      ortLib = self.ort;
      if (!ortLib) throw Object.assign(new Error('runtime'), { code: 'runtime' });
      ortLib.env.wasm.wasmPaths = { mjs };
      try { importScripts(base + 'gz.js'); ortLib.env.wasm.wasmBinary = await self.MSwasm(base + 'ort.wasm'); } catch (e) { ortLib = null; throw Object.assign(new Error('runtime'), { code: 'runtime' }); }
      ortLib.env.wasm.numThreads = 1; ortLib.env.wasm.proxy = false;
      try { ortLib.env.logLevel = 'error'; } catch (e) { }
    }
    const bytes = await modelBytes(say);
    const eps = (!avoidGpu && self.navigator && navigator.gpu) ? ['webgpu', 'wasm'] : ['wasm'];
    let last;
    for (const ep of eps) {
      try {
        if (sess) { try { await Promise.race([sess.release(), new Promise(r => setTimeout(r, 4000))]); } catch (e) { } sess = null; }
        sess = await ortLib.InferenceSession.create(bytes, { executionProviders: [ep], enableCpuMemArena: false, enableMemPattern: false, logSeverityLevel: 3 /* no warnings in the console */,
          graphOptimizationLevel: ep === 'wasm' ? 'disabled' : 'all' /* on the CPU: no second, widened copy of the weights */ });
        sessEp = ep; return sess;
      } catch (e) { last = e; sess = null; }
    }
    throw Object.assign(new Error('session: ' + (last && last.message)), { code: 'session' });
  }

  /* one model step on a chunk of SEG samples: returns [left, right] for each source we use */
  async function step(s, mixL, mixR) {
    const ort = ortLib, z = spec([mixL, mixR], SEG), le = z.le;
    const wave = new Float32Array(2 * SEG); wave.set(mixL, 0); wave.set(mixR, SEG);
    const feeds = {}; feeds[s.inputNames[0]] = new ort.Tensor('float32', wave, [1, 2, SEG]); feeds[s.inputNames[1]] = new ort.Tensor('float32', z.data, [1, 4, FR, le]);
    const res = await s.run(feeds), X = res[s.outputNames[0]], Xt = res[s.outputNames[1]];
    const xd = X.data, td = Xt.data, out = [];
    if (X.dims[1] !== SRC.length || X.dims[2] !== 4 || X.dims[4] !== le || Xt.dims[3] !== SEG) throw Object.assign(new Error('shape'), { code: 'model' });
    for (let k = 0; k < SRC.length; k++) {
      if (!PURE.includes(k)) { out.push(null); continue; }
      const a = td.slice((k * 2) * SEG, (k * 2 + 1) * SEG), b = td.slice((k * 2 + 1) * SEG, (k * 2 + 2) * SEG);
      ispecPair(xd, k, le, SEG, a, b); out.push([a, b]);
    }
    try { X.dispose && X.dispose(); Xt.dispose && Xt.dispose(); } catch (e) { }
    return out;
  }

  /* LIM: the chunk this worker stops before (the page can lower it once, to give the second half of the song to a second worker) */
  let LIM = Infinity, AT = 0;
  async function separate(L, R, say, from, gpuOk) {
    const n = L.length, K0 = from || 0;
    /* normalise like demucs (whole-song mean and spread of the mono mix) */
    let mu = 0, sq = 0; for (let i = 0; i < n; i++) { const v = (L[i] + R[i]) / 65536; mu += v; sq += v * v; }
    mu /= n || 1; const sd = Math.sqrt(Math.max(1e-10, sq / (n || 1) - mu * mu));
    const g = 1 / (sd + 1e-8);

    let s = await session(x => say(0.3 * x, 'model'), gpuOk === false);
    say(0.3, 'start'); post({ t: 'ep', ep: sessEp });

    const W = new Float32Array(SEG); for (let i = 0; i < SEG; i++) W[i] = i <= SEG / 2 ? i + 1 : SEG - i;
    let mx = 0; for (let i = 0; i < SEG; i++) mx = Math.max(mx, W[i]); for (let i = 0; i < SEG; i++) W[i] /= mx;
    const acc = PURE.map(() => [new Float32Array(SEG), new Float32Array(SEG)]), wsum = new Float32Array(SEG);
    const total = Math.ceil(n / STRIDE), cL = new Float32Array(SEG), cR = new Float32Array(SEG);
    /* a worker that starts in the middle (from > 0) first runs the chunk before its own, only so that the overlap of its first chunk is
       complete, and throws that stretch away: so the two halves join into exactly the same result as one worker */
    let j = K0 * STRIDE;
    for (let k = K0, off = K0 * STRIDE; off < n && k < LIM; k++, off += STRIDE) {
      AT = k;
      if (k > K0) await new Promise(r => setTimeout(r, 0)); /* lets a {t:'half'} message from the page in between chunks */
      const len = Math.min(SEG, n - off), delta = SEG - len, start = off - Math.floor(delta / 2);
      cL.fill(0); cR.fill(0);
      for (let i = 0; i < SEG; i++) { const p = start + i; if (p >= 0 && p < n) { cL[i] = (L[p] / 32768 - mu) * g; cR[i] = (R[p] / 32768 - mu) * g; } }
      let y;
      /* a GPU that hangs never answers: after a minute and a half the chunk goes to the CPU */
      try { y = sessEp === 'webgpu' ? await Promise.race([step(s, cL, cR), new Promise((r, no) => setTimeout(() => no(new Error('gpu')), 90000))]) : await step(s, cL, cR); }
      catch (e) { if (sessEp === 'webgpu') { s = await session(() => { }, true); post({ t: 'ep', ep: sessEp }); y = await step(s, cL, cR); } else throw e; }
      /* a GPU that returns NaN: start the chunk again on the CPU */
      if (sessEp === 'webgpu' && !Number.isFinite(y[0][0][len >> 1] + y[3][1][len >> 2])) { s = await session(() => { }, true); post({ t: 'ep', ep: sessEp }); y = await step(s, cL, cR); }
      const tr = Math.floor(delta / 2);
      PURE.forEach((q, c) => { const [a, b] = y[q], [A, B] = acc[c]; for (let t = 0; t < len; t++) { A[t] += W[t] * a[tr + t]; B[t] += W[t] * b[tr + t]; } });
      for (let t = 0; t < len; t++) wsum[t] += W[t];
      /* everything before the next chunk is final: send it out. "The rest" is the song itself minus the other instruments, so nothing
         gets lost: all the channels together are exactly the original recording */
      const end = off + STRIDE >= n, last = end || k + 1 >= LIM, fin = end ? n : off + STRIDE, m = fin - j, out = OUT_CH.map(() => new Int16Array(m * 2)), cut = v => v > 32767 ? 32767 : v < -32768 ? -32768 : Math.round(v);
      for (let i = 0; i < m; i++) {
        const p = j + i, r = p - off, w = 32768 * sd / (wsum[r] || 1); let rl = L[p], rr = R[p];
        for (let c = 0; c < PURE.length; c++) { const l = cut(acc[c][0][r] * w), q = cut(acc[c][1][r] * w); out[c][2 * i] = l; out[c][2 * i + 1] = q; rl -= l; rr -= q; }
        out[PURE.length][2 * i] = cut(rl); out[PURE.length][2 * i + 1] = cut(rr);
      }
      if (!(from && k === K0)) post({ t: 'blk', s: out }, out.map(x => x.buffer)); j = fin;
      if (!last) { for (const A of acc.flat()) { A.copyWithin(0, STRIDE); A.fill(0, SEG - STRIDE); } wsum.copyWithin(0, STRIDE); wsum.fill(0, SEG - STRIDE); }
      const of = Math.min(LIM, total) - K0; say(0.3 + 0.7 * (k + 1 - K0) / of, 'run', k + 1 - K0 - (from ? 1 : 0), total);
    }
    return { n, j };
  }

  function post(m, tr) { try { self.postMessage(m, tr || []); } catch (e) { } }

  if (typeof importScripts === 'function') {
    let busy = false;
    self.onmessage = async ev => {
      const m = ev.data || {};
      /* {t:'half'}: stop at the middle of the song and say where, so a second worker can take the rest ({t:'lim', k}, k = 0: too late) */
      if (m.t === 'half') { const total = Math.ceil((m.n || 0) / STRIDE), k = Math.ceil(total / 2); if (busy && LIM === Infinity && AT + 2 < k && k < total) { LIM = k; post({ t: 'lim', k }); } else post({ t: 'lim', k: 0 }); return; }
      if (m.t !== 'run' || busy) return;
      if (typeof m.ort === 'string' && /^https?:\/\/localhost(:\d+)?\//.test(m.ort)) ORT_CDN = m.ort; /* local tests only */
      if (m.noLocalOrt === true && /^(localhost|127\.0\.0\.1)$/.test(self.location.hostname)) ORT_LOCAL = 'http://127.0.0.1:1/'; /* local tests only: check the CDN fallback */
      busy = true;
      try {
        let lastP = -1;
        const say = (x, phase, c, T) => { const q = Math.round(x * 1000); if (q !== lastP || c !== undefined) { lastP = q; post({ t: 'p', x, phase, c, T }); } };
        LIM = Infinity; AT = 0;
        const r = await separate(m.L, m.R || m.L.slice(), say, m.from > 0 ? m.from : 0, m.gpu);
        post({ t: 'done', ch: OUT_CH, n: r.n, j: r.j, ep: sessEp });
      } catch (e) {
        post({ t: 'err', code: (e && e.code) || 'error', msg: String(e && e.message || e) });
      } finally { busy = false; }
    };
  } else if (typeof module !== 'undefined') {
    module.exports = { spec, ispecPair, fft, separate, _setOrt: (o, sessFn) => { ortLib = o; }, _setSession: (s, ep) => { sess = s; sessEp = ep; }, SEG, SRC, OUT_CH };
  }
})();
