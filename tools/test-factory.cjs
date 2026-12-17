'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
require('../relay/factory-model.js');
const M=FactoryModel;
const files=key=>fs.readFileSync(path.join(__dirname,'../relay/'+key+'.js'),'utf8');
const lines=new Function('window',files('narrator-pack')+';return window.FACTORY_LINES;')({});
assert.equal(Object.keys(M.areas).length,16);
for(const id of Object.keys(M.areas)){
  assert(M.questions[id]);assert(lines[id]?.duration>1);
}
for(const burn of [false,true])for(const mode of ['manual','agv'])for(const trial of ['B','C']){
  const s=M.fresh({burn,mode});assert.equal(M.next(s),'gate');
  M.act(s,'ship',0);assert.equal(s.log.length,0);
  s.trial=trial;M.act(s,'lab',1);assert.equal(s.qty,1000);assert.equal(M.next(s),'gate');
  let count=0;
  while(M.next(s)){
    const k=M.next(s);assert(++count<=18);
    if(k==='bond'&&!s.done.includes('service')){
      M.act(s,k,0);assert(s.hold);assert.equal(M.next(s),'service');
      M.act(s,'wire',0);assert(!s.done.includes('wire'));continue;
    }
    const right=M.questions[k][2],before=s.qty;
    M.act(s,k,1-right);assert.equal(s.qty,before);assert.equal(M.next(s),k);
    M.act(s,k,right);assert.equal(s.qty,before-(M.counts[k]||0));assert.equal(s.done.at(-1),k);
    const len=s.log.length;M.act(s,k,right);assert.equal(len,s.log.length);
  }
  assert.equal(s.qty,burn?950:953);assert.equal(s.ftIn,s.qty+12);
  assert.equal(s.done.includes('burn'),burn);assert(!s.hold);
  assert.equal(s.log.length,s.done.length+1);
  assert.equal(s.mins,264+(burn?100:0)+(mode==='manual'?5:0));
}
const secondary=M.fresh();
M.transfer(secondary);assert.equal(secondary.transferAt,null);
secondary.mins=55;M.transfer(secondary);assert.equal(secondary.transferAt,55);
M.transfer(secondary);assert(!secondary.qaChecked);
secondary.mins=87;M.transfer(secondary);assert(secondary.qaChecked);
M.transfer(secondary);assert.equal(secondary.log.length,2);assert.equal(secondary.qty,1000);
console.log('PASS  Previous shift tray, timed retest, QA transfer and independent counts');
console.log('PASS  16 areas, 8 routes, isolated trial lots, equipment hold and first-article release, unit balance and clock');
const win={FACTORY_LINES:lines},doc={getElementById:()=>null,addEventListener(){}};
class Clip{
 constructor(){this.paused=true}
 play(){this.paused=false;return Promise.resolve()}
 pause(){this.paused=true}
 addEventListener(){}
}
const score=new Function('window','document','Audio',files('voice-data')+'\n'+files('voice-pack')+'\n'+files('scores')+'\nreturn makeScore()')(win,doc,Clip);
for(const [id,r] of Object.entries(lines)){
 assert(r.duration>1&&r.duration<7&&r.text&&r.levels.some(n=>n>60));
 score.narrate(id,1);assert.equal(win.factorySpeech().key,'guide_'+id);score.stop();assert.equal(win.factorySpeech(),null);
}
for(const [at,key,frame={}] of [[0,'swap'],[5,'cal'],[10,'force'],[15,'height'],[20,'align'],[25,'glue'],[25,'trace',{star:true}],[30,'pick'],[30,'gel',{vr:true}],[30,'flatpick',{flatPick:true}],[35,'inspect'],[40,'press']]){
 score.cross('bonding',at,at+.2,1,frame);
 assert.equal(win.factorySpeech()?.key,'guide_'+key);
 score.stop();
}
score.cross('bonding',30,30.2,1,{alarmAt:30.48});assert.equal(win.factorySpeech(),null);
for(let i=0;i<5;i++){
 score.cross('campus',i*6,i*6+1.3,i,{});
 assert.equal(win.factorySpeech()?.key,'guide_relay'+i);
 assert.equal(win.factorySpeech().index,i);score.stop();
}
score.toggle();score.narrate('gate');assert.equal(win.factorySpeech(),null);
console.log('PASS  '+Object.keys(lines).length+' bundled narratives, 12 process cues, 5 handoffs, fault priority and mute');
