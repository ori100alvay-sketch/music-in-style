# Music in Style — Demucs worker (6 stems)

Runs the open-source Demucs model `htdemucs_6s` on the CPU and returns six AAC files:
vocals, drums, bass, guitar, piano and other. No paid API is called.

## Resources (measured)
- Memory: about 2.7 GB at peak, so it needs the Render `2c-4g` instance (2 CPU, 4 GB). It does not fit in 2 GB.
- Time on 2 CPUs: a 4-minute song takes about 4.5 minutes (separation plus AAC encoding).
- The song is separated in 30-second blocks with 4 seconds of context on each side, so memory does not grow with song length.
- Model weights are downloaded while the Docker image is built, and a 12-second test separation runs at startup.
  `/health` says `readyForSeparation: true` only after that test passed.

## Deploy on Render
Docker web service from this repository, Dockerfile path `demucs-worker/Dockerfile`, health check `/health`.
Set the same long random `DEMUCS_WORKER_TOKEN` on this worker and on the API service (`server/`),
and `DEMUCS_WORKER_URL` on the API service to this worker's https address. Never commit the token.

## API
- `GET /health` — no token. Model, stems, readiness, whether a song is being separated, and its progress.
- `POST /separate` — multipart field `audio` (any audio or video file ffmpeg can read, up to 40 MB and 8 minutes),
  header `X-Worker-Token`. Answers a ZIP of `<stem>.m4a`. One song at a time; a second one gets HTTP 429.

## Settings (optional env vars)
`DEMUCS_MODEL` (default `htdemucs_6s`), `TORCH_THREADS`, `BLOCK_SECONDS` (30), `CONTEXT_SECONDS` (4),
`AAC_BITRATE` (192k), `MAX_UPLOAD_MB` (40), `MAX_SECONDS` (480).

## Licence
Demucs code is MIT. The pretrained weights are published by Meta with no separate licence text, and the
models were trained partly on research datasets. Check with a lawyer before charging money for separation.
