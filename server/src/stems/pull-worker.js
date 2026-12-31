import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { HttpError, sendJson, readBody, readJson, safeEqual, randomId } from '../http.js';
import { extractZip } from '../zip.js';
import { canonicalStem } from './names.js';

// A separation worker that comes to this server, not the other way round: a computer at home (pc-worker/ in the repo)
// asks for the next song, separates it and sends the stems back. It needs no public address and no tunnel, only the
// shared DEMUCS_WORKER_TOKEN. Endpoints, all with header X-Worker-Token:
//   GET  /api/worker/next?wait=25        -> 204 (nothing to do) or { ref, ext, audioUrl }   (long poll; also the heartbeat)
//   GET  /api/worker/jobs/:ref/audio     -> the uploaded song
//   POST /api/worker/jobs/:ref/progress  -> { x: 0..1, phase }
//   POST /api/worker/jobs/:ref/result    -> body: ZIP of stems (wav / m4a / mp3 named vocals, drums, ...)
//   POST /api/worker/jobs/:ref/fail      -> { error }
// The website sees the usual /api/stems jobs. A song is only accepted while a worker has been seen in the last minute,
// so the website can fall back to the separation in the phone at once when the computer is off.
const STEM_MIME = { wav: 'audio/wav', m4a: 'audio/mp4', mp3: 'audio/mpeg' };
const MAX_RESULT_BYTES = 600 * 1048576;

export function pullWorkerProvider({ config, now = Date.now }) {
  const token = config.workerToken;
  const tasks = new Map();
  const queue = [];
  const waiters = new Set();
  const root = path.join(config.tmpDir, 'pull-stems');
  let lastSeen = 0;
  let lastStems = null;
  const onlineMs = 60_000;
  const online = () => now() - lastSeen < onlineMs;

  function problem() {
    if (!token) return 'DEMUCS_WORKER_TOKEN is not set';
    return null;
  }
  function auth(req) {
    if (!token || !safeEqual(String(req.headers['x-worker-token'] || ''), token)) throw new HttpError(401, 'Wrong worker token.');
    lastSeen = now();
  }
  function fail(t, msg) {
    Object.assign(t, { status: 'failed', error: msg, phase: null });
    fsp.rm(t.dir, { recursive: true, force: true }).catch(() => {});
  }
  function sweep() {
    const ttl = config.jobTtlMinutes * 60_000, limit = config.workerTimeoutMinutes * 60_000;
    for (const [ref, t] of tasks) {
      if (t.status === 'processing' && t.taken && now() - t.taken > limit) fail(t, 'The computer took too long with this song. Try again.');
      if (t.status === 'processing' && !t.taken && !online() && now() - t.createdAt > 3 * 60_000) fail(t, 'The computer that separates songs went offline.');
      if (now() - t.createdAt > ttl && t.status !== 'processing') { tasks.delete(ref); fsp.rm(t.dir, { recursive: true, force: true }).catch(() => {}); }
    }
  }
  function give() {
    while (queue.length && waiters.size) {
      const ref = queue.shift(), t = tasks.get(ref);
      if (!t || t.status !== 'processing') continue;
      const w = waiters.values().next().value; waiters.delete(w);
      t.taken = now(); t.phase = 'separating';
      w({ ref, ext: t.upload.ext });
    }
  }

  async function handle(req, res, url) {
    const p = url.pathname, m = req.method;
    let mm;
    if (m === 'GET' && p === '/api/worker/next') {
      auth(req); sweep();
      const waitS = Math.max(0, Math.min(25, Number(url.searchParams.get('wait')) || 0));
      const stems = url.searchParams.get('stems');
      if (stems) lastStems = stems.split(',').map(canonicalStem).filter(Boolean).slice(0, 8);
      const job = await new Promise((resolve) => {
        const w = (j) => { clearTimeout(timer); resolve(j); };
        const timer = setTimeout(() => { waiters.delete(w); resolve(null); }, waitS * 1000);
        waiters.add(w); give();
        req.on('close', () => { if (waiters.delete(w)) { clearTimeout(timer); resolve(null); } });
      });
      lastSeen = now();
      if (!job) { res.writeHead(204); return res.end(); }
      if (res.destroyed) { const t = tasks.get(job.ref); if (t) { t.taken = 0; t.phase = 'queued'; queue.unshift(job.ref); } return undefined; }
      return sendJson(res, 200, { ref: job.ref, ext: job.ext, audioUrl: `/api/worker/jobs/${job.ref}/audio` });
    }
    if (!(mm = /^\/api\/worker\/jobs\/([A-Za-z0-9_-]{10,64})\/(audio|progress|result|fail)$/.exec(p))) throw new HttpError(404, 'Not found.');
    auth(req);
    const t = tasks.get(mm[1]);
    if (!t || t.status !== 'processing') throw new HttpError(404, 'No such song waiting.');
    const what = mm[2];
    if (m === 'GET' && what === 'audio') {
      const st = await fsp.stat(t.upload.file);
      res.writeHead(200, { 'Content-Type': t.upload.mime || 'application/octet-stream', 'Content-Length': st.size, 'Cache-Control': 'no-store' });
      fs.createReadStream(t.upload.file).on('error', () => res.destroy()).pipe(res);
      return undefined;
    }
    if (m !== 'POST') throw new HttpError(405, 'Use POST.');
    if (what === 'progress') {
      const b = await readJson(req);
      const x = Number(b.x);
      if (Number.isFinite(x)) t.progress = Math.max(0, Math.min(1, x));
      if (typeof b.phase === 'string') t.phase = b.phase.slice(0, 40);
      return sendJson(res, 200, { ok: true });
    }
    if (what === 'fail') {
      const b = await readJson(req);
      fail(t, `The computer could not separate the song: ${String(b.error || 'unknown error').slice(0, 300)}`);
      return sendJson(res, 200, { ok: true });
    }
    // result
    await fsp.mkdir(t.dir, { recursive: true });
    const zip = path.join(t.dir, 'stems.zip');
    const buf = await readBody(req, MAX_RESULT_BYTES);
    await fsp.writeFile(zip, buf, { mode: 0o600 });
    let files;
    try { files = await extractZip(zip, t.dir, { accept: (n) => /\.(wav|m4a|mp3)$/i.test(n) }); } catch (e) { fail(t, 'The computer sent a broken ZIP.'); throw new HttpError(400, e.message); }
    await fsp.rm(zip, { force: true });
    const stems = files.filter((f) => f.bytes > 44).map((f) => ({ name: canonicalStem(f.name), file: f.file, mime: STEM_MIME[f.name.split('.').pop().toLowerCase()] || 'audio/wav' }));
    if (!stems.length) { fail(t, 'The computer answered without any stems.'); throw new HttpError(400, 'No stems in the ZIP.'); }
    Object.assign(t, { status: 'succeeded', stems, phase: null, progress: 1 });
    lastStems = stems.map((s) => s.name);
    return sendJson(res, 200, { ok: true, stems: lastStems });
  }

  return {
    name: 'pull-worker',
    problem,
    handle,
    get stemCount() { return lastStems ? lastStems.length : 6; },
    get stemNames() { return lastStems || ['vocals', 'drums', 'bass', 'guitar', 'piano', 'other']; },
    async status() {
      const p = problem();
      if (p) return { configured: false, problem: p };
      return { configured: true, reachable: online(), state: online() ? 'ready' : 'offline', busy: [...tasks.values()].some((t) => t.status === 'processing' && t.taken), waiting: queue.length };
    },
    async start({ upload }) {
      sweep();
      if (!online()) throw new HttpError(503, 'The computer that separates songs is off right now.', { code: 'worker_offline' });
      if (queue.length >= config.workerQueueMax) throw new HttpError(503, 'The separation engine is busy with other songs. Try again in a few minutes.', { code: 'busy' });
      const ref = randomId(16);
      tasks.set(ref, { status: 'processing', phase: 'queued', progress: 0, createdAt: now(), taken: 0, upload, dir: path.join(root, ref) });
      queue.push(ref); give();
      return { providerRef: ref };
    },
    async poll(job) {
      sweep();
      const t = tasks.get(job.providerRef);
      if (!t) return { status: 'failed', error: 'The server restarted, so this separation was lost. Run it again.' };
      if (t.status === 'succeeded') return { status: 'succeeded', stems: t.stems };
      if (t.status === 'failed') return { status: 'failed', error: t.error };
      return { status: 'processing', phase: t.phase, progress: t.progress };
    },
    _tasks: tasks,
  };
}
