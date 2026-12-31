import test from 'node:test';
import assert from 'node:assert/strict';
import { startServer, MP3, makeZip } from '../test-support/helpers.js';

const ENV = { PUBLIC_BASE_URL: 'https://mis.example.com', STEMS_PROVIDER: 'pull', DEMUCS_WORKER_TOKEN: 'shh' };
const wav = (n) => Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WAVE'), Buffer.alloc(n, 7)]);
const W = { 'X-Worker-Token': 'shh' };

async function upload(s) {
  const r = await s.fetch('/api/uploads', { method: 'POST', body: MP3, headers: { 'Content-Type': 'audio/mpeg' } });
  return (await r.json()).uploadId;
}
const start = (s, uploadId) => s.fetch('/api/stems', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ uploadId }) });

test('pull worker: a home computer takes the song, separates it and sends the stems back', async () => {
  const s = await startServer(ENV);
  try {
    // no computer seen yet: the site is told at once, so it can separate in the phone instead
    let r = await start(s, await upload(s));
    assert.equal(r.status, 503);
    assert.equal((await r.json()).code, 'worker_offline');
    assert.equal((await (await s.fetch('/api/stems/engine')).json()).state, 'offline');
    // wrong token
    assert.equal((await s.fetch('/api/worker/next?wait=0', { headers: { 'X-Worker-Token': 'nope' } })).status, 401);
    // heartbeat
    assert.equal((await s.fetch('/api/worker/next?wait=0&stems=vocals,drums,bass,guitar,piano,other', { headers: W })).status, 204);
    const eng = await (await s.fetch('/api/stems/engine')).json();
    assert.equal(eng.state, 'ready');
    assert.deepEqual(eng.stems, ['vocals', 'drums', 'bass', 'guitar', 'piano', 'other']);
    // the computer is already waiting (long poll) when the song comes in
    const next = s.fetch('/api/worker/next?wait=10', { headers: W });
    r = await start(s, await upload(s));
    assert.equal(r.status, 202);
    const { jobId } = await r.json();
    const job = await (await next).json();
    assert.match(job.ref, /^[A-Za-z0-9_-]{10,}$/);
    assert.equal(job.ext, 'mp3');
    const audio = Buffer.from(await (await s.fetch(job.audioUrl, { headers: W })).arrayBuffer());
    assert.ok(audio.equals(MP3), 'the computer gets exactly the uploaded song');
    assert.equal((await s.fetch(job.audioUrl)).status, 401, 'nobody else can read the song');
    await s.fetch(`/api/worker/jobs/${job.ref}/progress`, { method: 'POST', headers: { ...W, 'Content-Type': 'application/json' }, body: JSON.stringify({ x: 0.5, phase: 'vocals' }) });
    await new Promise((z) => setTimeout(z, 1100));
    let v = await (await s.fetch(`/api/stems/${jobId}`)).json();
    assert.equal(v.status, 'processing');
    assert.equal(v.progress, 0.5);
    const names = ['vocals', 'drums', 'bass', 'guitar', 'piano', 'other'];
    const zip = await makeZip(Object.fromEntries(names.map((n, i) => [`${n}.wav`, wav(100 + i)])));
    r = await s.fetch(`/api/worker/jobs/${job.ref}/result`, { method: 'POST', headers: { ...W, 'Content-Type': 'application/zip' }, body: zip });
    assert.equal(r.status, 200);
    await new Promise((z) => setTimeout(z, 1100));
    v = await (await s.fetch(`/api/stems/${jobId}`)).json();
    assert.equal(v.status, 'succeeded');
    assert.deepEqual(v.stems.map((x) => x.name).sort(), [...names].sort());
    const f = await s.fetch(new URL(v.stems.find((x) => x.name === 'bass').url).pathname);
    assert.equal(f.status, 200);
    assert.equal(Buffer.from(await f.arrayBuffer()).length, wav(102).length);
  } finally { await s.close(); }
});

test('pull worker: a failure on the computer reaches the site', async () => {
  const s = await startServer(ENV);
  try {
    await s.fetch('/api/worker/next?wait=0', { headers: W });
    const { jobId } = await (await start(s, await upload(s))).json();
    const job = await (await s.fetch('/api/worker/next?wait=5', { headers: W })).json();
    await s.fetch(`/api/worker/jobs/${job.ref}/fail`, { method: 'POST', headers: { ...W, 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'out of memory' }) });
    await new Promise((z) => setTimeout(z, 1100));
    const v = await (await s.fetch(`/api/stems/${jobId}`)).json();
    assert.equal(v.status, 'failed');
    assert.match(v.error, /out of memory/);
  } finally { await s.close(); }
});
