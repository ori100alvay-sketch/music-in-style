import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, fakeFetch, json, MP3 } from '../test-support/helpers.js';

const BASE_ENV = { PUBLIC_BASE_URL: 'https://mis.example.com', ALLOWED_ORIGINS: 'https://site.example.com' };

const appleRoute = (url) => url.startsWith('https://itunes.apple.com/search') && json({ results: [
  { kind: 'song', trackId: 11, trackName: 'Yom Shishi', artistName: 'Noa Test', collectionName: 'Album', artworkUrl100: 'https://is1.mzstatic.com/a/100x100bb.jpg', trackTimeMillis: 190000, previewUrl: 'https://audio-ssl.itunes.apple.com/p.m4a', trackViewUrl: 'https://music.apple.com/il/album/1?i=11' },
] });
const ytRoutes = [
  (url) => url.startsWith('https://www.googleapis.com/youtube/v3/search') && json({ items: [{ id: { videoId: 'abc123' }, snippet: { title: 'Noa Test - Yom Shishi (Official Video) &amp; more', channelTitle: 'Noa Test - Topic', thumbnails: { high: { url: 'https://i.ytimg.com/vi/abc123/hq.jpg' } } } }] }),
  (url) => url.startsWith('https://www.googleapis.com/youtube/v3/videos') && json({ items: [{ id: 'abc123', contentDetails: { duration: 'PT3M10S' } }] }),
];
const spotifyRoutes = [
  (url, init) => url === 'https://accounts.spotify.com/api/token' && (init.headers.Authorization === `Basic ${Buffer.from('cid:secret').toString('base64')}` ? json({ access_token: 'tok', expires_in: 3600 }) : json({ error: 'bad' }, 401)),
  (url, init) => url.startsWith('https://api.spotify.com/v1/search') && init.headers.Authorization === 'Bearer tok' && json({ tracks: { items: [{ id: 'sp1', name: 'Yom Shishi', artists: [{ name: 'Noa Test' }], album: { name: 'Album', images: [{ url: 'https://i.scdn.co/a.jpg' }] }, duration_ms: 190100, preview_url: null, external_urls: { spotify: 'https://open.spotify.com/track/sp1' } }] } }),
];

async function upload(s, body = MP3, headers = {}) {
  return s.fetch('/api/uploads', { method: 'POST', body, headers: { 'Content-Type': 'audio/mpeg', 'X-File-Name': encodeURIComponent('שיר.mp3'), ...headers } });
}

test('health reports what is configured', async () => {
  const s = await startServer({ PUBLIC_BASE_URL: 'https://mis.example.com', STEMS_PROVIDER: 'replicate', REPLICATE_API_TOKEN: 'r8', YOUTUBE_API_KEY: 'yt' });
  try {
    const h = await (await s.fetch('/health')).json();
    assert.equal(h.ok, true);
    assert.deepEqual(h.search, { apple: true, youtube: true, spotify: false, country: 'IL' });
    assert.equal(h.stems.ready, true);
    assert.equal(h.chords.provider, 'magicchords');
    assert.equal(h.chords.ready, true);
  } finally { await s.close(); }
  const t = await startServer({ STEMS_PROVIDER: 'replicate' });
  try {
    const h = await (await t.fetch('/health')).json();
    assert.equal(h.stems.ready, false);
    assert.match(h.stems.problem, /REPLICATE_API_TOKEN/);
  } finally { await t.close(); }
});

test('search joins Apple, YouTube and Spotify', async () => {
  const f = fakeFetch([appleRoute, ...ytRoutes, ...spotifyRoutes]);
  const s = await startServer({ ...BASE_ENV, YOUTUBE_API_KEY: 'yt', SPOTIFY_CLIENT_ID: 'cid', SPOTIFY_CLIENT_SECRET: 'secret' }, f);
  try {
    const r = await s.fetch('/api/search?q=yom%20shishi');
    assert.equal(r.status, 200);
    const b = await r.json();
    assert.equal(b.results.length, 1);
    const song = b.results[0];
    assert.deepEqual(song.sources, ['apple', 'spotify', 'youtube']);
    assert.equal(song.artwork, 'https://is1.mzstatic.com/a/600x600bb.jpg');
    assert.equal(song.links.spotify, 'https://open.spotify.com/track/sp1');
    assert.equal(song.links.youtube, 'https://www.youtube.com/watch?v=abc123');
    assert.equal(song.durationMs, 190000);
    assert.deepEqual(Object.values(b.sources).map((x) => x.status), ['ok', 'ok', 'ok']);
    const appleCall = f.calls.find((c) => c.url.includes('itunes'));
    assert.match(appleCall.url, /country=IL/);
    const ytCall = f.calls.find((c) => c.url.includes('youtube/v3/search'));
    assert.match(ytCall.url, /videoCategoryId=10/);
    const n = f.calls.length;
    const again = await (await s.fetch('/api/search?q=YOM%20shishi')).json();
    assert.equal(again.cached, true);
    assert.equal(f.calls.length, n, 'cached search makes no new calls');
  } finally { await s.close(); }
});

test('search works with Apple only and survives a failing source', async () => {
  const f = fakeFetch([appleRoute, (url) => url.includes('googleapis') && json({ error: { message: 'quotaExceeded' } }, 403)]);
  const s = await startServer({ ...BASE_ENV, YOUTUBE_API_KEY: 'yt' }, f);
  try {
    const b = await (await s.fetch('/api/search?q=test%20song')).json();
    assert.equal(b.results.length, 1);
    assert.equal(b.sources.apple.status, 'ok');
    assert.equal(b.sources.youtube.status, 'error');
    assert.match(b.sources.youtube.error, /403: quotaExceeded/);
    assert.equal(b.sources.spotify.status, 'not_configured');
    assert.ok(!JSON.stringify(b).includes('key=yt'), 'API key never leaks');
    assert.equal((await s.fetch('/api/search?q=a')).status, 400);
  } finally { await s.close(); }
});

test('CORS allows only the configured website', async () => {
  const s = await startServer(BASE_ENV, fakeFetch([appleRoute]));
  try {
    const ok = await s.fetch('/api/search?q=hello', { headers: { Origin: 'https://site.example.com' } });
    assert.equal(ok.headers.get('access-control-allow-origin'), 'https://site.example.com');
    const self = await s.fetch('/api/search?q=hello', { headers: { Origin: 'https://mis.example.com' } });
    assert.equal(self.status, 200);
    const bad = await s.fetch('/api/search?q=hello', { headers: { Origin: 'https://evil.example.net' } });
    assert.equal(bad.status, 403);
    assert.equal(bad.headers.get('access-control-allow-origin'), null);
    const pre = await s.fetch('/api/uploads', { method: 'OPTIONS', headers: { Origin: 'https://site.example.com', 'Access-Control-Request-Method': 'POST' } });
    assert.equal(pre.status, 204);
    assert.match(pre.headers.get('access-control-allow-headers'), /X-App-Token/);
    const prebad = await s.fetch('/api/uploads', { method: 'OPTIONS', headers: { Origin: 'https://evil.example.net' } });
    assert.equal(prebad.status, 403);
  } finally { await s.close(); }
});

test('rate limit answers 429 with Retry-After', async () => {
  const s = await startServer({ ...BASE_ENV, RATE_SEARCH_PER_MIN: '2', SEARCH_CACHE_MINUTES: '0' }, fakeFetch([appleRoute]));
  try {
    assert.equal((await s.fetch('/api/search?q=one1')).status, 200);
    assert.equal((await s.fetch('/api/search?q=two2')).status, 200);
    const r = await s.fetch('/api/search?q=three');
    assert.equal(r.status, 429);
    assert.ok(Number(r.headers.get('retry-after')) > 0);
  } finally { await s.close(); }
});

test('uploads: audio only, size limit, optional app token, temporary media link', async () => {
  const s = await startServer({ ...BASE_ENV, MAX_UPLOAD_MB: '1', APP_ACCESS_TOKEN: 'secret-token' });
  try {
    assert.equal((await upload(s)).status, 401);
    const auth = { 'X-App-Token': 'secret-token' };
    assert.equal((await upload(s, Buffer.from('<html>not audio at all</html>'), auth)).status, 415);
    assert.equal((await upload(s, Buffer.concat([MP3, Buffer.alloc(1.5 * 1048576)]), auth)).status, 413);
    const r = await upload(s, MP3, auth);
    assert.equal(r.status, 201);
    const b = await r.json();
    assert.equal(b.format, 'mp3');
    assert.equal(b.bytes, MP3.length);
    const up = s.app.store.getUpload(b.uploadId);
    assert.equal(up.name, 'שיר.mp3');
    const media = await s.fetch(`/media/${up.token}`);
    assert.equal(media.status, 200);
    assert.equal(media.headers.get('content-type'), 'audio/mpeg');
    assert.deepEqual(Buffer.from(await media.arrayBuffer()), MP3);
    assert.equal((await s.fetch(`/media/${'x'.repeat(32)}`)).status, 404);
    assert.equal((await s.fetch(`/media/${b.uploadId}`)).status, 404, 'upload id is not the media token');
  } finally { await s.close(); }
});

test('stems with Demucs on Replicate: start, poll, files streamed through the server', async () => {
  let polls = 0;
  const stemBytes = Buffer.from('fake-mp3-bytes-of-the-vocals');
  const f = fakeFetch([
    (url, init) => url === 'https://api.replicate.com/v1/predictions' && init.method === 'POST' && json({ id: 'pred1', status: 'starting' }, 201),
    (url) => url === 'https://api.replicate.com/v1/predictions/pred1' && (++polls < 2
      ? json({ id: 'pred1', status: 'processing' })
      : json({ id: 'pred1', status: 'succeeded', output: { stems: [
        { name: 'vocals', audio: 'https://replicate.delivery/xyz/vocals.mp3' },
        { name: 'drums', audio: 'https://replicate.delivery/xyz/drums.mp3' },
        { name: 'guitar', audio: 'https://replicate.delivery/xyz/guitar.mp3' },
        { name: 'evil', audio: 'https://attacker.example.com/x.mp3' },
      ] } })),
    (url, init) => url === 'https://replicate.delivery/xyz/vocals.mp3' && (init.headers.Range
      ? new Response(stemBytes.subarray(0, 4), { status: 206, headers: { 'content-type': 'audio/mpeg', 'content-range': `bytes 0-3/${stemBytes.length}`, 'content-length': '4' } })
      : new Response(stemBytes, { status: 200, headers: { 'content-type': 'audio/mpeg', 'content-length': String(stemBytes.length) } })),
    (url) => url === 'https://replicate.delivery/xyz/drums.mp3' && new Response('gone', { status: 404 }),
  ]);
  const s = await startServer({ ...BASE_ENV, REPLICATE_API_TOKEN: 'r8_test', STEMS_PROVIDER: 'replicate' }, f);
  try {
    const { uploadId } = await (await upload(s)).json();
    const token = s.app.store.getUpload(uploadId).token;
    const start = await s.fetch('/api/stems', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ uploadId }) });
    assert.equal(start.status, 202);
    const { jobId, pollUrl } = await start.json();
    assert.equal(pollUrl, `https://mis.example.com/api/stems/${jobId}`);
    const create = f.calls.find((c) => c.url.endsWith('/predictions'));
    assert.equal(create.init.headers.Authorization, 'Bearer r8_test');
    const sent = JSON.parse(create.init.body);
    assert.equal(sent.input.audio, `https://mis.example.com/media/${token}`);
    assert.equal(sent.input.model, 'htdemucs_6s');
    assert.match(sent.version, /^[0-9a-f]{64}$/);

    let st = await (await s.fetch(`/api/stems/${jobId}`)).json();
    assert.equal(st.status, 'processing');
    st = await (await s.fetch(`/api/stems/${jobId}`)).json();
    assert.equal(st.status, 'succeeded');
    assert.deepEqual(st.stems.map((x) => x.name), ['vocals', 'drums', 'guitar', 'evil']);
    assert.equal(st.stems[0].url, `https://mis.example.com/api/stems/${jobId}/files/vocals`);

    const file = await s.fetch(`/api/stems/${jobId}/files/vocals`);
    assert.equal(file.status, 200);
    assert.deepEqual(Buffer.from(await file.arrayBuffer()), stemBytes);
    const part = await s.fetch(`/api/stems/${jobId}/files/vocals`, { headers: { Range: 'bytes=0-3' } });
    assert.equal(part.status, 206);
    assert.equal(part.headers.get('content-range'), `bytes 0-3/${stemBytes.length}`);
    assert.equal((await s.fetch(`/api/stems/${jobId}/files/drums`)).status, 410);
    assert.equal((await s.fetch(`/api/stems/${jobId}/files/evil`)).status, 502, 'files from unknown hosts are refused');
    assert.ok(!f.calls.some((c) => c.url.includes('attacker')));
    assert.equal((await s.fetch(`/api/stems/${jobId}/files/piano`)).status, 404);
    assert.equal((await s.fetch('/api/stems/doesnotexist123')).status, 404);
  } finally { await s.close(); }
});

test('stems refuse bad input, missing config and the daily limit', async () => {
  const f = fakeFetch([(url) => url.endsWith('/predictions') && json({ id: 'p', status: 'starting' }, 201)]);
  const s = await startServer({ ...BASE_ENV, REPLICATE_API_TOKEN: 'r8', MAX_JOBS_PER_DAY: '1', STEMS_PROVIDER: 'replicate' }, f);
  try {
    const { uploadId } = await (await upload(s)).json();
    const post = (body) => s.fetch('/api/stems', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    assert.equal((await post({ uploadId: 'nope' })).status, 404);
    assert.equal((await post({ uploadId, stems: ['kazoo'] })).status, 400);
    assert.equal((await post({ uploadId })).status, 202);
    const over = await post({ uploadId });
    assert.equal(over.status, 429);
    assert.equal((await over.json()).code, 'daily_limit');
  } finally { await s.close(); }
  const t = await startServer({ ALLOWED_ORIGINS: 'https://site.example.com', REPLICATE_API_TOKEN: 'r8', STEMS_PROVIDER: 'replicate' });
  try {
    const { uploadId } = await (await upload(t)).json();
    const r = await t.fetch('/api/stems', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ uploadId }) });
    assert.equal(r.status, 503);
    assert.match((await r.json()).detail, /PUBLIC_BASE_URL/);
  } finally { await t.close(); }
});

test('a provider error does not use up the daily limit', async () => {
  const f = fakeFetch([(url) => url.endsWith('/predictions') && json({ detail: 'Invalid token' }, 401)]);
  const s = await startServer({ ...BASE_ENV, REPLICATE_API_TOKEN: 'bad', MAX_JOBS_PER_DAY: '1', STEMS_PROVIDER: 'replicate' }, f);
  try {
    const { uploadId } = await (await upload(s)).json();
    const post = () => s.fetch('/api/stems', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ uploadId }) });
    const r = await post();
    assert.equal(r.status, 502);
    assert.match((await r.json()).detail, /Replicate returned HTTP 401: Invalid token/);
    assert.equal((await post()).status, 502, 'still allowed, not 429');
  } finally { await s.close(); }
});

test('stems with LALAL.AI: upload bytes, multistem, key header on downloads', async () => {
  const f = fakeFetch([
    (url, init) => url === 'https://www.lalal.ai/api/v1/upload/' && init.headers['X-License-Key'] === 'lk' && Buffer.isBuffer(init.body) && json({ id: 'src-1', duration: 200 }),
    (url, init) => url === 'https://www.lalal.ai/api/v1/split/multistem/' && json({ task_id: 'task-1' }),
    (url, init, calls) => url === 'https://www.lalal.ai/api/v1/check/' && (calls.filter((c) => c.url.endsWith('/check/')).length < 2
      ? json({ result: { 'task-1': { status: 'progress', progress: 40 } } })
      : json({ result: { 'task-1': { status: 'success', result: { duration: 200, tracks: [
        { type: 'stem', label: 'vocals', url: 'https://d.lalal.ai/v.mp3' },
        { type: 'stem', label: 'drum', url: 'https://d.lalal.ai/d.mp3' },
        { type: 'stem', label: 'electric_guitar', url: 'https://d.lalal.ai/g.mp3' },
        { type: 'back', label: 'no_multistem', url: 'https://d.lalal.ai/rest.mp3' },
      ] } } } })),
    (url, init) => url === 'https://d.lalal.ai/v.mp3' && (init.headers['X-License-Key'] === 'lk' ? new Response('VOX', { headers: { 'content-type': 'audio/mpeg' } }) : new Response('no', { status: 403 })),
  ]);
  const s = await startServer({ ...BASE_ENV, STEMS_PROVIDER: 'lalal', LALAL_LICENSE_KEY: 'lk' }, f);
  try {
    const { uploadId } = await (await upload(s, MP3)).json();
    const start = await s.fetch('/api/stems', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ uploadId, stems: ['vocals', 'drums', 'guitar', 'other'] }) });
    assert.equal(start.status, 202);
    const { jobId, provider } = await start.json();
    assert.equal(provider, 'lalal');
    const up = f.calls.find((c) => c.url.endsWith('/upload/'));
    assert.deepEqual(up.init.body, MP3);
    assert.equal(up.init.headers['Content-Disposition'], 'attachment; filename=upload.mp3');
    const split = JSON.parse(f.calls.find((c) => c.url.endsWith('/multistem/')).init.body);
    assert.deepEqual(split, { source_id: 'src-1', presets: { stem_list: ['vocals', 'drum', 'electric_guitar'], encoder_format: 'mp3' } });
    let st = await (await s.fetch(`/api/stems/${jobId}`)).json();
    assert.equal(st.status, 'processing');
    assert.equal(st.progress, 40);
    st = await (await s.fetch(`/api/stems/${jobId}`)).json();
    assert.equal(st.status, 'succeeded');
    assert.deepEqual(st.stems.map((x) => x.name), ['vocals', 'drums', 'electric_guitar', 'other']);
    const file = await s.fetch(`/api/stems/${jobId}/files/vocals`);
    assert.equal(await file.text(), 'VOX');
  } finally { await s.close(); }
});

test('chords with Magic Chords on the uploaded file', async () => {
  const f = fakeFetch([
    (url, init) => url === 'https://magic-chords.dev/api/v1/analyze/url' && init.method === 'POST' && json({ job_id: 'mc-9' }),
    (url) => url === 'https://magic-chords.dev/api/v1/jobs/mc-9' && json({ status: 'completed' }),
    (url) => url === 'https://magic-chords.dev/api/v1/jobs/mc-9/result' && json({ key: 'G major', bpm: 120, chords: [{ start: 0, end: 2, chord: 'G' }, { start: 2, end: 4, chord: 'E:min' }] }),
  ]);
  const s = await startServer(BASE_ENV, f);
  try {
    const { uploadId } = await (await upload(s)).json();
    const token = s.app.store.getUpload(uploadId).token;
    const start = await s.fetch('/api/chords', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ uploadId }) });
    assert.equal(start.status, 202);
    const { jobId } = await start.json();
    assert.deepEqual(JSON.parse(f.calls[0].init.body), { url: `https://mis.example.com/media/${token}` });
    const r = await (await s.fetch(`/api/chords/${jobId}`)).json();
    assert.equal(r.status, 'succeeded');
    assert.equal(r.key, 'G major');
    assert.equal(r.bpm, 120);
    assert.deepEqual(r.chords.map((c) => c.chord), ['G', 'Em']);
    assert.equal((await s.fetch(`/api/stems/${jobId}`)).status, 404, 'a chords job is not a stems job');
  } finally { await s.close(); }
});

test('chords with a Replicate model estimate the key when the model gives none', async () => {
  const f = fakeFetch([
    (url) => url === 'https://api.replicate.com/v1/predictions' && json({ id: 'c1', status: 'starting' }, 201),
    (url) => url === 'https://api.replicate.com/v1/predictions/c1' && json({ id: 'c1', status: 'succeeded', output: { chords: [
      { start: 0, end: 2, chord: 'A:min' }, { start: 2, end: 4, chord: 'D:min' }, { start: 4, end: 6, chord: 'E:maj' }, { start: 6, end: 8, chord: 'A:min' },
    ] } }),
  ]);
  const s = await startServer({ ...BASE_ENV, CHORDS_PROVIDER: 'replicate', REPLICATE_API_TOKEN: 'r8' }, f);
  try {
    const { uploadId } = await (await upload(s)).json();
    const { jobId } = await (await s.fetch('/api/chords', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ uploadId }) })).json();
    const r = await (await s.fetch(`/api/chords/${jobId}`)).json();
    assert.equal(r.status, 'succeeded');
    assert.equal(r.key, 'A minor');
    assert.equal(r.keySource, 'estimated_from_chords');
    assert.deepEqual(r.chords.map((c) => c.chord), ['Am', 'Dm', 'E', 'Am']);
  } finally { await s.close(); }
});

test('failed jobs and jobs that run too long are reported', async () => {
  let t = Date.now();
  const f = fakeFetch([
    (url) => url.endsWith('/predictions') && json({ id: 'slow', status: 'starting' }, 201),
    (url) => url.endsWith('/predictions/slow') && json({ id: 'slow', status: 'processing' }),
  ]);
  const s = await startServer({ ...BASE_ENV, REPLICATE_API_TOKEN: 'r8', JOB_TIMEOUT_MINUTES: '1', STEMS_PROVIDER: 'replicate' }, f, { now: () => t });
  try {
    const { uploadId } = await (await upload(s)).json();
    const { jobId } = await (await s.fetch('/api/stems', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ uploadId }) })).json();
    assert.equal((await (await s.fetch(`/api/stems/${jobId}`)).json()).status, 'processing');
    t += 61_000;
    const r = await (await s.fetch(`/api/stems/${jobId}`)).json();
    assert.equal(r.status, 'failed');
    assert.match(r.error, /too long/);
  } finally { await s.close(); }
});

test('expired uploads are removed', async () => {
  let t = Date.now();
  const s = await startServer({ ...BASE_ENV, UPLOAD_TTL_MINUTES: '5' }, fakeFetch([]), { now: () => t });
  try {
    const { uploadId } = await (await upload(s)).json();
    const up = s.app.store.getUpload(uploadId);
    t += 5 * 60_000 + 1;
    assert.equal(s.app.store.getUpload(uploadId), null);
    assert.equal((await s.fetch(`/media/${up.token}`)).status, 404);
    await s.app.store.sweep();
    const fs = await import('node:fs');
    assert.equal(fs.existsSync(up.file), false);
  } finally { await s.close(); }
});

test('the old Apple-preview route is off unless switched on', async () => {
  const f = fakeFetch([(url) => url.endsWith('/analyze/url') && json({ job_id: 'j1' })]);
  const s = await startServer(BASE_ENV, f);
  try {
    assert.equal((await s.fetch('/api/analyze-url', { method: 'POST', body: JSON.stringify({ url: 'https://x/y.m4a' }) })).status, 404);
  } finally { await s.close(); }
  const t = await startServer({ ...BASE_ENV, LEGACY_ANALYZE_URL: '1' }, f);
  try {
    const r = await t.fetch('/api/analyze-url', { method: 'POST', body: JSON.stringify({ url: 'https://x/y.m4a' }) });
    assert.equal((await r.json()).job_id, 'j1');
  } finally { await t.close(); }
});

test('static website files are served when PUBLIC_DIR is set, without path tricks', async () => {
  const fs = await import('node:fs');
  const os = await import('node:os');
  const path = await import('node:path');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mis-pub-'));
  fs.writeFileSync(path.join(dir, 'index.html'), '<h1>Music in Style</h1>');
  const s = await startServer({ ...BASE_ENV, PUBLIC_DIR: dir });
  try {
    assert.match(await (await s.fetch('/')).text(), /Music in Style/);
    assert.match(await (await s.fetch('/song/123')).text(), /Music in Style/);
    assert.equal((await s.fetch('/..%2f..%2fetc%2fpasswd.txt')).status, 404);
    assert.equal((await s.fetch('/api/unknown')).status, 404);
  } finally { await s.close(); fs.rmSync(dir, { recursive: true, force: true }); }
});
