import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { startServer, fakeFetch, json, MP3, makeZip, waitFor } from '../test-support/helpers.js';
import { extractZip } from '../src/zip.js';

const W = 'https://worker.example.com';
const ENV = { PUBLIC_BASE_URL: 'https://mis.example.com', DEMUCS_WORKER_URL: `${W}/`, DEMUCS_WORKER_TOKEN: 'shh' };
const wav = (n) => Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WAVE'), Buffer.alloc(n, 7)]);
const noSleep = { sleep: async () => {} };

async function uploadAndStart(s, body = MP3) {
  const { uploadId } = await (await s.fetch('/api/uploads', { method: 'POST', body, headers: { 'Content-Type': 'audio/mpeg' } })).json();
  return s.fetch('/api/stems', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ uploadId }) });
}

test('zip reader extracts stored and deflated entries and skips unsafe names', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mis-zip-'));
  try {
    for (const method of [0, 8]) {
      const zip = path.join(dir, `a${method}.zip`);
      fs.writeFileSync(zip, await makeZip({ 'vocals.wav': 'v'.repeat(5000), 'sub/drums.wav': 'd', '../evil.wav': 'x', 'notes.txt': 'n', 'empty.wav': '' }, { method }));
      const out = path.join(dir, `out${method}`);
      fs.mkdirSync(out);
      const files = await extractZip(zip, out, { accept: (n) => n.endsWith('.wav') });
      assert.deepEqual(files.map((f) => f.name).sort(), ['drums.wav', 'empty.wav', 'evil.wav', 'vocals.wav']);
      assert.equal(fs.readFileSync(path.join(out, 'vocals.wav'), 'utf8'), 'v'.repeat(5000));
      assert.ok(!fs.existsSync(path.join(dir, 'evil.wav')), 'nothing is written outside the folder');
    }
    const bad = path.join(dir, 'bad.zip');
    fs.writeFileSync(bad, 'not a zip at all, just text that is long enough');
    await assert.rejects(extractZip(bad, dir), /not a ZIP/);
    const big = path.join(dir, 'big.zip');
    fs.writeFileSync(big, await makeZip({ 'vocals.wav': 'v'.repeat(10000) }));
    await assert.rejects(extractZip(big, dir, { maxTotalBytes: 100 }), /too large/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('worker engine: wakes the worker, separates, serves the four WAV stems from this server', async () => {
  let healthCalls = 0;
  let sent = null;
  const zip = await makeZip({ 'vocals.wav': wav(400), 'drums.wav': wav(300), 'bass.wav': wav(200), 'other.wav': wav(100) });
  const f = fakeFetch([
    (url) => url === `${W}/health` && (++healthCalls < 3 ? new Response('waking', { status: 502 }) : json({ ok: true, engine: 'demucs', readyForSeparation: false })),
    (url, init) => {
      if (url !== `${W}/separate`) return undefined;
      const file = init.body.get('audio');
      sent = { token: init.headers['X-Worker-Token'], name: file?.name, size: file?.size, method: init.method };
      if (init.headers['X-Worker-Token'] !== 'shh') return json({ detail: 'Unauthorized.' }, 401);
      return new Response(zip, { status: 200, headers: { 'content-type': 'application/zip' } });
    },
  ]);
  const s = await startServer(ENV, f, noSleep);
  try {
    const h = await (await s.fetch('/health')).json();
    assert.equal(h.stems.provider, 'worker');
    assert.equal(h.stems.ready, true);
    const start = await uploadAndStart(s);
    assert.equal(start.status, 202);
    const { jobId, provider } = await start.json();
    assert.equal(provider, 'demucs-worker');
    const st = await waitFor(async () => { const r = await (await s.fetch(`/api/stems/${jobId}`)).json(); return r.status !== 'processing' && r; });
    assert.equal(st.status, 'succeeded', st.error);
    assert.equal(healthCalls, 3, 'kept asking /health until the worker woke up');
    assert.deepEqual(sent, { token: 'shh', name: 'upload.mp3', size: MP3.length, method: 'POST' });
    assert.deepEqual(st.stems.map((x) => x.name).sort(), ['bass', 'drums', 'other', 'vocals']);
    assert.match(st.note, /4 stems/);
    const file = await s.fetch(`/api/stems/${jobId}/files/vocals`);
    assert.equal(file.status, 200);
    assert.equal(file.headers.get('content-type'), 'audio/wav');
    assert.equal(Buffer.from(await file.arrayBuffer()).length, wav(400).length);
    const part = await s.fetch(`/api/stems/${jobId}/files/drums`, { headers: { Range: 'bytes=0-3' } });
    assert.equal(part.status, 206);
    assert.equal(Buffer.from(await part.arrayBuffer()).toString(), 'RIFF');
    assert.equal((await s.fetch(`/api/stems/${jobId}/files/drums`, { headers: { Range: 'bytes=999999-' } })).status, 416);
    assert.equal((await s.fetch(`/api/stems/${jobId}/files/piano`)).status, 404);
  } finally { await s.close(); }
});

test('worker engine: a wrong token is reported clearly and never echoed', async () => {
  const f = fakeFetch([
    (url) => url === `${W}/health` && json({ ok: true, engine: 'demucs' }),
    (url) => url === `${W}/separate` && json({ detail: 'Unauthorized.' }, 401),
  ]);
  const s = await startServer({ ...ENV, DEMUCS_WORKER_TOKEN: 'wrong-secret-value' }, f, noSleep);
  try {
    const { jobId } = await (await uploadAndStart(s)).json();
    const st = await waitFor(async () => { const r = await (await s.fetch(`/api/stems/${jobId}`)).json(); return r.status !== 'processing' && r; });
    assert.equal(st.status, 'failed');
    assert.match(st.error, /DEMUCS_WORKER_TOKEN/);
    assert.ok(!JSON.stringify(st).includes('wrong-secret-value'));
  } finally { await s.close(); }
});

test('worker engine: a worker that never wakes, or has no Demucs, fails the job', async () => {
  const f = fakeFetch([(url) => url === `${W}/health` && new Response('', { status: 502 })]);
  const s = await startServer({ ...ENV, DEMUCS_WORKER_WAKE_SECONDS: '0' }, f, noSleep);
  try {
    const { jobId } = await (await uploadAndStart(s)).json();
    const st = await waitFor(async () => { const r = await (await s.fetch(`/api/stems/${jobId}`)).json(); return r.status !== 'processing' && r; });
    assert.match(st.error, /did not wake up/);
  } finally { await s.close(); }
  const g = fakeFetch([(url) => url === `${W}/health` && json({ ok: false })]);
  const t = await startServer(ENV, g, noSleep);
  try {
    const { jobId } = await (await uploadAndStart(t)).json();
    const st = await waitFor(async () => { const r = await (await t.fetch(`/api/stems/${jobId}`)).json(); return r.status !== 'processing' && r; });
    assert.match(st.error, /not installed/);
  } finally { await t.close(); }
});

test('worker engine: falls back to Replicate only when STEMS_FALLBACK is set', async () => {
  const f = fakeFetch([
    (url) => url === `${W}/health` && json({ ok: true, engine: 'demucs' }),
    (url) => url === `${W}/separate` && json({ detail: 'Demucs could not separate this audio on the current server resources.' }, 503),
    (url, init) => url.startsWith('https://api.replicate.com/v1/predictions') && init.method === 'POST' && json({ id: 'fb1', status: 'starting' }, 201),
    (url) => url === 'https://api.replicate.com/v1/predictions/fb1' && json({ id: 'fb1', status: 'succeeded', output: { stems: [{ name: 'vocals', audio: 'https://replicate.delivery/x/vocals.mp3' }] } }),
  ]);
  const s = await startServer({ ...ENV, STEMS_FALLBACK: 'replicate', REPLICATE_API_TOKEN: 'r8' }, f, noSleep);
  try {
    const h = await (await s.fetch('/health')).json();
    assert.deepEqual(h.stems.fallback, { provider: 'replicate', ready: true });
    const { jobId } = await (await uploadAndStart(s)).json();
    const st = await waitFor(async () => { const r = await (await s.fetch(`/api/stems/${jobId}`)).json(); return r.status === 'succeeded' && r; });
    assert.equal(st.provider, 'replicate-demucs');
    assert.deepEqual(st.stems.map((x) => x.name), ['vocals']);
  } finally { await s.close(); }
  const t = await startServer(ENV, f, noSleep);
  try {
    const { jobId } = await (await uploadAndStart(t)).json();
    const st = await waitFor(async () => { const r = await (await t.fetch(`/api/stems/${jobId}`)).json(); return r.status !== 'processing' && r; });
    assert.equal(st.status, 'failed', 'no paid engine is used unless you set one');
    assert.match(st.error, /current server resources/);
  } finally { await t.close(); }
});

test('worker engine: setup problems, file types and a busy queue', async () => {
  for (const [env, re] of [[{ DEMUCS_WORKER_URL: '' }, /DEMUCS_WORKER_URL is not set/], [{ DEMUCS_WORKER_URL: 'http://worker.example.com' }, /https/], [{ DEMUCS_WORKER_TOKEN: '' }, /DEMUCS_WORKER_TOKEN is not set/]]) {
    const s = await startServer({ ...ENV, ...env });
    try {
      const h = await (await s.fetch('/health')).json();
      assert.equal(h.stems.ready, false);
      assert.match(h.stems.problem, re);
      assert.equal((await uploadAndStart(s)).status, 503);
    } finally { await s.close(); }
  }
  // A worker that hangs keeps the one slot busy, so later songs queue up to the limit.
  const f = fakeFetch([(url) => url === `${W}/health` && new Promise(() => {})]);
  const s = await startServer({ ...ENV, DEMUCS_WORKER_QUEUE_MAX: '1' }, f, noSleep);
  try {
    // Video and webm files are taken too: the worker reads the sound out of them with ffmpeg.
    const webm = Buffer.from([0x1a, 0x45, 0xdf, 0xa3, ...Buffer.alloc(40)]);
    assert.equal((await uploadAndStart(s, webm)).status, 202);
    const second = await uploadAndStart(s);
    assert.equal(second.status, 202);
    const { jobId } = await second.json();
    assert.equal((await (await s.fetch(`/api/stems/${jobId}`)).json()).phase, 'queued');
    const third = await uploadAndStart(s);
    assert.equal(third.status, 503);
    assert.match((await third.json()).error, /busy/);
  } finally { await s.close(); }
});

test('stems engine status: asleep, ready, not set up, and cached', async () => {
  let up = false;
  let calls = 0;
  const f = fakeFetch([(url) => {
    if (url !== `${W}/health`) return undefined;
    calls += 1;
    return up ? json({ ok: true, engine: 'demucs', readyForSeparation: true, model: 'mdx_q' }) : new Response('', { status: 502 });
  }]);
  let t = 1_000_000;
  const s = await startServer(ENV, f, { ...noSleep, now: () => t });
  try {
    let st = await (await s.fetch('/api/stems/engine')).json();
    assert.equal(st.provider, 'worker');
    assert.equal(st.state, 'asleep');
    assert.deepEqual(st.stems, ['vocals', 'drums', 'bass', 'other']);
    up = true;
    st = await (await s.fetch('/api/stems/engine')).json();
    assert.equal(st.state, 'asleep', 'cached for 30 seconds');
    assert.equal(calls, 1);
    t += 31_000;
    st = await (await s.fetch('/api/stems/engine')).json();
    assert.equal(st.state, 'ready');
    assert.equal(st.model, 'mdx_q');
    assert.equal(st.busy, false);
  } finally { await s.close(); }
  const n = await startServer({ ...ENV, DEMUCS_WORKER_TOKEN: '' });
  try {
    const st = await (await n.fetch('/api/stems/engine')).json();
    assert.equal(st.configured, false);
    assert.match(st.problem, /DEMUCS_WORKER_TOKEN/);
  } finally { await n.close(); }
  const r = await startServer({ STEMS_PROVIDER: 'replicate', REPLICATE_API_TOKEN: 'r8', PUBLIC_BASE_URL: 'https://mis.example.com' });
  try {
    const st = await (await r.fetch('/api/stems/engine')).json();
    assert.deepEqual(st, { provider: 'replicate', configured: true });
  } finally { await r.close(); }
});

test('worker engine: six AAC stems from htdemucs_6s are served as m4a, and /api/stems/engine lists them', async () => {
  const six = ['vocals', 'drums', 'bass', 'guitar', 'piano', 'other'];
  const m4a = (n) => Buffer.concat([Buffer.alloc(4), Buffer.from('ftypM4A '), Buffer.alloc(n, 3)]);
  const zip = await makeZip(Object.fromEntries(six.map((k, i) => [`${k}.m4a`, m4a(200 + i)])));
  const f = fakeFetch([
    (url) => url === `${W}/health` && json({ ok: true, engine: 'demucs', readyForSeparation: true, model: 'htdemucs_6s', stems: ['drums', 'bass', 'other', 'vocals', 'guitar', 'piano'] }),
    (url) => url === `${W}/separate` && new Response(zip, { status: 200, headers: { 'content-type': 'application/zip' } }),
  ]);
  const s = await startServer(ENV, f, noSleep);
  try {
    const eng = await (await s.fetch('/api/stems/engine')).json();
    assert.deepEqual([...eng.stems].sort(), [...six].sort());
    const start = await uploadAndStart(s);
    assert.equal(start.status, 202);
    const { jobId } = await start.json();
    const done = await waitFor(async () => {
      const j = await (await s.fetch(`/api/stems/${jobId}`)).json();
      return j.status === 'succeeded' ? j : null;
    });
    assert.deepEqual(done.stems.map((x) => x.name).sort(), [...six].sort());
    assert.match(done.note, /6 stems/);
    const g = await s.fetch(new URL(done.stems.find((x) => x.name === 'guitar').url).pathname);
    assert.equal(g.status, 200);
    assert.equal(g.headers.get('content-type'), 'audio/mp4');
    assert.match(g.headers.get('content-disposition'), /guitar\.m4a/);
  } finally { await s.close(); }
});
