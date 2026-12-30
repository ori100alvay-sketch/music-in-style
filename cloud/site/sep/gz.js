/* Music in Style: loads the engine files and the model files.
   Claude serves only known file types: .wasm and .txt open, .bin is refused (HTTP 415). So the two engines (onnxruntime-web 1.23.0,
   ffmpeg core 0.12.10) are real .wasm files, and the numbers of the AI models are base64 text (.txt). Never add a .bin file to this site. */
self.MSwasm = async url => {
  const r = await fetch(url); if (!r.ok) throw Object.assign(new Error('engine ' + r.status), { code: 'runtime' });
  return r.arrayBuffer();
};
/* one base64 text file -> its bytes. size: the number of bytes expected (0 = any). say(0..1): how much of it has arrived. Four tries. */
self.MStext = async (url, size, say) => {
  let why = '';
  for (let tr = 0; tr < 4; tr++) {
    if (tr) await new Promise(r => setTimeout(r, 1500 * tr));
    try {
      const r = await fetch(url);
      if (!r.ok) { why = String(r.status); if (r.status >= 400 && r.status < 500 && r.status !== 408 && r.status !== 429) break; continue; }
      const got = []; let n = 0; const full = size ? Math.ceil(size / 3) * 4 : 0;
      if (r.body && r.body.getReader) { const rd = r.body.getReader(); for (; ;) { const { done, value } = await rd.read(); if (done) break; got.push(value); n += value.length; if (say && full) say(Math.min(1, n / full)); } }
      else { const a = new Uint8Array(await r.arrayBuffer()); got.push(a); n = a.length; }
      const t = new Uint8Array(n); let at = 0; for (const g of got) { t.set(g, at); at += g.length; } got.length = 0;
      while (n && t[n - 1] <= 32) n--;
      const out = new Uint8Array(n / 4 * 3 - (t[n - 1] === 61 ? 1 : 0) - (t[n - 2] === 61 ? 1 : 0)), D = new TextDecoder('latin1'); let o = 0;
      for (let i = 0; i < n; i += 262144) { const s = atob(D.decode(t.subarray(i, Math.min(n, i + 262144)))); for (let j = 0; j < s.length; j++) out[o++] = s.charCodeAt(j); }
      if (size && o !== size) { why = 'size ' + o; continue; }
      if (say) say(1);
      return out;
    } catch (e) { why = String(e && e.message || e); }
  }
  throw Object.assign(new Error('download ' + why), { code: 'download' });
};
