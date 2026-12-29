/* chord detection from a recording: beats, key and one or two chords per bar. Runs in the browser and in node. */
const chordx=(()=>{
const tick=()=>new Promise(r=>setTimeout(r,0));
const PL={};
function plan(n){if(PL[n])return PL[n];const lv=Math.round(Math.log2(n)),rev=new Uint32Array(n);for(let i=0;i<n;i++){let r=0;for(let b=0;b<lv;b++)r|=((i>>b)&1)<<(lv-1-b);rev[i]=r}
 const cs=new Float64Array(n/2),sn=new Float64Array(n/2);for(let i=0;i<n/2;i++){cs[i]=Math.cos(2*Math.PI*i/n);sn[i]=-Math.sin(2*Math.PI*i/n)}
 const win=new Float64Array(n);for(let i=0;i<n;i++)win[i]=.5-.5*Math.cos(2*Math.PI*i/n);return PL[n]={rev,cs,sn,win,re:new Float64Array(n),im:new Float64Array(n),mag:new Float64Array(n/2)}}
function spec(x,off,n){const{rev,cs,sn,win,re,im,mag}=plan(n);for(let i=0;i<n;i++){const j=off+i;re[rev[i]]=(j>=0&&j<x.length?x[j]:0)*win[i];im[rev[i]]=0}
 for(let s=2;s<=n;s<<=1){const h=s>>1,st=n/s;for(let i=0;i<n;i+=s)for(let j=0;j<h;j++){const k=j*st,wr=cs[k],wi=sn[k],a=i+j,b=a+h,tr=re[b]*wr-im[b]*wi,ti=re[b]*wi+im[b]*wr;re[b]=re[a]-tr;im[b]=im[a]-ti;re[a]+=tr;im[a]+=ti}}
 for(let i=0;i<n/2;i++)mag[i]=Math.sqrt(re[i]*re[i]+im[i]*im[i]);return mag}
const SH='C C# D D# E F F# G G# A A# B'.split(' '),FL='C Db D Eb E F Gb G Ab A Bb B'.split(' ');
const KMa=[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88],KMi=[6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17];
const corr=(a,b)=>{const ma=a.reduce((s,v)=>s+v,0)/12,mb=b.reduce((s,v)=>s+v,0)/12;let n=0,da=0,db=0;for(let i=0;i<12;i++){n+=(a[i]-ma)*(b[i]-mb);da+=(a[i]-ma)**2;db+=(b[i]-mb)**2}return n/Math.sqrt(da*db||1)};
async function run(x0,sr0,prog=()=>{},opt={}){
 /* 1. mono at about 11 kHz, peak 1 */
 const D=Math.max(1,Math.round(sr0/11025)),sr=sr0/D,n=Math.floor(x0.length/D),x=new Float32Array(n);let pk=1e-9;
 for(let i=0;i<n;i++){let s=0,w=0;for(let k=-D;k<D;k++){const j=i*D+k;if(j<0||j>=x0.length)continue;const q=D-Math.abs(k+.5);s+=x0[j]*q;w+=q}x[i]=s/w;const a=Math.abs(x[i]);if(a>pk)pk=a}
 for(let i=0;i<n;i++)x[i]/=pk;await tick();
 /* 2. onset strength */
 const H1=128,N1=1024,nf=Math.max(1,Math.floor(n/H1)),fps=sr/H1,on=new Float32Array(nf),pv=new Float64Array(N1/2),kmax=Math.min(N1/2,Math.round(5000/sr*N1));
 for(let f=0;f<nf;f++){const m=spec(x,f*H1-N1/2,N1);let s=0;for(let k=1;k<kmax;k++){const v=Math.log(1+1000*m[k]),d=v-pv[k];if(d>0)s+=d;pv[k]=v}on[f]=f<4?0:s;if(f%3000===0){prog(.35*f/nf);await tick()}}
 {const w=Math.round(fps*.4),c=new Float64Array(nf+1);for(let i=0;i<nf;i++)c[i+1]=c[i]+on[i];const o2=new Float32Array(nf);let ss=0;for(let i=0;i<nf;i++){const a=Math.max(0,i-w),b=Math.min(nf,i+w+1);o2[i]=Math.max(0,on[i]-(c[b]-c[a])/(b-a));ss+=o2[i]*o2[i]}const sd=Math.sqrt(ss/nf)||1;for(let i=0;i<nf;i++)on[i]=o2[i]/sd}
 /* 3. tempo */
 const ac=l=>{let s=0;for(let i=0;i+l<nf;i++)s+=on[i]*on[i+l];return s/(nf-l)};let P=fps*.5,bs=-1;
 for(let bpm=60;bpm<=190;bpm+=.5){const l=fps*60/bpm,li=Math.round(l);const sc=(ac(li)+.5*ac(Math.round(2*l))+.25*ac(Math.round(l/2)))*Math.exp(-.5*(Math.log2(bpm/115)/.7)**2);if(sc>bs){bs=sc;P=l}}
 prog(.4);await tick();
 /* 4. beats by dynamic programming */
 const C=new Float64Array(nf),B=new Int32Array(nf).fill(-1),lo=Math.round(P/2),hi=Math.round(2*P);
 for(let t=0;t<nf;t++){let best=-1e18,bi=-1;for(let u=Math.max(0,t-hi);u<=t-lo;u++){const v=C[u]-100*Math.log((t-u)/P)**2;if(v>best){best=v;bi=u}}C[t]=on[t]+(bi>=0?Math.max(best,0):0);B[t]=bi>=0&&best>0?bi:-1}
 let last=nf-1,bv=-1e18;for(let t=Math.max(0,nf-Math.round(P));t<nf;t++)if(C[t]>bv){bv=C[t];last=t}
 const bf=[];for(let t=last;t>=0;t=B[t]){bf.unshift(t);if(B[t]<0)break}
 /* start where the music starts */
 let e0=0;{let mx=0;for(let i=0;i<nf;i++)mx=Math.max(mx,on[i]);while(e0<nf&&on[e0]<mx*.1)e0++}
 while(bf.length>2&&bf[0]<e0-P*.5)bf.shift();
 /* fill gaps and run past the end in steps of one beat */
 const bt=[];for(let i=0;i<bf.length;i++){bt.push(bf[i]);if(i+1<bf.length){const g=bf[i+1]-bf[i];if(g>1.5*P){const k=Math.round(g/P);for(let j=1;j<k;j++)bt.push(bf[i]+g*j/k)}}}
 let tb=bt.map(f=>f*H1/sr);
 if(opt.tempo==='half'&&tb.length>4){/* keep the beats where most onsets fall */let a=0,b=0;bt.forEach((f,i)=>{const v=on[Math.round(f)]||0;if(i%2)b+=v;else a+=v});tb=tb.filter((_,i)=>i%2===(a>=b?0:1));P*=2}
 if(opt.tempo==='double'){const d=[];tb.forEach((t,i)=>{d.push(t);if(i+1<tb.length)d.push((t+tb[i+1])/2)});tb=d;P/=2}if(!tb.length)tb.push(0);while(tb.at(-1)<n/sr-.2)tb.push(tb.at(-1)+P/fps);
 prog(.5);await tick();
 /* 5. chroma per beat (treble and bass) */
 const N2=4096,H2=512,nf2=Math.max(1,Math.floor(n/H2)),pB=new Int16Array(N2/2).fill(-1);
 /* semitone of every bin: treble C3..B6 (48..95), bass C2..B2 (36..47) */
 for(let k=1;k<N2/2;k++){const f=k*sr/N2,p=Math.round(12*Math.log2(f/440)+69);if(p>=36&&p<=95)pB[k]=p}
 const nb=tb.length-1,CT=Array.from({length:nb},()=>new Float64Array(12)),CB=Array.from({length:nb},()=>new Float64Array(12)),EN=new Float64Array(nb),tot=new Float64Array(12),SM=new Float64Array(96);
 let bi=0;for(let f=0;f<nf2;f++){const tc=(f*H2)/sr;while(bi<nb-1&&tc>=tb[bi+1])bi++;if(tc<tb[0]||tc>=tb[nb]){continue}const m=spec(x,f*H2-N2/2,N2);const ct=CT[bi],cb=CB[bi];SM.fill(0);
  for(let k=1;k<N2/2;k++){const p=pB[k];if(p>=0&&m[k]>SM[p])SM[p]=m[k]}
  let e=0;for(let p=48;p<96;p++){const q=Math.log(1+20*SM[p]);ct[p%12]+=q;e+=q}EN[bi]+=e;if(f%1500===0){prog(.5+.4*f/nf2);await tick()}}
 /* bass: low-pass, keep every 8th sample, then fine bins for E1..B2 */
 {const DB=8,srb=sr/DB,m2=Math.floor(n/DB),xb=new Float32Array(m2);let a1=0,a2=0,a3=0;const al=1-Math.exp(-2*Math.PI*160/sr);
  for(let i=0,k=0;i<n;i++){a1+=al*(x[i]-a1);a2+=al*(a1-a2);a3+=al*(a2-a3);if(i%DB===0&&k<m2)xb[k++]=a3}
  const NB=1024,HB=64,pb=new Int16Array(NB/2).fill(-1),SB=new Float64Array(52);for(let k=1;k<NB/2;k++){const f=k*srb/NB,p=Math.round(12*Math.log2(f/440)+69);if(p>=28&&p<=51)pb[k]=p}
  let bj=0;const nfb=Math.floor(m2/HB);for(let f=0;f<nfb;f++){const tc=f*HB/srb;while(bj<nb-1&&tc>=tb[bj+1])bj++;if(tc<tb[0]||tc>=tb[nb])continue;const m=spec(xb,f*HB-NB/2,NB);SB.fill(0);for(let k=1;k<NB/2;k++){const p=pb[k];if(p>=0&&m[k]>SB[p])SB[p]=m[k]}const cb=CB[bj];for(let p=28;p<52;p++)cb[p%12]+=Math.log(1+20*SB[p]);if(f%3000===0)await tick()}}
 for(let i=0;i<nb;i++)for(let p=0;p<12;p++)tot[p]+=CT[i][p];
 /* 6. key */
 let key={r:0,min:false},ks=-2;for(let r=0;r<12;r++){const rot=a=>a.map((_,i)=>a[(i-r+12)%12]);const a=corr(tot,rot(KMa)),b=corr(tot,rot(KMi));if(a>ks){ks=a;key={r,min:false}}if(b>ks){ks=b;key={r,min:true}}}
 /* 7. chord per beat: templates and smoothing */
 const IV={'':[0,4,7],m:[0,3,7],7:[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11]},FAM={'':'',m:'m',7:'',m7:'m',maj7:''},S=[];for(let r=0;r<12;r++)for(const q of opt.triads?['','m']:Object.keys(IV))S.push({r,q,f:r+FAM[q]})
 const T=S.map(s=>{const t=new Float64Array(12);for(const iv of IV[s.q])t[(s.r+iv)%12]=iv===0?1.15:iv>=10?.8:1;const m=t.reduce((a,v)=>a+v,0)/12;let z=0;for(let i=0;i<12;i++){t[i]-=m;z+=t[i]*t[i]}z=Math.sqrt(z);for(let i=0;i<12;i++)t[i]/=z;return t});
 const dia=new Set((key.min?[[0,'m'],[2,'dim'],[3,''],[5,'m'],[7,'m'],[7,''],[8,''],[10,'']]:[[0,''],[2,'m'],[4,'m'],[5,''],[7,''],[9,'m']]).map(([i,q])=>((key.r+i)%12)+q));
 const em=[];const emax=Math.max(...EN)||1;
 for(let i=0;i<nb;i++){const c=CT[i],m=c.reduce((a,v)=>a+v,0)/12;let z=0;const v=new Float64Array(12);for(let p=0;p<12;p++){v[p]=c[p]-m;z+=v[p]*v[p]}z=Math.sqrt(z)||1;const bmx=Math.max(...CB[i])||1;
  em.push(S.map((s,j)=>{let d=0;for(let p=0;p<12;p++)d+=v[p]/z*T[j][p];const ct=IV[s.q];let bb=CB[i][s.r]/bmx*.14;for(const iv of ct)if(iv)bb=Math.max(bb,CB[i][(s.r+iv)%12]/bmx*.07);return d+bb+(dia.has(s.f)?.06:0)-(IV[s.q].length>3?.035:0)}))}
 const K=8,chg=1.1,ns=S.length,V=new Float64Array(ns),bk=[];for(let j=0;j<ns;j++)V[j]=K*(em[0]?.[j]||0);
 for(let i=1;i<nb;i++){let bj=0;for(let j=1;j<ns;j++)if(V[j]>V[bj])bj=j;const nv=new Float64Array(ns),b=new Int16Array(ns);for(let j=0;j<ns;j++){const st=V[j],sw=V[bj]-chg;if(st>=sw){nv[j]=st;b[j]=j}else{nv[j]=sw;b[j]=bj}nv[j]+=K*em[i][j]}bk.push(b);V.set(nv)}
 const path=new Array(nb);let j=0;for(let k=1;k<ns;k++)if(V[k]>V[j])j=k;for(let i=nb-1;i>=0;i--){path[i]=j;if(i>0)j=bk[i-1][j]}
 const tS=e0*H1/sr,quiet=i=>EN[i]<emax*.04||(tb[i]+tb[i+1])/2<tS;
 /* key from the chords themselves: tonic at the start and end, and how many chords fit (fixes C vs Am and the like) */
 {const nq=[];for(let i=0;i<nb;i++)if(!quiet(i))nq.push(S[path[i]]);if(nq.length>8){let best=null,bs=-1;for(let r=0;r<12;r++)for(const mi of[false,true]){const D=mi?[[0,'m',1.5],[2,'m',.3],[3,'',1],[5,'m',1],[7,'m',1],[7,'',1],[8,'',1],[10,'',1]]:[[0,'',1.5],[2,'m',1],[4,'m',1],[5,'',1],[7,'',1],[9,'m',1]];let sc=0;const w=c=>{for(const[i,q,v]of D)if(c.r===(r+i)%12&&FAM[c.q]===q)return v;return 0};for(const c of nq)sc+=w(c);sc/=nq.length;const t=c=>c.r===r&&FAM[c.q]===(mi?'m':'');sc+=(t(nq.at(-1))?.25:0)+(t(nq[0])?.15:0)+(r===key.r&&mi===key.min?.02:0);if(sc>bs){bs=sc;best={r,min:mi}}}key=best}}
 const shp=key.min?[4,11,6,1,8].includes(key.r):[7,2,9,4,11,6].includes(key.r),flt=key.min?[2,7,0,5,10,3].includes(key.r):[5,10,3,8,1].includes(key.r),NM=shp?SH:flt?FL:'C C# D Eb E F F# G Ab A Bb B'.split(' ');
 /* 8. bars: choose where bar 1 falls */
 let ph=0,phs=-1;for(let p=0;p<4;p++){let s=0;for(let i=1;i<nb;i++)if(S[path[i]].f!==S[path[i-1]].f&&!quiet(i))s+=(i-p)%4===0?1:(i-p)%4===2?.35:-.25;let bass=0;for(let i=p;i<nb;i+=4)bass+=Math.max(...CB[i]);s+=bass/(Math.max(1,nb/4))*.0;if(s>phs){phs=s;ph=p}}
 const fam=j=>S[j].f,bars=[];
 const name=(js,ix)=>{const cnt={};for(const j of js)cnt[j]=(cnt[j]||0)+1;let j=js[0];for(const k of js)if(cnt[k]>cnt[j])j=k;const c={...S[j]};
  /* slash chord: the bass sits on the 3rd or 5th, clearly more than on the root; then no 7th is added, since bass overtones fake one */
  const F=FAM[c.q],bs=new Float64Array(12);for(const i of ix)for(let p=0;p<12;p++)bs[p]+=CB[i][p];let a=0;for(let p=1;p<12;p++)if(bs[p]>bs[a])a=p;const ai=(a-c.r+12)%12,sl=ai&&IV[F].includes(ai)&&bs[a]>1.25*bs[c.r];
  /* a 7th is named only when the 7th clearly sounds; otherwise the plain triad */
  c.q=F;if(!sl){const ch=new Float64Array(12);for(const i of ix)for(let p=0;p<12;p++)ch[p]+=CT[i][p];const tri=IV[F],av=tri.reduce((a,v)=>a+ch[(c.r+v)%12],0)/3||1,oth=[];for(let p=0;p<12;p++)if(!tri.includes((p-c.r+12)%12))oth.push(ch[p]/av);const mo=oth.reduce((a,v)=>a+v,0)/oth.length,b7=ch[(c.r+10)%12]/av,M7=ch[(c.r+11)%12]/av;
   const t3=ch[(c.r+(F?3:4))%12]/av,t4=ch[(c.r+5)%12]/av,t2=ch[(c.r+2)%12]/av;
   if(mo<=.85&&t4>=.97&&t4-t3>=.15&&t4>t2)c.q='sus4';else if(mo<=.85&&t2>=.97&&t2-t3>=.15)c.q='sus2';else
   if(mo<=.85){if(F===''&&M7>=.96&&M7-mo>=.25&&M7>b7)c.q='maj7';else if(b7>=.9&&b7-mo>=.17)c.q=F===''?'7':'m7'}}
  return NM[c.r]+c.q+(sl?'/'+NM[a]:'')};
 for(let i=ph>0?ph-4:0;i+1<nb;i+=4){const ix=[0,1,2,3].map(k=>Math.min(nb-1,Math.max(0,i+k))),b=ix.map(k=>path[k]),f=b.map(fam),q=[0,1,2,3].every(k=>i+k<0||i+k>=nb||quiet(i+k));
  let cs;if(f[0]===f[1]&&f[1]===f[2]&&f[2]===f[3])cs=[name(b,ix)];else if(f[0]===f[1]&&f[2]===f[3])cs=[name(b.slice(0,2),ix.slice(0,2)),name(b.slice(2),ix.slice(2))];else{const cnt={};for(const v of f)cnt[v]=(cnt[v]||0)+1;let m=f[0];for(const v of f)if(cnt[v]>cnt[m])m=v;const k=f.map((v,z)=>v===m?z:-1).filter(z=>z>=0);cs=[name(k.map(z=>b[z]),k.map(z=>ix[z]))]}
  bars.push({t:i<0?Math.max(0,tb[0]+i*(tb[1]-tb[0])):tb[i],c:cs,q})}
 while(bars.length&&bars.at(-1).q)bars.pop();while(bars.length>1&&bars[0].q)bars.shift();
 const L=[],an=[];for(let i=0;i<bars.length;i+=4){const g=bars.slice(i,i+4);an.push([+g[0].t.toFixed(3),L.length+Math.floor(L.length/4)]);L.push(g.map(b=>'['+b.c.join(' ')+']').join(''))}
 /* text with a part heading every four lines; anchors index lines, not headings */
 let text='';const anchors=[];L.forEach((l,i)=>{if(i%4===0)text+=(text?'\n':'')+'חלק '+(i/4+1)+':';text+='\n'+l;anchors.push([bars[i*4].t,i])});
 const iv=[];for(let i=1;i<tb.length;i++)iv.push(tb[i]-tb[i-1]);iv.sort((a,b)=>a-b);const bpm=Math.round(60/(iv[iv.length>>1]||.5));
 prog(1);return{bpm,key:NM[key.r]+(key.min?'m':''),text,anchors,bars:bars.map(b=>({t:b.t,c:b.c})),beats:tb,lines:L.length}}
return run})();
if(typeof module!=='undefined')module.exports=chordx;
