import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';
import { HttpError, sendJson, readBody, readJson, clientIp, safeEqual, createRateLimiter, TtlCache } from './http.js';
import { sniffAudio } from './audio.js';
import { Store } from './store.js';
import { searchApple } from './search/apple.js';
import { searchYouTube } from './search/youtube.js';
import { createSpotify } from './search/spotify.js';
import { mergeResults } from './search/merge.js';
import { demucsProvider } from './stems/replicate-demucs.js';
import { lalalProvider } from './stems/lalal.js';
import { workerProvider } from './stems/demucs-worker.js';
import { pullWorkerProvider } from './stems/pull-worker.js';
import { ALLOWED_STEMS } from './stems/names.js';
import { magicChordsProvider } from './chords/magicchords.js';
import { replicateChordsProvider } from './chords/replicate-chords.js';

const VERSION = '1.0.0';
const DEFAULT_STEMS = ['vocals', 'drums', 'bass', 'guitar', 'piano', 'other'];
const STATIC_TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };

export function createApp(config, deps = {}) {
  const fetchImpl = deps.fetch || globalThis.fetch;
  const now = deps.now || Date.now;
  const store = new Store({
    dir: config.tmpDir,
    uploadTtlMs: config.uploadTtlMinutes * 60_000,
    jobTtlMs: config.jobTtlMinutes * 60_000,
    maxJobsPerDay: config.maxJobsPerDay,
    now,
  });
  const rl = {
    search: createRateLimiter({ windowMs: 60_000, max: config.rate.searchPerMin, now }),
    uploads: createRateLimiter({ windowMs: 600_000, max: config.rate.uploadsPer10Min, now }),
    jobs: createRateLimiter({ windowMs: 600_000, max: config.rate.jobsPer10Min, now }),
    polls: createRateLimiter({ windowMs: 60_000, max: config.rate.pollsPerMin, now }),
    files: createRateLimiter({ windowMs: 60_000, max: config.rate.filesPerMin, now }),
  };
  const searchCache = new TtlCache({ ttlMs: config.searchCacheMinutes * 60_000, max: 1000, now });
  const spotify = config.spotifyClientId && config.spotifyClientSecret
    ? createSpotify({ fetch: fetchImpl, clientId: config.spotifyClientId, clientSecret: config.spotifyClientSecret, now })
    : null;
  const stemsProviders = {
    worker: workerProvider({ fetch: fetchImpl, config, now, sleep: deps.sleep }),
    pull: pullWorkerProvider({ config, now }),
    replicate: demucsProvider({ fetch: fetchImpl, config }),
    lalal: lalalProvider({ fetch: fetchImpl, config }),
  };
  const chordsProviders = {
    magicchords: magicChordsProvider({ fetch: fetchImpl, config }),
    replicate: replicateChordsProvider({ fetch: fetchImpl, config }),
  };
  const selfOrigin = config.publicBaseUrl ? new URL(config.publicBaseUrl).origin : null;

  const limit = (limiter, req) => {
    const r = limiter.hit(clientIp(req, config.trustProxy));
    if (!r.ok) throw new HttpError(429, 'Too many requests. Please wait a moment and try again.', { retryAfter: r.retryAfter });
  };
  const requireToken = (req) => {
    if (config.appToken && !safeEqual(req.headers['x-app-token'] || '', config.appToken)) {
      throw new HttpError(401, 'Missing or wrong app token.');
    }
  };
  const mediaUrl = (upload) => `${config.publicBaseUrl}/media/${upload.token}`;
  const absolute = (p) => (config.publicBaseUrl ? `${config.publicBaseUrl}${p}` : p);
  const isAllowedOrigin = (origin) => !origin || origin === selfOrigin || config.allowedOrigins.includes(origin);

  function providerFor(kind) {
    const table = kind === 'stems' ? stemsProviders : chordsProviders;
    const name = kind === 'stems' ? config.stemsProvider : config.chordsProvider;
    const p = table[name];
    if (!p) return { p: null, problem: `Unknown ${kind} provider "${name}"` };
    return { p, problem: p.problem() };
  }

  // The optional second stems engine, if STEMS_FALLBACK names one that is set up.
  function stemsFallback(exceptName) {
    const fb = stemsProviders[config.stemsFallback];
    if (!fb || fb.name === exceptName || fb.problem()) return null;
    return fb;
  }

  async function refresh(job, provider) {
    if (job.status !== 'processing') return job;
    const t = now();
    if (t - job.createdAt > config.jobTimeoutMinutes * 60_000) {
      Object.assign(job, { status: 'failed', error: 'The job took too long and was stopped.', updatedAt: t });
      return job;
    }
    if (job.refreshing || t < job.nextPollAt) return job;
    job.refreshing = true;
    job.nextPollAt = t + config.minPollMs;
    try {
      const r = await provider.poll(job);
      job.pollErrors = 0;
      job.status = r.status;
      job.updatedAt = now();
      if (r.progress != null) job.progress = r.progress;
      job.phase = r.phase || null;
      if (r.error) job.error = r.error;
      if (r.stems) {
        const seen = new Map();
        job.stems = r.stems.map((s) => {
          const n = (seen.get(s.name) || 0) + 1;
          seen.set(s.name, n);
          return { ...s, name: n > 1 ? `${s.name}_${n}` : s.name };
        });
        if (job.status === 'succeeded' && !job.stems.length) Object.assign(job, { status: 'failed', error: 'The engine finished but returned no stems.' });
      }
      if (r.result) job.result = r.result;
      if (job.status === 'failed' && job.kind === 'stems' && !job.fellBack) await tryFallback(job);
    } catch (err) {
      job.pollErrors += 1;
      job.lastPollError = err.message;
      if (job.pollErrors >= 5) Object.assign(job, { status: 'failed', error: `Could not check the job: ${err.message}` });
    } finally {
      job.refreshing = false;
    }
    return job;
  }

  async function tryFallback(job) {
    const fb = stemsFallback(job.provider);
    const upload = fb && store.getUpload(job.uploadId);
    if (!fb || !upload) return;
    try {
      const started = await fb.start({ upload, mediaUrl: mediaUrl(upload), stems: job.requested || DEFAULT_STEMS });
      Object.assign(job, { fellBack: true, firstError: job.error, error: null, status: 'processing', provider: fb.name, providerRef: started.providerRef, providerSource: started.providerSource || null, stems: undefined, phase: 'fallback', nextPollAt: now() + config.minPollMs, createdAt: now() });
    } catch (err) {
      job.error = `${job.error} (the backup engine also failed: ${err.message})`;
    }
  }

  async function startJob(kind, req, res) {
    requireToken(req);
    limit(rl.jobs, req);
    const body = await readJson(req);
    const upload = store.getUpload(body.uploadId);
    if (!upload) throw new HttpError(404, 'Upload not found or expired. Upload the file again.');
    let { p, problem } = providerFor(kind);
    if (kind === 'stems' && (!p || problem)) {
      const fb = stemsFallback(p?.name);
      if (fb) ({ p, problem } = { p: fb, problem: null });
    }
    if (!p || problem) throw new HttpError(503, `${kind === 'stems' ? 'Stem separation' : 'Chord recognition'} is not configured on the server.`, { detail: problem });
    let stems = DEFAULT_STEMS;
    if (kind === 'stems' && body.stems !== undefined) {
      if (!Array.isArray(body.stems) || !body.stems.length || body.stems.some((s) => !ALLOWED_STEMS.includes(s))) {
        throw new HttpError(400, `stems must be a list from: ${ALLOWED_STEMS.join(', ')}`);
      }
      stems = [...new Set(body.stems)];
    }
    store.consumeDailyBudget();
    let started;
    try {
      started = await p.start({ upload, mediaUrl: mediaUrl(upload), stems });
    } catch (err) {
      store.dayCount = Math.max(0, store.dayCount - 1);
      if (err instanceof HttpError) throw err;
      throw new HttpError(502, `The ${kind === 'stems' ? 'stem separation' : 'chord recognition'} service did not accept the file.`, { detail: err.message });
    }
    const job = store.createJob(kind, { provider: p.name, providerRef: started.providerRef, providerSource: started.providerSource || null, uploadId: upload.id, requested: kind === 'stems' ? stems : undefined });
    sendJson(res, 202, { jobId: job.id, status: job.status, provider: p.name, pollUrl: absolute(`/api/${kind}/${job.id}`) });
  }

  function stemsNote(job) {
    if (job.provider === 'demucs-worker' || job.provider === 'pull-worker') {
      { const names = (job.stems || []).map((x) => x.name); const gp = names.includes('guitar') || names.includes('piano'); return `Your Demucs worker returned ${names.length} stems: ${names.join(', ')}${gp ? '' : ' (guitar and piano are inside "other")'}. This server keeps them for ${config.jobTtlMinutes} minutes, or until it restarts.`; }
    }
    return 'Download or cache the stems soon: the engine keeps them for a limited time (Replicate about 1 hour, LALAL.AI about 24 hours).';
  }

  function stemsView(job) {
    return {
      jobId: job.id,
      status: job.status,
      progress: job.progress,
      provider: job.provider,
      phase: job.status === 'processing' ? job.phase || null : undefined,
      requested: job.requested,
      stems: job.status === 'succeeded' ? (job.stems || []).map((s) => ({ name: s.name, url: absolute(`/api/stems/${job.id}/files/${encodeURIComponent(s.name)}`) })) : [],
      error: job.error || null,
      note: job.status === 'succeeded' ? stemsNote(job) : undefined,
    };
  }

  function chordsView(job) {
    return {
      jobId: job.id,
      status: job.status,
      progress: job.progress,
      provider: job.provider,
      ...(job.status === 'succeeded' ? job.result : {}),
      error: job.error || null,
    };
  }

  async function proxyStem(req, res, job, name) {
    const stem = (job.stems || []).find((s) => s.name === name);
    if (!stem) throw new HttpError(404, 'Stem not found.');
    if (stem.file) return serveLocalStem(req, res, stem, name);
    const provider = Object.values(stemsProviders).find((x) => x.name === job.provider);
    const host = new URL(stem.sourceUrl).hostname;
    const ok = provider.allowedHosts.some((h) => (h.startsWith('.') ? host.endsWith(h) : host === h));
    if (!ok) throw new HttpError(502, 'The engine returned a file from an unexpected address.');
    const headers = { ...provider.fileHeaders() };
    const range = req.headers.range;
    if (typeof range === 'string' && /^bytes=\d*-\d*$/.test(range)) headers.Range = range;
    const up = await fetchImpl(stem.sourceUrl, { headers, signal: AbortSignal.timeout(60_000) });
    if (!up.ok || !up.body) {
      if (up.status === 404 || up.status === 403 || up.status === 410) throw new HttpError(410, 'This stem is no longer available from the engine. Run the separation again.');
      throw new HttpError(502, `Could not fetch the stem (HTTP ${up.status}).`);
    }
    const out = {
      'Content-Type': up.headers.get('content-type') || 'audio/mpeg',
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'private, max-age=3600',
      'Content-Disposition': `inline; filename="${name}.mp3"`,
    };
    for (const h of ['content-length', 'content-range']) { const v = up.headers.get(h); if (v) out[h] = v; }
    res.writeHead(up.status, out);
    Readable.fromWeb(up.body).on('error', () => res.destroy()).pipe(res);
  }

  async function serveLocalStem(req, res, stem, name) {
    const st = await fsp.stat(stem.file).catch(() => null);
    if (!st) throw new HttpError(410, 'This stem is no longer on the server. Run the separation again.');
    const headers = { 'Content-Type': stem.mime || 'audio/wav', 'Accept-Ranges': 'bytes', 'Cache-Control': 'private, max-age=3600', 'Content-Disposition': `inline; filename="${name}.${stem.mime === 'audio/mp4' ? 'm4a' : stem.mime === 'audio/mpeg' ? 'mp3' : 'wav'}"` };
    const m = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range || ''));
    if (m && (m[1] || m[2])) {
      let start = m[1] ? Number(m[1]) : Math.max(0, st.size - Number(m[2]));
      let end = m[1] && m[2] ? Math.min(Number(m[2]), st.size - 1) : st.size - 1;
      if (start >= st.size || start > end) {
        res.writeHead(416, { 'Content-Range': `bytes */${st.size}` });
        return res.end();
      }
      res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': end - start + 1 });
      return fs.createReadStream(stem.file, { start, end }).on('error', () => res.destroy()).pipe(res);
    }
    res.writeHead(200, { ...headers, 'Content-Length': st.size });
    return fs.createReadStream(stem.file).on('error', () => res.destroy()).pipe(res);
  }

  async function serveMedia(req, res, token) {
    const upload = store.getUploadByToken(token);
    if (!upload) throw new HttpError(404, 'Not found.');
    const st = await fsp.stat(upload.file).catch(() => null);
    if (!st) throw new HttpError(404, 'Not found.');
    res.writeHead(200, { 'Content-Type': upload.mime, 'Content-Length': st.size, 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(upload.file).pipe(res);
  }

  async function serveStatic(req, res, pathname) {
    if (!config.publicDir) return false;
    const root = path.resolve(config.publicDir);
    let rel = decodeURIComponent(pathname);
    if (rel.endsWith('/')) rel += 'index.html';
    let file = path.resolve(root, `.${rel}`);
    if (!file.startsWith(root + path.sep)) return false;
    let st = await fsp.stat(file).catch(() => null);
    if (!st || !st.isFile()) {
      if (path.extname(rel)) return false;
      file = path.join(root, 'index.html');
      st = await fsp.stat(file).catch(() => null);
      if (!st) return false;
    }
    res.writeHead(200, { 'Content-Type': STATIC_TYPES[path.extname(file)] || 'application/octet-stream', 'Content-Length': st.size, 'Cache-Control': 'public, max-age=300' });
    if (req.method === 'HEAD') return res.end(), true;
    fs.createReadStream(file).pipe(res);
    return true;
  }

  async function search(req, res, url) {
    limit(rl.search, req);
    const q = String(url.searchParams.get('q') || '').trim().slice(0, 120);
    if (q.length < 2) throw new HttpError(400, 'Write at least 2 characters to search.');
    const lim = Math.min(Math.max(Number.parseInt(url.searchParams.get('limit') || '20', 10) || 20, 1), 30);
    const wanted = String(url.searchParams.get('sources') || 'apple,youtube,spotify').split(',').map((s) => s.trim());
    const cacheKey = JSON.stringify([q.toLowerCase(), lim, [...wanted].sort(), config.searchCountry]);
    const cached = searchCache.get(cacheKey);
    if (cached) return sendJson(res, 200, { ...cached, cached: true });
    const tasks = {
      apple: () => searchApple(q, { fetch: fetchImpl, country: config.searchCountry, limit: lim }),
      youtube: config.youtubeKey ? () => searchYouTube(q, { fetch: fetchImpl, key: config.youtubeKey, limit: Math.min(lim, 10), region: config.searchCountry }) : null,
      spotify: spotify ? () => spotify.search(q, { limit: lim, market: config.searchCountry }) : null,
    };
    const sources = {};
    const lists = {};
    await Promise.all(Object.entries(tasks).map(async ([name, fn]) => {
      if (!wanted.includes(name)) { sources[name] = { status: 'not_requested' }; return; }
      if (!fn) { sources[name] = { status: 'not_configured' }; return; }
      try {
        lists[name] = await fn();
        sources[name] = { status: 'ok', count: lists[name].length };
      } catch (err) {
        const label = { apple: 'Apple', youtube: 'YouTube', spotify: 'Spotify' }[name];
        sources[name] = { status: 'error', error: err.upstreamStatus ? err.message : `${label} could not be reached (${err.message})` };
      }
    }));
    const body = { query: q, country: config.searchCountry, results: mergeResults(lists, lim), sources };
    if (Object.values(sources).some((s) => s.status === 'ok')) searchCache.set(cacheKey, body);
    sendJson(res, 200, body);
  }

  async function legacyForward(res, upstreamPath, init) {
    const r = await fetchImpl(`${config.magicChordsBase}${upstreamPath}`, { ...init, headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(15000) });
    const text = await r.text();
    let body;
    try { body = JSON.parse(text); } catch { body = { message: text.slice(0, 1000) }; }
    sendJson(res, r.status, body);
  }

  async function route(req, res, url) {
    const p = url.pathname;
    const m = req.method;
    let mm;
    if ((m === 'GET' || m === 'HEAD') && p === '/health') {
      const stems = providerFor('stems');
      const chords = providerFor('chords');
      return sendJson(res, 200, {
        ok: true,
        service: 'Music in Style server',
        version: VERSION,
        search: { apple: true, youtube: Boolean(config.youtubeKey), spotify: Boolean(spotify), country: config.searchCountry },
        stems: { provider: config.stemsProvider, ready: !stems.problem, problem: stems.problem || undefined, fallback: config.stemsFallback ? { provider: config.stemsFallback, ready: Boolean(stemsFallback()) } : undefined },
        chords: { provider: config.chordsProvider, ready: !chords.problem, problem: chords.problem || undefined },
        limits: { maxUploadMb: config.maxUploadMb, maxJobsPerDay: config.maxJobsPerDay },
      });
    }
    if (p.startsWith('/api/worker/')) return stemsProviders.pull.handle(req, res, url);
    if (m === 'GET' && p === '/api/search') return search(req, res, url);
    if (m === 'POST' && p === '/api/uploads') {
      requireToken(req);
      limit(rl.uploads, req);
      const buf = await readBody(req, config.maxUploadMb * 1048576);
      const kind = sniffAudio(buf);
      if (!kind) throw new HttpError(415, 'This does not look like an audio file. Use mp3, wav, flac, ogg, m4a, aac or webm.');
      let name = '';
      try { name = decodeURIComponent(String(req.headers['x-file-name'] || '')).slice(0, 200); } catch { /* ignore */ }
      const upload = await store.saveUpload(buf, { ...kind, name });
      return sendJson(res, 201, { uploadId: upload.id, bytes: upload.bytes, format: upload.ext, expiresAt: new Date(upload.expiresAt).toISOString() });
    }
    if ((m === 'GET' || m === 'HEAD') && (mm = /^\/media\/([A-Za-z0-9_-]{20,64})$/.exec(p))) return serveMedia(req, res, mm[1]);
    if (m === 'GET' && p === '/api/stems/engine') {
      limit(rl.polls, req);
      const { p: prov, problem } = providerFor('stems');
      const extra = prov && typeof prov.status === 'function' ? await prov.status() : { configured: !problem, problem: problem || undefined };
      const fb = config.stemsFallback ? { provider: config.stemsFallback, ready: Boolean(stemsFallback()) } : undefined;
      return sendJson(res, 200, { provider: config.stemsProvider, stems: prov?.stemNames || (prov?.stemCount === 4 ? ['vocals', 'drums', 'bass', 'other'] : undefined), ...extra, fallback: fb }, { 'Cache-Control': 'no-store' });
    }
    if (m === 'POST' && p === '/api/stems') return startJob('stems', req, res);
    if (m === 'POST' && p === '/api/chords') return startJob('chords', req, res);
    if (m === 'GET' && (mm = /^\/api\/(stems|chords)\/([A-Za-z0-9_-]{10,64})$/.exec(p))) {
      limit(rl.polls, req);
      const job = store.getJob(mm[2], mm[1]);
      if (!job) throw new HttpError(404, 'Job not found or expired.');
      const table = mm[1] === 'stems' ? stemsProviders : chordsProviders;
      await refresh(job, Object.values(table).find((x) => x.name === job.provider));
      return sendJson(res, 200, mm[1] === 'stems' ? stemsView(job) : chordsView(job));
    }
    if (m === 'GET' && (mm = /^\/api\/stems\/([A-Za-z0-9_-]{10,64})\/files\/([a-z_0-9]{1,40})$/.exec(p))) {
      limit(rl.files, req);
      const job = store.getJob(mm[1], 'stems');
      if (!job || job.status !== 'succeeded') throw new HttpError(404, 'Stems not found or not ready.');
      return proxyStem(req, res, job, mm[2]);
    }
    if (config.legacyAnalyzeUrl) {
      if (m === 'POST' && p === '/api/analyze-url') {
        limit(rl.jobs, req);
        const body = await readJson(req);
        if (typeof body.url !== 'string' || !/^https:\/\//i.test(body.url)) throw new HttpError(400, 'Please provide a public https audio URL.');
        return legacyForward(res, '/analyze/url', { method: 'POST', body: JSON.stringify({ url: body.url }) });
      }
      if (m === 'GET' && (mm = /^\/api\/jobs\/([a-zA-Z0-9_-]{1,200})(\/result)?$/.exec(p))) {
        limit(rl.polls, req);
        return legacyForward(res, `/jobs/${encodeURIComponent(mm[1])}${mm[2] || ''}`, {});
      }
    }
    if ((m === 'GET' || m === 'HEAD') && !p.startsWith('/api/') && (await serveStatic(req, res, p))) return undefined;
    throw new HttpError(404, 'Not found.');
  }

  async function handler(req, res) {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    let url;
    try { url = new URL(req.url, 'http://localhost'); } catch { return sendJson(res, 400, { error: 'Bad request.' }); }
    const origin = req.headers.origin;
    const allowed = isAllowedOrigin(origin);
    if (origin && allowed) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-App-Token, X-File-Name, Range');
      res.setHeader('Access-Control-Expose-Headers', 'Content-Length, Content-Range, Retry-After');
      res.setHeader('Access-Control-Max-Age', '600');
    }
    if (req.method === 'OPTIONS') {
      res.writeHead(allowed ? 204 : 403);
      return res.end();
    }
    if (!allowed && url.pathname.startsWith('/api/')) return sendJson(res, 403, { error: 'This website is not allowed to use the server.' });
    try {
      await route(req, res, url);
    } catch (err) {
      if (res.headersSent) { res.destroy(); return undefined; }
      if (err instanceof HttpError) {
        const headers = err.extra?.retryAfter ? { 'Retry-After': String(err.extra.retryAfter) } : {};
        return sendJson(res, err.status, { error: err.message, ...err.extra }, headers);
      }
      console.error('[error]', req.method, url.pathname, err?.message);
      return sendJson(res, 500, { error: 'Something went wrong on the server.' });
    }
    return undefined;
  }

  handler.store = store;
  handler.close = () => store.stop();
  return handler;
}
