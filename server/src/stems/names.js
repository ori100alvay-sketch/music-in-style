// One naming scheme for stems, whatever the engine calls them.
const ALIASES = {
  vocals: 'vocals', vocal: 'vocals', voice: 'vocals',
  drums: 'drums', drum: 'drums',
  bass: 'bass',
  guitar: 'guitar', electric_guitar: 'electric_guitar', acoustic_guitar: 'acoustic_guitar',
  piano: 'piano',
  other: 'other', no_multistem: 'other', accompaniment: 'other', instrumental: 'instrumental', no_vocals: 'instrumental',
};

export function canonicalStem(name) {
  const base = String(name || '').toLowerCase().split('/').pop().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z_]/g, '');
  return ALIASES[base] || base || 'stem';
}

export const ALLOWED_STEMS = ['vocals', 'drums', 'bass', 'guitar', 'electric_guitar', 'acoustic_guitar', 'piano', 'other'];
