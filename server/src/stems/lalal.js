import fsp from 'node:fs/promises';
import { upstreamError } from '../http.js';
import { canonicalStem } from './names.js';

const BASE = 'https://www.lalal.ai/api/v1';
// Our stem names -> LALAL.AI multistem names. Each stem is billed separately (minutes x stems).
const TO_LALAL = { vocals: 'vocals', drums: 'drum', bass: 'bass', piano: 'piano', guitar: 'electric_guitar', electric_guitar: 'electric_guitar', acoustic_guitar: 'acoustic_guitar' };

export function lalalProvider({ fetch, config }) {
  const key = config.lalalKey;
  const post = async (path, body, extraHeaders = {}) => {
    const res = await fetch(`${BASE}${path}`, {
      method: 'POST',
      headers: { 'X-License-Key': key, ...(Buffer.isBuffer(body) ? {} : { 'Content-Type': 'application/json' }), ...extraHeaders },
      body: Buffer.isBuffer(body) ? body : JSON.stringify(body),
      signal: AbortSignal.timeout(Buffer.isBuffer(body) ? 120000 : 15000),
    });
    if (!res.ok) throw await upstreamError('LALAL.AI', res);
    return res.json();
  };
  return {
    name: 'lalal',
    allowedHosts: ['d.lalal.ai', 'media.lalal.ai'],
    fileHeaders: () => ({ 'X-License-Key': key }),
    problem: () => (key ? null : 'LALAL_LICENSE_KEY is not set'),
    async start({ upload, stems }) {
      const list = [...new Set(stems.map((s) => TO_LALAL[s]).filter(Boolean))].slice(0, 6);
      if (!list.length) list.push('vocals');
      const bytes = await fsp.readFile(upload.file);
      const up = await post('/upload/', bytes, {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename=upload.${upload.ext}`,
      });
      const presets = { stem_list: list, encoder_format: 'mp3' };
      if (config.lalalSplitter && config.lalalSplitter !== 'auto') presets.splitter = config.lalalSplitter;
      const split = await post('/split/multistem/', { source_id: up.id, presets });
      return { providerRef: split.task_id, providerSource: up.id };
    },
    async poll(job) {
      const data = await post('/check/', { task_ids: [job.providerRef] });
      const r = data?.result?.[job.providerRef];
      if (!r) return { status: 'processing' };
      if (r.status === 'progress') return { status: 'processing', progress: Number.isFinite(r.progress) ? r.progress : null };
      if (r.status === 'success') {
        const stems = (r.result?.tracks || [])
          .filter((t) => t?.url)
          .map((t) => ({ name: t.type === 'back' ? 'other' : canonicalStem(t.label), sourceUrl: t.url }));
        return { status: 'succeeded', stems };
      }
      const msg = r.error?.detail || r.error || r.status;
      return { status: 'failed', error: `LALAL.AI: ${String(msg).slice(0, 300)}` };
    },
  };
}
