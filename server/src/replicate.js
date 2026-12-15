import { upstreamError } from './http.js';

export function createReplicate({ fetch, token, base = 'https://api.replicate.com/v1' }) {
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
  return {
    async create(version, input) {
      const res = await fetch(`${base}/predictions`, {
        method: 'POST', headers, body: JSON.stringify({ version, input }), signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) throw await upstreamError('Replicate', res);
      return res.json();
    },
    async get(id) {
      const res = await fetch(`${base}/predictions/${encodeURIComponent(id)}`, { headers, signal: AbortSignal.timeout(15000) });
      if (!res.ok) throw await upstreamError('Replicate', res);
      return res.json();
    },
  };
}

export function replicateState(p) {
  const s = String(p?.status || '');
  if (s === 'succeeded') return 'succeeded';
  if (s === 'failed' || s === 'canceled' || s === 'aborted') return 'failed';
  return 'processing';
}
