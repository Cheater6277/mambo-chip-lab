'use strict';
// Rebuild the bundled, offline voice bank. Require a source directory and
// FFmpeg. The seven MPEG streams are remuxed, never transcoded.
const {execFileSync}=require('node:child_process'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../relay');
const bank=new Function(fs.readFileSync(path.join(dir,'voice-data.js'),'utf8')+'\nreturn MAMBO_BANK;')();
if(!process.argv[2])throw Error('用法：node tools/build-speech.cjs <含七个 MP3 的目录>');
const root=path.resolve(process.argv[2]);
const names=fs.readdirSync(root),tracks={};
const rate=12000,ms=rate/1000;
function ffmpeg(...args){
  return execFileSync('ffmpeg',['-nostdin','-v','error',...args],{windowsHide:true});
}
// Find the first four-millisecond window above the given RMS threshold.
// Align the first lip sample just before the initial consonant, preserving
// a short lead-in even when the syllable begins between two 30 Hz frames.
function onset(samples,db){
  const size=4*ms,min=size*10**(db/10);
  for(let i=0;i+size<=samples.length;i+=ms){
    let sum=0;
    for(let j=i;j<i+size;j++)sum+=samples[j]*samples[j];
    if(sum>=min)return i;
  }
  return 0;
}
function record(input,output){
  // A seekable output lets FFmpeg finalize the Xing/Info gapless offsets.
  // Strip ID3, container metadata and attachments, retain the audio packets.
  ffmpeg('-y','-f','mp3','-i',input,'-map','0:a:0','-map_metadata','-1','-map_chapters','-1',
    '-c:a','copy','-fflags','+bitexact','-write_id3v1','0','-id3v2_version','0','-write_xing','1',output);
  const bytes=fs.readFileSync(output);
  const raw=ffmpeg('-f','mp3','-i',output,'-t','6.1','-ac','1','-ar',String(rate),'-f','s16le','-');
  const pcm=new Int16Array(raw.buffer,raw.byteOffset,raw.length/2);
  const samples=Float32Array.from(pcm,n=>n/32768);
  if(samples.length>6*rate)throw Error('音效超过 6 秒');
  const offset=Math.max(0,onset(samples,-48)-20*ms);
  const clip=bank.recording(bytes,samples.subarray(offset),rate);
  clip.start+=offset/rate;
  const delay=Math.round(onset(samples,-44)/ms-clip.start*1000);
  console.log(path.basename(input),bytes.length+' B','gain '+clip.volume.toFixed(3),
    'skip '+Math.round(clip.start*1000)+' ms','onset '+delay+' ms',clip.levels.length+' lip frames');
  return clip;
}
const scratch=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'mambo-voice-'));
const tmp=path.join(scratch,'clip.mp3');
try{
  for(const key of bank.keys){
    const filename=names.find(s=>s.toLowerCase()===bank.files[key].toLowerCase());
    if(!filename)throw Error('缺少 '+bank.files[key]);
    const input=path.join(root,filename);
    if(fs.statSync(input).size>1024*1024)throw Error('文件超过 1 MiB · '+filename);
    tracks[key]=record(input,tmp);
  }
}finally{
  if(fs.existsSync(tmp))fs.unlinkSync(tmp);
  fs.rmdirSync(scratch);
}
bank.install(tracks);
fs.writeFileSync(path.join(dir,'voice-pack.js'),'MAMBO_BANK.install('+JSON.stringify(tracks)+');\n','utf8');
console.log('Wrote',bank.keys.length,'embedded MP3s to relay/voice-pack.js');
