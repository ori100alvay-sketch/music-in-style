import os from 'node:os';
import path from 'node:path';

// Defaults for the hosted models on Replicate. Both can be overridden by env vars
// so you can move to a newer version without a code change.
export const DEFAULT_DEMUCS_VERSION = 'b26a4313b4d75983d60657f80dfa93b9beb354f6e4fa29ecd27ffe14d60117f6'; // ryan5453/demucs
export const DEFAULT_CHORDS_VERSION = '47a8e19bc26cc5114b08fd241d15de5901a98732d90750d652ed345be2348dc2'; // triadmusic/chord-detection-cnn-lstm

const list = (v) => String(v || '').split(',').map((s) => s.trim()).filter(Boolean);
const int = (v, d, min = 0) => {
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) && n >= min ? n : d;
};
const bool = (v, d) => (v === undefined || v === '' ? d : /^(1|true|yes|on)$/i.test(String(v)));
const trimSlash = (s) => String(s || '').replace(/\/+$/, '');

export function loadConfig(env = process.env) {
  const publicBaseUrl = trimSlash(env.PUBLIC_BASE_URL || env.RENDER_EXTERNAL_URL || '');
  return {
    port: int(env.PORT, 3000, 1),
    publicBaseUrl,
    allowedOrigins: list(env.ALLOWED_ORIGINS).map(trimSlash),
    appToken: env.APP_ACCESS_TOKEN || '',
    trustProxy: bool(env.TRUST_PROXY, true),

    maxUploadMb: int(env.MAX_UPLOAD_MB, 25, 1),
    uploadTtlMinutes: int(env.UPLOAD_TTL_MINUTES, 120, 5),
    jobTtlMinutes: int(env.JOB_TTL_MINUTES, 360, 10),
    jobTimeoutMinutes: int(env.JOB_TIMEOUT_MINUTES, 20, 1),
    maxJobsPerDay: int(env.MAX_JOBS_PER_DAY, 50, 0),
    minPollMs: int(env.MIN_POLL_MS, 3000, 0),
    tmpDir: env.TMP_DIR || path.join(os.tmpdir(), 'mis-uploads'),
    publicDir: env.PUBLIC_DIR || '',

    rate: {
      searchPerMin: int(env.RATE_SEARCH_PER_MIN, 30, 1),
      uploadsPer10Min: int(env.RATE_UPLOADS_PER_10MIN, 6, 1),
      jobsPer10Min: int(env.RATE_JOBS_PER_10MIN, 10, 1),
      pollsPerMin: int(env.RATE_POLLS_PER_MIN, 120, 1),
      filesPerMin: int(env.RATE_FILES_PER_MIN, 300, 1),
    },

    searchCountry: (env.SEARCH_COUNTRY || 'IL').toUpperCase(),
    searchCacheMinutes: int(env.SEARCH_CACHE_MINUTES, 360, 0),
    youtubeKey: env.YOUTUBE_API_KEY || '',
    spotifyClientId: env.SPOTIFY_CLIENT_ID || '',
    spotifyClientSecret: env.SPOTIFY_CLIENT_SECRET || '',

    // worker = your own Demucs service on Render (default); replicate and lalal are paid options.
    stemsProvider: (env.STEMS_PROVIDER || 'worker').toLowerCase(),
    // Optional second engine, used only if you set it, when the first one is not set up or fails.
    stemsFallback: String(env.STEMS_FALLBACK || '').toLowerCase().trim(),
    workerUrl: trimSlash(env.DEMUCS_WORKER_URL || ''),
    workerToken: String(env.DEMUCS_WORKER_TOKEN || '').trim(),
    workerWakeSeconds: int(env.DEMUCS_WORKER_WAKE_SECONDS, 150, 0),
    workerTimeoutMinutes: int(env.DEMUCS_WORKER_TIMEOUT_MINUTES, 12, 1),
    workerConcurrency: int(env.DEMUCS_WORKER_CONCURRENCY, 1, 1),
    workerQueueMax: int(env.DEMUCS_WORKER_QUEUE_MAX, 3, 0),
    replicateToken: env.REPLICATE_API_TOKEN || '',
    demucsVersion: env.REPLICATE_DEMUCS_VERSION || DEFAULT_DEMUCS_VERSION,
    demucsModel: env.DEMUCS_MODEL || 'htdemucs_6s',
    lalalKey: env.LALAL_LICENSE_KEY || '',
    lalalSplitter: env.LALAL_SPLITTER || 'auto',

    chordsProvider: (env.CHORDS_PROVIDER || 'magicchords').toLowerCase(),
    magicChordsBase: trimSlash(env.MAGIC_CHORDS_BASE || 'https://magic-chords.dev/api/v1'),
    chordsVersion: env.REPLICATE_CHORDS_VERSION || DEFAULT_CHORDS_VERSION,

    // The old v0.3 route that sent an Apple preview link to Magic Chords. Off by default:
    // analysing Apple, Spotify or YouTube audio is outside what their terms allow.
    legacyAnalyzeUrl: bool(env.LEGACY_ANALYZE_URL, false),
  };
}
