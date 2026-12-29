/* Music in Style: מזיז את ההקלטה המקורית לסולם אחר בלי לשנות את הקצב.
   שני "ראשי קריאה" נעים בתוך קו השהיה ומתחלפים בהצלבה רכה (חלון של 60ms).
   המהירות נשמרת כי ההקלטה עצמה מתנגנת בקצב הרגיל, ורק הגובה משתנה.
   הודעה ל-port: יחס הגובה (2 בחזקת חצאי טונים חלקי 12). */
class HkPitchShift extends AudioWorkletProcessor{
 constructor(){super();this.N=16384;this.b=[new Float32Array(this.N),new Float32Array(this.N)];this.w=0;this.p=0;this.r=1;this.to=1;
  this.W=Math.round(sampleRate*.06);this.port.onmessage=e=>{const v=+e.data;if(v>0&&v<4){this.to=v;if(!this.got){this.got=1;this.r=v}}}}
 process(inputs,outputs){const I=inputs[0],O=outputs[0];if(!O||!O.length)return true;const n=O[0].length,N=this.N,W=this.W,b=this.b;
  const L=I&&I[0]?I[0]:null,R=I&&I[1]?I[1]:L;
  for(let k=0;k<n;k++){
   this.r+=(this.to-this.r)*.0005;
   const w=this.w;b[0][w]=L?L[k]:0;b[1][w]=R?R[k]:0;
   let p=this.p+(1-this.r)/W;p-=Math.floor(p);this.p=p;
   const q=(p+.5)%1,g1=Math.sin(Math.PI*p)**2,g2=1-g1;
   const x1=w-(p*W+2),i1=Math.floor(x1),f1=x1-i1,j1=(i1+N)%N,k1=(i1+1+N)%N,x2=w-(q*W+2),i2=Math.floor(x2),f2=x2-i2,j2=(i2+N)%N,k2=(i2+1+N)%N;
   for(let c=0;c<O.length&&c<2;c++){const B=b[c];
    O[c][k]=g1*(B[j1]+(B[k1]-B[j1])*f1)+g2*(B[j2]+(B[k2]-B[j2])*f2)}
   this.w=(w+1)%N}
  for(let c=2;c<O.length;c++)O[c].set(O[0]);
  return true}
}
registerProcessor('hk-pshift',HkPitchShift);
