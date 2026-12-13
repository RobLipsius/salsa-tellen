// node prep.js out.json "Titel|pad.mp3|beats.json" ...
const FP=require('../fp.js'),{execFileSync}=require('child_process'),fs=require('fs');
function load(f){const b=execFileSync('ffmpeg',['-v','quiet','-i',f,'-ac','1','-ar','11025','-f','f32le','-'],{maxBuffer:1<<30});return new Float32Array(b.buffer,b.byteOffset,b.length/4)}
const out=process.argv[2];const songs=process.argv.slice(3).map(a=>{const [title,mp3,bj]=a.split('|');const x=load(mp3);const h=FP.fingerprint(x);const b=JSON.parse(fs.readFileSync(bj));
 const one=b.pos.indexOf(1); // eerste maat-1 = tel 1 (kan in de app verschoven worden)
 return {title,dur:+(x.length/FP.SR).toFixed(2),beats:b.beats,one:Math.max(0,one),h:h.flat()}});
fs.writeFileSync(out,JSON.stringify({v:1,sr:FP.SR,songs}));console.log(out,fs.statSync(out).size,'bytes',songs.map(s=>s.title+' '+s.beats.length+' tellen'));
