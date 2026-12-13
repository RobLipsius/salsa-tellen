// node test_fp.js song1.mp3 song2.mp3 ...  : index, then query noisy 6s clips
const FP=require('../fp.js'),{execFileSync}=require('child_process');
function load(f){const b=execFileSync('ffmpeg',['-v','quiet','-i',f,'-ac','1','-ar','11025','-f','f32le','-'],{maxBuffer:1<<30});return new Float32Array(b.buffer,b.byteOffset,b.length/4)}
const files=process.argv.slice(2);const t0=Date.now();
const songs=files.map(f=>{const x=load(f);return {f,len:x.length/FP.SR,x,hashes:FP.fingerprint(x)}});
console.log('index',songs.map(s=>s.hashes.length),'ms',Date.now()-t0);
const idx=FP.buildIndex(songs);let ok=0,n=0;
for(const [si,s] of songs.entries())for(let k=0;k<5;k++){const start=10+Math.random()*(s.len-25);const q=s.x.slice(Math.floor(start*FP.SR),Math.floor((start+6)*FP.SR)).map(v=>v*0.4+(Math.random()-0.5)*0.15);
  // eenvoudige 'kamer': echo
  for(let i=2000;i<q.length;i++)q[i]+=0.3*q[i-2000];
  const t1=Date.now();const r=FP.match(idx,FP.fingerprint(q));n++;const good=r&&r.song===si&&Math.abs(r.offsetSec-start)<0.1;if(good)ok++;
  console.log(si,start.toFixed(2),r&&r.song,r&&r.offsetSec.toFixed(2),r&&r.score,r&&r.ratio.toFixed(1),Date.now()-t1+'ms',good?'OK':'FOUT')}
console.log('goed',ok,'/',n);
