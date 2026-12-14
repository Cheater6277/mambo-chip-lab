'use strict';
// Exercise the alarm timeline without a sound device or a real-time delay.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
require('../relay/model.js');
require('../relay/bond-director.js');
const read=name=>fs.readFileSync(path.join(__dirname,'../relay',name+'.js'),'utf8');
const events={},notes=new Set(),timers=new Set();
const shout={classList:{add(){},remove(){}}};
const doc={addEventListener:(k,fn)=>events[k]=fn,getElementById:()=>shout};
const schedule=(fn,ms)=>{assert(ms>0&&ms<=300);timers.add(fn);return fn};
let speaking=null;
class Audio {
  constructor(url){assert(url);this.paused=true}
  play(){assert.equal(speaking,null);speaking=this;this.paused=false;return Promise.resolve()}
  pause(){this.paused=true;speaking=null}
}
function param(){
  return {values:[],setValueAtTime(n,t){this.values.push([n,t])},
    exponentialRampToValueAtTime(n,t){assert(n>0&&t>this.values.at(-1)[1]);this.values.push([n,t])}};
}
function source(){
  return {frequency:param(),connect(output){this.output=output},disconnect(){notes.delete(this)},
    start(t){notes.add(this);this.startAt=t},stop(t){if(t!=null)assert(t>this.startAt)}};
}
class AudioContext {
  currentTime=0;sampleRate=48000;state='running';
  createOscillator(){return source()}
  createGain(){return {gain:param(),connect(){}}}
  createBuffer(_,n){return {getChannelData:()=>new Float32Array(n)}}
  createBufferSource(){return source()}
  createBiquadFilter(){return {frequency:param(),Q:{},connect(){}}}
  async decodeAudioData(bytes){
    if(!new Uint8Array(bytes)[0])throw Error('bad audio');
    const samples=new Float32Array(6000);
    for(let i=1200;i<4800;i++)samples[i]=.18*Math.sin(i);
    return {sampleRate:12000,length:samples.length,duration:.5,numberOfChannels:1,getChannelData:()=>samples};
  }
  async suspend(){this.state='suspended'}
  async resume(){this.state='running'}
}
const win={AudioContext};
const make=new Function('window','document','Audio','AudioContext','setTimeout','clearTimeout',
  read('voice-data')+'\n'+read('scores')+'\nreturn {score:makeScore(),bank:MAMBO_BANK};');
const {score,bank}=make(win,doc,Audio,AudioContext,schedule,fn=>timers.delete(fn));
const signatures=new Set();
score.unlock();
assert.equal(new Set(Object.values(BondCues.voices)).size,14);
for(const [id,key] of Object.entries(BondCues.voices)){
  score.fault(id);
  assert.equal(speaking,null);assert.equal(timers.size,1);
  const signature=[...notes].map(src=>(src.output.frequency||src.frequency).values);
  assert(signature.length>0);
  signatures.add(JSON.stringify(signature));
  [...timers][0]();
  assert.equal(win.mamboSpeech().key,key);assert.equal(win.mamboSpeech().index,1);
  assert.equal(shout.textContent,score.label(key));
  assert.equal(win.mamboSpeech().clip,bank.cues[key]);
  score.stop();
  assert.equal(timers.size+notes.size,0);
}
assert.equal(signatures.size,14);
console.log('PASS  14 distinct equipment sound signatures and matching reactions');
score.fault('vac');score.wrong();
assert.equal(timers.size,0);assert.equal(win.mamboSpeech().key,'stop');
score.correct();assert.equal(speaking,null);
score.speak('retry',1);score.cross('bonding',30,30.4,1,null,true);
assert.equal(win.mamboSpeech().key,'retry');
score.fault('gel');score.toggle();score.fault('tip');
assert.equal(speaking,null);assert.equal(timers.size+notes.size,0);
assert.equal(shout.textContent,score.label('mismatch'));
score.toggle();score.fault('flow');events.visibilitychange();
assert.equal(timers.size,1);
doc.hidden=true;events.visibilitychange();
assert.equal(speaking,null);assert.equal(timers.size+notes.size,0);
console.log('PASS  Correction, retry, mute, visibility and cancellation of pending sounds');
function checkBank(bank,type){
  const unique=new Set();
  for(const key of bank.keys){
    const url=bank.urls[key],levels=bank.levels[key];
    assert(url.startsWith('data:audio/'+type+';base64,'));
    assert(levels.length>5&&levels.some(n=>n>82)&&levels.some(n=>n<35));
    assert(bank.volumes[key]>0&&bank.volumes[key]<=1);
    assert(Math.abs(bank.lengths[key]-levels.length/bank.fps)<.034);
    unique.add(url);
  }
  assert.equal(unique.size,7);
  for(const [cue,clip] of Object.entries(bank.cues)){
    assert(bank.keys.includes(clip));
    for(const prop of ['urls','starts','levels','volumes','lengths','labels'])
      assert.equal(bank[prop][cue],bank[prop][clip]);
  }
}
checkBank(bank,'wav');
assert.equal(bank.source,'芯片拟声');
const privateFile=path.join(__dirname,'../relay/voice-local.js');
if(fs.existsSync(privateFile)){
  const local=new Function(read('voice-data')+'\n'+read('voice-local')+'\nreturn MAMBO_BANK;')();
  assert.equal(local.source,'MamboAudio');
  checkBank(local,'mpeg');
  console.log('PASS  Local layer has seven distinct MP3s and synchronized envelopes');
}
console.log('PASS  Seven original sound motifs without prerecorded media');
async function checkImport(){
  doc.hidden=false;
  const first=bank.urls.mambo;
  const fake=(name,value=1)=>({name,size:1,arrayBuffer:async()=>Uint8Array.of(value).buffer});
  const a=fake(bank.files.mambo),b=fake(bank.files.yay.toUpperCase());
  await assert.rejects(score.importAudio([fake('unknown.mp3')]),/匹配/);
  await assert.rejects(score.importAudio([a,a]),/重复/);
  await assert.rejects(score.importAudio([{...a,size:1048577}]),/1 MiB/);
  await assert.rejects(score.importAudio([a,fake(bank.files.yay,0)]),/无法读取/);
  assert.equal(bank.urls.mambo,first);
  const pending=score.importAudio([a]);
  score.resetAudio();
  await assert.rejects(pending,/取消/);
  assert.deepEqual(await score.importAudio([a]),{count:1,total:1});
  assert.deepEqual(await score.importAudio([b]),{count:1,total:2});
  assert.equal(bank.urls.go,bank.urls.mambo);
  assert(bank.starts.go>.03&&bank.lengths.go<.5);
  assert.equal(score.label('go'),'曼波！');
  assert.equal(score.label('test'),'欧耶！');
  score.speak('go',1,true);
  assert.equal(speaking.currentTime,bank.starts.go);
  assert.equal(win.mamboSpeech().time,0);
  speaking.currentTime+=.1;
  assert(win.mamboSpeech().level>.8);
  speaking.currentTime+=.8;
  assert.equal(win.mamboSpeech(),null);
  score.resetAudio();
  assert.equal(speaking,null);
  assert.equal(bank.urls.go,first);
  assert.equal(bank.source,'芯片拟声');
  console.log('PASS  Local import, file matching, failure rollback, reset, onset trim and mouth motion');
}
checkImport().catch(error=>{console.error(error);process.exitCode=1});
