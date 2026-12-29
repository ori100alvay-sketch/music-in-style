/* Music in Style: the show machine ("מכונת הופעות"). One screen the keyboard player runs the whole show from:
   the parts of the song as pads, exact jumps and loops on the beat, a click and a spoken guide that only the band hears,
   chords and lyrics that follow, a set list, and control from a MIDI device, a pedal or the keyboard.
   Talks to the player only through window.MSst (app.js). Song positions ("u") are seconds in a recording and beats in the band.
   Saved: hk.show = settings and per song marks. Voice recordings: IndexedDB, keys show:v:<word>. */
(() => {
'use strict';
const M = window.MSst; if (!M || !M.eng) return;
const E = M.eng, $ = s => document.querySelector(s), en = () => document.body.classList.contains('en'), T = (he, e) => en() ? e : he, esc = M.esc;
const load = () => { try { return JSON.parse(localStorage.getItem('hk.show')) || {}; } catch (e) { return {}; } };
/* out: 'all' everything to both sides, 'lr' click left and music right, 'rl' the other way, 'm4' music 1-2 and click 3-4 */
const O = Object.assign({ click: true, guide: true, cv: .8, gv: 1, pv: 1, out: 'all', ci: 1, when: 'sec', snd: 'beep', map: {}, s: {} }, load());
const save = () => { try { localStorage.setItem('hk.show', JSON.stringify(O)); } catch (e) { } };
const per = () => O.s[id] || (O.s[id] = {});

/* ---------- names and words ---------- */
const WORDS = [['1', 'אחת', 'one'], ['2', 'שתיים', 'two'], ['3', 'שלוש', 'three'], ['4', 'ארבע', 'four'], ['intro', 'פתיחה', 'intro'], ['verse', 'בית', 'verse'], ['chorus', 'פזמון', 'chorus'], ['bridge', 'גשר', 'bridge'], ['solo', 'סולו', 'solo'], ['pass', 'מעבר', 'break'], ['end', 'סיום', 'ending']];
const KIND = [['chorus', /פזמון|chorus|refrain|hook/i], ['verse', /בית|verse/i], ['intro', /פתיחה|אינטרו|intro/i], ['bridge', /גשר|bridge|c.?part/i], ['solo', /סולו|solo/i], ['end', /סיום|סוף|אאוטרו|outro|ending|coda/i], ['pass', /מעבר|instrumental|break|interlude|נגינה/i]];
const kindOf = n => (KIND.find(k => k[1].test(n)) || [''])[0], wordOf = k => { const w = WORDS.find(x => x[0] === k); return w ? w[en() ? 2 : 1] : ''; };
const HUE = { chorus: 'var(--ac)', verse: '#a9cbff', intro: '#c7b6ff', bridge: '#ffd9a0', solo: '#ffb09c', end: '#d5d8db', pass: '#b9f0dc', '': '#a5a3aa' };

/* ---------- the song: beats, bars, parts ---------- */
let id = null, G = null, on = false, tok = 0;      /* G: { b:[beat positions], d:[is a bar start], sec:[{n,k,a,z,l}], src } */
/* the beats of a real recording are found one by one and shake a little; a click has to be steady, so every beat is taken from a straight line through its neighbours */
function steady(B) { const n = B.length, W = 8, o = B.slice(); if (n < 6) return o; for (let i = 0; i < n; i++) { const a = Math.max(0, i - W), z = Math.min(n - 1, i + W); let k = 0, x = 0, y = 0, xx = 0, xy = 0; for (let j = a; j <= z; j++) { k++; x += j - i; y += B[j]; xx += (j - i) ** 2; xy += (j - i) * B[j]; } const m = (k * xy - x * y) / (k * xx - x * x); o[i] = (y - m * x) / k; } for (let i = 1; i < n; i++) if (!(o[i] > o[i - 1])) return B.slice(); return o; }
function grid(r) {
  let B = steady(r.beats || []).map(t => t + (r.off || 0)), p = per(); if (B.length < 4) return null;
  const near = t => { let k = 0; for (let i = 1; i < B.length; i++) if (Math.abs(B[i] - t) < Math.abs(B[k] - t)) k = i; return k; }, ix = (r.bars || []).map(x => near(x.t + (r.off || 0))), df = {}; for (let i = 1; i < ix.length; i++) { const d = ix[i] - ix[i - 1]; df[d] = (df[d] || 0) + 1; }
  let bpb = +(Object.entries(df).sort((a, b) => b[1] - a[1])[0] || [4])[0]; if (!(bpb >= 2 && bpb <= 7)) bpb = 4;
  const ph = Array(bpb).fill(0); ix.forEach(i => ph[i % bpb]++); let p0 = ph.indexOf(Math.max(...ph));
  if (p.x === 2) { const o = []; B.forEach((t, i) => { o.push(t); if (i + 1 < B.length) o.push((t + B[i + 1]) / 2); }); B = o; p0 *= 2; } else if (p.x === .5) { B = B.filter((_, i) => i % 2 === p0 % 2); p0 >>= 1; }
  p0 += p.sh || 0;
  /* carry the pulse on to both ends of the recording */
  const len = E.len(), d0 = B[1] - B[0], d1 = B.at(-1) - B.at(-2); let add = 0; while (B[0] - d0 > 0) { B.unshift(B[0] - d0); add++; } while (B.at(-1) + d1 < len) B.push(B.at(-1) + d1);
  return { b: B, d: B.map((_, i) => (((i - add - p0) % bpb) + bpb) % bpb === 0), bpb };
}
const snap = (t, bar) => { if (!G || !G.b.length) return t; let k = -1, m = 1e9; G.b.forEach((x, i) => { if (bar && !G.d[i]) return; const q = Math.abs(x - t); if (q < m) { m = q; k = i; } }); return k < 0 ? t : G.b[k]; };
/* parts of the chord sheet: [{n, a:first line, z:last line}] */
function groups() { const o = []; E.P().b.lines.forEach((L, i) => { const g = o.at(-1); if (!g || L.sec !== g.sec || L.n === 1) o.push({ sec: L.sec, a: i, z: i }); else g.z = i; }); return o; }
const nice = n => n || T('חלק', 'Part');
function sections() {
  const len = E.len(); let S = [];
  if (!E.rec()) S = groups().map(g => ({ n: nice(g.sec), a: E.P().b.lines[g.a].t0, l: g.a }));
  else {
    const mk = per().m; if (mk && mk.length) S = mk.map(x => ({ n: x[1], a: x[0], l: -1 }));
    else { const A = E.anc(), gs = groups(); let was = null, pl = -1; for (const [t, l] of A) { const g = gs.find(x => l >= x.a && l <= x.z); if (g && (g !== was || l <= pl && l === g.a)) S.push({ n: nice(g.sec), a: snap(t, true), l }); was = g; pl = l; } }
    if (!S.length && G) { const bars = G.b.filter((_, i) => G.d[i]); for (let i = 0; i < bars.length; i += 8) S.push({ n: T('תיבות ', 'Bars ') + (i + 1) + '-' + Math.min(bars.length, i + 8), a: bars[i], l: -1 }); }
    S.sort((a, b) => a.a - b.a); S = S.filter((s, i) => !i || s.a - S[i - 1].a > .4);
    if (!S.length) S = [{ n: T('כל השיר', 'Whole song'), a: 0, l: -1 }]; else if (S[0].a > 1.5) S.unshift({ n: T('פתיחה', 'Intro'), a: 0, l: -1 }); else S[0].a = 0;
  }
  S.forEach((s, i) => { s.z = S[i + 1] ? S[i + 1].a : len; s.k = kindOf(s.n); s.i = i; }); const c = {}; S.forEach(s => { c[s.n] = (c[s.n] || 0) + 1; s.q = c[s.n]; }); S.forEach(s => { s.t = c[s.n] > 1 ? s.n + ' ' + s.q : s.n; });
  return S;
}

/* ---------- matching the chord sheet to a recording ----------
   Every bar that was heard gets one place in the sheet (or none: an intro, a solo). The parts of the sheet may come back in any order.
   The best path through the whole song is found at once, in every key, so one wrong chord does not throw it off. */
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function chord(n) { const m = /^([A-G])([#♯b♭]?)(.*)$/.exec(String(n || '')); if (!m) return null; return { r: (PC[m[1]] + (/[#♯]/.test(m[2]) ? 1 : m[2] ? 11 : 0)) % 12, m: /^(m(?!aj)|-|dim)/.test(m[3]) }; }
function align(bars, b) {
  const H = bars.map(x => chord(x.c)), S = [], L = b.lines; b.mi.forEach((i, m) => { const x = b.bars[i], c = x.t || chord(x.name); S.push({ r: ((c.r % 12) + 12) % 12, m: x.t ? /^(m(?!aj)|dim)/.test(c.q || '') : c.m, l: x.line, m0: m }); });
  if (H.length < 8 || S.length < 2) return null; const gs = groups(), st = [], fin = []; const mOf = l => S.findIndex(x => x.l === l), last = l => { for (let i = S.length - 1; i >= 0; i--) if (S[i].l === l) return i; return -1; };
  for (const g of gs) { const a = mOf(g.a), z = last(g.z); if (a >= 0 && z >= 0) { st.push(a); fin.push(z); } }
  const N = S.length, isS = new Set(st), isF = new Set(fin); let best = null;
  for (let k = 0; k < 12; k++) {
    let v = new Float64Array(N).fill(-1e9), o = 0; const bk = [];
    for (let j = 0; j < H.length; j++) {
      const h = H[j], s = i => { if (!h) return -.1; const r = (S[i].r + k) % 12; if (r === h.r) return S[i].m === h.m ? 1 : .55; const rel = S[i].m ? (r + 3) % 12 : (r + 9) % 12; return rel === h.r && S[i].m !== h.m ? .15 : -.6; };
      let fe = -1e9, fi = -1; for (const i of fin) if (v[i] > fe) { fe = v[i]; fi = i; } const w = new Float64Array(N), B = new Int32Array(N + 1);
      for (let i = 0; i < N; i++) { let m = v[i] - .7, f = i; if (i && v[i - 1] > m) { m = v[i - 1]; f = i - 1; } if (i > 1 && v[i - 2] - .9 > m) { m = v[i - 2] - .9; f = i - 2; } if (isS.has(i)) { const c = o - .3; if (c > m) { m = c; f = -1; } const q = fe - (i === 0 || fi === i - 1 ? .2 : .6); if (q > m && fi !== i - 1) { m = q; f = fi; } } w[i] = m + s(i); B[i] = f; }
      let oo = o - .02, of = -1; if (fe - .3 > oo) { oo = fe - .3; of = fi; } B[N] = of; v = w; o = oo; bk.push(B);
    }
    let e = o, i = -1; for (let q = 0; q < N; q++) if (v[q] > e) { e = v[q]; i = q; }
    if (!best || e > best.e) { const path = Array(H.length); for (let j = H.length - 1; j >= 0; j--) { path[j] = i; i = i < 0 ? bk[j][N] : bk[j][i]; } best = { e, k, path }; }
  }
  const P = best.path; let hit = 0, used = 0; const A = []; let was = -1;
  P.forEach((i, j) => { if (i < 0) { was = -1; return; } used++; if (H[j] && (S[i].r + best.k) % 12 === H[j].r) hit++; const l = S[i].l, a = S[i].m0 === S.findIndex(x => x.l === l); if (l !== was || a && P[j - 1] !== i && P[j - 1] >= 0 && i < P[j - 1]) A.push([+bars[j].t.toFixed(3), l]); was = l; });
  return { a: A, hit: used ? hit / used : 0, cover: used / H.length, key: best.k, path: P };
}

/* ---------- sound ---------- */
let cue = null, cg = null, gg = null, rt = [], live = [];
const VO = {};
function route() {
  const ac = E.ctx(), out = E.out(); if (!cue || cue.context !== ac) { cue = ac.createGain(); cg = ac.createGain(); gg = ac.createGain(); cg.connect(cue); gg.connect(cue); }
  cg.gain.value = O.cv ** 1.5 * 1.2; gg.gain.value = O.gv ** 1.5 * 1.4;
  try { out.disconnect(); } catch (e) { } try { cue.disconnect(); } catch (e) { } rt.forEach(n => { try { n.disconnect(); } catch (e) { } }); rt = [];
  const m4 = O.out === 'm4' && ac.destination.maxChannelCount >= 4, D = ac.destination; try { if (m4) { D.channelCount = 4; D.channelCountMode = 'explicit'; D.channelInterpretation = 'discrete'; } else if (D.channelCount !== 2) { D.channelCount = 2; D.channelInterpretation = 'speakers'; } } catch (e) { }
  out.gain.value = on ? O.pv : 1;
  if (!on || O.out === 'all' || O.out === 'm4' && !m4) { out.connect(D); if (on) cue.connect(D); return; }
  const mono = n => { const g = ac.createGain(); g.channelCount = 1; g.channelCountMode = 'explicit'; g.channelInterpretation = 'speakers'; n.connect(g); rt.push(g); return g; }, mg = ac.createChannelMerger(m4 ? 4 : 2); rt.push(mg);
  if (m4) { const sp = ac.createChannelSplitter(2); rt.push(sp); const st = ac.createGain(); st.channelCount = 2; st.channelCountMode = 'explicit'; rt.push(st); out.connect(st).connect(sp); sp.connect(mg, 0, 0); sp.connect(mg, 1, 1); const c = mono(cue); c.connect(mg, 0, 2); c.connect(mg, 0, 3); }
  else { const c = O.out === 'lr' ? 0 : 1; mono(cue).connect(mg, 0, c); mono(out).connect(mg, 0, 1 - c); }
  mg.connect(D);
}
function tick1(t, acc) {
  const ac = E.ctx(), x = ac.createOscillator(), g = ac.createGain(), w = O.snd === 'wood'; x.type = w ? 'triangle' : 'square'; x.frequency.setValueAtTime(w ? (acc ? 1250 : 820) : acc ? 1600 : 1050, t); if (w) x.frequency.exponentialRampToValueAtTime(acc ? 900 : 600, t + .03);
  const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = w ? 1000 : acc ? 1900 : 1300; f.Q.value = .8; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(acc ? .9 : .55, t + .0015); g.gain.exponentialRampToValueAtTime(.0001, t + (w ? .07 : .045));
  x.connect(f).connect(g).connect(cg); x.start(t); x.stop(t + .09); live.push(x); x.onended = () => { live = live.filter(q => q !== x); g.disconnect(); };
}
function speak(t, k, name) {
  const ac = E.ctx(), v = VO[k]; if (v) { const s = ac.createBufferSource(); s.buffer = v; s.connect(gg); s.start(t); live.push(s); s.onended = () => { live = live.filter(q => q !== s); }; return; }
  /* the phone's own voice cannot be sent to one side only, so it is used only when nobody but the player hears the sound */
  if (O.out === 'all' && !/^\d$/.test(k) && window.speechSynthesis) { const d = Math.max(0, (t - ac.currentTime) * 1000 - 120); const h = setTimeout(() => { try { const u = new SpeechSynthesisUtterance(name || wordOf(k)); u.lang = en() ? 'en-US' : 'he-IL'; u.rate = 1.15; u.volume = O.gv; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { } }, d); live.push({ stop: () => clearTimeout(h) }); }
}
const hush = () => { live.forEach(n => { try { n.stop(); } catch (e) { } }); live = []; };
async function voices() { for (const [k] of WORDS) if (!VO[k]) try { const r = await M.get('show:v:' + k); if (r && r.d) { const x = new Int16Array(r.d), b = E.ctx().createBuffer(1, x.length, r.r), y = b.getChannelData(0); for (let i = 0; i < x.length; i++) y[i] = x[i] / 32768; VO[k] = b; } } catch (e) { } }

/* ---------- the clock: click, guide, jumps ---------- */
let tm = 0, lu = null, exp = null, hop = null, q = null, loop = false, ci = 0, cnt = null, arm = 0;
const secAt = u => { const S = G ? G.sec : []; let i = S.length - 1; while (i > 0 && S[i].a > u + 1e-3) i--; return Math.max(0, i); };
/* what comes after part i, and from where the jump leaves; null = simply go on */
function plan(u) { if (!G) return null; const i = secAt(u), s = G.sec[i]; if (q) return { from: q.from ?? s.z, to: G.sec[q.i].a, i: q.i }; if (loop) return { from: s.z, to: s.a, i }; if (i === G.sec.length - 1) { const m = E.more(); if (m != null) return { from: s.z, to: m, i: secAt(m + .01), lap: 1 }; } /* the band goes round again */ return null; }
function events(a, z, fr) { /* beats in [a, z), with what is said on them. fr: { at: where the next part starts, i: which part it is } */
  const B = G.b, o = []; let lo = 0, hi = B.length; while (lo < hi) { const m = lo + hi >> 1; if (B[m] < a - 1e-6) lo = m + 1; else hi = m; }
  for (let i = lo; i < B.length && B[i] < z - 1e-6; i++) o.push({ u: B[i], d: G.d[i], i }); if (!fr) return o;
  let e = B.length; for (let i = 0; i < B.length; i++) if (B[i] >= fr.at - .06 * (E.rec() ? 1 : .1)) { e = i; break; } for (const x of o) { const k = x.i - (e - G.bpb); if (k >= 0 && k < G.bpb) x.say = k ? k + 1 : 's'; } return o;
}
function put(L, at, name, k) { for (const x of L) { const t = at(x.u) + E.lat(); if (t < E.ctx().currentTime - .005) continue; if (O.click) tick1(t, x.d); if (O.guide && x.say) x.say === 's' ? (k || name) && speak(t, k || '?', name) : x.say <= 4 && speak(t, String(x.say)); } }
function run() {
  if (!on || !G) return; const P = E.P(), ac = E.ctx(); if (!P.on) { if (lu !== null) { lu = null; hop = null; hush(); } return; }
  const u = E.now(), r = E.rate(), at0 = E.at(u); if (at0 == null) return; const u1 = u + (document.hidden ? 1.3 : .22) * r;
  if (hop && ac.currentTime >= hop.T) { lu = Math.max(hop.lu ?? hop.to, hop.to); if (hop.lap) E.lap(); hop = null; exp = null; if (q) q = null; draw(); }
  if (lu === null || exp != null && Math.abs(u - exp.u - (ac.currentTime - exp.t) * r) > .12 * r && !hop) { hush(); lu = u; }
  exp = { u, t: ac.currentTime };
  const pl = plan(u), nx = G.sec[secAt(u) + 1];
  if (pl && !hop && !arm && (pl.from - u) / r < 1.2) { arm = 1; const my = tok, to = pl.to; E.hop(pl.from, to).then(t => { arm = 0; if (my !== tok || !t) return; hop = { T: t, from: pl.from, to, lu: null, lap: pl.lap }; }, () => { arm = 0; }); }
  const lim = hop ? hop.from - 1e-3 : pl ? pl.from - 1e-3 : Infinity, tg = hop && !pl ? null : pl ? { at: pl.from, i: pl.i } : nx ? { at: nx.a, i: nx.i } : null;
  if (lu < Math.min(u1, lim)) { const z = Math.min(u1, lim); put(events(lu, z, tg), E.at, tg && G.sec[tg.i].n, tg && G.sec[tg.i].k); lu = z; }
  if (hop) { const z = hop.to + (ac.currentTime + (document.hidden ? 1.3 : .22) - hop.T) * r; if (z > hop.to) { const a = hop.lu ?? hop.to - 1e-3; if (z > a) { put(events(a, z, null), x => hop.T + (x - hop.to) / r); hop.lu = z; } } }
}
async function start() {
  const ac = E.ctx(); if (!G || ci) return; if (E.P().on) return stop(); const my = ++tok; ci = 1; ui(); voices();
  try { await E.prep(); } catch (e) { } if (my !== tok || !on) { ci = 0; return; }
  let off = E.now(); if (off >= E.len() - .3) { off = 0; E.seek(0); } const r = E.rate(), B = G.b, k = B.findIndex(x => x >= off - .02 * r); q = null; hop = null; lu = null; hush();
  if (!O.ci || k < 0 || k + 1 >= B.length) { ci = 0; E.play(); return ui(); }
  /* count in at the tempo of the place we start from; the first counted-in beat lands exactly on a beat of the song */
  const per1 = (B[k + 1] - B[k]) / r, n = O.ci * G.bpb, lead = (B[k] - off) / r, t0 = ac.currentTime + .25 + Math.max(0, lead - n * per1), T0 = t0 + n * per1 - lead, s = G.sec[secAt(off + .01)];
  for (let i = 0; i < n; i++) { const t = t0 + i * per1 + E.lat(), c = i % G.bpb; if (O.click || !O.guide) tick1(t, !c); if (O.guide) { if (n > G.bpb && i < G.bpb && !c && s.k) speak(t, s.k, s.n); else if (c < 4) speak(t, String(c + 1)); } }
  cnt = { t0, per: per1, n }; E.play(T0); ci = 0; lu = off; exp = null; hold = T0; ui();
}
let hold = 0;
function stop() { tok++; ci = 0; arm = 0; cnt = null; hop = null; q = null; hush(); try { speechSynthesis.cancel(); } catch (e) { } E.stop(); ui(); }
function pad(i) {
  const S = G && G.sec[i]; if (!S) return; if (!E.P().on) { E.seek(S.a); q = null; lu = null; return ui(); }
  if (hop || arm) return; if (q && q.i === i) { q = null; return ui(); }   /* pressing the waiting part again cancels it */
  q = { i }; if (O.when === 'bar') { const u = E.now() + .35 * E.rate(), k = G.b.findIndex((x, j) => G.d[j] && x > u); if (k >= 0 && G.b[k] < G.sec[secAt(E.now())].z) q.from = G.b[k]; } ui();
}
const stepSec = d => { if (!G) return; const i = q ? q.i : secAt(E.now()); pad(Math.max(0, Math.min(G.sec.length - 1, i + d))); };
function song(d) { const L = E.set(); if (!L || !L.items.length) return; const i = L.items.findIndex(x => x.id === id), n = L.items[i + d]; if (!n) return M.toast(d > 0 ? T('זה השיר האחרון בהופעה', 'This is the last song of the show') : T('זה השיר הראשון בהופעה', 'This is the first song of the show')); stop(); E.go(n.id, 'b'); }

/* ---------- opening a song ---------- */
async function ready() {
  const P = E.P(), my = ++tok; id = P.song.id; G = null; q = hop = null; loop = false; lu = null; arm = 0; hush(); const s = M.state(); note('');
  if (E.rec() && s.stems) {
    note(T('מוצא את הקצב של ההקלטה…', 'Finding the beat of the recording…'));
    try { const src = await M.source(), r = await window.MSstudio.analyse(id, src, s.stems, false, 'grid'); if (my !== tok || !on) return; G = grid(r); if (G) { G.r = r; if (!E.anc().length && !(per().m || []).length && !per().no) { const a = align(r.bars, P.b); if (a && a.hit > .68 && a.cover > .5 && a.a.length > 1) { E.setAnc(a.a); per().au = 1; save(); M.toast(T('המילים והאקורדים הותאמו להקלטה לבד. אם משהו לא במקום, אפשר לתקן בהגדרות', 'Lyrics and chords were matched to the recording. If something is off, fix it in the settings')); } } } note(''); }
    catch (e) { console.warn('show grid', e); if (my !== tok) return; note(T('לא הצלחתי למצוא את הקצב. אפשר לנגן, בלי קליק', 'The beat was not found. You can play, without a click')); }
  } else if (E.rec()) note(T('ההקלטה עוד לא מופרדת לכלים, ולכן אין לה עדיין קליק. כשההפרדה תסתיים הוא יופיע לבד', 'The recording is not separated yet, so there is no click. It will appear when the separation ends'));
  else { const b = P.b, B = [], d = []; for (let x = 0, i = 0; x < b.total - 1e-6; x += b.CS, i++) { B.push(x); d.push(i % b.CN === 0); } G = { b: B, d, bpb: b.CN }; }
  if (my !== tok) return; if (!G) G = { b: [], d: [], bpb: 4 }; G.sec = sections(); build(); ui();
}

/* ---------- screen ---------- */
document.body.insertAdjacentHTML('beforeend', '<dialog id="gmD" aria-labelledby="gmT"><div class="gmH"><button class="btn" id="gmX" type="button"></button><div class="gmN"><h2 id="gmT"></h2><p id="gmS"></p></div><output id="gmK"></output><button class="btn" id="gmO" type="button" aria-expanded="false"></button></div>'
  + '<div class="gmM"><p id="gmW" role="status" hidden></p><div class="gmA"><div class="gmc" id="gmC"><span id="gmCn"></span><i id="gmCb"></i></div><div class="gmq"><small id="gmQl"></small><b id="gmQ"></b><span id="gmR"></span></div></div><div class="gmE" id="gmE" aria-hidden="true"></div>'
  + '<div class="gmG"><div><small id="gmGl"></small><strong id="gmG1" dir="ltr"></strong></div><div><small id="gmGm"></small><strong id="gmG2" dir="ltr"></strong></div></div><div class="gmL" id="gmL"></div></div>'
  + '<div class="gmP" id="gmP" role="group"></div><div class="gmB"><button class="btn" id="gmPv" type="button"></button><button class="btn gold" id="gmGo" type="button"></button><button class="btn" id="gmNx" type="button"></button><button class="btn" id="gmLp" type="button"></button><button class="btn" id="gmCl" type="button"></button><button class="btn" id="gmGu" type="button"></button></div><div class="gmZ" id="gmZ" hidden></div></dialog>');
const D = $('#gmD'), t = (e, s) => { if (e.textContent !== s) e.textContent = s; }, note = s => { const w = $('#gmW'); w.hidden = !s; t(w, s); };
function build() { $('#gmP').innerHTML = G.sec.map((s, i) => `<button type="button" data-sp="${i}" style="--k:${HUE[s.k]}"><b>${esc(s.t)}</b><small>${i < 9 ? i + 1 : ''}</small></button>`).join(''); cur = {}; }
let cur = {}, raf = 0;
function ui() {
  if (!on) return; const P = E.P(), p = P.on || ci; t($('#gmT'), P.song.title); const L = E.set(), i = L ? L.items.findIndex(x => x.id === id) : -1; t($('#gmS'), i >= 0 ? T('שיר ', 'Song ') + (i + 1) + T(' מתוך ', ' of ') + L.items.length + (L.items[i + 1] ? ' · ' + T('הבא: ', 'Next: ') + L.items[i + 1].title : ' · ' + T('השיר האחרון', 'Last song')) : P.song.artist || '');
  t($('#gmX'), T('סגור', 'Close')); t($('#gmO'), T('הגדרות', 'Settings')); t($('#gmGo'), p ? T('עצור', 'Stop') : T('נגן', 'Play')); t($('#gmPv'), T('שיר קודם', 'Previous song')); t($('#gmNx'), T('שיר הבא', 'Next song')); t($('#gmLp'), T('לופ', 'Loop')); t($('#gmCl'), T('קליק', 'Click')); t($('#gmGu'), T('הנחיה', 'Guide'));
  $('#gmPv').disabled = !L || i < 1; $('#gmNx').disabled = !L || i < 0 || i >= L.items.length - 1; $('#gmLp').setAttribute('aria-pressed', loop); $('#gmCl').setAttribute('aria-pressed', O.click); $('#gmGu').setAttribute('aria-pressed', O.guide); $('#gmP').setAttribute('aria-label', T('חלקי השיר', 'Parts of the song'));
  t($('#gmQl'), T('הבא', 'Next')); t($('#gmGl'), T('עכשיו', 'Now')); t($('#gmGm'), T('האקורד הבא', 'Next chord')); draw();
}
const lineHtml = L => { const P = E.P(); return L.segs.map(s => { const b = s.c && P.b.bars[s.bar]; return `<span class="g"><b dir="ltr">${b ? esc(b.name) : ''}</b>${esc(s.t) || '&nbsp;'}</span>`; }).join(''); };
function draw() {
  if (!on || !G || !G.sec || !G.sec.length) return; const P = E.P(), ac = E.ctx(), u = E.now(), S = G.sec, i = secAt(u), s = S[i], pl = plan(u), nx = pl ? S[pl.i] : S[i + 1], end = pl ? pl.from : s.z, set = (k, v, f) => { if (cur[k] !== v) { cur[k] = v; f(v); } };
  const dt = new Date(), hh = String(dt.getHours()).padStart(2, '0') + ':' + String(dt.getMinutes()).padStart(2, '0'); set('k', hh, v => t($('#gmK'), v));
  const counting = cnt && ac.currentTime < cnt.t0 + cnt.n * cnt.per && P.on; if (cnt && !counting && P.on) cnt = null;
  set('n', counting ? 'c' + Math.max(1, Math.min(G.bpb, Math.floor((ac.currentTime - cnt.t0) / cnt.per) % G.bpb + 1)) : 's' + i, v => { t($('#gmCn'), counting ? v.slice(1) : s.t); $('#gmC').style.setProperty('--k', HUE[s.k]); });
  $('#gmCb').style.transform = `scaleX(${counting ? 0 : Math.max(0, Math.min(1, (u - s.a) / Math.max(.01, s.z - s.a))).toFixed(4)})`;
  /* bars left until the next part, and in its last bar the beats */
  let left = ''; if (G.b.length && end > u) { let be = 0, ba = 0; for (let k = 0; k < G.b.length; k++) { const x = G.b[k]; if (x >= end - .06) break; if (x > u + 1e-3) { be++; if (G.d[k]) ba++; } } left = ba ? T('עוד ' + (ba + 1) + ' תיבות', (ba + 1) + ' bars left') : T('עוד ' + (be + 1), String(be + 1)); set('hot', !ba && P.on, v => D.classList.toggle('hot', v)); }
  set('q', (nx ? nx.t : T('סוף השיר', 'End of the song')) + (q ? '!' : loop ? '@' : ''), () => { t($('#gmQ'), nx ? nx.t : T('סוף השיר', 'End of the song')); }); set('l', left, v => t($('#gmR'), v));
  let bi = -1; if (G.b.length) { bi = 0; let lo = 0, hi = G.b.length; while (lo < hi) { const m = lo + hi >> 1; if (G.b[m] <= u + .01) lo = m + 1; else hi = m; } bi = lo - 1; } let bt = 0; for (let k = bi; k > 0 && !G.d[k]; k--) bt++;
  set('bt', G.bpb + ':' + (P.on && !counting ? bt : -1), () => { const e = $('#gmE'); if (e.children.length !== G.bpb) e.innerHTML = '<i></i>'.repeat(G.bpb); [...e.children].forEach((x, k) => x.classList.toggle('on', P.on && !counting && k === bt)); });
  /* chords and words */
  const syn = !E.rec() || E.anc().length > 0; let c1 = '', c2 = '', ln = -1;
  if (syn && P.b.bars.length) { const b = E.beat(), j = P.b.barAt(b), a = P.b.bars[j], z = P.b.bars.slice(j + 1).find(x => x.name !== a.name); c1 = a.name; c2 = z ? z.name : ''; ln = a.line; } else if (G.r) { const R = G.r.bars; let j = R.length - 1; while (j > 0 && R[j].t > u + .02) j--; c1 = R[j] && R[j].c || ''; const z = R.slice(j + 1).find(x => x.c && x.c !== c1); c2 = z ? z.c : ''; }
  set('c1', c1, v => t($('#gmG1'), v || '–')); set('c2', c2, v => t($('#gmG2'), v || '–'));
  set('ln', id + ':' + ln + ':' + (P.b.key || '') + en(), () => { const e = $('#gmL'), A = P.b.lines; e.innerHTML = ln >= 0 ? [A[ln], A[ln + 1]].filter(Boolean).map((x, k) => `<p class="${k ? 'gmn' : 'gmw'}">${lineHtml(x)}</p>`).join('') : `<p class="gmn">${esc(T('כדי שהמילים ירוצו עם ההקלטה, לחץ בנגן על ״סנכרן את המילים״, או סמן כאן את החלקים בהגדרות', 'To make the lyrics follow the recording, sync them in the player, or mark the parts here in the settings'))}</p>`; });
  set('pd', i + '|' + (q ? q.i : '') + '|' + loop, () => $('#gmP').querySelectorAll('button').forEach((b, k) => { const me = k === i; if (me && !b.classList.contains('on')) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); b.classList.toggle('on', me); b.classList.toggle('q', !!q && q.i === k); if (me) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); b.classList.toggle('lp', me && loop); }));
  set('on', P.on || !!ci, ui);
}
const frame = () => { if (!on) return; draw(); raf = requestAnimationFrame(frame); };

/* ---------- settings ---------- */
const VOL = [['pv', 'פלייבק', 'Playback'], ['cv', 'קליק', 'Click'], ['gv', 'הנחיה', 'Guide']], OUT = [['all', 'הכול ביחד', 'All together'], ['lr', 'קליק בשמאל, פלייבק בימין', 'Click left, playback right'], ['rl', 'קליק בימין, פלייבק בשמאל', 'Click right, playback left'], ['m4', 'כרטיס קול: פלייבק ב-1 ו-2, קליק ב-3 ו-4', 'Sound card: playback on 1-2, click on 3-4']];
const ACT = [['go', 'נגן ועצור', 'Play and stop'], ['nx', 'החלק הבא', 'Next part'], ['pv', 'החלק הקודם', 'Previous part'], ['lp', 'לופ על החלק', 'Loop the part'], ['sn', 'השיר הבא', 'Next song'], ['sp', 'השיר הקודם', 'Previous song'], ['cl', 'קליק', 'Click'], ['gu', 'הנחיה', 'Guide'], ['v', 'עוצמת הפלייבק (כפתור מסתובב)', 'Playback volume (knob)'], ...Array.from({ length: 8 }, (_, i) => ['p' + i, 'חלק ' + (i + 1), 'Part ' + (i + 1)])];
let learn = null, midi = null, rec = null;
const seg = (k, L) => `<div class="pick" role="group">${L.map(x => `<button class="btn" type="button" data-${k}="${x[0]}" aria-pressed="${String(O[k]) === String(x[0])}">${T(x[1], x[2])}</button>`).join('')}</div>`;
function opts() {
  const z = $('#gmZ'), s = M.state(), chs = !E.rec() || s.stems, mx = E.ctx().destination.maxChannelCount, p = per(), W = WORDS.filter(w => VO[w[0]]).length, r = E.rec();
  z.innerHTML = `<section><h3>${T('עוצמות', 'Levels')}</h3>${VOL.map(v => `<label class="gmv"><span>${T(v[1], v[2])}</span><input type="range" min="0" max="1" step=".01" data-v="${v[0]}" value="${O[v[0]]}"></label>`).join('')}</section>
<section><h3>${T('לאן יוצא הצליל', 'Where the sound goes')}</h3>${seg('out', OUT.filter(o => o[0] !== 'm4' || mx >= 4))}<p class="small">${T('כדי שהקהל לא ישמע את הקליק: כבל פיצול מהיציאה של המכשיר, צד אחד לאוזניות וצד אחד למיקסר. הפלייבק יוצא אז במונו.', 'To keep the click away from the audience, use a split cable: one side to the ears, one to the mixer. The playback is then mono.') + (mx >= 4 ? '' : ' ' + T('כשמחברים כרטיס קול עם 4 יציאות נוספת כאן אפשרות בסטריאו.', 'With a 4 output sound card, a stereo option appears here.'))}</p></section>
<section><h3>${T('ספירה וקפיצות', 'Count-in and jumps')}</h3>${seg('ci', [[0, 'בלי ספירה', 'No count-in'], [1, 'תיבה אחת', 'One bar'], [2, 'שתי תיבות', 'Two bars']])}${seg('when', [['sec', 'קפיצה בסוף החלק', 'Jump at the end of the part'], ['bar', 'קפיצה בתיבה הבאה', 'Jump at the next bar']])}${seg('snd', [['beep', 'צליל קליק', 'Beep'], ['wood', 'בלוק עץ', 'Wood block']])}</section>
<section><h3>${T('הקול שמנחה', 'The guide voice')}</h3><p class="small">${T('״פזמון, שתיים, שלוש, ארבע״. הקלט פעם אחת את המילים בקול שלך, והן יישמעו בדיוק על הפעמות, רק בצד של הקליק.', '“Chorus, two, three, four”. Record the words once in your voice. They are heard exactly on the beat, only on the click side.')} ${W ? T('הוקלטו ' + W + ' מתוך ' + WORDS.length + '.', W + ' of ' + WORDS.length + ' recorded.') : O.out === 'all' ? T('עד אז שומעים את הקול של המכשיר, בלי ספירה.', 'Until then you hear the voice of the device, without counting.') : T('עד אז אין הנחיה קולית במצב הזה, כדי שהקהל לא ישמע אותה.', 'Until then there is no voice in this mode, so the audience does not hear it.')}</p><button class="btn gold" id="gmVr" type="button">${W ? T('הקלט שוב', 'Record again') : T('הקלט את הקול שלי', 'Record my voice')}</button> ${W ? `<button class="btn" id="gmVt" type="button">${T('השמע', 'Listen')}</button>` : ''}<p id="gmVs" role="status"></p></section>
${chs ? `<section><h3>${T('כלים', 'Instruments')}</h3><div class="gmI">${E.stage.filter(k => !r || !s.stems || s.stems.includes(k[0])).map(k => `<div style="--k:${k[2]}"><b>${k[0] === 'strings' && r ? T('שאר הכלים', 'Others') : T(k[1], k[0][0].toUpperCase() + k[0].slice(1))}</b><button class="btn" type="button" data-im="${k[0]}" aria-pressed="${!!M.mix()[k[0]].m}">${T('השתק', 'Mute')}</button><input type="range" min="0" max="1" step=".01" data-iv="${k[0]}" value="${M.mix()[k[0]].v}" aria-label="${T('עוצמה', 'Level')}"></div>`).join('')}</div></section>` : ''}
${r ? `<section><h3>${T('התאמת השיר הזה', 'This song')}</h3><p class="small">${T('אם הקליק מהיר או איטי פי שניים, או שההדגשה לא על הפעמה הראשונה:', 'If the click is twice too fast or slow, or the accent is not on the first beat:')}</p><div class="pick"><button class="btn" type="button" data-x=".5" aria-pressed="${p.x === .5}">${T('חצי קצב', 'Half time')}</button><button class="btn" type="button" data-x="2" aria-pressed="${p.x === 2}">${T('קצב כפול', 'Double time')}</button><button class="btn" type="button" id="gmSf">${T('הזז את ההדגשה', 'Move the accent')}</button></div>
<p class="small">${T('סימון חלקים: נגן את השיר, ובתחילת כל חלק לחץ על השם שלו.', 'Marking parts: play the song and press the name of each part when it starts.')}</p><div class="pick">${WORDS.slice(4).map(w => `<button class="btn" type="button" data-mk="${w[0]}">${T(w[1], w[2])}</button>`).join('')}</div><div class="pick">${(p.m || []).length ? `<button class="btn" type="button" id="gmMx">${T('מחק את הסימונים שלי', 'Delete my marks')}</button>` : ''}${p.au && E.anc().length ? `<button class="btn" type="button" id="gmAx">${T('בטל את ההתאמה האוטומטית', 'Undo the automatic match')}</button>` : ''}</div></section>` : ''}
<section><h3>${T('שליטה מקלידים, מדוושה או ממקלדת', 'Control from keys, a pedal or a keyboard')}</h3><p class="small">${navigator.requestMIDIAccess ? T('לחץ על פעולה, ואז על המקש, הפד או הכפתור שיפעיל אותה.', 'Press an action, then the key, pad or knob that should trigger it.') : T('הדפדפן הזה לא תומך ב-MIDI (כך זה באייפון). דוושת Bluetooth ומקלדת עובדות: לחץ על פעולה ואז על המקש.', 'This browser has no MIDI (as on iPhone). A Bluetooth pedal or a keyboard works: press an action, then the key.')}</p><p id="gmMs" class="small" role="status">${midi ? midiTx() : ''}</p><div class="gmY">${ACT.map(a => `<button class="btn" type="button" data-ln="${a[0]}"><span>${T(a[1], a[2])}</span><kbd dir="ltr">${esc(keyTx(a[0]))}</kbd></button>`).join('')}</div>${Object.keys(O.map).length ? `<button class="btn" type="button" id="gmYx">${T('אפס את השליטה', 'Reset the controls')}</button>` : ''}</section>`;
}
const DEF = { ' ': 'go', ArrowUp: 'pv', ArrowDown: 'nx', PageDown: 'nx', PageUp: 'pv', l: 'lp', c: 'cl', g: 'gu', n: 'sn' };
const keyTx = a => { const m = Object.keys(O.map).find(k => O.map[k] === a); if (m) return m.replace(/^k:/, '').replace(/^n:(\d+):(\d+)/, 'MIDI $2').replace(/^c:(\d+):(\d+)/, 'CC $2').replace(/^ $/, 'Space'); if (/^p\d/.test(a)) return String(+a[1] + 1); const d = Object.keys(DEF).find(k => DEF[k] === a); return d ? d === ' ' ? 'Space' : d.replace('Arrow', '') : ''; };
function act(a, v) { if (a === 'v') { if (v != null) { O.pv = v; E.out().gain.value = v; save(); const e = D.querySelector('[data-v=pv]'); if (e) e.value = v; } return; } if (/^p\d/.test(a)) return pad(+a[1]); ({ go: start, nx: () => stepSec(1), pv: () => stepSec(-1), lp: () => { loop = !loop; ui(); }, sn: () => song(1), sp: () => song(-1), cl: () => { O.click = !O.click; save(); ui(); }, gu: () => { O.guide = !O.guide; save(); ui(); } })[a]?.(); }
function heard(k, v) { if (learn) { if (learn === 'v' && !/^c:/.test(k)) return M.toast(T('לעוצמה צריך כפתור מסתובב או פיידר', 'The volume needs a knob or a fader')); for (const x of Object.keys(O.map)) if (O.map[x] === learn) delete O.map[x]; O.map[k] = learn; learn = null; save(); opts(); return true; } const a = O.map[k]; if (a) { if (a === 'v') act(a, v); else if (v == null || v > 0) act(a); return true; } return false; }
const midiTx = () => { const n = [...midi.inputs.values()].map(i => i.name).filter(Boolean); return n.length ? T('מחובר: ', 'Connected: ') + n.join(', ') : T('לא מחובר עדיין מכשיר MIDI', 'No MIDI device is connected yet'); };
async function midiOn() { if (midi || !navigator.requestMIDIAccess) return; try { midi = await navigator.requestMIDIAccess(); } catch (e) { const m = $('#gmMs'); if (m) t(m, T('הדפדפן לא אישר גישה ל-MIDI כאן. אפשר לשלוט עם דוושת Bluetooth או מקלדת', 'The browser did not allow MIDI here. A Bluetooth pedal or a keyboard still works')); return; } const hook = () => { midi.inputs.forEach(i => { i.onmidimessage = e => { if (!on) return; const [st, n, v] = e.data, c = st & 15, k = st >> 4; if (k === 9 && v) heard('n:' + c + ':' + n, v / 127); else if (k === 11) { const w = 'c:' + c + ':' + n; if (O.map[w] === 'v' || learn) heard(w, v / 127); else if (v > 63 && !dn[w]) { dn[w] = 1; heard(w, 1); } else if (v < 64) dn[w] = 0; } }; }); const m = $('#gmMs'); if (m) t(m, midiTx()); }; midi.onstatechange = hook; hook(); }
const dn = {};
/* recording the guide words: one after another, each cut to the word itself */
async function recVoice() {
  if (rec) { rec.off = 1; return; } stop(); const say = s => { const e = $('#gmVs'); if (e) t(e, s); }; let st; const as = navigator.audioSession; try { if (as) as.type = 'play-and-record'; } catch (e) { }
  try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } }); } catch (e) { try { if (as) as.type = 'playback'; } catch (x) { } return say(T('אין גישה למיקרופון. אשר גישה בהגדרות הדפדפן ונסה שוב', 'No access to the microphone. Allow it in the browser settings and try again')); }
  rec = {}; const me = rec, ac = E.ctx(), src = ac.createMediaStreamSource(st), pr = ac.createScriptProcessor(1024, 1, 1), z = ac.createGain(); z.gain.value = 0; src.connect(pr); pr.connect(z).connect(ac.destination); let buf = null; pr.onaudioprocess = e => { if (buf) buf.push(new Float32Array(e.inputBuffer.getChannelData(0))); }; const ms = x => new Promise(r => setTimeout(r, x)); t($('#gmVr'), T('עצור', 'Stop')); let n = 0; const miss = [];
  try {
    say(T('מתחילים. אמור כל מילה כשהיא מופיעה', 'Starting. Say each word when it appears')); await ms(1400);
    for (const w of WORDS) { if (me.off || !on) break; const nm = T(w[1], w[2]); say(T('אמור: ', 'Say: ') + nm); buf = []; await ms(1500); const B = buf; buf = null; const L = B.reduce((a, x) => a + x.length, 0), x = new Float32Array(L); let o = 0; for (const y of B) { x.set(y, o); o += y.length; } const v = cut(x, ac.sampleRate); if (!v) { miss.push(nm); continue; }
      const d = new Int16Array(v.length); for (let i = 0; i < d.length; i++) d[i] = v[i] * 32767; try { await M.put('show:v:' + w[0], { r: ac.sampleRate, d: d.buffer }); } catch (e) { } const b = ac.createBuffer(1, v.length, ac.sampleRate); b.copyToChannel(v, 0); VO[w[0]] = b; n++; }
  } finally { try { src.disconnect(); pr.disconnect(); z.disconnect(); } catch (e) { } st.getTracks().forEach(x => x.stop()); try { if (as) as.type = 'playback'; } catch (e) { } rec = null; }
  if (on && !$('#gmZ').hidden) opts(); say(n + T(' מילים נשמרו', ' words saved') + (miss.length ? '. ' + T('לא נשמעו: ', 'Not heard: ') + miss.join(', ') : ''));
}
function cut(x, sr) { const F = Math.round(sr * .01), e = []; for (let i = 0; i + F <= x.length; i += F) { let s = 0; for (let j = i; j < i + F; j++) s += x[j] * x[j]; e.push(Math.sqrt(s / F)); } const mx = Math.max(...e, 0); if (mx < .008) return null; const th = Math.max(mx * .08, .003); let a = e.findIndex(v => v > th), z = e.length - 1; while (z > a && e[z] < th) z--; a = Math.max(0, a - 2) * F; z = Math.min(x.length, (z + 4) * F); const o = x.slice(a, z), f = Math.min(200, o.length >> 2); let p = 0; for (const v of o) p = Math.max(p, Math.abs(v)); for (let i = 0; i < o.length; i++) o[i] *= .9 / p * Math.min(1, i / f, (o.length - 1 - i) / f); return o; }

/* ---------- events ---------- */
D.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.sp != null) return pad(+d.sp); if (d.ln) { learn = learn === d.ln ? null : d.ln; D.querySelectorAll('[data-ln]').forEach(x => x.setAttribute('aria-pressed', x.dataset.ln === learn)); midiOn(); return; }
  for (const k of ['out', 'ci', 'when', 'snd']) if (d[k] != null) { O[k] = k === 'ci' ? +d[k] : d[k]; save(); route(); return opts(); }
  if (d.im) { M.toggle(d.im, 'm'); return b.setAttribute('aria-pressed', !!M.mix()[d.im].m); }
  if (d.x) { const p = per(), v = +d.x; if (p.x === v) delete p.x; else p.x = v; save(); return regrid(); }
  if (d.mk) { const p = per(), u = snap(E.now(), true); p.m = (p.m || []).filter(x => Math.abs(x[0] - u) > .5); p.m.push([+u.toFixed(3), T(...WORDS.find(w => w[0] === d.mk).slice(1))]); p.m.sort((x, y) => x[0] - y[0]); save(); G.sec = sections(); build(); ui(); return M.toast(T('סומן: ', 'Marked: ') + b.textContent); }
  ({ gmX: close, gmGo: start, gmPv: () => act('sp'), gmNx: () => act('sn'), gmLp: () => act('lp'), gmCl: () => act('cl'), gmGu: () => act('gu'), gmVr: recVoice,
    gmVt: () => { const ac = E.ctx(); let x = ac.currentTime + .1; for (const w of WORDS) if (VO[w[0]]) { speak(x, w[0]); x += VO[w[0]].duration + .15; } }, gmSf: () => { const p = per(); p.sh = ((p.sh || 0) + 1) % (G.bpb || 4); save(); regrid(); }, gmMx: () => { delete per().m; save(); G.sec = sections(); build(); ui(); opts(); }, gmAx: () => { const p = per(); delete p.au; p.no = 1; save(); E.setAnc([]); G.sec = sections(); build(); ui(); opts(); }, gmYx: () => { O.map = {}; save(); opts(); },
    gmO: () => { const z = $('#gmZ'); z.hidden = !z.hidden; b.setAttribute('aria-expanded', !z.hidden); D.classList.toggle('set', !z.hidden); learn = null; if (!z.hidden) { opts(); midiOn(); z.scrollTop = 0; } } })[b.id]?.();
});
function regrid() { if (!G || !G.r) return; const r = G.r; G = grid(r); G.r = r; G.sec = sections(); lu = null; build(); ui(); opts(); }
D.addEventListener('input', e => { const d = e.target.dataset, v = +e.target.value; if (d.v) { O[d.v] = v; if (d.v === 'pv') E.out().gain.value = v; else if (cg) (d.v === 'cv' ? cg : gg).gain.value = d.v === 'cv' ? v ** 1.5 * 1.2 : v ** 1.5 * 1.4; save(); } else if (d.iv) E.vol(d.iv, v); });
addEventListener('keydown', e => {
  if (!on || e.ctrlKey || e.metaKey || e.altKey || e.target.matches && e.target.matches('input')) return; const k = e.key; if (k === 'Escape' || k === 'Tab' || k === 'Shift') { e.stopImmediatePropagation(); if (learn && k === 'Escape') { learn = null; opts(); e.preventDefault(); } return; }
  if (!learn && k === 'Enter' && e.target.closest('button')) return; e.stopImmediatePropagation();
  if (e.repeat) return e.preventDefault(); if (heard('k:' + k)) return e.preventDefault(); const a = /^[1-9]$/.test(k) ? 'p' + (k - 1) : DEF[k.length === 1 ? k.toLowerCase() : k]; if (a) { e.preventDefault(); act(a); }
}, true);
addEventListener('keyup', e => { if (on && e.key === ' ') { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
D.addEventListener('cancel', e => { e.preventDefault(); if (!$('#gmZ').hidden) $('#gmO').click(); else close(); });
addEventListener('hashchange', () => { if (!on) return; if (!/^#song-/.test(location.hash)) return close(); setTimeout(wake, 60); });
let wk = 0; function wake() { clearInterval(wk); let n = 0; wk = setInterval(() => { if (!on) return clearInterval(wk); const s = M.state(); if (E.P().song.id !== id || (!!s.stems) !== was.st || E.rec() !== was.rec) { was = { st: !!s.stems, rec: E.rec() }; ready(); } if (++n > 40) clearInterval(wk); }, 120); }
let was = { st: false, rec: false };

/* ---------- open and close ---------- */
function open() {
  if (on) return; const P = E.P(); on = true; E.ctx(); if (P.on) E.stop(); if (P.mode !== 'b') E.go(P.song.id, 'b'); P.loop = null; P.wait = false; route(); D.showModal(); document.body.classList.add('show'); clearInterval(tm); tm = setInterval(run, 30); const s = M.state(); was = { st: !!s.stems, rec: E.rec() }; id = P.song.id; ready(); ui(); frame(); voices(); try { D.requestFullscreen && !/iP(hone|ad)/.test(navigator.userAgent) && D.requestFullscreen().catch(() => { }); } catch (e) { }
}
function close() { if (!on) return; if (rec) rec.off = 1; stop(); on = false; clearInterval(tm); cancelAnimationFrame(raf); route(); document.body.classList.remove('show'); $('#gmZ').hidden = true; D.classList.remove('set', 'hot'); $('#gmO').setAttribute('aria-expanded', false); if (document.fullscreenElement === D) document.exitFullscreen().catch(() => { }); D.close(); }
/* the band has its own click; here there is only one click, on its own side */
const old = window.hkDrop; window.hkDrop = e => on ? e.s === 'click' : old ? old(e) : false;
const ui0 = M.onUi; M.onUi = () => { if (ui0) ui0(); t(B, T('מכונת הופעות', 'Show machine')); if (on) { const s = M.state(); if (!s.busy && (!!s.stems !== was.st || E.rec() !== was.rec) && E.P().song.id === id) { was = { st: !!s.stems, rec: E.rec() }; ready(); } } };
const B = document.createElement('button'); B.type = 'button'; B.className = 'btn'; B.id = 'gmOp'; B.onclick = open; const st = $('#bS'); if (st) st.after(B); M.onUi();
window.MSshow = { open, close, align, grid, steady, O, G: () => G, st: () => ({ on, lu, hop, q, loop, id }), pad, act, VO, route };
})();
