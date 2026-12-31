/* Music in Style: simple mode (31.12.2026).
   On by default. The screens show the main actions; the rest folds away or waits in the More menu.
   One switch in the More menu ("Show all the tools") brings everything back. No feature is removed.
   Looks and layout only: it calls no app function and changes no saved data except its own switch (hk.simple). */
(() => {
  const K = 'hk.simple', root = document.documentElement;
  let on = true;
  try { if (JSON.parse(localStorage.getItem(K)) === false) on = false; } catch (e) {}
  root.classList.toggle('simple', on);
  const en = () => root.lang === 'en';
  const label = () => {
    const a = document.getElementById('msSimple');
    if (a) a.textContent = on ? (en() ? 'Show all the tools' : 'הצג את כל הכלים') : (en() ? 'Simple mode' : 'מצב פשוט');
  };
  const set = (v) => {
    on = v; root.classList.toggle('simple', v);
    try { localStorage.setItem(K, JSON.stringify(v)); } catch (e) {}
    label();
    const t = document.getElementById('toast');
    if (t && t.firstChild) {
      t.firstChild.textContent = v ? (en() ? 'Simple mode: only the main actions are on screen' : 'מצב פשוט: רק הפעולות העיקריות על המסך')
        : (en() ? 'All the tools are on screen' : 'כל הכלים על המסך');
      t.hidden = false; clearTimeout(set.tm); set.tm = setTimeout(() => { t.hidden = true; }, 2600);
    }
  };

  /* the switch, in the More menu, just above the language link */
  function addSwitch() {
    const m = document.querySelector('#mo>div');
    if (!m || document.getElementById('msSimple')) return;
    const a = document.createElement('a');
    a.href = '#'; a.id = 'msSimple'; a.setAttribute('role', 'button');
    a.addEventListener('click', (e) => {
      e.preventDefault(); set(!on);
      const d = document.getElementById('mo'); if (d) d.open = false;
    });
    m.insertBefore(a, m.querySelector('[data-lang]'));
    label();
  }

  /* Tools: each tool folds to its title, like a settings list. Tap the title to open it. */
  function fold() {
    for (const b of document.querySelectorAll('#tools>.box')) {
      if (b.dataset.acc) continue;
      const h = b.querySelector(':scope>h3,:scope>h2');
      if (!h) continue;
      b.dataset.acc = '1'; b.classList.add('acc'); h.classList.add('accH');
      h.setAttribute('role', 'button'); h.tabIndex = 0; h.setAttribute('aria-expanded', 'false');
      const t = () => { const o = b.classList.toggle('open'); h.setAttribute('aria-expanded', String(o)); };
      h.addEventListener('click', t);
      h.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t(); } });
    }
  }
  /* whatever the app scrolls to inside a folded tool (a link, a jump button, a "go to" from elsewhere) opens that tool first */
  const open = (el) => {
    const b = el && el.closest && el.closest('.box.acc');
    if (b && !b.classList.contains('open')) {
      b.classList.add('open');
      const h = b.querySelector('.accH'); if (h) h.setAttribute('aria-expanded', 'true');
    }
  };
  for (const P of [Element.prototype, window.HTMLElement && HTMLElement.prototype]) {
    if (!P || !Object.prototype.hasOwnProperty.call(P, 'scrollIntoView')) continue;
    const si = P.scrollIntoView;
    P.scrollIntoView = function (...a) { open(this); return typeof si === 'function' ? si.apply(this, a) : undefined; };
  }
  document.addEventListener('focusin', (e) => { if (!e.target.classList || !e.target.classList.contains('accH')) open(e.target); }, true);

  const go = () => { addSwitch(); fold(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ['lang'] });
  window.MSsimple = { get on() { return on; }, set };
})();
