import { createReplicate, replicateState } from '../replicate.js';
import { canonicalStem } from './names.js';

// Demucs (Meta, open source) hosted on Replicate. Model htdemucs_6s gives
// vocals, drums, bass, guitar, piano and other in one run; htdemucs_ft gives 4 stems with better quality.
export function demucsProvider({ fetch, config }) {
  const client = config.replicateToken ? createReplicate({ fetch, token: config.replicateToken }) : null;
  return {
    name: 'replicate-demucs',
    allowedHosts: ['replicate.delivery', '.replicate.delivery'],
    fileHeaders: () => ({}),
    problem() {
      if (!config.replicateToken) return 'REPLICATE_API_TOKEN is not set';
      if (!config.publicBaseUrl) return 'PUBLIC_BASE_URL is not set, so Replicate cannot fetch the uploaded file';
      return null;
    },
    async start({ mediaUrl }) {
      const p = await client.create(config.demucsVersion, {
        audio: mediaUrl,
        model: config.demucsModel,
        output_format: 'mp3',
      });
      return { providerRef: p.id };
    },
    async poll(job) {
      const p = await client.get(job.providerRef);
      const status = replicateState(p);
      if (status === 'failed') return { status, error: String(p.error || 'Stem separation failed').slice(0, 300) };
      if (status !== 'succeeded') return { status };
      return { status, stems: parseDemucsOutput(p.output) };
    },
  };
}

export function parseDemucsOutput(out) {
  const stems = [];
  const push = (name, url) => { if (typeof url === 'string' && /^https:\/\//.test(url)) stems.push({ name: canonicalStem(name), sourceUrl: url }); };
  if (Array.isArray(out?.stems)) for (const s of out.stems) push(s?.name, s?.audio || s?.url);
  else if (Array.isArray(out)) for (const u of out) push(u, u);
  else if (out && typeof out === 'object') for (const [k, v] of Object.entries(out)) push(k, v);
  return stems;
}
