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
