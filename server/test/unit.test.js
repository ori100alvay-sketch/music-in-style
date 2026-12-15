import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sniffAudio } from '../src/audio.js';
import { normalizeChordResult, estimateKey, displayChord, parseChord } from '../src/chords/normalize.js';
import { mergeResults, norm } from '../src/search/merge.js';
import { isoDurationMs } from '../src/search/youtube.js';
import { parseDemucsOutput } from '../src/stems/replicate-demucs.js';
import { createRateLimiter } from '../src/http.js';
import { loadConfig } from '../src/config.js';
import { MP3, WAV } from '../test-support/helpers.js';

test('audio sniffing accepts audio and refuses other files', () => {
  assert.equal(sniffAudio(MP3).ext, 'mp3');
  assert.equal(sniffAudio(WAV).ext, 'wav');
  assert.equal(sniffAudio(Buffer.concat([Buffer.from('fLaC'), Buffer.alloc(20)])).ext, 'flac');
  assert.equal(sniffAudio(Buffer.concat([Buffer.alloc(4), Buffer.from('ftypM4A '), Buffer.alloc(20)])).ext, 'm4a');
  assert.equal(sniffAudio(Buffer.from([0xff, 0xfb, 0x90, 0x64, ...Buffer.alloc(20)])).ext, 'mp3');
  assert.equal(sniffAudio(Buffer.from([0xff, 0xf1, 0x50, 0x80, ...Buffer.alloc(20)])).ext, 'aac');
  assert.equal(sniffAudio(Buffer.from('<html><script>alert(1)</script></html>')), null);
  assert.equal(sniffAudio(Buffer.from('%PDF-1.7 aaaaaaaaaaaa')), null);
});

test('chord labels are parsed and shown in the usual form', () => {
  assert.equal(displayChord('A:min'), 'Am');
  assert.equal(displayChord('C:maj'), 'C');
  assert.equal(displayChord('G:7'), 'G7');
  assert.equal(displayChord('F#m7'), 'F#m7');
  assert.equal(parseChord('N'), null);
  assert.equal(parseChord('Bbmaj7').quality, 'maj');
  assert.equal(parseChord('Ebm').quality, 'min');
});

test('key estimation from chords', () => {
  const prog = (chords) => chords.map((c, i) => ({ start: i * 2, end: i * 2 + 2, chord: c }));
  assert.equal(estimateKey(prog(['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'C'])), 'C major');
  assert.equal(estimateKey(prog(['Am', 'Dm', 'E', 'Am', 'Dm', 'E', 'Am'])), 'A minor');
  assert.equal(estimateKey(prog(['G', 'D', 'Em', 'C', 'G', 'D', 'G'])), 'G major');
  assert.equal(estimateKey([]), null);
});

test('chord results in several shapes are normalised', () => {
  const a = normalizeChordResult({ analysis: { key: 'D minor', tempo: '96.04', chords: [{ start: 0, end: 2, chord: 'D:min' }, { time: 2, label: 'N' }, { start: 2, end: 4, symbol: 'Bb' }] } });
  assert.deepEqual(a, { key: 'D minor', keySource: 'engine', bpm: 96, chords: [{ start: 0, end: 2, chord: 'Dm' }, { start: 2, end: 4, chord: 'Bb' }] });
  const b = normalizeChordResult('0.0 1.5 C:maj\n1.5 3.0 G:maj\n3.0 4.5 A:min\n4.5 6 F:maj\n6 8 C:maj');
  assert.equal(b.chords.length, 5);
  assert.equal(b.key, 'C major');
  assert.equal(b.keySource, 'estimated_from_chords');
  assert.equal(b.bpm, null);
  const c = normalizeChordResult([[0, 1, 'E:min'], [1, 2, 'C:maj']]);
  assert.deepEqual(c.chords.map((x) => x.chord), ['Em', 'C']);
});

test('search results from the three sources are joined per song', () => {
  const lists = {
    apple: [{ source: 'apple', id: '1', title: 'Shir Shel Boker', artist: 'Dana Levi', album: 'A', artwork: 'a.jpg', durationMs: 200000, previewUrl: 'https://p/1.m4a', url: 'https://music.apple.com/1' }],
    spotify: [
      { source: 'spotify', id: 's1', title: 'Shir Shel Boker', artist: 'Dana Levi, Guest', album: 'A', artwork: 's.jpg', durationMs: 200500, previewUrl: null, url: 'https://open.spotify.com/track/s1' },
      { source: 'spotify', id: 's2', title: 'Another', artist: 'Someone', url: 'https://open.spotify.com/track/s2' },
    ],
    youtube: [
      { source: 'youtube', id: 'y1', title: 'Dana Levi - Shir Shel Boker (Official Video)', artist: 'Dana Levi', url: 'https://www.youtube.com/watch?v=y1', embedUrl: 'https://www.youtube.com/embed/y1' },
      { source: 'youtube', id: 'y2', title: 'Unrelated cover', artist: 'Chan', url: 'https://www.youtube.com/watch?v=y2' },
    ],
  };
  const out = mergeResults(lists, 10);
  assert.equal(out.length, 3);
  assert.deepEqual(out[0].sources, ['apple', 'spotify', 'youtube']);
  assert.equal(out[0].links.youtube, 'https://www.youtube.com/watch?v=y1');
  assert.equal(out[0].previewSource, 'apple');
  assert.equal(norm('שִׁיר (Live)'), 'שיר');
});

test('YouTube durations and Demucs outputs are read correctly', () => {
  assert.equal(isoDurationMs('PT3M21S'), 201000);
  assert.equal(isoDurationMs('PT1H2M'), 3720000);
  assert.equal(isoDurationMs('bad'), null);
  assert.deepEqual(parseDemucsOutput({ stems: [{ name: 'vocals', audio: 'https://replicate.delivery/a/vocals.mp3' }] }), [{ name: 'vocals', sourceUrl: 'https://replicate.delivery/a/vocals.mp3' }]);
  assert.deepEqual(parseDemucsOutput({ drums: 'https://replicate.delivery/d.mp3', bass: 'http://insecure' }), [{ name: 'drums', sourceUrl: 'https://replicate.delivery/d.mp3' }]);
  assert.deepEqual(parseDemucsOutput(['https://replicate.delivery/x/guitar.mp3']), [{ name: 'guitar', sourceUrl: 'https://replicate.delivery/x/guitar.mp3' }]);
});

test('rate limiter and config defaults', () => {
  let t = 0;
  const rl = createRateLimiter({ windowMs: 1000, max: 2, now: () => t });
  assert.ok(rl.hit('a').ok); assert.ok(rl.hit('a').ok); assert.equal(rl.hit('a').ok, false);
  assert.ok(rl.hit('b').ok);
  t = 1000;
  assert.ok(rl.hit('a').ok);
  const c = loadConfig({ RENDER_EXTERNAL_URL: 'https://x.onrender.com/', ALLOWED_ORIGINS: 'https://a.com, https://b.com/' });
  assert.equal(c.publicBaseUrl, 'https://x.onrender.com');
  assert.deepEqual(c.allowedOrigins, ['https://a.com', 'https://b.com']);
  assert.equal(c.stemsProvider, 'worker');
  assert.equal(c.stemsFallback, '');
  assert.equal(c.chordsProvider, 'magicchords');
  assert.equal(c.legacyAnalyzeUrl, false);
});
