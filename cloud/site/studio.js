/* Music in Style: the studio and the song library. Both talk to the player only through window.MSst (index.html).
   Studio: after a song is separated, every instrument is turned into notes on the device (sep/notes.js) and shown on one time line
   with bars and chords, like a music program, with MIDI and WAV export.
   Library: many song files at once, each matched to a song in the site by its name, saved on the device, and separated one after another. */
(() => {
'use strict';
const M = window.MSst; if (!M) return;
const $ = s => document.querySelector(s), en = () => document.body.classList.contains('en'), T = (he, e) => en() ? e : he;
const NN = 'C C# D D# E F F# G G# A A# B'.split(' '), note = m => NN[m % 12] + (Math.floor(m / 12) - 1), DRUM = { 36: ['בס', 'kick'], 38: ['סנר', 'snare'], 42: ['היי־האט', 'hi-hat'], 49: ['מצילה', 'cymbal'] };
const NAME = { vocals: ['שירה', 'Vocals'], guitar: ['גיטרה', 'Guitar'], piano: ['פסנתר', 'Piano'], bass: ['בס', 'Bass'], drums: ['תופים', 'Drums'], strings: ['שאר הכלים', 'Others'] }, nameOf = k => (NAME[k] || [k, k])[en() ? 1 : 0];
const ORDER = ['vocals', 'guitar', 'piano', 'strings', 'bass', 'drums'], RUL = 24, CHO = 44, LANE = 92, BIG = 250;

document.body.insertAdjacentHTML('beforeend', `<dialog id="stD" aria-labelledby="stTi">
<div class="stH"><button class="btn" id="stX" type="button"></button><div><h2 id="stTi"></h2><p id="stI"></p></div></div>
<div class="stB"><button class="btn gold" id="stP" type="button"></button><output id="stO"></output><button class="btn" id="stVw" type="button" aria-pressed="true"></button><button class="btn" id="stZo" type="button">−</button><button class="btn" id="stZi" type="button">+</button><button class="btn" id="stMi" type="button">MIDI</button><button class="btn" id="stWv" type="button">WAV</button><button class="btn" id="stAi" type="button"></button><button class="btn" id="stRe" type="button"></button></div>
<div class="stM"><div class="stN" id="stN"></div><div class="stS" id="stS" tabindex="0"><div id="stSp"><canvas id="stC"></canvas></div></div><div class="stW" id="stW" hidden><h3 id="stWh"></h3><progress id="stWp" max="1" value="0"></progress><p id="stWt"></p></div></div>
<div class="stF" id="stF"></div></dialog>`);
const D = $('#stD'), S = $('#stS'), C = $('#stC'), g = C.getContext('2d');
let R = null, id = null, pps = 60, big = null, raf = 0, W = null, job = 0, held = 0, want = false, snd = true; try { snd = localStorage.getItem('hk.stv') !== 'n'; } catch (e) { }

/* ---------- analysis ---------- */
/* a short fingerprint of the channels, so a new separation gets a new analysis */
async function mark(src, ch) { let h = 7; const st = Math.floor(src.n / 9); for (let i = 1; i < 9; i++) { const d = await src.read(i * st, i * st + 200); for (let j = 0; j < d.length; j += 3) h = Math.imul(h, 31) + d[j] | 0; } return ch.join() + src.n + ':' + h; }
async function analyse(song, src, ch, force, only) {
  const sig = await mark(src, ch); if (!force) { try { const o = await M.get(song + ':n'); if (o && o.sig === sig && o.r && o.r.v === 1 && (!only || o.r.off != null)) return o.r; if (only) { const g = await M.get(song + ':g'); if (g && g.sig === sig) return g.r; } } catch (e) { } }
  if (W) W.terminate(); W = new Worker('sep/notes.js'); const w = W, my = ++job; let lock = null; try { lock = await navigator.wakeLock.request('screen'); } catch (e) { }
  try {
    const r = await new Promise((ok, no) => {
      w.onmessage = async e => { const m = e.data || {};
        if (m.t === 'p') { if (my === job) { $('#stWp').value = m.x; $('#stWt').textContent = m.s === 'chords' ? T('מוצא קצב, תיבות, סולם ואקורדים', 'Finding the beat, bars, key and chords') : T('כותב את התווים: ', 'Writing the notes: ') + nameOf(m.s); } }
        else if (m.t === 'need') { try { const x = new Int16Array(src.n), B = src.R * 8; for (let a = 0; a < src.n; a += B) { const z = Math.min(src.n, a + B), d = await src.read(a, z); if (src.C === ch.length) for (let i = a, q = m.c; i < z; i++, q += src.C) x[i] = d[q]; else for (let i = a, q = 2 * m.c; i < z; i++, q += src.C) x[i] = (d[q] + d[q + 1]) >> 1; } w.postMessage({ t: 'ch', x }, [x.buffer]); } catch (er) { no(er); } }
        else if (m.t === 'done') ok(m.r); else if (m.t === 'err') no(Object.assign(Error(m.msg), { code: m.code })); };
      w.onerror = e => { try { e.preventDefault(); } catch (x) { } no(Error('worker')); };
      w.postMessage({ t: 'run', only, ch, sr: src.R, n: src.n, ort: window.MS_ORT });
    });
    try { await M.put(song + (only ? ':g' : ':n'), { sig, r }); } catch (e) { } return r;
  } finally { w.terminate(); if (W === w) W = null; try { lock && lock.release(); } catch (e) { } }
}
const wait = (h, t) => { $('#stW').hidden = !h; if (h) { $('#stWh').textContent = h; $('#stWt').textContent = t || ''; } };

async function open(force) {
  const s = M.state(); if (!s.stems) { want = true; if (!M.separate()) { want = false; M.toast(T('צרף קודם את קובץ השיר', 'Attach the song file first')); } return; }
  id = s.id; R = null; texts(); $('#stTi').textContent = s.title; $('#stI').textContent = ''; $('#stN').innerHTML = ''; $('#stWp').value = 0; if (!D.open) D.showModal();
  if (snd && force !== true) { try { const q = await M.source(); if (id !== s.id || !D.open) return; R = stub(q, s.stems); lanes(); size(); S.scrollLeft = 0; loop(); } catch (e) { console.warn('studio', e); } }
  if (!R) wait(T('מפרק את השיר לתווים', 'Taking the song apart'), T('הכול קורה במכשיר שלך. שיר של 4 דקות לוקח בדרך כלל דקה עד כמה דקות.', 'It all happens on your device. A 4 minute song usually takes one to a few minutes.')); size();
  try { const r = await analyse(s.id, await M.source(), s.stems, force === true); if (id !== s.id || !D.open) return; const was = !!R; R = r; wait(''); lanes(); size(); if (!was) S.scrollLeft = 0; loop(); }
  catch (e) { if (id !== s.id || !D.open) return; console.warn('studio', e); if (R && snd) { $('#stI').textContent = T('השכבות מוכנות. התווים והאקורדים לא נקראו: לחץ ״נתח שוב״', 'The layers are ready. The notes and chords were not read: press Analyse again'); return; } wait(T('לא הצלחתי לפרק את השיר', 'I could not take the song apart'), e.code === 'download' || e.code === 'runtime' ? T('המנוע לא ירד. בדוק את האינטרנט ולחץ ״נתח שוב״.', 'The engine did not download. Check the connection and press Analyse again.') : T('לחץ ״נתח שוב״. אם זה חוזר, סגור אפליקציות אחרות ונסה שוב.', 'Press Analyse again. If it repeats, close other apps and retry.')); }
}
function texts() { const v = $('#stVw'); v.textContent = snd ? T('הצג תווים', 'Show notes') : T('הצג שכבות צליל', 'Show sound layers'); v.setAttribute('aria-pressed', snd); $('#stX').textContent = T('סגור', 'Close'); $('#stAi').textContent = T('הפרדה מקצועית', 'Professional separation'); $('#stRe').textContent = T('נתח שוב', 'Analyse again'); $('#stZo').setAttribute('aria-label', T('הקטן את ציר הזמן', 'Zoom out')); $('#stZi').setAttribute('aria-label', T('הגדל את ציר הזמן', 'Zoom in')); S.setAttribute('aria-label', T('ציר הזמן של השיר', 'Song time line'));
  $('#stMi').title = T('תווים של כל הכלים, לפתיחה ב-Cubase ובתוכנות אחרות', 'Notes of every instrument, for Cubase and other programs'); $('#stWv').title = T('קובץ שמע לכל כלי', 'An audio file for each instrument');
  $('#stF').textContent = snd ? T('כל כלי הוא שכבה: למטה הצלילים הנמוכים, למעלה הגבוהים, וככל שהצבע בהיר יותר הצליל חזק יותר. M משתיק שכבה, S משאיר רק אותה. הקש על השם כדי להגדיל, ועל התמונה כדי לקפוץ.', 'Every instrument is a layer: low sounds at the bottom, high ones at the top, brighter is louder. M mutes a layer, S keeps only it. Tap a name to enlarge it, tap the picture to jump.') : T('הקש על שם של כלי כדי להגדיל אותו ולראות את שמות התווים. הקש על ציר הזמן כדי לקפוץ. הזיהוי אוטומטי, ולכן ייתכנו טעויות, בעיקר בקטעים עמוסים.', 'Tap an instrument name to enlarge it and see note names. Tap the time line to jump. Detection is automatic, so expect some mistakes, mostly in busy parts.'); }

/* ---------- picture ---------- */
/* the sound view: a picture of every instrument (time across, pitch up, loudness as light), made from the channels only for the part that is seen */
const ALL = '_all', TW = 256, TH = 128, NF = 2048, SP = { q: null, id: null, t: new Map(), on: false, n: 0 };
const stub = (q, ch) => ({ pre: true, dur: q.n / q.R, bpm: 120, key: '', bars: [], beats: [], tr: Object.fromEntries(ch.map(k => [k, { n: [], w: [], lo: 48, hi: 72 }])) });
const FFT = (() => { const n = NF, co = new Float32Array(n / 2), si = new Float32Array(n / 2), rv = new Uint16Array(n), hw = new Float32Array(n); for (let i = 0; i < n / 2; i++) { co[i] = Math.cos(2 * Math.PI * i / n); si[i] = Math.sin(2 * Math.PI * i / n); } for (let i = 0; i < n; i++) { let r = 0; for (let b = 0; b < 11; b++) r |= (i >> b & 1) << 10 - b; rv[i] = r; hw[i] = .5 - .5 * Math.cos(2 * Math.PI * i / n); }
  const re = new Float32Array(n), im = new Float32Array(n); return { re, im, rv, hw, go() { for (let s = 2; s <= n; s *= 2) { const h = s / 2, st = n / s; for (let i = 0; i < n; i += s) for (let j = 0, k = 0; j < h; j++, k += st) { const a = i + j, b = a + h, x = re[b] * co[k] + im[b] * si[k], y = im[b] * co[k] - re[b] * si[k]; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } } } }; })();
const BIN = Array.from({ length: TH + 1 }, (_, i) => 50 * Math.pow(320, i / TH)); /* 50 Hz to 16 kHz, equal steps of pitch */
const rgb = c => { const x = document.createElement('canvas').getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data, m = (d[0] + d[1] + d[2]) / 3; return [0, 1, 2].map(i => Math.max(20, Math.min(255, m * .82 + (d[i] - m) * 2.6))); }; /* stronger than the buttons, so layers on top of each other stay apart */
async function tile(cps, i) {
  const q = SP.q, ch = SP.ch, R0 = q.R, step = R0 / cps, a0 = Math.round(i * TW * step), W = q.C / ch.length, pic = ch.map(() => new ImageData(TW, TH)), F = FFT, sc = 1 / (32768 * NF / 4), BK = R0 * 8;
  let d = null, da = 0, dz = 0;
  for (let x = 0; x < TW; x++) { const a = Math.round(a0 + (x + .5) * step) - NF / 2; if (a >= q.n) break; const lo = Math.max(0, a), hi = Math.min(q.n, a + NF); if (hi - lo < 64) continue;
    if (!d || lo < da || hi > dz) { da = lo; dz = Math.min(q.n, Math.max(hi, lo + Math.min(BK, Math.ceil((TW - x) * step) + NF))); d = await q.read(da, dz); if (SP.q !== q) return null; await new Promise(r => setTimeout(r, 0)); }
    for (let c = 0; c < ch.length; c++) { F.re.fill(0); F.im.fill(0); for (let j = 0, p = (lo - da) * q.C + c * W; j < hi - lo; j++, p += q.C) F.re[F.rv[j + lo - a]] = (W > 1 ? (d[p] + d[p + 1]) / 2 : d[p]) * F.hw[j + lo - a]; F.go();
      const P = pic[c].data, col = SP.col[c]; for (let y = 0; y < TH; y++) { const f0 = BIN[y] * NF / R0, f1 = BIN[y + 1] * NF / R0; let e = 0; if (f1 - f0 < 1) { const m = Math.min(NF / 2 - 1, (f0 + f1) / 2), b = Math.floor(m), u = m - b; e = Math.hypot(F.re[b], F.im[b]) * (1 - u) + Math.hypot(F.re[b + 1], F.im[b + 1]) * u; } else for (let b = Math.floor(f0); b < f1 && b < NF / 2; b++) e = Math.max(e, Math.hypot(F.re[b], F.im[b]));
        const v = Math.max(0, Math.min(1, (20 * Math.log10(e * sc + 1e-7) + 78 + y * .09) / 62)), o = ((TH - 1 - y) * TW + x) * 4, l = Math.max(0, v - .72) / .28; P[o] = col[0] + (255 - col[0]) * l; P[o + 1] = col[1] + (255 - col[1]) * l; P[o + 2] = col[2] + (255 - col[2]) * l; P[o + 3] = 255 * Math.pow(v, 1.5); } } }
  return pic.map(p => { const c = document.createElement('canvas'); c.width = TW; c.height = TH; c.getContext('2d').putImageData(p, 0, 0); return c; });
}
const level = () => Math.max(8, Math.min(256, 2 ** Math.ceil(Math.log2(pps * .8))));
async function spec() { /* one picture at a time, the nearest that is missing first */
  if (SP.on) return; SP.on = true;
  try { const my = id; if (SP.id !== my || SP.st !== M.state().stems) { SP.t.clear(); SP.q = null; const st = M.state().stems, q = await M.source(); if (id !== my || !st) return; SP.id = my; SP.st = st; SP.ch = st; SP.col = st.map(k => rgb(M.color(k))); SP.q = q; }
    for (; D.open && snd && R && id === SP.id;) { const c = level(), sp = TW / c, a = Math.floor(S.scrollLeft / pps / sp), z = Math.floor(Math.min(R.dur - .01, (S.scrollLeft + S.clientWidth) / pps) / sp); let i = a; while (i <= z && SP.t.has(c + ':' + i)) i++; if (i > z) { i = z + 1; if (i * sp >= R.dur || SP.t.has(c + ':' + i)) break; }
      const t = await tile(c, i); if (!t) break; SP.t.set(c + ':' + i, t); SP.n++; if (SP.t.size > 36) SP.t.delete(SP.t.keys().next().value); await new Promise(r => setTimeout(r, 0)); } }
  catch (e) { console.warn('layers', e); SP.bad = Date.now(); } finally { SP.on = false; }
}
function pics(c, y, H, t0, w, al) { const lv = level(), sp = TW / lv; for (let i = Math.floor(t0 / sp); i * sp < t0 + w / pps; i++) { let T0 = SP.t.get(lv + ':' + i); if (T0) { SP.t.delete(lv + ':' + i); SP.t.set(lv + ':' + i, T0); g.globalAlpha = al; const q = Math.min(2, devicePixelRatio || 1), xa = Math.round((i * sp - t0) * pps * q) / q, xz = Math.round(((i + 1) * sp - t0) * pps * q) / q; g.drawImage(T0[c], xa, y + 1, xz - xa, H - 2); } } g.globalAlpha = 1; }
const list = () => R ? ORDER.filter(k => R.tr[k]) : [], hOf = k => k === ALL ? 150 : big !== k ? LANE : snd ? 280 : k === 'drums' ? 200 : Math.max(BIG, (R.tr[k].hi - R.tr[k].lo + 1) * 12 + 8); /* tall enough to read every note name */
function lanes() {
  const mix = M.mix(), L = list(); $('#stI').textContent = R.pre ? T('השכבות מוכנות. התווים והאקורדים נקראים ברקע', 'The layers are ready. The notes and chords are being read') : [R.key, R.bpm + ' BPM', R.bars.length + ' ' + T('תיבות', 'bars')].join('  ·  ');
  $('#stN').innerHTML = `<div class="r" style="height:${RUL}px">${T('תיבה', 'Bar')}</div><div class="c" style="height:${CHO}px" id="stCh">–</div>` + (snd ? `<div class="stAl" style="height:${hOf(ALL)}px">${T('כל השכבות', 'All layers')}</div>` : '') + L.map(k => `<div class="stT" data-tk="${k}" style="height:${hOf(k)}px;--k:${M.color(k)}"><button class="nm" type="button" data-b aria-expanded="${big === k}">${nameOf(k)}</button><div class="nw" data-w></div><div class="ms"><button type="button" data-m aria-label="${T('השתק', 'Mute')} ${nameOf(k)}">M</button><button type="button" data-s aria-label="${T('רק', 'Only')} ${nameOf(k)}">S</button></div></div>`).join(''); marks(mix);
  for (const k of L) if (k !== 'drums') { const p = R.tr[k].n.map(n => n[2]).sort((a, b) => a - b), a = p[Math.floor(p.length * .01)], b = p[Math.ceil(p.length * .99) - 1]; let lo = p.length ? a - 2 : 48, hi = p.length ? b + 2 : 72; while (hi - lo < 14) { lo--; hi++; } R.tr[k].lo = lo; R.tr[k].hi = hi; }
}
function marks() { const mix = M.mix(), solo = list().some(k => mix[k].s); for (const e of document.querySelectorAll('#stN .stT')) { const m = mix[e.dataset.tk]; e.querySelector('[data-m]').setAttribute('aria-pressed', !!m.m); e.querySelector('[data-s]').setAttribute('aria-pressed', !!m.s); e.classList.toggle('off', solo ? !m.s : !!m.m); } }
function size() { const w = Math.max(50, S.clientWidth), h = RUL + CHO + (snd && R ? hOf(ALL) : 0) + list().reduce((a, k) => a + hOf(k), 0), q = Math.min(2, devicePixelRatio || 1); C.style.width = w + 'px'; C.style.height = h + 'px'; C.width = Math.round(w * q); C.height = Math.round(h * q); $('#stSp').style.width = Math.max(w, R ? Math.ceil(R.dur * pps) : 0) + 'px'; g.setTransform(q, 0, 0, q, 0, 0); draw(); }
const first = (A, t, f) => { let a = 0, b = A.length; while (a < b) { const m = a + b >> 1; if (f(A[m]) < t) a = m + 1; else b = m; } return a; };
const drumY = { 49: 0, 42: 1, 38: 2, 36: 3 };
function draw() {
  const w = C.clientWidth, h = C.clientHeight; g.clearRect(0, 0, w, h); if (!R) return; const css = getComputedStyle(D), ink = css.getPropertyValue('--ink'), soft = css.getPropertyValue('--soft'), line = css.getPropertyValue('--line'), t0 = S.scrollLeft / pps, t1 = t0 + w / pps, X = t => (t - t0) * pps, now = M.time(), F = getComputedStyle(document.body).fontFamily;
  /* bars and beats */
  g.lineWidth = 1; const bt = R.beats, bw = pps * 60 / R.bpm; if (bw > 14) { g.strokeStyle = line; g.globalAlpha = .45; g.beginPath(); for (let i = first(bt, t0, v => v); i < bt.length && bt[i] < t1; i++) { const x = Math.round(X(bt[i])) + .5; g.moveTo(x, RUL + CHO); g.lineTo(x, h); } g.stroke(); g.globalAlpha = 1; }
  const every = bw * 4 > 34 ? 1 : bw * 4 > 17 ? 2 : 4; g.font = '12px ' + F; g.textBaseline = 'middle'; g.textAlign = 'left';
  for (let i = Math.max(0, first(R.bars, t0, b => b.t) - 1); i < R.bars.length && R.bars[i].t < t1; i++) { const b = R.bars[i], x = X(b.t), nx = X(R.bars[i + 1] ? R.bars[i + 1].t : b.t + 240 / R.bpm); g.strokeStyle = line; g.beginPath(); g.moveTo(Math.round(x) + .5, 0); g.lineTo(Math.round(x) + .5, h); g.stroke(); if (i % every === 0) { g.fillStyle = soft; g.fillText(i + 1, x + 4, RUL / 2); }
    const cur = now >= b.t && now < b.t + (nx - x) / pps; b.c.forEach((c, j) => { const cx = x + j * (nx - x) / b.c.length, cw = (nx - x) / b.c.length; if (cur && now >= b.t + j * cw / pps && now < b.t + (j + 1) * cw / pps) { g.fillStyle = M.color('_'); g.globalAlpha = .25; g.fillRect(cx + 1, RUL + 3, cw - 2, CHO - 6); g.globalAlpha = 1; } const same = !j && R.bars[i - 1] && R.bars[i - 1].c.at(-1) === c; if (cw > 26 || !same) { g.fillStyle = ink; g.font = (cw > 44 ? 17 : 13) + 'px ' + F; g.save(); g.beginPath(); g.rect(cx, RUL, cw - 2, CHO); g.clip(); g.fillText(c, cx + 5, RUL + CHO / 2); g.restore(); g.font = '12px ' + F; } }); }
  /* instruments */
  let y = RUL + CHO; const mix = M.mix(), solo = list().some(k => mix[k].s);
  if (snd) { const H = hOf(ALL), up = SP.id === id && SP.ch; g.fillStyle = '#05090a'; g.fillRect(0, y, w, h - y); if (up) { g.save(); g.beginPath(); g.rect(0, y, w, H); g.clip(); g.globalCompositeOperation = 'lighten'; SP.ch.forEach((k, c) => { const m = mix[k]; if (m && !(solo ? !m.s : m.m)) pics(c, y, H, t0, w, 1); }); g.restore(); } y += H; if (!SP.on && !(SP.bad > Date.now() - 5000)) spec(); }
  for (const k of list()) { const H = hOf(k), t = R.tr[k], col = M.color(k), off = solo ? !mix[k].s : mix[k].m; g.strokeStyle = line; g.beginPath(); g.moveTo(0, y + .5); g.lineTo(w, y + .5); g.stroke(); g.save(); g.beginPath(); g.rect(0, y, w, H); g.clip(); if (snd) { const c = SP.id === id && SP.ch ? SP.ch.indexOf(k) : -1; if (c >= 0) pics(c, y, H, t0, w, off ? .22 : 1); if (big === k) { g.fillStyle = soft; g.font = '11px ' + F; for (const f of [100, 400, 1600, 6400]) g.fillText(f < 1000 ? f + ' Hz' : f / 1000 + ' kHz', 5, y + H - H * Math.log(f / 50) / Math.log(320)); } g.restore(); y += H; continue; }
    g.globalAlpha = off ? .07 : .2; g.fillStyle = col; const mid = y + H / 2;
    g.beginPath(); for (let x = 0; x < w; x += 2) { const a = Math.floor((t0 + x / pps) * 50), z = Math.max(a + 1, Math.floor((t0 + (x + 2) / pps) * 50)); let p = 0; for (let i = a; i < z && i < t.w.length; i++) p = Math.max(p, t.w[i]); const v = p / 255 * (H / 2 - 4); if (v > .3) g.rect(x, mid - v, 1.4, 2 * v); } g.fill();
    const N = t.n, dr = k === 'drums', rh = dr ? H / 4 : (H - 8) / (t.hi - t.lo + 1), txt = big === k;
    if (txt && !dr) { g.globalAlpha = .5; g.strokeStyle = line; g.beginPath(); for (let m = t.lo; m <= t.hi; m++) if (m % 12 === 0) { const yy = Math.round(y + 4 + (t.hi - m + 1) * rh) + .5; g.moveTo(0, yy); g.lineTo(w, yy); } g.stroke(); }
    for (let i = Math.max(0, first(N, t0 - 12, n => n[0])); i < N.length && N[i][0] < t1; i++) { const n = N[i], x = X(n[0]), ww = dr ? Math.max(3, Math.min(9, pps * .06)) : Math.max(2.5, n[1] * pps - 1); if (x + ww < 0) continue; const on = now >= n[0] && now < n[0] + (dr ? .12 : n[1]) && M.playing(); g.globalAlpha = off ? .25 : on ? 1 : .45 + .45 * n[3]; g.fillStyle = on ? ink : col;
      const yy = dr ? y + drumY[n[2]] * rh + rh * .2 : y + 4 + (t.hi - n[2]) * rh, hh = dr ? rh * .6 : Math.max(2.5, rh - .8); g.beginPath(); if (g.roundRect) g.roundRect(x, yy, ww, hh, Math.min(3, hh / 2)); else g.rect(x, yy, ww, hh); g.fill();
      if (txt && !dr && ww > 20) { g.globalAlpha = off ? .4 : 1; g.fillStyle = '#0a1112'; g.font = '600 10px ' + F; g.fillText(note(n[2]), x + 3, yy + hh / 2); } }
    if (txt && dr) { g.globalAlpha = .8; g.fillStyle = soft; g.font = '12px ' + F; for (const m in drumY) g.fillText(DRUM[m][en() ? 1 : 0], 5, y + drumY[m] * rh + 9); }
    g.restore(); g.globalAlpha = 1; y += H; }
  const px = X(now); if (px >= 0 && px <= w) { g.strokeStyle = ink; g.lineWidth = 1.5; g.beginPath(); g.moveTo(px, 0); g.lineTo(px, h); g.stroke(); }
}
const clock = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0'), setT = (e, t) => { if (e && e.textContent !== t) e.textContent = t; };
let lastP = null;
function head() { const now = M.time(), on = M.playing(); setT($('#stO'), clock(now) + ' / ' + clock(R ? R.dur : 0)); if (on !== lastP) { lastP = on; $('#stP').textContent = on ? T('השהה', 'Pause') : T('נגן', 'Play'); } if (!R) return;
  let c = '–'; const i = first(R.bars, now + .001, b => b.t) - 1; if (i >= 0) { const b = R.bars[i], L = (R.bars[i + 1] ? R.bars[i + 1].t : b.t + 240 / R.bpm) - b.t; c = b.c[Math.min(b.c.length - 1, Math.floor((now - b.t) / L * b.c.length))] || '–'; } setT($('#stCh'), c);
  for (const e of document.querySelectorAll('#stN .stT')) { const k = e.dataset.tk, N = R.tr[k].n, dr = k === 'drums', o = []; for (let j = Math.max(0, first(N, now - 12, n => n[0])); j < N.length && N[j][0] <= now; j++) if (now < N[j][0] + (dr ? .14 : N[j][1])) o.push(N[j][2]); setT(e.querySelector('[data-w]'), [...new Set(o)].sort((a, b) => a - b).map(m => dr ? DRUM[m][en() ? 1 : 0] : note(m)).join(' ')); } }
function loop() { cancelAnimationFrame(raf); if (!D.open) return; if (M.playing() && R && Date.now() - held > 2500) { const x = M.time() * pps, w = S.clientWidth; if (x < S.scrollLeft || x > S.scrollLeft + w * .75) S.scrollLeft = Math.max(0, x - w * .15); } head(); draw(); raf = requestAnimationFrame(loop); }

$('#stVw').onclick = () => { snd = !snd; try { localStorage.setItem('hk.stv', snd ? 's' : 'n'); } catch (e) { } texts(); if (!R) return; if (!snd && R.pre) wait(T('מפרק את השיר לתווים', 'Taking the song apart'), T('עוד רגע, הזיהוי כבר רץ', 'A moment, the reading is already running')); else wait(''); lanes(); size(); };
const zoom = f => { const c = S.clientWidth / 2, t = (S.scrollLeft + c) / pps; pps = Math.max(6, Math.min(400, pps * f)); held = Date.now(); size(); S.scrollLeft = t * pps - c; };
$('#stZi').onclick = () => zoom(1.5); $('#stZo').onclick = () => zoom(1 / 1.5);
S.addEventListener('pointerdown', () => { held = Date.now(); }); S.addEventListener('wheel', e => { held = Date.now(); if (e.ctrlKey) { e.preventDefault(); zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12); } }, { passive: false });
C.onclick = e => { if (!R) return; held = 0; M.seek(Math.max(0, Math.min(R.dur - .05, (S.scrollLeft + e.offsetX) / pps))); };
S.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && R) { e.preventDefault(); M.seek(Math.max(0, Math.min(R.dur - .05, M.time() + d * 240 / R.bpm))); held = 0; } };
$('#stN').onclick = e => { const l = e.target.closest('.stT'); if (!l) return; const k = l.dataset.tk; if (e.target.closest('[data-m]')) M.toggle(k, 'm'); else if (e.target.closest('[data-s]')) M.toggle(k, 's'); else if (e.target.closest('[data-b]')) { big = big === k ? null : k; lanes(); size(); const b = document.querySelector(`#stN [data-tk="${k}"] [data-b]`); if (b) b.focus({ preventScroll: true }); return; } marks(); };
$('#stP').onclick = () => M.playPause(); $('#stX').onclick = () => D.close(); D.addEventListener('close', () => { cancelAnimationFrame(raf); if (W) { W.terminate(); W = null; job++; } });
D.addEventListener('keydown', e => { if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); M.playPause(); } e.stopPropagation(); });
$('#stRe').onclick = () => open(true); $('#stAi').onclick = () => { D.close(); want = true; if (!M.ai()) want = false; };
addEventListener('resize', () => { if (D.open) size(); });
addEventListener('hashchange', () => { if (D.open) D.close(); });

/* ---------- export: MIDI and WAV start at the same point (bar 1), so they line up in the other program ---------- */
function grid() { const b = R.beats, d0 = b.length > 1 ? b[1] - b[0] : .5, p = R.bars.length ? Math.max(0, first(b, R.bars[0].t - .02, v => v)) : 0; let lead = (4 - p % 4) % 4; while (lead * d0 < b[0]) lead += 4; return { b, d0, lead, pad: lead * d0 - b[0] }; }
function midi() {
  const { b, d0, lead } = grid(), Q = 480, tk = t => { if (t <= b[0]) return Math.max(0, Math.round((lead + (t - b[0]) / d0) * Q)); let i = first(b, t, v => v) - 1; if (i >= b.length - 1) { const d = b.length > 1 ? b.at(-1) - b.at(-2) : d0; return Math.round((lead + b.length - 1 + (t - b.at(-1)) / d) * Q); } return Math.round((lead + i + (t - b[i]) / (b[i + 1] - b[i])) * Q); };
  const vl = n => { const o = [n & 127]; while (n >>= 7) o.unshift(n & 127 | 128); return o; }, tx = s => [...new TextEncoder().encode(s)], meta = (y, d) => [255, y, ...vl(d.length), ...d];
  const track = E => { E.sort((x, y) => x[0] - y[0] || x[1] - y[1]); const o = []; let t = 0; for (const e of E) { for (const v of vl(e[0] - t)) o.push(v); for (const v of e[2]) o.push(v); t = e[0]; } o.push(0, 255, 47, 0); return [77, 84, 114, 107, o.length >>> 24 & 255, o.length >> 16 & 255, o.length >> 8 & 255, o.length & 255].concat(o); };
  const tempo = d => { const u = Math.round(Math.max(.15, Math.min(4, d)) * 1e6); return meta(81, [u >> 16 & 255, u >> 8 & 255, u & 255]); }, A = [[0, 0, meta(3, tx(M.state().title))], [0, 1, tempo(d0)], [0, 2, meta(88, [4, 2, 24, 8])]]; for (let i = 0; i + 1 < b.length; i++) A.push([(lead + i) * Q, 1, tempo(b[i + 1] - b[i])]);
  R.bars.forEach((x, i) => { const L = (R.bars[i + 1] ? R.bars[i + 1].t : x.t + 240 / R.bpm) - x.t; x.c.forEach((c, j) => A.push([tk(x.t + j * L / x.c.length), 3, meta(6, tx(c))])); });
  const PG = { vocals: 52, guitar: 25, piano: 0, bass: 33, strings: 48 }, out = [track(A)]; let ch = 0;
  for (const k of list()) { if (!R.tr[k].n.length) continue; const c = k === 'drums' ? 9 : ch++, E = [[0, 0, meta(3, tx(nameOf(k)))]]; if (PG[k] != null) E.push([0, 1, [192 | c, PG[k]]]); for (const n of R.tr[k].n) { const a = tk(n[0]), z = Math.max(a + 10, tk(n[0] + n[1])); E.push([a, 5, [144 | c, n[2], Math.max(20, Math.min(127, Math.round(30 + 97 * n[3])))]], [z, 4, [128 | c, n[2], 0]]); } out.push(track(E)); }
  return new Blob([new Uint8Array([77, 84, 104, 100, 0, 0, 0, 6, 0, 1, 0, out.length, Q >> 8, Q & 255].concat(...out))], { type: 'audio/midi' });
}
const fname = x => (M.state().title.replace(/[^\p{L}\p{N} _-]+/gu, '').trim().slice(0, 50) || 'song') + ' - ' + x;
const save = (b, n) => { const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = n; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); };
const early = () => { if (R && R.pre) M.toast(T('עוד רגע: התווים והקצב עדיין נקראים', 'A moment: the notes and the beat are still being read')); return !R || R.pre; };
$('#stMi').onclick = () => { if (early()) return; try { save(midi(), fname('MIDI.mid')); M.toast(T('קובץ ה-MIDI מוכן: ערוץ לכל כלי, הקצב של השיר והאקורדים כסימונים', 'The MIDI file is ready: a track for each instrument, the song tempo, and the chords as markers')); } catch (e) { M.toast(T('לא הצלחתי ליצור את הקובץ', 'I could not create the file')); } };
/* a zip without compression, so all the instruments arrive in one file */
const crcT = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ c >>> 1 : c >>> 1; t[i] = c >>> 0; } return t; })();
async function wavs(say) {
  const src = await M.source(), ch = M.state().stems, pad = Math.round(grid().pad * src.R), parts = [], dir = []; let at = 0; const le = (n, b) => { const o = []; for (let i = 0; i < b; i++) o.push(Math.floor(n / 256 ** i) & 255); return o; };
  for (let c = 0; c < ch.length; c++) {
    const W = src.C / ch.length, len = 44 + (src.n + pad) * 2 * W, H = new Uint8Array([82, 73, 70, 70, ...le(len - 8, 4), 87, 65, 86, 69, 102, 109, 116, 32, 16, 0, 0, 0, 1, 0, W, 0, ...le(src.R, 4), ...le(src.R * 2 * W, 4), 2 * W, 0, 16, 0, 100, 97, 116, 97, ...le(len - 44, 4)]), body = [H, new Uint8Array(pad * 2 * W)], B = src.R * 8; let crc = 0xFFFFFFFF; const eat = u => { for (let i = 0; i < u.length; i++) crc = crcT[(crc ^ u[i]) & 255] ^ crc >>> 8; }; eat(H); eat(body[1]);
    for (let a = 0; a < src.n; a += B) { const z = Math.min(src.n, a + B), d = await src.read(a, z), x = new Int16Array((z - a) * W); for (let i = 0, q = c * W; i < x.length; i += W, q += src.C) for (let k = 0; k < W; k++) x[i + k] = d[q + k]; const u = new Uint8Array(x.buffer); eat(u); body.push(u); say((c + z / src.n) / ch.length); }
    const nm = [...new TextEncoder().encode(NAME[ch[c]] ? NAME[ch[c]][1] + '.wav' : ch[c] + '.wav')], cr = le((crc ^ 0xFFFFFFFF) >>> 0, 4), com = [20, 0, 0, 8, 0, 0, 0, 0, 33, 0, ...cr, ...le(len, 4), ...le(len, 4), ...le(nm.length, 2), 0, 0], lh = new Uint8Array([80, 75, 3, 4, ...com, ...nm]); dir.push(new Uint8Array([80, 75, 1, 2, 20, 0, ...com, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...le(at, 4), ...nm])); parts.push(new Blob([lh, ...body])); at += lh.length + len;
  }
  const dl = dir.reduce((a, d) => a + d.length, 0); return new Blob([...parts, ...dir, new Uint8Array([80, 75, 5, 6, 0, 0, 0, 0, ...le(ch.length, 2), ...le(ch.length, 2), ...le(dl, 4), ...le(at, 4), 0, 0])], { type: 'application/zip' });
}
$('#stWv').onclick = async e => { if (early()) return; const b = e.currentTarget; b.disabled = true; try { const z = await wavs(x => { b.textContent = Math.round(x * 100) + '%'; }); save(z, fname('WAV.zip')); M.toast(T('הקובץ מוכן: WAV לכל כלי, מתחילים יחד עם ה-MIDI', 'The file is ready: a WAV for each instrument, starting together with the MIDI')); } catch (er) { M.toast(T('לא הצלחתי ליצור את הקובץ', 'I could not create the file')); } b.disabled = false; b.textContent = 'WAV'; };

/* the button next to the separation buttons; and open by itself when a separation that was asked for from here ends */
const B = document.createElement('button'); B.type = 'button'; B.className = 'btn gold'; B.id = 'stGo'; B.onclick = () => open(); const row = $('#recCo') || $('#aiB'); row.parentNode.insertBefore(B, row);
const B2 = document.createElement('button'); B2.type = 'button'; B2.className = 'btn nc'; B2.id = 'stGo2'; B2.onclick = () => open(); const sy = $('#bSy'); if (sy) sy.before(B2);
M.onUi = () => { const s = M.state(); setT(B, s.stems ? T('פתח באולפן: כל כלי וכל תו', 'Open the studio: every instrument, every note') : T('פרק את השיר לאולפן', 'Take the song apart in the studio')); setT(B2, T('אולפן', 'Studio')); B2.hidden = !s.rec; B.disabled = B2.disabled = s.busy; if (want && !s.busy && s.stems && !D.open) { want = false; setTimeout(open, 50); } }; M.onUi();

/* ---------- library ---------- */
const dec = s => { try { return /%[0-9a-f]{2}/i.test(s) ? decodeURIComponent(s) : s; } catch (e) { return s; } };
const words = s => dec(String(s)).toLowerCase().replace(/\.[a-z0-9]{2,4}$/, '').normalize('NFKD').replace(/[\u0300-\u036f\u0591-\u05c7'"׳״`’]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').filter(w => w && !/^(official|video|audio|lyrics?|remastered|remaster|live|hd|hq|mp3|קליפ|הקליפ|הרשמי|רשמי|אודיו|מילים)$/.test(w) && !/^\d{1,2}$/.test(w));
/* the whole title has to be in the file name, in order; the artist decides between songs with the same title */
function match(name, songs) { const f = words(name), fs = ' ' + f.join(' ') + ' '; let best = null, bs = 0; for (const s of songs) { const t = words(s.title); if (!t.length || !fs.includes(' ' + t.join(' ') + ' ')) continue; const a = words(s.artist || ''), hit = a.filter(w => f.includes(w)).length; if (!hit && t.length < 2 && f.length > t.length) continue; const sc = t.join('').length + (a.length ? 12 * hit / a.length : 0); if (sc > bs) { bs = sc; best = s; } } return best; }
window.MSlib = { match, words };
const box = document.createElement('div'); box.className = 'box'; box.id = 'lbB'; const host = $('#notebook'); if (host) host.insertBefore(box, host.children[1] || null);
let Q = [], run = false;
/* 31.12: moving the library to another device, so no song has to be attached again there. "Move to another device" writes every
   recording in the library into one ZIP without compression, with music-in-style-library.json that says which song each file belongs to.
   On the other device the same "Add songs" button reads that ZIP: each recording goes to the song with the same id, else the same name,
   else a new song. Only the recordings travel (the instruments are separated again there by themselves). Nothing leaves the device but the file. */
const LJ = 'music-in-style-library.json', u8 = (n, b) => { const o = new Uint8Array(b); for (let i = 0; i < b; i++) o[i] = Math.floor(n / 256 ** i) & 255; return o; };
const MIME = { mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav', flac: 'audio/flac', ogg: 'audio/ogg', opus: 'audio/ogg', mp4: 'video/mp4', webm: 'audio/webm' };
async function recOf(id) { const x = await M.get(id); if (!x) return null; if (x instanceof Blob) return x; if (x.v === 3 && x.buf) return new File([x.buf], x.name || 'song', { type: x.type || '' }); return null; }
async function crcOf(b, say) { let c = 0xFFFFFFFF; const B = 1 << 21; for (let a = 0; a < b.size; a += B) { const u = new Uint8Array(await b.slice(a, a + B).arrayBuffer()); for (let i = 0; i < u.length; i++) c = crcT[(c ^ u[i]) & 255] ^ c >>> 8; say(a + u.length); await new Promise(r => setTimeout(r, 0)); } return (c ^ 0xFFFFFFFF) >>> 0; }
async function libZip(say) {
  const items = []; let tot = 0, done = 0;
  for (const x of M.library()) { let f = null; try { f = await recOf(x.id); } catch (e) { } if (f && f.size) { items.push([x, f]); tot += f.size; } }
  if (!items.length) return null;
  const parts = [], dir = [], en8 = new TextEncoder(); let at = 0;
  const ent = async (name, b) => { const nm = en8.encode(name), crc = await crcOf(b, n => say((done + n) / Math.max(1, tot))), z = b.size, c = u8(crc, 4), h = [...u8(20, 2), ...u8(0x800, 2), 0, 0, 0, 0, 0x21, 0, ...c, ...u8(z, 4), ...u8(z, 4), ...u8(nm.length, 2), 0, 0];
    parts.push(new Uint8Array([0x50, 0x4b, 3, 4, ...h]), nm, b); dir.push(new Uint8Array([0x50, 0x4b, 1, 2, 20, 0, ...h, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...u8(at, 4)]), nm); at += 30 + nm.length + z; done += z; };
  const list = items.map(([x, f], i) => { const ext = ((f.name || x.file || '').match(/\.([a-z0-9]{2,5})$/i) || [0, 'mp3'])[1].toLowerCase(), nm = (x.title || 'song').replace(/[\\/:*?"<>|#%&]+/g, ' ').trim().slice(0, 60) || 'song';
    return { file: 'songs/' + String(i + 1).padStart(3, '0') + ' - ' + nm + '.' + ext, id: x.id, title: x.title, artist: x.artist || '', name: f.name || x.file || nm + '.' + ext, type: f.type || MIME[ext] || '' }; });
  await ent(LJ, new Blob([JSON.stringify({ app: 'music-in-style', v: 1, at: new Date().toISOString(), songs: list }, null, 1)], { type: 'application/json' }));
  for (let i = 0; i < items.length; i++) await ent(list[i].file, items[i][1]);
  let dl = 0; for (const d of dir) dl += d.length;
  return { n: items.length, b: new Blob([...parts, ...dir, new Uint8Array([0x50, 0x4b, 5, 6, 0, 0, 0, 0, ...u8(dir.length / 2, 2), ...u8(dir.length / 2, 2), ...u8(dl, 4), ...u8(at, 4), 0, 0])], { type: 'application/zip' }) };
}
async function libOut(btn) {
  if (run) return; run = true; btn.disabled = true; const st = $('#lbS'), say = x => { st.textContent = T('מכין את הקובץ ', 'Preparing the file ') + Math.round(Math.min(1, x) * 100) + '%'; };
  try { const z = await libZip(say); if (!z) st.textContent = T('אין עדיין הקלטות בספרייה', 'There are no recordings in the library yet');
    else { const d = new Date(), dt = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); save(z.b, 'music-in-style-library-' + dt + '.zip');
      const mb = z.b.size / 1048576; st.textContent = (z.n === 1 ? T('שיר אחד נשמר בקובץ', 'One song saved in the file') : z.n + ' ' + T('שירים נשמרו בקובץ', 'songs saved in the file')) + ' (' + (mb >= 10 ? Math.round(mb) : mb.toFixed(1)) + ' MB). ' + T('במכשיר השני: ״השירים שלי״, ״הוסף שירים״, ובוחרים את הקובץ.', 'On the other device: “My songs”, “Add songs”, and choose the file.'); } }
  catch (e) { console.warn('library', e); st.textContent = T('לא הצלחתי ליצור את הקובץ. אולי אין מספיק מקום במכשיר', 'I could not create the file. Maybe there is not enough room on the device'); }
  run = false; btn.disabled = false; }
/* reads a ZIP from libZip; null if it is any other ZIP (a ZIP of channels goes on as before) */
async function libIn(f, all, done, bad) {
  const tl = new Uint8Array(await f.slice(Math.max(0, f.size - 65557)).arrayBuffer()), tv = new DataView(tl.buffer); let e = -1;
  for (let i = tl.length - 22; i >= 0; i--) if (tl[i] === 0x50 && tl[i + 1] === 0x4b && tl[i + 2] === 5 && tl[i + 3] === 6) { e = i; break; }
  if (e < 0) return null; const n = tv.getUint16(e + 10, true), cs = tv.getUint32(e + 12, true), co = tv.getUint32(e + 16, true); if (co + cs > f.size) return null;
  const cd = new DataView(await f.slice(co, co + cs).arrayBuffer()), E = {}, de = new TextDecoder(); let p = 0;
  for (let k = 0; k < n && p + 46 <= cd.byteLength; k++) { if (cd.getUint32(p, true) !== 0x02014b50) break; const m = cd.getUint16(p + 10, true), z = cd.getUint32(p + 20, true), nl = cd.getUint16(p + 28, true), xl = cd.getUint16(p + 30, true), cl = cd.getUint16(p + 32, true), off = cd.getUint32(p + 42, true); const nm = de.decode(new Uint8Array(cd.buffer, p + 46, nl)); p += 46 + nl + xl + cl; if (m === 0) E[nm] = { off, z }; }
  const get = async nm => { const x = E[nm]; if (!x) return null; const h = new DataView(await f.slice(x.off, x.off + 30).arrayBuffer()); if (h.getUint32(0, true) !== 0x04034b50) return null; const a = x.off + 30 + h.getUint16(26, true) + h.getUint16(28, true); return f.slice(a, a + x.z); };
  const jb = await get(LJ); if (!jb) return null; let J = null; try { J = JSON.parse(await jb.text()); } catch (er) { } if (!J || J.app !== 'music-in-style' || !Array.isArray(J.songs)) return null;
  let i = 0; for (const it of J.songs) { $('#lbS').textContent = T('מחבר ', 'Connecting ') + (++i) + ' / ' + J.songs.length; const t = String(it.title || '').trim() || dec(String(it.name || 'song')).replace(/\.[^.]+$/, '');
    try { const b = await get(it.file); if (!b) throw Error('missing'); const s = all.find(x => x.id === it.id) || all.find(x => x.title === t && (x.artist || '') === (it.artist || '')) || match(it.name || '', all) || match(t + ' ' + (it.artist || ''), all) || M.newSong(t); await M.attach(s.id, new File([b], String(it.name || it.file.split('/').pop()), { type: it.type || '' })); done.push(s.id); if (!all.includes(s)) all.push(s); } catch (er) { bad.push(t); } }
  return true;
}

async function libUi() { const L = M.library(); box.innerHTML = `<h3>${T('הספרייה שלי', 'My library')}</h3><p class="small" style="margin:0">${T('בחר פעם אחת את כל קובצי השירים שלך. כל קובץ מחובר לשיר לפי השם שלו ונשמר במכשיר, ומאז חיפוש השיר פותח אותו עם ההקלטה והכלים, בלי להעלות שוב.', 'Choose all your song files once. Each file is connected to its song by name and kept on this device. From then on, searching for the song opens it with the recording and its instruments, with nothing to upload again.')}</p><div class="row"><button class="btn gold" type="button" id="lbA">${T('הוסף שירים', 'Add songs')}</button><input id="lbF" type="file" accept="audio/*,video/mp4,.mp3,.m4a,.wav,.flac,.ogg,.zip" multiple hidden>${L.length ? `<button class="btn" type="button" id="lbX">${T('העבר למכשיר אחר', 'Move to another device')}</button>` : ''}</div>${L.length ? `<p class="small" id="lbXh" style="margin:0">${T('״העבר למכשיר אחר״ שומר את כל השירים שבספרייה בקובץ אחד. בטלפון או במחשב השני בוחרים את הקובץ הזה ב״הוסף שירים״, וכל השירים מתחברים לבד, בלי לצרף כל שיר מחדש.', '“Move to another device” saves all the songs in the library in one file. On the other phone or computer, choose that file in “Add songs”, and every song connects by itself, with no need to attach each one again.')}</p>` : ''}<p class="small" id="lbS" role="status" style="margin:0"></p>${L.length ? `<ul class="lbR">${L.map(x => `<li><a href="#song-b-${encodeURIComponent(x.id)}" style="color:inherit;text-decoration:none"><b><bdi>${M.esc(x.title)}</bdi></b><small><bdi>${M.esc(x.artist || x.file)}</bdi></small></a><span class="small">${x.stems ? T('מוכן עם כלים', 'Ready with instruments') : T('ההקלטה מוכנה', 'Recording ready')}</span></li>`).join('')}</ul>` : ''}`;
  folderUi();
  $('#lbA').onclick = () => $('#lbF').click(); $('#lbF').onchange = e => { const f = [...e.target.files]; e.target.value = ''; add(f); }; const X = $('#lbX'); if (X) X.onclick = () => libOut(X); keepUi(L.length); }
/* 31.12: songs that were attached stay on the device. Without persistent storage the browser may clear them when space runs low or after
   a long time without use, and then the song had to be attached again. The page asks the browser to keep them (navigator.storage.persist),
   and the library says how many songs are kept and how much room they take */
async function keepUi(n) { const x = document.createElement('p'); x.className = 'small'; x.id = 'lbP'; x.style.margin = '0'; const o = $('#lbP'); if (o) o.remove(); if (!n) return; $('#lbS').before(x);
  let p = null, u = 0; try { if (navigator.storage) { p = await navigator.storage.persisted(); if (!p && navigator.storage.persist) p = await navigator.storage.persist(); const e = navigator.storage.estimate && await navigator.storage.estimate(); u = e && e.usage || 0; } } catch (e) { }
  const mb = u > 0 ? ' (' + (u / 1048576 >= 10 ? Math.round(u / 1048576) : (u / 1048576).toFixed(1)) + ' MB)' : '';
  x.textContent = (n === 1 ? T('שיר אחד שמור במכשיר', 'One song kept on this device') : n + ' ' + T('שירים שמורים במכשיר', 'songs kept on this device')) + mb + '. ' + (n === 1 ? (p ? T('הדפדפן שומר אותו לתמיד, ואין צורך לצרף אותו שוב.', 'The browser keeps it for good, so there is no need to attach it again.') : T('אם חסר מקום במכשיר, הדפדפן עלול למחוק אותו, ואז צריך לצרף אותו שוב.', 'If the device runs out of room, the browser may clear it, and then it needs attaching again.')) : (p ? T('הדפדפן שומר אותם לתמיד, ואין צורך לצרף אותם שוב.', 'The browser keeps them for good, so there is no need to attach them again.') : T('אם חסר מקום במכשיר, הדפדפן עלול למחוק אותם, ואז צריך לצרף שוב רק את מה שנמחק.', 'If the device runs out of room, the browser may clear them, and then only what was cleared needs attaching again.'))); }
/* 31.12, from the owner's idea: a songs folder that stays, in the computer app (desk.js). Every song file put in MusicInStyle/songs
   in the home folder is connected to its song by name each time the app opens, and kept like a file added here. A file whose song
   already has a recording is left alone, so nothing is replaced by surprise; a file with no song gets a new song in the notebook.
   Outside the computer app nothing changes. No new key: the library itself remembers which files are in (their names). */
let fDir = '', fOn = false; const fSeen = new Set();
function folderUi() { const K = window.MSdesk; if (!K || !K.app) return; const o = $('#lbD'); if (o) o.remove();
  const x = document.createElement('div'); x.id = 'lbD'; x.className = 'lbD';
  x.innerHTML = `<h4 style="margin:10px 0 2px">${T('תיקיית השירים במחשב', 'Songs folder on this computer')}</h4><p class="small" style="margin:0">${fDir ? T('שים קובצי שירים בתיקייה', 'Put song files in the folder') + ` <bdi dir="ltr" class="lbDp">${M.esc(fDir)}</bdi>. ` + T('בכל פעם שהאפליקציה נפתחת, כל קובץ חדש בה מתחבר לבד לשיר לפי השם, בלי לבחור אותו כאן. קובץ של שיר שכבר יש לו הקלטה לא מחליף אותה.', 'Each time the app opens, every new file in it connects by itself to its song by name, with nothing to choose here. A file for a song that already has a recording does not replace it.') : T('האפליקציה תיצור תיקייה בשם MusicInStyle/songs בתיקיית הבית שלך. כל קובץ שתשים בה יתחבר לבד לשיר לפי השם, בכל פעם שהאפליקציה נפתחת.', 'The app will make a folder called MusicInStyle/songs in your home folder. Every file you put in it connects by itself to its song by name, each time the app opens.')}</p><div class="row"><button class="btn" type="button" id="lbDs">${fDir ? T('בדוק את התיקייה עכשיו', 'Check the folder now') : T('חבר את תיקיית השירים', 'Connect the songs folder')}</button></div>`;
  const r = $('#lbXh') || $('#lbB .row'); if (r) r.after(x); $('#lbDs').onclick = () => scan(true); }
async function scan(ask) {
  const K = window.MSdesk; if (run || !K || !K.songs) return; const st = () => $('#lbS');
  const r = await K.songs(ask); if (!r) { if (ask && st()) st().textContent = T('אין גישה לתיקייה. כדי לחבר אותה, אשר לאפליקציה גישה לקבצים במחשב.', 'There is no access to the folder. To connect it, allow the app to use files on this computer.'); return; }
  const was = fDir; fDir = r.dir; fOn = true; if (!was) folderUi();
  const L = M.library(), have = new Set(L.map(x => x.file)), used = new Set(L.map(x => x.id)), all = M.songs(), nw = r.files.filter(n => !have.has(n) && (ask || !fSeen.has(n)));
  if (!nw.length) { if (ask && st()) st().textContent = r.files.length ? T('כל הקבצים שבתיקייה כבר מחוברים.', 'Every file in the folder is already connected.') : T('התיקייה ריקה. שים בה קובצי שירים ולחץ שוב.', 'The folder is empty. Put song files in it and press again.'); return; }
  run = true; const done = [], kept = [], bad = []; let i = 0;
  for (const nm of nw) { fSeen.add(nm); if (st()) st().textContent = T('מחבר מהתיקייה ', 'Connecting from the folder ') + (++i) + ' / ' + nw.length;
    try { const s = match(nm, all); if (s && used.has(s.id)) { kept.push(s.title); continue; }
      const f = await r.read(nm); if (!f.size) throw Error('empty'); const t = s || M.newSong(dec(nm).replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').trim() || 'song');
      await M.attach(t.id, f); used.add(t.id); if (!all.includes(t)) all.push(t); done.push(t.title); } catch (e) { console.warn('folder', e); bad.push(nm); } }
  run = false; await libUi();
  const msg = (done.length ? (done.length === 1 ? T('שיר אחד חובר מהתיקייה', 'One song connected from the folder') : done.length + ' ' + T('שירים חוברו מהתיקייה', 'songs connected from the folder')) + '. ' : '') + (kept.length ? T('כבר יש הקלטה, לא הוחלף: ', 'Already has a recording, not replaced: ') + kept.join(', ') + '. ' : '') + (bad.length ? T('לא הצלחתי לקרוא: ', 'Could not read: ') + bad.join(', ') + '. ' : '');
  if (st()) st().textContent = msg.trim(); if (done.length && !ask) try { M.toast(msg.trim()); } catch (e) { } }
/* desk.js loads after this file: once it knows it runs in the computer app, show the folder and look in it once, without asking */
(async () => { let k = 0; while (!(window.MSdesk && MSdesk.ready) && k++ < 40) await new Promise(r => setTimeout(r, 100)); const K = window.MSdesk; if (!K || !K.ready) return;
  try { await K.ready; } catch (e) { } if (!K.app) return; folderUi(); try { await scan(false); } catch (e) { console.warn('folder', e); } })();
async function add(F) {
  if (run || !F.length) return; run = true; const all = M.songs(), done = [], bad = []; let i = 0;
  const G = []; for (const f of F) { let m = null; if (/\.zip$/i.test(f.name) || /zip/i.test(f.type)) { try { m = await libIn(f, all, done, bad); } catch (e) { m = null; } } if (!m) G.push(f); } F = G;
  for (const f of F) { $('#lbS').textContent = T('שומר ', 'Saving ') + (++i) + ' / ' + F.length; const nm = dec(f.name).replace(/\.[^.]+$/, ''); try { const s = match(f.name, all) || M.newSong(nm.replace(/[_]+/g, ' ')); await M.attach(s.id, f); done.push(s.id); } catch (e) { bad.push(nm); } }
  run = false; await libUi(); $('#lbS').textContent = (done.length === 1 ? T('שיר אחד נשמר', 'One song saved') : done.length + ' ' + T('שירים נשמרו', 'songs saved')) + (bad.length ? '. ' + T('לא נשמרו, אולי אין מקום: ', 'Not saved, maybe there is no room: ') + bad.join(', ') : '') + '. ' + T('כשפותחים שיר בפעם הראשונה הוא מופרד לכלים לבד, ומאז הוא מוכן.', 'The first time you open a song it is separated by itself, and from then on it is ready.'); }
addEventListener('hashchange', () => { if (location.hash === '#notebook' && !run) libUi(); }); libUi();
window.MSstudio = { analyse, open, res: () => R && !R.pre ? R : null, layers: () => ({ pre: !!(R && R.pre), n: SP.n, have: SP.t.size, on: SP.on, snd }), midi, wavs, D };
})();
