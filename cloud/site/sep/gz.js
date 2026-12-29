/* Music in Style: the two engines (onnxruntime-web 1.23.0 and ffmpeg core 0.12.10) are kept gzipped, a third of the size, and opened on the device. */
self.MSwasm = async url => {
  const r = await fetch(url); if (!r.ok) throw Object.assign(new Error('engine ' + r.status), { code: 'runtime' });
  const b = new Uint8Array(await r.arrayBuffer()); if (b[0] !== 31 || b[1] !== 139) return b.buffer; /* the server already opened it */
  return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
};
