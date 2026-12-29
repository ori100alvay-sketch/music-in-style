/* Lossless packing for the separated instruments (the idea of FLAC, small enough to read): every sample comes back exactly as it was.
   A stretch of interleaved stereo Int16 becomes left and (left - right); each block of 256 is predicted from the samples before it,
   and only the small differences are written, in Rice codes. A quiet instrument therefore takes very little room on the phone. */
(() => {
'use strict';
const N = 256, ESC = 24;
function pack(x) {
  const n = x.length >> 1, o = new Uint8Array(16 + Math.ceil(n / N) * 4 + n * 12); let p = 0, acc = 0, nb = 0;
  const put = (v, k) => { while (k > 0) { const t = Math.min(k, 8 - nb); acc = acc << t | v >>> k - t & (1 << t) - 1; nb += t; k -= t; if (nb === 8) { o[p++] = acc; acc = 0; nb = 0; } } };
  o[p++] = 1; o[p++] = n & 255; o[p++] = n >> 8 & 255; o[p++] = n >> 16 & 255; const u = new Int32Array(N), E = [new Int32Array(N), new Int32Array(N), new Int32Array(N)];
  for (let c = 0; c < 2; c++) {
    let a = 0, b = 0, d = 0;
    for (let i = 0; i < n; i += N) {
      const m = Math.min(N, n - i); let s1 = 0, s2 = 0, s3 = 0;
      for (let j = 0; j < m; j++) { const q = (i + j) * 2, v = c ? x[q] - x[q + 1] : x[q], r1 = v - a, r2 = r1 - (a - b), r3 = r2 - (a - 2 * b + d); E[0][j] = r1; E[1][j] = r2; E[2][j] = r3; s1 += r1 < 0 ? -r1 : r1; s2 += r2 < 0 ? -r2 : r2; s3 += r3 < 0 ? -r3 : r3; d = b; b = a; a = v; }
      const w = s2 <= s1 ? s3 < s2 ? 2 : 1 : s3 < s1 ? 2 : 0, R = E[w], sm = [s1, s2, s3][w] * 2 / m; if (!sm) { put(3, 2); continue; }
      let k = 0; while (k < 20 && sm > 1 << k + 1) k++; put(w, 2); put(k, 5);
      for (let j = 0; j < m; j++) { const r = R[j], z = r >= 0 ? 2 * r : -2 * r - 1, h = z >>> k; if (h < ESC) { let t = h; while (t >= 8) { put(255, 8); t -= 8; } put((1 << t) - 1 << 1, t + 1); if (k) put(z & (1 << k) - 1, k); } else { put(0xFFFFFF, 24); put(z, 24); } }
    }
  }
  if (nb) put(0, 8 - nb); return o.slice(0, p).buffer;
}
function unpack(buf) {
  const o = new Uint8Array(buf), n = o[1] | o[2] << 8 | o[3] << 16, x = new Int16Array(n * 2); if (o[0] !== 1) throw Error('pack'); let p = 4, acc = 0, nb = 0;
  /* acc holds nb unread bits, never more than 31 */
  const get = k => { let v = 0; while (k > 0) { if (!nb) { acc = o[p++]; nb = 8; } const t = Math.min(k, nb); v = v << t | acc >>> nb - t & (1 << t) - 1; nb -= t; k -= t; } return v; };
  for (let c = 0; c < 2; c++) {
    let a = 0, b = 0, d = 0;
    for (let i = 0; i < n; i += N) {
      const m = Math.min(N, n - i), w = get(2), k = w === 3 ? 0 : get(5);
      for (let j = 0; j < m; j++) {
        let r = 0; if (w < 3) { let h = 0; for (;;) { if (!nb) { acc = o[p++]; nb = 8; } const f = ~acc << 32 - nb, z = f ? Math.min(nb, Math.clz32(f)) : nb; h += z; nb -= z; if (h >= ESC) { nb += h - ESC; h = ESC; break; } if (nb) { nb--; break; } } const z = h < ESC ? k ? h * (1 << k) + get(k) : h : get(24); r = z & 1 ? -(z + 1 >>> 1) : z >>> 1; }
        const v = w === 3 ? a : w === 0 ? r + a : w === 1 ? r + 2 * a - b : r + 3 * a - 3 * b + d; d = b; b = a; a = v; const q = (i + j) * 2; if (c) x[q + 1] = x[q] - v; else x[q] = v;
      }
    }
  }
  return x;
}
(typeof window !== 'undefined' ? window : globalThis).MSpack = { pack, unpack };
})();
