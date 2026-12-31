/* Music in Style: "הפרדה הכי נקייה (חינם)". The page can't reach outside servers, so the clean separation runs in a free Google Colab
   notebook (colab/separate.ipynb in the GitHub repo), and its ZIP of channels comes back here through this sheet: the ZIP goes to the song's own
   file input (#recF), which already reads a ZIP of channels. If the phone is still separating the same song, that separation is stopped first. */
(() => {
  const $ = id => document.getElementById(id), btn = $('recCo'), D = $('coD'), F = $('coF'), M = $('coM');
  if (!btn || !D || !F) return;
  const say = t => { if (M) M.textContent = t || ''; };
  btn.addEventListener('click', e => { e.preventDefault(); say(''); try { D.showModal(); } catch (x) { D.setAttribute('open', ''); } });
  $('coQ') && ($('coQ').onclick = () => D.close());
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const busy = () => { try { return !!(window.MSst && window.MSst.state().busy); } catch (e) { return false; } };
  F.addEventListener('change', async () => {
    const fs = [...(F.files || [])]; F.value = '';
    if (!fs.length) return;
    const z = fs.find(f => /\.zip$/i.test(f.name) || /zip/i.test(f.type));
    if (!z) { say('זה לא קובץ ZIP. בחר את הקובץ שמסתיים ב-stems.zip'); return; }
    const r = $('recF');
    if (!r) { say('לא מצאתי את השיר. פתח את השיר ונסה שוב'); return; }
    if (busy()) {
      say('עוצר את ההפרדה שרצה בטלפון…');
      try { window.MSsepStop && window.MSsepStop(); } catch (e) { }
      for (let i = 0; i < 40 && busy(); i++) await wait(250);
      if (busy()) { say('הטלפון עוד מפריד את השיר. נסה שוב בעוד רגע'); return; }
    }
    let dt; try { dt = new DataTransfer(); dt.items.add(z); r.files = dt.files; } catch (e) { say('הדפדפן הזה לא העביר את הקובץ. בחר אותו ב״בחר את קובץ השיר״ של השיר'); return; }
    D.close();
    r.dispatchEvent(new Event('change', { bubbles: true }));
  });
})();
