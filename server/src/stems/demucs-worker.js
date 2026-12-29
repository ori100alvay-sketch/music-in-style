import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { HttpError, randomId } from '../http.js';
import { extractZip } from '../zip.js';
import { canonicalStem } from './names.js';

// Your own open-source Demucs worker (demucs-worker/ in the music-in-style repo,
// deployed on Render as a separate Docker service). Its API:
//   GET  /health     -> { ok, engine: "demucs", readyForSeparation, ... }  (no token)
//   POST /separate   -> multipart field "audio" (mp3/wav/flac/m4a/ogg/opus/aac, max 25 MB, max 8 min),
//                       header X-Worker-Token, answers with a ZIP of vocals/drums/bass/other WAV files.
// The call is synchronous and can take minutes, and a free Render worker sleeps when idle,
// so this server runs it in the background, wakes the worker first, and keeps the stems on its own disk.
const WORKER_EXTS = new Set(['mp3', 'wav', 'flac', 'm4a', 'ogg', 'oga', 'opus', 'aac', 'mp4', 'm4v', 'mov', 'webm', 'caf', 'aif', 'aiff', 'amr', '3gp', 'wma']);
// The worker answers WAV (older versions) or AAC in .m4a (this version: about a tenth of the size).
const STEM_MIME = { wav: 'audio/wav', m4a: 'audio/mp4', mp3: 'audio/mpeg' };
const MAX_ARCHIVE_BYTES = 1500 * 1048576;

export function workerProvider({ fetch, config, now = Date.now, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) }) {
  const base = config.workerUrl;
  const token = config.workerToken;
  const tasks = new Map();
  const queue = [];
  let running = 0;
  const root = path.join(config.tmpDir, 'worker-stems');

  function problem() {
    if (!base) return 'DEMUCS_WORKER_URL is not set';
    let u;
    try { u = new URL(base); } catch { return 'DEMUCS_WORKER_URL is not a valid address'; }
    const local = ['localhost', '127.0.0.1', '::1', '[::1]'].includes(u.hostname);
    if (u.protocol !== 'https:' && !(local && u.protocol === 'http:')) return 'DEMUCS_WORKER_URL must start with https://';
    if (!token) return 'DEMUCS_WORKER_TOKEN is not set';
    return null;
  }

  function sweep() {
    const ttl = config.jobTtlMinutes * 60_000;
    for (const [ref, t] of tasks) {
      if (now() - t.createdAt > ttl && t.status !== 'processing') {
        tasks.delete(ref);
        fsp.rm(t.dir, { recursive: true, force: true }).catch(() => {});
      }
    }
  }

  function pump() {
    while (running < config.workerConcurrency && queue.length) {
      const next = queue.shift();
      running += 1;
      next().finally(() => { running -= 1; pump(); });
    }
  }

  async function wake(task) {
    task.phase = 'waking';
    const deadline = now() + config.workerWakeSeconds * 1000;
    let last = 'no answer';
    for (;;) {
      try {
        const r = await fetch(`${base}/health`, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(20_000) });
        if (r.ok) {
          const h = await r.json().catch(() => ({}));
          if (h.ok === true) return;
          throw new Error('Demucs is not installed on the worker (its /health says ok: false).');
        }
        last = `HTTP ${r.status}`;
      } catch (err) {
        if (/not installed/.test(err.message)) throw err;
        last = err.name === 'TimeoutError' ? 'timed out' : err.message;
      }
      if (now() >= deadline) throw new Error(`The Demucs worker did not wake up in time (${last}).`);
      await sleep(5000);
    }
  }

  async function run(ref, upload) {
    const task = tasks.get(ref);
    const zip = path.join(task.dir, 'stems.zip');
    try {
      await fsp.mkdir(task.dir, { recursive: true });
      await wake(task);
      task.phase = 'separating';
      const form = new FormData();
      form.append('audio', await fs.openAsBlob(upload.file, { type: upload.mime }), `upload.${upload.ext}`);
      const res = await fetch(`${base}/separate`, {
        method: 'POST',
        headers: { 'X-Worker-Token': token, Accept: 'application/zip, application/json' },
        body: form,
        signal: AbortSignal.timeout(config.workerTimeoutMinutes * 60_000),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const detail = typeof body.detail === 'string' ? body.detail : '';
        if (res.status === 401) throw new Error('The worker refused the token: DEMUCS_WORKER_TOKEN here must be exactly the same as on the worker.');
        if (res.status === 503 && /access token/i.test(detail)) throw new Error('The worker has no DEMUCS_WORKER_TOKEN of its own set.');
        throw new Error(`Demucs worker (HTTP ${res.status}): ${detail.slice(0, 300) || 'separation failed'}`);
      }
      if (!res.body) throw new Error('The worker sent an empty answer.');
      let got = 0;
      const limit = new Transform({
        transform(chunk, _e, cb) {
          got += chunk.length;
          return got > MAX_ARCHIVE_BYTES ? cb(new Error('The stems archive from the worker is too large.')) : cb(null, chunk);
        },
      });
      await pipeline(Readable.fromWeb(res.body), limit, fs.createWriteStream(zip, { mode: 0o600 }));
      task.phase = 'unpacking';
      const files = await extractZip(zip, task.dir, { accept: (n) => /\.(wav|m4a|mp3)$/i.test(n) });
      await fsp.rm(zip, { force: true });
      const stems = files.filter((f) => f.bytes > 44).map((f) => ({ name: canonicalStem(f.name), file: f.file, mime: STEM_MIME[f.name.split('.').pop().toLowerCase()] || 'audio/wav' }));
      if (!stems.length) throw new Error('The worker answered without any stems.');
      Object.assign(task, { status: 'succeeded', stems, phase: null });
    } catch (err) {
      const msg = err.name === 'TimeoutError' ? 'The Demucs worker took too long. Try a shorter song.' : err.message;
      Object.assign(task, { status: 'failed', error: msg, phase: null });
      await fsp.rm(task.dir, { recursive: true, force: true }).catch(() => {});
    }
  }

  // A quick look at the worker for the website, cached so page loads don't hammer it.
  // It does not wait for a sleeping worker: "asleep" just means the first song will take longer.
  let statusCache = null;
  let lastStems = null;
  async function status() {
    const p = problem();
    if (p) return { configured: false, problem: p };
    if (statusCache && now() - statusCache.at < 30_000) return statusCache.value;
    let value;
    try {
      const r = await fetch(`${base}/health`, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(4000) });
      const h = r.ok ? await r.json().catch(() => ({})) : {};
      if (!r.ok) value = { configured: true, reachable: false, state: 'asleep' };
      else if (h.ok !== true) value = { configured: true, reachable: true, state: 'not_installed' };
      else value = { configured: true, reachable: true, state: h.readyForSeparation === true ? 'ready' : 'awake', model: typeof h.model === 'string' ? h.model.slice(0, 40) : undefined, stems: Array.isArray(h.stems) ? h.stems.map(canonicalStem).slice(0, 8) : undefined };
      if (value.stems) lastStems = value.stems;
    } catch {
      value = { configured: true, reachable: false, state: 'asleep' };
    }
    value.busy = running > 0;
    value.waiting = queue.length;
    statusCache = { at: now(), value };
    return value;
  }

  return {
    name: 'demucs-worker',
    status,
    get stemCount() { return lastStems ? lastStems.length : 4; },
    get stemNames() { return lastStems || ['vocals', 'drums', 'bass', 'other']; },
    problem,
    async start({ upload }) {
      sweep();
      if (!WORKER_EXTS.has(upload.ext)) throw new Error(`The Demucs worker does not take .${upload.ext} files. Use an audio or video file of the song.`);
      if (queue.length >= config.workerQueueMax) {
        throw new HttpError(503, 'The separation engine is busy with other songs. Try again in a few minutes.', { code: 'busy' });
      }
      const ref = randomId(16);
      tasks.set(ref, { status: 'processing', phase: running >= config.workerConcurrency ? 'queued' : 'waking', createdAt: now(), dir: path.join(root, ref) });
      queue.push(() => run(ref, upload));
      pump();
      return { providerRef: ref };
    },
    async poll(job) {
      sweep();
      const t = tasks.get(job.providerRef);
      if (!t) return { status: 'failed', error: 'The server restarted, so this separation was lost. Run it again.' };
      if (t.status === 'succeeded') return { status: 'succeeded', stems: t.stems };
      if (t.status === 'failed') return { status: 'failed', error: t.error };
      return { status: 'processing', phase: t.phase };
    },
    // For tests and shutdown.
    _tasks: tasks,
  };
}
