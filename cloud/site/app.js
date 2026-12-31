/* Music in Style: the app itself. */
{try{if(JSON.parse(localStorage.getItem('hk.lang'))==='en'&&window.MS_I18N){MS_I18N.start();const l=document.querySelector('[data-lang]');if(l)l.textContent='עברית'}}catch(e){}
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let onSave=null;const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('hk.'+k))??d}catch{return d}},save=(k,v)=>{let o=null,ch=true;try{if(k==='mix'&&mxG)v=mxG;const j=JSON.stringify(v);o=localStorage.getItem('hk.'+k);ch=o!==j;localStorage.setItem('hk.'+k,j)}catch{}if(ch&&onSave)onSave(k,o===null)};
const HORNO={Bb:2,Eb:9,F:7},HORNS=[['','C','כלי בדו, בלי העתקה'],['Bb','B♭','כלי ב-B♭: חצוצרה, קלרינט, סקסופון טנור וסופרן'],['Eb','E♭','כלי ב-E♭: סקסופון אלט ובריטון'],['F','F','כלי ב-F: קרן יער']];var horn=load('horn','');if(!HORNO[horn])horn='';

let tt;const toast=(m,undo)=>{const t=$('#toast');t.textContent=m;if(undo){const b=document.createElement('button');b.textContent='בטל';b.onclick=()=>{undo();t.hidden=true};t.append(b)}t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,6000)};

/* ---------- songs: original demo lyrics ---------- */
const DEMO=[
{id:'light',title:'אור בחלון',key:'Am',bpm:84,style:'ballad',level:'קל',text:`פתיחה:
[Am][F][C][G]
בית:
[Am]יש אור בחלון [F]והרחוב כבר ישן
[C]אני סופר צעדים [G]עד הבית הלבן
[Am]גיטרה ישנה [F]נשענת על קיר
[C]ומישהו לוחש לי [G]תתחיל את השיר
פזמון:
[F]אז תנגן לי עוד [G]פעם אחת
[C]עד שהלילה [Am]נרגע לאט
[F]תשאיר לי מקום [G]באמצע הקול
[Am]אני כבר מגיע [Am]אני כבר יכול`},
{id:'roof',title:'קיץ על הגג',key:'G',bpm:116,style:'pop',level:'קל',text:`פתיחה:
[G][D][Em][C]
בית:
[G]כביסה על החבל [D]ורוח מהים
[Em]רדיו של השכן [C]מעיר את כולם
[G]שתי כוסות על המעקה [D]ושמש בצד
[Em]מי שעולה לפה [C]לא יורד לבד
פזמון:
[C]קיץ על הגג [D]והעיר מתחתינו
[G]כל מה שחיפשנו [Em]עולה אלינו
[C]קיץ על הגג [D]תגביר עוד קצת
[G]היום הזה [G]עוד לא נרדם`},
{id:'train',title:'רכבת אחרונה',key:'Dm',bpm:104,style:'rock',level:'בינוני',text:`פתיחה:
[Dm][Bb][F][C]
בית:
[Dm]רציף מספר שתיים [Bb]שעון שלא זז
[F]תיק על הכתף [C]ולב שנחפז
[Dm]כתבתי לך פתק [Bb]קיפלתי לשניים
[Gm]והרוח לקחה אותו [A7]ישר לשמיים
פזמון:
[Bb]רכבת אחרונה [C]אל תסגרי דלת
[F]יש לי עוד מילה [Dm]שלא נאמרת
[Bb]רכבת אחרונה [C]תני לי דקה
[Gm]אני בדרך [A7]אלייך חזרה`},
{id:'morning',title:'שיר לבוקר',key:'D',bpm:92,style:'bossa',level:'מתקדם',text:`פתיחה:
[Dmaj7][Bm7][Em7][A7]
בית:
[Dmaj7]קפה ראשון [Bm7]אור על השולחן
[Em7]העיתון מחכה [A7]הוא לא ממהר לכאן
[Dmaj7]את שרה בשקט [Bm7]שיר בלי מילים
[Em7]וכל הבניין [A7]מקשיב מבפנים
פזמון:
[Gmaj7]בוקר טוב לעולם [A7]שעוד לא התלבש
[F#m7]בוקר טוב לרחוב [Bm7]שנולד מחדש
[Em7]תני לי יד [A7]ונצא מהבית
[Dmaj7]היום הזה [Dmaj7]פתוח כמו זית`},
{id:'neon',title:'עיר בלי שינה',key:'Em',bpm:124,style:'pop',level:'קל',text:`פתיחה:
[Em][C][G][D]
בית:
[Em]חלונות דולקים [C]בקומה עשרים
[G]מישהו רוקד שם [D]בין הכיסאות הריקים
[Em]הכביש מתחתיי [C]נוצץ כמו נהר
[G]ואף אחד כאן [D]לא חושב על מחר
פזמון:
[C]עיר בלי שינה [D]קחי אותי הלאה
[Em]תדליקי עוד אור [G]תגבירי ת׳לילה
[C]עיר בלי שינה [D]אל תספרי
[Em]שראית אותי [Em]רץ אחרייך`},
{id:'sea',title:'מכתב מהים',key:'C',bpm:72,style:'ballad',level:'קל',text:`פתיחה:
[C][G][Am][F]
בית:
[C]כתבתי מכתב [G]על גב של צדף
[Am]בלי שם ובלי תאריך [F]רק גל שנאסף
[C]אם תמצא אותו [G]בסוף הקיץ
[Am]תדע שחיכיתי [F]כאן על הרציף
פזמון:
[F]הים מחזיר [G]כל מה שנתת
[C]לאט לאט [Am]בלי לבקש
[F]הים זוכר [G]גם אם שכחת
[C]כל גל הוא [C]התחלה מחדש`},
{id:'dust',title:'דרך עפר',key:'Am',bpm:98,style:'rock',level:'בינוני',text:`פתיחה:
[Am][G][F][E7]
בית:
[Am]ג׳יפ בלי גג [G]ומפה קרועה
[F]השמש מקדימה [E7]ואין אף הודעה
[Am]אבק על השפתיים [G]מלח על היד
[F]מי שיוצא לדרך [E7]לא חוזר אותו אחד
פזמון:
[Am]תן לי דרך עפר [F]תן לי שמיים
[C]תן לי שיר אחד [G]על שני גלגליים
[Am]אין לי כתובת [F]אין לי שעון
[G]רק מנוע פתוח [E7]וקצת ביטחון`},
{id:'blue',title:'לילה כחול',key:'Em',bpm:84,style:'bossa',level:'מתקדם',text:`פתיחה:
[Am7][D7][Gmaj7][Cmaj7]
בית:
[Am7]הקרח נמס בכוס [D7]והפסנתר מחכה
[Gmaj7]הברמן מכיר אותי [Cmaj7]לא שואל מה קורה
[F#m7b5]מישהי צוחקת שם [B7]ליד החלון
[Em7]והלילה נהיה [Em7]כחול ונכון
פזמון:
[Am7]אל תדליקו אור [D7]תשאירו ככה
[Gmaj7]שיר אחד נמוך [Cmaj7]מספיק לי ככה
[F#m7b5]עוד סיבוב קטן [B7]של התקליט
[Em7]ואני הולך [Em7]או שאולי לא`}];
const STN={ballad:'בלדה',pop:'פופ',rock:'רוק',bossa:'בוסה נובה'};
let notes=load('notes',[{id:'n1',title:'סקיצה לדוגמה',key:'C',bpm:96,style:'pop',text:'בית:\n[C]עוד לא מצאתי [G]איך להתחיל\n[Am]אז אני רק [F]מנגן בשביל\nפזמון:\n[F]זה יבוא [G]זה יבוא\n[C]כמו גל [C]אל החוף'}]);
/* hk.fx = personal chord fixes, a layer over the original: {songId:{tokenIndex:{f:'original',t:'fixed'}}} */ const FX=(()=>{const v=load('fx',{});return v&&typeof v==='object'?v:{}})();
let lists=load('lists',[{id:'l1',name:'חזרה לדוגמה',items:['roof','light','train']}]);
const TMP={};let all,find;

/* ---------- theory ---------- */
const PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11},SH='C C# D D# E F F# G G# A A# B'.split(' '),FL='C Db D Eb E F Gb G Ab A Bb B'.split(' ');
const pcOf=n=>(PC[n[0]]+(n[1]==='#'?1:n[1]==='b'?-1:0)+12)%12;
const Q={'':[0,4,7],m:[0,3,7],7:[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11],sus4:[0,5,7],sus2:[0,2,7],dim:[0,3,6],aug:[0,4,8],add9:[0,4,7,14],6:[0,4,7,9],m7b5:[0,3,6,10]};
const CR=/^([A-G][#b]?)(maj7|m7b5|m7|m|7|sus4|sus2|dim|aug|add9|6)?(?:\/([A-G][#b]?))?$/;
const parse=c=>{const m=CR.exec((c||'').trim());return m&&{r:pcOf(m[1]),q:m[2]||'',b:m[3]?pcOf(m[3]):null}};
/* chord tokens in song text, counted the way build() counts bars: [Am G] = two tokens when every part is a chord, otherwise one */
const fxWalk=(text,fn)=>{let k=0;return text.replace(/\[([^\]]*)\]/g,(all,inner)=>{const p=inner.trim().split(/\s+/),n=p.length;if(n>1&&n<5&&p.every(x=>parse(x))){const o=p.map((x,q)=>fn(x,k+q));k+=n;return'['+o.join(' ')+']'}const o=fn(inner,k);k++;return'['+o+']'})};
/* community chord fixes (תיקון קהילתי): approved fixes from the shared db (cfok), applied under the player's own layer (hk.fx). In memory only, no new key */
var CMF={};const cfId=id=>String(id==null?'':id).replace(/[^\w-]/g,'_').slice(0,80);
const fxA=s=>{if(!s||!s.text)return s;const F=FX[s.id]||{},C=(s.c!=='N'&&CMF[cfId(s.id)])||{};if(!Object.keys(F).length&&!Object.keys(C).length)return s;const hit=new Set(),hc=new Set();const text=fxWalk(s.text,(x,k)=>{const e=F[k];if(e&&e.f===x.trim()&&parse(e.t)){hit.add(k);return e.t}const c=C[k];if(c&&c.f===x.trim()&&parse(c.t)){hc.add(k);return c.t}return x});return hit.size||hc.size?{...s,text,fxk:hit,fck:hc}:s};
const keyOf=k=>({r:pcOf(k),min:/m$/.test(k)}),isFlat=(r,min)=>(min?[2,7,0,5,10]:[5,10,3,8,1]).includes(r);
const nm=(c,tr,fl,easy)=>{if(!c)return'';const N=fl?FL:SH,q=easy?(/^(m|m7|dim|m7b5)$/.test(c.q)?'m':''):c.q;return N[(c.r+tr+120)%12]+q+(c.b!=null&&!easy?'/'+N[(c.b+tr+120)%12]:'')};
const OPEN={C:'x32010',D:'xx0232',E:'022100',G:'320003',A:'x02220',Am:'x02210',Em:'022000',Dm:'xx0231',E7:'020100',A7:'x02020',D7:'xx0212',G7:'320001',C7:'x32310',B7:'x21202',Em7:'022030',Am7:'x02010',Dm7:'xx0211',Cmaj7:'x32000',Dmaj7:'xx0222',Gmaj7:'320002',Amaj7:'x02120',Fmaj7:'xx3210',Dsus4:'xx0233',Asus4:'x02230',Asus2:'x02200',Dsus2:'xx0230'};
const GE=e=>{const x=null;return{'':[e,e+2,e+2,e+1,e,e],m:[e,e+2,e+2,e,e,e],7:[e,e+2,e,e+1,e,e],m7:[e,e+2,e,e,e,e],maj7:[e,x,e+1,e+1,e,x],sus4:[e,e+2,e+2,e+2,e,e]}},GA=a=>{const x=null;return{'':[x,a,a+2,a+2,a+2,a],m:[x,a,a+2,a+2,a+1,a],7:[x,a,a+2,a,a+2,a],m7:[x,a,a+2,a,a+1,a],maj7:[x,a,a+2,a+1,a+2,a],sus4:[x,a,a+2,a+2,a+3,a],sus2:[x,a,a+2,a+2,a,a],dim:[x,a,a+1,a+2,a+1,x],aug:[x,a,a+3,a+2,a+2,a+1],add9:[x,a,a+2,a+4,a+2,a],6:[x,a,a+2,a+2,a+2,a+2],m7b5:[x,a,a+1,a,a+1,x]}};
const shape0=c=>{const n=nm({...c,b:null},0,false,false);if(OPEN[n])return[...OPEN[n]].map(v=>v==='x'?null:+v);const e=(c.r-4+12)%12,a=(c.r-9+12)%12,E=GE(e),A=GA(a);
 return E[c.q]&&e<=a?E[c.q]:A[c.q]};
/* more ways to play a guitar chord: open position, barre in the E and A shapes, and the D shape on four strings. The player's pick per chord name is kept in hk.shp (frets as base-36 characters, x = muted) and used everywhere shape() is used: diagrams, tab, strum */
const DSH={'':[0,2,3,2],m:[0,2,3,1],7:[0,2,1,2],m7:[0,2,1,1],maj7:[0,2,2,2],sus4:[0,2,3,3],sus2:[0,2,3,0]};
let SHP=load('shp',{});
const shKey=c=>nm({...c,b:null},0,false,false),sStr=s=>s.map(v=>v==null?'x':v.toString(36)).join(''),sDec=k=>typeof k==='string'&&k.length===6?[...k].map(v=>v==='x'?null:parseInt(v,36)):null;
/* צורות נוספות לאורך הצוואר: חיפוש של כל האצבועים שאפשר לנגן (עד ארבע אצבעות, ברה נחשב לאצבע אחת, טווח של ארבעה שריגים, הבס הוא שורש האקורד, מיתרים מושתקים רק בצד הבס או המיתר הדק), ובחירה של הטובים בכל מיקום. משלים את הצורות הקבועות (פתוח, E, A, D) בצורות C ו-G ובצורות על ארבעה מיתרים */
const gVc=c=>{const iv=[...new Set((Q[c.q]||Q['']).map(i=>i%12))],pcs=iv.map(i=>(c.r+i)%12),o5=iv.length>=4&&iv.includes(7)&&c.q!=='m7b5'?(c.r+7)%12:-1,need=pcs.filter(p=>p!==o5),okP=new Set(pcs),best={};
 const ev=(s,p)=>{let k=0;while(k<6&&s[k]==null)k++;const snd=6-k-(s[5]==null?1:0);if(snd<4||k>2)return;for(let i=k;i<5;i++)if(s[i]==null)return;if((TUNE[k]+s[k])%12!==c.r)return;const got=new Set();s.forEach((f,i)=>{if(f!=null)got.add((TUNE[i]+f)%12)});if(!need.every(x=>got.has(x)))return;
  const fr=[];s.forEach((f,i)=>{if(f>0)fr.push([f,i])});if(!fr.length)return;let mn=99,mx=0;for(const[f]of fr){if(f<mn)mn=f;if(f>mx)mx=f}if(mx-mn>3||(p>0&&mn!==p))return;if(s.includes(0)&&mx>3)return;if(s[5]==null&&(snd<5||mx-mn>2))return;
  const am=fr.filter(x=>x[0]===mn).map(x=>x[1]);let fg=fr.length,br=false;if(am.length>=2&&s.slice(am[0],am[am.length-1]+1).every(v=>v!=null&&v>=mn)){br=true;fg=fr.length-am.length+1}if(fg>4)return;
  const sc=snd*3-fg*.6-(mx-mn)*(mn<5?1:.6)-(br?(am[0]===k?-.4:1.6):0)-(s[5]==null?2.5:0)-mn*.05,key=s.includes(0)?0:mn;if(!best[key]||best[key].sc<sc)best[key]={s:s.slice(),sc,mn:key}};
 for(let p=0;p<=12;p++){const lo=Math.max(1,p),O=TUNE.map(t=>{const a=[null];if(p<=3&&okP.has(t%12))a.push(0);for(let f=lo;f<=p+3;f++)if(okP.has((t+f)%12))a.push(f);return a}),cur=[];const rec=i=>{if(i===6)return ev(cur,p);for(const f of O[i]){cur[i]=f;rec(i+1)}};rec(0)}
 const L=Object.values(best).sort((a,b)=>b.sc-a.sc),pick=[];for(const v of L){if(pick.length>=6)break;if(!pick.some(x=>Math.abs(x.mn-v.mn)<2))pick.push(v)}return pick.map(x=>x.s)};
const shapes=c=>{const o=[],seen=new Set(),n=shKey(c),add=(s,t)=>{if(!s||s.length!==6||s.some(v=>v!=null&&!(v>=0&&v<=15))||s.filter(v=>v!=null).length<3)return;const k=sStr(s);if(seen.has(k))return;seen.add(k);const f=s.filter(v=>v),lo=f.length?Math.min(...f):0;o.push({s,t:s.includes(0)&&Math.max(...f,0)<=4?'o':t,k,lo})};
 if(OPEN[n])add([...OPEN[n]].map(v=>v==='x'?null:+v),'o');const e=(c.r-4+12)%12,a=(c.r-9+12)%12,d=(c.r-2+12)%12;add(GE(e)[c.q],'E');add(GA(a)[c.q],'A');if(DSH[c.q])add([null,null,...DSH[c.q].map(v=>v+d)],'D');
 if(e<3)add(GE(e+12)[c.q],'E');if(a<3)add(GA(a+12)[c.q],'A');
 const k0=sStr(shape0(c));if(!seen.has(k0))add(shape0(c),'');{const P0=o.map(x=>x.lo);for(const v of gVc(c)){if(o.length>=8)break;const z=v.filter(f=>f),lo=z.length?Math.min(...z):0;if(P0.some(p=>Math.abs(p-lo)<2))continue;P0.push(lo);add(v,v.filter(f=>f!=null).length===4?'4':'v')}}o.sort((p,q)=>p.lo-q.lo);o.forEach(x=>x.d=x.k===k0);return o.filter(x=>x.lo<=12)};
const shape=c=>{const p=SHP[shKey(c)],s=p&&sDec(p);return s||shape0(c)};
const shName=x=>x.t==='o'?'מיקום פתוח':x.t==='E'?'ברה, צורת E':x.t==='A'?'ברה, צורת A':x.t==='D'?'ארבעה מיתרים, צורת D':x.t==='4'?'ארבעה מיתרים':x.t==='v'?'צורה נוספת':'אצבוע';
const TUNE=[40,45,50,55,59,64];
const lefty=()=>{try{return PF.lefty}catch{return false}};
const gtr=c=>gtrS(shape(c)),gtrS=s0=>{const s=lefty()?[...s0].reverse():s0,f=s.filter(v=>v),mn=Math.min(...f,99),mx=Math.max(...f,0),b=mx<=4?1:mn;let o='';for(let i=0;i<6;i++){const x=22+i*16;o+=`<path d="M${x} 22V94" stroke="#5d5c64"/>`;o+=s[i]==null?`<text x="${x}" y="15" font-size="13" text-anchor="middle" fill="#a5a3aa">×</text>`:s[i]===0?`<circle cx="${x}" cy="11" r="4" fill="none" stroke="#a5a3aa"/>`:`<circle cx="${x}" cy="${22+(s[i]-b+.5)*18}" r="6.5" fill="#f5f4f2"/>`}
 {const ix=s.map((v,i)=>v===mn&&mn>0?i:-1).filter(i=>i>=0);if(ix.length>=2){const i0=ix[0],i1=ix[ix.length-1];if(s.slice(i0,i1+1).every(v=>v!=null&&v>=mn)&&i1-i0>=2)o+=`<rect x="${22+i0*16-6.5}" y="${22+(mn-b+.5)*18-6.5}" width="${(i1-i0)*16+13}" height="13" rx="6.5" fill="#f5f4f2"/>`}}for(let i=0;i<5;i++)o+=`<path d="M22 ${22+i*18}H102" stroke="#5d5c64" stroke-width="${i===0&&b===1?4:1}"/>`;return`<svg viewBox="0 0 124 102" role="img" aria-label="אקורד גיטרה">${o}${b>1?`<text x="14" y="36" font-size="13" text-anchor="end" fill="#f5f4f2">${b}</text>`:''}</svg>`};
/* ---------- ukulele (GCEA, high g): common fingerings by name, anything else is searched for ---------- */
const UT=[67,60,64,69],UO={C:'0003',D:'2220',E:'4442',F:'2010',G:'0232',A:'2100',B:'4322',Bb:'3211',Eb:'0331',Ab:'5343',Db:'1114',Gb:'3121',Cm:'0333',Dm:'2210',Em:'0432',Fm:'1013',Gm:'0231',Am:'2000',Bm:'4222',Bbm:'3111',Gbm:'2120',Dbm:'1104',Abm:'4342',C7:'0001',D7:'2223',E7:'1202',F7:'2313',G7:'0212',A7:'0100',B7:'2322',Bb7:'1211',Am7:'0000',Dm7:'2213',Em7:'0202',Gm7:'0211',Bm7:'2222',Cmaj7:'0002',Dmaj7:'2224',Fmaj7:'2413',Gmaj7:'0222',Amaj7:'1100',Csus4:'0013',Dsus4:'0230',Esus4:'4452',Fsus4:'3011',Gsus4:'0233',Asus4:'2200',Dsus2:'2200',Asus2:'2452',Csus2:'0233',Gsus2:'0230'},UC={};
const ukS=c=>{const id=c.r+'_'+c.q;if(UC[id])return UC[id];const n=UO[nm({r:c.r,q:c.q,b:null},0,true)];if(n)return UC[id]=[...n].map(Number);
 const pcs=Q[c.q].map(i=>(c.r+i)%12),O=UT.map(m=>{const a=[];for(let f=0;f<12;f++)if(pcs.includes((m+f)%12))a.push(f);return a});let best=null,bs=1e9;
 for(const a of O[0])for(const b of O[1])for(const d of O[2])for(const e of O[3]){const s=[a,b,d,e],p=s.filter(v=>v),mn=p.length?Math.min(...p):0,mx=Math.max(...s);if(mx-mn>3||new Set(s.map((f,i)=>(UT[i]+f)%12)).size<pcs.length)continue;const bar=!s.includes(0)&&s.filter(v=>v===mn).length>1,fg=bar?1+s.filter(v=>v>mn).length:p.length,v=mx*1.5+fg+(mx-mn)*1.5+(s.includes(0)&&mx>4?5:0);if(v<bs){bs=v;best=s}}
 return UC[id]=best};
/* 4-course fretted instruments. Mandolin GDAE (like a violin) and Greek bouzouki CFAD. Shapes are searched like the ukulele's: every chord tone, a reach of up to four frets, low on the neck, root on the lowest course when possible; a 4-note chord may drop its fifth. */
const F4T={mand:[55,62,69,76],bzk:[48,53,57,62]},F4N={uke:'אוקולילי',mand:'מנדולינה',bzk:'בוזוקי'},F4L={uke:'אקורד אוקולילי',mand:'אקורד מנדולינה',bzk:'אקורד בוזוקי'},F4C={};
const f4S=(c,k)=>{if(k==='uke')return ukS(c);const T=F4T[k],id=k+c.r+'_'+c.q;if(F4C[id])return F4C[id];const I=Q[c.q]||Q[''],all=I.map(i=>(c.r+i)%12),O=T.map(m=>{const a=[];for(let f=0;f<10;f++)if(all.includes((m+f)%12))a.push(f);return a});
 for(const need of[all,all.filter((x,j)=>I[j]!==7)]){let best=null,bs=1e9;for(const a of O[0])for(const b of O[1])for(const d of O[2])for(const e of O[3]){const s=[a,b,d,e],p=s.filter(v=>v),mn=p.length?Math.min(...p):0,mx=Math.max(...s);if(mx-mn>3)continue;const got=new Set(s.map((f,i)=>(T[i]+f)%12));if(!need.every(x=>got.has(x)))continue;const bar=!s.includes(0)&&s.filter(v=>v===mn).length>1,fg=bar?1+s.filter(v=>v>mn).length:p.length,v=mx*1.5+fg+(mx-mn)*1.5+(s.includes(0)&&mx>4?5:0)+((T[0]+a)%12!==c.r?1.5:0);if(v<bs){bs=v;best=s}}if(best)return F4C[id]=best}
 return F4C[id]=[0,0,0,0]};
const f4=(c,k)=>{const s0=f4S(c,k),s=lefty()?[...s0].reverse():s0,f=s.filter(v=>v),mn=Math.min(...f,99),mx=Math.max(...f,0),b=mx<=4?1:mn;let o='';for(let i=0;i<4;i++){const x=32+i*20;o+=`<path d="M${x} 22V94" stroke="#5d5c64"/>`+(s[i]===0?`<circle cx="${x}" cy="11" r="4" fill="none" stroke="#a5a3aa"/>`:`<circle cx="${x}" cy="${22+(s[i]-b+.5)*18}" r="6.5" fill="#f5f4f2"/>`)}
 for(let i=0;i<5;i++)o+=`<path d="M32 ${22+i*18}H92" stroke="#5d5c64" stroke-width="${i===0&&b===1?4:1}"/>`;return`<svg viewBox="0 0 124 102" role="img" aria-label="${F4L[k]}">${o}${b>1?`<text x="22" y="36" font-size="13" text-anchor="end" fill="#f5f4f2">${b}</text>`:''}</svg>`};
const uke=c=>f4(c,'uke');
const dg=c=>dInst==='piano'?pno(c):F4N[dInst]?f4(c,dInst):gtr(c),NXI={guitar:['uke','הצג לאוקולילי'],uke:['mand','הצג למנדולינה'],mand:['bzk','הצג לבוזוקי'],bzk:['piano','הצג לפסנתר'],piano:['guitar','הצג לגיטרה']};
const pno=c=>{const on=new Set(Q[c.q].map(i=>(c.r+i)%12));let w=0,a='',b='';for(let m=0;m<12;m++){const k=[1,3,6,8,10].includes(m),h=on.has(m);if(k)b+=`<rect x="${w*17-5}" y="4" width="10" height="46" rx="2" fill="${h?'#a9cbff':'#050506'}"/>`;else{a+=`<rect x="${w*17+1}" y="4" width="16" height="74" rx="2" fill="${h?'#a9cbff':'#4a4952'}"/>`;w++}}return`<svg viewBox="0 0 121 84" role="img" aria-label="אקורד פסנתר">${a}${b}</svg>`};

/* ---------- meter ----------
   [bar length in quarter notes, count step, counts in a bar]. In 6/8 a song's bpm counts dotted quarters (two in a bar).
   One bracket is one bar. [Am G] puts two chords in the same bar (up to four). */
const MT={'4/4':[4,1,4],'3/4':[3,1,3],'6/8':[3,.5,6]},mOf=s=>s&&MT[s.meter]?s.meter:'4/4',qpm=s=>s.bpm*(mOf(s)==='6/8'?1.5:1);
const SPL={'4/4':{1:[4],2:[2,2],3:[2,1,1],4:[1,1,1,1]},'3/4':{1:[3],2:[2,1],3:[1,1,1],4:[1,1,.5,.5]},'6/8':{1:[3],2:[1.5,1.5],3:[1.5,1,.5],4:[1,.5,1,.5]}};

/* ---------- catalogue ---------- */
const hsh=t=>{let h=5381;for(const c of t)h=(h*33^c.codePointAt(0))>>>0;return'k'+h.toString(36)};
const chs=t=>[...new Set([...t.matchAll(/\[([^\]]+)\]/g)].flatMap(m=>m[1].trim().split(/\s+/)).filter(parse))];
const lvl=t=>{const n=chs(t).filter(c=>!OPEN[nm({...parse(c),b:null},0,false)]).length;return n===0?'קל':n<3?'בינוני':'מתקדם'};
const CATS=(window.CAT||'').trim().split('\n').filter(Boolean).map(l=>{const[c,title,artist,key,bpm,style,body,meter]=l.split('|');const text=body.split(';').map(p=>{const[h,b]=p.split(':');return h.trim()+':\n'+b.split('/').map(x=>x.trim().split(/\s+/).map(y=>'['+y+']').join('')).join('\n')}).join('\n');return{id:hsh(title+artist),c,title,artist,key,bpm:+bpm,style,meter:(meter||'').trim()||'4/4',text,x:1,prot:1,level:lvl(text)}});
const FREES=(window.FREE||[]).map(f=>({...f,x:1,free:1,level:lvl(f.text)})),WAITS=(window.WAIT||'').split('\n').filter(Boolean).map(l=>{const[title,artist]=l.split('|');return{title,artist}});
DEMO.forEach(d=>{d.c='D';d.artist='שיר מקורי של Music in Style'});const BASE=[...CATS.filter(s=>s.c==='I'),...FREES.filter(s=>s.c==='I'),...CATS.filter(s=>s.c==='W'),...FREES.filter(s=>s.c==='W'),...DEMO];
let IMP=load('cat',[]),plays=load('plays',{}),recent=load('recent',[]);
/* A licensed song database can be imported later from the profile page as JSON: an array (or {songs:[...]}) of
   {id,title,artist,c:'I'|'W',key,bpm,style:'ballad'|'pop'|'rock'|'bossa',meter:'4/4'|'3/4'|'6/8',text:'[C]lyrics with [G]chords',rights,plays,added:'YYYY-MM-DD'} */
const normCat=a=>(Array.isArray(a)?a:a&&Array.isArray(a.songs)?a.songs:[]).filter(x=>x&&typeof x.title==='string'&&typeof x.text==='string'&&x.title.trim()&&/\[[^\]]+\]/.test(x.text)).slice(0,5000).map((x,i)=>{const text=x.text.slice(0,20000);return{id:'lic'+i+'-'+String(x.id??'').replace(/[^\w-]/g,'').slice(0,32),c:x.c==='W'||x.origin==='us'?'W':'I',title:x.title.trim().slice(0,120),artist:String(x.artist||'').slice(0,80),key:/^[A-G][#b]?m?$/.test(x.key)?x.key:'C',bpm:Math.max(40,Math.min(220,+x.bpm||90)),style:['ballad','pop','rock','bossa'].includes(x.style)?x.style:'pop',meter:MT[x.meter]?x.meter:'4/4',text,lic:1,rights:String(x.rights||'').slice(0,240),plays:Math.max(0,+x.plays||0),added:/^\d{4}-\d\d-\d\d$/.test(x.added)?x.added:'',level:lvl(text)}});
let seenT=load('seenT',{}),mrec=load('mrec',[]);const stamp=id=>{seenT[id]=Date.now();const k=Object.keys(seenT);if(k.length>80)k.sort((a,b)=>seenT[a]-seenT[b]).slice(0,k.length-80).forEach(x=>delete seenT[x]);save('seenT',seenT)},seenM=id=>{mrec=[id,...mrec.filter(x=>x!==id)].slice(0,30);save('mrec',mrec);stamp(id)};
const rec=id=>{if(TMP[id])return;stamp(id);recent=[id,...recent.filter(x=>x!==id)].slice(0,12);save('recent',recent)},pop=s=>(s.plays||0)+(plays[s.id]||0);
all=()=>[...BASE,...IMP,...notes.map(n=>({...n,c:'N',level:'שלי',artist:n.artist||'מהמחברת שלי',x:n.x}))];find=id=>fxA(TMP[id]||withWords(all().find(s=>s.id===id)));

/* ---------- song compiler ---------- */
/* ---------- סגנון הלהקה (hk.grv, לכל שיר): הנגן בוחר איך הלהקה מלווה את השיר. שלושת הסגנונות החדשים רק ב-4/4 ---------- */
/* תחושת הקצב (hk.swg, לכל שיר): ישר או סווינג. השמיניות שבין הפעמות זזות קדימה, ככה שכל פעמה מתחלקת ארוך-קצר. רק ב-4/4 וב-3/4, כי 6/8 כבר מתחלק לשלוש. התיבות והאקורדים לא זזים */
var SWN=['ישר','סווינג קל','סווינג','סווינג כבד'],SWV=[.5,.58,.667,.75],SWT=['הלהקה מנגנת עכשיו ישר','הלהקה מנגנת עכשיו בסווינג קל','הלהקה מנגנת עכשיו בסווינג','הלהקה מנגנת עכשיו בסווינג כבד'];
function swMap(){if(!swMap.m){let m=null;try{m=JSON.parse(localStorage.getItem('hk.swg'))}catch{}swMap.m=m&&typeof m==='object'&&!Array.isArray(m)?m:{}}return swMap.m}
function swOf(s){if(!s||mOf(s)==='6/8')return 0;const v=swMap()[s.id]|0;return v>0&&v<4?SWV[v]:0}
function swW(b,sw){const n=Math.floor(b+1e-6),f=b-n;return n+(f<.5?f*2*sw:sw+(f-.5)*2*(1-sw))}
function swUi(){const s=P.song;if(!s)return;const g=$('#more .swg');if(!g)return;g.hidden=mOf(s)==='6/8';const v=swMap()[s.id]|0;$$('#more [data-sw]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.sw===v))}
function swSet(k){const s=P.song;if(!s||mOf(s)==='6/8')return;k=Math.max(0,Math.min(3,k|0));const M=swMap(),was=M[s.id]|0;if(k)M[s.id]=k;else delete M[s.id];save('swg',M);if(k===was){swUi();return}rebuild();swUi();toast(SWT[k],()=>swSet(was))}
window.MSsw={set:k=>swSet(k),state:()=>({v:swMap()[P.song&&P.song.id]|0,sw:swOf(P.song),fr:[...new Set(P.b.ev.filter(e=>e.s==='drums'||e.s==='bass').map(e=>+(e.b%1).toFixed(3)))].sort()})};
var GVN={ballad:'בלדה',pop:'פופ',rock:'רוק',bossa:'בוסה נובה',reggae:'רגאיי',mzr:'מזרחי',country:'קאנטרי'},GV4=['reggae','mzr','country'];
var grvM=load('grv',{});if(!grvM||typeof grvM!=='object'||Array.isArray(grvM))grvM={};
function styOf(s){const v=s&&grvM[s.id];if(v&&GVN[v]&&(mOf(s)==='4/4'||!GV4.includes(v)))return v;return s&&s.style||'pop'}
const STY={
 ballad:{g:'PIMAMIMA',k:'x.......x.......',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.',p:[[0,2],[2,2]],b:[[0,0,2.5],[3,7,1]]},
 pop:{g:'D-DU-UDU',k:'x.....x.x.......',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.',p:[[0,1.5],[1.5,1.5],[3,1]],b:[[0,0,1],[1.5,0,.5],[2,0,1],[3,7,1]]},
 rock:{g:'DDDUDDDU',k:'x.x.....x.x.....',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.',p:[[0,4]],b:[[0,0,.5],[.5,0,.5],[1,0,.5],[1.5,0,.5],[2,0,.5],[2.5,0,.5],[3,7,.5],[3.5,0,.5]]},
 bossa:{g:'D--D--D-',k:'x..xx..xx..xx..x',s:'...x..x...x..x..',h:'xxxxxxxxxxxxxxxx',p:[[0,1],[1.5,1],[3,1]],b:[[0,0,1.5],[1.5,7,.5],[2,7,1.5],[3.5,0,.5]]},
 reggae:{g:'-D-D-D-D',k:'........x.......',s:'........x.......',h:'..x...x...x...x.',p:[[.5,.3],[1.5,.3],[2.5,.3],[3.5,.3]],b:[[0,0,1.5],[2,7,1],[3.5,0,.5]]},
 mzr:{g:'DUDUD-DU',k:'x.......x.......',s:'..x...x.....x...',h:'x.x.x.x.x.x.x.x.',p:[[0,.5],[.5,.5],[1.5,.5],[2,1],[3,1]],b:[[0,0,.5],[.5,0,.5],[1.5,7,.5],[2,0,1],[3,7,.5],[3.5,0,.5]]},
 country:{g:'P-DUP-DU',k:'x.......x.......',s:'....x.......x...',h:'xxxxxxxxxxxxxxxx',p:[[1,.5],[3,.5]],b:[[0,0,1],[1,7,1],[2,0,1],[3,7,1]]}};
const STM={'4/4':STY,'3/4':{
 ballad:{g:'PIMAMI',k:'x...........',s:'....x...x...',h:'x.x.x.x.x.x.',p:[[0,3]],b:[[0,0,1.9],[2,7,.9]]},
 pop:{g:'D-DUDU',k:'x...........',s:'....x...x...',h:'x...x.x.x.x.',p:[[0,1],[1,.9],[2,.9]],b:[[0,0,1.9],[2,7,.9]]},
 rock:{g:'DDDUDU',k:'x.....x.....',s:'........x...',h:'x.x.x.x.x.x.',p:[[0,3]],b:[[0,0,.5],[.5,0,.5],[1,0,.5],[1.5,0,.5],[2,7,.5],[2.5,0,.5]]},
 bossa:{g:'D--D--',k:'x.....x.....',s:'....x.....x.',h:'x.x.x.x.x.x.',p:[[0,1],[1.5,1]],b:[[0,0,1.5],[1.5,7,1.4]]}},'6/8':{
 ballad:{g:'PIMAMI',k:'x...........',s:'......x.....',h:'x.x.x.x.x.x.',p:[[0,1.5],[1.5,1.5]],b:[[0,0,1.4],[1.5,0,1],[2.5,7,.5]]},
 pop:{g:'D-UD-U',k:'x.........x.',s:'......x.....',h:'x.x.x.x.x.x.',p:[[0,1.5],[1.5,1.4]],b:[[0,0,1.4],[1.5,0,1],[2.5,7,.5]]},
 rock:{g:'DDUDDU',k:'x...x.....x.',s:'......x.....',h:'x.x.x.x.x.x.',p:[[0,3]],b:[[0,0,1],[1,0,.5],[1.5,0,1],[2.5,7,.5]]},
 bossa:{g:'D-DD-U',k:'x.....x.....',s:'....x.....x.',h:'x.x.x.x.x.x.',p:[[0,1],[1.5,1]],b:[[0,0,1.4],[1.5,7,1.4]]}}};
const rnd=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return()=>(h=(h*1103515245+12345)>>>0,(h>>>16)/65536)};
/* ---------- live band: turns the fixed one-bar pattern into an arrangement ----------
   Louder choruses and softer intros, fills before a new part, ghost notes, open hats, a ride in rock choruses,
   piano and strings that move to the nearest voicing, bass notes that lead into the next chord, and a real ending.
   Event flag z: 1 = only when no loop is on, 2 = only inside a loop (the ending is not played in a loop). Same song, same result. */
let live2=load('band',true);
const secLv=n=>/פזמון|chorus|refrain/i.test(n)?1.12:/פתיחה|intro/i.test(n)?.78:/מעבר|bridge/i.test(n)?.96:/סיום|outro/i.test(n)?.92:/בית|verse/i.test(n)?.82:.96;
/* closest inversion to the previous chord: every rotation of the notes, inside [lo,hi] */
const voice=(pcs,prev,lo,hi)=>{const mid=(lo+hi)/2,P=[...new Set(pcs)].sort((a,b)=>a-b);let best=null,bs=1e9;for(let k=0;k<P.length;k++)for(let o=lo-12;o<=hi;o+=12){let m=o+((P[k]-o)%12+12)%12;const v=[m];for(let j=1;j<P.length;j++){m+=((P[(k+j)%P.length]-m)%12+12)%12;v.push(m)}if(v[0]<lo||v.at(-1)>hi)continue;
 const c=Math.abs(v.reduce((a,x)=>a+x,0)/v.length-mid)*.35+(prev?v.reduce((a,x)=>a+Math.min(...prev.map(y=>Math.abs(x-y))),0)+prev.reduce((a,y)=>a+Math.min(...v.map(x=>Math.abs(x-y))),0)*.5:0);if(c<bs){bs=c;best=v}}return best||P.map(x=>lo+((x-lo)%12+12)%12)};
function arrange({ev,mi,bars,lines,BL,M,style,scale,loops}){
 const N=mi.length;if(!N)return;const secs=[],of=[],seen={};mi.forEach((i0,m)=>{const L=lines[bars[i0].line],f=L&&L.n===1&&L.b0===i0;if(!secs.length||f){const n=L?.sec||'';seen[n]=(seen[n]||0)+1;secs.push({n,a:m,k:seen[n],ch:/פזמון|chorus|refrain/i.test(n)})}of.push(secs.length-1)});
 const lv=secs.map(s=>Math.min(1.18,secLv(s.n)+(s.k>1?.04:0))),kit=style==='pop'||style==='rock',near=(a,b)=>Math.abs(a-b)<1e-6,by=mi.map(()=>[]);for(const e of ev)by[Math.min(N-1,Math.floor(e.b/BL+1e-6))].push(e);const add=[],drop=new Set(),dr=(b,x,v,z)=>add.push({b,s:'drums',x,v,...(z?{z}:{})});
 /* piano and strings: one voicing per chord, each the closest to the one before */
 const vo={piano:[53,72],strings:[58,77]};for(const k in vo){let prev=null;const [lo,hi]=vo[k];bars.forEach(B=>{const pcs=k==='strings'?B.pcs.slice(0,3):B.pcs,v=voice(pcs,prev,lo,hi);prev=v;B['v_'+k]=v});let cur='',i=0;const E=ev.filter(e=>e.s===k).sort((a,b)=>a.b-b.b);for(const e of E){const at=e.b;let q=bars.length-1;while(q>0&&bars[q].at>at+1e-6)q--;const key=q+'_'+at;if(key!==cur){cur=key;i=0}const v=bars[q]['v_'+k];if(i<v.length)e.m=v[i++];else drop.add(e)}}
 for(let m=0;m<N;m++){const s=of[m],S=secs[s],at=m*BL,E=by[m],end=m===N-1,turn=m+1<N&&of[m+1]!==s&&m>S.a,sl=bars.slice(mi[m],mi[m+1]??bars.length),odd=(m-S.a)%2===1,last4=(m-S.a)%4===3;
  /* the last bar of a part climbs toward the level of the next one */
  const l0=lv[s],l1=turn?lv[s+1]:l0;
  for(const e of E){const x=(e.b-at)/BL,g=l0+(l1-l0)*x*x*.7,beat1=near(e.b,at),on=near((e.b-at)%(M==='6/8'?1.5:1),0);if(e.s==='click'||e.s==='vocals')continue;e.v*=e.s==='strings'?g*g*g:e.s==='bass'?(1+g)/2:g;if(e.s==='guitar')e.v*=beat1?1.06:on?1:.9;if(e.s==='piano'&&!beat1)e.v*=.88}
  /* drums */
  if(kit){const H=E.filter(e=>e.x==='h');
   if(style==='rock'&&S.ch&&M==='4/4')H.forEach(e=>{e.x='d';e.v*=1.25});
   else if(last4&&!turn&&!end&&H.length){const e=H.at(-1);if(near(e.b,at+BL-.5)){e.x='o';e.v=.3*l0}}
   if(M==='4/4'&&odd&&!turn&&!end){dr(at+1.75,'s',.09*l0);dr(at+2.25,'s',.07*l0)}
   if(turn){const f=M==='4/4'?at+3:M==='6/8'?at+1.5:at+2,hot=lv[s+1]>l0,T=M==='6/8'?[[0,.34],[.5,.42],[1,.6]]:hot?[[0,.42],[.25,.3],[.5,.46],[.75,.64]]:[[0,.5],[.5,.4],[.75,.5]];
    for(const e of E)if(e.s==='drums'&&e.b>=f-1e-6&&e.x!=='k')drop.add(e);T.forEach(([o,v])=>dr(f+o,'s',v*l0))}}
  else if(style==='ballad'&&turn&&secs[s+1].ch){const f=at+BL-.5;for(const e of E)if(e.s==='drums'&&e.b>=f-1e-6)drop.add(e);dr(f,'s',.2);dr(f+.25,'s',.3)}
  /* bass: the last half beat leads by a step of the scale into the next root */
  const nx=bars[mi[m+1]],B0=sl.at(-1);if(nx&&style!=='ballad'&&sl.length===1&&M!=='6/8'&&(odd||turn)){const T=nx.t,r=T.b??T.r,to=33+((r-9+12)%12),L=E.filter(e=>e.s==='bass').sort((a,b)=>a.b-b.b),z=L.at(-1);if(z&&r!==(B0.t.b??B0.t.r)){const up=z.m>to?1:-1;let p=null;for(const d of[up*2,up,-up*2,-up])if(to+d>=31&&scale.includes((to+d)%12)){p=to+d;break}if(p!=null){const b=at+BL-.5;if(z.b<b-1e-6){z.d=Math.min(z.d,b-z.b);add.push({b,s:'bass',m:p,d:.48,v:z.v*.88})}else{z.m=p;z.v*=.95}}}}
  /* ending: one held chord instead of a pattern that stops in the middle */
  if(end&&!loops&&N>1){const lb=sl.at(-1),e0=lb.at;for(const e of [...E,...add.filter(e=>e.b>=at-1e-6)])if(e.s!=='click'&&e.s!=='vocals'&&(e.b>=e0-1e-6))e.z=2;const v=Math.max(.8,l0*.95);
   lb.gn.forEach((n,j)=>add.push({b:e0,o:j*.028,s:'guitar',m:n,v:.5*v,z:1}));lb.v_piano.forEach(n=>add.push({b:e0,s:'piano',m:n,d:lb.len+1.5,v:.42*v,z:1}));lb.v_strings.forEach(n=>add.push({b:e0,s:'strings',m:n,d:lb.len+1,v:.2*v,z:1}));
   const T=lb.t,r=T.b??T.r;add.push({b:e0,s:'bass',m:33+((r-9+12)%12),d:lb.len+1,v:.85*v,z:1});dr(e0,'k',.8*v,1);if(style!=='bossa')dr(e0,'c',(kit?.5:.28)*v,1)}}
 const keep=ev.filter(e=>!drop.has(e));ev.length=0;for(const e of keep)ev.push(e);for(const e of add)ev.push(e)}
/* difficulty ladder: 1 three chords (I IV V by function), 2 plain triads, 3 as written, 4 enriched with sevenths */
const LVN=['','שלושה אקורדים','אקורדים פשוטים','כמו במקור','מועשר'];
function simp(c,lv,K){lv=lv===true?2:lv===false||lv==null?3:lv;if(lv===3||!c)return c;const mn=/^(m|m7|dim|m7b5)$/.test(c.q),d=(c.r-K.r+12)%12;
 if(lv===2)return{...c,q:mn?'m':'',b:null};
 if(lv===1){const f=K.min?([0,3].includes(d)?0:[2,5,6,8,9].includes(d)?5:7):([0,3,4,9].includes(d)?0:[2,5,6,8,10].includes(d)?5:7);return{r:(K.r+f)%12,q:K.min&&f!==7?'m':'',b:null}}
 const q=c.q===''?((!K.min&&(d===0||d===5))||(K.min&&(d===3||d===8))?'maj7':'7'):c.q==='m'?'m7':c.q;return{...c,q}}
function build0(song,tr,easy){
 const SY=styOf(song),M=mOf(song),[BL,CS,CN]=MT[M],K=keyOf(song.key),lines=[],bars=[],mi=[];let sec='',last={r:K.r,q:K.min?'m':'',b:null},cnt={};
 let tk=0;const bar=(L,A)=>{const at=mi.length*BL,ln=SPL[M][A.length];let o=0;mi.push(bars.length);A.forEach((x,k)=>{bars.push({c:x.c,txt:x.txt.trim(),line:lines.length,at:at+o,len:ln[k],m:mi.length-1,k:x.k,fx:x.k!=null&&!!song.fxk&&song.fxk.has(x.k),fc:x.k!=null&&!!song.fck&&song.fck.has(x.k)});o+=ln[k]})};
 for(const raw of song.text.split('\n')){const t=raw.trim();if(!t)continue;if(/^[^\[\]]+:$/.test(t)){sec=t.slice(0,-1);cnt[sec]=0;continue}
  const L={sec,segs:[],b0:bars.length,n:cnt[sec]=(cnt[sec]||0)+1},re=/\[([^\]]*)\]([^\[]*)/g,lead=t.split('[')[0];let m,had=0;if(lead)L.segs.push({c:null,t:lead,bar:bars.length});
  while(m=re.exec(t)){had=1;const cs=m[1].trim().split(/\s+/).map(parse),n=cs.length;
   if(n>1&&n<5&&cs.every(Boolean)){const w=m[2].split(/\s+/).filter(Boolean),pt=cs.map((_,q)=>w.filter((_,j)=>Math.floor(j*n/w.length)===q).join(' '));if(/^\s/.test(m[2])&&pt[0])pt[0]=' '+pt[0];cs.forEach((c,q)=>L.segs.push({c,bad:'',t:pt[q]&&(q<n-1||/\s$/.test(m[2]))?pt[q]+' ':pt[q],bar:bars.length+q}));bar(L,cs.map((c,q)=>({c,txt:pt[q],k:tk+q})));tk+=n;last=cs[n-1];continue}
   const c=parse(m[1]);if(c)last=c;L.segs.push({c:c||null,bad:c?'':m[1],t:m[2],bar:bars.length});bar(L,[{c:last,txt:m[2],k:tk}]);tk++}
  if(!had)bar(L,[{c:last,txt:t}]);L.b1=bars.length;L.t0=bars[L.b0].at;L.t1=mi.length*BL;lines.push(L)}
 const S=STM[M][SY]||STM[M].pop,ev=[],mel=[],fl=isFlat((K.r+tr+120)%12,K.min),scale=(K.min?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11]).map(i=>(K.r+i)%12),pick=S.g.includes('P');
 const near=(p,set)=>{for(let d=0;d<12;d++){if(set.includes(((p+d)%12+12)%12))return p+d;if(set.includes(((p-d)%12+12)%12))return p-d}return p};
 const RH={4:[[1,.5,.5,2],[1.5,.5,2],[1,1,1,1],[.5,.5,1,2]],3:M==='6/8'?[[1,.5,1,.5],[1.5,1.5],[.5,.5,.5,1.5],[1.5,1,.5]]:[[1,.5,.5,1],[1.5,.5,1],[1,1,1],[2,1]],2:[[1,1],[.5,.5,1],[1.5,.5],[2]],1.5:[[1,.5],[.5,.5,.5],[1.5],[1,.5]],1:[[1],[.5,.5],[1],[1]],.5:[[.5],[.5],[.5],[.5]]},RE={4:[1,1,2],3:M==='6/8'?[1.5,1.5]:[1,2],2:[2],1.5:[1.5],1:[1],.5:[.5]};let prev=67;
 bars.forEach(B=>{const c=simp(B.c,easy,K),T={...c,r:(c.r+tr+120)%12,b:c.b==null?null:(c.b+tr+120)%12};B.t=T;B.name=nm(c,tr,fl);
  B.gn=shape(T).map((f,k)=>f==null?null:TUNE[k]+f).filter(v=>v!=null);B.pcs=Q[T.q].map(q=>(T.r+q)%12)});
 mi.forEach((i0,m)=>{const at=m*BL,sl=bars.slice(i0,mi[m+1]??bars.length),eq=(a,b)=>Math.abs(a-b)<1e-6,on=t=>{let s=sl[0];for(const x of sl)if(x.at<=at+t+1e-6)s=x;return s};
  /* every chord inside a bar gets its own stroke, and nothing rings into the next chord */
  const fit=A=>{const o=A.map(([b,q,d])=>{const s=on(b);return{s,b,q:s!==sl[0]&&eq(s.at,at+b)?0:q,d:Math.min(d,s.at+s.len-at-b)}});sl.slice(1).forEach(s=>{const b=s.at-at;if(!o.some(e=>eq(e.b,b)))o.push({s,b,q:0,d:Math.min(s.len,...o.filter(e=>e.b>b).map(e=>e.b-b))})});return o};
  [...S.g].forEach((x,k)=>{const B=on(k/2),gn=B.gn;if(B!==sl[0]&&eq(B.at,at+k/2))x=pick?'P':'D';if(x==='-')return;const b=at+k/2;if('PIMA'.includes(x))ev.push({b,s:'guitar',m:x==='P'?gn[0]:gn[Math.max(1,gn.length-4+'IMA'.indexOf(x)+1)]??gn.at(-1),v:.8});else{const n=x==='D'?gn:gn.slice(-4).reverse();n.forEach((m,j)=>ev.push({b,o:j*.011,s:'guitar',m,v:(x==='D'?.5:.34)}))}});
  fit(S.p.map(([b,d])=>[b,0,d])).forEach(e=>e.s.pcs.forEach(p=>ev.push({b:at+e.b,s:'piano',m:57+((p-9+12)%12),d:e.d,v:.42})));
  fit(S.b).forEach(({s,b,q,d})=>{const T=s.t,rt=T.b??T.r,bn=33+((rt-9+12)%12);ev.push({b:at+b,s:'bass',m:bn+(q&&T.q.includes('b5')||T.q==='dim'?(q?6:0):q),d,v:.9})});
  for(let k=0;k<BL*4;k++){if(S.k[k]==='x')ev.push({b:at+k/4,s:'drums',x:'k',v:.9});if(S.s[k]==='x')ev.push({b:at+k/4,s:'drums',x:SY==='bossa'||SY==='ballad'||SY==='reggae'?'r':'s',v:.55});if(S.h[k]==='x')ev.push({b:at+k/4,s:'drums',x:'h',v:k%(M==='6/8'?6:4)?.16:.28})}
  {const l=sl[0].line,L=lines[l],pl=lines[l-1];if(i0&&L&&pl&&L.b0===i0&&pl.sec!==L.sec&&SY!=='bossa')ev.push({b:at,s:'drums',x:'c',v:SY==='ballad'?.35:.55})}
  for(const B of sl)B.pcs.slice(0,3).forEach(p=>ev.push({b:B.at,s:'strings',m:60+((p+12)%12),d:B.len,v:.2}));
  for(let k=0;k<CN;k++)ev.push({b:at+k*CS,s:'click',x:k?'c':'C',v:M==='6/8'&&k%3?.28:.5})});
 if(!song.x)bars.forEach((B,i)=>{if(!B.txt)return;const L=lines[B.line],r=rnd(L.sec+(L.n%2)+(i-L.b0)),R=i===L.b1-1?RE[B.len]:RH[B.len][Math.floor(r()*4)];let b=0;const ct=Q[B.c.q].map(q=>(B.c.r+q)%12);R.forEach((d,j)=>{let p=prev+Math.round(r()*8-4);p=Math.max(61,Math.min(75,p));p=(j===0||d>=1)?near(p,ct):near(p,scale);mel.push({b:B.at+b,d,m:p+tr});ev.push({b:B.at+b,s:'vocals',m:p+tr,d:d*.94,v:.5});prev=p;b+=d})});
 if(live2)arrange({ev,mi,bars,lines,BL,M,style:SY,scale:scale.map(p=>(p+tr+120)%12),loops:song.id==='jam'});{const sw=swOf(song);if(sw)for(const e of ev){if(e.s==='click')continue;const a=swW(e.b,sw);if(e.d)e.d=Math.max(.02,swW(e.b+e.d,sw)-a);e.b=a}}
 ev.sort((a,b)=>a.b-b.b);
 const barAt=b=>{if(!mi.length)return 0;const m=Math.max(0,Math.min(mi.length-1,Math.floor(b/BL+1e-6)));let i=mi[m];while(bars[i+1]&&bars[i+1].m===m&&bars[i+1].at<=b+1e-6)i++;return i};
 return{lines,bars,ev,mel,S,M,BL,CS,CN,mi,barAt,fl,total:mi.length*BL,kr:(K.r+tr+120)%12,km:K.min,key:nm({r:K.r,q:K.min?'m':'',b:null},tr,fl)}}

/* ---------- audio ---------- */
const STEMS=[['vocals','שירה','#ffcfe0'],['guitar','גיטרה','#ffd9a0'],['piano','פסנתר','#b5d6ff'],['bass','בס','#c7b6ff'],['drums','תופים','#ffb09c'],['strings','כלי קשת','#b9f0dc']];
let mix=load('mix',null)||Object.fromEntries(STEMS.map(([k])=>[k,{v:.8,m:k==='guitar',s:false}])),click=load('click',false),clickV=load('clickV',.7),soft=load('soft',false);
/* 31.12: שמע את החלק שלי. Session only (no key): the muted instrument (the one you play) sounds at its own level and the rest drop to a quarter, to learn the part from the song */
let lrn=false;const lrnAny=()=>STEMS.some(([x])=>mix[x].m&&!mix[x].s);
/* left and right per instrument (spec: mixer "ימין ושמאל"). Pan lives in mix[k].p (hk.mix), the metronome's in hk.clickP */
const PAN0={guitar:-.38,piano:.32,strings:.18,vocals:0,bass:0,drums:.04},pnr={};let clickP=load('clickP',0),panV=false;const panOf=k=>k==='click'?clickP:mix[k]&&typeof mix[k].p==='number'?mix[k].p:PAN0[k]||0,pans=()=>{if(!ac)return;for(const k in pnr)pnr[k].pan.setTargetAtTime(panOf(k),ac.currentTime,.02)},panTx=v=>Math.abs(v)<.05?'מרכז':(v<0?'שמאל ':'ימין ')+Math.round(Math.abs(v)*100); /* 31.12: ימין ושמאל גם בשיר המקורי. כשהשיר המקורי מתנגן עם הכלים שהופרדו ממנו, המחוון של כל כלי מזיז את הכלי עצמו מההקלטה (mix[k].q בתוך hk.mix, בלי מפתח חדש).
   האמצע (0) הוא המיקום שבהקלטה עצמה, כך שבלי הזזה השיר נשמע בדיוק כמו המקור. "הכול באמצע, לאוזנייה אחת" הופך גם את השיר המקורי למונו (hk.prof, שדה mo) */
const stPn=k=>mix[k]&&typeof mix[k].q==='number'?mix[k].q:0,ogMono=()=>{try{return PF.mo===true}catch{return false}},pnK=k=>k!=='click'&&stm()?stPn(k):panOf(k);
/* אותו חישוב כמו StereoPannerNode (למשתמש בקובץ שיוצרים מהשיר המקורי): כניסה סטריאו (l,r) או מונו (r===null) */
const panLR=(l,r,p)=>{if(r===null){const x=(p+1)/2*Math.PI/2;return[l*Math.cos(x),l*Math.sin(x)]}if(p<=0){const x=(p+1)*Math.PI/2;return[l+r*Math.cos(x),r*Math.sin(x)]}const x=p*Math.PI/2;return[l*Math.cos(x),r+l*Math.sin(x)]};
let ac,bus={},an={},master,noise;const live=new Set(),cache={};
function audio(){try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback'}catch{}if(ac){if(ac.state!=='running')ac.resume().catch(()=>{});return ac}ac=new(window.AudioContext||window.webkitAudioContext)();acWatch();wire();gains();return ac}
/* iPhone: a call, Siri or another app can interrupt the sound. Stop cleanly instead of showing a playing band that makes no sound, and wake the sound again when the page comes back */
function acWatch(){if(!ac||!ac.addEventListener)return;ac.addEventListener('statechange',()=>{if(ac.state==='interrupted'&&P.on){pause();toast('הנגינה נעצרה כי הטלפון הפסיק את הצליל. לחץ נגן כדי להמשיך')}})}
const acWake=()=>{if(ac&&ac.state!=='running'&&ac.state!=='closed'&&!document.hidden)try{const r=ac.resume();if(r&&r.catch)r.catch(()=>{})}catch{}};addEventListener('pageshow',acWake);document.addEventListener('visibilitychange',acWake);
/* builds the band's mixing graph on whatever context ac is now (the live one, or an OfflineAudioContext for "הורד פלייבק") */
/* per-instrument EQ (live and "הורד פלייבק" alike): [type, Hz, gain dB, Q] */
const BEQ={guitar:[['highpass',95,0,.7],['peaking',210,-3,.9],['peaking',2600,1.5,.9]],piano:[['highpass',125,0,.7],['peaking',300,-2.5,1]],strings:[['highpass',190,0,.7],['peaking',3200,-1.5,1]],bass:[['highpass',36,0,.7],['peaking',85,-1.5,1],['peaking',850,3.5,1.1]],drums:[['highpass',40,0,.7],['lowshelf',70,-3,.7],['peaking',380,-2,1.2],['highshelf',6000,1.5,.7]],vocals:[['highpass',150,0,.7]]};
function busEq(k,g){let o=g;for(const[t,f,db,q]of BEQ[k]||[]){const b=ac.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;if(t!=='highpass')b.gain.value=db;o.connect(b);o=b}return o}
/* כל המוזיקה יוצאת דרך צומת אחד (outN), כדי שמכונת ההופעות (show.js) תוכל לשלוח את המוזיקה לקהל ואת הקליק לאוזניות */
var outG=null;const outN=()=>{if(ac.startRendering)return ac.destination;if(!outG||outG.context!==ac){outG=ac.createGain();outG.connect(ac.destination)}return outG};
function wire(){master=ac.createGain();master.gain.value=.62*mvol;const cp=ac.createDynamicsCompressor();cp.threshold.value=-12;cp.knee.value=12;cp.ratio.value=3.5;cp.attack.value=.006;cp.release.value=.22;const ls=ac.createBiquadFilter();ls.type='lowshelf';ls.frequency.value=180;ls.gain.value=1.2;const hs=ac.createBiquadFilter();hs.type='highshelf';hs.frequency.value=9000;hs.gain.value=1.6;hs.frequency.value=7000;const hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=34;hp.Q.value=.7;ls.gain.value=0;const mk=ac.createGain();mk.gain.value=1.55;const lm=ac.createDynamicsCompressor();lm.threshold.value=-2.5;lm.knee.value=1;lm.ratio.value=20;lm.attack.value=.002;lm.release.value=.12;master.connect(hp).connect(ls).connect(hs).connect(cp).connect(mk).connect(lm).connect(outN());
 const rv=ac.createConvolver(),ir=ac.createBuffer(2,ac.sampleRate*1.4,ac.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c),L=d.length,sr=ac.sampleRate,pre=Math.floor(sr*(.012+c*.004));let lp=0;for(let i=0;i<L;i++){const w=Math.random()*2-1;lp+=(w-lp)*(.7-.55*i/L);d[i]=i<pre?0:lp*Math.exp(-(i-pre)/(sr*.42))*(1-i/L)}}rv.buffer=ir;const rg=ac.createGain();rg.gain.value=.17;rv.connect(rg).connect(master);
 for(const k of[...STEMS.map(s=>s[0]),'click','tool']){const g=bus[k]=ac.createGain();const pn=k!=='tool'&&ac.createStereoPanner?ac.createStereoPanner():null;const q=busEq(k,g);if(pn){pn.pan.value=panOf(k);pnr[k]=pn;q.connect(pn).connect(master)}else q.connect(master);if(k!=='click'&&k!=='bass'&&k!=='drums')g.connect(rv);const a=an[k]=ac.createAnalyser();a.fftSize=256;g.connect(a)}
 noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const n=noise.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1}
function tkRep(k){return!!(window.hkTk&&window.hkTk(k))}
const eff=k=>{if(tkRep(k))return 0;const c=mix[k],so=STEMS.some(([x])=>mix[x].s);if(so)return c.s?c.v:0;const L=lrn&&lrnAny();return c.m?(L?c.v:soft?.15*c.v:0):L?.25*c.v:c.v};
function gains(){if(!ac)return;rgain();for(const[k]of STEMS)bus[k].gain.setTargetAtTime(eff(k)**1.5*(k==='drums'?2:1.3),ac.currentTime,.012);bus.click.gain.setTargetAtTime(click?clickV:0,ac.currentTime,.01)}
const hz=m=>440*2**((m-69)/12);
/* ---------- recorded instruments (MuseScore General / FluidR3, MIT license) ---------- */
const SND={piano:[35,38,43,45,48,50,55,57,60,62,67,69,72,76,80,83,87],steel:[39.95,45.02,49.99,55.06,59,64.03,69.01,71.04,76.06],nylon:[40.05,44.94,50,54.88,59.03,63.98,69.08,71.1,76.13],bass:[28,30.04,32.04,34,36,38.98,40.99,42.99,48],strings:[47,50,53,55,59,62,66,69,72,76,79,83,86],voice:[48,54,60,66,72,78,84],drums:'krshfocd'};
const SB={},SF={},SP={},SG={guitar:.5,piano:1,bass:.56,strings:1.25,vocals:1,drums:.75},DV={c:.55,o:.7,d:.6};let sReady=false,sFail=false,sN=0,sT=0,gv=[];
let gtone=load('gtone','auto'),mvol=load('mvol',.9);
const gtrKind=()=>gtone!=='auto'?gtone:P.song&&(P.song.style==='bossa'||P.song.style==='ballad')?'nylon':'steel';
const sFiles=k=>k==='drums'?[...SND.drums].map(x=>[x,'drums/'+x+'.mp3']):SND[k].map((r,i)=>[i,k+'/'+i+'.mp3']);
function sFetch(){if(SF.piano)return;for(const k in SND)SF[k]=sFiles(k).map(([i,f])=>sGet(f,3))}
function sGet(f,n){return fetch('snd/'+f).then(r=>{if(!r.ok)throw Error(f);return r.arrayBuffer()}).catch(e=>{if(--n<=0)throw e;return new Promise(r=>setTimeout(r,700*(4-n))).then(()=>sGet(f,n))})}
function sInst(k){if(SP[k])return SP[k];sFetch();SB[k]=k==='drums'?{}:[];const L=sFiles(k);sT+=L.length;
 return SP[k]=Promise.allSettled(SF[k].map((p,j)=>p.then(a=>new Promise((ok,no)=>{const r=ac.decodeAudioData(a,ok,no);if(r&&r.then)r.then(ok,no)})).then(b=>{const i=L[j][0];SB[k][i]=k==='drums'?b:{root:SND[k][i],b};sN++;sProg()}))).then(r=>{if(r.some(x=>x.status==='rejected'))sFail=true})}
function sload(){return Promise.all(Object.keys(SND).map(sInst)).then(()=>{sReady=true;sProg()})}
function sProg(){const t=$('#toast');if(P.ld&&t&&t.firstChild){t.hidden=false;t.firstChild.textContent=`טוען את להקת הליווי… ${Math.round(100*sN/Math.max(1,sT))}%`}}
function sGate(){if(P.ld){P.ld=0;$('#toast').hidden=true;ui();return}const tok=P.ld={};toast('טוען את להקת הליווי… 0%');ui();Promise.race([sload(),new Promise(r=>setTimeout(r,15000))]).then(()=>{sReady=true;if(P.ld!==tok)return;P.ld=0;$('#toast').hidden=true;play()})}
const sNear=(k,m)=>{const a=SB[k];if(!a||!a.length)return null;let best=null,bd=99;for(const s of a){if(!s)continue;const d=Math.abs(s.root-m);if(d<bd){bd=d;best=s}}return bd<=8?best:null};
function smp(k,m,t,v,out,end,rel,att){const s=sNear(k,m);if(!s)return null;const n=ac.createBufferSource(),g=ac.createGain(),G=g.gain;n.buffer=s.b;n.playbackRate.value=2**((m-s.root)/12);let src=n;if(k==='piano'||k==='steel'||k==='nylon'){const lf=ac.createBiquadFilter();lf.type='lowpass';lf.Q.value=.4;lf.frequency.value=Math.max(3000,Math.min(16000,11000*2**((v/({piano:.42,steel:.72,nylon:.72})[k]-1)*1.5)));n.connect(lf);src=lf}
 if(att){G.setValueAtTime(0,t);G.linearRampToValueAtTime(v,t+att)}else G.setValueAtTime(v,t);let stop=0;if(end){end=Math.max(end,t+(att||0)+.02);G.setTargetAtTime(0,end,rel/3);stop=end+rel+.05}src.connect(g).connect(out);reg(n,t,stop);return g}
function sHit(e,t,v,out,d,bps){if(e.s==='click')return false;
 if(e.s==='drums'){const b=SB.drums&&SB.drums[e.x];if(!b)return!'khsr'.includes(e.x);const n=ac.createBufferSource(),g=ac.createGain();n.buffer=b;n.playbackRate.value=1+(Math.random()-.5)*('hs'.includes(e.x)?.03:.016);g.gain.value=v*SG.drums*(DV[e.x]||1);if('hsr'.includes(e.x)){const lf=ac.createBiquadFilter();lf.type='lowpass';lf.frequency.value=Math.max(5000,Math.min(18000,12000*2**((v/({h:.28,s:.55,r:.55})[e.x]-1)*.8)));n.connect(lf).connect(g)}else n.connect(g);g.connect(out);reg(n,t,0);return true}
 if(e.s==='guitar'){if(e.o===0){for(const x of gv)if(x.t<t-.005)x.g.gain.setTargetAtTime(0,t,.025);gv=gv.filter(x=>x.t>=t-.005)}const g=smp(gtrKind(),e.m,t,v*SG.guitar,out,e.o==null?t+Math.max(1.2,3/bps):0,.3);if(!g)return false;gv.push({g,t});if(gv.length>30)gv.shift();return true}
 if(e.s==='piano')return!!smp('piano',e.m,t,v*SG.piano,out,t+d,.35);
 if(e.s==='bass')return!!smp('bass',e.m,t,v*SG.bass,out,t+d*.95,.08);
 if(e.s==='strings')return!!smp('strings',e.m,t,v*SG.strings,out,t+d,.5,.2);
 if(e.s==='vocals')return!!smp('voice',e.m,t,v*SG.vocals,out,t+d,.12,.035);
 return false}
const pluck=(m,t,v,out,k)=>{if(!smp(k||gtrKind(),m,t,v*1.35,out,0,.3))buf(tone('g',m),t,v,out)};
function tone(kind,m){const id=kind+m;if(cache[id])return cache[id];const sr=22050,f=hz(m),len=Math.floor(sr*(kind==='g'?2.2:2.4)),B=ac.createBuffer(1,len,sr),d=B.getChannelData(0);
 if(kind==='g'){const N=Math.max(2,Math.floor(sr/f-.5)),fr=sr/f-.5-N,buf=new Float32Array(N+1);let lp=0;for(let i=0;i<=N;i++){const w=Math.random()*2-1;lp=lp*.45+w*.55;buf[i]=lp}let p=0,z=0;const L=N+1;for(let i=0;i<len;i++){const a=buf[p],b=buf[(p+1)%L],y=a*(1-fr)+b*fr;d[i]=y*.9;buf[p]=.9965*(.5*y+.5*z);z=y;p=(p+1)%L}}
 else{for(let h=1;h<=6;h++){const w=2*Math.PI*f*h*Math.sqrt(1+.0004*h*h)/sr,A=[0,1,.5,.28,.16,.09,.05][h];if(f*h>9000)break;const dc=Math.exp(-(1.3+h*.75)/sr);let e=A*.5;for(let i=0;i<len;i++){d[i]+=Math.sin(w*i)*e;e*=dc}}for(let i=0;i<60;i++)d[i]*=i/60}
 for(let i=0;i<400;i++)d[len-1-i]*=i/400;return cache[id]=B}
const reg=(n,t,end)=>{live.add(n);n.onended=()=>live.delete(n);n.start(t);if(end)n.stop(end)};
function buf(b,t,v,out,end){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=v;if(end){g.gain.setValueAtTime(v,end);g.gain.setTargetAtTime(0,end,.08)}s.connect(g).connect(out);reg(s,t,end?end+.5:0)}
function hit(e,t,bps){const hu=e.s!=='click',out=bus[e.s],v=e.v*(hu?.9+Math.random()*.2:1),d=(e.d||1)/bps;t=Math.max(t+(e.o||0)+(hu?(Math.random()-.5)*.012:0),ac.currentTime);
 if(sHit(e,t,v,out,d,bps))return;
 if(e.s==='guitar')return buf(tone('g',e.m),t,v,out);if(e.s==='piano')return buf(tone('p',e.m),t,v,out,t+d);
 const g=ac.createGain();g.connect(out);const G=g.gain;
 if(e.s==='drums'||e.s==='click'){if(e.x==='k'||e.s==='click'){const o=ac.createOscillator();if(e.s==='click'){o.frequency.value=e.x==='C'?1600:1100;G.setValueAtTime(v,t);G.exponentialRampToValueAtTime(.001,t+.05)}else{o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(45,t+.1);G.setValueAtTime(v,t);G.exponentialRampToValueAtTime(.001,t+.3)}o.connect(g);return reg(o,t,t+.32)}
  const s=ac.createBufferSource(),f=ac.createBiquadFilter();s.buffer=noise;const D={h:.05,s:.18,r:.045}[e.x];f.type=e.x==='h'?'highpass':'bandpass';f.frequency.value={h:7500,s:1900,r:2600}[e.x];f.Q.value=e.x==='h'?0:.8;G.setValueAtTime(v*(e.x==='h'?1:1.6),t);G.exponentialRampToValueAtTime(.001,t+D);s.connect(f).connect(g);return reg(s,t,t+D+.02)}
 const f=ac.createBiquadFilter();f.type='lowpass';f.connect(g);
 const osc=(ty,m,det)=>{const o=ac.createOscillator();o.type=ty;o.frequency.value=hz(m);o.detune.value=det;o.connect(f);reg(o,t,t+d+.4);return o};
 if(e.s==='bass'){f.frequency.value=650;osc('triangle',e.m,0);osc('sawtooth',e.m,4);G.setValueAtTime(0,t);G.linearRampToValueAtTime(v*.6,t+.012);G.setTargetAtTime(v*.35,t+.05,.25);G.setTargetAtTime(0,t+d*.92,.03)}
 else if(e.s==='strings'){f.frequency.value=1500;osc('sawtooth',e.m,-7);osc('sawtooth',e.m,7);G.setValueAtTime(0,t);G.linearRampToValueAtTime(v*.5,t+.35);G.setTargetAtTime(0,t+d-.1,.12)}
 else{f.frequency.value=1300;f.Q.value=1.5;const a=osc('triangle',e.m,0);osc('sawtooth',e.m,3);const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=5.2;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(14,t+.35);l.connect(lg).connect(a.detune);reg(l,t,t+d+.4);G.setValueAtTime(0,t);G.linearRampToValueAtTime(v*.55,t+.05);G.setTargetAtTime(0,t+d-.05,.06)}}

/* ---------- player ---------- */
const P={song:DEMO[0],tr:0,easy:false,lv:3,speed:1,beat0:0,t0:0,i:0,on:false,loop:null,wait:false,held:false,ramp:false,view:'lyrics',list:null};P.b=build(P.song,0,false);
const set=load('set',{});
let prof=load('prof',null);const PF=Object.assign({inst:'guitar',level:'בינוני',lat:0,wake:true,lefty:false,count:true},prof||{});const savePf=()=>{prof=PF;save('prof',PF)};const hcOn=()=>typeof PF.hc==='boolean'?PF.hc:(()=>{try{return matchMedia('(prefers-contrast: more)').matches}catch{return false}})();const hcApply=()=>document.documentElement.classList.toggle('hc',hcOn());hcApply();try{matchMedia('(prefers-contrast: more)').addEventListener('change',()=>{hcApply();if(!$('#profile').hidden)prf()})}catch{}
P.lv=[1,2,3,4].includes(load('lv',0))?load('lv',0):PF.level==='מתחיל'?2:3;P.easy=P.lv<3;if(P.lv!==3)P.b=build(P.song,0,P.lv);
/* 30.12: the browser lets go of the screen lock whenever the page is hidden (another app, a notification, the side button), and it was never asked again:
   after one glance away the phone could go dark in the middle of a song on stage. wlOn remembers that the screen should stay on, and coming back asks again */
let wl=null,wlOn=false;document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&wlOn&&!wl)wake(1)});const wake=on=>{wlOn=!!on;try{if(on&&PF.wake&&navigator.wakeLock&&!wl)navigator.wakeLock.request('screen').then(w=>{wl=w;w.onrelease=()=>{wl=null}},()=>{});else if(!on&&wl){wl.release();wl=null}}catch{}};
const remember=()=>{if(P.song&&!TMP[P.song.id])save('last',{id:P.song.id,beat:P.beat0||0,m:P.mode})};
function countIn(t,n){const cs=P.b.CS;P.ci=[t,n,cs];for(let k=0;k<n;k++){const o=ac.createOscillator(),g=ac.createGain(),T=t+k*cs/bps();o.frequency.value=k?1100:1600;g.gain.setValueAtTime(.45,T);g.gain.exponentialRampToValueAtTime(.001,T+.06);o.connect(g).connect(master);reg(o,T,T+.07)}}P.mode=load('mode','c');P.lm='c';const scr={on:false,v:load('scr',1),p:0};let zoom=load('zoom',1);
const bps=()=>qpm(P.song)*P.speed/60,beat=()=>orig()?bAt(el.currentTime):P.on?(ac.currentTime<P.t0?(rPv()?P.pv.b+(ac.currentTime-P.pv.t0)*bps():P.beat0):Math.max(P.loop?P.loop[0]:0,P.beat0+(ac.currentTime-P.t0)*bps())):P.beat0;
const idx=b=>{let i=P.b.ev.findIndex(e=>e.b>=b-1e-6);return i<0?P.b.ev.length:i};
const lineAt=b=>P.b.bars[P.b.barAt(b)]?.line??0;
const kill=()=>{for(const n of live)try{n.stop()}catch{}live.clear()};
/* ---------- a full-length backing track. A chord sheet usually holds every part once, which is 30 to 80 seconds of music. The band plays it
   several times in a row, without a gap (the intro only once), so the backing lasts as long as a real song. The number of times is
   chosen by itself (about three minutes) or by the player, and kept per song in hk.rds ---------- */
const RDS=load('rds',{});
const rStart=b=>{const L=b.lines.find(l=>l.t1>l.t0&&!/פתיחה|אינטרו|הקדמה|intro/i.test(l.sec||''));return L&&L.t0<b.total*.5?L.t0:0};
function rCount(b,s){if(!b||!(b.total>0))return 1;const u=+RDS[s.id];if(u>0)return Math.min(16,u);const q=qpm(s)/60,a=rStart(b);return b.total/q>=140?1:Math.max(1,Math.min(16,Math.round((180*q-a)/(b.total-a))))}
const rSpan=()=>P.b.total-rStart(P.b),rFree=()=>!orig()&&!P.loop&&!P.wait&&!lw&&!rh&&!tkR&&!(window.acState&&acState()),rTimes=()=>rFree()?rCount(P.b,P.song):1;
/* the sound is prepared up to half a second ahead: until the new round is really heard, the old one is still shown */
const rPv=()=>!!(P.pv&&P.pv.n===P.t0&&ac&&ac.currentTime<P.t0),rNow=()=>Math.max(1,Math.min(rTimes(),(P.rI||1)-(P.pv&&P.pv.r&&rPv()?1:0)));
const rTotal=()=>P.b.total+(rTimes()-1)*rSpan(),rPos=b=>b+(rNow()-1)*rSpan();
function rSeek(o){const n=rTimes(),w=rSpan();let k=1;while(k<n&&o>=P.b.total){o-=w;k++}P.rI=k;seek(o)}
/* every event of the whole backing in a row, for the files (WAV and MIDI) */
function rEvents(n){const a=rStart(P.b),w=rSpan(),o=[];for(let k=1;k<=n;k++)for(const e of P.b.ev){if(k>1&&e.b<a-1e-6||e.z&&(e.z===2)===(k===n))continue;o.push(k>1?{...e,b:e.b+(k-1)*w}:e)}return o}
const limit=()=>P.loop?P.loop[1]:P.wait?P.b.lines[lineAt(P.beat0)].t1:lw?lwNext(P.beat0):P.b.total;
function tick(){if(!P.on)return;hdT=performance.now();if(orig())return rtick();const more=(P.rI||1)<rTimes();const now=ac.currentTime,hz0=now+(document.hidden?3:.45),end=limit();for(;;){const e=P.b.ev[P.i];if(!e||e.b>=end-1e-6)break;const t=P.t0+(e.b-P.beat0)/bps();if(t>hz0)return;if(t>=now-.1&&(!e.z||(e.z===2)===(!!P.loop||more))&&!(window.hkDrop&&hkDrop(e)))hit(e,t,bps());P.i++}
 const te=P.t0+(end-P.beat0)/bps();if(P.loop){if(te<=hz0){if(P.lpK!==P.loop){P.lpK=P.loop;P.lpN=1}P.lpN++;hdLoop();if(P.ramp&&P.speed<(P.rampTo||1)){P.speed=Math.min(P.rampTo||1,+(P.speed+.05).toFixed(2));ui()}P.pv={t0:P.t0,b:P.beat0,n:te};P.beat0=P.loop[0];P.t0=te;P.i=idx(P.beat0)}}
 else if(more&&!P.rX){if(te<=hz0){P.pv={t0:P.t0,b:P.beat0,n:te,r:1};P.rI=(P.rI||1)+1;P.beat0=rStart(P.b);P.t0=te;P.i=idx(P.beat0)}}
 else if(ac.currentTime>=te){P.on=false;wake(0);if((P.wait||lw)&&end<P.b.total){P.beat0=end;P.held=true;if(lw)lwHold()}else{P.beat0=0;P.rI=1;if(lw)lwEnd(1);else setTimeout(afEnd,0)}ui();paint()}}
setInterval(tick,30);
/* 31.12: מטרונום גם בשיר המקורי. עד עכשיו הכפתור "מטרונום" נדלק, אבל עם ההקלטה המקורית לא נשמע שום קליק (הקליקים היו רק בלהקת הליווי).
   עכשיו, כשהשורות מסונכרנות להקלטה (סנכרון אוטומטי או ידני, hk.rec שדה a), הקליקים מתנגנים על הפעמות של ההקלטה עצמה: אותן פעמות של הלהקה
   (P.b.ev, s:'click', כולל הדגשה בתחילת תיבה ומשקל 3/4 ו-6/8), ממוקמות לפי הזמן של כל שורה בהקלטה, כמו ההדגשה של האקורד הנוכחי.
   עובד במהירות איטית, בלולאה ובסולם אחר, דרך אותו ערוץ מטרונום במיקסר (עוצמה, ימין ושמאל). בלי סנכרון אין קליקים, ויש הודעה. בלי מפתח חדש */
const OC={u:-1,n:[],c:null,cv:null};
function ocKill(){for(const n of OC.n)try{n.stop()}catch{}OC.n=[];OC.u=-1;OC.r=null;OC.lr=null}
function ocAnc(){try{return anc().filter(a=>P.b&&P.b.lines[a[1]])}catch{return[]}}
function ocOk(){return !!(click&&P.on&&!P.rc&&!syn&&ac&&bus&&bus.click&&orig()&&ocAnc().length>=2)}
function ocClicks(){if(OC.cv!==P.b){OC.cv=P.b;OC.c=(P.b.ev||[]).filter(e=>e.s==='click').map(e=>[e.b,e.x==='C',e.v||.5])}return OC.c}
function ocTimes(a0,a1){const A=ocAnc(),C=ocClicks(),out=[];if(!C.length)return out;
 for(let i=0;i<A.length;i++){const s=A[i][0];if(s>=a1)break;const l=A[i][1],b0=l0(l),b1=l1(l),lb=b1-b0;if(!(lb>0))continue;const sp=span(A,i),e=s+sp;if(e<=a0)continue;
  const nx=A[i+1]?A[i+1][0]:Infinity;for(const[b,acc,v]of C){if(b<b0-1e-6||b>=b1-1e-6)continue;const tr=s+(b-b0)/lb*sp;if(tr>=a0&&tr<a1&&tr<nx-.02)out.push([tr,acc,v])}}
 return out.sort((x,y)=>x[0]-y[0])}
function ocTick(){if(!ocOk()){if(OC.n.length||OC.u>=0)ocKill();return}
 const AT=ac.currentTime;if(AT===OC.lt)return;OC.lt=AT;const sp=Math.max(.1,P.speed||1),raw=el.currentTime||0,mv=OC.lr!=null&&Math.abs(raw-OC.lr)>1e-4,R=OC.r,pr=R&&R.sp===sp?R.t+(ac.currentTime-R.T)*sp:NaN,now=Math.abs(raw-pr)<.05?pr:raw;OC.lr=raw;if(!mv){OC.r=null;return}if(now===raw)OC.r={t:raw,T:ac.currentTime,sp};if(OC.u>=0&&(now<OC.u-.6*sp-.05||now>OC.u+.6))ocKill();
 let end=now+.25*sp;if(P.loop&&P.rl&&now<P.rl[1])end=Math.min(end,P.rl[1]-.01);const from=Math.max(now,OC.u);if(end<=from)return;
 let L=0;try{L=psLat()||0}catch{}const T0=ac.currentTime;OC.n=OC.n.filter(n=>n.__t>T0-.2);
 for(const[tr,acc,v]of ocTimes(from,end)){const T=T0+(tr-now)/sp+L;if(T<T0+.005)continue;const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=acc?1600:1100;const V=Math.min(1,v);g.gain.setValueAtTime(V,T);g.gain.exponentialRampToValueAtTime(.001,T+.05);o.connect(g).connect(bus.click);o.__t=T;reg(o,T,T+.06);OC.n.push(o)}
 OC.u=end}
setInterval(ocTick,40);
function ocNote(){try{if(click&&orig()&&ocAnc().length<2)toast('המטרונום בשיר המקורי מתנגן על הפעמות של ההקלטה אחרי שהשורות מסונכרנות להקלטה')}catch{}}
['visibilitychange','pageshow','focus','pointerdown'].forEach(k=>addEventListener(k,()=>{if(ac&&ac.state!=='running'&&ac.state!=='closed'&&(P.on||k==='pointerdown'))ac.resume().catch(()=>{})},{passive:true,capture:true}));
/* 31.12: ספירה לפני נגינה גם בשיר המקורי. כשממשיכים מאמצע ההקלטה (אחרי השהיה, קפיצה לשורה או לחלק), והשורות מסונכרנות להקלטה,
   נשמעת ספירה בקצב של ההקלטה עצמה במקום (לפי השורה שבה עומדים ובמהירות הנוכחית), והקליקים ממשיכים את הפעמות של השיר, כך שההקלטה נכנסת בדיוק על פעמה.
   מתחילת השיר, בפתיחה ובלי סנכרון אין ספירה (להקלטה יש פתיחה משלה). אותו כפתור "ספירה לפני נגינה" (PF.count), בלי מפתח חדש */
function rcGo(){if(!PF.count||lw||syn||rh||P.rc)return false;const t=el.currentTime,A=anc().filter(a=>P.b.lines[a[1]]);if(!(t>1)||A.length<2||!(el.duration>t+2))return false;
 let i=A.length-1;while(i>0&&A[i][0]>t+1e-3)i--;if(A[i][0]>t+1e-3)return false;const j=Math.min(i,A.length-2),lb=l1(A[j][1])-l0(A[j][1]);if(!(lb>0))return false;
 const sm=span(A,j)/lb,cs=P.b.CS||1,n=P.b.CN||0;if(!n||!(sm>.2&&sm<2))return false;
 audio();if(!master)return false;const I=cs*sm/(P.speed||1),b=bAt(t),fr=((b/cs)%1+1)%1,d=fr<.06?0:(1-fr)*I,now=ac.currentTime,c0=now+.1,ts=c0+n*I-d;
 for(let k=0;k<n;k++){const o=ac.createOscillator(),g=ac.createGain(),T=c0+k*I;o.frequency.value=k?1100:1600;g.gain.setValueAtTime(.45,T);g.gain.exponentialRampToValueAtTime(.001,T+.06);o.connect(g).connect(master);reg(o,T,T+.07)}
 let L=0;try{L=psLat()||0}catch{}const go=ts-L-(useB?.25:0),rc={c0,ts,I,n};rc.tm=setTimeout(()=>{if(P.rc!==rc)return;P.rc=null;if(P.on&&orig()){if(useB)BE.sa=ts-L;rplay()}else if(P.on)pause()},Math.max(0,(go-ac.currentTime)*1000));
 P.rc=rc;P.t0=0;P.on=true;P.held=false;P.wl=lineAt(beat());ui();raf();wake(1);return true}
function play(){if(rh&&!rh.nav){rh.run=true;return rhPlay()}audio();if(!P.b.bars.length){toast('אין עדיין אקורדים לנגן');return}if(orig())return rcGo()?void 0:rplay();if(ogNeed())return ogAsk();if(!sReady)return sGate();if(sFail)for(const e of P.b.ev)if(e.s==='guitar')tone('g',e.m);else if(e.s==='piano')tone('p',e.m);if(afT)afStop();P.rX=0;if(P.beat0>=P.b.total){P.beat0=0;P.rI=1}if(P.beat0<1&&!TMP[P.song.id]){plays[P.song.id]=(plays[P.song.id]||0)+1;save('plays',plays)}P.i=idx(P.beat0);const ci=PF.count&&!lw?P.b.CN:0;P.t0=ac.currentTime+.08+ci*P.b.CS/bps();if(ci)countIn(ac.currentTime+.08,ci);P.on=true;P.held=false;ui();raf();wake(1);remember()}
function pause(){if(P.rc){clearTimeout(P.rc.tm);P.rc=null}afStop();P.lh=null;if(P.fd){P.fd=0;auFade(1)}if(rh)rh.run=false;P.ld=0;{const k=rNow();P.beat0=Math.min(beat(),P.b.total);P.rI=k}P.on=false;el.pause();kill();ui();wake(0);remember();try{lpKeep()}catch{}$('#cnt').hidden=true}
const toggle=()=>{if(P.mode==='c'&&!$('#song').hidden){scr.on=!scr.on;scr.p=$('#sheet').scrollTop;ui();return}P.on?pause():play()};
function seek(b){b=Math.max(0,Math.min(b,P.b.total-.01));hdSeek(b);if(P.loop&&(b<P.loop[0]||b>=P.loop[1]))P.loop=null;P.held=false;if(orig()){el.currentTime=tOf(b);P.wl=lineAt(b);ui();paint();return}if(P.on){kill();P.beat0=b;P.t0=ac.currentTime+.05;P.i=idx(b)}else P.beat0=b;ui();paint()}
function speed(v){if(P.on&&!orig()){P.beat0=beat();P.t0=ac.currentTime+.03;kill();P.speed=Math.max(.5,Math.min(1.25,+v.toFixed(2)));P.i=idx(P.beat0);ui();keep();return}if(P.on){P.beat0=beat();P.t0=ac.currentTime}P.speed=Math.max(.5,Math.min(1.25,+v.toFixed(2)));ui();keep()}
function rebuild(){const w=P.on;if(w)pause();P.b=build(P.song,P.tr,P.lv);P.beat0=Math.min(P.beat0,Math.max(0,P.b.total-.01));P.loop=null;sheet();ui();if(w)play()}
const keep=()=>{set[P.song.id]={tr:P.tr,speed:P.speed};save('set',set);const L=P.list&&lists.find(l=>l.id===P.list);if(L){(L.set||(L.set={}))[P.song.id]={tr:P.tr,speed:P.speed};save('lists',lists)}};
function open(id){const s=find(id);if(!s)return false;rec(id);if(P.song.id!==id||P.b.src!==s.text+s.key+s.bpm+s.style+mOf(s)){if(P.on)pause();P.song=s;const st=(P.list&&lists.find(l=>l.id===P.list)?.set?.[id])||set[id];P.tr=st?.tr||0;P.speed=st?.speed||1;P.beat0=0;P.rI=1;P.loop=null;P.held=false;P.b=build(s,P.tr,P.lv);P.b.src=s.text+s.key+s.bpm+s.style+mOf(s)}return true}

/* ---------- own words over the chord lines ---------- */
const WD=load('words',{});
const overlay=(w,c)=>{const n=w.length;return w.map((x,j)=>c.filter((_,q)=>Math.floor(q*n/c.length)===j).map(y=>'['+y+']').join('')+x).join(' ')};
function withWords(s){const w=s&&s.prot&&WD[s.id];if(!w)return s;if(/\[[A-G]/.test(w))return{...s,text:w,own:1};
 const secs=[];let cs;for(const t of s.text.split('\n'))if(/:$/.test(t))secs.push(cs={h:t.slice(0,-1),l:[],i:0});else cs.l.push([...t.matchAll(/\[([^\]]+)\]/g)].map(m=>m[1]));
 const flat={l:secs.filter(x=>!/פתיחה|מעבר/.test(x.h)).flatMap(x=>x.l),i:0};if(!flat.l.length)flat.l=secs.flatMap(x=>x.l);
 const L=w.split('\n').map(x=>x.trim()),isC=x=>x&&x.split(/\s+/).every(parse),out=[];let cur=flat,pend=null;
 for(const x of L){if(!x)continue;if(isC(x)){if(pend)out.push(pend.map(c=>'['+c+']').join(''));pend=x.split(/\s+/);continue}
  if(/^[^\[\]]+:$/.test(x)){if(pend){out.push(pend.map(c=>'['+c+']').join(''));pend=null}const h=x.slice(0,-1);cur=secs.find(q=>h.includes(q.h)||q.h.includes(h))||flat;cur.i=0;out.push(x);continue}
  out.push(overlay(x.replace(/[\[\]]/g,'').split(/\s+/),pend||cur.l[cur.i++%cur.l.length]));pend=null}
 if(pend)out.push(pend.map(c=>'['+c+']').join(''));return{...s,text:(/:$/.test(out[0]||'')?'':'מילים:\n')+out.join('\n'),own:1}}
function wdOpen(){$('#wdT').value=WD[P.song.id]||'';$('#wdX').hidden=!WD[P.song.id];$('#wdD').showModal()}
const wdSave=t=>{const id=P.song.id;if(t.trim())WD[id]=t.trim();else delete WD[id];save('words',WD);if(RC[id]?.a?.length||RC[id]?.as){const au=RC[id].as&&!RC[id].as.m;RC[id].a=[];delete RC[id].as;save('rec',RC);toast(au?'המילים השתנו, ולכן השורות יסונכרנו מחדש להקלטה':'המילים השתנו, צריך לסנכרן מחדש את ההקלטה')}$('#wdD').close();route()};
$('#wdS').onclick=()=>wdSave($('#wdT').value);$('#wdX').onclick=()=>wdSave('');$('#wdQ').onclick=()=>$('#wdD').close();$('#shQ').onclick=()=>$('#shD').close();$('#vhQ').onclick=()=>$('#vhD').close();

/* ---------- own recording instead of the synth band ----------
   hk.rec = {songId:{name,on,a:[[seconds,line],...]}}; the file itself is in IndexedDB "hk-rec". */
const AU=new Audio();AU.preload='metadata';AU.preservesPitch=true;
/* ערוצים מופרדים מתנגנים מתוך AudioBuffer ולא דרך תגית audio: ב-iPhone, קובץ WAV של יותר משני ערוצים דרך תגית audio נשמע שקט גם כשהזמן רץ.
   BE מתנהג כמו תגית audio (currentTime, duration, play, pause, onended). שינוי מהירות משנה גם את הגובה, ו-psSync מחזיר את הגובה עם pshift.js */
const BE={pcm:null,rd:null,C:0,R:0,n:0,ready:null,live:[],off:0,st:0,at:0,next:0,rate:1,paused:true,tok:0,lk:0,tm:0,fl:0,mem:new Map(),onended:null,out:null,ferr:null,again:null,
 /* השיר מתנגן במקטעים של 2 שניות, שנבנים רק לפני שהם מתנגנים. שני מקורות: pcm (שיר מלא, Int16 בזיכרון) או rd (כלים מופרדים,
    שנקראים מהמכשיר מקטע אחרי מקטע, כך שבזיכרון יש רק כמה שניות ולא כל השיר).
    מקטעים שכנים חופפים ב-8 אלפיות שנייה עם דעיכה הדדית, כדי שלא יישמע תפר גם בנגינה איטית */
 get buf(){return this.pcm||this.rd?this:null},get numberOfChannels(){return this.C},
 node(){if(!this.out){audio();this.out=ac.createGain()}return this.out},
 get duration(){return this.buf?this.n/this.R:NaN},
 get currentTime(){if(this.paused||!this.tm)return this.off;if(this.hp&&ac.currentTime>=this.hp.T){this.off=this.hp.to;this.st=this.hp.T;this.hp=null}return Math.min(this.duration||0,this.off+Math.max(0,ac.currentTime-this.st)*this.rate)},
 set currentTime(v){v=Math.max(0,Math.min(+v||0,this.buf?this.duration:+v||0));const was=!this.paused&&this.tm;if(was)this._stop(1);this.off=v;if(was)this._start()},
 _part(i){const got=this.mem.get(i);if(got)return got;const F=this.R*2,V=Math.round(this.R*.008),a=i*F,z=Math.min(this.n,a+F+V),C=this.C,R=this.R,n=this.n,k=this.lk;
  const make=d=>{const N=z-a,B=ac.createBuffer(C,N,R);for(let c=0;c<C;c++){const o=B.getChannelData(c);for(let p=0,q=c;p<N;p++,q+=C)o[p]=d[q]/32768;if(i)for(let p=0;p<V&&p<N;p++)o[p]*=p/V;if(z<n)for(let p=0;p<V;p++)o[N-V+p]*=1-p/V}
   if(k===this.lk){this.mem.set(i,B);if(this.mem.size>5)this.mem.delete(this.mem.keys().next().value)}return B};
  return this.pcm?make(this.pcm.subarray(a*C,z*C)):this.rd(a,z).then(make)},
 _start(){const t=++this.tok;this.st=1e12;this.off=Math.min(this.off,Math.max(0,this.duration-.01));this.next=Math.floor(this.off*this.R/(this.R*2));this.tm=setInterval(()=>this._fill(t),250);this._fill(t)},
 async _fill(t){if(t!==this.tok||!this.buf||this.fl===t)return;this.fl=t;const last=Math.ceil(this.n/(this.R*2));
  try{while(this.next<last&&(this.st===1e12||this.at<ac.currentTime+7)){let B=this._part(this.next);if(B.then)B=await B;if(t!==this.tok)return;const now=ac.currentTime,p=this.next*2;let skip=0,f0=0;
    if(this.st===1e12){this.st=this.at=Math.max(now+.05,this.sa||0);this.sa=0;skip=Math.max(0,this.off-p);f0=skip>.001}else if(this.at<now){this.st+=now+.03-this.at;this.at=now+.03}
    const s=ac.createBufferSource();s.buffer=B;s.playbackRate.value=this.rate;const e=ac.createGain();s.connect(e).connect(this.node());if(f0){e.gain.setValueAtTime(0,this.at);e.gain.linearRampToValueAtTime(1,this.at+.008)}s.eg=e;s.t0=this.at;s.onended=()=>{const k=this.live.indexOf(s);if(k>=0)this.live.splice(k,1);try{s.disconnect();e.disconnect()}catch{}};s.start(this.at,skip);this.live.push(s);
    this.next++;this.at+=(Math.min(2,this.duration-p)-skip)/this.rate}
   if(this.next>=last&&ac.currentTime>=this.at-.03){this._stop();this.off=this.duration;this.paused=true;if(this.onended)this.onended()}}
  catch(e){if(t===this.tok){this.pause();this.rd=null;this.ferr=stErr(e);rFail(this.ferr)}}finally{if(this.fl===t)this.fl=0}},
 /* קפיצה מדויקת בזמן נגינה (מכונת ההופעות): ברגע שהשיר מגיע ל-from הוא ממשיך מ-to, בלי רווח ובלי קליק. מחזיר את זמן הקפיצה בשעון של ac */
 async hop(from,to){if(!this.tm||this.hp)return 0;const t=this.tok,i=Math.floor(to/2);let B=this._part(i);if(B.then)B=await B;if(t!==this.tok||this.st===1e12||this.hp)return 0;
  const now=ac.currentTime,T=Math.max(now+.03,this.st+(from-this.off)/this.rate),X=.008;for(const s of[...this.live]){if(s.t0>=T-.001){try{s.stop()}catch{}}else{s.eg.gain.setValueAtTime(1,T);s.eg.gain.linearRampToValueAtTime(0,T+X);try{s.stop(T+X+.01)}catch{}}}
  const s=ac.createBufferSource(),e=ac.createGain(),k=to-i*2;s.buffer=B;s.playbackRate.value=this.rate;e.gain.setValueAtTime(0,T);e.gain.linearRampToValueAtTime(1,T+X);s.connect(e).connect(this.node());s.eg=e;s.t0=T;s.onended=()=>{const q=this.live.indexOf(s);if(q>=0)this.live.splice(q,1);try{s.disconnect();e.disconnect()}catch{}};s.start(T,k);this.live.push(s);
  this.hp={T,to};this.next=i+1;this.at=T+(Math.min(2,this.duration-i*2)-k)/this.rate;this._fill(t);return T},
 /* f: עצירה רכה (השהיה, קפיצה, שינוי מהירות): כל מקטע שמתנגן יורד ל-0 ב-12 אלפיות שנייה במקום להיחתך באמצע הגל, כדי שלא יישמע קליק */
 _stop(f){const t=this.currentTime;this.hp=null;clearInterval(this.tm);this.tm=0;this.tok++;const n=f&&ac&&ac.state==='running'?ac.currentTime:0;
  for(const s of this.live){if(n&&s.eg){try{const g=s.eg.gain,v=s.t0>n?0:g.value;g.cancelScheduledValues(n);g.setValueAtTime(v,n);g.linearRampToValueAtTime(0,n+.012);s.stop(n+.02);continue}catch{}}try{s.stop()}catch{}try{s.disconnect()}catch{}}this.live=[];this.off=t},
 async play(){audio();try{if(ac.state!=='running')ac.resume().catch(()=>{})}catch{}if(!this.paused)return;this.paused=false;
  /* הטעינה כבר נכשלה קודם: לחיצה על נגן קוראת את הקובץ מחדש מהמכשיר וממשיכה מאותו מקום */
  if(!this.buf&&this.ferr&&this.again){const g=this.again,o=this.off,k=this.lk;let b;try{b=await g.read()}catch{}if(k!==this.lk||this.paused)return;if(b){g.load(b);this.again=g;this.off=o;this.paused=false}}
  const k=this.lk;try{await this.ready}catch{}if(k!==this.lk)return;if(!this.buf){this.paused=true;throw this.ferr||Error('stems')}if(this.paused||this.tm)return;if(this.off>=this.duration-.05)this.off=0;this._start()},
 pause(){if(this.tm)this._stop(1);this.paused=true},
 setRate(r){r=+r||1;if(r===this.rate)return;const was=!this.paused&&this.tm;if(was)this._stop(1);this.rate=r;if(was)this._start()},
 drop(){this.pause();this.lk++;this.lv=null;this.pcm=null;this.rd=null;this.og=null;this.mem.clear();this.ready=null;this.off=0;this.ferr=null;this.again=null},
 setPCM(d,C,R){this.pcm=d;this.C=C;this.R=R;this.n=Math.floor(d.length/C)},
 load(blob,id){this.drop();const k=this.lk;this.ready=(async()=>{try{const g=await stOpen(blob);await g.read(0,Math.min(g.n,g.R));if(k!==this.lk)return;this.C=g.C;this.R=g.R;this.n=g.n;this.rd=(a,z)=>g.read(a,z);if(id!=null)await this._og(g,id,k);if(rg){rg.map=0;rgain()}}catch(e){if(k===this.lk)this.ferr=stErr(e)}})()},
 /* השיר המקורי (סטריאו, 44.1kHz) נכנס לאותם מקטעים כמו הכלים, בשני ערוצים אחרונים, כך שהוא והכלים מתנגנים יחד בדיוק.
    הכלים מורחבים כאן לקצב של השיר המקורי, מקטע אחרי מקטע. אם השיר המקורי לא נקרא, ממשיכים עם הכלים בלבד */
 async _og(g,id,k){try{const Cs=g.C;if(Cs+2>16)return;let f=MEM[id];if(!f)f=await recGet(id);if(!f||k!==this.lk)return;let B=await decAny(f,44100);if(k!==this.lk)return;
  const R=B.sampleRate,q=g.R/R,N=Math.min(B.length,Math.floor((g.n-1)/q)),L=B.getChannelData(0),Rr=B.numberOfChannels>1?B.getChannelData(1):L,d=new Int16Array(N*2);
  for(let p=0,j=0;p<N;p++,j+=2){let v=L[p];d[j]=v>=1?32767:v<=-1?-32768:v*32767;v=Rr[p];d[j+1]=v>=1?32767:v<=-1?-32768:v*32767}B=null;if(k!==this.lk)return;
  const ns=g.n,C=Cs+2;
  /* בדיקה שהשיר המקורי שבמכשיר הוא באמת השיר שהכלים הופרדו ממנו (למשל לא קובץ ישן, כשצורפו ערוצים מוכנים): שלוש שניות, סכום הכלים מול השיר */
  {const T=Math.floor(N*.3),W=Math.min(R*3,N-T);if(W<R/2)return;const S0=Math.floor(T*q),S=await g.read(S0,Math.min(ns,S0+Math.ceil(W*q)+2));if(k!==this.lk)return;let xy=0,xx=0,yy=0;
   for(let p=0;p<W;p+=7){const i=Math.floor((T+p)*q-S0)*Cs;if(i+Cs>S.length)break;let v=0;for(let c=0;c<Cs;c++)v+=S[i+c];const o=d[(T+p)*2]+d[(T+p)*2+1];xy+=v*o;xx+=v*v;yy+=o*o}
   if(!(xy>.5*Math.sqrt(xx*yy))){console.warn('og: the stored song does not match the instruments');return}}
  this.og={n:N,R};this.mem.clear();this.C=C;this.R=R;this.n=N;
  this.rd=async(a,z)=>{const s0=Math.max(0,Math.floor(a*q)),s1=Math.min(ns,Math.ceil(z*q)+2),S=await g.read(s0,s1),m=s1-s0,o=new Int16Array((z-a)*C);
   for(let p=a,j=0;p<z;p++,j+=C){const x=p*q-s0,i=Math.floor(x),fr=x-i,i0=Math.min(m-1,Math.max(0,i))*Cs,i1=Math.min(m-1,Math.max(0,i+1))*Cs;for(let c=0;c<Cs;c++){const u=S[i0+c];o[j+c]=u+(S[i1+c]-u)*fr}o[j+Cs]=d[p*2];o[j+Cs+1]=d[p*2+1]}return o}}
  catch(e){console.warn('og',e)}}};
let useB=false;const auPz={k:0,q:0},auUp=()=>{if(!rg)return;try{const g=rg.out.gain,n=ac.currentTime;g.cancelScheduledValues(n);g.setValueAtTime(rvG(),n)}catch{rg.out.gain.value=rvG()}};try{if(localStorage.getItem('hk.test')==='1')window.__t=()=>({rg,el,ST,tape,BE,P,seek,speed,stm,useB,AU,WK,mix,gains})}catch{}
const el={get currentTime(){return useB?BE.currentTime:AU.currentTime},set currentTime(v){if(useB)BE.currentTime=v;else AU.currentTime=v},
 get duration(){return useB?BE.duration:AU.duration},get paused(){return useB?BE.paused:AU.paused||!!auPz.q},
 get playbackRate(){return AU.playbackRate},set playbackRate(v){AU.playbackRate=v;BE.setRate(v);try{psSync()}catch{}},
 play(){auPz.k++;auPz.q=0;if(useB){auUp();return BE.play()}if(!rg||!AU.paused||!ac||ac.state!=='running'){auUp();return AU.play()}
  /* המשך רך: הצליל מתחיל מ-0 ועולה ב-20 אלפיות שנייה מהרגע שהנגן באמת מתחיל לנגן */
  const g=rg.out.gain,k=auPz.k;try{g.cancelScheduledValues(ac.currentTime);g.setValueAtTime(0,ac.currentTime)}catch{}return AU.play().then(()=>{if(k!==auPz.k)return;const n=ac.currentTime;try{g.cancelScheduledValues(n);g.setValueAtTime(0,n);g.linearRampToValueAtTime(rvG(),n+.02)}catch{auUp()}},e=>{auUp();throw e})},
 /* השהיה רכה של השיר המלא דרך תגית audio: הצליל יורד ל-0 ב-25 אלפיות שנייה ורק אז הנגן נעצר, כדי שלא יישמע קליק */
 pause(){BE.pause();const k=++auPz.k;if(!useB&&rg&&!AU.paused&&ac&&ac.state==='running'){auPz.q=1;auFade(0);setTimeout(()=>{if(k!==auPz.k)return;auPz.q=0;AU.pause();auUp()},35)}else{if(auPz.q){auPz.q=0;auUp()}AU.pause()}},
 get src(){return AU.src},set src(v){AU.src=v},removeAttribute(a){useB=false;BE.drop();AU.removeAttribute(a)},load(){AU.load()},
 get onended(){return AU.onended},set onended(f){AU.onended=f;BE.onended=f},preservesPitch:true,get error(){return AU.error}};const RC=load('rec',{}),ST=load('recst',{}),MEM={};let tape={id:null,ok:false},syn=null,rg=null,rv=1,vox=false;
const idb=(m,f)=>new Promise((ok,no)=>{const r=indexedDB.open('hk-rec',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onerror=()=>no(r.error);r.onsuccess=()=>{const t=r.result.transaction('f',m),q=f(t.objectStore('f'));t.oncomplete=()=>{r.result.close();ok(q.result)};t.onerror=t.onabort=()=>{r.result.close();no(t.error)}}});
/* שמירת שמע במכשיר. Safari באייפון לא תמיד מצליח לקרוא חזרה קובץ (Blob) גדול שנשמר ב-IndexedDB, ולכן נשמרים בתים רגילים:
   השיר המקורי כרשומה אחת (v:3), והכלים המופרדים במקטעים של 2 שניות (v:2, מפתחות id:s:דור:מספר). רשומות ישנות (Blob) עדיין נקראות.
   הפרדה מקצועית (v:4) נשמרת בסטריאו מלא, 44.1kHz, כל כלי ברשומה משלו: id:s:דור:מספר:כלי, בדחיסה בלי אובדן (sep/pack.js). */
const stErr=e=>Object.assign(aiErr('לא הצלחתי לקרוא את הכלים המופרדים מהמכשיר'),{stems:1,why:String(e&&(e.name+': '+e.message)||e).slice(0,120)});
async function stOpen(b){if(b&&b.read)return b;const v=new DataView(await b.slice(0,44).arrayBuffer()),C=v.getUint16(22,true),R=v.getUint32(24,true),n=Math.floor((b.size-44)/2/C);if(!C||C>16||!R||n<1)throw Error('wav');
 return{C,R,n,read:async(p,z)=>{const a=await b.slice(44+p*C*2,44+z*C*2).arrayBuffer();if(a.byteLength!==(z-p)*C*2)throw Error('short read');return new Int16Array(a)}}}
function stReader(id,r){const{C,R,n,F,g}=r,kept=new Map();
 const part=async i=>{let d=kept.get(i);if(d)return d;const a=await idb('readonly',s=>s.get(id+':s:'+g+':'+i));if(!a||a.byteLength!==Math.min(F,n-i*F)*C*2)throw Error('part '+i);d=new Int16Array(a);kept.set(i,d);if(kept.size>3)kept.delete(kept.keys().next().value);return d};
 const o={C,R,n,size:44+n*C*2,read:async(p,z)=>{const out=new Int16Array((z-p)*C);for(let i=Math.floor(p/F);i*F<z;i++){const d=await part(i),a=Math.max(p,i*F),b=Math.min(z,(i+1)*F);out.set(d.subarray((a-i*F)*C,(b-i*F)*C),(a-p)*C)}return out}};return o}
const idbAll=keys=>new Promise((ok,no)=>{const r=indexedDB.open('hk-rec',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onerror=()=>no(r.error);r.onsuccess=()=>{const D=r.result,o=[];try{const t=D.transaction('f','readonly'),s=t.objectStore('f');keys.forEach((k,i)=>{s.get(k).onsuccess=e=>{o[i]=e.target.result}});t.oncomplete=()=>{D.close();ok(o)};t.onerror=t.onabort=()=>{D.close();no(t.error)}}catch(e){D.close();no(e)}}});
/* קורא של v:4. ערוצי הפלט: כלי 0 שמאל, כלי 0 ימין, כלי 1 שמאל, וכן הלאה. רשומה ריקה היא קטע שקט */
function stReader4(id,r,have){const{N,R,n,F,g}=r,C=N*2,kept=new Map(),none=Array(N).fill(null);
 const part=async i=>{if(have&&i>=have())return none;let d=kept.get(i);if(d)return d;const L=Math.min(F,n-i*F)*2,a=await idbAll(Array.from({length:N},(_,c)=>id+':s:'+g+':'+i+':'+c));d=a.map(x=>{if(!x)throw Error('part '+i);if(!x.byteLength)return null;const y=MSpack.unpack(x);if(y.length!==L)throw Error('part '+i);return y});kept.set(i,d);if(kept.size>2)kept.delete(kept.keys().next().value);return d};
 return{C,R,n,size:44+n*C*2,read:async(p,z)=>{const out=new Int16Array((z-p)*C);for(let i=Math.floor(p/F);i*F<z;i++){const d=await part(i),a=Math.max(p,i*F),b=Math.min(z,(i+1)*F);for(let c=0;c<N;c++){const x=d[c];if(!x)continue;for(let q=(a-i*F)*2,o=(a-p)*C+2*c,e=(b-i*F)*2;q<e;q+=2,o+=C){out[o]=x[q];out[o+1]=x[q+1]}}}return out}}}
/* כותב הפרדה תוך כדי שהיא נוצרת. add(כלי, Int16 סטריאו) מוסיף לסוף של אותו כלי. הכלים הקודמים נמחקים רק אחרי שהחדשים נשמרו ונבדקו */
/* go: {g,p} = המשך של כתיבה שנקטעה: p מקטעים של 2 שניות כבר שמורים במכשיר, והכתיבה ממשיכה אחריהם */
function stWriter(id,N,R=44100,go){const F=R*2,g=go?go.g:Date.now().toString(36)+'p',P0=go?go.p:0,buf=[],fill=Array(N).fill(0),part=Array(N).fill(P0),len=Array(N).fill(P0*F);
 const put=async c=>{const d=buf[c].subarray(0,fill[c]);let m=0;for(let i=0;i<d.length;i++){const v=d[i]<0?-d[i]:d[i];if(v>m)m=v}const b=m<3?new ArrayBuffer(0):MSpack.pack(d);await idb('readwrite',s=>s.put(b,id+':s:'+g+':'+part[c]+':'+c));part[c]++;fill[c]=0};
 return{g,F,parts:()=>Math.min(...part),add:async(c,x)=>{buf[c]=buf[c]||new Int16Array(F*2);len[c]+=x.length/2;for(let p=0;p<x.length;){const k=Math.min(x.length-p,F*2-fill[c]);buf[c].set(x.subarray(p,p+k),fill[c]);fill[c]+=k;p+=k;if(fill[c]===F*2)await put(c)}},
  end:async()=>{const n=Math.max(...len);for(let c=0;c<N;c++){const z=new Int16Array(R);while(len[c]<n)await(async()=>{const k=Math.min(R/2,n-len[c]);len[c]+=k;buf[c]=buf[c]||new Int16Array(F*2);for(let p=0;p<k*2;){const h=Math.min(k*2-p,F*2-fill[c]);buf[c].set(z.subarray(0,h),fill[c]);fill[c]+=h;p+=h;if(fill[c]===F*2)await put(c)}})();if(fill[c])await put(c);buf[c]=null}
   const r={v:4,N,R,n,F,g},T=stReader4(id,r);await T.read(0,Math.min(n,100));await T.read(Math.max(0,n-100),n);return{T,g,save:async()=>{await idb('readwrite',s=>{s.delete(id+':r');return s.put(r,id+':s')});stWipe(id,g)}}},
  drop:()=>stWipe(id,'',g)}}
/* 30.12: הפרדה שנקטעה באמצע (המסך נכבה, הדף נטען מחדש, נגמר הזיכרון) ממשיכה מאותה נקודה ולא מתחילה מאפס.
   ברשומה id+':r' נשמרים: g = שם המקטעים, p = כמה מהם מוכנים, sig = טביעת אצבע של השיר, כדי שלא יחוברו חלקים של שיר אחר */
const stSig=(L,R)=>{let a=2166136261,b=5381;const n=L.length,s=Math.max(1,Math.floor(n/20000));for(let i=0;i<n;i+=s){a=Math.imul(a^(L[i]&65535),16777619);b=(Math.imul(b,33)+(R[i]&65535))|0}return n+':'+(a>>>0).toString(36)+':'+(b>>>0).toString(36)};
const stGo=async(id,sig,N)=>{try{const r=await idb('readonly',s=>s.get(id+':r'));if(!r||r.sig!==sig||r.N!==N||!(r.p>0))return null;const k=await idb('readonly',s=>s.count(IDBKeyRange.bound(id+':s:'+r.g+':',id+':s:'+r.g+':\uffff')));return k>=r.p*N?r:null}catch{return null}};
const recPutBuf=async(id,f)=>{const buf=await f.arrayBuffer();await idb('readwrite',s=>s.put({v:3,buf,name:f.name||'song',type:f.type||''},id))};
/* all: גם הפרדה שעוד לא הסתיימה (כשמסירים את ההקלטה). בלי all היא נשארת, כדי שאפשר יהיה להמשיך אותה */
const stWipe=(id,keep,only,all)=>new Promise(ok=>{const r=indexedDB.open('hk-rec',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onerror=()=>ok();r.onsuccess=()=>{const D=r.result,done=()=>{D.close();ok()};try{const t=D.transaction('f','readwrite'),O=t.objectStore('f'),w=O.get(id+':r');w.onsuccess=()=>{const go=!all&&w.result?w.result.g:'';if(all)O.delete(id+':r');const q=O.openKeyCursor(IDBKeyRange.bound(id+':s:',id+':s:\uffff'));q.onsuccess=()=>{const c=q.result;if(!c)return;const has=g=>!!g&&c.key.startsWith(id+':s:'+g+':');if(only?has(only):!has(keep)&&!has(go))O.delete(c.key);c.continue()}};t.oncomplete=t.onerror=t.onabort=done}catch{done()}}});
async function stPut(id,b){const g=await stOpen(b),F=g.R*2,k=Date.now().toString(36);try{for(let i=0;i*F<g.n;i++){const d=await g.read(i*F,Math.min(g.n,(i+1)*F));await idb('readwrite',s=>s.put(d.buffer,id+':s:'+k+':'+i))}
  const r={v:2,C:g.C,R:g.R,n:g.n,F,g:k},T=stReader(id,r);await T.read(Math.max(0,g.n-100),g.n);await idb('readwrite',s=>s.put(r,id+':s'));stWipe(id,k)}catch(e){stWipe(id,'',k);throw e}}
/* כל קריאה של שיר או של כלים מהמכשיר עוברת כאן */
async function recGet(key){const x=await idb('readonly',s=>s.get(key));if(!x)return x;if(x.v===2)return stReader(key.slice(0,-2),x);if(x.v===4)return stReader4(key.slice(0,-2),x);if(x.v===3)return new File([x.buf],x.name,{type:x.type});return x}
/* הכלים השמורים לא נקראים: חוזרים לשיר המלא ומפרידים אותו שוב לבד. אם גם השיר לא נקרא, מבקשים לבחור אותו שוב */
async function stLost(id,go){if(busy||!ST[id])return false;let f=MEM[id];try{f=f||await recGet(id);if(f)await f.slice(0,4096).arrayBuffer()}catch{f=null}if(tape.id!==id||busy)return false;
 if(!f){recAsk();toast('השיר השמור לא נקרא מהמכשיר. בחר את הקובץ שוב, והוא יישמר בצורה יציבה יותר');return true}
 const t=el.currentTime;delete ST[id];save('recst',ST);delete MEM[id+':s'];MEM[id]=f;recPutBuf(id,f).catch(()=>{});stWipe(id);idb('readwrite',s=>s.delete(id+':s')).catch(()=>{});recSet(f,id);el.currentTime=t;ui();mixUi();last={};paint();if(go&&orig())play();
 setTimeout(()=>{if(tape.id===id&&orig()&&!busy&&!ST[id])proSep(id)},400);toast('הכלים השמורים לא נקראו, אז השיר המלא מתנגן ומופרד מחדש לכלים. זה קורה פעם אחת');return true}
function orig(){return tape.ok&&tape.id===P.song.id&&RC[tape.id]?.on!==0&&!$('#song').hidden}
const anc=()=>syn?syn.a:RC[tape.id]?.a||[],spb=()=>60/qpm(P.song),l0=i=>P.b.lines[i].t0,l1=i=>P.b.lines[i].t1;
const span=(A,i)=>{const n=(l1(A[i][1])-l0(A[i][1]))*spb(),x=A[i+1];return x?Math.min(x[0]-A[i][0],n*1.6):n};
function bAt(t){const A=anc().filter(a=>P.b.lines[a[1]]),T=Math.max(0,P.b.total-.01);if(!A.length)return syn?0:Math.min(T,t/spb());let i=A.length-1;while(i>=0&&A[i][0]>t+1e-3)i--;if(i<0)return 0;const[a,l]=A[i];return i===A.length-1?Math.min(T,l0(l)+(t-a)/spb()):Math.min(l1(l)-.01,l0(l)+Math.max(0,t-a)/span(A,i)*(l1(l)-l0(l)))}
function tOf(b,min){const A=anc().filter(a=>P.b.lines[a[1]]);if(!A.length)return b*spb();const l=lineAt(b);let k=-1,d=1e9;A.forEach((a,i)=>{if(a[1]!==l||min!=null&&a[0]<min-.01)return;const q=Math.abs(a[0]-(min??el.currentTime));if(q<d){d=q;k=i}});if(k<0){const z=A.at(-1);return Math.max(0,z[0]+(b-l0(z[1]))*spb())}return A[k][0]+(b-l0(l))/(l1(l)-l0(l))*span(A,k)}
/* 31.12: "הנמך שירה" כשאין עדיין כלים מופרדים (בזמן שההפרדה עם AI רצה, או בלעדיה): vremove.js מוריד רק את מה שנמצא באמצע, לפי תדר,
   ולא את כל האמצע כמו "שמאל פחות ימין". הגיטרה והפסנתר שבצדדים נשארים בעוצמה מלאה ובסטריאו, והבס, הבעיטה (מתחת ל-150Hz) והמצלתיים (מעל 9kHz) לא נוגעים.
   אם הדפדפן לא מריץ AudioWorklet, נשארת הדרך הישנה. ההשהיה של הצומת: VRL דגימות (46ms) */
const VRL=2048;let vrC=null;
function vrNode(c){return new AudioWorkletNode(c,'hk-vrm',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:'explicit',channelInterpretation:'speakers'})}
function vrUp(s,b,sp,r,lo){const c=ac;if(vrC===c||!c.audioWorklet||typeof AudioWorkletNode==='undefined')return;vrC=c;c.audioWorklet.addModule('vremove.js').then(()=>{if(!rg||ac!==c||rg.vr)return;const w=vrNode(c);s.connect(w);b.connect(w);w.connect(rg.wet);try{sp.disconnect();r.disconnect();lo.disconnect()}catch{}rg.vr=w}).catch(e=>{console.warn('vremove',e);vrC=null})}
function graph(){if(rg)return;const s=ac.createMediaElementSource(AU),out=ac.createGain(),dry=ac.createGain(),wet=ac.createGain(),sp=ac.createChannelSplitter(2),r=ac.createGain(),lo=ac.createBiquadFilter(),a=ac.createAnalyser();a.fftSize=256;r.gain.value=-1;lo.type='lowpass';lo.frequency.value=150;s.connect(dry).connect(out);s.connect(sp);sp.connect(wet,0);sp.connect(r,1);r.connect(wet);s.connect(lo).connect(wet);wet.connect(out);const cs=ac.createChannelSplitter(16),st={},an={},mt={},mg=ac.createChannelMerger(2),og=ac.createGain();og.gain.value=0;mg.connect(og);og.connect(out);out.channelCount=2;out.channelCountMode='explicit';out.channelInterpretation='speakers';s.connect(cs);const b=BE.node();b.connect(cs);b.connect(dry);b.connect(sp);b.connect(lo);const ps={},pk={};STEMS.forEach(([k])=>{const g=st[k]=ac.createGain(),m=mt[k]=ac.createGain(),n=an[k]=ac.createAnalyser();n.fftSize=256;m.connect(n);g.connect(out);const q=ps[k]=ac.createGain();q.gain.value=0;if(ac.createStereoPanner){const z=pk[k]=ac.createStereoPanner();q.connect(z).connect(out)}else q.connect(out)});const s2=ac.createGain(),mn=ac.createGain();mn.channelCount=1;mn.channelCountMode='explicit';mn.channelInterpretation='speakers';mn.gain.value=0;out.connect(a);const eq=eqMk();out.connect(s2).connect(eq.i);out.connect(mn).connect(eq.i);eq.o.connect(outN());rg={out,dry,wet,a,cs,st,an,mt,mg,og,ps,pk,s2,mn,eq};eqSet(1);rgain();vrUp(s,b,sp,r,lo)}
/* 29.12: כשהשיר המקורי מתנגן יחד עם הכלים (BE.og, שני הערוצים האחרונים), מה שנשמע הוא השיר המקורי עצמו, בסטריאו ובאיכות המלאה,
   ומכל כלי שמנמיכים מחסרים רק את החלק שהונמך. כל המחוונים למעלה = השיר המקורי בדיוק, בלי שום שינוי בצליל. בלי השיר המקורי: סכום הכלים, כמו קודם.
   out תמיד סטריאו, כדי שכלי בערוץ אחד ייכנס לשני הרמקולים גם כשהנגן מוציא יותר משמונה ערוצים. המדים (an) מקבלים את הכלי עצמו לפי העוצמה שלו (mt) */
/* 31.12: "השווה למקור" (abO): לרגע שומעים את השיר המקורי המלא, בלי ההנמכות, הסולו, ההזזה לצדדים, המונו ו"הנמך שירה", ובלחיצה נוספת חוזרים לשילוב שלך.
   המיקסר עצמו (hk.mix) לא משתנה, והמעבר חלק (אותם setTargetAtTime). לא נשמר: כל שינוי במיקסר מחזיר לשילוב שלך */
/* 31.12: בלי קליק ב"הנמך שירה" ובעוצמת ההקלטה: גם dry/wet/og עוברים בהדרגה (setTargetAtTime, כמו הכלים), ועוצמת ההקלטה (out) עוברת בהדרגה במחוון עצמו, כדי לא להתנגש בהשהיה וההמשך הרכים. בקריאה הראשונה, כשהגרף נבנה, הערכים נקבעים מיד,
   כדי שבתחילת הנגינה לא יישמעו לרגע כל הכלים פעמיים (ערך ההתחלה של GainNode הוא 1) */
var abO=false;
const rgain=()=>{if(rg&&rg.eq&&rg.i)eqSet();if(rg){const T=ac.currentTime,ini=!rg.i,G=(p,v,t)=>{if(ini){p.cancelScheduledValues(0);p.value=v}else p.setTargetAtTime(v,T,t)};if(ini)rg.out.gain.value=rvG(),lnA=rvG();const S=stm(),O=!!(S&&useB&&BE.og&&(BE.C-2===S.length||BE.C-2===S.length*2)),Cs=O?BE.C-2:BE.C,two=!!(S&&useB&&Cs===S.length*2);const vx=vox&&!abO;G(rg.dry.gain,S||vx?0:1,.012);G(rg.wet.gain,!S&&vx?1:0,.012);G(rg.og.gain,O?1:0,.012);
 if(rg.map!==S||rg.mk!==Cs+(O?'o':'')){rg.map=S;rg.mk=Cs+(O?'o':'');rg.cs.disconnect();(S||[]).forEach((k,i)=>{let x=rg.cs,o=i;if(two){x=ac.createChannelMerger(2);rg.cs.connect(x,2*i,0);rg.cs.connect(x,2*i+1,1);o=0}x.connect(rg.st[k],o);x.connect(rg.ps[k],o);x.connect(rg.mt[k],o)});if(O){rg.cs.connect(rg.mg,Cs,0);rg.cs.connect(rg.mg,Cs+1,1)}}
 const mo=ogMono()&&!abO;G(rg.s2.gain,mo?0:1,.02);G(rg.mn.gain,mo?1:0,.02);
 for(const[k]of STEMS){const e=S?(abO?1:eff(k)**1.5):0,p=rg.pk[k]&&!abO?stPn(k):0,c=O?(p?-1:e-1):0,r2=rg.pk[k]&&!two?Math.SQRT2:1,q=!S?0:O?(p?e*r2:0):e*(two?1.4:.99*r2);G(rg.st[k].gain,S?c:0,.012);G(rg.ps[k].gain,q,.012);if(rg.pk[k])G(rg.pk[k].pan,p,.02);G(rg.mt[k].gain,e*1.4,.012)}rg.i=1}};
function rplay(){qzLead();graph();rgain();P.wl=lineAt(beat());P.held=false;P.t0=0;P.on=true;wake(1);remember();const t0=el.currentTime;el.play().catch(rFail);ui();setTimeout(()=>{if(!P.on||!orig())return;if(ac&&ac.state!=='running'){acWake();toast('הדפדפן עצר את הצליל. לחץ על השהה ואז שוב על נגן')}else if(Math.abs(el.currentTime-t0)<.05&&!toBuf.busy&&!(useB&&!BE.buf))toast('השיר לא מתחיל לנגן. לחץ על השהה ואז שוב על נגן')},3000)}
/* כשנגן השמע של הטלפון לא מצליח לנגן את הקובץ (פורמט שהוא לא מכיר, הקלטת וואטסאפ, סרטון): מפענחים את הקובץ ומנגנים אותו מתוך AudioBuffer, כמו את הכלים */
/* השיר המלא מתוך AudioBuffer (beFull): באייפון ובאפליקציה של Claude תמיד, ובשאר הדפדפנים כשנגן השמע לא מצליח לטעון או לנגן את הקובץ
   (פורמט שהוא לא מכיר, הקלטת וואטסאפ, סרטון). הקובץ נקרא ל-ArrayBuffer ומפוענח (decAny), בלי שנגן השמע צריך לנגן אותו. לבדיקה במחשב: localStorage hk.wk=1 */
const WK=(()=>{const u=navigator.userAgent||'';try{const v=localStorage.getItem('hk.wk');if(v==='1')return true;if(v==='0')return false}catch{}return /iP(hone|ad|od)/.test(u)||/Macintosh/.test(u)&&navigator.maxTouchPoints>1||/Safari\//.test(u)&&!/Chrome|Chromium|CriOS|Edg|OPR|Android|Firefox/.test(u)})();
function beFull(b,id){BE.drop();BE.ferr=null;const k=BE.lk,n=$('#recN');if(n&&P.song.id===id&&!busy)n.textContent='מכין את השיר לנגינה…';BE.ready=(async()=>{try{let B=await decAny(b,44100);if(k===BE.lk){const C=Math.min(2,B.numberOfChannels),n=B.length,d=new Int16Array(n*C);for(let c=0;c<C;c++){const x=B.getChannelData(c);for(let p=0,q=c;p<n;p++,q+=C){const v=x[p];d[q]=v>=1?32767:v<=-1?-32768:v*32767}await rest()}B=null;BE.setPCM(d,C,44100);if(n&&P.song.id===id&&!busy)n.textContent=recNm(id);ui();paint()}}catch(e){if(k===BE.lk){BE.ferr=e;if(P.song.id===id){if(n&&!busy)n.textContent=recNm(id);toast(e&&e.ui||'הדפדפן לא הצליח לפתוח את הקובץ. נסה MP3 או M4A, או ״הקלט את השיר מרמקול״')}}}})()}
/* טוען את הקובץ לנגן, וזוכר איך לקרוא אותו שוב אם הטעינה תיכשל */
function beSet(b,id){const st=!!ST[id],key=st?id+':s':id,load=x=>st?BE.load(x,id):beFull(x,id);load(b);BE.again={load,read:async()=>{let x;try{x=await recGet(key)}catch{}return x||MEM[key]||b}}}
async function toBuf(id){if(useB||!tape.ok||tape.id!==id||toBuf.busy)return false;toBuf.busy=1;try{let f=MEM[id];try{f=f||await recGet(id)}catch{}if(!f||tape.id!==id||useB)return false;useB=true;AU.pause();AU.removeAttribute('src');AU.load();beSet(f,id);el.playbackRate=P.speed;ui();return true}finally{toBuf.busy=0}}
AU.addEventListener('error',()=>{if(AU.getAttribute('src')&&!useB&&tape.ok)toBuf(tape.id)});
async function rFail(e){const id=tape.id;if(BE.ferr&&LV&&LV.id===id&&LV.on&&!ST[id]){LV=null;let f=MEM[id];try{f=f||await recGet(id)}catch{}if(f){const t=BE.off;recSet(f,id);el.currentTime=t;ui();mixUi();return play()}}if(useB&&ST[id]&&(BE.ferr&&BE.ferr.stems||e&&e.stems)){console.warn('stems',(BE.ferr||e).why);P.on=false;ui();if(await stLost(id,true))return}if(!useB&&tape.ok&&await toBuf(id)){if(P.on)try{await BE.play();ui();return}catch(x){e=x}else return}
 P.on=false;ui();toast(useB&&BE.ferr&&BE.ferr.ui||e&&e.ui||(e&&e.name==='NotAllowedError'?'הדפדפן חסם את הצליל. לחץ שוב על נגן':useB&&!BE.buf&&ST[id]?'לא הצלחתי להכין את הכלים לנגינה. לחץ שוב על נגן':'הדפדפן לא הצליח לנגן את הקובץ. נסה MP3 או M4A, או ״הקלט את השיר מרמקול״'))}
/* 30.12: לולאה חלקה בשיר המקורי. עד עכשיו, בכל סיבוב של לולאה ההקלטה נעצרה והתחילה מחדש: רווח של כ-50ms וקליק בטלפון (BE),
   וקליק בנגן הרגיל (AU). עכשיו, בנגן הקבצים (BE, כל אייפון וכל שיר מופרד לכלים) הקפיצה לתחילת הלולאה נקבעת מראש בשעון של הצליל (BE.hop),
   עם מעבר רך של 8ms, בדיוק בסוף הלולאה. בנגן הרגיל הצליל יורד ל-0 ב-25ms לפני הקפיצה ועולה אחריה. lapDone: מה שקורה בסוף כל סיבוב */
function lapDone(){hdLoop();if(P.ramp&&P.speed<(P.rampTo||1)){P.speed=Math.min(P.rampTo||1,+(P.speed+.05).toFixed(2));ui()}}
function auFade(up){if(useB||!rg)return;const g=rg.out.gain,n=ac.currentTime;g.cancelScheduledValues(n);if(up){g.setValueAtTime(0,n);g.setValueAtTime(0,n+.03);g.linearRampToValueAtTime(rvG(),n+.07)}else{g.setValueAtTime(g.value,n);g.linearRampToValueAtTime(0,n+.025)}}
function rtick(){const t=el.currentTime;if(syn)return synUi();const lh=P.lh;if(lh&&lh.T&&!BE.hp){P.lh=null;if(useB&&BE.tm&&ac.currentTime>=lh.T&&P.loop)lapDone()}
 if(P.loop){if(P.lk!==P.loop){P.lk=P.loop;if(P.loop.s)P.rl=P.loop.s.slice();else{const a=tOf(P.loop[0]);P.rl=[a,Math.max(a+.3,tOf(P.loop[1]-.001,a))]}if(P.lh){P.lh=null;if(BE.hp)el.currentTime=t}}
  if(useB&&!P.lh&&BE.tm&&!BE.hp&&t>=P.rl[0]-.05&&t<P.rl[1]-.08&&P.rl[1]-t<.7){const h=P.lh={T:0};BE.hop(P.rl[1],P.rl[0]).then(T=>{if(P.lh===h){if(T)h.T=T;else P.lh=null}},()=>{if(P.lh===h)P.lh=null})}
  if(P.lh&&(P.lh.T||t<P.rl[1]-.02))return;P.lh=null;if(P.fd&&t<P.rl[1]-.06){P.fd=0;auFade(1)}
  if(!useB&&!P.fd&&t>=P.rl[1]-.06&&t<P.rl[1]-.02&&t>=P.rl[0]){P.fd=1;auFade(0)}
  if(t>=P.rl[1]-.02||t<P.rl[0]-.5){if(t>=P.rl[1]-.02)lapDone();el.currentTime=P.rl[0];if(P.fd){P.fd=0;auFade(1)}}return}
 if(P.lh){P.lh=null;if(BE.hp)el.currentTime=t}if(P.fd){P.fd=0;auFade(1)}
 if(qzTail(t))return;
 const l=lineAt(beat());if(P.wait&&l!==P.wl){el.pause();P.on=false;wake(0);P.held=true;ui();paint()}P.wl=l}
el.onended=()=>{if(syn)synEnd(1);P.on=false;wake(0);el.currentTime=0;P.beat0=0;ui();paint();if(!syn)setTimeout(afEnd,0)};
const rpos=f=>{P.loop=null;P.held=false;el.currentTime=f*(el.duration||0);P.wl=lineAt(beat());ui();paint()};
function rstep(d){const A=anc();if(A.length<2)return false;const t=el.currentTime;let i=A.length-1;while(i>=0&&A[i][0]>t+.05)i--;const x=A[Math.max(0,Math.min(A.length-1,i+d))];P.loop=null;P.held=false;el.currentTime=x[0];P.wl=x[1];ui();paint();return true}
function recSet(b,id){if(P.on)pause();if(tape.url)URL.revokeObjectURL(tape.url);if(!ST[id]&&lvHas(id)&&b!==null){tape={id,ok:true,url:null};LV.on=0;AU.pause();BE.drop();lvPlay();P.loop=null;P.held=false;return}AU.pause();BE.drop();useB=!!ST[id]||WK;tape={id,ok:true,url:useB?null:URL.createObjectURL(b)};if(useB){AU.removeAttribute('src');AU.load();beSet(b,id)}else AU.src=tape.url;el.playbackRate=P.speed;P.loop=null;P.held=false}
/* שיר שיש לו הקלטה ועוד אין לו כלים (למשל מהספרייה), או שיש לו כלים מהפרדה ישנה: מופרד לבד בפתיחה, פעם אחת בכל ביקור. מי שבחר לחזור להקלטה המלאה נשאר איתה */
const AUTS={};/* באפליקציה שבמחשב, שיר שהופרד במודל הקל מופרד שוב לבד במנוע החזק, ועד אז מנגנים עם הערוצים שכבר יש */
const dkUp=id=>!!(window.MSdesk&&MSdesk.on&&ST[id]&&RC[id]&&RC[id].q===2&&RC[id].en!=='rf');async function autoSep(id){if(AUTS[id]||RC[id]?.full||ST[id]&&!dkUp(id))return;if(ST[id]){let f=MEM[id];try{f=f||await recGet(id)}catch{}if(!f||P.song.id!==id)return}AUTS[id]=1;proSep(id)}
async function recLoad(){const id=P.song.id;if(tape.id===id)return;el.pause();tape={id,ok:false,url:tape.url};if(!RC[id])return;const key=ST[id]?id+':s':id;let b=MEM[key];try{b=b||await recGet(key)}catch{}/* הערוצים לא נשמרו במכשיר (למשל כי לא היה מקום): מנגנים את השיר המלא, ואפשר להפריד שוב */if(!b&&key!==id){b=MEM[id];try{b=b||await recGet(id)}catch{}if(b){delete ST[id];save('recst',ST)}}if(b&&ST[id]&&b.R===SRS){let f=MEM[id];try{f=f||await recGet(id)}catch{}if(f){b=f;delete ST[id];delete RC[id].full;save('recst',ST);delete MEM[id+':s'];stWipe(id);idb('readwrite',s=>s.delete(id+':s')).catch(()=>{})}}if(tape.id!==id||tape.ok||P.song.id!==id)return;if(b){const was=P.on,at=P.beat0;recSet(b,id);if(at>0&&orig())el.currentTime=tOf(at,0);if(was&&orig())play();autoSep(id)}ui();mixUi();last={};paint()}
const AUX=/\.(wav|mp3|m4a|aac|ogg|oga|flac|opus|webm|mp4|m4v|mov|caf|aif|aiff|amr|3gp|wma)$/i,NOTAU=x=>!AUX.test(x.name)&&!/^(audio|video)\//.test(x.type)&&!isZip(x)&&!!x.type,isZip=x=>/\.zip$/i.test(x.name)||/zip/i.test(x.type);
async function unz(f){/* קורא קובץ ZIP של ערוצים בלי ספרייה: stored או deflate */const b=new Uint8Array(await f.arrayBuffer()),v=new DataView(b.buffer);let e=-1;for(let i=b.length-22;i>=Math.max(0,b.length-65557);i--)if(v.getUint32(i,true)===0x06054b50){e=i;break}if(e<0)throw new Error('zip');
 const n=v.getUint16(e+10,true),out=[];let p=v.getUint32(e+16,true);const TY={wav:'audio/wav',mp3:'audio/mpeg',m4a:'audio/mp4',aac:'audio/aac',ogg:'audio/ogg',oga:'audio/ogg',opus:'audio/ogg',flac:'audio/flac',webm:'audio/webm'};
 for(let k=0;k<n;k++){if(v.getUint32(p,true)!==0x02014b50)break;const md=v.getUint16(p+10,true),cs=v.getUint32(p+20,true),fl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),lo=v.getUint32(p+42,true),nm=new TextDecoder().decode(b.subarray(p+46,p+46+fl)),base=nm.split('/').pop();p+=46+fl+xl+cl;
  if(!base||/(^|\/)(__MACOSX|\._)/.test(nm)||!AUX.test(base))continue;const st=lo+30+v.getUint16(lo+26,true)+v.getUint16(lo+28,true),raw=b.subarray(st,st+cs);let d;
  if(md===0)d=raw;else if(md===8)d=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());else continue;out.push(new File([d],base,{type:TY[base.split('.').pop().toLowerCase()]||'audio/*'}))}return out}
$('#recF').onchange=async e=>{let fs=[...e.target.files];const id=P.song.id;if(!fs.length||busy)return;e.target.value='';if(fs.some(isZip)){const z=[];try{for(const x of fs)z.push(...(isZip(x)?await unz(x):[x]))}catch{}fs=z.filter(x=>AUX.test(x.name)||/^audio\//.test(x.type));if(!fs.length){$('#recD').close();return toast('לא מצאתי קובצי שמע בתוך קובץ ה-ZIP')}}fs=fs.filter(x=>!NOTAU(x));if(!fs.length){$('#recD').close();return toast('הקובץ שבחרת הוא לא קובץ של שיר. בחר קובץ שמע, כמו MP3 או M4A, או סרטון שיש בו את השיר')}const f=fs[0];const many=fs.length>1;e.target.value='';RC[id]={q:many?2:0,name:many?f.name.replace(/[\s_.-]*(vocals?|bass|drums?|other|guitar|piano|instrumental).*$/i,'')||P.song.title:f.name,on:1,a:RC[id]?.as&&!RC[id].as.m?[]:RC[id]?.a||[]};delete ST[id];save('recst',ST);delete MEM[id];delete MEM[id+':s'];$('#recD').close();if(LV&&LV.id===id)LV=null;
 if(many){recSet(f,id);ui();return stemJob(id,say=>joinStems(fs,say,id))}MEM[id]=f;recSet(f,id);save('rec',RC);ui();mixUi();last={};paint();let ok=1;try{await idb('readwrite',s=>s.delete(id+':s'));stWipe(id);await recPutBuf(id,f)}catch{ok=0}if(!ok)toast('השיר מחובר, אבל הדפדפן לא שמר אותו. בפעם הבאה תצטרך לבחור אותו שוב');proSep(id)};
var pbW=0;const pbIns=id=>/instrumental|karaoke|playback|backing|minus|פלייבק|קריוקי|בלי שירה|ללא שירה|מינוס/i.test(RC[id]?.name||'');
/* קובץ שכבר בלי שירה (פלייבק רשמי, instrumental, karaoke): מתנגן כמו שהוא, בלי להשתיק ערוץ ובלי הפרדת AI, כדי שלא ייחתך כלי שמנגן את המנגינה */
function pbSet(id){if(pbW!==id||!stm())return;mxSync();const ins=pbIns(id);for(const[k]of STEMS){mix[k].s=false;mix[k].m=!ins&&k==='vocals'}mixed();if(ins){pbW=0;return toast('זה קובץ פלייבק בלי שירה, ולכן הוא מתנגן בדיוק כמו שהוא')}toast('הפלייבק מוכן: השיר המקורי בלי השירה. אפשר לנגן כבר עכשיו')}
/* כל שיר שמחברים או פותחים מופרד לבד בהפרדה המקצועית (AI). עד שהיא מוכנה מתנגן השיר המקורי, ולא טיוטה שנשמעת כמו מסנן.
   hk.aiX3 סופר ניסיונות שלא הסתיימו (למשל טלפון שנגמר לו הזיכרון והדף נטען מחדש): אחרי שניים ברצף זה מפסיק לקרות לבד, והכפתורים נשארים */
async function proSep(id){try{if(!AI.ok||busy||P.song.id!==id||!orig())return;if(pbW===id&&pbIns(id)){pbW=0;return toast('זה קובץ פלייבק בלי שירה, ולכן הוא מתנגן בדיוק כמו שהוא')}
 for(let i=0;i<16&&!(el.duration>0);i++)await new Promise(r=>setTimeout(r,250));if(busy||P.song.id!==id||!orig())return;
 if(el.duration>900)return toast('השיר מתנגן במלואו. ההפרדה המקצועית אפשרית בשירים של עד 15 דקות');
 if(AI.mode==='local'&&!window.MSdesk?.on&&(+load('aiX3',0)||0)>=2)return toast('ההפרדה המקצועית לא הסתיימה במכשיר הזה פעמיים. סגור אפליקציות אחרות ולחץ ״הפרד את השיר לכלים״, או נסה במחשב');
 $('#aiB').click()}catch(e){console.warn('proSep',e)}}
const recAsk=()=>{$('#recY').href=yt[P.song.id]?'https://www.youtube.com/watch?v='+yt[P.song.id]:'https://www.youtube.com/results?search_query='+encodeURIComponent(P.song.title+' '+(P.song.prot?P.song.artist:''));$('#recB').href='https://bandcamp.com/search?q='+encodeURIComponent(P.song.title);$('#recR').hidden=!tape.ok;$('#recD').showModal()};
$('#recQ').onclick=()=>$('#recD').close();
/* כשבפלייבק אין קובץ של השיר: לא מנגנים בשקט את הלהקה הממוחשבת. מבקשים לצרף את השיר, או להקליט אותו ממכשיר אחר. OGB: בחירה בלהקה, רק לביקור הזה */
const OGB={};let ogR_=null;
function ogNeed(){const id=P.song.id;return P.mode==='p'&&!$('#song').hidden&&!lw&&!TMP[id]&&!OGB[id]&&!(RC[id]&&RC[id].on===0)}
async function ogAsk(){const id=P.song.id;if(RC[id]&&!(tape.ok&&tape.id===id)){const key=ST[id]?id+':s':id;let b=MEM[key];try{b=b||await recGet(key)}catch{}if(b&&P.song.id===id){recSet(b,id);ui();mixUi();last={};paint();if(orig())return play()}}
 if(P.song.id!==id)return;$('#ogN').textContent=P.song.title+(P.song.artist?' · '+P.song.artist:'');$('#ogA').hidden=false;$('#ogR').hidden=true;$('#ogB').hidden=false;if(!$('#ogD').open)$('#ogD').showModal()}
function ogStop(keepIt){const r=ogR_;if(!r)return;ogR_=null;cancelAnimationFrame(r.raf);clearInterval(r.tm);r.keep=keepIt;try{r.src.disconnect()}catch{}try{r.mr.state!=='inactive'?r.mr.stop():r.fin()}catch{r.fin()}wake(0)}
async function ogRec(){if(ogR_||busy)return;
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){toast('ההקלטה לא זמינה בדפדפן הזה. אפשר להקליט באפליקציית ההקלטות של הטלפון ולבחור את הקובץ כאן.');return}
 let st;try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){toast(e&&e.name==='NotFoundError'?'לא נמצא מיקרופון במכשיר':'אין גישה למיקרופון כאן. אפשר לאשר גישה בהגדרות הדפדפן');return}
 audio();const mt=['audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';
 let mr;try{mr=new MediaRecorder(st,mt?{mimeType:mt}:undefined)}catch{try{mr=new MediaRecorder(st)}catch{st.getTracks().forEach(t=>t.stop());toast('ההקלטה לא זמינה בדפדפן הזה. אפשר להקליט באפליקציית ההקלטות של הטלפון ולבחור את הקובץ כאן.');return}}
 const id=P.song.id,ch=[],src=ac.createMediaStreamSource(st),an=ac.createAnalyser();an.fftSize=1024;src.connect(an);
 const r={st,mr,src,an,ch,id,t0:Date.now(),raf:0,tm:0,keep:0,done:0};
 r.fin=()=>{if(r.done)return;r.done=1;st.getTracks().forEach(t=>t.stop());if(!r.keep||P.song.id!==id)return;const ty=(mr.mimeType||mt||'audio/mp4').split(';')[0],b=new Blob(ch,{type:ty});if(b.size<2000||Date.now()-r.t0<5000){toast('ההקלטה קצרה מדי. נסה שוב, מתחילת השיר');return}const ext=/webm/.test(ty)?'webm':/ogg/.test(ty)?'ogg':'m4a',f=new File([b],(document.documentElement.lang==='en'?'Recording of ':'הקלטה של ')+P.song.title+'.'+ext,{type:ty});$('#ogD').close();OGB[id]=0;$('#recF').onchange({target:{files:[f],value:''}})};
 mr.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};mr.onstop=()=>r.fin();
 try{mr.start(1000)}catch{st.getTracks().forEach(t=>t.stop());toast('ההקלטה לא זמינה בדפדפן הזה. אפשר להקליט באפליקציית ההקלטות של הטלפון ולבחור את הקובץ כאן.');return}
 ogR_=r;wake(1);$('#ogA').hidden=true;$('#ogB').hidden=true;$('#ogR').hidden=false;
 const clk=()=>{const t=Math.floor((Date.now()-r.t0)/1000);$('#ogT').textContent='מקליט '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0');if(t>=600)ogStop(1)};clk();r.tm=setInterval(clk,500);
 const buf=new Uint8Array(512),cv=$('#ogC');const drw=()=>{if(ogR_!==r)return;an.getByteTimeDomainData(buf);const q=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(cv.width!==Math.round(w*q)){cv.width=Math.round(w*q);cv.height=Math.round(h*q)}const g=cv.getContext('2d');g.setTransform(q,0,0,q,0,0);g.clearRect(0,0,w,h);g.strokeStyle=getComputedStyle(cv).color||'#fff';g.lineWidth=1.5;g.beginPath();for(let i=0;i<buf.length;i++){const x=i/(buf.length-1)*w,y=h/2+(buf[i]-128)/128*h/2;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();r.raf=requestAnimationFrame(drw)};drw()}
$('#ogF').onclick=()=>{if(busy)return;$('#ogD').close();$('#recF').click()};$('#ogM').onclick=()=>ogRec();$('#ogE').onclick=()=>ogStop(1);$('#ogX').onclick=()=>{ogStop(0);$('#ogA').hidden=false;$('#ogB').hidden=false;$('#ogR').hidden=true};
$('#ogB').onclick=()=>{OGB[P.song.id]=1;$('#ogD').close();play()};$('#ogQ').onclick=()=>$('#ogD').close();$('#ogD').addEventListener('close',()=>{if(ogR_)ogStop(0)});
$('#oCb').onclick=()=>{if(busy)return;pbW=P.mode==='p'?P.song.id:0;$('#recF').click()};$('#oCm').onclick=()=>recAsk();$('#recX').onclick=()=>recAsk();$('#recR').onclick=()=>{const id=P.song.id;if(P.on)pause();if(syn)synEnd(0);if(LV&&LV.id===id)LV=null;delete RC[id];delete ST[id];save('recst',ST);delete MEM[id];delete MEM[id+':s'];save('rec',RC);stWipe(id,'','',1);idb('readwrite',s=>{s.delete(id+':s');s.delete(id+':n');return s.delete(id)}).catch(()=>{});el.removeAttribute('src');el.load();tape={id,ok:false,url:tape.url};P.beat0=0;$('#recD').close();ui();mixUi();last={};paint();toast('ההקלטה הוסרה')};
$('#src').onclick=e=>{const v=e.target.dataset.src;if(v==null)return;if(v==='1'&&!tape.ok)return recAsk();if(!tape.ok||(RC[tape.id].on!==0)===(v==='1'))return;if(P.on)pause();if(syn)synEnd(0);RC[tape.id].on=+v;save('rec',RC);P.loop=null;P.beat0=0;ui();mixUi();last={};paint()};
$('#recV').oninput=e=>{rv=+e.target.value;if(rg&&ac){const g=rg.out.gain,n=ac.currentTime;try{g.cancelScheduledValues(n);g.setTargetAtTime(rvG(),n,.015)}catch{g.value=rvG()}lnA=rvG()}rgain()};/* 31.12: ״הנמך שירה״ משתיק את ערוץ השירה שה-AI הפריד. בלי ערוצים אין הנמכה לפי תדרים, כי היא נשמעת כמו EQ: מחכים להפרדה */
$('#recK').onclick=()=>{if(vox){vox=false;audio();graph();rgain();ui();return}if(!stm())return toast(busy?'השירה תונמך כשההפרדה עם AI תסתיים':'קודם מפרידים את השיר לכלים, ואז אפשר להנמיך את השירה');const c=mix.vocals;if(!c)return;c.m=!c.m;c.s=false;save('mix',mix);gains();mixUi();toast(c.m?'השירה מושתקת':'השירה חזרה')};{const K=$('#recSk');if(K)K.onclick=qzBtn}{const L=$('#recLn');if(L)L.onclick=()=>{PF.ln=PF.ln===false;savePf();lnSet();ui();toast(PF.ln!==false?'עוצמה אחידה: השיר המקורי יתנגן בעוצמה דומה לשאר השירים':'השיר המקורי חזר לעוצמה המקורית שלו')}}$('#recT').onclick=()=>{PF.rp=!PF.rp;savePf();audio();graph();ui();toast(PF.rp?'ההקלטה תעבור סולם יחד עם האקורדים':'ההקלטה חזרה לסולם המקורי שלה')};
/* צבע קול טבעי: כשההקלטה עוברת סולם או מואטת, pshift.js שומר על הצבע של הקול והכלים (הפורמנטים), כדי ששירה שעלתה סולם לא תישמע כמו סנאי ושירה שירדה לא תישמע כמו ענק. דולק כברירת מחדל. נשמר בתוך hk.prof (שדה fm), בלי מפתח חדש */
const psFm=()=>{try{if(psN)psN.port.postMessage({f:PF.fm!==false})}catch{}};
$('#recFm').onclick=()=>{PF.fm=PF.fm===false;savePf();psFm();ui();toast(PF.fm?'הקול והכלים שומרים על הצבע הטבעי שלהם גם בסולם אחר':'ההקלטה עוברת סולם בלי שמירה על צבע הקול')};
/* 31.12: "צליל" בשיר המקורי: שלושה מחוונים (נמוכים, אמצע, גבוהים, ±12dB) והגדרות מוכנות (שטוח, רמקול טלפון, חם, בהיר, פחות חריף, בס חזק),
   כדי שההקלטה תישמע טוב ברמקול של טלפון, באוזניות או במערכת, ושהנגן ישמע טוב יותר את הטווח של הכלי שלו.
   שלושה מסננים (lowshelf 180Hz, peaking 2.5kHz, highshelf 7kHz) יושבים אחרי ימין ושמאל, מונו והעברת הסולם, ממש לפני הרמקולים. בשטוח (ברירת המחדל) הם שקופים לגמרי.
   ב"השווה למקור" הצליל חוזר לשטוח לרגע. כשמגבירים, העוצמה הכללית יורדת קצת כדי שלא יהיה עיוות. השינוי רך, בלי קליק, גם תוך כדי נגינה. ההגדרה שייכת למכשיר ולרמקול ולא לשיר,
   ולכן נשמרת בתוך hk.prof (שדה eq), בלי מפתח חדש. ההורדה לקובץ נשארת בצליל המקורי */
const EQP=[['flat','שטוח',0,0,0],['phone','רמקול טלפון',6,2,-2],['warm','חם',3,-1,-3],['bright','בהיר',-1,1,4],['soft','פחות חריף',0,-4,-2],['bass','בס חזק',6,0,0]],EQB=[['l','נמוכים'],['m','אמצע'],['h','גבוהים']];
function eqV(){const e=PF.eq,c=x=>Math.max(-12,Math.min(12,Math.round(+x||0)));return e&&typeof e==='object'?{l:c(e.l),m:c(e.m),h:c(e.h)}:{l:0,m:0,h:0}}
function eqName(){const v=eqV(),p=EQP.find(p=>p[2]===v.l&&p[3]===v.m&&p[4]===v.h);return p?p[1]:'מותאם אישית'}
function eqMk(){const i=ac.createGain(),l=ac.createBiquadFilter(),m=ac.createBiquadFilter(),h=ac.createBiquadFilter(),o=ac.createGain();i.channelCount=2;i.channelCountMode='explicit';i.channelInterpretation='speakers';l.type='lowshelf';l.frequency.value=180;m.type='peaking';m.frequency.value=2500;m.Q.value=.8;h.type='highshelf';h.frequency.value=7000;i.connect(l).connect(m).connect(h).connect(o);return{i,l,m,h,o}}
function eqSet(now){const q=rg&&rg.eq;if(!q||!ac)return;const v=abO?{l:0,m:0,h:0}:eqV(),t=ac.currentTime,g=10**(-Math.max(0,v.l,v.m,v.h)*.6/20),S=(p,x)=>{try{p.cancelScheduledValues(t);if(now)p.value=x;else p.setTargetAtTime(x,t,.03)}catch{p.value=x}};S(q.l.gain,v.l);S(q.m.gain,v.m);S(q.h.gain,v.h);S(q.o.gain,g)}
function eqUi(){const B=$('#recEqB');if(!B)return;const v=eqV(),flat=!v.l&&!v.m&&!v.h,n=eqName(),bn=B.querySelector('.eqN');if(bn&&bn.textContent!==n)bn.textContent=n;B.setAttribute('aria-pressed',!flat);const D=$('#recEq');if(!D)return;B.setAttribute('aria-expanded',!D.hidden);
 if(!D._b){D._b=1;D.innerHTML=`<div class="row eqP" role="group" aria-label="הגדרות צליל מוכנות">${EQP.map(p=>`<button type="button" class="btn" data-eqp="${p[0]}" aria-pressed="false">${p[1]}</button>`).join('')}</div>${EQB.map(([k,t])=>`<label class="eqL"><span>${t}</span><input type="range" min="-12" max="12" step="1" data-eq="${k}" aria-valuetext="0dB"><bdi class="ltr small" data-eqv="${k}">0dB</bdi></label>`).join('')}<p class="small eqH">אחרי ימין ושמאל, מונו והעברת הסולם. ההורדה לקובץ נשארת בצליל המקורי.</p>`;
  D.addEventListener('click',e=>{const b=e.target.closest('[data-eqp]');if(!b)return;const p=EQP.find(p=>p[0]===b.dataset.eqp);if(!p)return;PF.eq={l:p[2],m:p[3],h:p[4]};savePf();audio();graph();eqSet();eqUi();toast('צליל ההקלטה: '+p[1])});
  D.addEventListener('input',e=>{const r=e.target.closest('[data-eq]');if(!r)return;const v=eqV();v[r.dataset.eq]=+r.value;PF.eq=v;savePf();if(ac&&rg)eqSet();eqUi()})}
 for(const[k]of EQB){const r=D.querySelector(`[data-eq="${k}"]`),o=D.querySelector(`[data-eqv="${k}"]`),x=v[k],s=(x>0?'+':x<0?'−':'')+Math.abs(x)+'dB';if(r&&+r.value!==x)r.value=x;if(r)r.setAttribute('aria-valuetext',s);if(o&&o.textContent!==s)o.textContent=s}
 for(const b of D.querySelectorAll('[data-eqp]')){const p=EQP.find(p=>p[0]===b.dataset.eqp),on=p&&p[2]===v.l&&p[3]===v.m&&p[4]===v.h;if(b.getAttribute('aria-pressed')!==String(on))b.setAttribute('aria-pressed',on)}}
{const B=$('#recEqB');if(B)B.onclick=()=>{const D=$('#recEq');if(!D)return;D.hidden=!D.hidden;eqUi();if(!D.hidden)D.querySelector('[aria-pressed="true"],[data-eqp]')?.focus()};eqUi()}
/* sync: tap once at the start of every line */
$('#song').addEventListener('click',e=>{if(!e.target.closest('[data-syn]')||!orig())return;if(P.on)pause();P.loop=null;P.wait=false;P.view='lyrics';const st=()=>{syn={a:[],n:0};el.currentTime=0;speed(1);last={};sheet();play();synUi();$('#synN').focus()};if(P.mode==='p'){go(P.song.id,'b');setTimeout(st,80)}else st()});
function tap(i){if(!syn)return;i=i??syn.n;const t=+el.currentTime.toFixed(2);syn.a=syn.a.filter(a=>a[0]<t-.05);syn.a.push([t,i]);syn.n=(i+1)%P.b.lines.length;synUi();paint()}
function synUi(){const L=P.b.lines[syn.n],t=L?L.segs.map(s=>s.t).join('').trim()||L.segs.map(s=>s.c?P.b.bars[s.bar].name:'').join(' '):'';const x=(syn.a.length?'הבאה: ':'כשהשורה הראשונה מתחילה, לחץ: ')+t;if($('#synT').textContent!==x)$('#synT').textContent=x}
function synEnd(keepIt){const s=syn;if(!s)return;if(P.on)pause();syn=null;if(keepIt&&s.a.length){RC[tape.id].a=s.a;RC[tape.id].as={m:1};save('rec',RC);toast('הסנכרון נשמר')}el.currentTime=0;ui();last={};paint()}
$('#synN').onclick=()=>tap();$('#synU').onclick=()=>{const a=syn?.a.pop();if(a){syn.n=a[1];synUi();paint()}};$('#synE').onclick=()=>synEnd(1);
/* סולם ההקלטה המקורית: האתר מקשיב לקובץ שצורף, משווה את הצלילים שבו לאקורדים שבדף, ומציע להעביר את האקורדים לסולם של ההקלטה. נשמר בתוך hk.rec (שדה kd), בלי מפתח חדש */
const kdFft=(re,im)=>{const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
 for(let l=2;l<=n;l<<=1){const a=-2*Math.PI/l,wr=Math.cos(a),wi=Math.sin(a),h=l>>1;for(let i=0;i<n;i+=l){let cr=1,ci=0;for(let k=0;k<h;k++){const p=i+k,q=p+h,xr=re[q]*cr-im[q]*ci,xi=re[q]*ci+im[q]*cr;re[q]=re[p]-xr;im[q]=im[p]-xi;re[p]+=xr;im[p]+=xi;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t}}}};
/* x: מונו, sr: קצב דגימה. מחזיר כרומה (12) וכוונון בסנטים */
async function kdChroma(x,sr){const N=sr<16e3?4096:8192,H=N/2,win=new Float32Array(N);for(let i=0;i<N;i++)win[i]=.5-.5*Math.cos(2*Math.PI*i/N);
 const lo=Math.floor(60*N/sr),hi=Math.min(N/2-2,Math.ceil(2200*N/sr)),nf=Math.max(0,Math.floor((x.length-N)/H)),step=Math.max(1,Math.floor(nf/700));
 const re=new Float32Array(N),im=new Float32Array(N),mg=new Float32Array(N/2),bg=new Float32Array(N/2),pk=[];let tc=0,ts=0;
 for(let f=0,c=0;f<nf;f+=step,c++){const o=f*H;let e=0;for(let i=0;i<N;i++){const v=x[o+i]*win[i];re[i]=v;im[i]=0;e+=v*v}if(e<1e-6)continue;kdFft(re,im);
  for(let k=lo-8;k<=hi+8;k++)mg[k]=Math.log1p(1e3*Math.hypot(re[k],im[k])/Math.sqrt(e));
  /* רק צלילים: כל נקודה מעל הממוצע של הסביבה שלה (כשליש אוקטבה), כך שתופים ורעש לא נספרים */
  for(let k=lo;k<=hi;k++){const w=Math.max(3,Math.round(k*.06));let s=0;for(let j=k-w;j<=k+w;j++)s+=mg[j];bg[k]=s/(2*w+1)}
  const fr=[];for(let k=lo+1;k<hi;k++){const v=mg[k]-bg[k];if(v>.25&&mg[k]>mg[k-1]&&mg[k]>=mg[k+1]){const a=mg[k-1],b=mg[k],d=mg[k+1],dd=(a-2*b+d),p=dd<0?.5*(a-d)/dd:0,hz=(k+p)*sr/N,m=69+12*Math.log2(hz/440);fr.push([m,v]);const ph=2*Math.PI*(m-Math.round(m));tc+=v*Math.cos(ph);ts+=v*Math.sin(ph)}}
  pk.push(fr);if(!(c%40))await rest()}
 const tune=Math.atan2(ts,tc)/(2*Math.PI),ch=new Array(12).fill(0);
 for(const fr of pk){const cf=new Float64Array(12);let s=0;for(const[m,v]of fr){const q=m-tune,r=Math.round(q);if(Math.abs(q-r)>.35)continue;cf[((r%12)+12)%12]+=v;s+=v}if(s>0)for(let i=0;i<12;i++)ch[i]+=Math.sqrt(cf[i]/s)}
 return{ch,tune:Math.round(tune*100),n:pk.length}}
/* תבנית מהאקורדים שבדף, בסולם הכתוב (בלי הזזה) */
function kdTpl(song){const b=build0(song,0,3),t=new Array(12).fill(0);let n=0;for(const B of b.bars){if(!B.pcs||!B.t)continue;const L=B.len||1;n+=L;B.pcs.forEach((p,i)=>{t[p]+=L*(i===0?1.5:i===2?1.1:1)});if(B.t.b!=null)t[B.t.b]+=L*.5}if(n<4)return null;/* גם ההרמוניות של כל צליל נשמעות בהקלטה: קווינטה (פי 3) וטרצה (פי 5) מעליו */return t.map((v,i)=>v+.6*t[(i+5)%12]+.4*t[(i+8)%12])}
const kdCor=(a,b)=>{const ma=a.reduce((s,v)=>s+v,0)/12,mb=b.reduce((s,v)=>s+v,0)/12;let x=0,y=0,z=0;for(let i=0;i<12;i++){const p=a[i]-ma,q=b[i]-mb;x+=p*q;y+=p*p;z+=q*q}return y&&z?x/Math.sqrt(y*z):0};
const KDC=.05;
/* r: בכמה חצאי טונים ההקלטה גבוהה מהאקורדים הכתובים (-6 עד 5). c: הפער בין ההתאמה הטובה לשנייה */
function kdMatch(ch,tp){const sc=[];for(let r=0;r<12;r++){const rt=tp.map((_,i)=>tp[((i-r)%12+12)%12]);sc.push([kdCor(ch,rt),r])}sc.sort((a,b)=>b[0]-a[0]);const r=((sc[0][1]+6)%12)-6;return{r,s:+sc[0][0].toFixed(3),c:sc[0][0]>=.5?+(sc[0][0]-sc[1][0]).toFixed(3):0}}
let kdRun=0;/* 31.12: עוצמה אחידה לשיר המקורי. הקלטות שונות מאוד בעוצמה (שיר חדש ומאסטר חזק מול תקליט ישן ושקט), ולכן במעבר בין שירים, או בין השיר המקורי ללהקת הליווי, הצליל קפץ. העוצמה של ההקלטה נמדדת פעם אחת, אחרי זיהוי הסולם, לפי ITU-R BS.1770 (שקלול K, חלונות של 400ms, סף מוחלט ויחסי), ומכוונת ל-14- LUFS בערך. הקלטה חזקה מונמכת (עד 10dB), והקלטה שקטה מוגברת רק כשיש לה מקום (עד 6dB, והשיא נשאר מתחת ל-0.8), ולכן בלי עיוות ובלי מגביל. נשמר בתוך הרשומה של ההקלטה, RC[id].ln ב-hk.rec, והמתג ב-hk.prof (PF.ln), בלי מפתח חדש. "קובץ מהשיר המקורי" בחלון "הורד פלייבק" לא משתנה */
let lnRun=0,lnA=null;const LNT=-14;
function lnMeasure(C,sr){const H=Math.round(.1*sr),n=C[0].length,N=Math.floor(n/H);if(N<4)return null;const q=new Float64Array(N);let pk=0;
 const A=10**(4/40),w1=2*Math.PI*1681/sr,c1=Math.cos(w1),s1=2*Math.sqrt(A)*Math.sin(w1)/(2*.7071),d1=(A+1)-(A-1)*c1+s1,b0=A*((A+1)+(A-1)*c1+s1)/d1,b1=-2*A*((A-1)+(A+1)*c1)/d1,b2=A*((A+1)+(A-1)*c1-s1)/d1,a1=2*((A-1)-(A+1)*c1)/d1,a2=((A+1)-(A-1)*c1-s1)/d1,
  w2=2*Math.PI*38/sr,c2=Math.cos(w2),l2=Math.sin(w2),d2=1+l2,e0=(1+c2)/2/d2,e1=-(1+c2)/d2,f1=-2*c2/d2,f2=(1-l2)/d2;
 for(const x of C){let x1=0,x2=0,y1=0,y2=0,z1=0,z2=0;for(let k=0;k<N;k++){let t=0;for(let i=k*H,e=i+H;i<e;i++){const v=x[i],a=v<0?-v:v;if(a>pk)pk=a;const y=b0*v+b1*x1+b2*x2-a1*y1-a2*y2,z=e0*y+e1*y1+e0*y2-f1*z1-f2*z2;x2=x1;x1=v;y2=y1;y1=y;z2=z1;z1=z;t+=z*z}q[k]+=t}}
 const ms=[];for(let k=0;k+4<=N;k++)ms.push((q[k]+q[k+1]+q[k+2]+q[k+3])/(4*H));
 const L=m=>-.691+10*Math.log10(m||1e-12),avg=a=>a.reduce((t,v)=>t+v,0)/a.length;let g=ms.filter(m=>L(m)>-70);if(!g.length)return null;const rel=L(avg(g))-10;g=g.filter(m=>L(m)>rel);if(!g.length)return null;
 return{l:+L(avg(g)).toFixed(1),p:+pk.toFixed(3)}}
const lnGain=v=>{let g=10**((LNT-v.l)/20);if(g>1)g=Math.max(1,Math.min(g,.8/Math.max(v.p,.01),2));else g=Math.max(g,.316);return Math.abs(20*Math.log10(g))<.5?1:+g.toFixed(3)};
const lnG=()=>{if(PF.ln===false)return 1;const v=tape&&tape.id&&RC[tape.id]&&RC[tape.id].ln;return v&&v.g||1};
const rvG=()=>rv*lnG();
function lnSet(){if(!rg||!ac)return;const v=rvG();if(lnA===v)return;lnA=v;const g=rg.out.gain,n=ac.currentTime;try{g.cancelScheduledValues(n);g.setTargetAtTime(v,n,.25)}catch{g.value=v}}
function lnBtn(){const L=$('#recLn');if(!L)return;const v=RC[tape.id]&&RC[tape.id].ln,on=PF.ln!==false;L.setAttribute('aria-pressed',on);const d=$('#recLnD');if(d){const g=on&&v&&v.g&&v.g!==1?20*Math.log10(v.g):0;d.textContent=g?(g>0?'+':'−')+Math.abs(g).toFixed(1)+'dB':'';d.hidden=!g}lnSet()}
async function lnGo(id){const R=RC[id];if(lnRun||kdRun||!R||R.ln)return;lnRun=1;const done=v=>{if(RC[id]===R){R.ln=v;save('rec',RC)}};
 try{let f=MEM[id];try{f=f||await recGet(id)}catch{}if(!f||!f.arrayBuffer)return done({x:1});let B=null;try{B=await new OfflineAudioContext(1,1,16000).decodeAudioData(await f.arrayBuffer())}catch{}if(!B)return done({x:1});if(!R.wf)R.wf=wfMake(B,16000);
  const n=Math.min(B.length,16000*480),C=[];for(let c=0;c<Math.min(2,B.numberOfChannels);c++)C.push(B.getChannelData(c).subarray(0,n));B=null;const v=lnMeasure(C,16000);done(v?{...v,g:lnGain(v)}:{x:1})}catch{done({x:1})}finally{lnRun=0;if(tape.id===id&&P.song.id===id){ui();wfK='';wfDraw()}}}
/* 31.12: "מפת הגל" של השיר המקורי: מעל פס המיקום בנגן מצויר הגל של ההקלטה עצמה (עוצמה לאורך השיר), החלק שכבר נוגן בצבע ההדגשה והשאר בלבן פלטינה,
   עם קו דק בכל תחילת חלק כשהשורות מסונכרנות להקלטה. כך רואים איפה השיר שקט ואיפה הוא נכנס, איפה הפזמון והסולו, וקופצים בהקשה או בגרירה על הגל.
   הגל נמדד פעם אחת, באותו פענוח של "עוצמה אחידה" (או בפענוח קצר ב-8kHz להקלטות ישנות), ונשמר בתוך hk.rec (שדה wf: 300 תווים), בלי מפתח חדש.
   פס המיקום עצמו נשאר הרכיב הנגיש (מקלדת וקורא מסך), והגל מוסתר מקורא המסך */
const WFN=300;
function wfMake(B,sr){try{const n=B.length,k=Math.min(2,B.numberOfChannels),C=[];for(let c=0;c<k;c++)C.push(B.getChannelData(c));if(n<sr)return null;let o='';
 for(let i=0;i<WFN;i++){const a=Math.floor(i*n/WFN),z=Math.floor((i+1)*n/WFN),st=Math.max(1,Math.floor((z-a)/600));let e=0,m=0;for(const d of C)for(let j=a;j<z;j+=st){e+=d[j]*d[j];m++}
  const db=m?10*Math.log10(e/m+1e-12):-99;o+=Math.max(0,Math.min(35,Math.round((db+50)/44*35))).toString(36)}
 return{s:o,d:+(n/sr).toFixed(2)}}catch{return null}}
let wfRun=0,wfK='',wfDn=0;
async function wfGo(id){const R=RC[id];if(wfRun||kdRun||lnRun||!R||R.wf)return;wfRun=1;
 try{let f=MEM[id];try{f=f||await recGet(id)}catch{}if(!f||!f.arrayBuffer){R.wf={x:1};return}let B=null;try{B=await new OfflineAudioContext(1,1,8000).decodeAudioData(await f.arrayBuffer())}catch{}
  const v=B&&wfMake(B,8000);B=null;if(RC[id]===R){R.wf=v||{x:1};save('rec',RC)}}catch{if(RC[id]===R)R.wf={x:1}}finally{wfRun=0;if(tape.id===id&&P.song&&P.song.id===id){wfK='';paint()}}}
function wfEl(){let cv=$('#wfX');if(cv)return cv;const p=$('#pos');if(!p)return null;cv=document.createElement('canvas');cv.id='wfX';cv.className='nc';cv.hidden=true;cv.setAttribute('aria-hidden','true');cv.title='הגל של ההקלטה. הקש או גרור כדי לקפוץ למקום בשיר';p.before(cv);
 const fr=e=>{const r=cv.getBoundingClientRect();let x=(e.clientX-r.left)/Math.max(1,r.width);if(getComputedStyle(p).direction==='rtl')x=1-x;return Math.max(0,Math.min(1,x))};
 cv.addEventListener('pointerdown',e=>{if(!orig())return;wfDn=1;try{cv.setPointerCapture(e.pointerId)}catch{}if(wfA!=null){const x=fr(e);wfSel=[x,x];wfK='';wfDraw()}else rpos(fr(e));e.preventDefault()});
 cv.addEventListener('pointermove',e=>{if(!wfDn||!orig())return;if(wfSel){wfSel[1]=fr(e);wfK='';wfDraw()}else rpos(fr(e))});
 const up=e=>{wfDn=0;const S=wfSel;if(!S)return;wfSel=null;if(e&&e.type==='pointercancel'){wfK='';wfDraw();return}const d=el.duration||0;if(Math.abs(S[1]-S[0])*d>=.5)wfLoop(S[0]*d,S[1]*d);else wfLoop(wfA,S[1]*d)};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('lostpointercapture',up);
 /* כפתור "לולאה על קטע" בשורת הזמנים, מתחת לגל */
 const t=$('#tmr');if(t&&!$('#wfL')){const b=document.createElement('button');b.type='button';b.id='wfL';b.className='nc';b.hidden=true;b.setAttribute('aria-pressed','false');b.title=WFLT;b.onclick=wfBtn;t.insertBefore(b,$('#tTot'))}
 /* שורת הסמנים, מתחת לשורת הזמנים */
 if(t&&!$('#wfMk')){const r=document.createElement('div');r.id='wfMk';r.className='nc';r.hidden=true;r.setAttribute('role','group');r.setAttribute('aria-label','סמנים בהקלטה');r.onclick=wfMkClick;t.after(r)}
 return cv}
function wfDraw(){const cv=wfEl();if(!cv)return;const R=orig()&&RC[tape.id],w=R&&R.wf,ok=!!(w&&w.s);if(cv.hidden===ok)cv.hidden=!ok;wfUi(ok);if(!ok){wfK='';return}if(!cv.offsetParent)return;
 const W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;const q=Math.min(2,devicePixelRatio||1),d=el.duration||w.d||1,f=Math.max(0,Math.min(1,el.currentTime/d)),rtl=getComputedStyle($('#pos')).direction==='rtl',
  A=anc().filter(a=>{const L=P.b.lines[a[1]],Q=P.b.lines[a[1]-1];return L&&Q&&Q.sec!==L.sec}),th=document.body.className+'|'+(document.documentElement.className||''),LR=wfRange(d),key=[tape.id,W,H,q,Math.round(f*W*q),rtl,A.length,th,LR?LR.map(x=>x.toFixed(3)).join('-'):'',wfA==null?'':wfA.toFixed(2),wfMk().join('-')].join(',');if(key===wfK)return;wfK=key;
 if(cv.width!==Math.round(W*q)||cv.height!==Math.round(H*q)){cv.width=Math.round(W*q);cv.height=Math.round(H*q)}const g=cv.getContext('2d');g.setTransform(q,0,0,q,0,0);g.clearRect(0,0,W,H);
 const cs=getComputedStyle(cv),acc=cs.color,ink=cs.getPropertyValue('--ink').trim()||'#f5f4f2',s=w.s,n=s.length,bw=3,N=Math.max(8,Math.floor(W/bw)),mid=H/2,X=x=>rtl?W-x:x;
 for(let i=0;i<N;i++){const a=Math.floor(i*n/N),z=Math.max(a+1,Math.floor((i+1)*n/N));let m=0;for(let j=a;j<z;j++)m=Math.max(m,parseInt(s[j],36)||0);
  const h=Math.max(1,(m/35)**1.4*(H-4)),x0=i*bw,pl=(i+.5)/N<=f;g.globalAlpha=pl?1:.3;g.fillStyle=pl?acc:ink;g.fillRect(rtl?W-x0-bw+1:x0,mid-h/2,bw-1,h)}
 g.globalAlpha=.55;g.fillStyle=ink;for(const[t]of A){if(!(t>0))continue;const x=Math.round(X(t/d*W));g.fillRect(x,0,1,3);g.fillRect(x,H-3,1,3)}
 if(LR){const a=X(LR[0]*W),z=X(LR[1]*W),l=Math.min(a,z),r=Math.max(a,z);g.globalAlpha=.16;g.fillStyle=acc;g.fillRect(l,0,Math.max(1,r-l),H);g.globalAlpha=.9;g.fillRect(Math.round(l)-.5,0,1,H);g.fillRect(Math.round(r)-.5,0,1,H)}
 {const M=wfMk();if(M.length){g.fillStyle=acc;for(const t of M){const x=Math.round(X(Math.min(1,t/d)*W));g.globalAlpha=.5;g.fillRect(x-.5,0,1,H);g.globalAlpha=1;g.beginPath();g.moveTo(x-4,0);g.lineTo(x+4,0);g.lineTo(x,6);g.closePath();g.fill()}}}
 if(wfA!=null&&!wfSel){const x=Math.round(X(Math.min(1,wfA/d)*W));g.globalAlpha=.9;g.fillStyle=acc;g.fillRect(x-.5,0,1,H);g.beginPath();g.arc(x,3,2.5,0,7);g.fill()}
 g.globalAlpha=1;g.fillStyle=acc;g.fillRect(Math.round(X(f*W))-.75,0,1.5,H)}

/* 31.12: "לולאה על קטע" בשיר המקורי: לולאה על כל קטע בהקלטה, לפי שניות ולא לפי שורות, כדי לתרגל סולו, פתיחה או מעבר מסובך שוב ושוב,
   גם בלי סנכרון ובלי מילים. לוחצים בתחילת הקטע ושוב בסופו (גם תוך כדי נגינה, או במקש R), או לוחצים פעם אחת וגוררים על הגל מההתחלה עד הסוף.
   הקטע מסומן על הגל בצבע ההדגשה. הלולאה עוברת דרך אותו מנגנון של הלולאה החלקה (P.rl), ולכן עובדת עם מהירות, סולם, כלים מופרדים ומונה הסיבובים.
   לא נשמר (כמו שאר הלולאות), ולכן בלי מפתח חדש */
/* 31.12: "דלג על שקט" בשיר המקורי, לפי ההנחיה של הבעלים שהפלייבק מהשיר המקורי יישמע טוב יותר. הרבה קבצים מתחילים בכמה שניות של שקט
   (הקלטה מהטלפון, ייצוא מתוכנה, תקליט) ונגמרים בשקט ארוך, ולכן אחרי "נגן" הנגן חיכה בלי לדעת מתי השיר נכנס, וברשימת נגינה עם "המשך אוטומטי"
   היה רווח מת בין השירים. עכשיו, לפי מפת הגל שכבר נמדדה (hk.rec, שדה wf), נגינה מתחילת השיר קופצת לרגע שלפני הצליל הראשון,
   והשיר נגמר מעט אחרי הצליל האחרון (ואז ממשיך כמו בסוף רגיל: חזרה להתחלה, או השיר הבא ברשימה). זהיר: רק שקט אמיתי (מתחת ל-47dB- בערך),
   רק מעל 0.6 שנייה בהתחלה ו-1.5 שניות בסוף, ולא בתוך לולאה, בסנכרון, או כשמזיזים את המיקום ידנית לתוך השקט. כפתור באפשרויות להקלטה מכבה.
   נשמר בתוך hk.prof (שדה sk), בלי מפתח חדש. ההורדה לקובץ לא משתנה */
const qzSeen=new Set();
function qzEdge(f){if(!f&&PF.sk===false)return null;if(!tape.id)return null;const R=RC[tape.id],w=R&&R.wf;if(!w||!w.s||!(w.d>3))return null;const s=w.s,n=s.length,q=w.d/n,lo=c=>parseInt(c,36)<=2;
 let i=0;while(i<n&&lo(s[i]))i++;if(i>=n)return null;let j=n-1;while(j>i&&lo(s[j]))j--;const d=el.duration>0&&Math.abs(el.duration-w.d)<2?el.duration:w.d;
 let a=i*q-.1,z=(j+1)*q+.3;a=a>=.6?+a.toFixed(2):0;z=d-z>=1.5?+z.toFixed(2):0;return a||z?{a,z,d}:null}
let qzFrom=0;
function qzLead(){qzFrom=el.currentTime||0;if(syn||P.loop||!orig()||(el.currentTime||0)>.05)return;const e=qzEdge();if(!e||!e.a)return;el.currentTime=e.a;if(!qzSeen.has(tape.id)){qzSeen.add(tape.id);toast(`דילגתי על השקט בתחילת השיר (${e.a.toFixed(1)} שניות)`)}}
let qzDrag=0;
function qzTail(t){if(!P.on||syn||P.loop||!orig())return false;const e=qzEdge();if(!e||!e.z||t<e.z||t>=e.d-.25)return false;if(qzFrom>=e.z-.05||qzDrag&&Date.now()-qzDrag<1500)return false;
 try{el.pause()}catch{}const f=el.onended;if(typeof f==='function')f();return true}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='pos')qzDrag=Date.now()},true);
document.addEventListener('pointerdown',e=>{if(e.target&&e.target.closest&&(e.target.closest('#pos')||e.target===(typeof wfEl==='function'&&wfEl())))qzDrag=Date.now()},true);
function qzUi(){const b=$('#recSk');if(!b)return;const on=PF.sk!==false;if(b.getAttribute('aria-pressed')!==String(on))b.setAttribute('aria-pressed',String(on));const x=$('#recSkD');if(!x)return;
 const e=on&&qzEdge(),v=e?(e.a||0)+(e.z?e.d-e.z:0):0,h=v?'−'+v.toFixed(1)+'s':'';if(x.textContent!==h)x.textContent=h;if(x.hidden!==!h)x.hidden=!h}
window.MSsk={edge:qzEdge,st:()=>({t:el.currentTime,on:P.on,id:tape.id,wf:RC[tape.id]&&RC[tape.id].wf,orig:orig()}),seek:t=>{el.currentTime=t}};
function qzBtn(){PF.sk=PF.sk===false;savePf();qzUi();toast(PF.sk!==false?'דלג על שקט: השיר המקורי יתחיל ברגע שלפני הצליל הראשון וייגמר אחרי הצליל האחרון':'השיר המקורי יתנגן מההתחלה ועד הסוף, כולל השקט')}
let wfA=null,wfSel=null;
const WFLT='לולאה על קטע מההקלטה: לחץ בתחילת הקטע ושוב בסופו, או לחץ וגרור על הגל. מקש R';
const wfT=x=>Math.floor(x/60)+':'+String(Math.floor(x%60)).padStart(2,'0');
const wfFree=()=>!!(orig()&&P.loop&&P.loop.s);
function wfRange(d){if(wfSel)return[Math.min(wfSel[0],wfSel[1]),Math.max(wfSel[0],wfSel[1])];if(!orig()||!P.loop||!d)return null;const r=P.loop.s||(P.lk===P.loop&&P.rl);if(!r)return null;return[Math.max(0,r[0]/d),Math.min(1,r[1]/d)]}
function wfUi(ok){const b=$('#wfL');if(!b)return;if(ok===undefined){const R=orig()&&RC[tape.id];ok=!!(R&&R.wf&&R.wf.s)}wfMkUi(ok);if(!ok&&wfA!=null)wfA=null;if(b.hidden===ok)b.hidden=!ok;if(!ok)return;
 const fr=wfFree(),st=fr?'l':wfA!=null?'a':'',h=fr?`<span>בטל לולאה</span> <bdi class="ltr">${wfT(P.loop.s[0])}–${wfT(P.loop.s[1])}</bdi>`:st==='a'?'<span>סמן את סוף הקטע</span>':'<span>לולאה על קטע</span>';
 if(b.dataset.st!==h){b.dataset.st=h;b.innerHTML=h;b.setAttribute('aria-pressed',String(!!st))}}
function wfLoop(a,b){if(!orig()||a==null||b==null)return;if(a>b)[a,b]=[b,a];const d=el.duration||0;a=Math.max(0,a);if(d)b=Math.min(b,d);wfA=null;wfSel=null;
 if(b-a<.5){wfK='';wfUi();wfDraw();toast('הקטע קצר מדי ללולאה. סמן קטע של חצי שנייה לפחות');return}
 const b0=bAt(a),L=[b0,Math.max(b0+.01,bAt(b))];L.s=[+a.toFixed(3),+b.toFixed(3)];rMk(null);P.loop=L;P.lr=true;P.loopSec=false;P.wait=false;P.held=false;
 el.currentTime=a;P.wl=lineAt(beat());wfK='';ui();paint();wfUi();toast(`לולאה על הקטע \u2066${wfT(a)}–${wfT(b)}\u2069`)}
function wfBtn(){if(!orig())return;if(wfFree()){P.loop=null;P.lr=false;wfA=null;wfK='';ui();paint();wfUi();toast('הלולאה בוטלה');return}
 const t=el.currentTime||0;if(wfA==null){wfA=t;wfK='';wfUi();wfDraw();toast(`ההתחלה סומנה ב-${wfT(t)}. לחץ שוב בסוף הקטע, או גרור על הגל`);return}
 if(Math.abs(t-wfA)<.5){wfA=null;wfK='';wfUi();wfDraw();toast('הסימון בוטל');return}wfLoop(wfA,t)}
addEventListener('hashchange',()=>{if(wfA!=null||wfSel){wfA=null;wfSel=null;wfK=''}});
addEventListener('keydown',e=>{if(e.code!=='KeyR'||e.repeat||e.metaKey||e.ctrlKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||$('#song').hidden)return;const b=$('#wfL');if(!b||b.hidden||!b.offsetParent)return;e.preventDefault();wfBtn()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&wfA!=null&&!$('#song').hidden){wfA=null;wfSel=null;wfK='';wfUi();wfDraw()}});
/* 31.12: "סמנים" בשיר המקורי: מסמנים מקומות בהקלטה (תחילת הסולו, הפזמון השני, המעבר המסובך) וקופצים אליהם בהקשה אחת,
   גם בלי סנכרון ובלי מילים. "+ סמן" (או מקש P) מוסיף סמן במקום הנוכחי, גם תוך כדי נגינה. כל סמן מופיע כמשולש קטן על הגל וככפתור ממוספר
   מתחת לשורת הזמנים, ו-× מוחק (עם "בטל"). קפיצה לסמן שבתוך לולאה על קטע שומרת על הלולאה. עד 12 סמנים להקלטה.
   נשמר בתוך hk.rec (שדה mk: שניות), בלי מפתח חדש, ונמחק לבד כשמחליפים את קובץ ההקלטה */
var WFMT='סמן מקום בהקלטה, למשל תחילת הסולו, כדי לקפוץ אליו בהקשה. מקש P';
function wfMk(){const R=orig()&&RC[tape.id];return R&&Array.isArray(R.mk)?R.mk:[]}
function wfMkUi(ok){const r=$('#wfMk');if(!r)return;if(r.hidden===!!ok)r.hidden=!ok;if(!ok){r._k='';return}const M=wfMk(),k=tape.id+'|'+M.join('-');if(r._k===k)return;r._k=k;
 r.innerHTML=`<span class="wfSk" role="group" aria-label="קפיצה בהקלטה"><button type="button" data-sk="-5" title="${WFSB}" aria-label="${WFSB}" aria-keyshortcuts="Shift+ArrowRight"><bdi class="ltr">−5</bdi></button><button type="button" data-sk="5" title="${WFSF}" aria-label="${WFSF}" aria-keyshortcuts="Shift+ArrowLeft"><bdi class="ltr">+5</bdi></button></span>`+`<button type="button" class="wfMa" data-ma title="${WFMT}"><span aria-hidden="true">+</span> <span>סמן</span></button>`+(M.length?M.map((t,i)=>`<span class="wfMc"><button type="button" data-mg="${i}" aria-label="קפוץ לסמן ${i+1}, ${wfT(t)}"><b>${i+1}</b> <bdi class="ltr">${wfT(t)}</bdi></button><button type="button" class="wfMx" data-md="${i}" aria-label="מחק את סמן ${i+1}">×</button></span>`).join(''):'<span class="small wfMh">סמן מקומות בשיר וקפוץ אליהם בהקשה</span>')}
function wfMkSet(R,m){if(m.length)R.mk=m;else delete R.mk;save('rec',RC);wfK='';wfMkUi(true);wfDraw()}
function wfMkAdd(){if(!orig())return;const R=RC[tape.id];if(!R||!R.wf||!R.wf.s)return;const t=+Math.max(0,el.currentTime||0).toFixed(2),m=wfMk().slice();
 if(m.some(x=>Math.abs(x-t)<1))return toast('כבר יש סמן במקום הזה');if(m.length>=12)return toast('אפשר עד 12 סמנים בשיר. מחק סמן כדי להוסיף חדש');
 m.push(t);m.sort((a,b)=>a-b);wfMkSet(R,m);toast(`סמן ${m.indexOf(t)+1} נוסף ב-${wfT(t)}`)}
function wfMkDel(i){const R=orig()&&RC[tape.id];const m=wfMk().slice(),t=m[i];if(!R||t==null)return;m.splice(i,1);wfMkSet(R,m);
 toast(`הסמן ב-${wfT(t)} נמחק`,()=>{if(RC[tape.id]!==R)return;const n=wfMk().slice();if(!n.includes(t)){n.push(t);n.sort((a,b)=>a-b);wfMkSet(R,n)}})}
function wfMkGo(i){const t=wfMk()[i],d=el.duration||0;if(t==null||!d)return;
 if(wfFree()&&t>=P.loop.s[0]&&t<P.loop.s[1]){el.currentTime=t;P.wl=lineAt(beat());ui();paint()}else rpos(Math.min(1,t/d))}
/* 31.12: "5 שניות אחורה וקדימה" בשיר המקורי: כמו בכל נגן לתרגול, חוזרים כמה שניות כדי לשמוע שוב מעבר שפספסת, בהקשה אחת, גם תוך כדי נגינה
   ובלי סנכרון. הכפתורים בתחילת שורת הסמנים, וגם Shift עם החצים (בכיוון של השפה). בתוך לולאה, הקפיצה נשארת בתוך הקטע והלולאה נשמרת.
   גם במסך הנעילה, באוזניות ובשעון: קפיצה אחורה וקדימה ופס מיקום (Media Session). בלי מפתח חדש */
var WFSB='5 שניות אחורה. Shift וחץ',WFSF='5 שניות קדימה. Shift וחץ';
function wfSk(d){if(!orig())return;const D=el.duration||0;if(!D)return;let t=(el.currentTime||0)+d;
 const L=P.loop,r=L&&(L.s||(P.lk===L&&P.rl));if(r)t=Math.max(r[0],Math.min(r[1]-.15,t));else{t=Math.max(0,Math.min(D-.05,t));if(L){P.loop=null;P.lr=false}}
 if(P.lh)P.lh=null;el.currentTime=t;P.held=false;P.wl=lineAt(beat());wfK='';ui();paint();msPos(1)}
function wfMkClick(e){const b=e.target.closest('button');if(!b)return;if(b.dataset.sk!=null)wfSk(+b.dataset.sk);else if(b.dataset.ma!=null)wfMkAdd();else if(b.dataset.md!=null){const i=+b.dataset.md;wfMkDel(i);const r=$('#wfMk'),n=r&&(r.querySelector(`[data-mg="${Math.max(0,i-1)}"]`)||r.querySelector('[data-ma]'));n&&n.focus()}else if(b.dataset.mg!=null)wfMkGo(+b.dataset.mg)}
addEventListener('keydown',e=>{if(e.code!=='KeyP'||e.repeat||e.metaKey||e.ctrlKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||$('#song').hidden)return;const r=$('#wfMk');if(!r||r.hidden||!r.offsetParent)return;e.preventDefault();wfMkAdd()});
const kdN=d=>(((d%12)+18)%12)-6;
async function kdGo(id){const R=RC[id];if(kdRun||!R||R.kd)return;kdRun=1;ui();const done=v=>{if(RC[id]===R){R.kd=v;save('rec',RC)}};
 try{let f=MEM[id];try{f=f||await recGet(id)}catch{}const sg=find(id),tp=sg&&kdTpl(sg);if(!f||!f.arrayBuffer||!tp)return done({x:1});
  let B=null;try{B=await new OfflineAudioContext(1,1,11025).decodeAudioData(await f.arrayBuffer())}catch{}if(!B)return done({x:1});
  const n=Math.min(B.length,11025*480),x=new Float32Array(n),k=B.numberOfChannels;for(let c=0;c<k;c++){const d=B.getChannelData(c);for(let i=0;i<n;i++)x[i]+=d[i]/k}B=null;
  const c=await kdChroma(x,11025),m=kdMatch(c.ch,tp);done({r:m.r,c:m.c,t:c.tune,v:1});
  /* בטלפון, בלשוניות שבהן כרטיס ההקלטה מוסתר, הודעה קצרה אומרת שהסולם שונה */
  setTimeout(()=>{const E=$('#recKd');if(P.song.id!==id||!orig()||!R.kd||R.kd.c<KDC||(E&&E.offsetParent))return;const d=kdN(R.kd.r);if(!kdN(PF.rp?d:d-P.tr))return;toast(`ההקלטה נשמעת בסולם ${chN(build(P.song,kdN(PF.rp?d+P.tr:d),P.lv).key)}, והאקורדים בדף בסולם ${chN(P.b.key)}. כדי להעביר אותם, פתח את ״פלייבק״`)},300)}catch{done({x:1})}finally{kdRun=0;if(P.song.id===id)ui()}}
function kdUi(o){const E=$('#recKd');if(!E)return;const id=tape.id,R=o&&RC[id];let h='';
 if(R&&!R.kd){if(kdRun)h='<span>בודק באיזה סולם ההקלטה…</span>';else if(!kdUi.t)kdUi.t=setTimeout(()=>{kdUi.t=0;if(orig()&&tape.id===id)kdGo(id)},1500)}
 if(R&&R.kd&&!R.ln&&!kdRun&&!lnRun&&!lnGo.t)lnGo.t=setTimeout(()=>{lnGo.t=0;if(orig()&&tape.id===id)lnGo(id)},600);  if(R&&R.kd&&R.ln&&!R.wf&&!kdRun&&!lnRun&&!wfRun&&!wfGo.t)wfGo.t=setTimeout(()=>{wfGo.t=0;if(orig()&&tape.id===id)wfGo(id)},900);
 const k=R&&R.kd;if(k&&!k.x&&k.c>=KDC){const d=kdN(k.r),mis=kdN(PF.rp?d:d-P.tr),ck=chN(P.b.key);
  h=mis?`<span>ההקלטה נשמעת בסולם</span> <bdi class="ltr">${chN(build(P.song,kdN(PF.rp?d+P.tr:d),P.lv).key)}</bdi><span>, והאקורדים בדף בסולם</span> <bdi class="ltr">${ck}</bdi><button type="button" class="btn gold" id="recKg">העבר את האקורדים לסולם של ההקלטה</button>`:`<span>האקורדים בדף באותו סולם כמו ההקלטה:</span> <bdi class="ltr">${ck}</bdi>`;
  if(tfOk(R)){const a=Math.round(440*2**(k.t/1200)),c=Math.abs(k.t);h+=R.tf&&psL!=='x'?`<span class="kdT"><span>ההקלטה מכוונת עכשיו ל־</span><bdi class="ltr">A=440</bdi><span>, כמו כלי מכוון רגיל. במקור:</span> <bdi class="ltr">A=${a}</bdi><button type="button" class="btn" id="recTf" aria-pressed="true">החזר לכוונון המקורי</button></span>`:`<span class="kdT"><span>ההקלטה מכוונת ל־</span><bdi class="ltr">A=${a}</bdi><span>, ${k.t<0?'נמוך':'גבוה'} ב־</span><bdi class="ltr">${c}</bdi><span> סנט מכלי מכוון רגיל. אפשר לכוון את הכלי לפי זה במכוון שבדף הכלים, או להזיז את ההקלטה:</span><button type="button" class="btn gold" id="recTf" aria-pressed="false">כוון את ההקלטה ל־A=440</button></span>`}}
 if(R&&R.kd&&!R.as&&!(R.a&&R.a.length)&&!asRun&&!kdRun&&!kdUi.s)kdUi.s=setTimeout(()=>{kdUi.s=0;if(orig()&&tape.id===id)asGo(id)},800);
 h+=asH(R);E.hidden=!h;if(E.dataset.h!==h){E.dataset.h=h;E.innerHTML=h}}
/* סנכרון אוטומטי של השורות להקלטה המקורית: האתר מקשיב לקובץ שצורף, במכשיר עצמו, ומוצא איפה מתחילה כל שורה (sync.js), כך שהשורה המוארת, הגלילה והלולאות הולכות אחרי השיר המקורי בלי ללחוץ על כל שורה. נשמר בתוך hk.rec (השדות a ו-as), בלי מפתח חדש. סנכרון ידני תמיד גובר */
let asRun=0;const AS_Q=.12;
function asH(R){if(!R)return'';if(asRun)return'<span class="kdA"><span>מסנכרן את השורות להקלטה…</span></span>';const A=R.as;if(!A||A.m)return'';
 if(A.ok)return A.off?'<span class="kdA"><span>הסנכרון האוטומטי של השורות כבוי.</span><button type="button" class="btn" id="recAs">סנכרן את השורות להקלטה אוטומטית</button></span>':'<span class="kdA"><span>השורות מסונכרנות להקלטה אוטומטית: השורה המוארת הולכת אחרי השיר. אם משהו לא מדויק, ״סנכרן לאקורדים״ מתקן ידנית.</span><button type="button" class="btn" id="recAs">כבה את הסנכרון האוטומטי</button></span>';
 return A.q!=null?'<span class="kdA"><span>לא הצלחתי לסנכרן את השורות להקלטה לבד. אפשר לסנכרן ידנית ב״סנכרן לאקורדים״.</span></span>':''}
async function asGo(id){const R=RC[id];if(asRun||!R||R.as||(R.a&&R.a.length)||!window.MSsync)return;asRun=1;ui();const stop=()=>RC[id]!==R||!!(R.a&&R.a.length);
 const done=v=>{if(RC[id]!==R)return;R.as=v;if(v.ok&&!(R.a&&R.a.length))R.a=v.a.map(x=>x.slice());save('rec',RC)};
 try{let f=MEM[id];try{f=f||await recGet(id)}catch{}const sg=find(id);if(!f||!f.arrayBuffer||!sg)return done({x:1});
  const bb=build0(sg,0,3);if(bb.lines.length<2||bb.bars.length<3)return done({x:1});
  let B=null;try{B=await new OfflineAudioContext(1,1,11025).decodeAudioData(await f.arrayBuffer())}catch{}if(!B)return done({x:1});
  const n=Math.min(B.length,11025*600),x=new Float32Array(n),k=B.numberOfChannels;for(let c=0;c<k;c++){const d=B.getChannelData(c);for(let i=0;i<n;i++)x[i]+=d[i]/k}B=null;
  const bars=bb.bars.map(q=>({pcs:q.pcs,b:q.t?q.t.b:null,len:q.len})),lines=bb.lines.map(L=>({b0:L.b0,b1:L.b1,sec:L.sec})),K=R.kd&&!R.kd.x?R.kd:null,kr=K&&K.c>=KDC?kdN(K.r):0,o={qpm:qpm(sg),r:kr,tune:K?K.t||0:0};
  let r=await MSsync.align(x,11025,bars,lines,o,stop);
  /* כשהסולם שזוהה לא בטוח, גם בלי הזזה */
  if(!stop()&&kr&&(!r||r.q<.2)){const r2=await MSsync.align(x,11025,bars,lines,{...o,r:0},stop);if(r2&&(!r||r2.q>r.q))r=r2}
  if(stop())return;if(!r||r.q<AS_Q||r.a.length<2)return done({x:1,q:r?r.q:0});
  done({ok:1,q:r.q,a:r.a});if(P.song.id===id&&orig()){last={};paint();toast('השורות מסונכרנות עכשיו להקלטה: השורה המוארת הולכת אחרי השיר המקורי')}}
 catch(e){console.warn('autoSync',e);done({x:1})}finally{asRun=0;if(P.song.id===id)ui()}}
$('#recKd').addEventListener('click',e=>{if(!e.target.closest('#recAs'))return;const R=RC[tape.id],A=R&&R.as;if(!A||!A.ok)return;
 if(A.off){A.off=0;R.a=A.a.map(x=>x.slice());toast('השורות מסונכרנות עכשיו להקלטה: השורה המוארת הולכת אחרי השיר המקורי')}else{A.off=1;R.a=[];toast('הסנכרון האוטומטי כבוי. השורות מתקדמות לפי הקצב של הדף')}save('rec',RC);last={};paint();ui()});
$('#recKd').addEventListener('click',e=>{if(!e.target.closest('#recTf'))return;const R=RC[tape.id];if(!tfOk(R))return;R.tf=!R.tf;if(!R.tf)delete R.tf;save('rec',RC);audio();graph();ui();
 toast(R.tf?'ההקלטה מכוונת עכשיו ל-A=440. אפשר לנגן איתה בכלי מכוון רגיל':'ההקלטה חזרה לכוונון המקורי שלה')});
$('#recKd').addEventListener('click',e=>{if(!e.target.closest('#recKg'))return;const k=RC[tape.id]?.kd;if(!k||k.x)return;const was=PF.rp,tr0=P.tr;if(was){PF.rp=false;savePf();audio();graph()}P.tr=kdN(k.r);rebuild();keep();
 toast(was?'האקורדים עברו לסולם של ההקלטה, וההקלטה חזרה לסולם המקורי שלה':'האקורדים עברו לסולם של ההקלטה',()=>{if(was){PF.rp=true;savePf();audio();graph()}P.tr=tr0;rebuild();keep()})});
function recUi(){try{window.MSst&&MSst.onUi&&MSst.onUi()}catch{}try{lpUi()}catch{}const o=orig(),S=$('#song'),hv=tape.ok&&tape.id===P.song.id;{const ob=$('#oCb'),t=P.mode==='p'?'פלייבק מהשיר עצמו':'צרף את השיר המקורי';if(ob.textContent!==t)ob.textContent=t;ob.title=P.mode==='p'?'בחר את קובץ השיר. האתר מפריד אותו ומשתיק את השירה, ונשארת הנגינה של השיר עצמו':''}S.classList.toggle('norec',!hv&&!TMP[P.song.id]);$('#oC').hidden=hv||!!TMP[P.song.id];S.classList.toggle('orig',o);S.classList.toggle('tmp',!!TMP[P.song.id]);S.classList.toggle('syn',!!syn);$('#syn').hidden=!syn;$$('#src button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.src==='1')===o));if(el.playbackRate!==P.speed)el.playbackRate=P.speed;$('#bC').disabled=o&&ocAnc().length<2;const st=stm();S.classList.toggle('stems',!!st);for(const c of $$('#deskS .c[data-k]')){const k=c.dataset.k;c.hidden=!!st&&!st.includes(k);if(k==='strings')$('.n b',c).textContent=st?'שאר הכלים':'כלי קשת'}$('#recX').disabled=!!busy;try{sepUi()}catch{}if(o){if(!busy)$('#recN').textContent=recNm(tape.id);$('#recK').setAttribute('aria-pressed',vox);lnBtn();qzUi();$('#recT').setAttribute('aria-pressed',!!PF.rp);{const F=$('#recFm');if(F){F.hidden=!PF.rp;F.setAttribute('aria-pressed',PF.fm!==false)}}const n=$('#recTn'),h=!PF.rp?'':P.tr?`<span>ההקלטה נשמעת בסולם של האקורדים, בהזזה של</span> <bdi class="ltr">${P.tr>0?'+':'−'}${Math.abs(P.tr)}</bdi> <span>${Math.abs(P.tr)===1?'חצי טון':'חצאי טונים'}</span>${Math.abs(P.tr)>=5?'<span>. בהזזה גדולה הצליל פחות נקי</span>':''}`:'<span>שנה סולם בכפתורי ♭ ו-♯, וההקלטה תעבור איתו</span>';n.hidden=!h;if(n.dataset.h!==h){n.dataset.h=h;n.innerHTML=h}}try{kdUi(o)}catch{}try{psSync()}catch{}}
/* העברת ההקלטה המקורית לסולם אחר (pshift.js). כבוי: ההקלטה עוברת ישר לרמקולים, כמו קודם */
let psN=null,psL=null,psV=false;
/* 31.12: "כוון את ההקלטה ל-A=440": הקלטה שמכוונת מעט גבוה או נמוך (למשל A=432, או תקליט ישן שמהירותו זזה) מוזזת בסנטים בלבד, כדי שכלי מכוון רגיל ינגן איתה בלי לזייף.
   הכוונון נמדד כבר בזיהוי הסולם (kd.t, בסנטים). נשמר בתוך hk.rec (שדה tf), בלי מפתח חדש. אותו תיקון נכנס גם ל"קובץ מהשיר המקורי" */
const tfOk=R=>!!(R&&R.kd&&!R.kd.x&&R.kd.c>=KDC&&Math.abs(R.kd.t||0)>=12),tfC=()=>{const R=orig()&&RC[tape.id];return R&&R.tf&&tfOk(R)?-R.kd.t:0};
const psR=()=>(PF.rp&&orig()&&P.tr?2**(P.tr/12):1)*2**(tfC()/1200)/(useB&&orig()?BE.rate||1:1);
/* the delay of pshift.js in seconds (half a window in, half a stretched window out). The click of the show machine and the line on the screen wait for it, so they stay with the sound */
const psLat=()=>{const r=psR();return psL!=='x'&&ac&&Math.abs(r-1)>1e-4?(2048+2048/r+190)/ac.sampleRate:0};
function psFail(){psL='x';if(PF.rp){PF.rp=false;savePf();toast('הדפדפן הזה לא יכול להעביר את ההקלטה לסולם אחר');ui()}else if(tfC()){toast('הדפדפן הזה לא יכול לשנות את הכוונון של ההקלטה');ui()}}
function psSync(){if(!rg||!ac)return;const r=psR(),want=Math.abs(r-1)>1e-4;
 if(want&&!psN){if(psL)return;if(!ac.audioWorklet||typeof AudioWorkletNode==='undefined'){psFail();return}
  psL=ac.audioWorklet.addModule('pshift.js').then(()=>{psN=new AudioWorkletNode(ac,'hk-pshift',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:'explicit',channelInterpretation:'speakers'});psFm();psSync()}).catch(psFail);return}
 if(!psN)return;if(want)psN.port.postMessage(r);
 if(want!==psV){psV=want;psWire(want)}}
/* 31.12, תיקון: מאז שנוספו "ימין ושמאל" ומונו, rg.out יוצא דרך s2 ו-mn ולא ישר לרמקולים, ולכן הניתוק rg.out.disconnect(outN()) נכשל והשינוי לא קרה:
   הכיתוב אמר שההקלטה עברה סולם (או כוונה ל-A=440), אבל היא המשיכה להישמע בסולם ובכוונון המקוריים. עכשיו ההזזה יושבת בין rg.out לבין s2 ו-mn */
function psWire(on){const tg=[rg.s2,rg.mn],T=(f)=>{try{f()}catch{}};
 if(on){T(()=>rg.out.disconnect(rg.s2));T(()=>rg.out.disconnect(rg.mn));T(()=>psN.disconnect());for(const n of tg)T(()=>psN.connect(n));T(()=>rg.out.connect(psN))}
 else{T(()=>rg.out.disconnect(psN));T(()=>psN.disconnect());for(const n of tg)T(()=>rg.out.connect(n))}}
let rl_=0;function recDraw(now){const cv=$('#recC');if(!cv.offsetParent)return;let p=0;if(rg&&P.on){const d=new Uint8Array(256);rg.a.getByteTimeDomainData(d);for(let i=0;i<256;i+=3)p=Math.max(p,Math.abs(d[i]-128))}rl_=rl_*.86+Math.min(1,p/70)*.14;const q=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight,W=Math.round(w*q),H=Math.round(h*q);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}const g=cv.getContext('2d'),t=still.matches?2:now/1100,gr=g.createLinearGradient(w,0,0,0);g.setTransform(q,0,0,q,0,0);g.clearRect(0,0,w,h);['#ffffff','#b5d6ff','#c7b6ff','#ffcfe0'].forEach((c,i)=>gr.addColorStop(i/3,c));g.strokeStyle=gr;g.lineWidth=1;for(let j=0;j<26;j++){const f=j/25;g.globalAlpha=.12+.6*f*f;g.beginPath();for(let x=0;x<=w+6;x+=6){const u=Math.min(1,x/w),e=Math.pow(Math.sin(Math.PI*u),.8);g.lineTo(x,h/2+h*(.16+.34*rl_)*e*(.25+.75*f)*Math.sin(u*7+t+f*1.5)*Math.cos(u*3.4-t*.6+f))}g.stroke()}g.globalAlpha=1}
/* ---------- stems of the own recording ----------
   One multichannel WAV (a channel per instrument) keeps the instruments locked together at every speed.
   ST[id] = channel names. The WAV is in IndexedDB under id+':s'. */
const SRS=32000,stm=()=>orig()&&(ST[tape.id]||(lvHas(tape.id)?LV.ch:undefined));
/* 31.12: הכלים נשמעים תוך כדי ההפרדה. LV = ההפרדה שרצה עכשיו (או שנקטעה): d הוא השיר המקורי (Int16 סטריאו, 44.1kHz), ו-p כמה מקטעים של 2 שניות כבר הופרדו ונשמרו.
   מה שנשמע הוא תמיד השיר המקורי פחות מה שהנמכת בכל כלי, ובמקום שעוד לא הופרד הכלים הם שקט, ולכן שם מתנגן השיר המלא. כך אפשר להנמיך כלי אחרי דקה ולא רק בסוף */
var LV=null;const lvHas=id=>!!(LV&&LV.id===id&&LV.p>0);
function lvSet(id,out,d,n){LV={id,ch:['vocals','guitar','piano','bass','drums','strings'],g:out.g,F:out.F,p:0,d,n,on:0};const v=LV;
 const got=stReader4(id,{N:6,R:44100,n,F:v.F,g:v.g},()=>v.p);v.rd=async(a,z)=>{const S=await got.read(a,z),m=z-a,o=new Int16Array(m*14);for(let i=0,s=0,j=0,q=a*2;i<m;i++,s+=12,j+=14,q+=2){for(let c=0;c<12;c++)o[j+c]=S[s+c];o[j+12]=d[q];o[j+13]=d[q+1]}return o}}
function lvPart(p){const v=LV;if(!v||p<=v.p)return;const p0=v.p;v.p=p;if(tape.id!==v.id||!tape.ok)return;if(!v.on)lvPlay();else if(BE.lv===v)for(const k of[...BE.mem.keys()])if(k>=p0-1)BE.mem.delete(k)}
/* עובר מהשיר המלא לשיר עם הכלים באותו מקום, בלי לפענח אותו שוב */
function lvPlay(){const v=LV,id=v.id;if(syn)return;const t=el.currentTime,was=P.on&&orig();v.on=1;if(was)el.pause();if(tape.url){URL.revokeObjectURL(tape.url);tape.url=null}AU.pause();BE.drop();useB=true;AU.removeAttribute('src');AU.load();lvLoad(v);el.playbackRate=P.speed;el.currentTime=t;
 if(rg){rg.map=0;rgain()}if(was)el.play().catch(rFail);if(pbW===id){pbSet(id);pbW=0}else if(P.song.id===id)toast('הכלים מתחילים להישמע. מה שכבר הופרד אפשר לכבות או להנמיך עכשיו');ui();mixUi()}
function lvLoad(v){BE.C=14;BE.R=44100;BE.n=v.n;BE.og={n:v.n,R:44100};BE.lv=v;BE.rd=v.rd;BE.ready=Promise.resolve()}

function fft(re,im,T){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
 for(let s=2;s<=n;s<<=1){const h=s>>1,k=n/s;for(let i=0;i<n;i+=s)for(let j=0,q=0;j<h;j++,q+=k){const a=i+j,b=a+h,c=T.c[q],d=T.s[q],x=re[b]*c-im[b]*d,y=re[b]*d+im[b]*c;re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y}}}
const med=(a,n)=>{for(let i=1;i<n;i++){const v=a[i];let j=i-1;while(j>=0&&a[j]>v){a[j+1]=a[j];j--}a[j+1]=v}return a[n>>1]};
const rest=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=()=>r();c.port2.postMessage(0)});
const wav=(d,ch)=>{const h=new DataView(new ArrayBuffer(44)),w=(o,s)=>[...s].forEach((c,i)=>h.setUint8(o+i,c.charCodeAt(0)));w(0,'RIFF');h.setUint32(4,36+d.byteLength,true);w(8,'WAVEfmt ');h.setUint32(16,16,true);h.setUint16(20,1,true);h.setUint16(22,ch,true);h.setUint32(24,SRS,true);h.setUint32(28,SRS*ch*2,true);h.setUint16(32,ch*2,true);h.setUint16(34,16,true);w(36,'data');h.setUint32(40,d.byteLength,true);return new Blob([h,d],{type:'audio/wav'})};
/* פענוח של כל קובץ: קודם הדפדפן עצמו, ואם הוא לא מצליח, ffmpeg.wasm ב-Web Worker (sep/ff.js). השגיאה אומרת איזה קובץ ולמה */
const fmtOf=f=>{const e=((f&&f.name||'').match(/\.([a-z0-9]{1,5})$/i)||[])[1];return(e||(f&&f.type||'').split('/').pop()||'?').toUpperCase()};
function ffDecode(f,sr){return new Promise(async(ok,no)=>{let w;try{w=new Worker('sep/ff.js')}catch(e){return no(e)}const kill=setTimeout(()=>{w.terminate();no(Error('timeout'))},240000);
 w.onmessage=e=>{const m=e.data||{};clearTimeout(kill);w.terminate();if(m.t!=='done')return no(Error(m.msg||'ffmpeg'));const n=m.pcm.length>>1;let B;try{B=new AudioBuffer({numberOfChannels:2,length:n,sampleRate:m.sr})}catch{audio();B=ac.createBuffer(2,n,m.sr)}const L=B.getChannelData(0),R=B.getChannelData(1);for(let q=0;q<n;q++){L[q]=m.pcm[2*q];R[q]=m.pcm[2*q+1]}ok(B)};
 w.onerror=e=>{try{e.preventDefault()}catch{}clearTimeout(kill);w.terminate();no(Error('worker'))};let buf;try{buf=await f.arrayBuffer()}catch(e){clearTimeout(kill);w.terminate();return no(e)}w.postMessage({t:'run',buf,sr},[buf])})}
async function decAny(f,sr){let first;try{let skip=0;try{skip=localStorage.getItem('hk.ff')==='1'}catch{}if(skip)throw Error('test');const a=await f.arrayBuffer();return await new OfflineAudioContext(2,1,sr).decodeAudioData(a)}catch(e){first=e}
 if(!f||!f.size)throw aiErr('הקובץ ריק. בחר את הקובץ שוב');
 const say=$('#recN');if(say&&P.song&&tape.id===P.song.id)say.textContent='פותח את הקובץ בדרך אחרת…';
 try{return await ffDecode(f,sr)}catch(e2){const m=String(e2&&e2.message||'');throw aiErr('לא הצלחתי לקרוא את הקובץ ('+fmtOf(f)+', '+(f.size/1048576).toFixed(1)+'MB): '+(/timeout/.test(m)?'הפתיחה לקחה יותר מדי זמן':/no audio|does not contain|stream/i.test(m)?'אין בו צליל':/Invalid data|Unknown format|moov/i.test(m)?'הקובץ פגום או לא שלם':'הפורמט לא נתמך')+'. נסה קובץ MP3 או M4A, או ״הקלט את השיר מרמקול״')}}
const decode=b=>decAny(b,SRS);
const stemOf=n=>/instrumental|accomp|no.?voc|karaoke|other|פלייבק/i.test(n)?'strings':/voc|voice|sing|acap|שירה|קול/i.test(n)?'vocals':/bass|בס/i.test(n)?'bass':/drum|perc|תופים/i.test(n)?'drums':/piano|keys|פסנתר|קלידים/i.test(n)?'piano':/guit|גיטרה/i.test(n)?'guitar':'strings';
async function joinStems(fs,tell,id){/* כלי אחרי כלי, בסטריאו מלא, ישר לזיכרון של המכשיר */const m={};for(const f of fs)(m[stemOf(f.name)]=m[stemOf(f.name)]||[]).push(f);const ch=STEMS.map(s=>s[0]).filter(k=>m[k]),w=stWriter(id,ch.length);let i=0;
 try{for(let c=0;c<ch.length;c++){let A=[];for(const f of m[ch[c]]){tell(i++/fs.length);const a=await decAny(f,44100);A.push([a.getChannelData(0),a.numberOfChannels>1?a.getChannelData(1):a.getChannelData(0)])}
  const n=Math.max(...A.map(x=>x[0].length));for(let p=0;p<n;p+=88200){const k=Math.min(88200,n-p),x=new Int16Array(k*2);for(let q=0;q<k;q++){let l=0,r=0;for(const[L,R]of A){l+=L[p+q]||0;r+=R[p+q]||0}x[2*q]=Math.max(-32768,Math.min(32767,l*32767));x[2*q+1]=Math.max(-32768,Math.min(32767,r*32767))}await w.add(c,x)}A=null}
  return{st:await w.end(),ch}}catch(e){w.drop();throw e}}
/* סימון איכות לערוצים (מהאפיון: "אם ערוץ לא נקי, כתוב איכות בינונית. לא מציגים ערוץ גרוע כאילו הוא מושלם"). הערכה זהירה: לפי המנוע שהפריד (מדידות SDR של המנוע בדפדפן, ותוצאות מפורסמות של HT-Demucs) ולפי הצליל עצמו: ערוץ כמעט ריק, ובס שיש בו הרבה צליל גבוה מכלים אחרים. נשמר ב-hk.recq */
var QS=load('recq',{});
async function stemQual(r){const C=r.ch.length,e=r.e||'',out={};let g;try{g=r.st?r.st.T:await stOpen(r.b)}catch{return out}const N=g.n,W=g.C/C,E=new Float64Array(C),Hp=new Float64Array(C),a=1-Math.exp(-2*Math.PI*200/g.R),y=new Float64Array(C),B=g.R*2;
 for(let p=0;p<N;p+=B){const z=Math.min(N,p+B),d=await g.read(p,z);for(let i=0,q=0;i<z-p;i++,q+=g.C)for(let c=0;c<C;c++){const x=d[q+c*W]/32768;y[c]+=a*(x-y[c]);const h=x-y[c];E[c]+=x*x;Hp[c]+=h*h}await rest()}
 let T=0;for(let c=0;c<C;c++)T+=E[c];if(!T)return out;
 const pri={ai:{vocals:'g',drums:'g',bass:'g',strings:'g',guitar:'g'},web:{vocals:'g'},web1:{vocals:'g'}}[e];
 for(let c=0;c<C;c++){const k=r.ch[c],sh=E[c]/T,hi=E[c]?Hp[c]/E[c]:0;let v,w;
  if(sh<.004){v='e';w='empty'}else if(k==='bass'&&hi>.45){v='m';w='bleed'}else if(r.gp&&(k==='guitar'||k==='piano')){v='m';w='gp'}else if(pri){v=pri[k]||'m';w=e+(v==='g'?'':'-m')}else{v='';w=''}
  if(v)out[k]=[v,w]}
 return out}
const QL={g:'איכות טובה',m:'איכות בינונית',e:'כמעט ריק'},QW={empty:'כמעט אין בערוץ הזה צליל. כנראה שאין בשיר את הכלי הזה',gp:'הגיטרה והפסנתר מופרדים מתוך שאר הכלים לפי הצליל של הכלים. חלק מהצלילים יכולים לעבור ביניהם או להישאר בשאר הכלים',bleed:'בערוץ הבס נשמעים גם צלילים גבוהים מכלים אחרים',web:'הופרד בדפדפן. בדרך כלל הערוץ נקי',web1:'הופרד בדפדפן. בדרך כלל הערוץ נקי','web-m':'הופרד בדפדפן בלי AI. נשמעים בו גם כלים אחרים','web1-m':'הופרד בדפדפן בלי AI. נשמעים בו גם כלים אחרים',ai:'הופרד ב-AI. בדרך כלל הערוץ נקי','ai-m':'הופרד ב-AI, אבל בכלי הזה ההפרדה פחות מדויקת וייתכן שיישמעו בו כלים אחרים'};
/* busy=2: הפרדה נוספת (AI) על שיר שכבר יש לו ערוצים. אפשר להמשיך לנגן עם הערוצים הקיימים, והחדשים נכנסים באותו מקום בשיר */
let busy=0;var SEP=null;
/* כרטיס המצב של ההפרדה: רץ (אחוזים וכמה זמן נשאר), נעצר (כפתור אחד שממשיך), או מוכן (לא מוצג) */
function sepUi(){const C=$('#sepC');if(!C)return;const id=P.song.id,o=orig(),r=o&&SEP&&SEP.id===id,l=o&&!ST[id],h=!o||!r&&!l;C.hidden=h;if(h)return;const x=r?Math.round((SEP.x<.3?SEP.x/.3:(SEP.x-.3)/.7)*100):0,lv=lvHas(id)?LV.p*2:0,mm=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
 C.classList.toggle('run',!!r);$('#sepT').textContent=r?SEP.x<.3?SEP.x>.29?'מפעיל את מנוע ההפרדה…':'מכין את ההפרדה… '+x+'%':'מפריד את השיר לכלים… '+x+'%'+SEP.e:lv?'ההפרדה נעצרה באמצע':'השיר עוד לא מופרד לכלים';
 $('#sepB').style.width=(r?x:0)+'%';$('#sepL').textContent=r?lv?'מופרד עד '+mm(lv)+'. עד שם אפשר כבר לכבות כל כלי':window.MSdesk?.on?'המנוע החזק של המחשב עובד. השיר מתנגן כבר עכשיו, רק אל תסגור את האפליקציה':'השיר מתנגן כבר עכשיו. השאר את המסך דולק ואת הדף פתוח':lv?'היא תמשיך מאותה נקודה, ולא מהתחלה':'';$('#sepL').hidden=!$('#sepL').textContent;$('#aiB').hidden=!!r;$('#aiB').textContent=lv?'המשך את ההפרדה':'הפרד את השיר לכלים'}
async function stemJob(id,fn){if(busy)return;const up=!!ST[id];busy=up?2:1;ui();/* 30.12: כמה זמן נשאר. נמדד לפי קצב ההתקדמות בדקה האחרונה (אחרי שהמודל נטען), כי במחשב עם שני מנועים הקצב עולה באמצע */const H=[];let eX=-1,eS='';const eta=x=>{const t=Date.now();if(x<.3||x>=.995)return'';if(x===eX)return eS;eX=x;H.push([t,x]);while(H.length>2&&t-H[1][0]>60000)H.shift();const[t0,x0]=H[0];if(t-t0<20000||x-x0<.02)return'';const m=(1-x)/((x-x0)/(t-t0))/60000;return eS=m<1?' · נשאר פחות מדקה':m<1.5?' · נשארה בערך דקה':' · נשארו בערך '+Math.round(m)+' דקות'};
 SEP={id,x:0,e:''};const say=x=>{SEP={id,x,e:eta(x)};sepUi()};try{say(0);let r=await fn(say);if(!RC[id])return;if(!r.st)MEM[id+':s']=r.b;const lv=LV&&LV.id===id&&r.st&&LV.g===r.st.g?LV:null;ST[id]=lv?lv.ch:r.ch;if(lv){lv.p=Infinity;if(BE.lv===lv)BE.mem.clear()}LV=null;RC[id].q=r.st&&!/^web/.test(r.e||'')?2:0;if(r.e==='rf')RC[id].en='rf';else delete RC[id].en;save('recst',ST);try{QS[id]=await stemQual(r)}catch{QS[id]={}}save('recq',QS);save('rec',RC);let ok=1;try{await(r.st?r.st.save():stPut(id,r.b))}catch{ok=0}if(ok)delete MEM[id+':s'];if(lv&&BE.lv===lv){if(rg){rg.map=0;rgain()}BE.again={load:x=>BE.load(x,id),read:async()=>{let x;try{x=await recGet(id+':s')}catch{}return x||r.st.T}}}else if(P.song.id===id){const t=el.currentTime,was=P.on;recSet(r.st?r.st.T:r.b,id);el.currentTime=t;if(was&&orig())play()}toast(ok?'הכלים מוכנים. גרור מיתר לעוצמה, או כבה כלי ונגן במקומו':'הכלים מוכנים, אבל אין מקום לשמור אותם לפעם הבאה')}catch(e){toast(e&&e.ui||'לא הצלחתי להפריד את הקובץ. נסה קובץ MP3 או WAV אחר, או שיר קצר יותר')}finally{busy=0;SEP=null;ui();mixUi();last={};paint()}}
/* הפרדה מלאה עם AI, בתוך המכשיר: HT-Demucs (שירה, גיטרה, פסנתר, בס, תופים ושאר הכלים) רץ ב-Web Worker מתוך הקבצים של האתר עצמו (sep/).
   המודל (כ-60MB) יורד פעם אחת מהאתר ונשמר במכשיר, והשיר לא נשלח לשום מקום. מצב השרת (/api) נשאר בקוד, אבל לא נבחר אוטומטית. */
const AI={ok:true,mode:'local'};const AIT_LOCAL='הפרדה מקצועית עם AI, בתוך המכשיר שלך: שירה, גיטרה, פסנתר, בס, תופים ושאר הכלים, בסטריאו מלא ובאיכות CD. בפעם הראשונה יורד מודל של כ-60MB ונשמר במכשיר, והשיר עצמו לא יוצא מהמכשיר. שיר של 4 דקות לוקח כמה דקות, ובחלק מהטלפונים עד רבע שעה. השאר את המסך דולק עד הסוף.';
const aiErr=m=>{const e=new Error(m);e.ui=m;return e};
const aiJson=async(u,o)=>{let r;try{r=await fetch(u,o)}catch{throw aiErr('אין חיבור לשרת. בדוק את האינטרנט ונסה שוב')}let j={};try{j=await r.json()}catch{}
 if(!r.ok){if(r.status===429)throw aiErr('הגעת למגבלת ההפרדות לעכשיו. נסה שוב מאוחר יותר');if(r.status===503)throw aiErr('ההפרדה המלאה לא זמינה כרגע בשרת');if(r.status===413)throw aiErr('הקובץ גדול מדי להפרדה מלאה. נסה MP3 קטן מ-25MB');if(r.status===415)throw aiErr('השרת לא זיהה את הקובץ כקובץ שמע');throw aiErr('השרת לא הצליח להפריד את השיר. נסה שוב')}return j};
(()=>{try{$('#aiT').textContent=AIT_LOCAL;}catch{}})();
/* האתר יושב על שרת משלו (cloud/ במאגר): ההפרדה עוברת לשם לבד. בתוך Claude הדף לא יכול לפנות לשרתים, ולכן שם נשארים במכשיר */
if(/^https?:$/.test(location.protocol)&&!/claude/.test(location.hostname))fetch('/api/stems/engine',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.ready){AI.mode='server';$('#aiT').textContent='הפרדה מלאה עם AI בשרת של האתר: שירה, תופים, בס, גיטרה, פסנתר ושאר הכלים. השיר נשלח לשרת, מופרד, ונמחק משם אחרי שעה.'}}).catch(()=>{});
let sepW=null,sepLock=null,sepOn=0,sepHid=0;
/* 30.12: the same for the AI separation, which can take a quarter of an hour on a phone: the screen lock comes back with the page, and whoever looked away
   for a few seconds is told that the separation went on and how to keep it from stopping */
document.addEventListener('visibilitychange',()=>{if(!sepOn)return;if(document.visibilityState==='hidden'){sepHid=Date.now();return}
 if(!sepLock||sepLock.released){try{navigator.wakeLock?.request('screen').then(w=>{if(sepOn)sepLock=w;else w.release()},()=>{})}catch{}}
 if(sepHid&&Date.now()-sepHid>3000)toast('ההפרדה ממשיכה. כדי שלא תיעצר, השאר את האתר פתוח והמסך דולק עד הסוף');sepHid=0});
const sepHas=()=>new Promise(ok=>{try{const r=indexedDB.open('mis-sep',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onerror=()=>ok(false);r.onsuccess=()=>{const d=r.result;try{const q=d.transaction('f','readonly').objectStore('f').getKey('htdemucs6-h-2');q.onsuccess=()=>{d.close();ok(q.result!==undefined)};q.onerror=()=>{d.close();ok(false)}}catch{d.close();ok(false)}}}catch{ok(false)}});
async function aiLocal(f,say,id){const tries=+load('aiX3',0)||0;save('aiX3',tries+1);try{let r;try{r=await aiRun(f,say,id)}catch(e){if(!(e&&e.par&&!e.net))throw e;r=await aiRun(f,say,id,1)}/* שני המנועים נכשלו יחד (למשל זיכרון): פעם אחת עם מנוע אחד */save('aiX3',0);return r}catch(e){if(e&&e.net)save('aiX3',tries);throw e}}
async function aiRun(f,say,id,one){
 if(window.MSdesk)MSdesk.song=id;const dk=window.MSdesk?await MSdesk.get().catch(()=>null):null;/* desk.js: האפליקציה במחשב מפרידה במנוע החזק. בכל מקום אחר זה null, והדף מפריד בעצמו */
 let A;try{A=await decAny(f,44100)}catch(e){throw e&&e.ui?e:aiErr('לא הצלחתי לקרוא את קובץ השמע. נסה MP3 או M4A')}
 const i16=async x=>{const o=new Int16Array(x.length);for(let i=0;i<o.length;i++){const v=x[i]*32768;o[i]=v>=32767?32767:v<=-32768?-32768:Math.round(v);if(!(i&1048575))await rest()}return o};
 const L=await i16(A.getChannelData(0)),R=A.numberOfChannels>1?await i16(A.getChannelData(1)):L.slice();A=null;
 sepOn=1;sepHid=0;try{sepLock=await navigator.wakeLock?.request('screen')}catch{sepLock=null}
 const n=L.length,sig=stSig(L,R)+(dk?':rf':''),STR=292383,F2=88200;/* STR: צעד המקטעים של המודל, STRIDE ב-sep/sep.js */
 let go=await stGo(id,sig,6),k0=0,skip=0;if(go&&dk){if(go.p*F2>=n)go=null}else if(go){k0=Math.floor(go.p*F2/STR);if(k0<2||k0*STR>=n)go=null}if(!go){k0=0;await stWipe(id,ST[id]?(await idb('readonly',s=>s.get(id+':s')).catch(()=>null))?.g||'':'','',1)}else if(!dk)skip=go.p*F2-k0*STR;
 const og=new Int16Array(n*2);for(let i=0,j=0;i<n;i++,j+=2){og[j]=L[i];og[j+1]=R[i];if(!(i&2097151))await rest()}
 const out=stWriter(id,6,44100,go);lvSet(id,out,og,n);let q=Promise.resolve(),bad=0,pD=go?go.p:0,full=0;if(go)lvPart(go.p);if(go)toast('ממשיך את ההפרדה מהמקום שבו היא נעצרה');
 /* 30.12: במחשב עם 4 ליבות או יותר (ובלי כרטיס גרפי שמריץ את המודל), שני מנועים מפרידים יחד: הראשון את החצי הראשון של השיר והשני את החצי השני.
    השני מתחיל רק אחרי שהמודל כבר נשמר במכשיר, כך שהוא לא יורד פעמיים. התוצאה זהה בדיוק להפרדה במנוע אחד, בערך בחצי מהזמן */
 const mob=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent||'')||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform||'')),dm=navigator.deviceMemory;
 const ios=/iPhone|iPad|iPod/i.test(navigator.userAgent||'')||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform||''));
 const two=!dk&&!one&&!mob&&(navigator.hardwareConcurrency||1)>=4&&(dm===undefined||dm>=8)&&n-k0*STR>=44100*45;
 const L2=two?L.slice():null,R2=two?R.slice():null;
 try{return await new Promise((ok,no)=>{let w;try{w=dk||sepW||(sepW=new Worker('sep/sep.js'))}catch{sepW=null;return no(aiErr('הדפדפן לא הצליח להפעיל את מנוע ה-AI. נסה ב-Safari או ב-Chrome מעודכנים'))}
  let w2=null,cA=k0,cB=0,T=k0?Math.ceil(n/STR):0,aDone=0,bDone=0,bq=[],ch=null,fin=0;
  const end=()=>{w.onmessage=null;w.onerror=null;if(w2){w2.onmessage=null;w2.onerror=null}};
  const kill2=()=>{if(w2){try{w2.terminate()}catch{}w2=null}};
  const fail=e=>{if(fin)return;fin=1;bad=1;if(w2||par)e.par=1;end();kill2();no(e)};let par=0;
/* 31.12: ערוצים מוכנים (קובץ ZIP מ-Colab) מחליפים הפרדה שעוד רצה בטלפון: colab.js עוצר אותה כאן, בלי שזה ייחשב לניסיון שנכשל */
  window.MSsepStop=()=>{if(fin)return;try{w.terminate()}catch{}sepW=null;fail(Object.assign(aiErr('ההפרדה בטלפון נעצרה, כי בחרת ערוצים מוכנים'),{net:true,stop:1}))};
  const put=s=>q=q.then(async()=>{if(bad)return;try{if(skip){const m=Math.min(skip,s[0].length/2);skip-=m;s=s.map(x=>x.subarray(m*2))}for(let c=0;c<s.length;c++)await out.add(c,s[c]);const p=out.parts();if(p>pD){await idb('readwrite',o=>o.put({v:1,g:out.g,p,N:6,sig},id+':r'));pD=p;save('aiX3',0);lvPart(p)}}catch{full=1;bad=1;end();kill2();try{w.terminate()}catch{}sepW=null;if(!fin){fin=1;no(aiErr('אין מספיק מקום במכשיר לשמור את הכלים. פנה מקום ונסה שוב'))}}});
  const finish=()=>{if(fin||!aDone||(w2&&!bDone))return;fin=1;q.then(async()=>{if(bad)return;end();try{w.terminate()}catch{}sepW=null;kill2();/* gives the memory of the model back */say(1);ok({st:await out.end(),ch,e:dk?'rf':'ai'})}).catch(no)};
  const prog=m=>{if(m.c!==undefined&&m.T)T=m.T;if((w2||k0)&&T)say(Math.max(.01,Math.min(.99,.3+.7*(cA+cB)/T)));else say(Math.max(.01,Math.min(.99,m.x)))};
  const errOf=m=>Object.assign(aiErr(dk?'מנוע ההפרדה של המחשב נעצר. סגור תוכנות כבדות ונסה שוב':m.code==='download'?'לא הצלחתי להוריד את מודל ה-AI. בדוק את האינטרנט ונסה שוב':m.code==='runtime'?'לא הצלחתי לטעון את מנוע ה-AI. נסה לרענן את הדף':'המכשיר לא הצליח להריץ את מודל ה-AI על השיר הזה. נסה שיר קצר יותר, או במחשב'),{net:m.code==='download'||m.code==='runtime'});
  const startB=k=>{par=1;try{w2=new Worker('sep/sep.js')}catch{w2=null;try{w.terminate()}catch{}sepW=null;return fail(aiErr('מנוע ה-AI נעצר'))}
   w2.onmessage=e=>{const m=e.data||{};if(m.t==='p'){if(m.c!==undefined)cB=m.c;prog(m)}else if(m.t==='blk'){if(aDone)put(m.s);else bq.push(m.s)}else if(m.t==='done'){bDone=1;finish()}else if(m.t==='err'){try{w.terminate()}catch{}sepW=null;fail(errOf(m.code==='download'?{code:'error'}:m))}};
   w2.onerror=e=>{try{e.preventDefault()}catch{}try{w.terminate()}catch{}sepW=null;fail(aiErr('מנוע ה-AI נעצר. ייתכן שאין מספיק זיכרון. נסה שיר קצר יותר, או סגור לשוניות אחרות'))};
   w2.postMessage({t:'run',L:L2,R:R2,from:k-1,gpu:false,ort:window.MS_ORT},[L2.buffer,R2.buffer])};
  w.onmessage=e=>{const m=e.data||{};if(m.t==='p'){if(m.c!==undefined)cA=k0+m.c;prog(m)}else if(m.t==='ep'){if(two&&m.ep==='wasm'&&!w2)w.postMessage({t:'half',n})}else if(m.t==='lim'){if(m.k>0&&!w2)startB(m.k)}else if(m.t==='blk')put(m.s);else if(m.t==='done'){ch=m.ch;aDone=1;const b=bq;bq=[];b.forEach(put);finish()}else if(m.t==='err'){end();if(m.code!=='download'){try{w.terminate()}catch{}sepW=null}const x=errOf(m);if(w2||par)x.par=1;kill2();if(!fin){fin=1;bad=1;no(x)}}};
  w.onerror=e=>{try{e.preventDefault()}catch{}try{w.terminate()}catch{}sepW=null;fail(aiErr('מנוע ה-AI נעצר. ייתכן שאין מספיק זיכרון. נסה שיר קצר יותר, או סגור לשוניות אחרות'))};
  /* באייפון ובאייפד המנוע רץ על המעבד: איטי יותר מהכרטיס הגרפי, אבל הדפדפן שם סוגר דף שהמודל ממלא לו את זיכרון הגרפיקה. גם אחרי ניסיון שלא הסתיים */
  w.postMessage({t:'run',L,R,start:dk&&go?go.p*F2:0,from:k0?k0-1:0,gpu:ios||(+load('aiX3',0)||0)>1?false:undefined,ort:window.MS_ORT},[L.buffer,R.buffer])})}
 catch(e){bad=1;if(LV&&LV.g===out.g&&(full||!pD)){const v=LV;LV=null;if(v.on&&tape.id===id){const f0=MEM[id]||await recGet(id).catch(()=>null),t0=el.currentTime,was=P.on;if(f0){recSet(f0,id);el.currentTime=t0;if(was&&orig())play()}}}if(full||!pD)await stWipe(id,'',out.g).then(()=>idb('readwrite',s=>s.delete(id+':r'))).catch(()=>{});/* אחרת: מה שכבר הופרד נשאר, והניסיון הבא ממשיך ממנו */throw e}finally{sepOn=0;try{await sepLock?.release()}catch{}sepLock=null}}
/* גשר לאולפן ולספרייה (studio.js), שנטענים כקובץ נפרד */
window.MSst={onUi:null,refresh:()=>{ui();sepUi()},auto:()=>{if(tape.ok&&tape.id===P.song.id&&orig())autoSep(tape.id)},esc,toast,state:()=>({id:P.song.id,title:P.song.title,stems:tape.ok&&tape.id===P.song.id&&ST[P.song.id]||null,rec:tape.ok&&tape.id===P.song.id,busy:!!busy}),
 source:async()=>{const id=P.song.id,b=MEM[id+':s']||await recGet(id+':s');if(!b)throw Error('no stems');return stOpen(b)},
 get:k=>idb('readonly',s=>s.get(k)),put:(k,v)=>idb('readwrite',s=>s.put(v,k)),
 time:()=>orig()?el.currentTime:0,playing:()=>orig()&&P.on,playPause:()=>{if(P.on)pause();else{if(!orig()&&tape.ok)$('#src [data-src="1"]').click();play()}},seek:t=>{if(orig()){el.currentTime=t;P.wl=-1;ui();paint()}},
 color:k=>(STEMS.find(s=>s[0]===k)||[0,0,'#9bbfbd'])[2],mix:()=>mix,toggle:(k,w)=>{mix[k][w]=!mix[k][w];save('mix',mix);gains();mixUi()},
 separate:()=>{if(!orig()||busy)return false;$('#aiB').click();return!!busy},ai:()=>{if(!orig()||busy)return false;$('#aiB').click();return!!busy},
 songs:()=>all(),
 /* שירים מהתיקייה שבמחשב (desk.js): דף עם אקורדים ומילים שנכתב מתוך השיר, וההקלטה עצמה. שיר שכבר נפתח לא נכתב מחדש, כדי שתיקונים יישמרו */
 pcHas:k=>!!(notes.some(n=>n.id==='npc'+k)&&RC['npc'+k]),pcGo:k=>{const id='npc'+k;P.list=null;go(id,'p');if(RC[id]?.en==='up')setTimeout(()=>{if(P.song.id===id&&tape.ok&&tape.id===id&&!P.on&&!busy){delete AUTS[id];autoSep(id)}},400)},
 /* המחשב הכין גרסה נקייה יותר של הערוצים: בפתיחה הבאה של השיר היא מחליפה את הקודמת (autoSep) */
 pcSee:(k,v)=>{const id='npc'+k,r=RC[id];if(r&&ST[id]&&(r.pv||1)<v&&!busy){r.pv=v;r.en='up';delete AUTS[id];save('rec',RC);if(P.song.id===id&&!P.on&&!$('#song').hidden&&orig()&&tape.ok&&tape.id===id)autoSep(id)}},
 pcAdd:async(k,v,s,f)=>{const id='npc'+k;if(!notes.some(n=>n.id===id)){notes.unshift({id,title:s.title||'שיר',artist:s.artist||'',key:s.key||'Am',bpm:s.bpm||90,style:'pop',meter:MT[s.meter]?s.meter:'4/4',x:1,text:s.text||'בית:\n[Am]'});keepN()}
  await recPutBuf(id,f);MEM[id]=f;RC[id]={q:0,pv:v,name:f.name,on:1,a:s.a||[],...(s.a&&s.a.length?{as:{m:1}}:{})};save('rec',RC);P.list=null;go(id,'p')},
 /* מה שמכונת ההופעות צריכה מהנגן. יחידות: שניות בהקלטה, פעמות בלהקה */
 eng:{ctx:()=>audio(),lat:()=>orig()?psLat():0,P:()=>P,rec:()=>!!orig(),ready:()=>orig()?useB:sReady,out:()=>{audio();return outN()},anc:()=>RC[P.song.id]?.a||[],
  setAnc:a=>{const r=RC[P.song.id];if(!r)return;r.a=a;r.as={m:1};save('rec',RC);last={};paint()},
  now:()=>orig()?el.currentTime:beat(),len:()=>orig()?el.duration||0:P.b.total,rate:()=>orig()?P.speed:bps(),beat,beatAt:t=>bAt(t),spb,
  /* the moment (in the ac clock) at which song position u is heard; null while the sound is still being loaded */
  at:u=>orig()?(useB?(BE.tm&&BE.st<1e11?BE.st+(u-BE.off)/BE.rate:null):ac.currentTime+(u-el.currentTime)/P.speed):P.on?P.t0+(u-P.beat0)/bps():null,
  prep:async()=>{if(orig()){if(!useB)await toBuf(P.song.id);else try{await BE.ready}catch{}graph()}else if(!sReady)await sload()},
  play:T=>{audio();P.loop=null;P.wait=false;if(P.on)return;if(orig()){BE.sa=T||0;return rplay()}if(P.beat0>=P.b.total)P.beat0=0;if(afT)afStop();P.rX=1;if(P.beat0<=rStart(P.b)+.01)P.rI=1;P.i=idx(P.beat0);P.t0=T||ac.currentTime+.08;P.on=true;P.held=false;ui();raf();wake(1);remember()},
  stop:()=>{if(P.on)pause()},seek:u=>{if(orig()){el.currentTime=u;P.wl=-1;P.loop=null;ui();paint()}else seek(u)},
  more:()=>!orig()&&(P.rI||1)<rTimes()?rStart(P.b):null,lap:()=>{P.rI=(P.rI||1)+1},
  hop:async(from,to)=>{if(!P.on)return 0;if(orig())return useB?BE.hop(from,to):0;const T=P.t0+(from-P.beat0)/bps();await new Promise(r=>{const f=()=>{const d=T-ac.currentTime;if(d<.05||!P.on)r();else setTimeout(f,Math.max(5,(d-.05)*700))};f()});if(!P.on)return 0;kill();P.beat0=to;P.t0=Math.max(T,ac.currentTime+.005);P.i=idx(to);return P.t0},
  set:()=>{const L=setL();return L?{name:L.name,items:setIt(L).map(id=>{const s=find(id);return{id,title:s.title,artist:s.artist||''}})}:null},
  go:(id,m)=>go(id,m||'b'),lists:()=>lists,find,wake,eff:k=>eff(k),vol:(k,v)=>{mix[k].v=v;save('mix',mix);gains();mixUi()},stage:STEMS,speed:v=>speed(v)},
 library:()=>Object.keys(RC).map(id=>{const s=find(id);return s&&{id,title:s.title,artist:s.artist||'',file:RC[id].name||'',stems:!!ST[id]}}).filter(Boolean),
 newSong:title=>{const n={id:'n'+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36),title,artist:'',key:'Am',bpm:90,style:'ballad',x:1,text:'בית:\n[Am]'};notes.unshift(n);keepN();return n},
 attach:async(id,f)=>{await recPutBuf(id,f);stWipe(id);await idb('readwrite',s=>s.delete(id+':s'));delete MEM[id];delete MEM[id+':s'];delete ST[id];save('recst',ST);RC[id]={name:f.name,on:1,a:RC[id]?.as&&!RC[id].as.m?[]:RC[id]?.a||[]};save('rec',RC);if(tape.id===id)tape={id:null,ok:false,url:tape.url}}};
$('#aiB').onclick=()=>{const id=tape.id;delete RC[id]?.full;if(!orig()||!AI.ok)return;if(el.duration>900)return toast('הפרדה מלאה אפשרית לשיר באורך של עד 15 דקות');
 stemJob(id,async say=>{let f=MEM[id];try{f=f||await recGet(id)}catch{}if(!f)throw aiErr('הקובץ המלא לא נמצא. צרף אותו שוב');if(AI.mode==='local')return aiLocal(f,say,id);
  say(.02);const up=await aiJson('/api/uploads',{method:'POST',headers:{'Content-Type':f.type||'application/octet-stream','X-File-Name':encodeURIComponent(f.name||'song')},body:f});
  say(.06);let job=await aiJson('/api/stems',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({uploadId:up.uploadId})});const jid=job.jobId,t0=Date.now();
  while(job.status!=='succeeded'){if(job.status==='failed'||job.status==='canceled')throw aiErr('השרת לא הצליח להפריד את השיר. נסה קובץ אחר');if(Date.now()-t0>20*60000)throw aiErr('ההפרדה לוקחת יותר מדי זמן. נסה שוב מאוחר יותר');
   await new Promise(r=>setTimeout(r,3500));job=await aiJson('/api/stems/'+encodeURIComponent(jid),{cache:'no-store'});const pr=typeof job.progress==='number'?Math.max(0,Math.min(1,job.progress)):1-Math.exp(-(Date.now()-t0)/60000);say(.06+.7*pr)}
  const L=(job.stems||[]).filter(x=>x&&x.url&&x.name);if(!L.length)throw aiErr('השרת לא החזיר ערוצים');const fs=[];
  for(const [i,x] of L.entries()){let r;try{r=await fetch(x.url)}catch{}if(!r||!r.ok)throw aiErr('לא הצלחתי להוריד את הערוצים מהשרת. נסה שוב');const b=await r.blob();fs.push(new File([b],x.name+'.'+((b.type||'').includes('wav')?'wav':'mp3'),{type:b.type||'audio/mpeg'}));say(.76+.14*(i+1)/L.length)}
  return Object.assign(await joinStems(fs,x=>say(.9+.1*x),id),{e:'ai'})}).then(()=>{if(pbW===id&&ST[id]){pbSet(id);pbW=0}})};
$('#recW').onclick=async()=>{const id=tape.id;if(!stm())return;let b=MEM[id];try{b=b||await recGet(id)}catch{}if(!b)return toast('הקובץ המלא לא נמצא');delete ST[id];RC[id].full=1;save('rec',RC);delete MEM[id+':s'];save('recst',ST);stWipe(id);idb('readwrite',s=>s.delete(id+':s')).catch(()=>{});recSet(b,id);ui();mixUi()};

/* ---------- mixer ui ---------- */
const I=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`,IC={play:I('M7 4v16l13-8z'),stop:I('M7 4h3v16H7zM14 4h3v16h-3z'),pv:I('M5 4l11 8-11 8zM17 4h2v16h-2z'),nx:I('M19 4L8 12l11 8zM5 4h2v16H5z')};
const deskHtml=h=>`<div class="desk"><canvas></canvas>${STEMS.map(([k,n,c],j)=>`<div class="c" data-k="${k}" style="--k:${c}"><div class="n"><b>${n}</b><span></span><i class="sq" data-q hidden></i></div><input class="v" type="range" min="0" max="1" step=".01" aria-label="עוצמת ${n}" style="--k:${c}"><input class="v pn" type="range" min="-1" max="1" step=".05" data-pn aria-label="ימין ושמאל: ${n}" style="--k:${c}"><div class="bt"><button data-m aria-label="כבה ${n}" aria-keyshortcuts="${j+1}"></button><button data-s aria-label="רק ${n}" aria-keyshortcuts="Shift+${j+1}">סולו</button></div></div>`).join('')}<div class="c ck" data-mt style="--k:#f4f1ea"><div class="n"><b>מטרונום</b><span></span></div><input class="v" type="range" min="0" max="1" step=".01" data-mtv aria-label="עוצמת מטרונום" style="--k:#f4f1ea"><input class="v pn" type="range" min="-1" max="1" step=".05" data-pn aria-label="ימין ושמאל: מטרונום" style="--k:#f4f1ea"><div class="bt"><button data-mtb aria-label="מטרונום"></button></div></div></div><div class="mvr"><label class="mvl"><span>עוצמה כללית</span><input type="range" data-mv min="0" max="1" step=".01"></label><div class="seg3 gt" role="group" aria-label="צליל הגיטרה"><button data-gt="auto">גיטרה לפי הסגנון</button><button data-gt="steel">אקוסטית</button><button data-gt="nylon">קלאסית</button></div><button class="btn" data-pnm aria-pressed="false" title="להזיז כל כלי לאוזן ימין או שמאל">ימין ושמאל</button><button class="btn" data-band title="פזמון חזק יותר, מעברי תופים בין החלקים וסיום לשיר. כבוי: אותו דפוס בכל תיבה">להקה חיה</button><div class="pnp" data-pnp hidden><p class="small">גרור כל כלי ימינה או שמאלה. לחיצה כפולה מחזירה אותו למרכז.</p><p class="small" data-pno hidden>בשיר המקורי, האמצע הוא המיקום של הכלי בהקלטה עצמה.</p><div class="bar"><button class="btn" data-pp="st">סטריאו רגיל</button><button class="btn" data-pp="mono">הכול באמצע, לאוזנייה אחת</button><button class="btn" data-pp="ck">להקה משמאל, מטרונום מימין</button></div></div></div>${h?'':'<div class="abR" data-abr hidden><button class="btn" data-ab aria-pressed="false" aria-keyshortcuts="O" aria-describedby="abX">השווה למקור</button><span class="small" id="abX">השיר המקורי המלא, בלי השינויים במיקסר. לחיצה נוספת חוזרת לשילוב שלך</span></div><div class="abR mxR" data-mxr hidden><button class="btn" data-mxk aria-describedby="mxX">חזור לצליל המקורי</button><span class="small" id="mxX">כל הכלים בעוצמה מלאה, כמו בהקלטה. המיקס של כל שיר נשמר לבד</span></div>'}<div class="abR lrR"><button class="btn" data-lrn aria-pressed="false" aria-keyshortcuts="E" aria-describedby="lrX${h}">שמע את החלק שלי</button><span class="small" id="lrX${h}">הכלי שאתה מנגן נשמע חזק ושאר הכלים בשקט, כדי ללמוד את החלק שלו מהשיר. לחיצה נוספת חוזרת לנגן במקומו</span></div><div class="bar" style="margin-top:14px">${h?'<button class="pl" data-play></button><div class="tt"><strong data-dt></strong><a href="#song-p-light" data-open style="color:var(--soft)">פתח את השיר</a></div>':''}${[['all','כולם'],['novox','בלי שירה'],['duo','תופים ובס'],['unpl','אקוסטי']].map(([k,n])=>`<button class="btn" data-pre="${k}">${n}</button>`).join('')}<span data-cus style="display:contents"></span><button class="btn" data-savemix>+ שמור הרכב</button>${h?'':'<button class="btn" data-soft>השאר רמז חלש</button>'}</div><p class="small kbM">במקלדת: המקשים 1 עד 6 מכבים ומדליקים כלי (1 שירה, 2 גיטרה, 3 פסנתר, 4 בס, 5 תופים, 6 שאר הכלים), Shift ומספר לסולו, ו-0 מחזיר את כולם. O משווה לשיר המקורי המלא.</p>`;
$('#deskH').innerHTML=deskHtml(1);$('#deskS').innerHTML=deskHtml(0);
const mixed=()=>{abO=false;save('mix',mix);gains();mixUi()};
let cus=load('cus',[]);const cusUi=()=>{for(const s of $$('[data-cus]'))s.innerHTML=cus.map((C,i)=>`<button class="btn" data-cp="${i}">${esc(C.n)}</button><button class="btn" data-cx="${i}" aria-label="מחק את ההרכב ${esc(C.n)}" style="padding-inline:12px">✕</button>`).join('')};
const saveMix=()=>{const off=STEMS.filter(([x])=>mix[x].m).map(s=>s[1]),so=STEMS.filter(([x])=>mix[x].s).map(s=>s[1]),n=so.length?'רק '+so.join(' ו'):off.length?'בלי '+off.join(' ו'):'הכול';cus=cus.filter(c=>c.n!==n);cus.push({n,m:Object.fromEntries(STEMS.map(([x])=>[x,{...mix[x]}]))});save('cus',cus);cusUi();toast('ההרכב "'+n+'" נשמר')};
for(const D of[$('#deskH'),$('#deskS')]){D.addEventListener('dblclick',e=>{const i=e.target.closest('[data-pn]');if(!i)return;i.value=0;i.dispatchEvent(new Event('input',{bubbles:true}))});D.addEventListener('input',e=>{if('pn'in e.target.dataset){let v=+e.target.value;if(Math.abs(v)<.05)v=0;if(e.target.closest('[data-mt]')){clickP=v;save('clickP',v)}else{const k=e.target.closest('[data-k]').dataset.k;if(stm())mix[k].q=v;else mix[k].p=v;save('mix',mix)}pans();if(ac&&rg)rgain();return mixUi()}if('mtv'in e.target.dataset){clickV=+e.target.value;save('clickV',clickV);if(!click){click=true;save('click',true)}gains();ui();return mixUi()}if('mv'in e.target.dataset){mvol=+e.target.value;save('mvol',mvol);if(master)master.gain.setTargetAtTime(.62*mvol,ac.currentTime,.02);return mixUi()}const k=e.target.closest('[data-k]')?.dataset.k;if(k){mix[k].v=+e.target.value;if(mix[k].m)mix[k].m=false;mixed()}});D.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if('band'in b.dataset){bandSet(!live2);return}if('pnm'in b.dataset){panV=!panV;return mixUi()}if(b.dataset.pp){const pp=b.dataset.pp;for(const[x]of STEMS){mix[x].p=pp==='st'?PAN0[x]:pp==='ck'?-.7:0;mix[x].q=pp==='ck'?-.7:0}clickP=pp==='ck'?1:0;save('clickP',clickP);save('mix',mix);PF.mo=pp==='mono';savePf();pans();if(ac&&rg)rgain();mixUi();return toast(pp==='st'?'חזרה לסטריאו הרגיל':pp==='ck'?'הלהקה באוזן שמאל והמטרונום באוזן ימין':orig()?'הכול באמצע, גם השיר המקורי במונו. נוח לאוזנייה אחת':'כל הכלים באמצע, נוח לאוזנייה אחת')}if('mtb'in b.dataset){click=!click;save('click',click);gains();ui();mixUi();return ocNote()}if(b.dataset.gt){gtone=b.dataset.gt;save('gtone',gtone);if(ac)sInst(gtrKind());return mixUi()}const k=b.closest('[data-k]')?.dataset.k;if('m'in b.dataset)mix[k].m=!mix[k].m;else if('s'in b.dataset)mix[k].s=!mix[k].s;else if('play'in b.dataset)return toggle();else if('ab'in b.dataset)return abSet(!abO);else if('mxk'in b.dataset)return mxTog();else if('lrn'in b.dataset)return lrnSet(!lrn);else if('soft'in b.dataset){soft=!soft;save('soft',soft)}else if('savemix'in b.dataset)return saveMix();else if(b.dataset.cp!=null){const C=cus[+b.dataset.cp];if(C)for(const[x]of STEMS){const{p,...r}=C.m[x]||{};mix[x]={...mix[x],...r}}}else if(b.dataset.cx!=null){cus.splice(+b.dataset.cx,1);save('cus',cus);return cusUi()}else if(b.dataset.pre){const on={all:0,novox:['guitar','piano','bass','drums','strings'],duo:['bass','drums'],unpl:['vocals','guitar','piano','strings']}[b.dataset.pre];for(const[x]of STEMS){mix[x].s=false;mix[x].m=on?!on.includes(x):false}}mixed()})}
/* switch the arrangement without stopping the music or losing the loop */
function bandSet(v){live2=v;save('band',v);const src=P.b.src;P.b=build(P.song,P.tr,P.lv);P.b.src=src;if(P.on&&!orig())P.i=idx(Math.max(P.beat0,P.beat0+(ac.currentTime+.25-P.t0)*bps()));mixUi();last={};paint();toast(v?'הלהקה מנגנת בעיבוד חי: פזמון חזק יותר, מעברים וסיום':'הלהקה מנגנת את אותו דפוס בכל תיבה')}
function mixUi(){mxSync();for(const b of $$('[data-band]'))b.setAttribute('aria-pressed',live2);for(const c of $$('[data-mt]')){const i=$('input',c);i.value=clickV;i.style.setProperty('--p',clickV*100+'%');c.classList.toggle('off',!click);const b=$('[data-mtb]',c);b.setAttribute('aria-pressed',!click);b.textContent=click?'כבה':'הדלק';$('.n span',c).textContent=click?Math.round(clickV*100)+'%':'כבוי'}for(const i of $$('[data-mv]')){i.value=mvol;i.style.setProperty('--p',mvol*100+'%')}for(const b of $$('[data-gt]'))b.setAttribute('aria-pressed',b.dataset.gt===gtone);for(const c of $$('[data-k]')){const k=c.dataset.k,m=mix[k];c.style.display=k==='vocals'&&P.song.x&&!stm()&&!tkRep(k)?'none':'';$('input',c).value=m.v;$('input',c).style.setProperty('--p',m.v*100+'%');c.classList.toggle('off',eff(k)<=.15*m.v);$('[data-m]',c).setAttribute('aria-pressed',m.m);$('[data-m]',c).textContent=m.m?'הדלק':'כבה';$('.n span',c).textContent=k==='vocals'&&P.song.x&&!stm()?'אין מנגינה':tkRep(k)?'הקלטה':m.m?(lrn&&!STEMS.some(([x])=>mix[x].s)?'החלק שלך':'אתה מנגן'):eff(k)?Math.round((lrn&&lrnAny()&&!STEMS.some(([x])=>mix[x].s)?eff(k):m.v)*100)+'%':'שקט';$('[data-s]',c).setAttribute('aria-pressed',m.s);const qe=$('[data-q]',c);if(qe){const q=stm()&&(QS[tape.id]||{})[k];qe.hidden=!q||q[0]!=='e';if(q){qe.textContent=QL[q[0]];qe.title=QW[q[1]]||'';qe.dataset.q=q[0]}}}$('[data-soft]').setAttribute('aria-pressed',soft);if(lrn&&!lrnAny())lrn=false;for(const b of $$('[data-lrn]')){b.setAttribute('aria-pressed',lrn);b.classList.toggle('abOn',lrn)}{const o=orig();if(abO&&!o)abO=false;for(const r of $$('[data-abr]'))r.hidden=!o;for(const b of $$('[data-ab]')){b.setAttribute('aria-pressed',abO);b.classList.toggle('abOn',abO)}for(const d of $$('.desk'))d.classList.toggle('abO',abO)}for(const d of $$('.desk'))d.classList.toggle('pm',panV);for(const b of $$('[data-pnm]'))b.setAttribute('aria-pressed',panV);for(const p of $$('[data-pnp]'))p.hidden=!panV;{const o=!!stm();for(const p of $$('[data-pno]'))p.hidden=!o}for(const i of $$('[data-pn]')){const mt=i.closest('[data-mt]'),k=mt?'click':i.closest('[data-k]').dataset.k,v=pnK(k),a=50+Math.min(0,v)*50,z=50+Math.max(0,v)*50;i.value=v;i.style.setProperty('--a',a+'%');i.style.setProperty('--b',z+'%');i.setAttribute('aria-valuetext',panTx(v));if(panV)$('.n span',i.closest('.c')).textContent=panTx(v)}{const o=!!stm(),on=mxOn();for(const r of $$('[data-mxr]'))r.hidden=!o;for(const b of $$('[data-mxk]')){b.setAttribute('aria-pressed',on);b.classList.toggle('abOn',on)}}mxKeep();myInst()}
const myInst=()=>{P.inst=mix.piano.m&&!mix.guitar.m?'piano':'guitar'};

/* ---------- sheet ---------- */
/* chords as numbers (Nashville): each chord as its degree in the song's key, so a band can play in any key. Display only (hk.nash) */
var nash=load('nash',false);const NDG=['1','♭2','2','♭3','3','4','♭5','5','♭6','6','♭7','7'];const ndeg=(t,b)=>{if(!t||!b||b.kr==null)return'';const d=x=>NDG[(x-b.kr+120)%12];return d(t.r)+(t.q||'').replace(/\d/g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c])+(t.b!=null?'/'+d(t.b):'')};/* chord-name language (profile): A B C, German H, or Do Re Mi. Display only: chord names inside the code stay A B C */
const CLS=[['abc','A B C'],['h','H ו-B'],['do','דו רה מי']],SOLF={C:'Do',D:'Re',E:'Mi',F:'Fa',G:'Sol',A:'La',B:'Si'},chN=x=>{const L=PF.cl;if(!x||!L||L==='abc')return x;return String(x).replace(/(^|\/)([A-G])([#b]?)/g,(a,p,r,f)=>p+(L==='h'?(r==='B'?(f==='b'?'B':'H'+f):r+f):SOLF[r]+f))};
const cn=(B,b)=>B?(nash&&B.t?ndeg(B.t,b||P.b):chN(B.name)):'';
const segH=(b,L)=>{const tx=L.segs.some(x=>x.t.trim()),H=L.segs.map(s=>{const B=b.bars[s.bar],n=s.c?cn(B,b):s.bad,w=s.t.split(/(\s+)/),c=w.filter(x=>x.trim()).length;let j=0;return`<span class="seg"><b data-b="${s.bar}"${B.fx?' class="fx"':B.fc?' class="fxc"':''}${fxOn&&n?' tabindex="0" role="button"':''}>${esc(n||'')}</b><span>${w.map(x=>x.trim()?`<span class="w" data-g="${s.bar}" data-w="${B.at+(j++)*B.len*.875/c}">${esc(x)}</span>`:x).join('')||(tx?' ':'')}</span></span>`});if(tx)return H.join('');
 let o='';for(let i=0;i<H.length;){const m=b.bars[L.segs[i].bar].m;let k=i+1;while(k<H.length&&b.bars[L.segs[k].bar].m===m)k++;o+=k-i>1?`<span class="mb">${H.slice(i,k).join('')}</span>`:H[i];i=k}return o};
const lyr=b=>b.lines.map((L,i)=>(i===0||b.lines[i-1].sec!==L.sec?`<div class="sec">${esc(L.sec||'')}</div>`:'')+`<div class="ln${L.segs.some(x=>x.t.trim())?'':' cl'}" data-l="${i}" tabindex="-1"${/^[^א-ת]*[A-Za-z]/.test(L.segs.map(x=>x.t).join(''))?' dir="ltr"':''}>${segH(b,L)}</div>`).join('');
let els={},dInst=load('dInst','guitar');
const toNote=(s,empty)=>{const n={id:'n'+Date.now().toString(36),title:s.title,artist:s.artist,key:s.key||'Am',bpm:s.bpm||90,style:s.style||'ballad',meter:mOf(s),x:1,text:empty?'בית:\n[Am]':s.text};notes.unshift(n);cur=n.id;keepN();location.hash='notebook';toast('נוצר עותק פרטי במחברת')};
function sheet(){sheet0();hdMark();cueMark();try{cfMount()}catch{}}
function sheet0(){const b=P.b,R=$('#sheet');$('#sT').textContent=P.song.title;{const T=b.lines.map(L=>L.segs.map(x=>x.t).join('')).join(' ');R.classList.toggle('lat',!/[\u0590-\u05FF]/.test(T)&&(/[A-Za-z]/.test(T)||P.song.c==='W'))}const uq=[...new Map(b.bars.map(x=>[x.name,x])).values()];R.innerHTML='<nav class="secs" id="secs" aria-label="חלקי השיר"></nav><div class="msg" id="held" hidden>הלהקה מחכה לך. רווח או נגינה להמשך.</div>'+(P.mode==='c'&&P.view!=='notes'?`<div class="strip">${uq.map((x,i)=>`<button data-u="${i}" aria-label="השמע אקורד ${esc(chN(x.name))}"><strong>${esc(chN(x.name))}</strong>${nash?`<small class="nd">${esc(cn(x,b))}</small>`:''}${dg(cpT(x))}</button>`).join('')}</div>`:'')+(P.song.prot?'<div class="own"><p>'+(P.song.own?'המילים שהוספת, עם האקורדים של השיר.':hideCh?'המילים של השיר הזה מוגנות בזכויות יוצרים, ולכן אין אותן כאן. יש לך אותן? הדבק אותן ותראה אותן כאן.':'אלה האקורדים בלבד. יש לך את המילים? הדבק אותן והן יופיעו כאן עם האקורדים.')+'</p><button class="btn gold" data-words>'+(P.song.own?'ערוך מילים':'הוסף מילים')+'</button><button class="btn" data-own>פתח עותק במחברת</button></div>':'')+'<div id="body"></div>';R.querySelectorAll('[data-u]').forEach(e=>e.onclick=ev=>{ev.stopPropagation();audio();strum(uq[e.dataset.u].t)});const ow=$('[data-own]');if(ow)ow.onclick=()=>toNote(P.song);const wb=$('[data-words]');if(wb)wb.onclick=wdOpen;const B=$('#body');document.documentElement.style.setProperty('--z',zoom);secBar();
 if(P.view==='lyrics')B.innerHTML=lyr(b);
 else if(P.view==='chords')B.innerHTML=`<div class="bars">${b.mi.map((i,m)=>{const A=b.bars.slice(i,b.mi[m+1]??b.bars.length),h=A.map((x,k)=>`<button data-gi="${i+k}" data-go="${x.at}"${x.fx?' class="fx"':x.fc?' class="fxc"':''} style="flex-grow:${x.len}">${esc(cn(x,b))}</button>`).join('');return A.length>1?`<div>${h}</div>`:h}).join('')}</div>`;
 else if(P.view==='notes')staff(B);
 else{const S=b.S,pick=S.g.includes('P'),A={D:'↓',U:'↑','-':'',P:'P',I:'I',M:'M',A:'A'};const g=(t,s,n,f)=>`<h3>${t}</h3><div class="grid"><div style="--n:${n}">${[...s].map((x,i)=>`<i data-st="${i/n*b.BL}" data-en="${(i+1)/n*b.BL}" class="${x!=='-'&&x!=='.'?'x':''}">${f(x,i)}</i>`).join('')}</div></div>`;
  B.innerHTML=`<div style="display:grid;gap:16px"><p>תיבה אחת, ${P.song.bpm} פעימות בדקה, משקל ${b.M}. הדפוס חוזר בכל תיבה.</p>${b.M==='6/8'?'<p>כל פעימה היא שלוש שמיניות. סופרים עד שש, עם דגש על 1 ועל 4.</p>':''}${g('ספירה','x'.repeat(b.BL*2),b.BL*2,(x,i)=>b.M==='6/8'?i+1:i%2?'ו':i/2+1)}${g(pick?'פריטה בגיטרה (P אגודל, I אצבע, M אמה, A קמיצה)':'פריטה בגיטרה',S.g,b.BL*2,x=>A[x])}${g('מצילה',S.h,b.BL*4,()=>'')}${g('סנר',S.s,b.BL*4,()=>'')}${g('בס דראם',S.k,b.BL*4,()=>'')}</div>`}
 mmApply(B);ftLater();els={ln:$$('.ln',B),w:$$('.w',B),c:$$('.seg b',B),go:$$('[data-go]',B),st:$$('[data-st]',B),nt:$$('[data-n]',B)};last={};paint();a11yLines();simUi()}
/* ---------- מהלך דומה: בסוף כל שיר, עד חמישה שירים מהספרייה ומהמחברת שיש בהם אותו רצף של שלושה או ארבעה אקורדים, בכל סולם. ההשוואה במספרים (נאשוויל), ובסולם מינורי ביחס למז'ור המקביל, כך ש-Am F C G ו-C G Am F הם אותו מהלך. רצף נדיר שווה יותר מרצף נפוץ. אותו סולם מסומן כמתאים למחרוזת. תצוגה בלבד, בלי מפתח שמירה חדש ---------- */
var SIMC=new Map();window.msSim={find:s=>simFind(s),all:()=>all()};
function simTon(s){const k=parse(String(s.key||'').trim());return k?(/^m(?!aj)/.test(k.q)?(k.r+3)%12:k.r):null}
function simSeq(s){if(!s||!s.text)return null;const ck=s.id+'|'+s.key+'|'+s.text.length;if(SIMC.has(ck))return SIMC.get(ck);const t=simTon(s);let r=null;
 if(t!=null){const secs=[];let cur=[];const push=()=>{if(cur.length)secs.push(cur);cur=[]};
  for(const L of s.text.split('\n')){const l=L.trim();if(!l)continue;if(/^[^\[\]]{1,30}:$/.test(l)){push();continue}
   for(const m of l.matchAll(/\[([^\]]+)\]/g))for(const c of m[1].trim().split(/\s+/)){const p=parse(c);if(!p)continue;const q=/^(dim|m7b5)$/.test(p.q)?'°':(/^m/.test(p.q)&&p.q!=='maj7')?'m':'',k=NDG[(p.r-t+120)%12]+q;if(cur.length&&cur[cur.length-1].k===k)continue;cur.push({k,c})}}
  push();const G=new Map();for(const q of secs)for(const n of [4,3])for(let i=0;i+n<=q.length;i++){const g=q.slice(i,i+n);if(new Set(g.map(x=>x.k)).size<3)continue;const key=g.map(x=>x.k).join(' ');if(!G.has(key))G.set(key,g.map(x=>x.c))}
  r=G.size?{G}:null}
 SIMC.set(ck,r);return r}
function simFind(s){const me=simSeq(s);if(!me)return[];const A=all().filter(x=>x.text&&x.id!==s.id&&!(x.title===s.title&&(x.artist||'')===(s.artist||''))),df=new Map(),Q=[];
 for(const x of A){const q=simSeq(x);if(!q)continue;Q.push([x,q]);for(const g of q.G.keys())if(me.G.has(g))df.set(g,(df.get(g)||0)+1)}
 const N=Q.length+1,out=[],len=g=>g?g.split(' ').length:0;
 for(const [x,q] of Q){let sc=0,best=null,bw=-1;for(const g of q.G.keys()){if(!me.G.has(g))continue;const n=len(g),w=(n===4?3:1)*Math.log(1+N/(df.get(g)||1));sc+=w;if(n>len(best)||(n===len(best)&&w>bw)){best=g;bw=w}}
  if(best&&(len(best)===4||sc>=2.2))out.push({s:x,sc,g:best,mine:me.G.get(best),their:q.G.get(best)})}
 return out.sort((a,b)=>b.sc-a.sc).slice(0,5)}
function simUi(){const R=$('#sheet');if(!R||!P.song)return;const E=$('#sim',R);if(E)E.remove();if(P.view==='notes'||P.view==='rhythm')return;let L;try{L=simFind(P.song)}catch(e){L=[]}if(!L.length)return;
 const T=lsTr,b=P.b,k0=parse(String(P.song.key||'').trim()),sh=k0&&b&&b.kr!=null?(b.kr-k0.r+120)%12:0,fl=!!(b&&b.fl),here=c=>{const p=parse(c);return p?chN(nm(p,sh,fl)):c},theirs=c=>{const p=parse(c);return p?chN(nm(p,0,/b/.test(c))):c},num=g=>g.split(' ').join(' – '),kp=b&&b.key?parse(b.key):null,cur=kp?(kp.r+'|'+kp.q):'';
 const row=o=>{const x=o.s,xp=parse(String(x.key||'').trim()),same=cur&&xp&&(xp.r+'|'+xp.q)===cur;return`<li><a class="simR" href="#song-${P.mode}-${encodeURIComponent(x.id)}"><span class="simT"><bdi>${esc(x.title||'')}</bdi>${x.artist?` <span class="small"><bdi>${esc(x.artist)}</bdi></span>`:''}</span><span class="simN ltr" dir="ltr">${esc(num(o.g))}</span><span class="simC"><span class="small">${esc(T('בשיר הזה'))}</span> <bdi class="ltr" dir="ltr">${esc(o.mine.map(here).join(' '))}</bdi> <span class="small">· ${esc(T('בשיר ההוא'))}</span> <bdi class="ltr" dir="ltr">${esc(o.their.map(theirs).join(' '))}</bdi> <span class="small">· ${esc(T('סולם'))} <bdi class="ltr" dir="ltr">${esc(chN(x.key||''))}</bdi></span></span>${same?`<span class="simK">${esc(T('אותו סולם: מתאים למחרוזת'))}</span>`:''}</a></li>`};
 R.insertAdjacentHTML('beforeend',`<section class="sim" id="sim" dir="${document.documentElement.lang==='en'?'ltr':'rtl'}" aria-labelledby="simH"><h3 id="simH">${esc(T('מהלך דומה'))}</h3><p class="small">${esc(T('שירים עם אותו רצף אקורדים, בכל סולם. המספרים הם המדרגות בסולם, כך שרואים שזה אותו מהלך גם כשהאקורדים שונים. טוב ללמידה, לתרגול אוזן ולמחרוזות.'))}</p><ul>${L.map(row).join('')}</ul></section>`)}
/* ---------- חיפוש לפי מהלך: כשכותבים בחיפוש שלושה אקורדים ומעלה (C G Am F) או מדרגות (1 5 6m 4, I V vi IV), מופיעים קודם השירים שבהם האקורדים האלה מופיעים ברצף ובסדר הזה, בכל סולם. ההשוואה ביחס לאקורד הראשון, כך ש-G D Em C נמצא גם כשכותבים C G Am F. לחיצה על שיר בסולם אחר פותחת אותו בסולם שכתבת. תצוגה בלבד, בלי מפתח שמירה חדש ---------- */
const PRGI={i:0,ii:2,iii:4,iv:5,v:7,vi:9,vii:11},PRGA=[0,2,4,5,7,9,11];
function prgTok(x){let m=/^([b♭#♯]?)([1-7])(°|o|dim|m)?$/.exec(x);const ac=a=>/[b♭]/.test(a)?-1:/[#♯]/.test(a)?1:0,qq=a=>!a?'':a==='m'?'m':'°';
 if(m)return{r:(PRGA[+m[2]-1]+ac(m[1])+12)%12,q:qq(m[3]),n:1};
 m=/^([b♭#♯]?)(VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)(°|o|dim)?$/.exec(x);
 if(m){const lo=m[2]===m[2].toLowerCase();return{r:(PRGI[m[2].toLowerCase()]+ac(m[1])+12)%12,q:m[3]?'°':lo?'m':'',n:1}}
 const p=parse(x[0].toUpperCase()+x.slice(1));if(!p)return null;return{r:p.r,q:/^(dim|m7b5)$/.test(p.q)?'°':(/^m/.test(p.q)&&p.q!=='maj7')?'m':'',n:0,c:x[0].toUpperCase()+x.slice(1)}}
function prgQ(raw){const t=String(raw||'').trim().split(/[\s,|>–—-]+/).filter(Boolean);if(t.length<3||t.length>12||t.some(x=>x.length>7))return null;const T=t.map(prgTok);if(T.some(x=>!x))return null;const n=T[0].n;if(T.some(x=>x.n!==n))return null;
 const L=[];for(const x of T){const p=L[L.length-1];if(p&&p.r===x.r&&p.q===x.q)continue;L.push(x)}if(new Set(L.map(x=>x.r+x.q)).size<3)return null;return{n,L}}
const prgSig=L=>L.map(x=>((x.r-L[0].r+12)%12)+x.q).join(' ');
const prgDeg=g=>g.split(' ').map(d=>{const q=/°$/.test(d)?'°':/m$/.test(d)?'m':'';return{r:NDG.indexOf(d.replace(/[m°]$/,'')),q}});
let PRGC=null;
function prgFind(Q){const L=Q.L,w=Math.min(4,L.length),W=[];for(let i=0;i+w<=L.length;i++){const g=L.slice(i,i+w);if(new Set(g.map(x=>x.r+x.q)).size>=3)W.push({i,s:prgSig(g)})}if(!W.length)return{L:[],full:true};
 const A=all().filter(s=>s.text),seen=new Set(),out=[];
 for(const s of A){const k=(s.title||'')+'|'+(s.artist||'');if(seen.has(k))continue;let q;try{q=simSeq(s)}catch(e){q=null}if(!q)continue;const M=new Map();for(const g of q.G.keys()){if(g.split(' ').length!==w)continue;const sg=prgSig(prgDeg(g));if(!M.has(sg))M.set(sg,g)}
  let hit=0,best=null,bi=0;for(const x of W){const g=M.get(x.s);if(g){hit++;if(!best){best=g;bi=x.i}}}if(!hit)continue;seen.add(k);
  const ch=q.G.get(best),p0=parse(ch[0]);let d=0;if(!Q.n&&p0)d=((L[bi].r-p0.r+6+120)%12)-6;out.push({s,hit,g:best,ch,d})}
 const full=out.filter(o=>o.hit===W.length),R=full.length?full:out;R.sort((a,b)=>b.hit-a.hit||(a.d===0?0:1)-(b.d===0?0:1)||(a.s.title||'').localeCompare(b.s.title||'','he'));return{L:R,full:!!full.length}}
function prgH(raw){const Q=prgQ(raw);if(!Q)return'';let F;try{F=prgFind(Q)}catch(e){return''}const R=F.L;if(!R.length)return'';
 const one=o=>{const s=o.s,tr=o.d?`<span class="prgK" data-pt="${o.d}">${lsTr('לנגן בסולם')} <bdi class="ltr" dir="ltr">${esc(chN(knKey(s,o.d)))}</bdi></span>`:(!Q.n?`<span class="prgK on">${lsTr('בסולם שכתבת')}</span>`:'');
  return`<li><a class="prgR" href="#song-${P.lm}-${esc(s.id)}"${o.d?` data-pt="${o.d}"`:''}><span class="prgT"><b><bdi>${esc(s.title||'')}</bdi></b> <span class="small"><bdi>${esc(s.artist||'')}</bdi></span></span><span class="prgC ltr" dir="ltr">${o.ch.map(c=>`<b>${esc(chN(c))}</b>`).join('')}</span><span class="prgM"><span class="prgN ltr" dir="ltr" title="${esc(lsTr('המדרגות בסולם'))}">${esc(o.g.split(' ').join(' – '))}</span> <span class="small">${lsTr('סולם')} <bdi class="ltr" dir="ltr">${esc(chN(s.key||''))}</bdi></span>${tr}</span></a></li>`};
 const N=R.length>8&&!PRGC?8:R.length;
 return`<section class="prg" id="prg" aria-labelledby="prgH"><div class="hd"><h2 id="prgH">${lsTr('המהלך הזה, בכל סולם')}</h2><span class="small">${R.length}</span></div><p class="small prgP">${lsTr(F.full?'שירים שבהם האקורדים האלה מופיעים ברצף ובסדר הזה, גם בסולם אחר. המספרים הם המדרגות בסולם. לחיצה פותחת את השיר בסולם שכתבת.':'לא נמצא שיר עם כל המהלך. אלה שירים שבהם מופיע חלק ממנו, ברצף ובסדר הזה.')}</p><ul class="prgL">${R.slice(0,N).map(one).join('')}</ul>${N<R.length?`<button class="btn" type="button" data-prgm style="margin-top:10px">${lsTr('הצג עוד')} <span>(${R.length-N})</span></button>`:''}</section>`}
document.addEventListener('click',e=>{const m=e.target.closest&&e.target.closest('#songs [data-prgm]');if(m){PRGC=1;lib();const f=$('#prg li:nth-child(9) a');if(f)f.focus();return}const a=e.target.closest&&e.target.closest('#songs a.prgR');if(!a)return;const h=/#song-[cpb]-(.+)$/.exec(a.getAttribute('href')||'');knPend=h&&a.dataset.pt?{id:decodeURIComponent(h[1]),c:0,t:+a.dataset.pt,m:'הסולם הועבר לסולם שחיפשת'}:null},true);
/* notes view: which part is written out. "קו הבס" = the band's bass part (P.b.ev, s:'bass'), on a bass clef (written an octave above the sound, as bass parts are) with a 4-string bass tab. Default follows the profile instrument; not saved */
let stPt=null;const stP=()=>stPt||(PF.inst==='bass'?'bass':'mel');
const stTg=()=>`<div class="row stP" role="group" aria-label="איזה תפקיד לכתוב">${[['mel','מנגינה וגיטרה'],['bass','קו הבס']].map(([k,t])=>`<button type="button" class="btn" data-stp="${k}" aria-pressed="${stP()===k}">${lsTr(t)}</button>`).join('')}</div>`;
const stTgOn=B=>{const g=$('.stP',B);if(g)g.onclick=e=>{const x=e.target.closest('[data-stp]');if(!x||x.dataset.stp===stP())return;stPt=x.dataset.stp;sheet();const f=$(`#sheet [data-stp="${stPt}"]`);if(f)f.focus()}};
const BST=[28,33,38,43];
function stBass(B){const b=P.b,W=Math.max(300,B.clientWidth),per=Math.max(1,(W<600?2:4)/(b.bars.some(x=>x.len<1.5)?2:1)),NM=b.mi.length,g=10,H=186,c='var(--ink)',q='var(--soft)',LET=(b.fl?FL:SH);let o='',pos=3;
 const bs=b.ev.filter(e=>e.s==='bass').sort((x,y)=>x.b-y.b);
 const fr=m=>{let best=null,bv=1e9;BST.forEach((t,k)=>{const f=m-t;if(f<0||f>12)return;const v=Math.abs(f-pos)+(f>7?2:0)+(f===0?-.5:0);if(v<bv){bv=v;best=[k,f]}});if(!best){const k=m<BST[0]?0:3;best=[k,Math.max(0,m-BST[k])]}if(best[1])pos=best[1];return best};
 for(let r=0;r<NM;r+=per){const x0=34,bw=(W-x0-4)/per;let s='';for(let i=0;i<5;i++)s+=`<path d="M2 ${44+i*g}H${W-2}" stroke="${q}"/>`;for(let i=0;i<4;i++)s+=`<path d="M2 ${130+i*g}H${W-2}" stroke="${q}"/>`;
  s+=`<text x="5" y="73" font-size="34" style="font-family:'Noto Music',serif" fill="${c}">𝄢</text>`+['T','A','B'].map((t,i)=>`<text x="9" y="${139+i*11}" font-size="11" font-weight="700" fill="${c}">${t}</text>`).join('');
  for(let i=b.mi[r];i<(b.mi[r+per]??b.bars.length);i++){const Z=b.bars[i],zw=bw*Z.len/b.BL,x=x0+(Z.at/b.BL-r)*bw,xe=x+zw,end=b.bars[i+1]?.m!==Z.m;s+=`<text x="${x+6}" y="20" font-size="17" font-weight="700" fill="var(--ch)">${esc(Z.name)}</text>`+(end?`<path d="M${xe} 44V84M${xe} 130V160" stroke="${c}"/>`:'');
   const ns=bs.filter(e=>e.b>=Z.at-1e-6&&e.b<Z.at+Z.len-1e-6);if(!ns.length){s+=`<rect x="${x+zw/2-8}" y="54" width="16" height="6" fill="${c}"/>`;continue}
   for(const N of ns){const j=bs.indexOf(N),d=Math.min(N.d,Z.at+Z.len-N.b),nx=x+Math.min(28,zw*.3)+(N.b-Z.at)/Z.len*(zw-Math.min(32,zw*.35)),w=N.m+12,nn=LET[(w+120)%12],di=(Math.floor(w/12)-1)*7+'CDEFGAB'.indexOf(nn[0]),y=84-(di-18)*g/2,up=y>64;
    let led='';for(let l=94;l<=y+.1;l+=g)led+=`<path d="M${nx-10} ${l}h20" stroke="${c}"/>`;for(let l=34;l>=y-.1;l-=g)led+=`<path d="M${nx-10} ${l}h20" stroke="${c}"/>`;const hol=d>=1.9,dot=Math.abs(d-1.5)<.2||Math.abs(d-3)<.2,fl8=d<.75,sx=up?nx+5.5:nx-5.5,ey=up?y-32:y+32,[k,f]=fr(N.m);
    s+=`<g data-n="b${j}" data-a="${N.b}" data-z="${N.b+Math.max(.25,d)}">${led}<ellipse cx="${nx}" cy="${y}" rx="6" ry="4.4" transform="rotate(-18 ${nx} ${y})" fill="${hol?'none':'currentColor'}" stroke="currentColor" stroke-width="1.8"/>${d<3.5?`<path d="M${sx} ${y}V${ey}${fl8?(up?'q8 6 5 15':'q8 -6 5 -15'):''}" stroke="currentColor" stroke-width="1.6" fill="none"/>`:''}${dot?`<circle cx="${nx+11}" cy="${y-3}" r="2" fill="currentColor"/>`:''}${nn[1]?`<text x="${nx-18}" y="${y+5}" font-size="16" fill="currentColor">${nn[1]==='#'?'♯':'♭'}</text>`:''}<rect x="${nx-9}" y="${130+(3-k)*g-8}" width="18" height="16" fill="var(--bg)"/><text x="${nx}" y="${130+(3-k)*g+5}" font-size="15" font-weight="700" text-anchor="middle" fill="currentColor">${f}</text></g>`}}
  o+=`<svg class="st" viewBox="0 0 ${W} ${H}" height="${H}" data-r="${r*b.BL}" data-e="${(r+per)*b.BL}" role="img" aria-label="קו הבס, תיבות ${r+1} עד ${Math.min(NM,r+per)}" style="color:${c}">${s}</svg>`}
 B.innerHTML=stTg()+`<p class="small">${lsTr('קו הבס שהלהקה מנגנת, בתווים ובטאב לבס בארבעה מיתרים (E A D G). התווים כתובים אוקטבה מעל הצליל, כמקובל בבס. שינוי סולם ורמת קושי משנים גם אותו.')}</p>${b.M==='4/4'?'':`<p class="small">${lsTr('משקל')} ${b.M}</p>`}`+o;B.style.color=c;stTgOn(B)}
function staff(B){if(stP()==='bass')return stBass(B);const b=P.b,W=Math.max(300,B.clientWidth),per=Math.max(1,(W<600?2:4)/(b.bars.some(x=>x.len<1.5)?2:1)),NM=b.mi.length,g=10,H=206,c='var(--ink)',q='var(--soft)';let o='';const LET=(b.fl?FL:SH);
 for(let r=0;r<NM;r+=per){const n=per,x0=34,bw=(W-x0-4)/n;let s='';for(let i=0;i<5;i++)s+=`<path d="M2 ${44+i*g}H${W-2}" stroke="${q}"/>`;for(let i=0;i<6;i++)s+=`<path d="M2 ${130+i*g}H${W-2}" stroke="${q}"/>`;
  s+=`<text x="4" y="81" font-size="42" style="font-family:'Noto Music',serif" fill="${c}">𝄞</text>`+['T','A','B'].map((t,i)=>`<text x="8" y="${146+i*15}" font-size="14" font-weight="700" fill="${c}">${t}</text>`).join('');
  for(let i=b.mi[r];i<(b.mi[r+per]??b.bars.length);i++){const Z=b.bars[i],zw=bw*Z.len/b.BL,x=x0+(Z.at/b.BL-r)*bw,xe=x+zw,end=b.bars[i+1]?.m!==Z.m,cx=Math.min(44,zw*.52);s+=`<text x="${x+6}" y="20" font-size="17" font-weight="700" fill="var(--ch)">${esc(b.bars[i].name)}</text>`+(end?`<path d="M${xe} 44V84M${xe} 130V180" stroke="${c}"/>`:'');
   for(const[j,N]of b.mel.entries()){if(N.b<Z.at-1e-6||N.b>=Z.at+Z.len-1e-6)continue;const nx=x+Math.min(28,zw*.3)+(N.b-Z.at)/Z.len*(zw-Math.min(32,zw*.35)),nn=LET[(N.m+120)%12],oc=Math.floor(N.m/12)-1,di=oc*7+'CDEFGAB'.indexOf(nn[0]),y=84-(di-30)*g/2,up=y>64;
    let led='';for(let l=94;l<=y;l+=g)led+=`<path d="M${nx-10} ${l}h20" stroke="${c}"/>`;for(let l=34;l>=y;l-=g)led+=`<path d="M${nx-10} ${l}h20" stroke="${c}"/>`;const hol=N.d>=2,sx=up?nx+5.5:nx-5.5,ey=up?y-32:y+32;
    const gm=N.m-12;let st=5;while(st>0&&gm-TUNE[st]<0)st--;s+=`<g data-n="${j}" data-a="${N.b}" data-z="${N.b+N.d}">${led}<ellipse cx="${nx}" cy="${y}" rx="6" ry="4.4" transform="rotate(-18 ${nx} ${y})" fill="${hol?'none':'currentColor'}" stroke="currentColor" stroke-width="1.8"/><path d="M${sx} ${y}V${ey}${N.d===.5?(up?'q8 6 5 15':'q8 -6 5 -15'):''}" stroke="currentColor" stroke-width="1.6" fill="none"/>${N.d===1.5?`<circle cx="${nx+11}" cy="${y-3}" r="2" fill="currentColor"/>`:''}${nn[1]?`<text x="${nx-18}" y="${y+5}" font-size="16" fill="currentColor">${nn[1]==='#'?'♯':'♭'}</text>`:''}<rect x="${nx-9}" y="${130+(5-st)*g-8}" width="18" height="16" fill="var(--bg)"/><text x="${nx}" y="${130+(5-st)*g+5}" font-size="15" font-weight="700" text-anchor="middle" fill="currentColor">${gm-TUNE[st]}</text></g>`}
   if(P.song.x){const t=b.bars[i].t,ms=Q[t.q].map(q=>57+(((t.r+q)%12-9+12)%12)).sort((p,q)=>p-q);let pv=-9,sh=0;for(const m of ms){const nn=LET[m%12],di=(Math.floor(m/12)-1)*7+'CDEFGAB'.indexOf(nn[0]),y=84-(di-30)*g/2;sh=di-pv===1&&!sh?12:0;pv=di;const nx=x+cx+sh;for(let l=94;l<=y;l+=g)s+=`<path d="M${nx-10} ${l}h20" stroke="${c}"/>`;s+=`<ellipse cx="${nx}" cy="${y}" rx="6.5" ry="4.4" fill="none" stroke="${c}" stroke-width="2"/>${nn[1]?`<text x="${x+cx-22-sh}" y="${y+5}" font-size="15" fill="${c}">${nn[1]==='#'?'♯':'♭'}</text>`:''}`}shape(t).forEach((f,k)=>{if(f!=null)s+=`<rect x="${x+cx-8}" y="${130+(5-k)*g-4}" width="16" height="8" fill="var(--bg)"/><text x="${x+cx}" y="${130+(5-k)*g+4}" font-size="11.5" font-weight="700" text-anchor="middle" fill="${c}">${f}</text>`})}
   else if(!b.bars[i].txt)s+=`<rect x="${x+zw/2-8}" y="54" width="16" height="6" fill="${c}"/>`}
  o+=`<svg class="st" viewBox="0 0 ${W} ${H}" height="${H}" data-r="${r*b.BL}" data-e="${(r+per)*b.BL}" style="color:${c}">${s}</svg>`}
 B.innerHTML=stTg()+`<p class="small">${lsTr(P.song.x?'תווי האקורדים, ומתחתיהם טאב לגיטרה. בלי מנגינת השירה.':'תווי המנגינה, ומתחתיהם טאב לגיטרה. התווים מיוצרים על ידי האפליקציה.')}</p>${b.M==='4/4'?'':`<p class="small">${lsTr('משקל')} ${b.M}</p>`}`+o;B.style.color=c;stTgOn(B)}
const ro=new ResizeObserver(()=>{if(P.view==='notes'&&!$('#song').hidden&&ro.w!==$('#sheet').clientWidth){ro.w=$('#sheet').clientWidth;sheet()}});ro.observe($('#sheet'));
const secGroups=()=>{const o=[],c={};P.b.lines.forEach((L,i)=>{if(!o.length||L.n===1){const s=L.sec||'שיר';c[s]=(c[s]||0)+1;o.push({s,k:c[s],a:i,z:i+1})}else o.at(-1).z=i+1});return o.map(g=>({...g,label:g.s+(c[g.s]>1?' '+g.k:'')}))};
function secBar(){const S=$('#secs');if(!S)return;const g=secGroups();S.hidden=g.length<2||P.view==='rhythm'||P.view==='notes';S.innerHTML=g.map(x=>{const L=P.b.lines,n=Math.max(0,(L[x.z-1].b1|0)-(L[x.a].b0|0)),t=x.label+', '+(n===1?'תיבה אחת':n+' תיבות');return`<button data-sa="${x.a}" data-sz="${x.z}" aria-label="${esc(t)}" title="${esc(t)}">${esc(x.label)}<i class="sp" aria-hidden="true"></i></button>`}).join('');S._k=null}
const secUi=(l,bt)=>{const S=$('#secs'),Ls=P.b.lines,bs=$$('#secs button');let ai=-1;bs.forEach((b,i)=>{const a=+b.dataset.sa,z=+b.dataset.sz,on=l>=a&&l<z;b.classList.toggle('on',on);b.classList.toggle('lp',!!P.loop&&!!P.loopSec&&Ls[a].t0===P.loop[0]);if(on)ai=i;
 /* מפת השיר: מיתר אור דק בתחתית כל חלק מתמלא לפי המקום בשיר, וחלק שנגמר נשאר מסומן בעמעום */
 if(bt==null||!Ls[a]||!Ls[z-1])return;const t0=Ls[a].t0,t1=Ls[z-1].t1,f=on?Math.max(0,Math.min(1,(bt-t0)/Math.max(1e-6,t1-t0))):bt>=t1-1e-6?1:0,q=Math.round(f*200)/200;if(b._sp!==q){b._sp=q;b.style.setProperty('--sp',q)}b.classList.toggle('dn',!on&&q>=1)});
 /* ספירה לחלק הבא: בארבע התיבות האחרונות של חלק, מספר קטן על החלק הבא מראה כמה תיבות נשארו */
 let nx=-1,r=0;if(bt!=null&&P.on&&ai>=0&&ai<bs.length-1){const z=+bs[ai].dataset.sz,B=P.b.bars,e1=Ls[z-1]&&Ls[z-1].b1;for(let k=(Ls[+bs[ai].dataset.sa]||{}).b0|0;k<e1;k++){const x=B[k];if(x&&x.at+x.len>bt+1e-6)r++}if(r>0&&r<=4)nx=ai+1}
 bs.forEach((b,i)=>{const v=i===nx?String(r):'';if((b.dataset.n||'')!==v){if(v)b.dataset.n=v;else delete b.dataset.n}});
 if(S&&ai>=0&&S._k!==ai){S._k=ai;const b=bs[ai];if(S.scrollWidth>S.clientWidth+2){const sr=S.getBoundingClientRect(),br=b.getBoundingClientRect();if(br.left<sr.left+8||br.right>sr.right-8)S.scrollBy({left:br.left-sr.left-(sr.width-br.width)/2,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}}};
const chordPop=B=>{const p=$('#pop'),G=!F4N[dInst],c=B.st||B.t,L=G?shapes(c):[],nk=shKey(c);let i=Math.max(0,L.findIndex(x=>x.k===sStr(shape(c))));
 const row=()=>{if(L.length<2)return'';const x=L[i],mine=SHP[nk]===x.k||(!SHP[nk]&&x.d);return`<div class="cshp" role="group" aria-label="צורות לאקורד"><button class="btn ic" data-sp="-1" aria-label="הצורה הקודמת"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="cshpT" aria-live="polite"><strong>${shName(x)}</strong>${x.lo&&x.t!=='o'?` <span class="small">·</span> <span class="small">שריג ${x.lo}</span>`:''}<br><span class="small">צורה ${i+1} מתוך ${L.length}</span></div><button class="btn ic" data-sp="1" aria-label="הצורה הבאה"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div><div class="row cshpR">${mine?'<span class="small">זו הצורה שמוצגת בשירים</span>':'<button class="btn" data-su>קבע כצורה שלי</button>'}${SHP[nk]?'<button class="btn" data-sr>חזרה לצורה הרגילה</button>':''}</div>`};
 const draw=()=>{p.innerHTML=`<div class="row" style="justify-content:space-between"><strong class="ltr" style="font-size:32px;font-weight:300">${esc(chN(B.name))}</strong><button class="btn" data-x>סגור</button></div><div class="now"><div><span class="small">${G?'גיטרה':F4N[dInst]}</span>${G?gtrS(L.length?L[i].s:shape(c)):f4(c,dInst)}</div><div><span class="small">פסנתר${B.rn?` <bdi class="ltr">${esc(B.rn)}</bdi>`:''}</span>${pno(B.t)}</div></div>${row()}<div class="row"><button class="btn gold" data-h>השמע את האקורד</button>${B.k!=null?'<button class="btn" data-fxo>תקן את האקורד</button>':''}</div>`};
 draw();p.classList.remove('fxp');p.hidden=false;
 p.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if('x'in d)p.hidden=true;else if('h'in d){audio();if(G&&L.length){const s=L[i].s,cp=B.st?(P.b.capo||0):0;sInst(gtrKind()).then(()=>s.forEach((f,j)=>f!=null&&pluck(TUNE[j]+f+cp,ac.currentTime+.02+j*.03,.5,bus.tool)))}else strum(B.t)}else if('fxo'in d)fxPop(B);
  else if(d.sp){i=(i+ +d.sp+L.length)%L.length;draw();$(`[data-sp="${d.sp}"]`,p).focus()}
  else if('su'in d){const x=L[i];if(x.d)delete SHP[nk];else SHP[nk]=x.k;save('shp',SHP);draw();sheet();ui();toast(`הצורה של ${chN(nk)} נשמרה, ותוצג בכל השירים`);$('[data-h]',p).focus()}
  else if('sr'in d){delete SHP[nk];save('shp',SHP);i=Math.max(0,L.findIndex(x=>x.d));draw();sheet();ui();toast(`${chN(nk)} חזר לצורה הרגילה`);$('[data-h]',p).focus()}};
 $('[data-x]',p).focus()};
$('#sheet').addEventListener('click',e=>{if(fxOn){const cb=e.target.closest('.seg b[data-b],[data-gi]');if(cb){const B=P.b.bars[+(cb.dataset.b??cb.dataset.gi)];if(B&&B.k!=null&&cb.textContent.trim()){e.preventDefault();fxPop(B);return}}}const sb=e.target.closest('[data-sa]');if(sb){const a=+sb.dataset.sa;if(P.mode==='c'){const r=els.ln[a],S=$('#sheet');if(r){const pv=r.previousElementSibling,hd=$('#secs'),hh=hd&&hd.offsetHeight&&hd.parentNode===S?hd.offsetHeight+(parseFloat(getComputedStyle(S).paddingTop)||0)+6:70,y=Math.max(0,(pv&&pv.classList.contains('sec')?pv:r).getBoundingClientRect().top-S.getBoundingClientRect().top+S.scrollTop-hh);S.scrollTo({top:y});scr.p=y}}else syn?tap(a):seek(P.b.lines[a].t0);return}if(P.mode!=='c'&&!syn){const cb=e.target.closest('.seg b');if(cb&&cb.textContent.trim()&&P.b.bars[+cb.dataset.b]){chordPop(P.b.bars[+cb.dataset.b]);return}}if(P.mode==='c'){const b=e.target.closest('[data-b],[data-go]');if(b){const x=P.b.bars[b.dataset.b??b.dataset.gi];if(x){audio();strum(x.t)}}return}const l=e.target.closest('.ln'),g=e.target.closest('[data-go]');if(l){const i=+l.dataset.l;if(syn)return tap(i);seek(P.b.lines[i].t0)}else if(g)seek(+g.dataset.go)});
let last={};
function rUi(){const B=$('#rndB');if(!B)return;const h=orig()||!rFree()||!P.b.total||P.mode==='c';if(B.hidden!==h)B.hidden=h;if(h)return;const n=rTimes(),k=rNow(),t=exEn()?(n>1?`Round ${k} of ${n}`:'Plays once'):n>1?`סיבוב ${k} מתוך ${n}`:'סיבוב אחד';if(B.textContent!==t)B.textContent=t}
$('#rndB').onclick=()=>{const O=[1,2,3,4,6,8,12],n=rCount(P.b,P.song),m=O.find(x=>x>n)||1;RDS[P.song.id]=m;save('rds',RDS);P.rI=Math.min(P.rI||1,m);last={};paint();const s=Math.round(rTotal()/bps()),t=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');toast(exEn()?`The band plays the song ${m===1?'once':m+' times'}. Length ${t}`:`הלהקה תנגן את השיר ${m===1?'פעם אחת':m+' פעמים'}. אורך ${t}`)};
const latS=()=>PF.lat?PF.lat/1000:ac?Math.min(.5,(ac.outputLatency||0)||(ac.baseLatency||0)):0;
/* 30.12: אורך השיר המקורי נשאר בתצוגה גם בזמן שהכלים המופרדים נטענים (אז נגן השמע עוד לא יודע את האורך) */
const tDurC={};function tDur(){const d=el.duration,id=tape.id;if(isFinite(d)&&d>0){tDurC[id]=d;return d}return tDurC[id]||0}
function paint(){if($('#song').hidden||!$('#held'))return;const b=Math.max(0,beat()-(P.on&&ac&&ac.currentTime>=P.t0?(latS()+(orig()?psLat():0))*bps():0)),bar=P.b.bars.length?P.b.barAt(b):-1,l=lineAt(b);$('#pos').value=orig()?el.currentTime/(el.duration||1)*100:P.b.total?rPos(b)/rTotal()*100:0;wfDraw();rUi();try{cxUi()}catch{}{const o=orig(),cs=o?el.currentTime:rPos(b)/bps(),ts=o?tDur():rTotal()/bps(),f=x=>isFinite(x)&&x>0?Math.floor(x/60)+':'+String(Math.floor(x%60)).padStart(2,'0'):'0:00',c=f(cs),t=f(ts),A=$('#tCur'),Z=$('#tTot');if(A&&A.textContent!==c)A.textContent=c;if(Z&&Z.textContent!==t)Z.textContent=t}$('#held').hidden=!P.held;secUi(l,b);
 for(const w of els.w){const s=+w.dataset.w;w.classList.toggle('on',P.on&&b>=s&&b<s+1.2&&+w.dataset.g===bar)}
 for(const s of els.st){const x=b%P.b.BL;s.classList.toggle('on',P.on&&x>=+s.dataset.st&&x<+s.dataset.en)}
 for(const n of els.nt)n.style.color=P.on&&b>=+n.dataset.a&&b<+n.dataset.z?'var(--ch)':'';
 if(last.bar!==bar||last.b!==P.b){els.c.forEach(c=>c.classList.toggle('on',+c.dataset.b===bar&&!!c.textContent));els.go.forEach((g,i)=>g.classList.toggle('on',i===bar));const a=P.b.bars[bar],nx=P.b.bars.slice(bar+1).find(x=>x.name!==a?.name)||a,D=P.inst==='piano'?pno:F4N[dInst]?(x=>f4(x,dInst)):gtr;if(a)$('#nowc').innerHTML='<div id="lnow"></div>'+[['עכשיו',a],['הבא',nx]].map(([t,x])=>`<div><span class="small">${t}${t==='הבא'?'<b id="nxN" class="nxn" aria-hidden="true"></b>':''}</span><strong>${esc(chN(x.name))}</strong>${nash?`<small class="nd">${esc(cn(x))}</small>`:''}${D(P.inst==='piano'?x.t:cpT(x))}</div>`).join('');
  const row=els.ln[l]||els.go[bar]||$$('.st').find(s=>b>=+s.dataset.r&&b<+s.dataset.e);if(row&&P.mode!=='c'&&(P.on||last.l!==l)){const S=$('#sheet'),sT=S.getBoundingClientRect().top;let y=row.getBoundingClientRect().top-sT+S.scrollTop-S.clientHeight*.28;/* keep the part's name (בית, פזמון) above the line visible below the sticky parts bar */{const pv=row.previousElementSibling,hd=$('#secs'),hh=hd&&hd.offsetHeight&&hd.parentNode===S?hd.offsetHeight+(parseFloat(getComputedStyle(S).paddingTop)||0)+6:0,tp=(pv&&pv.classList.contains('sec')?pv:row).getBoundingClientRect().top-sT+S.scrollTop;y=Math.max(0,Math.min(y,tp-hh));y=topY(S,row,y,hh);/* the boxes above the song can grow a moment later (translation, the progression card): check again on the next frame */if(!P.on){const y0=y;requestAnimationFrame(()=>{if(P.on||!row.isConnected)return;const y2=topY(S,row,y0,hh);if(Math.abs(y2-y0)>1){S.scrollTo({top:y2,behavior:'auto'});scr.p=y2}})}}if(Math.abs(S.scrollTop-y)>8)S.scrollTo({top:y,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}}
 lpUi();{const N=$('#nxN');if(N){let t='';if(P.on&&bar>=0){const a=P.b.bars[bar];let j=bar+1;while(P.b.bars[j]&&P.b.bars[j].name===a.name)j++;const z=P.b.bars[j];if(z){const left=z.at-b;if(left>1e-6&&left<=P.b.BL+1e-6)t=String(Math.ceil(left-1e-6))}}if(N.textContent!==t)N.textContent=t}}if(last.l!==l||last.b!==P.b||last.lp!==P.loop)els.ln.forEach((x,i)=>{x.classList.toggle('on',i===l);x.classList.toggle('lp',!!P.loop&&P.b.lines[i].t0>=P.loop[0]&&P.b.lines[i].t1<=P.loop[1])});if(P.mode==='p'){const L=P.b.lines[l],t=L?L.segs.map(s=>s.t).join('').trim():'',k=(L?.sec||'')+'|'+t;const e=$('#lnow');if(e&&e.dataset.ln!==k+bar){e.dataset.ln=k+bar;e.innerHTML=`<span class="small">${esc(L?.sec||'')}</span>${esc(t||P.song.title)}`}}last={bar,l,b:P.b,lp:P.loop}}
const md=new Uint8Array(256),lv={},still=matchMedia('(prefers-reduced-motion:reduce)');let lf=0;const raf=()=>{try{fWake()}catch{}};
function strands(now){return;const t=still.matches?P.on?beat()*.5:2:now/1000;for(const[k]of STEMS){let p=0;const a=stm()?rg?.an[k]:an[k];if(a&&P.on){a.getByteTimeDomainData(md);for(let i=0;i<256;i+=3)p=Math.max(p,Math.abs(md[i]-128))}lv[k]=(lv[k]||0)*.86+Math.min(1,p/60)*.14}
 for(const D of $$('.desk')){if(!D.offsetParent)continue;const cv=D.firstChild,r=cv.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)continue;const q=Math.min(2,devicePixelRatio||1),W=Math.round(r.width*q),H=Math.round(r.height*q);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}const g=cv.getContext('2d');g.setTransform(q,0,0,q,0,0);g.clearRect(0,0,r.width,r.height);
  $$('.c',D).forEach((c,i)=>{if(c.hidden)return;const k=c.dataset.k,b=$('input',c).getBoundingClientRect(),x1=b.right-r.left,w=b.width,y=b.top-r.top+b.height/2,e=k==='vocals'&&P.song.x&&!stm()?0:eff(k),v=mix[k].v,col=STEMS[i][2],h=b.height,xk=x1-v*w;g.lineWidth=1;
   g.strokeStyle=e?'#3a3a42':'#4a4a54';g.globalAlpha=1;g.beginPath();g.moveTo(e?xk:x1,y);g.lineTo(x1-w,y);g.stroke();
   if(e>0&&v>.02){const L=v*w,A=h*(.62+lv[k]*.95)*(.35+.65*v)*(e<.2?.3:1),N=w<260?11:18,S=Math.max(5,L/90),gr=g.createLinearGradient(x1,0,xk,0);gr.addColorStop(0,'#ffffff');gr.addColorStop(.35,col);gr.addColorStop(1,col);g.strokeStyle=gr;
    for(let j=0;j<N;j++){const f=j/(N-1);g.globalAlpha=.2+.62*f*f;g.beginPath();for(let x=0;x<=L+S;x+=S){const X=Math.min(x,L),u=X/L,en=Math.pow(Math.sin(Math.PI*u),.8),z=X/150;g.lineTo(x1-X,y+A*en*(.25+.75*f)*Math.sin(z*1.7+t*.9+i*1.3+f*1.5)*Math.cos(z*.8-t*.55+i*2.1+f*.9))}g.stroke()}}
   g.globalAlpha=1;g.beginPath();g.arc(xk,y,e?6:5,0,7);if(e){g.fillStyle='#fff';g.fill()}else{g.fillStyle='#050506';g.fill();g.strokeStyle=col;g.lineWidth=1.5;g.stroke()}})}}
/* Battery: the hero strings are decoration. They are drawn only while the hero is on screen, a little slower on phones, at a lighter resolution on phones, and they come to rest (one still frame) after 45 s with no touch, scroll or key, waking on the next one. */let af=0,ambV=true,ambT=performance.now(),ambR=false;const ambPh=matchMedia('(pointer:coarse),(max-width:700px)');try{new IntersectionObserver(es=>{for(const e of es)ambV=e.isIntersecting;if(ambV)ambR=false}).observe($('#amb'))}catch{}['pointerdown','keydown','wheel','touchstart','scroll'].forEach(k=>addEventListener(k,()=>{ambT=performance.now();ambR=false},{passive:true,capture:true}));let ambC=0,ambL=0;function amb(now){ambA=false;const cv=$('#amb');if(!ambV||!cv.offsetParent)return;const rest=now-ambT>45e3,q=Math.min(ambPh.matches?1.5:2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight,W=Math.round(w*q),H=Math.round(h*q),rs=cv.width!==W||cv.height!==H;const dt=Math.min(100,now-ambL);ambL=now;if(rest&&ambR&&!rs)return;ambA=!rest&&!still.matches;{const hc=cv.parentElement.classList;if(hc.contains('rest')!==rest)hc.toggle('rest',rest)}ambR=rest;if(!rest)ambC+=dt;if(rs){cv.width=W;cv.height=H}const g=cv.getContext('2d'),t=still.matches?3:ambC/2600;g.setTransform(q,0,0,q,0,0);g.clearRect(0,0,w,h);const gr=g.createLinearGradient(0,0,w,0);['#648b8d','#b7d1ce','#ffffff','#9bbfbd'].forEach((c,i)=>gr.addColorStop(i/3,c));g.strokeStyle=gr;g.lineWidth=1;const N=34;for(let j=0;j<N;j++){const f=j/(N-1);g.globalAlpha=.05+.4*f*f;g.beginPath();const sx=ambPh.matches?16:12;for(let x=0;x<=w+sx;x+=sx){const u=x/w,e=.18+.82*Math.pow(1-u,1.2);g.lineTo(x,h*.76+h*.34*e*Math.sin(u*4.2+t+f*1.3)*Math.cos(u*2.3-t*.7+f*.9))}g.stroke()}g.globalAlpha=1}
const cntUi=()=>{if(P.rc&&ac){const c=$('#cnt');if(!P.on){c.hidden=true;return}const k=Math.floor((ac.currentTime-P.rc.c0)/P.rc.I);c.hidden=k<0;c.textContent=String(Math.min(P.rc.n,Math.max(1,k+1)));return}const c=$('#cnt'),on=P.on&&ac&&P.ci&&ac.currentTime<P.t0;if(!on){if(!c.hidden)c.hidden=true;return}const k=Math.floor((ac.currentTime-P.ci[0])*bps()/P.ci[2]);c.hidden=false;c.textContent=String(Math.min(P.ci[1],Math.max(1,k+1)))};
/* ---------- חיסכון בסוללה: הלולאה הראשית נרדמת כשאין מה לצייר (אין נגינה, אין גלילה אוטומטית, אין ספירה, ומיתרי האור בדף הבית במנוחה), ומתעוררת מיד בכל מגע, מקש, גלילה, מעבר דף, או כשמשהו מתחיל לנגן ---------- */
let pf=0,fOn=true,fId=0,fIdle=0,ambA=false;
function fWake(){if(fOn)return;fOn=true;fIdle=0;pf=performance.now();fId=requestAnimationFrame(frame)}
/* near the top of the song, never leave a box above the song (the "add lyrics" note, the progression card) half hidden under the sticky parts bar: show it whole if the line still fits, otherwise hide it whole */ function topY(S,row,y,hh){const B=$('#body');if(!B||B.parentNode!==S||!row)return y;const off=S.scrollTop-S.getBoundingClientRect().top;let lb=0;for(const e of S.children){if(e===B)break;if(e.id==='secs'||!e.offsetHeight||getComputedStyle(e).position==='sticky')continue;lb=Math.max(lb,e.getBoundingClientRect().bottom+off)}if(!lb)return y;const sh=hh&&$('#secs')?$('#secs').offsetHeight:0,hy=Math.max(0,lb-Math.max(0,hh-6)+Math.ceil(sh*.22));/* .22: the bar fades out at its bottom */if(y<=.5||y>=hy-.5)return y;const rb=row.getBoundingClientRect().bottom+off;return rb<=S.clientHeight?0:Math.min(hy,S.scrollHeight-S.clientHeight)} function frame(now){fId=requestAnimationFrame(frame);if(P.on&&ac)tick();cntUi();const dt=Math.min(100,now-pf);pf=now;if(scr.on){const S=$('#sheet');scr.p+=dt*scr.v*.022;S.scrollTop=scr.p;if(scr.p>=S.scrollHeight-S.clientHeight-2){scr.on=false;ui()}}if(now-af>(ambPh.matches?70:45)){af=now;amb(now)}if(P.on)paint();
 if(P.on||scr.on||ambA||!$('#cnt').hidden)fIdle=0;else if(++fIdle>45){cancelAnimationFrame(fId);fOn=false;fIdle=0;return}
 if(now-lf<(P.on?15:32))return;lf=now;strands(now);recDraw(now)}
fId=requestAnimationFrame(frame);
['pointerdown','keydown','wheel','touchstart','scroll','input','change','focusin','resize','hashchange','visibilitychange','pageshow'].forEach(k=>addEventListener(k,fWake,{passive:true,capture:true}));
setInterval(()=>{if(!fOn&&(P.on||scr.on||!$('#cnt').hidden))fWake()},150);

/* ---------- transport ---------- */
const TB=[['notes','תווים וטאבים'],['rhythm','קצב']];
$('#tabs').innerHTML=TB.map(([k,n])=>`<button class="btn" data-v="${k}">${n}</button>`).join('')+'<button class="btn nc" id="mxT">מיקסר</button>';
$('#tabs').onclick=e=>{const v=e.target.dataset.v;if(v){P.view=v;sheet();ui()}if(e.target.id==='mxT'){$('#side').classList.toggle('shut');mxp()}};const mxp=()=>$('#mxT').setAttribute('aria-pressed',!$('#side').classList.contains('shut'));
$('#trr').innerHTML=`<button class="ic nc" id="bB" aria-label="שורה אחורה">${IC.pv}</button><button class="pl" id="bP"></button><button class="ic nc" id="bF" aria-label="שורה קדימה">${IC.nx}</button><button class="ic nc" id="vC" aria-label="שליטה בקול" aria-pressed="false" title="שליטה בקול: אמור נגן, עצור, מההתחלה, קדימה, אחורה, לאט יותר, מהר יותר, סולם למעלה או סולם למטה" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg></button><div class="num"><button id="s-" aria-label="לאט יותר">−</button><output id="sO"></output><button id="s+" aria-label="האץ">+</button></div><div class="num"><button id="k-" aria-label="הורד חצי טון">♭</button><output id="kO"></output><button id="k+" aria-label="העלה חצי טון">♯</button></div><div class="num oc"><button id="z-" aria-label="הקטן טקסט">א−</button><button id="z+" aria-label="הגדל טקסט">א+</button></div><button class="btn oc" id="bI"></button><div class="lvg oc" role="group" aria-label="סולם הקושי"><button type="button" data-lv="1" aria-label="רמה 1: שלושה אקורדים" title="שלושה אקורדים" style="--h:1"><i></i></button><button type="button" data-lv="2" aria-label="רמה 2: אקורדים פשוטים" title="אקורדים פשוטים" style="--h:2"><i></i></button><button type="button" data-lv="3" aria-label="רמה 3: כמו במקור" title="כמו במקור" style="--h:3"><i></i></button><button type="button" data-lv="4" aria-label="רמה 4: מועשר" title="מועשר" style="--h:4"><i></i></button><span class="lvn" aria-hidden="true"></span></div><button class="btn nc" id="bSy" data-syn>סנכרן</button><button class="btn nc" id="bL">לולאה<b class="lpn" id="lpN" aria-hidden="true"></b></button><button class="btn nc" id="bM" aria-expanded="false">תרגול</button><button class="btn nc" id="bH">בלי אקורדים</button><button class="btn oc" id="bH2">בלי אקורדים</button><button class="btn" id="bN" hidden>השיר הבא</button>`;
$('#more').innerHTML=`<div class="mg" role="group" aria-labelledby="mgH1"><p class="mgH" id="mgH1"><span>קצב ולולאות</span></p><div class="mgB"><button class="btn" id="bW">חכה לי בסוף שורה</button><button class="btn" id="bR">האץ בהדרגה</button><button class="btn" id="bC" title="קליק על כל פעמה. גם בשיר המקורי: הקליקים על הפעמות של ההקלטה, כשהשורות מסונכרנות להקלטה">מטרונום</button><button class="btn" id="bK" title="ספירה לפני שהשיר מתחיל. גם בשיר המקורי: כשממשיכים מאמצע השיר, הספירה בקצב של ההקלטה, וההקלטה נכנסת על הפעמה">ספירה לפני נגינה</button><button class="btn" id="bQ">לולאה על החלק</button><button class="btn" id="bA">לולאה על כמה שורות</button><button class="btn" id="bX">תרגל את המעברים בשיר</button><button class="btn" id="bD">המקום הקשה</button></div></div><div class="mg" role="group" aria-labelledby="mgH2"><p class="mgH" id="mgH2"><span>אקורדים וסולם</span></p><div class="mgB"><button class="btn" id="bE">אקורדים פשוטים</button><div class="lvg lvm" role="group" aria-label="סולם הקושי"><button type="button" data-lv="1" aria-label="רמה 1: שלושה אקורדים" title="שלושה אקורדים" style="--h:1"><i></i></button><button type="button" data-lv="2" aria-label="רמה 2: אקורדים פשוטים" title="אקורדים פשוטים" style="--h:2"><i></i></button><button type="button" data-lv="3" aria-label="רמה 3: כמו במקור" title="כמו במקור" style="--h:3"><i></i></button><button type="button" data-lv="4" aria-label="רמה 4: מועשר" title="מועשר" style="--h:4"><i></i></button><span class="lvn" aria-hidden="true"></span></div><button class="btn" id="bV">הסולם שלי</button><button class="btn" id="bSc" title="איפה הצלילים של הסולם על הכלי שלך, ואיזה צלילים יש באקורד שמתנגן">סולם לאלתור</button><button class="btn" id="bFx" aria-pressed="false">תיקון אקורדים</button><button class="btn" id="bNs" aria-pressed="false" title="כל אקורד כמספר לפי הסולם: 1, 4, 5, 6m">אקורדים כמספרים</button><div class="cpg" role="group" aria-label="קאפו" title="האקורדים מוצגים כצורות שמנגנים עם קאפו, והלהקה נשמעת בסולם האמיתי"><span class="cpl" aria-hidden="true">קאפו</span>${[0,1,2,3,4,5,6,7].map(i=>`<button type="button" data-ko="${i}" aria-pressed="false" aria-label="${i?"קאפו בשריג "+i:"בלי קאפו"}">${i||"בלי"}</button>`).join("")}</div><div class="cpg hng" role="group" aria-label="כלי נשיפה" title="האקורדים כתובים לכלי נשיפה מעתיק (B♭, E♭ או F), והלהקה נשמעת בסולם האמיתי"><span class="cpl" aria-hidden="true">כלי נשיפה</span>${HORNS.map(([k,l,t])=>`<button type="button" data-hn="${k}" aria-pressed="false" aria-label="${t}" title="${t}" class="${k?'ltr':''}">${l}</button>`).join("")}</div></div></div><div class="mg" role="group" aria-labelledby="mgH3"><p class="mgH" id="mgH3"><span>תצוגה ושינון</span></p><div class="mgB"><button class="btn" id="bFt" aria-pressed="false" title="השיר מסודר בעמודות ובגודל שנכנס במסך אחד, בלי גלילה. לטאבלט על סטנד ולבמה">כל השיר במסך</button><button class="btn mmB" id="bMm" aria-pressed="false" aria-label="שינון בעל פה: כבוי" title="האקורדים נעלמים בהדרגה, כדי לנגן את השיר בעל פה. לחיצה על אקורד מוסתר מציצה בו"><span>שינון בעל פה</span><span class="mmD" aria-hidden="true"><i></i><i></i><i></i></span></button><button class="btn mmB" id="bSay" aria-pressed="false" aria-label="הקראת אקורדים: כבוי" title="האקורד הבא נאמר בקול רגע לפני שהוא מגיע, כדי לנגן בלי להסתכל על המסך. לחיצה שנייה מוסיפה את שם החלק"><span>הקראת אקורדים</span><span class="mmD" aria-hidden="true"><i></i><i></i></span></button><button class="btn mmB" id="bVb" aria-pressed="false" aria-label="פעמה נראית: כבוי" title="כל פעמה נדלקת בנגן, והפעמה הראשונה בתיבה מאירה את שולי המסך. לנגינה בלי לשמוע את המטרונום, לשמיעה חלשה ולבמה רועשת"><span>פעמה נראית</span><span class="mmD" aria-hidden="true"><i></i><i></i></span></button><button class="btn" id="bCu" aria-pressed="false" title="הערות קצרות שלך מעל השורות, כמו עיפרון על הדף: לאט, עצירה, סולו">סימונים שלי<b class="lpn cuN" aria-hidden="true"></b></button></div></div><div class="mg" role="group" aria-labelledby="mgH4"><p class="mgH" id="mgH4"><span>להקה ושיתוף</span></p><div class="mgB"><div class="cpg gvg" role="group" aria-label="סגנון הלהקה" title="איך הלהקה מלווה את השיר. הנקודה מסמנת את הסגנון של השיר"><span class="cpl" aria-hidden="true">סגנון הלהקה</span>${Object.keys(GVN).map(k=>`<button type="button" data-gv="${k}" aria-pressed="false">${GVN[k]}</button>`).join("")}</div><div class="cpg swg" role="group" aria-label="תחושת הקצב" title="ישר, או סווינג: כל פעמה מתחלקת ארוך-קצר, כמו בבלוז, בג׳אז ובשאפל"><span class="cpl" aria-hidden="true">תחושה</span>${SWN.map((n,k)=>`<button type="button" data-sw="${k}" aria-pressed="false">${n}</button>`).join("")}</div><button class="btn" id="bG" aria-pressed="false">הלהקה מקשיבה לי</button><button class="btn" id="bAc" aria-pressed="false" title="נגן עם הלהקה, והאתר מקשיב במיקרופון ומסמן כל תיבה בשיר">כמה דייקתי</button><button class="btn" id="bDo" aria-pressed="false" title="הלהקה מנגנת כמה תיבות ושותקת כמה תיבות, ואתה ממשיך לנגן לבד בקצב עד שהיא חוזרת. בודק אם הקצב והמהלך נשארים גם בלי ליווי">הלהקה נעלמת</button><button class="btn" id="bRh" aria-pressed="false" title="כמה טלפונים באותו חדר מנגנים יחד את אותו שיר">חזרה מסונכרנת</button><button class="btn" id="bTk" title="כל אחד מקליט את התפקיד שלו, וההקלטה מתנגנת במקום הכלי">להקה מרחוק</button><button class="btn" id="bHw">שלח כתרגיל</button><button class="btn" id="bEx" title="קובץ שמע של להקת הליווי בסולם, במהירות ובמיקס שלך">הורד פלייבק</button></div></div><div class="mgB mgF"><button class="btn" id="bY">קיצורי מקלדת</button></div>`;
const step=d=>{if(orig()&&rstep(d)){a11yStep();return}const l=lineAt(beat()),n=P.b.lines[Math.max(0,Math.min(P.b.lines.length-1,l+d))];if(n)seek(n.t0);a11yStep()};
function lpUi(){const E=$('#lpN');if(E){const n=P.on&&P.loop?(P.lpK===P.loop?P.lpN:1):0,t=n?String(n):'';if(E.textContent!==t)E.textContent=t}}const loopLine=()=>{P.loopSec=false;P.lr=false;rMk(null);if(P.loop)P.loop=null;else{const L=P.b.lines[lineAt(beat())];P.loop=[L.t0,L.t1];P.wait=false;if(P.on){P.beat0=beat();P.t0=ac.currentTime}}ui();paint()};
const trans=d=>{P.tr=((P.tr+d+6+12)%12)-6;rebuild();keep()};
const go=(id,m)=>{location.hash='song-'+(m||P.lm)+'-'+id};
const vwNow=()=>P.mode==='p'?'p':hideCh?'l':P.mode==='c'&&P.view==='chords'?'c':'b';
const setVw=v=>{hideCh=v==='l';save('noch',hideCh);$('#song').classList.toggle('noch',hideCh);if(v==='c')P.view='chords';else if(v!=='p'&&(P.view==='chords'||v==='l'))P.view='lyrics'};
$('#md').onclick=e=>{const v=e.target.closest('[data-vw]')?.dataset.vw;if(!v)return;const m=v==='l'||v==='c'?'c':v;setVw(v);if(m!==P.mode)go(P.song.id,m);else{sheet();ui();last={};paint()}};
/* set list: song N of M, the next song and its key, previous / next, swipe and pedal */
const setL=()=>P.list?lists.find(l=>l.id===P.list)||null:null,setIt=L=>L.items.filter(id=>find(id));
const setGo=d=>{const L=setL();if(!L)return;const it=setIt(L);if(!it.length)return;const i=it.indexOf(P.song.id);go(it[((i<0?(d>0?-1:0):i)+d+it.length)%it.length],P.mode)};
const nextSong=()=>setGo(1),prevSong=()=>setGo(-1),atTop=()=>{try{return lineAt(beat())===0}catch{return false}};
let sbK='',sbM={};function setBar(){const B=$('#setB');if(!B)return;const L=setL(),it=L?setIt(L):[],i=it.indexOf(P.song.id);if(!L||i<0){if(!B.hidden||sbK){B.hidden=true;B.innerHTML='';sbK=''}return}
 const many=it.length>1,nid=it[(i+1)%it.length],n=find(nid),st=L.set?.[nid]||set[nid],mk=nid+'|'+(st?.tr||0);let nk=sbM[mk];if(nk==null){try{nk=n?build(n,st?.tr||0,false).key:''}catch{nk=''}sbM[mk]=nk}
 const h=`<button class="btn sbB" data-sp aria-label="השיר הקודם"${many?'':' disabled'}>${IC.pv}</button><span class="sbI"><b>${'שיר '+(i+1)+' מתוך '+it.length}</b><span class="sbL"><bdi>${esc(L.name||'')}</bdi></span></span>${many&&n?`<span class="sbN"><span>${i===it.length-1?'בחזרה להתחלה:':'הבא:'}</span> <b><bdi>${esc(n.title)}</bdi></b>${nk?`<span class="ltr sbK">${esc(nk)}</span>`:''}</span>`:''}<button class="btn sbB" data-sn aria-label="השיר הבא"${many?'':' disabled'}>${IC.nx}</button>${many?`<button class="btn sbB sbA" data-sau aria-pressed="${!!PF.auto}" title="בסוף כל שיר, השיר הבא ברשימה מתחיל לבד אחרי ספירה של 5 שניות">המשך לבד</button>`:''}<span class="sbC" role="timer" aria-label="שעון הופעה"></span>${(()=>{const t=lsNote(L,P.song.id);return t?`<span class="sbT"><span>הערה:</span> <bdi>${esc(t)}</bdi></span>`:''})()}`;
 if(h!==sbK){sbK=h;B.innerHTML=h}B.hidden=false;sbClk()}
/* gig clock in the set bar: the time now, what is left of the set (rest of this song plus the songs after it, at each song's saved speed) and when it should end */
function sbClk(){const B=$('#setB');if(!B||B.hidden)return;const c=$('.sbC',B),L=setL();if(!c||!L)return;const it=setIt(L),i=it.indexOf(P.song.id);if(i<0)return;let t=0;for(let j=i;j<it.length;j++){const v=lsInfo(it[j],L.set?.[it[j]]);if(!v)continue;let s=v.sec;if(j===i){try{const T=P.b.total;if(T>0)s*=1-Math.min(1,Math.max(0,beat()/T))}catch{}}t+=s}const hm=d=>String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'),now=new Date(),m=Math.round(t/60),h=`<bdi class="ltr sbTm">${hm(now)}</bdi>`+(t>=1?`<span class="sbR"><span>נותרו</span> <b>${m<1?'פחות מדקה':m+' דק׳'}</b></span><span class="sbE"><span>סיום בערך</span> <bdi class="ltr">${hm(new Date(now.getTime()+t*1e3))}</bdi></span>`:'');if(c.dataset.h!==h){c.dataset.h=h;c.innerHTML=h}}
setInterval(()=>{if(!document.hidden)sbClk()},10000);
$('#setB').onclick=e=>{const b=e.target.closest('button');if(!b)return;if('sp'in b.dataset)prevSong();else if('sn'in b.dataset)nextSong();else if('sau'in b.dataset)afToggle()};
/* ---------- המשך לבד ברשימה: בסוף שיר שמתנגן מתוך רשימה, ספירה של 5 שניות עם מיתר אור, ואז השיר הבא נפתח ומתחיל לבד, בסולם ובמהירות שנשמרו לו. אפשר לבטל, להתחיל מיד, או לעצור בכל רגע. נשמר בתוך hk.prof (שדה auto), בלי מפתח חדש ---------- */
var afT=0,afN=0,afId='',afW=0;const AFS=5;
function afToggle(){PF.auto=!PF.auto;save('prof',PF);if(!PF.auto)afStop();sbK='';setBar();const b=$('#setB [data-sau]');if(b)b.focus({preventScroll:true});say(PF.auto?'המשך לבד פועל: בסוף כל שיר, השיר הבא ברשימה מתחיל לבד':'המשך לבד כבוי')}
function afStop(m){clearInterval(afT);afT=0;afN=0;const x=$('#afB'),had=x&&!x.hidden;afId='';if(x){x.hidden=true;x.innerHTML=''}document.body.classList.remove('afOn');if(had&&m)say(m)}
function afEnd(){if(!PF.auto||!P.list||P.on||lw||$('#song').hidden||(typeof hwX!=='undefined'&&hwX)||(rh&&rh.run))return;const L=setL();if(!L)return;const it=setIt(L),i=it.indexOf(P.song.id);if(i<0||it.length<2)return;if(i>=it.length-1){say('סוף הרשימה');return}
 const nid=it[i+1],n=find(nid);if(!n)return;afStop();afId=nid;afN=AFS;const x=$('#afB');if(!x)return;
 x.innerHTML=`<span class="afI"><span>השיר הבא מתחיל בעוד</span> <b class="afS" aria-hidden="true">${AFS}</b></span><span class="afT"><bdi>${esc(n.title)}</bdi></span><span class="afR"><button class="btn gold" data-afg>התחל עכשיו</button><button class="btn" data-afx>עצור כאן</button></span><span class="afL" aria-hidden="true"><i></i></span>`;
 x.style.setProperty('--d',AFS+'s');x.hidden=false;document.body.classList.add('afOn');say('השיר הבא מתחיל בעוד '+AFS+' שניות: '+n.title);
 afT=setInterval(()=>{afN--;const s=$('#afB .afS');if(s)s.textContent=Math.max(afN,0);if(afN<=0)afGo()},1000)}
function afGo(){const id=afId,m=P.mode;afStop();if(!id)return;go(id,m);const t0=Date.now();afW=setInterval(()=>{if(Date.now()-t0>4000){clearInterval(afW);afW=0;return}if(P.song&&P.song.id===id&&!$('#song').hidden&&P.b){clearInterval(afW);afW=0;if(!P.on&&P.mode!=='c')play()}},60)}
$('#afB').onclick=e=>{const b=e.target.closest('button');if(!b)return;if('afg'in b.dataset)afGo();else if('afx'in b.dataset)afStop('ההמשך בוטל')};
addEventListener('keydown',e=>{if(!afT||e.key!=='Escape')return;e.preventDefault();e.stopImmediatePropagation();afStop('ההמשך בוטל')},true);
addEventListener('hashchange',()=>{if(afT)afStop()});
{const S=$('#sheet');let x0=0,y0=0,t0=0,ok=false;const wide=el=>{for(;el&&el!==S;el=el.parentElement){const cs=getComputedStyle(el);if(el.scrollWidth>el.clientWidth+2&&/auto|scroll/.test(cs.overflowX))return true}return false};
 S.addEventListener('touchstart',e=>{const t=e.touches[0];ok=e.touches.length===1&&!!setL()&&!e.target.closest('input,select,textarea,button,a')&&!wide(e.target);x0=t.clientX;y0=t.clientY;t0=Date.now()},{passive:true});
 S.addEventListener('touchmove',e=>{if(e.touches.length>1)ok=false},{passive:true});
 S.addEventListener('touchend',e=>{if(!ok)return;ok=false;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;if(Date.now()-t0>800||Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*2)return;(document.documentElement.dir==='ltr'?dx<0:dx>0)?nextSong():prevSong()},{passive:true})}
/* ---------- במה: מסך מלא, ו"אור יום" לבמה באור שמש (רקע לבן, אותיות שחורות, אקורדים בענבר כהה). נשמר בתוך hk.prof (PF.sun), בלי מפתח חדש ---------- */
let fsMine=false;const stFs=on=>{try{const d=document,E=d.documentElement;if(on){if(d.fullscreenEnabled&&!d.fullscreenElement&&E.requestFullscreen){const p=E.requestFullscreen({navigationUI:'hide'});fsMine=true;if(p&&p.catch)p.catch(()=>{fsMine=false})}}else if(fsMine){fsMine=false;if(d.fullscreenElement&&d.exitFullscreen){const p=d.exitFullscreen();if(p&&p.catch)p.catch(()=>{})}}}catch{fsMine=false}};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&fsMine){fsMine=false;if(document.body.classList.contains('stage'))stage(false)}});
const sunApply=()=>{const on=!!PF.sun&&document.body.classList.contains('stage');document.body.classList.toggle('sun',on);const b=$('#bSun');if(b)b.setAttribute('aria-pressed',!!PF.sun);const m=document.querySelector('meta[name=theme-color]');if(m){if(!m.dataset.d)m.dataset.d=m.content||'#09090b';m.content=on?'#ffffff':m.dataset.d}};
const sunSet=v=>{PF.sun=!!v;savePf();sunApply();const t=PF.sun?'אור יום: מסך בהיר לבמה באור שמש':'מסך כהה רגיל';toast(t);try{say(t)}catch{}};
const stage=on=>{document.body.classList.toggle('stage',on);if(!on)lkSet(false);stFs(on);sunApply();ui();last={};setTimeout(paint,50)};
/* ---------- נעילת מגע בבמה: שכבה שקופה חוסמת נגיעות בטעות (זיעה, קהל, שרוול), והנגינה, הגלילה, הדוושה, המקלדת והקול ממשיכים. פתיחה בלחיצה ארוכה על המנעול, במקלדת K או Esc. לא נשמר, בלי מפתח חדש ---------- */
var lkOn=false,lkT=0,lkR=0;
function lkCancel(){cancelAnimationFrame(lkR);lkT=0;const u=$('#lkU');if(u){u.style.setProperty('--p',0);u.classList.remove('hold')}}
function lkSet(on){on=!!on;if(on===lkOn)return;lkOn=on;const o=$('#lkO'),b=$('#bLk');if(!o)return;lkCancel();o.hidden=!on;document.body.classList.toggle('lk',on);if(b)b.setAttribute('aria-pressed',on);
 if(on){const a=document.activeElement;if(a&&a!==document.body&&a.blur)a.blur();say('המסך נעול למגע. הדוושה והמקלדת ממשיכות לעבוד. כדי לפתוח, לחץ והחזק את המנעול')}else say('המסך פתוח למגע')}
(()=>{const o=$('#lkO'),u=$('#lkU'),b=$('#bLk');if(!o||!u||!b)return;const HOLD=800;
 b.onclick=()=>{if(!document.body.classList.contains('stage'))stage(true);lkSet(true)};
 const flash=()=>{u.classList.remove('fl');void u.offsetWidth;u.classList.add('fl')};
 const tick=now=>{if(!lkT)return;const p=Math.min(1,(now-lkT)/HOLD);u.style.setProperty('--p',p.toFixed(3));if(p>=1){try{navigator.vibrate&&navigator.vibrate(12)}catch{}lkSet(false);return}lkR=requestAnimationFrame(tick)};
 u.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();try{u.setPointerCapture(e.pointerId)}catch{}lkT=performance.now();u.classList.add('hold');lkR=requestAnimationFrame(tick)});
 ['pointerup','pointercancel','lostpointercapture'].forEach(t=>u.addEventListener(t,()=>{if(lkOn&&lkT)lkCancel()}));
 u.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(e.detail===0)lkSet(false)});
 o.addEventListener('pointerdown',e=>{if(u.contains(e.target))return;e.preventDefault();flash()});
 ['click','dblclick','contextmenu','touchstart','touchmove'].forEach(t=>o.addEventListener(t,e=>{if(!u.contains(e.target)||t!=='click'){if(e.cancelable)e.preventDefault();e.stopPropagation()}},{passive:false}));
 addEventListener('hashchange',()=>{if(lkOn&&!/^#song-/.test(location.hash))lkSet(false)})})();
const scv=d=>{scr.v=Math.max(.2,Math.min(4,+(scr.v+d).toFixed(1)));save('scr',scr.v);ui()},zm=d=>{zoom=Math.max(.7,Math.min(2,+(zoom+d).toFixed(1)));save('zoom',zoom);document.documentElement.style.setProperty('--z',zoom)};
const act={'z-':()=>zm(-.1),'z+':()=>zm(.1),bI:()=>{dInst=(NXI[dInst]||NXI.guitar)[0];save('dInst',dInst);sheet();ui()},bM:()=>{const m=$('#more');m.hidden=!m.hidden;$('#bM').setAttribute('aria-expanded',!m.hidden)},bP:toggle,bB:()=>step(-1),bF:()=>step(1),bL:loopLine,'s-':()=>P.mode==='c'?scv(-.2):speed(P.speed-.05),'s+':()=>P.mode==='c'?scv(.2):speed(P.speed+.05),'k-':()=>trans(-1),'k+':()=>trans(1),bW:()=>{P.wait=!P.wait;if(P.wait)P.loop=null;if(P.on){P.beat0=beat();P.t0=ac.currentTime}P.held=false;ui();paint()},bR:()=>{P.ramp=!P.ramp;if(P.ramp){if(!P.loop)loopLine();if(P.speed>=1)speed(.6);toast('הלולאה תאיץ ב-5% בכל סיבוב, עד 100%')}ui()},bE:()=>setLv(P.lv<3?3:2),bC:()=>{click=!click;save('click',click);gains();ui();mixUi();ocNote()},bN:nextSong,bS:()=>stage(!document.body.classList.contains('stage')),bQ:()=>loopSec(),bK:()=>{PF.count=!PF.count;savePf();ui()},bH:()=>noCh(),bH2:()=>noCh(),bY:()=>keysHelp(),bA:()=>rangeLoop(),bX:()=>practicePairs()};
/* ---------- fix a chord in two taps: a personal layer over the original (hk.fx), shown with a dotted line ---------- */
var fxOn=false;
const fxSet=v=>{fxOn=v;$('#song').classList.toggle('fxm',fxOn);const b=$('#bFx');if(b)b.setAttribute('aria-pressed',fxOn);sheet();last={};paint();if(v){const m=$('#more');if(m&&!m.hidden){m.hidden=true;$('#bM')?.setAttribute('aria-expanded',false)}toast('מצב תיקון: לחץ על אקורד כדי לתקן אותו')}};
$('#sheet').addEventListener('keydown',e=>{if(!fxOn||(e.key!=='Enter'&&e.key!==' '))return;const b=e.target.closest&&e.target.closest('.seg b[data-b][tabindex]');if(b){e.preventDefault();e.stopPropagation();b.click()}},true);
/* capo (hk.capo, per song): the chords show the shapes you finger with a capo on fret N, while the band, the sound of each chord and the microphone features stay in the real key */
var capoM=load('capo',{});if(!capoM||typeof capoM!=='object')capoM={};
function capoOf(s){const v=s&&capoM[s.id];return v>0&&v<8?v|0:0}
/* transposing instrument (hk.horn, per player): chords written for a Bb, Eb or F instrument, while the band and the sound stay in concert pitch */
var GVT={ballad:'הלהקה מנגנת עכשיו בסגנון בלדה',pop:'הלהקה מנגנת עכשיו בסגנון פופ',rock:'הלהקה מנגנת עכשיו בסגנון רוק',bossa:'הלהקה מנגנת עכשיו בסגנון בוסה נובה',reggae:'הלהקה מנגנת עכשיו בסגנון רגאיי',mzr:'הלהקה מנגנת עכשיו בסגנון מזרחי',country:'הלהקה מנגנת עכשיו בסגנון קאנטרי'};
function gvUi(){const s=P.song;if(!s)return;const cur=styOf(s),m4=mOf(s)==='4/4',o=s.style||'pop';$$('#more [data-gv]').forEach(b=>{const k=b.dataset.gv;b.hidden=!m4&&GV4.includes(k);b.setAttribute('aria-pressed',k===cur);b.classList.toggle('gvO',k===o);if(k===o)b.setAttribute('aria-label',GVN[k]+', הסגנון של השיר');else b.removeAttribute('aria-label')})}
function gvSet(k){const s=P.song;if(!s)return;const id=s.id,was=grvM[id]||'';if(!GVN[k]||k===(s.style||'pop')||(GV4.includes(k)&&mOf(s)!=='4/4'))k='';if(k)grvM[id]=k;else delete grvM[id];save('grv',grvM);if(k===was){gvUi();return}rebuild();gvUi();toast(k?GVT[k]:'הלהקה חזרה לסגנון של השיר',()=>gvSet(was))}
function hornUi(){$$('#more [data-hn]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.hn===horn))}
function hornSet(k){k=HORNO[k]?k:'';const was=horn;horn=k;if(k)save('horn',k);else try{localStorage.removeItem('hk.horn')}catch{}capoOn(P.b,capoOf(P.song));sheet();last={};paint();ui();capoUi();hornUi();if(k===was)return;
 toast(k?`כלי ב-${HORNS.find(h=>h[0]===k)[1]}: האקורדים כתובים בסולם ${P.b.skey}, והלהקה נשמעת בסולם ${P.b.key}`:'האקורדים מוצגים שוב בסולם האמיתי',()=>hornSet(was))}
function build(song,tr,easy){const b=build0(song,tr,easy);try{if(song===P.song)capoOn(b,capoOf(song))}catch{}return b}
function capoOn(b,c){const ho=HORNO[horn]||0;b.horn=ho?horn:'';b.capo=ho?0:c;b.skey='';if(ho)c=12-ho;if(c){const sr=(b.kr-c+120)%12;b.sfl=isFlat(sr,b.km);b.skey=nm({r:sr,q:b.km?'m':'',b:null},0,b.sfl)}b.bars.forEach(B=>{if(!B.t)return;if(!c){B.name=nm(B.t,0,b.fl);delete B.st;delete B.rn;return}const T={...B.t,r:(B.t.r-c+120)%12,b:B.t.b==null?null:(B.t.b-c+120)%12};B.rn=nm(B.t,0,b.fl);B.st=T;B.name=nm(T,0,b.sfl)})}
const cpT=x=>x?((dInst!=='piano'||horn)&&x.st)||x.t:x;
function capoUi(){const c=P.b.capo||0;$$('#more [data-ko]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.ko===c))}
function capoSet(n){n=Math.max(0,Math.min(7,n|0));if(horn&&n){horn='';try{localStorage.removeItem('hk.horn')}catch{}hornUi()}const id=P.song.id,was=capoOf(P.song);if(n)capoM[id]=n;else delete capoM[id];save('capo',capoM);capoOn(P.b,n);sheet();last={};paint();ui();capoUi();if(n===was)return;
 toast(n?`קאפו בשריג ${n}: האקורדים מוצגים כצורות של ${P.b.skey}, והלהקה נשמעת בסולם ${P.b.key}`:'הקאפו הוסר, האקורדים מוצגים בסולם האמיתי',()=>capoSet(was))}
window.MScapo={set:capoSet,state:()=>({c:P.b.capo||0,key:P.b.key,skey:P.b.skey||'',names:P.b.bars.map(b=>b.name),real:P.b.bars.map(b=>b.rn||b.name),real_ok:P.b.bars.every(b=>JSON.stringify(b.pcs)===JSON.stringify(Q[b.t.q].map(q=>(b.t.r+q)%12))),hard:[...new Set(P.b.bars.map(b=>b.name))].filter(n=>!OPEN[n]).length,hardReal:[...new Set(P.b.bars.map(b=>b.rn||b.name))].filter(n=>!OPEN[n]).length})};
$('#more').addEventListener('click',e=>{const b=e.target.closest('[data-ko]');if(b)capoSet(+b.dataset.ko);const h=e.target.closest('[data-hn]');if(h)hornSet(h.dataset.hn);const g=e.target.closest('[data-gv]');if(g)gvSet(g.dataset.gv);const w=e.target.closest('[data-sw]');if(w)swSet(+w.dataset.sw)});
$('#sM').addEventListener('click',e=>{if(e.target.closest('[data-kref]')){keyRef();return}if(e.target.closest('[data-hns]')){const m=$('#more');if(m.hidden)act.bM();const k=$('#more [data-hn][aria-pressed="true"]');if(k){k.scrollIntoView({block:'nearest'});k.focus()}return}const b=e.target.closest('[data-kos]');if(!b)return;const v=+b.dataset.kos;if(v)return capoSet(v);const m=$('#more');if(m.hidden)act.bM();const k=$('#more [data-ko][aria-pressed="true"]');if(k){k.scrollIntoView({block:'nearest'});k.focus()}});
act.bFx=()=>fxSet(!fxOn); /* ---------- שינון בעל פה: האקורדים נעלמים בהדרגה (חצי, רק הראשון בכל שורה, הכל), כדי להופיע בלי דף. לחיצה על אקורד מוסתר מציצה בו לשתי שניות וחצי. לא נשמר ---------- */
var mmL=0;const MMT=['שינון בעל פה: כבוי','שינון בעל פה: חצי מהאקורדים מוסתרים','שינון בעל פה: רק האקורד הראשון בכל שורה','שינון בעל פה: כל האקורדים מוסתרים'];
const mmH=i=>{let h=Math.imul(i+7,2654435761)>>>0;h^=h>>>15;h=Math.imul(h,2246822519)>>>0;h^=h>>>13;return(h>>>0)%1000/1000};
function mmApply(B){const R=$('#sheet');if(!B||!R)return;const lv=fxOn?0:mmL;R.classList.toggle('mm3',lv===3);R.classList.toggle('mmOn',lv>0);if(!lv){$$('.mh',B).forEach(x=>x.classList.remove('mh','mr'));return}
 const fst=new Set();(P.b.lines||[]).forEach(L=>{const s=L.segs.find(x=>x.c);if(s)fst.add(s.bar)});
 const hide=bar=>lv===3||(lv===2?!fst.has(bar):mmH(bar)<.5&&!fst.has(bar)||mmH(bar)<.25);
 $$('.seg b[data-b]',B).forEach(x=>{x.classList.toggle('mh',!!x.textContent.trim()&&hide(+x.dataset.b))});
 $$('.bars button[data-gi]',B).forEach(x=>x.classList.toggle('mh',hide(+x.dataset.gi)))}
const mmUi=()=>{const b=$('#bMm');if(!b)return;b.setAttribute('aria-pressed',String(mmL>0));b.setAttribute('aria-label',MMT[mmL]);b.dataset.lv=mmL};
act.bMm=()=>{mmL=(mmL+1)%4;mmUi();mmApply($('#body'));last={};paint();toast(MMT[mmL])};mmUi();
/* ---------- כל השיר במסך: השיר מסודר בעמודות ובגודל הכי גדול שנכנס בגובה המסך, בלי גלילה. לטאבלט על סטנד ולבמה. מקש A. נזכר בתוך hk.prof (fit), בלי מפתח חדש ---------- */
const FTT={on:'כל השיר במסך אחד, בלי גלילה',off:'גלילה רגילה',lng:'השיר ארוך מדי למסך אחד: הוא הוקטן ככל האפשר, ושאר השיר בגלילה'};
let ftRaf=0,ftW='',ftLong=0;
function ftClear(R,B){R.classList.remove('fit','ftL');if(B){B.style.removeProperty('--z');B.style.removeProperty('--fc');B.style.removeProperty('height')}}
function fitApply(){ftRaf=0;ftW='';const R=$('#sheet'),B=$('#body');if(!R||!B||$('#song').hidden)return;
 const on=!!PF.fit&&!fxOn&&(P.view==='lyrics'||P.view==='chords')&&!!B.firstElementChild;
 if(!on){ftClear(R,B);return}
 R.classList.add('fit');R.classList.remove('ftL');R.scrollTop=0;
 const cs=getComputedStyle(R),top=B.getBoundingClientRect().top-R.getBoundingClientRect().top,avail=Math.floor(R.clientHeight-top-parseFloat(cs.paddingBottom)-6);
 if(avail<140){ftClear(R,B);return}
 const lyr=!!B.querySelector(':scope>.ln'),maxN=lyr?Math.max(1,Math.min(4,Math.floor(B.clientWidth/210))):1;
 B.style.height=avail+'px';B.style.setProperty('--z',1);const f1=parseFloat(getComputedStyle(B.querySelector('.ln,.bars button')||B).fontSize)||27,z0=Math.max(.25,15/f1),z1=Math.max(z0,64/f1);
 const fits=(n,z)=>{B.style.setProperty('--fc',n);B.style.setProperty('--z',z);return B.scrollWidth<=B.clientWidth+1&&B.scrollHeight<=avail+1};
 let best=null;
 for(let n=1;n<=maxN;n++){if(!fits(n,z0))continue;let lo=z0,hi=z1;if(fits(n,hi))lo=hi;else for(let i=0;i<8;i++){const m=(lo+hi)/2;if(fits(n,m))lo=m;else hi=m}
  if(!best||lo>best.z+.02)best={n,z:lo}}
 if(best){fits(best.n,Math.floor(best.z*1000)/1000);ftLong=0}
 else{R.classList.add('ftL');B.style.removeProperty('height');B.style.setProperty('--fc',1);B.style.setProperty('--z',z0);ftLong=1}
 ftW=R.clientWidth+'x'+R.clientHeight}
const ftLater=()=>{if(!ftRaf)ftRaf=requestAnimationFrame(fitApply)};
const ftUi=()=>{const b=$('#bFt');if(b)b.setAttribute('aria-pressed',String(!!PF.fit))};
act.bFt=()=>{PF.fit=!PF.fit;savePf();ftUi();if(PF.fit&&!$('#more').hidden&&document.activeElement?.id==='bFt'){act.bM();$('#bM').focus()}fitApply();toast(PF.fit?(ftLong?FTT.lng:FTT.on):FTT.off)};ftUi();
{const zp=act['z+'],zn=act['z-'];const zf=f=>()=>{if(PF.fit){PF.fit=false;savePf();ftUi();fitApply()}f()};act['z+']=zf(zp);act['z-']=zf(zn)} /* ---------- כותרת שיר מקופלת בטלפון: עד 640 פיקסלים הכותרת מציגה רק שם, אמן, תצוגה וכלים, וכל השאר (סולם, קצב, מועדפים, רפרטואר, סרטון, הדפסה) נפתח בכפתור "פרטים". כך לשיר עצמו נשאר מקום גם בטלפון קטן. נפתח בלחיצה, ומתקפל שוב כשגוללים את השיר או לוחצים נגן. בלי מפתח חדש ---------- */ (()=>{const sg=$('#song'),M=$('#sM'),S=$('#sheet');if(!sg||!M||!S)return;const mq=matchMedia('(max-width:640px) and (not ((orientation:landscape) and (max-height:520px)))');const isEn=()=>document.documentElement.lang==='en';let open=false,y0=0;const lbl=()=>open?(isEn()?'Less':'פחות'):(isEn()?'Details':'פרטים');const mk=()=>{let b=$('#sDt');if(!b){b=document.createElement('button');b.type='button';b.id='sDt';b.setAttribute('aria-controls','sX');b.onclick=e=>{e.stopPropagation();set(!open);if(open)y0=S.scrollTop}}if(b.parentNode!==M||M.lastElementChild!==b)M.append(b);b.setAttribute('aria-expanded',open);b.innerHTML='<span>'+lbl()+'</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';return b};const set=o=>{open=!!o;sg.classList.toggle('shc0',mq.matches&&!open);mk()};new MutationObserver(()=>{if(!$('#sDt')||M.lastElementChild!==$('#sDt'))mk()}).observe(M,{childList:true});let lastId=null;new MutationObserver(()=>{const id=sg.hidden?null:(location.hash||'');if(id!==lastId){lastId=id;set(false)}}).observe(sg,{attributes:true,attributeFilter:['hidden']});addEventListener('hashchange',()=>{if(/^#song-/.test(location.hash))set(false)});S.addEventListener('scroll',()=>{if(open&&mq.matches&&S.scrollTop-y0>48)set(false)},{passive:true});const bp=$('#bP');if(bp)bp.addEventListener('click',()=>setTimeout(()=>{if(open&&mq.matches&&P.on)set(false)},60));(mq.addEventListener?mq.addEventListener('change',()=>set(open)):mq.addListener(()=>set(open)));set(false)})();  /* ---------- צביטה לשינוי גודל הטקסט בשיר (נגן: "הידיים על הכלי, העיניים במרחק מטר"). שתי אצבעות על דף השיר משנות את אותו גודל טקסט של א−/א+ ושל הפרופיל, הטקסט נשבר מחדש בלי גלילה לרוחב, והשורה שבין האצבעות נשארת במקום. בעכבר: Ctrl וגלגלת (או צביטה במשטח המגע). נשמר במפתח הקיים hk.zoom, בלי מפתח חדש ---------- */ (()=>{const S=$('#sheet');if(!S)return;const isEn=()=>document.documentElement.lang==='en';let bd=null,bt=0;const badge=z=>{if(!bd){bd=document.createElement('div');bd.id='pzB';bd.setAttribute('role','status');bd.setAttribute('aria-live','polite');document.body.append(bd)}bd.innerHTML='<span>'+(isEn()?'Text size':'גודל הטקסט')+'</span> <b class="ltr">'+Math.round(z*100)+'%</b>';bd.classList.add('on');clearTimeout(bt);bt=setTimeout(()=>bd.classList.remove('on'),1100)};const unfit=()=>{if(PF.fit){PF.fit=false;savePf();ftUi();fitApply()}};const scEl=()=>{const cs=getComputedStyle(S);return S.scrollHeight>S.clientHeight+2&&/auto|scroll/.test(cs.overflowY)?S:(document.scrollingElement||document.documentElement)};const anchorAt=y=>{const B=$('#body');if(!B)return null;let best=null,bd2=1e9;for(const l of B.querySelectorAll('.ln,.bars>*')){const r=l.getBoundingClientRect();if(!r.height)continue;const d=r.top<=y&&r.bottom>=y?0:Math.min(Math.abs(r.top-y),Math.abs(r.bottom-y));if(d<bd2){bd2=d;best=l;if(!d)break}}return best};const setZ=(z,y,fin)=>{z=Math.max(.7,Math.min(2,z));if(fin)z=+z.toFixed(1);const a=anchorAt(y),t0=a?a.getBoundingClientRect().top:0;zoom=z;document.documentElement.style.setProperty('--z',z);if(a&&a.isConnected){const d=a.getBoundingClientRect().top-t0;if(Math.abs(d)>1)scEl().scrollTop+=d}if(fin){save('zoom',zoom);const o=$('#pzO');if(o)o.textContent=Math.round(zoom*100)+'%'}badge(z)};let g=null,raf=0,pend=null;const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY),midY=t=>(t[0].clientY+t[1].clientY)/2;S.addEventListener('touchstart',e=>{if(e.touches.length===2&&!$('#song').hidden){const d=dist(e.touches);if(d<20)return;unfit();g={d0:d,z0:zoom}}else if(e.touches.length>2)g=null},{passive:true});S.addEventListener('touchmove',e=>{if(!g||e.touches.length!==2)return;e.preventDefault();pend=[g.z0*dist(e.touches)/g.d0,midY(e.touches)];if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(pend)setZ(pend[0],pend[1],false)})},{passive:false});const end=e=>{if(!g||e.touches.length>=2)return;cancelAnimationFrame(raf);raf=0;const p=pend;g=null;pend=null;if(p)setZ(p[0],p[1],true)};S.addEventListener('touchend',end,{passive:true});S.addEventListener('touchcancel',end,{passive:true});let wt=0,wz=null;S.addEventListener('wheel',e=>{if(!e.ctrlKey||$('#song').hidden)return;e.preventDefault();if(wz===null){unfit();wz=zoom}wz=Math.max(.7,Math.min(2,wz*Math.exp(-e.deltaY*(e.deltaMode?0.05:0.004))));setZ(wz,e.clientY,false);clearTimeout(wt);wt=setTimeout(()=>{setZ(wz,e.clientY,true);wz=null},250)},{passive:false})})(); 
try{new ResizeObserver(()=>{const R=$('#sheet');if(PF.fit&&R&&R.clientWidth+'x'+R.clientHeight!==ftW)ftLater()}).observe($('#sheet'))}catch{}
$('#sheet').addEventListener('click',e=>{const x=e.target.closest&&e.target.closest('.mh:not(.mr)');if(!x)return;e.preventDefault();e.stopPropagation();x.classList.add('mr');clearTimeout(x._mm);x._mm=setTimeout(()=>x.classList.remove('mr'),2500)},true);
act.bNs=()=>{nash=!nash;save('nash',nash);$('#bNs')?.setAttribute('aria-pressed',nash);sheet();last={};paint();toast(nash?'האקורדים מוצגים כמספרים לפי הסולם':'האקורדים מוצגים בשמות')};$('#bNs')?.setAttribute('aria-pressed',nash);
const fxNote=id=>notes.find(n=>n.id===id);
const fxCount=id=>Object.keys(FX[id]||{}).length;
const fxApply=(id,mut)=>{const pos=P.on||P.beat0?(P.on?beat():P.beat0):0,was=P.on;const n=fxNote(id);
 if(n){n.text=fxWalk(n.text,(x,k)=>mut(x,k)??x);save('notes',notes)}
 else{const F=FX[id]||(FX[id]={});const base=TMP[id]||withWords(all().find(s=>s.id===id));if(!base)return;fxWalk(base.text,(x,k)=>{const r=mut(F[k]?F[k].t:x,k,F[k]?F[k].f:x);if(r===undefined)return x;if(r===null||r===(F[k]?F[k].f:x))delete F[k];else F[k]={f:F[k]?F[k].f:x.trim(),t:r};return x});if(!Object.keys(F).length)delete FX[id];save('fx',FX)}
 route();if(pos>0){seek(pos);if(was&&!P.on)toggle()}};
function fxPop(B){const p=$('#pop'),id=P.song.id,F=FX[id]||{},e=F[B.k],K=keyOf(P.song.key),tr=P.tr,fl=isFlat((K.r+tr+120)%12,K.min),N=fl?FL:SH,c=B.c||{r:K.r,q:'',b:null};
 const orig=e?parse(e.f):null,own=!!fxNote(id),cnt=fxCount(id);
 p.innerHTML=`<div class="row" style="justify-content:space-between"><strong style="font-size:20px;font-weight:300">תיקון אקורד</strong><button class="btn" data-x>סגור</button></div>
 <p class="small" style="margin:0">${own?'התיקון נשמר בשיר שלך במחברת.':'התיקון נשמר רק אצלך, כשכבה מעל המקור, ואפשר תמיד לחזור למקור.'}${orig?' <span>במקור:</span> <bdi class="ltr">'+esc(nm(orig,tr,fl))+'</bdi>':''}${!e&&B.fc&&parse((CMF[cfId(id)]||{})[B.k]?.f)?' <span>תוקן על ידי הקהילה. במקור:</span> <bdi class="ltr">'+esc(chN(nm(parse(CMF[cfId(id)][B.k].f),tr,fl)))+'</bdi>':''}</p>
 <div class="f4 fxS"><label>תו<select id="fxR">${N.map((x,i)=>`<option value="${i}">${x}</option>`).join('')}</select></label><label>סוג<select id="fxQ">${['','m','7','m7','maj7','sus4','sus2','add9','6','dim','aug','m7b5'].map(k=>`<option value="${k}">${QN[k]}</option>`).join('')}</select></label><label>בס<select id="fxB"><option value="">בלי</option>${N.map((x,i)=>`<option value="${i}">${x}</option>`).join('')}</select></label></div>
 <div class="now"><div><strong class="ltr fxN" id="fxN"></strong><span id="fxD"></span></div></div>
 <div class="row"><button class="btn gold" data-fs>שמור תיקון</button><button class="btn" data-fh>השמע</button>${e?'<button class="btn" data-fr>החזר למקור</button>':''}${cnt&&!own?'<button class="btn" data-fa>החזר את כל השיר למקור ('+cnt+')</button>':''}</div>`;
 const R=$('#fxR',p),Q=$('#fxQ',p),Bs=$('#fxB',p);R.value=(c.r+tr+120)%12;Q.value=c.q||'';Bs.value=c.b==null?'':(c.b+tr+120)%12;
 const cur=()=>{const r=+R.value,b=Bs.value===''?null:+Bs.value;return{r,q:Q.value,b:b===r?null:b}};
 const dsp=()=>{const x=cur();$('#fxN',p).textContent=nm(x,0,fl);$('#fxD',p).innerHTML=dg(x)};
 R.onchange=Q.onchange=Bs.onchange=dsp;dsp();
 const toOrig=x=>nm({r:(x.r-tr+120)%12,q:x.q,b:x.b==null?null:(x.b-tr+120)%12},0,isFlat(K.r,K.min));
 p.classList.add('fxp');p.hidden=false;
 p.onclick=ev=>{const d=ev.target.dataset;if('x'in d){p.hidden=true;return}
  if('fh'in d){audio();strum(cur());return}
  if('fs'in d){const t=toOrig(cur());p.hidden=true;fxApply(id,(x,k)=>k===B.k?t:undefined);toast('האקורד תוקן');return}
  if('fr'in d){p.hidden=true;fxApply(id,(x,k)=>k===B.k?null:undefined);toast('האקורד חזר למקור');return}
  if('fa'in d){p.hidden=true;delete FX[id];save('fx',FX);const pos=P.on?beat():P.beat0;route();if(pos>0)seek(pos);toast('כל האקורדים חזרו למקור');return}};
 R.focus()}
/* ---------- תיקון קהילתי, מהאפיון ("נגנים מציעים תיקון לאקורד, והגרסה המאושרת מתעדכנת לכולם"): במצב תיקון, כרטיס בראש השיר. הנגן שולח את התיקונים שלו (hk.fx) לבדיקה במסד המשותף: מסמך אחד לכל נגן, cfx/<id>. העורכים של האתר רואים את ההצעות מכל הנגנים, מאשרים או דוחים, והתיקון המאושר נשמר ב-cfok/<שיר> ומוצג לכולם בקו כפול. השכבה האישית תמיד גוברת. בלי מפתח localStorage חדש ---------- */
const cf={db:null,me:null,adm:false,got:0,on:0,mine:null,ok:{},rej:{},sug:{},busy:0,lastK:''};
const cfOkC=c=>typeof c==='string'&&c.length>0&&c.length<=14&&!!parse(c);
const cfClean=x=>{const o={};if(x&&typeof x==='object')for(const k of Object.keys(x).slice(0,300)){const e=x[k];if(/^\d{1,4}$/.test(k)&&e&&cfOkC(e.f)&&cfOkC(e.t)&&e.f!==e.t)o[k]={f:e.f,t:e.t}}return o};
let cfBase=null;const cfCan=id=>{if(!cfBase)cfBase=new Set(BASE.map(x=>x.id));return !!id&&cfBase.has(id)&&!fxNote(id)&&!TMP[id]};
const cfE=()=>document.documentElement.lang==='en';
const cfNm=c=>{const K=keyOf(P.song.key||'C'),fl=isFlat((K.r+P.tr+120)%12,K.min),x=parse(c);return x?chN(nm(x,P.tr,fl)):c};
const cfLine=k=>{const B=(P.b.bars||[]).find(x=>x.k===+k);return B?B.line+1:0};
const cfPl=n=>cfE()?(n===1?'1 player':n+' players'):(n===1?'נגן אחד':n+' נגנים');
function cfAgg(){const S={};for(const [uid,d] of Object.entries(cf.all||{})){for(const [sid,F0] of Object.entries(d)){const F=cfClean(F0);for(const [k,e] of Object.entries(F)){const A=S[sid]||(S[sid]={}),key=k+'|'+e.f+'|'+e.t,r=A[key]||(A[key]={k:+k,f:e.f,t:e.t,n:0,mine:false});r.n++;if(uid===cf.me)r.mine=true}}}cf.sug=S}
function cfRefresh(prev){if(!P.song||$('#song').hidden||!cfCan(P.song.id))return;const id=cfId(P.song.id);if(JSON.stringify(CMF[id]||{})!==JSON.stringify(prev[id]||{})){const pos=P.on||P.beat0?(P.on?beat():P.beat0):0,was=P.on;route();if(pos>0){seek(pos);if(was&&!P.on)toggle()}}else cfUi()}
function cfMount(){const R=$('#sheet'),old=$('#cfP');if(!fxOn||!P.song||!cfCan(P.song.id)||!R){if(old)old.remove();return}const B=$('#body');if(!B)return;let c=old;if(!c){c=document.createElement('section');c.id='cfP';c.className='cfP nc';c.setAttribute('aria-labelledby','cfH');c.addEventListener('click',cfClick);c.addEventListener('keydown',e=>{const w=e.target.closest&&e.target.closest('.cfW');if(w&&(e.key==='Enter'||e.key===' ')){e.preventDefault();cfShow(+w.dataset.cfk)}})}c.dir=cfE()?'ltr':'rtl';if(R.firstChild!==c){R.insertBefore(c,R.firstChild);if(!old&&!P.on)requestAnimationFrame(()=>{R.scrollTop=0})}cfUi()}
function cfUi(){const c=$('#cfP');if(!c||!P.song)return;const sid=P.song.id,id=cfId(sid),my=cfClean(FX[sid]),nMy=Object.keys(my).length,ok=CMF[id]||{},rej=cf.rej[id]||{},sent=cf.mine&&cf.mine.s&&cf.mine.s[id]?cfClean(cf.mine.s[id]):null,same=sent&&JSON.stringify(sent)===JSON.stringify(my);
 let h=`<h3 id="cfH">תיקון קהילתי</h3>`;
 if(!cf.db){h+=`<p>${cf.on?'טוען את התיקונים של הקהילה…':'תיקונים שמאושרים מתעדכנים לכל הנגנים. שליחה ובדיקה של תיקונים פועלות כשהאתר פתוח בחשבון Claude.'}</p>`;c.innerHTML=h;return}
 h+=`<p>שלח את התיקונים שלך לבדיקה. תיקון שמאושר מתעדכן לכל הנגנים ומסומן בקו כפול. התיקונים שלך נשארים אצלך בכל מקרה.</p>`;
 if(!cf.got)h+=`<p role="status">טוען את התיקונים של הקהילה…</p>`;
 else{h+='<div class="row">';
  if(nMy&&!same)h+=`<button class="btn gold" type="button" data-cfs ${cf.busy?'disabled':''}>${sent?(cfE()?`Update my suggestion (${nMy})`:`עדכן את ההצעה שלי (${nMy})`):(cfE()?`Send my fixes for review (${nMy})`:`שלח את התיקונים שלי לבדיקה (${nMy})`)}</button>`;
  if(sent)h+=`${same?'<span role="status">התיקונים שלך נשלחו לבדיקה</span>':''}<button class="btn" type="button" data-cfw ${cf.busy?'disabled':''}>משוך את ההצעה</button>`;
  if(!nMy&&!sent)h+='<span>לחץ על אקורד בשיר כדי לתקן אותו, ואז אפשר לשלוח את התיקון לבדיקה.</span>';
  h+='</div>';
  const L=Object.values(cf.sug[id]||{}).filter(r=>!(ok[r.k]&&ok[r.k].t===r.t)&&!rej[r.k+'|'+r.t]).sort((a,b)=>b.n-a.n||a.k-b.k).slice(0,40);
  h+=`<h4>הצעות לבדיקה</h4>`+(L.length?`<ul class="cfL">${L.map(r=>{const mineNow=FX[sid]&&FX[sid][r.k]&&FX[sid][r.k].t===r.t,ln=cfLine(r.k);return`<li><span class="cfW" data-cfk="${r.k}" tabindex="0" role="button" aria-label="${esc((cfE()?'Show in the song: ':'הצג בשיר: ')+cfNm(r.f)+' → '+cfNm(r.t))}"><bdi class="cfO ltr">${esc(cfNm(r.f))}</bdi><span aria-hidden="true">${cfE()?'→':'←'}</span><bdi class="cfC ltr">${esc(cfNm(r.t))}</bdi></span><span class="small">${ln?(cfE()?'line '+ln:'שורה '+ln)+' · ':''}${cfPl(r.n)}</span>${r.mine?'<span class="cfT">שלך</span>':''}${mineNow?'':`<button class="btn" type="button" data-cft="${r.k}" data-t="${esc(r.t)}" data-f="${esc(r.f)}">נסה אצלי</button>`}${cf.adm?`<button class="btn gold" type="button" data-cfa="${r.k}" data-t="${esc(r.t)}" data-f="${esc(r.f)}">אשר לכולם</button><button class="btn" type="button" data-cfr="${r.k}" data-t="${esc(r.t)}">דחה</button>`:''}</li>`}).join('')}</ul>`:'<p>אין כרגע הצעות לבדיקה בשיר הזה.</p>');
  const A=Object.entries(ok).map(([k,e])=>({k:+k,...e})).sort((a,b)=>a.k-b.k);
  if(A.length)h+=`<h4>תוקן לכולם</h4><ul class="cfL">${A.map(r=>{const ln=cfLine(r.k);return`<li><span class="cfW" data-cfk="${r.k}" tabindex="0" role="button" aria-label="${esc((cfE()?'Show in the song: ':'הצג בשיר: ')+cfNm(r.f)+' → '+cfNm(r.t))}"><bdi class="cfO ltr">${esc(cfNm(r.f))}</bdi><span aria-hidden="true">${cfE()?'→':'←'}</span><bdi class="cfC ltr">${esc(cfNm(r.t))}</bdi></span>${ln?`<span class="small">${cfE()?'line '+ln:'שורה '+ln}</span>`:''}${cf.adm?`<button class="btn" type="button" data-cfu="${r.k}">בטל אישור</button>`:''}</li>`}).join('')}</ul>`;
 }
 const k=h;if(k===cf.lastK&&c.firstChild)return;cf.lastK=k;const f=document.activeElement&&c.contains(document.activeElement)?[...c.querySelectorAll('button,[tabindex]')].indexOf(document.activeElement):-1;c.innerHTML=h;if(f>=0){const all=c.querySelectorAll('button,[tabindex]');(all[Math.min(f,all.length-1)]||c).focus?.({preventScroll:true})}}
function cfShow(k){const B=(P.b.bars||[]).findIndex(x=>x.k===k);if(B<0)return;const e=$(`#sheet .seg b[data-b="${B}"]`)||$(`#sheet .bars [data-gi="${B}"]`);if(!e)return;e.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});e.classList.remove('cfF');void e.offsetWidth;e.classList.add('cfF');setTimeout(()=>e.classList.remove('cfF'),1700)}
async function cfW(fn,ok){if(cf.busy)return;cf.busy=1;cf.lastK='';cfUi();try{await fn();toast(ok)}catch(er){toast(er&&/permission|denied|not_granted|forbidden/i.test(String(er.code||er.message||er))?'אין לך הרשאה לשמור כאן':'לא הצלחתי לשמור. נסה שוב')}finally{cf.busy=0;cf.lastK='';cfUi()}}
function cfClick(e){const b=e.target.closest('button,.cfW');if(!b||b.disabled)return;const sid=P.song.id,id=cfId(sid),d=b.dataset;
 if(b.classList.contains('cfW')){cfShow(+d.cfk);return}
 if('cfs'in d||'cfw'in d){const S={...((cf.mine&&cf.mine.s)||{})};if('cfs'in d)S[id]=cfClean(FX[sid]);else delete S[id];for(const x of Object.keys(S))if(!Object.keys(S[x]||{}).length)delete S[x];const ks=Object.keys(S);if(ks.length>300)for(const x of ks.slice(0,ks.length-300))delete S[x];
  const D=cf.db.doc('cfx/'+cf.me);cfW(()=>ks.length?D.set({t:Date.now(),s:S}):D.delete(),'cfs'in d?'התיקונים נשלחו לבדיקה':'ההצעה נמשכה');return}
 if(d.cft!=null){const k=+d.cft,t=d.t;if(!cfOkC(t))return;fxApply(sid,(x,q)=>q===k?t:undefined);toast('התיקון נוסף אצלך, בקו מנוקד');return}
 if(!cf.adm)return;const D=cf.db.doc('cfok/'+id),cur={s:id,x:{...(CMF[id]||{})},r:{...(cf.rej[id]||{})}};
 if(d.cfa!=null){const k=d.cfa;if(!cfOkC(d.t)||!cfOkC(d.f))return;cur.x[k]={f:d.f,t:d.t};delete cur.r[k+'|'+d.t];cfW(()=>D.set({...cur,t:Date.now()}),'התיקון אושר לכל הנגנים')}
 else if(d.cfr!=null){cur.r[d.cfr+'|'+d.t]=1;cfW(()=>D.set({...cur,t:Date.now()}),'ההצעה נדחתה')}
 else if(d.cfu!=null){delete cur.x[d.cfu];cfW(()=>D.set({...cur,t:Date.now()}),'האישור בוטל')}}
(async()=>{let n=0;while(!(window.claude&&typeof window.claude.use==='function')&&n++<20)await new Promise(r=>setTimeout(r,250));if(!window.claude?.use)return;cf.on=1;cfUi();
 let db,us;try{[db,us]=await Promise.all([window.claude.use('db'),window.claude.use('user')])}catch{}if(!db){cf.on=0;cfUi();return}
 try{cf.me=us?await us.id():null}catch{}try{cf.adm=us?!!(await us.canEdit()):false}catch{}cf.db=db;cfUi();let g=0;const done=()=>{if(++g>=2){cf.got=1;cf.lastK='';cfUi()}};
 const to=setTimeout(()=>{if(!cf.got){cf.got=1;cfUi()}},10000);let g1=0,g2=0;
 try{db.collection('cfok').onSnapshot(sn=>{if(sn.metadata&&sn.metadata.fromCache&&!g1)return;const prev=CMF,nx={},rj={};for(const d of sn.docs){const x=d.data()||{};nx[d.id]=cfClean(x.x);const r={};if(x.r&&typeof x.r==='object')for(const q of Object.keys(x.r).slice(0,400))if(/^\d{1,4}\|/.test(q))r[q]=1;rj[d.id]=r}CMF=nx;cf.rej=rj;cf.lastK='';if(!g1){g1=1;done()}cfRefresh(prev)},()=>{if(!g1){g1=1;done()}})}catch{g1=1;done()}
 try{db.collection('cfx').onSnapshot(sn=>{if(sn.metadata&&sn.metadata.fromCache&&!g2)return;const A={};cf.mine=null;for(const d of sn.docs){const x=d.data()||{};if(x.s&&typeof x.s==='object'){const S={};for(const k of Object.keys(x.s).slice(0,300))S[k]=x.s[k];A[d.id]=S;if(d.id===cf.me)cf.mine={s:S}}}cf.all=A;cfAgg();cf.lastK='';if(!g2){g2=1;done()}cfUi()},()=>{if(!g2){g2=1;done()}})}catch{g2=1;done()}
 if(g1&&g2)clearTimeout(to)})();
window.MScf={state:()=>({db:!!cf.db,got:!!cf.got,adm:cf.adm,CMF,sug:cf.sug,mine:cf.mine})};
let hideCh=load('noch',false);const noCh=()=>{hideCh=!hideCh;save('noch',hideCh);$('#song').classList.toggle('noch',hideCh);sheet();ui();last={};paint()};$('#song').classList.toggle('noch',hideCh);
const loopSec=()=>{P.lr=false;rMk(null);if(P.loop&&P.loopSec){P.loop=null;P.loopSec=false}else{const l=lineAt(beat()),G=secGroups().find(x=>l>=x.a&&l<x.z);if(!G)return;P.loop=[P.b.lines[G.a].t0,P.b.lines[G.z-1].t1];P.loopSec=true;P.wait=false;if(P.on){P.beat0=beat();P.t0=ac.currentTime}}ui();paint()};
$('#trr').onclick=$('#more').onclick=$('#bS').onclick=e=>act[e.target.closest('button')?.id]?.(); /* תפריט התרגול בקבוצות: הדף של השיר נשאר גלוי כשהתפריט פתוח, והתפריט נגלל בתוך עצמו */ (()=>{const M=$('#more'),S=$('#song'),R=$('#sheet'),T=$('#song .tr');let busy=0,raf=0,obs=[];
const fit=()=>{raf=0;if(busy)return;busy=1;try{S.classList.remove('mo');M.style.removeProperty('max-height');if(M.hidden||S.hidden)return;
 const minS=Math.round(Math.min(210,Math.max(120,innerHeight*.26)));const need=()=>{const s=R.getBoundingClientRect().height,sb=S.getBoundingClientRect().bottom,tb=T.getBoundingClientRect().bottom;return Math.max(0,minS-s)+Math.max(0,tb-sb+4)};
 let d=need();if(d<=0)return;const oc=$('#oC');if(oc&&!oc.hidden&&oc.offsetHeight){S.classList.add('mo');d=need();if(d<=0)return}
 for(let k=0;k<3&&d>0;k++){const h=M.getBoundingClientRect().height,x=Math.max(132,Math.floor(h-d));if(x>=h)break;M.style.maxHeight=x+'px';d=need()}}finally{busy=0;obs.forEach(o=>o.takeRecords())}};
const later=()=>{if(!raf)raf=requestAnimationFrame(fit)};window.moreFit=later;
try{const o=new MutationObserver(later);o.observe(M,{attributes:true,attributeFilter:['hidden']});const o2=new MutationObserver(later);o2.observe(S,{attributes:true,attributeFilter:['class','data-mode','hidden']});o2.observe(document.body,{attributes:true,attributeFilter:['class']});obs=[o,o2]}catch{}
addEventListener('resize',later);addEventListener('hashchange',later);
M.addEventListener('keydown',e=>{if(e.key==='Escape'&&!M.hidden){e.preventDefault();e.stopPropagation();act.bM();$('#bM').focus()}})})();
/* ---------- סימונים שלי: הערה קצרה של הנגן מעל שורה בשיר ("לאט", "עצירה", "סולו"), כמו עיפרון על הדף. מקש C. נשמר ב-hk.cue: {songId:{lineIdx:{t,w}}}, w = תחילת המילים של השורה, כדי למצוא אותה גם אם השיר במחברת נערך ---------- */
var CUE=load('cue',{});if(!CUE||typeof CUE!=='object'||Array.isArray(CUE))CUE={};var cuOn=false,cuAt=-1;
const CUQ=['לאט','חזק','בשקט','עצירה','סולו','פעמיים','נשימה','כולם נכנסים','רק גיטרה','סוף'];
const cuW=i=>{const L=P.b&&P.b.lines[i];return L?L.segs.map(x=>x.t).join('').replace(/\s+/g,' ').trim().slice(0,40):''};
function cuPos(s,k){const v=s[k];let i=+k;if(v&&v.w&&cuW(i)!==v.w){const j=P.b.lines.findIndex((_,x)=>cuW(x)===v.w);if(j>=0)i=j}return i}
function cuMap(){const o={},s=P.song&&CUE[P.song.id];if(!s||!P.b)return o;const n=P.b.lines.length;for(const k of Object.keys(s)){const v=s[k];if(!v||typeof v.t!=='string'||!v.t.trim())continue;const i=cuPos(s,k);if(i>=0&&i<n&&!(i in o))o[i]=v.t.trim()}return o}
function cuUi(){const b=$('#bCu');if(!b)return;const n=Object.keys(cuMap()).length;b.setAttribute('aria-pressed',String(cuOn));const c=$('.cuN',b);if(c)c.textContent=n?String(n):'';$('#song').classList.toggle('cuE',cuOn)}
function cueMark(){if(typeof CUE==='undefined')return;const m=cuMap();for(const e of $$('#sheet .ln[data-l]')){const v=m[e.dataset.l];if(v){e.dataset.cue=v;e.classList.add('cu')}else{delete e.dataset.cue;e.classList.remove('cu')}}cuAt=-1;a11yLines();cuUi()}
function cuClose(){const f=$('#sheet .cuF');if(f)f.remove();cuAt=-1}
function cuSave(i,v){if(!P.song)return;const id=P.song.id;v=String(v||'').replace(/\s+/g,' ').trim().slice(0,60);const s=Object.assign({},CUE[id]||{});for(const k of Object.keys(s))if(cuPos(s,k)===i)delete s[k];if(v)s[i]={t:v,w:cuW(i)};if(Object.keys(s).length)CUE[id]=s;else delete CUE[id];const ks=Object.keys(CUE);if(ks.length>300)ks.slice(0,ks.length-300).forEach(k=>delete CUE[k]);save('cue',CUE);cueMark()}
function cuOpen(i){const L=$(`#sheet .ln[data-l="${i}"]`);if(!L)return;cuClose();cuAt=i;const v=L.dataset.cue||'',F=document.createElement('div');F.className='cuF';F.setAttribute('role','group');F.setAttribute('aria-label',lsTr('סימון לשורה')+' '+(i+1));
 F.innerHTML=`<label><span>${esc(lsTr('סימון לשורה'))} ${i+1}</span><input type="text" maxlength="60" value="${esc(v)}" placeholder="${esc(lsTr('למשל: לאט, עצירה, סולו'))}" enterkeyhint="done"></label><div class="cuQ">${CUQ.map(q=>`<button type="button" class="btn" data-cq>${esc(lsTr(q))}</button>`).join('')}</div><div class="row"><button type="button" class="btn gold" data-cs>${esc(lsTr('שמור'))}</button>${v?`<button type="button" class="btn" data-cd>${esc(lsTr('מחק סימון'))}</button>`:''}<button type="button" class="btn" data-cc>${esc(lsTr('סגור'))}</button></div>`;
 {const S=$('#sheet').getBoundingClientRect(),T=$('#song .tr'),tb=T&&getComputedStyle(T).position==='fixed'?T.getBoundingClientRect().top:S.bottom;if(Math.min(S.bottom,tb)-Math.max(0,S.top)<520||innerWidth<=640)F.classList.add('cuFx')}L.after(F);const I=$('input',F);
 const done=(x,keep)=>{cuClose();cuSave(i,x);if(keep===undefined)toast(x&&x.trim()?lsTr('הסימון נשמר'):lsTr('הסימון נמחק'));const n=$(`#sheet .ln[data-l="${i}"]`);if(n)n.focus({preventScroll:true})};
 F.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;if('cq'in b.dataset){const w=b.textContent,c=I.value.trim();I.value=!c?w:c.split(/\s*·\s*/).includes(w)?c:(c+' · '+w).slice(0,60);I.focus();return}if('cs'in b.dataset)return done(I.value);if('cd'in b.dataset)return done('');if('cc'in b.dataset){cuClose();L.focus({preventScroll:true})}});
 F.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&e.target===I){e.preventDefault();done(I.value)}else if(e.key==='Escape'){e.preventDefault();cuClose();L.focus({preventScroll:true})}});
 I.focus({preventScroll:true});try{I.setSelectionRange(I.value.length,I.value.length)}catch{}const r=F.getBoundingClientRect(),T=$('#song .tr'),tb=T?T.getBoundingClientRect().top:innerHeight,vb=Math.min(innerHeight,$('#sheet').getBoundingClientRect().bottom,tb>r.top?tb:innerHeight);if(r.bottom>vb-8||L.getBoundingClientRect().top<0)L.scrollIntoView({block:'start',behavior:'smooth'})}
act.bCu=()=>{cuOn=!cuOn;if(!cuOn)cuClose();cuUi();if(cuOn&&!$('#more').hidden&&document.activeElement?.id==='bCu'){act.bM();$('#bM').focus()}toast(cuOn?lsTr('הקש על שורה כדי לכתוב מעליה סימון. לחיצה נוספת על ״סימונים שלי״ מסיימת'):lsTr('הסימונים שלך נשמרו ויופיעו בכל פעם שתפתח את השיר'))};
$('#sheet').addEventListener('click',e=>{if(!cuOn||e.target.closest('.cuF'))return;const l=e.target.closest('.ln[data-l]');if(!l)return;e.preventDefault();e.stopPropagation();const i=+l.dataset.l;if(cuAt===i){cuClose();return}cuOpen(i)},true);
$('#sheet').addEventListener('keydown',e=>{if(!cuOn||e.key!=='Enter'||e.target.closest('.cuF'))return;const l=e.target.closest&&e.target.closest('.ln[data-l]');if(!l)return;e.preventDefault();e.stopPropagation();cuOpen(+l.dataset.l)},true);
addEventListener('hashchange',()=>{if(cuOn&&$('#song').hidden){cuOn=false;cuClose();cuUi()}});

/* ---------- the hard spot: lines you keep going back to become a 2-minute drill ---------- */
var HD=load('hard',{}),hdT=0,hdX=null;
function hdS(mk){if(!HD)return null;const id=P.song&&P.song.id;if(!id)return null;if(!HD[id]&&mk)HD[id]={l:{},t:0};return HD[id]||null}
function hdKeep(){if(!HD)return;const k=Object.keys(HD);if(k.length>80)k.sort((a,b)=>(HD[a].t||0)-(HD[b].t||0)).slice(0,k.length-80).forEach(x=>delete HD[x]);save('hard',HD)}
function hdAdd(l,v){if(l<0||!P.b.lines[l])return;const s=hdS(1);if(!s)return;s.l[l]=Math.min(40,+((s.l[l]||0)+v).toFixed(2));s.t=Date.now()}
function hdSeek(b){if(!HD||hdX||syn||!P.b||!P.b.lines.length||$('#song').hidden||P.mode==='c')return;if(!(P.on||performance.now()-hdT<8000))return;const c=beat();if(b>=c-.5)return;const a=lineAt(b),z=lineAt(c);if(z-a>4)return;hdAdd(a,1);if(z!==a)hdAdd(z,.5);hdKeep();hdMark()}
function hdLoop(){if(!HD||hdX||!P.loop||!P.b.lines.length)return;const a=lineAt(P.loop[0]),z=lineAt(P.loop[1]-.001);if(z-a>3)return;for(let l=a;l<=z;l++)hdAdd(l,.5/(z-a+1));hdKeep();hdMark()}
function hdTop(){const s=hdS();if(!s)return null;let m=0,a=-1;for(const[k,v]of Object.entries(s.l))if(P.b.lines[+k]&&v>m){m=v;a=+k}if(m<2)return null;let z=a;const ok=l=>P.b.lines[l]&&(s.l[l]||0)>=m*.6;while(z-a<2&&ok(z+1))z++;while(z-a<2&&ok(a-1))a--;return{a,z,m}}
function hdMark(){const s=hdS(),t=hdTop(),m=t?t.m:0;for(const e of $$('#sheet .ln[data-l]')){const v=s&&s.l[e.dataset.l]||0;e.classList.toggle('hd',!!t&&v>=2&&v>=m*.5)}const B=$('#bD');if(B){B.textContent=t?'המקום הקשה: שורה '+(t.a+1):'המקום הקשה';B.setAttribute('aria-pressed',!!hdX)}}
function hdUi(){const E=$('#hdX');if(!E)return;E.hidden=!hdX;if(!hdX)return;const r=Math.max(0,Math.ceil(hdX.left)),t=Math.floor(r/60)+':'+String(r%60).padStart(2,'0'),p=Math.round(P.speed*100)+'%';const C=$('#hdC'),S=$('#hdP'),L=$('#hdL i');if(C&&C.textContent!==t)C.textContent=t;if(S&&S.textContent!==p)S.textContent=p;if(L)L.style.width=(hdX.left/120*100).toFixed(1)+'%'}
function hdEnd(done){if(!hdX)return;const x=hdX;hdX=null;clearInterval(x.iv);P.ramp=false;if(done){const s=hdS();if(s){for(let l=x.a;l<=x.z;l++)if(s.l[l])s.l[l]=+(s.l[l]*.4).toFixed(2);hdKeep()}const top=Math.round(P.speed*100);if(P.on)pause();if(Math.abs(P.speed-x.sp)>.001)speed(x.sp);toast('סיימת שתי דקות על המקום הקשה. הגעת ל-'+top+'%')}else if(P.song&&P.song.id===x.id&&!$('#song').hidden&&Math.abs(P.speed-x.sp)>.001){if(P.on)pause();speed(x.sp)}ui();hdMark();hdUi()}
function hdTick(){if(!hdX)return;const n=performance.now();if(!P.loop||$('#song').hidden||P.song.id!==hdX.id){hdEnd(0);return}if(P.on)hdX.left-=(n-hdX.last)/1000;hdX.last=n;if(hdX.left<=0){hdEnd(1);return}hdUi()}
function hdBtn(){if(hdX){hdEnd(0);return}const t=hdTop();if(!t){toast('עוד לא זוהה כאן מקום קשה. כשתחזור כמה פעמים לאותה שורה בזמן נגינה, היא תסומן ותוכל לתרגל אותה כאן');return}
 if(P.mode==='c'){const id=P.song.id;go(id,'b');setTimeout(()=>{if(P.song.id===id&&P.mode!=='c')hdBtn()},500);return}
 const A=P.b.lines[t.a],Z=P.b.lines[t.z];hdX={id:P.song.id,a:t.a,z:t.z,left:120,sp:P.speed,last:performance.now()};
 rMk(null);P.wait=false;P.loopSec=false;P.lr=true;P.loop=[A.t0,Z.t1];seek(A.t0);if(P.speed>.75)speed(.75);else if(P.speed<.6)speed(.6);P.ramp=true;
 $('#hdX').innerHTML=`<span>המקום הקשה</span><span class="hdL" id="hdL" aria-hidden="true"><i></i></span><b id="hdC" aria-hidden="true">2:00</b><span id="hdP" class="ltr">${Math.round(P.speed*100)}%</span><button class="btn" data-hx>סיימתי</button><button class="btn" data-hc>נקה סימון</button>`;
 hdX.iv=setInterval(hdTick,250);if(!P.on)play();ui();paint();hdMark();hdUi();toast(t.a===t.z?'שתי דקות על שורה '+(t.a+1)+'. הלולאה מתחילה לאט ומאיצה בכל סיבוב':'שתי דקות על שורות '+(t.a+1)+'–'+(t.z+1)+'. הלולאה מתחילה לאט ומאיצה בכל סיבוב')}
$('#hdX').onclick=e=>{const b=e.target.closest('button');if(!b)return;if('hc'in b.dataset){const s=hdS();if(s){s.l={};hdKeep()}hdEnd(0);P.loop=null;P.lr=false;ui();paint();toast('הסימון של המקום הקשה נוקה')}else if('hx'in b.dataset)hdEnd(0)};
act.bD=hdBtn;addEventListener('hashchange',()=>{if(hdX)hdEnd(0)});
/* ---------- תרגיל מהמורה (הקונספט "כיתה"): המורה בוחר קטע, מהירות התחלה ויעד, כלי מושתק והערה, ושולח הודעה עם קוד. התלמיד מדביק אותה בדף הכלים, והשיר נפתח עם התרגיל, מאיץ עד היעד, ואפשר להקליט ולשלוח למורה. נשמר במכשיר (hk.hw) ---------- */
var HW=load('hw',[]),hwX=null,hwRec=null;if(!Array.isArray(HW))HW=[];
const hwEn=()=>document.documentElement.lang==='en';
const HWSEC={'פתיחה':'Intro','בית':'Verse','פזמון':'Chorus','גשר':'Bridge','סיום':'Outro','מעבר':'Interlude','סולו':'Solo','מהלך':'Progression','חלק':'Part','שיר':'Song'};
const hwSec=c=>c.a==null?(hwEn()?'The whole song':'כל השיר'):c.lb?(hwEn()?c.lb.replace(/^(\S+)/,w=>HWSEC[w]||w):c.lb):(hwEn()?'Lines ':'שורות ')+(c.a+1)+'–'+c.z;
const hwB64=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const hwUn=s=>decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/'))));
const hwCode=c=>'MIS-'+hwB64(JSON.stringify(c));
function hwParse(t){const m=/MIS-([A-Za-z0-9_-]{8,2000})/.exec(t||'');if(!m)return null;try{const o=JSON.parse(hwUn(m[1]));if(!o||typeof o.s!=='string'||o.s.length>80)return null;const n=(v,a,b,d)=>{v=Math.round(+v);return isFinite(v)?Math.max(a,Math.min(b,v)):d};
 const c={v:1,s:o.s,t:String(o.t||'').slice(0,80),ar:String(o.ar||'').slice(0,80),tr:n(o.tr,-6,6,0),a:o.a==null?null:n(o.a,0,999,0),z:o.a==null?null:n(o.z,1,1000,1),lb:o.lb?String(o.lb).slice(0,40):'',p0:n(o.p0,50,100,70),p1:n(o.p1,50,100,100),mu:typeof o.mu==='string'&&(o.mu==='me'||o.mu===''||STEMS.some(([k])=>k===o.mu))?o.mu:'me',n:String(o.n||'').slice(0,200)};if(c.a!=null&&c.z<=c.a)c.z=c.a+1;if(c.p1<c.p0)c.p1=c.p0;return c}catch{return null}}
const hwKey=c=>[c.s,c.tr,c.a,c.z,c.p0,c.p1,c.mu,c.n].join('|');
const hwSave=()=>{if(HW.length>30)HW=HW.slice(0,30);save('hw',HW)};
/* the teacher's side */
function hwOpen(){if(!P.b||!P.b.lines.length){toast('אין עדיין שורות בשיר הזה לתרגיל');return}const D=$('#hwD'),G=secGroups(),A=$('#hwA'),cur=Math.round(P.speed*100);
 let o=`<option value="all">כל השיר</option>`;if(P.loop){const a=lineAt(P.loop[0]),z=lineAt(P.loop[1]-.001)+1;o+=`<option value="${a}-${z}" data-lb="">הלולאה הנוכחית</option>`}
 o+=G.length>1?G.map(g=>`<option value="${g.a}-${g.z}" data-lb="${esc(g.label)}">${esc(hwSec({a:g.a,lb:g.label}))}</option>`).join(''):'';A.innerHTML=o;if(P.loop)A.selectedIndex=1;
 const pc=(a,b)=>{let s='';for(let v=a;v<=b;v+=5)s+=`<option value="${v}">${v}%</option>`;return s};$('#hwP0').innerHTML=pc(50,100);$('#hwP1').innerHTML=pc(60,100);$('#hwP0').value=String(Math.max(50,Math.min(75,Math.floor(cur/5)*5)));$('#hwP1').value=String(cur>=60&&cur<100?Math.ceil(cur/5)*5:100);
 $('#hwM').innerHTML=`<option value="me">הכלי של התלמיד, לפי הפרופיל שלו</option><option value="">בלי השתקה</option>`+STEMS.map(([k,n])=>`<option value="${k}">${n}</option>`).join('');$('#hwM').value='me';
 $('#hwN').value='';$('#hwR').textContent='';$('#hwW').hidden=!/^n/.test(P.song.id||'')&&!TMP[P.song.id];hwPrev();D.showModal();$('#hwA').focus()}
function hwMake(){const v=$('#hwA').value,op=$('#hwA').selectedOptions[0],c={v:1,s:P.song.id,t:P.song.title||'',ar:P.song.artist||'',tr:P.tr,a:null,z:null,lb:'',p0:+$('#hwP0').value,p1:Math.max(+$('#hwP0').value,+$('#hwP1').value),mu:$('#hwM').value,n:$('#hwN').value.trim().slice(0,200)};
 if(v!=='all'){const[a,z]=v.split('-').map(Number);c.a=a;c.z=z;c.lb=op&&op.dataset.lb||''}return c}
function hwMsg(c){const k=hwCode(c),en=hwEn(),t=c.t+(c.ar?(en?' by ':' של ')+c.ar:'');return en?`Practice in Music in Style: ${t}. ${hwSec(c)}, from ${c.p0}% up to ${c.p1}% speed.${c.n?' '+c.n:''}\nTo open it: on the "Tools" page, under "From my teacher", paste this message.\n${k}`:`תרגיל ב-Music in Style: ${t}. ${hwSec(c)}, ממהירות ${c.p0}% עד ${c.p1}%.${c.n?' '+c.n:''}\nלפתיחה: בדף "כלים", תחת "תרגילים מהמורה", הדבק את ההודעה הזו.\n${k}`}
function hwPrev(){const c=hwMake();$('#hwV').textContent=hwMsg(c)}
async function hwSend(share){const t=hwMsg(hwMake());try{if(!share||!navigator.share)throw 0;await navigator.share({text:t});$('#hwR').textContent='התרגיל נשלח';return}catch(er){if(er&&er.name==='AbortError')return}try{await navigator.clipboard.writeText(t);$('#hwR').textContent='ההודעה הועתקה. הדבק אותה בהודעה לתלמיד'}catch{const V=$('#hwV');const r=document.createRange();r.selectNodeContents(V);const s=getSelection();s.removeAllRanges();s.addRange(r);$('#hwR').textContent='סמנתי את ההודעה. העתק אותה והדבק בהודעה לתלמיד'}}
$('#hwD').onchange=$('#hwD').oninput=e=>{if(e.target.closest('#hwA,#hwP0,#hwP1,#hwM,#hwN'))hwPrev()};
$('#hwS').onclick=()=>hwSend(1);$('#hwC').onclick=()=>hwSend(0);$('#hwQ').onclick=()=>$('#hwD').close();
act.bHw=hwOpen;
/* ---------- "הורד פלייבק": renders the backing band (our own arrangement, MIT samples) to a WAV file with the song's key, speed and mix. The original recording is never included. ---------- */
let exB=0,exU='';
const exEn=()=>document.documentElement.lang==='en';
function exInfo(){const S=STEMS.filter(([k])=>eff(k)<.01).map(([,n])=>n),q=(a,b)=>`<span><span>${a}</span> <b class="ltr">${esc(b)}</b></span>`,sp=bps(),ci=$('#exC').checked?P.b.CN:0,sec=Math.round(.25+ci*P.b.CS/sp+rTotal()/sp+3);
 $('#exI').innerHTML=`<span><b><bdi>${esc(P.song.title||'')}</bdi></b></span>`+q('סולם',chN(P.b.key))+q('מהירות',Math.round(P.speed*100)+'%')+q('אורך',Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'))+`<span><span>מושתק:</span> <b>${S.length?S.map(n=>`<span>${esc(n)}</span>`).join(', '):'<span>כלום</span>'}</b></span>`;return sec}
function exOpen(){if(!P.b||!P.b.bars.length){toast('אין עדיין אקורדים לנגן');return}if(P.on)pause();const D=$('#exD');$('#exC').checked=!!PF.count;$('#exM').checked=!!click;$('#exW').hidden=!orig();if(orig())exOgInfo();try{exStUi()}catch{}$('#exOg').disabled=false;$('#exR').textContent='';$('#exP').hidden=true;$('#exO').hidden=true;$('#exMo').hidden=true;$('#exG').hidden=false;$('#exG').disabled=false;exInfo();D.showModal()}
const wav44=(B)=>{const C=2,N=B.length,SR=B.sampleRate,L=B.getChannelData(0),R=B.numberOfChannels>1?B.getChannelData(1):L;let pk=0;for(let i=0;i<N;i++){const a=Math.abs(L[i]),b=Math.abs(R[i]);if(a>pk)pk=a;if(b>pk)pk=b}const g=pk>.98?.98/pk:1,d=new Int16Array(N*C);for(let i=0;i<N;i++){d[i*2]=Math.max(-32768,Math.min(32767,L[i]*g*32767));d[i*2+1]=Math.max(-32768,Math.min(32767,R[i]*g*32767))}
 const h=new DataView(new ArrayBuffer(44)),w=(o,t)=>[...t].forEach((c,i)=>h.setUint8(o+i,c.charCodeAt(0)));w(0,'RIFF');h.setUint32(4,36+d.byteLength,true);w(8,'WAVEfmt ');h.setUint32(16,16,true);h.setUint16(20,1,true);h.setUint16(22,C,true);h.setUint32(24,SR,true);h.setUint32(28,SR*C*2,true);h.setUint16(32,C*2,true);h.setUint16(34,16,true);w(36,'data');h.setUint32(40,d.byteLength,true);return new Blob([h,d],{type:'audio/wav'})};
async function exRender(cnt,met,say){audio();if(!sReady){await Promise.race([sload(),new Promise(r=>setTimeout(r,15000))]);sReady=true}
 const sp=bps(),ci=cnt?P.b.CN:0,cs=P.b.CS,t0=.25+ci*cs/sp,dur=t0+rTotal()/sp+3,SR=44100;if(dur>900)throw Object.assign(new Error('long'),{ui:'אפשר ליצור פלייבק באורך של עד 15 דקות'});
 const off=new OfflineAudioContext(2,Math.ceil(SR*dur),SR),E=rEvents(rTimes()).filter(e=>met||e.s!=='click'),LV={ac,bus,an,master,noise,gv},PN={...pnr};
 ac=off;bus={};an={};gv=[];wire();for(const[k]of STEMS)bus[k].gain.value=eff(k)**1.5*(k==='drums'?2:1.3);bus.click.gain.value=met?(clickV||.7):0;master.gain.value=.62*Math.max(.5,mvol);
 const OF={ac,bus,an,master,noise,gv:[]};Object.assign(pnr,PN);({ac,bus,an,master,noise,gv}=LV);
 let ei=0;const step=6,sched=until=>{const was=new Set(live);({ac,bus,an,master,noise}=OF);gv=OF.gv;try{if(until<=step+.01)for(let k=0;k<ci;k++){const o=ac.createOscillator(),g=ac.createGain(),T=.25+k*cs/sp;o.frequency.value=k?1100:1600;g.gain.setValueAtTime(.45,T);g.gain.exponentialRampToValueAtTime(.001,T+.06);o.connect(g).connect(master);o.start(T);o.stop(T+.07)}
  for(;ei<E.length;ei++){const e=E[ei],t=t0+e.b/sp;if(t>=until)break;hit(e,t,sp)}}finally{OF.gv=gv;({ac,bus,an,master,noise,gv}=LV);for(const n of live)if(!was.has(n))live.delete(n)}};
 sched(step);let k=1;const arm=()=>{if(k*step>=dur-.05)return;const at=k*step;off.suspend(at).then(()=>{say(at/dur);sched(at+step);k++;arm();off.resume()})};arm();
 const B=await off.startRendering();say(1);return wav44(B)}
async function exGo(){if(exB)return;exB=1;const G=$('#exG'),R=$('#exR'),Pb=$('#exP');G.disabled=true;$('#exO').hidden=true;Pb.hidden=false;$('#exPb').style.width='0%';R.textContent='יוצר את הפלייבק… 0%';
 try{const b=await exRender($('#exC').checked,$('#exM').checked,x=>{const p=Math.round(x*100);$('#exPb').style.width=p+'%';R.textContent='יוצר את הפלייבק… '+p+'%'});
  if(exU)URL.revokeObjectURL(exU);exU=URL.createObjectURL(b);const sh=x=>(x>0?'+':'')+x,nm=((P.song.title||'song').replace(/[^\p{L}\p{N} _-]+/gu,'').trim().slice(0,40)||'song')+' - '+(exEn()?'backing':'פלייבק')+' '+chN(P.b.key).replace(/[^\w#-]/g,'')+(P.speed!==1?' '+Math.round(P.speed*100):'')+'.wav';
  $('#exA').src=exU;const L=$('#exL');L.href=exU;L.download=nm;$('#exS')._f=new File([b],nm,{type:'audio/wav'});$('#exS').hidden=!(navigator.canShare&&navigator.canShare({files:[$('#exS')._f]}));$('#exO').hidden=false;G.hidden=true;
  R.textContent='הפלייבק מוכן. '+(b.size/1048576).toFixed(1)+'MB';}
 catch(e){R.textContent=e&&e.ui||'לא הצלחתי ליצור את הקובץ. נסה שוב, או שיר קצר יותר'}finally{exB=0;G.disabled=false;Pb.hidden=true}}
act.bEx=exOpen;$('#exG').onclick=exGo;$('#exQ').onclick=()=>$('#exD').close();$('#exD').onchange=e=>{if(e.target.closest('#exC,#exM')){exInfo();$('#exO').hidden=true;$('#exMo').hidden=true;$('#exG').hidden=false}};
$('#exS').onclick=async()=>{const f=$('#exS')._f;try{if(!f||!navigator.canShare||!navigator.canShare({files:[f]}))throw 0;await navigator.share({files:[f],title:f.name})}catch(er){if(er&&er.name==='AbortError')return;toast('השליחה לא זמינה כאן. שמור את הקובץ ושלח אותו')}};
/* ---------- "קובץ מהשיר המקורי": the recording the person attached, rendered on the device to a WAV with what they hear in the site:
   the mixer (an instrument that is muted or turned down is quieter in the file too, with the same sums as rgain), the lowered vocals,
   the key (pshift.js, with the natural voice colour) and the speed. For playing along without the site. Their own file; it never leaves the device. No new storage key ---------- */
const exOgSet=()=>{const S=stm(),rate=P.speed||1,pr=(PF.rp&&P.tr?2**(P.tr/12):1)*2**(tfC()/1200);return{S:S&&useB?S:null,rate,pr,ratio:pr/rate}};
function exOgInfo(){const{S,rate,pr}=exOgSet(),nm=k=>(STEMS.find(([x])=>x===k)||[,k])[1],q=(a,b)=>`<span><span>${a}</span> <b class="ltr">${esc(b)}</b></span>`,w=(a,L)=>`<span><span>${a}</span> <b>${L.map(n=>`<span>${esc(n)}</span>`).join(', ')}</b></span>`;
 let h=(PF.rp&&P.tr?q('סולם',chN(P.b.key)+' ('+(P.tr>0?'+':'')+P.tr+')'):'<span><span>סולם</span> <b>כמו בהקלטה</b></span>')+q('מהירות',Math.round(rate*100)+'%');{const c=tfC();if(c)h+=q('כוונון','A=440 ('+Math.round(440*2**(-c/1200))+' → 440)')}
 if(S){const off=S.filter(k=>eff(k)<.01).map(nm),low=S.filter(k=>{const e=eff(k);return e>=.01&&e<.75}).map(nm);h+=off.length?w('מושתק:',off):'';h+=low.length?w('מונמך:',low):'';if(!off.length&&!low.length)h+='<span>כל הכלים בעוצמה מלאה</span>'}
 else h+=vox?'<span>השירה מונמכת</span>':'<span>השיר כמו שהוא, בלי הפרדה לכלים</span>';
 if(S){const sd=S.filter(k=>stPn(k)).map(nm);if(sd.length)h+=w('הוזז ימינה או שמאלה:',sd)}if(ogMono())h+='<span>מונו, לאוזנייה אחת</span>';$('#exOI').innerHTML=h}
async function exOgRender(say){audio();const id=tape.id;if(!orig()||!id)throw Object.assign(Error('none'),{ui:'צרף קודם את השיר המקורי'});const{S,rate,ratio}=exOgSet(),tick=()=>new Promise(r=>setTimeout(r,0));let L,R,SR;
 if(S){try{await BE.ready}catch{}if(!BE.buf)throw Object.assign(Error('stems'),{ui:'לא הצלחתי לקרוא את הכלים מהמכשיר. נגן את השיר פעם אחת ונסה שוב'});
  const C=BE.C,n=BE.n,O=!!(BE.og&&(C-2===S.length||C-2===S.length*2)),Cs=O?C-2:C,two=Cs===S.length*2;SR=BE.R;if(n/SR/rate>900)throw Object.assign(Error('long'),{ui:'אפשר ליצור קובץ באורך של עד 15 דקות'});
  const g=[],gp=[],pp=[];S.forEach((k,i)=>{const e=eff(k)**1.5,p=stPn(k);pp[i]=p;if(!p){g[i]=O?e-1:e*(two?1.4:.99);gp[i]=0}else{g[i]=O?-1:0;gp[i]=O?e*(two?1:Math.SQRT2):e*(two?1.4:.99*Math.SQRT2)}}),F=SR*4;L=new Float32Array(n);R=new Float32Array(n);
  for(let a=0;a<n;a+=F){const z=Math.min(n,a+F);let d=BE.pcm?BE.pcm.subarray(a*C,z*C):BE.rd(a,z);if(d.then)d=await d;
   for(let p=a,j=0;p<z;p++,j+=C){let l=0,r=0;for(let i=0;i<g.length;i++){const G=g[i],H=gp[i];if(!G&&!H)continue;if(two){const x=d[j+2*i],y=d[j+2*i+1];if(G){l+=x*G;r+=y*G}if(H){const w=panLR(x*H,y*H,pp[i]);l+=w[0];r+=w[1]}}else{const v=d[j+i];if(G){l+=v*G;r+=v*G}if(H){const w=panLR(v*H,null,pp[i]);l+=w[0];r+=w[1]}}}if(O){l+=d[j+Cs];r+=d[j+Cs+1]}L[p]=l/32768;R[p]=r/32768}
   say(.35*z/n);await tick()}}
 else{let f=MEM[id];if(!f)try{f=await recGet(id)}catch{}if(!f)throw Object.assign(Error('file'),{ui:'לא מצאתי את השיר המקורי במכשיר. צרף אותו שוב'});const B=await decAny(f,44100);SR=B.sampleRate;if(B.duration/rate>900)throw Object.assign(Error('long'),{ui:'אפשר ליצור קובץ באורך של עד 15 דקות'});L=B.getChannelData(0);R=B.numberOfChannels>1?B.getChannelData(1):L;say(.2)}
 if(ogMono()&&(S||!vox)){const M=new Float32Array(L.length);for(let p=0;p<L.length;p++)M[p]=(L[p]+R[p])/2;L=R=M}
 const ps=Math.abs(ratio-1)>1e-4;if(!ps&&rate===1&&(S||!vox)){say(1);return wav44({length:L.length,sampleRate:SR,numberOfChannels:2,getChannelData:c=>c?R:L})}
 /* the same path as playing: the song read faster or slower (pitch moves with it), pshift.js brings the pitch to the chosen key; the vocals lowered with the same nodes as graph() */
 const vq=!S&&vox?VRL:0,lat0=ps?Math.round(2048+2048/ratio+190):0,N=Math.ceil(L.length/rate),off=new OfflineAudioContext(2,N+lat0+vq+128,SR),B=off.createBuffer(2,L.length,SR);B.copyToChannel(L,0);B.copyToChannel(R,1);L=R=null;
 const s=off.createBufferSource();s.buffer=B;s.playbackRate.value=rate;let nd=s;
 let vl=0;if(!S&&vox){let w=null;if(off.audioWorklet&&typeof AudioWorkletNode!=='undefined')try{await off.audioWorklet.addModule('vremove.js');w=vrNode(off)}catch(e){w=null}if(w){s.connect(w);nd=w;vl=VRL}else{const sp=off.createChannelSplitter(2),r=off.createGain(),lo=off.createBiquadFilter(),wet=off.createGain();r.gain.value=-1;lo.type='lowpass';lo.frequency.value=150;s.connect(sp);sp.connect(wet,0);sp.connect(r,1);r.connect(wet);s.connect(lo).connect(wet);nd=wet}}
 if(ps){if(!off.audioWorklet||typeof AudioWorkletNode==='undefined')throw Object.assign(Error('ps'),{ui:'הדפדפן הזה לא יכול להעביר את ההקלטה לסולם אחר'});await off.audioWorklet.addModule('pshift.js');
  const w=new AudioWorkletNode(off,'hk-pshift',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:'explicit',channelInterpretation:'speakers',processorOptions:{r:ratio,f:PF.fm!==false}});nd.connect(w);nd=w}
 if(ogMono()&&!S&&vox){const m=off.createGain();m.channelCount=1;m.channelCountMode='explicit';m.channelInterpretation='speakers';nd.connect(m);nd=m}
 const lat=lat0+vl;nd.connect(off.destination);s.start(0);const dur=(N+lat)/SR,step=4;let k=1;const arm=()=>{if(k*step>=dur-.05)return;off.suspend(k*step).then(()=>{say(.35+.6*k*step/dur);k++;arm();off.resume()})};arm();
 const O=await off.startRendering(),A=O.getChannelData(0).subarray(lat,lat+N),Z=O.getChannelData(1).subarray(lat,lat+N);say(1);return wav44({length:A.length,sampleRate:SR,numberOfChannels:2,getChannelData:c=>c?Z:A})}
async function exOgGo(){if(exB)return;exB=1;const G=$('#exOg'),R=$('#exR'),Pb=$('#exP');G.disabled=true;$('#exG').disabled=true;$('#exO').hidden=true;$('#exMo').hidden=true;Pb.hidden=false;$('#exPb').style.width='0%';R.textContent='יוצר קובץ מהשיר המקורי… 0%';
 try{const b=await exOgRender(x=>{const p=Math.round(x*100);$('#exPb').style.width=p+'%';R.textContent='יוצר קובץ מהשיר המקורי… '+p+'%'}),{rate,pr}=exOgSet();
  if(exU)URL.revokeObjectURL(exU);exU=URL.createObjectURL(b);const nm=((P.song.title||'song').replace(/[^\p{L}\p{N} _-]+/gu,'').trim().slice(0,40)||'song')+' - '+(exEn()?'original':'המקורי')+(PF.rp&&P.tr?' '+chN(P.b.key).replace(/[^\w#-]/g,''):'')+(tfC()?' A440':'')+(rate!==1?' '+Math.round(rate*100):'')+'.wav';
  $('#exA').src=exU;const L=$('#exL');L.href=exU;L.download=nm;$('#exS')._f=new File([b],nm,{type:'audio/wav'});$('#exS').hidden=!(navigator.canShare&&navigator.canShare({files:[$('#exS')._f]}));$('#exO').hidden=false;
  R.textContent='הקובץ מהשיר המקורי מוכן. '+(b.size/1048576).toFixed(1)+'MB';try{$('#exO').scrollIntoView({block:'nearest',behavior:'smooth'})}catch{}}
 catch(e){console.warn('exOg',e);R.textContent=e&&e.ui||'לא הצלחתי ליצור את הקובץ. נסה שוב, או שיר קצר יותר'}finally{exB=0;G.disabled=false;$('#exG').disabled=false;Pb.hidden=true}}
$('#exOg').onclick=exOgGo;
/* ---------- 31.12: "כל כלי בקובץ נפרד" in the download dialog (spec: export, so the player's material isn't locked in; owner: control the instruments of the original song).
   After the original song is split (AI or the quick draft), each instrument is saved as its own WAV, or all of them in one ZIP (with "the rest of the sound": what the split left in no instrument, so the files add up to the recording exactly), to open in GarageBand, Logic,
   Audacity or another player. The stems as they are in the recording (its key, speed and tuning), all with the same gain so that together they make the song again.
   Read from the device chunk by chunk (BE.rd), built on the device, never leaves it. No new storage key ---------- */
let exStU='',exStB=0;
const exStK=()=>{const S=stm();return S&&useB&&BE.C?S:null};
const exStNm=k=>{const n=(STEMS.find(([x])=>x===k)||[,k])[1];return exEn()?(k.charAt(0).toUpperCase()+k.slice(1)):n};
const exStBase=()=>((P.song.title||'song').replace(/[^\p{L}\p{N} _-]+/gu,'').trim().slice(0,40)||'song');
function exStUi(){const W=$('#exStW');if(!W)return;const S=orig()?exStK():null;$('#exStN').hidden=!!S;$('#exStR').hidden=!S;$('#exStO').hidden=true;$('#exStM').textContent='';
 if(!S){$('#exStR').innerHTML='';return}
 $('#exStR').innerHTML=S.map(k=>`<button class="btn" type="button" data-exst="${esc(k)}">${esc((STEMS.find(([x])=>x===k)||[,k])[1])}</button>`).join('')+`<button class="btn gold" type="button" data-exst="*">כל הכלים בקובץ ZIP</button>`}
const crcT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crcUp=(c,u)=>{for(let i=0;i<u.length;i++)c=crcT[(c^u[i])&255]^(c>>>8);return c};
const wavHd=(ch,SR,bytes)=>{const h=new DataView(new ArrayBuffer(44)),w=(o,t)=>[...t].forEach((c,i)=>h.setUint8(o+i,c.charCodeAt(0)));w(0,'RIFF');h.setUint32(4,36+bytes,true);w(8,'WAVEfmt ');h.setUint32(16,16,true);h.setUint16(20,1,true);h.setUint16(22,ch,true);h.setUint32(24,SR,true);h.setUint32(28,SR*ch*2,true);h.setUint16(32,ch*2,true);h.setUint16(34,16,true);w(36,'data');h.setUint32(40,bytes,true);return new Uint8Array(h.buffer)};
/* one pass over the stems for the shared gain: the unity gain of the mix (the same numbers as exOgRender), lowered only if a stem would clip */
async function exStGain(S,say){const C=BE.C,n=BE.n,O=!!(BE.og&&(C-2===S.length||C-2===S.length*2)),Cs=O?C-2:C,two=Cs===S.length*2,u=O?1:(two?1.4:.99),F=BE.R*8,K=S.length;let pk=1;
 for(let a=0;a<n;a+=F){const z=Math.min(n,a+F);let d=BE.pcm?BE.pcm.subarray(a*C,z*C):BE.rd(a,z);if(d.then)d=await d;for(let p=0,m=(z-a)*C;p<m;p+=C){for(let c=0;c<Cs;c++){const v=d[p+c];if(v>pk)pk=v;else if(-v>pk)pk=-v}
  if(O)for(let c=0;c<2;c++){let v=d[p+Cs+c];for(let i=0;i<K;i++)v-=two?d[p+2*i+c]:d[p+i];if(v>pk)pk=v;else if(-v>pk)pk=-v}}say(.3*z/n);await new Promise(r=>setTimeout(r,0))}
 return{two,Cs,O,K,g:Math.min(u,32767*.98/pk)}}
/* one instrument as WAV parts (header + 8-second chunks) with its CRC-32 and size, for the ZIP */
async function exStWav(S,i,G,say,p0,p1){const C=BE.C,n=BE.n,SR=BE.R,ch=i<0||G.two?2:1,F=SR*8,parts=[];let crc=0xFFFFFFFF,bytes=n*ch*2;const hd=wavHd(ch,SR,bytes);crc=crcUp(crc,hd);parts.push(hd);
 for(let a=0;a<n;a+=F){const z=Math.min(n,a+F);let d=BE.pcm?BE.pcm.subarray(a*C,z*C):BE.rd(a,z);if(d.then)d=await d;const o=new Int16Array((z-a)*ch),g=G.g;
  for(let p=0,j=0,q=0,m=z-a;p<m;p++,j+=C)for(let c=0;c<ch;c++){let v;if(i<0){v=d[j+G.Cs+c];for(let k=0;k<G.K;k++)v-=G.two?d[j+2*k+c]:d[j+k]}else v=d[j+(G.two?2*i+c:i)];v*=g;o[q++]=v>32767?32767:v<-32768?-32768:v}
  const u=new Uint8Array(o.buffer);crc=crcUp(crc,u);parts.push(new Blob([u]));say(p0+(p1-p0)*z/n);await new Promise(r=>setTimeout(r,0))}
 return{parts,crc:(crc^0xFFFFFFFF)>>>0,size:44+bytes}}
/* a plain ZIP (stored, no compression; WAV hardly compresses), names in UTF-8 */
function exZip(files){const enc=new TextEncoder(),out=[],cen=[];let off=0;const dt=new Date(),tm=(dt.getHours()<<11)|(dt.getMinutes()<<5)|(dt.getSeconds()>>1),dd=((dt.getFullYear()-1980)<<9)|((dt.getMonth()+1)<<5)|dt.getDate();
 for(const f of files){const nm=enc.encode(f.name),L=new DataView(new ArrayBuffer(30));L.setUint32(0,0x04034b50,true);L.setUint16(4,20,true);L.setUint16(6,0x0800,true);L.setUint16(8,0,true);L.setUint16(10,tm,true);L.setUint16(12,dd,true);L.setUint32(14,f.crc,true);L.setUint32(18,f.size,true);L.setUint32(22,f.size,true);L.setUint16(26,nm.length,true);L.setUint16(28,0,true);
  out.push(L,nm,...f.parts);const Cd=new DataView(new ArrayBuffer(46));Cd.setUint32(0,0x02014b50,true);Cd.setUint16(4,20,true);Cd.setUint16(6,20,true);Cd.setUint16(8,0x0800,true);Cd.setUint16(10,0,true);Cd.setUint16(12,tm,true);Cd.setUint16(14,dd,true);Cd.setUint32(16,f.crc,true);Cd.setUint32(20,f.size,true);Cd.setUint32(24,f.size,true);Cd.setUint16(28,nm.length,true);Cd.setUint32(42,off,true);cen.push(Cd,nm);off+=30+nm.length+f.size}
 let cs=0;cen.forEach(x=>cs+=x.byteLength);const E=new DataView(new ArrayBuffer(22));E.setUint32(0,0x06054b50,true);E.setUint16(8,files.length,true);E.setUint16(10,files.length,true);E.setUint32(12,cs,true);E.setUint32(16,off,true);
 return new Blob([...out,...cen,E],{type:'application/zip'})}
async function exStGo(k){if(exStB||exB)return;const S=exStK(),M=$('#exStM'),R=$('#exStR');if(!S){exStUi();return}
 exStB=1;R.querySelectorAll('button').forEach(b=>b.disabled=true);$('#exStO').hidden=true;const say=x=>{M.textContent='מכין את הכלים… '+Math.round(x*100)+'%'};say(0);
 try{try{await BE.ready}catch{}if(!BE.C||!BE.n)throw Object.assign(Error('stems'),{ui:'לא הצלחתי לקרוא את הכלים מהמכשיר. נגן את השיר פעם אחת ונסה שוב'});
  const L=k==='*'?S:[k],ch=(BE.C-(BE.og?2:0))>=S.length*2?2:1;if((L.length*ch+2)*BE.n*2>3.5e9||BE.n/BE.R>1200)throw Object.assign(Error('long'),{ui:'השיר ארוך מדי לשמירה של כל כלי בנפרד'});
  const G=await exStGain(S,say),files=[],base=exStBase(),I=L.map(x=>S.indexOf(x));if(k==='*'&&G.O)I.push(-1);
  for(let j=0;j<I.length;j++){const i=I[j],w=await exStWav(S,i,G,say,.3+.7*j/I.length,.3+.7*(j+1)/I.length);w.name=base+' - '+(i<0?(exEn()?'Rest of the sound':'שאר הצליל'):exStNm(S[i])).replace(/[^\p{L}\p{N} _-]+/gu,'')+'.wav';files.push(w)}
  const b=k==='*'?exZip(files):new Blob(files[0].parts,{type:'audio/wav'}),nm=k==='*'?base+' - '+(exEn()?'instruments':'כלים')+'.zip':files[0].name;
  if(exStU)URL.revokeObjectURL(exStU);exStU=URL.createObjectURL(b);const A=$('#exStL');A.href=exStU;A.download=nm;A.textContent=k==='*'?'שמור את קובץ ה-ZIP':'שמור את הקובץ';
  const Sh=$('#exStS');Sh._f=new File([b],nm,{type:b.type});Sh.hidden=!(navigator.canShare&&(()=>{try{return navigator.canShare({files:[Sh._f]})}catch{return false}})());$('#exStO').hidden=false;
  M.textContent=(k==='*'?'קובץ ה-ZIP מוכן. ':'הקובץ מוכן. ')+(b.size/1048576).toFixed(1)+'MB';try{$('#exStO').scrollIntoView({block:'nearest',behavior:'smooth'})}catch{}}
 catch(e){console.warn('exSt',e);M.textContent=e&&e.ui||'לא הצלחתי לשמור את הכלים. נסה שוב'}finally{exStB=0;R.querySelectorAll('button').forEach(b=>b.disabled=false)}}
(()=>{const R=$('#exStR');if(!R)return;R.addEventListener('click',e=>{const b=e.target.closest('[data-exst]');if(b)exStGo(b.dataset.exst)});
 $('#exStS').onclick=async()=>{const f=$('#exStS')._f;if(!f)return;try{await navigator.share({files:[f],title:f.name})}catch{}};
 try{if(localStorage.getItem('hk.test')==='1'){window.__exZip=exZip;window.__crc=u=>(crcUp(0xFFFFFFFF,u)^0xFFFFFFFF)>>>0}}catch{}})();

/* ---------- "שמור כקובץ MIDI" (spec: export, so the player's material isn't locked in): the backing band as a Standard MIDI File, format 1.
   One track per instrument that isn't muted (same mix rule as the WAV), GM programs, drums on channel 10, tempo with the chosen speed, the meter, the key,
   section names as markers and chord names as text at each change. The vocal line is never included. Nothing is saved; no new storage key ---------- */
let exMU='';
function midiMake(cnt,met){const b=P.b,PPQ=480,sp=bps(),M=b.M,ci=cnt?b.CN:0,cs=b.CS,off=ci*cs,TK=q=>Math.max(0,Math.round(q*PPQ));
 const vlq=n=>{const o=[n&127];while(n>>=7)o.unshift((n&127)|128);return o},enc=s=>[...new TextEncoder().encode(String(s||''))],meta=(ty,d)=>[255,ty,...vlq(d.length),...d];
 const track=evs=>{evs.sort((a,b)=>a.t-b.t||a.o-b.o);let t=0,out=[];for(const e of evs){out.push(...vlq(Math.max(0,e.t-t)),...e.d);t=Math.max(t,e.t)}out.push(0,255,47,0);return[77,84,114,107,(out.length>>>24)&255,(out.length>>16)&255,(out.length>>8)&255,out.length&255,...out]};
 const sf=(()=>{const r=b.km?(b.kr+3)%12:b.kr,S={0:0,7:1,2:2,9:3,4:4,11:5,6:6,1:-5,8:-4,3:-3,10:-2,5:-1};let v=S[r];if(v===6&&b.fl)v=-6;return v})();
 const us=Math.round(6e7/(qpm(P.song)*P.speed)),TS={'4/4':[4,2,24],'3/4':[3,2,24],'6/8':[6,3,36]}[M]||[4,2,24];
 const t0=[{t:0,o:0,d:meta(3,enc(P.song.title||'Music in Style'))},{t:0,o:1,d:meta(81,[(us>>16)&255,(us>>8)&255,us&255])},{t:0,o:2,d:meta(88,[TS[0],TS[1],TS[2],8])},{t:0,o:3,d:meta(89,[sf&255,b.km?1:0])}];
 let pc='',ps=null;b.bars.forEach(B=>{const L=b.lines[B.line],at=TK(off+B.at);if(L&&L.sec&&L.sec!==ps&&L.b0!=null){t0.push({t:at,o:4,d:meta(6,enc(L.sec))})}ps=L?L.sec:ps;if(!B.t)return;const n=B.rn||B.name||nm(B.t,0,b.fl);if(n&&n!==pc){t0.push({t:at,o:5,d:meta(1,enc(n))});pc=n}});
 const DR={k:36,s:38,r:37,h:42,c:49},PG={guitar:gtrKind()==='nylon'?24:25,piano:0,bass:33,strings:48},CH={guitar:0,piano:1,bass:2,strings:3,drums:9,click:9},NMS={guitar:'גיטרה',piano:'פסנתר',bass:'בס',strings:'כלי קשת',drums:'תופים',click:'מטרונום'};
 const keys=['guitar','piano','bass','strings','drums'].filter(k=>eff(k)>=.01);if(met||ci)keys.push('click');
 const E=rEvents(rTimes()).filter(e=>e.s!=='vocals');const tracks=[];let last=TK(off+rTotal());
 for(const k of keys){const ch=CH[k],vol=k==='click'?Math.round(Math.min(1,clickV||.7)*127):Math.round(Math.min(1,eff(k))*127),pn=Math.max(0,Math.min(127,64+Math.round(panOf(k)*63)));
  const ev=[{t:0,o:0,d:meta(3,enc(exEn()?({guitar:'Guitar',piano:'Piano',bass:'Bass',strings:'Strings',drums:'Drums',click:'Click'})[k]:NMS[k]))}];
  if(k!=='click'){if(PG[k]!=null)ev.push({t:0,o:1,d:[192|ch,PG[k]]});ev.push({t:0,o:2,d:[176|ch,7,vol]},{t:0,o:3,d:[176|ch,10,pn]})}
  const notes=[];const src=k==='click'?(met?E.filter(e=>e.s==='click'):[]):E.filter(e=>e.s===k);
  if(k==='click')for(let i=0;i<ci;i++)notes.push({t:TK(i*cs),p:i?77:76,v:i?80:110,d:TK(.1)});
  for(const e of src){const p=k==='drums'?DR[e.x]:k==='click'?(e.x==='C'?76:77):e.m;if(p==null||p<0||p>127)continue;const t=TK(off+e.b+(e.o||0)*sp);
   const d=k==='drums'||k==='click'?TK(.1):TK(e.d||(k==='guitar'?2:1));notes.push({t,p,v:Math.max(1,Math.min(127,Math.round((e.v||.5)*(k==='drums'?120:k==='strings'?260:k==='piano'?190:k==='click'?200:140)))),d:Math.max(30,d)})}
  notes.sort((a,b)=>a.t-b.t);const lastOn={};for(const n of notes){const q=lastOn[n.p];if(q&&q.t+q.d>n.t)q.d=Math.max(1,n.t-q.t-1);lastOn[n.p]=n}
  for(const n of notes){ev.push({t:n.t,o:10,d:[144|ch,n.p,n.v]},{t:n.t+n.d,o:5,d:[128|ch,n.p,0]});last=Math.max(last,n.t+n.d)}
  if(notes.length||k!=='click')tracks.push(track(ev))}
 t0.push({t:last,o:9,d:meta(1,enc(''))});
 const all=[track(t0),...tracks],hd=[77,84,104,100,0,0,0,6,0,1,0,all.length,(PPQ>>8)&255,PPQ&255];return{blob:new Blob([new Uint8Array([...hd,...all.flat()])],{type:'audio/midi'}),n:tracks.length}}
function exMidi(){const R=$('#exR');if(!P.b||!P.b.bars.length){toast('אין עדיין אקורדים לנגן');return}
 try{const{blob,n}=midiMake($('#exC').checked,$('#exM').checked);if(!n){R.textContent='כל הכלים מושתקים. הפעל לפחות כלי אחד במיקסר';return}
  if(exMU)URL.revokeObjectURL(exMU);exMU=URL.createObjectURL(blob);const nm=((P.song.title||'song').replace(/[^\p{L}\p{N} _-]+/gu,'').trim().slice(0,40)||'song')+' - MIDI '+chN(P.b.key).replace(/[^\w#-]/g,'')+(P.speed!==1?' '+Math.round(P.speed*100):'')+'.mid';
  const L=$('#exML');L.href=exMU;L.download=nm;$('#exMo').hidden=false;$('#exO').hidden=true;$('#exG').hidden=false;R.textContent='קובץ ה-MIDI נוצר. אם ההורדה לא התחילה, לחץ על "שמור את קובץ ה-MIDI"';L.click()}
 catch(e){R.textContent='לא הצלחתי ליצור את קובץ ה-MIDI'}}
$('#exMi').onclick=exMidi;
/* ---------- "להקה מרחוק" (spec concept): each band member records their part over the backing band, in their own time. The take plays in the song instead of that instrument, and goes to bandmates as a WAV file (with the song, key and speed inside).
   hk.tk = {songId:[{id,n,k:stem,key,tr,sp,v,on,o:ms,own,len,sr}]}; the samples (mono Int16) are in IndexedDB "hk-rec" under "tk:"+id ---------- */
const TK=load('tk',{}),TKB={},TKG={};let tkR=null,tkK='',tkSid=null,tkSrc=[],tkSig='',tkAS='';
const tkL=()=>(P.song&&TK[P.song.id])||[];
const tkKeep=()=>{for(const s in TK)if(!TK[s].length)delete TK[s];save('tk',TK)};
const tkN=k=>(STEMS.find(x=>x[0]===k)||[0,k])[1];
const tkMatch=t=>t.key===P.b.key&&Math.abs((t.sp||1)-P.speed)<.001;
const tkAct=()=>{const o=orig();return tkL().filter(t=>t.on&&TKB[t.id]&&tkMatch(t)&&!!t.org===o)};
/* 31.12: "להקה מרחוק" גם עם השיר המקורי. עד עכשיו "התחל הקלטה" כיבה את השיר המקורי ועבר ללהקת הליווי, ולכן אי אפשר היה להקליט את עצמך
   מנגן עם ההקלטה האמיתית ולשמוע אחר כך איך זה יצא. עכשיו, כשהשיר המקורי פועל, ההקלטה מתחילה מהמקום שבו השיר עומד (אחרי הספירה, אם יש),
   והמקום שלה בהקלטה נמדד לפי השעון של הצליל (t.at, בשניות של ההקלטה, כולל השהיית הרמקול, המיקרופון ושינוי הסולם). בהשמעה היא מתנגנת יחד
   עם השיר המקורי ונצמדת אליו בכל קפיצה, לולאה, סמן או השהיה (tkOg). בשיר שהופרד לכלים, הכלי שהוקלט מושתק בהקלטה ובהשמעה, כמו בלהקה.
   הקלטה שנעשתה עם השיר המקורי מתנגנת רק איתו, והקלטה שנעשתה עם להקת הליווי רק עם הלהקה. נשמר בתוך hk.tk (שדות org ו-at), בלי מפתח חדש */
const tkOS={};
function tkOg(){const on=!!(ac&&P.on&&!P.rc&&!syn&&orig()),A=on?tkAct():[],ids=new Set(A.map(t=>t.id));
 for(const id in tkOS)if(id!=='n'&&!ids.has(id)){try{tkOS[id].s.stop()}catch{}delete tkOS[id]}if(!A.length)return;
 const sp=Math.max(.1,P.speed||1),now=ac.currentTime;let pl=0;try{pl=psLat()||0}catch{}const rt=(el.currentTime||0)-pl*sp;
 for(const t of A){const B=TKB[t.id],x=(rt-(t.at||0))/sp+(t.o||0)/1000,S=tkOS[t.id];
  if(S){if(S.sp===sp&&Math.abs(S.off+(now-S.T)-x)<.045)continue;try{S.s.stop(now+.012);S.g.gain.setTargetAtTime(0,now,.003)}catch{}delete tkOS[t.id]}
  const st=now+.03;let at=st,o=x+.03;if(o>=B.duration-.05)continue;if(o<0){at=st-o;o=0}if(at-now>.6)continue;
  const s=ac.createBufferSource(),g=ac.createGain();s.buffer=B;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(1,at+.008);s.connect(g).connect(tkOut(t));live.add(s);s.onended=()=>live.delete(s);s.start(at,o);tkOS[t.id]={s,g,T:st,off:x+.03,sp};tkOS.n=(tkOS.n||0)+1}}
const tkBuf=X=>{const B=new AudioBuffer({length:Math.max(1,X.d.length),sampleRate:X.sr,numberOfChannels:1}),c=B.getChannelData(0),d=X.d;for(let i=0;i<d.length;i++)c[i]=d[i]/32768;return B};
const tkVol=t=>{const so=STEMS.some(([x])=>mix[x].s);return so&&!mix[t.k]?.s?0:(t.v??.9)**1.5*1.3};
const tkOut=t=>{let g=TKG[t.id];if(!g||g.context!==ac){g=TKG[t.id]=ac.createGain();g.connect(master)}g.gain.setTargetAtTime(tkVol(t),ac.currentTime,.01);return g};
const tkStop=w=>{for(const s of tkSrc)try{s.stop(w)}catch{}tkSrc=[]};
window.hkTkInfo=()=>({rec:!!(tkR&&tkR.go),ch:tkR?tkR.ch.length:0,pk:tkR?+tkR.pk.toFixed(3):0,src:tkSrc.length,loaded:Object.keys(TKB).length,key:P.b.key,speed:P.speed,org:!!(tkR&&tkR.org),an:tkR?tkR.an.length:0,act:tkAct().length,os:tkOS.n||0,og:Object.keys(tkOS).filter(k=>k!=='n').map(k=>{const S=tkOS[k],t=tkL().find(x=>x.id===k);let pl=0;try{pl=psLat()||0}catch{}return{cur:+(S.off+(ac.currentTime-S.T)).toFixed(3),exp:t?+(((el.currentTime-pl*(P.speed||1))-(t.at||0))/(P.speed||1)+(t.o||0)/1000).toFixed(3):null}})});
window.hkTk=k=>!!(tkR&&tkR.go&&tkR.k===k)||tkAct().some(t=>t.k===k);
async function tkLoad(id){for(const t of TK[id]||[])if(!TKB[t.id])try{const X=await idb('readonly',s=>s.get('tk:'+t.id));if(X&&X.d)TKB[t.id]=tkBuf(X)}catch{}tkSig='';tkUi()}
/* the takes follow the band's clock: rescheduled whenever play, seek, a loop round or the speed moves the clock */
function tkTick(){if(!ac)return;if(tkR&&tkR.go&&tkR.org&&P.on&&!P.rc&&tkR.an.length<4e4)tkR.an.push([ac.currentTime,el.currentTime]);tkOg();if(!P.on||orig()){if(tkSrc.length)tkStop(ac.currentTime);tkK='';return}const A=tkAct();if(!A.length){if(tkSrc.length)tkStop(ac.currentTime);tkK='';return}
 const key=P.t0+'|'+P.beat0+'|'+P.speed+'|'+A.map(t=>t.id+':'+(t.o||0)).join();if(key===tkK)return;tkK=key;const now=ac.currentTime,when=Math.max(P.t0,now+.03),sp=bps(),end=P.t0+(limit()-P.beat0)/sp+.05;tkStop(when);
 for(const t of A){const B=TKB[t.id];let off=(when-P.t0)+P.beat0/sp+(t.o||0)/1000,at=when;if(off<0){at=when-off;off=0}if(off>=B.duration||at>=end)continue;const s=ac.createBufferSource();s.buffer=B;s.connect(tkOut(t));live.add(s);s.onended=()=>live.delete(s);s.start(at,off);try{s.stop(end)}catch{}tkSrc.push(s)}}
setInterval(tkTick,30);
async function tkStart(){if(tkR)return;if(!P.b||!P.b.bars.length){toast('אין עדיין אקורדים לנגן');return}if(lw||(typeof rh!=='undefined'&&rh)){toast('סיים קודם את החזרה או את "הלהקה מקשיבה לי"');return}
 if(!navigator.mediaDevices?.getUserMedia||!window.AudioBuffer){toast('ההקלטה לא זמינה בדפדפן הזה');return}
 let st;try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){toast(e&&e.name==='NotFoundError'?'לא נמצא מיקרופון במכשיר':'אין גישה למיקרופון. אפשר לאשר אותה בהגדרות הדפדפן');return}
 audio();const og=orig();
 if(!og&&!sReady){toast('טוען את להקת הליווי… 0%');await Promise.race([sload(),new Promise(r=>setTimeout(r,15000))]);sReady=true;$('#toast').hidden=true}
 const N=4096,src=ac.createMediaStreamSource(st),pr=ac.createScriptProcessor(N,1,1),z=ac.createGain();z.gain.value=0;src.connect(pr);pr.connect(z).connect(ac.destination);
 let il=0;try{il=+st.getAudioTracks()[0].getSettings().latency||0}catch{}
 const R=tkR={k:$('#tkI').value||'guitar',st,src,pr,z,ch:[],go:false,pk:0,lv:0,il,N,org:og?1:0,an:[]};
 pr.onaudioprocess=e=>{if(tkR!==R||!R.go)return;const d=e.inputBuffer.getChannelData(0);let m=0;for(let i=0;i<d.length;i+=2){const a=Math.abs(d[i]);if(a>m)m=a}R.lv=m;if(m>R.pk)R.pk=m;R.ch.push([e.playbackTime-2*N/ac.sampleRate,new Float32Array(d)])};
 if($('#tkD').open)$('#tkD').close();if(!$('#more').hidden)act.bM();if(P.mode==='c'){location.hash='#song-b-'+encodeURIComponent(P.song.id);await new Promise(r=>setTimeout(r,400))}if(P.on)pause();P.loop=null;P.wait=false;P.held=false;if(og){if(el.duration&&el.currentTime>el.duration-3)el.currentTime=0;try{R.pl=psLat()||0}catch{R.pl=0}R.t0=ac.currentTime;R.sp=P.speed;R.key=P.b.key;R.tr=P.tr;R.go=true;gains();mixUi();play();if(!P.on&&!P.rc){tkFin(false);return}tkSig='';tkUi();say('ההקלטה מתחילה עם השיר המקורי');return}
 P.beat0=0;R.go=true;gains();mixUi();play();
 if(!P.on){tkFin(false);return}R.t0=P.t0;R.sp=P.speed;R.key=P.b.key;R.tr=P.tr;R.end=P.t0+P.b.total/bps();tkSig='';tkUi();say('ההקלטה מתחילה עם השיר')}
function tkFin(keepIt=true){const R=tkR;if(!R)return;tkR=null;R.go=false;try{R.pr.onaudioprocess=null;R.pr.disconnect();R.src.disconnect();R.z.disconnect()}catch{}R.st.getTracks().forEach(t=>t.stop());gains();mixUi();tkSig='';
 if(!keepIt||R.t0==null)return tkUi();
 const sr=ac.sampleRate,lat=(ac.outputLatency||0)+(ac.baseLatency||0)+(PF.lat||0)/1000+(R.il||0)+(R.org?R.pl||0:0),start=R.t0+lat,last=R.ch.length?R.ch[R.ch.length-1][0]+R.N/sr:0,len=Math.min(Math.floor((last-start)*sr),sr*900);
 if(!(len>sr*1.5)){toast('ההקלטה קצרה מדי. נגן לפחות כמה תיבות');return tkUi()}
 if(R.pk<.01){toast('לא שמעתי כלום במיקרופון. בדוק שהוא מחובר ונסה שוב');return tkUi()}
 let at=0;if(R.org){const sp=R.sp||1,A=R.an,v=[];for(let i=1;i<A.length;i++){const da=A[i][0]-A[i-1][0],de=A[i][1]-A[i-1][1];if(da>.001&&Math.abs(de-da*sp)<.2*da*sp+.004)v.push(A[i][1]-(A[i][0]-R.t0)*sp)}
  if(v.length<10){toast('ההקלטה קצרה מדי. נגן לפחות כמה תיבות');return tkUi()}v.sort((a,b)=>a-b);at=+v[v.length>>1].toFixed(4)}
 const d=new Int16Array(len);for(const[t,c]of R.ch){const o=Math.round((t-start)*sr);for(let i=0;i<c.length;i++){const j=o+i;if(j>=0&&j<len)d[j]=Math.max(-32768,Math.min(32767,c[i]*32767))}}
 const id=P.song.id,L=TK[id]||(TK[id]=[]),old=L.findIndex(t=>t.own&&t.k===R.k&&!!t.org===!!R.org),t={id:'t'+Date.now().toString(36),n:'ההקלטה שלי',k:R.k,key:R.key,tr:R.tr,sp:R.sp,v:.9,on:true,o:0,own:1,len:Math.round(len/sr),sr};if(R.org){t.org=1;t.at=at}
 if(old>=0){const o=L[old];L.splice(old,1);delete TKB[o.id];idb('readwrite',s=>s.delete('tk:'+o.id)).catch(()=>{})}
 idb('readwrite',s=>s.put({sr,d},'tk:'+t.id)).then(()=>{L.unshift(t);TKB[t.id]=tkBuf({sr,d});tkKeep();tkSig='';tkUi();gains();mixUi();toast(t.org?'ההקלטה נשמרה ותתנגן יחד עם השיר המקורי':'ההקלטה נשמרה ותתנגן במקום '+tkN(t.k))},()=>toast('לא הצלחתי לשמור את ההקלטה. אולי אין מספיק מקום במכשיר'))}
/* WAV with a small "hkTk" chunk: which song, key, speed and instrument, so a bandmate's site puts it in the right place */
const tkWav=(t,X)=>{const m=new TextEncoder().encode(JSON.stringify({app:'Music in Style',song:P.song.id,title:P.song.title||'',n:t.n,k:t.k,key:t.key,tr:t.tr,sp:t.sp,o:t.o||0,...(t.org?{org:1,at:t.at||0}:{})})),ml=m.length+(m.length&1),d=X.d,hl=52+ml,h=new DataView(new ArrayBuffer(hl)),w=(o,s)=>[...s].forEach((c,i)=>h.setUint8(o+i,c.charCodeAt(0)));
 w(0,'RIFF');h.setUint32(4,hl-8+d.byteLength,true);w(8,'WAVEfmt ');h.setUint32(16,16,true);h.setUint16(20,1,true);h.setUint16(22,1,true);h.setUint32(24,X.sr,true);h.setUint32(28,X.sr*2,true);h.setUint16(32,2,true);h.setUint16(34,16,true);w(36,'hkTk');h.setUint32(40,m.length,true);m.forEach((b,i)=>h.setUint8(44+i,b));w(44+ml,'data');h.setUint32(48+ml,d.byteLength,true);return new Blob([h,d],{type:'audio/wav'})};
const tkMeta=buf=>{try{const v=new DataView(buf),s=(o,n)=>String.fromCharCode(...new Uint8Array(buf,o,n));if(buf.byteLength<12||s(0,4)!=='RIFF'||s(8,4)!=='WAVE')return null;let o=12;while(o+8<=buf.byteLength){const id=s(o,4),n=v.getUint32(o+4,true);if(id==='hkTk')return JSON.parse(new TextDecoder().decode(new Uint8Array(buf,o+8,n)));o+=8+n+(n&1)}}catch{}return null};
async function tkImport(f){if(!f)return;if(f.size>200*1048576){toast('הקובץ גדול מדי');return}audio();let buf,B;try{buf=await f.arrayBuffer();B=await ac.decodeAudioData(buf.slice(0))}catch{toast('לא הצלחתי לפתוח את הקובץ. נסה קובץ WAV או MP3');return}
 const M=tkMeta(buf)||{},n=B.length,sr=B.sampleRate,d=new Int16Array(Math.min(n,sr*900)),C=B.numberOfChannels,X=[...Array(C)].map((_,c)=>B.getChannelData(c));for(let i=0;i<d.length;i++){let v=0;for(let c=0;c<C;c++)v+=X[c][i];d[i]=Math.max(-32768,Math.min(32767,v/C*32767))}
 const id=P.song.id,k=STEMS.some(([x])=>x===M.k)?M.k:$('#tkI').value||'guitar',nm=(f.name||'').replace(/\.[^.]+$/,'').trim().slice(0,40)||'הקלטה של חבר',t={id:'t'+Date.now().toString(36),n:nm,k,key:M.key||P.b.key,tr:typeof M.tr==='number'?M.tr:P.tr,sp:+M.sp||P.speed,v:.9,on:true,o:Math.max(-500,Math.min(500,+M.o||0)),own:0,len:Math.round(d.length/sr),sr};if(M.org){t.org=1;t.at=Math.max(-30,Math.min(3600,+M.at||0))}
 try{await idb('readwrite',s=>s.put({sr,d},'tk:'+t.id))}catch{toast('לא הצלחתי לשמור את ההקלטה. אולי אין מספיק מקום במכשיר');return}
 (TK[id]||(TK[id]=[])).push(t);TKB[t.id]=tkBuf({sr,d});tkKeep();tkSig='';tkUi();tkList();gains();mixUi();
 toast(M.song&&M.song!==id?'ההקלטה נוספה, אבל היא הוקלטה לשיר אחר: '+(M.title||M.song):'ההקלטה נוספה ותתנגן במקום '+tkN(k))}
async function tkSend(t){let X;try{X=await idb('readonly',s=>s.get('tk:'+t.id))}catch{}if(!X){toast('ההקלטה לא נמצאה במכשיר');return}const b=tkWav(t,X),nm=((P.song.title||'song').replace(/[^\p{L}\p{N} _-]+/gu,'').trim().slice(0,40)||'song')+' - '+(exEn()?({vocals:'vocals',guitar:'guitar',piano:'piano',bass:'bass',drums:'drums',strings:'strings'}[t.k]||t.k):tkN(t.k))+' '+String(t.key).replace(/[^\w#-]/g,'')+((t.sp||1)!==1?' '+Math.round(t.sp*100):'')+'.wav',f=new File([b],nm,{type:'audio/wav'});
 try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:nm});return}}catch(er){if(er&&er.name==='AbortError')return}
 const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=nm;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);toast('הקובץ נשמר. שלח אותו לחברי הלהקה')}
const tkDel=t=>{const L=TK[P.song.id]||[],i=L.indexOf(t);if(i<0)return;L.splice(i,1);delete TKB[t.id];idb('readwrite',s=>s.delete('tk:'+t.id)).catch(()=>{});tkKeep();tkK='';tkSig='';tkUi();tkList();gains();mixUi()};
const tkFit=t=>{if(P.on)pause();let tr=t.tr||0;if(build(P.song,tr,P.lv).key!==t.key)for(let d=-6;d<6;d++)if(build(P.song,d,P.lv).key===t.key){tr=d;break}P.tr=tr;rebuild();speed(t.sp||1);keep();tkSig='';tkUi();gains();mixUi()};
const tkNm=t=>t.own&&t.n==='ההקלטה שלי'&&exEn()?'My take':t.n;
const tkKS=t=>{const k=chN(t.key);return'סולם '+k+' · מהירות '+Math.round((t.sp||1)*100)+'%'};
function tkOpen(){if(!P.b||!P.b.bars.length){toast('אין עדיין אקורדים לנגן');return}if(P.on&&!tkR)pause();const I=$('#tkI'),my={guitar:'guitar',piano:'piano',bass:'bass',drums:'drums',vocals:'vocals',voice:'vocals',uke:'guitar'}[PF.inst]||'guitar';if(!I.dataset.set){I.value=my;I.dataset.set=1}
 $("#tkSt").textContent='';if(!tkMR)$('#tkMs').textContent='';const og=orig();$('#tkX').textContent=(exEn()?'In ':'בסולם ')+chN(P.b.key)+(exEn()?', speed ':', במהירות ')+Math.round(P.speed*100)+'%'+(og?(exEn()?', with the original song':', עם השיר המקורי'):'');{const a=$('#tkOg'),b=$('#tkBd');if(a)a.hidden=!og;if(b)b.hidden=og}tkList();$('#tkD').showModal()}
function tkList(){const L=tkL(),E=$('#tkL');if(!E)return;E.innerHTML=L.length?`<h4>ההקלטות בשיר הזה</h4>`+L.map((t,i)=>`<div class="tkI" data-ti="${i}"><div class="tkT"><b><bdi>${esc(tkNm(t))}</bdi></b><span class="small"><span>${tkKS(t)}</span>${t.org?' · <span>עם השיר המקורי</span>':''} · <span class="ltr">${Math.floor(t.len/60)}:${String(t.len%60).padStart(2,'0')}</span></span></div><label class="tkF"><span>מתנגנת במקום</span><select data-tk-k aria-label="מתנגנת במקום">${STEMS.map(([k,n])=>`<option value="${k}"${k===t.k?' selected':''}>${n}</option>`).join('')}</select></label><label class="tkF"><span>סנכרון</span><input type="range" min="-300" max="300" step="5" value="${t.o||0}" data-tk-o aria-label="סנכרון: ${esc(t.n)}" aria-valuetext="${t.o||0} אלפיות שנייה"><output>${t.o||0} אלפיות שנייה</output></label><div class="row"><button class="btn" type="button" data-tk-send>שלח לחברי הלהקה</button><button class="btn" type="button" data-tk-del>מחק</button></div></div>`).join(''):'<p class="small">עוד אין הקלטות בשיר הזה.</p>'}
/* the strip under the mixer: one row per take, with its volume and on/off, and the recording state */
function tkUi(){const S=$('#tkS');if(!S||!window.hkTk)return;if(P.song&&tkSid!==P.song.id){tkSid=P.song.id;tkK='';tkLoad(tkSid)}
 const L=tkL(),A=tkAct().map(t=>t.k).sort().join()+(tkR&&tkR.go?'R'+tkR.k:'');if(A!==tkAS){tkAS=A;gains();mixUi()}
 const sig=JSON.stringify([P.song?.id,P.b?.key,P.speed,!!(tkR&&tkR.go),orig(),L.map(t=>[t.id,t.n,t.k,t.on,!!TKB[t.id]])]);
 if(sig!==tkSig){tkSig=sig;const rec=tkR&&tkR.go,Pp=$('#tkP');Pp.hidden=!rec;Pp.innerHTML=rec?`<div class="tkRec" role="status"><span class="tkDot" aria-hidden="true"></span><span>מקליט:</span> <span>${tkN(tkR.k)}</span><span class="ltr" data-tk-time>0:00</span><button class="btn" type="button" data-tk-stop>עצור הקלטה</button></div><div class="tkLv" aria-hidden="true"><i></i></div>`:'';S.hidden=!L.length;if(!S.hidden){S.innerHTML=`<div class="tkH"><b>להקה מרחוק</b><button class="lk small" type="button" data-tk-open>הקלטות</button></div>`+L.map((t,i)=>{const km=tkMatch(t),wo=!!t.org!==orig(),ok=km&&!wo,act=t.on&&ok&&TKB[t.id];return`<div class="tkRw${act?'':' off'}" data-ti="${i}"><div class="n"><b><bdi>${esc(tkNm(t))}</bdi></b><span>${!TKB[t.id]?'טוען…':!t.on?'כבויה':ok?(t.org?'מתנגנת עם השיר המקורי':'במקום '+tkN(t.k)):km&&wo?(t.org?'מתנגנת רק עם השיר המקורי':'מתנגנת רק עם להקת הליווי'):'לא מתנגנת כרגע'}</span></div><input type="range" min="0" max="1" step=".01" value="${t.v??.9}" data-tk-v aria-label="עוצמת ${esc(t.n)}"><button class="btn" type="button" data-tk-on aria-pressed="${!t.on}">${t.on?'כבה':'הדלק'}</button>${t.on&&!km?`<p class="tkW"><span>ההקלטה נעשתה ב${tkKS(t)}.</span> <button class="lk" type="button" data-tk-fit>עבור אליהם</button></p>`:''}</div>`}).join('')}}
 if(tkR&&tkR.go){const Pp=$('#tkP'),tm=$('[data-tk-time]',Pp),s=Math.max(0,Math.floor(ac.currentTime-tkR.t0));if(tm)tm.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');const lv=$('.tkLv i',Pp);if(lv)lv.style.width=Math.min(100,Math.round(Math.sqrt(tkR.lv)*100))+'%'}}
setInterval(()=>{if(tkR&&tkR.go&&tkR.t0!=null&&!P.on&&!(tkR.org&&P.rc))tkFin();if(!$('#song').hidden||tkR)tkUi()},200);
const tkT=e=>{const r=e.target.closest('[data-ti]');return r?tkL()[+r.dataset.ti]:null};
$('#tkP').onclick=e=>{if(e.target.closest('[data-tk-stop]')){if(P.on)pause();else tkFin()}};
$('#tkS').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-tk-open'))return tkOpen();const t=tkT(e);if(!t)return;if(b.hasAttribute('data-tk-on')){t.on=!t.on;tkKeep();tkK='';tkSig='';tkUi();say(t.on?'ההקלטה פועלת':'ההקלטה כבויה')}else if(b.hasAttribute('data-tk-fit'))tkFit(t)};
$('#tkS').oninput=e=>{const t=tkT(e);if(!t||!e.target.matches('[data-tk-v]'))return;t.v=+e.target.value;if(TKG[t.id]&&ac)TKG[t.id].gain.setTargetAtTime(tkVol(t),ac.currentTime,.01)};
$('#tkS').onchange=e=>{if(e.target.matches('[data-tk-v]'))tkKeep()};
/* 31.12: "בדוק את המיקרופון" בחלון "להקה מרחוק", לבקשת הבעלים לבדוק את המיקרופון בטלפון בלחיצה אחת, בלי לעבור לבד את כל השלבים של הקלטה.
   הכפתור מבקש גישה למיקרופון, מקליט 3 שניות עם מד עוצמה, משמיע מיד את מה שהוקלט, וכותב במילים פשוטות אם המיקרופון עובד, שקט מדי, חזק מדי,
   חסום או לא קיים, ומה לעשות. שום דבר לא נשמר, בלי מפתח חדש */
let tkMR=0;
async function tkMic(){const S=$('#tkMs'),B=$('#tkMc'),L=$('#tkMl'),say2=t=>{S.textContent=t};if(tkMR||tkR)return;
 if(!navigator.mediaDevices?.getUserMedia||!window.AudioBuffer){say2('הדפדפן הזה לא נותן גישה למיקרופון. נסה בספארי או בכרום');return}
 tkMR=1;B.disabled=true;say2('מבקש גישה למיקרופון. אם הטלפון שואל, לחץ "אפשר"');let st=null;
 try{try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}
  catch(e){say2(e&&e.name==='NotFoundError'?'לא נמצא מיקרופון במכשיר. חבר אוזניות עם מיקרופון ונסה שוב':'אין גישה למיקרופון. בהגדרות של הטלפון, בחר באפליקציה או בדפדפן ואפשר "מיקרופון", ואז לחץ כאן שוב');return}
  audio();if(ac.state!=='running')try{await ac.resume()}catch{}
  const N=2048,src=ac.createMediaStreamSource(st),pr=ac.createScriptProcessor(N,1,1),z=ac.createGain(),ch=[],sec=3;z.gain.value=0;src.connect(pr);pr.connect(z).connect(ac.destination);
  let pk=0,ss=0,n=0,lv=0;pr.onaudioprocess=e=>{const d=new Float32Array(e.inputBuffer.getChannelData(0));ch.push(d);let m=0;for(let i=0;i<d.length;i++){const a=Math.abs(d[i]);if(a>m)m=a;ss+=d[i]*d[i]}n+=d.length;lv=m;if(m>pk)pk=m};
  L.hidden=false;const I=$('i',L),t0=performance.now();say2('מקליט 3 שניות. נגן משהו או דבר');
  await new Promise(r=>{const f=()=>{const el2=(performance.now()-t0)/1000;I.style.width=Math.min(100,Math.round(Math.sqrt(lv)*100))+'%';if(el2>=sec)return r();requestAnimationFrame(f)};f()});
  pr.onaudioprocess=null;try{pr.disconnect();src.disconnect();z.disconnect()}catch{}st.getTracks().forEach(t=>t.stop());st=null;I.style.width='0%';L.hidden=true;
  const rms=n?Math.sqrt(ss/n):0;
  if(pk<.003||!ch.length){say2('לא שמעתי כלום. בדוק שהמיקרופון לא מכוסה ושאין השתקה, ונסה שוב');return}
  const len=ch.reduce((a,c)=>a+c.length,0),buf=ac.createBuffer(1,len,ac.sampleRate),o=buf.getChannelData(0);let k=0;for(const c of ch){o.set(c,k);k+=c.length}
  const g=ac.createGain(),bs=ac.createBufferSource();g.gain.value=Math.min(4,.5/Math.max(pk,.05));bs.buffer=buf;bs.connect(g).connect(ac.destination);say2('משמיע את מה שהוקלט…');
  await new Promise(r=>{bs.onended=r;bs.start();setTimeout(r,(sec+1)*1000)});
  say2(pk>.97?'המיקרופון עובד, אבל הצליל חזק מדי ונשמע מעוות. התרחק מעט מהמיקרופון או נגן חלש יותר':rms<.004?'המיקרופון עובד, אבל הצליל שקט מאוד. התקרב למיקרופון או נגן חזק יותר':'המיקרופון עובד. שמעת את עצמך? אפשר להתחיל להקליט. כדאי עם אוזניות')}
 catch(e){say2('בדיקת המיקרופון לא הצליחה. נסה שוב')}
 finally{if(st)st.getTracks().forEach(t=>t.stop());tkMR=0;B.disabled=false;L.hidden=true}}
$('#tkMc').onclick=tkMic;
act.bTk=tkOpen;$('#tkG').onclick=tkStart;$('#tkQ').onclick=()=>$('#tkD').close();$('#tkFi').onchange=e=>{const f=e.target.files[0];e.target.value='';tkImport(f)};
$('#tkL').onclick=e=>{const b=e.target.closest('button'),t=b&&tkT(e);if(!t)return;if(b.hasAttribute('data-tk-send'))tkSend(t);else if(b.hasAttribute('data-tk-del')){if(b.dataset.sure){tkDel(t);$("#tkSt").textContent='ההקלטה נמחקה'}else{b.dataset.sure=1;b.textContent='לחץ שוב כדי למחוק';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='מחק'}},4000)}}};
$('#tkL').oninput=e=>{const t=tkT(e);if(!t)return;if(e.target.matches('[data-tk-o]')){t.o=+e.target.value;const o=e.target.nextElementSibling;o.textContent=t.o+' אלפיות שנייה';e.target.setAttribute('aria-valuetext',t.o+' אלפיות שנייה');tkK=''}};
$('#tkL').onchange=e=>{const t=tkT(e);if(!t)return;if(e.target.matches('[data-tk-k]')){t.k=e.target.value;tkSig='';tkUi()}tkKeep();tkK=''};

/* the student's side */
const hwMin=s=>Math.max(0,Math.round((s||0)/60));
function hwList(){const L=$('#hwL');if(!L)return;$('#hwE').hidden=HW.length>0;
 L.innerHTML=HW.map((x,i)=>{const c=x.c,ok=!!find(c.s),dn=x.best>=c.p1;return`<div class="hwI${dn?' dn':''}"><div class="hwT"><b><bdi>${esc(c.t||c.s)}</bdi></b>${c.ar?`<span class="small"><bdi>${esc(c.ar)}</bdi></span>`:''}</div><div class="hwM"><span><bdi>${esc(hwSec(c))}</bdi></span><span class="ltr">${c.p0}% → ${c.p1}%</span>${x.best?`<span><span>הגעת ל-</span><span class="ltr">${x.best}%</span></span>`:''}${x.sec>=60?`<span><span class="ltr">${hwMin(x.sec)}</span> <span>דק׳ תרגול</span></span>`:''}${dn?`<span class="hwOk">הושלם</span>`:''}</div>${c.n?`<p class="hwN"><bdi>${esc(c.n)}</bdi></p>`:''}${ok?'':`<p class="small">השיר של התרגיל לא נמצא באתר שלך. בקש מהמורה שיר מהקטלוג.</p>`}<div class="row"><button class="btn${dn?'':' gold'}" data-hwp="${i}"${ok?'':' disabled'}>${dn?'תרגל שוב':'תרגל'}</button><button class="btn" data-hwd="${i}" aria-label="מחק את התרגיל">מחק</button></div></div>`}).join('')}
function hwAdd(){const T=$('#hwIn'),c=hwParse(T.value),R=$('#hwIr');if(!c){R.textContent='לא מצאתי כאן קוד תרגיל. הדבק את כל ההודעה מהמורה, כולל השורה שמתחילה ב-MIS-';return}
 const k=hwKey(c);let i=HW.findIndex(x=>hwKey(x.c)===k);if(i<0){HW.unshift({c,at:Date.now(),best:0,sec:0,rec:0});i=0}else R.textContent='';hwSave();T.value='';hwList();if(!find(c.s)){R.textContent='התרגיל נשמר, אבל השיר שלו לא נמצא באתר שלך';return}R.textContent='';hwGo(i)}
function hwGo(i){const x=HW[i];if(!x)return;const c=x.c;if(!find(c.s)){toast('השיר של התרגיל לא נמצא באתר שלך');return}if(hwX)hwEnd(0);
 if(!(location.hash==='#song-b-'+c.s&&P.song.id===c.s&&P.mode==='b')){go(c.s,'b');setTimeout(()=>{if(P.song.id===c.s&&!$('#song').hidden)hwBegin(x);else toast('השיר של התרגיל לא נפתח')},500)}else hwBegin(x)}
function hwBegin(x){const c=x.c,L=P.b.lines;if(!L.length)return;if(hdX)hdEnd(0);if(P.on)pause();if(P.tr!==c.tr)trans(c.tr-P.tr);
 const a=c.a==null?0:Math.min(c.a,L.length-1),z=c.a==null?L.length:Math.max(a+1,Math.min(c.z,L.length));
 const mx=Object.fromEntries(STEMS.map(([k])=>[k,mix[k].m]));const me=PF.inst==='ukulele'?'guitar':PF.inst;for(const[k]of STEMS){mix[k].s=false;mix[k].m=c.mu==='me'?k===me:k===c.mu}mixed();
 hwX={x,a,z,mx,sp:P.speed,last:performance.now(),tm:0,hit:false};rMk(null);P.wait=false;P.loopSec=false;P.lr=true;P.loop=[L[a].t0,L[z-1].t1];seek(L[a].t0);speed(c.p0/100);P.ramp=c.p1>c.p0;P.rampTo=c.p1/100;
 $('#hwX').innerHTML=`<span>תרגיל מהמורה</span><span class="hwS"><bdi>${esc(hwSec(c))}</bdi></span><b id="hwP" class="ltr">${c.p0}%</b><span class="ltr hwG">→ ${c.p1}%</span><b id="hwC" class="ltr" aria-hidden="true">0:00</b><button class="btn" data-hwr aria-pressed="false">הקלט את עצמי</button><button class="btn" data-hwx>סיימתי</button>${c.n?`<p class="hwN"><bdi>${esc(c.n)}</bdi></p>`:''}<div class="hwRc" id="hwRc" hidden></div>`;
 hwX.iv=setInterval(hwTick,500);ui();paint();hwUi();play();toast(c.p1>c.p0?'התרגיל מתחיל ב־'+c.p0+'% ומאיץ ב־5% בכל סיבוב, עד '+c.p1+'%':'התרגיל בלולאה, במהירות '+c.p0+'%')}
function hwUi(){const E=$('#hwX');if(!E)return;E.hidden=!hwX;if(!hwX)return;const p=Math.round(P.speed*100)+'%',s=Math.floor(hwX.tm),t=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');const S=$('#hwP'),C=$('#hwC');if(S&&S.textContent!==p)S.textContent=p;if(C&&C.textContent!==t)C.textContent=t;const B=$('[data-hwr]',E);if(B){const on=!!(hwRec&&hwRec.r&&hwRec.r.state==='recording');B.setAttribute('aria-pressed',on);const l=on?'עצור הקלטה':'הקלט את עצמי';if(B.textContent!==l)B.textContent=l}}
function hwTick(){if(!hwX)return;const n=performance.now(),x=hwX.x,c=x.c;if($('#song').hidden||P.song.id!==c.s||!P.loop){hwEnd(0);return}if(P.on){const d=(n-hwX.last)/1000;hwX.tm+=d;x.sec=(x.sec||0)+d;const sp=Math.round(P.speed*100);if(sp>(x.best||0)){x.best=sp;hwSave()}if(!hwX.hit&&sp>=c.p1){hwX.hit=true;toast('הגעת למהירות היעד, '+c.p1+'%. התרגיל הושלם')}}hwX.last=n;if(Math.floor(hwX.tm)%15===0)hwSave();hwUi()}
function hwEnd(done){if(!hwX)return;const h=hwX;hwX=null;clearInterval(h.iv);P.ramp=false;P.rampTo=null;hwRecStop(1);for(const[k]of STEMS)mix[k].m=h.mx[k];mixed();if(P.song&&P.song.id===h.x.c.s&&!$('#song').hidden){if(P.on)pause();P.loop=null;P.lr=false;if(Math.abs(P.speed-h.sp)>.001)speed(h.sp)}hwSave();hwList();ui();paint();hwUi();if(done)toast(h.x.best>=h.x.c.p1?'כל הכבוד, התרגיל הושלם':'התרגיל נשמר. הגעת ל־'+(h.x.best||h.x.c.p0)+'%')}
/* record yourself playing with the band, and send it to the teacher */
async function hwRecStart(){if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){toast('ההקלטה לא זמינה בדפדפן הזה');return}try{const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});if(!hwX){st.getTracks().forEach(t=>t.stop());return}
 const ty=['audio/webm;codecs=opus','audio/mp4','audio/ogg'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'',r=new MediaRecorder(st,ty?{mimeType:ty}:{}),ch=[];hwRec={st,r,ch,t0:Date.now(),to:setTimeout(()=>hwRecStop(),300000)};r.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};r.onstop=()=>hwRecDone(ch,r.mimeType||ty);r.start(1000);$('#hwRc').hidden=true;if(!P.on)play();toast('מקליט. נגן עם הלהקה, ולחץ "עצור הקלטה" בסוף');hwUi()}catch{toast('אין גישה למיקרופון. אפשר לאשר אותה בהגדרות הדפדפן')}}
function hwRecStop(quiet){const h=hwRec;if(!h)return;hwRec=null;clearTimeout(h.to);if(quiet)h.r.onstop=null;try{if(h.r.state!=='inactive')h.r.stop()}catch{}h.st.getTracks().forEach(t=>t.stop());hwUi()}
function hwRecDone(ch,ty){if(!hwX||!ch.length)return;const b=new Blob(ch,{type:ty||'audio/webm'}),ext=/mp4/.test(b.type)?'m4a':/ogg/.test(b.type)?'ogg':'webm',nm=(hwX.x.c.t||'song').replace(/[^\p{L}\p{N} _-]+/gu,'').trim().slice(0,40)+' - '+(hwEn()?'practice':'תרגיל')+'.'+ext,u=URL.createObjectURL(b),R=$('#hwRc');hwX.x.rec=(hwX.x.rec||0)+1;hwSave();if(P.on)pause();
 R.innerHTML=`<audio controls src="${u}"></audio><a class="btn gold" href="${u}" download="${esc(nm)}">שמור את ההקלטה</a><button class="btn" data-hws>שלח למורה</button>`;R.hidden=false;R._f=new File([b],nm,{type:b.type});hwUi()}
$('#hwX').onclick=async e=>{const b=e.target.closest('button');if(!b||!hwX)return;if('hwx'in b.dataset)hwEnd(1);else if('hwr'in b.dataset){if(hwRec)hwRecStop();else hwRecStart()}else if('hws'in b.dataset){const f=$('#hwRc')._f;try{if(!f||!navigator.canShare||!navigator.canShare({files:[f]}))throw 0;await navigator.share({files:[f],title:f.name})}catch(er){if(er&&er.name==='AbortError')return;toast('השליחה לא זמינה כאן. שמור את ההקלטה ושלח אותה למורה כקובץ')}}};
$('#hwB').onclick=hwAdd;$('#hwIn').onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey))hwAdd()};
$('#hwL').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.hwp!=null)hwGo(+b.dataset.hwp);else if(b.dataset.hwd!=null){const i=+b.dataset.hwd,x=HW[i];if(hwX&&hwX.x===x)hwEnd(0);HW.splice(i,1);hwSave();hwList();toast('התרגיל נמחק',()=>{HW.splice(i,0,x);hwSave();hwList()})}};
addEventListener('hashchange',()=>{if(location.hash==='#tools')hwList();if(hwX&&location.hash!=='#song-b-'+hwX.x.c.s)hwEnd(0)});hwList();
/* ---------- הלהקה מקשיבה: בכל החלפת אקורד הלהקה עוצרת ומחכה שתנגן את האקורד הבא, ושומעת אותו במיקרופון ---------- */
var lw=null;
function lwNext(b){const B=P.b.bars;if(!B.length)return P.b.total;const i=P.b.barAt(b+1e-6),n=B[i]&&B[i].name;for(let j=i+1;j<B.length;j++)if(B[j].name!==n&&B[j].at>b+1e-6)return B[j].at;return P.b.total}
function lwDg(t){const X=window.MSX;if(!X||!t)return'';const i=PF.inst||'guitar';try{return(i==='piano'||i==='keys'?X.pno:i==='ukulele'||i==='uke'?X.uke:X.gtr)({r:t.r,q:t.q,b:null})}catch{return''}}
function lwUi(){const E=$('#lwX');if(!E)return;E.hidden=!lw;if(!lw)return;const B=P.b.bars,i=P.held?P.b.barAt(P.beat0+1e-6):B.length?P.b.barAt(Math.min(lwNext(P.beat0),P.b.total-.01)):-1,T=B[i];
 E.classList.toggle('on',!!P.held);const N=$('#lwN'),k=(T?T.name:'–')+'|'+!!P.held;if(N&&N.dataset.lwk!==k){N.dataset.lwk=k;N.textContent=T?T.name:'–';$('#lwG').innerHTML=P.held&&T?lwDg((PF.inst!=='piano'&&PF.inst!=='keys'&&T.st)||T.t):'';$('#lwK').textContent=P.held?'נגן עכשיו':'האקורד הבא';
  if(P.held&&T)$('#lwP').querySelectorAll('i').forEach((x,j)=>x.classList.toggle('on',T.pcs.includes(j)))}
 const H=$('#lwH'),m=P.held?(lw.miss>40?'לא שומע את '+(T?T.name:'')+'. פרוט את כל המיתרים, קרוב למיקרופון':'נגן את האקורד, והלהקה תמשיך איתך'):'הלהקה מנגנת. בהחלפה הבאה היא תחכה לך';if(H.textContent!==m)H.textContent=m;
 const s=lw.n?'מעברים: '+lw.n+' · ממוצע '+(lw.sum/lw.n).toFixed(1)+' שניות':'';if($('#lwS').textContent!==s)$('#lwS').textContent=s;$('#bG')?.setAttribute('aria-pressed','true')}
function lwHold(){if(!lw)return;lw.t=performance.now();lw.hit=0;lw.miss=0;lw.sm.fill(0);lwUi();const T=P.b.bars[P.b.barAt(P.beat0+1e-6)];}
function lwGo(){if(!lw)return;const dt=(performance.now()-lw.t)/1000;lw.n++;lw.sum+=dt;if(dt>4&&typeof hdAdd==='function'){hdAdd(lineAt(P.beat0),1);hdKeep();hdMark()}P.held=false;lw.hit=0;play();lwUi()}
function lwFrame(){if(!lw)return;if($('#song').hidden||P.song.id!==lw.id||orig()){lwEnd();return}const bars=$('#lwP').children;
 if(!P.on&&!P.held&&P.b.bars.length){P.beat0=P.b.bars[P.b.barAt(Math.min(P.beat0,P.b.total-.01)+1e-6)].at;P.held=true;lwHold();return}if(!P.held||P.on||!lw.an||!window.cdChroma){if(lw.lit){lw.lit=0;for(const b of bars)b.style.setProperty('--v',0)}lwUi();return}
 if(performance.now()-lw.t<300)return;lw.an.getFloatTimeDomainData(lw.buf);const r=cdChroma(lw.buf,lw.ctx.sampleRate);let mx=0;for(let k=0;k<12;k++){lw.sm[k]=lw.sm[k]*.5+r.c[k]*.5;mx=Math.max(mx,lw.sm[k])}
 lw.lit=1;for(let k=0;k<12;k++)bars[k].style.setProperty('--v',mx?(lw.sm[k]/mx).toFixed(2):0);
 const T=P.b.bars[P.b.barAt(P.beat0+1e-6)];if(!T)return;if(r.rms<.006){lw.hit=0;return}
 const s=cdScore(lw.sm,T.pcs,T.t.r,r.bass);if(s.ok){if(++lw.hit>=2)lwGo()}else{lw.hit=0;lw.miss++;lwUi()}}
async function lwStart(){if(lw){lwEnd();return}if(orig()){toast('הלהקה מקשיבה עובדת עם להקת הליווי. בחר ״להקת ליווי״ ונסה שוב');return}
 if(P.mode==='c'){const id=P.song.id;go(id,'b');setTimeout(()=>{if(P.song.id===id&&P.mode!=='c')lwStart()},500);return}
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){toast('המיקרופון לא זמין כאן');return}
 if(window.tnStop)tnStop();if(window.cdStop)cdStop();if(hdX)hdEnd(0);audio();if(!sReady)sload().then(()=>{sReady=true},()=>{});
 let st;try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){toast(e&&e.name==='NotFoundError'?'לא נמצא מיקרופון במכשיר':'אין גישה למיקרופון כאן. אפשר לאשר גישה בהגדרות הדפדפן');return}
 if(P.on)pause();rMk(null);P.loop=null;P.loopSec=false;P.lr=false;P.wait=false;
 const ctx=new(window.AudioContext||window.webkitAudioContext)();try{await ctx.resume()}catch{}const an=ctx.createAnalyser();an.fftSize=16384;ctx.createMediaStreamSource(st).connect(an);
 lw={id:P.song.id,st,ctx,an,buf:new Float32Array(16384),sm:new Float32Array(12),n:0,sum:0,hit:0,miss:0,t:0,lit:0};
 $('#lwX').innerHTML=`<div class="lwT"><span id="lwK" class="small"></span><b id="lwN" class="ltr" dir="ltr">–</b></div><div id="lwG" aria-hidden="true"></div><div id="lwP" class="ltr" dir="ltr" aria-hidden="true">${'C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ').map(n=>`<i>${n}</i>`).join('')}</div><p id="lwH" class="small" role="status" aria-live="polite"></p><p id="lwS" class="small"></p><div class="row"><button class="btn" data-lk>דלג על האקורד</button><button class="btn" data-le>סיימתי</button></div>`;
 const B=P.b.bars;P.beat0=B.length?B[P.b.barAt(Math.min(beat(),P.b.total-.01))].at:0;if(P.beat0>=P.b.total-.01)P.beat0=0;P.held=true;lw.iv=setInterval(lwFrame,100);lwHold();ui();paint();
 if(!load('lwSeen',false)){save('lwSeen',true);toast('הלהקה מחכה לך בכל החלפת אקורד. נגן את האקורד, והיא תמשיך. אין צורך באוזניות: היא שותקת כשהיא מקשיבה')}}
function lwEnd(done){if(!lw)return;const x=lw;lw=null;clearInterval(x.iv);try{x.st.getTracks().forEach(t=>t.stop())}catch{}try{x.ctx.close()}catch{}P.held=false;$('#lwX').hidden=true;$('#lwX').classList.remove('on');$('#bG')?.setAttribute('aria-pressed','false');
 if(done&&x.n)toast('סיימת את השיר עם הלהקה: '+x.n+' מעברים, בממוצע '+(x.sum/x.n).toFixed(1)+' שניות לאקורד');ui();paint()}
$('#lwX').onclick=e=>{const b=e.target.closest('button');if(!b||!lw)return;if('le'in b.dataset)lwEnd();else if('lk'in b.dataset&&P.held){P.held=false;play();lwUi()}};
act.bG=lwStart;addEventListener('hashchange',()=>{if(lw)lwEnd()});
/* ---------- כמה דייקתי: הלהקה מנגנת את השיר כרגיל, והאתר מקשיב במיקרופון. כל תיבה מסומנת בשיר: נכון, אקורד אחר, או שקט. בסוף: אחוז דיוק, האקורדים שכדאי לתרגל, והשורות החלשות עוברות ל"המקום הקשה". נשמר: hk.acc (ציון אחרון ושיא לכל שיר, עד 80 שירים) ---------- */
(()=>{const g=id=>document.getElementById(id),X=g('acX'),SH=g('sheet');if(!X||!SH||typeof act==='undefined')return;
let A=null,ACC=load('acc',{});
const T_=s=>document.documentElement.lang==='en'&&window.MS_I18N&&MS_I18N.tr?(MS_I18N.tr(s)??s):s;
const nmB=B=>{try{return cn(B,P.b)||B.name||''}catch{return B&&B.name||''}};
const lat=()=>{try{return latS()}catch{return 0}};
function grade(f){if(!f||f.n+f.q<1)return'';if(f.n<2&&f.q>=f.n)return's';return f.ok>=Math.max(1,f.n*.4)?'y':'n'}
function stats(){let y=0,n=0,s=0;const by={};for(const k in A.res){const v=A.res[k],B=P.b.bars[k];if(!B)continue;if(v==='y')y++;else if(v==='n')n++;else s++;const c=nmB(B);(by[c]=by[c]||{y:0,t:0}).t++;if(v==='y')by[c].y++}const t=y+n+s;return{y,n,s,t,p:t?Math.round(y/t*100):0,by}}
function mark(){$$('#sheet .acY,#sheet .acN,#sheet .acS').forEach(e=>e.classList.remove('acY','acN','acS'));if(!A)return;for(const k in A.res){const c={y:'acY',n:'acN',s:'acS'}[A.res[k]];SH.querySelectorAll('.seg b[data-b="'+k+'"],[data-gi="'+k+'"]').forEach(e=>{if(e.textContent.trim())e.classList.add(c)})}A.mk=Object.keys(A.res).length}
function close(i){const v=grade(A.f);if(v){A.res[i]=v;mark()}A.f={n:0,ok:0,q:0}}
function ui(){X.hidden=!A;g('bAc')?.setAttribute('aria-pressed',A?'true':'false');if(!A)return;const st=stats(),pl=P.on&&!P.held;
 let h;if(pl||!st.t){const B=A.cur>=0?P.b.bars[A.cur]:null,nm=B?nmB(B):'–';
  h=`<div class="acT"><span class="small">${T_('מקשיב')}</span><b id="acN" class="ltr" dir="ltr">${esc(nm)}</b></div><div class="acM"><div class="acL" aria-hidden="true"><i style="width:${st.p}%"></i></div><p class="acS" role="status" aria-live="off">${st.t?`<span><span>${T_('דיוק עד עכשיו')}</span> <b><bdi>${st.p}%</bdi></b></span><span><span>${T_('תיבות נכונות')}</span> <b><bdi>${st.y} / ${st.t}</bdi></b></span>`:`<span>${T_(pl?'נגן עם הלהקה. כל תיבה תסומן בשיר':'לחץ נגן ונגן עם הלהקה. כל תיבה תסומן בשיר')}</span>`}</p>${A.quiet>25?`<p class="small">${T_('לא שומע אותך. נגן קרוב יותר למיקרופון')}</p>`:''}</div>${st.t?'':`<p class="small acH">${T_('עם אוזניות הציון מדויק יותר, כי המיקרופון לא שומע את הלהקה')}</p>`}<div class="row"><button class="btn" data-ar>${T_('מההתחלה')}</button><button class="btn" data-ae>${T_('סיימתי')}</button></div>`}
 else{const w=Object.entries(st.by).filter(([,v])=>v.y<v.t).sort((a,b)=>a[1].y/a[1].t-b[1].y/b[1].t||b[1].t-a[1].t).slice(0,4),H=ACC[A.id],bad=st.n>0;
  h=`<div class="acT"><span class="small">${T_('דיוק')}</span><b class="acP"><bdi>${st.p}%</bdi></b></div><div class="acM"><p class="acS"><span><span>${T_('תיבות נכונות')}</span> <b><bdi>${st.y} / ${st.t}</bdi></b></span>${st.s?`<span><span>${T_('בשקט')}</span> <b><bdi>${st.s}</bdi></b></span>`:''}${H&&H.b!=null&&H.n>1?`<span><span>${T_('השיא שלך')}</span> <b><bdi>${H.b}%</bdi></b></span>`:''}</p>${st.s>=st.t*.7?`<p class="small">${T_('כמעט לא שמעתי נגינה. קרב את הכלי למיקרופון ונסה שוב')}</p>`:w.length?`<div class="acW"><span class="small acWl">${T_('כדאי לתרגל:')}</span>${w.map(([c,v])=>`<span><bdi class="ltr" dir="ltr">${esc(c)}</bdi><small><bdi>${v.y}/${v.t}</bdi></small></span>`).join('')}</div>`:`<p class="small">${T_(st.p>=100?'כל התיבות נכונות. נסה מהר יותר':'כל האקורדים נשמעו נכון')}</p>`}</div><div class="row">${P.beat0<P.b.total-.05&&P.beat0>0?`<button class="btn gold" data-ac>${T_('המשך')}</button>`:''}<button class="btn${P.beat0>=P.b.total-.05||!P.beat0?' gold':''}" data-ar>${T_('נסה שוב')}</button>${bad?`<button class="btn" data-ah title="${T_('תרגול של שתי דקות על השורות שבהן היו הכי הרבה טעויות')}">${T_('המקום הקשה')}</button>`:''}<button class="btn" data-ae>${T_('סיימתי')}</button></div>`}
 if(X._h!==h){X._h=h;X.innerHTML=h}X.classList.toggle('hit',!!(pl&&A.hit))}
function done(){/* end of a pass (pause or end of song): keep the score and send weak lines to the tricky-spot practice */const st=stats();if(st.t>=8&&st.s<st.t*.7&&!A.saved){const o=ACC[A.id]||{};o.l=st.p;o.b=Math.max(o.b||0,st.p);o.n=(o.n||0)+1;o.t=Date.now();ACC[A.id]=o;const k=Object.keys(ACC);if(k.length>80)k.sort((a,b)=>(ACC[a].t||0)-(ACC[b].t||0)).slice(0,k.length-80).forEach(x=>delete ACC[x]);save('acc',ACC);A.saved=1}
 try{if(!A.hd&&typeof hdAdd==='function'){const L={};for(const k in A.res)if(A.res[k]==='n'){const l=lineAt(P.b.bars[k].at+.01);L[l]=(L[l]||0)+1}const ks=Object.keys(L);if(ks.length){ks.forEach(l=>hdAdd(+l,Math.min(3,L[l]*.8)));hdKeep();hdMark();A.hd=1}}}catch{}}
function frame(){if(!A)return;if(SH.closest('#song')?.hidden||P.song.id!==A.id){end();return}
 const pl=P.on&&!P.held&&!(typeof ac!=='undefined'&&ac&&ac.currentTime<P.t0&&!orig());
 if(!pl){if(A.cur>=0){close(A.cur);A.cur=-1}if(A.was){A.was=0;done()}A.hit=0;ui();return}
 if(!A.was){A.was=1;A.saved=0;A.hd=0}
 if(A.mk&&!SH.querySelector('.acY,.acN,.acS'))mark();
 const bp=bps(),bh=beat()-(orig()?0:(lat()+.06)*bp);if(bh<0){ui();return}const i=P.b.barAt(Math.max(0,Math.min(bh,P.b.total-.01)));
 if(i!==A.cur){if(A.cur>=0)close(A.cur);A.cur=i;A.f={n:0,ok:0,q:0};A.sm.fill(0);A.fr=1}
 const B=P.b.bars[i];if(!B||!B.pcs||!B.pcs.length||!B.t||!window.cdChroma){ui();return}
 const sec=B.len/bp,into=(bh-B.at)/bp;if(into<Math.min(.4,sec*.45)){A.hit=0;ui();return}
 A.an.getFloatTimeDomainData(A.buf);const r=cdChroma(A.buf,A.ctx.sampleRate);for(let k=0;k<12;k++)A.sm[k]=A.fr?r.c[k]:A.sm[k]*.5+r.c[k]*.5;A.fr=0;
 if(r.rms<.006){A.f.q++;A.quiet++;A.hit=0}else{A.quiet=0;A.f.n++;const s=cdScore(A.sm,B.pcs,B.t.r,r.bass);if(s.ok){A.f.ok++;A.hit=1}else A.hit=0}ui()}
async function start(){if(A){end();return}if(typeof lw!=='undefined'&&lw){toast('סיים קודם את "הלהקה מקשיבה לי"');return}if(typeof rh!=='undefined'&&rh){toast('סיים קודם את החזרה המסונכרנת');return}
 if(!P.b||!P.b.bars.length){toast('אין עדיין אקורדים לנגן');return}
 if(P.mode==='c'){const id=P.song.id;go(id,'b');setTimeout(()=>{if(P.song.id===id&&P.mode!=='c')start()},500);return}
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){toast('המיקרופון לא זמין כאן');return}
 if(window.tnStop)tnStop();if(window.cdStop)cdStop();
 let st;try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){toast(e&&e.name==='NotFoundError'?'לא נמצא מיקרופון במכשיר':'אין גישה למיקרופון כאן. אפשר לאשר גישה בהגדרות הדפדפן');return}
 const ctx=new(window.AudioContext||window.webkitAudioContext)();try{await ctx.resume()}catch{}const an=ctx.createAnalyser();an.fftSize=16384;ctx.createMediaStreamSource(st).connect(an);
 A={id:P.song.id,st,ctx,an,buf:new Float32Array(16384),sm:new Float32Array(12),res:{},f:{n:0,ok:0,q:0},cur:-1,was:0,hit:0,quiet:0,mk:0};
 const m=g('more');if(m&&!m.hidden){m.hidden=true;g('bM')?.setAttribute('aria-expanded',false)}
 if(P.beat0>=P.b.total-.05)P.beat0=0;A.iv=setInterval(frame,100);ui();
 if(!P.on)play();if(!load('acSeen',false)){save('acSeen',true);toast('נגן עם הלהקה, והאתר יסמן כל תיבה: קו בצבע ההדגשה כשנשמע נכון, וקו מנוקד כשנשמע אקורד אחר')}}
function end(){if(!A)return;const x=A;if(x.cur>=0)close(x.cur);clearInterval(x.iv);try{x.st.getTracks().forEach(t=>t.stop())}catch{}try{x.ctx.close()}catch{}A=null;mark();X._h='';X.innerHTML='';ui()}
X.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!A)return;
 if('ae'in b.dataset)end();else if('ac'in b.dataset){if(!P.on)play()}else if('ar'in b.dataset){if(P.on)pause();A.res={};A.cur=-1;A.saved=0;A.hd=0;mark();P.loop=null;seek(0);play()}else if('ah'in b.dataset){end();act.bD&&act.bD()}});
act.bAc=start;addEventListener('hashchange',()=>{if(A&&!/^#song-/.test(location.hash))end()});
new MutationObserver(()=>{if(A&&A.mk&&!SH.querySelector('.acY,.acN,.acS'))mark()}).observe(SH,{childList:true});
window.acState=()=>{if(!A)return null;let tg=null;try{const B=P.b.bars[P.b.barAt(Math.max(0,Math.min(beat(),P.b.total-.01)))];if(B&&B.t)tg={r:B.t.r,pcs:B.pcs.slice()}}catch{}return{res:{...A.res},cur:A.cur,st:stats(),tg}};
})();
/* ---------- synced rehearsal (spec: "חזרה מסונכרנת"): phones in one room play the same song at the same spot, each with its own mix. No network: a short number code carries the song, key, speed and a start time on the clock; every phone works out where the song is from its own clock. The song repeats after two bars of rest, so a phone can join at any moment. ---------- */
var rh=null;
const rhList=()=>all().filter(s=>s.c!=='N'&&!s.lic&&!TMP[s.id]).map(s=>s.id).sort();
const rhChk=(d,n)=>{let s=0;for(let i=0;i<d.length;i++){let v=+d[d.length-1-i];if(i%2===0){v*=2;if(v>9)v-=9}s+=v}return(s+n)%10};
function rhEnc(id,tr,sp,T){const L=rhList(),i=L.indexOf(id);if(i<0)return'';const q=Math.max(0,Math.min(15,Math.round((sp-.5)/.05)));const N=((i*13+(tr+6))*16+q)*3600+Math.floor(T/1000)%3600;const d=String(N).padStart(10,'0');return d+rhChk(d,L.length)}
function rhDec(code){const c=String(code||'').replace(/\D/g,'');if(c.length<11||c.length>12)return{e:'short'};const d=c.slice(0,-1),L=rhList();if(rhChk(d,L.length)!==+c.slice(-1))return{e:'chk'};let N=+d;const tm=N%3600;N=Math.floor(N/3600);const q=N%16;N=Math.floor(N/16);const tr=N%13-6,i=Math.floor(N/13);if(i>=L.length)return{e:'chk'};
 const now=Math.floor(Date.now()/1000);let T=now-now%3600+tm;if(T-now>1800)T-=3600;else if(now-T>1800)T+=3600;return{id:L[i],tr,sp:+(.5+q*.05).toFixed(2),T:T*1000}}
const rhFmt=c=>c?c.slice(0,3)+' '+c.slice(3,7)+' '+c.slice(7):'';
/* where the song is now, by the clock: {b: beat to start from, w: seconds to wait} */
function rhWhere(lead){const bp=bps(),tot=P.b.total,cyc=tot+2*P.b.BL,ph=(Date.now()+rh.off+lead*1000-rh.T)/1000*bp;if(ph<0)return{b:0,w:-ph/bp+lead};const p=ph%cyc;return p<tot-.05?{b:p,w:lead}:{b:0,w:(cyc-p)/bp+lead}}
function rhPlay(){if(!rh)return;audio();if(orig()){toast('החזרה המסונכרנת עובדת עם להקת הליווי. בחר ״להקת ליווי״ ונסה שוב');return}if(!P.b.bars.length)return;
 if(!sReady){if(rh.ld)return;rh.ld=1;toast('טוען את להקת הליווי…');Promise.race([sload(),new Promise(r=>setTimeout(r,15000))]).then(()=>{sReady=true;$('#toast').hidden=true;if(rh){rh.ld=0;rhPlay()}});return}
 if(P.on)kill();if(Math.abs(P.speed-rh.sp)>.001)P.speed=rh.sp;P.loop=null;P.wait=false;P.held=false;
 const w=rhWhere(.15),lat=latS();P.beat0=w.b;P.t0=ac.currentTime+w.w-lat;rh.top=w.b===0&&w.w>1;P.i=idx(P.beat0);P.ci=null;
 const ci=PF.count?P.b.CN:0,cl=ci*P.b.CS/bps();if(ci&&w.b===0&&w.w-lat>cl+.05)countIn(P.t0-cl,ci);
 P.on=true;rh.run=true;ui();raf();wake(1);rhUi()}
function rhStart(o,lead){if(hdX)hdEnd(0);if(lw)lwEnd();if(P.on)pause();rh={...o,off:0,run:false,code:rhEnc(o.id,o.tr,o.sp,o.T),lead:!!lead};
 const id=o.id,fin=()=>{if(!rh||P.song.id!==id){rhEnd();toast('השיר של החזרה לא נפתח');return}if(P.tr!==rh.tr)trans(rh.tr-P.tr);speed(rh.sp);if(P.on)pause();rh.run=false;rhPlay();rhUi()};
 clearInterval(rhStart.iv);rhStart.iv=setInterval(rhTick,250);
 if(!(P.song.id===id&&!$('#song').hidden&&P.mode!=='c')){rh.nav=1;go(id,'b');setTimeout(()=>{if(rh)rh.nav=0;fin()},500)}else fin()}
function rhEnd(){if(!rh)return;rh=null;clearInterval(rhStart.iv);if(P.on)pause();$('#rhX').hidden=true;$('#bRh')?.setAttribute('aria-pressed','false');ui()}
function rhTick(){if(!rh)return;if(!rh.nav&&(P.song.id!==rh.id||$('#song').hidden)){rhEnd();return}if(rh.run&&!P.on&&!P.ld)rhPlay();rhUi()}
function rhUi(){const E=$('#rhX');if(!E)return;E.hidden=!rh;$('#bRh')?.setAttribute('aria-pressed',rh?'true':'false');if(!rh)return;
 if(!E.firstChild)E.innerHTML=`<div class="rhT"><span class="small">חזרה מסונכרנת</span><b id="rhC" class="ltr"></b></div><p id="rhS" class="small" role="status" aria-live="polite"></p><div class="row"><button class="btn" data-rs>סנכרן שוב</button><span class="rhN" role="group" aria-label="כוונון עדין"><span class="small" aria-hidden="true">כוונון</span><span class="rhNb"><button class="btn" data-rn="-30" aria-label="להקדים ב-30 אלפיות שנייה">−</button><output id="rhO">0 ms</output><button class="btn" data-rn="30" aria-label="לאחר ב-30 אלפיות שנייה">+</button></span></span><button class="btn" data-rq>צא מהחזרה</button></div>`;
 const C=$('#rhC'),c=rhFmt(rh.code);if(C.textContent!==c)C.textContent=c;const O=$('#rhO'),o=(rh.off>0?'+':'')+rh.off+' ms';if(O.textContent!==o)O.textContent=o;
 let m;if(!rh.run)m='עצרת. ״סנכרן שוב״ מחזיר אותך לכולם';else{const s=Math.ceil((rh.T-Date.now()-rh.off)/1000);if(s>0)m=s===1?'מתחילים בעוד שנייה':'מתחילים בעוד '+s+' שניות';else if(rh.top&&P.on&&ac&&ac.currentTime<P.t0-.2){const k=Math.max(1,Math.ceil(P.t0-ac.currentTime));m=k===1?'מצטרפים מתחילת השיר בעוד שנייה':'מצטרפים מתחילת השיר בעוד '+k+' שניות'}else m='מנגנים יחד'}
 const S=$('#rhS');if(S.textContent!==m)S.textContent=m}
$('#rhX').onclick=e=>{const b=e.target.closest('button');if(!b||!rh)return;if('rq'in b.dataset)rhEnd();else if('rs'in b.dataset){rh.run=true;rhPlay()}else if(b.dataset.rn){rh.off=Math.max(-990,Math.min(990,rh.off+ +b.dataset.rn));if(rh.run)rhPlay();rhUi()}};
/* the dialog */
const rhEn=()=>document.documentElement.lang==='en';
function rhMsg(){if(!rh||!rh.code)return'';const s=P.song,t=s.title+(s.artist?(rhEn()?' by ':' של ')+s.artist:'');return rhEn()?`Rehearse together in Music in Style: ${t}. On your phone, open the song menu "Practice", then "Synced rehearsal", and type the code:\n${rhFmt(rh.code)}`:`חזרה משותפת ב-Music in Style: ${t}. בטלפון שלך: בתפריט "תרגול" בכל שיר, "חזרה מסונכרנת", והקלד את הקוד:\n${rhFmt(rh.code)}`}
function rhDlg(){const D=$('#rhD');const mine=rh&&rh.lead&&rh.id===P.song.id;$('#rhK').hidden=!mine;$('#rhNew').textContent=mine?'פתח חזרה חדשה':'פתח חזרה עם השיר הזה';if(mine)$('#rhKc').textContent=rhFmt(rh.code);
 const ok=P.song&&rhList().includes(P.song.id);$('#rhNew').disabled=!ok;$('#rhW').hidden=ok;$('#rhR').textContent='';if(!D.open)D.showModal()}
function rhOpen(){if(rh&&!rh.lead){rhEnd();toast('יצאת מהחזרה');return}if(!P.b.bars.length){toast('אין עדיין אקורדים לנגן');return}if(orig()){toast('החזרה המסונכרנת עובדת עם להקת הליווי. בחר ״להקת ליווי״ ונסה שוב');return}rhDlg();$('#rhIn').value=''}
$('#rhNew').onclick=()=>{const T=(Math.floor(Date.now()/1000)+20)*1000;rhStart({id:P.song.id,tr:P.tr,sp:P.speed,T},1);setTimeout(()=>{if(rh){rhDlg();$('#rhR').textContent='החזרה מתחילה בעוד 20 שניות. הקלידו את הקוד בטלפונים האחרים'}},600)};
$('#rhGo').onclick=()=>{const r=rhDec($('#rhIn').value),R=$('#rhR');if(r.e){R.textContent=r.e==='short'?'הקוד צריך להיות 11 ספרות':'הקוד לא מתאים. בדוק את הספרות, או רענן את האתר בשני הטלפונים';return}if(!find(r.id)){R.textContent='השיר של החזרה לא נמצא באתר שלך';return}$('#rhD').close();rhStart(r,0)};
$('#rhIn').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('#rhGo').click()}};
$('#rhSh').onclick=async()=>{const t=rhMsg(),R=$('#rhR');try{if(!navigator.share)throw 0;await navigator.share({text:t});return}catch(er){if(er&&er.name==='AbortError')return}try{await navigator.clipboard.writeText(t);R.textContent='ההודעה עם הקוד הועתקה'}catch{R.textContent='העתק את הקוד מהמסך'}};
$('#rhQ').onclick=()=>$('#rhD').close();
act.bRh=rhOpen;


$('#pos').oninput=e=>orig()?rpos(e.target.value/100):rSeek(e.target.value/100*rTotal());
const UEZ=new Set('C D F G A Am Dm Em Gm C7 D7 E7 F7 G7 A7 Am7 Dm7 Em7 Gm7 Cmaj7 Gmaj7 Amaj7 Dsus4 Gsus4 Asus4 Dsus2 Gsus2 Csus2 Csus4'.split(' '));function capo(){let best=[99,0];for(let c=0;c<8;c++){const s=new Set(P.b.bars.map(b=>nm({...b.t,b:null},-c,false)));const bad=[...s].filter(n=>dInst==='uke'?!UEZ.has(n):!OPEN[n]).length;if(bad<best[0])best=[bad,c]}return best[1]}
function ui(){try{fWake()}catch{}recUi();try{if(mxSync())mixUi()}catch{}try{capoUi();hornUi();gvUi();swUi()}catch{}if(P.mode!=='c'&&!$('#song').hidden)sFetch();$('#bP')?.classList.toggle('ld',!!P.ld);const pr=(id,v)=>$('#'+CSS.escape(id)).setAttribute('aria-pressed',v);for(const b of[$('#bP'),$('[data-play]')]){const c=P.mode==='c'&&b.id==='bP',o=c?scr.on:P.on;b.innerHTML=o?IC.stop:IC.play;b.setAttribute('aria-label',c?(o?'עצור גלילה':'גלילה אוטומטית'):o?'השהה':'נגן')}{const vw=vwNow();$$('#md button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.vw===vw))}$('#bI').textContent=(NXI[dInst]||NXI.guitar)[1];lvUi();$('[data-dt]').textContent=P.song.title;$('[data-open]').href='#song-p-'+P.song.id;
 pr('bL',!!P.loop);lpUi();pr('bW',P.wait);pr('bR',P.ramp);lvUi();pr('bC',click);pr('bH',hideCh);pr('bH2',hideCh);sxUi();media();pr('bK',PF.count);pr('bA',P.mk!=null||(!!P.loop&&!!P.lr));pr('bQ',!!P.loop&&!!P.loopSec);$('#sO').textContent=P.mode==='c'?'גלילה '+scr.v:Math.round(P.speed*100)+'%';$('#kO').innerHTML=`<bdi class="ltr">${esc(chN(P.b.key))}</bdi>`;$('#bS').textContent=document.body.classList.contains('stage')?'צא מהבמה':'במה';$('#bN').hidden=!P.list;setBar();$('#bSy').hidden=!orig();
 const c=P.b.bars.length&&!P.b.capo&&!P.b.horn?capo():0;$('#sM').innerHTML=`${P.song.c==='I'||P.song.c==='W'?`<a style="color:inherit" href="#artist-${encodeURIComponent(P.song.artist||'')}">${esc(P.song.artist||'')}</a>`:esc(P.song.artist||'')}<span class="mcs"><span class="mc">סולם <b class="ltr">${esc(chN(P.b.key))}</b></span>${krBtn()}${vrChip()}<span class="mc"><b>${Math.round(P.song.bpm*P.speed)}</b> פעימות לדקה</span>${P.b.M==='4/4'?'':`<span class="mc">משקל <b class="ltr">${P.b.M}</b></span>`}${P.b.horn?`<button type="button" class="mc cp cpA" data-hns aria-label="כלי ב-${HORNS.find(h=>h[0]===P.b.horn)[1]}, סולם כתוב ${esc(P.b.skey)}. שינוי בתפריט תרגול"><span>כלי ב-</span><b class="ltr">${HORNS.find(h=>h[0]===P.b.horn)[1]}</b><span> · סולם כתוב </span><b class="ltr">${esc(P.b.skey)}</b></button>`:P.b.capo?`<button type="button" class="mc cp cpA" data-kos="0" aria-label="קאפו בשריג ${P.b.capo}, אקורדים בצורות של ${esc(P.b.skey)}. שינוי בתפריט תרגול">קאפו <b>${P.b.capo}</b><span> · צורות של </span><b class="ltr">${esc(P.b.skey)}</b></button>`:c?`<button type="button" class="mc cp cpS" data-kos="${c}" title="הצג את האקורדים כצורות לנגינה עם קאפו">קאפו מומלץ: <b>${c}</b></button>`:''}</span>${(nm=>nm?`<span class="nbMm"><b>הערה</b> <bdi>${esc(nm)}</bdi></span>`:'')(String(notes.find(x=>x.id===P.song.id)?.memo||'').trim())}`;$$('[data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===P.view))}
/* המנעד הקולי: חישוב הסולם שנוח לקול (PF.vr = {lo,hi} בתוך hk.prof). המנגינה מוערכת מהקווינטה שמתחת לטוניקה עד הטוניקה שמעל */
function vrBest(){const v=PF.vr;if(!v||typeof v.lo!=='number'||typeof v.hi!=='number'||!(v.hi>v.lo))return null;const c=(v.lo+v.hi)/2,R=[];for(let p=0;p<12;p++){let b=null;for(let t=24+p;t<=100;t+=12){const lo=t-5,hi=t+12,ov=Math.max(0,v.lo-lo)+Math.max(0,hi-v.hi),sc=ov*10+Math.abs((lo+hi)/2-c);if(!b||sc<b.sc)b={p,t,ov,sc}}R.push(b)}return R}
function vrChip(){try{const R=vrBest();if(!R||!P.b||P.b.kr==null||!P.b.bars.length)return'';const cur=R[P.b.kr],best=R.slice().sort((a,b)=>a.sc-b.sc)[0];
 if(cur.ov<=1||cur.ov<=best.ov+1)return`<span class="mc vrOk" title="לפי המנעד הקולי שלך בדף הכלים">מתאים לקול שלך</span>`;
 let d=((best.p-P.b.kr)%12+12)%12;if(d>6)d-=12;const k=chN(nm({r:best.p,q:P.b.km?'m':'',b:null},0,isFlat(best.p,P.b.km)));
 return`<button type="button" class="mc cp cpS" data-vrk="${d}" title="העבר את השיר לסולם שנוח למנעד הקולי שלך, לפי דף הכלים"><span>לקול שלך:</span> <b class="ltr">${esc(k)}</b></button>`}catch{return''}}
$('#sM').addEventListener('click',e=>{const b=e.target.closest('[data-vrk]');if(!b)return;e.stopPropagation();trans(+b.dataset.vrk);toast('השיר עבר לסולם שנוח לקול שלך')});
/* ---------- המנעד הקולי שלי, בדף הכלים: צליל נמוך וגבוה (ידני או במיקרופון), סוג הקול בקירוב והסולמות הנוחים. נשמר בתוך hk.prof (שדה vr), בלי מפתח חדש ---------- */
(()=>{if(!document.getElementById('vrBox'))return;const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const V={lo:null,hi:null,ms:null,an:null,bf:null,raf:0,w:null,hs:[],t0:0,lt:0},LO=36,HI=84,DEF={lo:48,hi:67};
const TY=[['בס',52],['בריטון',57],['טנור',60],['אלט',65],['מצו-סופרן',69],['סופרן',72]];
const nn=m=>{const pc=((m%12)+12)%12;return{n:chN(SH[pc]),o:Math.floor(m/12)-1}};
const nh=m=>{const x=nn(m);return`${esc(x.n)}<sub>${x.o}</sub>`};
const ld=()=>{const v=PF.vr||{},ok=x=>typeof x==='number'&&x>=28&&x<=100;V.lo=ok(v.lo)?v.lo:null;V.hi=ok(v.hi)?v.hi:null;if(V.lo!=null&&V.hi!=null&&V.hi<=V.lo)V.hi=null};
const keep=()=>{if(V.lo!=null||V.hi!=null)PF.vr={lo:V.lo,hi:V.hi};else delete PF.vr;savePf()};
const say=t=>{const h=$('#vrH');if(h.textContent!==t)h.textContent=t};
function play(m,d){try{audio();const go=()=>{const t=ac.currentTime+.03;if(!smp('piano',m,t,.6,bus.tool||master,t+(d||1.3),.4))pluck(m,t,.6,bus.tool||master)};sInst('piano');Promise.race([sInst('piano'),new Promise(r=>setTimeout(r,1500))]).then(go)}catch{}}
function chord(p,t0){try{audio();Promise.race([sInst('piano'),new Promise(r=>setTimeout(r,1500))]).then(()=>{const t=ac.currentTime+.03,o=bus.tool||master,mi=p.min,ns=[0,mi?3:4,7].map(x=>p.t+x);
 ns.forEach((m,i)=>{if(!smp('piano',m,t+i*.05,.42,o,t+1.4,.4))pluck(m,t+i*.05,.45,o)});if(!smp('piano',p.t-12,t,.45,o,t+1.4,.4))pluck(p.t-12,t,.5,o);
 if(!smp('piano',p.t,t+1.7,.62,o,t+3.1,.45))pluck(p.t,t+1.7,.6,o)})}catch{}}
function ui(){const has=V.lo!=null||V.hi!=null,full=V.lo!=null&&V.hi!=null&&V.hi>V.lo;
 $('#vrLo').innerHTML=V.w==='lo'&&V.live!=null?nh(V.live):V.lo!=null?nh(V.lo):'–';$('#vrHi').innerHTML=V.w==='hi'&&V.live!=null?nh(V.live):V.hi!=null?nh(V.hi):'–';
 $('#vrCl').classList.toggle('lis',V.w==='lo');$('#vrCh').classList.toggle('lis',V.w==='hi');
 $$('#vrBox [data-vrm]').forEach(b=>{const on=V.w===b.dataset.vrm;b.setAttribute('aria-pressed',on);b.textContent=on?'הפסק להקשיב':'שיר במיקרופון'});
 $$('#vrBox [data-vrp]').forEach(b=>b.disabled=V[b.dataset.vrp]==null);$('#vrX').hidden=!has;
 const G=$('#vrG');G.innerHTML=Array.from({length:HI-LO+1},(_,i)=>{const m=LO+i,on=full&&m>=V.lo&&m<=V.hi;return`<i class="${m%12===0?'c':''}${on?' on':''}"></i>`}).join('');
 $('#vrD').innerHTML=[36,48,60,72,84].map(m=>`<span style="left:${((m-LO+.5)/(HI-LO+1)*100).toFixed(2)}%">${esc(nn(m).n)}${nn(m).o}</span>`).join('');
 const S=$('#vrS');if(!full){S.innerHTML=has?'':'<span>התחל בצליל הנמוך: שיר אותו במיקרופון, או בחר אותו עם − ו-+ ובדוק בשמיעה.</span>';$('#vrK').hidden=true;return}
 const sp=V.hi-V.lo,oc=Math.floor(sp/12),c=(V.lo+V.hi)/2,ty=TY.slice().sort((a,b)=>Math.abs(a[1]-c)-Math.abs(b[1]-c))[0][0];
 S.innerHTML=`<span><span>מנעד:</span> <b>${sp}</b> <span>חצאי טונים</span>${oc?` <span>(</span><b>${oc}</b> <span>${oc===1?'אוקטבה מלאה':'אוקטבות מלאות'}</span><span>)</span>`:''}</span><span><span>קרוב לקול:</span> <b>${ty}</b> <span>(בערך)</span></span>`;
 const R=vrBest();$('#vrK').hidden=!R;if(!R)return;const top=R.slice().sort((a,b)=>a.sc-b.sc).slice(0,3);
 const ch=mi=>top.map(p=>{const k=chN(nm({r:p.p,q:mi?'m':'',b:null},0,isFlat(p.p,mi)));return`<button type="button" class="btn" data-vrt="${p.t},${mi?1:0}"><b>${esc(k)}</b><small>${esc(nn(p.t).n)}${nn(p.t).o}</small></button>`}).join('');
 $('#vrKM').innerHTML=ch(0);$('#vrKm').innerHTML=ch(1)}
function micStop(){cancelAnimationFrame(V.raf);V.raf=0;if(V.ms)V.ms.getTracks().forEach(t=>t.stop());V.ms=null;V.an=null;V.hs=[];V.w=null;V.live=null}
window.vrStop=()=>{if(V.w){micStop();ui()}};
function frame(ts){V.raf=requestAnimationFrame(frame);if(!V.an||ts-V.lt<55)return;V.lt=ts;V.an.getFloatTimeDomainData(V.bf);const sr=ac.sampleRate,h=new Float32Array(V.bf.length>>1);for(let i=0;i<h.length;i++)h[i]=.5*(V.bf[2*i]+V.bf[2*i+1]);
 const r=window.tnDetect?window.tnDetect(h,sr/2):null;if(r&&r.f>50&&r.f<1300){const m=69+12*Math.log2(r.f/440);V.hs.push({m,t:ts})}V.hs=V.hs.filter(x=>ts-x.t<900);
 if(V.hs.length){const md=V.hs.map(x=>x.m).sort((a,b)=>a-b)[V.hs.length>>1];V.live=Math.round(md);
  if(V.hs.length>=10&&V.hs.every(x=>Math.abs(x.m-md)<.6)){const w=V.w,m=Math.max(28,Math.min(100,Math.round(md)));micStop();V[w]=m;if(V.lo!=null&&V.hi!=null&&V.lo>=V.hi){const a=Math.min(V.lo,V.hi),b=Math.max(V.lo,V.hi);V.lo=a;V.hi=b===a?a+1:b}
   keep();say(w==='lo'?'נקלט הצליל הנמוך. עכשיו שיר את הגבוה.':'נקלט הצליל הגבוה.');if(w==='lo'&&V.hi==null){ui();return}ui();return}}
 else V.live=null;
 if(ts-V.t0>12000){micStop();say('לא נקלט צליל יציב. נסה שוב, קרוב יותר למיקרופון, ושיר "אההה" ארוך על צליל אחד.');ui();return}ui()}
async function listen(w){if(V.w){const was=V.w;micStop();if(was===w){say('');ui();return}}
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){say('המיקרופון לא זמין כאן. אפשר לבחור את הצליל עם − ו-+.');return}
 try{window.tnStop&&tnStop();window.cdStop&&cdStop();typeof drMicStop==='function'&&drMicStop()}catch{}audio();
 let st;try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:false}})}catch(e){say(e&&e.name==='NotFoundError'?'לא נמצא מיקרופון במכשיר.':'אין גישה למיקרופון כאן. אפשר לאשר גישה בהגדרות הדפדפן, או לבחור את הצליל עם − ו-+.');return}
 if($('#tools').hidden){st.getTracks().forEach(t=>t.stop());return}
 V.ms=st;const src=ac.createMediaStreamSource(st);V.an=ac.createAnalyser();V.an.fftSize=4096;src.connect(V.an);V.bf=new Float32Array(V.an.fftSize);V.hs=[];V.w=w;V.live=null;V.t0=performance.now();
 say(w==='lo'?'שיר את הצליל הכי נמוך שנוח לך, והחזק אותו שנייה.':'שיר את הצליל הכי גבוה שנוח לך, בלי להתאמץ, והחזק אותו שנייה.');ui();V.raf=requestAnimationFrame(frame)}
$('#vrBox').addEventListener('click',e=>{const d=e.target.closest('[data-vrd]'),p=e.target.closest('[data-vrp]'),m=e.target.closest('[data-vrm]'),t=e.target.closest('[data-vrt]');
 if(d){if(V.w){micStop()}const[w,s]=d.dataset.vrd.split(','),o=w==='lo'?'hi':'lo';let v=(V[w]??DEF[w])+(V[w]==null?0:+s);v=Math.max(28,Math.min(100,v));
  if(V[o]!=null&&(w==='lo'?v>=V[o]:v<=V[o])){say(w==='lo'?'הצליל הנמוך צריך להיות נמוך מהגבוה.':'הצליל הגבוה צריך להיות גבוה מהנמוך.');return}
  V[w]=v;keep();say('');play(v);ui();return}
 if(p){const v=V[p.dataset.vrp];if(v!=null)play(v,1.6);return}
 if(m){listen(m.dataset.vrm);return}
 if(t){const[tt,mi]=t.dataset.vrt.split(',').map(Number);chord({t:tt,min:!!mi});t.classList.add('pl');setTimeout(()=>t.classList.remove('pl'),3000);return}});
$('#vrX').onclick=()=>{micStop();V.lo=V.hi=null;keep();say('המנעד נמחק.');ui()};
addEventListener('hashchange',()=>setTimeout(()=>{if($('#tools').hidden&&V.w){micStop();ui()}},0));
ld();ui()})();
$('#sheet').addEventListener('wheel',()=>setTimeout(()=>scr.p=$('#sheet').scrollTop,30),{passive:true});$('#sheet').addEventListener('touchend',()=>scr.p=$('#sheet').scrollTop);
/* שליטה בקול בזמן נגינה: הפקודות לוחצות על אותם כפתורים של הנגן. הזיהוי נעשה בשירות הדיבור של הדפדפן. */
{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null,on=false,done={},lastCmd=0;
 const VC=[[/מההתחלה|מהתחלה|מהההתחלה|from the (top|start|beginning)|restart/i,()=>{seek(0);if(!P.on)toggle()},'מההתחלה'],
  [/עצור|תעצור|הפסק|תפסיק|עצירה|stop|pause/i,()=>{if(P.on)toggle()},'עצור'],
  [/נגן|תנגן|המשך|תמשיך|התחל|play|start|resume|continue/i,()=>{if(!P.on)toggle()},'נגן'],
  [/(סולם|טון)\s*(למעלה|גבוה|יותר גבוה)|העלה סולם|העלה טון|key up|higher/i,()=>$('#k\\+').click(),'סולם למעלה'],
  [/(סולם|טון)\s*(למטה|נמוך|יותר נמוך)|הורד סולם|הורד טון|key down|lower/i,()=>$('#k-').click(),'סולם למטה'],
  [/לאט|האט|תאט|slower|slow down/i,()=>$('#s-').click(),'לאט יותר'],
  [/מהר|האץ|תאיץ|faster|speed up/i,()=>$('#s\\+').click(),'מהר יותר'],
  [/אחורה|שורה קודמת|back|previous/i,()=>$('#bB').click(),'אחורה'],
  [/קדימה|שורה הבאה|next|forward/i,()=>$('#bF').click(),'קדימה']];
 const B=$('#vC');window.vcRun=txt=>{if($('#song').hidden)return null;for(const[re,fn,name]of VC)if(re.test(txt)){fn();toast('שמעתי: '+name);return name}return null};
 function vcStop(){on=false;B.setAttribute('aria-pressed','false');if(rec)try{rec.abort()}catch{}rec=null}window.vcStop=vcStop;
 function vcStart(){if(!SR)return;on=true;done={};B.setAttribute('aria-pressed','true');rec=new SR();rec.lang=document.documentElement.lang==='en'?'en-US':'he-IL';rec.continuous=true;rec.interimResults=true;rec.maxAlternatives=3;
  rec.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++){if(done[i])continue;const r=e.results[i],alts=[...r].map(a=>a.transcript.trim()).filter(Boolean);
   for(const a of alts){if(Date.now()-lastCmd<700)break;if(vcRun(a)){done[i]=1;lastCmd=Date.now();break}}}};
  rec.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed'){vcStop();toast('השליטה בקול לא זמינה כאן. אפשר לאשר מיקרופון ודיבור בהגדרות הדפדפן')}else if(e.error==='audio-capture'){vcStop();toast('לא נמצא מיקרופון במכשיר')}};
  rec.onend=()=>{if(!on)return;done={};setTimeout(()=>{if(!on)return;try{rec.start()}catch{vcStop()}},250)};
  try{rec.start();if(!load('vcSeen',false)){save('vcSeen',true);toast('אני מקשיב. אמור: נגן, עצור, מההתחלה, קדימה, אחורה, לאט יותר, מהר יותר, סולם למעלה או סולם למטה')}}catch{vcStop()}}
 if(SR){B.hidden=false;B.onclick=()=>on?vcStop():vcStart();addEventListener('hashchange',()=>setTimeout(()=>{if($('#song').hidden&&on)vcStop()},60));document.addEventListener('visibilitychange',()=>{if(document.hidden&&on)vcStop()})}}
/* Bluetooth page-turner pedal: PageDown/PageUp, or two keys the player taught it in the profile (stored in hk.prof as pk). pm = what it does: song (next song in a set list), line (lines, then the next song at the end), play (forward = play/stop) */
const pdDir=e=>{const k=PF.pk||{};if(k.f&&e.key===k.f)return 1;if(k.b&&e.key===k.b)return -1;return e.key==='PageDown'?1:e.key==='PageUp'?-1:0};
const pedal=d=>{const m=PF.pm||'song',L=P.list,last=()=>{try{return lineAt(beat())>=P.b.lines.length-1}catch{return false}};
 if(m==='play'){d>0?(syn?tap():toggle()):step(-1);return}
 if(m==='line'){if(d>0){L&&last()?nextSong():step(1)}else{L&&atTop()?prevSong():step(-1)}return}
 if(d>0){L?nextSong():step(1)}else{L&&atTop()?prevSong():step(-1)}};
addEventListener('keydown',e=>{if($('#song').hidden||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&e.target.type!=='range')return;const pd=pdLrn?0:pdDir(e);if(pd&&!e.repeat){e.preventDefault();pedal(pd);return}if(pd)return;const b=e.target.tagName==='BUTTON';if(e.code==='Space'&&!b){e.preventDefault();syn?tap():toggle()}else if(e.shiftKey&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&e.target.type!=='range'&&(e.key==='ArrowLeft'||e.key==='ArrowRight')&&orig()&&$('#wfMk')&&!$('#wfMk').hidden){e.preventDefault();const f=(e.key==='ArrowLeft')===(document.documentElement.dir!=='ltr');wfSk(f?5:-5)}else if(e.target.type!=='range'&&e.key==='ArrowLeft')step(1);else if(e.target.type!=='range'&&e.key==='ArrowRight')step(-1);else if(e.code==='KeyL')loopLine();else if(e.key==='Escape'){stage(false);$('#pop').hidden=true}});
/* 30.12: מקשי מספרים למיקסר, לנגנים עם מקלדת או דוושה שמדמה מקשים: 1 עד 6 מכבים ומדליקים כלי (לפי הסדר במיקסר), Shift ומספר לסולו, 0 מחזיר את כולם.
   עובד גם על הכלים של השיר המקורי וגם על להקת הליווי, דרך אותו mix (hk.mix), בלי מפתח חדש */
/* 31.12: מיקס לכל שיר מקורי (כפתור "זכור את המיקס לשיר הזה" במיקסר). נשמר בתוך הרשומה של ההקלטה, RC[id].mx ב-hk.rec, בלי מפתח חדש: [עוצמה, כבוי, סולו, ימין ושמאל] לכל כלי. בפתיחת השיר המיקס שלו חוזר, וביציאה חוזר המיקס הרגיל. בזמן שמיקס של שיר פעיל, hk.mix ממשיך לשמור את המיקס הרגיל (mxG) */ var mxCur=null,mxG=null,mxT=0;const recNm=id=>{let n=RC[id]?.name||'';try{n=decodeURIComponent(n)}catch{}return n.replace(/\.[a-z0-9]{2,5}$/i,'')};const mxPk=()=>Object.fromEntries(STEMS.map(([k])=>{const m=mix[k];return[k,[Math.round(m.v*1000)/1000,m.m?1:0,m.s?1:0,typeof m.q==='number'?Math.round(m.q*1000)/1000:0]]})),mxSn=()=>Object.fromEntries(STEMS.map(([k])=>[k,{...mix[k]}])),mxOn=()=>!!(mxCur&&RC[mxCur]?.mx),mxAll=()=>{save('mix',mix);gains();pans();if(ac&&rg)rgain()}; function mxSync(){const id=stm()?tape.id:null;if(id===mxCur)return 0;mxCur=id;if(id&&RC[id]){/* כל שיר מקורי מתחיל בדיוק כמו המקור (כל הכלים מלאים ופתוחים), והשינויים שלו נשמרים לבד */if(!mxG)mxG=mxSn();const X=RC[id].mx&&typeof RC[id].mx==='object'?RC[id].mx:{};for(const[k]of STEMS){const a=Array.isArray(X[k])?X[k]:[1,0,0,0];mix[k]={...mix[k],v:+a[0]||0,m:!!a[1],s:!!a[2],q:+a[3]||0}}abO=false;mxAll();return 1}if(mxG){for(const[k]of STEMS)if(mxG[k])mix[k]=mxG[k];mxG=null;mxAll();return 1}return 0} function mxKeep(){const id=mxCur;if(!id||!RC[id])return;clearTimeout(mxT);mxT=setTimeout(()=>{if(mxCur!==id||!RC[id])return;const p=mxPk();if(JSON.stringify(p)!==JSON.stringify(RC[id].mx)){RC[id].mx=p;save('rec',RC)}},300)} function mxTog(){for(const[k]of STEMS)mix[k]={...mix[k],v:1,m:false,s:false,q:0};mixed();toast('השיר חזר לצליל המקורי המלא')} window.__mx=()=>({cur:mxCur,on:mxOn(),g:!!mxG,mx:mxCur&&RC[mxCur]?.mx||null,mix:mxPk()}); /* 31.12: השווה למקור (כפתור במיקסר ומקש O): מעבר חלק בין השילוב שלך לבין השיר המקורי המלא, ובחזרה */
function lrnSet(v,q){if(v&&!lrnAny()){lrn=false;mixUi();if(!q)toast('כבה קודם במיקסר את הכלי שאתה מנגן, ואז הוא יישמע חזק ושאר הכלים בשקט');return}if(v&&orig()&&!stm()){lrn=false;mixUi();if(!q)toast('כדי לשמוע את החלק שלך מתוך השיר המקורי, צריך קודם להפריד אותו לכלים');return}lrn=!!v;if(lrn&&abO)abO=false;gains();mixUi();if(!q)toast(lrn?'הכלי שאתה מנגן נשמע עכשיו חזק, ושאר הכלים בשקט. לחיצה נוספת חוזרת לנגן במקומו':'הכלי שלך שוב שקט, ואתה מנגן במקומו')}
addEventListener('hashchange',()=>{if(lrn&&!/^#song-/.test(location.hash))lrnSet(false,1)});
function abSet(v,q){const o=orig();abO=!!v&&o;if(ac&&rg)rgain();mixUi();if(!q)toast(!o?'צרף את השיר המקורי כדי להשוות אליו':abO?'השיר המקורי המלא, בלי השינויים שלך במיקסר. לחיצה נוספת מחזירה לשילוב שלך':'חזרה לשילוב שלך')}
addEventListener('hashchange',()=>{if(abO&&!/^#song-/.test(location.hash))abSet(false,1)});
window.__ab=()=>({on:abO,rg:!!rg,g:rg?{dry:rg.dry.gain.value,wet:rg.wet.gain.value,s2:rg.s2.gain.value,mn:rg.mn.gain.value,og:rg.og.gain.value,st:Object.fromEntries(STEMS.map(([k])=>[k,[+rg.st[k].gain.value.toFixed(3),+rg.ps[k].gain.value.toFixed(3)]]))}:null});
const mxName=k=>{const t=STEMS.find(x=>x[0]===k);return k==='strings'&&orig()&&stm()?'שאר הכלים':t?t[1]:k};
function mxKey(n,solo){if(!n){for(const[x]of STEMS){mix[x].m=false;mix[x].s=false}mixed();return 'כל הכלים מנגנים'}
 const st=STEMS[n-1];if(!st)return '';const k=st[0],N=mxName(k),S=orig()&&stm();if(Array.isArray(S)&&!S.includes(k))return 'אין בהקלטה הזו ערוץ נפרד ל'+N;
 if(solo){mix[k].s=!mix[k].s;mixed();return(mix[k].s?'סולו: ':'הסולו בוטל: ')+N}
 mix[k].m=!mix[k].m;if(!mix[k].m&&!mix[k].v)mix[k].v=.8;mixed();return(mix[k].m?'כבוי: ':'דולק: ')+N}
addEventListener('keydown',e=>{if($('#song').hidden||e.ctrlKey||e.metaKey||e.altKey||e.repeat||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.target.isContentEditable)return;if(pdLrn||pdDir(e))return;
 const m=/^(?:Digit|Numpad)([0-6])$/.exec(e.code||'');if(!m)return;e.preventDefault();const t=mxKey(+m[1],e.shiftKey);if(t)toast(t)});

/* ---------- library ---------- */
let flt={k:'',lv:'',ar:'',bp:'',ky:'',mt:'',kn:new Set(load('known',['Am','C','G','Em']))};const chOf=s=>chs(s.text);
const FB=[['','הכול'],['I','ישראלי'],['W','לועזי'],['F','עם מילים מלאות'],['D','מקוריים'],['N','שלי'],['V','מועדפים'],['R','הרפרטואר שלי'],['קל','קלים לגיטרה']];
$('#fl').innerHTML=FB.map(([k,n])=>`<button class="btn" data-lv="${k}">${n}</button>`).join('');
$('#fl').insertAdjacentHTML('beforeend','<button class="btn" data-rnd>שיר אקראי</button><button class="btn" data-kno aria-pressed="false">רק אקורדים שאני מכיר</button>');
$('#fl').onclick=e=>{if('rnd'in e.target.dataset){const RO=rpAll(),A=all().filter(s=>!flt.k||s.c===flt.k||(flt.k==='V'&&fav.includes(s.id))||(flt.k==='R'&&rpOf(s.id,RO)>0)||(flt.k==='F'&&(s.free||s.c==='D'))||(flt.k==='קל'&&s.level==='קל')).filter(lfOk);const L=A.length?A:all(),s=L[Math.floor(Math.random()*L.length)];if(s)location.hash='song-'+P.lm+'-'+s.id;return}if('lv'in e.target.dataset){flt.k=e.target.dataset.lv;flt.ar='';lib()}};$('#ar').onclick=e=>{if('ar'in e.target.dataset){flt.ar=flt.ar===e.target.dataset.ar?'':e.target.dataset.ar;lib()}};$('#q').oninput=()=>{PRGC=null;lib()};$('#fl').addEventListener('click',e=>{const b=e.target.closest('[data-kno]');if(!b)return;flt.kno=!flt.kno;b.setAttribute('aria-pressed',flt.kno);lib()});
const sig=s=>{const r=rnd(s.id+s.title),a=r()*6,b=2+r()*3,c=1+r()*4;return`<svg viewBox="0 0 150 44" fill="none" stroke="currentColor" aria-hidden="true">${[0,1,2,3,4,5,6].map(j=>`<path opacity="${.25+j*.1}" d="M${Array.from({length:51},(_,i)=>{const u=i/50;return(u*150).toFixed(1)+' '+(22+20*(.2+j*.13)*Math.sin(Math.PI*u)*Math.sin(u*b*3+a+j*.22)*Math.cos(u*c*2+j*.12)).toFixed(1)}).join('L')}"/>`).join('')}</svg>`};
const HERO={c:['כל האקורדים. בלי רעש.','חפש שיר, פתח ונגן. גלילה אוטומטית, שינוי סולם, קאפו ואצבוע לכל אקורד.'],p:['כבה את הכלי שלך. נגן במקומו.','כל מיתר הוא כלי אחד בשיר. גרור אותו כדי לקבוע עוצמה, או כבה אותו והחלק הזה שלך.'],b:['חפש שיר. בחר איך לנגן.','אקורדים, מילים כשיש לך אותן, או פלייבק עם ערוץ לכל כלי וערוץ מטרונום.']};
/* ---------- forgiving search: niqqud, final letters, punctuation, ו/י spelling, one typo in longer words ---------- */
const FIN={'ך':'כ','ם':'מ','ן':'נ','ף':'פ','ץ':'צ'};
const nz=t=>String(t||'').replace(/[־׀׃׆]/g,' ').normalize('NFD').replace(/[̀-֑ͯ-ׇ]/g,'').toLowerCase().replace(/[ךםןףץ]/g,c=>FIN[c]).replace(/['"`׳״’‘“”]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const sk=w=>w.length>2?w[0]+w.slice(1).replace(/[וי]/g,''):w;
const TC=new Map();const tP=t=>{let o=TC.get(t);if(!o){const w=nz(t).split(' ');o={n:' '+w.join(' ')+' ',k:' '+w.map(sk).join(' ')+' ',w:w.map(sk)};if(TC.size>8000)TC.clear();TC.set(t,o)}return o};
let QK=null,QV=[];const qP=q=>{if(q!==QK){QK=q;QV=nz(q).split(' ').filter(Boolean).map(x=>({n:x,k:sk(x)}))}return QV};
const lev1=(a,b)=>{if(a===b)return true;const la=a.length,lb=b.length;if(Math.abs(la-lb)>1)return false;let i=0;while(i<la&&i<lb&&a[i]===b[i])i++;
 if(la===lb)return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));return la>lb?a.slice(i+1)===b.slice(i):a.slice(i)===b.slice(i+1)};
/* חיפוש באותיות לטיניות לשירים בעברית לפי הצליל: "arik einstein", "yerushalayim shel zahav", "shlomo artzi" */
let TL=0,TLn=0;const HSK={'ב':'b','ג':'g','ד':'d','ז':'z','ח':'k','ט':'t','ת':'t','כ':'k','ק':'k','ל':'l','מ':'m','נ':'n','ס':'s','ש':'s','צ':'c','ר':'r','פ':'p'};
const heSk=w=>{let o='';for(let i=0;i<w.length;i++){const c=w[i];if(c==='ו'&&w[i+1]==='ו'){o+='b';i++;continue}const m=HSK[c];if(m&&o[o.length-1]!==m)o+=m}return o};
const laSk=w=>w.replace(/tz|ts|tch/g,'C').replace(/sch|sh/g,'s').replace(/ch|kh|ck/g,'K').replace(/ph/g,'p').replace(/th/g,'t').replace(/x/g,'ks').replace(/[cq]/g,'k').replace(/f/g,'p').replace(/[vw]/g,'b').replace(/j/g,'g').replace(/[aeiouyh]/g,'').replace(/C/g,'c').replace(/K/g,'k').replace(/(.)\1+/g,'$1');
const TLC=new Map();const tlW=t=>{let o=TLC.get(t);if(!o){o=[];for(const w of nz(t).split(' ')){if(!/[\u05d0-\u05ea]/.test(w))continue;o.push(heSk(w));if(w.length>2&&'והבלמשכ'.includes(w[0]))o.push(heSk(w.slice(1)))}if(TLC.size>8000)TLC.clear();TLC.set(t,o)}return o};
const laQ=q=>nz(q).split(' ').filter(w=>/^[a-z]+$/.test(w)).map(laSk).filter(Boolean);
const tlOk=q=>/[a-z]/.test(q)&&!/[\u05d0-\u05ea]/.test(q);
const tlEq=(t,q)=>{const Q=laQ(q),W=tlW(t);return Q.length>0&&Q.every(k=>W.includes(k))};const tlHit=(t,q)=>{if(!tlOk(q))return false;const Q=laQ(q);if(!Q.length)return false;const W=tlW(t);if(!W.length)return false;const ok=Q.every(k=>W.some(w=>k.length===1?w===k:w.startsWith(k)||(k.length>=4&&w.length>=k.length-1&&lev1(k,w))||(k.length>=4&&w.length>k.length&&lev1(k,w.slice(0,k.length)))));if(ok)TLn++;return ok};
const qHit=(t,q,nt)=>{const Q=qP(q);if(!Q.length)return true;const T=tP(t);return (Q.every(x=>T.n.includes(x.n)||T.k.includes(x.k)||(x.k.length>=5&&T.w.some(w=>lev1(x.k,w)||(w.length>x.k.length&&lev1(x.k,w.slice(0,x.k.length)))))))||(TL>0&&!nt&&tlHit(t,q))};
const qSc=(t,q)=>{const Q=qP(q),T=tP(t);return Q.every(x=>T.n.includes(x.n))?2:Q.every(x=>T.n.includes(x.n)||T.k.includes(x.k))?1:TL>0&&tlEq(t,q)?.5:0};
const hit1=(s,q)=>!q||qHit(s.title+' '+(s.artist||''),q)||(!s.prot&&!!s.text&&qHit(s.text.replace(/\[[^\]]*\]/g,' '),q,1));
/* a query made only of chords ("Am G C") finds songs that use all of them */
const cN=c=>{const p=parse(c);return p?nm(p,0,false):null};
const chQ=raw=>{const t=raw.trim().split(/[\s,]+/).filter(Boolean);if(t.length<2||t.some(x=>x.length>7))return null;const C=t.map(x=>cN(x[0].toUpperCase()+x.slice(1)));return C.every(Boolean)?[...new Set(C)]:null};
const chHas=(s,C)=>{if(!C||!s.text)return false;const H=new Set(chOf(s).map(cN));return C.every(c=>H.has(c))};
const knOk0=s=>!!s.text&&chOf(s).length>0&&chOf(s).every(c=>flt.kn.has(c));
/* ---------- known chords + capo: a song is also playable when, with a capo (guitar, ukulele) or in another key (other instruments), every chord becomes one the player already knows. The choice to include these is kept in hk.prof (knx), no new key ---------- */
const knCap=()=>['guitar','uke','ukulele'].includes(PF.inst);const knX=()=>PF.knx!==false;
const knK=(c,d)=>{const p=parse(c);return p?((p.r+d+120)%12)+'|'+p.q+'|'+(p.b==null?'':(p.b+d+120)%12):null};
let knM={sig:'',m:new Map()};
function knFit(s){if(!s.text)return null;const C=chOf(s);if(!C.length)return null;const sig=[...flt.kn].sort().join(',')+'|'+knCap()+'|'+knX();if(knM.sig!==sig)knM={sig,m:new Map()};const ck=s.id+'|'+s.text.length;if(knM.m.has(ck))return knM.m.get(ck);
 let r=null;if(C.every(c=>flt.kn.has(c)))r={d:0};else if(knX()){const K=new Set([...flt.kn].map(c=>knK(c,0)).filter(Boolean));const ok=d=>C.every(c=>K.has(knK(c,d)));
  if(knCap()){for(let n=1;n<=7;n++)if(ok(-n)){r={c:n};break}}else{for(const d of [1,-1,2,-2,3,-3,4,-4,5,-5,6])if(ok(d)){r={t:d};break}}}
 knM.m.set(ck,r);return r}
const knOk=s=>!!knFit(s);
const knSw=()=>{const A=all().filter(x=>x.text),ex=A.filter(x=>knFit(x)?.d===0).length,mv=knX()?A.filter(x=>{const f=knFit(x);return f&&f.d!==0}).length:0;return`<div class="knS"><button type="button" class="btn" data-knx aria-pressed="${knX()}">${lsTr(knCap()?'גם שירים שמתנגנים עם קאפו':'גם שירים שמתנגנים בסולם אחר')}</button><span class="small">${knX()&&mv?`${ex} ${lsTr('בסולם המקורי')} · ${mv} ${lsTr(knCap()?'עם קאפו, והקאפו נקבע לבד כשפותחים':'בסולם אחר, והסולם עובר לבד כשפותחים')}`:`${ex} ${lsTr('בסולם המקורי')}`}</span></div>`};
document.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('[data-kgo]');if(g){flt.kno=true;const kb=$('#fl [data-kno]');if(kb)kb.setAttribute('aria-pressed','true')}const b=e.target.closest&&e.target.closest('[data-knx]');if(!b)return;PF.knx=!knX();savePf();lib();const n=$('#songs [data-knx]');if(n)n.focus()});const knR=s=>{const f=knFit(s);return!f?99:f.d===0?0:f.c||Math.abs(f.t)};
const knKey=(s,d)=>{const p=parse(s.key||'');return p?nm({r:p.r,q:/^m/.test(p.q)?'m':'',b:null},d,isFlat((p.r+d+120)%12,/^m/.test(p.q))):''};
const knTag=s=>{if(!flt.kno)return'';const f=knFit(s);if(!f||f.d===0)return'';return f.c?`<span class="knT" data-kc="${f.c}">${lsTr('עם קאפו')} ${f.c}</span>`:`<span class="knT" data-kt="${f.t}">${lsTr('לנגן בסולם')} <bdi class="ltr">${esc(knKey(s,f.t))}</bdi></span>`};
let knPend=null;
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('#songs a.sg');if(!a)return;const t=a.querySelector('.knT');const m=/#song-[cpb]-(.+)$/.exec(a.getAttribute('href')||'');knPend=t&&m?{id:decodeURIComponent(m[1]),c:+t.dataset.kc||0,t:+t.dataset.kt||0}:null},true);
function knApply(){const k=knPend;knPend=null;if(!k||!P.song||P.song.id!==k.id)return;
 if(k.c){if(capoOf(P.song)!==k.c)capoSet(k.c)}else if(k.t&&P.tr!==k.t){const was=P.tr;trans(k.t-P.tr);ui();toast(lsTr(k.m||'הסולם הועבר כדי שכל האקורדים יהיו מוכרים לך')+': '+P.b.key,()=>{trans(was-P.tr);ui()})}}
const knNote=()=>flt.kn.size?`<p class="small" style="margin:0 0 8px">רק שירים שכל האקורדים בהם מתוך: <bdi class="ltr">${[...flt.kn].map(esc).join(', ')}</bdi>. <a href="#lab">לשנות את הרשימה במעבדה</a></p>${knSw()}`:`<p class="small" style="margin:0 0 8px">עוד לא סימנת אקורדים שאתה מכיר. <a href="#lab">לסמן אותם במעבדה</a></p>`;
const cvs=s=>{const r=rnd('cv'+s.id+s.title),h=Math.floor(r()*360),h2=(h+40+Math.floor(r()*70))%360;return`background:linear-gradient(135deg,hsl(${h} 62% 42%),hsl(${h2} 70% 16%))`},cover=(s,cl='')=>`<span class="cv ${cl}" style="${cvs(s)}" aria-hidden="true">${sig(s)}</span>`;
const row=s=>{const rn=rpOf(s.id,libRO);return`<a class="sg" href="#song-${P.lm}-${esc(s.id)}">${cover(s)}<div><b><bdi>${esc(s.title)}</bdi></b><span class="small"><bdi>${esc(s.artist||'')}</bdi></span>${rn?`<span class="rpT" data-r="${rn}">${RPI(rn)}${lsTr(RPN[rn])}</span>`:''}${knTag(s)}</div><div>${chOf(s).slice(0,7).map(x=>`<span class="tag">${esc(x)}</span>`).join('')}</div><span class="lv small">${esc(s.level)}</span></a>`};
const mini=(s,i)=>`<li><a href="#song-${P.lm}-${esc(s.id)}"><span class="nm">${i+1}</span>${cover(s)}<span><b><bdi>${esc(s.title)}</bdi></b><span class="small"><bdi>${esc(s.artist||'')}</bdi></span></span></a></li>`;
function disc(q){const D=$('#disc');D.hidden=!!(q||flt.k||flt.ar||flt.kno);if(D.hidden)return;const A=all().filter(s=>s.c!=='N'),any=A.some(s=>pop(s)>0),top=any?A.filter(s=>pop(s)>0).sort((a,b)=>pop(b)-pop(a)).slice(0,6):A.filter(s=>s.level==='קל'&&s.c!=='D').slice(0,6),cat=A.filter(s=>s.c==='I'||s.c==='W'),nw=[...cat.filter(s=>s.added).sort((a,b)=>b.added.localeCompare(a.added)),...CATS.slice().reverse()].filter((s,i,a)=>a.indexOf(s)===i).slice(0,6),rc=recent.map(find).filter(s=>s&&!TMP[s.id]).slice(0,6),fy=(()=>{/* for you: songs like the ones you opened lately (same artist first, then shared chords and the same level) */const R=recent.slice(0,12).map(find).filter(s=>s&&!TMP[s.id]);if(!R.length)return[];const seen=new Set(recent),ar=new Set(R.map(s=>s.artist).filter(Boolean)),ch=new Set(R.flatMap(s=>chOf(s).slice(0,7))),lv=R[0].level;return A.filter(s=>!seen.has(s.id)&&!TMP[s.id]).map(s=>{let v=(s.artist&&ar.has(s.artist)?4:0)+(s.level===lv?1:0)+pop(s)*.01;for(const x of chOf(s).slice(0,7))if(ch.has(x))v+=.5;return[s,v]}).filter(x=>x[1]>=1.5).sort((a,b)=>b[1]-a[1]).slice(0,6).map(x=>x[0])})();
 const col=(h,sub,L,empty)=>`<div class="dcol"><h3>${h}</h3><p class="small">${sub}</p>${L.length?`<ol>${L.map(mini).join('')}</ol>`:`<p class="small" style="padding-top:10px">${empty}</p>`}</div>`;
 D.innerHTML=`<div class="disc">${fy.length?col('בשבילך','לפי השירים שפתחת לאחרונה',fy,''):''}${col(any?'הכי מנוגנים':'מומלצים להתחלה',any?'לפי הנגינות שלך במכשיר הזה':'שירים קלים לפתוח בהם',top,'')}${col('חדשים בקטלוג','השירים שנוספו אחרונים',nw,'')}<div class="dcol"><h3>נצפו לאחרונה</h3><p class="small">השירים שפתחת לאחרונה</p>${seenOl(6,'שירים שתפתח יופיעו כאן.')}</div></div><p class="dmore"><a href="#charts">לכל המצעדים</a></p>`}
/* ---------- catalog: titles and artists only (no lyrics, no chords) ---------- */
const GN={z:'זמר עברי',r:'רוק',p:'פופ',m:'מזרחית',h:'היפ הופ',a:'אלטרנטיבי',P:'פופ',R:'רוק',H:'היפ הופ',N:'R&B ונשמה',C:'קאנטרי',L:'לטיני',D:'דאנס ודיסקו'};
const mHash=s=>{let a=5381,b=52711;for(const c of s){const k=c.codePointAt(0);a=(Math.imul(a,33)^k)>>>0;b=(Math.imul(b,31)+k)>>>0}return a.toString(36)+b.toString(36).slice(0,3)};
const META=String(window.META||'').split('\n').filter(l=>l.split('|').length>=5).map(l=>{const[c,title,artist,year,g,f]=l.split('|');return{id:'m'+mHash(title.toLowerCase()+'|'+artist.toLowerCase()),c,title,artist,year,dec:/^\d{4}/.test(year)?year.slice(0,3)+'0':'',g:g||'',one:f==='1'}});
const MI={};for(const s of META)MI[s.id]=s;
const decL=d=>d?(+d<2000?'שנות ה־'+d.slice(2):'שנות ה־'+d):'';
const mArt=a=>a.split(/\s*(?:,|&|\band\b|\bfeaturing\b|\bfeat\.|\bft\.|\bwith\b|\bx\b|\/)\s*/i).map(x=>x.trim()).filter(Boolean);
const byArtist=v=>{const l=v.toLowerCase();return META.filter(s=>s.artist===v||mArt(s.artist).some(x=>x.toLowerCase()===l)).sort((a,b)=>(a.year||'').localeCompare(b.year||''))};
const aLink=a=>`<a style="color:inherit" href="#artist-${encodeURIComponent(a)}"><bdi>${esc(a)}</bdi></a>`;
const oneL=s=>s.c==='W'?'מקום 1 בבילבורד':'מקום 1 במצעד השנתי';
const mrow=s=>`<a class="mr" href="#meta-${s.id}"><span><b><bdi>${esc(s.title)}</bdi></b><span class="small"><bdi>${esc(s.artist)}</bdi></span></span><span class="small y">${esc(s.year)}</span><span class="small g">${GN[s.g]||''}</span>${s.one?`<span class="tag">${oneL(s)}</span>`:'<span></span>'}</a>`;
const outL=q=>{const e=encodeURIComponent(q);return`<a class="ctl" href="https://www.youtube.com/results?search_query=${e}" target="_blank" rel="noopener">יוטיוב</a><a class="ctl" href="https://music.apple.com/search?term=${e}" target="_blank" rel="noopener">Apple Music</a><a class="ctl" href="https://open.spotify.com/search/${e}" target="_blank" rel="noopener">Spotify</a>`};
const mHit=(s,q)=>qHit(s.title+' '+s.artist,q);
function metaPg(id){const s=MI[id],B=$('#brw');if(s)seenM(id);if(!s){B.innerHTML=`<p class="small"><a style="color:inherit" href="#catalog">הקטלוג</a></p><h1>השיר לא נמצא</h1><p>אולי הקישור ישן. אפשר לחפש אותו <a href="#catalog">בקטלוג</a>.</p>`;return}
 const more=byArtist(mArt(s.artist)[0]||s.artist).filter(x=>x!==s).slice(0,12),mine=notes.find(n=>n.title===s.title&&(n.artist||'')===s.artist);
 B.innerHTML=`<p class="small"><a style="color:inherit" href="#catalog">הקטלוג</a> / ${aLink(s.artist)}</p><h1><bdi>${esc(s.title)}</bdi></h1>
 <p class="small" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">${mArt(s.artist).map(aLink).join(' · ')}<span>${esc(s.year)}</span>${GN[s.g]?`<span>${GN[s.g]}</span>`:''}${s.one?`<span class="tag">${oneL(s)}</span>`:''}</p>
 <div class="lic"><h3>אקורדים ומילים יגיעו אחרי רישוי</h3><p class="small">השיר מוגן בזכויות יוצרים, ולכן מופיעים כאן רק השם והאמן. כדי להציג מילים ואקורדים צריך רישיון מבעלי הזכויות${s.c==='I'?', ובישראל דרך אקו״ם':''}. בינתיים אפשר לרשום את האקורדים שלך בעותק פרטי במחברת, או לייבא קובץ שיש לך רישיון עליו.</p>
 <div class="chips">${mine?`<a class="btn gold" href="#notebook" data-mo="${esc(mine.id)}">פתח את העותק שלך</a>`:`<button class="btn gold" data-mn>רשום אקורדים משלך</button>`}<a class="btn gold" href="#file" data-mf>זהה אקורדים מקובץ שלך</a><a class="btn" href="#profile">ייבוא קובץ מורשה</a></div></div>
 <h3 style="margin-top:8px">להאזנה</h3><div class="chips">${outL(s.title+' '+s.artist)}</div>
 ${more.length?`<div class="hd"><h2>עוד של <bdi>${esc(mArt(s.artist)[0])}</bdi></h2></div><div>${more.map(mrow).join('')}</div>`:''}`;
 const nb1=B.querySelector('[data-mn]');if(nb1)nb1.onclick=()=>toNote({title:s.title,artist:s.artist},1);const mo=B.querySelector('[data-mo]');if(mo)mo.onclick=()=>{cur=mo.dataset.mo};B.querySelector('[data-mf]').onclick=()=>{fFor={title:s.title,artist:s.artist};fHint()}}
/* ---------- charts (#charts): official year charts plus what was opened and played on this device ---------- */
const mmini=(s,i)=>`<li><a href="#meta-${s.id}"><span class="nm">${i+1}</span>${cover(s)}<span><b><bdi>${esc(s.title)}</bdi></b><span class="small"><bdi>${esc(s.artist)}</bdi> · ${esc(s.year)}</span></span></a></li>`;
const seenList=n=>{const o=[];recent.forEach(id=>{const s=TMP[id]?null:find(id);if(s)o.push({s,m:0,t:seenT[id]||0})});mrec.forEach(id=>{const s=MI[id];if(s)o.push({s,m:1,t:seenT[id]||0})});return o.sort((a,b)=>b.t-a.t).slice(0,n)};
const seenOl=(n,empty)=>{const L=seenList(n);return L.length?`<ol>${L.map((x,i)=>x.m?mmini(x.s,i):mini(x.s,i)).join('')}</ol>`:`<p class="small" style="padding-top:10px">${empty}</p>`};
const yrN=s=>+(String(s.year||'').match(/\d{4}/)||[0])[0];
const mixL=(a,b,n)=>{const o=[];for(let i=0;o.length<n&&(i<a.length||i<b.length);i++){if(a[i])o.push(a[i]);if(b[i]&&o.length<n)o.push(b[i])}return o};
let CK='';
function chartsPg(){const B=$('#brw'),byY=(a,b)=>yrN(b)-yrN(a)||(b.one-a.one),pick=(c,f,n)=>META.filter(s=>s.c===c&&f(s)).sort(byY).slice(0,n);
 const hotOf=c=>pick(c,s=>s.one,10),hot=CK?hotOf(CK):mixL(hotOf('I'),hotOf('W'),10),hs=new Set(hot);
 const newOf=c=>pick(c,s=>!hs.has(s),10),nw=CK?newOf(CK):mixL(newOf('I'),newOf('W'),10);
 const A=all().filter(s=>s.c!=='N'&&pop(s)>0).sort((a,b)=>pop(b)-pop(a)).slice(0,10);
 const col=(h,sub,body)=>`<div class="dcol"><h3>${h}</h3><p class="small">${sub}</p>${body}</div>`,ol=(L,f,empty)=>L.length?`<ol>${L.map(f).join('')}</ol>`:`<p class="small" style="padding-top:10px">${empty}</p>`;
 B.innerHTML=`<p class="small"><a style="color:inherit" href="#${{c:'chords',p:'playback',b:'both'}[P.lm]}">כל השירים</a> / <span>מצעדים</span></p><h1>מצעדים</h1>
 <p class="small">המצעדים בנויים ממצעדים רשמיים לפי שנה. מה שפתחת ומה שניגנת נספר רק במכשיר הזה.</p>
 <div class="chips" id="chk" role="group" aria-label="סוג">${[['','ישראלי ולועזי'],['I','ישראלי'],['W','לועזי']].map(([v,t])=>`<button class="btn" data-ck="${v}" aria-pressed="${CK===v}">${t}</button>`).join('')}</div>
 <div class="disc chg">${col('הכי חדשים','השירים החדשים ביותר בקטלוג, לפי שנה',ol(nw,mmini,'אין עדיין שירים כאן.'))}${col('להיטי מקום 1','שירים שהגיעו למקום 1, מהחדשים לישנים',ol(hot,mmini,'אין עדיין שירים כאן.'))}${col('נצפו לאחרונה','שירים שפתחת במכשיר הזה',seenOl(10,'שירים שתפתח יופיעו כאן.'))}${col('הכי מנוגנים אצלך','לפי הנגינות במכשיר הזה',ol(A,mini,'עוד לא ניגנת שירים במכשיר הזה.'))}</div>
 <p class="dmore"><a href="#catalog">הקטלוג המלא</a></p>`;
 $('#chk').onclick=e=>{const b=e.target.closest('[data-ck]');if(!b)return;CK=b.dataset.ck;chartsPg();const f=$('#chk [aria-pressed="true"]');if(f)f.focus()}}
const CF={t:'',d:'',g:'',q:'',s:'a',n:100};
function catList(){const L=$('#cl');if(!L)return;const q=kbFix(CF.q.trim().toLowerCase(),CF.q);
 let R=META.filter(s=>(!CF.t||s.c===CF.t)&&(!CF.d||s.dec===CF.d)&&(!CF.g||(GN[s.g]||'')===CF.g)&&(!q||mHit(s,q)));
 const he=(a,b)=>a.localeCompare(b,'he'),k={a:s=>s.artist,d:s=>s.dec,g:s=>GN[s.g]||'ללא סגנון',t:null}[CF.s];
 R.sort(CF.s==='a'?(a,b)=>he(a.artist,b.artist)||(a.year||'').localeCompare(b.year||''):CF.s==='d'?(a,b)=>(b.dec||'').localeCompare(a.dec||'')||he(a.artist,b.artist):CF.s==='g'?(a,b)=>he(GN[a.g]||'ת',GN[b.g]||'ת')||he(a.artist,b.artist):(a,b)=>he(a.title,b.title));
 let o='',last=null;for(const s of R.slice(0,CF.n)){if(k){const g=k(s);if(g!==last){last=g;o+=`<div class="cg">${CF.s==='a'?aLink(g):CF.s==='d'?esc(decL(g)||'שנה לא ידועה'):esc(g)}</div>`}}o+=mrow(s)}
 $('#cn').textContent=R.length===META.length?`${META.length.toLocaleString('he')} שירים`:`${R.length.toLocaleString('he')} מתוך ${META.length.toLocaleString('he')} שירים`;
 L.innerHTML=(o||'<p style="padding:24px 0">אין שירים שמתאימים לסינון הזה.</p>')+(R.length>CF.n?`<button class="btn" data-cm style="margin-top:16px">הצג עוד (${(R.length-CF.n).toLocaleString('he')} נוספים)</button>`:'')}
function catPg(){const B=$('#brw'),dec=[...new Set(META.map(s=>s.dec).filter(Boolean))].sort().reverse(),gs=[...new Set(META.map(s=>GN[s.g]).filter(Boolean))];
 const opt=(v,t,c)=>`<option value="${esc(v)}"${c===v?' selected':''}>${esc(t)}</option>`;
 B.innerHTML=`<p class="small"><a style="color:inherit" href="#${{c:'chords',p:'playback',b:'both'}[P.lm]}">כל השירים</a> / הקטלוג</p><h1>הקטלוג המלא</h1>
 <p class="small">שירים ישראליים ולועזיים שמושמעים בארץ, לפי אמן, עשור וסגנון. בקטלוג מופיעים רק שם השיר והאמן. אקורדים ומילים לשירים מוגנים יגיעו אחרי רישוי, ובינתיים אפשר לרשום אקורדים משלך במחברת.</p>
 <div class="f4"><input id="cq" type="search" aria-label="סינון לפי שם שיר או אמן" placeholder="סנן לפי שם או אמן" value="${esc(CF.q)}" autocomplete="off"><select id="ct" aria-label="סוג">${opt('','ישראלי ולועזי',CF.t)}${opt('I','ישראלי',CF.t)}${opt('W','לועזי',CF.t)}</select><select id="cd" aria-label="עשור">${opt('','כל העשורים',CF.d)}${dec.map(d=>opt(d,decL(d),CF.d)).join('')}</select><select id="cgs" aria-label="סגנון">${opt('','כל הסגנונות',CF.g)}${gs.map(g=>opt(g,g,CF.g)).join('')}</select></div>
 <div class="chips" id="cs" role="group" aria-label="מיון"><span class="small" style="align-self:center">מיון:</span>${[['a','לפי אמן'],['d','לפי עשור'],['g','לפי סגנון'],['t','לפי שם השיר']].map(([v,t])=>`<button class="btn" data-cs="${v}" aria-pressed="${CF.s===v}">${t}</button>`).join('')}</div>
 <p class="small" id="cn" aria-live="polite"></p><div id="cl"></div>`;
 const re=()=>{CF.n=100;catList()};$('#cq').oninput=e=>{CF.q=e.target.value;re()};$('#ct').onchange=e=>{CF.t=e.target.value;re()};$('#cd').onchange=e=>{CF.d=e.target.value;re()};$('#cgs').onchange=e=>{CF.g=e.target.value;re()};
 $('#cs').onclick=e=>{const b=e.target.closest('[data-cs]');if(!b)return;CF.s=b.dataset.cs;$$('#cs [data-cs]').forEach(x=>x.setAttribute('aria-pressed',x===b));re()};
 $('#cl').onclick=e=>{if(e.target.closest('[data-cm]')){CF.n+=200;catList()}};catList()}
function browse(h){if(h==='catalog')return catPg();if(h==='charts')return chartsPg();if(/^meta-/.test(h))return metaPg(h.slice(5));let v=h.slice(7);try{v=decodeURIComponent(v)}catch{}const A=all().filter(s=>(s.c==='I'||s.c==='W')&&s.artist===v),M=byArtist(v),n=A.length+M.length;
 $('#brw').innerHTML=`<p class="small"><a style="color:inherit" href="#${{c:'chords',p:'playback',b:'both'}[P.lm]}">כל השירים</a> / <a style="color:inherit" href="#catalog">הקטלוג</a> / אמן</p><h1><bdi>${esc(v)}</bdi></h1><p class="small">${n===1?'שיר אחד':n+' שירים'}</p>${A.length?`${M.length?'<div class="hd"><h2>עם אקורדים באפליקציה</h2></div>':''}<div>${A.map(row).join('')}</div>`:''}${M.length?`<div class="hd"><h2>בקטלוג</h2><span class="small">שם ואמן בלבד, אקורדים אחרי רישוי</span></div><div>${M.map(mrow).join('')}</div>`:''}${n?'':'<p style="padding:24px 0">אין כאן שירים עדיין.</p>'}<h3 style="margin-top:8px">להאזנה</h3><div class="chips">${outL(v)}</div>`}
const KBE="qwertyuiopasdfghjkl;zxcvbnm,./'",KBH="/'קראטוןםפשדגכעיחלךףזסבהנמצתץ.,";const kbSw=q=>{if(/^[a-z;,.'\/ ]+$/.test(q)&&/[a-z]/.test(q))return[...q].map(c=>c===' '?c:KBH[KBE.indexOf(c)]||c).join('').replace(/[\/.,']/g,' ').replace(/\s+/g,' ').trim();if(/^[\u05d0-\u05ea '\/.,]+$/.test(q)&&/[\u05d0-\u05ea]/.test(q))return[...q].map(c=>{const i=KBH.indexOf(c);return c===' '||i<0?c:KBE[i]}).join('').replace(/[;,.'\/]/g,' ').replace(/\s+/g,' ').trim();return ''};const anyR=q=>all().some(s=>hit1(s,q))||WAITS.some(s=>hit1(s,q))||META.some(s=>mHit(s,q));const kbFix=(q,raw)=>{if(!q||q.length<2||chQ(raw)||anyR(q))return q;const a=kbSw(q);return a&&a.length>1&&anyR(a)?a:q};/* ---------- סינון לפי קצב, סולם ומשקל (מהאפיון: "סינון לפי אקורדים שהמשתמש יודע, קושי, סולם וקצב"). לא נשמר, בלי מפתח חדש ---------- */
const LFPC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function lfKn(k){const m=/^([A-G])([#b♯♭]?)(m(?!aj))?/.exec(String(k||'').trim());if(!m)return'';const a=m[2]==='#'||m[2]==='♯'?1:m[2]==='b'||m[2]==='♭'?-1:0;return((LFPC[m[1]]+a+12)%12)+(m[3]?'m':'')}
function lfOn(){return!!(flt.bp||flt.ky||flt.mt)}
function lfOk(s){if(flt.bp){const b=+s.bpm;if(!b)return false;if(flt.bp==='s'?b>90:flt.bp==='m'?(b<=90||b>120):b<=120)return false}
 if(flt.ky){const k=lfKn(s.key);if(!k)return false;if(flt.ky==='M'?k.endsWith('m'):flt.ky==='m'?!k.endsWith('m'):k!==flt.ky)return false}
 if(flt.mt&&((typeof mOf==='function'?mOf(s):s.meter)||'4/4')!==flt.mt)return false;return true}
function lfClr(){flt.bp=flt.ky=flt.mt='';lib();const s=document.getElementById('fxB');if(s)s.focus()}
let LFsig='';
function lfUi(){const H=document.getElementById('lfx');if(!H)return;const seen={};for(const s of all()){const k=lfKn(s.key);if(!k)continue;(seen[k]=seen[k]||{})[s.key]=((seen[k]||{})[s.key]||0)+1}
 const ks=Object.keys(seen).sort((a,b)=>(a.endsWith('m')-b.endsWith('m'))||(parseInt(a)-parseInt(b)));if(flt.ky&&flt.ky.length>1&&/\d/.test(flt.ky)&&!seen[flt.ky])ks.push(flt.ky);
 const lab=k=>{const o=seen[k]||{};const sp=Object.entries(o).sort((a,b)=>b[1]-a[1])[0];const t=sp?sp[0]:k;return typeof chN==='function'?chN(t):t};
 const sig=ks.map(k=>k+lab(k)).join(',')+'|'+flt.bp+flt.ky+flt.mt;
 if(sig!==LFsig||!H.firstChild){LFsig=sig;const o=(v,t,c)=>`<option value="${v}"${v===c?' selected':''}>${t}</option>`;
  H.innerHTML=`<label class="${flt.bp?'on':''}"><span>קצב השיר</span><select id="fxB">${o('','כל קצב',flt.bp)+o('s','איטי, עד 90',flt.bp)+o('m','בינוני, 90 עד 120',flt.bp)+o('f','מהיר, מעל 120',flt.bp)}</select></label>`
  +`<label class="${flt.ky?'on':''}"><span>סולם</span><select id="fxK">${o('','כל סולם',flt.ky)+o('M','מז׳ור',flt.ky)+o('m','מינור',flt.ky)}<optgroup label="${esc(window.MS_I18N&&document.documentElement.lang==='en'?(MS_I18N.tr('סולם מסוים')??'סולם מסוים'):'סולם מסוים')}">${ks.map(k=>o(k,lab(k),flt.ky)).join('')}</optgroup></select></label>`
  +`<label class="${flt.mt?'on':''}"><span>משקל</span><select id="fxM">${o('','כל משקל',flt.mt)+o('4/4','4/4',flt.mt)+o('3/4','3/4',flt.mt)+o('6/8','6/8',flt.mt)}</select></label>`
  +(lfOn()?`<button class="btn" type="button" id="fxC">נקה סינון</button>`:'');
  H.querySelectorAll('select').forEach(x=>x.onchange=()=>{const id=x.id;flt[id==='fxB'?'bp':id==='fxK'?'ky':'mt']=x.value;lib();const n=document.getElementById(id);if(n)n.focus()});
  const c=document.getElementById('fxC');if(c)c.onclick=lfClr;}}
let MQk='',MQn=30,SHn=24;function lib(){TL=0;try{libR()}finally{TL=0}}function libR(){lfUi();const q0=$('#q').value.trim().toLowerCase(),q=kbFix(q0,$('#q').value);if(tlOk(q)){const n=laQ(q).join('').length;TL=n>=3||!anyR(q)?1:0}TLn=0;$('#ar').hidden=!(q||flt.k||flt.ar);disc(q);$('#home').dataset.m=P.lm;$('#hT').textContent=HERO[P.lm][0];$('#hP').textContent=HERO[P.lm][1];$$('[data-lv]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lv===flt.k));
 const RO=rpAll();libRO=RO;const base=all().filter(s=>!flt.k||(flt.k==='V'?fav.includes(s.id):flt.k==='R'?rpOf(s.id,RO)>0:flt.k==='F'?s.free||s.c==='D':flt.k==='קל'?s.level==='קל':s.c===flt.k)).filter(s=>!flt.kno||knOk(s)).filter(lfOk),cnt={},CQ=chQ($('#q').value);for(const s of base)if(s.prot)cnt[s.artist]=(cnt[s.artist]||0)+1;
 $('#ar').innerHTML=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,16).map(([a])=>`<button class="btn" data-ar="${esc(a)}" aria-pressed="${flt.ar===a}"><bdi>${esc(a)}</bdi></button>`).join('');
 const r=base.filter(s=>(!flt.ar||s.artist===flt.ar)&&(hit1(s,q)||chOf(s).some(c=>c.toLowerCase()===q)||mOf(s)===q||chHas(s,CQ))).sort((a,b)=>q?qSc(b.title+' '+(b.artist||''),q)-qSc(a.title+' '+(a.artist||''),q):flt.k==='R'?rpOf(b.id,RO)-rpOf(a.id,RO)||((RO[b.id].t||0)-(RO[a.id].t||0)):flt.kno?knR(a)-knR(b):0),w=!flt.kno&&!lfOn()&&!CQ&&(flt.k===''||flt.k==='I')&&q?WAITS.filter(s=>(!flt.ar||s.artist===flt.ar)&&hit1(s,q)&&!notes.some(n=>n.title===s.title)):[];
 const qq=$('#q').value.trim(),mk=q+'|'+flt.ar+'|'+flt.k;if(mk!==MQk){MQk=mk;MQn=30}const mq=!flt.kno&&!lfOn()&&!CQ&&(q||flt.ar)&&(!flt.k||flt.k==='I'||flt.k==='W')?META.filter(s=>(!flt.k||s.c===flt.k)&&(!flt.ar||s.artist===flt.ar||mArt(s.artist).includes(flt.ar))&&(!q||mHit(s,q))).sort((a,b)=>q?qSc(b.title+' '+b.artist,q)-qSc(a.title+' '+a.artist,q):0):[];const mh=mq.length?`<div class="hd"><h2>בקטלוג</h2><span class="small">${mq.length} · שם ואמן בלבד, אקורדים אחרי רישוי</span></div><div>${mq.slice(0,MQn).map(mrow).join('')}</div>${mq.length>MQn?`<button class="btn" data-mq style="margin-top:12px">הצג עוד (${mq.length-MQn} נוספים)</button>`:''}`:'';const top=(TL&&TLn?`<p class="small" id="tln" style="margin:0 0 8px">נמצאו גם שירים בעברית לפי הצליל של מה שהקלדת</p>`:'')+(q!==q0?`<p class="small" id="kbn" style="margin:0 0 8px">${'מציג תוצאות עבור ״'+esc(q)+'״, כי נראה שהמקלדת הייתה בשפה אחרת'}</p>`:'')+(flt.kno?knNote():'')+(flt.k==='R'&&base.length?rpSum(base,RO)+(q||flt.ar?'':rpFresh(base,RO)):'')+(!q&&!flt.ar&&!flt.k&&!flt.kno&&!lfOn()?`<a class="ctl" href="#catalog" style="margin-bottom:6px">הקטלוג המלא: ${META.length.toLocaleString('he')} שירים ישראליים ולועזיים לפי אמן, עשור וסגנון</a>`:'');const PH=!flt.kno&&!lfOn()&&!flt.ar?prgH($('#q').value):'';const found=PH+((r.length?`<div class="hd"><h2>${q||flt.ar||lfOn()?'תוצאות':'שירים עם אקורדים'}</h2><span class="small">${r.length}</span></div>`+(q||flt.ar||lfOn()?r:r.slice(0,SHn)).map(row).join('')+(!q&&!flt.ar&&!lfOn()&&r.length>SHn?`<button class="btn" data-sh style="margin-top:12px">הצג את כל השירים (${r.length})</button>`:''):'')+(w.length?`<div class="hd"><h2>מחכים לאקורדים</h2><span class="small">בחר שיר והוסף את האקורדים שלו למחברת שלך</span></div><div class="wt">${w.map(s=>`<button class="btn" data-w="${esc(s.title)}">${esc(s.title)} <span class="small">${esc(s.artist)}</span></button>`).join('')}</div>`:''))+mh;$('#songs').innerHTML=top+(found?found+(qq?`<div class="lic" style="margin-top:18px"><h3>לא מצאת? חפש את ״<bdi>${esc(qq)}</bdi>״ בחוץ</h3><div class="chips">${outL(qq)}<button class="btn" data-nw>הוסף למחברת</button></div></div>`:''):(!qq&&!lfOn()&&!flt.kno&&!flt.ar&&(flt.k==='R'||flt.k==='V')?`<div class="rpE"><p>${flt.k==='R'?'עוד אין שירים ברפרטואר שלך. בדף של כל שיר יש כפתור "לרפרטואר": לחיצה אחת מסמנת לומד, ועוד לחיצות מסמנות כמעט מוכן ומוכן להופעה.':'עוד אין שירים במועדפים. בדף של כל שיר יש כפתור "למועדפים".'}</p><button class="btn gold" type="button" data-fxa>הצג את כל השירים</button></div>`:lfOn()&&!qq?`<div style="padding:30px 0;display:grid;gap:14px;justify-items:start"><p>אין שירים שמתאימים לסינון הזה.</p><button class="btn gold" type="button" data-fxc>נקה את הסינון</button></div>`:`<div style="padding:30px 0;display:grid;gap:14px;justify-items:start"><p>לא נמצא ״${esc(qq)}״. אפשר לחפש אותו בחוץ או להוסיף אותו למחברת שלך.</p><div class="chips">${outL(qq)}<button class="btn gold" data-nw>הוסף למחברת</button></div></div>`))}
$('#songs').onclick=e=>{const b=e.target.closest('button');if(!b)return;if('fxc'in b.dataset){lfClr();return}if('fxa'in b.dataset){flt.k='';flt.ar='';lib();const f=$('#fl [data-lv=""]');if(f)f.focus({preventScroll:true});return}if('mq'in b.dataset){MQn+=60;lib();return}if('sh'in b.dataset){SHn=1e4;lib();return}if(b.dataset.w)toNote(WAITS.find(s=>s.title===b.dataset.w),1);else if('nw'in b.dataset)toNote({title:$('#q').value.trim(),artist:''},1)};

/* ---------- notebook ---------- */
let cur=notes[0]?.id;const KEYS=['C','G','D','A','E','F','Bb','Eb','Ab','Db','B','F#','Am','Em','Bm','F#m','C#m','G#m','Dm','Gm','Cm','Fm','Bbm','Ebm'];
const keepN=()=>{save('notes',notes);vhTick()};
/* היסטוריית גרסאות לשירי המחברת (hk.nbv): גרסה בכל פתיחה לעריכה, ועוד אחת כל 5 דקות של כתיבה */
const VH_F=['title','key','bpm','style','meter','text'],VH_MAX=25,VH_CAP=400000;let vhT=0,vhLive=null;
const vhSnap=n=>{const o={t:Date.now()};for(const f of VH_F)if(n[f]!=null)o[f]=n[f];return o},vhSame=(a,b)=>!!a&&!!b&&VH_F.every(f=>(a[f]??'')===(b[f]??''));
const vhAll=()=>{const h=load('nbv',{});return h&&typeof h==='object'&&!Array.isArray(h)?h:{}};
const vhPut=h=>{for(const k in h){if(!Array.isArray(h[k])||!h[k].length)delete h[k];else if(h[k].length>VH_MAX)h[k]=h[k].slice(-VH_MAX)}let j=JSON.stringify(h);while(j.length>VH_CAP){let ok=null,ot=Infinity;for(const k in h)if(h[k].length>1&&h[k][0].t<ot){ot=h[k][0].t;ok=k}if(!ok){for(const k in h)if(h[k][0].t<ot){ot=h[k][0].t;ok=k}if(!ok)break;delete h[ok]}else h[ok].shift();j=JSON.stringify(h)}save('nbv',h)};
const vhAdd=(n,live)=>{const h=vhAll(),L=h[n.id]||(h[n.id]=[]),last=L[L.length-1];if(vhSame(last,n))return false;const now=Date.now();if(live&&vhLive&&vhLive.id===n.id&&last&&now-vhLive.t0<300000)L[L.length-1]=vhSnap(n);else{L.push(vhSnap(n));if(live)vhLive={id:n.id,t0:now}}vhPut(h);return true};
function vhFlush(){if(!vhT)return;clearTimeout(vhT);vhT=0;const n=notes.find(x=>x.id===cur);if(n)vhAdd(n,true);vhBtn()}
function vhTick(){clearTimeout(vhT);vhT=setTimeout(()=>{vhT=1;vhFlush()},2500)}
function vhOpen(n){vhFlush();vhLive=null;vhAdd(n,false);vhBtn()}
function vhBtn(){const b=$('#eH');if(!b)return;const n=notes.find(x=>x.id===cur),L=n&&vhAll()[n.id]||[],c=L.filter(v=>!vhSame(v,n)).length;b.querySelector('span').textContent=c?' '+c:'';b.disabled=!c}
addEventListener('pagehide',vhFlush);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')vhFlush()});
const vhDiff=(a,b)=>{const A=String(a||'').split('\n'),B=String(b||'').split('\n'),m=A.length,k=B.length;if(m*k>250000)return Math.abs(m-k)+A.filter((x,i)=>x!==B[i]).length;const D=Array.from({length:m+1},()=>new Uint16Array(k+1));for(let i=m-1;i>=0;i--)for(let j=k-1;j>=0;j--)D[i][j]=A[i]===B[j]?D[i+1][j+1]+1:Math.max(D[i+1][j],D[i][j+1]);return Math.max(m,k)-D[0][0]};
function vhShow(){vhFlush();const n=notes.find(x=>x.id===cur);if(!n)return;const en=document.body.classList.contains('en'),L=(vhAll()[n.id]||[]).filter(v=>!vhSame(v,n)).reverse(),D=$('#vhD');let sel=0;
 const when=t=>{const d=new Date(t),now=new Date(),day=d.toDateString()===now.toDateString(),y=new Date(now-864e5).toDateString()===d.toDateString(),tm=d.toLocaleTimeString(en?'en-GB':'he-IL',{hour:'2-digit',minute:'2-digit'});return day?{l:'היום',v:tm}:y?{l:'אתמול',v:tm}:{l:'',v:d.toLocaleDateString(en?'en-GB':'he-IL',{day:'numeric',month:'short'})+' '+tm}};
 const meta=v=>{const c=vhDiff(v.text,n.text),ln=String(v.text||'').split('\n').filter(x=>x.trim()).length;return`<span class="small">סולם <bdi class="ltr">${esc(v.key||'')}</bdi> · <bdi>${ln}</bdi> שורות</span><span class="small">${c?(c===1?'שורה אחת שונה מהגרסה הנוכחית':'שורות ששונות מהגרסה הנוכחית: <bdi>'+c+'</bdi>'):(v.title!==n.title?'רק השם שונה':'המילים והאקורדים זהים')}</span>`};
 const draw=()=>{$('#vhL').innerHTML=L.map((v,i)=>{const w=when(v.t);return`<button type="button" class="vhI" data-vi="${i}" aria-pressed="${i===sel}"><b>${w.l?w.l+' ':''}<bdi class="ltr">${esc(w.v)}</bdi></b>${v.title!==n.title?'<bdi class="small">'+esc(v.title||'')+'</bdi>':''}${meta(v)}</button>`}).join('');const v=L[sel];$('#vhP').innerHTML=v?lyr(build({...n,...v,id:n.id},0,false)):'';$('#vhR').disabled=!v};
 if(!L.length){toast('עדיין אין גרסאות קודמות לשיר הזה');return}
 $('#vhL').onclick=e=>{const b=e.target.closest('[data-vi]');if(!b)return;sel=+b.dataset.vi;draw();$('#vhP').scrollTop=0};
 $('#vhL').onkeydown=e=>{if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;e.preventDefault();sel=Math.max(0,Math.min(L.length-1,sel+(e.key==='ArrowDown'?1:-1)));draw();$(`#vhL [data-vi="${sel}"]`).focus()};
 $('#vhR').onclick=()=>{const v=L[sel];if(!v)return;const before=vhSnap(n);vhAdd(n,false);for(const f of VH_F){if(v[f]!=null)n[f]=v[f];else if(f==='meter')delete n.meter}keepN();clearTimeout(vhT);vhT=0;D.close();nb();toast('הגרסה שוחזרה, והגרסה הקודמת נשמרה בהיסטוריה',()=>{for(const f of VH_F){if(before[f]!=null)n[f]=before[f];else if(f==='meter')delete n.meter}keepN();clearTimeout(vhT);vhT=0;nb()})};
 draw();D.showModal();const f=$('#vhL [aria-pressed=true]');if(f)f.focus()}

/* תגיות והערות לשירי המחברת: n.tags (עד 8) ו-n.memo נשמרים בתוך hk.notes. החיפוש והסינון ברשימה לא נשמרים. */
const NBF={q:'',t:''},nbTags=()=>{const m=new Map();for(const n of notes)for(const t of(Array.isArray(n.tags)?n.tags:[]))m.set(t,(m.get(t)||0)+1);return[...m].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'he'))},
 nbNorm=v=>String(v||'').toLocaleLowerCase().replace(/[\u0591-\u05C7]/g,''),
 nbHit=n=>{if(NBF.t&&!(n.tags||[]).includes(NBF.t))return false;const q=nbNorm(NBF.q).trim();if(!q)return true;const h=nbNorm([n.title,n.artist,(n.tags||[]).join(' '),n.memo,String(n.text||'').replace(/\[[^\]]*\]/g,'')].join(' \n '));return q.split(/\s+/).every(w=>h.includes(w))};
function nbItems(){const L=$('#nbI');if(!L)return;const T=nbTags();if(NBF.t&&!T.some(x=>x[0]===NBF.t))NBF.t='';const v=notes.filter(nbHit),f=NBF.q.trim()||NBF.t;
 const C=$('#nbTs');if(C){C.hidden=!T.length;C.innerHTML=T.length?`<button type="button" class="nbTg" data-tg="" aria-pressed="${!NBF.t}">כל השירים</button>`+T.map(([t,k])=>`<button type="button" class="nbTg" data-tg="${esc(t)}" aria-pressed="${NBF.t===t}"><bdi>${esc(t)}</bdi><small>${k}</small></button>`).join(''):''}
 const S=$('#nbC');if(S){S.hidden=!f;S.textContent=f?`${v.length} מתוך ${notes.length} שירים`:''}
 L.innerHTML=v.map(n=>`<button class="btn" data-n-id="${esc(n.id)}" aria-pressed="${n.id===cur}"><span class="nbN">${esc(n.title||'ללא שם')}</span>${(n.tags||[]).length?`<small class="nbTl">${n.tags.map(t=>`<bdi>${esc(t)}</bdi>`).join(' · ')}</small>`:''}</button>`).join('')+(f&&!v.length?'<p class="small nbE">אין שירים שמתאימים לחיפוש.</p><button type="button" class="btn" data-nx>נקה סינון</button>':'')}
function nbList(){const many=notes.length>1;$('#nbl').innerHTML='<button class="btn gold" data-new>שיר חדש</button><button class="btn" data-sk>הקלט סקיצה</button>'+(typeof PHO!=='undefined'&&PHO.ok?'<button class="btn" data-ph title="מצלמים דף שירים עם אקורדים, ו-Claude מעתיק אותו למחברת. בודקים לפני השמירה">צלם דף כתוב</button>':'')+'<label class="btn nbImL" tabindex="0" role="button" title="קובצי ChordPro או טקסט עם אקורדים, גם כמה בבת אחת. אפשר גם לגרור קבצים לכאן">ייבוא שירים<input id="nbIm" type="file" multiple aria-label="ייבוא שירים מקבצים" hidden></label>'+(many?`<div class="nbF"><input id="nbQ" type="search" aria-label="חיפוש במחברת" placeholder="חפש שם, תגית או מילה" autocomplete="off" value="${esc(NBF.q)}"><div class="nbTs" id="nbTs" role="group" aria-label="סינון לפי תגית" hidden></div><p class="small" id="nbC" role="status" hidden></p></div>`:'')+'<div class="nbI" id="nbI"></div>';if(!many){NBF.q='';NBF.t=''}nbItems();const q=$('#nbQ');if(q)q.oninput=()=>{NBF.q=q.value;nbItems()}}
$('#nbl').onclick=e=>{const b=e.target.closest('button,label,input')||e.target;if(b.id==='nbQ')return;if(b.dataset.tg!=null){NBF.t=NBF.t===b.dataset.tg?'':b.dataset.tg;nbItems();$(`#nbTs [data-tg="${CSS.escape(NBF.t)}"]`)?.focus();return}if('nx'in b.dataset){NBF.q='';NBF.t='';nbList();$('#nbQ')?.focus();return}if('ph'in b.dataset){if(window.phOpen)phOpen();return}if('sk'in b.dataset){location.hash='file';setTimeout(()=>{const k=$('#skB');if(k){k.scrollIntoView({block:'center'});k.focus()}},120);return}if('new'in b.dataset){const n={id:'n'+Date.now().toString(36),title:'שיר חדש',key:'Am',bpm:90,style:'ballad',text:'בית:\n[Am]'};notes.unshift(n);cur=n.id;keepN();nb()}else if(b.dataset.nId){cur=b.dataset.nId;nb()}};
function dia(k){const K=keyOf(k),f=isFlat(K.r,K.min),I=K.min?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11],T=K.min?['m','dim','','m','m','','']:['','m','m','','','m','dim'];return[...I.map((i,j)=>nm({r:K.r+i,q:T[j],b:null},0,f)),nm({r:K.r+7,q:'7',b:null},0,f)]}
/* next-chord suggestions for songwriters (notebook): from the last chord before the cursor, by its role in the key. Major: I ii iii IV V vi vii°, minor: i ii° III iv v VI VII. 'V7' = harmonic-minor dominant, colour = borrowed chord */
const NXR={M:['מנוחה','דרך','מנוחה','דרך','מתח','מנוחה','מתח'],m:['מנוחה','דרך','מנוחה','דרך','מתח','דרך','מתח']},NXN={M:['I','ii','iii','IV','V','vi','vii°'],m:['i','ii°','III','iv','v','VI','VII']},
 NXT={M:[[3,4,5,1,[10,'','♭VII']],[4,3,5],[5,3,1],[4,0,1,5,[5,'m','iv']],[0,5,3],[3,1,4,2],[0,2]],m:[[5,6,3,'V7',[5,'','IV']],['V7',0],[5,6,3],['V7',0,6,5],[0,5],[6,3,2,'V7'],[2,0,5]]},
 NXS={M:[0,5,3],m:[0,5,3]},NXO={M:[0,3,4],m:[0,3,'V7']};
function nxtOf(key,before){const K=keyOf(key),f=isFlat(K.r,K.min),t=K.min?'m':'M',D=dia(key),I=K.min?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11];
 const re=/\[([^\[\]]+)\]/g;let m,last=null;while((m=re.exec(before)))last=m[1];let prev=null,pc=null;if(last){const t2=last.trim().split(/\s+/).filter(Boolean);prev=t2[t2.length-1]||null;pc=prev&&parse(prev)}
 const mk=x=>{if(x==='V7')return{c:nm({r:K.r+7,q:'7',b:null},0,f),n:'V7',r:'מתח'};if(Array.isArray(x))return{c:nm({r:K.r+x[0],q:x[1],b:null},0,f),n:x[2],r:'צבע'};return{c:D[x],n:NXN[t][x],r:NXR[t][x]}};
 let L;if(!pc)L=NXS[t];else{const d=I.indexOf(((pc.r-K.r)%12+12)%12);L=d<0?NXO[t]:NXT[t][d]}
 const out=[],seen=new Set();for(const x of L){const o=mk(x);if(o.c&&!seen.has(o.c)&&o.c!==prev){seen.add(o.c);out.push(o)}}return{prev:pc?prev:null,s:out}}
function nb(){nbList();const n=notes.find(x=>x.id===cur);if(!n){$('#ed').innerHTML='<p>המחברת ריקה. לחץ על ״שיר חדש״.</p>';return}
 $('#ed').innerHTML=`<div class="f4 f5"><label>שם<input id="eT"></label><label>סולם<select id="eK" class="ltr">${KEYS.map(k=>`<option>${k}</option>`).join('')}</select></label><label>קצב<input id="eB" type="number" min="40" max="220"></label><label>ליווי<select id="eS">${Object.entries(STN).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label><label>משקל<select id="eM" class="ltr">${Object.keys(MT).map(k=>`<option>${k}</option>`).join('')}</select></label></div><div class="nbX"><label>תגיות<input id="eTg" autocomplete="off" placeholder="למשל: הופעה, אקוסטי, לתרגל" aria-describedby="eTgH"></label><div class="row nbQk" id="eTq"></div><p class="small" id="eTgH">מופרדות בפסיק. תגית מסננת את רשימת השירים במחברת.</p><label>הערות לנגינה<textarea id="eNo" rows="2" maxlength="300" placeholder="קאפו, פריטה, מי פותח, תזכורות להופעה"></textarea></label><p class="small">ההערה מופיעה מתחת לשם השיר בזמן הנגינה ובמצב במה.</p></div><div><p style="margin-bottom:8px">הקש על אקורד כדי להוסיף אותו במקום הסמן. כל אקורד נמשך תיבה אחת.</p><div class="row" id="eC"></div><div class="row" style="margin-top:10px"><button class="btn" id="eJ" aria-pressed="false">צרף לתיבה הקודמת</button><span class="small">כמה אקורדים בתיבה אחת, עד ארבעה: <bdi class="ltr">[Am G]</bdi></span></div><div class="nx" id="eNx" role="group" aria-labelledby="eNxH"><h4 id="eNxH"></h4><div class="nxB" id="eNxB"></div><p class="small">ההצעות לפי התפקיד של כל אקורד בסולם. לחיצה מוסיפה את האקורד במקום הסמן ומשמיעה אותו.</p></div></div><div class="two" style="gap:14px"><textarea id="eX" rows="14" spellcheck="false" aria-label="מילים ואקורדים"></textarea><div class="paper" id="eP"></div></div><p class="small" id="ePh">הדבקה חכמה: מדביקים שיר עם אקורדים מעל המילים (מהודעה, מקובץ או משירון), והמחברת מצמידה כל אקורד למילה שמתחתיו, מסדרת את החלקים (בית, פזמון, Chorus, Verse) ושומרת קאפו בהערות. אם משהו השתבש, ״בטל״ מחזיר את הטקסט כמו שהודבק.</p><div class="row"><button class="btn gold" id="eG">נגן עם הלהקה</button><button class="btn" id="eV">סדר אקורדים שמעל המילים</button><button class="btn" id="eY">העתק</button><button class="btn" id="eSh">שיתוף וייצוא</button><button class="btn" id="eH">גרסאות קודמות<span class="vhc"></span></button><label class="btn" style="display:inline-flex;align-items:center;color:var(--ink)">ייבוא קובץ<input id="eI" type="file" hidden></label><button class="btn" id="eD">מחק שיר</button></div>`;
 const tgS=()=>{$('#eTg').value=(n.tags||[]).join(', ');const o=nbTags().map(x=>x[0]).filter(t=>!(n.tags||[]).includes(t)).slice(0,8);$('#eTq').innerHTML=o.map(t=>`<button type="button" class="nbTg" data-at="${esc(t)}" aria-label="הוסף את התגית ${esc(t)}">+ <bdi>${esc(t)}</bdi></button>`).join('');$('#eTq').hidden=!o.length},
  tgSet=v=>{const a=[];for(let t of v){t=String(t).replace(/\s+/g,' ').trim().slice(0,24);if(t&&!a.includes(t))a.push(t)}if(a.length>8)toast('אפשר עד 8 תגיות לשיר');const k=a.slice(0,8);if(k.length)n.tags=k;else delete n.tags;keepN();tgS();nbList()};
 tgS();$('#eTg').onchange=e=>tgSet(e.target.value.split(/[,،\n]/));$('#eTg').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.target.blur()}};
 $('#eTq').onclick=e=>{const b=e.target.closest('[data-at]');if(b)tgSet([...(n.tags||[]),b.dataset.at])};
 $('#eNo').value=n.memo||'';$('#eNo').oninput=e=>{const v=e.target.value.slice(0,300);if(v.trim())n.memo=v;else delete n.memo;keepN()};
 $('#eT').value=n.title;$('#eK').value=n.key;$('#eB').value=n.bpm;$('#eS').value=n.style;$('#eM').value=mOf(n);$('#eX').value=n.text;const X=$('#eX');
 vhOpen(n);$('#eH').onclick=vhShow;
 const pv=()=>{$('#eP').innerHTML=lyr(build(n,0,false))},kc=()=>{$('#eC').innerHTML=dia(n.key).map(c=>`<button class="btn ltr" data-i="${esc(c)}">${esc(c)}</button>`).join('')};pv();kc();
 $('#eT').oninput=e=>{n.title=e.target.value;keepN();nbList()};$('#eK').onchange=e=>{n.key=e.target.value;keepN();kc();pv();nxU()};$('#eB').onchange=e=>{n.bpm=Math.max(40,Math.min(220,+e.target.value||90));e.target.value=n.bpm;keepN()};$('#eS').onchange=e=>{n.style=e.target.value;keepN()};$('#eM').onchange=e=>{n.meter=e.target.value;keepN();pv()};$('#eJ').onclick=e=>{const b=e.currentTarget;b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')};X.oninput=()=>{n.text=X.value;keepN();pv()};
 const put=t=>{X.focus();if(!document.execCommand('insertText',false,t))X.setRangeText(t,X.selectionStart,X.selectionEnd,'end');n.text=X.value;keepN();pv()};
 const ins=c=>{const at=X.selectionStart,bf=/\[([^\[\]]+)\]\s*$/.exec(X.value.slice(0,at));if($('#eJ').getAttribute('aria-pressed')==='true'&&bf){if(bf[1].trim().split(/\s+/).length>3)return toast('אפשר עד ארבעה אקורדים בתיבה');const q=bf.index+bf[1].length+1;X.setSelectionRange(q,q);put(' '+c);X.setSelectionRange(q+c.length+2,q+c.length+2)}else put('['+c+']');audio();strum(parse(c))};$('#eC').onclick=e=>{const c=e.target.dataset.i;if(c){ins(c);nxU()}};const nxU=()=>{const r=nxtOf(n.key,X.value.slice(0,X.selectionStart));const H=$('#eNxH');if(!H)return;H.innerHTML=(r.prev?'<span>מה מתאים אחרי</span> <bdi>'+esc(r.prev)+'</bdi>':'<span>איך להתחיל בסולם</span> <bdi>'+esc(n.key)+'</bdi>');$('#eNxB').innerHTML=r.s.map(x=>`<button type="button" data-i="${esc(x.c)}" class="${x.r==='צבע'?'cl':''}" aria-label="הוסף את האקורד ${esc(x.c)}"><b>${esc(x.c)}</b><small class="rn">${esc(x.n)}</small><small>${x.r}</small></button>`).join('')};$('#eNxB').onclick=e=>{const b=e.target.closest('[data-i]');if(b){ins(b.dataset.i);nxU()}};['keyup','click','focus','select'].forEach(k=>X.addEventListener(k,nxU));X.addEventListener('input',nxU);nxU();
 X.onpaste=e=>{const raw=(e.clipboardData||window.clipboardData)?.getData('text')||'';if(!/\n/.test(raw.trim()))return;const r=spIn(raw);if(!r.on||!r.t.trim())return;e.preventDefault();
  const pre=X.value,pk=n.key,pm=n.memo,tpl=/^\s*(בית:\s*\n\s*\[Am\])?\s*$/.test(pre);let s=X.selectionStart,z=X.selectionEnd;if(tpl){s=0;z=pre.length}const st=r.st,ky=st.key&&KEYS.includes(st.key)&&(tpl||(s===0&&z===pre.length))?st.key:'';
  X.value=pre.slice(0,s)+r.t+pre.slice(z);const q=s+r.t.length;X.setSelectionRange(q,q);X.focus();n.text=X.value;
  if(ky&&ky!==n.key){n.key=ky;$('#eK').value=ky;kc()}
  if(st.capo&&!/capo|קאפו/i.test(n.memo||'')){n.memo=((n.memo?n.memo.trim()+' · ':'')+(hwEn()?'Capo ':'קאפו ')+st.capo).slice(0,300);$('#eNo').value=n.memo}
  keepN();pv();nxU();
  const pt=[];if(st.k)pt.push(st.k===1?'שורת אקורדים אחת':st.k+' שורות אקורדים');if(st.sec)pt.push(st.sec===1?'חלק אחד':st.sec+' חלקים');if(ky&&ky!==pk)pt.push('סולם '+ky);if(st.capo)pt.push('קאפו '+st.capo);if(st.tab)pt.push(st.tab===1?'שורת טאב אחת הוסרה':st.tab+' שורות טאב הוסרו');if(st.cho&&!pt.length)pt.push('ChordPro');
  toast('ההדבקה סודרה: '+pt.join(', '),()=>{X.value=pre.slice(0,s)+raw.replace(/\r/g,'')+pre.slice(z);n.text=X.value;n.key=pk;$('#eK').value=pk;if(pm==null)delete n.memo;else n.memo=pm;$('#eNo').value=pm||'';keepN();kc();pv();nxU()})};
 $('#eG').onclick=()=>{P.list=null;go(n.id,'b');setTimeout(()=>{if(!P.on)play()},60)};
 $('#eY').onclick=()=>navigator.clipboard.writeText(n.text).then(()=>toast('הועתק'),()=>{X.select();toast('סמן והעתק ידנית')});
 const fnm=(n.title||'song').replace(/[\\/:*?"<>|]/g,'').trim()||'song',txt=()=>toTxt(n);
 $('#eSh').onclick=()=>{$('#shP').textContent=txt();$('#shN').hidden=!navigator.share;$('#shD').showModal()};
 $('#eO').onclick=()=>saveF(fnm+'.cho',toCho(n),'קובץ ChordPro נשמר','ChordPro');
 $('#shT').onclick=()=>saveF(fnm+'.txt',txt(),'קובץ הטקסט נשמר','טקסט');
 $('#shC').onclick=()=>navigator.clipboard.writeText(txt()).then(()=>toast('השיר הועתק, אפשר להדביק אותו בהודעה'),()=>toast('לא ניתן להעתיק כאן. סמן את הטקסט והעתק ידנית'));
 $('#shN').onclick=async()=>{const t=txt();try{const f=new File([t],fnm+'.txt',{type:'text/plain'});if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:n.title});else await navigator.share({title:n.title,text:t})}catch(er){if(er&&er.name==='AbortError')return;try{await navigator.clipboard.writeText(t);toast('השליחה לא זמינה כאן, אז השיר הועתק ללוח')}catch{toast('השליחה לא זמינה כאן')}}};
 $('#eI').onchange=async e=>{const f=e.target.files[0];if(!f)return;const o=fromAny(await f.text()),m={id:'n'+Date.now().toString(36),title:o.title||f.name.replace(/\.[^.]+$/,''),...(o.artist?{artist:o.artist}:{}),key:KEYS.includes(o.key)?o.key:'C',bpm:o.bpm||90,style:'pop',meter:o.meter||'4/4',text:o.text};notes.unshift(m);cur=m.id;keepN();nb();toast('השיר "'+m.title+'" נוסף למחברת')};
 $('#eD').onclick=()=>{const i=notes.indexOf(n);notes.splice(i,1);cur=notes[0]?.id;keepN();nb();toast('השיר נמחק',()=>{notes.splice(i,0,n);cur=n.id;keepN();nb()})};
 $('#eV').onclick=()=>{const{t:ov,k}=overIn(X.value);if(!k)return toast('לא נמצאו שורות אקורדים מעל מילים');X.select();put(ov);toast('סודר. האקורדים פוזרו באופן שווה, כדאי לעבור עליהם')}}
const overIn=(v,pos)=>{const L=v.split('\n'),o=[];let k=0;for(let i=0;i<L.length;i++){const t=L[i].trim().split(/\s+/).filter(Boolean);if(t.length&&t.every(parse)){const w=L[i+1]||'',next=w.trim()&&!/[\[\]]|:$/.test(w)&&!w.trim().split(/\s+/).every(parse);if(next&&pos){const P=[...L[i].matchAll(/\S+/g)].map(m=>[m.index,m[0]]);let r=w;for(const[x,c]of P.reverse()){const q=Math.min(x,r.length);r=r.slice(0,q)+'['+c+']'+r.slice(q)}o.push(r.replace(/\s+$/,''));i++;k++;continue}if(next){const ws=w.trim().split(/\s+/);let r='';ws.forEach((x,j)=>{t.forEach((c,q)=>{if(Math.floor(q*ws.length/t.length)===j)r+='['+c+']'});r+=x+' '});o.push(r.trim());i++}else o.push(t.map(c=>'['+c+']').join(''));k++}else o.push(L[i])}return{t:o.join('\n'),k}};
const saveF=async(fn,t,ok,kind)=>{let d=null;try{d=window.claude&&await window.claude.use('downloads')}catch{}if(d){try{await d.save({filename:fn,data:t});toast(ok);return}catch{}}try{await navigator.clipboard.writeText(t);toast('לא ניתן לשמור קובץ כאן, אז הטקסט ('+kind+') הועתק ללוח')}catch{toast('לא ניתן לשמור את הקובץ כאן')}};
/* plain-text export: chords above lyrics. In Hebrew lines every chord is followed by RLM so it stays in place in right-to-left apps. */
const RLM='\u200f',toTxt=n=>{const he=/[\u0590-\u05FF]/,o=[n.title||'ללא שם'];if(n.artist)o.push(n.artist);o.push((document.documentElement.lang==='en'?['Key: ',' · Tempo: ',' · Time: ']:['סולם: ',' · קצב: ',' · משקל: ']).reduce((a,l,i)=>a+l+[n.key,n.bpm,mOf(n)][i],''),'');
 for(const raw of String(n.text||'').split('\n')){const l=raw.replace(/\s+$/,'');if(!/\[/.test(l)){o.push(l);continue}const re=/\[([^\]]*)\]/g;let ly='',c=[],last=0,m;while((m=re.exec(l))){ly+=l.slice(last,m.index);c.push([ly.length,m[1].trim()]);last=re.lastIndex}ly+=l.slice(last);
  if(!ly.trim()){o.push('| '+c.map(x=>x[1]).join(' | ')+' |');continue}const r=he.test(ly);let cl='',w=0;for(const[p,ch]of c){const at=Math.max(p,w?w+1:0);cl+=' '.repeat(Math.max(0,at-w))+ch+(r?RLM:'');w=at+ch.length}o.push((r?RLM:'')+cl,ly.replace(/\s+$/,''))}
 return o.join('\n').replace(/\n{3,}/g,'\n\n').trim()+'\n'};
/* import: ChordPro, or the plain text above (title, artist, key line, chords over lyrics, | bars |) */
const fromAny=raw=>{const t=raw.replace(/\r/g,'').replace(/[\u200e\u200f]/g,'');if(/^\s*\{[a-z_]+\s*(:|\})/im.test(t))return fromCho(t);const L=t.split('\n'),o={},mi=L.slice(0,4).findIndex(l=>/^סולם:/.test(l.trim()));let b=L;if(mi>=0){const m=/^סולם:\s*(\S+)(?:\s*·\s*קצב:\s*(\d+))?(?:\s*·\s*משקל:\s*(\S+))?/.exec(L[mi].trim());o.key=m[1];if(m[2])o.bpm=+m[2];if(m[3]&&MT[m[3]])o.meter=m[3];const hd=L.slice(0,mi).map(x=>x.trim()).filter(Boolean);o.title=hd[0];o.artist=hd[1];b=L.slice(mi+1)}
 b=b.map(l=>/^\s*\|.*\|\s*$/.test(l)?l.trim().slice(1,-1).split('|').map(x=>x.trim()).filter(Boolean).map(x=>'['+x+']').join(''):l);o.text=overIn(b.join('\n'),1).t.replace(/^\n+/,'');return o};
/* smart paste (spec: "הדבקה חכמה"): a song pasted into the notebook editor with chords above the lyrics, section labels in Hebrew or English ([Chorus], Verse 1, פזמון x2), "Capo 2" / "Key: G" lines, | bar | lines, repeat marks or guitar tab lines is tidied into the notebook's own format. */
const SPN=[[/^(intro|פתיחה|אינטרו|הקדמה)$/i,'פתיחה'],[/^(verse|בית)$/i,'בית'],[/^(pre-?chorus|קדם[- ]?פזמון|פרה-?פזמון)$/i,'קדם פזמון'],[/^(chorus|refrain|hook|פזמון|רפרן)$/i,'פזמון'],[/^(bridge|גשר)$/i,'גשר'],[/^(interlude|instrumental|break|מעבר|קטע נגינה|קטע כלי)$/i,'מעבר'],[/^(solo|סולו)$/i,'סולו'],[/^(outro|ending|end|סיום|סוף)$/i,'סיום'],[/^(coda|קודה)$/i,'קודה']];
const spSec=l=>{const m=/^\s*[\[({*#]*\s*([^\[\](){}:*#]+?)\s*[\])}*]*\s*(?:\(?[x×]\s?\d+\)?)?\s*(?::\s*(.*))?$/.exec(l);if(!m)return null;let w=m[1].replace(/\s*[x×]\s*\d+$|\s*\d+\s*[x×]$/i,'').replace(/(\s*\d+|\s+[א-י][׳']?)$/,'').trim();for(const[re,h]of SPN)if(re.test(w))return{h,rest:(m[2]||'').trim()};return null};
const spChordLn=l=>{if(!l.trim())return null;const c=l.replace(/\|/g,' ').replace(/(^|\s)(\(?[x×]\s?\d+\)?|\(?\d+\s?[x×]\)?|-{1,3}|%|\/)(?=\s|$)/gi,(m,a,b)=>a+' '.repeat(b.length));const t=c.trim().split(/\s+/).filter(Boolean);return t.length&&t.every(parse)?c.replace(/\s+$/,''):null};
const spIn=raw=>{let t=String(raw).replace(/\r/g,'').replace(/[\u200e\u200f\u202a-\u202e]/g,'').replace(/\u00a0/g,' ').replace(/\t/g,'    ');const st={sec:0,tab:0,capo:0,key:'',cho:0,k:0};
 if(/^\s*\{[a-z_]+\s*(:|\})/im.test(t)){const o=fromCho(t);st.cho=1;if(o.key)st.key=o.key;t=o.text}
 const o=[];for(const l of t.split('\n')){const s=l.trim();
  let m=/^[\[(]?\s*(?:capo|קאפו|קפו)\D{0,14}?(\d{1,2})\D{0,16}$/i.exec(s);if(m&&+m[1]>0&&+m[1]<12&&!/^(no|בלי|ללא)/i.test(s)){st.capo=+m[1];continue}
  m=/^(?:key|סולם|טונליות)\s*[:\-]?\s*([A-G][#b♯♭]?m?)\s*$/i.exec(s);if(m){st.key=m[1][0].toUpperCase()+m[1].slice(1).replace('♯','#').replace('♭','b');continue}
  if(/^[a-gA-G]?\s*[|:]?[-–0-9hpbrsx\/\\|~.()^ ]{8,}$/.test(s)&&(s.match(/[-–]/g)||[]).length>=4){st.tab++;continue}
  if(s&&!/\[[^\]]*\]\S/.test(s)){const h=spSec(s);if(h&&!spChordLn(s)){const r=h.rest&&spChordLn(h.rest);if(s!==h.h+':')st.sec++;o.push(h.h+':');if(r)o.push(r.trim().split(/\s+/).map(c=>'['+c+']').join(''));else if(h.rest)o.push(h.rest);continue}}
  const c=spChordLn(l);o.push(c!=null&&c!==l.replace(/\s+$/,'')?c:l)}
 const isL=l=>l&&l.trim()&&!/[\[\]]|:\s*$/.test(l)&&spChordLn(l)==null,m2=[];for(let i=0;i<o.length;i++){const c=spChordLn(o[i]);if(c!=null&&isL(o[i+1])){let w=o[i+1].replace(/\s+$/,'');const P=[...c.matchAll(/\S+/g)].map(m=>[m.index,m[0]]),at=P.map(([x])=>{let q=Math.min(x,w.length);if(q<w.length&&/\s/.test(w[q])){let j=q;while(j<w.length&&/\s/.test(w[j]))j++;q=j<w.length?j:q}else if(q<w.length){let j=q;while(j>0&&!/\s/.test(w[j-1]))j--;if(q-j<=2)q=j}return q});for(let j=P.length-1;j>=0;j--)w=w.slice(0,at[j])+'['+P[j][1]+']'+w.slice(at[j]);m2.push(w);st.k++;i++;continue}m2.push(o[i])}
 const r=overIn(m2.join('\n'),1);st.k+=r.k;const out=r.t.replace(/[ ]+$/gm,'').replace(/\n{3,}/g,'\n\n').replace(/^\n+|\n+$/g,'');return{t:out,st,on:!!(st.k||st.sec||st.tab||st.capo||st.key||st.cho)}};
const toCho=n=>[`{title: ${n.title}}`,...(n.artist?[`{artist: ${n.artist}}`]:[]),`{key: ${n.key}}`,`{tempo: ${n.bpm}}`,`{time: ${mOf(n)}}`,'',...n.text.split('\n').map(l=>/^[^\[\]]+:$/.test(l.trim())?`{comment: ${l.trim().slice(0,-1)}}`:l)].join('\n')+'\n';
const fromCho=t=>{const o={text:''},L=[],SEC={start_of_chorus:'פזמון',soc:'פזמון',start_of_verse:'בית',sov:'בית',start_of_bridge:'מעבר',sob:'מעבר'};for(const raw of t.replace(/\r/g,'').split('\n')){const l=raw.trim(),d=/^\{\s*([a-z_]+)\s*(?::\s*(.*?))?\s*\}$/i.exec(l);if(d){const k=d[1].toLowerCase(),v=(d[2]||'').trim();if(k==='title'||k==='t')o.title=v;else if(k==='artist'||k==='a')o.artist=v;else if(k==='key')o.key=v;else if(k==='tempo')o.bpm=Math.max(40,Math.min(220,parseInt(v)||90));else if(k==='time'){if(MT[v])o.meter=v}else if((k==='comment'||k==='c'||k==='ci')&&v)L.push(v.replace(/:$/,'')+':');else if(SEC[k])L.push((v||SEC[k])+':');continue}if(l.startsWith('#'))continue;L.push(raw)}o.text=L.join('\n').replace(/\n{3,}/g,'\n\n').trim();return o};
/* ---------- ייבוא כמה שירים למחברת: בוחרים או גוררים כמה קובצי ChordPro או טקסט (גם קובץ אחד עם כמה שירים, מופרדים ב-{new_song}), וכל שיר נכנס למחברת עם השם, האמן, הסולם, הקצב והמשקל. סולם חסר מנוחש לפי האקורד הראשון. שיר שכבר קיים במחברת לא נכפל, וקובץ בלי אקורדים לא נכנס. אפשר לבטל מההודעה. נשמר ב-hk.notes הקיים, בלי מפתח חדש ---------- */
const nbKeyOf=(k,txt)=>{const fit=c=>{const m=/^([A-G])([#b♯♭]?)(m(?!aj))?/.exec(c||'');if(!m)return null;const pc=(PC[m[1]]+(/[#♯]/.test(m[2])?1:/[b♭]/.test(m[2])?-1:0)+12)%12,mi=!!m[3];return KEYS.find(x=>/m$/.test(x)===mi&&pcOf(x.replace(/m$/,''))===pc)||null};if(KEYS.includes(k))return k;const a=fit(k);if(a)return a;const c=/\[([^\]\s]+)\]/.exec(txt||'');return(c&&fit(c[1]))||'C'};
const nbSame=(a,b)=>(a.title||'').trim().toLowerCase()===(b.title||'').trim().toLowerCase()&&(a.text||'').replace(/\s+/g,' ').trim()===(b.text||'').replace(/\s+/g,' ').trim();
window.nbBulk=async files=>{files=[...(files||[])].filter(f=>f&&f.size<4e6).slice(0,60);if(!files.length)return;const add=[];let dup=0,bad=0;
 for(const f of files){let raw='';try{raw=await f.text()}catch{bad++;continue}const base=f.name.replace(/\.[^.]+$/,'').replace(/[_]+/g,' ').trim();const parts=raw.replace(/^\uFEFF/,'').split(/^\s*\{\s*(?:new_song|ns)\s*\}\s*$/im).filter(x=>x.trim());
  parts.forEach((pt,j)=>{if(add.length>=200)return;let o;try{o=fromAny(pt)}catch{o=null}if(!o||!/\[[^\]\s]+\]/.test(o.text||'')){bad++;return}const m={id:'n'+(Date.now()+add.length).toString(36)+Math.random().toString(36).slice(2,5),title:(o.title||'').trim()||base+(parts.length>1?' '+(j+1):''),...(o.artist?{artist:o.artist}:{}),key:nbKeyOf(o.key,o.text),bpm:o.bpm||90,style:'pop',meter:o.meter||'4/4',text:o.text};if(notes.some(n=>nbSame(n,m))||add.some(n=>nbSame(n,m))){dup++;return}add.push(m)})}
 if(add.length){notes.unshift(...add);cur=add[0].id;keepN();nb()}
 const msg=(add.length===1?'נוסף שיר אחד למחברת':add.length?'נוספו '+add.length+' שירים למחברת':'לא נוספו שירים חדשים')+(dup?', '+dup+' כבר היו במחברת':'')+(bad?', '+bad+' בלי אקורדים':'');
 toast(msg,add.length?()=>{const ids=new Set(add.map(n=>n.id));for(let i=notes.length-1;i>=0;i--)if(ids.has(notes[i].id))notes.splice(i,1);cur=notes[0]?.id;keepN();nb()}:null)};
(()=>{const S=document.getElementById('notebook');if(!S)return;document.addEventListener('keydown',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('nbImL')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();t.querySelector('input')?.click()}});document.addEventListener('change',e=>{if(e.target&&e.target.id==='nbIm'){const fs=[...e.target.files];e.target.value='';nbBulk(fs)}});const has=e=>[...(e.dataTransfer?.types||[])].includes('Files');let dn=0;
 S.addEventListener('dragenter',e=>{if(!has(e))return;e.preventDefault();dn++;S.classList.add('nbDrop')});S.addEventListener('dragover',e=>{if(has(e)){e.preventDefault();e.dataTransfer.dropEffect='copy'}});S.addEventListener('dragleave',()=>{if(--dn<=0){dn=0;S.classList.remove('nbDrop')}});
 S.addEventListener('drop',e=>{if(!has(e))return;e.preventDefault();dn=0;S.classList.remove('nbDrop');if(e.target.closest&&e.target.closest('#ed textarea'))return;nbBulk(e.dataTransfer.files)})})();

/* ---------- צליל הסולם: בכפתור ליד הסולם בראש השיר (ומקש T) הפסנתר מנגן את אקורדי הסולם, I IV V7 I (במינור i iv V7 i), ואז את הצליל של הסולם לבד, באזור שנוח לשיר. בשביל זמרים, מקהלות ונגנים שמתחילים בלי הקדמה. תמיד בסולם שנשמע, גם עם קאפו או כלי נשיפה. כשהלהקה מנגנת, או בלחיצה נוספת, רק הצליל. בלי מפתח שמירה ---------- */
const KRI='<svg class="krI" viewBox="0 0 12 16" aria-hidden="true"><path d="M3.2 1v5.6a2.8 2.8 0 0 0 5.6 0V1M6 9.6V15"/></svg>';
let kr={on:0,lab:'',tm:[],n:0};
const krBtn=()=>`<button type="button" class="mc kr${kr.on?' on':''}" data-kref aria-label="השמע את צליל הסולם" title="אקורדי הסולם ואז הצליל של הסולם, כדי לשיר או לכוון לפני שמתחילים. מקש T">${KRI}<span class="krT">${kr.on&&kr.lab?`<bdi class="ltr">${esc(kr.lab)}</bdi>`:'צליל הסולם'}</span></button>`;
function krUi(){const b=$('#sM [data-kref]');if(!b)return;b.classList.toggle('on',!!kr.on);const t=b.querySelector('.krT');if(t)t.innerHTML=kr.on&&kr.lab?`<bdi class="ltr">${esc(kr.lab)}</bdi>`:'צליל הסולם'}
function krSay(m){let L=document.getElementById('krL');if(!L){L=document.createElement('span');L.id='krL';L.className='sr';L.setAttribute('role','status');document.body.append(L)}L.textContent='';setTimeout(()=>L.textContent=m,60)}
function keyRef(){if(!P.b||!P.b.key)return;let A;try{A=audio()}catch(e){return}const k=keyOf(P.b.key),r=k.r,min=k.min,fl=/^[A-G]b/.test(P.b.key)||isFlat(r,min),N=fl?FL:SH,
 Ch=[[0,min?'m':'',min?[0,3,7]:[0,4,7]],[5,min?'m':'',min?[0,3,7]:[0,4,7]],[7,'7',[0,4,7,10]],[0,min?'m':'',min?[0,3,7]:[0,4,7]]],
 vo=(o,iv)=>[40+((r+o-4)%12+12)%12,...iv.map(x=>55+((r+o+x-55)%12+12)%12)],ton=57+((r-9)%12+12)%12,tn=chN(N[r]),cn=Ch.map(([o,q])=>chN(nm({r:(r+o)%12,q,b:null},0,fl)));
 kr.tm.forEach(clearTimeout);kr.tm=[];const only=!!P.on||!!kr.on,id=++kr.n;
 const hit=(m,t,v,d)=>{if(!smp('piano',m,t,v,bus.tool,t+d,.45))pluck(m,t,v*.8,bus.tool)},
  lab=(x,ms)=>kr.tm.push(setTimeout(()=>{if(kr.n!==id)return;kr.lab=x;krUi()},ms)),
  end=ms=>kr.tm.push(setTimeout(()=>{if(kr.n!==id)return;kr.on=0;kr.lab='';krUi()},ms));
 kr.on=1;kr.lab=only?tn:cn[0];krUi();
 krSay(only?'הצליל של הסולם: '+tn:'סולם '+chN(P.b.key)+': '+cn.join(' ')+', ואז הצליל '+tn);
 sInst('piano').then(()=>{if(kr.n!==id)return;const t0=A.currentTime+.06,S=.62;
  if(only){hit(ton,t0,P.on?.3:.42,1.9);end(2100);return}
  Ch.forEach(([o,,iv],i)=>{const last=i===Ch.length-1,d=last?1.15:S-.04;vo(o,iv).forEach((m,j)=>hit(m,t0+i*S+j*.012,j?.24:.3,d));if(i)lab(cn[i],i*S*1000)});
  const tt=t0+3*S+1.25;hit(ton,tt,.42,1.9);lab(tn,(tt-t0)*1000);end((tt-t0+2.05)*1000)}).catch(()=>{kr.on=0;kr.lab='';krUi()})}
const strum=c=>{audio();const k4=F4N[dInst]?dInst:'',kd=k4==='uke'?'nylon':k4?'steel':gtrKind();sInst(kd).then(()=>{if(k4){const T=k4==='uke'?UT:F4T[k4];f4S(c,k4).forEach((f,i)=>pluck(T[i]+f,ac.currentTime+.02+i*.028,.5,bus.tool,kd));return}const s=shape(c);s.forEach((f,i)=>f!=null&&pluck(TUNE[i]+f,ac.currentTime+.02+i*.03,.5,bus.tool))})};

/* ---------- lists ---------- */
/* each list: {id,name,items:[songId],set:{songId:{tr,speed}},note:{songId:'text'}}; the key, the length and a note per song, a total length, rename and share as text */
const lsC={};function lsInfo(id,st){const s=find(id);if(!s)return null;const tr=st?.tr||0,sp=st?.speed||1,k=id+'|'+tr+'|'+sp+'|'+(RDS[id]||'')+'|'+s.text.length+s.key+s.bpm+mOf(s);let v=lsC[k];if(!v){try{const b=build(s,tr,false);v=lsC[k]={key:b.key,sec:(b.total+(rCount(b,s)-1)*(b.total-rStart(b)))/(qpm(s)*sp/60)}}catch{v=lsC[k]={key:'',sec:0}}}return v}
const lsT=x=>isFinite(x)&&x>0?Math.floor(x/60)+':'+String(Math.round(x%60)%60).padStart(2,'0'):'';
const lsSum=L=>{let n=0,t=0;for(const id of L.items){const v=lsInfo(id,L.set?.[id]);if(v){n++;t+=v.sec}}return{n,t}};
const lsSumTx=L=>{const{n,t}=lsSum(L);return n?(n===1?'שיר אחד':n+' שירים')+(t?' · כ-'+Math.max(1,Math.round(t/60))+' דקות':''):'אין שירים ברשימה'};
const lsTr=s=>document.documentElement.lang==='en'&&window.MS_I18N?(MS_I18N.tr(s)??s):s;
const lsNote=(L,id)=>(L.note&&typeof L.note[id]==='string'&&L.note[id].trim())||'';
/* ---------- סדר חכם: הצעה לסדר חדש לרשימה. "מעברים חלקים" מקרב סולמות וקצבים בין שירים צמודים (השיר הראשון נשאר), "קשת אנרגיה" פותח חזק, יורד באמצע ומסיים בשיא. בלי מפתח שמירה חדש ---------- */
let lsOrd=null;
const LSO_PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const lsoKey=k=>{const m=/^([A-G])([#b♯♭]?)(m(?!aj))?/.exec(String(k||'').trim());if(!m)return null;const r=(LSO_PC[m[1]]+(/[#♯]/.test(m[2])?1:/[b♭]/.test(m[2])?-1:0)+12)%12;return{r,mi:!!m[3],maj:m[3]?(r+3)%12:r}};
const lsoTr=(a,b)=>{if(!a||!b)return{c:1.5,t:''};if(a.r===b.r&&a.mi===b.mi)return{c:0,t:'אותו סולם'};if(a.maj===b.maj)return{c:.3,t:'סולם מקביל'};if(a.r===b.r)return{c:1,t:'אותו צליל בסיס'};const k=((b.maj-a.maj)*7%12+12)%12,f=Math.min(k,12-k);return f<=2?{c:f,t:'סולם קרוב'}:{c:f+1,t:'קפיצת סולם'}};
const lsoSong=(L,id)=>{const s=find(id);if(!s)return null;const st=L.set?.[id],v=lsInfo(id,st)||{},bpm=Math.round((+s.bpm||100)*(st?.speed||1));return{id,s,k:lsoKey(v.key),key:v.key||'',bpm,e:bpm+({rock:18,pop:6,bossa:-6,ballad:-14}[s.style]||0)}};
const lsoCost=(a,b)=>lsoTr(a.k,b.k).c+Math.abs(a.bpm-b.bpm)/25;
const lsoPath=p=>{let t=0;for(let i=1;i<p.length;i++)t+=lsoCost(p[i-1],p[i]);return t};
function lsoSmooth(A){if(A.length<3)return A.slice();const rest=A.slice(1),p=[A[0]];while(rest.length){const l=p[p.length-1];let bi=0,bc=1e9;rest.forEach((x,i)=>{const c=lsoCost(l,x);if(c<bc-1e-9){bc=c;bi=i}});p.push(rest.splice(bi,1)[0])}
 for(let it=0,ok=true;ok&&it<60;it++){ok=false;for(let i=1;i<p.length-1;i++)for(let j=i+1;j<p.length;j++){const q=p.slice(0,i).concat(p.slice(i,j+1).reverse(),p.slice(j+1));if(lsoPath(q)<lsoPath(p)-1e-9){p.splice(0,p.length,...q);ok=true}}}return p}
function lsoArc(A){if(A.length<3)return A.slice();const d=A.slice().sort((x,y)=>y.e-x.e),fin=d.shift(),op=d.shift(),fr=[],bk=[];d.forEach((x,i)=>(i%2?bk:fr).push(x));return[op,...fr,...bk.reverse(),fin]}
const lsoTj=p=>{let n=0;for(let i=1;i<p.length;i++)if(Math.abs(p[i].bpm-p[i-1].bpm)>=20)n++;return n};
/* ---------- מעברים בין שירים: ברשימה, בין כל שני שירים צמודים, מהלך קצר שמוביל מהסולם של השיר הקודם לסולם של הבא (הטוניקה, ii או iv, הדומיננטה עם ספטימה, והטוניקה החדשה), עם השמעה. הבחירה נשמרת בתוך hk.prof (sgw), בלי מפתח חדש ---------- */
let lsSgP=null;
const lsSgFl=k=>k.mi?[2,7,0,5,10,3].includes(k.r):[5,10,3,8,1,6].includes(k.r);
const lsSgSeq=(a,b)=>{if(!a||!b)return null;const A={r:a.r,q:a.mi?'m':'',b:null},B={r:b.r,q:b.mi?'m':'',b:null};if(a.r===b.r&&a.mi===b.mi)return{same:true,c:[A]};const V={r:(b.r+7)%12,q:'7',b:null},pre={r:(b.r+(b.mi?5:2))%12,q:'m',b:null},c=[A];if(a.r!==V.r&&!(a.r===pre.r&&A.q===pre.q))c.push(pre);c.push(V,B);return{same:false,c}};
const lsSgNm=(c,k)=>chN(nm(c,0,lsSgFl(k)));
function lsSgHtml(L,j){const p=L.items[j-1],q=L.items[j];if(!find(p)||!find(q))return'';const va=lsInfo(p,L.set?.[p]),vb=lsInfo(q,L.set?.[q]),a=lsoKey(va&&va.key),b=lsoKey(vb&&vb.key),z=lsSgSeq(a,b);if(!z)return'';const tr=lsoTr(a,b),on=lsSgP&&lsSgP.id===L.id&&lsSgP.j===j,nb=find(q).title;
 return`<div class="lsSg${tr.c>=3?' jp':''}" data-sgj="${j}"><i class="lsSgL" aria-hidden="true"></i><span class="lsSgT">${tr.t?`<span>${tr.t}</span>`:''}${z.same?' <span class="small">· ממשיכים ישר</span>':` <span class="lsSgC ltr">${z.c.map((c,x)=>`<b data-sgc="${x}"${on&&lsSgP.x===x?' class="on"':''}>${esc(lsSgNm(c,x?b:a))}</b>`).join('<i aria-hidden="true">→</i>')}</span>`}</span>${z.same?'':`<button class="btn lsSgB${on?' on':''}" data-sgp="${j}" aria-pressed="${!!on}" aria-label="${esc((on?'עצור את המעבר ל':'השמע את המעבר ל')+nb)}">${on?'עצור':'השמע'}</button>`}</div>`}
const lsSgStop=()=>{if(!lsSgP)return;clearTimeout(lsSgP.tm);const o=lsSgP;lsSgP=null;const r=$(`#lsts [data-li="${o.i}"] [data-sgj="${o.j}"]`);if(r){r.querySelectorAll('[data-sgc]').forEach(x=>x.classList.remove('on'));const b=r.querySelector('[data-sgp]');if(b){b.classList.remove('on');b.setAttribute('aria-pressed','false');b.textContent=lsTr('השמע');b.setAttribute('aria-label',lsTr('השמע את המעבר ל')+(find(lists[o.i]?.items[o.j])?.title||''))}}};
function lsSgPlay(i,j){const L=lists[i];if(!L)return;const was=lsSgP&&lsSgP.i===i&&lsSgP.j===j;lsSgStop();if(was)return;const p=L.items[j-1],q=L.items[j],va=lsInfo(p,L.set?.[p]),vb=lsInfo(q,L.set?.[q]),z=lsSgSeq(lsoKey(va&&va.key),lsoKey(vb&&vb.key));if(!z||z.same)return;
 const s=find(q),bpm=Math.max(50,Math.min(160,+(s&&s.bpm)||90)),dt=Math.max(.9,Math.min(2,120/bpm))*1000;lsSgP={id:L.id,i,j,x:-1,tm:0};const r=$(`#lsts [data-li="${i}"] [data-sgj="${j}"]`),b=r&&r.querySelector('[data-sgp]');if(b){b.classList.add('on');b.setAttribute('aria-pressed','true');b.textContent=lsTr('עצור');b.setAttribute('aria-label',lsTr('עצור את המעבר ל')+(s?s.title:''))}
 try{audio()}catch{}const g=gtrKind();let x=0;const step=()=>{if(!lsSgP||lsSgP.i!==i||lsSgP.j!==j)return;if(x>=z.c.length){lsSgStop();return}lsSgP.x=x;const R=$(`#lsts [data-li="${i}"] [data-sgj="${j}"]`);if(R)R.querySelectorAll('[data-sgc]').forEach(e=>e.classList.toggle('on',+e.dataset.sgc===x));const c=z.c[x],last=x===z.c.length-1;try{sInst(g).then(()=>{const t=ac.currentTime+.03;shape(c).forEach((f,k)=>f!=null&&pluck(TUNE[k]+f,t+k*.028,last?.6:.5,bus.tool))}).catch(()=>{})}catch{}x++;lsSgP.tm=setTimeout(step,last?dt*1.4:dt)};step()}
addEventListener('hashchange',()=>{if(location.hash!=='#lists')lsSgStop()});
const lsoJumps=p=>{let n=0;for(let i=1;i<p.length;i++)if(lsoTr(p[i-1].k,p[i].k).c>=3)n++;return n};
function lsOrdHtml(L){const A=L.items.map(id=>lsoSong(L,id)).filter(Boolean),gone=L.items.filter(id=>!find(id)),m=lsOrd.mode,p=m==='arc'?lsoArc(A):lsoSmooth(A);lsOrd.ord=p.map(x=>x.id).concat(gone);const same=lsOrd.ord.every((id,i)=>id===L.items[i]),mx=Math.max(...p.map(x=>x.e)),mn=Math.min(...p.map(x=>x.e));
 return`<div class="lsO" role="region" aria-label="סדר חכם"><div class="row lsOm" role="group" aria-label="מה חשוב בסדר"><button class="btn" data-om="smooth" aria-pressed="${m!=='arc'}">מעברים חלקים</button><button class="btn" data-om="arc" aria-pressed="${m==='arc'}">קשת אנרגיה</button></div><p class="small">${m==='arc'?'פתיחה חזקה, שירים רגועים באמצע, והשיר הכי סוחף בסוף. האנרגיה מחושבת מהקצב ומהסגנון.':'סולמות וקצבים קרובים בין שירים צמודים, כדי שהמעברים יהיו קלים ללהקה ולקהל. השיר הראשון נשאר במקום.'}</p><ol class="lsOl">${p.map((x,i)=>{const tr=i?lsoTr(p[i-1].k,x.k):null,db=i?x.bpm-p[i-1].bpm:0,w=mx>mn?Math.round(12+88*(x.e-mn)/(mx-mn)):60;return`${tr&&tr.t?`<li class="lsOt${tr.c>=3?' jp':''}" aria-hidden="true"><span>${tr.t}</span>${db?`<span class="ltr">${db>0?'↑':'↓'} ${Math.abs(db)}</span>`:''}</li>`:''}<li class="lsOs"><i class="lsN">${i+1}</i><span class="lsOn"><bdi>${esc(x.s.title)}</bdi></span><b class="ltr lsK">${esc(x.key)}</b><span class="ltr lsOb">${x.bpm} BPM</span><span class="lsOe" aria-hidden="true"><i style="width:${w}%"></i></span></li>`}).join('')}</ol>${(()=>{const o=L.items.map(id=>A.find(x=>x.id===id)).filter(Boolean);return`<p class="small lsOx"><span>קפיצות סולם: ${lsoJumps(o)} לפני, ${lsoJumps(p)} אחרי</span><span>קפיצות קצב: ${lsoTj(o)} לפני, ${lsoTj(p)} אחרי</span></p>`})()}<div class="row"><button class="btn gold" data-oapply ${same?'disabled':''}>${same?'הרשימה כבר בסדר הזה':'החל את הסדר'}</button><button class="btn" data-ocancel>סגור</button></div></div>`}
let lsEd=null,lsRn=null;
function ls(){save('lists',lists);$('#lsts').innerHTML=lists.map((L,i)=>`<div data-li="${i}" class="lsL"><div class="lsH">${lsRn===i?`<input class="lsRn" data-rn value="${esc(L.name)}" maxlength="60" aria-label="שם הרשימה">`:`<h3><bdi>${esc(L.name)}</bdi></h3>`}<small class="small lsS">${lsSumTx(L)}</small></div>${L.items.map((id,j)=>{const s=find(id),st=L.set?.[id],sp=st&&st.speed&&st.speed!==1,tx=st?[st.tr?'סולם '+(st.tr>0?'+':'')+st.tr:'',sp?'מהירות '+Math.round(st.speed*100)+'%':''].filter(Boolean).join(', '):'',v=s&&lsInfo(id,st),nt=lsNote(L,id),ed=lsEd&&lsEd[0]===i&&lsEd[1]===j;return`${j&&PF.sgw?lsSgHtml(L,j):''}<div class="li" data-j="${j}"><i class="lsN" aria-hidden="true">${j+1}</i><span class="lsT">${s?`<button class="lk sbGo" data-go title="נגן את הרשימה מהשיר הזה"><bdi>${esc(s.title)}</bdi></button>`:esc('שיר שנמחק')}${tx?`<small class="small"> · ${tx}</small>`:''}${s?`<small class="lsM">${v&&v.key?`<b class="ltr lsK">${esc(v.key)}</b>`:''}${v&&v.sec?`<span class="lsD ltr" aria-label="${esc(lsT(v.sec))}">${lsT(v.sec)}</span>`:''}${ed?`<input class="lsI" data-ni value="${esc(nt)}" maxlength="120" placeholder="למשל: פתיחה בשקט, קאפו 2" aria-label="הערה לשיר">`:`<button class="lsNb${nt?' on':''}" data-lnote aria-label="${nt?'ערוך הערה':'הוסף הערה'}">${nt?`<bdi>${esc(nt)}</bdi>`:'הוסף הערה'}</button>`}</small>`:''}</span><button class="btn" data-up aria-label="למעלה" ${j?'':'disabled'}>↑</button><button class="btn" data-dn aria-label="למטה" ${j<L.items.length-1?'':'disabled'}>↓</button><button class="btn" data-rm>הסר</button></div>`}).join('')}<div class="row" style="margin-top:12px"><select data-add aria-label="הוסף שיר" style="width:auto"><option value="">הוסף שיר…</option>${all().map(s=>`<option value="${esc(s.id)}">${esc(s.title)}</option>`).join('')}</select><button class="btn gold" data-stage ${L.items.length?'':'disabled'}>פתח על הבמה</button><button class="btn" data-share ${L.items.length?'':'disabled'}>שתף את הרשימה</button><button class="btn" data-prl ${L.items.length?'':'disabled'} title="דף גדול וברור להדבקה על הרצפה או על המעמד">הדפס לבמה</button><button class="btn" data-prb ${L.items.length?'':'disabled'} title="כל השירים ברשימה להדפסה או ל-PDF: דף תוכן, וכל שיר בדף משלו בסולם של הרשימה">ספר שירים</button><button class="btn" data-ord ${L.items.filter(find).length>2?'':'disabled'} aria-expanded="${!!(lsOrd&&lsOrd.i===i)}" title="הצעה לסדר חדש: מעברים חלקים בין סולמות וקצבים, או קשת אנרגיה מפתיחה חזקה ועד השיא">סדר חכם</button><button class="btn" data-sgw ${L.items.filter(find).length>1?'':'disabled'} aria-pressed="${!!PF.sgw}" title="בין כל שני שירים: מהלך קצר שמוביל מהסולם של השיר הקודם לסולם של הבא, עם השמעה">מעברים בין שירים</button><button class="btn" data-ren>שנה שם</button><button class="btn" data-del>מחק רשימה</button></div>${lsOrd&&lsOrd.i===i&&L.items.filter(find).length>2?lsOrdHtml(L):''}</div>`).join('')||'<p>אין רשימות. צור אחת מהטופס.</p>';
 const f=$('#lsts .lsI')||$('#lsts .lsRn');if(f){f.focus();try{f.setSelectionRange(f.value.length,f.value.length)}catch{}}}
function lsText(L){const o=[L.name+' · '+lsTr(lsSumTx(L)),''];let k=0;L.items.forEach(id=>{const s=find(id);if(!s)return;const v=lsInfo(id,L.set?.[id]),nt=lsNote(L,id);o.push(++k+'. '+s.title+(s.artist?' / '+s.artist:'')+(v&&v.key?' · '+v.key:'')+(v&&v.sec?' · '+lsT(v.sec):'')+(nt?' · '+nt:''))});o.push('',lsTr('נשלח מ-Music in Style'));return o.join('\n')}
function lsPrint(L){const R=$('#prt');if(!R)return;const it=L.items.map(id=>[id,find(id)]).filter(x=>x[1]);if(!it.length){toast('אין שירים להדפסה');return}const n=it.length,z=n<=10?'':n<=16?' m':n<=24?' s':' xs';
 R.innerHTML=`<div class="lsP${z}" dir="${document.documentElement.dir||'rtl'}"><header><h1><bdi>${esc(L.name)}</bdi></h1><p>${esc(lsTr(lsSumTx(L)))}</p></header><ol>${it.map(([id,s],j)=>{const st=L.set?.[id],v=lsInfo(id,st)||{},nt=lsNote(L,id),tg=[st&&st.tr?'סולם '+(st.tr>0?'+':'')+st.tr:'',st&&st.speed&&st.speed!==1?'מהירות '+Math.round(st.speed*100)+'%':''].filter(Boolean).join(', ');return`<li><span class="n">${j+1}</span><span class="t"><b><bdi>${esc(s.title)}</bdi></b>${s.artist?`<small><bdi>${esc(s.artist)}</bdi></small>`:''}${nt||tg?`<em>${tg?`<span>${esc(tg)}</span>`:''}${nt?`<bdi>${esc(nt)}</bdi>`:''}</em>`:''}</span><span class="k ltr">${esc(v.key||'')}</span><span class="d ltr">${v.sec?lsT(v.sec):''}</span></li>`}).join('')}</ol><footer>Music in Style</footer></div>`;
 document.documentElement.classList.add('prt');const t=document.title;document.title=L.name;const done=()=>{removeEventListener('afterprint',done);document.title=t};addEventListener('afterprint',done);window.print()}
async function lsShare(L){const t=lsText(L);try{if(!navigator.share)throw 0;await navigator.share({title:L.name,text:t})}catch(er){if(er&&er.name==='AbortError')return;try{await navigator.clipboard.writeText(t);toast('הרשימה הועתקה ללוח, אפשר להדביק אותה בהודעה ללהקה')}catch{toast('ההעתקה לא זמינה כאן')}}}
function lsCommit(t,keep){if(!t||t.dataset.done)return;t.dataset.done=1;if(t.matches('[data-ni]')){const at=lsEd;lsEd=null;const L=at&&lists[at[0]],id=L&&L.items[at[1]];if(keep&&id!=null){const v=t.value.trim().slice(0,120);L.note=L.note&&typeof L.note==='object'?L.note:{};if(v)L.note[id]=v;else delete L.note[id]}}else{const L=lists[lsRn];lsRn=null;if(L&&keep){const v=t.value.trim().slice(0,60);if(v)L.name=v}}}
const lsOpen=()=>$('#lsts [data-ni],#lsts [data-rn]');
$('#lsts').addEventListener('keydown',e=>{const t=e.target;if(t.matches('[data-ni],[data-rn]')&&(e.key==='Enter'||e.key==='Escape')){e.preventDefault();const li=t.closest('[data-li]')?.dataset.li,r=t.closest('[data-j]')?.dataset.j;lsCommit(t,e.key==='Enter');ls();const b=$(r!=null?`#lsts [data-li="${li}"] [data-j="${r}"] [data-lnote]`:`#lsts [data-li="${li}"] [data-ren]`);if(b)b.focus()}});
$('#lsts').addEventListener('focusout',e=>{const t=e.target;if(t.matches&&t.matches('[data-ni],[data-rn]')&&!t.dataset.done){lsCommit(t,true);setTimeout(ls,0)}});
$('#lsts').addEventListener('mousedown',e=>{if(e.target.closest('button')&&lsOpen())e.preventDefault()});
$('#lsts').onclick=e=>{const b=e.target.closest('button');if(!b)return;const o=lsOpen();if(o)lsCommit(o,true);const i=+b.closest('[data-li]').dataset.li,L=lists[i],j=+(b.closest('[data-j]')?.dataset.j??-1),D=b.dataset,sw=(a,c)=>{[L.items[a],L.items[c]]=[L.items[c],L.items[a]]};if('sgp'in D){lsSgPlay(i,+D.sgp);return}if('sgw'in D){lsSgStop();PF.sgw=!PF.sgw;savePf();ls();const f=$(`#lsts [data-li="${i}"] [data-sgw]`);if(f)f.focus();return}if('go'in D){const id=L.items[j];if(!find(id))return;P.list=L.id;go(id,'b');return}if('lnote'in D){lsEd=[i,j];lsRn=null;return ls()}if('share'in D){if(o)ls();return lsShare(L)}if('prl'in D){if(o)ls();return lsPrint(L)}if('prb'in D){if(o)ls();return window.prtBook&&prtBook(L)}if('ord'in D){lsOrd=lsOrd&&lsOrd.i===i?null:{i,mode:(lsOrd&&lsOrd.mode)||'smooth'};ls();const f=$(`#lsts [data-li="${i}"] ${lsOrd?'.lsO [aria-pressed=true]':'[data-ord]'}`);if(f)f.focus();return}if('om'in D){lsOrd={i,mode:D.om};ls();const f=$(`#lsts [data-li="${i}"] [data-om="${D.om}"]`);if(f)f.focus();return}if('ocancel'in D){lsOrd=null;ls();const f=$(`#lsts [data-li="${i}"] [data-ord]`);if(f)f.focus();return}if('oapply'in D){if(!lsOrd||!lsOrd.ord)return;const old=L.items.slice(),nw=lsOrd.ord.filter(id=>old.includes(id));if(nw.length!==old.length)return;L.items=nw;lsOrd=null;toast('הרשימה סודרה מחדש',()=>{L.items=old;ls()});ls();const f=$(`#lsts [data-li="${i}"] [data-ord]`);if(f)f.focus();return}if('ren'in D){lsRn=i;lsEd=null;return ls()}if('up'in D)sw(j,j-1);else if('dn'in D)sw(j,j+1);else if('rm'in D){const id=L.items[j],nt=L.note&&L.note[id];L.items.splice(j,1);if(nt&&!L.items.includes(id))delete L.note[id];toast('השיר הוסר מהרשימה',()=>{L.items.splice(j,0,id);if(nt)(L.note||(L.note={}))[id]=nt;ls()})}else if('del'in D){lsOrd=null;lists.splice(i,1);toast('הרשימה נמחקה',()=>{lists.splice(i,0,L);ls()})}else if('stage'in D){const f=L.items.find(find);if(!f)return;P.list=L.id;P.keepL=1;go(f,'b');setTimeout(()=>stage(true),60);return}ls()};
$('#lsts').onchange=e=>{if('add'in e.target.dataset&&e.target.value){lists[+e.target.closest('[data-li]').dataset.li].items.push(e.target.value);ls()}};
$('#imB').onclick=()=>{const n=$('#imT').value.split('\n').map(s=>s.trim()).filter(Boolean),f=[],m=[];for(const x of n){const s=all().find(s=>s.title===x)||all().find(s=>s.title.includes(x));s?f.push(s.id):m.push(x)}if(!n.length){$('#imR').textContent='הדבק לפחות שם אחד.';return}if(f.length){lists.unshift({id:'l'+Date.now(),name:$('#imN').value||'רשימה',items:[...new Set(f)]});ls()}$('#imR').textContent=`נכנסו ${f.length} שירים.${m.length?' לא נמצאו: '+m.join(', '):''}`};

/* ---------- tools ---------- */
$('#cR').innerHTML=SH.map(n=>`<option>${n}</option>`).join('');const QN={'':'מז׳ור',m:'מינור',7:'ספטאקורד (7)',m7:'m7',maj7:'maj7',sus4:'sus4',sus2:'sus2',dim:'מוקטן',aug:'מוגדל',add9:'add9',6:'6',m7b5:'m7b5'};
$('#cQ').innerHTML=['','m','7','m7','maj7','sus4','sus2','add9','6','dim','aug','m7b5'].map(k=>`<option value="${k}">${QN[k]}</option>`).join('');
const cd=()=>{const c={r:pcOf($('#cR').value),q:$('#cQ').value,b:null};$('#cD').innerHTML=`<div><strong>${esc(nm(c,0,false))}</strong>${gtr(c)}</div><div><strong>${esc(nm(c,0,false))}</strong>${pno(c)}</div><div><strong>${esc(nm(c,0,false))}</strong>${uke(c)}</div><div><strong>${esc(nm(c,0,false))}</strong>${f4(c,'mand')}</div><div><strong>${esc(nm(c,0,false))}</strong>${f4(c,'bzk')}</div>`.replace(/<strong>/g,(()=>{const L=['גיטרה','פסנתר','אוקולילי','מנדולינה','בוזוקי'];let i=0;return()=>`<span class="small">${L[i++]}</span><strong>`})());return c};$('#cR').onchange=$('#cQ').onchange=cd;cd();$('#cP').onclick=()=>{audio();strum(cd())};
/* מילון אקורדים: כל הצורות לגיטרה לאורך הצוואר (הקשה משמיעה, ואפשר לקבוע צורה לכל השירים, ב-hk.shp הקיים), ושירים מהספרייה שיש בהם את האקורד, הקלים קודם. בלי מפתח חדש */
let cvI=-1;const cvC=()=>({r:pcOf($('#cR').value),q:$('#cQ').value,b:null}),cvLb=x=>shName(x)+(x.t==='o'?'':', שריג '+x.lo);
function cvDraw(){const W=$('#cV');if(!W)return;const c=cvC(),L=shapes(c),nk=shKey(c),cur=sStr(shape(c));if(cvI<0||cvI>=L.length)cvI=Math.max(0,L.findIndex(x=>x.k===cur));const x=L[cvI];
 if(L.length<2){W.innerHTML='';return}const mine=SHP[nk]===x.k||(!SHP[nk]&&x.d);
 W.innerHTML=`<h4 class="cvH">צורות לגיטרה לאורך הצוואר</h4><p class="small">הקשה על צורה משמיעה אותה. אפשר לקבוע צורה שתוצג בכל השירים.</p><div class="cvR" role="group" aria-label="צורות לגיטרה">${L.map((s,i)=>`<button type="button" class="cvB${s.k===cur?' cu':''}" data-cv="${i}" aria-pressed="${i===cvI}" aria-label="${esc(cvLb(s)+(s.k===cur?', הצורה שמוצגת בשירים':''))}">${gtrS(s.s)}<span class="small">${s.t==='o'?'פתוח':'שריג '+s.lo}</span></button>`).join('')}</div><div class="row cvA"><span class="cvN" aria-live="polite">${esc(cvLb(x))}</span>${mine?'<span class="small cvM">זו הצורה שמוצגת בשירים</span>':'<button class="btn" data-cvu>קבע כצורה שלי</button>'}${SHP[nk]?'<button class="btn" data-cvr>חזרה לצורה הרגילה</button>':''}</div>`}
function cvSongs(){const W=$('#cSg');if(!W)return;const c=cvC(),n=cN(nm(c,0,false));let L=[];try{L=all().filter(s=>s&&s.text&&chOf(s).some(x=>cN(x)===n)).map(s=>({s,k:new Set(chOf(s).map(cN)).size})).sort((a,b)=>a.k-b.k||String(a.s.title).localeCompare(String(b.s.title),'he'))}catch{}
 W.innerHTML=L.length?`<h4 class="cvH">שירים עם ${esc(nm(c,0,false))}</h4><ul class="cvS">${L.slice(0,6).map(o=>`<li><a href="#song-${P.lm}-${encodeURIComponent(o.s.id)}"><bdi>${esc(o.s.title||'')}</bdi>${o.s.artist?` <span class="small"><bdi>${esc(o.s.artist)}</bdi></span>`:''}<span class="small cvK">${o.k===1?'אקורד אחד':o.k+' אקורדים'}</span></a></li>`).join('')}</ul>${L.length>6?`<p class="small">ועוד ${L.length-6} שירים. אפשר לחפש בדף הבית לפי שני אקורדים או יותר.</p>`:''}`:`<p class="small">אין עדיין שירים בספרייה עם ${esc(nm(c,0,false))}.</p>`}
const cvAll=()=>{cvI=-1;cd();cvDraw();cvSongs()};$('#cR').onchange=$('#cQ').onchange=cvAll;cvDraw();cvSongs();
$('#cV').onclick=e=>{const b=e.target.closest('button');if(!b)return;const c=cvC(),L=shapes(c),nk=shKey(c);
 if(b.dataset.cv!=null){cvI=+b.dataset.cv;const s=L[cvI].s;audio();sInst(gtrKind()).then(()=>s.forEach((f,j)=>f!=null&&pluck(TUNE[j]+f,ac.currentTime+.02+j*.03,.5,bus.tool)));cvDraw();$(`[data-cv="${cvI}"]`,$('#cV'))?.focus()}
 else if('cvu'in b.dataset){const x=L[cvI];if(!x)return;if(x.d)delete SHP[nk];else SHP[nk]=x.k;save('shp',SHP);cd();cvDraw();toast(`הצורה של ${chN(nk)} נשמרה, ותוצג בכל השירים`);$(`[data-cv="${cvI}"]`,$('#cV'))?.focus()}
 else if('cvr'in b.dataset){delete SHP[nk];save('shp',SHP);cvI=-1;cd();cvDraw();toast(`${chN(nk)} חזר לצורה הרגילה`);$(`[data-cv="${cvI}"]`,$('#cV'))?.focus()}};
addEventListener('hashchange',()=>{if(location.hash==='#tools'){cd();cvDraw();cvSongs()}});
$('#tun').innerHTML=['E2','A2','D3','G3','B3','E4'].map((n,i)=>`<button class="btn" data-t="${TUNE[i]}">${n}</button>`).join('');$('#tun').onclick=e=>{const t=+e.target.dataset.t;if(t){audio();sInst(gtrKind()).then(()=>pluck(t,ac.currentTime+.01,.9,bus.tool))}};
$('#tunU').innerHTML=['G4','C4','E4','A4'].map((n,i)=>`<button class="btn" data-t="${UT[i]}">${n}</button>`).join('');$('#tunU').onclick=e=>{const t=+e.target.dataset.t;if(t){audio();sInst('nylon').then(()=>pluck(t,ac.currentTime+.01,.9,bus.tool,'nylon'))}};
let mt=0,mn=0,mi=0,taps=[],mq=[],mrf=0,mbar=-1,mAll=[];const MS=Object.assign({bpm:100,m:4,s:1,g:0,a:'0',v:'c',z:'0',w:'0'},load('metro',{}));
const mName=v=>v<60?'Largo':v<76?'Adagio':v<108?'Andante':v<120?'Moderato':v<168?'Allegro':'Presto';
const mSet=(v,keep)=>{v=Math.max(40,Math.min(220,Math.round(+v||100)));MS.bpm=v;$('#mR').value=v;$('#mO').textContent=v;$('#mN').textContent='BPM · '+mName(v);if(!keep)save('metro',MS)};
/* משקלים אי-זוגיים והדגשה לכל פעמה: MS.m הוא ערך המשקל ('4', '7a' וכו'), והקבוצות לפי MG. MS.ac שומר הדגשות שהנגן שינה לכל משקל, בתוך hk.metro הקיים. רמות: 0 חזקה, 1 משנית, 2 רגילה, 3 שקטה */
const MG={'2':[1,1],'3':[1,1,1],'4':[1,1,1,1],'6':[3,3],'5a':[3,2],'5b':[2,3],'7a':[2,2,3],'7b':[3,2,2],'7c':[2,3,2],'9a':[2,2,2,3],'9b':[3,3,3],'12':[3,3,3,3]};
const mBt=()=>parseInt(MS.m)||4;
const mDef=()=>{const g=MG[MS.m]||MG['4'],L=[];g.forEach((n,j)=>{for(let k=0;k<n;k++)L.push(k?2:j?(g.every(x=>x===1)?2:1):0)});return L};
const mLvs=()=>{const d=mDef(),a=MS.ac&&MS.ac[MS.m];return Array.isArray(a)&&a.length===d.length?a.map(x=>Math.max(0,Math.min(3,x|0))):d};
let mLv=mLvs();const MLN=['חזקה','משנית','רגילה','שקטה'];
const mDots=()=>{mLv=mLvs();const g=MG[MS.m]||MG['4'];$('#mD').innerHTML=mLv.map((v,k)=>`<button type="button" class="mdB" data-mb="${k}" aria-label="פעמה ${k+1}: ${MLN[v]}"><i class="${['a','b','','z'][v]}"></i><b aria-hidden="true">${k+1}</b></button>`).join('');$('#mDg').textContent=g.some(x=>x>1)&&g.length>1?g.join('+'):'';const d=mDef();$('#mDr').hidden=mLv.every((x,k)=>x===d[k])};
const mMute=bar=>+MS.g===1?bar%2===1:+MS.g===2?bar%4>=2:false;
/* צליל המטרונום (MS.v): c קליק, w בלוק עץ, h היי-האט, b פעמון, x בלי צליל (אור ורטט בלבד). k: 0 פעמה ראשונה, 1 פעמה משנית ב-6/8, 2 פעמה, 3 חלוקה */
let mNz=null;const mNoise=()=>{if(mNz&&mNz.sampleRate===ac.sampleRate)return mNz;const n=Math.floor(ac.sampleRate*.12);mNz=ac.createBuffer(1,n,ac.sampleRate);const d=mNz.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return mNz};
const mEnv=(t,v,len)=>{const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.002);g.gain.exponentialRampToValueAtTime(.001,t+len);g.connect(master);return g};
const mOsc=(t,type,f,out,len)=>{const o=ac.createOscillator();o.type=type;o.frequency.value=f;o.connect(out);o.start(t);o.stop(t+len+.02);return o};
function mTone(t,k){const v=MS.v;if(v==='x')return;const L=[.55,.44,.4,.16][k];
 if(v==='w'){const len=k===3?.035:.06,g=mEnv(t,L*1.1,len),f=[1250,1050,880,720][k];const o=mOsc(t,'triangle',f,g,len);o.frequency.setValueAtTime(f*1.08,t);o.frequency.exponentialRampToValueAtTime(f,t+.012);const s=ac.createBufferSource(),bp=ac.createBiquadFilter(),gn=mEnv(t,L*.5,.012);s.buffer=mNoise();bp.type='bandpass';bp.frequency.value=f*2.2;bp.Q.value=2;s.connect(bp).connect(gn);s.start(t);s.stop(t+.03)}
 else if(v==='h'){const len=k===0?.09:k===3?.025:.045,s=ac.createBufferSource(),hp=ac.createBiquadFilter(),g=mEnv(t,L*.9,len);s.buffer=mNoise();hp.type='highpass';hp.frequency.value=k===0?6000:7500;s.connect(hp).connect(g);s.start(t);s.stop(t+len+.02)}
 else if(v==='b'){const len=k===0?.16:k===3?.05:.09,bp=ac.createBiquadFilter(),g=mEnv(t,L*.7,len),r=k===0?1:k===3?.8:.9;bp.type='bandpass';bp.frequency.value=1000*r;bp.Q.value=1.2;bp.connect(g);mOsc(t,'square',540*r,bp,len);mOsc(t,'square',800*r,bp,len)}
 else{const g=ac.createGain(),o=ac.createOscillator();o.frequency.value=[1600,1320,1100,820][k];g.gain.setValueAtTime(L,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);o.connect(g).connect(master);o.start(t);o.stop(t+.06)}}
const mFlash=b=>{if(MS.v!=='x')return;const x=$('#mBox');x.classList.remove('fl','fl2');void x.offsetWidth;x.classList.add(b?'fl2':'fl');clearTimeout(mFlash.t);mFlash.t=setTimeout(()=>x.classList.remove('fl','fl2'),90)};
const mBuzz=b=>{const z=MS.z;if(z==='0'||!navigator.vibrate||(z==='2'&&b))return;try{navigator.vibrate(b?25:55)}catch{}};
const mgo=()=>{const m=mBt(),sd=+MS.s;while(mn<ac.currentTime+.12){const sub=mi%sd,bt=Math.floor(mi/sd)%m,bar=Math.floor(mi/(sd*m));
 if(!sub&&!bt&&bar>0&&bar!==mbar&&MS.a!=='0'){const[st,ev]=MS.a.split('-').map(Number);if(bar%ev===0&&MS.bpm<220){mSet(MS.bpm+st)}}mbar=bar;
 const q=mMute(bar),lv=mLv[bt]??2,tt=(sd===2||sd===4)&&sub%2===1?mn+(2*(SWV[+MS.w]||.5)-1)*60/MS.bpm/sd:mn;if(!q&&!(lv===3&&!sub))mTone(tt,sub?3:lv);
 if(!sub)mq.push({t:mn,b:bt,q,z:lv===3});mAll.push([tt,q]);if(mAll.length>128)mAll.shift();mn+=60/MS.bpm/sd;mi++}};
const mDraw=()=>{if(!mt)return;const n=ac.currentTime;let c=null;while(mq.length&&mq[0].t<=n)c=mq.shift();if(c){const D=$('#mD');$$('i',D).forEach((x,k)=>x.classList.toggle('on',k===c.b));if(!c.q&&!c.z){mFlash(c.b);mBuzz(c.b)}D.classList.toggle('mute',c.q);$('#mH').textContent=c.q?'תיבה שקטה: המשך לספור בראש':''}mrf=requestAnimationFrame(mDraw)};
const mStop=()=>{clearInterval(mt);mt=0;$('#mBox').classList.remove('fl','fl2');cancelAnimationFrame(mrf);mq=[];$$('#mD i').forEach(x=>x.classList.remove('on'));$('#mD').classList.remove('mute');$('#mH').textContent='';$('#mB').textContent='הפעל';if(!P.on)wake(0)};
const mStart=()=>{if(window.pyStop)pyStop();if(ML)mlStop(0);if(typeof wuStop==='function')wuStop();if(typeof loStop==='function')loStop();fpStop();grStop();rdStop();chStop();audio();mn=ac.currentTime+.05;mi=0;mbar=-1;mq=[];mAll=[];clearInterval(mt);mt=setInterval(mgo,25);cancelAnimationFrame(mrf);mrf=requestAnimationFrame(mDraw);$('#mB').textContent='עצור';wake(1)};
$('#mB').onclick=()=>mt?mStop():mStart();$('#mR').oninput=e=>mSet(e.target.value);
$('#mBox').addEventListener('click',e=>{const b=e.target.closest('[data-md]');if(b)mSet(MS.bpm+ +b.dataset.md)});
[['#mM','m'],['#mS','s'],['#mG','g'],['#mA','a'],['#mV','v'],['#mZ','z'],['#mW','w']].forEach(([id,k])=>{const x=$(id);x.value=String(MS[k]);if(x.selectedIndex<0){x.selectedIndex=k==='m'?2:0;MS[k]=x.value}x.onchange=()=>{MS[k]=x.value;if(k==='w'&&x.value!=='0'&&+MS.s!==2&&+MS.s!==4){MS.s='2';$('#mS').value='2';if(mt)mStart();toast('הסווינג נשמע בשמיניות, ולכן החלוקה עברה לשמיניות')}save('metro',MS);if(k==='m')mDots();if(mt&&(k==='m'||k==='s'))mStart();if(k==='v'&&!mt){audio();mTone(ac.currentTime+.02,0)}if(k==='z'&&x.value!=='0')mBuzz(0)}});if(!('vibrate' in navigator))$('#mZl').remove();
mDots();mSet(MS.bpm,1);
$('#mD').addEventListener('click',e=>{const b=e.target.closest('[data-mb]');if(!b)return;const k=+b.dataset.mb,L=mLv.slice();L[k]=(L[k]+1)%4;if(!MS.ac||typeof MS.ac!=='object')MS.ac={};MS.ac[MS.m]=L;save('metro',MS);mDots();const nb=$(`#mD [data-mb="${k}"]`);if(nb)nb.focus();if(!mt&&L[k]!==3){audio();mTone(ac.currentTime+.02,L[k])}});
$('#mDr').onclick=()=>{if(MS.ac)delete MS.ac[MS.m];save('metro',MS);mDots();$('#mD .mdB')?.focus()};
$('#mT').onclick=()=>{const t=performance.now();if(t-taps.at(-1)>2000)taps=[];taps.push(t);taps=taps.slice(-6);if(taps.length>1)mSet(60000*(taps.length-1)/(t-taps[0]))};
/* הקשב לקצב: המיקרופון מקשיב לנגינה (מתופף, להקה, הקלטה) עד 12 שניות, ומוצא את הקצב לפי ההתקפות של הצליל (אוטוקורלציה של עוצמת ההתקפות). התוצאה עוברת למטרונום, עם חצי ופי שניים לתיקון. בלי מפתח חדש: הקצב נשמר ב-hk.metro כמו בהקשה */
let ML=null;
function mlStop(fin){const R=ML;if(!R)return;ML=null;clearInterval(R.iv);try{R.pr.onaudioprocess=null;R.nd.forEach(n=>n.disconnect());R.pr.disconnect()}catch{}try{R.st.getTracks().forEach(x=>x.stop())}catch{}
 const b=$('#mL');if(b){b.setAttribute('aria-pressed','false');b.textContent='הקשב לקצב'}const v=$('#mLv');if(v)v.style.width='0';
 if(fin){const r=mlEst(R);mlShow(r,true,R)}else $('#mLb').hidden=true}
function mlEst(R){const o=R.o,n=o.length,dt=R.dt;if(n*dt<3.5)return{e:'short'};if(R.pk<.004)return{e:'quiet'};
 const w=Math.max(1,Math.round(.12/dt)),f=new Float32Array(n);let s=0;for(let i=0;i<n;i++){s+=o[i];if(i>=w)s-=o[i-w];const m=s/Math.min(i+1,w);f[i]=Math.max(0,o[i]-m)}
 const ac0=(L)=>{let r=0;for(let i=0;i+L<n;i++)r+=f[i]*f[i+L];return r/(n-L)};let e0=ac0(0);if(e0<=0)return{e:'flat'};
 const L0=Math.floor(60/225/dt),L1=Math.ceil(60/38/dt),A=new Float32Array(L1*2+2);for(let L=L0;L<=Math.min(L1*2+1,n-2);L++)A[L]=ac0(L)/e0;
 let best=-1,bl=0;for(let L=L0+1;L<L1;L++){if(!(A[L]>=A[L-1]&&A[L]>=A[L+1]))continue;const bpm=60/(L*dt),z=Math.log2(bpm/115)/1.1,sc=A[L]*Math.exp(-.5*z*z);if(sc>best){best=sc;bl=L}}
 if(!bl||A[bl]<.08)return{e:'flat'};if(120/(bl*dt)<=180){const h1=Math.floor(bl/2),h2=Math.ceil(bl/2),hh=A[h1]>=A[h2]?h1:h2;if(hh>L0&&A[hh]>=.8*A[bl])bl=hh}const a=A[bl-1],b=A[bl],c=A[bl+1],d=a-2*b+c,p=d<0?.5*(a-c)/d:0;let bpm=60/((bl+p)*dt);
 while(bpm>220)bpm/=2;while(bpm<40)bpm*=2;return{bpm:Math.round(bpm),q:b}}
function mlShow(r,fin,R){const B=$('#mLb');B.hidden=false;const t=$('#mLt'),nn=$('#mLn'),u=$('#mLu'),h=$('#mLh'),P2=$('#mLp');
 if(r&&r.bpm){t.textContent=fin?'הקצב שנשמע':'בערך';nn.textContent=r.bpm;u.hidden=false;if(R)R.res=r;
  if(fin){mSet(r.bpm);P2.hidden=false;h.textContent=r.q<.2?'הקצב לא היה יציב לגמרי. אם זה לא נשמע נכון, נסה חצי או פי שניים, או הקשב שוב.':'הקצב עבר למטרונום. אם הוא נשמע מהר או לאט פי שניים, לחץ על חצי או פי שניים.'}
  else{P2.hidden=true;h.textContent='ממשיך להקשיב. לחץ שוב כדי לעצור.'}}
 else{nn.textContent='';u.hidden=true;P2.hidden=true;
  if(!fin){t.textContent='מקשיב…';h.textContent='נגן, תופף או השמע שיר ליד המיקרופון. עד 12 שניות.'}
  else{t.textContent='לא נמצא קצב';h.textContent=r&&r.e==='quiet'?'המיקרופון כמעט לא שמע צליל. נגן חזק יותר או קרוב יותר.':r&&r.e==='short'?'צריך להקשיב לפחות 4 שניות. נסה שוב.':'לא נשמע קצב ברור. נסה קטע עם תופים או פריטה קצבית.'}}}
async function mlStart(){if(ML)return;if(!navigator.mediaDevices?.getUserMedia){toast('המיקרופון לא זמין בדפדפן הזה');return}
 if(mt)mStop();try{if(window.tnStop)tnStop();if(window.cdStop)cdStop()}catch{}
 let st;try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){toast(e&&e.name==='NotFoundError'?'לא נמצא מיקרופון במכשיר':'אין גישה למיקרופון. אפשר לאשר אותה בהגדרות הדפדפן');return}
 if(location.hash!=='#tools'){st.getTracks().forEach(x=>x.stop());return}
 audio();const src=ac.createMediaStreamSource(st),hp=ac.createBiquadFilter(),pr=ac.createScriptProcessor(2048,1,1),z=ac.createGain();hp.type='highpass';hp.frequency.value=60;z.gain.value=0;src.connect(hp).connect(pr);pr.connect(z).connect(ac.destination);
 const H=256,R=ML={st,pr,nd:[src,hp,z],o:[],dt:H/ac.sampleRate,lp:0,pk:0,lv:0,t0:performance.now(),res:null};
 pr.onaudioprocess=e=>{if(ML!==R)return;const x=e.inputBuffer.getChannelData(0);for(let i=0;i+H<=x.length;i+=H){let s=0;for(let j=i;j<i+H;j++)s+=x[j]*x[j];const rms=Math.sqrt(s/H),l=Math.log(1+800*rms);R.o.push(Math.max(0,l-R.lp));R.lp=l;if(rms>R.pk)R.pk=rms;R.lv=Math.max(R.lv*.9,rms)}};
 const b=$('#mL');b.setAttribute('aria-pressed','true');b.textContent='עצור הקשבה';mlShow(null,false);
 R.iv=setInterval(()=>{if(ML!==R)return;const el=(performance.now()-R.t0)/1000;$('#mLv').style.width=Math.min(100,el/12*100)+'%';
  if(el>=12){mlStop(1);return}if(el>=4&&R.o.length*R.dt>=3.5){const r=mlEst(R);if(r.bpm)mlShow(r,false,R)}},250)}
$('#mL').onclick=()=>ML?mlStop(1):mlStart();
$('#mLp').onclick=e=>{const b=e.target.closest('[data-ml]');if(!b)return;const k=b.dataset.ml;if(k==='go'){mlStop(0);if(!mt)mStart();return}const v=Math.round(MS.bpm*+k);if(v<40||v>220){toast('הקצב יוצא מהטווח של המטרונום (40 עד 220)');return}mSet(v);$('#mLn').textContent=v};
addEventListener('hashchange',()=>{if(location.hash!=='#tools')mlStop(0)});

/* מאמן פריטה: דפוס של מכות (D למטה, U למעלה, B בס, X מושתקת, - הפסקה) בשמיניות, עם קליק ואקורדים. נשמר ב-hk.strum */
const SMP=[['בסיסי','D-D-D-D-','4/4'],['פופ','D-DU-UDU','4/4'],['בלדה','D-D-DUDU','4/4'],['רוק','DUDUDUDU','4/4'],['מכה מושתקת','D-XU-DXU','4/4'],['בס ומכה','B-DUB-DU','4/4'],['וולס 3/4','D-DUDU','3/4'],['6/8','DDUDDU','6/8']];
const SMG={D:'↓',U:'↑',B:'B',X:'×','-':'·'},SMN={D:'למטה',U:'למעלה',B:'בס',X:'מכה מושתקת','-':'הפסקה'},SMO='DUBX-';
const SM=Object.assign({p:1,cu:{},t:'G D Em C',bpm:80,b:1,a:'0',mu:false,ck:true},load('strum',{}));if(!SMP[SM.p])SM.p=1;if(!SM.cu||typeof SM.cu!=='object')SM.cu={};
let smDk='',smT=0,smLd=0,smN=0,smI=0,smQ=[],smRf=0,smNz=null,smEnd=[];
const smSave=()=>save('strum',SM),smPat=()=>{const c=SM.cu[SM.p],d=SMP[SM.p][1];return typeof c==='string'&&c.length===d.length&&/^[DUBX-]+$/.test(c)?c:d},smMt=()=>SMP[SM.p][2];
const smCh=()=>String(SM.t||'').replace(/♯/g,'#').replace(/♭/g,'b').split(/[\s,|;]+/).filter(Boolean).map(w=>({w,c:parse(w)}));
const smOk=()=>smCh().filter(x=>x.c);
const smCnt=(i,n,m)=>m==='6/8'?String(i+1):i%2?'ו':String(i/2+1);
function smUi(){const pt=smPat(),m=smMt();
 $('#smP').innerHTML=SMP.map(([n],i)=>`<button type="button" class="btn" data-sp="${i}" aria-pressed="${i===SM.p}">${n}</button>`).join('');
 const G=$('#smG');G.style.setProperty('--n',pt.length);G.innerHTML=[...pt].map((x,i)=>{const bt=m==='6/8'?i%3===0:i%2===0;return`<button type="button" class="${bt?'bt ':''}${x==='-'?'r':''}" data-si="${i}" aria-label="${smCnt(i,pt.length,m)}: ${SMN[x]}"><b aria-hidden="true">${SMG[x]}</b><small aria-hidden="true">${smCnt(i,pt.length,m)}</small></button>`}).join('');
 $('#smR').hidden=smPat()===SMP[SM.p][1];$('#smV b').textContent=SM.bpm;$('#smB').value=String(SM.b);$('#smA').value=SM.a;$('#smMu').setAttribute('aria-pressed',SM.mu);$('#smCk').setAttribute('aria-pressed',SM.ck);
 const L=smCh(),bad=L.filter(x=>!x.c).map(x=>x.w);$('#smH').textContent=bad.length?'לא הבנתי: '+bad.join(' '):'';if(!smT)smShow(0)}
function smShow(bar){const L=smOk();if(!L.length){$('#smC').textContent='–';$('#smN').textContent='';$('#smDg').innerHTML='';smDk='';return}const k=Math.floor(bar/ +SM.b),c=L[k%L.length].c,n=L[(k+1)%L.length].c,u=PF.inst==='uke'||PF.inst==='ukulele';
 const a=nm(c,0,false),dk=a+'|'+u+'|'+lefty();$('#smC').textContent=a;$('#smN').textContent=nm(n,0,false);if(dk!==smDk){try{$('#smDg').innerHTML=u?uke(c):gtr(c);smDk=dk}catch{$('#smDg').innerHTML='';smDk=''}}}
const smNoise=()=>{if(smNz&&smNz.sampleRate===ac.sampleRate)return smNz;const n=Math.floor(ac.sampleRate*.06),B=ac.createBuffer(1,n,ac.sampleRate),d=B.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/(n*.18));return smNz=B};
function smHit(x,c,t,end,acc){const u=PF.inst==='uke'||PF.inst==='ukulele',k=u?'nylon':gtrKind(),T=u?UT:TUNE,s=u?ukS(c):shape(c);if(!s)return;
 if(x==='X'){const b=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();b.buffer=smNoise();f.type='bandpass';f.frequency.value=2200;f.Q.value=.9;g.gain.value=acc?.5:.38;b.connect(f).connect(g).connect(bus.tool);reg(b,t,t+.08);return}
 let ns=s.map((f,i)=>f==null?null:T[i]+f).filter(v=>v!=null);if(!ns.length)return;
 if(x==='B'){let r=ns.find(v=>(v-c.r+1200)%12===0);if(u||r==null)r=ns[0];const g=smp(k,u?r:r,t,acc?.62:.5,bus.tool,end,.12);if(!g)buf(tone('g',r),t,.5,bus.tool,end);return}
 const up=x==='U';if(up)ns=(u?ns:ns.slice(-4)).reverse();const sp=Math.min(.014,30/SM.bpm/ns.length/3),v=(up?.27:acc?.46:.38)/Math.sqrt(ns.length/4);
 ns.forEach((m,i)=>{const tt=t+i*sp,g=smp(k,m,tt,v*(1-i*.03),bus.tool,end,.1);if(!g)buf(tone('g',m),tt,v*.8,bus.tool,end)})}
const smGo=()=>{const pt=smPat(),m=smMt(),L=smOk(),n=pt.length,sl=60/SM.bpm/(m==='6/8'?3:2);while(smN<ac.currentTime+.12){const i=smI%n,bar=Math.floor(smI/n);
 if(!i&&bar>0&&SM.a!=='0'){const[st,ev]=SM.a.split('-').map(Number);if(bar%ev===0&&SM.bpm<200){SM.bpm=Math.min(200,SM.bpm+st);$('#smV b').textContent=SM.bpm;smSave()}}
 const bt=m==='6/8'?i%3===0:i%2===0;if(SM.ck&&bt){const g=ac.createGain(),o=ac.createOscillator(),f=!i?1600:m==='6/8'?1320:1100;o.frequency.value=f;g.gain.setValueAtTime(!i?.5:.36,smN);g.gain.exponentialRampToValueAtTime(.001,smN+.05);o.connect(g).connect(master);o.start(smN);o.stop(smN+.06)}
 const x=pt[i];if(!SM.mu&&L.length&&x!=='-'){const c=L[Math.floor(bar/ +SM.b)%L.length].c;let j=1;while(j<n&&pt[(i+j)%n]==='-')j++;smHit(x,c,smN,smN+sl*j-.01,bt&&(!i||m==='6/8'&&i===3))}
 smQ.push({t:smN,i,bar});smN+=sl;smI++}};
const smDraw=()=>{if(!smT)return;const now=ac.currentTime;let c=null;while(smQ.length&&smQ[0].t<=now)c=smQ.shift();if(c){$$('#smG button').forEach((b,k)=>b.classList.toggle('on',k===c.i));smShow(c.bar)}smRf=requestAnimationFrame(smDraw)};
function smStop(){smLd=0;if(!smT){$('#smGo').textContent='התחל';return}clearInterval(smT);smT=0;cancelAnimationFrame(smRf);smQ=[];$$('#smG button').forEach(b=>b.classList.remove('on'));$('#smGo').textContent='התחל';smShow(0);if(!P.on&&!mt)wake(0)}
function smStart(){if(window.pyStop)pyStop();if(typeof wuStop==='function')wuStop();if(typeof loStop==='function')loStop();fpStop();grStop();rdStop();chStop();if(mt)mStop();if(P.on)pause();audio();const go=()=>{smLd=0;smN=ac.currentTime+.08;smI=0;smQ=[];clearInterval(smT);smT=setInterval(smGo,25);cancelAnimationFrame(smRf);smRf=requestAnimationFrame(smDraw);$('#smGo').textContent='עצור';wake(1)};
 const u=PF.inst==='uke'||PF.inst==='ukulele';if(SM.mu)go();else{const tk=smLd={};$('#smGo').textContent='טוען…';Promise.race([sInst(u?'nylon':gtrKind()),new Promise(r=>setTimeout(r,8000))]).then(()=>{if(smLd===tk)go()})}}
$('#smGo').onclick=()=>smT||smLd?smStop():smStart();
$('#smP').onclick=e=>{const b=e.target.closest('[data-sp]');if(!b)return;SM.p=+b.dataset.sp;smSave();smUi();if(smT){smStop();smStart()}};
$('#smG').onclick=e=>{const b=e.target.closest('[data-si]');if(!b)return;const i=+b.dataset.si,pt=[...smPat()];pt[i]=SMO[(SMO.indexOf(pt[i])+1)%SMO.length];if(pt.join('')===SMP[SM.p][1])delete SM.cu[SM.p];else SM.cu[SM.p]=pt.join('');smSave();smUi();$(`#smG [data-si="${i}"]`)?.focus()};
$('#smR').onclick=()=>{delete SM.cu[SM.p];smSave();smUi()};
$('#smBox').addEventListener('click',e=>{const b=e.target.closest('[data-sd]');if(!b)return;SM.bpm=Math.max(40,Math.min(200,SM.bpm+ +b.dataset.sd));smSave();$('#smV b').textContent=SM.bpm});
$('#smX').value=SM.t;$('#smX').oninput=e=>{SM.t=e.target.value;smSave();const L=smCh(),bad=L.filter(x=>!x.c).map(x=>x.w);$('#smH').textContent=bad.length?'לא הבנתי: '+bad.join(' '):'';if(!smT)smShow(0)};
$('#smB').onchange=e=>{SM.b=+e.target.value||1;smSave()};$('#smA').onchange=e=>{SM.a=e.target.value;smSave()};
$('#smMu').onclick=()=>{SM.mu=!SM.mu;smSave();smUi()};$('#smCk').onclick=()=>{SM.ck=!SM.ck;smSave();smUi()};
let smSeen=/^#song-/.test(location.hash);const smSong=()=>{const B=P.b&&P.b.bars||[];$('#smS').hidden=!smSeen||!B.some(b=>b&&b.name)};
$('#smS').onclick=()=>{const B=(P.b&&P.b.bars||[]).map(b=>b&&b.name).filter(Boolean),o=[];for(const n of B){if(o[o.length-1]!==n)o.push(n);if(o.length>=8)break}if(!o.length)return;SM.t=o.join(' ');$('#smX').value=SM.t;const m=P.b.M||'4/4';if(smMt()!==m)SM.p=m==='3/4'?6:m==='6/8'?7:SM.p>5?1:SM.p;SM.bpm=Math.max(40,Math.min(200,Math.round(P.song.bpm||80)));SM.b=1;smSave();smUi();if(smT){smStop();smStart()}};
addEventListener('hashchange',()=>{if(/^#song-/.test(location.hash))smSeen=true;if(location.hash==='#tools'){smSong();if(!smT)smShow(0)}else smStop()});smSong();smUi();setTimeout(()=>{if(!smT)smShow(0)},0);
/* מאמן פריטה באצבעות: דפוסי ארפג'ים. B = בס (אגודל), A = בס מתחלף, 1/2/3 = i/m/a, '+' = יחד, '-' = הפסקה. נשמר ב-hk.fp */
const FPP=[['ארפג׳ p-i-m-a','B 1 2 3 2 1 2 1','4/4'],['קלאסי','B 1 2 3 B 1 2 3','4/4'],['טראוויס','B+3 - A 2 B 1 A 2','4/4'],['צביטות','B+3 1 A+2 1 B+3 1 A+2 1','4/4'],['פופ אקוסטי','B 1 2+3 1 A 1 2+3 1','4/4'],['וולס 3/4','B - 1+2+3 - 1+2+3 -','3/4'],['6/8','B 1 2 3 2 1','6/8']];
const FPF={B:'p',A:'p','1':'i','2':'m','3':'a'};
const FP=Object.assign({p:0,t:'Am C G E',bpm:70,b:1,mu:false,ck:true},load('fp',{}));if(!FPP[FP.p])FP.p=0;
const fpSave=()=>save('fp',FP),fpU=()=>PF.inst==='uke'||PF.inst==='ukulele',fpPat=()=>FPP[FP.p][1].split(' ').map(x=>x==='-'?[]:x.split('+')),fpMt=()=>FPP[FP.p][2];
const fpCh=()=>String(FP.t||'').replace(/♯/g,'#').replace(/♭/g,'b').split(/[\s,|;]+/).filter(Boolean).map(w=>({w,c:parse(w)}));
const fpOk=()=>fpCh().filter(x=>x.c);
let fpT=0,fpLd=0,fpN=0,fpI=0,fpQ=[],fpRf=0,fpDk='',fpCur=null;
/* which string each role plays for chord c: returns {B,A,1,2,3} -> string index, plus shape */
function fpMap(c){const u=fpU(),T=u?UT:TUNE;let s;try{s=u?ukS(c):shape(c)}catch{s=null}if(!s)return null;const on=i=>s[i]!=null;
 if(u){const m={B:1,A:0,'1':0,'2':2,'3':3};for(const k in m)if(!on(m[k]))m[k]=[1,0,2,3].find(on);return{s,T,m}}
 const bp=c.b!=null?c.b:c.r,pc=i=>(T[i]+s[i]+1200)%12;let B=[0,1,2].find(i=>on(i)&&pc(i)===bp);if(B==null)B=[0,1,2,3].find(on);if(B==null)return null;
 let A=B===0?2:B+1;if(!on(A))A=[B+1,B+2,3].find(i=>i<=3&&i!==B&&on(i))??B;
 const m={B,A,'1':3,'2':4,'3':5};for(const k of['1','2','3'])if(!on(m[k]))m[k]=[5,4,3].find(on)??B;return{s,T,m}}
const fpCnt=(i,m)=>m==='6/8'?String(i+1):i%2?(m==='3/4'?'&':'&'):String(i/2+1);
function fpTab(c){const W=$('#fpW'),pt=fpPat(),n=pt.length,u=fpU(),S=u?4:6,mp=c?fpMap(c):null,L=u?['A','E','C','g']:['e','B','G','D','A','E'];
 const cwW=W.clientWidth||560,x0=26,cw=Math.max(30,Math.min(64,(Math.min(cwW,600)-36)/n)),w=x0+cw*n+8,dy=22,y0=14,h=y0+dy*(S-1)+46,yOf=k=>y0+dy*(S-1-k),m=fpMt();
 let g=`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">`;
 g+=pt.map((st,i)=>`<rect class="cl" data-fc="${i}" x="${x0+cw*i+2}" y="2" width="${cw-4}" height="${h-4}" rx="8"/>`).join('');
 for(let k=0;k<S;k++)g+=`<line class="st" data-fs="${k}" x1="${x0-4}" x2="${w-4}" y1="${yOf(k)}" y2="${yOf(k)}"/><text class="sn" x="4" y="${yOf(k)+4}">${L[S-1-k]}</text>`;
 pt.forEach((st,i)=>{const cx=x0+cw*i+cw/2,bt=m==='6/8'?i%3===0:i%2===0;g+=`<g data-fg="${i}" class="${bt?'bt':''}">`;
  const fs=[];st.forEach(r=>{if(!mp)return;const k=mp.m[r];if(k==null||fs.includes(k))return;fs.push(k);const fr=mp.s[k];g+=`<g class="nt"><rect x="${cx-10}" y="${yOf(k)-10}" width="20" height="20" rx="6"/><text x="${cx}" y="${yOf(k)+5}" text-anchor="middle">${fr}</text></g>`});
  g+=`<text class="f" x="${cx}" y="${h-24}" text-anchor="middle">${st.map(r=>FPF[r]).join('+')}</text><text class="c" x="${cx}" y="${h-8}" text-anchor="middle">${fpCnt(i,m)}</text></g>`});
 W.innerHTML=g+'</svg>';W.setAttribute('aria-label',(c?nm(c,0,false)+': ':'')+pt.map(st=>st.length?st.map(r=>FPF[r]).join('+'):'–').join(' '))}
function fpShow(bar){const L=fpOk();if(!L.length){$('#fpC').textContent='–';$('#fpN').textContent='';$('#fpDg').innerHTML='';fpDk='';fpCur=null;fpTab(null);return}
 const k=Math.floor(bar/ +FP.b),c=L[k%L.length].c,n=L[(k+1)%L.length].c,u=fpU(),a=nm(c,0,false),dk=a+'|'+u+'|'+lefty()+'|'+FP.p;$('#fpC').textContent=a;$('#fpN').textContent=nm(n,0,false);
 if(dk!==fpDk){try{$('#fpDg').innerHTML=u?uke(c):gtr(c)}catch{$('#fpDg').innerHTML=''}fpCur=c;fpTab(c);fpDk=dk}}
function fpUi(){$('#fpP').innerHTML=FPP.map(([n],i)=>`<button type="button" class="btn" data-fpp="${i}" aria-pressed="${i===FP.p}">${n}</button>`).join('');
 $('#fpV b').textContent=FP.bpm;$('#fpB').value=String(FP.b);$('#fpMu').setAttribute('aria-pressed',FP.mu);$('#fpCk').setAttribute('aria-pressed',FP.ck);$('#fpMu').textContent=fpU()?'אני מנגן: השתק את האוקולילי':'אני מנגן: השתק את הגיטרה';
 const bad=fpCh().filter(x=>!x.c).map(x=>x.w);$('#fpH').textContent=bad.length?'לא הבנתי: '+bad.join(' '):'';fpDk='';if(!fpT)fpShow(0)}
function fpPluck(st,c,t,end,acc){const mp=fpMap(c);if(!mp)return;const u=fpU(),k=u?'nylon':gtrKind(),done=[];
 st.forEach((r,j)=>{const s=mp.m[r];if(s==null||done.includes(s))return;done.push(s);const m=mp.T[s]+mp.s[s],v=(r==='B'||r==='A'?.5:.4)*(acc?1.12:1)/Math.sqrt(Math.max(1,st.length)/1.6);const tt=t+j*.004;const g=smp(k,m,tt,v,bus.tool,end,.18);if(!g)buf(tone('g',m),tt,v*.8,bus.tool,end)})}
const fpGo=()=>{const pt=fpPat(),m=fpMt(),L=fpOk(),n=pt.length,sl=60/FP.bpm/(m==='6/8'?3:2);while(fpN<ac.currentTime+.12){const i=fpI%n,bar=Math.floor(fpI/n);
 const bt=m==='6/8'?i%3===0:i%2===0;if(FP.ck&&bt){const g=ac.createGain(),o=ac.createOscillator();o.frequency.value=!i?1600:m==='6/8'?1320:1100;g.gain.setValueAtTime(!i?.42:.28,fpN);g.gain.exponentialRampToValueAtTime(.001,fpN+.05);o.connect(g).connect(master);o.start(fpN);o.stop(fpN+.06)}
 const st=pt[i];if(!FP.mu&&L.length&&st.length){const c=L[Math.floor(bar/ +FP.b)%L.length].c;fpPluck(st,c,fpN,fpN+sl*Math.min(6,n-i)+.4,!i)}
 fpQ.push({t:fpN,i,bar});fpN+=sl;fpI++}};
const fpDraw=()=>{if(!fpT)return;const now=ac.currentTime;let c=null;while(fpQ.length&&fpQ[0].t<=now)c=fpQ.shift();if(c){fpShow(c.bar);fpLit(c.i)}fpRf=requestAnimationFrame(fpDraw)};
function fpLit(i){const W=$('#fpW');W.querySelectorAll('.on').forEach(e=>e.classList.remove('on'));if(i==null)return;W.querySelector(`[data-fc="${i}"]`)?.classList.add('on');W.querySelector(`[data-fg="${i}"]`)?.classList.add('on');
 const mp=fpCur&&fpMap(fpCur),st=fpPat()[i]||[];if(mp)st.forEach(r=>{const k=mp.m[r];if(k!=null)W.querySelector(`[data-fs="${k}"]`)?.classList.add('on')})}
function fpStop(){fpLd=0;if(!fpT){$('#fpGo').textContent='התחל';return}clearInterval(fpT);fpT=0;cancelAnimationFrame(fpRf);fpQ=[];fpLit(null);$('#fpGo').textContent='התחל';fpShow(0);if(!P.on&&!mt)wake(0)}
function fpStart(){if(window.pyStop)pyStop();if(typeof wuStop==='function')wuStop();if(typeof loStop==='function')loStop();if(typeof smStop==='function')smStop();grStop();rdStop();chStop();if(mt)mStop();if(P.on)pause();audio();const go=()=>{fpLd=0;fpN=ac.currentTime+.08;fpI=0;fpQ=[];clearInterval(fpT);fpDk='';fpT=setInterval(fpGo,25);cancelAnimationFrame(fpRf);fpRf=requestAnimationFrame(fpDraw);$('#fpGo').textContent='עצור';wake(1)};
 if(FP.mu)go();else{const tk=fpLd={};$('#fpGo').textContent='טוען…';Promise.race([sInst(fpU()?'nylon':gtrKind()),new Promise(r=>setTimeout(r,8000))]).then(()=>{if(fpLd===tk)go()})}}
$('#fpGo').onclick=()=>fpT||fpLd?fpStop():fpStart();
$('#fpP').onclick=e=>{const b=e.target.closest('[data-fpp]');if(!b)return;FP.p=+b.dataset.fpp;fpSave();fpUi();if(fpT){fpStop();fpStart()}};
$('#fpBox').addEventListener('click',e=>{const b=e.target.closest('[data-fd]');if(!b)return;FP.bpm=Math.max(40,Math.min(180,FP.bpm+ +b.dataset.fd));fpSave();$('#fpV b').textContent=FP.bpm});
$('#fpW').addEventListener('click',e=>{const r=e.target.closest('[data-fc],[data-fg]');if(!r||fpT)return;const i=+(r.dataset.fc??r.dataset.fg),c=fpCur||fpOk()[0]?.c;if(!c)return;audio();const k=fpU()?'nylon':gtrKind();Promise.race([sInst(k),new Promise(z=>setTimeout(z,3000))]).then(()=>{const t=ac.currentTime+.03;fpPluck(fpPat()[i]||[],c,t,t+1.6,false);fpLit(i);setTimeout(()=>{if(!fpT)fpLit(null)},400)})});
$('#fpX').value=FP.t;$('#fpX').oninput=e=>{FP.t=e.target.value;fpSave();const bad=fpCh().filter(x=>!x.c).map(x=>x.w);$('#fpH').textContent=bad.length?'לא הבנתי: '+bad.join(' '):'';fpDk='';if(!fpT)fpShow(0)};
$('#fpB').onchange=e=>{FP.b=+e.target.value||1;fpSave()};
$('#fpMu').onclick=()=>{FP.mu=!FP.mu;fpSave();fpUi()};$('#fpCk').onclick=()=>{FP.ck=!FP.ck;fpSave();fpUi()};
const fpSong=()=>{const B=P.b&&P.b.bars||[];$('#fpS').hidden=!smSeen||!B.some(b=>b&&b.name)};
$('#fpS').onclick=()=>{const B=(P.b&&P.b.bars||[]).map(b=>b&&b.name).filter(Boolean),o=[];for(const n of B){if(o[o.length-1]!==n)o.push(n);if(o.length>=8)break}if(!o.length)return;FP.t=o.join(' ');$('#fpX').value=FP.t;const m=P.b.M||'4/4';if(fpMt()!==m)FP.p=m==='3/4'?5:m==='6/8'?6:FP.p>4?0:FP.p;FP.bpm=Math.max(40,Math.min(180,Math.round(P.song.bpm||70)));FP.b=1;fpSave();fpUi();if(fpT){fpStop();fpStart()}};
addEventListener('hashchange',()=>{if(location.hash==='#tools'){fpSong();fpUi()}else fpStop()});fpSong();fpUi();setTimeout(()=>{if(!fpT){fpDk='';fpShow(0)}},0);let fpRz=0;addEventListener('resize',()=>{clearTimeout(fpRz);fpRz=setTimeout(()=>{if(location.hash==='#tools'){const c=fpCur;fpTab(c)}},150)});
/* חימום אצבעות: תרגיל כרומטי, אצבע לכל שריג. מיתר 0 = הנמוך. כל צעד = [מיתר, אצבע]. נשמר ב-hk.wu */
const WUP=[['1-2-3-4','r',[1,2,3,4],[4,3,2,1]],['1-3-2-4','r',[1,3,2,4],[4,2,3,1]],['1-2-4-3','r',[1,2,4,3],[4,3,1,2]],['4-3-2-1','r',[4,3,2,1],[1,2,3,4]],['עכביש','s']];
const WUT={guitar:[40,45,50,55,59,64],bass:[28,33,38,43],uke:[67,60,64,69]},WUL={guitar:['E','A','D','G','B','e'],bass:['E','A','D','G'],uke:['g','C','E','A']};
const wuPer=()=>4*WU.sub;
const WU=Object.assign({p:0,i:'',bpm:60,sub:2,pos:1,a:1,mu:false,ck:true},load('wu',{}));if(!WUP[WU.p])WU.p=0;
let wuT=0,wuLd=0,wuN=0,wuI=0,wuQ=[],wuRf=0,wuRd=0,wuP0=1,wuB0=60,wuCurBar=-1,wuDir=1;
const wuSave=()=>save('wu',WU),wuIn=()=>WU.i||(PF.inst==='bass'?'bass':(PF.inst==='uke'||PF.inst==='ukulele')?'uke':'guitar'),wuMax=()=>wuIn()==='uke'?7:9;
const wuKind=()=>{const i=wuIn();return i==='bass'?'bass':i==='uke'?'nylon':'steel'};
function wuSeq(){const S=WUT[wuIn()].length,p=WUP[WU.p],o=[];
 if(p[1]==='s'){for(let k=0;k<S-1;k++)o.push([k,1],[k+1,2],[k,3],[k+1,4]);for(let k=S-2;k>=0;k--)o.push([k+1,4],[k,3],[k+1,2],[k,1])}
 else{for(let k=0;k<S;k++)p[2].forEach(f=>o.push([k,f]));for(let k=S-1;k>=0;k--)p[3].forEach(f=>o.push([k,f]))}while(o.length%wuPer())o.push(null);return o}
const wuMidi=(st,f,pos)=>WUT[wuIn()][st]+pos+f-1;
function wuNeck(pos,cur){const W=$('#wuN'),T=WUT[wuIn()],S=T.length,L=WUL[wuIn()],cwW=W.clientWidth||560,x0=24,nf=5,fw=Math.max(48,Math.min(110,(Math.min(cwW,640)-x0-12)/nf)),w=x0+fw*nf+10,dy=S>4?24:30,y0=14,h=y0+dy*(S-1)+30,yOf=k=>y0+dy*(S-1-k),f0=pos;
 let g=`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">`;
 for(let j=0;j<=nf;j++){const x=x0+fw*j;g+=`<line class="fr" x1="${x}" x2="${x}" y1="${y0-6}" y2="${y0+dy*(S-1)+6}"/>`}
 for(let j=0;j<nf;j++)g+=`<text class="fn" x="${x0+fw*j+fw/2}" y="${h-6}" text-anchor="middle">${f0+j}</text>`;
 for(let k=0;k<S;k++)g+=`<line class="st${cur&&cur[0]===k?' on':''}" x1="${x0}" x2="${w-6}" y1="${yOf(k)}" y2="${yOf(k)}"/><text class="sn" x="4" y="${yOf(k)+4}" fill="var(--soft)" font-size="11">${L[k]}</text>`;
 for(let k=0;k<S;k++)for(let f=1;f<=4;f++){const on=cur&&cur[0]===k&&cur[1]===f,x=x0+fw*(f-1)+fw/2,y=yOf(k);g+=`<circle class="d${on?' on':''}" cx="${x}" cy="${y}" r="${on?10:7}"/><text class="dt${on?' on':''}" x="${x}" y="${y+4}">${f}</text>`}
 W.innerHTML=g+'</svg>';W.setAttribute('aria-label',lsTr('שריג פתיחה')+' '+pos)}
function wuTab(bar,pos){const W=$('#wuW'),sq=wuSeq(),n=wuPer(),T=WUT[wuIn()],S=T.length,L=WUL[wuIn()],cwW=W.clientWidth||560,x0=22,cw=Math.max(26,Math.min(56,(Math.min(cwW,620)-30)/n)),w=x0+cw*n+8,dy=S>4?20:24,y0=12,h=y0+dy*(S-1)+40,yOf=k=>y0+dy*(S-1-k);
 let g=`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">`;
 for(let i=0;i<n;i++)g+=`<rect class="cl" data-wc="${i}" x="${x0+cw*i+2}" y="2" width="${cw-4}" height="${h-4}" rx="8"/>`;
 for(let k=0;k<S;k++)g+=`<line class="st" data-ws="${k}" x1="${x0-4}" x2="${w-4}" y1="${yOf(k)}" y2="${yOf(k)}"/><text class="sn" x="4" y="${yOf(k)+4}">${L[k]}</text>`;
 const tx=[];for(let i=0;i<n;i++){const s=sq[bar*n+i];if(!s)continue;const cx=x0+cw*i+cw/2,fr=pos+s[1]-1,bt=i%WU.sub===0;tx.push(fr);
  g+=`<g data-wg="${i}" class="${bt?'bt':''}"><g class="nt"><rect x="${cx-11}" y="${yOf(s[0])-10}" width="22" height="20" rx="6"/><text x="${cx}" y="${yOf(s[0])+5}" text-anchor="middle">${fr}</text></g><text class="f" x="${cx}" y="${h-22}" text-anchor="middle">${s[1]}</text><text class="c" x="${cx}" y="${h-7}" text-anchor="middle">${bt?i/WU.sub+1:''}</text></g>`}
 W.innerHTML=g+'</svg>';W.setAttribute('aria-label',lsTr('טאב התרגיל')+': '+tx.join(' '));wuCurBar=bar}
function wuLit(i,s){const W=$('#wuW');W.querySelectorAll('.on').forEach(e=>e.classList.remove('on'));if(i==null)return;W.querySelector(`[data-wc="${i}"]`)?.classList.add('on');W.querySelector(`[data-wg="${i}"]`)?.classList.add('on');if(s)W.querySelector(`[data-ws="${s[0]}"]`)?.classList.add('on')}
function wuStat(){$('#wuR').textContent=wuRd;$('#wuF').textContent=wuT?wuP0:WU.pos;$('#wuB').textContent=wuT?wuB0:WU.bpm}
function wuUi(){$('#wuP').innerHTML=WUP.map(([n],i)=>`<button type="button" class="btn ltr" data-wp="${i}" aria-pressed="${i===WU.p}">${n}</button>`).join('');
 $$('#wuI [data-wi]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.wi===wuIn()));$('#wuV b').textContent=WU.bpm;$('#wuSb').value=String(WU.sub);$('#wuA').value=String(WU.a);
 const m=wuMax();if(WU.pos>m)WU.pos=m;$('#wuPs').innerHTML=Array.from({length:m},(_,i)=>`<option value="${i+1}">${i+1}</option>`).join('');$('#wuPs').value=String(WU.pos);
 $('#wuMu').setAttribute('aria-pressed',WU.mu);$('#wuCk').setAttribute('aria-pressed',WU.ck);if(!wuT){wuNeck(WU.pos,null);wuTab(0,WU.pos);wuStat();$('#wuH').textContent=''}}
function wuGo(){const sl=60/wuB0/WU.sub,sq=wuSeq(),L=sq.length;while(wuN<ac.currentTime+.12){const k=wuI%L,i=k%wuPer(),bt=i%WU.sub===0;
 if(wuI&&k===0){wuRd++;const a=+WU.a;if(a&1){let np=wuP0+wuDir;if(np>wuMax()||np<1){wuDir=-wuDir;np=wuP0+wuDir}wuP0=Math.max(1,np)}if(a&2)wuB0=Math.min(200,wuB0+2)}
 if(WU.ck&&bt){const first=i===0,g=ac.createGain(),o=ac.createOscillator();o.frequency.value=first?1600:1100;g.gain.setValueAtTime(first?.38:.24,wuN);g.gain.exponentialRampToValueAtTime(.001,wuN+.05);o.connect(g).connect(master);o.start(wuN);o.stop(wuN+.06)}
 const s=sq[k];if(s&&!WU.mu){const m=wuMidi(s[0],s[1],wuP0),e=wuN+Math.max(.12,sl*.95)+.08,v=wuIn()==='bass'?.55:.42;const gn=smp(wuKind(),m,wuN,v,bus.tool,e,.08);if(!gn)buf(tone('g',m),wuN,v*.8,bus.tool,e)}
 wuQ.push({t:wuN,k,col:k%wuPer(),pos:wuP0,bpm:wuB0,rd:wuRd,s});wuN+=60/wuB0/WU.sub;wuI++}}
let wuLastBar=-1,wuLastPos=-1,wuLastRd=-1;
function wuDraw(){if(!wuT)return;const now=ac.currentTime;let c=null;while(wuQ.length&&wuQ[0].t<=now)c=wuQ.shift();
 if(c){const sb=Math.floor((c.k)/wuPer());if(sb!==wuLastBar||c.pos!==wuLastPos){wuTab(sb,c.pos);wuLastBar=sb}wuNeck(c.pos,c.s);wuLit(c.col,c.s);
  if(c.rd!==wuLastRd||c.pos!==wuLastPos){$('#wuR').textContent=c.rd;$('#wuF').textContent=c.pos;$('#wuB').textContent=c.bpm;if(c.rd!==wuLastRd&&c.rd)$('#wuH').textContent=lsTr('סיבוב')+' '+(c.rd+1)+' · '+lsTr('שריג')+' '+c.pos+' · '+c.bpm+' BPM';wuLastRd=c.rd}wuLastPos=c.pos}
 wuRf=requestAnimationFrame(wuDraw)}
function wuStop(){wuLd=0;const g=$('#wuGo');if(!wuT){if(g)g.textContent='התחל';return}clearInterval(wuT);wuT=0;cancelAnimationFrame(wuRf);wuQ=[];g.textContent='התחל';
 if(wuRd)$('#wuH').textContent=wuRd===1?lsTr('סיבוב אחד שלם. כל הכבוד'):wuRd+' '+lsTr('סיבובים שלמים. כל הכבוד');wuLit(null);wuNeck(WU.pos,null);wuTab(0,WU.pos);$('#wuF').textContent=WU.pos;$('#wuB').textContent=WU.bpm;if(!P.on&&!mt)wake(0)}
function wuStart(){if(window.pyStop)pyStop();try{if(typeof loStop==='function')loStop();fpStop();smStop();grStop();rdStop();chStop();pvStop();if(window.drOn)drStop()}catch{}if(mt)mStop();if(P.on)pause();audio();
 const go=()=>{wuLd=0;wuN=ac.currentTime+.1;wuI=0;wuQ=[];wuRd=0;wuP0=WU.pos;wuB0=WU.bpm;wuDir=1;wuLastBar=-1;wuLastPos=-1;wuLastRd=-1;clearInterval(wuT);wuT=setInterval(wuGo,25);cancelAnimationFrame(wuRf);wuRf=requestAnimationFrame(wuDraw);$('#wuGo').textContent='עצור';$('#wuH').textContent=lsTr('סיבוב')+' 1 · '+lsTr('שריג')+' '+WU.pos+' · '+WU.bpm+' BPM';wake(1)};
 if(WU.mu)go();else{const tk=wuLd={};$('#wuGo').textContent='טוען…';Promise.race([sInst(wuKind()),new Promise(r=>setTimeout(r,8000))]).then(()=>{if(wuLd===tk)go()})}}
window.wuStop=wuStop;
$('#wuGo').onclick=()=>wuT||wuLd?wuStop():wuStart();
const wuRe=()=>{if(wuT){wuStop();wuStart()}else wuUi()};
$('#wuP').onclick=e=>{const b=e.target.closest('[data-wp]');if(!b)return;WU.p=+b.dataset.wp;wuSave();wuUi();wuRe()};
$('#wuI').onclick=e=>{const b=e.target.closest('[data-wi]');if(!b)return;WU.i=b.dataset.wi;wuSave();wuUi();wuRe()};
$('#wuBox').addEventListener('click',e=>{const b=e.target.closest('[data-wd]');if(!b)return;WU.bpm=Math.max(30,Math.min(200,WU.bpm+ +b.dataset.wd));wuSave();$('#wuV b').textContent=WU.bpm;if(!wuT)$('#wuB').textContent=WU.bpm;else wuRe()});
$('#wuSb').onchange=e=>{WU.sub=+e.target.value||2;wuSave();wuRe()};
$('#wuPs').onchange=e=>{WU.pos=+e.target.value||1;wuSave();wuRe()};
$('#wuA').onchange=e=>{WU.a=+e.target.value||0;wuSave()};
$('#wuMu').onclick=()=>{WU.mu=!WU.mu;wuSave();wuUi()};$('#wuCk').onclick=()=>{WU.ck=!WU.ck;wuSave();wuUi()};
$('#wuW').addEventListener('click',e=>{const r=e.target.closest('[data-wc],[data-wg]');if(!r||wuT)return;const i=+(r.dataset.wc??r.dataset.wg),s=wuSeq()[wuCurBar*wuPer()+i];if(!s)return;audio();
 Promise.race([sInst(wuKind()),new Promise(z=>setTimeout(z,3000))]).then(()=>{const t=ac.currentTime+.03,m=wuMidi(s[0],s[1],WU.pos);if(!smp(wuKind(),m,t,.45,bus.tool,t+1.2,.2))buf(tone('g',m),t,.36,bus.tool,t+1.2);wuLit(i,s);wuNeck(WU.pos,s);setTimeout(()=>{if(!wuT){wuLit(null);wuNeck(WU.pos,null)}},450)})});
addEventListener('hashchange',()=>{if(location.hash==='#tools'){if(!wuT)wuUi()}else wuStop()});wuUi();
let wuRz=0;addEventListener('resize',()=>{clearTimeout(wuRz);wuRz=setTimeout(()=>{if(location.hash==='#tools'&&!wuT)wuUi()},150)});
/* לופר: מקליטים סיבוב של כמה תיבות במיקרופון, הוא חוזר בלולאה, ומוסיפים מעליו עד 6 שכבות. מסונכרן לקליק. ההגדרות נשמרות ב-hk.lpr, ההקלטות רק בזיכרון */
const LO=Object.assign({bpm:90,m:4,br:2,ci:true,ck:true},load('lpr',{}));if(![3,4,6].includes(LO.m))LO.m=4;if(![1,2,4,8].includes(LO.br))LO.br=2;LO.bpm=Math.max(40,Math.min(240,Math.round(+LO.bpm||90)));
const LOMAX=6,LOB=240;let loL=[],loSt='idle',loT0=0,loTm=0,loRf=0,loMs=null,loSrc=null,loPr=null,loZ=null,loCh=[],loIl=0,loRec=null,loNx=0,loBi=0,loCyc=-1,loOut=null,loQ=[],loLd=0,loClr=0;
const loSave=()=>save('lpr',LO),loBl=()=>60/LO.bpm,loLen=()=>LO.br*LO.m*loBl(),loLat=()=>(ac.outputLatency||0)+(ac.baseLatency||0)+(PF.lat||0)/1000+loIl;
window.loOn=false;
function loWave(pk){let d='';const n=pk.length;for(let i=0;i<n;i++){const a=Math.max(.6,Math.min(21,pk[i]*21*1.6));d+=`M${(i+.5).toFixed(1)} ${(22-a).toFixed(1)}V${(22+a).toFixed(1)}`}return`<svg viewBox="0 0 ${n} 44" preserveAspectRatio="none" aria-hidden="true"><line x1="0" x2="${n}" y1="22" y2="22"/><path d="${d}"/></svg><i></i>`}
function loRows(){const W=$('#loW');let h=loL.map((x,i)=>`<div class="loR${x.mu?' mu':''}"><span class="loN">${i+1}</span><div class="loWv">${loWave(x.pk)}</div><button type="button" class="btn" data-lm="${i}" aria-pressed="${x.mu}" aria-label="${lsTr(x.mu?'השמע את שכבה':'השתק את שכבה')} ${i+1}">${x.mu?'בטל השתקה':'השתק'}</button><button type="button" class="btn loX" data-lx="${i}" aria-label="${lsTr('מחק את שכבה')} ${i+1}">✕</button></div>`).join('');
 if(loRec)h+=`<div class="loR rc" id="loRr"><span class="loN">${loL.length+1}</span><div class="loWv">${loWave(loRec.pk)}</div></div>`;
 if(!h)h='<p class="small loE">עוד אין שכבות. לחץ "הקלט" ונגן כמה תיבות.</p>';W.innerHTML=h}
function loDots(){const n=LO.br*LO.m;$('#loD').innerHTML=Array.from({length:n},(_,i)=>`<i class="${i%LO.m===0?'br':''}"></i>`).join('')}
const loBusy=()=>loSt!=='idle';
function loUi(){$('#loV b').textContent=LO.bpm;$('#loM').value=String(LO.m);$('#loBr').value=String(LO.br);$('#loCi').checked=!!LO.ci;$('#loCk').checked=!!LO.ck;
 const lk=loL.length>0||!!loRec;$$('#lpBox [data-ld]').forEach(b=>b.disabled=lk);$('#loM').disabled=lk;$('#loBr').disabled=lk;$('#loLk').hidden=!lk;
 const rc=$('#loRc');rc.textContent=loRec?'בטל את ההקלטה':loL.length?'הוסף שכבה':'הקלט';
 const pl=$('#loPl');pl.disabled=!loL.length&&!loBusy();pl.textContent=loBusy()?'עצור':'נגן';
 $('#loUn').disabled=!loL.length||!!loRec;$('#loCl').disabled=!loL.length&&!loRec;$('#loDl').disabled=!loL.some(x=>!x.mu);$('#loNc').textContent=loL.length+'/'+LOMAX;$('#loMc').hidden=!loMs;
 if(!loBusy()){$('#loSt').textContent='מוכן';$('#loSt').classList.remove('on');$('#loPs').textContent='1.1';$('#loW').style.setProperty('--p',0);$$('#loD i').forEach(x=>x.classList.remove('on'));$('#loD').classList.remove('ci')}}
function loOutG(){if(!loOut||loOut.context!==ac){loOut=ac.createGain();loOut.gain.value=1;loOut.connect(bus.tool||master)}return loOut}
function loLayerG(x){if(!x.g||x.g.context!==ac){x.g=ac.createGain();x.g.connect(loOutG())}x.g.gain.setTargetAtTime(x.mu?0:1,ac.currentTime,.01);return x.g}
function loPlayAt(x,k){const Tk=loT0+k*loLen(),now=ac.currentTime+.02,at=Math.max(Tk,now),off=at-Tk;if(off>=x.b.duration-.005)return;const s=ac.createBufferSource();s.buffer=x.b;s.connect(loLayerG(x));s.start(at,off);try{s.stop(Tk+loLen()+.01)}catch{}x.src=(x.src||[]).filter(z=>z.e>now);x.src.push({s,e:Tk+loLen()})}
function loKill(x){for(const z of x.src||[])try{z.s.stop()}catch{}x.src=[]}
function loClick(t,acc){const g=ac.createGain(),o=ac.createOscillator();o.frequency.value=acc===2?1600:acc?1350:1100;g.gain.setValueAtTime(acc===2?.36:acc?.28:.2,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);o.connect(g).connect(master);o.start(t);o.stop(t+.06)}
function loTick(){if(!loBusy())return;const now=ac.currentTime,bl=loBl(),n=LO.br*LO.m,len=loLen();
 while(loNx<now+.12){const inLoop=loBi>=0,rec=!!loRec&&loNx>=loRec.from-1e-3&&loNx<loRec.from+len-1e-3,cnt=!!loRec&&!inLoop;
  if(cnt||rec||LO.ck){const p=((loBi%LO.m)+LO.m)%LO.m;loClick(loNx,p===0?2:(LO.m===6&&p===3)?1:0)}
  loQ.push({t:loNx,i:loBi,c:!inLoop});loNx+=bl;loBi++}
 if(loL.length)while(loT0+(loCyc+1)*len<now+.2){loCyc++;if(loCyc>=0)for(const x of loL)loPlayAt(x,loCyc)}else loCyc=Math.max(loCyc,Math.floor((now+.2-loT0)/len)-1);
 if(loRec){const R=loRec,L=loLat(),end=R.from+L+len,last=loCh.length?loCh[loCh.length-1][0]+loCh[loCh.length-1][1].length/ac.sampleRate:0;if(last>=end)loFinish()}}
function loFinish(){const R=loRec,sr=ac.sampleRate,len=loLen(),N=Math.round(len*sr),st=R.from+loLat(),d=new Float32Array(N);
 for(const[t,c]of loCh){const i0=Math.round((t-st)*sr);if(i0>=N||i0+c.length<=0)continue;const a=Math.max(0,-i0),b=Math.min(c.length,N-i0);d.set(c.subarray(a,b),i0+a)}
 loCh=[];loRec=null;let pk=0;for(let i=0;i<N;i+=4){const v=Math.abs(d[i]);if(v>pk)pk=v}
 if(pk<.01){$('#loH').textContent=lsTr('לא שמעתי כלום במיקרופון, ולכן השכבה לא נשמרה.');if(!loL.length){loStop();return}loRows();loUi();return}
 const F=Math.min(N>>1,Math.round(sr*.004));for(let i=0;i<F;i++){const g=i/F;d[i]*=g;d[N-1-i]*=g}
 const b=ac.createBuffer(1,N,sr);b.copyToChannel?b.copyToChannel(d,0):b.getChannelData(0).set(d);
 const x={b,mu:false,pk:loPeaks(d),src:[]};loL.push(x);const k=Math.floor((ac.currentTime-loT0)/len);if(k>=0)loPlayAt(x,k);if(loCyc>k)loPlayAt(x,loCyc);loCyc=Math.max(loCyc,k);
 if(loSt==='idle')return;loSt='play';$('#loH').textContent=lsTr(loL.length>=LOMAX?'השכבה נוספה. זו השכבה האחרונה שאפשר להוסיף.':'השכבה נוספה. אפשר להוסיף עוד אחת, או פשוט לנגן מעל.');loRows();loUi()}
function loPeaks(d){const o=new Float32Array(LOB),s=d.length/LOB;for(let j=0;j<LOB;j++){let m=0;const a=Math.floor(j*s),b=Math.floor((j+1)*s);for(let i=a;i<b;i+=2){const v=Math.abs(d[i]);if(v>m)m=v}o[j]=m}let mx=0;for(const v of o)if(v>mx)mx=v;if(mx>0)for(let j=0;j<LOB;j++)o[j]=Math.min(1,o[j]/Math.max(mx,.25));return o}
function loDraw(){if(!loBusy())return;const now=ac.currentTime,len=loLen(),bl=loBl(),n=LO.br*LO.m;let c=null;while(loQ.length&&loQ[0].t<=now)c=loQ.shift();
 if(c){const D=$('#loD'),i=((c.i%n)+n)%n;D.classList.toggle('ci',c.c);const dots=D.children;for(let k=0;k<dots.length;k++)dots[k].classList.toggle('on',c.c?(k<LO.m&&k===((c.i%LO.m)+LO.m)%LO.m):k===i);
  const S=$('#loSt');if(c.c){S.textContent=String(-c.i);S.classList.add('on')}else{const r=loRec&&now>=loRec.from-.01;S.textContent=lsTr(r?'מקליט':loRec?'מחכה לסיבוב':'מנגן');S.classList.toggle('on',!!r)}
  $('#loPs').textContent=c.c?'—':(Math.floor(i/LO.m)+1)+'.'+(i%LO.m+1)}
 const p=now>=loT0?((now-loT0)%len)/len:0;$('#loW').style.setProperty('--p',p.toFixed(4));
 if(loRec&&now>=loRec.from&&loRec.dirty&&now-(loRec.lw||0)>.12){loRec.lw=now;{loRec.dirty=0;const w=$('#loRr .loWv');if(w)w.innerHTML=loWave(loRec.pk)}}
 loRf=requestAnimationFrame(loDraw)}
async function loMic(){if(loMs)return true;if(!navigator.mediaDevices?.getUserMedia||!window.AudioBuffer){toast('ההקלטה לא זמינה בדפדפן הזה');return false}
 let st;try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){toast(e&&e.name==='NotFoundError'?'לא נמצא מיקרופון במכשיר':'אין גישה למיקרופון. אפשר לאשר אותה בהגדרות הדפדפן');return false}
 audio();const Nn=4096;loMs=st;loSrc=ac.createMediaStreamSource(st);loPr=ac.createScriptProcessor(Nn,1,1);loZ=ac.createGain();loZ.gain.value=0;loSrc.connect(loPr);loPr.connect(loZ).connect(ac.destination);
 loIl=0;try{loIl=+st.getAudioTracks()[0].getSettings().latency||0}catch{}
 loPr.onaudioprocess=e=>{const R=loRec;if(!R)return;const t=e.playbackTime-2*Nn/ac.sampleRate,c=e.inputBuffer.getChannelData(0);if(t+c.length/ac.sampleRate<R.from-.5)return;loCh.push([t,new Float32Array(c)]);
  const st0=R.from+loLat(),len=loLen(),sr=ac.sampleRate;for(let i=0;i<c.length;i+=8){const j=Math.floor((t+i/sr-st0)/len*LOB);if(j>=0&&j<LOB){const v=Math.min(1,Math.abs(c[i])*2.5);if(v>R.pk[j]){R.pk[j]=v;R.dirty=1}}}};
 loUi();return true}
function loMicOff(){try{loPr&&(loPr.onaudioprocess=null);loSrc&&loSrc.disconnect();loPr&&loPr.disconnect();loZ&&loZ.disconnect()}catch{}if(loMs)loMs.getTracks().forEach(t=>t.stop());loMs=loSrc=loPr=loZ=null;loCh=[]}
function loOthers(){if(window.pyStop)pyStop();try{if(typeof wuStop==='function')wuStop();fpStop();smStop();grStop();rdStop();chStop();pvStop();if(window.drOn)drStop()}catch{}if(mt)mStop();if(P.on)pause()}
function loRun(t0,bi){audio();loT0=t0;loBi=bi;loNx=t0+bi*loBl();loCyc=Math.floor((ac.currentTime-t0)/loLen())-1;loQ=[];loSt='play';window.loOn=true;clearInterval(loTm);loTm=setInterval(loTick,25);cancelAnimationFrame(loRf);loRf=requestAnimationFrame(loDraw);wake(1);loTick()}
async function loRecord(){if(loRec){loRec=null;loCh=[];$('#loH').textContent=lsTr('ההקלטה בוטלה.');if(!loL.length)loStop();else{loRows();loUi()}return}
 if(loL.length>=LOMAX){$('#loH').textContent=lsTr('אפשר עד שש שכבות. מחק שכבה כדי להוסיף אחרת.');return}
 const tk=loLd={};if(!loBusy())loOthers();if(!await loMic()||loLd!==tk)return;audio();const now=ac.currentTime,len=loLen(),bl=loBl();
 if(!loBusy()){const ci=LO.ci?LO.m:0,t0=now+.15+ci*bl;loRec={from:t0,pk:new Float32Array(LOB),dirty:1};loRun(t0,-ci);$('#loH').textContent=lsTr(ci?'ספירה של תיבה, ואז נגן. ההקלטה נמשכת סיבוב אחד של הלופ.':'נגן עכשיו. ההקלטה נמשכת סיבוב אחד של הלופ.')}
 else{let k=Math.ceil((now+.05-loT0)/len);if(k<0)k=0;loRec={from:loT0+k*len,pk:new Float32Array(LOB),dirty:1};$('#loH').textContent=lsTr('השכבה תתחיל בתחילת הסיבוב הבא. נגן מעל מה שאתה שומע.')}
 loRows();loUi();loDraw()}
function loPlay(){if(loBusy()){loStop();return}if(!loL.length)return;loOthers();audio();loRun(ac.currentTime+.12,0);$('#loH').textContent='';loUi()}
function loStop(){loLd=0;const was=loBusy();clearInterval(loTm);loTm=0;cancelAnimationFrame(loRf);loQ=[];loSt='idle';window.loOn=false;loRec=null;for(const x of loL)loKill(x);loMicOff();if(!document.getElementById('lpBox'))return;loRows();loUi();if(was&&!P.on&&!mt)wake(0)}
window.loStop=loStop;
function loWav(){const on=loL.filter(x=>!x.mu);if(!on.length)return;const sr=on[0].b.sampleRate,N=on[0].b.length,m=new Float32Array(N);for(const x of on){const d=x.b.getChannelData(0);for(let i=0;i<N;i++)m[i]+=d[i]}
 let pk=0;for(let i=0;i<N;i++){const v=Math.abs(m[i]);if(v>pk)pk=v}const sc=pk>.98?.98/pk:1,D=new DataView(new ArrayBuffer(44+N*2)),w=(o,s)=>[...s].forEach((c,i)=>D.setUint8(o+i,c.charCodeAt(0)));
 w(0,'RIFF');D.setUint32(4,36+N*2,true);w(8,'WAVEfmt ');D.setUint32(16,16,true);D.setUint16(20,1,true);D.setUint16(22,1,true);D.setUint32(24,sr,true);D.setUint32(28,sr*2,true);D.setUint16(32,2,true);D.setUint16(34,16,true);w(36,'data');D.setUint32(40,N*2,true);
 for(let i=0;i<N;i++){const v=Math.max(-1,Math.min(1,m[i]*sc));D.setInt16(44+i*2,v<0?v*32768:v*32767,true)}
 const nm='loop-'+LO.bpm+'bpm-'+LO.m+(LO.m===6?'-8':'-4')+'.wav',u=URL.createObjectURL(new Blob([D],{type:'audio/wav'})),a=document.createElement('a');a.href=u;a.download=nm;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);toast('הלופ נשמר כקובץ WAV')}
$('#loRc').onclick=loRecord;$('#loPl').onclick=loPlay;
$('#loUn').onclick=()=>{const x=loL.pop();if(!x)return;loKill(x);try{x.g&&x.g.disconnect()}catch{}$('#loH').textContent=lsTr('השכבה האחרונה נמחקה.');if(!loL.length&&!loRec)loStop();else{loRows();loUi()}};
$('#loCl').onclick=()=>{const b=$('#loCl');if(!loClr){loClr=1;b.textContent='לחץ שוב כדי לנקות';setTimeout(()=>{loClr=0;if(b.isConnected)b.textContent='נקה הכול'},4000);return}loClr=0;b.textContent='נקה הכול';loStop();for(const x of loL)try{x.g&&x.g.disconnect()}catch{}loL=[];loRows();loUi();$('#loH').textContent=lsTr('הלופ נוקה.')};
$('#loDl').onclick=loWav;
$('#loW').addEventListener('click',e=>{const m=e.target.closest('[data-lm]'),x=e.target.closest('[data-lx]');if(m){const L=loL[+m.dataset.lm];if(!L)return;L.mu=!L.mu;if(ac&&L.g)loLayerG(L);loRows();loUi()}else if(x){const i=+x.dataset.lx,L=loL[i];if(!L)return;loKill(L);try{L.g&&L.g.disconnect()}catch{}loL.splice(i,1);$('#loH').textContent=lsTr('השכבה נמחקה.');if(!loL.length&&!loRec)loStop();else{loRows();loUi()}}});
$('#lpBox').addEventListener('click',e=>{const b=e.target.closest('[data-ld]');if(!b||b.disabled)return;LO.bpm=Math.max(40,Math.min(240,LO.bpm+ +b.dataset.ld));loSave();loUi()});
$('#loM').onchange=e=>{LO.m=+e.target.value||4;loSave();loDots();loUi()};$('#loBr').onchange=e=>{LO.br=+e.target.value||2;loSave();loDots();loUi()};
$('#loCi').onchange=e=>{LO.ci=e.target.checked;loSave()};$('#loCk').onchange=e=>{LO.ck=e.target.checked;loSave()};
addEventListener('hashchange',()=>{if(location.hash!=='#tools')loStop()});loDots();loRows();loUi();
/* מאמן גרוב לתופים: שלוש שורות (מצילה: h סגור, o פתוח, d רייד; סנר: s מכה, r חישוק, g רפאים; בס: k), עם קליק, קראש בתחילת משפט ומונה תיבות. נשמר ב-hk.groove */
const GRP=[['רוק','4/4',4,'h-h-h-h-h-h-h-h-','----s-------s---','k-------k-k-----'],['פופ','4/4',4,'hhhhhhhhhhhhhhhh','----s-------s---','k-----k-k-------'],['בלדה','4/4',4,'h-h-h-h-h-h-h-h-','----r-------r---','k------kk-------'],['דיסקו','4/4',4,'h-o-h-o-h-o-h-o-','----s-------s---','k---k---k---k---'],['פאנק','4/4',4,'hhhhhhhhhhhhhho-','----s--g-g--s--g','k-k-------k--k--'],['האלף-טיים','4/4',4,'h-h-h-h-h-h-h-h-','--------s-------','k---------k-----'],['שאפל','4/4',3,'h-hh-hh-hh-h','---s-----s--','k-----k-----'],['בוסה נובה','4/4',4,'h-h-h-h-h-h-h-h-','r--r--r---r--r--','k--kk--kk--kk--k'],['וולס 3/4','3/4',4,'h-h-h-h-h-h-','----s---s---','k-----------'],['6/8','6/8',3,'hhhhhh','---s--','k----k']];
const GRR=[['מצילה','-hod'],['סנר','-srg'],['תוף בס','-k']],GRY={h:'×',o:'○',d:'◇',s:'●',r:'◦',g:'•',k:'●','-':''},GRN={h:'היי-האט סגור',o:'היי-האט פתוח',d:'רייד',s:'סנר',r:'מקל על החישוק',g:'מכת רפאים',k:'תוף בס','-':'הפסקה'};
const GR=Object.assign({p:0,cu:{},bpm:90,a:'0',cr:4,mu:false,ck:false},load('groove',{}));if(!GRP[GR.p])GR.p=0;if(!GR.cu||typeof GR.cu!=='object')GR.cu={};
let grT=0,grLd=0,grN=0,grI=0,grQ=[],grRf=0,grNz=null;
const grSave=()=>save('groove',GR),grDef=p=>GRP[p].slice(3,6),grPat=()=>{const d=grDef(GR.p),c=GR.cu[GR.p];return Array.isArray(c)&&c.length===3&&c.every((r,j)=>typeof r==='string'&&r.length===d[j].length&&[...r].every(x=>GRR[j][1].includes(x)))?c:d};
const grBpb=()=>{const g=GRP[GR.p];return g[1]==='6/8'?2:g[1]==='3/4'?3:4},grSpb=()=>GRP[GR.p][2];
const grCnt=i=>{const s=grSpb(),m=GRP[GR.p][1];if(m==='6/8')return String(i+1);if(i%s===0)return String(i/s+1);return s===4&&i%4===2?'ו':''};
const grPh=()=>+GR.cr||4;
function grUi(){const pt=grPat(),n=pt[0].length,s=grSpb(),G=$('#grG');
 $('#grP').innerHTML=GRP.map((g,i)=>`<button type="button" class="btn" data-gp="${i}" aria-pressed="${i===GR.p}">${g[0]}</button>`).join('');
 /* on a phone, 16 steps in one row leave 16px-wide targets, so the bar is shown as two rows of half a bar each */
 const sp=n>8&&n%2===0&&(n/2)%s===0&&matchMedia('(max-width:520px)').matches,h=sp?n/2:n;G.style.setProperty('--n',h);G.classList.toggle('sp',sp);
 const seg=a=>GRR.map(([rn],j)=>`<span class="grL" aria-hidden="true">${rn}</span>`+[...pt[j]].slice(a,a+h).map((x,k)=>{const i=a+k;return`<button type="button" class="${i%s===0?'bt ':''}${x==='-'?'e ':''}${x==='g'?'g':''}" data-gr="${j}" data-gi="${i}" aria-label="${lsTr(rn)} ${i+1}/${n}: ${lsTr(GRN[x])}"><b aria-hidden="true">${GRY[x]}</b></button>`}).join('')).join('')+'<span aria-hidden="true"></span>'+Array.from({length:h},(_,k)=>{const i=a+k;return`<small class="${i%s===0?'bt':''}" data-gc="${i}" aria-hidden="true">${grCnt(i)}</small>`}).join('');
 G.innerHTML=sp?seg(0)+'<span class="grSp" aria-hidden="true"></span>'+seg(h):seg(0);
 $('#grR').hidden=pt.every((r,j)=>r===grDef(GR.p)[j]);$('#grV b').textContent=GR.bpm;$('#grA').value=GR.a;$('#grC').value=String(GR.cr);$('#grMu').setAttribute('aria-pressed',GR.mu);$('#grCk').setAttribute('aria-pressed',GR.ck);$('#grBt').textContent='/'+grPh();if(!grT)$('#grBn').textContent='1'}
const grNoise=()=>{if(grNz&&grNz.sampleRate===ac.sampleRate)return grNz;const n=Math.floor(ac.sampleRate*.6),B=ac.createBuffer(1,n,ac.sampleRate),d=B.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return grNz=B};
/* sampled kit from snd/drums (MIT), with a small synthesized stand-in if a sample is missing */
function grHit(x,t,v){const k=x==='g'?'s':x,b=SB.drums&&SB.drums[k],g=ac.createGain();g.connect(bus.tool);
 if(b){const n=ac.createBufferSource();n.buffer=b;n.playbackRate.value=1+(Math.random()-.5)*('hsg'.includes(x)?.03:.016);g.gain.value=v*.75*(DV[k]||1);if(x==='g'){const lf=ac.createBiquadFilter();lf.type='lowpass';lf.frequency.value=3200;n.connect(lf).connect(g)}else n.connect(g);reg(n,t,0);return}
 if(x==='k'){const o=ac.createOscillator();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(45,t+.12);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g);o.start(t);o.stop(t+.26);return}
 const n=ac.createBufferSource(),f=ac.createBiquadFilter(),L={h:.05,o:.35,d:.5,c:.6,s:.14,g:.08,r:.05}[x]||.1;n.buffer=grNoise();f.type='hsodc'.includes(x)&&x!=='s'?'highpass':'bandpass';f.frequency.value=x==='s'||x==='g'?1800:x==='r'?2600:7000;g.gain.setValueAtTime(v*(x==='s'||x==='g'?.6:.32),t);g.gain.exponentialRampToValueAtTime(.001,t+L);n.connect(f).connect(g);n.start(t);n.stop(t+L+.02)}
const grVel=(x,i,s,acc)=>({k:.9,s:acc?.66:.6,r:.5,g:.13,h:i%s===0?.3:.19,o:.34,d:i%s===0?.32:.24})[x]||.3;
const grGo=()=>{const pt=grPat(),n=pt[0].length,s=grSpb(),m=GRP[GR.p][1],sl=60/GR.bpm/s;while(grN<ac.currentTime+.12){const i=grI%n,bar=Math.floor(grI/n);
 if(!i&&bar>0&&GR.a!=='0'){const[st,ev]=GR.a.split('-').map(Number);if(bar%ev===0&&GR.bpm<220){GR.bpm=Math.min(220,GR.bpm+st);$('#grV b').textContent=GR.bpm;grSave()}}
 const bt=i%s===0;if(GR.ck&&bt){const g=ac.createGain(),o=ac.createOscillator();o.frequency.value=!i?1600:m==='6/8'?1320:1100;g.gain.setValueAtTime(!i?.42:.3,grN);g.gain.exponentialRampToValueAtTime(.001,grN+.05);o.connect(g).connect(master);o.start(grN);o.stop(grN+.06)}
 if(!GR.mu){const cr=+GR.cr&&!i&&bar%(+GR.cr)===0;for(let j=0;j<3;j++){const x=pt[j][i];if(x==='-')continue;if(j===0&&cr&&x!=='o')continue;grHit(x,grN,grVel(x,i,s,bt&&!i))}if(cr)grHit('c',grN,.42)}
 grQ.push({t:grN,i,bar});grN+=sl;grI++}};
const grDraw=()=>{if(!grT)return;const now=ac.currentTime;let c=null;while(grQ.length&&grQ[0].t<=now)c=grQ.shift();if(c){$$('#grG button').forEach(b=>b.classList.toggle('on',+b.dataset.gi===c.i));$$('#grG small').forEach(b=>b.classList.toggle('on',+b.dataset.gc===c.i));$('#grBn').textContent=String(c.bar%grPh()+1)}grRf=requestAnimationFrame(grDraw)};
function grStop(){grLd=0;if(!grT){$('#grGo').textContent='התחל';return}clearInterval(grT);grT=0;cancelAnimationFrame(grRf);grQ=[];$$('#grG .on').forEach(b=>b.classList.remove('on'));$('#grB').classList.remove('run');$('#grBn').textContent='1';$('#grGo').textContent='התחל';$('#grH').textContent='';if(!P.on&&!mt&&!smT)wake(0)}
function grStart(){if(window.pyStop)pyStop();if(typeof wuStop==='function')wuStop();if(typeof loStop==='function')loStop();fpStop();rdStop();chStop();if(mt)mStop();if(smT||smLd)smStop();if(P.on)pause();audio();const go=()=>{grLd=0;grN=ac.currentTime+.08;grI=0;grQ=[];clearInterval(grT);grT=setInterval(grGo,25);cancelAnimationFrame(grRf);grRf=requestAnimationFrame(grDraw);$('#grB').classList.add('run');$('#grGo').textContent='עצור';$('#grH').textContent=GR.mu?'התופים מושתקים. נגן עם הקליק':'';wake(1)};
 if(GR.mu)go();else{const tk=grLd={};$('#grGo').textContent='טוען…';Promise.race([sInst('drums'),new Promise(r=>setTimeout(r,8000))]).then(()=>{if(grLd===tk)go()})}}
$('#grGo').onclick=()=>grT||grLd?grStop():grStart();
$('#grP').onclick=e=>{const b=e.target.closest('[data-gp]');if(!b)return;GR.p=+b.dataset.gp;grSave();grUi();$(`#grP [data-gp="${GR.p}"]`)?.focus();if(grT){grStop();grStart()}};
try{matchMedia('(max-width:520px)').addEventListener('change',()=>{if($('#grG'))grUi()})}catch{}
$('#grG').onclick=e=>{const b=e.target.closest('[data-gi]');if(!b)return;const j=+b.dataset.gr,i=+b.dataset.gi,pt=grPat().slice(),o=GRR[j][1],r=[...pt[j]];r[i]=o[(o.indexOf(r[i])+1)%o.length];pt[j]=r.join('');if(pt.every((x,k)=>x===grDef(GR.p)[k]))delete GR.cu[GR.p];else GR.cu[GR.p]=pt;grSave();grUi();$(`#grG [data-gr="${j}"][data-gi="${i}"]`)?.focus();if(!grT&&!GR.mu&&r[i]!=='-'){audio();sInst('drums').then(()=>grHit(r[i],ac.currentTime+.01,grVel(r[i],i,grSpb(),false)))}};
$('#grR').onclick=()=>{delete GR.cu[GR.p];grSave();grUi()};
$('#grBox').addEventListener('click',e=>{const b=e.target.closest('[data-gd]');if(!b)return;GR.bpm=Math.max(40,Math.min(220,GR.bpm+ +b.dataset.gd));grSave();$('#grV b').textContent=GR.bpm});
$('#grA').onchange=e=>{GR.a=e.target.value;grSave()};$('#grC').onchange=e=>{GR.cr=+e.target.value;grSave();$('#grBt').textContent='/'+grPh()};
$('#grMu').onclick=()=>{GR.mu=!GR.mu;if(GR.mu)GR.ck=true;grSave();grUi();if(grT)$('#grH').textContent=GR.mu?'התופים מושתקים. נגן עם הקליק':''};$('#grCk').onclick=()=>{GR.ck=!GR.ck;grSave();grUi()};
const grSong=()=>{$('#grS').hidden=!smSeen||!(P.song&&P.song.bpm)};
$('#grS').onclick=()=>{const M=P.b&&P.b.M||'4/4',st=P.song.style;GR.p=M==='3/4'?8:M==='6/8'?9:st==='bossa'?7:st==='ballad'?2:st==='rock'?0:1;GR.bpm=Math.max(40,Math.min(220,Math.round(P.song.bpm||90)));grSave();grUi();$('#grH').textContent='הגרוב והקצב הותאמו לשיר הפתוח';if(grT){grStop();grStart()}};
addEventListener('hashchange',()=>{if(location.hash==='#tools')grSong();else grStop()});grSong();grUi();
/* קריאת קצב: שתי תיבות 4/4 בתווים, האתר מנגן אותן, והנגן מקיש אותן עם קליק. כל מכה נבדקת מול התו. נשמר ב-hk.rhythm */
const RDG=[
 [[[4,0]],[[4,1]],[[8,0]],[[8,1]]],
 [[[4,0]],[[4,1]],[[8,0]],[[2,0],[2,0]],[[2,1],[2,0]],[[2,0],[2,1]],[[2,0],[2,0]]],
 [[[4,0]],[[2,0],[2,0]],[[2,1],[2,0]],[[1,0],[1,0],[1,0],[1,0]],[[2,0],[1,0],[1,0]],[[1,0],[1,0],[2,0]],[[3,0],[1,0]],[[2,0],[4,0],[2,0]],[[1,0],[2,0],[1,0]]]];
const RD=Object.assign({lv:0,bpm:80,up:'0',k:'0',best:[0,0,0]},load('rhythm',{}));if(!RDG[RD.lv])RD.lv=0;if(!Array.isArray(RD.best))RD.best=[0,0,0];RD.bpm=Math.max(40,Math.min(160,+RD.bpm||80));
let rdT=0,rdLd=0,rdMode='',rdEv=[],rdOn=[],rdTp=[],rdAt=0,rdEnd=0,rdRf=0,rdTok=[],rdStreak=0;
const rdSave=()=>save('rhythm',RD);
function rdGen(){const lv=RD.lv,P1=RDG[lv];for(let tr=0;tr<40;tr++){const T=[];for(let bar=0;bar<2;bar++){let s=0;while(s<16){const ok=P1.filter(g=>{const d=g.reduce((a,x)=>a+x[0],0);if(s+d>16)return false;if(d===8&&s%8!==0&&g.length===1)return false;if(d===8&&g.length>1&&s%4!==0)return false;if(d===4&&s%4!==0)return false;return true});const g=ok[Math.floor(Math.random()*ok.length)];for(const[d,r]of g){T.push({s:bar*16+s,d,r:!!r});s+=d}}}
  const n=T.filter(x=>!x.r);if(n.length<3||T[0].r||n.length>22)continue;if(lv>0&&!T.some(x=>x.d<4&&!x.r))continue;if(lv>1&&!T.some(x=>(x.d===1||x.d===3)&&!x.r))continue;
  for(let bar=0;bar<2;bar++)if(T.filter(x=>!x.r&&Math.floor(x.s/16)===bar).length<2){T.length=0;break}if(T.length)return T}
 return[{s:0,d:4,r:false},{s:4,d:4,r:false},{s:8,d:4,r:false},{s:12,d:4,r:false},{s:16,d:8,r:false},{s:24,d:8,r:false}]}
/* notation: one percussion line, stems up, beams per beat */
const RX0=40,RU=22.5,RY=62,rdX=s=>RX0+(s%16)*RU+7;
function rdBar(bar){const L=rdTok.map((t,i)=>Object.assign({i},t)).filter(t=>Math.floor(t.s/16)===bar),o=[];
 o.push(`<line class="ln" x1="${bar?6:4}" x2="${RX0+16*RU}" y1="${RY}" y2="${RY}"/>`);
 if(!bar)o.push(`<text class="ts" x="18" y="${RY-6}">4</text><text class="ts" x="18" y="${RY+14}">4</text>`);
 o.push(`<line class="bl" x1="${RX0+16*RU}" x2="${RX0+16*RU}" y1="${RY-18}" y2="${RY+18}"/>`);if(bar)o.push(`<line class="bl" x1="${RX0+16*RU+5}" x2="${RX0+16*RU+5}" y1="${RY-18}" y2="${RY+18}" style="stroke-width:3"/>`);
 const bm=new Set(),beams=[];
 for(let b=0;b<4;b++){const G=L.filter(t=>t.s%16>=b*4&&t.s%16<b*4+4&&t.s%16+t.d<=b*4+4);let run=[];const flush=()=>{if(run.length>1){run.forEach(t=>bm.add(t.i));beams.push(run.slice())}run=[]};for(const t of G){if(!t.r&&t.d<4)run.push(t);else flush()}flush()}
 const SX=x=>x+5.6,TOP=RY-34;
 for(const t of L){const x=rdX(t.s);let g='';
  if(!t.r){g+=t.d>=8?`<ellipse class="ho" cx="${x}" cy="${RY}" rx="6" ry="4.4" transform="rotate(-20 ${x} ${RY})"/>`:`<ellipse class="hd" cx="${x}" cy="${RY}" rx="6.2" ry="4.6" transform="rotate(-20 ${x} ${RY})"/>`;
   g+=`<line class="st" x1="${SX(x)}" x2="${SX(x)}" y1="${RY-1.5}" y2="${TOP}"/>`;
   if(t.d===3)g+=`<circle class="rf" cx="${x+12}" cy="${RY-3}" r="1.8"/>`;
   if(t.d<4&&!bm.has(t.i)){g+=`<path class="fl" d="M${SX(x)} ${TOP}c1 6 9 8 8 17"/>`;if(t.d===1)g+=`<path class="fl" d="M${SX(x)} ${TOP+7}c1 6 9 8 8 17"/>`}}
  else if(t.d===4)g+=`<path class="rs" d="M${x-2} ${RY-16}l6 7-5 6 6 7c-5-2-9 0-5 6"/>`;
  else if(t.d===8)g+=`<rect class="rf" x="${x-6}" y="${RY-6}" width="12" height="6"/>`;
  else g+=`<circle class="rf" cx="${x-1}" cy="${RY-8}" r="2.6"/><path class="rs" d="M${x+5} ${RY-9}c-2 2-4 3-6 3M${x+5} ${RY-9}l-5 16"/>`;
  o.push(`<g class="n${t.r?' r':''}" data-ri="${t.i}" data-s="${t.s}">${g}</g>`)}
 for(const R of beams){const a=SX(rdX(R[0].s)),z=SX(rdX(R.at(-1).s));o.push(`<rect class="bm" x="${a-.7}" y="${TOP}" width="${z-a+1.4}" height="4.6"/>`);
  for(let j=0;j<R.length;j++){if(R[j].d!==1)continue;let k=j;while(k+1<R.length&&R[k+1].d===1)k++;const p=SX(rdX(R[j].s)),q=SX(rdX(R[k].s));if(k>j)o.push(`<rect class="bm" x="${p-.7}" y="${TOP+7.5}" width="${q-p+1.4}" height="4.2"/>`);else{const lf=j===R.length-1||(j>0&&R[j-1].d===3);o.push(`<rect class="bm" x="${lf?p-9:p-.7}" y="${TOP+7.5}" width="9.7" height="4.2"/>`)}j=k}}
 for(let s=0;s<16;s+=RD.lv?2:4){const x=rdX(s);o.push(`<text class="ct${s%4?'':' b'}" x="${x}" y="${RY+34}">${s%4?'ו':s/4+1}</text>`)}
 o.push(`<g class="mks" data-rb="${bar}"></g>`);
 return`<svg viewBox="0 0 ${RX0+16*RU+12} 110" aria-hidden="true">${o.join('')}</svg>`}
function rdDraw(){$('#rdW').innerHTML=rdBar(0)+rdBar(1);const n=rdTok.filter(t=>!t.r).length;$('#rdW').setAttribute('aria-label',`קצב לקריאה: ${n} מכות בשתי תיבות`)}
function rdUi(){$$('#rdL [data-rl]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.rl===RD.lv));$('#rdV b').textContent=RD.bpm;$('#rdU').value=RD.up;$('#rdK').value=RD.k;const r=!!(rdT||rdLd);$('#rdP').textContent=r&&rdMode==='p'?'עצור':'השמע את הקצב';$('#rdG').textContent=r&&rdMode==='t'?'עצור':'נסה בעצמך';$('#rdPad').disabled=!(rdT&&rdMode==='t')}
function rdNew(){rdTok=rdGen();rdDraw();$('#rdS').hidden=true;$('#rdH').textContent='';$('#rdH').classList.remove('g')}
const rdClick=(t,acc)=>{const g=ac.createGain(),o=ac.createOscillator();o.frequency.value=acc?1600:1100;g.gain.setValueAtTime(acc?.4:.26,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);o.connect(g).connect(master);o.start(t);o.stop(t+.06)};
const rdTick=()=>{const now=ac.currentTime;while(rdEv.length&&rdEv[0].t<now+.12){const e=rdEv.shift();if(e.k==='c')rdClick(e.t,e.a);else grHit('r',e.t,.62)}if(now>rdEnd)rdFinish()};
const rdPaint=()=>{if(!rdT)return;const now=ac.currentTime,beat=60/RD.bpm,ci=Math.floor((now-rdAt)/beat);$$('#rdC i').forEach((x,j)=>x.classList.toggle('on',ci>=0&&ci<4&&j===ci));
 const sl=beat/4;let cur=-1;if(now>=rdAt+4*beat)for(let i=0;i<rdTok.length;i++){const t0=rdAt+4*beat+rdTok[i].s*sl;if(now>=t0-.01&&now<t0+rdTok[i].d*sl)cur=i}
 $$('#rdW g.n').forEach(g=>g.classList.toggle('on',+g.dataset.ri===cur));if(ci>=0&&ci<4)$('#rdH').textContent=['1','2','3','4'][ci]+(ci===3?' …':'');else if(ci===4&&rdMode==='t'&&$('#rdH').textContent!=='עכשיו!')$('#rdH').textContent='עכשיו!';else if(ci===4&&rdMode==='p')$('#rdH').textContent='';rdRf=requestAnimationFrame(rdPaint)};
function rdStop(){rdLd=0;if(rdT){clearInterval(rdT);rdT=0;cancelAnimationFrame(rdRf);rdEv=[];$$('#rdW g.on,#rdC i.on').forEach(x=>x.classList.remove('on'));if(!P.on&&!mt&&!smT&&!grT)wake(0)}if(document.getElementById('rdBox'))rdUi()}
function rdStart(mode){if(window.pyStop)pyStop();if(typeof wuStop==='function')wuStop();if(typeof loStop==='function')loStop();fpStop();chStop();if(mt)mStop();if(smT||smLd)smStop();if(grT||grLd)grStop();if(P.on)pause();rdStop();audio();rdMode=mode;$('#rdS').hidden=true;$('#rdH').classList.remove('g');$$('#rdW .mks').forEach(x=>x.innerHTML='');$$('#rdW g.n').forEach(g=>g.classList.remove('ok','off','miss'));
 const tk=rdLd={};rdUi();Promise.race([sInst('drums'),new Promise(r=>setTimeout(r,8000))]).then(()=>{if(rdLd!==tk)return;rdLd=0;const beat=60/RD.bpm,sl=beat/4;rdAt=ac.currentTime+.15;const t0=rdAt+4*beat;rdEv=[];
  for(let i=0;i<12;i++)rdEv.push({t:rdAt+i*beat,k:'c',a:i===0||i===4||i===8});const snd=mode==='p'||RD.k==='1';rdOn=rdTok.filter(t=>!t.r).map(t=>({t:t0+t.s*sl,i:rdTok.indexOf(t)}));if(snd)rdOn.forEach(x=>rdEv.push({t:x.t,k:'n'}));rdEv.sort((a,b)=>a.t-b.t);
  rdEnd=t0+32*sl+Math.min(.3,sl*1.2);rdTp=[];rdT=setInterval(rdTick,25);rdRf=requestAnimationFrame(rdPaint);wake(1);rdUi();if(mode==='t')$('#rdPad').focus({preventScroll:true})})}
const rdWin=()=>{const sl=60/RD.bpm/4;return Math.min(.13,sl*(RD.lv>1?.48:.95))};
function rdFinish(){const mode=rdMode;rdStop();$('#rdH').textContent='';if(mode!=='t')return;const W=rdWin(),used=new Set(),R=[];
 for(const o of rdOn){let k=-1,d=1e9;rdTp.forEach((t,j)=>{if(used.has(j))return;const v=Math.abs(t-o.t);if(v<d){d=v;k=j}});if(k>=0&&d<=W){used.add(k);R.push({i:o.i,e:Math.round((rdTp[k]-o.t)*1000)})}else R.push({i:o.i,e:null})}
 const ex=rdTp.filter((t,j)=>!used.has(j)&&t>=rdAt+4*60/RD.bpm-W),hit=R.filter(x=>x.e!==null),good=hit.filter(x=>Math.abs(x.e)<=40),n=R.length,beat=60/RD.bpm,sl=beat/4,t0=rdAt+4*beat;
 for(const x of R){const g=$(`#rdW g.n[data-ri="${x.i}"]`);if(!g)continue;g.classList.add(x.e===null?'miss':Math.abs(x.e)<=40?'ok':'off');const t=rdTok[x.i],bar=Math.floor(t.s/16),M=$(`#rdW .mks[data-rb="${bar}"]`),cx=rdX(t.s);
  if(x.e===null)M.insertAdjacentHTML('beforeend',`<path class="mx" d="M${cx-4} ${RY-50}l8 8m0-8l-8 8"/>`);else{const dx=Math.max(-14,Math.min(14,x.e/sl/1000*RU));M.insertAdjacentHTML('beforeend',`<line class="mk${Math.abs(x.e)<=40?'':' off'}" x1="${cx+dx}" x2="${cx+dx}" y1="${RY-52}" y2="${RY-40}"/>`)}}
 for(const t of ex){const s=(t-t0)/sl;if(s<-1||s>32)continue;const bar=Math.min(1,Math.max(0,Math.floor(s/16))),M=$(`#rdW .mks[data-rb="${bar}"]`),cx=RX0+(s-bar*16)*RU+7;if(M)M.insertAdjacentHTML('beforeend',`<line class="xt" x1="${cx}" x2="${cx}" y1="${RY-54}" y2="${RY-38}" stroke-dasharray="3 2"/>`)}
 const m=hit.length?Math.round(hit.reduce((a,x)=>a+x.e,0)/hit.length):0,sg=v=>(v>0?'+':v<0?'−':'')+Math.abs(v);
 $('#rdS').innerHTML=`<div><b class="${hit.length===n?'g':''}">${hit.length}/${n}</b><span>מכות שנקלטו</span></div><div><b>${good.length}</b><span>בזמן (עד 40 ms)</span></div><div><b class="ltr" dir="ltr">${hit.length?sg(m)+' ms':'–'}</b><span>ממוצע</span></div><div><b>${ex.length}</b><span>מכות מיותרות</span></div>`;$('#rdS').hidden=false;
 const perfect=hit.length===n&&!ex.length&&good.length>=Math.ceil(n*.75);let h;
 if(!rdTp.length)h='לא נקלטו הקשות. הקש על המשטח או לחץ על רווח';else if(perfect){rdStreak++;if(rdStreak>RD.best[RD.lv])RD.best[RD.lv]=rdStreak;h=rdStreak>1?`מצוין! ${rdStreak} קצבים ברצף`:'מצוין! כל המכות בזמן';if(RD.up!=='0'&&RD.bpm<160){RD.bpm=Math.min(160,RD.bpm+ +RD.up);h+=`. הקצב עלה ל-${RD.bpm}`}rdSave()}
 else{rdStreak=0;const miss=n-hit.length;h=miss>n/2?'רוב המכות לא נקלטו. השמע את הקצב שוב ונסה לאט יותר':miss===1?'חסרה מכה אחת. התו האפור מסומן ב-×':miss?`חסרו ${miss} מכות. התווים האפורים מסומנים ב-×`:ex.length?'הקשת מכות שאין בתווים. הקו המקווקו מראה איפה':m<-25?'כל המכות נקלטו, אבל אתה נוטה להקדים':m>25?'כל המכות נקלטו, אבל אתה נוטה לאחר':'כל המכות נקלטו. נסה לדייק יותר בזמן'}
 $('#rdH').textContent=h;$('#rdH').classList.toggle('g',perfect);rdUi();if(document.activeElement===$('#rdPad')||document.activeElement===document.body)$('#rdG').focus({preventScroll:true})}
const rdHitAt=t=>{if(!rdT||rdMode!=='t')return;rdTp.push(t);const p=$('#rdPad');p.classList.add('hit');setTimeout(()=>p.classList.remove('hit'),90)};
$('#rdPad').addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();rdHitAt(tqHeard(e))});$('#rdPad').addEventListener('click',e=>{if(e.detail===0)rdHitAt(tqHeard(e))});
document.addEventListener('keydown',e=>{if(!rdT||rdMode!=='t'||e.code!=='Space'||e.repeat||$('#tools').hidden)return;const a=e.target;if(a&&a.closest&&a.closest('input,textarea,select,[contenteditable]'))return;e.preventDefault();rdHitAt(tqHeard(e))},true);
$('#rdP').onclick=()=>rdT||rdLd?(rdMode==='p'?rdStop():rdStart('p')):rdStart('p');
$('#rdG').onclick=()=>rdT||rdLd?(rdMode==='t'?rdStop():rdStart('t')):rdStart('t');
$('#rdN').onclick=()=>{rdStop();rdNew()};
$('#rdL').onclick=e=>{const b=e.target.closest('[data-rl]');if(!b)return;RD.lv=+b.dataset.rl;rdStreak=0;rdSave();rdStop();rdNew();rdUi()};
$('#rdBox').addEventListener('click',e=>{const b=e.target.closest('[data-rd]');if(!b)return;RD.bpm=Math.max(40,Math.min(160,RD.bpm+ +b.dataset.rd));rdSave();$('#rdV b').textContent=RD.bpm});
$('#rdU').onchange=e=>{RD.up=e.target.value;rdSave()};$('#rdK').onchange=e=>{RD.k=e.target.value;rdSave()};
addEventListener('hashchange',()=>{if(location.hash!=='#tools')rdStop()});rdNew();rdUi();
/* מאמן פולי-ריתמוס: שתי שורות שמחלקות את אותו מחזור, a מכות למעלה מול b למטה, על רשת משותפת של lcm(a,b) חלקים. המהירות היא של השורה התחתונה. הקשה במשטחים (או J ו-F) נמדדת מול המכה הקרובה של אותה שורה. נשמר ב-hk.poly */
const PYP=[[3,2],[4,3],[5,4],[5,3],[5,2],[7,4],[2,3],[3,4]];
const PY=Object.assign({a:3,b:2,bpm:60,ma:false,mb:false,cg:false,acc:'0'},load('poly',{}));
{const ok=n=>Number.isInteger(n)&&n>=2&&n<=9;if(!ok(PY.a)||!ok(PY.b)||PY.a===PY.b){PY.a=3;PY.b=2}PY.bpm=Math.min(200,Math.max(30,Math.round(+PY.bpm||60)));if(!['0','2-4','5-4'].includes(PY.acc))PY.acc='0'}
let pyT=0,pyN=0,pyK=0,pyQ=[],pyRf=0,pyHs={u:[],l:[]},pyS=null,pyOnEl=[];
const pySave=()=>save('poly',PY),pyGcd=(x,y)=>y?pyGcd(y,x%y):x,pyL=()=>PY.a*PY.b/pyGcd(PY.a,PY.b),pyCyc=()=>PY.b*60/PY.bpm;
const pySt0=()=>({n:0,ok:0,sum:0});
function pyUi(){const L=pyL(),su=L/PY.a,sl=L/PY.b,G=$('#pyG'),nar=matchMedia('(max-width:520px)').matches;
 $('#pyP').innerHTML=PYP.map(([a,b],i)=>`<button type="button" class="btn" data-yp="${i}" aria-pressed="${a===PY.a&&b===PY.b}" aria-label="${a}:${b}"><bdi dir="ltr">${a}:${b}</bdi></button>`).join('');
 G.style.setProperty('--n',L);
 const row=(r,n,st,w)=>`<span class="pyL"><b>${n}</b>${w}</span>`+Array.from({length:L},(_,k)=>k%st===0?`<i class="h ${r}" data-pk="${k}"><b>${k/st+1}</b></i>`:`<i data-pk="${k}"></i>`).join('');
 const lim=nar?12:20;
 let pv=-9;G.innerHTML=row('u',PY.a,su,'עליונה')+row('l',PY.b,sl,'תחתונה')+'<span class="pyLn"></span><span></span>'+Array.from({length:L},(_,k)=>{const x=k%su===0||k%sl===0,sh=L<=lim||(x&&k-pv>1);if(sh)pv=k;return`<small class="${x?'x':''}" data-pc="${k}">${sh?k+1:''}</small>`}).join('');
 pyOnEl=[];$('#pyD').textContent=`${PY.a} מכות למעלה מול ${PY.b} למטה, באותו זמן. הרשת המשותפת: ${L} חלקים.`;
 $('#pyV b').textContent=PY.bpm;$('#pyA').value=PY.acc;$('#pyMu').setAttribute('aria-pressed',PY.ma);$('#pyMl').setAttribute('aria-pressed',PY.mb);$('#pyCg').setAttribute('aria-pressed',PY.cg)}
function pyHit(x,t,acc){const o=ac.createOscillator(),g=ac.createGain(),out=(typeof bus==='object'&&bus&&bus.tool)||master;
 if(x==='u'){o.type='triangle';o.frequency.value=acc?1760:1320;g.gain.setValueAtTime(acc?.4:.3,t);g.gain.exponentialRampToValueAtTime(.001,t+.07)}
 else if(x==='l'){o.type='triangle';o.frequency.setValueAtTime(acc?520:440,t);o.frequency.exponentialRampToValueAtTime(acc?470:400,t+.12);g.gain.setValueAtTime(acc?.62:.5,t);g.gain.exponentialRampToValueAtTime(.001,t+.16)}
 else{o.type='sine';o.frequency.value=2600;g.gain.setValueAtTime(.07,t);g.gain.exponentialRampToValueAtTime(.001,t+.025)}
 o.connect(g).connect(out);o.start(t);o.stop(t+.18)}
const pyGo=()=>{const L=pyL(),su=L/PY.a,sl=L/PY.b;while(pyN<ac.currentTime+.12){const k=pyK%L,cy=Math.floor(pyK/L);
 if(!k&&cy>0&&PY.acc!=='0'){const[st,ev]=PY.acc.split('-').map(Number);if(cy%ev===0&&PY.bpm<200){PY.bpm=Math.min(200,PY.bpm+st);$('#pyV b').textContent=PY.bpm;pySave()}}
 const uh=k%su===0,lh=k%sl===0;if(uh){if(!PY.ma)pyHit('u',pyN,!k);pyHs.u.push(pyN)}if(lh){if(!PY.mb)pyHit('l',pyN,!k);pyHs.l.push(pyN)}if(PY.cg&&!uh&&!lh)pyHit('g',pyN);
 if(pyHs.u.length>24)pyHs.u.splice(0,pyHs.u.length-24);if(pyHs.l.length>24)pyHs.l.splice(0,pyHs.l.length-24);
 pyQ.push({t:pyN,k});pyN+=pyCyc()/L;pyK++}};
const pyDraw=()=>{if(!pyT)return;const now=ac.currentTime-(ac.outputLatency||ac.baseLatency||0);/* the light follows the sound as heard, so tapping with the light lines up with the click */let c=null;while(pyQ.length&&pyQ[0].t<=now)c=pyQ.shift();
 if(c){pyOnEl.forEach(e=>e.classList.remove('on'));pyOnEl=[...$$(`#pyG [data-pk="${c.k}"].h`),...$$(`#pyG [data-pc="${c.k}"]`)];pyOnEl.forEach(e=>e.classList.add('on'))}pyRf=requestAnimationFrame(pyDraw)};
function pyRes(r){const s=pyS&&pyS[r],el=$(r==='u'?'#pyRu':'#pyRl');if(!s||!s.n){el.textContent='עוד לא הקשת';return}const m=s.ok?Math.round(s.sum/s.ok*1000):0;
 el.innerHTML=`<bdi dir="ltr">${s.ok}/${s.n}</bdi> <span>בזמן</span>`+(s.ok?` · <bdi dir="ltr">${m>0?'+':m<0?'−':''}${Math.abs(m)} ms</bdi>`:'')}
function pyTip(){if(!pyS)return;const t=r=>{const s=pyS[r];if(s.n<6)return'';const m=s.ok?s.sum/s.ok*1000:0;if(s.ok<s.n*.6)return r==='u'?'העליונה: הרבה מכות לא בזמן':'התחתונה: הרבה מכות לא בזמן';return m>15?(r==='u'?'העליונה: נוטה לאחר':'התחתונה: נוטה לאחר'):m<-15?(r==='u'?'העליונה: נוטה להקדים':'התחתונה: נוטה להקדים'):(r==='u'?'העליונה: מדויק':'התחתונה: מדויק')};
 const a=[t('u'),t('l')].filter(Boolean);if(a.length)$('#pyH').innerHTML=a.map(x=>`<span>${x}</span>`).join(' · ')}
function pyTap(r,t,el){if(!pyT){$('#pyH').textContent='לחץ ״התחל״ ואז הקש בקצב';return}const A=pyHs[r];if(!A.length)return;let nr=A[0];for(const x of A)if(Math.abs(x-t)<Math.abs(nr-t))nr=x;
 const gap=pyCyc()/(r==='u'?PY.a:PY.b),win=Math.min(.09,gap*.35),off=t-nr,s=pyS[r],ok=Math.abs(off)<=win;s.n++;if(ok){s.ok++;s.sum+=off}
 if(el){el.classList.remove('ok','miss');void el.offsetWidth;el.classList.add(ok?'ok':'miss');clearTimeout(el._py);el._py=setTimeout(()=>el.classList.remove('ok','miss'),160)}pyRes(r);pyTip()}
function pyStop(){if(!pyT){$('#pyGo').textContent='התחל';return}clearInterval(pyT);pyT=0;window.pyOn=false;cancelAnimationFrame(pyRf);pyQ=[];pyOnEl.forEach(e=>e.classList.remove('on'));pyOnEl=[];$('#pyGo').textContent='התחל';if(!P.on&&!mt&&!smT&&!grT)wake(0)}
window.pyStop=pyStop;
function pyStart(){try{if(typeof wuStop==='function')wuStop();if(typeof loStop==='function')loStop();fpStop();smStop();grStop();rdStop();chStop();if(typeof pvStop==='function')pvStop();if(window.drOn&&typeof drStop==='function')drStop()}catch{}if(mt)mStop();if(P.on)pause();audio();
 pyN=ac.currentTime+.1;pyK=0;pyQ=[];pyHs={u:[],l:[]};pyS={u:pySt0(),l:pySt0()};pyRes('u');pyRes('l');clearInterval(pyT);pyT=setInterval(pyGo,25);window.pyOn=true;cancelAnimationFrame(pyRf);pyRf=requestAnimationFrame(pyDraw);
 $('#pyGo').textContent='עצור';$('#pyH').textContent=PY.ma&&PY.mb?'שתי השורות מושתקות: רק האור מראה את הקצב':PY.ma?'העליונה מושתקת: נגן אותה בעצמך':PY.mb?'התחתונה מושתקת: נגן אותה בעצמך':'';wake(1)}
const pyRe=()=>{if(pyT){pyStop();pyStart()}};
$('#pyGo').onclick=()=>pyT?pyStop():pyStart();
$('#pyP').onclick=e=>{const b=e.target.closest('[data-yp]');if(!b)return;[PY.a,PY.b]=PYP[+b.dataset.yp];pySave();pyUi();$(`#pyP [data-yp="${b.dataset.yp}"]`)?.focus();pyRe()};
$('#pySw').onclick=()=>{[PY.a,PY.b]=[PY.b,PY.a];pySave();pyUi();pyRe()};
$('#pyBox').addEventListener('click',e=>{const b=e.target.closest('[data-yd]');if(!b)return;PY.bpm=Math.min(200,Math.max(30,PY.bpm+ +b.dataset.yd));pySave();$('#pyV b').textContent=PY.bpm});
$('#pyA').onchange=e=>{PY.acc=e.target.value;pySave()};
$('#pyMu').onclick=()=>{PY.ma=!PY.ma;pySave();pyUi();pyRe()};$('#pyMl').onclick=()=>{PY.mb=!PY.mb;pySave();pyUi();pyRe()};$('#pyCg').onclick=()=>{PY.cg=!PY.cg;pySave();pyUi()};
for(const[id,r]of[['#pyTu','u'],['#pyTl','l']]){const el=$(id);el.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();pyTap(r,tqHeard(e),el)});el.addEventListener('click',e=>{if(e.detail===0)pyTap(r,tqHeard(e),el)})}
document.addEventListener('keydown',e=>{if(!pyT||e.repeat||e.ctrlKey||e.metaKey||e.altKey||$('#tools').hidden)return;const r=e.code==='KeyJ'?'u':e.code==='KeyF'?'l':null;if(!r)return;const a=e.target;if(a&&a.closest&&a.closest('input,textarea,select,[contenteditable]'))return;e.preventDefault();pyTap(r,tqHeard(e),$(r==='u'?'#pyTu':'#pyTl'))},true);
try{matchMedia('(max-width:520px)').addEventListener('change',pyUi)}catch{}
addEventListener('hashchange',()=>{if(location.hash!=='#tools')pyStop()});pyUi();
/* מאמן החלפות אקורדים ("החלפות בדקה"): שני אקורדים לסירוגין, הנגן מקיש בכל החלפה, שיא והיסטוריה לכל זוג. נשמר ב-hk.chg */
var CHG=Object.assign({a:'G',b:'C',d:60,snd:false,r:{}},load('chg',{}));if(!CHG.r||typeof CHG.r!=='object')CHG.r={};if(![30,60,120].includes(+CHG.d))CHG.d=60;
var chT=0,chCd=0,chCnt=0,chEnd=0,chRun=0,chLd=0,chLast=0;
const chSave=()=>save('chg',CHG),chU=()=>PF.inst==='uke'||PF.inst==='ukulele';
const chCl=s=>String(s||'').trim().replace(/♯/g,'#').replace(/♭/g,'b');
const chPr=()=>{const a=parse(chCl(CHG.a)),b=parse(chCl(CHG.b));return a&&b?[a,b]:null};
const chKey=()=>{const p=chPr();if(!p)return'';const x=[nm(p[0],0,false),nm(p[1],0,false)].sort();return x[0]===x[1]?'':x.join('|')};
const chPairs=()=>chU()?[['C','Am'],['C','F'],['F','G7'],['C','G7'],['Am','F'],['G','D'],['A','D'],['Em','C']]:[['G','C'],['C','D'],['D','A'],['A','E'],['Em','C'],['Am','E'],['G','D'],['C','F']];
const chMin=x=>x.n*60/x.d,chFm=v=>Math.round(v);
function chDg(){const p=[parse(chCl(CHG.a)),parse(chCl(CHG.b))],u=chU();['A','B'].forEach((k,i)=>{const c=p[i];$('#chN'+k).textContent=c?nm(c,0,false):'–';let h='';if(c)try{h=u?uke(c):gtr(c)}catch{h=''}$('#chD'+k).innerHTML=h})}
function chHist(){const k=chKey(),L=(k&&CHG.r[k]||[]).slice(-10),H=$('#chHi');if(!L.length){H.innerHTML='';return}const mx=Math.max(...L.map(chMin),1);
 H.innerHTML=L.map((x,i)=>`<i class="${i===L.length-1?'n':''}" style="--h:${Math.max(6,Math.round(chMin(x)/mx*70))}px"><span>${chFm(chMin(x))}</span></i>`).join('');
 H.setAttribute('aria-label','התוצאות האחרונות לזוג הזה: '+L.map(x=>chFm(chMin(x))).join(', '))}
function chTab(){const k=chKey(),E=Object.entries(CHG.r).filter(([,v])=>Array.isArray(v)&&v.length).map(([p,v])=>[p,Math.max(...v.map(chMin)),v.length,Math.max(...v.map(x=>x.t||0))]).sort((a,b)=>b[3]-a[3]).slice(0,8);
 $('#chT').innerHTML=E.map(([p,b,n])=>`<li><button type="button" data-cp="${p}"${p===k?' aria-current="true"':''}><b>${p.replace('|',' ⇄ ')}</b><span>${chFm(b)} בדקה · ${n===1?'פעם אחת':n+' פעמים'}</span></button></li>`).join('')}
function chUi(){$('#chQ').innerHTML=chPairs().map(([a,b])=>{const on=chCl(CHG.a)===a&&chCl(CHG.b)===b;return`<button type="button" class="btn" data-qa="${a}" data-qb="${b}" aria-pressed="${on}">${a} ⇄ ${b}</button>`}).join('');
 $('#chD').value=String(CHG.d);$('#chSn').setAttribute('aria-pressed',!!CHG.snd);chDg();if(!chRun&&!chCd){$('#chTm').textContent=chClock(+CHG.d);$('#chC').textContent='0'}chHist();chTab();chSong()}
const chClock=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function chMark(){const a=chCnt%2===0;$('#chSA').classList.toggle('on',a);$('#chSB').classList.toggle('on',!a)}
function chBell(f,len){try{audio();const t=ac.currentTime+.01,o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.4,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(master);o.start(t);o.stop(t+len+.02)}catch{}}
function chTick(){const now=performance.now();if(chCd){const left=Math.ceil((chCd-now)/1000);if(left>0){const s=String(left);if($('#chH').textContent!==s){$('#chH').textContent=s;chBell(880,.12)}return}chCd=0;chRun=1;chEnd=now+CHG.d*1000;$('#chPad').disabled=false;$('#chH').textContent='עכשיו!';$('#chH').classList.add('g');chBell(1320,.25);$('#chPad').focus({preventScroll:true})}
 if(chRun){const left=(chEnd-now)/1000;$('#chTm').textContent=chClock(left);if(left<=0)chFinish()}}
function chHit(){if(!chRun)return;const now=performance.now();if(now-chLast<120)return;chLast=now;chCnt++;$('#chC').textContent=chCnt;chMark();if($('#chH').textContent==='עכשיו!'){$('#chH').textContent='';$('#chH').classList.remove('g')}
 const P2=$('#chPad');P2.classList.remove('hit');void P2.offsetWidth;P2.classList.add('hit');setTimeout(()=>P2.classList.remove('hit'),110);
 if(CHG.snd&&ac){const p=chPr();if(p)try{const c=p[chCnt%2],t=ac.currentTime+.01;smHit('D',c,t,t+1.2,true)}catch{}}}
function chStop(){chLd=0;if(!chT&&!chCd&&!chRun)return;clearInterval(chT);chT=0;chCd=0;chRun=0;$('#chPad').disabled=true;$('#chGo').textContent='התחל';$('#chH').classList.remove('g');if(!P.on&&!mt&&!smT&&!grT&&!rdT)wake(0)}
function chFinish(){const n=chCnt,d=+CHG.d,k=chKey();chStop();$('#chTm').textContent=chClock(0);chBell(660,.5);if(!k)return;
 if(!n){$('#chH').textContent='לא נקלטו החלפות. הקש על המשטח או לחץ על רווח בכל מעבר';return}
 const L=CHG.r[k]||(CHG.r[k]=[]),prev=L.length?Math.max(...L.map(chMin)):0,v=n*60/d;L.push({n,d,t:Date.now()});while(L.length>30)L.shift();
 const ks=Object.keys(CHG.r);if(ks.length>40){ks.sort((a,b)=>Math.max(...CHG.r[a].map(x=>x.t||0))-Math.max(...CHG.r[b].map(x=>x.t||0)));delete CHG.r[ks[0]]}chSave();
 let m;if(!prev)m=`${chFm(v)} החלפות בדקה. זו התוצאה הראשונה לזוג הזה`;else if(v>prev){m=`שיא חדש! ${chFm(v)} החלפות בדקה (קודם ${chFm(prev)})`;$('#chH').classList.add('g')}else m=`${chFm(v)} החלפות בדקה. השיא שלך ${chFm(prev)}`;
 $('#chH').textContent=m;if(typeof say==='function')say(m);chHist();chTab()}
function chStart(){if(window.pyStop)pyStop();if(typeof wuStop==='function')wuStop();if(typeof loStop==='function')loStop();fpStop();if(!chPr()||!chKey()){$('#chH').textContent='בחר שני אקורדים שונים';return}if(typeof grStop==='function')grStop();if(typeof rdStop==='function')rdStop();if(smT||smLd)smStop();if(mt)mStop();if(P.on)pause();audio();
 const go=()=>{chLd=0;chCnt=0;chLast=0;chRun=0;chMark();$('#chC').textContent='0';$('#chTm').textContent=chClock(+CHG.d);$('#chH').classList.remove('g');$('#chH').textContent='';chCd=performance.now()+3000;clearInterval(chT);chT=setInterval(chTick,50);chTick();$('#chGo').textContent='עצור';wake(1)};
 if(CHG.snd){const tk=chLd={};$('#chGo').textContent='טוען…';Promise.race([sInst(chU()?'nylon':gtrKind()),new Promise(r=>setTimeout(r,8000))]).then(()=>{if(chLd===tk)go()})}else go()}
$('#chGo').onclick=()=>chT||chLd?(chStop(),$('#chH').textContent=''):chStart();
$('#chPad').addEventListener('pointerdown',e=>{if(e.button>0)return;e.preventDefault();chHit()});
$('#chPad').addEventListener('click',e=>{if(e.detail===0)chHit()});
document.addEventListener('keydown',e=>{if(!chRun||e.code!=='Space'||e.repeat||$('#tools').hidden)return;const a=e.target;if(a&&a.closest&&a.closest('input,textarea,select,[contenteditable]'))return;if(a===$('#chPad'))return void e.preventDefault();e.preventDefault();chHit()},true);
document.addEventListener('keyup',e=>{if(chRun&&e.code==='Space'&&e.target===$('#chPad')){e.preventDefault();chHit()}},true);
$('#chQ').onclick=e=>{const b=e.target.closest('[data-qa]');if(!b)return;chStop();CHG.a=b.dataset.qa;CHG.b=b.dataset.qb;$('#chA').value=CHG.a;$('#chB').value=CHG.b;chSave();$('#chH').textContent='';chUi()};
$('#chT').onclick=e=>{const b=e.target.closest('[data-cp]');if(!b)return;chStop();const[a,c]=b.dataset.cp.split('|');CHG.a=a;CHG.b=c;$('#chA').value=a;$('#chB').value=c;chSave();$('#chH').textContent='';chUi()};
['a','b'].forEach(k=>{const x=$('#ch'+k.toUpperCase());x.value=CHG[k];x.oninput=()=>{CHG[k]=x.value;chSave();const bad=[CHG.a,CHG.b].filter(v=>chCl(v)&&!parse(chCl(v)));$('#chH').textContent=bad.length?'לא הבנתי: '+bad.join(' '):'';if(chRun||chCd)chStop();chUi()}});
$('#chD').onchange=e=>{CHG.d=+e.target.value||60;chSave();if(!chRun&&!chCd)$('#chTm').textContent=chClock(CHG.d)};
$('#chSn').onclick=()=>{CHG.snd=!CHG.snd;chSave();chUi()};
function chSong(){const B=(P.b&&P.b.bars||[]).map(b=>b&&b.name).filter(Boolean);$('#chS').hidden=!smSeen||B.length<2||new Set(B).size<2}
$('#chS').onclick=()=>{const B=(P.b&&P.b.bars||[]).map(b=>b&&b.name).filter(Boolean),cnt={};for(let i=1;i<B.length;i++){if(B[i]===B[i-1])continue;const p=[B[i-1],B[i]].sort().join('|');cnt[p]=(cnt[p]||0)+1}const best=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];if(!best)return;chStop();const[a,c]=best[0].split('|');CHG.a=a;CHG.b=c;$('#chA').value=a;$('#chB').value=c;chSave();$('#chH').textContent='';chUi()};
addEventListener('hashchange',()=>{if(location.hash==='#tools')chUi();else chStop()});chUi();
/* מעברים חלקים בפסנתר: לכל אקורד במהלך נבחר ההיפוך הקרוב ביותר לקודם (חיפוש דינמי על כל ההיפוכים והאוקטבות), עם בס ביד שמאל, מקלדת לכל אקורד והשוואה למצב יסודי. נשמר ב-hk.pv */
var PV=Object.assign({t:'C G Am F',h:0,s:1.3,r:false},load('pv',{}));if(typeof PV.t!=='string')PV.t='C G Am F';PV.t=PV.t.slice(0,160);if(![-1,0,1].includes(+PV.h))PV.h=0;PV.h=+PV.h;if(![2,1.3,.8].includes(+PV.s))PV.s=1.3;PV.s=+PV.s;PV.r=!!PV.r;
let pvRes=null,pvTm=[],pvOut=null,pvOn=0,pvLd=0;
const pvSave=()=>save('pv',{t:PV.t,h:PV.h,s:PV.s,r:PV.r});
const PVQ=['C G Am F','Am F C G','Dm7 G7 Cmaj7','C Am Dm G7','Am Dm E7 Am','F G Em Am','C C/B Am G'];
const pvTok=t=>String(t||'').replace(/[[\]|,;–—]/g,' ').split(/\s+/).map(chCl).filter(x=>x&&x!=='-').slice(0,16);
const pvFl=(c,name)=>/^[A-G]b/.test(name)?true:/^[A-G]#/.test(name)?false:isFlat(c.r,/^m(?!aj)/.test(c.q)||c.q==='dim'||c.q==='m7b5');
const pvNn=(pc,fl)=>chN((fl?FL:SH)[(pc%12+12)%12]);
function pvCands(c,root){const iv=[...new Set((Q[c.q]||Q['']).map(i=>i%12))],pcs=iv.map(i=>(c.r+i)%12),R=[[48,60],[54,66],[60,72]][PV.h+1],out=[];
 const rots=root?[0]:iv.map((_,k)=>k);
 for(const k of rots){const o=[...pcs.slice(k),...pcs.slice(0,k)];for(let s=R[0];s<=R[1];s++){if(s%12!==o[0])continue;const v=[s];for(let i=1;i<o.length;i++){let n=v[i-1]+((o[i]-v[i-1])%12+12)%12;if(n===v[i-1])n+=12;v.push(n)}out.push({v,k})}}
 return out}
const pvMid=()=>[57,63,69][PV.h+1];
const pvCtr=v=>v.reduce((a,b)=>a+b,0)/v.length;
function pvMove(a,b){if(a.length===b.length)return a.reduce((s,x,i)=>s+Math.abs(x-b[i]),0);const d=(X,Y)=>X.reduce((s,x)=>s+Math.min(...Y.map(y=>Math.abs(x-y))),0);return Math.round((d(a,b)+d(b,a))/2)}
function pvSolve(L,root){const C=L.map(x=>pvCands(x.c,root)),T=pvMid(),W=.35;let prev=C[0].map(x=>({cost:W*Math.abs(pvCtr(x.v)-T),p:-1}));const back=[prev];
 for(let i=1;i<C.length;i++){const cur=C[i].map(x=>{let best=1e9,bp=0;C[i-1].forEach((y,j)=>{const v=prev[j].cost+pvMove(y.v,x.v);if(v<best){best=v;bp=j}});return{cost:best+W*Math.abs(pvCtr(x.v)-T),p:bp}});back.push(cur);prev=cur}
 let j=0;prev.forEach((x,i)=>{if(x.cost<prev[j].cost)j=i});const pick=[];for(let i=C.length-1;i>=0;i--){pick[i]=C[i][j];j=back[i][j].p}
 let mv=0;for(let i=1;i<pick.length;i++)mv+=pvMove(pick[i-1].v,pick[i].v);return{pick,mv}}
const PVINV=['מצב יסודי','היפוך ראשון','היפוך שני','היפוך שלישי'];
function pvKeys(v,held,lo,hi){const B=[1,3,6,8,10];let w=0,a='',b='',x0={};for(let m=lo;m<=hi;m++)if(!B.includes(m%12)){x0[m]=w*14;w++}
 for(let m=lo;m<=hi;m++){const on=v.includes(m),hd=held.includes(m);if(B.includes(m%12)){const x=x0[m-1]+9.5;b+=`<rect class="k${on?' on':''}" x="${x}" y="2" width="9" height="38" rx="1.5"/>`+(hd?`<circle class="hd" cx="${x+4.5}" cy="32" r="2.6"/>`:'')}else{const x=x0[m];a+=`<rect class="w${on?' on':''}" x="${x+.5}" y="2" width="13" height="60" rx="2"/>`+(hd?`<circle class="hd" cx="${x+7}" cy="53" r="3"/>`:'')+(m%12===0?`<text class="c" x="${x+7}" y="74" text-anchor="middle">C${Math.floor(m/12)-1}</text>`:'')}}
 return`<svg class="pvK" viewBox="0 0 ${w*14+1} 78" aria-hidden="true">${a}${b}</svg>`}
function pvRun(){const toks=pvTok(PV.t),bad=toks.filter(x=>!parse(x)),L=toks.filter(x=>parse(x)).map(x=>({n:x,c:parse(x)}));const S=$('#pvS'),Lw=$('#pvL');pvStop();
 if(bad.length){S.textContent='לא הבנתי: '+bad.join(' ');}
 if(L.length<2){pvRes=null;Lw.innerHTML='';if(!bad.length)S.textContent='כתוב לפחות שני אקורדים';$('#pvGo').disabled=true;pvQui();return}
 $('#pvGo').disabled=false;const sm=pvSolve(L,false),rt=pvSolve(L,true),use=PV.r?rt:sm;pvRes={L,pick:use.pick};
 const all=use.pick.flatMap(x=>x.v),lo=Math.floor(Math.min(...all)/12)*12,hi=Math.max(lo+23,Math.ceil((Math.max(...all)+1)/12)*12-1);
 Lw.innerHTML=L.map((x,i)=>{const p=use.pick[i],fl=pvFl(x.c,x.n),nm2=nm(x.c,0,fl),bs=x.c.b??x.c.r,held=i?p.v.filter(m=>use.pick[i-1].v.includes(m)):[];
  return`<button type="button" class="pvC" data-pv="${i}"><strong>${esc(chN(nm2))}</strong><small>${PVINV[Math.min(p.k,3)]}</small>${pvKeys(p.v,held,lo,hi)}<span class="pvN">${p.v.map(m=>esc(pvNn(m,fl))).join(' ')}</span><span class="pvB"><span>יד שמאל</span><b>${esc(pvNn(bs,fl))}</b></span></button>`}).join('');
 if(!bad.length)S.innerHTML=PV.r?`<span>מצב יסודי: היד הימנית זזה</span> <b>${rt.mv}</b> <span>חצאי טונים בכל המהלך. בהיפוכים:</span> <b>${sm.mv}</b>`:`<span>היד הימנית זזה</span> <b>${sm.mv}</b> <span>חצאי טונים בכל המהלך. במצב יסודי:</span> <b>${rt.mv}</b>`;
 pvQui()}
function pvQui(){$('#pvQ').innerHTML=PVQ.map(q=>`<button type="button" class="btn" data-pq="${q}" aria-pressed="${pvTok(PV.t).join(' ')===q}">${esc(q.split(' ').map(chN).join(' '))}</button>`).join('');$('#pvR').setAttribute('aria-pressed',PV.r);$('#pvH').value=String(PV.h);$('#pvT').value=String(PV.s===1.3?'1.3':PV.s===2?'2':'0.8');pvSong()}
function pvMark(i){$$('#pvL .pvC').forEach(b=>b.classList.toggle('on',+b.dataset.pv===i))}
function pvChord(i,t,d){const x=pvRes.L[i],p=pvRes.pick[i],bs=x.c.b??x.c.r,bm=40+((bs-4)%12+12)%12;
 for(const m of p.v)if(!smp('piano',m,t,.42,pvOut,t+d*.96,.35))pluck(m,t,.5,pvOut);if(!smp('piano',bm,t,.5,pvOut,t+d*.96,.35))pluck(bm,t,.55,pvOut)}
function pvNewOut(){if(pvOut){const g=pvOut;try{g.gain.setTargetAtTime(0,ac.currentTime,.04);setTimeout(()=>{try{g.disconnect()}catch{}},400)}catch{}}pvOut=ac.createGain();pvOut.gain.value=1;pvOut.connect(bus.tool)}
function pvStop(){pvLd=0;pvTm.forEach(clearTimeout);pvTm=[];if(pvOn){pvOn=0;if(pvOut&&ac)pvNewOut();if(!P.on&&!mt)wake(0)}pvMark(-1);const g=$('#pvGo');if(g)g.textContent='נגן את המהלך'}
function pvPrep(){if(window.pyStop)pyStop();if(typeof wuStop==='function')wuStop();if(typeof loStop==='function')loStop();if(P.on)pause();if(mt)mStop();if(typeof chStop==='function')chStop();if(typeof grStop==='function')grStop();if(typeof rdStop==='function')rdStop();if(smT||smLd)smStop();if(window.drOn&&typeof drStop==='function')drStop();audio();pvNewOut();return Promise.race([sInst('piano'),new Promise(r=>setTimeout(r,8000))])}
function pvPlay(){if(!pvRes)return;const tk=pvLd={};$('#pvGo').textContent='טוען…';pvPrep().then(()=>{if(pvLd!==tk)return;pvLd=0;pvOn=1;wake(1);$('#pvGo').textContent='עצור';const t0=ac.currentTime+.08,d=PV.s,n=pvRes.L.length;
 for(let i=0;i<n;i++){pvChord(i,t0+i*d,i===n-1?d*1.6:d);pvTm.push(setTimeout(()=>pvMark(i),(i*d+.08)*1000))}pvTm.push(setTimeout(()=>{pvOn=0;pvTm=[];pvMark(-1);$('#pvGo').textContent='נגן את המהלך';if(!P.on&&!mt)wake(0)},(n*d+d*.6+.1)*1000))})}
$('#pvGo').onclick=()=>pvOn||pvLd?pvStop():pvPlay();
$('#pvL').onclick=e=>{const b=e.target.closest('[data-pv]');if(!b||!pvRes)return;const i=+b.dataset.pv;pvStop();pvPrep().then(()=>{pvChord(i,ac.currentTime+.03,1.4);pvMark(i);pvTm.push(setTimeout(()=>pvMark(-1),1400))})};
$('#pvQ').onclick=e=>{const b=e.target.closest('[data-pq]');if(!b)return;PV.t=b.dataset.pq;$('#pvI').value=PV.t;pvSave();pvRun()};
$('#pvI').value=PV.t;$('#pvI').oninput=e=>{PV.t=e.target.value.slice(0,160);pvSave();pvRun()};
$('#pvH').onchange=e=>{PV.h=+e.target.value||0;pvSave();pvRun()};
$('#pvT').onchange=e=>{PV.s=+e.target.value||1.3;pvSave();if(pvOn)pvStop()};
$('#pvR').onclick=()=>{PV.r=!PV.r;pvSave();pvRun()};
function pvSong(){const B=(P.b&&P.b.bars||[]).map(b=>b&&b.name).filter(Boolean);$('#pvSg').hidden=!smSeen||new Set(B).size<2}
$('#pvSg').onclick=()=>{const B=(P.b&&P.b.bars||[]).map(b=>b&&b.name).filter(Boolean),o=[];for(const x of B){if(o[o.length-1]!==x)o.push(x);if(o.length>=8)break}if(o.length<2)return;PV.t=o.join(' ');$('#pvI').value=PV.t;pvSave();pvRun()};
addEventListener('hashchange',()=>{if(location.hash==='#tools')pvSong();else pvStop()});pvRun();

/* צליל מתמשך לאינטונציה: דרון בסולם שבוחרים (צליל, קווינטה או אקורד) בדגימות כלי הקשת או המקהלה (לולאה עם הצלבה רכה) או באורגן רך, ומד דיוק במיקרופון מול השורש. נשמר ב-hk.drone */
var DRN=Object.assign({r:0,v:'5',o:0,t:'strings',vol:.6},load('drone',{}));if(!(DRN.r>=0&&DRN.r<12))DRN.r=0;if(!['1','5','M','m'].includes(DRN.v))DRN.v='5';if(![-1,0,1].includes(+DRN.o))DRN.o=0;DRN.o=+DRN.o;if(!['strings','voice','organ'].includes(DRN.t))DRN.t='strings';DRN.vol=Math.min(1,Math.max(0,+DRN.vol||0));
window.drOn=0;let drG=null,drVs=[],drIv=0,drLd=0,drMs=null,drAn=null,drBf=null,drRaf=0,drHs=[],drCur=0,drPh=0,drSh=0,drLt=0;
const drSave=()=>save('drone',{r:DRN.r,v:DRN.v,o:DRN.o,t:DRN.t,vol:DRN.vol});
const drNm=pc=>chN((isFlat(pc,false)?FL:SH)[(pc%12+12)%12]);
const DRIV=['השורש','סקונדה קטנה','סקונדה גדולה','טרצה קטנה','טרצה גדולה','קוורטה','טריטון','קווינטה','סקסטה קטנה','סקסטה גדולה','ספטימה קטנה','ספטימה גדולה'];
const DRV={'1':[0],'5':[0,7],M:[0,7,16],m:[0,7,15]},DRW={strings:[1.75,4.25],voice:[.55,3.55]};
const drNotes=()=>DRV[DRN.v].map(x=>48+DRN.o*12+DRN.r+x);
const drA=()=>{let a=440;try{a=+(JSON.parse(localStorage.getItem('hk.tuner'))||{}).a||440}catch{}return Math.min(446,Math.max(430,a))};
function drVoice(m,t0){const k=DRN.t,f=drA()*2**((m-69)/12);
 if(k!=='organ'){let mm=m,s=sNear(k,mm);if(!s&&(s=sNear(k,mm+12)))mm+=12;if(s){const r=2**((mm-s.root)/12),[w0,w1]=DRW[k],G=Math.min(2.6,(w1-w0)/r),F=Math.min(.9,G*.42),g=ac.createGain();g.gain.value=1/Math.sqrt(DRV[DRN.v].length);g.connect(drG);return{k,m:mm,s,r,G,F,w0,w1,g,next:t0,src:[],ref:f*(mm!==m?2:1)}}}
 const g=ac.createGain(),o=[];g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.32/Math.sqrt(DRV[DRN.v].length),t0+.6);g.connect(drG);
 const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=Math.min(4200,f*6);lp.Q.value=.3;lp.connect(g);
 [[1,1,'sine'],[2,.28,'sine'],[3,.1,'sine'],[1,.06,'triangle']].forEach(([h,v,ty])=>{const x=ac.createOscillator(),a=ac.createGain();x.type=ty;x.frequency.value=f*h;a.gain.value=v;x.connect(a).connect(lp);x.start(t0);o.push(x)});
 return{k:'organ',g,o,ref:f}}
function drGrain(V){const t=V.next,n=ac.createBufferSource(),e=ac.createGain(),span=V.w1-V.w0-V.G*V.r,off=V.w0+Math.random()*Math.max(0,span);n.buffer=V.s.b;n.playbackRate.value=V.r;
 e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.55,t+V.F);e.gain.setValueAtTime(.55,t+V.G-V.F);e.gain.linearRampToValueAtTime(0,t+V.G);n.connect(e).connect(V.g);n.start(t,off,V.G*V.r+.02);n.stop(t+V.G+.05);
 V.src.push(n);if(V.src.length>4)V.src.shift();V.next=t+V.G-V.F}
function drTick(){if(!window.drOn||!ac)return;const h=ac.currentTime+.6;for(const V of drVs)if(V.s)while(V.next<h)drGrain(V)}
function drKill(L,t){for(const V of L){try{V.g.gain.cancelScheduledValues(t);V.g.gain.setValueAtTime(V.g.gain.value,t);V.g.gain.linearRampToValueAtTime(0,t+.35)}catch{}
 for(const x of(V.o||V.src||[]))try{x.stop(t+.4)}catch{}setTimeout(()=>{try{V.g.disconnect()}catch{}},700)}}
function drBuild(){if(!window.drOn||!ac)return;const t=ac.currentTime+.03;drKill(drVs,t);drVs=drNotes().map(m=>drVoice(m,t));drTick();drUi()}
function drStart(){if(typeof wuStop==='function')wuStop();if(typeof loStop==='function')loStop();if(window.drOn||drLd)return;if(P.on)pause();audio();const go=()=>{drLd=0;if(!drG){drG=ac.createGain();drG.connect(bus.tool||master)}drG.gain.cancelScheduledValues(ac.currentTime);drG.gain.setValueAtTime(0,ac.currentTime);drG.gain.linearRampToValueAtTime(DRN.vol**1.6*1.1,ac.currentTime+.5);
  window.drOn=1;clearInterval(drIv);drIv=setInterval(drTick,150);drBuild();wake(1)};
 if(DRN.t==='organ')return go();const tk=drLd={};$('#drGo').textContent='טוען…';Promise.race([sInst(DRN.t),new Promise(r=>setTimeout(r,8000))]).then(()=>{if(drLd===tk)go()})}
function drStop(){drLd=0;if(!window.drOn){drUi();return}window.drOn=0;clearInterval(drIv);drIv=0;if(ac){const t=ac.currentTime;drKill(drVs,t);if(drG){drG.gain.cancelScheduledValues(t);drG.gain.setValueAtTime(drG.gain.value,t);drG.gain.linearRampToValueAtTime(0,t+.4)}}drVs=[];drMicStop();if(!P.on&&!mt&&!smT&&!grT&&!rdT&&!chRun)wake(0);drUi()}
window.drStop=drStop;
function drUi(){const on=!!window.drOn;$('#drK').innerHTML=Array.from({length:12},(_,i)=>`<button type="button" class="btn" data-dr="${i}" aria-pressed="${i===DRN.r}">${esc(drNm(i))}</button>`).join('');
 $('#drV').value=DRN.v;$('#drOc').value=String(DRN.o);$('#drT').value=DRN.t;$('#drVol').value=DRN.vol;$('#drGo').textContent=drLd?'טוען…':on?'עצור':'הפעל';$('#drGo').setAttribute('aria-pressed',on);
 const ns=drNotes(),W=$('#drW');W.classList.toggle('on',on);W.innerHTML=Array.from({length:21},(_,i)=>`<i style="--d:${i};--a:${(Math.sin(Math.PI*i/20)).toFixed(2)}"></i>`).join('');
 const lab=DRN.v==='1'?drNm(DRN.r):DRN.v==='5'?drNm(DRN.r)+' + '+drNm(DRN.r+7):drNm(DRN.r)+(DRN.v==='m'?'m':'');
 $('#drNow').innerHTML=on?`<span>מתנגן עכשיו:</span> <b>${esc(lab)}</b>`:'';$('#drMic').setAttribute('aria-pressed',!!drMs);$('#drMic').textContent=drMs?'הפסק להקשיב':'הראה כמה אני מדויק';$('#drM').hidden=!drMs;
 $('#drS').hidden=!smSeen||!P.b||P.b.kr==null;void ns}
function drMicStop(){cancelAnimationFrame(drRaf);drRaf=0;if(drMs)drMs.getTracks().forEach(t=>t.stop());drMs=null;drAn=null;drHs=[];drCur=0;if($('#drM')){$('#drM').classList.remove('ok');$('#drNN').textContent='–';$('#drNI').textContent='';$('#drC').textContent='0¢';drDraw(0,0)}}
function drDraw(c,on){drCur+=(c-drCur)*.35;const v=Math.max(-50,Math.min(50,drCur)),A=on?Math.min(1,Math.abs(drCur)/50)*20:0;drPh+=.32;const S=$('#drS2'),W=Math.max(120,Math.round(S.clientWidth||300)),m=W/2,L=W-8;
 S.setAttribute('viewBox','0 0 '+W+' 56');const ln=S.querySelector('line');ln.setAttribute('x1',m);ln.setAttribute('x2',m);let d='M4 28';for(let x=4;x<=W-4;x+=4){const e=Math.sin(Math.PI*(x-4)/L);d+='L'+x+' '+(28+A*e*Math.sin((x-4)/L*Math.PI*6+drPh)).toFixed(1)}
 $('#drSW').setAttribute('d',d);$('#drSK').setAttribute('cx',(m+v/50*(m-10)).toFixed(1))}
const drMsg=t=>{const h=$('#drH');if(h.textContent!==t)h.textContent=t};
function drFrame(ts){drRaf=requestAnimationFrame(drFrame);if(!drAn)return;if(ts-drLt<70){drDraw(drCur,drHs.length?1:0);return}drLt=ts;
 drAn.getFloatTimeDomainData(drBf);const sr=ac.sampleRate,h=new Float32Array(drBf.length>>1);for(let i=0;i<h.length;i++)h[i]=.5*(drBf[2*i]+drBf[2*i+1]);
 const r=window.tnDetect?window.tnDetect(h,sr/2):null;if(r){drHs.push({f:r.f,t:ts});drSh=ts}drHs=drHs.filter(x=>ts-x.t<450).slice(-5);
 if(!drHs.length){if(ts-drSh>1500){$('#drM').classList.remove('ok');drMsg('נגן או שיר צליל אחד והחזק אותו.')}drDraw(0,0);return}
 const f=drHs.map(x=>x.f).sort((a,b)=>a-b)[drHs.length>>1],mm=69+12*Math.log2(f/drA()),tg=Math.round(mm),c=(mm-tg)*100,ok=Math.abs(c)<5,pc=((tg%12)+12)%12,iv=((pc-DRN.r)%12+12)%12;
 $('#drNN').textContent=drNm(pc);$('#drNI').textContent=DRIV[iv];$('#drC').textContent=(c>0?'+':c<0?'−':'')+Math.abs(Math.round(c))+'¢';$('#drM').classList.toggle('ok',ok);
 const n=Math.abs(Math.round(c));drMsg(ok?'מדויק':c<0?`נמוך ב-${n} סנט`:`גבוה ב-${n} סנט`);drDraw(c,1)}
async function drMic(){if(drMs){drMicStop();drMsg('');drUi();return}if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){drMsg('המיקרופון לא זמין כאן. אפשר להמשיך לנגן לפי השמיעה.');return}
 if(window.tnStop)tnStop();if(window.cdStop)cdStop();audio();const B=$('#drMic');B.disabled=true;
 try{drMs=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:false}})}catch(e){B.disabled=false;drMs=null;drMsg(e&&e.name==='NotFoundError'?'לא נמצא מיקרופון במכשיר.':'אין גישה למיקרופון כאן. אפשר לאשר גישה בהגדרות הדפדפן.');return}
 B.disabled=false;if($('#tools').hidden){drMicStop();return}const src=ac.createMediaStreamSource(drMs);drAn=ac.createAnalyser();drAn.fftSize=4096;src.connect(drAn);drBf=new Float32Array(drAn.fftSize);drHs=[];drSh=performance.now();
 if(!window.drOn)drStart();drMsg('נגן או שיר צליל אחד והחזק אותו.');drUi();cancelAnimationFrame(drRaf);drRaf=requestAnimationFrame(drFrame)}
$('#drGo').onclick=()=>window.drOn||drLd?(drStop(),drMsg('')):drStart();
$('#drMic').onclick=drMic;
$('#drK').onclick=e=>{const b=e.target.closest('[data-dr]');if(!b)return;DRN.r=+b.dataset.dr;drSave();if(window.drOn)drBuild();else drUi();const n=$(`#drK [data-dr="${DRN.r}"]`);if(n)n.focus()};
$('#drK').onkeydown=e=>{const b=e.target.closest('[data-dr]');if(!b)return;const k={ArrowRight:1,ArrowLeft:-1,ArrowUp:-6,ArrowDown:6}[e.key];if(!k)return;e.preventDefault();const ltr=getComputedStyle($('#drK')).direction==='ltr',i=(+b.dataset.dr+(Math.abs(k)===1&&!ltr?-k:k)+12)%12;$(`#drK [data-dr="${i}"]`).focus()};
$('#drV').onchange=e=>{DRN.v=e.target.value;drSave();window.drOn?drBuild():drUi()};
$('#drOc').onchange=e=>{DRN.o=+e.target.value;drSave();window.drOn?drBuild():drUi()};
$('#drT').onchange=e=>{DRN.t=e.target.value;drSave();if(window.drOn){if(DRN.t==='organ')drBuild();else{const tk=drLd={};$('#drGo').textContent='טוען…';Promise.race([sInst(DRN.t),new Promise(r=>setTimeout(r,8000))]).then(()=>{if(drLd!==tk)return;drLd=0;drBuild()})}}else drUi()};
$('#drVol').oninput=e=>{DRN.vol=+e.target.value;if(drG&&ac&&window.drOn)drG.gain.setTargetAtTime(DRN.vol**1.6*1.1,ac.currentTime,.05)};$('#drVol').onchange=drSave;
$('#drS').onclick=()=>{if(!P.b||P.b.kr==null)return;DRN.r=P.b.kr;if(DRN.v==='M'||DRN.v==='m')DRN.v=P.b.km?'m':'M';drSave();window.drOn?drBuild():drUi();drMsg('הסולם של השיר: '+drNm(DRN.r)+(P.b.km?' מינור':' מז׳ור'))};
addEventListener('hashchange',()=>{if(location.hash==='#tools')drUi();else drStop()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&drMs){drMicStop();drUi()}});
drUi();

/* בדיקת דיוק: הנגן מקיש או מנגן עם המטרונום, וכל פגיעה נמדדת מול הקליק הקרוב (כולל בתיבות שקטות). לא נשמר כלום. */
const TQ={on:0,src:'tap',h:[],st:null,sp:null,nd:[]};
const tqEl=()=>$('#tools').hidden?null:$('#tqBox');
const tqHeard=ev=>{const pt=ev&&ev.timeStamp>0&&ev.timeStamp<=performance.now()+5?ev.timeStamp:performance.now();let ts=null;try{ts=ac.getOutputTimestamp&&ac.getOutputTimestamp()}catch{}const lat=(+PF.lat||0)/1000;if(ts&&ts.performanceTime>0&&ts.contextTime>0)return ts.contextTime+(pt-ts.performanceTime)/1000-lat;return ac.currentTime-(ac.outputLatency||ac.baseLatency||0)-(performance.now()-pt)/1000-lat};
const tqHit=t=>{if(!TQ.on||!mt||!ac||!mAll.length)return;let k=null,d=1e9;const nx=[mn,mMute(Math.floor(mi/((+MS.s||1)*mBt())))];for(const x of mAll.concat([nx])){const v=Math.abs(t-x[0]);if(v<d){d=v;k=x}}const g=60/MS.bpm/(+MS.s||1);if(!k||d>Math.min(.3,g*.55))return;const o=Math.round((t-k[0])*1000);TQ.h.push({o,q:k[1]});if(TQ.h.length>200)TQ.h.shift();tqDraw(1)};
const tqStats=a=>{const n=a.length;if(!n)return null;const m=a.reduce((s,x)=>s+x.o,0)/n,sd=Math.sqrt(a.reduce((s,x)=>s+(x.o-m)**2,0)/n),w=a.filter(x=>Math.abs(x.o)<=30).length/n;return{n,m,sd,w}};
const tqSg=v=>(v>0?'+':v<0?'−':'')+Math.abs(Math.round(v));
function tqDraw(fresh){const T=$('#tqT');if(!T)return;$$('i.h',T).forEach(x=>x.remove());const L=TQ.h.slice(-12);L.forEach((x,i)=>{const e=document.createElement('i');e.className='h'+(x.q?' q':'')+(i===L.length-1?' n':'');e.style.left=(50+Math.max(-147,Math.min(147,x.o))/3)+'%';e.style.opacity=String(i===L.length-1?1:.25+.6*(i+1)/L.length);T.append(e)});
 const z=L.at(-1);$('#tqN').innerHTML=z?`<b class="ltr" dir="ltr">${tqSg(z.o)} ms</b><span>${Math.abs(z.o)<=10?'על הקליק':z.o<0?'מוקדם':'מאוחר'}</span>`:`<span>${TQ.src==='mic'?'נגן עם הקליק':'הקש עם הקליק'}</span>`;
 const all=TQ.h.filter(x=>!x.q),q=TQ.h.filter(x=>x.q),s=tqStats(all.length?all:TQ.h),sq=tqStats(q);
 $('#tqS').innerHTML=s?`<div><b class="ltr" dir="ltr">${TQ.h.length}</b><span>פגיעות</span></div><div><b class="ltr" dir="ltr">${tqSg(s.m)}</b><span>ממוצע (ms)</span></div><div><b class="ltr" dir="ltr">±${Math.round(s.sd)}</b><span>פיזור (ms)</span></div><div><b class="ltr" dir="ltr">${Math.round(s.w*100)}%</b><span>קרוב לקליק</span></div>`:'';
 let v='';if(!s||s.n<4)v=TQ.h.length?'עוד כמה פעימות, ותופיע תוצאה.':'';else if(Math.abs(s.m)<=15&&s.sd<=20)v='מדויק ויציב. אפשר להעלות את הקצב או לנסות תיבות שקטות.';else if(s.m<-15)v='אתה נוטה להקדים (למהר). הקשב לקליק וחכה לו.';else if(s.m>15)v='אתה נוטה לאחר. נסה להקדים מעט, כאילו אתה נכנס עם הקליק.';else v='בממוצע אתה על הקליק, אבל הפגיעות מתפזרות. האט קצת ונסה שוב.';
 if(sq&&sq.n>=3&&s&&s.n>=4){const dd=sq.m-s.m;v+=' '+(dd<-20?'בתיבות השקטות אתה מאיץ.':dd>20?'בתיבות השקטות אתה מאט.':'בתיבות השקטות הקצב נשאר יציב.')}
 $('#tqV').textContent=v;if(fresh){const p=$('#tqPad');if(p&&TQ.src==='tap'){p.classList.add('hit');setTimeout(()=>p.classList.remove('hit'),90)}}}
const tqMicOff=()=>{if(TQ.sp){try{TQ.sp.disconnect()}catch{}TQ.sp.onaudioprocess=null;TQ.sp=null}TQ.nd.forEach(n=>{try{n.disconnect()}catch{}});TQ.nd=[];if(TQ.st){TQ.st.getTracks().forEach(x=>x.stop());TQ.st=null}};
const tqMicOn=async()=>{if(TQ.st)return true;if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){toast('המיקרופון לא זמין בדפדפן הזה');return false}let st;try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){toast(e&&e.name==='NotFoundError'?'לא נמצא מיקרופון במכשיר':'אין גישה למיקרופון');return false}
 if(!TQ.on||TQ.src!=='mic'){st.getTracks().forEach(x=>x.stop());return false}audio();TQ.st=st;const src=ac.createMediaStreamSource(st),hp=ac.createBiquadFilter(),l1=ac.createBiquadFilter(),l2=ac.createBiquadFilter(),sp=ac.createScriptProcessor(512,1,1),z=ac.createGain();hp.type='highpass';hp.frequency.value=70;l1.type=l2.type='lowpass';l1.frequency.value=l2.frequency.value=520;z.gain.value=0;src.connect(hp).connect(l1).connect(l2).connect(sp).connect(z).connect(ac.destination);TQ.nd=[src,hp,l1,l2,z];TQ.sp=sp;
 let avg=1e-6,last=0;const sr=ac.sampleRate;sp.onaudioprocess=e=>{const x=e.inputBuffer.getChannelData(0),now=ac.currentTime,base=now-x.length/sr-(ac.baseLatency||0);for(let i=0;i<x.length;i+=128){let s=0;for(let j=i;j<i+128;j++)s+=x[j]*x[j];s/=128;const t=base+i/sr;if(s>2e-5&&s>avg*7&&t-last>.11){last=t;tqHit(t-(ac.outputLatency||0)-(+PF.lat||0)/1000)}avg=avg*.97+s*.03}};return true};
const tqSrc=async s=>{TQ.src=s;$$('#tqBox [data-tq]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tq===s)));$('#tqPad').hidden=s!=='tap';$('#tqMic').hidden=s!=='mic';if(s==='mic'){if(!await tqMicOn()&&TQ.src==='mic')tqSrc('tap')}else tqMicOff();tqDraw()};
const tqSet=on=>{TQ.on=on?1:0;$('#tqB').setAttribute('aria-pressed',String(!!on));$('#tqB').textContent=on?'סיים את הבדיקה':'בדוק את הדיוק שלי';$('#tqP').hidden=!on;if(on){TQ.h=[];if(!mt)mStart();tqSrc(TQ.src)}else tqMicOff();tqDraw()};
$('#tqB').onclick=()=>tqSet(!TQ.on);$('#tqZ').onclick=()=>{TQ.h=[];tqDraw()};
$('#tqBox').addEventListener('click',e=>{const b=e.target.closest('[data-tq]');if(b&&b.dataset.tq!==TQ.src)tqSrc(b.dataset.tq)});
$('#tqPad').addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();if(!mt&&TQ.on)mStart();tqHit(tqHeard(e))});
$('#tqPad').addEventListener('click',e=>{if(e.detail===0)tqHit(tqHeard(e))});
document.addEventListener('keydown',e=>{if(!TQ.on||TQ.src!=='tap'||e.code!=='Space'||e.repeat||!tqEl())return;const a=e.target;if(a&&a.closest&&a.closest('input,select,textarea,button,[contenteditable],dialog'))return;e.preventDefault();e.stopPropagation();tqHit(tqHeard(e))},true);
addEventListener('hashchange',()=>{if(location.hash!=='#tools'&&TQ.on)tqSet(0)});


/* ---------- lab ---------- */
$('#known').onclick=e=>{const c=e.target.dataset.c;if(c){flt.kn.has(c)?flt.kn.delete(c):flt.kn.add(c);save('known',[...flt.kn]);lab()}};
function lab(){const L=BASE.map(s=>({s,c:chOf(s)})),f={};L.forEach(x=>x.c.forEach(c=>f[c]=(f[c]||0)+1));$('#known').innerHTML=Object.entries(f).sort((a,b)=>b[1]-a[1]).slice(0,26).map(([c])=>`<button class="btn ltr" data-c="${esc(c)}" aria-pressed="${flt.kn.has(c)}">${esc(c)}</button>`).join('');
 const can=L.filter(x=>x.c.every(c=>flt.kn.has(c))),mv=knX()?L.filter(x=>{const f=knFit(x.s);return f&&f.d!==0}).length:0,g={};L.forEach(x=>{const m=x.c.filter(c=>!flt.kn.has(c));if(m.length===1)(g[m[0]]=g[m[0]]||[]).push(x.s)});const b=Object.entries(g).sort((a,c)=>c[1].length-a[1].length)[0];
 $('#unl').innerHTML=`<div><div class="big">${can.length}</div><p class="small">שירים שאתה יכול לנגן עכשיו</p>${mv?`<p class="small knL"><a href="#chords" data-kgo>${mv} ${lsTr(knCap()?'שירים נוספים עם קאפו':'שירים נוספים בסולם אחר')}</a></p>`:''}</div>`+(b?`<div style="display:flex;gap:16px;align-items:center">${dg(parse(b[0]))}<div><p>למד את <b class="ltr" style="color:var(--ch)">${esc(b[0])}</b> ותפתח עוד ${b[1].length}:</p><p class="small">${b[1].slice(0,6).map(s=>`<a style="color:inherit" href="#song-c-${s.id}"><bdi>${esc(s.title)}</bdi></a>`).join(', ')}</p></div></div>`:'<p>סמן עוד אקורד או שניים כדי לקבל המלצה.</p>');sib()}
$('#jK').innerHTML=['Am','Em','Dm','Bm','C','G','D','A','E','F'].map(k=>`<option>${k}</option>`).join('');$('#jS').innerHTML=Object.entries(STN).map(([k,n])=>`<option value="${k}">${n}</option>`).join('');
$('#jG').onclick=()=>{const K=keyOf($('#jK').value),md=$('#jM').value,min=md==='sad'||md==='east',J={sad:[['0m','8','3','10'],['0m','5m','10','3'],['0m','10','8','7'],['8','10','0m','0m']],joy:[['0','7','9m','5'],['0','5','0','7'],['0','9m','5','7'],['5','0','7','0']],east:[['0m','5m','7','0m'],['0m','10','8','7'],['5m','0m','7','0m'],['0m','8','7','0m']],jazz:[['27m7','77','0maj7','9m7'],['0maj7','97','27m7','77'],['4m7','9m7','27m7','77']]}[md],root=K.min===min?K.r:min?(K.r+9)%12:(K.r+3)%12,fl=isFlat(root,min);
 const deg=x=>{if(md==='jazz'){const m={'27m7':[2,'m7'],'77':[7,'7'],'97':[9,'7'],'0maj7':[0,'maj7'],'9m7':[9,'m7'],'4m7':[4,'m7']}[x];return nm({r:root+m[0],q:m[1],b:null},0,fl)}const m=/^(\d+)(m?)$/.exec(x);return nm({r:root+ +m[1],q:m[2],b:null},0,fl)},pk=()=>J[Math.floor(Math.random()*J.length)].map(deg).map(c=>'['+c+']').join(''),A=pk(),B=pk();
 TMP.jam={id:'jam',title:'ג׳אם ב-'+nm({r:root,q:min?'m':'',b:null},0,fl),artist:'המהלך הומצא עכשיו',key:nm({r:root,q:min?'m':'',b:null},0,fl),bpm:{ballad:76,pop:108,rock:122,bossa:96}[$('#jS').value],style:$('#jS').value,x:1,text:`חלק א:\n${A}\n${A}\nחלק ב:\n${B}\n${A}`};delete set.jam;P.list=null;go('jam','p');setTimeout(()=>{if(!P.on)play();P.loop=[0,P.b.total];ui()},80)};
const grams=s=>{const k=keyOf(s.key).r,c=[...s.text.matchAll(/\[([^\]]+)\]/g)].flatMap(m=>m[1].trim().split(/\s+/)).map(parse).filter(Boolean).map(c=>(c.r-k+12)%12+(/^m(?!aj)|dim/.test(c.q)?'m':'')).filter((x,i,a)=>x!==a[i-1]);return new Set(c.map((x,i)=>x+'>'+c[(i+1)%c.length]))};
$('#sB').innerHTML=BASE.map(s=>`<option value="${s.id}">${esc(s.title)}</option>`).join('');$('#sB').value=(BASE.find(s=>s.title==='Zombie')||BASE[0]).id;$('#sB').onchange=()=>sib();
function sib(){const a=find($('#sB').value),A=grams(a),R=BASE.filter(s=>s.id!==a.id&&s.title!==a.title).map(s=>{const B=grams(s),i=[...A].filter(x=>B.has(x)).length;return{s,v:i/(A.size+B.size-i)}}).sort((x,y)=>y.v-x.v).slice(0,4).filter(x=>x.v>0);
 $('#sR').innerHTML=R.map(({s,v})=>`<div class="li"><span><bdi>${esc(s.title)}</bdi> <span class="small">${Math.round(v*100)}% דמיון</span></span><button class="btn" data-mx="${s.id}">חבר</button></div>`).join('')||'<p>לא נמצא שיר דומה.</p>'}
$('#sR').onclick=e=>{const id=e.target.dataset.mx;if(!id)return;const a=find($('#sB').value),b=find(id),ka=keyOf(a.key),kb=keyOf(b.key),d=ka.min===kb.min?ka.r-kb.r:ka.min?ka.r+3-kb.r:ka.r-(kb.r+3),fl=isFlat(ka.r,ka.min),cl=t=>t.replace(/\[([^\]]+)\]/g,(m,x)=>'['+x.trim().split(/\s+/).map(c=>{const p=parse(c);return p?nm(p,d,fl):c}).join(' ')+']');TMP.medley={id:'medley',title:a.title+' + '+b.title,artist:'מחרוזת באותו סולם',key:a.key,bpm:a.bpm,style:a.style,meter:mOf(a),x:1,text:a.text.replace(/^(.+):$/gm,`$1, ${a.title.replace(/[:$]/g,'')}:`)+'\n'+cl(b.text).replace(/^(.+):$/gm,`$1, ${b.title.replace(/[:$]/g,'')}:`)};delete set.medley;P.list=null;go('medley','b');setTimeout(()=>{if(!P.on)play()},80)};
/* ---------- הלבשה הרמונית (מעבדה): מעשירה את האקורדים של שיר מהספרייה או מהמחברת. "ספטאקורדים" מוסיף ספטימות לפי המדרגה בסולם, "דומיננטות משניות" מכניס בחצי התיבה האחרונה לפני מעבר את הדומיננטה של האקורד הבא, ו"ג׳אזי" עושה את שניהם עם II-V. השיר המקורי לא משתנה; התוצאה נפתחת כשיר זמני (TMP.reh) ואפשר לשמור עותק במחברת. בלי מפתח שמירה חדש ---------- */
var hmMode='col';
const HMT={col:['ספטאקורדים','כל אקורד מקבל את הספטימה שמתאימה לו בסולם: מז׳ור 7 על המדרגות הראשונה והרביעית, מינור 7 על המינוריים, ודומיננטה 7 על החמישית.'],dom:['דומיננטות משניות','לפני כל מעבר, חצי התיבה האחרונה של אקורד שחוזר או של סוף שורה הופכת לדומיננטה של האקורד הבא. האקורדים המקוריים נשארים.'],jazz:['ג׳אזי','ספטאקורדים, ולפני כל מעבר צמד II-V שמוביל לאקורד הבא. מתאים לבוסה, לבלדה ולנגינה בפסנתר.']};
function hmCol(c,K){if(!c||c.b!=null||(c.q!==''&&c.q!=='m'))return c;const d=(c.r-K.r+12)%12;let q=c.q;
 if(K.min)q=c.q==='m'?'m7':(d===3||d===8)?'maj7':'7';else q=c.q==='m'?'m7':(d===0||d===5)?'maj7':'7';return{...c,q}}
function hmDo(s,md){const K=keyOf(s.key||'C'),fl=isFlat(K.r,K.min),N=c=>nm(c,0,fl),col=md!=='dom';
 /* כל תיבה בטקסט, כמו ש-build סופר אותן: [Am G] הן שתיים כשכל החלקים אקורדים */
 const T=[],re=/\[([^\]]*)\]/g;let m;while(m=re.exec(s.text)){const p=m[1].trim().split(/\s+/),multi=p.length>1&&p.length<5&&p.every(x=>parse(x));const nx=s.text.indexOf('[',m.index+m[0].length),gap=s.text.slice(m.index+m[0].length,nx<0?s.text.length:nx);
  (multi?p:[m[1]]).forEach((x,q,a)=>T.push({x:x.trim(),c:parse(x),one:!multi,end:q===a.length-1&&(nx<0||gap.includes('\n'))}))}
 let n=0;const out=T.map((t,i)=>{let c=t.c;if(!c)return t.x;const cc=col?hmCol(c,K):c;let r=N(cc);
  const nt=T.slice(i+1).find(z=>z.c),pv=T[i-1];if(t.one&&nt&&md!=='col'){const tg=nt.c,held=pv&&pv.c&&pv.one&&!pv.end&&N(pv.c)===N(c);
   if(tg.r!==c.r&&tg.q!=='dim'&&tg.q!=='aug'&&tg.q!=='m7b5'&&(held||t.end)&&!(tg.b!=null&&tg.b!==tg.r)){const V={r:(tg.r+7)%12,q:'7',b:null};
    const c7=c.q===''&&c.b==null?N({...c,q:'7'}):'';
    if(md==='jazz'){const ii={r:(tg.r+2)%12,q:/^m(?!aj)/.test(tg.q)?'m7b5':'m7',b:null};r=ii.r===c.r||V.r===c.r?(V.r===c.r?(c7?N(cc)+' '+c7:r):N(cc)+' '+N(V)):held?N(ii)+' '+N(V):N(cc)+' '+N(V)}
    else r=V.r===c.r?(c7?N(c)+' '+c7:r):N(c)+' '+N(V)}}
  if(r!==t.x)n++;return r});
 let k=0;const text=s.text.replace(/\[([^\]]*)\]/g,(all,inner)=>{const p=inner.trim().split(/\s+/),multi=p.length>1&&p.length<5&&p.every(x=>parse(x));if(multi){const o=p.map(()=>out[k++]);return'['+o.join(' ')+']'}return'['+out[k++]+']'});
 return{text,n,total:T.filter(t=>t.c).length}}
const hmSongs=()=>[...BASE,...notes.map(x=>({...x,artist:x.artist||'מהמחברת שלי'}))].filter(x=>x&&x.text&&/\[[A-G]/.test(x.text));
function hmFill(){const S=$('#hmS'),v=S.value,L=hmSongs();S.innerHTML='<optgroup label="'+esc(lsTr('הספרייה'))+'">'+BASE.filter(x=>x.text&&/\[[A-G]/.test(x.text)).map(x=>`<option value="${x.id}">${esc(x.title)}</option>`).join('')+'</optgroup>'+(notes.length?'<optgroup label="'+esc(lsTr('המחברת שלי'))+'">'+notes.filter(x=>x.text&&/\[[A-G]/.test(x.text)).map(x=>`<option value="${x.id}">${esc(x.title||'')}</option>`).join('')+'</optgroup>':'');
 S.value=L.some(x=>x.id===v)?v:(BASE.find(x=>x.title==='Let It Be')||L[0]||{}).id||''}
function hmRun(){const id=$('#hmS').value,a=hmSongs().find(x=>x.id===id);$$('#hmM [data-hm]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.hm===hmMode));$('#hmH').textContent=HMT[hmMode][1];
 if(!a){$('#hmP').innerHTML='';$('#hmI').textContent='';return null}const R=hmDo(a,hmMode),oL=a.text.split('\n'),nL=R.text.split('\n'),ch=t=>[...t.matchAll(/\[([^\]]*)\]/g)].map(m=>m[1].trim().split(/\s+/).map(x=>parse(x)?chN(x):x).join(' '));
 const rows=[];let sec='';for(let i=0;i<oL.length&&rows.length<4;i++){const t=oL[i].trim();if(/^[^\[\]]+:$/.test(t)){sec=t.slice(0,-1);continue}if(oL[i]===nL[i]||!/\[/.test(t))continue;const A=ch(oL[i]),B=ch(nL[i]);
  rows.push(`<div class="hmL">${sec?`<small>${esc(sec)}</small>`:''}<span>${A.map(esc).join('  ·  ')}</span><b>${B.map((x,j)=>x===A[j]?esc(x):`<i>${esc(x)}</i>`).join('  ·  ')}</b></div>`)}
 $('#hmP').innerHTML=rows.join('');$('#hmI').textContent=R.n?(R.n===1?'שונה אקורד אחד':`שונו ${R.n} מתוך ${R.total} אקורדים`):'בשיר הזה אין מה להוסיף בסגנון הזה. נסה סגנון אחר';
 return{a,R}}
function hmSong(){const x=hmRun();if(!x||!x.R.n)return null;const{a,R}=x;return{id:'reh',title:a.title,artist:'הלבשה הרמונית: '+HMT[hmMode][0],key:a.key,bpm:a.bpm||90,style:a.style||'ballad',meter:mOf(a),x:1,text:R.text}}
$('#hmM').onclick=e=>{const b=e.target.closest('[data-hm]');if(!b)return;hmMode=b.dataset.hm;hmRun()};
$('#hmS').onchange=hmRun;$('#hmS').addEventListener('focus',()=>{const v=$('#hmS').value;hmFill();if($('#hmS').value!==v)hmRun()});
$('#hmG').onclick=()=>{const t=hmSong();if(!t){toast('בשיר הזה אין מה להוסיף בסגנון הזה. נסה סגנון אחר');return}TMP.reh=t;delete set.reh;P.list=null;go('reh','b');setTimeout(()=>{if(!P.on)play()},80)};
$('#hmN').onclick=()=>{const t=hmSong();if(!t){toast('בשיר הזה אין מה להוסיף בסגנון הזה. נסה סגנון אחר');return}const a=hmRun().a;toNote({...t,title:a.title+' · '+lsTr(HMT[hmMode][0]),artist:a.artist})};
addEventListener('hashchange',()=>{if(location.hash==='#lab')hmFill()});hmFill();hmRun();
window.MShm={run:hmDo,st:()=>({on:P.on,id:P.song.id,tr:P.tr,bars:P.b.bars.map(b=>b.name)}),nn:()=>notes.length,n0:()=>notes[0]&&notes[0].id};
/* ---------- גשר בין סולמות (מעבדה): מעבר מסולם לסולם, למחרוזות ולמעברים בין שירים בהופעה. דרך הדומיננטה, אקורד משותף לשני הסולמות (או ii-V כשאין), ii-V-I ג׳אזי, וקפיצה ישירה לטון או חצי טון למעלה. אפשר לבחור שני שירים ולנגן מחרוזת עם הגשר (TMP.kbr). בלי מפתח שמירה ---------- */
(()=>{const kg=id=>document.getElementById(id);if(!kg('kbBox'))return;const En=()=>exEn(),iz=s=>'\u2068'+s+'\u2069',md=r=>((r%12)+12)%12;
const MJ=[[0,'','I'],[2,'m','ii'],[4,'m','iii'],[5,'','IV'],[7,'','V'],[9,'m','vi']],MN=[[0,'m','i'],[3,'','III'],[5,'m','iv'],[7,'m','v'],[7,'','V'],[8,'','VI'],[10,'','VII']];
const S={a:{r:0,mi:false},b:{r:7,mi:false},sa:'',sb:'',o:'v',pt:[],tm:0};
const kNm=K=>chN((isFlat(K.r,K.mi)?FL:SH)[K.r]+(K.mi?'m':'')),cNm=(c,K)=>chN(nm(c,0,isFlat(K.r,K.mi))),tok=(c,K)=>nm(c,0,isFlat(K.r,K.mi));
const rom=(c,K)=>{const iv=md(c.r-K.r),q=c.q==='7'||c.q==='maj7'?'':c.q==='m7'?'m':c.q,T=K.mi?MN:MJ,d=T.find(x=>x[0]===iv&&x[1]===q);if(!d)return'';return d[2]+(c.q==='7'?'7':c.q==='maj7'?'maj7':c.q==='m7'?'7':c.q==='m7b5'?'ø7':'')};
const sig=K=>{const r=md(K.r+(K.mi?3:0));return md(r*7)},cof=(A,B)=>{const d=md(sig(B)-sig(A));return Math.min(d,12-d)};
const kSongs=()=>[...BASE.filter(x=>x&&x.text&&/\[[A-G]/.test(x.text)),...notes.filter(x=>x&&x.text&&/\[[A-G]/.test(x.text))];
const sFind=id=>id?kSongs().find(x=>x.id===id):null;
function opts(A,B){const O=[],I0={r:A.r,q:A.mi?'m':'',b:null},I1={r:B.r,q:B.mi?'m':'',b:null},V7={r:md(B.r+7),q:'7',b:null},a=kNm(A),b=kNm(B),en=En();
 const c0=[I0,rom(I0,A)],cV=[V7,'V7'],c1=[I1,B.mi?'i':'I'];
 let nv=V7.r===A.r&&!A.mi?(en?`The chord of the old key, ${cNm(I0,A)}, becomes ${cNm(V7,B)} and leads straight to ${b}.`:`האקורד של הסולם הישן, ${iz(cNm(I0,A))}, הופך ל-${iz(cNm(V7,B))} ומוביל ישר ל-${iz(b)}.`):(en?`The shortest way: ${cNm(V7,B)} is the V7 of ${b}, and the ear expects ${b} right after it.`:`הדרך הקצרה: ${iz(cNm(V7,B))} הוא ה-V7 של ${iz(b)}, ואחריו האוזן מחכה ל-${iz(b)}.`);
 O.push({id:'v',t:en?'Through the dominant':'דרך הדומיננטה',c:[c0,cV,c1],n:nv});
 const T0=A.mi?MN:MJ,T1=B.mi?MN:MJ,com=[];T0.forEach(e=>{const c={r:md(A.r+e[0]),q:e[1],b:null},iv=md(c.r-B.r),f=T1.find(x=>x[0]===iv&&x[1]===c.q);if(!f||iv===0||(iv===7&&c.q===''))return;const sc=(iv===2||iv===5)?3:(iv===9||iv===8)?2:1;com.push({c,e,f,sc:sc-(e[0]===0?.5:0)})});
 com.sort((x,y)=>y.sc-x.sc);
 if(com.length){const p=com[0],pn=cNm(p.c,A);O.push({id:'p',t:en?'A shared chord':'אקורד משותף',c:[c0,[p.c,p.e[2]+' = '+p.f[2]],cV,c1],n:en?`${pn} belongs to both keys: ${p.e[2]} in ${a} and ${p.f[2]} in ${b}. The ear hears it in the old key and understands it in the new one, so the move sounds smooth.`:`${iz(pn)} שייך לשני הסולמות: ${iz(p.e[2])} ב-${iz(a)} ו-${iz(p.f[2])} ב-${iz(b)}. האוזן שומעת אותו בסולם הישן ומבינה אותו בחדש, ולכן המעבר נשמע חלק.`})}
 else{const ii={r:md(B.r+2),q:B.mi?'m7b5':'m',b:null};O.push({id:'p',t:en?'ii–V to the new key':iz('ii–V')+' לסולם החדש',c:[c0,[ii,B.mi?'iiø7':'ii'],cV,c1],n:en?`${a} and ${b} share no chord, so the new key is prepared with its own ii and V.`:`ל-${iz(a)} ול-${iz(b)} אין אקורד משותף, ולכן מכינים את הסולם החדש עם ה-ii וה-V שלו.`})}
 const j2={r:md(B.r+2),q:B.mi?'m7b5':'m7',b:null},j1={r:B.r,q:B.mi?'m7':'maj7',b:null};
 O.push({id:'j',t:en?'Jazzy ii–V–I':iz('ii–V–I')+' ג׳אזי',c:[c0,[j2,B.mi?'iiø7':'ii7'],cV,[j1,B.mi?'i7':'Imaj7']],n:en?'Sevenths all the way. Three steps that lead safely into any key, even a distant one.':'ספטאקורדים לאורך כל הדרך. שלושה צעדים שמובילים בבטחה לכל סולם, גם לרחוק.'});
 const up=md(B.r-A.r);if(A.mi===B.mi&&(up===1||up===2))O.push({id:'k',t:en?'Straight up':'קפיצה ישירה',c:[c0,c0,c1],n:en?`The familiar lift of a pop song's last chorus: ${up===1?'a half step':'a whole step'} up, with no preparing chord.`:`ההרמה המוכרת מהפזמון האחרון בשירי פופ: ${up===1?'חצי טון':'טון'} למעלה, בלי אקורד מכין.`});
 return O}
const kOpts=()=>{let h='';for(const mi of [false,true]){h+=`<optgroup label="${esc(lsTr(mi?'מינור':'מז׳ור'))}">`;for(let r=0;r<12;r++){const K={r,mi};h+=`<option value="${r}:${mi?1:0}">${esc(kNm(K))}</option>`}h+='</optgroup>'}return h};
const sOpts=()=>{const L=BASE.filter(x=>x&&x.text&&/\[[A-G]/.test(x.text)),N=notes.filter(x=>x&&x.text&&/\[[A-G]/.test(x.text));return`<option value="">${esc(lsTr('בלי שיר'))}</option><optgroup label="${esc(lsTr('הספרייה'))}">`+L.map(x=>`<option value="${esc(x.id)}">${esc(x.title)}</option>`).join('')+'</optgroup>'+(N.length?`<optgroup label="${esc(lsTr('המחברת שלי'))}">`+N.map(x=>`<option value="${esc(x.id)}">${esc(x.title||'')}</option>`).join('')+'</optgroup>':'')};
const kv=K=>K.r+':'+(K.mi?1:0),kp=v=>{const[r,m]=String(v).split(':');return{r:md(+r||0),mi:m==='1'}};
function fill(){kg('kbA').innerHTML=kg('kbB').innerHTML=kOpts();const a=kg('kbSa'),b=kg('kbSb'),o=sOpts();a.innerHTML=b.innerHTML=o;if(!sFind(S.sa))S.sa='';if(!sFind(S.sb))S.sb='';a.value=S.sa;b.value=S.sb;kg('kbA').value=kv(S.a);kg('kbB').value=kv(S.b)}
function head(){const A=S.a,B=S.b,a=kNm(A),b=kNm(B),en=En(),d=cof(A,B),H=kg('kbH');if(A.r===B.r&&A.mi===B.mi){H.textContent=en?'The same key. No bridge needed: just carry on.':'אותו סולם. לא צריך גשר, פשוט ממשיכים.';return}
 const rel=d===0;let t=rel?(en?`${a} and ${b} are relative keys: the same notes, so the move is natural.`:`${iz(a)} ו-${iz(b)} הם סולמות מקבילים: אותם צלילים, ולכן המעבר טבעי.`):d===1?(en?`${a} to ${b}: neighbours on the circle of fifths, an easy move.`:`מ-${iz(a)} ל-${iz(b)}: שכנים במעגל החמישיות, מעבר קל.`):(en?`${a} to ${b}: ${d} steps apart on the circle of fifths${d>=4?', a distant move worth preparing':''}.`:`מ-${iz(a)} ל-${iz(b)}: ${d} צעדים במעגל החמישיות${d>=4?', מעבר רחוק שכדאי להכין':''}.`);
 const sa=sFind(S.sa),sb=sFind(S.sb);if(sa&&sb)t+=en?` From “${sa.title}” to “${sb.title}”.`:` מ״${sa.title}״ ל״${sb.title}״.`;H.textContent=t}
let O=[];
function draw(){head();const A=S.a,B=S.b,L=kg('kbL');O=A.r===B.r&&A.mi===B.mi?[]:opts(A,B);if(!O.some(o=>o.id===S.o))S.o=O[0]?O[0].id:'v';
 L.innerHTML=O.map(o=>`<button type="button" class="kbO" data-ko="${o.id}" aria-pressed="${o.id===S.o}"><span class="kbT">${esc(o.t)}<small>${esc(En()?o.c.length+' chords':o.c.length+' אקורדים')}</small></span><span class="kbC">${o.c.map(([c,l],i)=>`${i?'<i aria-hidden="true">›</i>':''}<span class="kbK${i===0||i===o.c.length-1?' x':''}" data-ki="${i}"><b>${esc(cNm(c,i===0?A:B))}</b><small>${esc(l)}</small><s aria-hidden="true"></s></span>`).join('')}</span><span class="kbN">${esc(o.n)}</span></button>`).join('');
 const none=!O.length,two=!!(sFind(S.sa)&&sFind(S.sb));kg('kbP').disabled=none;kg('kbG').disabled=kg('kbN').disabled=none&&!two;kg('kbG').textContent=lsTr(two?'נגן מחרוזת עם הגשר':'נגן עם הלהקה')}
const stopA=()=>{clearTimeout(S.tm);S.pt.forEach(clearTimeout);S.pt=[];document.querySelectorAll('#kbL .kbK.on').forEach(x=>x.classList.remove('on'))};
function hear(){stopA();const o=O.find(x=>x.id===S.o);if(!o)return;try{audio();const pn=PF.inst==='piano',gap=850;Promise.resolve().then(()=>sInst(pn?'piano':gtrKind())).catch(()=>{}).then(()=>{o.c.forEach(([c],k)=>{S.pt.push(setTimeout(()=>{try{document.querySelectorAll('#kbL .kbK.on').forEach(x=>x.classList.remove('on'));const el=document.querySelector(`#kbL [data-ko="${o.id}"] [data-ki="${k}"]`);if(el)el.classList.add('on');const t=ac.currentTime+.03;
 if(pn){(Q[c.q]||Q['']).forEach(iv=>{const m=55+md(c.r+iv-7);if(!smp('piano',m,t,.55,bus.tool,t+1.4,.35))pluck(m,t,.45,bus.tool)});smp('piano',43+md(c.r-7),t,.5,bus.tool,t+1.4,.35)}else{const f=shape(c);f.forEach((v,i)=>v!=null&&pluck(TUNE[i]+v,t+i*.03,.5,bus.tool))}}catch(e){}},k*gap))});S.pt.push(setTimeout(stopA,o.c.length*gap+300))}).catch(()=>{})}catch(e){}}
function song(){const sa=sFind(S.sa),sb=sFind(S.sb),o=O.find(x=>x.id===S.o)||(sa&&sb?{t:En()?'same key':'אותו סולם',c:[]}:null);if(!o)return null;const A=S.a,B=S.b,en=En(),br=en?'Bridge':'גשר',mid=o.c.slice(1,-1).map(([c])=>tok(c,B));if(mid.length)mid.push(mid[mid.length-1]);
 const bars=x=>x.map(t=>'['+t+']').join(' ');
 if(sa&&sb){const tag=(s)=>s.text.replace(/^(.+):$/gm,`$1, ${String(s.title||'').replace(/[:$]/g,'')}:`);return{id:'kbr',title:sa.title+' + '+sb.title,artist:(En()?'Key bridge: ':'גשר בין סולמות: ')+o.t,key:sa.key||kNm(A),bpm:sa.bpm||90,style:sa.style||'ballad',meter:mOf(sa),x:1,text:tag(sa)+(mid.length?`\n${br}:\n${bars(mid)}`:'')+'\n'+tag(sb)}}
 const i0=tok(o.c[0][0],A),i1=tok(o.c[o.c.length-1][0],B);return{id:'kbr',title:kNm(A)+' → '+kNm(B),artist:(En()?'Key bridge: ':'גשר בין סולמות: ')+o.t,key:(isFlat(A.r,A.mi)?FL:SH)[A.r]+(A.mi?'m':''),bpm:90,style:'ballad',meter:'4/4',x:1,text:`${kNm(A)}:\n${bars([i0,i0,i0,i0])}\n${br}:\n${bars(mid.length?mid:[i0])}\n${kNm(B)}:\n${bars([i1,i1,i1,i1])}`}}
const setSong=(side,id)=>{S['s'+side]=id;const s=sFind(id);if(s){const K=keyOf(s.key||'C');S[side]={r:md(K.r),mi:!!K.min}}fill();draw()};
kg('kbA').onchange=e=>{S.a=kp(e.target.value);S.sa='';fill();draw()};kg('kbB').onchange=e=>{S.b=kp(e.target.value);S.sb='';fill();draw()};
kg('kbSa').onchange=e=>setSong('a',e.target.value);kg('kbSb').onchange=e=>setSong('b',e.target.value);
kg('kbW').onclick=()=>{[S.a,S.b]=[S.b,S.a];[S.sa,S.sb]=[S.sb,S.sa];fill();draw()};
kg('kbL').onclick=e=>{const b=e.target.closest('[data-ko]');if(!b)return;S.o=b.dataset.ko;document.querySelectorAll('#kbL [data-ko]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.ko===S.o));hear()};
kg('kbP').onclick=hear;
kg('kbG').onclick=()=>{const t=song();if(!t)return;stopA();TMP.kbr=t;delete set.kbr;P.list=null;go('kbr','b');setTimeout(()=>{if(!P.on)play()},80)};
kg('kbN').onclick=()=>{const t=song();if(!t)return;stopA();toNote({...t,title:t.title,artist:t.artist})};
addEventListener('hashchange',()=>{if(location.hash==='#lab'){fill();draw()}else stopA()});
try{const k=P.song&&P.song.key?keyOf(P.song.key):null;if(k){S.a={r:md(k.r),mi:!!k.min};S.b={r:md(k.r+7),mi:!!k.min}}}catch{}
fill();draw();
window.MSkb={opts:(a,b)=>opts(kp(a),kp(b)).map(o=>({id:o.id,c:o.c.map(([c],i)=>cNm(c,i?kp(b):kp(a)))})),st:()=>({...S,on:P.on,id:P.song.id}),song:()=>song()};
})();
const XC=['C','D','E','F','G','A','Am','Dm','Em','Bm','F#m','Bb'];$('#xA').innerHTML=$('#xB').innerHTML=XC.map(c=>`<option>${c}</option>`).join('');$('#xA').value='G';$('#xB').value='C';let xe=0,xn=0,xi=0;const xk=()=>'tr.'+[$('#xA').value,$('#xB').value].sort().join('-'),xs=()=>{$('#xT').textContent='השיא שלך לזוג הזה: '+load(xk(),0)};xs();$('#xA').onchange=$('#xB').onchange=xs;
const xh=()=>{xn++;$('#xN').textContent=xn};$('#xG').onclick=()=>{if(xi)return xh();audio();xn=0;$('#xN').textContent=0;xe=Date.now()+60000;$('#xG').textContent='מעבר נקי!';xi=setInterval(()=>{const l=Math.ceil((xe-Date.now())/1000);if(l<=0){clearInterval(xi);xi=0;$('#xG').textContent='התחל דקה';const o=load(xk(),0);if(xn>o)save(xk(),xn);xs();toast(xn>o?`שיא חדש: ${xn} מעברים`:`${xn} מעברים בדקה`)}else $('#xT').textContent=`נשארו ${l} שניות`},200)};
/* ---------- practice: loop over several lines, and the song's own chord changes in the trainer ---------- */
const rMk=v=>{P.mk=v;$('#song').classList.toggle('mk',v!=null)};
function rangeLoop(){if(P.mode==='c'){toast('לולאה עובדת במצבי הנגינה');return}
 if(P.mk!=null){rMk(null);ui();return}if(P.loop&&P.lr){P.loop=null;P.lr=false;ui();paint();return}
 rMk(lineAt(beat()));ui();toast('הקש על השורה שבה הלולאה תיגמר')}
$('#sheet').addEventListener('click',e=>{if(P.mk==null||P.mode==='c'||syn)return;const l=e.target.closest('.ln');if(!l)return;e.stopImmediatePropagation();e.preventDefault();
 const a=Math.min(P.mk,+l.dataset.l),z=Math.max(P.mk,+l.dataset.l),A=P.b.lines[a],Z=P.b.lines[z];rMk(null);if(!A||!Z)return;
 P.loop=[A.t0,Z.t1];P.lr=true;P.loopSec=false;P.wait=false;seek(A.t0);ui();paint();const n=z-a+1;toast(n===1?'לולאה על שורה אחת':'לולאה על '+n+' שורות')},true);
const songPairs=()=>{const C={},B=P.b.bars;for(let i=1;i<B.length;i++){const a=B[i-1].name,b=B[i].name;if(!a||!b||a===b)continue;const k=[a,b].sort().join(' ');C[k]=(C[k]||0)+1}return Object.entries(C).sort((x,y)=>y[1]-x[1]).slice(0,4).map(([k])=>k.split(' '))};
const xOpt=c=>{for(const id of['#xA','#xB']){const S=$(id);if(![...S.options].some(o=>o.value===c))S.add(new Option(c,c))}};
const xPick=(a,b)=>{xOpt(a);xOpt(b);$('#xA').value=a;$('#xB').value=b;xs()};
function xSong(){const X=$('#xS');if(!X)return;const L=P.b&&P.b.bars&&P.b.bars.length?songPairs():[];
 X.innerHTML=L.length?`<p class="small" style="margin:8px 0 6px">המעברים בשיר <bdi>${esc(P.song.title)}</bdi>:</p><div class="chips">${L.map(([a,b])=>`<button class="btn" data-xp="${esc(a)}|${esc(b)}"><bdi class="ltr">${esc(a)} ↔ ${esc(b)}</bdi></button>`).join('')}</div>`:''}
$('#xS').onclick=e=>{const b=e.target.closest('[data-xp]');if(!b||xi)return;const[a,c]=b.dataset.xp.split('|');xPick(a,c)};
function practicePairs(){const L=songPairs();if(!L.length){toast('אין בשיר הזה מעברים בין אקורדים');return}if(P.on)pause();xSong();xPick(L[0][0],L[0][1]);location.hash='tools';setTimeout(()=>{const b=$('#xBox');if(b){b.scrollIntoView({block:'center'});$('#xG').focus()}},60)}
addEventListener('hashchange',()=>{if(location.hash==='#tools')xSong();else if(mt)mStop()});if(location.hash==='#tools')xSong();
let ea=null,es=0;const EQ=[['','מז׳ור'],['m','מינור'],['7','ספטאקורד'],['maj7','מז׳ור 7']];$('#eA').innerHTML=EQ.map(([k,n])=>`<button class="btn" data-q="${k}">${n}</button>`).join('');const epl=()=>{audio();strum(ea)};$('#eP1').onclick=()=>{if(!ea)ea={r:Math.floor(Math.random()*12),q:EQ[Math.floor(Math.random()*4)][0],b:null};epl();$('#eP1').textContent='השמע שוב'};
$('#eA').onclick=e=>{if(!('q'in e.target.dataset))return;if(!ea){$('#eR').textContent='השמע קודם אקורד.';return}const ok=e.target.dataset.q===ea.q;es=ok?es+1:0;$('#eR').textContent=(ok?'נכון! ':'זה היה '+EQ.find(x=>x[0]===ea.q)[1]+'. ')+'רצף נוכחי: '+es;ea=null;$('#eP1').textContent='השמע אקורד'};

/* ---------- own file ---------- */
let fg,url,ab=[null,null];const A=$('#fA');$('#fC').style.display='none';
$('#fI').onchange=e=>{const f=e.target.files[0];if(f)fLoad(f)};function fLoad(f,lb){if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(f);A.src=url;A.preservesPitch=true;A.playbackRate=$('#fS').value/100;ab=[null,null];$('#fN').textContent=lb||f.name;$('#fC').hidden=false;$('#fC').style.display='grid';fNew(f)}
A.onerror=()=>{if(url)$('#fN').textContent='הדפדפן לא הצליח לפתוח את הקובץ. נסה MP3 או WAV.'};A.onloadedmetadata=()=>A.playbackRate=$('#fS').value/100;
$('#fS').oninput=e=>{A.playbackRate=e.target.value/100;$('#fO').textContent=e.target.value+'%'};
$('#fV').onclick=e=>{audio();if(!fg){const s=ac.createMediaElementSource(A),dry=ac.createGain(),wet=ac.createGain(),sp=ac.createChannelSplitter(2),l=ac.createGain(),r=ac.createGain(),lo=ac.createBiquadFilter();r.gain.value=-1;lo.type='lowpass';lo.frequency.value=150;s.connect(dry).connect(ac.destination);s.connect(sp);sp.connect(l,0);sp.connect(r,1);l.connect(wet);r.connect(wet);s.connect(lo).connect(wet);wet.connect(ac.destination);wet.gain.value=0;fg={dry,wet}}const on=e.target.getAttribute('aria-pressed')!=='true';e.target.setAttribute('aria-pressed',on);fg.dry.gain.value=on?0:1;fg.wet.gain.value=on?1:0};
$('#fa').onclick=()=>{ab[0]=A.currentTime;toast('התחלת הלולאה סומנה')};$('#fb').onclick=()=>{if(ab[0]==null||A.currentTime<=ab[0])return toast('סמן קודם התחלה מוקדמת יותר');ab[1]=A.currentTime;A.currentTime=ab[0]};$('#fx').onclick=()=>{ab=[null,null];toast('הלולאה נוקתה')};A.ontimeupdate=()=>{if(ab[1]!=null&&A.currentTime>=ab[1])A.currentTime=ab[0]};
/* ---------- chord detection from the user's own file (runs on the device, cx.js) ---------- */
let fF=null,fM=null,fRes=null,fRun=0,fFor=null,fCur=-2,fT=0;
const fEn=()=>document.body.classList.contains('en');
function fHint(){const h=$('#fFor');h.hidden=!fFor;h.innerHTML=fFor?`<span>יישמר בשם</span> <bdi>${esc(fFor.title)}</bdi>`:''}
function fNew(f){fF=f;fM=null;fRes=null;fCur=-2;fT=0;$('#fR').hidden=true;$('#fDs').textContent='';$('#fD').disabled=false;$('#fD').textContent='זהה אקורדים';fHint()}
const fBtns=on=>{for(const i of['#fD','#fH','#fW','#fSv'])$(i).disabled=!on;if(on){$('#fH').disabled=fT<0;$('#fW').disabled=fT>0}};
async function fDetect(){if(fRun||!fF)return;if(A.duration>720){toast('הקובץ ארוך מדי לזיהוי. אפשר עד 12 דקות');return}fRun=1;fBtns(0);const S=$('#fDs');
 try{if(!fM){S.textContent='קורא את הקובץ…';const b=await decode(fF),n=b.length,c=b.numberOfChannels,m=new Float32Array(n);for(let k=0;k<c;k++){const d=b.getChannelData(k);for(let i=0;i<n;i++)m[i]+=d[i]/c}fM={x:m,sr:b.sampleRate}}
  const say=p=>{S.textContent='מזהה אקורדים… '+Math.round(p*100)+'%'};say(0);
  const r=await chordx(fM.x,fM.sr,say,{tempo:fT<0?'half':fT>0?'double':''});
  if(!r.bars.length){fRes=null;$('#fR').hidden=true;S.textContent='לא נמצאו אקורדים בקובץ הזה.'}else{fRes=r;S.textContent='';fShow()}
 }catch(e){fRes=null;$('#fR').hidden=true;S.textContent='הדפדפן לא הצליח לקרוא את הקובץ. נסה MP3 או WAV.'}
 fRun=0;fBtns(1);$('#fD').textContent=fRes?'זהה שוב':'זהה אקורדים'}
function fShow(){const r=fRes,B=r.bars,E=[];B.forEach((b,i)=>{const L=(B[i+1]?.t??b.t+240/r.bpm)-b.t;b.c.forEach((c,k)=>E.push({t:b.t+k*L/b.c.length,c,i}))});r.ev=E;
 $('#fR').hidden=false;$('#fMeta').textContent=`סולם ${r.key} · ${r.bpm} BPM · ${B.length} תיבות`;
 $('#fBars').innerHTML=B.map((b,i)=>`<button data-fb="${i}">${b.c.map(esc).join(' ')}</button>`).join('');fCur=-2;fTick(1)}
function fTick(force){if(!fRes)return;const E=fRes.ev,t=A.currentTime||0;let k=E.length-1;while(k>=0&&E[k].t>t+.03)k--;if(k===fCur&&!force)return;fCur=k;
 const cur=E[k],nx=E.slice(k+1).find(e=>!cur||e.c!==cur.c),p=cur&&parse(cur.c);
 $('#fNow').textContent=cur?cur.c:'–';$('#fNx').textContent=nx?nx.c:'–';$('#fDg').innerHTML=p?dg(p):'';
 $$('#fBars button.on').forEach(b=>b.classList.remove('on'));const bt=cur&&$(`#fBars [data-fb="${cur.i}"]`);
 if(bt){bt.classList.add('on');const W=$('#fBars'),y=bt.offsetTop-W.clientHeight/3;if(Math.abs(W.scrollTop-y)>30)W.scrollTop=Math.max(0,y)}}
const fLoop=()=>{fTick();if(!A.paused&&!$('#file').hidden)requestAnimationFrame(fLoop)};A.addEventListener('play',fLoop);A.addEventListener('seeked',()=>fTick(1));
$('#fD').onclick=fDetect;$('#fH').onclick=()=>{if(fT>-1){fT--;fDetect()}};$('#fW').onclick=()=>{if(fT<1){fT++;fDetect()}};
$('#fBars').onclick=e=>{const b=e.target.closest('[data-fb]');if(!b||!fRes)return;A.currentTime=fRes.bars[+b.dataset.fb].t;fTick(1)};
$('#fSv').onclick=async()=>{if(!fRes||!fF||fRun)return;const r=fRes,f=fF,n={id:'n'+Date.now().toString(36),title:fFor?.title||f.name.replace(/\.[^.]+$/,'')||(fEn()?'Song from a file':'שיר מקובץ'),artist:fFor?.artist||'',key:r.key,bpm:Math.max(40,Math.min(220,r.bpm)),style:'pop',meter:'4/4',x:1,text:r.text.replace(/^חלק (\d+):$/gm,(m,a)=>(fEn()?'Part ':'חלק ')+a+':')};
 notes.unshift(n);cur=n.id;keepN();RC[n.id]={name:f.name,on:1,a:r.anchors.map(([t,l])=>[+t.toFixed(2),l])};save('rec',RC);MEM[n.id]=f;let ok=1;try{await recPutBuf(n.id,f)}catch{ok=0}
 fFor=null;fHint();if(!A.paused)A.pause();P.list=null;go(n.id,'b');toast(ok?'השיר נשמר במחברת ומתנגן עם ההקלטה שלך':'השיר נשמר במחברת. ההקלטה תתנגן עד שתסגור את הדף')};
/* ---------- sketch recorder: play and sing an idea, then the site suggests chords, key and tempo (cx.js). Stays on the device. ---------- */
let skR=null;const SKMAX=300;$('#skL').innerHTML='<i></i>'.repeat(40);
const skSay=t=>{$('#skH').textContent=t};
const skClock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function skUi(){const on=!!skR&&!skR.end,B=$('#skB');$('#skBox').classList.toggle('on',on);B.setAttribute('aria-pressed',on);B.textContent=on?'עצור והצע אקורדים':'התחל להקליט';B.disabled=!!skR&&skR.end;$('#skT').hidden=!on;if(!on)$$('#skL i').forEach(i=>i.style.setProperty('--v',0))}
function skMeter(){if(!skR||skR.end)return;const a=skR.an,d=skR.buf;a.getFloatTimeDomainData(d);let q=0;for(let i=0;i<d.length;i++)q+=d[i]*d[i];const v=Math.min(1,Math.sqrt(q/d.length)*5);skR.lv.push(v);skR.lv.shift();const I=$$('#skL i');for(let k=0;k<I.length;k++)I[k].style.setProperty('--v',skR.lv[k].toFixed(3));const t=(Date.now()-skR.t0)/1000;$('#skT').textContent=skClock(t);if(t>=SKMAX){skStop();return}skR.raf=requestAnimationFrame(skMeter)}
async function skStart(){if(skR){if(!skR.end)skStop();return}if(fRun)return;
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.MediaRecorder){skSay('ההקלטה לא זמינה בדפדפן הזה. אפשר להקליט באפליקציית ההקלטות של הטלפון ולבחור את הקובץ כאן.');return}
 let st;try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){skSay(e&&e.name==='NotFoundError'?'לא נמצא מיקרופון במכשיר':'אין גישה למיקרופון כאן. אפשר לאשר גישה בהגדרות הדפדפן');return}
 if(P.on)pause();if(!A.paused)A.pause();audio();
 const mt=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';
 let mr;try{mr=new MediaRecorder(st,mt?{mimeType:mt}:undefined)}catch{try{mr=new MediaRecorder(st)}catch{st.getTracks().forEach(t=>t.stop());skSay('ההקלטה לא זמינה בדפדפן הזה. אפשר להקליט באפליקציית ההקלטות של הטלפון ולבחור את הקובץ כאן.');return}}
 const ch=[],src=ac.createMediaStreamSource(st),an=ac.createAnalyser();an.fftSize=1024;src.connect(an);
 skR={st,mr,an,src,ch,t0:Date.now(),lv:new Array(40).fill(0),buf:new Float32Array(1024),raf:0,end:0};
 mr.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};mr.onstop=()=>skDone(new Blob(ch,{type:mr.mimeType||mt||'audio/webm'}));
 mr.start(1000);skSay('מקליט. נגן ושיר, ולחץ שוב כשסיימת.');skUi();skMeter()}
function skStop(){if(!skR||skR.end)return;skR.end=Date.now();cancelAnimationFrame(skR.raf);try{skR.src.disconnect()}catch{}skR.st.getTracks().forEach(t=>t.stop());skUi();skSay('מכין את ההקלטה…');try{skR.mr.state!=='inactive'?skR.mr.stop():skDone(new Blob(skR.ch))}catch{skDone(new Blob(skR.ch))}}
const skWav=(x,sr)=>{const n=x.length,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);for(let i=0;i<n;i++){const q=Math.max(-1,Math.min(1,x[i]));v.setInt16(44+i*2,q<0?q*32768:q*32767,true)}return b};
async function skDone(blob){const len=(skR.end-skR.t0)/1000;skR.end=skR.end||Date.now();
 try{if(len<4||!blob.size)throw 'short';
  const b=await decode(blob),c=b.numberOfChannels,R=22050,f=b.sampleRate/R,n=Math.floor(b.length/f),m=new Float32Array(n),C=[];for(let k=0;k<c;k++)C.push(b.getChannelData(k));
  let pk=1e-6;for(let i=0;i<n;i++){const p=i*f,j=Math.floor(p),u=p-j;let s=0;for(const d of C)s+=(d[j]*(1-u)+(d[j+1]??d[j])*u);s/=c;m[i]=s;const a=Math.abs(s);if(a>pk)pk=a}
  const g=Math.min(8,.9/pk);for(let i=0;i<n;i++)m[i]*=g;
  const d=new Date(),nm=(fEn()?'Sketch ':'סקיצה ')+d.getDate()+'.'+(d.getMonth()+1)+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
  const file=new File([skWav(m,R)],nm+'.wav',{type:'audio/wav'});skR=null;skUi();fLoad(file,nm);fM={x:m,sr:R};
  skSay('הסקיצה הוקלטה. מזהה אקורדים, ואחר כך אפשר לשמור אותה במחברת.');
  await fDetect();skSay(fRes?'הסקיצה מוכנה: בדוק את האקורדים ולחץ ״שמור כשיר ונגן מסונכרן״ כדי לשמור אותה במחברת.':'לא נמצאו אקורדים בהקלטה. נסה לפרוט אקורדים מלאים, קרוב למיקרופון.')
 }catch(e){skR=null;skUi();skSay(e==='short'?'ההקלטה קצרה מדי. נסה שוב, לפחות כמה שניות.':'הדפדפן לא הצליח לקרוא את ההקלטה. אפשר להקליט באפליקציית ההקלטות של הטלפון ולבחור את הקובץ כאן.')}}
$('#skB').onclick=skStart;addEventListener('hashchange',()=>{if(skR&&!skR.end&&location.hash!=='#file')skStop()});


$('#pls').innerHTML=[['חינם','0 ₪',['שלושה שירים לעיבוד בחודש','השתקת כלי אחד','מחברת עד 20 שירים']],['‏נגן','24.90 ₪ לחודש',['40 שירים לעיבוד בחודש','מיקסר מלא, תווים וטאבים','מחברת ללא הגבלה','199 ₪ בתשלום שנתי']],['במה','44.90 ₪ לחודש',['100 שירים לעיבוד בחודש','מצב במה, דוושה ועבודה בלי אינטרנט','רשימות משותפות ללהקה','349 ₪ בתשלום שנתי']],['מורה','89.90 ₪ לחודש',['כל מה שבמסלול במה','עד 20 תלמידים','שיעורי בית ומעקב']]].map(([n,p,l])=>`<div class="box"><h3>${n}</h3><div class="price">${p}</div><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul></div>`).join('');

/* ---------- profile, first visit, continue ---------- */
const INS=[['guitar','גיטרה'],['ukulele','אוקולילי'],['piano','פסנתר'],['bass','בס'],['drums','תופים'],['vocals','שירה'],['other','כלי אחר']],LVL=['מתחיל','בינוני','מתקדם'];
const applyInst=()=>{for(const[x]of STEMS){mix[x].s=false;mix[x].m=x===(PF.inst==='ukulele'?'guitar':PF.inst)}const d={piano:'piano',guitar:'guitar',ukulele:'uke'}[PF.inst];if(d){dInst=d;save('dInst',d)}mixed()};
const applyLevel=()=>{const v=PF.level==='מתחיל'?2:3;if(P.lv!==v)setLv(v,1)};
function setLv(v,q){if(![1,2,3,4].includes(v))return;P.lv=v;P.easy=v<3;save('lv',v);rebuild();if(!q)toast('סולם הקושי: '+LVN[v])}
function lvUi(){const B=$('#bE');if(B)B.setAttribute('aria-pressed',P.lv<3);for(const g of $$('.lvg')){for(const b of $$('[data-lv]',g)){const i=+b.dataset.lv;b.setAttribute('aria-pressed',i===P.lv);b.classList.toggle('lit',i<=P.lv)}$('.lvn',g).textContent=LVN[P.lv]}}
document.addEventListener('click',e=>{const b=e.target.closest('.lvg [data-lv]');if(b)setLv(+b.dataset.lv)});
function onboard(){const o=$('#ob');o.innerHTML=`<div class="box" role="dialog" aria-modal="true" aria-labelledby="obT"><p class="small"><span class="ltr wm">Music <i>in</i> Style</span></p><h2 id="obT" style="font-size:clamp(30px,5vw,44px);font-weight:700">על מה אתה מנגן?</h2><p>הכלי שתבחר יושתק בפלייבק, והלהקה תנגן איתך.</p><div class="pick">${INS.map(([k,n])=>`<button class="btn" data-oi="${k}" aria-pressed="${PF.inst===k}">${n}</button>`).join('')}</div><h3>באיזו רמה?</h3><div class="pick">${LVL.map(l=>`<button class="btn" data-ol="${l}" aria-pressed="${PF.level===l}">${l}</button>`).join('')}</div><p class="small">במתחיל יוצגו אקורדים פשוטים. אפשר לשנות הכול בפרופיל.</p><div class="row"><button class="btn gold" id="obGo">בוא ננגן</button><button class="btn" id="obSkip">אחר כך</button></div></div>`;o.hidden=false;$('#obGo').focus();
 o.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.oi){PF.inst=b.dataset.oi;$$('[data-oi]',o).forEach(x=>x.setAttribute('aria-pressed',x===b))}else if(b.dataset.ol){PF.level=b.dataset.ol;$$('[data-ol]',o).forEach(x=>x.setAttribute('aria-pressed',x===b))}else if(b.id==='obGo'||b.id==='obSkip'){savePf();applyInst();applyLevel();o.hidden=true;if(b.id==='obGo'){P.list=null;location.hash='song-b-'+DEMO[0].id;setTimeout(()=>{if(!P.on)play()},80)}}}}
const PDM=[['song','שורות, ושיר הבא ברשימה'],['line','שורה אחרי שורה'],['play','נגן ועצור']],PDH={song:'קדימה ואחורה עוברים שורה. כשמנגנים מתוך רשימה, קדימה עובר לשיר הבא.',line:'קדימה ואחורה עוברים שורה גם ברשימה. בשורה האחרונה של השיר, קדימה עובר לשיר הבא ברשימה.',play:'קדימה מנגן ועוצר. אחורה חוזר שורה.'};
const pdN=k=>({' ':'Space',ArrowDown:'↓',ArrowUp:'↑',ArrowLeft:'←',ArrowRight:'→'})[k]||(k.length===1?k.toUpperCase():k);
let pdLrn=0,pdF='';const pdSay=t=>{const T=$('#pdT');if(T)T.textContent=t};
function pdStart(){pdLrn=1;pdF='';const B=$('#pdL');if(B)B.setAttribute('aria-pressed','true');pdSay('לחץ על הדוושה של קדימה')}
function pdEnd(msg){pdLrn=0;const B=$('#pdL');if(B)B.setAttribute('aria-pressed','false');if(msg)pdSay(msg)}
addEventListener('keydown',e=>{if(!pdLrn){if($('#profile').hidden||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const d=pdDir(e);if(d){e.preventDefault();pdSay(d>0?'הדוושה עובדת: קדימה':'הדוושה עובדת: אחורה')}return}
 if(/^(Shift|Control|Alt|Meta|CapsLock|Tab|Unidentified|Dead|Process)$/.test(e.key))return;e.preventDefault();e.stopPropagation();if(e.repeat)return;
 if(e.key==='Escape'){pdEnd('הלימוד בוטל');return}
 if(!pdF){pdF=e.key;pdSay('עכשיו לחץ על הדוושה של אחורה');return}
 if(e.key===pdF){pdSay('זה אותו מקש. לחץ על הדוושה השנייה');return}
 PF.pk={f:pdF,b:e.key};savePf();pdEnd();prf();pdSay('הדוושה נשמרה');toast('הדוושה נשמרה')},true);
addEventListener('hashchange',()=>{if(pdLrn)pdEnd()});
function prf(){$('#prf').innerHTML=`<div class="box"><h3>הכלי שלי</h3><div class="pick">${INS.map(([k,n])=>`<button class="btn" data-pi="${k}" aria-pressed="${PF.inst===k}">${n}</button>`).join('')}</div><p class="small">הכלי שבחרת מושתק במיקסר, והלהקה מנגנת את כל השאר. באוקולילי מושתקת הגיטרה, והאקורדים מוצגים לאוקולילי.</p><h3>רמה</h3><div class="pick">${LVL.map(l=>`<button class="btn" data-pl="${l}" aria-pressed="${PF.level===l}">${l}</button>`).join('')}</div><p class="small">במתחיל האקורדים מוצגים בגרסה פשוטה.</p></div>
<div class="box"><h3>תצוגה ונגינה</h3><label>גודל הטקסט בשירים: <output id="pzO">${Math.round(zoom*100)}%</output><input id="pz" aria-label="גודל הטקסט בשירים" type="range" min=".7" max="2" step=".1" value="${zoom}" style="width:100%"></label><p class="small" style="margin:-4px 0 8px">אפשר גם לצבוט את השיר בשתי אצבעות, או Ctrl וגלגלת במחשב.</p><label>תיקון השהיה לאוזניות Bluetooth: <output id="plO">${PF.lat} אלפיות שנייה</output><input id="pl" aria-label="תיקון השהיה לאוזניות Bluetooth" type="range" min="0" max="400" step="10" value="${PF.lat}" style="width:100%"></label>${lcHtml()}<div class="pick"><button class="btn" data-pt="count" aria-pressed="${PF.count}" title="ספירה לפני שהשיר מתחיל. גם בשיר המקורי: כשממשיכים מאמצע השיר, הספירה בקצב של ההקלטה, וההקלטה נכנסת על הפעמה">ספירה לפני נגינה</button><button class="btn" data-pt="wake" aria-pressed="${PF.wake}">המסך לא נכבה בזמן נגינה</button><button class="btn" data-pt="lefty" aria-pressed="${PF.lefty}">דיאגרמות ליד שמאל</button><button class="btn" data-pt="hc" aria-pressed="${hcOn()}">ניגודיות גבוהה ואותיות עבות</button></div><p class="small">ניגודיות גבוהה: טקסט לבן ועבה יותר, מסגרות ברורות וסימון חזק של מה שנבחר. נוח לראייה חלשה ולבמה באור חזק. אם במכשיר מופעלת הגברת ניגודיות, זה נדלק לבד.</p><h3>שמות האקורדים</h3><div class="pick" role="group" aria-label="שמות האקורדים">${CLS.map(([k,n])=>`<button class="btn" data-pc="${k}" aria-pressed="${(PF.cl||'abc')===k}">${n}</button>`).join('')}</div><p class="small" id="pcEx"><span>לדוגמה: </span><bdi class="ltr" dir="ltr">${['Am','F','C','G7','Bb','B7','F#m'].map(chN).join(' ')}</bdi></p><p class="small">רק התצוגה בשיר ובהדפסה משתנה. בשיטה הגרמנית, הנפוצה גם בקרב נגנים מברית המועצות לשעבר, H הוא סי ו-B הוא סי במול. בשיטת דו רה מי: Do Re Mi Fa Sol La Si.</p><button class="btn" id="pOb">לבחור מחדש כלי ורמה</button></div>
<div class="box" id="pdBox"><h3>דוושת דפדוף</h3><p class="small">דוושת Bluetooth מתחברת לטלפון או למחשב כמו מקלדת. בחר מה היא עושה בתוך שיר:</p><div class="pick" role="group" aria-label="מה הדוושה עושה">${PDM.map(([k,n])=>`<button class="btn" data-pm="${k}" aria-pressed="${(PF.pm||'song')===k}">${n}</button>`).join('')}</div><p class="small" id="pdH">${PDH[PF.pm||'song']}</p><p class="small pdK" style="display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center"><span>קדימה:</span> <kbd style="border:1px solid #3a3a42;border-radius:6px;padding:2px 10px;font-size:15px;color:var(--ink)">${pdN(PF.pk?.f||'PageDown')}</kbd> <span>אחורה:</span> <kbd style="border:1px solid #3a3a42;border-radius:6px;padding:2px 10px;font-size:15px;color:var(--ink)">${pdN(PF.pk?.b||'PageUp')}</kbd></p><div class="row"><button class="btn" id="pdL">למד את הדוושה</button>${PF.pk?'<button class="btn" id="pdX">חזרה למקשים הרגילים</button>':''}</div><p class="small" id="pdT" role="status" aria-live="polite">${PF.pk?'':'רוב הדוושות שולחות PageDown ו-PageUp. אם שלך שולחת מקשים אחרים, לחץ על "למד את הדוושה".'}</p></div>
<div class="box"><h3>סנכרון בין מכשירים</h3><p class="sy" data-s="${sy.s}"><i></i><span>${syHead()}</span></p><p>${syText()}</p></div>
<div class="box"><h3>הנתונים שלי</h3><p>${sy.s==='on'?'הנתונים שמורים גם במכשיר הזה וגם בחשבון Claude שלך.':'המחברת, הרשימות וההגדרות שמורים בדפדפן הזה.'} כדאי לייצא שירים חשובים מהמחברת כקובץ ChordPro.</p><h3>גיבוי לקובץ</h3><p class="small">המחברת, הרשימות, השירים האהובים, ההגדרות ויומן התרגול בקובץ אחד, כדי לעבור למכשיר אחר או לשמור עותק בצד. ההקלטות לא נכללות, ושומרים אותן בנפרד.</p><div class="row"><button class="btn" id="pBk">שמור גיבוי לקובץ</button><button class="btn" id="pRs">שחזר מגיבוי</button><input id="pRsF" type="file" accept=".json,application/json" hidden tabindex="-1" aria-hidden="true"></div>${bkP?`<div class="bkP" role="alert" style="border:1px solid var(--ch);border-radius:12px;padding:12px 14px;margin:10px 0"><p style="margin:0 0 8px"><span>תאריך הגיבוי:</span> <bdi>${esc(bkP.d)}</bdi><br><span>פריטים בקובץ:</span> <bdi>${bkP.n}</bdi></p><p class="small" style="margin:0 0 10px">השחזור מחליף את הנתונים במכשיר הזה בנתונים שבקובץ, ואז הדף נטען מחדש. כדאי לשמור קודם גיבוי של המצב הנוכחי.</p><div class="row"><button class="btn gold" id="pRsGo">שחזר עכשיו</button><button class="btn" id="pRsX">ביטול</button></div></div>`:''}<button class="btn" id="pDel" style="color:#ffb09c;border-color:#ffb09c">מחק את כל הנתונים במכשיר</button></div>
<div class="box" id="offBox"><h3>עבודה בלי אינטרנט</h3><p class="small">לאולם בלי קליטה, לטיסה או למרתף של חזרות: האתר נשמר במכשיר אחרי הכניסה הראשונה, וכשאין חיבור הוא נפתח מהעותק השמור. השירים, המחברת, הרשימות, הנגן והכלים עובדים כרגיל. הפרדת השיר המקורי לכלים, הסנכרון בין מכשירים והקישורים ליוטיוב צריכים חיבור.</p><p class="sy" id="offS" data-s="off" role="status" aria-live="polite"><i></i><span>בודק…</span></p><p class="small" id="offN" hidden><span>צלילי הכלים השמורים במכשיר:</span> <bdi id="offC" class="ltr"></bdi></p><div class="exP" id="offP" hidden><i></i></div><div class="row"><button class="btn" id="offGo" type="button" hidden>שמור הכול לפני הופעה</button></div><p class="small" id="offH" hidden>כ-2 מגה-בייט, פעם אחת. אחר כך כדאי לפתוח שיר אחד בלי אינטרנט כדי לוודא שהכול עובד.</p></div><div class="box"><h3>קטלוג שירים בעל רישיון</h3><p class="small">${IMP.length?`יובאו ${IMP.length} שירים לקטלוג.`:'אפשר לייבא קטלוג שירים שיש עליו רישיון, כקובץ JSON. לכל שיר: שם, אמן, סולם, קצב, סגנון וטקסט עם אקורדים בסוגריים מרובעים.'}</p><div class="row"><label class="btn" style="display:inline-flex;align-items:center;color:var(--ink)">ייבוא קטלוג JSON<input id="pCat" type="file" accept=".json,application/json" hidden></label>${IMP.length?'<button class="btn" id="pCatX">הסר את הקטלוג המיובא</button>':''}</div></div><div class="box"><h3>הכלים המוקלטים</h3><p class="small">הצלילים של הפלייבק לקוחים מ־MuseScore General ו־FluidR3, באדיבות Frank Wen, Michael Cowgill ו־S. Christian Collins, ברישיון MIT.</p><p><a href="snd/LICENSE.md" target="_blank" rel="noopener" style="color:var(--ch)">פרטי הרישיון</a></p></div>`}
$('#prf').onclick=e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;if(D.pi){PF.inst=D.pi;savePf();applyInst()}else if(D.pl){PF.level=D.pl;savePf();applyLevel()}else if(D.pt==='hc'){PF.hc=!hcOn();savePf();hcApply();prf();$('#prf [data-pt="hc"]')?.focus();toast(PF.hc?'ניגודיות גבוהה פועלת':'ניגודיות רגילה')}else if(D.pt){PF[D.pt]=!PF[D.pt];savePf();ui()}else if(D.pc){PF.cl=D.pc==='abc'?undefined:D.pc;savePf();last={};toast(D.pc==='h'?'שמות האקורדים בשיטה הגרמנית: H ו-B':D.pc==='do'?'שמות האקורדים בדו רה מי':'שמות האקורדים באותיות A B C')}else if(D.pm){PF.pm=D.pm==='song'?undefined:D.pm;savePf()}else if(b.id&&/^lc[A-Z]/.test(b.id)){lcBtn(b.id);return}else if(b.id==='pdL'){pdStart();return}else if(b.id==='pdX'){delete PF.pk;savePf();toast('הדוושה חזרה למקשים הרגילים')}else if(b.id==='pOb')return onboard();else if(b.id==='pCatX'){IMP=[];save('cat',IMP);toast('הקטלוג המיובא הוסר')}else if(b.id==='pBk'){bkSave();return}else if(b.id==='pRs'){$('#pRsF').click();return}else if(b.id==='pRsX'){bkP=null}else if(b.id==='pRsGo'){bkRun();return}else if(b.id==='pDel'){if(D.sure){(async()=>{await syWipe();try{indexedDB.deleteDatabase('hk-rec')}catch{}try{Object.keys(localStorage).filter(k=>k.startsWith('hk.')).forEach(k=>localStorage.removeItem(k))}catch{}location.hash='';location.reload()})();return}D.sure='1';b.textContent='לחץ שוב כדי למחוק הכול';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='מחק את כל הנתונים במכשיר'}},4000);return}prf()};
$('#prf').oninput=e=>{const t=e.target;if(t.id==='pz'){zoom=+t.value;save('zoom',zoom);document.documentElement.style.setProperty('--z',zoom);$('#pzO').textContent=Math.round(zoom*100)+'%'}else if(t.id==='pl'){PF.lat=+t.value;$('#plO').textContent=PF.lat+' אלפיות שנייה';savePf()}};
/* כיול השהיה (פרופיל, "התאמה לשמיעה באוזניות Bluetooth: תיקון הפער בין הצליל לתצוגה"): the site plays 12 clicks, the player taps on each one as heard; the median gap between when a click was sent and when it was tapped is the delay. Stored in hk.prof as PF.lat, the same field the slider sets */
var lc={st:'idle',t0:0,iv:.6,n:12,taps:[],res:null,prev:null,tm:0};
const lcHtml=()=>{const r=lc.res,bt=lc.st==='run';let h='<div id="lcBox" class="lcBox">';
 if(bt)h+=`<p class="small" id="lcSt" role="status" aria-live="polite">הקש על הכפתור הגדול בכל פעם שאתה שומע קליק</p><button type="button" id="lcPad" class="lcPad" aria-describedby="lcSt">הקש עם הקליק</button><div class="lcDots" aria-hidden="true">${Array.from({length:lc.n},(_,i)=>`<i class="${i<lc.taps.length?'on':''}"></i>`).join('')}</div><div class="row"><button type="button" class="btn" id="lcStop">ביטול</button></div>`;
 else{h+=`<div class="row"><button type="button" class="btn gold" id="lcGo">כיול אוטומטי</button>${lc.prev!==null?'<button type="button" class="btn" id="lcUndo">החזר את הערך הקודם</button>':''}</div><p class="small" id="lcSt" role="status" aria-live="polite">`;
  if(r&&r.ok)h+=`ההשהיה שנמדדה: <b class="ltr">${r.ms} אלפיות שנייה</b>. הערך נשמר, והאקורדים יתקדמו בזמן עם מה שאתה שומע.`;
  else if(r&&r.few)h+='לא נקלטו מספיק הקשות. נסה שוב והקש עם כל קליק.';
  else if(r)h+='ההקשות לא היו יציבות מספיק. נסה שוב, בקצב קבוע.';
  else h+='מתחברים לאוזניות או לרמקול שמנגנים איתו, לוחצים על הכפתור ומקישים עם 12 קליקים. האתר מודד כמה זמן לוקח לצליל להגיע אליך.';
  h+='</p>'}
 return h+'</div>'};
const lcPaint=()=>{const b=$('#lcBox');if(!b)return;const f=document.activeElement&&document.activeElement.id;b.outerHTML=lcHtml();const n=f&&$('#'+f);if(n)n.focus()};
function lcBtn(id){if(id==='lcGo')lcRun();else if(id==='lcStop'){lcEnd(true)}else if(id==='lcUndo'&&lc.prev!==null){PF.lat=lc.prev;lc.prev=null;lc.res=null;savePf();prf();$('#lcGo')?.focus();toast('ההשהיה חזרה לערך הקודם')}}
function lcRun(){const a=audio();lc.taps=[];lc.res=null;lc.st='run';lc.t0=a.currentTime+1;for(let i=0;i<lc.n;i++){const t=lc.t0+i*lc.iv,x=a.createOscillator(),g=a.createGain();x.frequency.value=i%4?1180:1760;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.5,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+.06);x.connect(g);g.connect(a.destination);x.start(t);x.stop(t+.08);(lc.os||(lc.os=[])).push(x)}
 lcPaint();$('#lcPad')?.focus();clearTimeout(lc.tm);lc.tm=setTimeout(()=>lcEnd(false),(1+lc.n*lc.iv+.6)*1000)}
function lcTap(ts){if(lc.st!=='run'||!ac)return;const lag=Math.max(0,Math.min(.2,(performance.now()-ts)/1000)),t=ac.currentTime-lag,k=Math.floor((t-lc.t0+.15)/lc.iv);if(k<0||k>=lc.n)return;if(lc.taps.some(p=>p.k===k))return;lc.taps.push({k,d:t-(lc.t0+k*lc.iv)});const ds=$$('#lcBox .lcDots i');if(ds[lc.taps.length-1])ds[lc.taps.length-1].className='on';if(lc.taps.length>=lc.n){clearTimeout(lc.tm);setTimeout(()=>lcEnd(false),250)}}
function lcEnd(cancel){clearTimeout(lc.tm);(lc.os||[]).forEach(x=>{try{x.stop()}catch{}});lc.os=[];if(lc.st!=='run')return;lc.st='idle';
 if(!cancel){const v=lc.taps.filter(p=>p.k>=2).map(p=>p.d).sort((a,b)=>a-b);if(v.length<6)lc.res={few:true};else{const m=v[v.length>>1],dv=v.map(x=>Math.abs(x-m)).sort((a,b)=>a-b),mad=dv[dv.length>>1];if(mad>.05)lc.res={bad:true};else{const ms=Math.max(0,Math.min(400,Math.round(m*100)*10));lc.prev=PF.lat;PF.lat=ms;savePf();lc.res={ok:true,ms}}}}
 prf();$(lc.res&&lc.res.ok&&lc.prev!==null?'#lcUndo':'#lcGo')?.focus();if(lc.res&&lc.res.ok)toast('ההשהיה נשמרה')}
$('#prf').addEventListener('pointerdown',e=>{if(e.target.closest('#lcPad')){e.preventDefault();lcTap(e.timeStamp)}});
$('#prf').addEventListener('keydown',e=>{if(e.target.id==='lcPad'&&(e.key===' '||e.key==='Enter')){e.preventDefault();if(!e.repeat)lcTap(e.timeStamp)}else if(lc.st==='run'&&e.key==='Escape')lcEnd(true)});
window.addEventListener('hashchange',()=>{if(lc.st==='run'&&location.hash!=='#profile')lcEnd(true)});
/* backup to a file and restore (profile, "הנתונים שלי"): every hk.* key as it is stored, without recordings and sync internals. Keys are unchanged */
var bkP=null,BKX=new Set(['~ts','rec','recst','mrec']),bkKeys=()=>{const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k||!k.startsWith('hk.'))continue;const n=k.slice(3);if(!n||BKX.has(n)||n[0]==='~')continue;const v=localStorage.getItem(k);if(v!=null)o[n]=v}}catch{}return o};
function bkSave(){const data=bkKeys(),n=Object.keys(data).length;if(!n)return toast('אין עדיין נתונים לגיבוי');const now=new Date(),dt=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');const b=new Blob([JSON.stringify({app:'music-in-style',kind:'backup',v:1,at:now.toISOString(),data},null,1)],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='music-in-style-backup-'+dt+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);toast('הגיבוי נשמר כקובץ')}
async function bkRead(inp){const f=inp.files&&inp.files[0];inp.value='';if(!f)return;if(f.size>8*1024*1024){bkP=null;prf();return toast('הקובץ גדול מדי לגיבוי של Music in Style')}let j=null;try{j=JSON.parse(await f.text())}catch{}const d=j&&j.app==='music-in-style'&&j.kind==='backup'&&j.data&&typeof j.data==='object'?j.data:null;const ok={};if(d)for(const[k,v]of Object.entries(d)){if(typeof v!=='string'||!/^[a-zA-Z0-9_]{1,24}$/.test(k)||BKX.has(k))continue;try{JSON.parse(v);ok[k]=v}catch{}}const n=Object.keys(ok).length;if(!n){bkP=null;prf();return toast('הקובץ הזה אינו גיבוי של Music in Style')}let dd='';try{dd=new Date(j.at).toLocaleDateString(document.documentElement.lang==='en'?'en-GB':'he-IL')}catch{}bkP={data:ok,n,d:dd&&dd!=='Invalid Date'?dd:'?'};prf();setTimeout(()=>{const g=$('#pRsGo');if(g)g.focus()},50)}
function bkRun(){if(!bkP)return;const d=bkP.data;bkP=null;for(const[k,v]of Object.entries(d)){try{save(k,JSON.parse(v))}catch{}}toast('השחזור הושלם. הדף נטען מחדש');setTimeout(()=>{location.hash='profile';location.reload()},sy.s==='on'?2600:900)}
$('#prf').onchange=async e=>{if(e.target.id==='pRsF')return bkRead(e.target);if(e.target.id!=='pCat')return;const f=e.target.files[0];if(!f)return;let a=[];try{a=normCat(JSON.parse(await f.text()))}catch{}if(!a.length){toast('לא נמצאו שירים תקינים בקובץ');return}IMP=a;save('cat',IMP);toast(`יובאו ${a.length} שירים לקטלוג`);prf()};
function contUi(){const L=load('last',null),s=L&&find(L.id),c=$('#cont');if(!s){c.innerHTML='';return}const st=set[s.id]||{},bits=[L.beat>4?'מהשורה שבה עצרת':'מההתחלה',st.speed&&st.speed!==1?'מהירות '+Math.round(st.speed*100)+'%':'',st.tr?'סולם '+(st.tr>0?'+':'')+st.tr:''].filter(Boolean).join(', ');
 c.innerHTML=`<button class="cont" id="contB"><span class="pl" aria-hidden="true">${IC.play}</span><span style="flex:1"><span class="small">להמשיך מאיפה שהפסקת</span><b><bdi>${esc(s.title)}</bdi></b><span class="small">${bits}</span></span></button>`;
 $('#contB').onclick=()=>{P.list=null;const m=L.m==='p'?'p':'b';location.hash='song-'+m+'-'+s.id;setTimeout(()=>{const b=Math.min(L.beat||0,P.b.total-.01),ln=P.b.lines[lineAt(b)];seek(ln?ln.t0:0);if(!P.on)play()},80)}}
addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){e.preventDefault();if(!$('#home').hidden)$('#q').focus();else{location.hash='chords';setTimeout(()=>$('#q').focus(),60)}}});
$('#q').addEventListener('keydown',e=>{if(e.key==='Enter'){const a=$('#songs a.sg');if(a)location.hash=a.getAttribute('href').slice(1)}});

/* ---------- favorites, YouTube, media keys, keyboard ---------- */
let fav=load('fav',[]),yt=load('yt',{});let sxK='';/* ---------- הרפרטואר שלי: מצב לכל שיר (1 לומד, 2 כמעט מוכן, 3 מוכן להופעה), כדי לדעת מה כבר אפשר לנגן בהופעה. כפתור ליד המועדפים בדף השיר, תווית בשורת השיר וסינון "הרפרטואר שלי" בדף הבית. נשמר במפתח חדש hk.rep: {songId:{s,t}} (גם בגיבוי ובסנכרון) ---------- */var RPN=['','לומד','כמעט מוכן','מוכן להופעה'],RPA=['הוסף לרפרטואר שלי: סמן את השיר כשיר שאתה לומד','ברפרטואר: לומד. לחץ כדי לסמן כמעט מוכן','ברפרטואר: כמעט מוכן. לחץ כדי לסמן מוכן להופעה','ברפרטואר: מוכן להופעה. לחץ כדי להסיר מהרפרטואר'],RPT=['הוסר מהרפרטואר','נוסף לרפרטואר: לומד','עודכן ברפרטואר: כמעט מוכן','עודכן ברפרטואר: מוכן להופעה'],libRO=null;function rpAll(){const o=load('rep',{});return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}function rpOf(id,o){const v=(o||rpAll())[id];const n=v&&+v.s;return n>=1&&n<=3?n:0}function rpSet(id,n){const o=rpAll();if(n)o[id]={s:n,t:Date.now()};else delete o[id];const ks=Object.keys(o);if(ks.length>600)ks.sort((a,b)=>(o[a].t||0)-(o[b].t||0)).slice(0,ks.length-600).forEach(k=>delete o[k]);save('rep',o)}function RPI(n){return`<svg viewBox="0 0 24 24" aria-hidden="true" class="rpI" fill="none"><path d="M3 19h18" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" opacity=".35"/>${[0,1,2].map(i=>`<path d="M${6+i*6} 19V${14-i*4}" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"${i<n?' class="on"':' opacity=".3"'}/>`).join('')}</svg>`}/* refresh the repertoire: songs marked in "my repertoire" that were played least recently, from the practice journal (hk.prac). No new key. */
function rpLast(){const m={};let pd={};try{pd=PJ&&PJ.d||{}}catch{pd={}}for(const k of Object.keys(pd)){const s=(pd[k]||{}).s||{};for(const id in s)if(s[id]>=20&&(!m[id]||m[id]<k))m[id]=k}return m}
function rpFresh(L,o){const last=rpLast(),now=new Date(),t0=new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime(),day=864e5,R=[];
 for(const s of L){const n=rpOf(s.id,o);if(!n)continue;const k=last[s.id];let d,nv=0;if(k){const [y,mo,dd]=k.split('-').map(Number);d=Math.round((t0-new Date(y,mo-1,dd).getTime())/day)}else{nv=1;d=Math.floor((Date.now()-((o[s.id]||{}).t||Date.now()))/day)}if(d>=7)R.push({s,n,d,nv})}
 if(!R.length)return'';R.sort((a,b)=>(b.n>=2)-(a.n>=2)||b.d-a.d||b.n-a.n);const sh=R.slice(0,4);
 return`<section class="rpF" id="rpF" aria-labelledby="rpFh"><h3 id="rpFh">${lsTr('הגיע הזמן לרענן')}</h3><p class="small">${lsTr('שירים מהרפרטואר שלא ניגנת הכי הרבה זמן. כמה דקות של נגינה שומרות אותם מוכנים להופעה.')}</p><ul>${sh.map(x=>`<li><a href="#song-${P.lm}-${encodeURIComponent(x.s.id)}" data-rpf><span class="rpFt"><bdi>${esc(x.s.title)}</bdi>${x.s.artist?` <span class="small"><bdi>${esc(x.s.artist)}</bdi></span>`:''}</span><span class="rpFd">${x.nv?`<span>${lsTr('עוד לא ניגנת מאז שסימנת')}</span>`:x.d>=120?`<span>${lsTr('לא ניגנת יותר מ-4 חודשים')}</span>`:`<span>${lsTr('לא ניגנת')}</span> <b>${x.d}</b> <span>${lsTr('ימים')}</span>`}</span></a></li>`).join('')}</ul>${R.length>sh.length?`<p class="small">${lsTr('ועוד')} ${R.length-sh.length} ${lsTr('שירים שכדאי לרענן')}</p>`:''}</section>`}
function rpSum(L,o){const c=[0,0,0,0];for(const s of L)c[rpOf(s.id,o)]++;return`<p class="small rpS" id="rpS">${[3,2,1].filter(n=>c[n]).map(n=>`<span class="rpT" data-r="${n}">${RPI(n)}${lsTr(RPN[n])} <b>${c[n]}</b></span>`).join('')}</p>`}
const ytId=v=>{v=String(v||'').trim();const m=/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/.exec(v);return m?m[1]:/^[\w-]{11}$/.test(v)?v:''};
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-9-8.6C1.6 8.3 3.6 5 6.8 5c2 0 3.5 1.2 5.2 3 1.7-1.8 3.2-3 5.2-3 3.2 0 5.2 3.3 3.8 6.4C19 15.6 12 20 12 20z"/></svg>',YTI='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor"/></svg>',PRTI='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V3.5h10V9M7 17H4.5V9.5h15V17H17M7 13.5h10v7H7z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
function sxUi(){const s=P.song;if(!s||$('#song').hidden)return;const v=yt[s.id],rn=rpOf(s.id),k=s.id+'|'+fav.includes(s.id)+'|'+v+'|'+rn;if(k===sxK)return;sxK=k;$('#sCv').setAttribute('style',cvs(s));$('#sCv').innerHTML=sig(s);
 const q=encodeURIComponent(((s.title||'')+' '+(s.artist||'')).replace(/,?\s*\d{4}$/,'').trim());
 $('#sX').innerHTML=`<button class="btn" data-fav aria-pressed="${fav.includes(s.id)}">${HEART}${fav.includes(s.id)?'במועדפים':'למועדפים'}</button>`+`<button class="btn rpB" data-rep data-r="${rn}" aria-pressed="${rn>0}" aria-label="${RPA[rn]}" title="${RPA[rn]}">${RPI(rn)}${rn?RPN[rn]:'לרפרטואר'}</button>`+(s.c==='D'?'':v?`<a class="btn" href="https://www.youtube.com/watch?v=${v}" target="_blank" rel="noopener">${YTI}האזן למקור ביוטיוב</a><button class="btn" data-yt>החלף סרטון</button>`:`<a class="btn" href="https://www.youtube.com/results?search_query=${q}" target="_blank" rel="noopener">${YTI}חפש ביוטיוב</a><button class="btn" data-yt>קשר סרטון לשיר</button>`)+`<button class="btn" data-prt aria-haspopup="dialog">${PRTI}הדפסה</button>`}
$('#sX').onclick=e=>{const b=e.target.closest('button');if(!b)return;const id=P.song.id;if('fav'in b.dataset){fav=fav.includes(id)?fav.filter(x=>x!==id):[id,...fav];save('fav',fav);sxUi();toast(fav.includes(id)?'נוסף למועדפים':'הוסר מהמועדפים')}else if('rep'in b.dataset){const n=(rpOf(id)+1)%4;rpSet(id,n);sxUi();const nb=$('#sX [data-rep]');if(nb)nb.focus({preventScroll:true});toast(RPT[n])}else if('yt'in b.dataset)ytPop();else if('prt'in b.dataset)prtOpen()};
function ytPop(){const p=$('#pop'),id=P.song.id;p.innerHTML=`<div class="row" style="justify-content:space-between"><strong style="font-size:22px;font-weight:300">סרטון ביוטיוב לשיר הזה</strong><button class="btn" data-x>סגור</button></div><p class="small">פתח את השיר ביוטיוב, העתק את הקישור מהדפדפן או מכפתור השיתוף, והדבק כאן. הקישור נשמר אצלך, והסרטון ייפתח ביוטיוב.</p><label>קישור או מזהה סרטון<input id="ytI" dir="ltr" inputmode="url" placeholder="https://youtu.be/..." value="${yt[id]?'https://youtu.be/'+yt[id]:''}"></label><div class="row"><button class="btn gold" data-ys>שמור</button>${yt[id]?'<button class="btn" data-yd>הסר את הקישור</button>':''}</div><p class="small" id="ytE" role="status"></p>`;p.hidden=false;$('#ytI').focus();
 p.onclick=e=>{const d=e.target.dataset;if('x'in d)p.hidden=true;else if('ys'in d){const v=ytId($('#ytI').value);if(!v){$('#ytE').textContent='זה לא נראה כמו קישור לסרטון ביוטיוב.';return}yt[id]=v;save('yt',yt);p.hidden=true;sxUi();toast('הסרטון נשמר לשיר')}else if('yd'in d){delete yt[id];save('yt',yt);p.hidden=true;sxUi()}};$('#ytI').onkeydown=e=>{if(e.key==='Enter')$('[data-ys]',p).click()}}
let msK='',msO=null,msT=0;
/* בשיר המקורי: קפיצה אחורה וקדימה ופס מיקום במסך הנעילה ובאוזניות. בלי הקלטה, הפעולות מוסרות */
function msPos(f){try{const m=navigator.mediaSession;if(!m||!m.setPositionState)return;const o=orig(),D=o&&el.duration||0;
 if(!o||!isFinite(D)||!D){if(msT){msT=0;m.setPositionState()}return}const n=performance.now(),pk=tape.id+'|'+P.on+'|'+P.speed;if(!f&&pk===msPos.k&&n-msT<4000)return;msT=n;msPos.k=pk;
 m.setPositionState({duration:D,playbackRate:Math.max(.1,P.speed||1),position:Math.max(0,Math.min(D,el.currentTime||0))})}catch{}}
function msSeek(){try{const m=navigator.mediaSession;if(!m)return;const o=!!orig();if(o===msO)return;msO=o;const h=(a,f)=>{try{m.setActionHandler(a,o?f:null)}catch{}};
 h('seekbackward',e=>wfSk(-Math.min(30,(e&&e.seekOffset)||5)));h('seekforward',e=>wfSk(Math.min(30,(e&&e.seekOffset)||5)));
 h('seekto',e=>{if(!orig()||!e||!isFinite(e.seekTime))return;const D=el.duration||0;if(D)wfSk(Math.max(0,Math.min(D-.05,e.seekTime))-(el.currentTime||0))});msPos(1)}catch{}}
function media(){try{const m=navigator.mediaSession;if(!m||!P.song)return;m.playbackState=P.on?'playing':'paused';msSeek();msPos(0);const k=P.song.id;if(k===msK)return;msK=k;m.metadata=new MediaMetadata({title:P.song.title,artist:P.song.artist||'Music in Style',album:'Music in Style'});
 m.setActionHandler('play',()=>{if(!P.on)play()});m.setActionHandler('pause',()=>{if(P.on)pause()});m.setActionHandler('previoustrack',()=>P.list&&atTop()?prevSong():step(-1));m.setActionHandler('nexttrack',()=>P.list?nextSong():step(1))}catch{}}
/* ---------- הקראת אקורדים: האקורד הבא נאמר בקול רגע לפני שהוא מגיע, לנגנים שהעיניים שלהם על הכלי ולנגנים עם ראייה חלשה. נשמר ב-hk.prof (say), בלי מפתח חדש ---------- */
(()=>{const SS=window.speechSynthesis;let sayL=PF.say==='c'||PF.say==='s'?PF.say:'',sLast=-1,sName='',sWarn=0;
 const SAYT={'':'הקראת אקורדים: כבוי',c:'הקראת אקורדים: האקורד הבא נאמר בקול רגע לפני שהוא מגיע',s:'הקראת אקורדים: האקורד הבא ושם החלק נאמרים בקול'};
 const en=()=>document.documentElement.lang==='en',tr=x=>en()&&window.MS_I18N?(MS_I18N.tr(x)??x):x;
 const voice=he=>{try{const V=SS.getVoices();return V.find(v=>he?/^(he|iw)/i.test(v.lang):/^en/i.test(v.lang))||null}catch{return null}};
 const HR={C:'דו',D:'רה',E:'מי',F:'פה',G:'סול',A:'לה',B:'סי'},HQ={'':'',m:'מינור',7:'שבע',m7:'מינור שבע',maj7:'מז׳ור שבע',sus4:'סאס ארבע',sus2:'סאס שתיים',dim:'מוקטן',aug:'מוגדל',add9:'אד תשע',6:'שש',m7b5:'חצי מוקטן'},
  ER={C:'C',D:'D',E:'E',F:'F',G:'G',A:'A',B:'B'},SO={C:'Do',D:'Re',E:'Mi',F:'Fa',G:'Sol',A:'La',B:'Si'},EQ={'':'',m:'minor',7:'seven',m7:'minor seven',maj7:'major seven',sus4:'sus four',sus2:'sus two',dim:'diminished',aug:'augmented',add9:'add nine',6:'six',m7b5:'half diminished'};
 /* "F#m7/C#" -> "פה דיאז מינור שבע על דו דיאז" / "F sharp minor seven over C sharp" */
 const spoken=(n,he)=>{const m=/^([A-G])([#b]?)(maj7|m7b5|m7|m|7|sus4|sus2|dim|aug|add9|6)?(?:\/([A-G])([#b]?))?$/.exec(String(n||'').trim());if(!m)return'';
  const R=(r,f)=>he?HR[r]+(f==='#'?' דיאז':f==='b'?' במול':''):(PF.cl==='do'?SO[r]:ER[r])+(f==='#'?' sharp':f==='b'?' flat':'');
  return[R(m[1],m[2]),(he?HQ:EQ)[m[3]||'']||'',m[4]?(he?'על ':'over ')+R(m[4],m[5]):''].filter(Boolean).join(' ')};
 const talk=t=>{if(!SS||!t)return;try{const he=!en(),v=voice(he)||(he?null:voice(0));SS.cancel();const u=new SpeechSynthesisUtterance(t);u.lang=he?'he-IL':'en-US';if(v)try{u.voice=v}catch{}u.rate=1.15;u.volume=1;window.__saySaid&&window.__saySaid.push(t);SS.speak(u)}catch{}};
 const heOk=()=>!en()&&(!SS.getVoices().length||!!voice(1));
 function words(j,secOn){const B=P.b.bars[j];if(!B)return'';const he=heOk(),L=P.b.lines[B.line],ch=B.name!==sName?spoken(B.name,he):'';let sc='';
  if(secOn&&L&&L.sec&&L.b0===j&&L.n===1){sc=tr(L.sec);if(!he&&/[֐-׿]/.test(sc))sc=''}return[sc,ch].filter(Boolean).join(', ')}
 function sayTick(){if(!sayL||!P.on||$('#song').hidden||!P.b.bars.length){sLast=-1;return}
  const b=beat(),lead=Math.max(.5,.85*bps());let t=b+lead;if(P.loop&&t>=P.loop[1])t=P.loop[0]+(t-P.loop[1]);t=Math.min(t,P.b.total-.01);
  const j=P.b.barAt(t);if(sLast<0||j<sLast){const i0=P.b.barAt(Math.min(b,P.b.total-.01)),k=sLast<0?i0:j;sName='';const w=words(k,sayL==='s');sLast=k;sName=P.b.bars[k]?.name||'';talk(w);return}
  if(j===sLast)return;let w='';for(let k=sLast+1;k<=j;k++){const L=P.b.lines[P.b.bars[k].line];if(sayL==='s'&&L&&L.b0===k&&L.n===1&&L.sec){w=words(k,true);break}}if(!w)w=words(j,false);sLast=j;sName=P.b.bars[j].name;if(w)talk(w)}
 setInterval(sayTick,60);
 const sayUi=()=>{const b=$('#bSay');if(!b)return;b.setAttribute('aria-pressed',String(!!sayL));b.setAttribute('aria-label',SAYT[sayL]);b.dataset.lv=sayL==='s'?2:sayL?1:0};
 act.bSay=()=>{if(!SS){toast('הדפדפן הזה לא יכול להקריא בקול');return}sayL=sayL===''?'c':sayL==='c'?'s':'';PF.say=sayL;savePf();sayUi();sLast=-1;try{SS.cancel();if(sayL){const u=new SpeechSynthesisUtterance(' ');u.volume=0;SS.speak(u)}}catch{}
  toast(SAYT[sayL]);if(sayL&&!en()&&SS.getVoices().length&&!voice(1)&&!sWarn){sWarn=1;setTimeout(()=>toast('אין במכשיר קול בעברית, ולכן האקורדים נאמרים באנגלית'),2200)}};
 sayUi();window.__sayWords=(n,he)=>spoken(n,he)})();
/* ---------- פעמה נראית: כל פעמה נדלקת כמיתר אור בנגן, עם מספר הפעמה והתיבה, והפעמה הראשונה בתיבה מאירה לרגע את שולי המסך. לנגנים עם שמיעה חלשה, לנגינה באוזניות בלי מטרונום ולבמה רועשת. ברמה השנייה גם רטט בטלפון. האור בשוליים רק פעם בתיבה (פחות משלוש פעמים בשנייה). נשמר ב-hk.prof (vb), בלי מפתח חדש ---------- */
(()=>{const VIB=typeof navigator.vibrate==='function'&&matchMedia('(pointer:coarse)').matches,MX=VIB?2:1;
 let vb=PF.vb===1||PF.vb===2?Math.min(PF.vb,MX):0,raf=0,lastK='',lastB=null,bl=4,sub=1,ciN=0;
 const VBT={0:'פעמה נראית: כבוי',1:'פעמה נראית: כל פעמה נדלקת בנגן, והראשונה בתיבה מאירה את שולי המסך',2:'פעמה נראית: אור ורטט בכל פעמה'};
 const cs=document.createElement('style');cs.id='vbcss';cs.textContent=`#vbX{display:flex;align-items:center;justify-content:center;gap:12px;margin:0 auto 8px;max-width:520px;min-height:22px}#vbX[hidden]{display:none}
#vbX .vbL{font-size:13px;font-weight:300;color:var(--soft);white-space:nowrap;min-width:58px;text-align:end}#vbX .vbL b{font-weight:500;color:var(--ink);font-variant-numeric:tabular-nums}
#vbX .vbS{display:flex;gap:7px;flex:1;align-items:center}#vbX .vbS i{flex:1;height:3px;border-radius:3px;background:#2a2a30;transition:background .07s,box-shadow .07s,height .07s}
#vbX .vbS i.pa{background:#56545d}#vbX .vbS i.on{background:var(--ch);box-shadow:0 0 10px var(--ch);height:4px}#vbX .vbS i.on.d1{height:6px;box-shadow:0 0 16px var(--ch)}
#vbX .vbN{font-size:22px;font-weight:300;line-height:1;min-width:24px;text-align:center;color:var(--soft);font-variant-numeric:tabular-nums}#vbX.go .vbN{color:var(--ch)}#vbX.ci .vbN{color:var(--ink)}
#vbE{position:fixed;inset:0;pointer-events:none;z-index:2147480000;opacity:0;box-shadow:inset 0 0 0 3px var(--ch),inset 0 0 48px -10px var(--ch)}
@media(prefers-reduced-motion:reduce){#vbX .vbS i{transition:none}}
@media(max-width:640px){#vbX{margin-bottom:4px;min-height:18px;gap:9px}#vbX .vbN{font-size:18px}#vbX .vbL{font-size:12px;min-width:50px}}
@media print{#vbX,#vbE{display:none!important}}`;document.head.appendChild(cs);
 const X=document.createElement('div');X.id='vbX';X.className='nc';X.hidden=true;X.setAttribute('aria-hidden','true');$('#pos')?.before(X);
 const E=document.createElement('div');E.id='vbE';E.setAttribute('aria-hidden','true');document.body.appendChild(E);
 const RM=matchMedia('(prefers-reduced-motion:reduce)');
 const mk=()=>{lastB=P.b;bl=Math.max(1,Math.round(P.b.BL||4));sub=P.b.M==='6/8'?2:1;const n=bl*sub;X.innerHTML=`<span class="vbL"></span><span class="vbS">${Array.from({length:n},(_,i)=>`<i class="${i===0||(sub===2&&i===n/2)?'d1':''}"></i>`).join('')}</span><span class="vbN"></span>`;lastK=''};
 const lbl=(n,ci)=>ci?'<span>ספירה</span>':`<span>תיבה</span> <b>${n}</b>`;
 const show=(i,bar,ci)=>{const S=X.querySelectorAll('.vbS i');S.forEach((s,j)=>{s.classList.toggle('on',j===i);s.classList.toggle('pa',i>=0&&j<i)});
  const L=X.querySelector('.vbL'),N=X.querySelector('.vbN');if(L)L.innerHTML=i<0?'':lbl(bar+1,ci);if(N)N.textContent=i<0?'':String(i+1);X.classList.toggle('go',i>=0&&!ci);X.classList.toggle('ci',!!ci)};
 const flash=()=>{try{E.getAnimations().forEach(a=>a.cancel());E.animate([{opacity:.9},{opacity:0}],RM.matches?{duration:170,easing:'steps(1,end)'}:{duration:380,easing:'ease-out'})}catch{}};
 const buzz=ms=>{if(vb===2&&VIB)try{navigator.vibrate(ms)}catch{}};
 function tick(){raf=0;const on=vb&&P.on&&!$('#song').hidden&&P.b.bars.length;if(lastB!==P.b)mk();if(!on){ciN=0;if(lastK!==''){lastK='';show(-1)}return}
  const now=ac?ac.currentTime:0,L=latS(),sp=bps();let i,bar,ci=false;
  if(!orig()&&ac&&now<P.t0+L){const rem=(P.t0+L-now)*sp;if(rem<.25){raf=requestAnimationFrame(tick);return}if(!ciN)ciN=Math.max(1,Math.round(rem));const c=Math.ceil(rem-1e-6);i=Math.max(0,ciN-c)%bl*sub;bar=0;ci=true}
  else{ciN=0;const b=Math.max(0,beat()-(ac&&now>=P.t0?L*sp:0));if(b>=P.b.total){raf=requestAnimationFrame(tick);return}bar=Math.floor(b/bl+1e-9);i=Math.min(bl*sub-1,Math.floor((b-bar*bl)*sub+1e-6))}
  const k=(ci?'c':'')+bar+':'+i;if(k!==lastK){lastK=k;show(i,bar,ci);if(i===0&&bl/sp>=.4)flash();buzz(i===0?45:sub===2&&i===bl?30:18)}
  raf=requestAnimationFrame(tick)}
 setInterval(()=>{if(lastB!==P.b&&vb)mk();if(!raf&&(vb&&P.on||lastK!==''))raf=requestAnimationFrame(tick)},120);
 const vbUi=()=>{const b=$('#bVb');if(!b)return;if(!VIB){const d=b.querySelectorAll('.mmD i');if(d.length>1)d[1].remove()}b.setAttribute('aria-pressed',String(!!vb));b.setAttribute('aria-label',VBT[vb]);b.dataset.lv=vb;X.hidden=!vb;if(vb&&lastB!==P.b)mk()};
 act.bVb=()=>{vb=vb>=MX?0:vb+1;PF.vb=vb;savePf();vbUi();toast(VBT[vb]);if(vb===1&&!P.on)flash();if(vb===2)buzz(45)};
 vbUi();window.__vb=()=>({vb,k:lastK,hidden:X.hidden})})();
/* ---------- הלהקה נעלמת: הלהקה מנגנת כמה תיבות ושותקת כמה תיבות, והנגן ממשיך לבד בקצב עד שהיא חוזרת. תרגיל ותיקים לשמירה על קצב ועל המהלך בלי ליווי (כמו "תיבות שקטות" במטרונום, אבל עם השיר). הבחירות נשמרות ב-hk.prof (dp, dw), בלי מפתח חדש; ההפעלה עצמה לא נשמרת ---------- */
(()=>{const PT={'22':[2,2],'44':[4,4],'42':[4,2],'11':[1,1],'r':0},WH={all:1,band:1,harm:1},HARM={guitar:1,piano:1,bass:1,strings:1,vocals:1};
 let on=false,pt=PT[PF.dp]!==undefined?PF.dp:'22',wh=WH[PF.dw]?PF.dw:'band',m0=0,sT0=null,sB0=0,sBps=1,seq=null,seqK='',raf=0,lastK='',bl=4;
 const DOT={on:'הלהקה נעלמת: פועל',off:'הלהקה נעלמת: כבוי'};
 const cs=document.createElement('style');cs.id='docss';cs.textContent=`#doX{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 12px;margin:0 auto 8px;width:100%;max-width:640px;padding:8px 12px;border:1px solid var(--line);border-radius:14px}#doX[hidden]{display:none}
#doX .doT{font-size:13px;font-weight:300;color:var(--soft);white-space:nowrap}#doX select{width:auto;flex:0 1 auto;font:inherit;font-size:13px;font-weight:300;background:transparent;color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:6px 8px;min-height:36px;max-width:100%}
#doX .doS{display:flex;gap:5px;align-items:center;flex:1 1 120px;min-width:90px;max-width:200px}#doX .doS i{flex:1;height:3px;border-radius:3px;background:#3a3a42}#doX .doS i.q{background:transparent;border-top:1px dashed #56545d;height:0}
#doX .doS i.on{background:var(--ink);box-shadow:0 0 8px rgba(245,244,242,.5)}#doX .doS i.q.on{border-top:2px solid var(--ch);box-shadow:0 2px 10px var(--ch)}
#doX .doN{font-size:13px;font-weight:300;color:var(--soft);white-space:nowrap;min-width:9em;text-align:center}#doX .doN b{font-weight:500;color:var(--ink);font-variant-numeric:tabular-nums}#doX.sil .doN{color:var(--ch)}#doX.sil .doN b{color:var(--ch)}
#doX .doC{width:36px;height:36px;padding:0;display:grid;place-items:center;border-radius:50%;border:1px solid var(--line);background:transparent;color:var(--soft);font:inherit;cursor:pointer}
#song.doSil .sheet,#song.doSil #sheet{transition:opacity .25s}
#doX.doPl select,#doX.doPl .doT{display:none}
@media(max-width:640px){#doX{gap:6px 8px;padding:6px 8px;margin-bottom:4px}#doX .doT{display:none}#doX select{flex:1 1 40%;font-size:12px;min-height:34px;padding:4px 6px}#doX .doN{min-width:0;font-size:12px}#doX .doS{flex:0 1 70px;min-width:50px}#doX .doC{width:32px;height:32px}}
@media print{#doX{display:none!important}}`;document.head.appendChild(cs);
 const X=document.createElement('div');X.id='doX';X.className='nc';X.hidden=true;X.setAttribute('role','group');X.setAttribute('aria-label','הלהקה נעלמת');
 X.innerHTML=`<span class="doT" aria-hidden="true">הלהקה נעלמת</span><select id="doP" aria-label="כמה זמן הלהקה מנגנת ושותקת"><option value="22">2 תיבות עם הלהקה, 2 לבד</option><option value="44">4 תיבות עם הלהקה, 4 לבד</option><option value="42">4 תיבות עם הלהקה, 2 לבד</option><option value="11">תיבה עם הלהקה, תיבה לבד</option><option value="r">בהפתעה</option></select><select id="doW" aria-label="מה נעלם"><option value="band">הלהקה, המטרונום נשאר</option><option value="all">הכול, גם המטרונום</option><option value="harm">האקורדים, התופים נשארים</option></select><span class="doS" aria-hidden="true"></span><span class="doN" aria-hidden="true"></span><button type="button" class="doC" id="doC" aria-label="כבה את הלהקה נעלמת">✕</button>`;
 $('#pos')?.before(X);
 const BLn=()=>Math.max(1,P.b&&P.b.BL||4);
 /* seeded random blocks for "בהפתעה": with the band 2 to 4 bars, alone 1 or 2, always starting with the band */
 const rnd=k=>{let x=(k*2654435761)>>>0;return()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296}};
 const mkSeq=()=>{const k=m0+':'+(P.song&&P.song.id);if(seqK===k&&seq)return seq;seqK=k;const r=rnd(m0*31+((P.song&&P.song.id||'').length)*7+11);seq=[];let n=0;while(n<600){const a=2+Math.floor(r()*3),c=1+Math.floor(r()*2);seq.push([n,a,c]);n+=a+c}return seq};
 const cyc=rel=>{if(pt!=='r'){const[a,c]=PT[pt];const L=a+c,ph=((rel%L)+L)%L;return{a,c,ph,st:rel-ph}}const S=mkSeq();let i=0;while(i+1<S.length&&S[i+1][0]<=rel)i++;const[st,a,c]=S[i];return{a,c,ph:rel-st,st}};
 const silentM=m=>{const rel=m-m0;if(rel<0)return false;const C=cyc(rel);return C.ph>=C.a};
 /* the pattern starts at the bar where playing (or the loop) starts; a speed change keeps it going */
 const sync=()=>{if(P.t0===sT0)return;const exp=sT0==null?null:sB0+(P.t0-sT0)*sBps;if(exp==null||Math.abs(exp-P.beat0)>.05)m0=Math.floor(P.beat0/BLn()+1e-6);sT0=P.t0;sB0=P.beat0;sBps=bps()};
 window.hkDrop=e=>{if(!on||!P.on||orig())return false;sync();if(e.s==='click'?wh!=='all':wh==='harm'&&!HARM[e.s])return false;return silentM(Math.floor(e.b/BLn()+1e-6))};
 const nTxt=(pre,n,one,many)=>`<span>${pre}</span> `+(n===1?`<b>${one}</b>`:`<b>${n}</b> <span>${many}</span>`);
 function show(){const S=X.querySelector('.doS'),N=X.querySelector('.doN');if(!S||!N)return;X.classList.toggle('doPl',!!P.on&&!orig());
  if(!P.on||orig()||$('#song').hidden){const k=orig()?'o':'i';if(lastK!==k){lastK=k;S.innerHTML='';X.classList.remove('sil');$('#song')?.classList.remove('doSil');N.innerHTML=orig()?'<span>עובד עם להקת הליווי, לא עם השיר המקורי</span>':'<span>לחץ נגן. כשהלהקה נעלמת, המשך לנגן בקצב</span>'}return}
  sync();const sp=bps(),L=latS(),now=ac?ac.currentTime:0;if(ac&&now<P.t0+L){const k='c';if(lastK!==k){lastK=k;N.innerHTML='<span>ספירה</span>';S.innerHTML=''}return}
  const bl=BLn(),b=Math.max(0,beat()-L*sp),m=Math.floor(b/bl+1e-6),rel=m-m0;if(rel<0)return;const C=cyc(rel),sil=C.ph>=C.a,left=sil?C.a+C.c-C.ph:C.a-C.ph,bt=Math.ceil(bl-(b-m*bl)-1e-6);
  const lastBar=sil&&left===1,k=[m0,C.st,C.ph,sil,lastBar?bt:0].join(':');if(k===lastK)return;lastK=k;
  if(S.dataset.dk!==C.st+':'+C.a+':'+C.c){S.dataset.dk=C.st+':'+C.a+':'+C.c;S.innerHTML=Array.from({length:C.a+C.c},(_,i)=>`<i class="${i>=C.a?'q':''}"></i>`).join('')}
  S.querySelectorAll('i').forEach((x,i)=>x.classList.toggle('on',i===C.ph));X.classList.toggle('sil',sil);$('#song')?.classList.toggle('doSil',sil);
  N.innerHTML=sil?(lastBar?nTxt('לבד · הלהקה חוזרת בעוד',bt,'פעמה אחת','פעמות'):nTxt('לבד · הלהקה חוזרת בעוד',left,'תיבה אחת','תיבות')):nTxt('עם הלהקה · לבד בעוד',left,'תיבה אחת','תיבות')}
 function loop(){raf=0;if(!on)return;show();if(P.on)raf=requestAnimationFrame(loop)}
 setInterval(()=>{if(on&&!raf){if(P.on)raf=requestAnimationFrame(loop);else show()}},150);
 const doUi=()=>{const b=$('#bDo');if(b){b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',on?DOT.on:DOT.off)}X.hidden=!on;const p=$('#doP'),w=$('#doW');if(p)p.value=pt;if(w)w.value=wh;lastK='';if(!on){X.classList.remove('sil');$('#song')?.classList.remove('doSil')}else show()};
 const set=v=>{on=!!v;sT0=null;if(on&&P.on)m0=Math.floor(beat()/BLn()+1e-6),sT0=P.t0,sB0=P.beat0,sBps=bps();doUi();toast(on?'הלהקה נעלמת: הלהקה תשתוק לכמה תיבות, ואתה ממשיך לנגן בקצב':DOT.off)};
 act.bDo=()=>set(!on);
 X.addEventListener('change',e=>{if(e.target.id==='doP'){pt=PT[e.target.value]!==undefined?e.target.value:'22';PF.dp=pt;seq=null}else if(e.target.id==='doW'){wh=WH[e.target.value]?e.target.value:'band';PF.dw=wh}else return;savePf();if(P.on){m0=Math.floor(beat()/BLn()+1e-6);sT0=P.t0;sB0=P.beat0;sBps=bps()}lastK='';show()});
 X.addEventListener('click',e=>{if(e.target.closest('#doC')){set(false);$('#bDo')?.focus?.()}});
 addEventListener('hashchange',()=>{if(on&&!/^#song-/.test(location.hash))set(false)});
 doUi();window.__do=()=>({on,pt,wh,m0,sil:X.classList.contains('sil'),txt:X.querySelector('.doN')?.textContent||'',hidden:X.hidden})})();

function keysHelp(){const o=$('#ob'),K=[['רווח','נגן או עצור'],['← →','שורה קדימה או אחורה'],['+ −','מהיר יותר או לאט יותר'],['] [','סולם למעלה או למטה'],['L','לולאה על השורה'],['S','לולאה על החלק'],['H','בלי אקורדים, רק מילים'],['N','אקורדים כמספרים לפי הסולם'],['M','שינון בעל פה: האקורדים נעלמים בהדרגה'],['V','הקראת אקורדים: האקורד הבא נאמר בקול'],['B','פעמה נראית: כל פעמה נדלקת בנגן, בלי צליל'],['G','הלהקה נעלמת: הלהקה שותקת לכמה תיבות ואתה ממשיך לבד'],['A','כל השיר במסך אחד, בלי גלילה'],['C','סימונים שלי: הערה קצרה מעל שורה'],['F','למועדפים'],['K','במה: נעילת המסך למגע, כדי שנגיעה בטעות לא תעצור את השיר'],['T','צליל הסולם: אקורדי הסולם ואז הצליל שלו, כדי לשיר או לכוון לפני שמתחילים'],['O','השווה למקור: השיר המקורי המלא, בלי השינויים במיקסר. עוד לחיצה חוזרת לשילוב שלך'],['E','שמע את החלק שלי: הכלי שאתה מנגן נשמע חזק ושאר הכלים בשקט'],['R','לולאה על קטע בשיר המקורי: בתחילת הקטע ושוב בסופו'],['P','סמן מקום בשיר המקורי, כדי לקפוץ אליו בהקשה'],['Shift ← →','5 שניות קדימה או אחורה בשיר המקורי'],['D','במה: אור יום, מסך בהיר לנגינה באור שמש'],['/','חיפוש'],['↑ ↓','מעבר בין שורות כשהמילים בפוקוס'],['Enter','קפיצה לשורה שבפוקוס'],['PgDn PgUp','ברשימה: השיר הבא, או הקודם מתחילת השיר. כך עובדת גם דוושת דפדוף'],['1–6','מיקסר: כיבוי והדלקה של כלי. 1 שירה, 2 גיטרה, 3 פסנתר, 4 בס, 5 תופים, 6 שאר הכלים'],['Shift 1–6','מיקסר: סולו לכלי'],['0','מיקסר: כל הכלים חוזרים לנגן'],['?','רשימת הקיצורים'],['Esc','יציאה מהבמה או סגירת חלון']];
 o.innerHTML=`<div class="box" role="dialog" aria-modal="true" aria-labelledby="kyT"><h2 id="kyT">קיצורי מקלדת</h2><div class="keys">${K.map(([a,b])=>`<kbd>${a}</kbd><span>${b}</span>`).join('')}</div><p class="small">אוזניות ומקשי מדיה במקלדת מפעילים, עוצרים ומדלגים שורה.</p><button class="btn gold" id="kyX">סגור</button></div>`;o.hidden=false;$('#kyX').focus();o.onclick=e=>{if(e.target===o||e.target.id==='kyX')o.hidden=true}}
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const k=e.key;if(k==='?'){keysHelp();return}if(k==='Escape'&&!$('#ob').hidden&&prof){$('#ob').hidden=true;return}if($('#song').hidden)return;
 if(k==='+'||k==='=')act['s+']();else if(k==='-'||k==='_')act['s-']();else if(k===']')act['k+']();else if(k==='[')act['k-']();else if(k==='s'||k==='S'||e.code==='KeyS')loopSec();else if(e.code==='KeyH')noCh();else if(e.code==='KeyN')act.bNs();else if(e.code==='KeyM')act.bMm();else if(e.code==='KeyV')act.bSay?.();else if(e.code==='KeyB')act.bVb?.();else if(e.code==='KeyG')act.bDo?.();else if(e.code==='KeyA')act.bFt();else if(e.code==='KeyC')act.bCu();else if(e.code==='KeyF')$('[data-fav]')?.click();else if(e.code==='KeyK'){if(!document.body.classList.contains('stage'))stage(true);lkSet(!lkOn)}else if(e.code==='KeyT')keyRef();else if(e.code==='KeyO')abSet(!abO);else if(e.code==='KeyE')lrnSet(!lrn);else if(e.code==='KeyD'){if(!document.body.classList.contains('stage'))stage(true);sunSet(!PF.sun)}});
(()=>{const b=$('#bSun');if(b)b.onclick=()=>sunSet(!PF.sun)})();

/* ---------- sync between devices ---------- */
const NOSY=new Set(['cat','~ts','recst','aiX3']);let syTs=load('~ts',{});const sy={s:'off',db:null,col:null,got:false,dirty:new Set(),t:0,busy:false,edit:false,last:0};
const syHead=()=>({on:'מסונכרן',wait:'מתחבר לחשבון',err:'הסנכרון לא הצליח כרגע',off:'הסנכרון לא זמין כאן'})[sy.s];
const syText=()=>sy.s==='on'?`המחברת, הרשימות, המועדפים וההגדרות נשמרים בחשבון Claude שלך, ומופיעים בכל מכשיר שבו תפתח את Music in Style כשאתה מחובר. ${sy.last?'עודכן לאחרונה ב־'+new Date(sy.last).toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'})+'.':''}`:sy.s==='wait'?'עוד רגע הנתונים שלך יסונכרנו.':sy.s==='err'?'הנתונים עדיין שמורים במכשיר הזה, ונסנכרן שוב כשהחיבור יחזור.':'הסנכרון עובד כשפותחים את האפליקציה מחוברים לחשבון Claude. בינתיים הנתונים נשמרים בדפדפן הזה.';
const syUi=()=>{const n=$('#nbS');if(n)n.textContent=sy.s==='on'?'נשמר בחשבון שלך ומסונכרן בין המכשירים.':'נשמר בדפדפן הזה.';if(!$('#profile').hidden&&!$('#prf').contains(document.activeElement))prf()};
const lsKeys=()=>{try{return Object.keys(localStorage).filter(k=>k.startsWith('hk.')).map(k=>k.slice(3)).filter(k=>!NOSY.has(k))}catch{return[]}};
const tsSave=()=>{try{localStorage.setItem('hk.~ts',JSON.stringify(syTs))}catch{}};
const SYK=new Set(['notes','lists','fav','yt','prof','cus','set','mix','known','noch','cue']);
onSave=(k,fresh)=>{if(NOSY.has(k))return;const weak=fresh&&!sy.got;syTs[k]=weak?Math.max(syTs[k]||0,1):Date.now();tsSave();sy.dirty.add(k);if(!weak&&SYK.has(k))sy.edit=true;clearTimeout(sy.t);sy.t=setTimeout(syPush,1500)};
async function syPush(){if(!sy.col||!sy.got||sy.busy)return;sy.busy=true;try{for(const k of[...sy.dirty]){sy.dirty.delete(k);let v=null;try{v=localStorage.getItem('hk.'+k)}catch{}const d=sy.col.doc(k);try{if(v===null)await d.delete();else await d.set({v,t:syTs[k]||Date.now()})}catch(er){if(er&&er.code==='unavailable'){sy.dirty.add(k);break}if(er&&er.code==='quota_exceeded')toast('אין מקום לשמור עוד בחשבון. הנתונים נשמרו במכשיר הזה.');else if(er&&er.code==='invalid_argument'&&k==='notes')toast('המחברת גדולה מדי לסנכרון. היא נשמרה במכשיר הזה.');else{sy.s='err';syUi()}}}sy.last=Date.now()}finally{sy.busy=false}if(sy.dirty.size){clearTimeout(sy.t);sy.t=setTimeout(syPush,4000)}}
async function syWipe(){if(!sy.col)return;try{const sn=await sy.col.get();for(const d of sn.docs)try{await sy.col.doc(d.id).delete()}catch{}}catch{}}
function syApply(sn){let ch=false;const seen=new Set();for(const d of sn.docs){const k=d.id,x=d.data()||{};seen.add(k);if(NOSY.has(k)||typeof x.v!=='string')continue;if((+x.t||0)>(syTs[k]||0)){try{localStorage.setItem('hk.'+k,x.v)}catch{}syTs[k]=+x.t;ch=true}}
 for(const c of sn.docChanges())if(c.type==='removed'&&sy.got){const k=c.doc.id,x=c.doc.data()||{};if(!seen.has(k)&&(syTs[k]||0)<=(+x.t||0)){try{localStorage.removeItem('hk.'+k)}catch{}delete syTs[k];ch=true}}
 if(ch)tsSave();return ch}
(async()=>{let n=0;while(!(window.claude&&typeof window.claude.use==='function')&&n++<20)await new Promise(r=>setTimeout(r,250));if(!window.claude?.use)return;
 let db,us;try{[db,us]=await Promise.all([window.claude.use('db'),window.claude.use('user')])}catch{return}if(!db||!us)return;let id=null;try{id=await us.id()}catch{}if(!id)return;
 sy.db=db;sy.col=db.collection('data/users/'+id);sy.s='wait';syUi();const to=setTimeout(()=>{if(!sy.got){sy.s='err';syUi()}},10000);
 sy.col.onSnapshot(sn=>{if(sn.metadata.fromCache&&!sy.got)return;const first=!sy.got;const ch=syApply(sn);sy.got=true;clearTimeout(to);sy.s='on';sy.last=Date.now();
  if(first){const remote=new Set(sn.docs.map(d=>d.id));for(const k of lsKeys()){const d=sn.docs.find(x=>x.id===k),rt=d?+(d.data()||{}).t||0:-1;if(!remote.has(k)||(syTs[k]||0)>rt){if(!syTs[k]){syTs[k]=1;tsSave()}sy.dirty.add(k)}}syPush();
   if(ch){let rl=0;try{rl=+sessionStorage.getItem('ms-rl')||0}catch{}if(!sy.edit&&!P.on&&Date.now()-rl>15000){try{sessionStorage.setItem('ms-rl',Date.now())}catch{}location.reload();return}$('#upd').hidden=false}}
  else if(ch)$('#upd').hidden=false;syUi()},er=>{clearTimeout(to);sy.s='err';syUi()})})();
$('#updB').onclick=()=>location.reload();
$('#bBk').onclick=()=>{location.hash=bk||'chords'};

/* ---------- routing ---------- */
/* ---------- accessibility: keyboard and screen reader ---------- */
let a11yN=0,a11yT=0;
function say(t){const r=$('#a11y');if(!r)return;if(document.documentElement.lang==='en'&&window.MS_I18N){const x=MS_I18N.tr(t);if(x!=null)t=x}r.textContent='';clearTimeout(a11yT);a11yT=setTimeout(()=>{r.textContent=t},60)}
function a11yRoute(p){const sec=$('#'+p);if(!sec)return;const h=p==='song'?$('#sT'):sec.querySelector('h1,h2');let name=(h&&h.textContent.trim())||'';if(document.documentElement.lang==='en'&&window.MS_I18N&&name){const x=MS_I18N.tr(name);if(x!=null)name=x}document.title=(name&&name!=='Music in Style'?name+' · ':'')+'Music in Style';
 if(a11yN++===0||!h)return;if(!$('#ob').hidden)return;const a=document.activeElement;if(a&&a!==document.body&&a.closest&&a.closest('#'+p)&&a.matches('input,select,textarea'))return;h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}
function lnLabel(l){const w=[...l.querySelectorAll('.seg>span')].map(x=>x.textContent).join('').replace(/\s+/g,' ').trim(),c=[...l.querySelectorAll('.seg b')].map(x=>x.textContent.trim()).filter(Boolean);return(l.dataset.cue?lsTr('סימון')+': '+l.dataset.cue+'. ':'')+(w?w+'. ':'')+(c.length?'אקורדים: '+c.join(' '):'')}
function a11yLines(){if(!els.ln||!els.ln.length)return;const cur=P.b&&P.b.lines.length?lineAt(beat()):0,act=P.mode!=='c';els.ln.forEach((l,i)=>{l.tabIndex=i===cur?0:-1;if(act)l.setAttribute('role','button');else l.removeAttribute('role');l.setAttribute('aria-label',lnLabel(l))})}
function a11yStep(){setTimeout(()=>{if(!P.b||!els.ln)return;const i=lineAt(beat()),L=els.ln[i];if(L){els.ln.forEach((x,k)=>x.tabIndex=k===i?0:-1);if(document.activeElement&&document.activeElement.classList.contains('ln'))L.focus()}if(!P.on)say('שורה '+(i+1)+' מתוך '+P.b.lines.length+(L?'. '+L.getAttribute('aria-label'):''))},30)}
$('#skip').onclick=()=>{const m=$('main section:not([hidden])'),t=m&&(m.id==='song'?$('#sT'):m.querySelector('h1,h2'))||$('#main');t.setAttribute('tabindex','-1');t.focus()};
$('#sheet').addEventListener('keydown',e=>{const l=e.target.closest&&e.target.closest('.ln');if(!l||!els.ln)return;const i=els.ln.indexOf(l);let j=-1;
 if(e.key==='Enter'){e.preventDefault();e.stopPropagation();l.click();a11yStep();return}
 if(e.key==='ArrowDown')j=i+1;else if(e.key==='ArrowUp')j=i-1;else if(e.key==='Home')j=0;else if(e.key==='End')j=els.ln.length-1;else return;
 e.preventDefault();j=Math.max(0,Math.min(els.ln.length-1,j));els.ln.forEach((x,k)=>x.tabIndex=k===j?0:-1);els.ln[j].focus()});
{const o=$('#ob');let back=null;new MutationObserver(()=>{if(!o.hidden){if(!back)back=document.activeElement;if(!o.contains(document.activeElement)){const f=o.querySelector('#obGo,#kyX,button,[href],input,select');if(f)f.focus()}}else if(back){const b=back;back=null;if(b&&b.isConnected&&b!==document.body)b.focus()}}).observe(o,{attributes:true,attributeFilter:['hidden'],childList:true});
 o.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#kyX')&&o.contains($('#kyX'))){o.hidden=true;return}if(e.key!=='Tab')return;const f=[...o.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(x=>!x.disabled&&x.getClientRects().length);if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}})}
let bk='chords';const PG=['home','song','notebook','lab','lists','tools','file','plans','profile','browse'],LM={chords:'b',playback:'p',both:'b',home:'b'};
function route(){if(location.hash==='#lang'){const en=load('lang','he')!=='en';save('lang',en?'en':'he');location.hash='chords';location.reload();return}const h=location.hash.slice(1)||'chords',m=/^song-(?:([cpb])-)?(.+)$/.exec(h);let p=LM[h]?'home':/^(?:artist-.|meta-.|catalog$|charts$)/.test(h)?'browse':h;if(m){const md=m[1]||'b';if(open(m[2])){p='song';P.mode=md;P.lm=md;if(md!=='c'&&hideCh){hideCh=false;save('noch',false);$('#song').classList.remove('noch')}if(md==='c'&&P.on)pause();if(md!=='c')scr.on=false;if(md==='c'&&P.view==='rhythm')P.view='lyrics'}else p='home'}else if(LM[h])P.lm=LM[h];if(!PG.includes(p)||h==='song')p='home';$('#mo').open=false;scr.on=false;if(syn)synEnd(0);
 if(p!=='song'){if(P.on)pause();document.body.classList.remove('stage');P.list=null}if(p!=='tools'&&mt)mStop();if(p!=='tools'&&window.tnStop)tnStop();if(p!=='tools'&&window.cdStop)cdStop();if(p!=='file')A.pause();document.body.classList.toggle('insong',p==='song');if(p!=='song')bk=h;$('#song').dataset.mode=P.mode;
 for(const x of PG)$('#'+x).hidden=x!==p;const cr='chords';$$('#nav a').forEach(a=>a.getAttribute('href').slice(1)===(p==='song'||p==='home'||p==='browse'?cr:p)?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(p==='home')lib();if(p==='song'){sheet();recLoad();$('#sheet').scrollTop=0;if(knPend)setTimeout(knApply,0)}else knPend=null;if(p==='notebook')nb();if(p==='lists')ls();if(p==='lab')lab();if(p==='profile')prf();if(p==='browse')browse(h);if(p==='home')contUi();mixUi();ui();last={};paint();scrollTo(0,0);a11yRoute(p)}
addEventListener('hashchange',route);
if(innerWidth<=940)$('#side').classList.add('shut');/* on phones and tablets the song comes first: the mixer opens from the "מיקסר" tab (in playback mode it is always shown) */
/* ---------- print / PDF ---------- */
(()=>{const D=$('#prD'),O=Object.assign({z:'m',c:false,g:true,w:false},load('print',{}));
const hasW=(b=P.b)=>b.lines.some(L=>L.segs.some(x=>x.t.trim()));
function html(o,s=P.song,b=P.b,mt){const uq=[...new Map(b.bars.map(x=>[x.name,x])).values()],he=/[א-ת]/.test((s.title||'')+b.lines.map(L=>L.segs.map(x=>x.t).join('')).join('')),w=o.w&&hasW(b);
 const meta=mt!=null?mt:$$('#sM .mc:not(.cpS)').map(e=>e.textContent.trim()).filter(Boolean).join(' · ');
 return`<div class="pp ${o.z}${o.c?' c2':''}${w?' nw':''}" dir="${he?'rtl':'ltr'}"><header><h1>${esc(s.title||'')}</h1>${s.artist?`<p class="pa">${esc(s.artist)}</p>`:''}${meta?`<p class="pm">${esc(meta)}</p>`:''}</header>`+
 (o.g&&!w&&uq.length?`<div class="pd">${uq.map(x=>`<div><strong>${esc(chN(x.name))}</strong>${dg(cpT(x))}</div>`).join('')}</div>`:'')+
 `<div class="pb">${lyr(b)}</div><footer><span>Music in Style</span><span>${new Date().toLocaleDateString(document.documentElement.lang==='en'?'en-GB':'he-IL')}</span></footer></div>`}
function fill(o){const R=$('#prt');R.innerHTML=html(o);R.querySelectorAll('[tabindex]').forEach(e=>e.removeAttribute('tabindex'))}
function ui(){$$('#prS button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.z===O.z));$('#prC').checked=O.c;$('#prG').checked=O.g;$('#prW').checked=O.w;$('#prWl').hidden=!hasW();$('#prG').disabled=O.w&&hasW();
 const V=$('#prtV');V.innerHTML='<div class="pz">'+html(O)+'</div>'}
const keep=()=>{save('print',O);ui()};
$('#prS').onclick=e=>{const z=e.target.closest('button')?.dataset.z;if(z){O.z=z;keep()}};
$('#prC').onchange=e=>{O.c=e.target.checked;keep()};$('#prG').onchange=e=>{O.g=e.target.checked;keep()};$('#prW').onchange=e=>{O.w=e.target.checked;keep()};
let t0='';function go(){fill(O);document.documentElement.classList.add('prt');t0=document.title;document.title=[P.song.title,P.song.artist].filter(Boolean).join(' - ');window.print()}
addEventListener('beforeprint',()=>{if(!document.documentElement.classList.contains('prt')&&!$('#song').hidden&&P.song){fill(O);document.documentElement.classList.add('prt')}});
addEventListener('afterprint',()=>{document.documentElement.classList.remove('prt');if(t0){document.title=t0;t0=''}});
$('#prP').onclick=()=>{D.close();setTimeout(go,60)};$('#prQ').onclick=()=>D.close();
window.prtOpen=()=>{if(!P.b.bars.length){toast('אין עדיין אקורדים להדפסה');return}ui();D.showModal();$('#prP').focus()};
/* ספר שירים: כל השירים ברשימה להדפסה או ל-PDF, דף שער עם תוכן, וכל שיר בדף משלו בסולם ובמהירות שנשמרו לרשימה. משתמש בהגדרות ההדפסה של השיר (hk.print), בלי מפתח חדש */
window.prtBook=L=>{const it=L.items.map(id=>[id,find(id)]).filter(x=>x[1]&&x[1].text);if(!it.length){toast('אין שירים להדפסה');return}
 const sv=[P.song,P.b],rows=[],pages=[],T=lsTr;
 try{it.forEach(([id,s])=>{const st=L.set?.[id]||set[id],sp=st?.speed||1;P.song=s;const b=build(s,st?.tr||0,P.lv);P.b=b;
  const hn=b.horn&&HORNS.find(h=>h[0]===b.horn),meta=[T('סולם')+' '+chN(b.key),Math.round(s.bpm*sp)+' '+T('פעימות לדקה'),b.M&&b.M!=='4/4'?T('משקל')+' '+b.M:'',hn?T('כלי ב-')+hn[1]+' · '+T('סולם כתוב')+' '+b.skey:b.capo?T('קאפו')+' '+b.capo+' · '+T('צורות של')+' '+b.skey:'',lsNote(L,id)].filter(Boolean).join(' · ');
  rows.push([s,b]);pages.push('<div class="bkS">'+html(O,s,b,meta)+'</div>')})}
 catch(e){P.song=sv[0];P.b=sv[1];toast('לא הצלחתי להכין את ספר השירים');return}
 P.song=sv[0];P.b=sv[1];
 const n=rows.length,z=n<=10?'':n<=16?' m':n<=24?' s':' xs',R=$('#prt');
 R.innerHTML=`<div class="lsP bkC${z}" dir="${document.documentElement.dir||'rtl'}"><header><p class="bkK">${esc(T('ספר שירים'))}</p><h1><bdi>${esc(L.name)}</bdi></h1><p>${esc(T(lsSumTx(L)))}</p></header><ol>${rows.map(([s,b],j)=>`<li><span class="n">${j+1}</span><span class="t"><b><bdi>${esc(s.title)}</bdi></b>${s.artist?`<small><bdi>${esc(T(s.artist))}</bdi></small>`:''}</span><span class="k ltr">${esc(chN(b.key))}</span><span class="d"></span></li>`).join('')}</ol><footer>Music in Style</footer></div>`+pages.join('');
 R.querySelectorAll('[tabindex]').forEach(e=>e.removeAttribute('tabindex'));
 document.documentElement.classList.add('prt');t0=document.title;document.title=L.name+' - '+T('ספר שירים');say(T('ספר השירים מוכן להדפסה'));window.print()};
})();
/* הסולם שלי: שרים כמה שורות בלי ליווי, והשיר עובר לסולם שבו שרת. גובה הצליל מזוהה במכשיר (tnDetect), הסולם נבחר לפי התאמת הצלילים ששרת למהלך האקורדים של השיר. */
{const VK={st:null,ctx:null,an:null,buf:null,raf:0,fr:[],t0:0,last:0,tm:0,res:null};
const KKM=[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88],KKm=[6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17];
const NN='C C# D D# E F F# G G# A A# B'.split(' '),nn=m=>NN[((m%12)+12)%12]+(Math.floor(m/12)-1);
const zn=a=>{const s=a.reduce((x,y)=>x+y,0)/12;const d=a.map(x=>x-s),n=Math.sqrt(d.reduce((x,y)=>x+y*y,0))||1;return d.map(x=>x/n)};
/* פרופיל השיר ביחס לטוניקה: צלילי האקורדים לפי משך, יחד עם פרופיל הסולם הכללי */
function vkProf(){const K=keyOf(P.song.key),p=new Array(12).fill(0);for(const B of P.b.bars){const c=B.c;if(!c)continue;for(const i of Q[c.q]||Q['']){p[((c.r+i-K.r)%12+12)%12]+=(B.len||1)*(i===0?1.3:1)}}
 const a=zn(K.min?KKm:KKM),b=p.some(x=>x)?zn(p):a;return{K,pr:a.map((x,i)=>.5*x+.5*b[i])}}
/* ניתוח: תיקון כיוון כללי, חלוקה לצלילים, היסטוגרמה של 12 הצלילים, התאמה לכל טוניקה */
function vkAnalyze(fr,prof){if(fr.length<20)return null;let sn=0,cs=0;for(const f of fr){const a=2*Math.PI*(f.m-Math.round(f.m));sn+=Math.sin(a)*f.w;cs+=Math.cos(a)*f.w}const off=Math.atan2(sn,cs)/(2*Math.PI);
 const notes=[];let g=[];const flush=()=>{if(g.length>=3){const s=g.map(x=>x.m).sort((a,b)=>a-b),m=s[s.length>>1];notes.push({m,d:g.length})}g=[]};
 let pt=-1;for(const f of fr){const m=f.m-off;if(g.length&&(Math.abs(m-g[g.length-1].m)>.7||f.i-pt>2))flush();g.push({m});pt=f.i}flush();
 if(notes.length<5)return null;const h=new Array(12).fill(0);for(const n of notes)h[((Math.round(n.m)%12)+12)%12]+=Math.pow(n.d,1.2);
 const hz=zn(h),sc=[];for(let t=0;t<12;t++){let s=0;for(let i=0;i<12;i++)s+=hz[(t+i)%12]*prof.pr[i];sc.push(s)}
 const o=[...sc.keys()].sort((a,b)=>sc[b]-sc[a]),ps=notes.map(n=>n.m).sort((a,b)=>a-b),q=p=>ps[Math.min(ps.length-1,Math.floor(p*ps.length))];
 return{t:o[0],c:sc[o[0]],gap:sc[o[0]]-sc[o[1]],lo:Math.round(q(.08)),hi:Math.round(q(.92)),n:notes.length,sec:fr.length*.04}}
window.MSvk={analyze:vkAnalyze,prof:()=>vkProf()};
const D=()=>$('#vkD');
function vkUi(s){const d=D();d.dataset.s=s;$('#vkA').hidden=s!=='res';$('#vkGo').classList.toggle('gold',s!=='res');$('#vkGo').hidden=s==='rec';$('#vkGo').textContent=s==='res'||s==='low'?'נסה שוב':'התחל להקשיב';$('#vkStop').hidden=s!=='rec';$('#vkR').hidden=s!=='res';$('#vkLow').hidden=s!=='low';$('#vkLive').hidden=s!=='rec'}
function vkOff(){cancelAnimationFrame(VK.raf);VK.raf=0;clearTimeout(VK.tm);if(VK.st){VK.st.getTracks().forEach(t=>t.stop());VK.st=null}if(VK.ctx){try{VK.ctx.close()}catch{}VK.ctx=null}VK.an=null}
function vkDraw(){const S=$('#vkS'),W=300,H=72,now=VK.fr.length?VK.fr[VK.fr.length-1].i:0,R=VK.fr.filter(f=>f.i>now-90);
 const ms=R.map(f=>f.m),lo=Math.min(48,...ms)-2,hi=Math.max(72,...ms)+2;let d='',pi=-9;for(const f of R){const x=W-(now-f.i)*(W/90),y=H-4-(f.m-lo)/(hi-lo)*(H-8);d+=(f.i-pi>2?'M':'L')+x.toFixed(1)+' '+y.toFixed(1);pi=f.i}
 S.querySelector('.vkP').setAttribute('d',d||'M0 0');const el=(performance.now()-VK.t0)/1000;$('#vkT').textContent=Math.floor(el)+'″';
 const v=R.length&&now-R[R.length-1].i<3?R[R.length-1].m:null;$('#vkN').textContent=v==null?'…':nn(Math.round(v))}
function vkFrame(ts){VK.raf=requestAnimationFrame(vkFrame);if(!VK.an||ts-VK.last<40)return;VK.last=ts;VK.an.getFloatTimeDomainData(VK.buf);
 const sr=VK.ctx.sampleRate,h=new Float32Array(VK.buf.length>>1);for(let i=0;i<h.length;i++)h[i]=.5*(VK.buf[2*i]+VK.buf[2*i+1]);
 const i=Math.round((ts-VK.t0)/40),r=window.tnDetect?window.tnDetect(h,sr/2):null;if(r&&r.f>70&&r.f<1100&&r.c>.75){let rm=0;for(let k=0;k<h.length;k++)rm+=h[k]*h[k];VK.fr.push({i,m:69+12*Math.log2(r.f/440),w:Math.sqrt(rm/h.length)*r.c})}
 vkDraw();const voiced=VK.fr.length*.04;$('#vkStop').disabled=voiced<3;if((ts-VK.t0)>25000)vkEnd()}
async function vkStart(){if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){$('#vkH').textContent='המיקרופון לא זמין כאן.';return}
 if(P.on)pause();vkOff();VK.fr=[];try{VK.st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){$('#vkH').textContent=e&&e.name==='NotFoundError'?'לא נמצא מיקרופון במכשיר.':'אין גישה למיקרופון כאן. אפשר לאשר גישה בהגדרות הדפדפן.';return}
 if(!D().open){vkOff();return}VK.ctx=new(window.AudioContext||window.webkitAudioContext)();try{await VK.ctx.resume()}catch{}const s=VK.ctx.createMediaStreamSource(VK.st);VK.an=VK.ctx.createAnalyser();VK.an.fftSize=4096;s.connect(VK.an);VK.buf=new Float32Array(VK.an.fftSize);
 VK.t0=performance.now();VK.last=0;$('#vkStop').disabled=true;$('#vkH').textContent='שיר עכשיו. כמה שורות מספיקות.';vkUi('rec');VK.raf=requestAnimationFrame(vkFrame)}
function vkEnd(){const fr=VK.fr;vkOff();const pf=vkProf(),r=vkAnalyze(fr,pf);VK.res=r;
 if(!r){$('#vkH').textContent='';vkUi('low');return}
 const K=pf.K,tr=(((r.t-K.r)%12)+12)%12,t2=tr>5?tr-12:tr,fl=isFlat(r.t,K.min);r.tr=t2;
 $('#vkK').textContent=nm({r:r.t,q:K.min?'m':'',b:null},0,fl);$('#vkO').textContent=nm({r:K.r,q:K.min?'m':'',b:null},0,isFlat(K.r,K.min));
 $('#vkSt').textContent=(t2>0?'+':t2<0?'−':'')+Math.abs(t2);$('#vkRg').textContent=nn(r.lo)+'–'+nn(r.hi);
 $('#vkSure').hidden=!(r.c<.55||r.gap<.04);$('#vkA').hidden=false;$('#vkA').disabled=t2===P.tr;$('#vkSame').hidden=t2!==P.tr;$('#vkH').textContent='';vkUi('res')}
function vkOpen(){const d=D();if(!d)return;if(P.on)pause();$('#more').hidden=true;$('#bM').setAttribute('aria-expanded','false');$('#vkSn').textContent=P.song.title;$('#vkH').textContent='';vkUi('idle');d.showModal()}
$('#vkGo').onclick=vkStart;$('#vkStop').onclick=vkEnd;$('#vkQ').onclick=()=>D().close();D().addEventListener('close',vkOff);
$('#vkA').onclick=()=>{const r=VK.res;if(!r)return;trans(r.tr-P.tr);D().close();toast('השיר עבר לסולם '+$('#vkK').textContent)};
addEventListener('hashchange',()=>{if(D().open)D().close()});
act.bV=vkOpen}

/* ---------- practice journal: hk.prac = {d:{'YYYY-MM-DD':{t:sec,s:{songId:sec}}}}, hk.pgoal = minutes per day (0 = none) ---------- */
let PJ=load('prac',{d:{}}),pjGoal=load('pgoal',0),pjDirty=0;if(!PJ||typeof PJ!=='object'||!PJ.d)PJ={d:{}};
const pjKey=x=>{const d=new Date(x);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const pjDay=k=>PJ.d[k]||{t:0,s:{}},pjMin=t=>Math.floor(t/60);
function pjSave(){if(!pjDirty)return;pjDirty=0;const ks=Object.keys(PJ.d).sort();while(ks.length>120)delete PJ.d[ks.shift()];save('prac',PJ)}
let pjLast=Date.now();setInterval(()=>{const now=Date.now(),dt=Math.min(10,(now-pjLast)/1000);pjLast=now;if(document.visibilityState!=='visible')return;
 const song=!$('#song').hidden&&(P.on||(P.mode==='c'&&scr.on)),id=song?P.song.id:mt||smT||grT||rdT||chRun||window.drOn||window.rtOn||window.loOn||window.tdOn||window.pyOn?'~m':null;if(!id)return;
 const k=pjKey(now),d=PJ.d[k]||(PJ.d[k]={t:0,s:{}});d.t=Math.round((d.t+dt)*10)/10;if(!TMP[id])d.s[id]=Math.round(((d.s[id]||0)+dt)*10)/10;pjDirty++;
 if(pjDirty>=6)pjSave();if(!$('#tools').hidden)pjUi()},5000);
addEventListener('pagehide',pjSave);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')pjSave()});
function pjStats(){const now=new Date(),days=[];for(let i=13;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-i);days.push([pjKey(d),d.getDate()])}
 const td=pjDay(days[13][0]).t,wk=days.slice(7).reduce((a,[k])=>a+pjDay(k).t,0);let st=0;for(let i=0;i<400;i++){const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-i),t=pjDay(pjKey(d)).t;if(t>=60)st++;else if(i)break}
 const per={};for(const[k]of days.slice(7))for(const[id,v]of Object.entries(pjDay(k).s))per[id]=(per[id]||0)+v;return{days,td,wk,st,per}}
function pjUi(){const S=$('#pjS');if(!S)return;const{days,td,wk,st,per}=pjStats(),g=pjGoal*60;
 S.innerHTML=`<span><b class="${g&&td>=g?'on':''}">${pjMin(td)}</b><small>דקות היום</small></span><span><b>${pjMin(wk)}</b><small>דקות השבוע</small></span><span><b>${st}</b><small>ימים ברצף</small></span>`;
 const mx=Math.max(g,...days.map(([k])=>pjDay(k).t),600);
 $('#pjG').innerHTML=days.map(([k],i)=>{const t=pjDay(k).t;return`<i class="${i===13?'td ':''}${t>=(g||60)?'ok':''}" style="height:${t?Math.max(4,Math.round(t/mx*100)):1}%" title="${pjMin(t)}"></i>`}).join('')+(g?`<span class="pjGl" style="bottom:${Math.round(g/mx*100)}%"></span>`:'');
 $('#pjD').innerHTML=days.map(([,n],i)=>`<span class="${i===13?'td':''}">${n}</span>`).join('');
 $('#pjM').textContent=!g?(td?'אפשר לבחור מטרה יומית, והאתר יראה כמה נשאר.':'עוד לא ניגנת היום.'):td>=g?'עמדת במטרה של היום.':'עוד '+Math.max(1,Math.ceil((g-td)/60))+' דקות למטרה של היום';
 $('#pjGo').innerHTML=[0,10,20,30,45,60].map(m=>`<button class="btn" data-pg="${m}" aria-pressed="${pjGoal===m}">${m?m+' דק׳':'ללא'}</button>`).join('');
 const top=Object.entries(per).filter(([id])=>id==='~m'||find(id)).sort((a,b)=>b[1]-a[1]).slice(0,5);
 $('#pjTop').innerHTML=top.length?`<h3 style="margin:0 0 6px;font-size:17px">מה ניגנת השבוע</h3><ul class="pjT">${top.map(([id,v])=>{const m=Math.max(1,pjMin(v));return id==='~m'?`<li><a href="#tools" data-pjm><bdi>${esc(document.documentElement.lang==='en'?'Metronome':'מטרונום')}</bdi><span>${m} דק׳</span></a></li>`:`<li><a href="#song-b-${encodeURIComponent(id)}"><bdi>${esc(find(id).title)}</bdi><span>${m} דק׳</span></a></li>`}).join('')}</ul>`:`<p class="small" style="margin:0">עוד לא ניגנת השבוע. כל נגינה של שיר נספרת כאן.</p>`}
$('#pjGo').onclick=e=>{const b=e.target.closest('[data-pg]');if(!b)return;pjGoal=+b.dataset.pg;save('pgoal',pjGoal);pjUi();pjHome()};
$('#pjTop').onclick=e=>{if(e.target.closest('[data-pjm]')){e.preventDefault();$('#mBox')?.scrollIntoView({block:'center'})}};
function pjHome(){const H=$('#pjH');if(!H)return;const{td,wk}=pjStats(),g=pjGoal*60;if(!g&&!wk){H.innerHTML='';return}
 H.innerHTML=`<button class="pjh" id="pjHb"><span class="small"><span>${g?(td>=g?'עמדת במטרה של היום':'תרגול היום'):'תרגול השבוע'}</span><span><b>${g?pjMin(td):pjMin(wk)}</b>${g?` / <b>${pjGoal}</b>`:''} <span>דקות</span></span></span>${g?`<span class="pjL" aria-hidden="true"><i style="width:${Math.min(100,Math.round(td/g*100))}%"></i></span>`:''}</button>`;
 $('#pjHb').onclick=()=>{location.hash='tools';setTimeout(()=>$('#pjBox')?.scrollIntoView({block:'start'}),80)}}
addEventListener('hashchange',()=>{pjSave();if(location.hash==='#tools')pjUi();if(!$('#home').hidden)pjHome()});

/* ---------- סולם לאלתור: הסולם על הצוואר (גיטרה, בס, אוקולילי) או על הקלידים, וצלילי האקורד שמתנגן עכשיו בטבעת אור. hk.scl ---------- */
const SCL=[['mp','פנטטונית מינור',[0,3,5,7,10]],['Mp','פנטטונית מז׳ור',[0,2,4,7,9]],['bl','בלוז',[0,3,5,6,7,10]],['nm','מינור טבעי',[0,2,3,5,7,8,10]],['hm','מינור הרמונית',[0,2,3,5,7,8,11]],['mj','מז׳ור',[0,2,4,5,7,9,11]],['dor','דורית',[0,2,3,5,7,9,10]],['mix','מיקסולידית',[0,2,4,5,7,9,10]],['hj','חיג׳אז (פריגית דומיננטית)',[0,1,4,5,7,8,10]]];
const SDG=['1','♭2','2','♭3','3','4','♭5','5','♭6','6','♭7','7'],SST={guitar:[64,59,55,50,45,40],bass:[43,38,33,28],uke:[69,64,60,67]},SLO={guitar:52,bass:36,uke:60,piano:60};
let SC=Object.assign({i:{piano:'piano',bass:'bass',uke:'uke',ukulele:'uke'}[PF.inst]||'guitar',r:9,s:'mp',d:false},load('scl',{}));
const scIv=s=>(SCL.find(x=>x[0]===s)||SCL[0])[2];
const scNm=(o,pc)=>{const iv=scIv(o.s),fl=(o.s==='bl'&&(pc-o.r+120)%12===6)||isFlat(o.r,iv.includes(3)&&!iv.includes(4));return chN((fl?FL:SH)[(pc+120)%12])};
function scSvg(o){const iv=scIv(o.s),pcs=iv.map(x=>(o.r+x)%12),ct=o.ct||[],L=lefty()&&o.i!=='piano',blue=o.s==='bl'?(o.r+6)%12:-1;
 const lab=pc=>o.d?SDG[(pc-o.r+120)%12]:scNm(o,pc);
 const dot=(x,y,pc,m,rr)=>{const inS=pcs.includes(pc),c=ct.includes(pc);if(!inS&&!c)return'';const k=!inS?'xo':pc===o.r?'rt':pc===blue?'bn':'sn';return`<g class="${k}${c?' ct':''}" data-m="${m}"><circle cx="${x}" cy="${y}" r="${rr}"/><text x="${x}" y="${y+3.6}" text-anchor="middle">${esc(lab(pc))}</text></g>`};
 if(o.i==='piano'){const W=14,ww=600/W,h=150,wk=[0,2,4,5,7,9,11],bk=[1,3,6,8,10];let a='',b='',d='';
  for(let i=0;i<W;i++){const m=60+12*Math.floor(i/7)+wk[i%7],x=i*ww;a+=`<rect x="${x+1}" y="4" width="${ww-2}" height="${h}" rx="5" class="wk" data-m="${m}"/>`;d+=dot(x+ww/2,h-16,m%12,m,10.5)}
  for(let i=0;i<W;i++){const o7=i%7;if(o7===2||o7===6)continue;const m=60+12*Math.floor(i/7)+wk[o7]+1,x=(i+1)*ww;b+=`<rect x="${x-ww*.3}" y="4" width="${ww*.6}" height="${h*.6}" rx="3" class="bk" data-m="${m}"/>`;d+=dot(x,h*.6-14,m%12,m,9.5)}
  return`<svg viewBox="0 0 600 ${h+8}" class="scK" role="img" aria-hidden="true">${a}${b}${d}</svg>`}
 if(o.v){const S=[...(SST[o.i]||SST.guitar)].reverse(),N=12,n=S.length,cw=o.i==='uke'||o.i==='bass'?62:50,W=cw*(n-1)+64,y0=34,fh=36,Hh=y0+N*fh+10,Y=f=>f?y0+(f-.5)*fh:y0-17,Xs=i=>32+(L?n-1-i:i)*cw;let g='';
  for(let f=1;f<=N;f++)g+=`<line x1="${Xs(0)}" y1="${y0+f*fh}" x2="${Xs(n-1)}" y2="${y0+f*fh}" class="fr"/>`;
  g+=`<line x1="${Math.min(Xs(0),Xs(n-1))-2}" y1="${y0}" x2="${Math.max(Xs(0),Xs(n-1))+2}" y2="${y0}" class="nut"/>`;
  S.forEach((m,i)=>{g+=`<line x1="${Xs(i)}" y1="${y0}" x2="${Xs(i)}" y2="${y0+N*fh}" class="st" style="stroke-width:${o.i==='bass'?2.8-i*.35:2-i*.22}"/>`});
  for(const f of[3,5,7,9,12])g+=`<text x="10" y="${Y(f)+4}" text-anchor="middle" class="fn">${f}</text>`;
  S.forEach((m,i)=>{for(let f=0;f<=N;f++)g+=dot(Xs(i),Y(f),(m+f)%12,m+f,12.5)});
  return`<svg viewBox="0 0 ${W} ${Hh}" class="scF scV" role="img" aria-hidden="true" style="max-width:${W*1.05}px">${g}</svg>`}
 const S=SST[o.i]||SST.guitar,N=12,x0=40,W=600,fw=(W-x0-12)/N,sp=27,top=16,H=top+(S.length-1)*sp+34,X=x=>L?W-x:x;let g='';
 for(let f=1;f<=N;f++)g+=`<line x1="${X(x0+f*fw)}" y1="${top}" x2="${X(x0+f*fw)}" y2="${top+(S.length-1)*sp}" class="fr"/>`;
 g+=`<line x1="${X(x0)}" y1="${top-2}" x2="${X(x0)}" y2="${top+(S.length-1)*sp+2}" class="nut"/>`;
 S.forEach((m,i)=>{g+=`<line x1="${X(x0)}" y1="${top+i*sp}" x2="${X(W-12)}" y2="${top+i*sp}" class="st" style="stroke-width:${o.i==='bass'?1.6+i*.35:.8+i*.22}"/>`});
 for(const f of[3,5,7,9,12])g+=`<text x="${X(x0+(f-.5)*fw)}" y="${H-6}" text-anchor="middle" class="fn">${f}</text>`;
 S.forEach((m,i)=>{for(let f=0;f<=N;f++){const x=f?x0+(f-.5)*fw:x0-17;g+=dot(X(x),top+i*sp,(m+f)%12,m+f,10)}});
 return`<svg viewBox="0 0 ${W} ${H}" class="scF" role="img" aria-hidden="true">${g}</svg>`}
function scMount(H,song){
 H.innerHTML=`<div class="scC"><label>שורש<select data-sr class="ltr">${SH.map((n,i)=>`<option value="${i}">${esc(chN(isFlat(i,false)?FL[i]:n))}</option>`).join('')}</select></label><label>סוג הסולם<select data-ss>${SCL.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></label></div>
 <div class="scI" role="group" aria-label="כלי">${[['guitar','גיטרה'],['bass','בס'],['uke','אוקולילי'],['piano','פסנתר']].map(([k,n])=>`<button type="button" class="btn" data-si="${k}" aria-pressed="false">${n}</button>`).join('')}</div>
 ${song?'<p class="scNow" data-snow aria-live="polite"><span>האקורד עכשיו:</span> <b class="ltr" data-scc>–</b></p>':''}<div class="scB" data-sb></div><p class="scN ltr" data-sn></p>
 <div class="scL"><span><i class="rt"></i>שורש</span><span><i class="sn"></i>בסולם</span>${song?'<span><i class="ct"></i>באקורד שמתנגן</span>':''}</div>
 <div class="row"><button type="button" class="btn gold" data-sp>השמע סולם</button><button type="button" class="btn" data-sd aria-pressed="false">מדרגות במקום שמות</button>${song?'<button type="button" class="btn" data-sk>חזרה לסולם השיר</button>':''}</div>`;
 const o=song?{...SC,ct:[]}:SC,sb=$('[data-sb]',H),sn=$('[data-sn]',H);
 const draw=()=>{o.v=innerWidth<600&&o.i!=='piano';sb.innerHTML=scSvg(o);const iv=scIv(o.s);sn.textContent=iv.map(x=>scNm(o,o.r+x)).join('  ');$('[data-sr]',H).value=o.r;$('[data-ss]',H).value=o.s;$$('[data-si]',H).forEach(b=>b.setAttribute('aria-pressed',b.dataset.si===o.i));$('[data-sd]',H).setAttribute('aria-pressed',o.d);
  sb.setAttribute('aria-label',(x=>document.documentElement.lang==='en'&&window.MS_I18N?(MS_I18N.tr(x)??x):x)($('[data-ss]',H).selectedOptions[0].textContent)+' '+scNm(o,o.r)+': '+sn.textContent)};
 const keep=()=>{SC.i=o.i;SC.d=o.d;if(!song){SC.r=o.r;SC.s=o.s}save('scl',{i:SC.i,r:SC.r,s:SC.s,d:SC.d})};
 const play1=(m,t,v)=>{if(o.i==='piano'){if(!smp('piano',m,t,v*.55,bus.tool,t+.5,.3))pluck(m,t,v,bus.tool)}else if(o.i==='bass'){if(!smp('bass',m,t,v*.9,bus.tool,t+.55,.2))pluck(m,t,v,bus.tool)}else pluck(m,t,v,bus.tool,o.i==='uke'?'nylon':undefined)};
 const kind=()=>o.i==='piano'?'piano':o.i==='bass'?'bass':o.i==='uke'?'nylon':gtrKind();
 H.onchange=e=>{if(e.target.matches('[data-sr]'))o.r=+e.target.value;else if(e.target.matches('[data-ss]'))o.s=e.target.value;else return;keep();draw()};
 H.onclick=e=>{const b=e.target.closest('button,[data-m]');if(!b)return;const d=b.dataset;
  if(d.si){o.i=d.si;keep();draw()}else if('sd'in d){o.d=!o.d;keep();draw()}else if('sk'in d){H._key();draw()}
  else if('sp'in d){audio();sInst(kind()).then(()=>{const lo=SLO[o.i]||52,r0=lo+((o.r-lo%12)+12)%12,iv=scIv(o.s),up=[...iv.map(x=>r0+x),r0+12],seq=[...up,...up.slice(0,-1).reverse()],t=ac.currentTime+.05;seq.forEach((m,j)=>play1(m,t+j*.27,j===0||j===iv.length?.85:.7))})}
  else if(d.m!=null){audio();const m=+d.m;sInst(kind()).then(()=>play1(m,ac.currentTime+.02,.8))}};
 H._key=()=>{if(!P.b)return;const min=!!P.b.km;o.r=P.b.kr;o.s=min?'mp':'Mp';const h=$('[data-sh]',H.closest('dialog')||H);if(h){const V=(P.b.kr+7)%12,maj5=min&&P.b.bars.some(B=>B.t&&B.t.r===V&&!/^(m|m7|dim|m7b5)$/.test(B.t.q));h.querySelector('[data-h1]').hidden=!min;h.querySelector('[data-h2]').hidden=min;h.querySelector('[data-h3]').hidden=!maj5}};
 H._ct=(pcs,name)=>{const k=pcs.join(',');if(k===H._k)return;H._k=k;o.ct=pcs;const c=$('[data-scc]',H);if(c)c.textContent=name||'–';draw()};
 H._draw=draw;if(song)H._key();draw();return H}
matchMedia('(max-width:599px)').addEventListener('change',()=>{for(const h of[$('#scT'),$('#scH')])if(h&&h._draw)h._draw()});
const scHost=$('#scT');if(scHost)scMount(scHost,0);
/* מעגל החמישיות: pick a key on the circle (outer ring major, inner ring the relative minor), see and hear its chords, and play common progressions in that key. Read-only, stores nothing. */
const COF=(()=>{const S=$('#cofS');if(!S)return null;const FLK=new Set([5,10,3,8,1]),o={r:0,mi:false,pi:-1,tm:0};
 const fl=()=>FLK.has(o.mi?(o.r+3)%12:o.r),nmK=(r,mi)=>chN(nm({r,q:mi?'m':'',b:null},0,FLK.has(mi?(r+3)%12:r))),
 MJ=[[0,'','I'],[2,'m','ii'],[4,'m','iii'],[5,'','IV'],[7,'','V'],[9,'m','vi'],[11,'dim','vii°']],
 MN=[[0,'m','i'],[2,'dim','ii°'],[3,'','III'],[5,'m','iv'],[7,'m','v'],[8,'','VI'],[10,'','VII'],[7,'7','V7',1]],
 PR={0:[['I–V–vi–IV',[0,4,5,3]],['I–vi–IV–V',[0,5,3,4]],['I–IV–V–I',[0,3,4,0]],['ii–V–I',[1,4,0,0]],['vi–IV–I–V',[5,3,0,4]]],1:[['i–VI–III–VII',[0,5,2,6]],['i–iv–V7–i',[0,3,7,0]],['i–VII–VI–V7',[0,6,5,7]],['i–iv–VII–III',[0,3,6,2]],['iv–v–i',[3,4,0,0]]]};
 const ch=()=>(o.mi?MN:MJ).map(([d,q,rn,h])=>({c:{r:(o.r+d)%12,q,b:null},rn,h}));
 const arc=(a0,a1,r0,r1)=>{const p=(a,r)=>[160+r*Math.sin(a),160-r*Math.cos(a)].map(v=>v.toFixed(2)).join(' ');return`M${p(a0,r1)}A${r1} ${r1} 0 0 1 ${p(a1,r1)}L${p(a1,r0)}A${r0} ${r0} 0 0 0 ${p(a0,r0)}Z`};
 let h='';for(let i=0;i<12;i++){const a0=(i-.5)*Math.PI/6,a1=(i+.5)*Math.PI/6,r=(i*7)%12,m=(r+9)%12,tp=(a,rr)=>`x="${(160+rr*Math.sin(i*Math.PI/6)).toFixed(1)}" y="${(160-rr*Math.cos(i*Math.PI/6)).toFixed(1)}"`;
  h+=`<g class="o" tabindex="0" role="button" data-r="${r}" data-mi="0" aria-label="סולם ${esc(nmK(r,0))} מז׳ור"><path d="${arc(a0,a1,104,152)}"/><text ${tp(0,128)}>${esc(r===6?'F♯/G♭':nmK(r,0))}</text></g><g class="i" tabindex="0" role="button" data-r="${m}" data-mi="1" aria-label="סולם ${esc(nmK(m,1))} מינור"><path d="${arc(a0,a1,66,104)}"/><text ${tp(0,85)}>${esc(nmK(m,1))}</text></g>`}
 S.innerHTML=h+'<text class="ctr" x="160" y="152" id="cofN"></text><text class="cts" x="160" y="182" id="cofM"></text>';
 const stop=()=>{clearTimeout(o.tm);o.tm=0;o.pi=-1;$$('#cofP .btn').forEach(b=>b.classList.remove('on'));$$('#cofC button').forEach(b=>b.classList.remove('on'))};
 const show=(x,on)=>{$('#cofDg').innerHTML=`<strong class="ltr">${esc(chN(nm(x.c,0,fl())))}</strong>${dg(x.c)}`;$$('#cofC button').forEach((b,i)=>b.classList.toggle('on',i===on))};
 const draw=()=>{const rel=o.mi?(o.r+3)%12:o.r,nb=new Set([(rel+5)%12+'0',(rel+7)%12+'0',rel+'0',(rel+9)%12+'1',(rel+2)%12+'1',(rel+4)%12+'1']);
  $$('#cofS g').forEach(g=>{const k=g.dataset.r+g.dataset.mi,on=+g.dataset.r===o.r&&(g.dataset.mi==='1')===o.mi;g.classList.toggle('on',on);g.classList.toggle('nb',!on&&nb.has(k));g.setAttribute('aria-pressed',on)});
  $('#cofN').textContent=nmK(o.r,o.mi);$('#cofM').textContent=o.mi?'MINOR':'MAJOR';
  const C=ch();$('#cofC').className='cofC'+(o.mi?' m8':'');$('#cofC').innerHTML=C.map((x,i)=>`<button type="button" data-ci="${i}"${x.h?' class="hx"':''} aria-label="${esc(x.rn)}: ${esc(chN(nm(x.c,0,fl())))}"><small class="ltr">${esc(x.rn)}</small><strong class="ltr">${esc(chN(nm(x.c,0,fl())))}</strong></button>`).join('');
  $('#cofH').textContent=o.mi?'במינור, האקורד V7 (מסומן בקו מקווקו) בא מהמינור ההרמוני ומחזיר הביתה בכוח, כמו E7 ב-Am.':'הסולמות שמסומנים במעגל הם השכנים: IV ו-V מימין ומשמאל, והמינורים ii, iii ו-vi בפנים.';
  $('#cofP').innerHTML=PR[o.mi?1:0].map(([n,s],i)=>`<button class="btn" type="button" data-pi="${i}" aria-label="נגן את המהלך ${esc(s.map(k=>chN(nm(C[k].c,0,fl()))).join(' '))}"><span class="ltr" style="color:inherit">${esc(n)}</span></button>`).join('');
  show(C[0],-1);
  const sk=$('#cofK');if(sk){const sg=P.song&&P.b&&P.b.bars&&P.b.bars.length?{r:P.b.kr,mi:!!P.b.km}:null;sk.innerHTML=sg?`<button class="btn" type="button" data-sg><span>הסולם של השיר:</span> <bdi class="ltr">${esc(nmK(sg.r,sg.mi))}</bdi></button><span class="small"><bdi>${esc(P.song.title||'')}</bdi></span>`:'';if(sg)sk.querySelector('[data-sg]').onclick=()=>{stop();o.r=sg.r;o.mi=sg.mi;draw()}}};
 const pick=g=>{if(!g)return;stop();o.r=+g.dataset.r;o.mi=g.dataset.mi==='1';draw();audio();strum({r:o.r,q:o.mi?'m':'',b:null})};
 S.onclick=e=>pick(e.target.closest('g'));S.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(e.target.closest('g'))}};
 $('#cofC').onclick=e=>{const b=e.target.closest('[data-ci]');if(!b)return;stop();const x=ch()[+b.dataset.ci];show(x,+b.dataset.ci);audio();strum(x.c)};
 $('#cofP').onclick=e=>{const b=e.target.closest('[data-pi]');if(!b)return;const i=+b.dataset.pi;if(o.pi===i){stop();return}stop();o.pi=i;b.classList.add('on');const C=ch(),sq=PR[o.mi?1:0][i][1];let n=0;audio();
  const step=()=>{if(o.pi!==i)return;if(n>=sq.length*2){stop();return}const k=sq[Math.floor(n/2)];if(n%2===0)show(C[k],k);strum(C[k].c);n++;o.tm=setTimeout(step,n%2?650:550)};step()};
 if(P.song&&P.b&&P.b.bars&&P.b.bars.length){o.r=P.b.kr;o.mi=!!P.b.km}draw();
 addEventListener('hashchange',()=>{if(location.hash==='#tools')draw();else stop()});return{draw,stop,set:(r,mi)=>{stop();o.r=r;o.mi=!!mi;draw()}}})();
/* באיזה סולם השיר?: כותבים מהלך אקורדים, והאתר מדרג את 24 הסולמות לפי התאמה, מסמן לכל אקורד ספרה רומית ותפקיד (טוניקה, סאב-דומיננטה, דומיננטה, דומיננטה משנית, מושאל מהמינור), ומראה את צלילי הסולם, האקורדים שלו וסולם לאלתור. נשמר ב-hk.kf */
(()=>{const BX=$('#kfBox');if(!BX)return;
 let KF=Object.assign({t:'G D Em C'},load('kf',{}));if(typeof KF.t!=='string')KF.t='G D Em C';KF.t=KF.t.slice(0,240);
 let res=null,pick=-1,tms=[],playing=0;const kfSave=()=>save('kf',{t:KF.t});
 const EX=['G D Em C','Am F C G','Dm Bb F C','E A B7 E','Am Dm E7 Am','C E7 Am F','D A Bm G'];
 const SC={0:[0,2,4,5,7,9,11],1:[0,2,3,5,7,8,10]};
 const fam=q=>/^(m|m7)$/.test(q)?'m':/^(dim|m7b5)$/.test(q)?'d':q==='7'?'7':q==='aug'?'a':/^sus/.test(q)?'s':'M';
 /* diatonic table: degree -> [roman, allowed families, role] */
 const DIA={0:{0:['I','Ms','הבית (טוניקה)'],2:['ii','m','הכנה למתח'],4:['iii','m','צבע, קרוב לבית'],5:['IV','Ms','יציאה מהבית (סאב-דומיננטה)'],7:['V','M7s','מתח שחוזר הביתה (דומיננטה)'],9:['vi','m','מנוחה רכה (המינור המקביל)'],11:['vii°','d','מתח (דומיננטה)']},
  1:{0:['i','m','הבית (טוניקה)'],2:['ii°','d','הכנה למתח'],3:['III','Ms','מנוחה (המז׳ור המקביל)'],5:['iv','m','יציאה מהבית (סאב-דומיננטה)'],7:['v','m','דומיננטה רכה'],8:['VI','Ms','יציאה רכה'],10:['VII','M7s','מעבר וצבע']}};
 const V7MIN=['V','M7','מתח שחוזר הביתה (דומיננטה)'];
 const RN=['I','♭II','II','♭III','III','IV','♯IV','V','♭VI','VI','♭VII','VII'];
 const rnOf=(d,c)=>{const f=fam(c.q);let r=RN[d];if(f==='m'||f==='d')r=r.toLowerCase();if(f==='d')r+='°';if(f==='a')r+='+';return r};
 const qSfx=q=>q==='7'?'7':q==='m7'?'7':q==='maj7'?'maj7':q==='m7b5'?'ø7':'';
 const diaOf=(k,c)=>{const d=((c.r-k.r)%12+12)%12,f=fam(c.q);let e=DIA[k.mi][d];if(k.mi&&d===7&&(f==='M'||f==='7'))e=V7MIN;if(e&&e[1].includes(f))return{d,e};return null};
 const tok=t=>String(t||'').replace(/[[\]|,;–—()]/g,' ').split(/\s+/).map(chCl).filter(x=>x&&x!=='-'&&!/^[x×]\d+$/i.test(x)&&!/^%$/.test(x)).slice(0,64);
 const isTon=(k,c)=>c.r===k.r&&(k.mi?fam(c.q)==='m':/^[Ms]$/.test(fam(c.q)));
 const part=(k,c)=>{const f=fam(c.q),d=((c.r-k.r)%12+12)%12;if(f==='M'||f==='7'){const td=((c.r+5-k.r)%12+12)%12;if(td&&(k.mi?[3,5,8,10]:[2,5,7,9]).includes(td))return .8;if(td&&!k.mi&&td===4)return .3}if(!k.mi&&((d===10||d===8||d===3)&&(f==='M'||f==='7')||d===5&&f==='m'))return .5;return 0};
 function rank(L){const out=[];for(let r=0;r<12;r++)for(const mi of[0,1]){const k={r,mi};let fit=0;const seen=new Set();let sc=0;
   for(const x of L){if(diaOf(k,x.c)){fit++;sc+=1}else sc+=part(k,x.c)}
   const fi=L[0].c,la=L[L.length-1].c;if(isTon(k,fi))sc+=1.6;if(isTon(k,la))sc+=1.3;
   const U=[...new Map(L.map(x=>[x.n,x.c])).values()];if(U.some(c=>isTon(k,c)))sc+=.8;
   if(U.some(c=>c.r===(r+7)%12&&/^[M7]$/.test(fam(c.q))))sc+=.6;if(mi&&U.some(c=>c.r===(r+7)%12&&fam(c.q)==='7'))sc+=.5;
   if(U.some(c=>c.r===(r+5)%12&&diaOf(k,c)))sc+=.3;
   out.push({k,fit,sc:sc/L.length*10+sc*.01})}
  return out.sort((a,b)=>b.sc-a.sc||b.fit-a.fit)}
 const kFl=k=>isFlat(k.r,!!k.mi);
 const cName=(x,k)=>chN(nm(x.c,0,/^[A-G]b/.test(x.n)?true:/^[A-G]#/.test(x.n)?false:kFl(k)));
 const kName=k=>chN(nm({r:k.r,q:'',b:null},0,kFl(k)));
 const pcN=(pc,k)=>chN((kFl(k)?FL:SH)[(pc%12+12)%12]);
 function role(k,x){const c=x.c,dd=diaOf(k,c),d=((c.r-k.r)%12+12)%12,f=fam(c.q);
  if(dd)return{rn:dd.e[0]+qSfx(c.q),r:dd.e[2],in:1};
  if(f==='M'||f==='7'){const t=(c.r+5)%12,td=((t-k.r)%12+12)%12,te=(k.mi&&td===7)?V7MIN:DIA[k.mi][td];if(te&&td!==0&&!te[1].startsWith('d')){return{rn:'V'+(f==='7'?'7':'')+'/'+te[0],r:'דומיננטה משנית, מובילה אל',to:{r:t,q:/^[a-z]/.test(te[0])?'m':te[0].includes('°')?'dim':''},in:0}}}
  if(!k.mi){const bor={3:'M',8:'M',10:'M',5:'m',0:'m',2:'d'}[d];if(bor&&bor===(f==='7'?'M':f==='s'?'M':f))return{rn:rnOf(d,c)+qSfx(c.q),r:'מושאל מהמינור',in:0}}
  if(k.mi&&d===5&&(f==='M'||f==='7'))return{rn:'IV'+qSfx(c.q),r:'צבע מהמינור הדורי',in:0};
  if(k.mi&&d===0&&(f==='M'||f==='7'))return{rn:'I'+qSfx(c.q),r:'הבית במז׳ור (טרצה פיקרדית)',in:0};
  return{rn:rnOf(d,c)+qSfx(c.q),r:'מחוץ לסולם',in:0}}
 function run(){stop();const toks=tok(KF.t),bad=toks.filter(x=>!parse(x)),L=toks.filter(x=>parse(x)).map(x=>({n:x,c:parse(x)}));const R=$('#kfR',BX),Lw=$('#kfL',BX),X=$('#kfX',BX);
  $('#kfGo',BX).disabled=L.length<2;$('#kfCf',BX).disabled=!L.length;
  if(!L.length){res=null;Lw.innerHTML='';X.innerHTML='';R.innerHTML=bad.length?`<p class="kfS"><span>לא הבנתי:</span> <bdi class="ltr">${esc(bad.join(' '))}</bdi></p>`:'<p class="kfS"><span>כתוב את האקורדים של השיר</span></p>';qui();return}
  const rk=rank(L);if(!res||res.t!==KF.t)pick=-1;const top=rk[0],alts=rk.slice(1).filter(a=>a.sc>=top.sc*.8&&a.fit>=top.fit-1).sort((a,b)=>b.fit-a.fit||b.sc-a.sc).slice(0,2);
  const cur=pick>=0&&rk[pick]?rk[pick]:top;res={t:KF.t,L,rk,cur,alts};draw(bad);qui()}
 function draw(bad){const{L,cur,alts,rk}=res,k=cur.k,R=$('#kfR',BX),U=[];const cnt={};for(const x of L){const key=x.n;if(!(key in cnt)){cnt[key]=0;U.push(x)}cnt[key]++}
  const fitU=U.filter(x=>diaOf(k,x.c)).length,isTop=cur===rk[0];
  R.innerHTML=`<p class="kfK"><bdi>${esc(kName(k))}</bdi><span>${k.mi?'מינור':'מז׳ור'}</span></p>`+
   `<p class="kfS"><b>${cur.fit}</b> <span>מתוך</span> <b>${L.length}</b> <span>אקורדים במהלך שייכים לסולם</span>${cur.fit<L.length*.7?' <span>(כנראה יש מעבר לסולם אחר באמצע)</span>':''}</p>`+
   (bad&&bad.length?`<p class="kfS"><span>לא הבנתי:</span> <bdi class="ltr">${esc(bad.join(' '))}</bdi></p>`:'')+
   ((alts.length||!isTop)?`<div class="kfA"><span>${isTop?'אפשרות נוספת:':'האפשרות הראשונה:'}</span>${(isTop?alts:[rk[0]]).map(a=>`<button type="button" class="btn" data-ka="${rk.indexOf(a)}"><bdi>${esc(kName(a.k))}</bdi> <span>${a.k.mi?'מינור':'מז׳ור'}</span></button>`).join('')}</div>`:'');
  $('#kfL',BX).innerHTML=U.map((x,i)=>{const r=role(k,x);return`<button type="button" class="kfC${r.in?'':' out'}" data-kc="${i}"><span class="t"><strong>${esc(cName(x,k))}</strong>${cnt[x.n]>1?`<span class="x">×${cnt[x.n]}</span>`:''}<span class="rn">${esc(r.rn)}</span></span><small><span>${r.r}</span>${r.to?` <bdi class="ltr">${esc(chN(nm(r.to,0,kFl(k))))}</bdi>`:''}</small></button>`}).join('');
  res.U=U;
  const S=SC[k.mi].map(i=>(k.r+i)%12),D=Object.entries(DIA[k.mi]).map(([d,e])=>({d:+d,rn:e[0],c:{r:(k.r+ +d)%12,q:e[1][0]==='m'?'m':e[1][0]==='d'?'dim':'',b:null}}));if(k.mi)D.push({d:7,rn:'V7',c:{r:(k.r+7)%12,q:'7',b:null}});
  const used=new Set(U.map(x=>x.c.r+'|'+(fam(x.c.q)==='7'?'M':fam(x.c.q))));res.D=D;
  const rel=k.mi?{r:(k.r+3)%12,mi:0}:{r:(k.r+9)%12,mi:1};
  $('#kfX',BX).innerHTML=`<h4>הצלילים בסולם</h4><p class="kfN">${S.map((p,i)=>i?esc(pcN(p,k)):`<b>${esc(pcN(p,k))}</b>`).join(' ')}</p>`+
   `<h4>כל האקורדים בסולם</h4><div class="kfD" role="group" aria-label="כל האקורדים בסולם">${D.map((x,i)=>`<button type="button" class="btn${used.has(x.c.r+'|'+(x.c.q==='7'?'M':fam(x.c.q)))?' in':''}" data-kd="${i}"><small>${esc(x.rn)}</small><b>${esc(chN(nm(x.c,0,kFl(k))))}</b></button>`).join('')}</div>`+
   `<h4>לאלתור</h4><p class="kfP">${k.mi?`<span>פנטטוני מינור של</span> <bdi>${esc(kName(k))}m</bdi><span>, או המינור הטבעי. מעל V7 אפשר להוסיף את הצליל</span> <bdi>${esc(pcN(k.r+11,k))}</bdi>`:`<span>פנטטוני מז׳ור של</span> <bdi>${esc(kName(k))}</bdi><span>, או פנטטוני מינור של</span> <bdi>${esc(kName(rel))}m</bdi><span> (המינור המקביל: אותם צלילים)</span>`}</p>`}
 function qui(){$('#kfQ',BX).innerHTML=EX.map(q=>`<button type="button" class="btn" data-kq="${q}" aria-pressed="${tok(KF.t).join(' ')===q}">${esc(q.split(' ').map(chN).join(' '))}</button>`).join('');sgB()}
 function sgB(){const B=(P.b&&P.b.bars||[]).filter(b=>b&&b.name);$('#kfSg',BX).hidden=!(P.song&&B.length>1)}
 function mark(el){$$('.kfC,.kfD .btn',BX).forEach(b=>b.classList.toggle('on',b===el))}
 function stop(){tms.forEach(clearTimeout);tms=[];playing=0;mark(null);const g=$('#kfGo',BX);if(g)g.textContent='השמע את המהלך'}
 function playSeq(){if(!res)return;stop();if(P.on)pause();audio();playing=1;$('#kfGo',BX).textContent='עצור';const L=res.L.slice(0,32),U=res.U;
  L.forEach((x,i)=>tms.push(setTimeout(()=>{strum(x.c);mark($(`.kfC[data-kc="${U.findIndex(u=>u.n===x.n)}"]`,BX))},i*900)));
  tms.push(setTimeout(stop,L.length*900+600))}
 BX.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!BX.contains(b))return;const d=b.dataset;
  if(d.kq){KF.t=d.kq;$('#kfI',BX).value=KF.t;kfSave();run()}
  else if(d.ka!=null){pick=+d.ka;res.cur=res.rk[pick];draw()}
  else if(d.kc!=null&&res){stop();audio();strum(res.U[+d.kc].c);mark(b)}
  else if(d.kd!=null&&res){stop();audio();strum(res.D[+d.kd].c);mark(b)}
  else if(b.id==='kfGo'){playing?stop():playSeq()}
  else if(b.id==='kfSg'){const B=(P.b&&P.b.bars||[]).map(x=>x&&x.name).filter(Boolean),o=[];for(const n of B){if(o[o.length-1]!==n)o.push(n);if(o.length>=48)break}if(o.length<1)return;KF.t=o.join(' ');$('#kfI',BX).value=KF.t;kfSave();run()}
  else if(b.id==='kfCf'&&res&&typeof COF!=='undefined'&&COF&&COF.set){COF.set(res.cur.k.r,!!res.cur.k.mi);const c=$('#cofBox');if(c)c.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}});
 const I=$('#kfI',BX);I.value=KF.t;let tt=0;I.oninput=()=>{KF.t=I.value.slice(0,240);kfSave();clearTimeout(tt);tt=setTimeout(run,180)};
 addEventListener('hashchange',()=>{if(location.hash==='#tools')sgB();else stop()});run()})();

/* "מה שם האקורד?": the player marks notes on a neck or a keyboard, and the site names the chord. Kept in memory only, no new storage key. */
(()=>{const B=document.getElementById('cnBox');if(!B)return;
const CT=[['',[0,4,7],0,'מז׳ור'],['m',[0,3,7],0,'מינור'],['5',[0,7],.8,'אקורד קווינטה (פאוור קורד)'],['7',[0,4,7,10],1,'ספט דומיננטי'],['m7',[0,3,7,10],1,'מינור ספט'],['maj7',[0,4,7,11],1.2,'מז׳ור ספט'],['sus4',[0,5,7],1.3,'קוורטה במקום טרצה'],['sus2',[0,2,7],1.4,'סקונדה במקום טרצה'],['6',[0,4,7,9],1.5,'מז׳ור עם סקסטה'],['m6',[0,3,7,9],1.6,'מינור עם סקסטה'],['dim',[0,3,6],1.5,'מוקטן'],['m7b5',[0,3,6,10],1.6,'חצי מוקטן'],['dim7',[0,3,6,9],1.7,'מוקטן ספט'],['aug',[0,4,8],1.7,'מוגדל'],['add9',[0,2,4,7],1.8,'מז׳ור עם נונה'],['m(add9)',[0,2,3,7],1.9,'מינור עם נונה'],['7sus4',[0,5,7,10],2,'ספט עם קוורטה'],['9',[0,2,4,7,10],2.1,'נונה דומיננטי'],['m9',[0,2,3,7,10],2.2,'מינור נונה'],['maj9',[0,2,4,7,11],2.3,'מז׳ור נונה'],['mmaj7',[0,3,7,11],2.4,'מינור עם ספט גדולה'],['6/9',[0,2,4,7,9],2.5,'מז׳ור עם סקסטה ונונה'],['7b9',[0,1,4,7,10],2.8,'ספט עם נונה קטנה'],['7#9',[0,3,4,7,10],2.9,'ספט עם נונה מוגדלת'],['add11',[0,4,5,7],2,'מז׳ור עם קוורטה'],['m(add11)',[0,3,5,7],2,'מינור עם קוורטה']];
const IVN=['אוניסון','סקונדה קטנה','סקונדה גדולה','טרצה קטנה','טרצה גדולה','קוורטה','טריטון','קווינטה','סקסטה קטנה','סקסטה גדולה','ספטימה קטנה','ספטימה גדולה'];
const LET={guitar:['e','B','G','D','A','E'],uke:['A','E','C','G']},NF=12;
const o={i:{piano:'piano',keys:'piano',uke:'uke',ukulele:'uke'}[PF.inst]||'guitar',g:{guitar:[0,1,2,2,0,null],uke:[0,0,0,2]},p:new Set([57,60,64]),v:null,root:-1};
const H=(id)=>document.getElementById(id);
const fl0=(r,q)=>isFlat(r,/^m(?!aj)|dim|m7b5/.test(q));
const nn=(pc,fl)=>(fl?FL:SH)[(pc+120)%12];
const midis=()=>{if(o.i==='piano')return[...o.p].sort((a,b)=>a-b);const S=SST[o.i];return o.g[o.i].map((f,i)=>f==null?null:S[i]+f).filter(m=>m!=null).sort((a,b)=>a-b)};
function name(ms){const pcs=[...new Set(ms.map(m=>m%12))],bass=o.i==='uke'?-1:ms.length?ms[0]%12:-1,R=[];
 for(const r of pcs){const S=new Set(pcs.map(p=>(p-r+12)%12));for(const[q,T,c,d]of CT){if(![...S].every(x=>T.includes(x)))continue;const miss=T.filter(x=>!S.has(x));if(miss.length&&!(miss.length===1&&miss[0]===7&&T.length>=4&&(S.size>=4||r===bass||bass<0)))continue;
  const sl=bass>=0&&bass!==r,fl=fl0(r,q);R.push({r,q,d,sl,s:c+(miss.length?.6:0)+(sl?2:0),n:nn(r,fl)+q+(sl?'/'+nn(bass,fl):''),fl})}}
 R.sort((a,b)=>a.s-b.s);const seen=new Set();return R.filter(x=>!seen.has(x.n)&&seen.add(x.n))}
const DGL=(iv,q)=>iv===2&&/sus2/.test(q)?'2':iv===5&&/sus4/.test(q)?'4':iv===9&&/dim7/.test(q)?'𝄫7':iv===8&&q==='aug'?'♯5':['1','♭9','9','♭3','3','4','♭5','5','♭6','6','♭7','7'][iv];
function shp(){if(o.i==='piano')return'';const g=[...o.g[o.i]].reverse(),w=g.some(f=>f!=null&&f>9);return g.map(f=>f==null?'x':f).join(w?' ':'')}
function result(){const ms=midis(),pcs=[...new Set(ms.map(m=>m%12))],N=H('cnN'),M=H('cnM'),A=H('cnA'),T=H('cnT');o.root=-1;o.fl=false;N.classList.remove('q');A.innerHTML='';
 const sh=shp(),shH=sh?`<span><span>צורה:</span> <bdi class="ltr" dir="ltr">${esc(sh)}</bdi></span>`:'';
 if(pcs.length<2){N.textContent=pcs.length?chN(nn(pcs[0],0)):'–';N.classList.toggle('q',!pcs.length);M.textContent=pcs.length?'צליל בודד. סמן עוד צלילים.':'סמן לפחות שני צלילים.';T.innerHTML=shH;return}
 const R=name(ms),fl=o.fl=R.length?R[0].fl:false,notes=[];for(const m of R.length?[...ms].sort((x,y)=>(x-R[0].r+120)%12-(y-R[0].r+120)%12):ms){const n=nn(m%12,fl);if(!notes.includes(n))notes.push(n)}
 const nH=`<span><span>צלילים:</span> <bdi class="ltr" dir="ltr">${esc(notes.map(chN).join(' '))}</bdi></span>`;
 if(pcs.length===2&&(!R.length||R[0].q!=='5')){const lo=ms[0]%12,hi=ms.find(m=>m%12!==lo)%12,iv=(hi-lo+12)%12;N.textContent=chN(nn(lo,fl))+' + '+chN(nn(hi,fl));M.innerHTML=`<span>מרווח:</span> <span>${IVN[iv]}</span>`;A.innerHTML='<span>עוד צליל אחד והאקורד יקבל שם.</span>';T.innerHTML=nH+shH;return}
 if(!R.length){N.textContent='?';N.classList.add('q');M.textContent='לא מצאתי לצלילים האלה שם מוכר. אולי חסר צליל, או שיש צליל אחד יותר מדי.';T.innerHTML=nH+shH;return}
 const b=R[0];o.root=b.r;N.textContent=chN(b.n);
 M.innerHTML=`<span>${esc(b.d)}</span>`+(b.sl?' <span>· הבס הוא לא השורש, ולכן הוא כתוב אחרי הקו.</span>':'');
 const al=R.slice(1).filter(x=>x.s<b.s+3.5).slice(0,3);if(al.length)A.innerHTML=`<span>אפשר לקרוא לו גם:</span> <bdi class="ltr" dir="ltr">${esc(al.map(x=>chN(x.n)).join(' · '))}</bdi>`;
 const ivs=[...new Set(pcs.map(p=>(p-b.r+12)%12))].sort((x,y)=>x-y);
 T.innerHTML=nH+`<span><span>מדרגות:</span> <bdi class="ltr" dir="ltr">${esc(ivs.map(x=>DGL(x,b.q)).join(' '))}</bdi></span>`+shH}
function dot(x,y,m,r,op){const pc=m%12,k=(pc===o.root?'rt':'sn')+(op?' op':'');return`<g class="dt ${k}"><circle cx="${x}" cy="${y}" r="${r}"/><text x="${x}" y="${y+3.6}" text-anchor="middle">${esc(chN(nn(pc,o.fl)))}</text></g>`}
function neck(){const S=SST[o.i],n=S.length,G=o.g[o.i],L=lefty();o.v=innerWidth<600;let g='',h='';
 if(o.v){const cw=o.i==='uke'?62:50,W=cw*(n-1)+64,y0=40,fh=31,Hh=y0+NF*fh+10,Y=f=>f?y0+(f-.5)*fh:y0-19,Xs=i=>32+(L?i:n-1-i)*cw;
  for(let f=1;f<=NF;f++)g+=`<line x1="${Xs(0)}" y1="${y0+f*fh}" x2="${Xs(n-1)}" y2="${y0+f*fh}" class="fr"/>`;
  g+=`<line x1="${Math.min(Xs(0),Xs(n-1))-2}" y1="${y0}" x2="${Math.max(Xs(0),Xs(n-1))+2}" y2="${y0}" class="nut"/>`;
  S.forEach((m,i)=>{g+=`<line x1="${Xs(i)}" y1="${y0}" x2="${Xs(i)}" y2="${y0+NF*fh}" class="st" style="stroke-width:${.8+i*.22}"/>`});
  for(const f of[3,5,7,9,12])g+=`<text x="10" y="${Y(f)+4}" text-anchor="middle" class="fn">${f}</text>`;
  S.forEach((m,i)=>{for(let f=0;f<=NF;f++)h+=`<rect class="hz" data-s="${i}" data-f="${f}" x="${Xs(i)-cw/2}" y="${f?y0+(f-1)*fh:0}" width="${cw}" height="${f?fh:y0}"/>`;
   const f=G[i];g+=f==null?`<text class="mx" x="${Xs(i)}" y="${Y(0)+5}" text-anchor="middle">×</text>`:dot(Xs(i),Y(f),m+f,12.5,!f)});
  return`<svg viewBox="0 0 ${W} ${Hh}" class="scF scV" role="img" aria-hidden="true" style="max-width:${W*1.1}px">${g}${h}</svg>`}
 const x0=46,W=600,fw=(W-x0-12)/NF,sp=28,top=18,Hh=top+(n-1)*sp+34,X=x=>L?W-x:x,cx=f=>f?x0+(f-.5)*fw:x0-20;
 for(let f=1;f<=NF;f++)g+=`<line x1="${X(x0+f*fw)}" y1="${top}" x2="${X(x0+f*fw)}" y2="${top+(n-1)*sp}" class="fr"/>`;
 g+=`<line x1="${X(x0)}" y1="${top-2}" x2="${X(x0)}" y2="${top+(n-1)*sp+2}" class="nut"/>`;
 S.forEach((m,i)=>{g+=`<line x1="${X(x0)}" y1="${top+i*sp}" x2="${X(W-12)}" y2="${top+i*sp}" class="st" style="stroke-width:${.8+i*.22}"/>`});
 for(const f of[3,5,7,9,12])g+=`<text x="${X(x0+(f-.5)*fw)}" y="${Hh-6}" text-anchor="middle" class="fn">${f}</text>`;
 S.forEach((m,i)=>{for(let f=0;f<=NF;f++){const a=f?x0+(f-1)*fw:0,w=f?fw:x0;h+=`<rect class="hz" data-s="${i}" data-f="${f}" x="${L?W-a-w:a}" y="${top+i*sp-sp/2}" width="${w}" height="${sp}"/>`}
  const f=G[i];g+=f==null?`<text class="mx" x="${X(cx(0))}" y="${top+i*sp+5}" text-anchor="middle">×</text>`:dot(X(cx(f)),top+i*sp,m+f,10.5,!f)});
 return`<svg viewBox="0 0 ${W} ${Hh}" class="scF" role="img" aria-hidden="true">${g}${h}</svg>`}
function keys(){const Wn=14,ww=600/Wn,h=150,wk=[0,2,4,5,7,9,11],LO=48;let a='',b='',d='';const lb=m=>nn(m%12,0)+(Math.floor(m/12)-1);
 for(let i=0;i<Wn;i++){const m=LO+12*Math.floor(i/7)+wk[i%7],x=i*ww,on=o.p.has(m);a+=`<g class="ky${on?' on':''}" data-m="${m}" tabindex="0" role="button" aria-pressed="${on}" aria-label="${lb(m)}"><rect x="${x+1}" y="4" width="${ww-2}" height="${h}" rx="5" class="wk"/></g>`;if(on)d+=dot(x+ww/2,h-16,m,10.5)}
 for(let i=0;i<Wn;i++){const s=i%7;if(s===2||s===6)continue;const m=LO+12*Math.floor(i/7)+wk[s]+1,x=(i+1)*ww,on=o.p.has(m);b+=`<g class="ky${on?' on':''}" data-m="${m}" tabindex="0" role="button" aria-pressed="${on}" aria-label="${lb(m)}"><rect x="${x-ww*.3}" y="4" width="${ww*.6}" height="${h*.6}" rx="3" class="bk"/></g>`;if(on)d+=dot(x,h*.6-14,m,9.5)}
 return`<svg viewBox="0 0 600 ${h+8}" class="scK" role="group" aria-label="קלידים">${a}${b}${d}</svg>`}
function sels(){const S=H('cnS');if(o.i==='piano'){S.hidden=true;S.innerHTML='';return}S.hidden=false;const n=SST[o.i].length,G=o.g[o.i];let s='';
 for(let i=n-1;i>=0;i--){const l=LET[o.i][i];s+=`<label><span class="ltr">${l}</span><select data-s="${i}" class="ltr" aria-label="מיתר ${i+1}, ${l}"><option value="">×</option>${Array.from({length:NF+1},(_,f)=>`<option value="${f}"${G[i]===f?' selected':''}>${f}</option>`).join('')}</select></label>`}S.innerHTML=s}
function draw(full){result();const C=H('cnB');C.className='cnB scB';C.innerHTML=o.i==='piano'?keys():neck();if(full!==false)sels();else if(o.i!=='piano'){const G=o.g[o.i];for(const e of H('cnS').querySelectorAll('select'))e.value=G[+e.dataset.s]==null?'':G[+e.dataset.s]}
 for(const b of B.querySelectorAll('[data-ci]'))b.setAttribute('aria-pressed',b.dataset.ci===o.i);
 H('cnHint').textContent=o.i==='piano'?'הקש על קלידים כדי לסמן אותם, ושוב כדי להסיר. הצליל הנמוך ביותר הוא הבס.':'הקש על שריג כדי לסמן אותו, ושוב כדי להסיר. הקשה על המקום שלפני השריג הראשון מסמנת מיתר פתוח. מיתר בלי סימון לא מנוגן, ואפשר גם לבחור שריג בתיבות שמתחת.'}
const kind=()=>o.i==='piano'?'piano':o.i==='uke'?'nylon':gtrKind();
const one=(m,t,v)=>{if(o.i==='piano'){if(!smp('piano',m,t,v*.55,bus.tool,t+1.6,.3))pluck(m,t,v,bus.tool)}else pluck(m,t,v,bus.tool,o.i==='uke'?'nylon':undefined)};
const hear=ms=>{if(!ms.length)return;audio();sInst(kind()).then(()=>{const t=ac.currentTime+.03;ms.forEach((m,j)=>one(m,t+j*(o.i==='piano'?.012:.035),.5))}).catch(()=>{})};
const setF=(i,f)=>{const G=o.g[o.i];G[i]=G[i]===f?null:f;draw(false);if(G[i]!=null)hear([SST[o.i][i]+G[i]])};
const setK=m=>{if(o.p.has(m))o.p.delete(m);else{o.p.add(m);hear([m])}draw(false);const k=H('cnB').querySelector(`[data-m="${m}"]`);if(k&&document.activeElement===document.body)k.focus()};
H('cnB').addEventListener('click',e=>{const r=e.target.closest('.hz');if(r){setF(+r.dataset.s,+r.dataset.f);return}const k=e.target.closest('.ky');if(k)setK(+k.dataset.m)});
H('cnB').addEventListener('keydown',e=>{const k=e.target.closest('.ky');if(k&&(e.key==='Enter'||e.key===' ')){e.preventDefault();const m=+k.dataset.m;setK(m);const n=H('cnB').querySelector(`[data-m="${m}"]`);if(n)n.focus()}});
H('cnS').addEventListener('change',e=>{const s=e.target.closest('select');if(!s)return;const i=+s.dataset.s;o.g[o.i][i]=s.value===''?null:+s.value;draw(false);if(o.g[o.i][i]!=null)hear([SST[o.i][i]+o.g[o.i][i]])});
H('cnI').addEventListener('click',e=>{const b=e.target.closest('[data-ci]');if(!b||b.dataset.ci===o.i)return;o.i=b.dataset.ci;draw()});
H('cnP').onclick=()=>hear(midis());
H('cnX').onclick=()=>{if(o.i==='piano')o.p.clear();else o.g[o.i]=o.g[o.i].map(()=>null);draw()};
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(o.i!=='piano'&&(innerWidth<600)!==o.v)draw(false)},150)});
addEventListener('hashchange',()=>{if(location.hash==='#tools')draw(false)});
window.cnName=ms=>name(ms).map(x=>x.n);draw()})();
/* "אימון שמיעה": the site plays a chord, an interval, a chord inside a key, or a four-chord progression (mode pr), and the player names it. In pr mode, after answering, "שירים עם המהלך הזה" opens the home search with the chords, which lists songs with that progression in any key. Kept in memory only, no new storage key. */
(()=>{const B=document.getElementById('eaBox');if(!B)return;const H=id=>document.getElementById(id);
const CH=[['M',[0,4,7],'מז׳ור','M'],['m',[0,3,7],'מינור','m'],['7',[0,4,7,10],'ספט דומיננטי','7'],['maj7',[0,4,7,11],'מז׳ור ספט','maj7'],['m7',[0,3,7,10],'מינור ספט','m7'],['dim',[0,3,6],'מוקטן','°'],['aug',[0,4,8],'מוגדל','+'],['sus4',[0,5,7],'קוורטה במקום טרצה','sus4'],['sus2',[0,2,7],'סקונדה במקום טרצה','sus2'],['m7b5',[0,3,6,10],'חצי מוקטן','ø']];
const IV=[[1,'סקונדה קטנה','m2'],[2,'סקונדה גדולה','M2'],[3,'טרצה קטנה','m3'],[4,'טרצה גדולה','M3'],[5,'קוורטה','P4'],[6,'טריטון','TT'],[7,'קווינטה','P5'],[8,'סקסטה קטנה','m6'],[9,'סקסטה גדולה','M6'],[10,'ספטימה קטנה','m7'],[11,'ספטימה גדולה','M7'],[12,'אוקטבה','P8']];
const MJ=[0,2,4,5,7,9,11],FQ=['','m','m','','','m','dim'],FN=[['I',0],['ii',1],['iii',2],['IV',3],['V',4],['vi',5],['vii°',6]];
const PR=[[[0,4,5,3],'המהלך הנפוץ בפופ'],[[0,3,4,0],'שלושת האקורדים הבסיסיים'],[[0,5,3,4],'מהלך שנות ה-50'],[[5,3,0,4],'מהלך הפופ, מתחיל במינור'],[[1,4,0,0],'הסגירה של הג׳אז'],[[0,3,5,4],'מגיע למינור באמצע'],[[0,2,3,4],'עולה מדרגה אחרי מדרגה'],[[0,5,1,4],'מהלך סיבובי'],[[3,4,2,5],'מתחיל ברביעית, נוחת במינור'],[[0,4,3,4],'מהלך רוק']];
const prN=i=>PR[i][0].map(d=>FN[d][0]).join(' ');
const LV={ch:[['M','m'],['M','m','7','maj7','m7'],CH.map(x=>x[0])],iv:[[3,4,5,7,12],IV.map(x=>x[0]),IV.map(x=>x[0])],fn:[[0,3,4],[0,1,3,4,5],[0,1,2,3,4,5,6]],pr:[[0,1,2],[0,1,2,3,4,5],PR.map((x,i)=>i)]};
const HINT={ch:'שומעים אקורד אחד. מז׳ור נשמע שמח ופתוח, מינור עצוב יותר, וספט מבקש להמשיך.',iv:'שומעים שני צלילים, אחד אחרי השני. בקושי הגבוה הם גם יורדים או מתנגנים ביחד.',fn:'קודם מתנגן מהלך קצר שקובע את הסולם, ואחריו אקורד אחד. איזו מדרגה בסולם הוא?',pr:'מתנגנים ארבעה אקורדים בסולם מז׳ור. איזה מהלך שמעת? הספרות הן המדרגות בסולם, וכך מוצאים מהלך של שיר לפי השמיעה. ברוב המהלכים האקורד הראשון הוא הבית (I), ומינור נשמע עצוב יותר.'};
const o={m:'ch',l:0,q:null,done:false,c:0,t:0,k:0,b:0,tm:0,last:null};
const pn=()=>!['guitar','uke','ukulele','bass'].includes(PF.inst);
const opts=()=>o.m==='ch'?CH.filter(x=>LV.ch[o.l].includes(x[0])).map(x=>({id:x[0],b:x[2],s:x[3]})):o.m==='iv'?IV.filter(x=>LV.iv[o.l].includes(x[0])).map(x=>({id:x[0],b:x[1],s:x[2]})):o.m==='pr'?LV.pr[o.l].map(i=>({id:i,b:prN(i),s:PR[i][1]})):FN.filter(x=>LV.fn[o.l].includes(x[1])).map(x=>({id:x[1],b:x[0],s:''}));
const rnd=n=>Math.floor(Math.random()*n),near=(pc,lo)=>lo+((pc-lo)%12+12)%12;
const nmPc=(pc,fl)=>chN((fl?FL:SH)[(pc+120)%12]);
function make(){const L=opts();let a;do a=L[rnd(L.length)].id;while(L.length>1&&a===o.last);o.last=a;
 if(o.m==='ch')return{a,r:48+rnd(12)};
 if(o.m==='iv'){const d=o.l<2?'u':['u','d','h'][rnd(3)],lo=d==='d'?62+rnd(8):53+rnd(10);return{a,r:lo,d}}
 return{a,k:rnd(12)}}
function tri(pc,q){const iv=q==='m'?[0,3,7]:q==='dim'?[0,3,6]:[0,4,7];return[near(pc,40),...iv.map(x=>near(pc+x,57))].sort((x,y)=>x-y)}
function voices(q,id){id=id==null?q.a:id;
 if(o.m==='ch'){const c=CH.find(x=>x[0]===id);return[[q.r-12,...c[1].map(x=>q.r+x)]]}
 if(o.m==='iv'){const s=q.d==='d'?[q.r,q.r-id]:[q.r,q.r+id];return q.d==='h'?[s]:[[s[0]],[s[1]]]}
 const ch=d=>tri(q.k+MJ[d],FQ[d]);if(o.m==='pr')return PR[id][0].map(ch);return[ch(0),ch(3),ch(4),ch(0),null,ch(id)]}
function note(m,t,v,d){if(pn()){if(!smp('piano',m,t,v*.55,bus.tool,t+d,.3))pluck(m,t,v,bus.tool)}else pluck(m,t,v,bus.tool,PF.inst==='uke'||PF.inst==='ukulele'?'nylon':undefined)}
function play(seq,slow){audio();sInst(pn()?'piano':PF.inst==='uke'||PF.inst==='ukulele'?'nylon':gtrKind()).then(()=>{let t=ac.currentTime+.05;const pr=o.m==='pr',fn=o.m==='fn'&&seq.length>2,step=pr?(slow?1.7:1.05):fn?.62:o.m==='iv'?.75:1.4;if(pr)slow=false;
 seq.forEach((c,j)=>{if(!c){t+=.35;return}const last=j===seq.length-1,sp=slow?.32:pn()?.012:.035;c.forEach((m,i)=>note(m,t+i*sp,fn&&!last?.32:.5,last?1.6:step));t+=(slow?c.length*.32:0)+step})}).catch(()=>{})}
const ask=slow=>{if(!o.q)return;const v=voices(o.q);if(o.m==='pr'){play(v,!!slow);return}play(slow&&o.m==='fn'?[v[v.length-1]]:slow&&o.m!=='fn'?[v.flat()]:v,slow&&o.m!=='fn')};
function stats(){H('eaC').textContent=o.c;H('eaTt').textContent=o.t;H('eaK').textContent=o.k;H('eaB').textContent=o.b}
function nameOf(id){const x=opts().find(y=>y.id===id);return x?x.b:''}
function key(){const q=o.q,fl=isFlat(q.k,false),d=q.a;return{fl,ch:nmPc(q.k+MJ[d],fl)+(FQ[d]==='dim'?'dim':FQ[d]),k:nmPc(q.k,fl)}}
function head(){const S=H('eaS'),D=H('eaD'),F=H('eaF'),Q=H('eaQ');Q.classList.remove('ok','no');F.textContent='';
 if(!o.q){S.textContent='?';D.textContent='';F.textContent='לחץ "התחל" והקשב';return}
 D.textContent=o.m==='iv'?{u:'עולה',d:'יורד',h:'שני הצלילים ביחד'}[o.q.d]:o.m==='fn'||o.m==='pr'?'סולם מז׳ור':'';
 if(!o.done){S.textContent='?';return}}
function draw(){H('eaH').textContent=HINT[o.m];
 B.querySelectorAll('[data-em]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.em===o.m));B.querySelectorAll('[data-el]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.el===o.l));
 H('eaA').innerHTML=opts().map((x,i)=>`<button type="button" class="btn" data-ea="${x.id}" aria-keyshortcuts="${i<9?i+1:0}"><b${o.m==='fn'||o.m==='pr'?' class="ltr"':''}>${esc(x.b)}</b>${x.s?`<small>${esc(x.s)}</small>`:''}</button>`).join('');
 H('eaR').textContent=o.m==='fn'?'רק האקורד':o.m==='pr'?'לאט יותר':'צליל אחרי צליל';H('eaG').hidden=true;H('eaP').textContent=o.q?'השמע שוב':'התחל';head();stats()}
function next(){clearTimeout(o.tm);o.q=make();o.done=false;draw();ask()}
const prCh=q=>{const fl=isFlat(q.k,false);return PR[q.a][0].map(d=>nmPc(q.k+MJ[d],fl)+(FQ[d]==='dim'?'dim':FQ[d]))};
function pick(id){if(!o.q){next();return}
 if(o.done){const v=voices(o.q,id);play(o.m==='fn'?[v[v.length-1]]:v);return}
 o.done=true;o.t++;const ok=id===o.q.a;if(ok){o.c++;o.k++;o.b=Math.max(o.b,o.k)}else o.k=0;stats();
 B.querySelectorAll('[data-ea]').forEach(b=>{const v=b.dataset.ea;const isA=String(o.q.a)===v;b.classList.toggle('ok',isA);b.classList.toggle('no',!ok&&v===String(id))});
 const S=H('eaS'),F=H('eaF');H('eaQ').classList.add(ok?'ok':'no');
 if(o.m==='pr'){const fl=isFlat(o.q.k,false);S.innerHTML=`<span class="ltr">${esc(prN(o.q.a))}</span>`;F.innerHTML=`<span>${ok?'נכון!':'לא בדיוק.'}</span> <span>בסולם</span> <span class="ltr">${esc(nmPc(o.q.k,fl))}</span><span>:</span> <span class="ltr">${esc(prCh(o.q).join(' '))}</span>`;H('eaG').hidden=false}
 else if(o.m==='fn'){const K=key();S.innerHTML=`<span class="ltr">${esc(nameOf(o.q.a))}</span>`;F.innerHTML=`<span>${ok?'נכון!':'לא בדיוק.'}</span> <span>בסולם</span> <span class="ltr">${esc(K.k)}</span> <span>האקורד הוא</span> <span class="ltr">${esc(K.ch)}</span>`}
 else{S.textContent=nameOf(o.q.a);F.innerHTML=ok?'<span>נכון!</span>':`<span>לא בדיוק. התשובה למעלה, ואתה בחרת:</span> <b>${esc(nameOf(id))}</b>`}
 const r=H('eaP');r.textContent='השמע שוב';
 if(ok)o.tm=setTimeout(()=>{if(location.hash==='#tools'&&o.done)next()},1500);else{const v=voices(o.q);setTimeout(()=>play(o.m==='fn'?[v[v.length-1]]:v),350);F.insertAdjacentHTML('beforeend','<br><span>אפשר להקיש על התשובות כדי להשוות.</span>')}}
B.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.em){if(d.em===o.m)return;o.m=d.em;o.l=Math.min(o.l,2);o.q=null;o.last=null;o.k=0;clearTimeout(o.tm);draw()}
 else if(d.el!=null){if(+d.el===o.l)return;o.l=+d.el;o.q=null;o.last=null;o.k=0;clearTimeout(o.tm);draw()}
 else if('ea'in d)pick(o.m==='iv'||o.m==='fn'||o.m==='pr'?+d.ea:d.ea);
 else if(b.id==='eaSg'&&o.q&&o.m==='pr'){const c=prCh(o.q).filter((x,i,a)=>i===0||x!==a[i-1]);const q=document.getElementById('q');location.hash='chords';setTimeout(()=>{if(!q)return;q.value=c.join(' ');q.dispatchEvent(new Event('input',{bubbles:true}));try{q.scrollIntoView({block:'center'})}catch{}},80)}
 else if(b.id==='eaP'){if(!o.q)next();else ask()}
 else if(b.id==='eaR'){if(!o.q)next();else ask(true)}
 else if(b.id==='eaN')next()});
B.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))return;const n='1234567890'.indexOf(e.key);if(n<0)return;const b=H('eaA').querySelectorAll('[data-ea]')[n];if(b){e.preventDefault();e.stopPropagation();b.click();b.focus()}});
addEventListener('hashchange',()=>{if(location.hash!=='#tools')clearTimeout(o.tm)});
window.eaState=()=>({m:o.m,l:o.l,q:o.q,done:o.done,c:o.c,t:o.t,k:o.k});draw()})();
/* "מחשבון קאפו": type a song's chords (or take the open song's), optionally move the song to another key, and see for capo 0 to 7 which shapes you would finger and how many of them are barre or hard shapes, for guitar or ukulele. Tap a shape to hear it as it sounds with the capo. Kept in memory only, no new storage key. */
(()=>{const B=document.getElementById('kpBox');if(!B)return;
const o={inst:PF.inst==='uke'?'uke':'guitar',x:0,sel:-1,sg:'',tm:0,pi:-1},en=()=>document.documentElement.lang==='en';
const QN=['','m','7','m7','maj7','sus4','sus2','dim','aug','add9','6','m7b5'];
const fam=s=>{if(QN.includes(s))return s;if(s==='5')return'';if(/^m(?!aj)/.test(s))return /^m(6)?$/.test(s)?'m':/b5|-5/.test(s)?'m7b5':'m7';if(/^maj/.test(s))return'maj7';if(/^7?sus2/.test(s))return'sus2';if(/^7?sus/.test(s))return'sus4';if(/^(7|9|11|13)/.test(s))return'7';if(/^add/.test(s))return'add9';if(/^6/.test(s))return'6';if(/^dim/.test(s))return'dim';if(/^aug/.test(s))return'aug';return null};
const norm=s=>s.replace(/♯/g,'#').replace(/♭/g,'b').replace(/^([a-g])/,m=>m.toUpperCase()).replace(/min(?!or)/,'m').replace(/^([A-G][#b]?)(?:M7|Maj7|Δ7?|ma7)/,'$1maj7').replace(/^([A-G][#b]?)(?:ø7?|m7\(b5\)|m7-5)/,'$1m7b5').replace(/^([A-G][#b]?)°7?/,'$1dim').replace(/^([A-G][#b]?)\+/,'$1aug').replace(/^([A-G][#b]?)-(?=$|\/)/,'$1m');
const rd=t=>{const L=[],bad=[];for(const w0 of String(t||'').split(/[\s,|;–—]+|\s-\s|(?<=[a-zA-Z0-9#b)])-(?=[A-G])/).filter(Boolean)){if(/^[(\[\]):.x×%*0-9]+$/i.test(w0))continue;const w=norm(w0.replace(/^[(\[]+|[)\]:.]+$/g,'')),m=/^([A-G][#b]?)(.*?)(?:\/([A-G][#b]?))?$/.exec(w),q=m&&fam(m[2]);if(!m||q==null){bad.push(w0);continue}L.push({r:pcOf(m[1]),raw:m[2],q,b:m[3]?pcOf(m[3]):null,fl:m[1][1]==='b'||(m[3]||'')[1]==='b'})}return{L,bad}};
const CM='C C# D Eb E F F# G Ab A Bb B'.split(' '),nSh=(r,mi)=>{const R=mi?(r+3)%12:r,i=[0,7,2,9,4,11,6,1].indexOf(R);return i<0?0:i};const N=(c,d,fl)=>{const A=fl===true?FL:fl===2?SH:CM;return chN(A[(c.r+d+120)%12]+c.raw+(c.b!=null?'/'+A[(c.b+d+120)%12]:''))};
const easy=(c,d)=>{const n=nm({r:(c.r+d+120)%12,q:c.q,b:null},0,false);return o.inst==='uke'?UEZ.has(n):!!OPEN[n]};
const keyOf=L=>{const c=L[0];return{r:c.r,mi:/^m(?!aj)/.test(c.q)}};
const kName=(r,mi,fl)=>chN((fl?FL:SH)[(r+120)%12]+(mi?'m':''));
let cur={L:[],bad:[]};
const sel=()=>{const s=$('#kpX'),v=o.x,K=cur.L.length?keyOf(cur.L):null;s.innerHTML=[0,1,2,3,4,5,6,-1,-2,-3,-4,-5].map(d=>`<option value="${d}"${d===v?' selected':''}>${d===0?(en()?'Original key':'בסולם המקורי'):(d>0?'+':'−')+Math.abs(d)+(K?' · '+kName(K.r+d,K.mi,isFlat((K.r+d+120)%12,K.mi)):'')}</option>`).join('')};
const rows=()=>{const L=cur.L,R=[];if(!L.length)return R;const K=keyOf(L);for(let c=0;c<8;c++){const d=o.x-c,U=[],seen=new Set();for(const x of L){const k=x.r+'|'+x.raw+'|'+x.b;if(!seen.has(k)){seen.add(k);U.push(x)}}const sr=(K.r+d+120)%12,sfl=isFlat(sr,K.mi)?true:nSh(sr,K.mi)>=3?2:0;const S=U.map(x=>({x,n:N(x,d,sfl),e:easy(x,d)})),hard=new Set(S.filter(s=>!s.e).map(s=>s.n)).size;R.push({c,d,S,hard,sk:kName(sr,K.mi,sfl===true)})}return R};
const best=R=>R.reduce((a,r)=>r.hard<a.hard?r:a,R[0]);
const chord=(x,d)=>({r:(x.r+d+120)%12,q:x.q,b:null});
const play=(x,c,d)=>{audio();const sh=chord(x,d);if(o.inst==='uke'){sInst('nylon').then(()=>ukS(sh).forEach((f,i)=>pluck(UT[i]+f+c,ac.currentTime+.02+i*.028,.5,bus.tool,'nylon')));return}sInst(gtrKind()).then(()=>shape(sh).forEach((f,i)=>f!=null&&pluck(TUNE[i]+f+c,ac.currentTime+.02+i*.03,.5,bus.tool)))};
const stop=()=>{clearTimeout(o.tm);o.tm=0;o.pi=-1;$('#kpP').classList.remove('on');$$('#kpD button').forEach(b=>b.classList.remove('on'));$('#kpP').textContent='השמע את המהלך'};
const diag=r=>{$('#kpD').innerHTML=r?r.S.map((s,i)=>`<button type="button" data-g="${i}" aria-label="${esc((en()?'Play ':'השמע ')+s.n)}"><strong class="ltr">${esc(s.n)}</strong>${o.inst==='uke'?uke(chord(s.x,r.d)):gtr(chord(s.x,r.d))}${s.e?'':`<small>${en()?'barre / hard':'ברה או צורה קשה'}</small>`}</button>`).join(''):''};
const draw=()=>{stop();const R=rows(),E=$('#kpE');E.hidden=!cur.bad.length;E.innerHTML=cur.bad.length?`<span>${en()?'Not recognized, left out:':'לא זוהו ולכן לא נכללו:'}</span> <bdi class="ltr">${esc(cur.bad.slice(0,8).join(' '))}</bdi>`:'';
 if(!R.length){$('#kpH').textContent=cur.bad.length?'':'כתוב אקורדים מופרדים ברווח, למשל Bb Gm Eb F.';$('#kpR').innerHTML='';diag(null);$('#kpA').hidden=true;$('#kpP').hidden=true;return}
 $('#kpP').hidden=false;const K=keyOf(cur.L),b=best(R);if(o.sel<0||o.sel>7)o.sel=b.c;const fl0=cur.L.some(x=>x.fl)||isFlat(K.r,K.mi),nk=(K.r+o.x+120)%12;
 $('#kpH').innerHTML=`<span>${en()?'Key:':'הסולם:'}</span> <bdi class="ltr">${esc(kName(K.r,K.mi,fl0))}</bdi>${o.x?` <span>→</span> <bdi class="ltr">${esc(kName(nk,K.mi,isFlat(nk,K.mi)))}</bdi>`:''}<span> · </span><span>${b.hard?(en()?`Easiest: capo ${b.c}, ${b.hard} hard shape${b.hard>1?'s':''}`:`הכי קל: ${b.c?'קאפו '+b.c:'בלי קאפו'}, ${b.hard===1?'צורה קשה אחת':b.hard+' צורות קשות'}`):(en()?`Easiest: ${b.c?'capo '+b.c:'no capo'}, all open shapes`:`הכי קל: ${b.c?'קאפו '+b.c:'בלי קאפו'}, הכול בצורות פתוחות`)}</span>`;
 $('#kpR').innerHTML=R.map(r=>`<button type="button" data-c="${r.c}" aria-pressed="${r.c===o.sel}" aria-label="${esc(en()?`${r.c?'Capo '+r.c:'No capo'}, ${r.sk} shapes: ${r.S.map(s=>s.n).join(' ')}. ${r.hard?r.hard+' hard':'All open'}${r===b?'. Easiest':''}`:`${r.c?'קאפו '+r.c:'בלי קאפו'}, צורות של ${r.sk}: ${r.S.map(s=>s.n).join(' ')}. ${r.hard?'צורות קשות: '+r.hard:'הכול פתוח'}${r===b?'. הכי קל':''}`)}"><span class="kpN" aria-hidden="true"><b>${r.c?`<span>קאפו</span> ${r.c}`:'<span>בלי קאפו</span>'}</b><small><span>צורות של</span> <bdi class="ltr">${esc(r.sk)}</bdi></small></span><span class="kpS" aria-hidden="true">${r.S.map(s=>`<span class="kc${s.e?'':' hd'}">${esc(s.n)}</span>`).join('')}</span><span class="kpM" aria-hidden="true">${r.hard?`<span>קשות:</span> <b>${r.hard}</b>`:'<span>הכול פתוח</span>'}${r===b?'<em>הכי קל</em>':''}</span></button>`).join('');
 const r=R[o.sel];diag(r);const A=$('#kpA');A.hidden=!(o.sg&&P.song&&P.song.id===o.sg);if(!A.hidden)A.textContent=en()?(r.c?`Open the song with capo ${r.c}`:'Open the song without a capo'):(r.c?`פתח את השיר עם קאפו ${r.c}`:'פתח את השיר בלי קאפו')};
const ld=()=>{cur=rd($('#kpT').value);if(cur.L.length>48)cur.L=cur.L.slice(0,48);o.sel=-1;sel();draw()};
const sgBtn=()=>{const b=$('#kpSg'),ok=P.song&&P.b&&P.b.bars&&P.b.bars.some(x=>x.t);b.hidden=!ok};
const fromSong=()=>{const L=[];for(const x of P.b.bars){if(!x.t)continue;const n=x.rn||x.name;if(n&&L[L.length-1]!==n)L.push(n)}$('#kpT').value=L.slice(0,64).join(' ');o.sg=P.song.id;o.x=0;ld()};
$('#kpI').onclick=e=>{const b=e.target.closest('[data-ki]');if(!b)return;o.inst=b.dataset.ki;$$('#kpI [data-ki]').forEach(x=>x.setAttribute('aria-pressed',x===b));o.sel=-1;draw()};
let tt=0;$('#kpT').oninput=()=>{o.sg='';clearTimeout(tt);tt=setTimeout(ld,250)};$('#kpT').onkeydown=e=>{if(e.key==='Enter'){clearTimeout(tt);ld()}};
$('#kpX').onchange=()=>{o.x=+$('#kpX').value||0;o.sel=-1;draw()};
$('#kpSg').onclick=fromSong;
$('#kpR').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;o.sel=+b.dataset.c;draw();const r=rows()[o.sel];if(r&&r.S[0])play(r.S[0].x,r.c,r.d);$(`#kpR [data-c="${o.sel}"]`)?.focus()};
$('#kpR').onkeydown=e=>{if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;e.preventDefault();const n=Math.max(0,Math.min(7,o.sel+(e.key==='ArrowDown'?1:-1)));if(n===o.sel)return;o.sel=n;draw();$(`#kpR [data-c="${n}"]`)?.focus()};
$('#kpD').onclick=e=>{const b=e.target.closest('[data-g]');if(!b)return;const r=rows()[o.sel];if(!r)return;stop();const s=r.S[+b.dataset.g];b.classList.add('on');play(s.x,r.c,r.d)};
$('#kpP').onclick=()=>{if(o.pi>=0){stop();return}const R=rows(),r=R[o.sel];if(!r)return;o.pi=0;$('#kpP').classList.add('on');$('#kpP').textContent='עצור';const seq=cur.L.slice(0,16);let i=0;
 const step=()=>{if(o.pi<0)return;if(i>=seq.length){stop();return}const x=seq[i],k=r.S.findIndex(s=>s.x.r===x.r&&s.x.raw===x.raw&&s.x.b===x.b);$$('#kpD button').forEach((b,j)=>b.classList.toggle('on',j===k));play(x,r.c,r.d);i++;o.tm=setTimeout(step,900)};step()};
$('#kpA').onclick=()=>{const r=rows()[o.sel];if(!r||!o.sg||!P.song||P.song.id!==o.sg)return;const id=o.sg,x=o.x,c=r.c;stop();location.hash='song-'+(P.lm==='c'?'c':P.lm)+'-'+id;setTimeout(()=>{if(P.song.id!==id)return;if(x)trans(x);capoSet(c)},350)};
addEventListener('hashchange',()=>{if(location.hash==='#tools'){sgBtn();if(!$('#kpT').value&&P.song&&P.b&&P.b.bars&&P.b.bars.some(x=>x.t))fromSong()}else stop()});
sgBtn();sel();draw();if(location.hash==='#tools'&&P.song&&P.b&&P.b.bars&&P.b.bars.some(x=>x.t))fromSong();
window.MSkp={rows,rd,set:t=>{$('#kpT').value=t;o.sg='';ld()},st:()=>o}})();
/* "תווים על הצוואר": learn where every note is on the guitar, bass or ukulele neck. Two drills: the site names a note and a string and the player taps the fret, or the site marks a fret and the player names the note. Kept in memory only, no new storage key. */
(()=>{const B=document.getElementById('fbBox');if(!B)return;const H=id=>document.getElementById(id);
const LET={guitar:['e','B','G','D','A','E'],bass:['G','D','A','E'],uke:['A','E','C','G']},NAT=[0,2,4,5,7,9,11],LVF=[5,7,12];
const HINT={find:'האתר אומר צליל ומיתר, ואתה מקיש על השריג שבו הוא נמצא. אפשר גם לבחור שריג בתיבה שמתחת לצוואר.',name:'על הצוואר מסומן צליל אחד. איך קוראים לו?'};
const LVH=['צלילים טבעיים בלבד (בלי דיאז ובמול), שריגים 0 עד 5.','כל הצלילים, שריגים 0 עד 7.','כל הצלילים, כל 12 השריגים.'];
const o={i:{bass:'bass',uke:'uke',ukulele:'uke'}[PF.inst]||'guitar',m:'find',l:0,q:null,done:false,c:0,t:0,k:0,ms:[],all:false,v:null,tap:null,tm:0,last:''};
const NF=()=>LVF[o.l],S=()=>SST[o.i];
const nm=(pc,fl)=>chN((fl?FL:SH)[(pc+120)%12]);
const pcName=pc=>{const s=SH[pc],f=FL[pc];return s===f?chN(s):chN(s)+' / '+chN(f)};
const okPc=pc=>o.l>0||NAT.includes(pc);
const rnd=n=>Math.floor(Math.random()*n);
function make(){const s=S();let q,g=0;do{const st=rnd(s.length),f=rnd(NF()+1),pc=(s[st]+f)%12;q={st,f,pc,fl:SH[pc]!==FL[pc]&&Math.random()<.5}}while((!okPc(q.pc)||q.st+':'+q.pc===o.last)&&++g<200);o.last=q.st+':'+q.pc;q.t0=performance.now();return q}
const kind=()=>o.i==='bass'?'bass':o.i==='uke'?'nylon':gtrKind();
function one(m){audio();sInst(kind()).then(()=>{const t=ac.currentTime+.02;if(o.i==='bass'){if(!smp('bass',m,t,.85,bus.tool,t+.9,.2))pluck(m,t,.6,bus.tool)}else pluck(m,t,.6,bus.tool,o.i==='uke'?'nylon':undefined)}).catch(()=>{})}
const strL=i=>LET[o.i][i];
function frets(st){const f=[],s=S()[st];for(let x=0;x<=NF();x++)if((s+x)%12===o.q.pc)f.push(x);return f}
function neck(){const s=S(),n=s.length,L=lefty(),nf=NF(),q=o.q;o.v=innerWidth<600;let g='',h='',d='';
 const mark=(st,f,cls,txt,X,Y,r)=>`<g class="${cls}"><circle cx="${X}" cy="${Y}" r="${r}"/><text x="${X}" y="${Y+3.8}" text-anchor="middle">${esc(txt)}</text></g>`;
 const label=(st,f)=>{const pc=(s[st]+f)%12;return nm(pc,q&&q.pc===pc?q.fl:false)};
 let P;
 if(o.v){const cw=o.i==='uke'?62:o.i==='bass'?66:50,W=cw*(n-1)+64,y0=56,fh=nf>7?31:40,Hh=y0+nf*fh+10,Y=f=>f?y0+(f-.5)*fh:y0-19,Xs=i=>32+(L?i:n-1-i)*cw;
  for(let f=1;f<=nf;f++)g+=`<line x1="${Xs(0)}" y1="${y0+f*fh}" x2="${Xs(n-1)}" y2="${y0+f*fh}" class="fr"/>`;
  g+=`<line x1="${Math.min(Xs(0),Xs(n-1))-2}" y1="${y0}" x2="${Math.max(Xs(0),Xs(n-1))+2}" y2="${y0}" class="nut"/>`;
  s.forEach((m,i)=>{g+=`<line x1="${Xs(i)}" y1="${y0}" x2="${Xs(i)}" y2="${y0+nf*fh}" class="st" style="stroke-width:${.8+i*.22}"/>`});
  for(const f of[3,5,7,9,12])if(f<=nf)g+=`<text x="10" y="${Y(f)+4}" text-anchor="middle" class="fn">${f}</text>`;
  s.forEach((m,i)=>{g+=`<text x="${Xs(i)}" y="12" text-anchor="middle" class="fn">${esc(chN(strL(i).toUpperCase()))}</text>`;for(let f=0;f<=nf;f++)h+=`<rect class="hz${q&&o.m==='find'&&i===q.st&&!o.done?' on':''}" data-s="${i}" data-f="${f}" x="${Xs(i)-cw/2}" y="${f?y0+(f-1)*fh:18}" width="${cw}" height="${f?fh:y0-18}"/>`});
  P=(i,f)=>[Xs(i),Y(f)];var R=12.5,svg=(c)=>`<svg viewBox="0 0 ${W} ${Hh}" class="scF scV" role="img" aria-label="צוואר" style="max-width:${W*1.15}px">${c}</svg>`}
 else{const x0=56,W=600,fw=(W-x0-12)/nf,sp=o.i==='guitar'?28:34,top=18,Hh=top+(n-1)*sp+34,X=x=>L?W-x:x,cx=f=>f?x0+(f-.5)*fw:x0-24;
  for(let f=1;f<=nf;f++)g+=`<line x1="${X(x0+f*fw)}" y1="${top}" x2="${X(x0+f*fw)}" y2="${top+(n-1)*sp}" class="fr"/>`;
  g+=`<line x1="${X(x0)}" y1="${top-2}" x2="${X(x0)}" y2="${top+(n-1)*sp+2}" class="nut"/>`;
  s.forEach((m,i)=>{g+=`<line x1="${X(x0)}" y1="${top+i*sp}" x2="${X(W-12)}" y2="${top+i*sp}" class="st" style="stroke-width:${.8+i*.22}"/>`});
  for(const f of[3,5,7,9,12])if(f<=nf)g+=`<text x="${X(x0+(f-.5)*fw)}" y="${Hh-6}" text-anchor="middle" class="fn">${f}</text>`;
  s.forEach((m,i)=>{g+=`<text x="${X(9)}" y="${top+i*sp+4}" text-anchor="middle" class="fn">${esc(chN(strL(i).toUpperCase()))}</text>`;for(let f=0;f<=nf;f++){const a=f?x0+(f-1)*fw:0,w=f?fw:x0;h+=`<rect class="hz${q&&o.m==='find'&&i===q.st&&!o.done?' on':''}" data-s="${i}" data-f="${f}" x="${L?W-a-w:a}" y="${top+i*sp-sp/2}" width="${w}" height="${sp}"/>`}});
  P=(i,f)=>[X(cx(f)),top+i*sp];var R=11,svg=(c)=>`<svg viewBox="0 0 ${W} ${Hh}" class="scF" role="img" aria-label="צוואר">${c}</svg>`}
 if(o.all)s.forEach((m,i)=>{for(let f=0;f<=nf;f++){if(q&&((o.m==='name'&&i===q.st&&f===q.f)))continue;const[x,y]=P(i,f);d+=mark(i,f,'al',label(i,f),x,y,R-1.5)}});
 if(q){if(o.m==='name'){const[x,y]=P(q.st,q.f);d+=o.done?mark(q.st,q.f,'rt',nm(q.pc,q.fl),x,y,R+1):mark(q.st,q.f,'q','?',x,y,R+1)}
  else if(o.done){if(o.tap&&!frets(q.st).includes(o.tap.f)||o.tap&&o.tap.s!==q.st){const[x,y]=P(o.tap.s,o.tap.f);d+=mark(o.tap.s,o.tap.f,'no',label(o.tap.s,o.tap.f),x,y,R)}for(const f of frets(q.st)){const[x,y]=P(q.st,f);d+=mark(q.st,f,'rt',nm(q.pc,q.fl),x,y,R+1)}}}
 return svg(g+d+h)}
function stats(){H('fbCc').textContent=o.c;H('fbTt').textContent=o.t;H('fbK').textContent=o.k;const m=o.ms.slice(-20);H('fbAv').textContent=m.length?(m.reduce((a,b)=>a+b,0)/m.length/1000).toFixed(1):'–'}
function head(){const S_=H('fbS'),F=H('fbF'),Q=H('fbQ');Q.classList.remove('ok');
 if(!o.q){S_.textContent='?';F.textContent='לחץ "התחל"';return}
 const q=o.q,n=nm(q.pc,q.fl);
 if(o.m==='find'){S_.innerHTML=`<bdi class="ltr" dir="ltr">${esc(n)}</bdi> <span>על מיתר</span> <bdi class="ltr" dir="ltr">${esc(chN(strL(q.st).toUpperCase()))}</bdi>`;if(!o.done)F.innerHTML=`<span>מיתר</span> <span>${q.st+1}</span>`+(o.i==='guitar'&&(q.st===0||q.st===5)?` <span>${q.st?'(העבה ביותר)':'(הדק ביותר)'}</span>`:'')+`<span>, הקש על השריג.</span>`}
 else{if(!o.done){S_.textContent='?';F.innerHTML=`<span>מיתר</span> <bdi class="ltr" dir="ltr">${esc(chN(strL(q.st).toUpperCase()))}</bdi><span>, שריג</span> <span>${q.f}</span>`}}}
function answers(){const A=H('fbA');if(o.m!=='name'){A.hidden=true;A.innerHTML='';return}A.hidden=false;
 const pcs=o.l>0?[0,1,2,3,4,5,6,7,8,9,10,11]:NAT;A.innerHTML=pcs.map((pc,i)=>{const s=SH[pc],f=FL[pc];return`<button type="button" class="btn" data-fa="${pc}" aria-label="${esc(pcName(pc))}"><b>${esc(chN(s))}</b>${s!==f?`<small>${esc(chN(f))}</small>`:''}</button>`}).join('')}
function kb(){const K=H('fbKb'),Fs=H('fbFs');K.hidden=o.m!=='find';if(o.m!=='find')return;let s='';for(let f=0;f<=NF();f++)s+=`<option value="${f}">${f}</option>`;Fs.innerHTML=s}
function neckDraw(){H('fbN').innerHTML=neck()}
function draw(){B.classList.toggle('nm',o.m==='name');H('fbH').innerHTML=`<span>${esc(HINT[o.m])}</span> <span>${esc(LVH[o.l])}</span>`;
 B.querySelectorAll('[data-fi]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.fi===o.i));B.querySelectorAll('[data-fm]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.fm===o.m));B.querySelectorAll('[data-fl]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.fl===o.l));
 H('fbX').setAttribute('aria-pressed',o.all);H('fbP').textContent=o.q?'השמע':'התחל';answers();kb();head();neckDraw();stats()}
function next(){clearTimeout(o.tm);o.q=make();o.done=false;o.tap=null;draw();if(o.m==='name')one(S()[o.q.st]+o.q.f)}
function judge(ok,heard){const q=o.q;o.done=true;o.t++;if(ok){o.c++;o.k++;o.ms.push(performance.now()-q.t0)}else o.k=0;stats();
 const F=H('fbF'),n=nm(q.pc,q.fl),fr=frets(q.st);H('fbQ').classList.toggle('ok',ok);
 if(o.m==='find')F.innerHTML=ok?`<span>נכון!</span>`+(fr.length>1?` <span>הצליל הזה נמצא על המיתר הזה בשריגים</span> <span>${fr.join(', ')}</span>`:''):`<span>לא בדיוק. זה</span> <bdi class="ltr" dir="ltr">${esc(heard)}</bdi><span>. הצליל</span> <bdi class="ltr" dir="ltr">${esc(n)}</bdi> <span>נמצא בשריג</span> <span>${fr.join(', ')}</span>`;
 else{H('fbS').innerHTML=`<bdi class="ltr" dir="ltr">${esc(pcName(q.pc))}</bdi>`;F.innerHTML=ok?'<span>נכון!</span>':`<span>לא בדיוק. אתה בחרת</span> <bdi class="ltr" dir="ltr">${esc(heard)}</bdi>`;
  B.querySelectorAll('[data-fa]').forEach(b=>{const v=+b.dataset.fa;b.classList.toggle('ok',v===q.pc);b.classList.toggle('no',!ok&&b.dataset.fa===String(o.pick))})}
 H('fbP').textContent='השמע';neckDraw();say(F.textContent);
 if(ok)o.tm=setTimeout(()=>{if(location.hash==='#tools'&&o.done)next()},1400)}
function tapAt(s,f){if(!o.q){next();return}const q=o.q,m=S()[s]+f;one(m);
 if(o.done||o.m!=='find')return;if(s!==q.st){H('fbF').innerHTML=`<span>זה מיתר אחר. חפש על מיתר</span> <bdi class="ltr" dir="ltr">${esc(chN(strL(q.st).toUpperCase()))}</bdi>`;return}
 o.tap={s,f};judge(m%12===q.pc,nm(m%12,false))}
H('fbN').addEventListener('click',e=>{const r=e.target.closest('.hz');if(!r)return;const s=+r.dataset.s,f=+r.dataset.f;if(o.m==='name'){one(S()[s]+f);return}tapAt(s,f)});
H('fbC').onclick=()=>{if(!o.q){next();return}tapAt(o.q.st,+H('fbFs').value)};
H('fbA').addEventListener('click',e=>{const b=e.target.closest('[data-fa]');if(!b)return;const pc=+b.dataset.fa;if(!o.q){next();return}if(o.done){audio();one(S()[o.q.st]+((pc-S()[o.q.st])%12+12)%12);return}o.pick=pc;one(S()[o.q.st]+o.q.f);judge(pc===o.q.pc,pcName(pc))});
B.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.fi){if(d.fi===o.i)return;o.i=d.fi;o.q=null;o.k=0;clearTimeout(o.tm);draw()}
 else if(d.fm){if(d.fm===o.m)return;o.m=d.fm;o.q=null;o.k=0;clearTimeout(o.tm);draw()}
 else if(d.fl!=null){if(+d.fl===o.l)return;o.l=+d.fl;o.q=null;o.k=0;clearTimeout(o.tm);draw()}
 else if(b.id==='fbP'){if(!o.q)next();else one(S()[o.q.st]+(o.m==='name'?o.q.f:frets(o.q.st)[0]))}
 else if(b.id==='fbX'){o.all=!o.all;H('fbX').setAttribute('aria-pressed',o.all);neckDraw()}
 else if(b.id==='fbNx')next()});
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if((innerWidth<600)!==o.v)neckDraw()},150)});
addEventListener('hashchange',()=>{if(location.hash==='#tools')draw();else clearTimeout(o.tm)});
window.fbState=()=>({s:S(),i:o.i,m:o.m,l:o.l,q:o.q,done:o.done,c:o.c,t:o.t,k:o.k});draw()})();
/* "טריאדות על הצוואר": every major, minor, diminished and augmented triad on three adjacent strings of the guitar or ukulele, in root position and both inversions, all along the neck (frets 0-15). Two modes: a map to walk up the neck shape by shape (play, previous, next, play them all), and a quiz that marks one shape and asks which inversion it is. Settings and best streak in hk.td. */
(()=>{const B=document.getElementById('tdBox');if(!B)return;const H=id=>document.getElementById(id);
const RT=['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'],QI={maj:[0,4,7],min:[0,3,7],dim:[0,3,6],aug:[0,4,8]},QS={maj:'',min:'m',dim:'dim',aug:'aug'};
const DG={maj:['1','3','5'],min:['1','♭3','5'],dim:['1','♭3','♭5'],aug:['1','3','♯5']},INV=['מצב יסוד','היפוך ראשון','היפוך שני'],BASSW=['צליל הבסיס','השלישית','הקווינטה'];
const SETS={guitar:[[0,'1–3'],[1,'2–4'],[2,'3–5'],[3,'4–6']],uke:[[0,'1–3'],[1,'2–4']]},NF=15;
const sv0=load('td',{});const o={i:sv0.i==='uke'||sv0.i==='guitar'?sv0.i:({uke:'uke',ukulele:'uke'}[PF.inst]||'guitar'),q:QI[sv0.q]?sv0.q:'maj',r:Number.isInteger(sv0.r)&&sv0.r>=0&&sv0.r<12?sv0.r:0,s:Number.isInteger(sv0.s)?sv0.s:1,nm:!!sv0.nm,m:'map',cur:0,sh:[],v:null,run:0,tm:0,qz:null,done:false,c:0,t:0,k:0,b:+sv0.b||0};
const keep=()=>save('td',{i:o.i,q:o.q,r:o.r,s:o.s,nm:o.nm,b:o.b});
const S=()=>SST[o.i];const fixS=()=>{if(!SETS[o.i].some(x=>x[0]===o.s))o.s=SETS[o.i][Math.min(1,SETS[o.i].length-1)][0]};fixS();
const flat=(r,q)=>RT[r].includes('b')||r===5||((q==='min'||q==='dim')&&[0,2,7].includes(r));
const pcN=(pc,r,q)=>chN((flat(r,q)?FL:SH)[(pc%12+12)%12]);
const cName=(r,q)=>chN(RT[r])+QS[q];
/* shapes: for each rotation of the three chord tones over the three strings, start on every matching fret of the lowest-numbered string in the set and take the nearest matching fret on the next strings. Inversion = the chord tone that sounds lowest. */
function shapes(r,q,set){const s=S(),st=[set+2,set+1,set],iv=QI[q],out=[],seen=new Set();
 for(let k=0;k<3;k++){const dg=[k,(k+1)%3,(k+2)%3];
  for(let f0=0;f0<=NF;f0++){if((s[st[0]]+f0)%12!==(r+iv[dg[0]])%12)continue;const fr=[f0];let ok=true;
   for(let j=1;j<3;j++){const pc=(r+iv[dg[j]])%12;let best=null;for(let x=0;x<=NF;x++)if((s[st[j]]+x)%12===pc&&(best===null||Math.abs(x-fr[j-1])<Math.abs(best-fr[j-1])))best=x;if(best===null){ok=false;break}fr.push(best)}
   if(!ok)continue;const mn=Math.min(...fr),mx=Math.max(...fr);if(mx-mn>4)continue;const key=st.map((x,j)=>x+':'+fr[j]).join(',');if(seen.has(key))continue;seen.add(key);
   const n=st.map((x,j)=>({st:x,f:fr[j],d:dg[j],m:s[x]+fr[j]}));const low=n.reduce((a,b)=>b.m<a.m?b:a);out.push({n,inv:low.d,mn,mx,av:(fr[0]+fr[1]+fr[2])/3})}}
 return out.sort((a,b)=>a.av-b.av||a.mn-b.mn)}
const kind=()=>o.i==='uke'?'nylon':gtrKind();
function playSh(sh,arp){if(!sh)return;audio();sInst(kind()).then(()=>{let t=ac.currentTime+.03;const ns=[...sh.n].sort((a,b)=>b.st-a.st);
 if(arp!==false){ns.forEach(n=>{pluck(n.m,t,.55,bus.tool,o.i==='uke'?'nylon':undefined);t+=.2});t+=.12}
 ns.forEach((n,j)=>pluck(n.m,t+j*.025,.5,bus.tool,o.i==='uke'?'nylon':undefined))}).catch(()=>{})}
function neck(){const s=S(),n=s.length,L=lefty(),sel=[o.s,o.s+1,o.s+2];o.v=innerWidth<600;let g='',d='';
 const quiz=o.m==='quiz',list=quiz?(o.qz?[o.qz.sh]:[]):o.sh,cur=quiz?0:o.cur;let P,R,svg;
 if(o.v){const cw=o.i==='uke'?62:50,W=cw*(n-1)+64,y0=30,fh=28,Hh=y0+NF*fh+12,Y=f=>f?y0+(f-.5)*fh:y0-15,Xs=i=>32+(L?i:n-1-i)*cw;
  for(let f=1;f<=NF;f++)g+=`<line x1="${Xs(0)}" y1="${y0+f*fh}" x2="${Xs(n-1)}" y2="${y0+f*fh}" class="fr"/>`;
  g+=`<line x1="${Math.min(Xs(0),Xs(n-1))-2}" y1="${y0}" x2="${Math.max(Xs(0),Xs(n-1))+2}" y2="${y0}" class="nut"/>`;
  s.forEach((m,i)=>{g+=`<line x1="${Xs(i)}" y1="${y0}" x2="${Xs(i)}" y2="${y0+NF*fh}" class="st ${sel.includes(i)?'ss':'sd'}" style="stroke-width:${.8+i*.22}"/>`});
  for(const f of[3,5,7,9,12,15])g+=`<text x="10" y="${Y(f)+4}" text-anchor="middle" class="fn">${f}</text>`;
  P=(i,f)=>[Xs(i),Y(f)];R=11;svg=c=>`<svg viewBox="0 0 ${W} ${Hh}" class="scF scV" role="img" aria-label="צוואר" style="max-width:${W*1.15}px">${c}</svg>`}
 else{const x0=48,W=720,fw=(W-x0-12)/NF,sp=o.i==='guitar'?26:32,top=16,Hh=top+(n-1)*sp+30,X=x=>L?W-x:x,cx=f=>f?x0+(f-.5)*fw:x0-22;
  for(let f=1;f<=NF;f++)g+=`<line x1="${X(x0+f*fw)}" y1="${top}" x2="${X(x0+f*fw)}" y2="${top+(n-1)*sp}" class="fr"/>`;
  g+=`<line x1="${X(x0)}" y1="${top-2}" x2="${X(x0)}" y2="${top+(n-1)*sp+2}" class="nut"/>`;
  s.forEach((m,i)=>{g+=`<line x1="${X(x0)}" y1="${top+i*sp}" x2="${X(W-12)}" y2="${top+i*sp}" class="st ${sel.includes(i)?'ss':'sd'}" style="stroke-width:${.8+i*.22}"/>`});
  for(const f of[3,5,7,9,12,15])g+=`<text x="${X(x0+(f-.5)*fw)}" y="${Hh-4}" text-anchor="middle" class="fn">${f}</text>`;
  P=(i,f)=>[X(cx(f)),top+i*sp];R=10.5;svg=c=>`<svg viewBox="0 0 ${W} ${Hh}" class="scF" role="img" aria-label="צוואר">${c}</svg>`}
 list.forEach((sh,k)=>{const on=k===cur&&(!quiz||o.done),pts=sh.n.map(x=>P(x.st,x.f));
  let c=`<polyline class="tl${on||quiz?'':' dm'}" points="${pts.map(p=>p.join(',')).join(' ')}"/>`;
  sh.n.forEach((x,j)=>{const[px,py]=pts[j];const t=quiz&&!o.done?'':o.nm?pcN(o.qz?o.qz.r+QI[o.qz.q][x.d]:o.r+QI[o.q][x.d],o.qz?o.qz.r:o.r,o.qz?o.qz.q:o.q):DG[o.qz?o.qz.q:o.q][x.d];
   c+=`<circle class="d${x.d===0?' r':''}" cx="${px}" cy="${py}" r="${R}"/><text x="${px}" y="${py+3.6}" text-anchor="middle">${esc(t)}</text>`});
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);c=`<rect class="hz" x="${Math.min(...xs)-R-3}" y="${Math.min(...ys)-R-3}" width="${Math.max(...xs)-Math.min(...xs)+2*R+6}" height="${Math.max(...ys)-Math.min(...ys)+2*R+6}"/>`+c;
  d+=`<g class="sh${on?' on':''}${quiz&&!o.done?' qz':''}" data-tdk="${k}">${c}</g>`});
 if(!quiz&&list[cur]){const i=d.indexOf(`data-tdk="${cur}"`);if(i>0){const a=d.lastIndexOf('<g ',i),b=d.indexOf('</g>',i)+4;d=d.slice(0,a)+d.slice(b)+d.slice(a,b)}}
 return svg(g+d)}
const fr=sh=>sh.mn===sh.mx?String(sh.mn):sh.mn+'–'+sh.mx;
function head(){const C=H('tdC'),F=H('tdF');H('tdH').classList.remove('ok');
 if(o.m==='quiz'){const z=o.qz;if(!z){C.textContent='?';F.innerHTML='<span>לחץ "התחל"</span>';return}C.innerHTML=`<bdi class="ltr" dir="ltr">${esc(cName(z.r,z.q))}</bdi>`;
  if(!o.done){F.innerHTML='<span>איזה היפוך מסומן על הצוואר?</span>';return}
  const sh=z.sh,b=sh.n.find(x=>x.d===sh.inv);F.innerHTML=`<span>${o.ok?'נכון!':'לא בדיוק.'}</span> <span>${INV[sh.inv]}</span><span>:</span> <span>בבס</span> <bdi class="ltr" dir="ltr">${esc(pcN(z.r+QI[z.q][b.d],z.r,z.q))}</bdi> <span>(${BASSW[b.d]})</span>`;H('tdH').classList.toggle('ok',o.ok);return}
 C.innerHTML=`<bdi class="ltr" dir="ltr">${esc(cName(o.r,o.q))}</bdi>`;const sh=o.sh[o.cur];if(!sh){F.textContent='';return}const b=sh.n.find(x=>x.d===sh.inv);
 F.innerHTML=`<span>${INV[sh.inv]}</span> <span>·</span> <span>בבס</span> <bdi class="ltr" dir="ltr">${esc(pcN(o.r+QI[o.q][b.d],o.r,o.q))}</bdi> <span>(${BASSW[b.d]})</span> <span>·</span> <span>שריגים</span> <bdi class="ltr" dir="ltr">${fr(sh)}</bdi> <span>·</span> <span>צורה</span> <span>${o.cur+1}</span> <span>מתוך</span> <span>${o.sh.length}</span>`}
function stats(){H('tdCc').textContent=o.c;H('tdTt').textContent=o.t;H('tdK').textContent=o.k;H('tdBs').textContent=o.b}
function calc(){o.sh=shapes(o.r,o.q,o.s);if(o.cur>=o.sh.length)o.cur=0}
function draw(){const q=o.m==='quiz';B.querySelectorAll('[data-tdi]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tdi===o.i));B.querySelectorAll('[data-tdm]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tdm===o.m));B.querySelectorAll('[data-tdq]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tdq===o.q));
 H('tdR').innerHTML=RT.map((x,i)=>`<button type="button" class="btn" data-tdr="${i}" aria-pressed="${i===o.r}">${esc(chN(x))}</button>`).join('');H('tdR').hidden=q;
 H('tdS').innerHTML=SETS[o.i].map(([v,l])=>`<button type="button" class="btn" data-tds="${v}" aria-pressed="${v===o.s}"><span>מיתרים</span> <bdi class="ltr" dir="ltr">${l}</bdi></button>`).join('');
 H('tdA').hidden=!q;H('tdSt').hidden=!q;H('tdPv').hidden=q;H('tdW').hidden=q;H('tdNx').textContent=q?'שאלה הבאה':'הצורה הבאה';H('tdP').textContent=q&&!o.qz?'התחל':'נגן';
 H('tdL').setAttribute('aria-pressed',o.nm);H('tdW').setAttribute('aria-pressed',!!o.run);H('tdW').textContent=o.run?'עצור':'נגן את כולן';
 B.querySelectorAll('[data-tda]').forEach(b=>{b.classList.remove('ok','no');b.disabled=!o.qz});if(q&&o.qz&&o.done)B.querySelectorAll('[data-tda]').forEach(b=>{const v=+b.dataset.tda;b.classList.toggle('ok',v===o.qz.sh.inv);b.classList.toggle('no',!o.ok&&v===o.pick)});
 head();H('tdN').innerHTML=neck();stats()}
function stopRun(){if(!o.run)return;clearTimeout(o.run);o.run=0;window.tdOn=false;draw()}
function runAll(){if(o.run){stopRun();return}if(!o.sh.length)return;o.cur=0;const step=()=>{if(location.hash!=='#tools'){stopRun();return}draw();playSh(o.sh[o.cur]);o.run=setTimeout(()=>{if(o.cur+1>=o.sh.length){o.run=0;window.tdOn=false;draw();say('סיימת את כל הצורות');return}o.cur++;step()},1900)};window.tdOn=true;o.run=1;step()}
function ask(){clearTimeout(o.tm);let r,q=o.q,list,g=0;do{r=Math.floor(Math.random()*12);list=shapes(r,q,o.s)}while(!list.length&&++g<30);let sh,h=0;do{sh=list[Math.floor(Math.random()*list.length)]}while(o.qz&&o.qz.sh.inv===sh.inv&&o.qz.r===r&&++h<10);
 o.qz={r,q,sh};o.done=false;o.pick=null;draw();playSh(sh,false)}
function judge(v){if(!o.qz||o.done)return;o.pick=v;o.done=true;o.ok=v===o.qz.sh.inv;o.t++;if(o.ok){o.c++;o.k++;if(o.k>o.b){o.b=o.k;keep()}}else o.k=0;draw();playSh(o.qz.sh);say(H('tdF').textContent);
 if(o.ok)o.tm=setTimeout(()=>{if(location.hash==='#tools'&&o.done&&o.m==='quiz')ask()},1800)}
B.addEventListener('click',e=>{const b=e.target.closest('button');const g=e.target.closest('g.sh');
 if(g&&!b){const k=+g.dataset.tdk;if(o.m==='map'){stopRun();o.cur=k;draw();playSh(o.sh[k])}else if(o.qz)playSh(o.qz.sh);return}
 if(!b)return;const d=b.dataset;
 if(d.tdi){if(d.tdi===o.i)return;stopRun();o.i=d.tdi;fixS();o.qz=null;o.k=0;calc();keep();draw()}
 else if(d.tdm){if(d.tdm===o.m)return;stopRun();clearTimeout(o.tm);o.m=d.tdm;o.qz=null;o.done=false;draw()}
 else if(d.tdq){if(d.tdq===o.q)return;stopRun();o.q=d.tdq;o.qz=null;o.k=0;calc();keep();draw();if(o.m==='map')playSh(o.sh[o.cur],false)}
 else if(d.tdr!=null){stopRun();o.r=+d.tdr;calc();keep();draw();playSh(o.sh[o.cur],false)}
 else if(d.tds!=null){stopRun();o.s=+d.tds;o.cur=0;o.qz=null;o.k=0;calc();keep();draw()}
 else if(d.tda!=null)judge(+d.tda);
 else if(b.id==='tdP'){if(o.m==='quiz'){if(!o.qz)ask();else playSh(o.qz.sh)}else{stopRun();playSh(o.sh[o.cur])}}
 else if(b.id==='tdNx'){if(o.m==='quiz'){ask();return}stopRun();if(!o.sh.length)return;o.cur=(o.cur+1)%o.sh.length;draw();playSh(o.sh[o.cur])}
 else if(b.id==='tdPv'){stopRun();if(!o.sh.length)return;o.cur=(o.cur-1+o.sh.length)%o.sh.length;draw();playSh(o.sh[o.cur])}
 else if(b.id==='tdW')runAll();
 else if(b.id==='tdL'){o.nm=!o.nm;keep();draw()}});
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if((innerWidth<600)!==o.v)H('tdN').innerHTML=neck()},150)});
addEventListener('hashchange',()=>{if(location.hash==='#tools')draw();else{stopRun();clearTimeout(o.tm)}});
window.tdState=()=>({i:o.i,q:o.q,r:o.r,s:o.s,m:o.m,cur:o.cur,sh:o.sh.map(x=>({inv:x.inv,f:x.n.map(n=>n.f),st:x.n.map(n=>n.st)})),qz:o.qz,done:o.done,c:o.c,t:o.t,k:o.k,b:o.b,run:!!o.run});
calc();draw()})();
const scPlT=()=>{const e=$('#scPl'),t=P.on?(exEn()?'Stop':'עצור'):(exEn()?'Play the song':'נגן את השיר');if(e._t!==t){e._t=t;e.textContent=t}};let scRaf=0;const scTick=()=>{const D=$('#scD');if(!D.open){scRaf=0;return}scPlT();const H=$('#scH');if(P.b&&P.b.bars.length&&(P.on||orig())){const B=P.b.bars[P.b.barAt(beat())];H._ct(B&&B.pcs?B.pcs:[],B?cn(B):'')}else H._ct([],'');scRaf=setTimeout(scTick,120)};
act.bSc=()=>{if(!P.b||!P.b.bars.length){toast('אין עדיין אקורדים לנגן');return}const H=$('#scH');scMount(H,1);H._k=null;$('#scD').showModal();clearTimeout(scRaf);scTick()};
$('#scQ').onclick=()=>$('#scD').close();
$('#scPl').onclick=()=>{act.bP();scPlT()};
/* קריאת תווים: האתר כותב תו אחד על החמשה (מפתח סול, מפתח פה או שניהם), והנגן עונה בלחיצה על שם הצליל או בנגינה מול המיקרופון (זיהוי גובה של המכוון, window.tnDetect). נשמר ב-hk.nr: מפתח, רמה, דרך מענה, שמות הקווים ושיא רצף */
(()=>{const B=document.getElementById('nrBox');if(!B)return;const H=id=>document.getElementById(id);
const LT='CDEFGAB',ST=[0,2,4,5,7,9,11],SOLH=['דו','רה','מי','פה','סול','לה','סי'],SOLE=['Do','Re','Mi','Fa','Sol','La','Si'];
/* מיקום על החמשה: מספר דיאטוני (אוקטבה*7+אות). הקו התחתון: E4 במפתח סול, G2 במפתח פה */
const BASE={t:30,b:18},RNG={t:[[29,39],[26,42],[26,42]],b:[[17,27],[14,30],[14,30]]};
const LVH=['רק תווים על החמשה, בלי קווי עזר ובלי סימני היתק.','גם תווים מעל ומתחת לחמשה, עם עד שני קווי עזר.','כל התווים מהרמה הבינונית, גם עם דיאז ובמול. בחר ♯ או ♭ לפני האות.'];
const N=Object.assign({c:'t',l:0,m:'tap',lb:false,best:{}},load('nr',{}));if(!BASE[N.c]&&N.c!=='tb')N.c='t';if(![0,1,2].includes(N.l))N.l=0;if(N.m!=='mic')N.m='tap';if(!N.best||typeof N.best!=='object')N.best={};
const keep=()=>save('nr',N);
const o={q:null,done:false,c:0,t:0,k:0,ms:[],acc:0,ghost:null,miss:false,last:''};
const en=()=>document.documentElement.lang==='en';
const sol=i=>(en()?SOLE:SOLH)[i];
const big=i=>chN(LT[i]);
const AS={'-1':'♭','0':'','1':'♯'};
const nmTxt=(i,a)=>big(i)+(a>0?'♯':a<0?'♭':'');
const midi=(d,a)=>12*(Math.floor(d/7)+1)+ST[d%7]+a;
const rnd=n=>Math.floor(Math.random()*n);
function make(){const cl=N.c==='tb'?(Math.random()<.5?'t':'b'):N.c,[lo,hi]=RNG[cl][N.l];let q,g=0;
 do{const d=lo+rnd(hi-lo+1),i=d%7;let a=0;if(N.l===2&&Math.random()<.4){a=Math.random()<.5?1:-1;if((i===2||i===6)&&a===1||(i===0||i===3)&&a===-1)a=0}q={cl,d,i,a}}while(cl+q.d+':'+q.a===o.last&&++g<50);
 o.last=q.cl+q.d+':'+q.a;q.t0=performance.now();return q}
/* ציור */
const X0=8,X1=262,T=44,SP=12,NX=150,GX=205;
const yOf=(cl,d)=>T+4*SP-(d-BASE[cl])*SP/2;
const TREB=`<path class="cf" d="M30 ${T+38}c-4 0-6-5-2-8c6-4 13 2 10 9c-3 7-16 7-18-3c-2-10 8-18 14-26c6-8 6-20 1-22c-5-2-8 8-6 16l8 52c1 6-2 10-6 10c-4 0-6-4-3-6"/><circle class="cd" cx="28.5" cy="${T+65.5}" r="2.6"/>`;
const BASS=`<circle class="cd" cx="20" cy="${T+SP}" r="3.4"/><path class="cf" d="M20 ${T+SP}c-1-9 14-12 19-3c5 10-5 24-21 31"/><circle class="cd" cx="46" cy="${T+SP-6}" r="1.9"/><circle class="cd" cx="46" cy="${T+SP+6}" r="1.9"/>`;
function noteG(cl,d,a,x,cls){const b=BASE[cl],y=yOf(cl,d);let g='';
 for(let l=b-2;l>=d;l-=2)g+=`<line class="lg" x1="${x-12}" x2="${x+12}" y1="${yOf(cl,l)}" y2="${yOf(cl,l)}"/>`;
 for(let l=b+10;l<=d;l+=2)g+=`<line class="lg" x1="${x-12}" x2="${x+12}" y1="${yOf(cl,l)}" y2="${yOf(cl,l)}"/>`;
 g+=`<ellipse class="hd" cx="${x}" cy="${y}" rx="7.2" ry="5.2" transform="rotate(-20 ${x} ${y})"/>`;
 const up=d<b+4;g+=up?`<line class="st" x1="${x+6.6}" x2="${x+6.6}" y1="${y-1.5}" y2="${y-36}"/>`:`<line class="st" x1="${x-6.6}" x2="${x-6.6}" y1="${y+1.5}" y2="${y+36}"/>`;
 if(a)g+=`<text x="${x-22}" y="${y+(a<0?4:6.5)}" text-anchor="middle">${AS[a]}</text>`;
 return`<g class="n ${cls||''}">${g}</g>`}
function draw(){const q=o.q;if(!q)return;const cl=q.cl;let s='';
 for(let i=0;i<5;i++)s+=`<line class="ln" x1="${X0}" x2="${X1}" y1="${T+i*SP}" y2="${T+i*SP}"/>`;
 s+=`<line class="ln" x1="${X0}" x2="${X0}" y1="${T}" y2="${T+4*SP}"/><line class="ln" x1="${X1}" x2="${X1}" y1="${T}" y2="${T+4*SP}"/>`;
 s+=cl==='t'?TREB:BASS;
 if(N.lb){const b=BASE[cl];for(let d=b-1;d<=b+9;d++){const i=d%7,line=(d-b)%2===0;s+=`<text class="lb${line?'':' s'}" x="${line?72:86}" y="${yOf(cl,d)+3}">${esc(big(i))}</text>`}}
 if(o.ghost)s+=noteG(cl,o.ghost.d,o.ghost.a,GX,'gh');
 s+=noteG(cl,q.d,q.a,NX,o.done&&!o.miss?'ok':'');
 H('nrS').innerHTML=`<svg viewBox="0 0 270 150" aria-hidden="true">${s}</svg>`;
 H('nrS').setAttribute('aria-label',cl==='t'?'תו במפתח סול':'תו במפתח פה')}
function btns(){H('nrA').innerHTML=[0,1,2,3,4,5,6].map(i=>`<button type="button" class="btn" data-nn="${i}" aria-label="${esc(big(i))} ${esc(sol(i))}"><b>${esc(big(i))}</b><small>${esc(PF.cl==='do'?LT[i]:sol(i))}</small></button>`).join('')}
const key=()=>N.c+N.l;
function stats(){H('nrCc').textContent=o.c;H('nrTt').textContent=o.t;H('nrK').textContent=o.k;H('nrAv').textContent=o.ms.length?(o.ms.reduce((a,b)=>a+b,0)/o.ms.length/1000).toFixed(1):'–';H('nrBs').textContent=N.best[key()]||0}
function ui(){$$('#nrC [data-nc]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.nc===N.c));$$('#nrL [data-nl]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.nl===N.l));$$('#nrM [data-nm]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.nm===N.m));
 H('nrH').textContent=LVH[N.l];H('nrLb').setAttribute('aria-pressed',!!N.lb);const mic=N.m==='mic';H('nrA').hidden=mic;H('nrAc').hidden=mic||N.l<2;H('nrMi').hidden=!mic;H('nrMb').hidden=!mic;setAcc(o.acc);stats()}
function setAcc(a){o.acc=a;$$('#nrAc [data-na]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.na===a))}
function play(m){try{audio();sInst('piano').then(()=>{const t=ac.currentTime+.02;if(!smp('piano',m,t,.8,bus.tool,t+1.3,.35))pluck(m,t,.6,bus.tool)}).catch(()=>{})}catch(e){}}
function next(){clearTimeout(o.nt);o.q=make();o.done=false;o.miss=false;o.ghost=null;setAcc(0);H('nrF').textContent='';H('nrF').classList.remove('ok');$$('#nrA .btn').forEach(b=>b.classList.remove('ok','no'));draw();if(mic.on){mic.ok=0;mic.bad=0;mic.deaf=performance.now()+350}}
function fb(ok,gi,ga){const q=o.q,F=H('nrF');F.classList.toggle('ok',ok);
 F.innerHTML=(ok?'<b>נכון</b> ':'<b>זה</b> ')+`<bdi>${esc(nmTxt(q.i,q.a))}</bdi> <span>${esc(sol(q.i))}</span>`+(ok||gi==null?'':` <span>·</span> <span>${N.m==='mic'?'שמעתי':'בחרת'}</span> <bdi>${esc(nmTxt(gi,ga||0))}</bdi>`)}
function result(ok,gi,ga){const q=o.q;if(!q||o.done)return;
 if(ok){o.done=true;if(!o.miss){o.c++;o.k++;if(o.k>(N.best[key()]||0)){N.best[key()]=o.k;keep()}}o.t++;o.ms.push(performance.now()-q.t0);if(o.ms.length>30)o.ms.shift();
  fb(true);draw();play(midi(q.d,q.a));if(mic.on)mic.deaf=performance.now()+1800;stats();o.nt=setTimeout(next,N.m==='mic'?1300:850)}
 else{if(!o.miss){o.miss=true;o.k=0}fb(false,gi,ga);if(gi!=null&&N.m!=='mic'){let d=q.d-q.i+gi;if(d-q.d>3)d-=7;else if(q.d-d>3)d+=7;o.ghost={d,a:ga||0};draw()}stats()}}
function answer(i){if(!o.q||o.done)return;const q=o.q,a=N.l<2?0:o.acc,ok=i===q.i&&a===q.a,b=H('nrA').querySelector(`[data-nn="${i}"]`);if(b)b.classList.add(ok?'ok':'no');
 if(!ok){result(false,i,a);if(!o.done){o.done=true;o.t++;stats();play(midi(q.d,q.a));const rt=$(`#nrA [data-nn="${q.i}"]`);if(rt)rt.classList.add('ok');o.nt=setTimeout(next,1900)}}else result(true)}
/* מיקרופון */
const mic={on:false,ctx:null,st:null,an:null,buf:null,raf:0,last:0,h:[],ok:0,bad:0,bpc:-1,deaf:0};
const hs=t=>{if(H('nrHs').textContent!==t)H('nrHs').textContent=t};
function frame(ts){mic.raf=requestAnimationFrame(frame);if(!mic.an||ts-mic.last<60)return;mic.last=ts;mic.an.getFloatTimeDomainData(mic.buf);
 const sr=mic.ctx.sampleRate,h=new Float32Array(mic.buf.length>>1);for(let i=0;i<h.length;i++)h[i]=.5*(mic.buf[2*i]+mic.buf[2*i+1]);
 const r=window.tnDetect?window.tnDetect(h,sr/2):null;if(r)mic.h.push(r.f);else mic.h.length=0;if(mic.h.length>4)mic.h.shift();
 if(ts<mic.deaf||!o.q||o.done){mic.ok=mic.bad=0;return}
 if(mic.h.length<2){H('nrHd').textContent='–';H('nrHd').classList.remove('ok');hs('נגן את התו שעל החמשה והחזק את הצליל.');return}
 const f=[...mic.h].sort((a,b)=>a-b)[mic.h.length>>1],m=69+12*Math.log2(f/440),pc=((Math.round(m)%12)+12)%12,c=(m-Math.round(m))*100,q=o.q,tp=((ST[q.i]+q.a)%12+12)%12;
 const nm=SH[pc]===FL[pc]?chN(SH[pc]):chN(SH[pc])+'/'+chN(FL[pc]);H('nrHd').textContent=nm;
 if(pc===tp&&Math.abs(c)<45){mic.bad=0;H('nrHd').classList.add('ok');if(++mic.ok>=3){mic.ok=0;result(true)}}
 else{H('nrHd').classList.remove('ok');mic.ok=0;if(pc===mic.bpc)mic.bad++;else{mic.bpc=pc;mic.bad=1}if(mic.bad===7){const li=LT.indexOf(SH[pc][0]);result(false,li,SH[pc].length>1?1:0);hs('לא זה. נסה שוב.')}}}
async function micStart(){const b=H('nrMb');if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){hs('המיקרופון לא זמין כאן. אפשר לענות בלחיצה על שם הצליל.');return}
 b.disabled=true;try{mic.st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){b.disabled=false;mic.st=null;hs(e&&e.name==='NotFoundError'?'לא נמצא מיקרופון במכשיר.':'אין גישה למיקרופון כאן. אפשר לאשר גישה בהגדרות הדפדפן, או לענות בלחיצה על שם הצליל.');return}
 mic.ctx=new(window.AudioContext||window.webkitAudioContext)();try{await mic.ctx.resume()}catch{}const src=mic.ctx.createMediaStreamSource(mic.st);mic.an=mic.ctx.createAnalyser();mic.an.fftSize=4096;src.connect(mic.an);mic.buf=new Float32Array(mic.an.fftSize);mic.h=[];mic.on=true;mic.deaf=performance.now()+300;
 b.disabled=false;b.textContent='עצור מיקרופון';hs('נגן את התו שעל החמשה והחזק את הצליל.');cancelAnimationFrame(mic.raf);mic.raf=requestAnimationFrame(frame)}
function micStop(){cancelAnimationFrame(mic.raf);mic.raf=0;if(mic.st)mic.st.getTracks().forEach(t=>t.stop());mic.st=null;mic.an=null;if(mic.ctx){mic.ctx.close().catch(()=>{});mic.ctx=null}mic.on=false;const b=H('nrMb');if(b){b.textContent='הפעל מיקרופון';b.disabled=false}H('nrHd').textContent='–';H('nrHd').classList.remove('ok');hs('לחץ על "הפעל מיקרופון" ואשר גישה.')}
window.nrStop=micStop;
/* אירועים */
B.addEventListener('click',e=>{const t=e.target.closest('button');if(!t||!B.contains(t))return;const d=t.dataset;
 if(d.nc){N.c=d.nc;keep();o.k=0;ui();next()}else if(d.nl!=null){N.l=+d.nl;keep();o.k=0;ui();next()}else if(d.nm){N.m=d.nm;keep();if(N.m!=='mic')micStop();ui();next()}
 else if(d.na!=null)setAcc(+d.na);else if(d.nn!=null)answer(+d.nn);
 else if(t.id==='nrN'){if(o.q&&!o.done){o.t++;o.k=0;stats()}next()}else if(t.id==='nrPl'){if(o.q){play(midi(o.q.d,o.q.a));if(mic.on)mic.deaf=performance.now()+1600}}
 else if(t.id==='nrLb'){N.lb=!N.lb;keep();ui();draw()}else if(t.id==='nrR'){o.c=o.t=o.k=0;o.ms=[];stats();next()}else if(t.id==='nrMb'){mic.on?micStop():micStart()}});
B.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))return;const k=e.key.toUpperCase();
 if(N.m==='tap'&&k.length===1&&LT.includes(k)){e.preventDefault();answer(LT.indexOf(k))}else if(N.m==='tap'&&N.l===2&&(e.key==='+'||e.key==='#')){e.preventDefault();setAcc(o.acc===1?0:1)}else if(N.m==='tap'&&N.l===2&&e.key==='-'){e.preventDefault();setAcc(o.acc===-1?0:-1)}});
addEventListener('hashchange',()=>{if(mic.on&&location.hash!=='#tools')micStop()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mic.on)micStop()});
btns();o.q=make();ui();draw();
/* שפת שמות האקורדים או שפת האתר משתנות: בונים את הכפתורים מחדש */
new MutationObserver(()=>{btns();draw();if(o.done&&o.q)fb(!o.miss)}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
addEventListener('ms:prof',()=>{btns();draw()});
})();
/* חזור אחריי: האתר מנגן מנגינה קצרה (3 עד 5 צלילים), והנגן מחזיר אותה צליל אחרי צליל בלחיצה על הקלידים או מול המיקרופון (זיהוי גובה של המכוון, window.tnDetect). נבדק שם הצליל ולא האוקטבה. נשמר ב-hk.me: רמה, דרך מענה, סולם, צליל ראשון נתון ושיא רצף */
(()=>{const B=document.getElementById('meBox');if(!B)return;const H=id=>document.getElementById(id);
const LVH=['שלושה צלילים מתוך דו רה מי פה סול, בצעדים קטנים. מתחילים תמיד מצליל הבסיס.','ארבעה צלילים מתוך הסולם המז׳ורי, גם בקפיצות עד קווינטה.','חמישה צלילים מכל שנים־עשר הצלילים באוקטבה, גם עם דיאז ובמול.'];
const SOLH=['דו','רה','מי','פה','סול','לה','סי'],SOLE=['Do','Re','Mi','Fa','Sol','La','Si'],LT='CDEFGAB',WK=[0,2,4,5,7,9,11],BKS=[1,3,6,8,10];
const N=Object.assign({l:0,m:'tap',k:0,f:true,best:{}},load('me',{}));if(![0,1,2].includes(N.l))N.l=0;if(N.m!=='mic')N.m='tap';if(!(N.k>=-1&&N.k<=11))N.k=0;N.f=N.f!==false;if(!N.best||typeof N.best!=='object')N.best={};
const keep=()=>save('me',N);
const o={q:null,pos:0,done:false,miss:false,c:0,t:0,k:0,pl:-1,tm:[],nt:0};
const en=()=>document.documentElement.lang==='en';
const rnd=n=>Math.floor(Math.random()*n);
const pc=m=>((m%12)+12)%12;
const flat=()=>o.q?isFlat(o.q.r,false):false;
const nmP=p=>chN((flat()?FL:SH)[pc(p)]);
const solOf=p=>{const i=WK.indexOf(pc(p));return i<0?'':(en()?SOLE:SOLH)[i]};
/* מנגינה: מדרגות מעל צליל הבסיס. הבסיס בין G3 ל-F#4, כדי שיהיה נוח לשיר */
function make(){const r=N.k>=0?N.k:rnd(12),t0=55+pc(r-7);let d=[],g=0;
 do{d=[];if(N.l===0){const S=[0,2,4,5,7];let i=0;d.push(0);while(d.length<3){const j=i+[-2,-1,1,2][rnd(4)];if(j<0||j>=S.length)continue;i=j;d.push(S[i])}}
  else if(N.l===1){const S=[0,2,4,5,7,9,11,12];let i=[0,2,4][rnd(3)];d.push(S[i]);while(d.length<4){const j=i+[-3,-2,-1,1,2,3,4][rnd(7)];if(j<0||j>=S.length)continue;i=j;d.push(S[i])}}
  else{let x=rnd(13);d.push(x);while(d.length<5){const y=rnd(13);if(y===x||Math.abs(y-x)>9)continue;x=y;d.push(x)}}
 }while((d.join()===(o.q&&o.q.d.join())||d.some((x,i)=>i&&pc(x)===pc(d[i-1])))&&++g<60);
 return{r,t0,d,m:d.map(x=>t0+x),got:d.map(()=>null)}}
/* צליל */
function note(m,t,v,len){if(!smp('piano',m,t,v,bus.tool,t+(len||.9),.3))pluck(m,t,v*.8,bus.tool)}
function stopPl(){o.tm.forEach(clearTimeout);o.tm=[];o.pl=-1;slots()}
function playMel(){if(!o.q)return;stopPl();try{audio()}catch(e){return}const q=o.q;sInst('piano').then(()=>{const t=ac.currentTime+.08,gap=N.l===2?.5:.58;
 q.m.forEach((m,i)=>{note(m,t+i*gap,.8,gap+.25);o.tm.push(setTimeout(()=>{o.pl=i;slots()},(t+i*gap-ac.currentTime)*1000))});
 o.tm.push(setTimeout(()=>{o.pl=-1;slots()},(t+q.m.length*gap-ac.currentTime)*1000));mic.deaf=performance.now()+(.2+q.m.length*gap)*1000+350}).catch(()=>{})}
function playTonic(){if(!o.q)return;try{audio()}catch(e){return}const t0=o.q.t0;sInst('piano').then(()=>{const t=ac.currentTime+.05;[0,4,7].forEach(x=>note(t0+x,t,.5,1.2));note(t0,t+1.1,.8,1);mic.deaf=performance.now()+2300}).catch(()=>{})}
function play1(m){try{audio();sInst('piano').then(()=>note(m,ac.currentTime+.02,.75,.7)).catch(()=>{})}catch(e){}}
/* ציור */
function slots(){const q=o.q;if(!q)return;H('meS').innerHTML=q.m.map((m,i)=>{const g=q.got[i],ok=g!=null&&g===pc(m),show=ok||o.done;
 const cls=[o.pl===i?'mepl':'',ok?'ok':'',!ok&&g!=null&&i===o.pos&&!o.done?'no':'',i===o.pos&&!o.done&&o.pl<0?'mecur':''].filter(Boolean).join(' ');
 const lab=show?nmP(m):g!=null?nmP(g):'';return`<span class="${cls}"><i></i><b class="ltr">${esc(lab)}</b><small>${show?esc(solOf(m)):''}</small></span>`}).join('');
 H('meS').setAttribute('aria-label',(en()?'Melody':'המנגינה')+': '+q.m.map((m,i)=>q.got[i]===pc(m)||o.done?nmP(m):'?').join(' '))}
function kb(){const q=o.q,lab=p=>chN((q&&flat()?FL:SH)[p]),W=100/7;let h='';
 WK.forEach((p,i)=>{h+=`<button type="button" class="w" data-mp="${p}" style="left:${i*W}%;width:${W}%" aria-label="${esc(lab(p))}">${esc(lab(p))}</button>`});
 BKS.forEach(p=>{const i=WK.indexOf(p-1);h+=`<button type="button" class="k" data-mp="${p}" style="left:${(i+1)*W-W*.32}%;width:${W*.64}%" aria-label="${esc(lab(p))}">${esc(lab(p))}</button>`});
 H('meKb').innerHTML=h}
function keys(){$$('#meKy option').forEach(op=>{const v=+op.value;op.textContent=v<0?(en()?'Changes every time':'מתחלף בכל מנגינה'):chN((isFlat(v,false)?FL:SH)[v])})}
function stats(){H('meCc').textContent=o.c;H('meTt').textContent=o.t;H('meK').textContent=o.k;H('meBs').textContent=N.best[N.l]||0}
function ui(){$$('#meL [data-ml]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.ml===N.l));$$('#meM [data-mm]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mm===N.m));
 H('meH').textContent=LVH[N.l];const mi=N.m==='mic';H('meMi').hidden=!mi;H('meMb').hidden=!mi;H('meKy').value=N.k;H('meFg').setAttribute('aria-pressed',N.f);stats()}
function fbk(t,ok){const F=H('meF');F.classList.toggle('ok',!!ok);F.innerHTML=t}
function next(auto){clearTimeout(o.nt);stopPl();o.q=make();o.done=false;o.miss=false;o.pos=0;if(N.f){o.q.got[0]=pc(o.q.m[0]);o.pos=1}
 $$('#meKb button').forEach(b=>b.classList.remove('ok','no'));kb();slots();fbk(N.f?'הצליל הראשון כבר נתון. מה הצליל הבא?':'מה הצליל הראשון?');if(auto!==false)playMel()}
function finish(){const q=o.q;o.done=true;o.t++;if(!o.miss){o.c++;o.k++;if(o.k>(N.best[N.l]||0)){N.best[N.l]=o.k;keep()}}else o.k=0;stats();
 fbk((o.miss?'<b>הגעת</b> ':'<b>נכון, בלי טעות</b> ')+`<bdi class="ltr">${esc(q.m.map(nmP).join(' '))}</bdi>`,!o.miss);slots();o.nt=setTimeout(()=>{playMel();o.nt=setTimeout(()=>next(),q.m.length*600+1400)},500)}
function answer(p,src){const q=o.q;if(!q||o.done)return;p=pc(p);const want=pc(q.m[o.pos]);q.got[o.pos]=p;
 if(src!=='mic'){const b=H('meKb').querySelector(`[data-mp="${p}"]`);$$('#meKb button').forEach(x=>x.classList.remove('ok','no'));if(b)b.classList.add(p===want?'ok':'no');play1(q.t0+pc(p-q.t0+120))}
 if(p===want){o.pos++;if(o.pos>=q.m.length){slots();finish();return}slots();fbk('<b>נכון.</b> מה הצליל הבא?',true)}
 else{o.miss=true;slots();fbk(`<b>לא זה.</b> ${src==='mic'?'שמעתי':'בחרת'} <bdi class="ltr">${esc(nmP(p))}</bdi>. נסה שוב את הצליל הזה, או השמע שוב את המנגינה.`)}}
function reveal(){const q=o.q;if(!q||o.done)return;o.miss=true;q.m.forEach((m,i)=>q.got[i]=pc(m));o.pos=q.m.length;finish()}
/* מיקרופון */
const mic={on:false,ctx:null,st:null,an:null,buf:null,raf:0,last:0,h:[],run:0,rpc:-1,reg:-1,quiet:0,deaf:0};
const hs=t=>{if(H('meHs').textContent!==t)H('meHs').textContent=t};
function heard(f){/* f: Hz, or null for silence. Registers a note after 3 stable frames; a wrong note needs 7, so glides into the note are not counted */
 if(f==null){if(++mic.quiet>=2){mic.reg=-1;mic.run=0;mic.rpc=-1}H('meHd').textContent='–';H('meHd').classList.remove('ok');return}
 mic.quiet=0;const m=69+12*Math.log2(f/440),p=pc(Math.round(m)),c=(m-Math.round(m))*100;H('meHd').textContent=chN((flat()?FL:SH)[p]);
 if(!o.q||o.done||performance.now()<mic.deaf){mic.run=0;mic.reg=p;return}
 if(Math.abs(c)>45){mic.run=0;return}if(p===mic.rpc)mic.run++;else{mic.rpc=p;mic.run=1}
 const want=pc(o.q.m[o.pos]),need=p===want?3:7;H('meHd').classList.toggle('ok',p===want);
 if(mic.run>=need&&p!==mic.reg){mic.reg=p;answer(p,'mic')}}
function frame(ts){mic.raf=requestAnimationFrame(frame);if(!mic.an||ts-mic.last<55)return;mic.last=ts;mic.an.getFloatTimeDomainData(mic.buf);
 const sr=mic.ctx.sampleRate,h=new Float32Array(mic.buf.length>>1);for(let i=0;i<h.length;i++)h[i]=.5*(mic.buf[2*i]+mic.buf[2*i+1]);
 const r=window.tnDetect?window.tnDetect(h,sr/2):null;if(r)mic.h.push(r.f);else mic.h.length=0;if(mic.h.length>3)mic.h.shift();
 heard(mic.h.length?[...mic.h].sort((a,b)=>a-b)[mic.h.length>>1]:null)}
async function micStart(){const b=H('meMb');if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){hs('המיקרופון לא זמין כאן. אפשר לענות בלחיצה על הקלידים.');return}
 b.disabled=true;try{mic.st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){b.disabled=false;mic.st=null;hs(e&&e.name==='NotFoundError'?'לא נמצא מיקרופון במכשיר.':'אין גישה למיקרופון כאן. אפשר לאשר גישה בהגדרות הדפדפן, או לענות בלחיצה על הקלידים.');return}
 mic.ctx=new(window.AudioContext||window.webkitAudioContext)();try{await mic.ctx.resume()}catch{}const src=mic.ctx.createMediaStreamSource(mic.st);mic.an=mic.ctx.createAnalyser();mic.an.fftSize=4096;src.connect(mic.an);mic.buf=new Float32Array(mic.an.fftSize);mic.h=[];mic.on=true;mic.reg=-1;
 b.disabled=false;b.textContent='עצור מיקרופון';hs('נגן או שיר את המנגינה, צליל אחרי צליל. עדיף באוזניות, כדי שהמיקרופון לא ישמע את האתר.');cancelAnimationFrame(mic.raf);mic.raf=requestAnimationFrame(frame)}
function micStop(){cancelAnimationFrame(mic.raf);mic.raf=0;if(mic.st)mic.st.getTracks().forEach(t=>t.stop());mic.st=null;mic.an=null;if(mic.ctx){mic.ctx.close().catch(()=>{});mic.ctx=null}mic.on=false;const b=H('meMb');if(b){b.textContent='הפעל מיקרופון';b.disabled=false}H('meHd').textContent='–';H('meHd').classList.remove('ok');hs('לחץ על "הפעל מיקרופון" ואשר גישה.')}
window.meStop=()=>{micStop();stopPl();clearTimeout(o.nt)};window.meHear=heard;window.meState=()=>o.q&&{m:o.q.m.slice(),pos:o.pos,done:o.done,miss:o.miss,c:o.c,t:o.t,k:o.k};
/* אירועים */
H('meKy').innerHTML=[-1,0,1,2,3,4,5,6,7,8,9,10,11].map(v=>`<option value="${v}"></option>`).join('');
B.addEventListener('click',e=>{const t=e.target.closest('button');if(!t||!B.contains(t))return;const d=t.dataset;
 if(d.ml!=null){N.l=+d.ml;keep();o.k=0;ui();next()}else if(d.mm){N.m=d.mm;keep();if(N.m!=='mic')micStop();ui()}
 else if(d.mp!=null)answer(+d.mp,'tap');else if(t.id==='meP')playMel();else if(t.id==='meTn')playTonic();
 else if(t.id==='meN'){if(o.q&&!o.done&&o.pos>(N.f?1:0)){o.t++;o.k=0;stats()}next()}else if(t.id==='meSh')reveal();
 else if(t.id==='meFg'){N.f=!N.f;keep();ui();next()}else if(t.id==='meR'){o.c=o.t=o.k=0;stats();next(false)}else if(t.id==='meMb'){mic.on?micStop():micStart()}});
B.addEventListener('change',e=>{if(e.target.id==='meKy'){N.k=+e.target.value;keep();next()}});
B.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))return;const k=e.key.toUpperCase();
 if(k.length===1&&LT.includes(k)){e.preventDefault();answer(WK[LT.indexOf(k)],'tap')}else if(k==='R'){e.preventDefault();playMel()}else if(k==='N'){e.preventDefault();H('meN').click()}});
addEventListener('hashchange',()=>{if(location.hash!=='#tools'){if(mic.on)micStop();stopPl();clearTimeout(o.nt)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mic.on)micStop()});
o.q=make();if(N.f){o.q.got[0]=pc(o.q.m[0]);o.pos=1}keys();kb();ui();slots();fbk('לחץ על "השמע את המנגינה" והקשב.');
new MutationObserver(()=>{keys();kb();slots()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
addEventListener('ms:prof',()=>{keys();kb();slots()});
})();
/* תרגול סולמות: הנגן מנגן או שר סולם צליל אחרי צליל מול המיקרופון (זיהוי גובה של המכוון, window.tnDetect). "הסולם מחכה לי" מתקדם רק כשהצליל נשמע, "בקצב" מתקדם עם קליק ובודק מה נוגן בזמן. נבדק שם הצליל ולא האוקטבה. נשמר ב-hk.su: שורש, סולם, כיוון, אוקטבות, מצב, קצב ושיאים */
(()=>{const B=document.getElementById('suBox');if(!B)return;const H=id=>document.getElementById(id);
const SC={maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,10],hmin:[0,2,3,5,7,8,11],mmin:[0,2,3,5,7,9,11],pmaj:[0,2,4,7,9],pmin:[0,3,5,7,10],blues:[0,3,5,6,7,10],dor:[0,2,3,5,7,9,10],mix:[0,2,4,5,7,9,10]},MINS=['min','hmin','mmin','pmin','blues','dor'];
const N=Object.assign({r:0,s:'maj',d:'u',o:1,m:'w',bpm:80,n:1,best:{}},load('su',{}));if(!(N.r>=0&&N.r<=11))N.r=0;if(!SC[N.s])N.s='maj';if(!['u','ud','d'].includes(N.d))N.d='u';N.o=N.o===2?2:1;if(N.m!=='t')N.m='w';N.bpm=Math.min(180,Math.max(40,+N.bpm||80));N.n=N.n===2?2:1;if(!N.best||typeof N.best!=='object')N.best={};
const keep=()=>save('su',N),en=()=>document.documentElement.lang==='en',L=(h,e)=>en()?e:h,pc=m=>((m%12)+12)%12;
const flat=()=>isFlat(N.r,MINS.includes(N.s)),nmP=p=>chN((flat()?FL:SH)[pc(p)]),bk=()=>[N.s,N.d,N.o,N.m].join('-');
const o={q:[],pos:0,run:false,st:0,miss:[],hit:[],done:false,tm:[],raf:0,t0:0,step:0,cnt:0,pl:-1};
function make(){const S=SC[N.s],base=N.o===2?48+N.r:55+pc(N.r-7),A=[];for(let k=0;k<N.o;k++)S.forEach(x=>A.push(base+k*12+x));A.push(base+N.o*12);
 const q=N.d==='u'?A:N.d==='d'?A.slice().reverse():A.concat(A.slice(0,-1).reverse());o.q=q;o.pos=0;o.miss=q.map(()=>false);o.hit=q.map(()=>false);o.done=false}
/* צליל */
function note(m,t,v,len){if(!smp('piano',m,t,v,bus.tool,t+(len||.9),.3))pluck(m,t,v*.8,bus.tool)}
function click(t,acc){const x=ac.createOscillator(),g=ac.createGain();x.frequency.value=acc?1760:1180;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(acc?.45:.28,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+.05);x.connect(g);g.connect(bus.tool||ac.destination);x.start(t);x.stop(t+.07)}
function stopPl(){o.tm.forEach(clearTimeout);o.tm=[];if(o.pl>=0){o.pl=-1;draw()}}
function playScale(){stopPl();try{audio()}catch(e){return}const q=o.q;sInst('piano').then(()=>{const t=ac.currentTime+.08,gap=Math.max(.22,Math.min(.6,60/N.bpm/N.n));
 q.forEach((m,i)=>{note(m,t+i*gap,.75,gap+.2);o.tm.push(setTimeout(()=>{o.pl=i;draw()},(t+i*gap-ac.currentTime)*1000))});o.tm.push(setTimeout(()=>{o.pl=-1;draw()},(t+q.length*gap-ac.currentTime)*1000));mic.deaf=performance.now()+(.2+q.length*gap)*1000+350}).catch(()=>{})}
/* ציור */
function draw(){const q=o.q,lo=Math.min(...q),hi=Math.max(...q),cur=o.pl>=0?o.pl:o.run||o.done?o.pos:-1;
 H('suL').innerHTML=q.map((m,i)=>{const ps=o.done||i<o.pos&&o.run,ok=N.m==='t'?o.hit[i]:ps&&!o.miss[i],cls=[i===cur&&!o.done?'cur':'',ok?'ok':'',o.miss[i]&&ps?'no':''].filter(Boolean).join(' ');return`<span class="${cls}" style="--h:${26+Math.round((m-lo)/Math.max(12,hi-lo)*58)}px"><i></i><b>${esc(nmP(m))}</b></span>`}).join('');
 H('suL').setAttribute('aria-label',L('הסולם: ','The scale: ')+q.map(nmP).join(' '));H('suTg').textContent=o.run&&o.pos<q.length?nmP(q[o.pos]):o.done?'✓':nmP(q[0])}
function fbk(t,ok){const F=H('suF');F.classList.toggle('ok',!!ok);F.textContent=t}
function stats(r){const b=N.best[bk()];H('suBs').textContent=b?(b.a+'%'+(N.m==='w'&&b.t?' · '+b.t+L(' ש׳','s'):'')):'–';if(r){H('suA').textContent=r.a==null?'–':r.a+'%';H('suTm').textContent=r.t+L(' ש׳','s')}}
function ui(){$$('#suM [data-um]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.um===N.m));H('suTp').hidden=N.m!=='t';H('suR').value=N.r;H('suS').value=N.s;H('suD').value=N.d;H('suOc').value=N.o;H('suB').value=N.bpm;H('suBo').textContent=N.bpm;H('suNb').value=N.n;
 H('suGo').textContent=o.run?L('עצור','Stop'):L('התחל','Start');H('suMb').textContent=mic.on?L('עצור מיקרופון','Stop microphone'):L('הפעל מיקרופון','Turn on microphone');stats()}
function roots(){$$('#suR option').forEach(op=>{const v=+op.value;op.textContent=chN((isFlat(v,MINS.includes(N.s))?FL:SH)[v])})}
/* תרגול */
function stop(msg){cancelAnimationFrame(o.raf);o.raf=0;stopPl();o.run=false;if(msg)fbk(msg);ui();draw()}
function finish(){const q=o.q,t=Math.round((performance.now()-o.st)/100)/10;o.run=false;o.done=true;cancelAnimationFrame(o.raf);o.raf=0;
 let a=null;if(N.m==='w')a=Math.round(o.miss.filter(x=>!x).length/q.length*100);else if(mic.on)a=Math.round(o.hit.filter(Boolean).length/q.length*100);
 const r={a,t:N.m==='w'?t:Math.round(q.length*60/N.bpm/N.n*10)/10};let rec=false;
 if(a!=null){const b=N.best[bk()];if(!b||a>b.a||a===b.a&&N.m==='w'&&r.t<b.t){N.best[bk()]={a,t:N.m==='w'?r.t:0};keep();rec=!!b}}
 stats(r);ui();draw();fbk(a==null?L('סיימת את הסולם עם האור. הפעל מיקרופון כדי לקבל ציון דיוק.','You played the scale along with the light. Turn on the microphone to get an accuracy score.'):(a===100?L('מושלם, כל הצלילים נכונים','Perfect, every note right'):L('סיימת את הסולם. ','You finished the scale. ')+a+L('% מהצלילים נכונים','% of the notes right'))+(rec&&a!=null?L('. שיא חדש','. New best'):''),a===100)}
function start(){make();o.done=false;H('suA').textContent='–';H('suTm').textContent='–';
 if(N.m==='w'){if(!mic.on){fbk(L('במצב "הסולם מחכה לי" צריך מיקרופון. לחץ על "הפעל מיקרופון", או עבור ל"בקצב".','"Wait for me" needs the microphone. Tap "Turn on microphone", or switch to "In tempo".'));draw();return}
  o.run=true;o.st=performance.now();mic.reg=-1;fbk(L('נגן או שיר את הצליל הראשון.','Play or sing the first note.'));ui();draw();return}
 try{audio()}catch(e){return}stopPl();o.run=true;const sp=60/N.bpm,dt=sp/N.n,t0=ac.currentTime+.15;o.t0=t0+4*sp;o.step=dt;o.pos=0;
 for(let k=0;k<4;k++)click(t0+k*sp,k===0);const nb=Math.ceil(o.q.length/N.n);for(let k=0;k<nb;k++)click(o.t0+k*sp,k%4===0);
 o.st=performance.now()+(o.t0-ac.currentTime)*1000;fbk(L('ארבעה קליקים, ואז מתחילים.','Four clicks, then go.'));ui();draw();
 const loop=()=>{if(!o.run)return;o.raf=requestAnimationFrame(loop);const t=ac.currentTime-o.t0;if(t<0){const c=Math.min(4,Math.floor((t+4*sp)/sp)+1);if(c!==o.cnt){o.cnt=c;H('suTg').textContent=String(c)}return}
  if(o.cnt!==0){o.cnt=0;o.pos=0;draw();fbk(mic.on?L('נגן עם האור.','Play with the light.'):L('נגן עם האור. בלי מיקרופון אין ציון.','Play with the light. Without the microphone there is no score.'))}
  const i=Math.min(o.q.length,Math.floor(t/dt+.0001));if(i>o.pos){for(let k=o.pos;k<i;k++)if(!o.hit[k]&&mic.on)o.miss[k]=true;o.pos=i;if(i>=o.q.length)return finish();draw()}};o.cnt=-1;o.raf=requestAnimationFrame(loop)}
function got(p){const q=o.q;if(!o.run)return;const want=pc(q[o.pos]);
 if(N.m==='t'){if(p===want&&!o.hit[o.pos]){o.hit[o.pos]=true;draw()}return}
 if(p===want){o.pos++;if(o.pos>=q.length){draw();return finish()}draw();fbk(L('נכון. הצליל הבא: ','Right. Next note: ')+nmP(q[o.pos]),true)}
 else{if(!o.miss[o.pos]){o.miss[o.pos]=true}fbk(L('שמעתי ','I heard ')+nmP(p)+L('. נסה שוב את ','. Try ')+nmP(q[o.pos])+L('.',' again.'))}}
/* מיקרופון */
const mic={on:false,ctx:null,st:null,an:null,buf:null,raf:0,last:0,h:[],run:0,rpc:-1,reg:-1,quiet:0,deaf:0};
function heard(f){if(f==null){if(++mic.quiet>=2){mic.reg=-1;mic.run=0;mic.rpc=-1}H('suHd').textContent='–';H('suHd').classList.remove('ok');return}
 mic.quiet=0;const m=69+12*Math.log2(f/440),p=pc(Math.round(m)),c=(m-Math.round(m))*100;H('suHd').textContent=chN((flat()?FL:SH)[p]);
 const want=o.run&&o.pos<o.q.length?pc(o.q[o.pos]):-1;H('suHd').classList.toggle('ok',p===want);
 if(!o.run||performance.now()<mic.deaf){mic.run=0;mic.reg=p;return}if(Math.abs(c)>45){mic.run=0;return}
 if(N.m==='t'){if(p===want){if(++mic.run>=2)got(p)}else mic.run=0;return}
 if(p===mic.rpc)mic.run++;else{mic.rpc=p;mic.run=1}const need=p===want?3:7;if(mic.run>=need&&p!==mic.reg){mic.reg=p;got(p)}}
function frame(ts){mic.raf=requestAnimationFrame(frame);if(!mic.an||ts-mic.last<45)return;mic.last=ts;mic.an.getFloatTimeDomainData(mic.buf);
 const sr=mic.ctx.sampleRate,h=new Float32Array(mic.buf.length>>1);for(let i=0;i<h.length;i++)h[i]=.5*(mic.buf[2*i]+mic.buf[2*i+1]);
 const r=window.tnDetect?window.tnDetect(h,sr/2):null;if(r)mic.h.push(r.f);else mic.h.length=0;if(mic.h.length>3)mic.h.shift();heard(mic.h.length?[...mic.h].sort((a,b)=>a-b)[mic.h.length>>1]:null)}
async function micStart(){const b=H('suMb');if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){fbk(L('המיקרופון לא זמין כאן. במצב "בקצב" אפשר לנגן עם האור.','The microphone is not available here. In "In tempo" you can play along with the light.'));return}
 b.disabled=true;try{mic.st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){b.disabled=false;mic.st=null;fbk(e&&e.name==='NotFoundError'?L('לא נמצא מיקרופון במכשיר.','No microphone was found on this device.'):L('אין גישה למיקרופון כאן. אפשר לאשר גישה בהגדרות הדפדפן.','No microphone access here. You can allow it in the browser settings.'));return}
 mic.ctx=new(window.AudioContext||window.webkitAudioContext)();try{await mic.ctx.resume()}catch{}const src=mic.ctx.createMediaStreamSource(mic.st);mic.an=mic.ctx.createAnalyser();mic.an.fftSize=4096;src.connect(mic.an);mic.buf=new Float32Array(mic.an.fftSize);mic.h=[];mic.on=true;mic.reg=-1;
 b.disabled=false;ui();fbk(L('המיקרופון פועל. לחץ "התחל" ונגן את הסולם.','The microphone is on. Tap "Start" and play the scale.'));cancelAnimationFrame(mic.raf);mic.raf=requestAnimationFrame(frame)}
function micStop(){cancelAnimationFrame(mic.raf);mic.raf=0;if(mic.st)mic.st.getTracks().forEach(t=>t.stop());mic.st=null;mic.an=null;if(mic.ctx){mic.ctx.close().catch(()=>{});mic.ctx=null}mic.on=false;if(o.run&&N.m==='w')stop();H('suMb').disabled=false;H('suHd').textContent='–';H('suHd').classList.remove('ok');ui()}
window.suHear=heard;window.suState=()=>({q:o.q.slice(),pos:o.pos,run:o.run,done:o.done,miss:o.miss.slice(),hit:o.hit.slice(),N});window.suStop=()=>{stop();micStop()};
/* אירועים */
H('suR').innerHTML=[0,1,2,3,4,5,6,7,8,9,10,11].map(v=>`<option value="${v}"></option>`).join('');
const reset=()=>{if(o.run)stop();make();draw();stats();H('suA').textContent='–';H('suTm').textContent='–';fbk('')};
B.addEventListener('click',e=>{const t=e.target.closest('button');if(!t||!B.contains(t))return;
 if(t.dataset.um){N.m=t.dataset.um;keep();reset();ui()}else if(t.id==='suGo'){o.run?stop(L('נעצר','Stopped')):start()}else if(t.id==='suMb'){mic.on?micStop():micStart()}else if(t.id==='suP'){if(o.run)stop();playScale()}});
B.addEventListener('change',e=>{const id=e.target.id,v=e.target.value;if(id==='suR')N.r=+v;else if(id==='suS'){N.s=v;roots()}else if(id==='suD')N.d=v;else if(id==='suOc')N.o=+v;else if(id==='suNb')N.n=+v;else return;keep();reset();ui()});
H('suB').addEventListener('input',e=>{N.bpm=+e.target.value;H('suBo').textContent=N.bpm;keep();if(o.run)stop()});
addEventListener('hashchange',()=>{if(location.hash!=='#tools'){if(o.run)stop();if(mic.on)micStop();stopPl()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(o.run)stop();if(mic.on)micStop()}});
make();roots();ui();draw();
new MutationObserver(()=>{roots();draw();ui()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
addEventListener('ms:prof',()=>{roots();draw()});
})();
window.MSX={gtr,uke,pno,strum,shape,ukS,Q,TUNE,UT,pf:()=>PF};
mxp();mixUi();cusUi();route();if(!prof)onboard();pjUi();pjHome();
window.MSx={load,save,toast,audio};
/* ---------- צלם דף כתוב (מהאפיון של המחברת: "צילום דף כתוב: המערכת מזהה טקסט ואקורדים ומבקשת אישור לפני שמירה"). מצלמים או בוחרים עד 4 תמונות של דף שירים, Claude קורא אותן (יכולת sample עם תמונות, בחשבון של הנגן), והתוצאה מוצגת לבדיקה ולתיקון לפני שהיא נשמרת כשיר חדש במחברת (hk.notes הקיים, בלי מפתח חדש). התמונות לא נשמרות. בלי Claude הכפתור מוסתר ---------- */
var PHO={ok:false,s:null,max:4,types:['image/jpeg','image/png','image/webp','image/gif'],imgs:[],ctl:null,busy:false};
(()=>{const en=()=>document.documentElement.lang==='en',q=id=>document.getElementById(id),E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const D=document.createElement('dialog');D.id='phD';D.setAttribute('aria-labelledby','phH');
 D.innerHTML='<h3 id="phH">צלם דף כתוב</h3><p>צלם דף שירים עם אקורדים, מודפס או בכתב יד, עד <bdi id="phMx">4</bdi> עמודים לפי הסדר. Claude קורא את הדף, ואתה בודק ומתקן לפני שהשיר נשמר במחברת.</p>'
 +'<div class="row"><label class="btn gold phPk" tabindex="0" role="button">צלם<input id="phC" type="file" accept="image/*" capture="environment" hidden></label><label class="btn phPk" tabindex="0" role="button">בחר תמונות<input id="phF" type="file" accept="image/*" multiple hidden></label></div>'
 +'<div class="phT" id="phT" role="list" aria-label="התמונות שנבחרו"></div>'
 +'<p class="small">התמונות נשלחות ל-Claude לקריאה בלבד ולא נשמרות באתר. הקריאה נעשית בחשבון Claude שלך.</p>'
 +'<div class="row"><button type="button" class="btn gold" id="phGo" disabled>קרא את הדף</button><button type="button" class="btn" id="phSp" hidden>עצור</button></div>'
 +'<p class="small phSt" id="phSt" role="status" aria-live="polite"></p>'
 +'<div id="phR" hidden><div class="phFl"><label>שם השיר<input id="phN" autocomplete="off"></label><label>אמן<input id="phA" autocomplete="off"></label><label>סולם<input id="phK" autocomplete="off" dir="ltr"></label></div>'
 +'<p class="small" id="phU" hidden>סימני שאלה מסמנים מילים שלא הצלחתי לקרוא. תקן אותם כאן או אחרי השמירה.</p>'
 +'<label>המילים והאקורדים<textarea id="phX" rows="9" dir="auto" spellcheck="false"></textarea></label><p class="small">אקורד כתוב בסוגריים מרובעים לפני ההברה שמעליה הוא מנוגן, למשל [Am].</p>'
 +'<div class="phPv" id="phPv" aria-label="תצוגה מקדימה"></div></div>'
 +'<div class="row"><button type="button" class="btn gold" id="phS" hidden>שמור במחברת</button><button type="button" class="btn" id="phQ">סגור</button></div>';
 const st=document.createElement('style');st.textContent='#phD .phT{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 4px}#phD .phT:empty{display:none}#phD .phI{position:relative;width:76px;height:100px;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--bg)}#phD .phI img{width:100%;height:100%;object-fit:cover;display:block}#phD .phI small{position:absolute;inset-inline-start:5px;top:5px;min-width:18px;height:18px;line-height:18px;text-align:center;border-radius:9px;font-size:12px;color:var(--ink);background:#000c}#phD .phI button{position:absolute;inset-inline-end:0;bottom:0;width:44px;height:44px;border:0;background:radial-gradient(circle,#000c 0 13px,transparent 14px);color:var(--ink);font-size:18px;line-height:1;cursor:pointer}#phD .phI button:focus-visible{outline:2px solid var(--ch);outline-offset:-4px;border-radius:10px}#phD .phPk:focus-visible{outline:2px solid var(--ch);outline-offset:2px}#phD .phSt{min-height:1.4em}#phD #phU{margin:8px 0 4px;color:var(--ch)}#phD #phR>label{margin-top:10px}#phD .phSt.go::before{content:"";display:inline-block;width:42px;height:2px;margin-inline-end:10px;vertical-align:middle;background:linear-gradient(90deg,transparent,var(--ch),transparent);background-size:200% 100%;animation:phL 1.2s linear infinite;box-shadow:0 0 8px var(--ch)}@keyframes phL{to{background-position:-200% 0}}@media (prefers-reduced-motion:reduce){#phD .phSt.go::before{animation:none}}#phD .phFl{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) minmax(0,.6fr);gap:8px 10px}#phD label{display:grid;gap:4px;font-size:14px;color:var(--soft)}#phD .phPk{display:inline-flex;color:var(--ink);font-size:inherit}#phD input:not([type=file]),#phD textarea{width:100%;box-sizing:border-box;font:inherit;font-size:16px;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:8px 10px}#phD textarea{font-family:inherit;line-height:1.5;resize:vertical}#phD .phPv{margin:10px 0 2px;padding:12px 14px;border:1px solid var(--line);border-radius:14px;max-height:260px;overflow:auto;font-weight:300;line-height:1.25}#phD .phPv:empty{display:none}#phD .phPv .s{color:var(--soft);font-size:13px;margin:8px 0 2px}#phD .phPv .l{margin:2px 0 6px;white-space:normal}#phD .phPv .g{display:inline-flex;flex-direction:column;vertical-align:bottom}#phD .phPv .g b{color:var(--ch);font-weight:500;font-size:14px;min-height:1.2em;padding-inline-end:.5em;direction:ltr;unicode-bidi:isolate}#phD .phPv .g span{white-space:pre}@media (max-width:520px){#phD .phFl{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}#phD .phFl label:first-child{grid-column:1/-1}}';
 document.head.append(st);document.body.append(D);
 const say=(m,go)=>{const s=q('phSt');s.textContent=m;s.classList.toggle('go',!!go)};
 const thumbs=()=>{const T=q('phT');T.innerHTML='';PHO.imgs.forEach((f,i)=>{const d=document.createElement('div');d.className='phI';d.setAttribute('role','listitem');const im=document.createElement('img');im.alt='';im.src=f.u;const n=document.createElement('small');n.textContent=String(i+1);const x=document.createElement('button');x.type='button';x.textContent='×';x.setAttribute('aria-label',en()?'Remove page '+(i+1):'הסר את עמוד '+(i+1));x.onclick=()=>{URL.revokeObjectURL(f.u);PHO.imgs.splice(i,1);thumbs()};d.append(im,n,x);T.append(d)});q('phGo').disabled=!PHO.imgs.length||PHO.busy};
 const prep=async f=>{try{const b=await createImageBitmap(f),k=Math.min(1,2000/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);c.getContext('2d').drawImage(b,0,0,c.width,c.height);b.close&&b.close();const o=await new Promise(r=>c.toBlob(r,'image/jpeg',.9));if(o)return o}catch{}return PHO.types.includes(f.type)?f:null};
 const add=async fs=>{fs=[...(fs||[])].filter(f=>f&&/^image\//.test(f.type||'image/'));let bad=0,over=0;for(const f of fs){if(PHO.imgs.length>=PHO.max){over++;continue}const b=await prep(f);if(!b){bad++;continue}PHO.imgs.push({b,u:URL.createObjectURL(b)})}thumbs();say(over?(en()?'Up to '+PHO.max+' pages at a time':'אפשר עד '+PHO.max+' עמודים בכל פעם'):bad?'התמונה לא נפתחה. נסה תמונה אחרת, JPEG או PNG':PHO.imgs.length?'אפשר להוסיף עוד עמוד, או ללחוץ על ״קרא את הדף״':'')};
 for(const id of['phC','phF'])q(id).addEventListener('change',e=>{const fs=[...e.target.files];e.target.value='';add(fs)});
 D.addEventListener('keydown',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('phPk')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();t.querySelector('input')?.click()}});
 const segs=l=>{const o=[];let re=/\[([^\]]*)\]/g,last=0,ch='',m;while((m=re.exec(l))){if(m.index>last||ch)o.push([ch,l.slice(last,m.index)]);ch=m[1];last=re.lastIndex}if(last<l.length||ch)o.push([ch,l.slice(last)]);return o};
 const pv=()=>{const P=q('phPv'),L=q('phX').value.split('\n');let h='';for(const l of L.slice(0,400)){const t=l.trim();if(!t){continue}if(/^[^\[\]]{1,40}:$/.test(t)){h+='<div class="s">'+E(t.slice(0,-1))+'</div>';continue}const dir=/^[^א-ת]*[A-Za-z]/.test(l.replace(/\[[^\]]*\]/g,''))?' dir="ltr"':'';h+='<div class="l"'+dir+'>'+segs(l).map(([c,x])=>'<span class="g"><b>'+E(typeof chN==='function'?chN(c):c)+'</b><span>'+(E(x)||(c?'&nbsp;':''))+'</span></span>').join('')+'</div>'}P.innerHTML=h};
 q('phX').addEventListener('input',pv);
 const reset=()=>{for(const f of PHO.imgs)URL.revokeObjectURL(f.u);PHO.imgs=[];thumbs();q('phR').hidden=true;q('phS').hidden=true;q('phU').hidden=true;q('phX').value='';q('phPv').innerHTML='';say('')};
 const ERR={not_granted:'אין אישור להשתמש ב-Claude בדף הזה',sampling_disabled:'Claude לא זמין בחשבון הזה',rate_limited:'הגעת למגבלת השימוש ב-Claude לעכשיו. נסה שוב מאוחר יותר',session_expired:'צריך להתחבר שוב ל-Claude, ואז לנסות שוב',image_rejected:'התמונה לא התקבלה. נסה תמונה אחרת, JPEG או PNG',refused:'Claude לא קרא את התמונות האלה. נסה תמונה אחרת',invalid_json:'לא הצלחתי לקרוא את הדף. נסה שוב, עם תמונה ישרה ומוארת יותר',empty_completion:'לא הצלחתי לקרוא את הדף. נסה שוב, עם תמונה ישרה ומוארת יותר',cancelled:'הקריאה נעצרה'};
 const HIDE=['not_granted','sampling_disabled','not_declared','capability_disabled','capability_removed','images_unavailable'];
 const PROMPT='These images are photos of a song sheet with chords (printed or handwritten) that a musician photographed for their own private notebook. The pages are in order.\n'
 +'Transcribe ONLY what is visible on the pages. Do not add, complete or correct lyrics or chords from memory, even if you recognise the song. If a word is unreadable, write ? in its place. If a chord is unreadable, leave it out.\n'
 +'Format of "text": one line of the sheet per line, top to bottom. Put each chord in square brackets immediately before the syllable or letter it sits above, for example "[Am]שלום [G]לך" or "I [C]walked a[G]long". A line with chords and no words: the chords in brackets one after another, like "[Am][G][F][E]". Section labels (verse, chorus, bridge, intro and so on) go on their own line ending with a colon, in the language of the sheet, for example "בית:", "פזמון:", "Verse:", "Chorus:". Keep repeat marks such as x2 as written. Leave out tablature, page numbers and website names.\n'
 +'Chord names: letters A to G, # and b for sharp and flat, the suffix as written (m, 7, maj7, m7, sus4, dim, aug, 6, 9, add9) and /bass. If the sheet uses German names, write H as B and B as Bb. If it uses Do Re Mi, convert to letters.\n'
 +'Reply with only JSON: {"title": string, "artist": string, "key": string or null, "bpm": number or null, "capo": number or null, "text": string, "unclear": number}. "unclear" is how many ? you wrote. Use "" for a title or artist that is not on the page. If the images do not show a song with chords, reply {"error": "not_a_sheet"}.';
 const run=async()=>{if(PHO.busy||!PHO.imgs.length||!PHO.s)return;PHO.busy=true;PHO.ctl=new AbortController();q('phGo').disabled=true;q('phSp').hidden=false;say('Claude קורא את הדף…',1);
  try{const r=await PHO.s.json(PROMPT,{images:PHO.imgs.map(f=>f.b),signal:PHO.ctl.signal,cache:false});
   if(!r||typeof r!=='object'||r.error||typeof r.text!=='string'||!/\[[^\]\s]+\]/.test(r.text)){say(r&&r.error==='not_a_sheet'?'לא מצאתי בתמונות שיר עם אקורדים. נסה לצלם את הדף ישר ובאור טוב':'לא מצאתי אקורדים בדף. נסה לצלם אותו ישר ובאור טוב יותר');return}
   let t=String(r.text).replace(/\r/g,'').replace(/[\u200e\u200f]/g,'').replace(/\n{3,}/g,'\n\n').trim().slice(0,20000);try{const s=spIn(t);if(s&&s.t&&/\[[^\]\s]+\]/.test(s.t))t=s.t}catch{}
   q('phN').value=String(r.title||'').trim().slice(0,120);q('phA').value=String(r.artist||'').trim().slice(0,120);
   let k=String(r.key||'').trim();try{k=nbKeyOf(k,t)}catch{k=k||'C'}q('phK').value=k;
   PHO.bpm=Math.round(+r.bpm)>=40&&Math.round(+r.bpm)<=220?Math.round(+r.bpm):0;PHO.capo=Math.round(+r.capo)>0&&Math.round(+r.capo)<12?Math.round(+r.capo):0;
   q('phX').value=t;pv();q('phU').hidden=!(+r.unclear>0||/(^|\s)\?(\s|$)/.test(t));q('phR').hidden=false;q('phS').hidden=false;
   say('בדוק את השם, המילים והאקורדים, ואז שמור במחברת');setTimeout(()=>q('phN').focus(),30)}
  catch(e){const c=e&&e.code;if(HIDE.includes(c)){PHO.ok=false;try{nbList()}catch{}}say(ERR[c]||'משהו השתבש בחיבור ל-Claude. נסה שוב')}
  finally{PHO.busy=false;PHO.ctl=null;q('phSp').hidden=true;thumbs()}};
 q('phGo').onclick=run;q('phSp').onclick=()=>{if(PHO.ctl)PHO.ctl.abort()};
 q('phS').onclick=()=>{const t=q('phX').value.replace(/\r/g,'').trim();if(!/\[[^\]\s]+\]/.test(t)){say('אין בשיר אקורדים בסוגריים מרובעים. הוסף לפחות אקורד אחד, למשל [Am]');q('phX').focus();return}
  const kk=q('phK').value.trim();let key;try{key=nbKeyOf(kk.replace('♯','#').replace('♭','b'),t)}catch{key='C'}
  const n={id:'n'+Date.now().toString(36),title:q('phN').value.trim()||(en()?'Photographed song':'שיר מצולם'),...(q('phA').value.trim()?{artist:q('phA').value.trim()}:{}),key,bpm:PHO.bpm||90,style:'pop',meter:'4/4',text:t,...(PHO.capo?{memo:(en()?'Capo ':'קאפו ')+PHO.capo}:{})};
  notes.unshift(n);cur=n.id;keepN();D.close();reset();if(location.hash!=='#notebook')location.hash='notebook';nb();
  toast('השיר נשמר במחברת. אפשר לתקן בו כל מילה ואקורד',()=>{const i=notes.findIndex(x=>x.id===n.id);if(i>=0)notes.splice(i,1);cur=notes[0]?.id;keepN();nb()})};
 q('phQ').onclick=()=>{if(PHO.ctl)PHO.ctl.abort();D.close()};D.addEventListener('close',()=>{if(PHO.ctl)PHO.ctl.abort();if(q('phR').hidden)reset()});
 window.phOpen=()=>{if(!PHO.ok)return;q('phMx').textContent=String(PHO.max);if(q('phR').hidden)reset();D.showModal();setTimeout(()=>D.querySelector('.phPk')?.focus(),30)};
 (async()=>{let s=null;try{s=window.claude&&await window.claude.use('sample')}catch{}if(!s)return;let L=null;try{L=await s.limits()}catch{}if(!L||!L.images)return;PHO.s=s;PHO.max=Math.max(1,Math.min(4,+L.images.maxCount||1));if(Array.isArray(L.images.mediaTypes)&&L.images.mediaTypes.length)PHO.types=L.images.mediaTypes;PHO.ok=true;try{const sec=document.getElementById('notebook');if(sec&&!sec.hidden)nbList();else if(typeof nbList==='function')nbList()}catch{}})();
})();
/* ---------- מאמן העברת סולם (דף הכלים): אקורד או מהלך לסולם חדש, איזו דרגה, וממספר לאקורד. אפשר גם עם האקורדים של השיר הפתוח. hk.xp: {m,l,b:{<תרגיל><רמה>[s]:שיא}} ---------- */
(()=>{const BX=document.getElementById('xpBox');if(!BX)return;const g=id=>document.getElementById(id);
const E_=()=>exEn();
let X=Object.assign({m:'ch',l:0,b:{}},load('xp',{})||{});if(!X.b||typeof X.b!=='object'||Array.isArray(X.b))X.b={};if(!['ch','pr','dg','nb'].includes(X.m))X.m='ch';if(![0,1,2].includes(X.l))X.l=0;
const o={q:null,c:0,t:0,k:0,sg:false,tm:0,pt:[]};
const MAJ=[[0,'','I'],[2,'m','ii'],[4,'m','iii'],[5,'','IV'],[7,'','V'],[9,'m','vi'],[11,'dim','vii°']],MIN=[[0,'m','i'],[2,'dim','ii°'],[3,'','III'],[5,'m','iv'],[7,'','V'],[8,'','VI'],[10,'','VII']];
const S7={'':{0:'maj7',5:'maj7',7:'7',3:'maj7',8:'maj7',10:'7'},m:{2:'m7',4:'m7',9:'m7',0:'m7',5:'m7'},dim:{11:'m7b5',2:'m7b5'}};
const PRM=[[0,4,5,3],[0,5,3,4],[0,3,4,0],[5,3,0,4],[1,4,0,0],[0,3,0,4],[0,2,3,4],[3,4,0,5]],PRN=[[0,5,2,6],[0,3,4,0],[0,6,5,4],[0,3,6,2],[0,5,3,4],[5,6,0,0]];
const rnd=a=>a[Math.floor(Math.random()*a.length)],shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const md=r=>((r%12)+12)%12;
const kn=(r,mi)=>chN((isFlat(md(r),mi)?FL:SH)[md(r)]+(mi?'m':''));
const cnm=(c,K)=>chN(nm({r:md(c.r),q:c.q,b:c.b==null?null:md(c.b)},0,isFlat(md(K.r),K.mi)));
const mv=(c,s)=>({r:md(c.r+s),q:c.q,b:c.b==null?null:md(c.b+s)});
const degs=K=>K.mi?(X.l===2?MIN:MIN.filter(x=>x[1]!=='dim')):(X.l===2?MAJ:MAJ.filter(x=>x[1]!=='dim'));
const roman=(c,K)=>{const iv=md(c.r-K.r),T=K.mi?MIN:MAJ,d=T.find(x=>x[0]===iv);if(d){const fam=/^(m|m7)$/.test(c.q)?'m':/^(dim|m7b5)$/.test(c.q)?'dim':'';if(fam===d[1]||(K.mi&&iv===7))return d[2]+(c.q==='7'?'7':c.q==='maj7'?'maj7':c.q==='m7'?'7':c.q==='m7b5'?'ø':'')}const N=['I','♭II','II','♭III','III','IV','♯IV','V','♭VI','VI','♭VII','VII'][iv];return(/^(m|m7|dim|m7b5)$/.test(c.q)?N.toLowerCase():N)};
const keyP=()=>{const L=X.l;if(L===0)return{r:rnd([0,7,2,9,4,5]),mi:false};if(L===1)return Math.random()<.65?{r:rnd([0,7,2,9,4,11,5,10,3,8]),mi:false}:{r:rnd([9,4,2,7,0,11,5])  ,mi:true};return{r:Math.floor(Math.random()*12),mi:Math.random()<.4}};
const shP=K=>{let S=X.l===0?[2,-2,5,-5,3,-3,7,-7].filter(s=>[0,2,4,5,7,9,10].includes(md(K.r+s))&&Math.abs(s)<=7):[1,2,3,4,5,6,-1,-2,-3,-4,-5,-6];if(!S.length)S=[2,-2];let s=rnd(S);if(Math.abs(s)===7)s=s>0?-5:5;return s};
const chOf=(K,d)=>{let q=d[1];if(X.l===2&&Math.random()<.5){const m=S7[q]&&S7[q][d[0]];if(m)q=m}else if(X.l>0&&d[2]==='V'&&Math.random()<.4)q='7';const c={r:md(K.r+d[0]),q,b:null};if(X.l===2&&Math.random()<.18&&(q===''||q==='m'))c.b=md(c.r+(q==='m'?3:4));return c};
const sw=s=>{const a=Math.abs(s),he=['','חצי טון','טון','טון וחצי','שני טונים','שני טונים וחצי','שלושה טונים'][a]+(s>0?' למעלה':' למטה'),en=['','a half step','a whole step','a step and a half','two whole steps','two and a half steps','three whole steps'][a]+(s>0?' up':' down');return E_()?en:he};
const sgOk=()=>{try{return !!(P.song&&P.b&&P.b.bars&&P.b.bars.length&&parse(P.b.key))}catch{return false}};
const sgCh=()=>{const U=[],seen=new Set();for(const B of P.b.bars){const c=parse(B.name);if(c&&Q[c.q]&&!seen.has(B.name)){seen.add(B.name);U.push(c)}}return U};
const sgK=()=>{const k=P.b.key,mi=/m$/.test(k);return{r:pcOf(k.replace(/m$/,'')),mi}};
const sgRun=()=>{const B=P.b.bars,st=Math.floor(Math.random()*Math.max(1,B.length-4)),R=[];let last='';for(let i=st;i<B.length&&R.length<4;i++){const n=B[i].name;if(n===last)continue;const c=parse(n);if(!c||!Q[c.q])continue;R.push(c);last=n}return R};
function make(){const m=X.m,useS=o.sg&&sgOk()&&(m==='ch'||m==='pr');let K=useS?sgK():keyP();const q={m,K,done:false,useS};
 if(m==='ch'||m==='pr'){const s=shP(K);q.s=s;q.K2={r:md(K.r+s),mi:K.mi};
  if(m==='ch'){const c=useS?rnd(sgCh()):chOf(K,rnd(degs(K)));q.c=[c];q.ans=[mv(c,s)];
   const cand=[s+1,s-1,-s,s+2,s-2,s+5,s-5].filter(x=>md(x)!==md(s)&&md(x)!==0),opt=[cnm(q.ans[0],q.K2)];for(const x of shuf(cand)){const n=cnm(mv(c,x),q.K2);if(!opt.includes(n)&&n!==cnm(c,K))opt.push(n);if(opt.length>=4)break}q.opt=shuf(opt.map(n=>({n,ok:n===cnm(q.ans[0],q.K2)})))}
  else{let C=useS?sgRun():null;if(!C||C.length<3){const T=K.mi?MIN:MAJ;C=rnd(K.mi?PRN:PRM).map(i=>chOf(K,T[i]))}q.c=C;q.ans=C.map(c=>mv(c,s));
   const str=L=>L.map(c=>cnm(c,q.K2)).join('  '),ok=str(q.ans),opt=[ok];
   const alt=[...[s+1,s-1,-s,s+2,s-2].filter(x=>md(x)!==md(s)&&md(x)!==0).map(x=>str(C.map(c=>mv(c,x)))),...[0,1,2,3].map(j=>{const A=q.ans.map((c,i)=>i===j%q.ans.length?mv(c,rnd([1,-1,2,-2])):c);return str(A)})];
   for(const a of shuf(alt)){if(!opt.includes(a))opt.push(a);if(opt.length>=4)break}q.opt=shuf(opt.map(n=>({n,ok:n===ok})))}}
 else if(m==='dg'){const D=degs(K),d=rnd(D),c=chOf(K,d);q.c=[c];q.ans=[c];const R=roman(c,K);q.opt=D.map(x=>({n:x[2],ok:x[2]===d[2]}))}
 else{const D=degs(K),d=rnd(D),c=chOf(K,d);q.c=[c];q.ans=[c];q.r=roman(c,K);const opt=[cnm(c,K)];for(const x of shuf(D.filter(x=>x!==d))){const n=cnm(chOf(K,x),K);if(!opt.includes(n))opt.push(n);if(opt.length>=3)break}const nb=cnm({r:md(c.r+rnd([1,-1])),q:c.q,b:null},K);if(!opt.includes(nb))opt.push(nb);q.opt=shuf(opt.map(n=>({n,ok:n===cnm(c,K)})))}
 return q}
const HINT={ch:'האתר מראה אקורד בסולם אחד. בחר איך הוא נקרא בסולם החדש.',pr:'האתר מראה מהלך. בחר את אותו מהלך בסולם החדש.',dg:'באיזו דרגה של הסולם נמצא האקורד? I הוא הבית, IV ו-V הם האקורדים החזקים, vi הוא המינור המקביל.',nb:'המנהל המוזיקלי קורא מספר. בחר את האקורד שהוא מתכוון אליו.'};
const HINTE={ch:'You see a chord in one key. Pick what it is called in the new key.',pr:'You see a progression. Pick the same progression in the new key.',dg:'Which degree of the key is the chord? I is home, IV and V are the strong chords, vi is the relative minor.',nb:'The band leader calls a number. Pick the chord they mean.'};
const bk=()=>X.m+X.l+(o.sg&&sgOk()&&(X.m==='ch'||X.m==='pr')?'s':'');
function stats(){g('xpC').textContent=o.c;g('xpTt').textContent=o.t;g('xpK2').textContent=o.k;const b=+X.b[bk()]||0;g('xpB').textContent=b;g('xpB').classList.toggle('on',o.k>0&&o.k>=b)}
function head(){$$('#xpM [data-xm]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.xm===X.m));$$('#xpL [data-xl]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.xl===X.l));
 const sb=g('xpSg'),can=sgOk()&&(X.m==='ch'||X.m==='pr');sb.hidden=!can;if(can){const t=P.song.title||'';sb.textContent=(E_()?'Chords from ':'אקורדים מ')+'"'+t+'"';sb.setAttribute('aria-pressed',!!o.sg)}
 g('xpH').textContent=(E_()?HINTE:HINT)[X.m]+(X.l===2&&(X.m==='ch'||X.m==='pr')?(E_()?' On hard you only see the interval, not the new key.':' ברמה קשה רואים רק את המרווח, בלי שם הסולם החדש.'):'')}
function show(){const q=o.q,A=g('xpA'),S=g('xpS'),K=g('xpK'),D=g('xpD');g('xpQ').classList.remove('ok');g('xpF').innerHTML='';
 if(!q){S.innerHTML='<b class="q ltr">?</b>';K.textContent='';D.textContent='';A.innerHTML='';A.className='xpA';g('xpP').textContent=E_()?'Start':'התחל';return}
 A.className='xpA'+(q.m==='pr'?' pr':q.m==='dg'?' dg':'');
 const kS=k=>`<b class="ltr">${esc(kn(k.r,k.mi))}</b>`,sh=`<span class="xpI ltr" dir="ltr">(${q.s>0?'+':'−'}${Math.abs(q.s||0)})</span>`;
 if(q.m==='ch'||q.m==='pr'){D.textContent=q.useS?(E_()?'From the open song':'מהשיר הפתוח'):q.m==='ch'?(E_()?'Move the chord':'העבר את האקורד'):(E_()?'Move the progression':'העבר את המהלך');
  S.innerHTML=q.c.map(c=>`<b class="ltr">${esc(cnm(c,q.K))}</b>`).join('');
  K.innerHTML=(E_()?'From the key of ':'מסולם ')+kS(q.K)+' '+(X.l===2?(E_()?'· ':'· ')+esc(sw(q.s)):(E_()?'to ':'ל')+kS(q.K2)+' · '+esc(sw(q.s)))+' '+sh}
 else if(q.m==='dg'){D.textContent=E_()?'Which degree?':'איזו דרגה?';S.innerHTML=`<b class="ltr">${esc(cnm(q.c[0],q.K))}</b>`;K.innerHTML=(E_()?'In the key of ':'בסולם ')+kS(q.K)}
 else{D.textContent=E_()?'The band leader calls':'המנהל המוזיקלי קורא';S.innerHTML=`<b class="ltr">${esc(q.r)}</b>`;K.innerHTML=(E_()?'In the key of ':'בסולם ')+kS(q.K)}
 A.innerHTML=q.opt.map((x,i)=>`<button type="button" class="btn" data-xa="${i}"><span class="ltr">${esc(x.n)}</span></button>`).join('');
 g('xpP').textContent=E_()?'Play again':'השמע שוב'}
const ply=(L,gap)=>{try{audio();clearTimeout(o.tm);o.pt.forEach(clearTimeout);o.pt=[];const pn=PF.inst==='piano';sInst(pn?'piano':gtrKind()).then(()=>{L.forEach((c,k)=>{o.pt.push(setTimeout(()=>{try{const t=ac.currentTime+.03;if(pn){(Q[c.q]||Q['']).forEach(iv=>{const m=55+md(c.r+iv-7);if(!smp('piano',m,t,.55,bus.tool,t+1.4,.35))pluck(m,t,.45,bus.tool)});if(c.b!=null)smp('piano',43+md(c.b-7),t,.5,bus.tool,t+1.4,.35)}else{const f=shape(c);f.forEach((v,i)=>v!=null&&pluck(TUNE[i]+v,t+i*.03,.5,bus.tool))}}catch(e){}},k*(gap||800)))})}).catch(()=>{})}catch(e){}};
function next(){clearTimeout(o.tm);o.q=make();show();ply(o.q.c,o.q.m==='pr'?750:0);try{g('xpA').querySelector('button')?.focus({preventScroll:true})}catch{}}
function answer(i){const q=o.q;if(!q||q.done)return;const x=q.opt[i];if(!x)return;q.done=true;o.t++;const ok=x.ok;if(ok){o.c++;o.k++}else o.k=0;
 const k=bk();if(o.k>(+X.b[k]||0)){X.b[k]=o.k;save('xp',X)}
 $$('#xpA [data-xa]').forEach(b=>{const y=q.opt[+b.dataset.xa];if(y.ok)b.classList.add('ok');else if(+b.dataset.xa===i)b.classList.add('no')});g('xpQ').classList.toggle('ok',ok);
 const right=q.opt.find(y=>y.ok).n,F=g('xpF'),L=s=>`<span class="ltr">${esc(s)}</span>`;let ex='';
 if(q.m==='ch'){const r=roman(q.c[0],q.K);ex=E_()?`${L(cnm(q.c[0],q.K))} is the ${L(r)} in ${L(kn(q.K.r,q.K.mi))}, so in ${L(kn(q.K2.r,q.K2.mi))} it is ${L(right)}.`:`${L(cnm(q.c[0],q.K))} הוא ה-${L(r)} בסולם ${L(kn(q.K.r,q.K.mi))}, ולכן בסולם ${L(kn(q.K2.r,q.K2.mi))} הוא ${L(right)}.`}
 else if(q.m==='pr'){const R=q.c.map(c=>roman(c,q.K)).join('  ');ex=E_()?`In numbers: ${L(R)}. In ${L(kn(q.K2.r,q.K2.mi))}: ${L(right)}.`:`במספרים: ${L(R)}. בסולם ${L(kn(q.K2.r,q.K2.mi))}: ${L(right)}.`}
 else if(q.m==='dg')ex=E_()?`${L(cnm(q.c[0],q.K))} is the ${L(right)} in ${L(kn(q.K.r,q.K.mi))}.`:`${L(cnm(q.c[0],q.K))} הוא ה-${L(right)} בסולם ${L(kn(q.K.r,q.K.mi))}.`;
 else ex=E_()?`The ${L(q.r)} in ${L(kn(q.K.r,q.K.mi))} is ${L(right)}.`:`ה-${L(q.r)} בסולם ${L(kn(q.K.r,q.K.mi))} הוא ${L(right)}.`;
 F.innerHTML=`<b>${ok?(E_()?'Right.':'נכון.'):(E_()?'Not quite.':'לא בדיוק.')}</b> `+ex;
 ply(q.ans,q.m==='pr'?750:0);stats();
 if(ok)o.tm=setTimeout(()=>{if(location.hash==='#tools'&&o.q===q)next()},q.m==='pr'?3600:1900)}
BX.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!BX.contains(b))return;
 if(b.dataset.xm){X.m=b.dataset.xm;save('xp',X);o.q=null;o.k=0;head();show();stats();return}
 if(b.dataset.xl!=null){X.l=+b.dataset.xl;save('xp',X);o.q=null;o.k=0;head();show();stats();return}
 if(b.dataset.xa!=null){answer(+b.dataset.xa);return}
 if(b.id==='xpP'){if(!o.q)next();else ply(o.q.done?o.q.ans:o.q.c,o.q.m==='pr'?750:0);return}
 if(b.id==='xpN'){next();return}
 if(b.id==='xpSg'){o.sg=!o.sg;o.q=null;o.k=0;head();show();stats()}});
addEventListener('hashchange',()=>{if(location.hash==='#tools'){head();stats()}else{clearTimeout(o.tm);o.pt.forEach(clearTimeout);o.pt=[]}});
head();show();stats();
})();

/* 31.12: "המשך מ־1:23" בשיר המקורי. הבעיה: בטלפון הדף נטען מחדש הרבה (אייפון סוגר לשוניות ברקע), ואז ההקלטה חוזרת להתחלה,
   ומי שתרגל באמצע שיר ארוך צריך לחפש שוב את המקום על הגל. עכשיו המקום שבו ההקלטה נעצרה נשמר לכל שיר בנפרד,
   וכשפותחים את השיר שוב מופיע מתחת לשורת הזמנים כפתור "המשך מ־1:23" שקופץ לשם ומנגן. הכפתור נעלם כשמתחילים לנגן או מזיזים את המיקום.
   נשמר רק אחרי נגינה של ההקלטה, רק אחרי 5 שניות ועד 5 שניות לפני הסוף, ולא בתוך לולאה. בסוף השיר המקום נמחק.
   נשמר בתוך hk.rec (שדה lp לכל שיר), בלי מפתח חדש */
const lpS={};
const lpF=x=>Math.floor(x/60)+':'+String(Math.floor(x%60)).padStart(2,'0');
function lpKeep(){const id=tape.id,R=tape.ok&&id&&RC[id];if(!R||R.on===0)return;if(P.on&&orig())lpS[id]=1;if(!lpS[id]||P.loop||syn)return;
 const t=el.currentTime,d=el.duration,v=t>5&&!(d>0&&t>d-5)?Math.round(t*10)/10:0;
 if(v){if(Math.abs((R.lp||0)-v)>=1){R.lp=v;save('rec',RC)}}else if(R.lp!=null){delete R.lp;save('rec',RC)}}
function lpUi(){const x=$('#lpX');if(!x)return;const id=P.song&&P.song.id,R=id&&RC[id];let v=0;
 if(R&&R.lp>5&&orig()&&!P.on&&!lpS[id]&&!syn&&!P.loop&&el.currentTime<1){const d=el.duration;v=d>0&&R.lp>d-2?0:R.lp}
 if(x.hidden!==!v)x.hidden=!v;if(!v)return;const b=$('#lpB'),s='המשך מ־'+lpF(v);if(b.dataset.v!==s){b.dataset.v=s;b.textContent=s}}
$('#lpB').onclick=()=>{const id=P.song.id,R=RC[id];if(!R||!R.lp||!orig())return;const d=el.duration,t=d>0?Math.min(R.lp,d-1):R.lp;
 lpS[id]=1;P.loop=null;P.held=false;el.currentTime=t;try{P.wl=lineAt(beat())}catch{}ui();paint();if(!P.on)play();say('ממשיך מ־'+lpF(t))};
setInterval(()=>{try{const R=tape.id&&RC[tape.id];if(P.on||R&&R.lp!=null&&lpS[tape.id]&&el.currentTime<1)lpKeep()}catch{}},10000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')try{lpKeep()}catch{}});
addEventListener('pagehide',()=>{try{lpKeep()}catch{}});
$('#pos').addEventListener('input',()=>{try{const id=tape.id;if(id&&orig())lpS[id]=1;lpUi()}catch{}});

/* 31.12: שירים שצורפו נשארים במכשיר: הדף מבקש מהדפדפן אחסון קבוע (navigator.storage.persist) כשמצרפים קובץ, וכשכבר יש שירים שמורים.
   בלי זה הדפדפן עלול למחוק את השירים כשחסר מקום, ואז היה צריך לצרף אותם שוב. ובחלון "לנגן עם ההקלטה המקורית" יש קישור לספרייה שלי */
const psKeep=()=>{try{const S=navigator.storage;if(S&&S.persist&&S.persisted)S.persisted().then(p=>p||S.persist()).catch(()=>{})}catch{}};
document.addEventListener('change',e=>{const t=e.target;if(t&&t.type==='file')psKeep()},true);
if(Object.keys(RC).length)psKeep();
$('#recLb').onclick=e=>{e.preventDefault();try{$('#recD').close()}catch{}location.hash='notebook';setTimeout(()=>{const b=$('#lbB');if(b){b.scrollIntoView({block:'center'});const a=$('#lbA');if(a)a.focus({preventScroll:true})}},250)};

/* 31.12: "אקורדים מההקלטה" בשיר המקורי: מתחת לפס הזמן מופיע האקורד שמתנגן עכשיו בהקלטה עצמה, והאקורד הבא אחריו.
   כך רואים מה באמת מנגנים בשיר, גם כשהמהלך בדף מפושט או כשהשיר במחברת עוד בלי אקורדים, ואפשר להקיש על האקורד כדי לראות איך מנגנים אותו.
   הזיהוי רץ פעם אחת על המכשיר (cx.js, אותו מנוע של "זהה אקורדים מקובץ שלך"), אחרי מפת הגל, ונשמר בתוך hk.rec (שדה cx).
   כשההקלטה עוברת סולם עם האקורדים (PF.rp), גם השמות עוברים. כפתור "אקורדים מההקלטה" באפשרויות מסתיר ומחזיר: hk.prof (שדה cd). בלי מפתח חדש */
let cxRun=0,cxP=0,cxK='',cxE=null,cxEk='',cxDg=0;
async function cxGo(id){const R=RC[id];if(cxRun||!R||R.cx)return;cxRun=1;cxP=0;cxK='';
 const done=v=>{if(RC[id]===R){R.cx=v;save('rec',RC)}};
 try{let f=MEM[id];try{f=f||await recGet(id)}catch{}if(!f||!f.arrayBuffer)return done({x:1});
  let B=null;try{B=await new OfflineAudioContext(1,1,11025).decodeAudioData(await f.arrayBuffer())}catch{}if(!B||B.duration>720)return done({x:1});
  const n=B.length,x=new Float32Array(n),k=B.numberOfChannels;for(let c=0;c<k;c++){const d=B.getChannelData(c);for(let i=0;i<n;i++)x[i]+=d[i]/k}B=null;
  const r=await chordx(x,11025,p=>{cxP=p;if(tape.id===id)cxUi()},{});
  if(!r||!r.bars||!r.bars.length)return done({x:1});
  done({k:r.key,m:r.bpm,b:r.bars.map(o=>(+o.t.toFixed(2))+':'+o.c.join(' ')).join(';'),d:+(n/11025).toFixed(2)})}
 catch{done({x:1})}finally{cxRun=0;cxK='';if(tape.id===id)cxUi()}}
/* אירועים: [זמן, אקורד], שניים בתיבה כשיש שני אקורדים */
function cxEv(R){const c=R&&R.cx;if(!c||!c.b)return null;const k=tape.id+'|'+c.b.length;if(cxEk===k&&cxE)return cxE;
 const B=c.b.split(';').map(s=>{const i=s.indexOf(':');return{t:+s.slice(0,i),c:s.slice(i+1).split(' ').filter(Boolean)}}).filter(b=>isFinite(b.t)&&b.c.length),E=[],bl=240/(c.m||120);
 B.forEach((b,i)=>{const L=(B[i+1]?B[i+1].t:b.t+bl)-b.t;b.c.forEach((x,j)=>{const t=b.t+j*L/b.c.length;if(!E.length||E[E.length-1][1]!==x)E.push([t,x])})});
 cxEk=k;cxE=E;return E}
function cxNm(x,c){const p=parse(x);if(!p)return x;const sh=PF.rp?P.tr:0,K=keyOf(c&&c.k||'C'),fl=isFlat((K.r+sh+120)%12,K.min);return chN(nm(p,sh,fl))}
function cxEl(){let e=$('#cxX');if(!e){const a=$('#lpX');if(!a)return null;e=document.createElement('div');e.id='cxX';e.className='nc';e.hidden=true;e.setAttribute('role','group');e.setAttribute('aria-label','האקורדים בהקלטה');a.after(e)}
 if(!e.dataset.on){e.dataset.on='1';e.addEventListener('click',ev=>{if(!ev.target.closest('[data-cxc]'))return;cxDg=!cxDg;cxK='';cxUi()})}return e}
function cxUi(){const e=cxEl();if(!e)return;const b=$('#recCd'),on=PF.cd!==false;if(b&&b.getAttribute('aria-pressed')!==String(on))b.setAttribute('aria-pressed',String(on));
 const o=orig(),id=tape.id,R=o&&RC[id];csUi(R);
 if(R&&on&&!R.cx&&!cxRun&&!cxGo.t&&R.wf&&!kdRun&&!lnRun&&!wfRun)cxGo.t=setTimeout(()=>{cxGo.t=0;if(orig()&&tape.id===id&&PF.cd!==false)cxGo(id)},1200);
 let h='',k='';
 if(!R||!on||(R.cx&&R.cx.x)||(!R.cx&&!cxRun))k='-';
 else if(!R.cx){const v=Math.round(cxP*100);k='p'+v;h=`<span class="cxL">מזהה את האקורדים בהקלטה…</span> <bdi class="ltr small">${v}%</bdi>`}
 else{const E=cxEv(R)||[],t=(el.currentTime||0)+.05;let i=E.length-1;while(i>=0&&E[i][0]>t)i--;const c=i>=0?cxNm(E[i][1],R.cx):'–',nx=E[i+1]?cxNm(E[i+1][1],R.cx):'',p=cxDg&&i>=0&&parse(c);
  k=c+'|'+nx+'|'+(cxDg?1:0)+'|'+dInst;
  if(k!==cxK)h=`<span class="cxL">בהקלטה</span> <button type="button" class="cxC" data-cxc aria-expanded="${cxDg?'true':'false'}" title="הקש כדי לראות איך מנגנים את האקורד"><bdi class="ltr">${esc(c)}</bdi></button>${nx?`<span class="cxN"><span>אחר כך</span> <bdi class="ltr">${esc(nx)}</bdi></span>`:''}${p?`<div class="cxD" aria-hidden="true">${dg(p)}</div>`:''}`}
 if(k===cxK)return;cxK=k;const hid=k==='-';if(e.hidden!==hid)e.hidden=hid;if(!hid){const f=e.contains(document.activeElement)&&document.activeElement.matches('[data-cxc]');e.innerHTML=h;if(f){const n=e.querySelector('[data-cxc]');n&&n.focus({preventScroll:true})}}}
{const b=$('#recCd');if(b)b.onclick=()=>{PF.cd=PF.cd===false;savePf();cxK='';cxUi();toast(PF.cd!==false?'האקורדים מההקלטה יופיעו מתחת לפס הזמן':'האקורדים מההקלטה הוסתרו')}}
/* 31.12: "שמור את האקורדים במחברת": האקורדים שזוהו בהקלטה (hk.rec, שדה cx) נהיים שיר חדש במחברת, ארבע תיבות בשורה, עם אותה הקלטה.
   השורות מסונכרנות להקלטה מההתחלה (שדה a, כמו ב"זהה אקורדים מקובץ שלך"), ולכן הדף, המטרונום והלולאות הולכים לפי השיר עצמו.
   השיר המקורי לא משתנה. ההקלטה מועתקת לשיר החדש במכשיר, והכלים המופרדים לא מועתקים. בלי מפתח חדש */
function csBars(c){return (c&&c.b?c.b.split(';'):[]).map(s=>{const i=s.indexOf(':');return{t:+s.slice(0,i),c:s.slice(i+1).split(' ').filter(Boolean)}}).filter(b=>isFinite(b.t)&&b.c.length)}
function csUi(R){const b=$('#recCs');if(!b)return;const v=!!(R&&R.cx&&R.cx.b&&!R.cx.x);if(b.hidden!==!v)b.hidden=!v}
let csRun=0;
async function csSave(){const id=tape.id,R=id&&RC[id];if(csRun||!orig()||!R||!R.cx||!R.cx.b)return;const B=csBars(R.cx);if(!B.length){toast('לא נמצאו אקורדים בהקלטה');return}
 csRun=1;try{const en=exEn(),L=[],an=[];for(let i=0;i<B.length;i+=4){an.push([+B[i].t.toFixed(2),L.length]);L.push(B.slice(i,i+4).map(b=>'['+b.c.join(' ')+']').join(''))}
  let text='';L.forEach((l,i)=>{if(i%4===0)text+=(text?'\n':'')+(en?'Part ':'חלק ')+(i/4+1)+':';text+='\n'+l});
  const s=P.song,n={id:'n'+Date.now().toString(36),title:s.title||(en?'Song from a recording':'שיר מהקלטה'),artist:s.artist||'',key:R.cx.k||s.key||'C',bpm:Math.max(40,Math.min(220,Math.round(R.cx.m||s.bpm||90))),style:s.style||'pop',meter:'4/4',x:1,text};
  let f=MEM[id];try{f=f||await recGet(id)}catch{}let ok=0;
  if(f&&f.arrayBuffer){try{await recPutBuf(n.id,f);ok=1}catch{}if(!ok){MEM[n.id]=f;ok=2}}
  notes.unshift(n);cur=n.id;keepN();
  if(ok){const o={name:R.name||f.name||'song',on:1,a:an};if(R.wf)o.wf=R.wf;o.cx=R.cx;RC[n.id]=o;MEM[n.id]=f;save('rec',RC)}
  if(P.on)pause();P.list=null;go(n.id,'b');
  toast(ok===1?'האקורדים מההקלטה נשמרו כשיר חדש במחברת, מסונכרנים להקלטה':ok===2?'האקורדים נשמרו במחברת. ההקלטה תתנגן עד שתסגור את הדף':'האקורדים נשמרו במחברת, בלי ההקלטה')}
 catch(e){toast('לא הצלחתי לשמור את האקורדים. נסה שוב')}finally{csRun=0}}
{const b=$('#recCs');if(b)b.onclick=csSave}
window.MScx={ui:cxUi,go:cxGo,save:csSave,st:()=>({run:cxRun,p:cxP,cx:RC[tape.id]&&RC[tape.id].cx,ev:cxEv(RC[tape.id])})};
}
