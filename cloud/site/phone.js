/* Music in Style: the song page on a phone. The song itself comes first: one row of buttons that slides, a small player, and everything else one tap away */
(() => {
'use strict';
const $ = s => document.querySelector(s), S = $('#song'), M = window.MSst, md = $('#md'), tabs = $('#tabs'), tr = $('#trM'); if (!S || !md || !tabs || !tr) return;
const T = (he, e) => document.body.classList.contains('en') ? e : he, mq = matchMedia('(max-width:640px)'), row = document.createElement('div'); row.id = 'mbRow';
const at = document.createElement('button'); at.type = 'button'; at.className = 'btn'; at.id = 'mbAtt'; at.onclick = () => $('#oCb').click();
const lb = document.createElement('span'); lb.id = 'mbLab'; tr.append(lb);
const home = ['bS', 'gmOp'].map(i => document.getElementById(i)).filter(Boolean).map(e => [e, e.parentNode, e.nextSibling]), th = [tabs.parentNode, tabs.nextSibling];
/* on a phone the stage, show and view buttons share one sliding row; on a wide screen they go back to where they were */
let place = function () { if (mq.matches) { if (!row.isConnected) { md.after(row); row.append($('#bS'), at, tabs); const g = $('#gmOp'); if (g) $('#bS').after(g); } } else if (row.isConnected) { for (const [e, p, n] of [...home].reverse()) p.insertBefore(e, n && n.parentNode === p ? n : null); th[0].insertBefore(tabs, th[1] && th[1].parentNode === th[0] ? th[1] : null); at.remove(); row.remove(); } };
const set = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const ui = () => { set(at, T('צרף הקלטה', 'Attach recording')); at.hidden = !S.classList.contains('norec'); set(lb, S.classList.contains('trm') ? T('סולם, מהירות וגודל טקסט', 'Key, speed and text size') : T('הקטן', 'Smaller')); edge(); };
/* 30.12: the sliding row hides its last buttons past the edge of the screen (in English "Mixer" was fully outside it at 390px, with nothing to show it was there). Now the edge that has more buttons behind it fades, so the player sees the row slides */
const mo = document.createElement('button'); mo.type = 'button'; mo.className = 'btn nc'; mo.id = 'mbMo'; mo.hidden = true; mo.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
mo.onclick = () => { const d = document.documentElement.dir === 'ltr' ? 1 : -1; row.scrollBy({ left: d * Math.max(120, row.clientWidth * .7), behavior: 'smooth' }); };
const edge = () => { if (!row.isConnected) return; if (mo.previousSibling !== row) row.after(mo); const sh = row.parentNode; if (sh && getComputedStyle(sh).position === 'static') sh.style.position = 'relative'; mo.setAttribute('aria-label', T('עוד כפתורים', 'More buttons')); const max = row.scrollWidth - row.clientWidth, pos = Math.abs(row.scrollLeft), more = max > 2 && pos < max - 2; row.classList.toggle('mS', max > 2 && pos > 2); row.classList.toggle('mE', more); if (mo.hidden === more) mo.hidden = !more; if (more) { const rtl = document.documentElement.dir !== 'ltr'; mo.style.top = (row.offsetTop + (row.offsetHeight - 44) / 2) + 'px'; mo.style.left = (rtl ? row.offsetLeft + 6 : row.offsetLeft + row.clientWidth - 50) + 'px'; } };
row.addEventListener('scroll', edge, { passive: true }); addEventListener('resize', edge); S.addEventListener('transitionend', edge); try { new ResizeObserver(edge).observe(row); new ResizeObserver(edge).observe(tabs); } catch (e) {}
const place0 = place; place = () => { place0(); if (!row.isConnected) mo.remove(); edge(); };
place(); mq.addEventListener('change', place); new MutationObserver(ui).observe(S, { attributes: true, attributeFilter: ['class'] }); const was = M && M.onUi; if (M) M.onUi = () => { if (was) was(); ui(); }; ui();
})();
