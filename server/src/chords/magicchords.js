import { upstreamError } from '../http.js';
import { normalizeChordResult } from './normalize.js';

// Magic Chords (free, donation-based). It analyses a public audio URL, so the server
// gives it the temporary link of the user's uploaded file. Its API is not documented
// publicly; this follows the flow the earlier v0.3 server used.
export function magicChordsProvider({ fetch, config }) {
  const base = config.magicChordsBase;
  const call = async (path, init = {}) => {
    const res = await fetch(`${base}${path}`, { ...init, headers: { 'Content-Type': 'application/json', ...(init.headers || {}) }, signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw await upstreamError('Magic Chords', res);
    return res.json();
  };
  return {
    name: 'magicchords',
    problem: () => (config.publicBaseUrl ? null : 'PUBLIC_BASE_URL is not set, so Magic Chords cannot fetch the uploaded file'),
    async start({ mediaUrl }) {
      const r = await call('/analyze/url', { method: 'POST', body: JSON.stringify({ url: mediaUrl }) });
      const id = r.job_id || r.id || r.jobId;
      if (!id) throw new Error('Magic Chords did not return a job id');
      return { providerRef: String(id) };
    },
    async poll(job) {
      const st = await call(`/jobs/${encodeURIComponent(job.providerRef)}`);
      const s = String(st.status || '').toLowerCase();
      if (['failed', 'error'].includes(s)) return { status: 'failed', error: String(st.error || 'Chord analysis failed').slice(0, 300) };
      if (!['complete', 'completed', 'succeeded', 'success', 'done'].includes(s)) {
        return { status: 'processing', progress: Number.isFinite(st.progress) ? st.progress : null };
      }
      const raw = await call(`/jobs/${encodeURIComponent(job.providerRef)}/result`);
      return { status: 'succeeded', result: normalizeChordResult(raw) };
    },
  };
}
