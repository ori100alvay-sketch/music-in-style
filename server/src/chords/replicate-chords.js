import { createReplicate, replicateState } from '../replicate.js';
import { normalizeChordResult } from './normalize.js';

// A chord-recognition model hosted on Replicate (default: triadmusic/chord-detection-cnn-lstm).
// It returns chords only; the key is estimated from the chords and tempo is left empty.
// Its output format is not documented, so the parser accepts several common shapes.
export function replicateChordsProvider({ fetch, config }) {
  const client = config.replicateToken ? createReplicate({ fetch, token: config.replicateToken }) : null;
  return {
    name: 'replicate-chords',
    problem() {
      if (!config.replicateToken) return 'REPLICATE_API_TOKEN is not set';
      if (!config.publicBaseUrl) return 'PUBLIC_BASE_URL is not set, so Replicate cannot fetch the uploaded file';
      return null;
    },
    async start({ mediaUrl }) {
      const p = await client.create(config.chordsVersion, { audio: mediaUrl });
      return { providerRef: p.id };
    },
    async poll(job) {
      const p = await client.get(job.providerRef);
      const status = replicateState(p);
      if (status === 'failed') return { status, error: String(p.error || 'Chord recognition failed').slice(0, 300) };
      if (status !== 'succeeded') return { status };
      return { status, result: normalizeChordResult(p.output) };
    },
  };
}
