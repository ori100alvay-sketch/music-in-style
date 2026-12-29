/* Music in Style: the song page on a phone. The song itself comes first: one row of buttons that slides, a small player, and everything else one tap away */
(() => {
'use strict';
const $ = s => document.querySelector(s), S = $('#song'), M = window.MSst, md = $('#md'), tabs = $('#tabs'), tr = $('#trM'); if (!S || !md || !tabs || !tr) return;
const T = (he, e) => document.body.classList.contains('en') ? e : he, mq = matchMedia('(max-width:640px)'), row = document.createElement('div'); row.id = 'mbRow';
const at = document.createElement('button'); at.type = 'button'; at.className = 'btn'; at.id = 'mbAtt'; at.onclick = () => $('#oCb').click();
const lb = document.createElement('span'); lb.id = 'mbLab'; tr.append(lb);
const home = ['bS', 'gmOp'].map(i => document.getElementById(i)).filter(Boolean).map(e => [e, e.parentNode, e.nextSibling]), th = [tabs.parentNode, tabs.nextSibling];
/* on a phone the stage, show and view buttons share one sliding row; on a wide screen they go back to where they were */
function place() { if (mq.matches) { if (!row.isConnected) { md.after(row); row.append($('#bS'), at, tabs); const g = $('#gmOp'); if (g) $('#bS').after(g); } } else if (row.isConnected) { for (const [e, p, n] of [...home].reverse()) p.insertBefore(e, n && n.parentNode === p ? n : null); th[0].insertBefore(tabs, th[1] && th[1].parentNode === th[0] ? th[1] : null); at.remove(); row.remove(); } }
const set = (e, s) => { if (e.textContent !== s) e.textContent = s; };
const ui = () => { set(at, T('צרף הקלטה', 'Attach recording')); at.hidden = !S.classList.contains('norec'); set(lb, S.classList.contains('trm') ? T('סולם, מהירות וגודל טקסט', 'Key, speed and text size') : T('הקטן', 'Smaller')); };
place(); mq.addEventListener('change', place); new MutationObserver(ui).observe(S, { attributes: true, attributeFilter: ['class'] }); const was = M && M.onUi; if (M) M.onUi = () => { if (was) was(); ui(); }; ui();
})();
