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
<div class="stB"><button class="btn gold" id="stP" type="button"></button><output id="stO"></output><button class="btn" id="stZo" type="button">−</button><button class="btn" id="stZi" type="button">+</button><button class="btn" id="stMi" type="button">MIDI</button><button class="btn" id="stWv" type="button">WAV</button><button class="btn" id="stAi" type="button"></button><button class="btn" id="stRe" type="button"></button></div>
<div class="stM"><div class="stN" id="stN"></div><div class="stS" id="stS" tabindex="0"><div id="stSp"><canvas id="stC"></canvas></div></div><div class="stW" id="stW" hidden><h3 id="stWh"></h3><progress id="stWp" max="1" value="0"></progress><p id="stWt"></p></div></div>
<div class="stF" id="stF"></div></dialog>`);
const D = $('#stD'), S = $('#stS'), C = $('#stC'), g = C.getContext('2d');
let R = null, id = null, pps = 60, big = null, raf = 0, W = null, job = 0, held = 0, want = false;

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
  wait(T('מפרק את השיר לתווים', 'Taking the song apart'), T('הכול קורה במכשיר שלך. שיר של 4 דקות לוקח בדרך כלל דקה עד כמה דקות.', 'It all happens on your device. A 4 minute song usually takes one to a few minutes.')); size();
  try { const r = await analyse(s.id, await M.source(), s.stems, force === true); if (id !== s.id || !D.open) return; R = r; wait(''); lanes(); size(); S.scrollLeft = 0; loop(); }
  catch (e) { if (id !== s.id || !D.open) return; console.warn('studio', e); wait(T('לא הצלחתי לפרק את השיר', 'I could not take the song apart'), e.code === 'download' || e.code === 'runtime' ? T('המנוע לא ירד. בדוק את האינטרנט ולחץ ״נתח שוב״.', 'The engine did not download. Check the connection and press Analyse again.') : T('לחץ ״נתח שוב״. אם זה חוזר, סגור אפליקציות אחרות ונסה שוב.', 'Press Analyse again. If it repeats, close other apps and retry.')); }
}
function texts() { $('#stX').textContent = T('סגור', 'Close'); $('#stAi').textContent = T('הפרדה מקצועית', 'Professional separation'); $('#stRe').textContent = T('נתח שוב', 'Analyse again'); $('#stZo').setAttribute('aria-label', T('הקטן את ציר הזמן', 'Zoom out')); $('#stZi').setAttribute('aria-label', T('הגדל את ציר הזמן', 'Zoom in')); S.setAttribute('aria-label', T('ציר הזמן של השיר', 'Song time line'));
  $('#stMi').title = T('תווים של כל הכלים, לפתיחה ב-Cubase ובתוכנות אחרות', 'Notes of every instrument, for Cubase and other programs'); $('#stWv').title = T('קובץ שמע לכל כלי', 'An audio file for each instrument');
  $('#stF').textContent = T('הקש על שם של כלי כדי להגדיל אותו ולראות את שמות התווים. הקש על ציר הזמן כדי לקפוץ. הזיהוי אוטומטי, ולכן ייתכנו טעויות, בעיקר בקטעים עמוסים.', 'Tap an instrument name to enlarge it and see note names. Tap the time line to jump. Detection is automatic, so expect some mistakes, mostly in busy parts.'); }

/* ---------- picture ---------- */
const list = () => R ? ORDER.filter(k => R.tr[k]) : [], hOf = k => big !== k ? LANE : k === 'drums' ? 200 : Math.max(BIG, (R.tr[k].hi - R.tr[k].lo + 1) * 12 + 8); /* tall enough to read every note name */
function lanes() {
  const mix = M.mix(), L = list(); $('#stI').textContent = [R.key, R.bpm + ' BPM', R.bars.length + ' ' + T('תיבות', 'bars')].join('  ·  ');
  $('#stN').innerHTML = `<div class="r" style="height:${RUL}px">${T('תיבה', 'Bar')}</div><div class="c" style="height:${CHO}px" id="stCh">–</div>` + L.map(k => `<div class="stT" data-tk="${k}" style="height:${hOf(k)}px;--k:${M.color(k)}"><button class="nm" type="button" data-b aria-expanded="${big === k}">${nameOf(k)}</button><div class="nw" data-w></div><div class="ms"><button type="button" data-m aria-label="${T('השתק', 'Mute')} ${nameOf(k)}">M</button><button type="button" data-s aria-label="${T('רק', 'Only')} ${nameOf(k)}">S</button></div></div>`).join(''); marks(mix);
  for (const k of L) if (k !== 'drums') { const p = R.tr[k].n.map(n => n[2]).sort((a, b) => a - b), a = p[Math.floor(p.length * .01)], b = p[Math.ceil(p.length * .99) - 1]; let lo = p.length ? a - 2 : 48, hi = p.length ? b + 2 : 72; while (hi - lo < 14) { lo--; hi++; } R.tr[k].lo = lo; R.tr[k].hi = hi; }
}
function marks() { const mix = M.mix(), solo = list().some(k => mix[k].s); for (const e of document.querySelectorAll('#stN .stT')) { const m = mix[e.dataset.tk]; e.querySelector('[data-m]').setAttribute('aria-pressed', !!m.m); e.querySelector('[data-s]').setAttribute('aria-pressed', !!m.s); e.classList.toggle('off', solo ? !m.s : !!m.m); } }
function size() { const w = Math.max(50, S.clientWidth), h = RUL + CHO + list().reduce((a, k) => a + hOf(k), 0), q = Math.min(2, devicePixelRatio || 1); C.style.width = w + 'px'; C.style.height = h + 'px'; C.width = Math.round(w * q); C.height = Math.round(h * q); $('#stSp').style.width = Math.max(w, R ? Math.ceil(R.dur * pps) : 0) + 'px'; g.setTransform(q, 0, 0, q, 0, 0); draw(); }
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
  for (const k of list()) { const H = hOf(k), t = R.tr[k], col = M.color(k), off = solo ? !mix[k].s : mix[k].m; g.strokeStyle = line; g.beginPath(); g.moveTo(0, y + .5); g.lineTo(w, y + .5); g.stroke(); g.save(); g.beginPath(); g.rect(0, y, w, H); g.clip(); g.globalAlpha = off ? .07 : .2; g.fillStyle = col; const mid = y + H / 2;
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
$('#stMi').onclick = () => { if (!R) return; try { save(midi(), fname('MIDI.mid')); M.toast(T('קובץ ה-MIDI מוכן: ערוץ לכל כלי, הקצב של השיר והאקורדים כסימונים', 'The MIDI file is ready: a track for each instrument, the song tempo, and the chords as markers')); } catch (e) { M.toast(T('לא הצלחתי ליצור את הקובץ', 'I could not create the file')); } };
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
$('#stWv').onclick = async e => { if (!R) return; const b = e.currentTarget; b.disabled = true; try { const z = await wavs(x => { b.textContent = Math.round(x * 100) + '%'; }); save(z, fname('WAV.zip')); M.toast(T('הקובץ מוכן: WAV לכל כלי, מתחילים יחד עם ה-MIDI', 'The file is ready: a WAV for each instrument, starting together with the MIDI')); } catch (er) { M.toast(T('לא הצלחתי ליצור את הקובץ', 'I could not create the file')); } b.disabled = false; b.textContent = 'WAV'; };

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
async function libUi() { const L = M.library(); box.innerHTML = `<h3>${T('הספרייה שלי', 'My library')}</h3><p class="small" style="margin:0">${T('בחר פעם אחת את כל קובצי השירים שלך. כל קובץ מחובר לשיר לפי השם שלו ונשמר במכשיר, ומאז חיפוש השיר פותח אותו עם ההקלטה והכלים, בלי להעלות שוב.', 'Choose all your song files once. Each file is connected to its song by name and kept on this device. From then on, searching for the song opens it with the recording and its instruments, with nothing to upload again.')}</p><div class="row"><button class="btn gold" type="button" id="lbA">${T('הוסף שירים', 'Add songs')}</button><input id="lbF" type="file" accept="audio/*,video/mp4,.mp3,.m4a,.wav,.flac,.ogg" multiple hidden></div><p class="small" id="lbS" role="status" style="margin:0"></p>${L.length ? `<ul class="lbR">${L.map(x => `<li><a href="#song-b-${encodeURIComponent(x.id)}" style="color:inherit;text-decoration:none"><b><bdi>${M.esc(x.title)}</bdi></b><small><bdi>${M.esc(x.artist || x.file)}</bdi></small></a><span class="small">${x.stems ? T('מוכן עם כלים', 'Ready with instruments') : T('ההקלטה מוכנה', 'Recording ready')}</span></li>`).join('')}</ul>` : ''}`;
  $('#lbA').onclick = () => $('#lbF').click(); $('#lbF').onchange = e => add([...e.target.files]); }
async function add(F) {
  if (run || !F.length) return; run = true; const all = M.songs(), done = [], bad = []; let i = 0;
  for (const f of F) { $('#lbS').textContent = T('שומר ', 'Saving ') + (++i) + ' / ' + F.length; const nm = dec(f.name).replace(/\.[^.]+$/, ''); try { const s = match(f.name, all) || M.newSong(nm.replace(/[_]+/g, ' ')); await M.attach(s.id, f); done.push(s.id); } catch (e) { bad.push(nm); } }
  run = false; await libUi(); $('#lbS').textContent = done.length + ' ' + T('שירים נשמרו', 'songs saved') + (bad.length ? '. ' + T('לא נשמרו, אולי אין מקום: ', 'Not saved, maybe there is no room: ') + bad.join(', ') : '') + '. ' + T('כשפותחים שיר בפעם הראשונה הוא מופרד לכלים לבד, ומאז הוא מוכן.', 'The first time you open a song it is separated by itself, and from then on it is ready.'); }
addEventListener('hashchange', () => { if (location.hash === '#notebook' && !run) libUi(); }); libUi();
window.MSstudio = { analyse, open, res: () => R, midi, wavs, D };
})();
