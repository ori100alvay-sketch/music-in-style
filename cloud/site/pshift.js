/* Music in Style: changes the pitch of the recording and keeps its speed (key change, and slow playback at the right pitch).
   A phase vocoder: the sound is stretched by the pitch ratio, frame by frame, and then read faster or slower by the same ratio.
   What keeps it clean:
   - every spectral peak turns as one piece with the bins around it (phase locking), so notes do not smear or tremble;
   - left and right always turn by the same angle, so the stereo picture stays where it was;
   - on a drum hit or a pick attack the phases start again from the recording itself, so attacks stay sharp;
   - the colour of voices and instruments stays as recorded (formants), so a voice moved up does not sound like a cartoon, nor moved down like a giant.
     Message {f:false} turns this off, {f:true} back on.
   Message in: the pitch ratio (2 to the power of semitones / 12). Its delay is (N / 2 + N / 2 / ratio + 190) samples; app.js (psLat) counts on it. */
/* the envelope: cepstrum kept up to Q0 samples, the tops of harmonics found MW bins around, at most LIM (12 dB) of correction, full only with PK0 + PK1 peaks or more */
const Q0 = 60, LIM = 1.38, FL = 1e-7, MW = 10, PK0 = 3, PK1 = 9, N = 4096, HS = 1024, M = 65536, MK = M - 1, OM = 32768, OK = OM - 1, TP = 16, PH = 256;
class HkPitchShift extends AudioWorkletProcessor {
  constructor(o) {
    super(); const F = n => new Float32Array(n);
    this.L = F(M); this.R = F(M); this.w = 0;          /* what came in */
    this.oL = F(OM); this.oR = F(OM); this.done = 0;   /* the stretched sound: ready up to `done` */
    this.ta = 0; this.rp = 0; this.r = 1; this.on = false;
    this.win = F(N); for (let i = 0; i < N; i++) this.win[i] = .5 - .5 * Math.cos(2 * Math.PI * i / N);
    this.re = F(N); this.im = F(N); this.pr = F(N); this.pi = F(N); this.H = N / 2 + 1;
    for (const k of ['aLr', 'aLi', 'aRr', 'aRi', 'bLr', 'bLi', 'bRr', 'bRi', 'yLr', 'yLi', 'yRr', 'yRi', 'oLr', 'oLi', 'oRr', 'oRi', 'mg', 'mp', 'ev', 'eg']) this[k] = F(this.H);
    this.cos = F(N / 2); this.sin = F(N / 2); for (let i = 0; i < N / 2; i++) { this.cos[i] = Math.cos(2 * Math.PI * i / N); this.sin[i] = Math.sin(2 * Math.PI * i / N); }
    this.rev = new Uint16Array(N); for (let i = 0, b = Math.log2(N); i < N; i++) { let x = i, y = 0; for (let j = 0; j < b; j++) { y = y << 1 | x & 1; x >>= 1; } this.rev[i] = y; }
    this.pk = new Int32Array(this.H); this.fm = true; this.cr = F(N); this.ci = F(N); this.flux = 0; this.first = true; this.tab = F((PH + 1) * TP); this.table(1);
    /* an offline render ("a file of the original song", app.js) gives the ratio and the voice colour at the start, so the very first frame is already right */
    { const q = o && o.processorOptions; if (q) { if ('f' in q) this.fm = !!q.f; const v = +q.r; if (v > .2 && v < 5) { this.r = v; this.table(Math.min(1, 1 / v)); } } }
    this.port.onmessage = e => { if (e.data && typeof e.data === 'object') { if ('f' in e.data) this.fm = !!e.data.f; return; } const v = +e.data; if (v > .2 && v < 5) { this.r = v; this.table(Math.min(1, 1 / v)); } };
  }
  table(c) { for (let p = 0; p <= PH; p++) { let s = 0; for (let t = 0; t < TP; t++) { const x = t - TP / 2 + 1 - p / PH, y = x * c, v = (Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * y) / (Math.PI * y)) * (.5 + .5 * Math.cos(Math.PI * Math.max(-1, Math.min(1, x / (TP / 2))))); this.tab[p * TP + t] = v; s += v; } for (let t = 0; t < TP; t++) this.tab[p * TP + t] /= s; } }
  fft(re, im) {
    const rev = this.rev, C = this.cos, S = this.sin; for (let i = 0; i < N; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let i = 0; i < N; i += 4) { const a = re[i] + re[i + 1], b = im[i] + im[i + 1], c = re[i] - re[i + 1], d = im[i] - im[i + 1], e = re[i + 2] + re[i + 3], f = im[i + 2] + im[i + 3], g = re[i + 2] - re[i + 3], h = im[i + 2] - im[i + 3]; re[i] = a + e; im[i] = b + f; re[i + 2] = a - e; im[i + 2] = b - f; re[i + 1] = c + h; im[i + 1] = d - g; re[i + 3] = c - h; im[i + 3] = d + g; }
    for (let h = 4; h < N; h <<= 1) { const st = N / (2 * h); for (let k = 0; k < h; k++) { const c = C[k * st], s = S[k * st]; for (let i = k; i < N; i += 2 * h) { const j = i + h, x = re[j] * c + im[j] * s, y = im[j] * c - re[j] * s; re[j] = re[i] - x; im[j] = im[i] - y; re[i] += x; im[i] += y; } } }
  }
  /* the spectrum of both channels around one moment, from a single transform */
  spec(at, Lr, Li, Rr, Ri) {
    const { re, im, win, L, R, H } = this, s = at - N / 2; for (let i = 0; i < N; i++) { const q = s + i & MK; re[i] = L[q] * win[i]; im[i] = R[q] * win[i]; } this.fft(re, im);
    for (let k = 0; k < H; k++) { const j = N - k & N - 1; Lr[k] = (re[k] + re[j]) / 2; Li[k] = (im[k] - im[j]) / 2; Rr[k] = (im[k] + im[j]) / 2; Ri[k] = (re[j] - re[k]) / 2; }
  }
  /* one frame is done in three parts, one part per audio block, so a slow phone never has to do all of it within one block */
  part() {
    const T = this; if (!T.st) { T.at = Math.round(T.ta); T.spec(T.at, T.aLr, T.aLi, T.aRr, T.aRi); T.st = 1; }
    else if (T.st === 1) { T.spec(T.at - HS, T.bLr, T.bLi, T.bRr, T.bRi); T.st = 2; } else if (T.st === 2) { T.env(); T.st = 3; } else { T.frame(); T.st = 0; }
  }

  /* the colour of the sound (its spectral envelope: the formants of a voice, the body of a guitar) stays where it was, and only the notes move.
     The envelope is the spectrum smoothed through its cepstrum; eg[k] is how much bin k must change so that, after the shift, it sits on the old envelope. */
  env() {
    const T = this, H = T.H, r = T.r, eg = T.eg, ev = T.ev; if (!T.fm || Math.abs(r - 1) < 1e-4) { eg.fill(1); return; }
    const { aLr, aLi, aRr, aRi, cr, ci } = T; let mx = 0;
    for (let k = 0; k < H; k++) { const m = aLr[k] ** 2 + aLi[k] ** 2 + aRr[k] ** 2 + aRi[k] ** 2; ev[k] = m; if (m > mx) mx = m; }
    if (mx < 1e-14) { eg.fill(1); return; }
    /* a sound of one or two pure notes has no envelope to keep: the correction fades out as the spectrum gets sparse */
    let np = 0; for (let k = 2; k < H - 2; k++) if (ev[k] > mx * 1e-4 && ev[k] > ev[k - 1] && ev[k] >= ev[k + 1] && ev[k] > ev[k - 2] && ev[k] >= ev[k + 2]) np++;
    const al = Math.max(0, Math.min(1, (np - PK0) / PK1)); if (!al) { eg.fill(1); return; }
    const fl = mx * FL; for (let k = 0; k < H; k++) ev[k] = .5 * Math.log(ev[k] + fl);
    /* the envelope runs over the tops of the harmonics, not through the gaps between them */
    { const W = MW, mp = T.mp2 || (T.mp2 = new Float32Array(H)); mp.set(ev); for (let k = 0; k < H; k++) { let m = -1e9; for (let j = Math.max(0, k - W), z = Math.min(H - 1, k + W); j <= z; j++) if (mp[j] > m) m = mp[j]; ev[k] = m; } }
    for (let k = 0; k < H; k++) { const v = ev[k]; cr[k] = v; ci[k] = 0; if (k && k < H - 1) { cr[N - k] = v; ci[N - k] = 0; } }
    T.fft(cr, ci); const Q = Q0; for (let i = 0; i < N; i++) { const q = i < N / 2 ? i : N - i, w = q <= Q ? (q < Q * .75 ? 1 : .5 + .5 * Math.cos(Math.PI * (q - Q * .75) / (Q * .25))) : 0; cr[i] *= w / N; ci[i] = 0; }
    T.fft(cr, ci); for (let k = 0; k < H; k++) ev[k] = cr[k];
    for (let k = 0; k < H; k++) { const x = k * r, i = Math.floor(x), u = x - i, e = i + 1 < H ? ev[i] * (1 - u) + ev[i + 1] * u : ev[H - 1]; let d = e - ev[k]; d = d > LIM ? LIM : d < -LIM ? -LIM : d; eg[k] = Math.exp(d * al); }
  }
  frame() {
    const T = this, H = T.H, { aLr, aLi, aRr, aRi, bLr, bLi, bRr, bRi, yLr, yLi, yRr, yRi, mg, mp, pk, re, im, win } = T;
    let up = 0, all = 1e-9; for (let k = 0; k < H; k++) { mg[k] = Math.sqrt(aLr[k] ** 2 + aLi[k] ** 2 + aRr[k] ** 2 + aRi[k] ** 2); if (k > 8) { const w = Math.sqrt(k), d = mg[k] - mp[k]; if (d > 0) up += d * w; all += mg[k] * w; } }
    const fx = up / all, hit = T.first || fx > .42 && fx > T.flux * 1.35; T.flux = fx; mp.set(mg); T.first = false;
    let n = 0; for (let k = 2; k < H - 2; k++) if (mg[k] > mg[k - 1] && mg[k] >= mg[k + 1] && mg[k] > mg[k - 2] && mg[k] >= mg[k + 2]) pk[n++] = k;
    let from = 0; const turn = (a, z, c, s) => { for (let k = a; k < z; k++) { yLr[k] = aLr[k] * c - aLi[k] * s; yLi[k] = aLr[k] * s + aLi[k] * c; yRr[k] = aRr[k] * c - aRi[k] * s; yRi[k] = aRr[k] * s + aRi[k] * c; } };
    if (hit || !n) turn(0, H, 1, 0);
    else {
      const { oLr, oLi, oRr, oRi } = T; oLr.set(yLr); oLi.set(yLi); oRr.set(yRr); oRi.set(yRi);
      for (let i = 0; i < n; i++) {
        const p = pk[i]; let z = H; if (i + 1 < n) { z = p; let lo = 1e9; for (let k = p; k <= pk[i + 1]; k++) if (mg[k] < lo) { lo = mg[k]; z = k; } }
        /* how far the output already is from the recording at this peak: old output x conj(recording one step ago) */
        let c = oLr[p] * bLr[p] + oLi[p] * bLi[p] + oRr[p] * bRr[p] + oRi[p] * bRi[p], s = oLi[p] * bLr[p] - oLr[p] * bLi[p] + oRi[p] * bRr[p] - oRr[p] * bRi[p]; const m = Math.hypot(c, s); if (m > 1e-20) { c /= m; s /= m; } else { c = 1; s = 0; }
        turn(from, z, c, s); from = z;
      }
    }
    { const eg = T.eg; if (T.fm && Math.abs(T.r - 1) > 1e-4) for (let k = 0; k < H; k++) { const g = eg[k]; yLr[k] *= g; yLi[k] *= g; yRr[k] *= g; yRi[k] *= g; } }
    /* back to sound, both channels in one transform; HS = N / 4 with a squared Hann window adds up to 1.5 */
    for (let k = 0; k < H; k++) { const j = N - k & N - 1; re[k] = yLr[k] - yRi[k]; im[k] = -(yLi[k] + yRr[k]); if (j !== k) { re[j] = yLr[k] + yRi[k]; im[j] = -(yRr[k] - yLi[k]); } } T.fft(re, im);
    const g = 1 / (N * 1.5), o = T.done, oL = T.oL, oR = T.oR; for (let i = 0; i < N; i++) { const q = o + i & OK; if (i >= N - HS) { oL[q] = 0; oR[q] = 0; } oL[q] += re[i] * win[i] * g; oR[q] -= im[i] * win[i] * g; }
    T.done += HS; T.ta += HS / T.r;
  }
  process(I, O) {
    const o = O[0]; if (!o || !o.length) return true; const n = o[0].length, a = I[0] && I[0][0], b = I[0] && I[0][1] || a, T = this;
    for (let i = 0; i < n; i++) { const q = T.w + i & MK; T.L[q] = a ? a[i] : 0; T.R[q] = b ? b[i] : 0; } T.w += n;
    if (!T.on) { T.on = true; T.ta = T.w - N / 2; T.rp = T.done - TP - T.r * 128 * 4; T.st = 0; }
    const A = o[0], B = o[1], r = T.r, tab = T.tab;
    for (let i = 0; i < n; i++) {
      const f = Math.floor(T.rp), x = (T.rp - f) * PH, p = Math.floor(x), u = x - p; let l = 0, h = 0, t0 = p * TP;
      /* everything the filter needs must be finished */
      while (f + TP / 2 >= T.done) { if (!T.st && Math.round(T.ta) + N / 2 > T.w) T.ta = T.w - N / 2; /* only just after the ratio changed */ T.part(); }
      for (let t = 0; t < TP; t++) { const c = tab[t0 + t] * (1 - u) + tab[t0 + TP + t] * u, q = f - TP / 2 + 1 + t & OK; l += T.oL[q] * c; h += T.oR[q] * c; }
      A[i] = l; if (B) B[i] = h; T.rp += r;
    }
    if ((T.st || T.rp + TP / 2 + 5 * 128 * r >= T.done) && (T.st || Math.round(T.ta) + N / 2 <= T.w)) T.part();
    return true;
  }
}
registerProcessor('hk-pshift', HkPitchShift);
