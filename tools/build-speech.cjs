'use strict';
// Build a local-only voice layer for the offline packer. Keep original MP3
// bytes; metadata and offsets are calculated from a decoded mono copy.
const {execFileSync}=require('node:child_process'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../relay');
const bank=new Function(fs.readFileSync(path.join(dir,'voice-data.js'),'utf8')+'\nreturn MAMBO_BANK;')();
if(!process.argv[2])throw Error('用法：node tools/build-speech.cjs <含七个 MP3 的目录>');
const root=path.resolve(process.argv[2]);
const names=fs.readdirSync(root),tracks={};
for(const key of bank.keys){
  const filename=names.find(s=>s.toLowerCase()===bank.files[key].toLowerCase());
  if(!filename)throw Error('缺少 '+bank.files[key]);
  const input=path.join(root,filename);
  if(fs.statSync(input).size>1024*1024)throw Error('文件超过 1 MiB · '+filename);
  const raw=execFileSync('ffmpeg',['-v','error','-f','mp3','-i',input,'-t','6.1','-ac','1','-ar','12000','-f','s16le','-']);
  const pcm=new Int16Array(raw.buffer,raw.byteOffset,raw.length/2);
  const clip=tracks[key]=bank.recording(fs.readFileSync(input),Float32Array.from(pcm,n=>n/32768),12000);
  console.log(key,clip.duration.toFixed(2)+' s','gain '+clip.volume.toFixed(2),'lead '+clip.start.toFixed(2)+' s');
}
const output=path.join(dir,'voice-local.js');
fs.writeFileSync(output,'// Local recordings. Excluded from public builds.\nMAMBO_BANK.install('+JSON.stringify(tracks)+');\n','utf8');
console.log('Wrote',bank.keys.length,'local MP3 clips to relay/voice-local.js');
