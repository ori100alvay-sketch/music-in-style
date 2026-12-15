import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import { loadConfig } from '../src/config.js';
import { createApp } from '../src/app.js';

const realFetch = globalThis.fetch;

// A fake fetch for the outside services: routes are [matcher(url, init) -> Response|undefined].
export function fakeFetch(routes) {
  const calls = [];
  const fn = async (input, init = {}) => {
    const url = String(input instanceof URL ? input.href : input);
    calls.push({ url, init });
    for (const r of routes) {
      const out = await r(url, init, calls);
      if (out) return out;
    }
    return new Response(JSON.stringify({ error: `no fake route for ${url}` }), { status: 599 });
  };
  fn.calls = calls;
  return fn;
}

export const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } });

export async function startServer(env = {}, fetchImpl = fakeFetch([]), deps = {}) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mis-test-'));
  const config = loadConfig({ MIN_POLL_MS: '0', TMP_DIR: tmp, TRUST_PROXY: '0', ...env });
  const app = createApp(config, { fetch: fetchImpl, ...deps });
  const server = http.createServer(app);
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  return {
    base,
    app,
    config,
    fetch: (p, init) => realFetch(base + p, init),
    async close() {
      app.close();
      await new Promise((r) => server.close(r));
      fs.rmSync(tmp, { recursive: true, force: true });
    },
  };
}

// The smallest buffers that pass the audio check.
export const MP3 = Buffer.concat([Buffer.from('ID3'), Buffer.alloc(200, 1)]);
export const WAV = Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WAVE'), Buffer.alloc(100)]);

// Builds a ZIP like Python's zipfile does (deflate by default). CRCs are left at 0: the reader does not check them.
export async function makeZip(files, { method = 8 } = {}) {
  const { deflateRawSync } = await import('node:zlib');
  const locals = [];
  const cens = [];
  let offset = 0;
  for (const [name, content] of Object.entries(files)) {
    const data = Buffer.from(content);
    const body = method === 8 ? deflateRawSync(data) : data;
    const n = Buffer.from(name);
    const loc = Buffer.alloc(30);
    loc.writeUInt32LE(0x04034b50, 0); loc.writeUInt16LE(20, 4); loc.writeUInt16LE(method, 8);
    loc.writeUInt32LE(body.length, 18); loc.writeUInt32LE(data.length, 22); loc.writeUInt16LE(n.length, 26);
    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6); cen.writeUInt16LE(method, 10);
    cen.writeUInt32LE(body.length, 20); cen.writeUInt32LE(data.length, 24); cen.writeUInt16LE(n.length, 28); cen.writeUInt32LE(offset, 42);
    locals.push(loc, n, body);
    cens.push(cen, n);
    offset += loc.length + n.length + body.length;
  }
  const cenBuf = Buffer.concat(cens);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  const count = Object.keys(files).length;
  eocd.writeUInt16LE(count, 8); eocd.writeUInt16LE(count, 10); eocd.writeUInt32LE(cenBuf.length, 12); eocd.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cenBuf, eocd]);
}

export async function waitFor(fn, { tries = 200, ms = 10 } = {}) {
  for (let i = 0; i < tries; i += 1) {
    const v = await fn();
    if (v) return v;
    await new Promise((r) => setTimeout(r, ms));
  }
  throw new Error('waitFor: gave up');
}
