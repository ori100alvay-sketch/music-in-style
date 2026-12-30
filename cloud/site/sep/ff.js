/* Music in Style: פענוח גיבוי לקבצים שהדפדפן לא קורא בעצמו (למשל הקלטות וואטסאפ, Opus, סרטונים מסוימים, WAV של 24 ביט).
   רץ ב-Web Worker עם ffmpeg.wasm (@ffmpeg/core 0.12.10, חד-תהליכי). גם ה-JS (ffc.js = ffmpeg-core.js) וגם ה-wasm (ffc.wasm) הם קבצים של האתר עצמו,
   כי האתר יכול להוריד רק את הקבצים שלו. jsDelivr משמש רק גיבוי אם ffc.js לא נקרא. נטען רק כשצריך, ונשמר במטמון של הדפדפן.
   הודעה: {t:'run', buf:ArrayBuffer, sr} -> {t:'done', pcm:Float32Array interleaved stereo, sr} או {t:'err', msg} */
const CDN='https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd/';
let core=null;
async function load(cdn){if(core)return core;
 if(cdn)importScripts(cdn+'ffmpeg-core.js');else{try{importScripts('ffc.js')}catch{}if(typeof self.createFFmpegCore!=='function')importScripts(CDN+'ffmpeg-core.js')}
 importScripts('gz.js');const wasmBinary=await self.MSwasm('ffc.wasm');
 core=await self.createFFmpegCore({wasmBinary,locateFile:p=>p});return core}
self.onmessage=async e=>{const m=e.data||{};if(m.t!=='run')return;
 try{const loc=new URL(self.location.href);const c=await load(m.cdn&&/^(localhost|127\.0\.0\.1)$/.test(loc.hostname)?m.cdn:null);
  let log='';try{c.setLogger(x=>{const s=x&&x.message!=null?x.message:String(x);if(log.length<4000)log+=s+'\n'})}catch{}
  c.FS.writeFile('in',new Uint8Array(m.buf));
  const sr=m.sr|0||44100,ret=c.exec('-i','in','-vn','-ac','2','-ar',String(sr),'-f','f32le','out.raw');
  let o=null;try{o=c.FS.readFile('out.raw')}catch{}
  try{c.FS.unlink('in')}catch{}try{c.FS.unlink('out.raw')}catch{}try{c.reset&&c.reset()}catch{}
  if(!o||o.length<sr*8*0.5){const why=/Invalid data|could not find codec|Unknown format|moov atom not found|does not contain any stream/i.exec(log);postMessage({t:'err',msg:why?why[0]:'no audio (ret '+ret+')'});return}
  const pcm=new Float32Array(o.buffer,o.byteOffset,o.byteLength>>2);postMessage({t:'done',pcm,sr},[pcm.buffer])}
 catch(err){postMessage({t:'err',msg:String(err&&err.message||err).slice(0,200)})}};
