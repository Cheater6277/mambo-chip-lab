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
  async suspend(){this.state='suspended'}
  async resume(){this.state='running'}
}
const win={AudioContext};
const make=new Function('window','document','Audio','AudioContext','setTimeout','clearTimeout',
  read('voice-data')+'\n'+read('voice-pack')+'\n'+read('scores')+'\nreturn {score:makeScore(),bank:MAMBO_BANK};');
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
checkBank(bank,'mpeg');
assert.equal(bank.source,'MamboAudio');
doc.hidden=false;
for(const key of bank.keys){
  score.dialogue(key,0,.16,true);
  assert.equal(speaking.currentTime,bank.starts[key]+.16);
  assert.equal(win.mamboSpeech().key,key);
  assert.equal(win.mamboSpeech().index,0);
  score.stop();
  score.speak(key,1,true);
  assert.equal(speaking.currentTime,bank.starts[key]);
  assert.equal(win.mamboSpeech().time,0);
  const row=bank.levels[key],peak=row.indexOf(Math.max(...row));
  speaking.currentTime=bank.starts[key]+peak/bank.fps;
  assert.equal(win.mamboSpeech().mouth,'open',key);
  assert.equal(win.mamboSpeech().clip,key);
  speaking.currentTime=bank.starts[key]+bank.lengths[key]+.01;
  assert.equal(win.mamboSpeech(),null);
  score.stop();
}
console.log('PASS  Seven built-in MP3s, trimmed onset, peak mouth opening and exact speech cutoff');
function cueAt(t,config={},speed=1){
  score.stop();
  const frame=BondModel.frame({...BondModel.defaults(),...config},t+.01);
  score.cross('bonding',t-.01,t+.01,1,frame,false,speed);
  return win.mamboSpeech()?.key;
}
assert.equal(cueAt(9.01),'trill');
assert.equal(cueAt(9.01,{fault:'cal'}),undefined);
assert.equal(cueAt(30.17,{tip:'edge'}),undefined);
assert.equal(cueAt(30.17,{fault:'vac'},2),'pick');
assert.equal(cueAt(24.21),'check');
assert.equal(cueAt(24.21,{},2),undefined);
assert.equal(cueAt(25.15,{pattern:'star'},2),'trace');
score.stop();
console.log('PASS  Voice scheduling respects impending alarms, playback speed and the next cue');
