# Music in Style server

Backend for Music in Style: real song search, stem separation (vocals, drums, bass, guitar, piano, other)
and chord / key / tempo recognition for audio files **the user uploads**.

- Node 20+, **no dependencies** (nothing to install, `npm install` does nothing).
- Keys live only in environment variables. The website never sees them.
- Every outside service is optional: the server runs with whatever keys exist and `/health` says what is on.
- Hebrew deploy guide: [DEPLOY-he.md](DEPLOY-he.md).

## Run and test

```bash
npm test                      # 23 tests, all outside services mocked
cp .env.example .env          # fill in keys
node --env-file=.env server.js
```

## API

| Method | Path | What it does |
|---|---|---|
| GET | `/health` | Status and which services are configured |
| GET | `/api/search?q=…&limit=20&sources=apple,youtube,spotify` | Search; one result per song with a link per source |
| POST | `/api/uploads` | Body: the raw audio file. Headers: `Content-Type`, optional `X-File-Name` (URL-encoded). Returns `uploadId` |
| GET | `/api/stems/engine` | Whether stem separation is set up and, for the Demucs worker, its state: `ready`, `awake`, `asleep` (the first song will take longer while it wakes) or `not_installed`, plus `busy` and `waiting` |
| POST | `/api/stems` | JSON `{ uploadId, stems? }` → `202 { jobId, pollUrl }` |
| GET | `/api/stems/:jobId` | `{ status: processing|succeeded|failed, phase, progress, stems: [{ name, url }] }` (phase for the worker: queued, waking, separating, unpacking) |
| GET | `/api/stems/:jobId/files/:name` | The stem audio, streamed through the server (supports Range for seeking) |
| POST | `/api/chords` | JSON `{ uploadId }` → `202 { jobId, pollUrl }` |
| GET | `/api/chords/:jobId` | `{ status, key, keySource, bpm, chords: [{ start, end, chord }] }` |
| GET | `/media/:token` | Temporary private link to an uploaded file, used only by the engines |

Poll a job every 3–5 seconds. Upload once and use the same `uploadId` for both stems and chords.
Uploads are deleted after `UPLOAD_TTL_MINUTES` (default 120). Stem links from the engine expire
(Replicate about 1 hour, LALAL.AI about 24 hours), so the app should download and cache them (e.g. IndexedDB).

### Example (browser, same origin)

```js
const up = await fetch('/api/uploads', { method: 'POST', headers: { 'Content-Type': file.type || 'application/octet-stream', 'X-File-Name': encodeURIComponent(file.name) }, body: file }).then(r => r.json());
const job = await fetch('/api/stems', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ uploadId: up.uploadId }) }).then(r => r.json());
let st; do { await new Promise(r => setTimeout(r, 4000)); st = await fetch(job.pollUrl).then(r => r.json()); } while (st.status === 'processing');
// st.stems -> [{ name: 'vocals', url }, { name: 'guitar', url }, ...] ; play each with an <audio> or Web Audio gain node
```

## Engines and why

| Job | Default | Switch | Notes |
|---|---|---|---|
| Stems | **Your own Demucs worker** (`demucs-worker/` in the music-in-style repo, its own Render service) | `STEMS_PROVIDER=replicate` or `lalal`; `STEMS_FALLBACK=replicate` uses a paid engine only when the worker fails | The worker runs open-source Demucs (`mdx_q`) on your own Render service: no per-song fee, 4 stems (vocals, drums, bass, other), max 25 MB and 8 minutes. Set `DEMUCS_WORKER_URL` and `DEMUCS_WORKER_TOKEN` (the same secret as on the worker; sent as `X-Worker-Token`). This server wakes a sleeping worker through `/health`, runs one song at a time (`DEMUCS_WORKER_QUEUE_MAX` more may wait), and keeps the WAV stems on its own disk for `JOB_TTL_MINUTES`. A free Render instance may not have enough memory to run Demucs. |
| Stems (paid) | Demucs on Replicate (`htdemucs_6s`) | `STEMS_PROVIDER=replicate` / `lalal` | Demucs is Meta's open-source model; pay per run on Replicate. `htdemucs_6s` adds guitar and piano (piano is weak). `DEMUCS_MODEL=htdemucs_ft` = 4 stems, cleaner, slower. LALAL.AI is cleaner and splits electric/acoustic guitar, but bills song minutes × stems. |
| Chords | **Magic Chords** | `CHORDS_PROVIDER=replicate` | Magic Chords is free and gives chords, key and tempo, but its API is not publicly documented and its terms don't state commercial use. The Replicate option (`triadmusic/chord-detection-cnn-lstm`) gives chords only; the server estimates the key from them. Its output format is not documented, so verify with one real song. |
| Search | Apple iTunes Search (no key), YouTube Data API v3, Spotify Web API | `sources=` query | Results are cached (`SEARCH_CACHE_MINUTES`) because YouTube allows about 100 searches a day by default and Apple about 20 calls a minute. Since Feb 2026 Spotify returns at most 10 results and its app owner needs Spotify Premium. |

Considered and not wired: AudioShake (enterprise, contact sales), Music.AI/Moises (plans from about $25/month, per-minute prices not public), Fadr API ($0.05 per minute, stems + chords, but chords only as MIDI and it needs a Fadr Plus subscription).

## Protection

- CORS: only this server's own address and `ALLOWED_ORIGINS`. Other websites get 403 on `/api/*`.
- Rate limits per IP (search, uploads, jobs, polls, files) and a global `MAX_JOBS_PER_DAY` cap so costs can't run away.
- Uploads: size limit (`MAX_UPLOAD_MB`), audio-only check by file signature, unguessable temporary links, automatic deletion.
- Stem downloads only from the engine's own hosts (replicate.delivery, d.lalal.ai, media.lalal.ai), or from this server's disk for the Demucs worker.
- Optional `APP_ACCESS_TOKEN` (header `X-App-Token`). It only stops casual abuse, because a website can't hide it; real protection comes with user accounts and payment.
- Single instance: jobs and uploads are kept in memory and a temp folder. For several instances, move them to Redis and object storage.

## Rules this server keeps

- Input is only audio the user uploads. The server never downloads or rips audio from YouTube, Spotify or Apple; search returns metadata and links only.
- The old v0.3 route that sent Apple preview links to Magic Chords is off (`LEGACY_ANALYZE_URL=0`).
- Separating commercial recordings inside a paid service needs legal review and probably licences (labels, performers, ACUM for Israeli works). See the legal research doc.
