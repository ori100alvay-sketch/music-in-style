/* Music in Style as an app on the computer.
   In a browser or on a phone the page separates a song by itself (sep/sep.js). Installed as an app on a computer that holds the strong
   engine (a six-instrument RoFormer, folder stems-pro), the same button runs that engine instead: the page writes the song to a job folder,
   starts the program, and takes the channels back passage by passage. MSdesk.get() gives an object that talks exactly like the page's own
   worker, so playing while separating, stopping and going on later stay the same. Nothing leaves the computer. */
(() => {
  const DIRS = ['MusicInStyle/stems-pro', 'Desktop/music-in-stil/stems-pro'], PART = 1 << 22;
  const CH = ['vocals', 'guitar', 'piano', 'bass', 'drums', 'strings'];
  const M = window.MSdesk = { app: false, on: false, can: '', get, install, songs };
  let D = null, dir = '', win = true;
  const sep = () => win ? '\\' : '/', P = (...a) => a.join(sep());
  const en = () => document.documentElement.lang === 'en';
  const ui = () => { try { window.MSst && MSst.refresh && MSst.refresh(); } catch (e) { } paint(); };

  /* the engine, if this window may use it: null otherwise, and then the page separates by itself */
  async function get() {
    await ready;
    if (!M.app) return null;
    if (dir) return Eng();
    let s; try { s = await D.permissions.state('full-access'); if (s === 'prompt') s = (await D.permissions.request(['full-access']))['full-access']; } catch (e) { s = ''; }
    if (s !== 'granted') { M.can = s === 'denied' ? 'denied' : ''; ui(); return null; }
    await find(); ui(); box();
    return dir ? Eng() : null;
  }
  async function find() {
    try {
      win = await D.os.platform() === 'win32'; const home = await D.os.homedir();
      for (const x of DIRS) { const d = P(home, ...x.split('/')); if (await D.fs.exists(P(d, 'site_job.py')) && await D.fs.exists(P(d, 'models', 'sw_fp16.onnx'))) { dir = d; break; } }
      M.on = !!dir; M.can = dir ? 'yes' : 'none';
      if (dir) { clean(); lib(); }
    } catch (e) { console.warn('desk', e); }
  }
  /* job folders that an interrupted run left behind; only folders this page made (jobs/j...) and only after a day */
  async function clean() {
    try { const J = P(dir, 'jobs'); if (!await D.fs.exists(J)) return;
      for (const x of await D.fs.readdir(J)) if (x.isDirectory && /^j[a-z0-9]+$/.test(x.name)) { const t = parseInt(x.name.slice(1), 36); if (Date.now() - t > 864e5) await D.fs.rm(P(J, x.name), { recursive: true, force: true }); }
    } catch (e) { }
  }

  function Eng() {
    const beat = () => D.fs.writeFile(P(dir, 'library', 'pause'), '1').catch(() => { });
    let hold = 0; const free = () => { if (!hold) return; clearInterval(hold); hold = 0; D.fs.rm(P(dir, 'library', 'pause'), { force: true }).catch(() => { }); };
    const W = { desk: true, onmessage: null, onerror: null, postMessage, terminate }, id = 'j' + Date.now().toString(36), job = P(dir, 'jobs', id);
    let p = null, dead = false, ended = false, q = Promise.resolve(), text = '', n = 0;
    const post = m => { if (!dead && W.onmessage) W.onmessage({ data: m }); };
    const drop = () => { free(); return D.fs.rm(job, { recursive: true, force: true }).catch(() => { }); };
    const fail = code => { if (dead || ended) return; ended = true; post({ t: 'err', code }); quit(); };
    function quit() { const x = p; p = null; if (x) Promise.resolve(x.kill('SIGTERM')).catch(() => { }).then(() => setTimeout(drop, 1500)); else drop(); }
    function terminate() { if (dead) return; dead = true; if (!ended) { ended = true; quit(); } }
    async function postMessage(m) {
      if (m.t !== 'run') return;
      try {
        const L = m.L, R = m.R, N = n = L.length, first = m.start || 0;
        const got = await ready4(L, R); if (dead) return;
        if (got) return give(got, N, first);
        if (M.list) { beat(); hold = setInterval(beat, 60000); }
        await D.fs.mkdir(job, { recursive: true });
        const f = P(job, 'in.pcm'), k = PART >> 2;
        for (let a = 0; a < N; a += k) { if (dead) return drop();
          const z = Math.min(N, a + k), x = new Int16Array((z - a) * 2); for (let i = a, j = 0; i < z; i++) { x[j++] = L[i]; x[j++] = R[i]; }
          const b = new Uint8Array(x.buffer); await (a ? D.fs.appendFile(f, b) : D.fs.writeFile(f, b)); post({ t: 'p', x: .02 + .1 * z / N }); }
        if (dead) return drop();
        p = D.childProcess.spawn(P(dir, '.venv', win ? 'Scripts' : 'bin', win ? 'python.exe' : 'python'), ['-u', P(dir, 'site_job.py'), job, String(first)], { cwd: dir, env: { PYTHONUTF8: '1' } });
        p.stdout.on('data', c => { text += c; let i; while ((i = text.indexOf('\n')) >= 0) { const l = text.slice(0, i).trim(); text = text.slice(i + 1); if (l) line(l.split(' ')); } });
        p.stderr.on('data', c => console.warn('engine', String(c).slice(0, 400)));
        p.on('error', e => { console.warn('engine', e); fail('error'); });
        p.on('exit', () => { const x = text.trim(); text = ''; if (x) line(x.split(' ')); q = q.then(() => fail('error')); });
      } catch (e) { console.warn('desk', e); fail('error'); }
    }
    /* a song of the songs folder: its instruments are ready, passage by passage */
    async function give(d, N, first) {
      for (let a = first; a < N; a += BLK) { const m = Math.min(BLK, N - a), u = await D.fs.readFile(P(d, 'b' + Math.floor(a / BLK) + '.pcm'));
        if (dead) return; if (u.byteLength !== m * 24) throw Error('block');
        post({ t: 'blk', s: CH.map((c, i) => new Int16Array(u.slice(i * m * 4, (i + 1) * m * 4).buffer)) }); post({ t: 'p', x: .05 + .94 * (a + m) / N }); }
      ended = true; post({ t: 'done', ch: CH });
    }
    function line(a) {
      if (dead || ended) return;
      if (a[0] === 'M') post({ t: 'p', x: .2 });
      else if (a[0] === 'G') { post({ t: 'ep', ep: 'desk' }); post({ t: 'p', x: .295 }); }
      else if (a[0] === 'B') q = q.then(async () => {
        if (dead || ended) return;
        const f = P(job, 'b' + (+a[1]) + '.pcm'), m = +a[2], u = await D.fs.readFile(f);
        if (u.byteLength !== m * 24) throw Error('block');
        const s = CH.map((c, i) => new Int16Array(u.slice(i * m * 4, (i + 1) * m * 4).buffer));
        post({ t: 'blk', s }); post({ t: 'p', x: .3 + .69 * a[3] / a[4] }); D.fs.rm(f, { force: true }).catch(() => { });
      }).catch(e => { console.warn('desk', e); fail('error'); });
      else if (a[0] === 'D') q = q.then(() => { if (dead || ended) return; ended = true; post({ t: 'done', ch: CH }); setTimeout(drop, 1500); p = null; });
      else if (a[0] === 'E') { console.warn('engine', a.join(' ')); q = q.then(() => fail('error')); }
    }
    return W;
  }

  /* ---------- the songs folder ----------
     Every song put in it is prepared by library.py while the app is open: instruments, chords, words. Here: the list, and opening a song. */
  const BLK = 88200, ESC = x => String(x == null ? '' : x).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), T = (h, e) => en() ? e : h;
  M.list = null; let W2 = null, tries = 0, home = '', sdir = '', opening = '';
  const norm = x => String(x || '').toLowerCase().replace(/[^a-z0-9א-ת]/g, '');
  const sigOf = (L, R) => { let a = 2166136261, b = 5381; const n = L.length, s = Math.max(1, Math.floor(n / 20000)); for (let i = 0; i < n; i += s) { a = Math.imul(a ^ (L[i] & 65535), 16777619); b = (Math.imul(b, 33) + (R[i] & 65535)) | 0; } return n + ':' + (a >>> 0).toString(36) + ':' + (b >>> 0).toString(36); };
  async function ready4(L, R) { if (!M.list) return ''; /* by the song itself: a browser decodes loud samples one step away from the file, so the mark alone can miss */ const g = sigOf(L, R), x = M.list.find(q => (q.sig === g || 'npc' + q.k === M.song && q.n === L.length) && /^(chords|words|done)$/.test(q.step)); return x ? P(dir, 'library', x.k) : ''; }
  const jr = async (f, d) => { try { return JSON.parse(await D.fs.readFile(f, 'utf8')); } catch (e) { return d; } };
  async function lib() {
    if (W2 || !await D.fs.exists(P(dir, 'library.py')).catch(() => false)) return;
    home = await D.os.homedir(); sdir = P(home, 'Desktop', 'Music in Style Songs'); document.documentElement.classList.add('pclib');
    let t = ''; const p = W2 = D.childProcess.spawn(P(dir, '.venv', win ? 'Scripts' : 'bin', win ? 'python.exe' : 'python'), ['-u', P(dir, 'library.py')], { cwd: dir, env: { PYTHONUTF8: '1' } });
    p.stdout.on('data', c => { t += c; let i; while ((i = t.indexOf('\n')) >= 0) { const l = t.slice(0, i).trim(); t = t.slice(i + 1); if (l.startsWith('S ')) try { M.list = JSON.parse(l.slice(2)); box(); near(); for (const q of M.list) if (q.v > 1) MSst.pcSee(q.k, q.v); } catch (e) { } } });
    p.stderr.on('data', c => console.warn('songs', String(c).slice(0, 400)));
    const over = () => { if (W2 !== p) return; W2 = null; if (tries++ < 3) setTimeout(lib, 10000 * tries); }; p.on('exit', over); p.on('error', over);
  }
  const STEP = q => q.err === 'disk' ? T('אין מספיק מקום פנוי במחשב', 'Not enough free disk space') : q.step === 'done' ? (q.q != null ? T('מוכן, משתפר ', 'Ready, improving ') + Math.round(100 * q.q) + '%' : q.v > 1 ? T('מוכן, איכות מלאה', 'Ready, full quality') : T('מוכן', 'Ready')) : q.step === 'bad' ? T('הקובץ לא נפתח', 'The file could not be read') : q.step === 'wait' ? T('בתור', 'In line') : (q.step === 'chords' ? T('מזהה אקורדים', 'Finding the chords') : q.step === 'words' ? T('כותב את המילים', 'Writing the words') : T('מפריד לכלים', 'Separating')) + ' ' + Math.round(100 * (q.p || 0)) + '%';
  function box() {
    let B = document.getElementById('pcB'); const H = document.querySelector('#home>.hero'); if (!M.app || !H) return;
    if (!B) { B = document.createElement('div'); B.id = 'pcB'; B.className = 'wrap'; H.after(B); B.addEventListener('click', click); }
    const L = M.list, ask = !M.on && M.can !== 'none', n = (L || []).filter(q => q.step === 'done').length;
    const h = `<div class="pcH"><h2>${T('השירים מהמחשב', 'Songs from this computer')}</h2>${L && L.length ? `<span class="small">${T(`${n} מוכנים מתוך ${L.length}`, `${n} of ${L.length} ready`)}</span>` : ''}</div>` +
      (ask ? `<p class="small">${T('כדי להפריד שירים מהמחשב, האפליקציה צריכה אישור גישה.', 'To separate songs from the computer, the app needs your permission.')}</p><button class="btn gold" data-pc="ask">${T('אשר גישה', 'Allow access')}</button>` :
        `<p class="small">${T('שים שירים בתיקייה. כל שיר יופרד לכלים ויקבל אקורדים ומילים לבד, כל עוד האפליקציה פתוחה. כשאין שירים בתור, הצליל של השירים המוכנים ממשיך להשתפר.', 'Put songs in the folder. Each one is separated and gets chords and words by itself, while the app is open. When no song waits, the sound of the ready songs keeps improving.')}</p><div class="row"><button class="btn gold" data-pc="dir">${T('פתח את תיקיית השירים', 'Open the songs folder')}</button><button class="btn" data-pc="find">${T('הוסף מהמוזיקה וההורדות', 'Add from Music and Downloads')}</button></div>`) +
      (L && L.length ? `<ul class="pcL">${L.map(q => `<li class="${q.step}"><button data-pk="${ESC(q.k)}"${opening === q.k ? ' aria-busy="true"' : ''}><b>${ESC(q.title)}</b><span>${ESC(q.artist)}</span><i>${opening === q.k ? T('פותח…', 'Opening…') : STEP(q)}</i></button></li>`).join('')}</ul>` : '');
    if (B.dataset.h !== h) { const f = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.pk : ''; B.dataset.h = h; B.innerHTML = h; if (f) { const b = B.querySelector(`[data-pk="${f}"]`); if (b) b.focus({ preventScroll: true }); } }
  }
  async function click(e) {
    const b = e.target.closest('button'); if (!b) return;
    try {
      if (b.dataset.pc === 'ask') { await get(); return box(); }
      if (b.dataset.pc === 'dir') return void await D.shell.openPath(sdir);
      if (b.dataset.pc === 'find') return void await pick();
      if (b.dataset.pk) await open(b.dataset.pk);
    } catch (x) { console.warn('songs', x); MSst.toast(T('זה לא הצליח. נסה שוב', 'That did not work. Try again')); }
  }
  async function open(k) {
    const q = (M.list || []).find(x => x.k === k); if (!q || opening) return;
    if (q.step === 'bad') return MSst.toast(T('הקובץ לא נפתח. נסה קובץ MP3 או WAV אחר של השיר', 'The file could not be read. Try another MP3 or WAV of the song'));
    const d = P(dir, 'library', k);
    if (q.step !== 'done') { await D.fs.writeFile(P(dir, 'library', 'next.json'), JSON.stringify(k)); return MSst.toast(T('השיר עבר לראש התור', 'The song moved to the front of the line')); }
    if (MSst.pcHas(k)) return MSst.pcGo(k);
    opening = k; box();
    try {
      const sh = await jr(P(d, 'sheet.json'), null), A = []; for (let i = 0; await D.fs.exists(P(d, 'song.' + i)); i++) A.push(await D.fs.readFile(P(d, 'song.' + i)));
      if (!A.length) throw Error('song');
      await MSst.pcAdd(k, q.v || 1, sh || { title: q.title, artist: q.artist, key: 'Am', bpm: 90, meter: '4/4', text: '', a: [] }, new File(A, (q.artist ? q.artist + ' - ' : '') + q.title + '.flac', { type: 'audio/flac' }));
    } finally { opening = ''; box(); }
  }
  /* songs that are already on the computer: Music, Downloads and the desktop, one folder deep */
  async function pick() {
    const F = [], AU = /\.(mp3|wav|m4a|flac|ogg|aac|wma|aiff?)$/i;
    const look = async (d, n) => { let L; try { L = await D.fs.readdir(d); } catch (e) { return; } for (const x of L) { if (F.length >= 400) return; const f = P(d, x.name); if (x.isFile && AU.test(x.name)) { let s; try { s = await D.fs.stat(f); } catch (e) { continue; } if (s.size > 4e5) F.push({ f, name: x.name, t: s.mtimeMs }); } else if (n && x.isDirectory && !/^\.|^Music in Style Songs$|^music-in-stil$/i.test(x.name)) await look(f, n - 1); } };
    for (const [d, n] of [['Downloads', 0], ['Music', 1], ['Desktop', 0]]) await look(P(home, d), n);
    F.sort((a, b) => b.t - a.t); const ex = new Set(await jr(P(dir, 'library', 'extra.json'), []));
    let G = document.getElementById('pcD'); if (!G) { G = document.createElement('dialog'); G.id = 'pcD'; document.body.append(G);
      G.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.x) return G.close(); const f = G.F[+b.dataset.i]; if (!f || b.disabled) return; b.disabled = true; b.textContent = T('נוסף', 'Added'); G.ex.add(f.f); await D.fs.writeFile(P(dir, 'library', 'extra.json'), JSON.stringify([...G.ex])); }); }
    G.F = F; G.ex = ex;
    G.innerHTML = `<h3>${T('שירים שנמצאו במחשב', 'Songs found on this computer')}</h3>${F.length ? `<ul class="pcF">${F.map((x, i) => `<li><span>${ESC(x.name.replace(/\.[^.]+$/, ''))}</span><button class="btn" data-i="${i}"${ex.has(x.f) ? ' disabled' : ''}>${ex.has(x.f) ? T('נוסף', 'Added') : T('הוסף', 'Add')}</button></li>`).join('')}</ul>` : `<p>${T('לא מצאתי שירים בתיקיות מוזיקה, הורדות ושולחן העבודה.', 'No songs in Music, Downloads or the desktop.')}</p>`}<button class="btn gold" data-x="1">${T('סיום', 'Done')}</button>`;
    G.showModal();
  }
  /* a song page without a recording, when that song is ready here: one button opens it */
  function near() {
    const C = document.getElementById('oC'); if (!C || !M.list) return; let b = document.getElementById('dkM'); if (!b) { b = document.createElement('button'); b.id = 'dkM'; b.type = 'button'; b.className = 'btn gold'; b.onclick = () => open(b.dataset.pk).catch(e => console.warn('songs', e)); C.append(b); }
    const t = norm(MSst.state().title), q = t.length > 1 && M.list.find(x => x.step === 'done' && norm(x.title) === t); b.hidden = !q; if (q) { b.dataset.pk = q.k; b.textContent = T('השיר הזה כבר מוכן מהמחשב. פתח אותו', 'This song is ready from the computer. Open it'); }
  }
  addEventListener('hashchange', () => setTimeout(near, 300));
  /* 31.12: a songs folder that stays. In the computer app, every song file put in Music in Style/songs (in the home folder) is connected
     by itself to its song by name (studio.js), each time the app opens, so nothing has to be attached by hand. ask: may ask for access.
     Gives { dir, files: [names], read(name) → File } or null outside the app or without access. Only reads; never changes the files. */
  const AUD = /\.(mp3|m4a|aac|wav|flac|ogg|opus|mp4|webm)$/i, TY = { mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav', flac: 'audio/flac', ogg: 'audio/ogg', opus: 'audio/ogg', mp4: 'video/mp4', webm: 'audio/webm' };
  async function songs(ask) {
    await ready; if (!M.app) return null;
    let s; try { s = await D.permissions.state('full-access'); if (s === 'prompt' && ask) s = (await D.permissions.request(['full-access']))['full-access']; } catch (e) { s = ''; }
    if (s !== 'granted') return null;
    /* with the full engine on this computer, library.py prepares the songs of this folder too: one list, no doubles */
    if (dir && await D.fs.exists(P(dir, 'library.py')).catch(() => false)) return null;
    try {
      win = await D.os.platform() === 'win32'; const d = P(await D.os.homedir(), 'MusicInStyle', 'songs');
      if (!await D.fs.exists(d)) await D.fs.mkdir(d, { recursive: true });
      const files = [];
      for (const x of await D.fs.readdir(d)) { const nm = typeof x === 'string' ? x : x && x.name, dr = x && typeof x === 'object' && (typeof x.isDirectory === 'function' ? x.isDirectory() : x.isDirectory); if (nm && !dr && AUD.test(nm) && nm[0] !== '.') files.push(nm); }
      files.sort((a, b) => a.localeCompare(b));
      return { dir: d, files, read: async nm => { const u = await D.fs.readFile(P(d, nm)); return new File([u], nm, { type: TY[(nm.match(/\.([a-z0-9]+)$/i) || [0, ''])[1].toLowerCase()] || '' }); } };
    } catch (e) { console.warn('desk songs', e); return null; }
  }

  /* the app's icon, drawn from the logo */
  function icon() {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#0b0d0c'; g.beginPath(); g.roundRect(0, 0, 256, 256, 56); g.fill();
    const s = g.createLinearGradient(40, 40, 210, 210); s.addColorStop(0, '#fff'); s.addColorStop(.3, '#bcbcbc'); s.addColorStop(.55, '#6a6a6a'); s.addColorStop(.78, '#e5e5e5'); s.addColorStop(1, '#999');
    g.translate(26, 26); g.scale(.85, .85); g.strokeStyle = g.fillStyle = s; g.lineWidth = 19; g.lineJoin = g.lineCap = 'round';
    g.stroke(new Path2D('M43 177V42L120 112 197 42V176')); g.stroke(new Path2D('M197 176c0 16-13 29-29 29')); g.beginPath(); g.arc(43, 183, 22, 0, 7); g.fill();
    return c.toDataURL('image/png');
  }

  /* outside the app, on a computer whose Claude app can install it: one button */
  function install() { const I = D && D.install; if (!I) return; (M.can === 'installed' && I.open ? I.open() : I.request()).then(s => { if (s === 'installed') { M.can = 'installed'; paint(); } }, e => console.warn('install', e)); }
  function paint() {
    const B = document.getElementById('dkI'); if (!B) return;
    const t = M.app ? '' : M.can === 'installed' ? (en() ? 'Open the computer app: the cleanest separation' : 'פתח את אפליקציית המחשב: ההפרדה הכי נקייה') : M.can === 'available' ? (en() ? 'Install on this computer: the cleanest separation' : 'התקן במחשב הזה: ההפרדה הכי נקייה') : '';
    B.hidden = !t; if (t) B.textContent = t;
    const A = document.getElementById('msDesk'); if (A) { A.hidden = !t; if (t) A.textContent = t; }
  }
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#dkI,#msDesk')) { e.preventDefault(); install(); } });

  const ready = (async () => {
    let i = 0; while (!(window.claude && typeof window.claude.use === 'function') && i++ < 20) await new Promise(r => setTimeout(r, 250));
    if (!window.claude || !window.claude.use) return;
    try { D = await window.claude.use('desktop'); } catch (e) { }
    if (!D) return;
    if (D.fs && D.childProcess && D.permissions) {
      M.app = true; document.documentElement.classList.add('inapp');
      try { D.app.dock.setIcon(icon()).catch(() => { }); } catch (e) { }
      try { if (await D.permissions.state('full-access') === 'granted') await find(); } catch (e) { }
    } else if (D.install) try { M.can = await D.install.state(); } catch (e) { }
    ui(); box(); if (M.on) try { MSst.auto && MSst.auto(); } catch (e) { }
  })();
  M.ready = ready;
})();
