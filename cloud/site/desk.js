/* Music in Style as an app on the computer.
   In a browser or on a phone the page separates a song by itself (sep/sep.js). Installed as an app on a computer that holds the strong
   engine (a six-instrument RoFormer, folder stems-pro), the same button runs that engine instead: the page writes the song to a job folder,
   starts the program, and takes the channels back passage by passage. MSdesk.get() gives an object that talks exactly like the page's own
   worker, so playing while separating, stopping and going on later stay the same. Nothing leaves the computer. */
(() => {
  const DIRS = ['MusicInStyle/stems-pro', 'Desktop/music-in-stil/stems-pro'], PART = 1 << 22;
  const CH = ['vocals', 'guitar', 'piano', 'bass', 'drums', 'strings'];
  const M = window.MSdesk = { app: false, on: false, can: '', get, install };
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
    await find(); ui();
    return dir ? Eng() : null;
  }
  async function find() {
    try {
      win = await D.os.platform() === 'win32'; const home = await D.os.homedir();
      for (const x of DIRS) { const d = P(home, ...x.split('/')); if (await D.fs.exists(P(d, 'site_job.py')) && await D.fs.exists(P(d, 'models', 'sw_fp16.onnx'))) { dir = d; break; } }
      M.on = !!dir; M.can = dir ? 'yes' : 'none';
      if (dir) clean();
    } catch (e) { console.warn('desk', e); }
  }
  /* job folders that an interrupted run left behind; only folders this page made (jobs/j...) and only after a day */
  async function clean() {
    try { const J = P(dir, 'jobs'); if (!await D.fs.exists(J)) return;
      for (const x of await D.fs.readdir(J)) if (x.isDirectory && /^j[a-z0-9]+$/.test(x.name)) { const t = parseInt(x.name.slice(1), 36); if (Date.now() - t > 864e5) await D.fs.rm(P(J, x.name), { recursive: true, force: true }); }
    } catch (e) { }
  }

  function Eng() {
    const W = { desk: true, onmessage: null, onerror: null, postMessage, terminate }, id = 'j' + Date.now().toString(36), job = P(dir, 'jobs', id);
    let p = null, dead = false, ended = false, q = Promise.resolve(), text = '', n = 0;
    const post = m => { if (!dead && W.onmessage) W.onmessage({ data: m }); };
    const drop = () => D.fs.rm(job, { recursive: true, force: true }).catch(() => { });
    const fail = code => { if (dead || ended) return; ended = true; post({ t: 'err', code }); quit(); };
    function quit() { const x = p; p = null; if (x) Promise.resolve(x.kill('SIGTERM')).catch(() => { }).then(() => setTimeout(drop, 1500)); else drop(); }
    function terminate() { if (dead) return; dead = true; if (!ended) { ended = true; quit(); } }
    async function postMessage(m) {
      if (m.t !== 'run') return;
      try {
        const L = m.L, R = m.R, N = n = L.length, first = m.start || 0;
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
    ui(); if (M.on) try { MSst.auto && MSst.auto(); } catch (e) { }
  })();
  M.ready = ready;
})();
