/* Music in Style: "lower the vocals" for the original song before (or without) the AI separation.
   The old way was the classic karaoke trick, left minus right: what sits in the middle (usually the singer) cancels out,
   but so does everything else in the middle above 150 Hz (snare, kick, cymbals), and the song collapses to one channel.
   This one works per frequency, a few hundred times a second: where left and right carry the same sound (the singer, in the middle)
   that frequency is turned down, and everything panned to a side stays at full level, in stereo, in its place.
   Below 150 Hz (bass, kick) and above 9 kHz (cymbals, air) nothing is touched.
   Short-time Fourier transform: 2048-sample frames, hop 512, square-root Hann windows (perfect reconstruction when nothing is turned down).
   Delay: N = 2048 samples (46 ms at 44.1 kHz); app.js (VRL) counts on it.
   Message in (or processorOptions): {d: 0..1} how deep (default 0.9, i.e. the singer drops by about 20 dB). */
const N = 2048, HOP = 512, LOG = 11, FR = N / 2;
class HkVocalRemove extends AudioWorkletProcessor {
  constructor(o) {
    super(); const F = n => new Float32Array(n);
    this.iL = F(N); this.iR = F(N); this.cnt = 0;            /* the last N samples in */
    this.aL = F(N); this.aR = F(N);                          /* overlap-add */
    this.qL = F(N); this.qR = F(N); this.qr = 0; this.qw = HOP; /* ready samples out; the first frame lands N samples after its first input = the delay */
    this.re = new Float64Array(N); this.im = new Float64Array(N);
    this.sLL = F(FR + 1); this.sRR = F(FR + 1); this.sLR = F(FR + 1); this.g = F(FR + 1).fill(1);
    const po = o && o.processorOptions; this.d = po && typeof po.d === 'number' ? po.d : 0.9; this.t0 = po && typeof po.t0 === 'number' ? po.t0 : 0.7;
    const W = this.W = F(N); for (let i = 0; i < N; i++) W[i] = Math.sqrt(0.5 * (1 - Math.cos(2 * Math.PI * i / N)));
    const REV = this.REV = new Uint16Array(N); for (let i = 0; i < N; i++) { let r = 0; for (let b = 0; b < LOG; b++) r |= ((i >> b) & 1) << (LOG - 1 - b); REV[i] = r; }
    this.C = new Float64Array(N / 2); this.S = new Float64Array(N / 2);
    for (let i = 0; i < N / 2; i++) { this.C[i] = Math.cos(2 * Math.PI * i / N); this.S[i] = -Math.sin(2 * Math.PI * i / N); }
    /* how much each bin may be turned down: 0 below 120 Hz, full from 200 Hz to 7 kHz, back to 0 at 10 kHz */
    const sr = sampleRate, B = this.B = F(FR + 1);
    for (let k = 0; k <= FR; k++) { const f = k * sr / N; B[k] = f < 120 ? 0 : f < 200 ? (f - 120) / 80 : f < 7000 ? 1 : f < 10000 ? (10000 - f) / 3000 : 0; }
    this.port.onmessage = e => { const x = e.data; if (x && typeof x.d === 'number') this.d = Math.max(0, Math.min(1, x.d)); };
  }
  fft(inv) {
    const re = this.re, im = this.im, REV = this.REV, C = this.C, S = this.S;
    for (let i = 0; i < N; i++) { const j = REV[i]; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let size = 2; size <= N; size <<= 1) {
      const half = size >> 1, step = N / size;
      for (let i = 0; i < N; i += size) for (let j = 0, k = 0; j < half; j++, k += step) {
        const c = C[k], s = inv ? -S[k] : S[k], a = i + j, b = a + half;
        const xr = re[b] * c - im[b] * s, xi = re[b] * s + im[b] * c;
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
      }
    }
  }
  frame() {
    const re = this.re, im = this.im, W = this.W, iL = this.iL, iR = this.iR, d = this.d;
    for (let i = 0; i < N; i++) { re[i] = iL[i] * W[i]; im[i] = iR[i] * W[i]; } /* left + i*right in one transform */
    this.fft(false);
    const sLL = this.sLL, sRR = this.sRR, sLR = this.sLR, g = this.g, B = this.B, a = 0.55;
    for (let k = 0; k <= FR; k++) {
      const m = (N - k) & (N - 1), zr = re[k], zi = im[k], wr = re[m], wi = im[m];
      const lr = (zr + wr) / 2, li = (zi - wi) / 2, rr = (zi + wi) / 2, ri = (wr - zr) / 2; /* L_k and R_k */
      sLL[k] = a * sLL[k] + (1 - a) * (lr * lr + li * li);
      sRR[k] = a * sRR[k] + (1 - a) * (rr * rr + ri * ri);
      sLR[k] = a * sLR[k] + (1 - a) * (lr * rr + li * ri);       /* Re(L * conj R) */
      const den = sLL[k] + sRR[k];
      const psi = den > 1e-12 ? 2 * sLR[k] / den : 0;          /* 1 only where left = right */
      let c = (psi - this.t0) / (0.93 - this.t0); c = c < 0 ? 0 : c > 1 ? 1 : c; c = c * c * (3 - 2 * c);
      const t = 1 - d * B[k] * c;
      g[k] = t < g[k] ? t : 0.5 * g[k] + 0.5 * t;               /* drop at once, come back over a few frames */
    }
    for (let k = 0; k <= FR; k++) {
      const m = (N - k) & (N - 1), G = g[k];
      if (k === 0 || k === FR) { re[k] *= G; im[k] *= G; continue; }
      re[k] *= G; im[k] *= G; re[m] *= G; im[m] *= G;          /* same real gain on L and R keeps the spectrum of each real */
    }
    this.fft(true);
    const aL = this.aL, aR = this.aR, sc = (HOP / (N / 2)) / N;  /* 1/N for the inverse, 1/2 for four overlapping windows */
    for (let i = 0; i < N; i++) { aL[i] += re[i] * W[i] * sc; aR[i] += im[i] * W[i] * sc; }
    const qL = this.qL, qR = this.qR;
    for (let i = 0; i < HOP; i++) { const p = (this.qw + i) % N; qL[p] = aL[i]; qR[p] = aR[i]; }
    this.qw = (this.qw + HOP) % N;
    aL.copyWithin(0, HOP); aR.copyWithin(0, HOP); aL.fill(0, N - HOP); aR.fill(0, N - HOP);
  }
  process(inputs, outputs) {
    const inp = inputs[0], out = outputs[0], oL = out[0], oR = out[1] || out[0];
    const n = oL.length, L = inp && inp[0], R = inp && (inp[1] || inp[0]);
    const iL = this.iL, iR = this.iR, qL = this.qL, qR = this.qR;
    for (let i = 0; i < n; i++) {
      iL[N - HOP + this.cnt] = L ? L[i] : 0; iR[N - HOP + this.cnt] = R ? R[i] : 0;
      if (++this.cnt === HOP) { this.frame(); iL.copyWithin(0, HOP); iR.copyWithin(0, HOP); this.cnt = 0; }
      oL[i] = qL[this.qr]; oR[i] = qR[this.qr]; qL[this.qr] = 0; qR[this.qr] = 0; this.qr = (this.qr + 1) % N;
    }
    return true;
  }
}
registerProcessor('hk-vrm', HkVocalRemove);
