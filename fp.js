// Vingerafdruk (landmark-hashing, Shazam-achtig). Werkt in browser en Node.
(function(root){
const SR=11025, N=1024, HOP=256, FMIN=8, FMAX=400; // bins ~ 86..4300 Hz
const HOPS=SR/HOP; // frames per seconde
function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]];}}
 for(let len=2;len<=n;len<<=1){const a=-2*Math.PI/len,wr=Math.cos(a),wi=Math.sin(a);for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let j=0;j<len/2;j++){const k=i+j,l=k+len/2,tr=re[l]*cr-im[l]*ci,ti=re[l]*ci+im[l]*cr;re[l]=re[k]-tr;im[l]=im[k]-ti;re[k]+=tr;im[k]+=ti;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t;}}}}
const win=new Float32Array(N).map((_,i)=>0.5-0.5*Math.cos(2*Math.PI*i/N));
function spectrogram(x){const F=Math.max(0,Math.floor((x.length-N)/HOP));const S=[];const re=new Float64Array(N),im=new Float64Array(N);
 for(let f=0;f<F;f++){for(let i=0;i<N;i++){re[i]=x[f*HOP+i]*win[i];im[i]=0}fft(re,im);const m=new Float32Array(FMAX);for(let k=FMIN;k<FMAX;k++)m[k]=Math.log(1e-9+re[k]*re[k]+im[k]*im[k]);S.push(m)}return S}
function peaks(S){const P=[],DT=6,DF=12,F=S.length;
 const MF=S.map(col=>{const m=new Float32Array(FMAX).fill(-1e9);for(let k=FMIN;k<FMAX;k++){let v=-1e9;for(let d=-DF;d<=DF;d++){const kk=k+d;if(kk>=FMIN&&kk<FMAX&&col[kk]>v)v=col[kk]}m[k]=v}return m});
 for(let t=0;t<F;t++){const col=S[t];const cand=[];let mean=0;for(let k=FMIN;k<FMAX;k++)mean+=col[k];mean/=(FMAX-FMIN);
  for(let k=FMIN;k<FMAX;k++){const v=col[k];if(v<mean+2)continue;let ok=true;
   for(let dt=-DT;dt<=DT;dt++){const m=MF[t+dt];if(m&&m[k]>v){ok=false;break}}
   if(ok)cand.push([v,k])}
  cand.sort((a,b)=>b[0]-a[0]);for(const [v,k] of cand.slice(0,3))P.push([t,k,v])}
 return P}
function hashes(P){const H=[];const FAN=6,DTMIN=1,DTMAX=64,DFMAX=120;P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 for(let i=0;i<P.length;i++){let n=0;for(let j=i+1;j<P.length&&n<FAN;j++){const dt=P[j][0]-P[i][0];if(dt<DTMIN)continue;if(dt>DTMAX)break;const df=P[j][1]-P[i][1];if(Math.abs(df)>DFMAX)continue;
   H.push([(P[i][1]<<16)|(P[j][1]<<6)|dt, P[i][0]]);n++}}return H}
function fingerprint(x){return hashes(peaks(spectrogram(x)))}
function buildIndex(songs){const idx=new Map();songs.forEach((s,si)=>{for(const [h,t] of s.hashes){let a=idx.get(h);if(!a)idx.set(h,a=[]);a.push(si,t)}});return idx}
function match(idx,qh){const votes=new Map();
 for(const [h,tq] of qh){const a=idx.get(h);if(!a)continue;for(let i=0;i<a.length;i+=2){const key=a[i]*1e6+(a[i+1]-tq)+500000;votes.set(key,(votes.get(key)||0)+1)}}
 let best=null,bc=0,second=0;for(const [k,c] of votes){if(c>bc){second=bc;bc=c;best=k}else if(c>second)second=c}
 if(best===null)return null;const song=Math.floor(best/1e6),off=(best%1e6)-500000;
 // tel buren mee (±1 frame) voor robuustheid
 const sc=bc+(votes.get(best-1)||0)+(votes.get(best+1)||0);
 return {song,offsetSec:off/HOPS,score:sc,ratio:second?bc/second:bc}}
function resample(x,from){if(from===SR)return x;const r=from/SR,n=Math.floor(x.length/r),y=new Float32Array(n);for(let i=0;i<n;i++){const p=i*r,j=Math.floor(p),f=p-j;y[i]=(x[j]||0)*(1-f)+(x[j+1]||0)*f}return y}
// stemmen voor één bepaalde plek (song, offset in s), ±1 frame
function scoreAt(idx,qh,song,offSec){const o=Math.round(offSec*HOPS);let c=0;
 for(const [h,tq] of qh){const a=idx.get(h);if(!a)continue;for(let i=0;i<a.length;i+=2){if(a[i]!==song)continue;const d=a[i+1]-tq-o;if(d>=-1&&d<=1)c++}}return c}
const api={SR,HOPS,fingerprint,buildIndex,match,scoreAt,resample};
if(typeof module!=='undefined')module.exports=api;else root.FP=api;
})(this);
