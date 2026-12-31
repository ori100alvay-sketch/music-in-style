/* Music in Style: עבודה בלי אינטרנט.
   הדף והקבצים נטענים תמיד מהרשת כשיש חיבור (כך כל גרסה חדשה מגיעה מיד), והעותק השמור משמש רק כשאין חיבור.
   צלילי הכלים (snd) נשמרים בפעם הראשונה שהם נטענים, ומתעדכנים ברקע.
   רק קבצי האתר עצמו עוברים כאן. כל בקשה אחרת עוברת לרשת בלי שינוי. */
const SC=self.registration.scope,C='hk-off:'+SC;
const CORE=['index.html','app.js','app.css','songs.js','free2.js','catalog.js','i18n.js','cx.js','pshift.js','vremove.js','colab.js','desk.js','sep/pack.js','sep/notes.js','sep/notes.txt','sep/gz.js','studio.js','studio.css','show.js','show.css','phone.js','names.js','sync.js','ui.css','ux.js','simple.css'];
const N=(p,n)=>Array.from({length:n},(_,i)=>p+i+'.mp3');
const SND=[...N('snd/piano/',17),...N('snd/steel/',9),...N('snd/nylon/',9),...N('snd/bass/',9),...N('snd/strings/',13),...N('snd/voice/',7),...'cdfhkors'.split('').map(k=>'snd/drums/'+k+'.mp3'),'snd/LICENSE.md'];
const rel=u=>{if(!u.href.startsWith(SC))return null;return u.pathname.slice(new URL(SC).pathname.length)};
/* the engines and the separation code are kept the first time they are used (not on install: about 56MB before the network's own compression), so they also work offline */
const LAZY=['sep/sep.js','sep/ff.js','sep/ort.js','sep/ortj.js','sep/ort.wasm','sep/ffc.js','sep/ffc.wasm'];
const ours=r=>r===''||CORE.includes(r)||SND.includes(r)||LAZY.includes(r);
async function put(c,path){try{const r=await fetch(new URL(path,SC),{cache:'no-cache'});if(r.ok){await c.put(new URL(path,SC).href,r);return true}}catch{}return false}

self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(p=>put(c,p))).then(()=>put(c,''))).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));

self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);if(u.origin!==location.origin)return;
 const nav=q.mode==='navigate',r=rel(u);if(r===null||(!nav&&!ours(r)))return;
 if(!nav&&r.startsWith('snd/')){e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(q,{ignoreSearch:true});const net=fetch(q).then(res=>{if(res.ok)c.put(q,res.clone()).catch(()=>{});return res});if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net}));return}
 e.respondWith((async()=>{
  try{const ctl=new AbortController(),t=nav?setTimeout(()=>ctl.abort(),9000):0;const res=await fetch(q,nav?{signal:ctl.signal}:{});clearTimeout(t);
   if(res.ok&&res.type==='basic'){const cp=res.clone();e.waitUntil(caches.open(C).then(c=>Promise.all([c.put(q,cp.clone()),nav?c.put(SC,cp):null])).catch(()=>{}))}return res}
  catch(err){const c=await caches.open(C);const hit=await c.match(q,{ignoreSearch:true})||(nav?await c.match(SC)||await c.match(SC+'index.html'):null);if(hit)return hit;throw err}})());
});

async function stat(){const c=await caches.open(C),k=(await c.keys()).map(x=>rel(new URL(x.url))).filter(x=>x!==null);
 return{core:CORE.filter(p=>k.includes(p)).length,coreOf:CORE.length,snd:SND.filter(p=>p.endsWith('.mp3')&&k.includes(p)).length,sndOf:SND.filter(p=>p.endsWith('.mp3')).length}}
self.addEventListener('message',e=>{const d=e.data||{},src=e.source;const say=m=>{try{src&&src.postMessage(Object.assign({hkOff:1},m))}catch{}};
 if(d.t==='stat')e.waitUntil(stat().then(s=>say(Object.assign({t:'stat'},s))));
 if(d.t==='warm')e.waitUntil((async()=>{const c=await caches.open(C),L=[...CORE,...SND];let n=0,bad=0;if(d.page){try{const r=await fetch(d.page,{cache:'no-cache'});if(r.ok&&r.type==='basic')await c.put(SC,r)}catch{}}
  for(let i=0;i<L.length;i+=6){const ok=await Promise.all(L.slice(i,i+6).map(p=>put(c,p)));ok.forEach(x=>x?n++:bad++);say({t:'prog',n:n+bad,of:L.length})}
  const s=await stat();say(Object.assign({t:'done',bad},s))})());
});
