'use strict';
// Exhaust the training windows, equipment holds, playback and event order.
const assert=require('node:assert/strict'),fs=require('node:fs');
require('../relay/twin-model.js');
const M=globalThis.TwinModel;
const view=new Function('window',fs.readFileSync(__dirname+'/../relay/twin-view.js','utf8')+'\nreturn window.twinView;')({TwinModel:M});
let trials=0;
for(const [k,j] of Object.entries(M.jobs)){
 for(const cause of k==='test'?[1]:[0,1]){
  const s=M.fresh(k,cause);
  const act=(op,n)=>assert(M.run(s,op,n),k+' / '+op);
  assert.equal(M.frame(s).checked,false);
  assert(!M.run(s,'route',0)&&!M.run(s,'compare')&&!M.run(s,'sign'));
  act('measure');assert.equal(M.frame(s).good,false);
  act('compare');assert.equal(M.frame(s).good,!cause);
  assert.equal(M.frame(s).swapped,k==='test');
  const baseline=[...s.history];
  act('route',1-cause);assert.equal(s.stage,'action');
  assert.deepEqual(s.history,baseline);
  assert(!s.events.at(-1).conditions);
  assert(!M.run(s,'route',1-cause)&&!M.run(s,'sign'));
  act('route',cause);assert.equal(s.stage,'verify');assert(!M.run(s,'sign'));
  assert(!M.frame(s).checked&&!M.frame(s).swapped);
  assert.equal(M.replay(s,5).stage,'action');
  assert.equal(M.replay(s,5).mins,22);
  if(k!=='test'){
   assert(!M.run(s,'trial',999)&&!M.run(s,'trial',NaN));
   for(let n=j.min;n<=j.max;n++){
    act('trial',n);trials++;
    const pass=k==='glue'?n>=96&&n<=104:Math.abs(n)<=7;
    assert.equal(s.passed,pass,k+' at '+n);
    assert.equal(M.frame(s).good,pass);
    assert(!/NaN|undefined/.test(view(k,M.frame(s))));
    if(!pass)assert(!M.run(s,'sign'));
    if(k==='glue'&&n===94){
     assert.deepEqual(s.series,[.46,.48,.47]);assert(!M.frame(s).intact);
    }
   }
  }
  act('trial',k==='glue'?100:0);
  assert(s.passed);act('sign');assert.equal(s.stage,'done');
  assert(!M.run(s,'trial',101)&&!M.run(s,'sign'));
  assert.deepEqual(M.replay(s),s);
  const report=M.report(s);
  assert(report.synthetic&&report.events.at(-1).engineeringOnly);
  const ids=report.events.flatMap(e=>e.sampleIds||[]);
  assert.equal(new Set(ids).size,s.history.length);
  const [initial,control,last]=[report.events[0],report.events[1],report.events.at(-2)].map(e=>e.conditions);
  if(k==='glue'){
    assert.deepEqual([initial.cartridge,control.cartridge,last.cartridge],['A07','A06',cause?'A07':'A06']);
    assert.equal(last.needle,cause?'N18':'N17');
  }else if(k==='wire'){
    assert.equal(initial.program,'WB-08');assert.equal(control.program,'WB-07');
    assert.equal(last.zReference,cause?'Z03':'Z02');
  }else assert.deepEqual([initial.reference,control.reference,last.reference],['03','01','03']);
  report.events[0].sampleIds.length=0;
  assert.equal(s.events[0].sampleIds.length,1);
  report.events[0].values[0]=999;assert.equal(s.events[0].values[0],j.bad);
  const best=M.fresh(k,cause);
  for(const [op,n] of [['measure'],['compare'],['route',cause],['trial',k==='glue'?100:0],['sign']]){
   assert(M.run(best,op,n));
  }
  assert.equal(M.grade(best).stars,3);
  assert.equal(best.mins,25);
 }
}
console.log('PASS · 5 scenarios, '+trials+' trial settings, independent shape and volume, swaps, rejection, replay and export');