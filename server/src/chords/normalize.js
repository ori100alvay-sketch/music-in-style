// Turn whatever shape a chord engine returns into { key, bpm, chords: [{ start, end, chord }] }.
const NOTES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const PC = { C: 0, 'B#': 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, Fb: 4, F: 5, 'E#': 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11, Cb: 11 };

export function parseChord(label) {
  const s = String(label || '').trim();
  if (!s || /^(n|x|nc|n\.c\.|none)$/i.test(s)) return null;
  const m = /^([A-Ga-g])([#b]?)(.*)$/.exec(s);
  if (!m) return null;
  const root = m[1].toUpperCase() + m[2];
  if (!(root in PC)) return null;
  let rest = m[3] || '';
  let quality = 'maj';
  const harte = /^:([a-z0-9]+)/i.exec(rest);
  if (harte) {
    const q = harte[1].toLowerCase();
    if (q.startsWith('min') || q === 'm') quality = 'min';
    else if (q.startsWith('dim') || q === 'hdim7') quality = 'dim';
    else if (q.startsWith('aug')) quality = 'aug';
    else if (q.startsWith('sus')) quality = 'sus';
    rest = rest.replace(/^:[a-z0-9]+/i, '');
  } else if (/^m(?!aj)/.test(rest) || /^min/.test(rest)) quality = 'min';
  else if (/^(dim|°)/.test(rest)) quality = 'dim';
  else if (/^(aug|\+)/.test(rest)) quality = 'aug';
  else if (/^sus/.test(rest)) quality = 'sus';
  return { root, pc: PC[root], quality };
}

// Display form: "A:min" -> "Am", "C:maj" -> "C", "G:7" -> "G7". Other labels are kept as given.
export function displayChord(label) {
  const s = String(label || '').trim();
  const m = /^([A-G][#b]?):([a-z0-9]+)(\/.*)?$/i.exec(s);
  if (!m) return s;
  const map = { maj: '', min: 'm', 7: '7', maj7: 'maj7', min7: 'm7', dim: 'dim', aug: 'aug', sus2: 'sus2', sus4: 'sus4', hdim7: 'm7b5', dim7: 'dim7' };
  const q = m[2].toLowerCase();
  return m[1] + (q in map ? map[q] : q) + (m[3] || '');
}

const MAJOR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const MINOR = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
const corr = (a, b) => {
  const ma = a.reduce((x, y) => x + y, 0) / a.length;
  const mb = b.reduce((x, y) => x + y, 0) / b.length;
  let n = 0, da = 0, db = 0;
  for (let i = 0; i < a.length; i++) { n += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) ** 2; db += (b[i] - mb) ** 2; }
  return da && db ? n / Math.sqrt(da * db) : 0;
};

// Estimate the key from the chords (Krumhansl-Schmuckler profiles), weighted by chord length.
export function estimateKey(chords) {
  const hist = new Array(12).fill(0);
  let any = false;
  for (const c of chords || []) {
    const p = parseChord(c.chord);
    if (!p) continue;
    const w = Number.isFinite(c.end - c.start) && c.end > c.start ? c.end - c.start : 1;
    const third = p.quality === 'min' || p.quality === 'dim' ? 3 : p.quality === 'sus' ? 5 : 4;
    const fifth = p.quality === 'dim' ? 6 : p.quality === 'aug' ? 8 : 7;
    hist[p.pc] += w * 1.2; hist[(p.pc + third) % 12] += w; hist[(p.pc + fifth) % 12] += w;
    any = true;
  }
  if (!any) return null;
  let best = null;
  for (let tonic = 0; tonic < 12; tonic++) {
    for (const [mode, prof] of [['major', MAJOR], ['minor', MINOR]]) {
      const rotated = prof.map((_, i) => prof[(i - tonic + 12) % 12]);
      const r = corr(hist, rotated);
      if (!best || r > best.r) best = { r, name: `${NOTES[tonic]} ${mode}` };
    }
  }
  return best.name;
}

const pick = (obj, keys) => {
  for (const k of keys) if (obj && obj[k] != null && obj[k] !== '') return obj[k];
  return null;
};

function parseLab(text) {
  return String(text).split(/\r?\n/).map((line) => line.trim().split(/\s+/)).filter((p) => p.length >= 3 && Number.isFinite(Number(p[0])))
    .map(([s, e, ...c]) => ({ start: Number(s), end: Number(e), chord: c.join(' ') }));
}

export function normalizeChordResult(raw) {
  let obj = raw;
  if (typeof obj === 'string') {
    try { obj = JSON.parse(obj); } catch { obj = { chords: parseLab(obj) }; }
  }
  if (Array.isArray(obj)) obj = { chords: obj };
  const inner = obj?.analysis || obj?.result || obj?.output || {};
  let list = pick(obj, ['chords', 'chord_changes', 'segments', 'chord_sequence', 'predictions']) ?? pick(inner, ['chords', 'chord_changes', 'segments', 'chord_sequence', 'predictions']);
  if (typeof list === 'string') list = parseLab(list);
  const chords = (Array.isArray(list) ? list : []).map((c) => {
    if (typeof c === 'string') return { start: null, end: null, chord: c };
    if (Array.isArray(c)) return { start: Number(c[0]), end: Number(c[1]), chord: String(c[2] ?? '') };
    const start = pick(c, ['start', 'time', 'start_time', 'onset', 'begin']);
    const end = pick(c, ['end', 'end_time', 'offset', 'stop']);
    return { start: start == null ? null : Number(start), end: end == null ? null : Number(end), chord: String(pick(c, ['chord', 'label', 'name', 'symbol']) ?? '') };
  }).filter((c) => c.chord && parseChord(c.chord))
    .map((c) => ({ ...c, chord: displayChord(c.chord) }));

  let key = pick(obj, ['key', 'musical_key', 'tonality']) ?? pick(inner, ['key', 'musical_key', 'tonality']);
  let keySource = key ? 'engine' : null;
  if (!key && chords.length) { key = estimateKey(chords); keySource = key ? 'estimated_from_chords' : null; }
  const bpmRaw = pick(obj, ['tempo', 'bpm', 'tempo_bpm']) ?? pick(inner, ['tempo', 'bpm', 'tempo_bpm']);
  const bpm = bpmRaw == null || !Number.isFinite(Number(bpmRaw)) ? null : Math.round(Number(bpmRaw) * 10) / 10;
  return { key: key ? String(key) : null, keySource, bpm, chords };
}
