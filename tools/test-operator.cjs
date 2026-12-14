'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {makeModel}=require('./export-mambo.cjs');
makeModel();
for(const k of ['cast','model','operator','glue-trace','bond-director','floor-set','floor-actor','floor-direction','bonder-case'])require('../relay/'+k+'.js');
const T=global.THREE,B=global.BondModel,C=global.BondCues;
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,`${a} vs ${b}`);
const scene=new T.Scene();
const worldJs=fs.readFileSync(path.join(__dirname,'../relay/world.js'),'utf8');
const code=worldJs.slice(worldJs.indexOf('let mats='),worldJs.indexOf(';',worldJs.indexOf('const kit='))+1);
const kit=new Function('T','V','document',code+'\nreturn kit;')(T,T.Vector3,global.document);
const housing=window.buildBonderCase(new T.Group(),kit);
const station=housing.userData.station;
const squad=window.makeStationCrew(scene,station,kit);
const op=squad.actor,display=window.makeStationDisplay();
let ms=0;
function render(c,t,follow=false){
  const f=B.frame(c,t),v=C.cue(f,c);
  const motion=f.alarm?C.travel(follow?4.7:.34,false,v.detail.route):null;
  const stamp=display.update(v.action,v.detail);
  const state={...v,motion,surface:display.surface,stamp,press:0};
  squad.update(f,state,ms+=570);
  housing.userData.showPanel(f,state,ms);
  op.root.updateMatrixWorld(true);
  op.root.traverseVisible(o=>assert(o.matrixWorld.elements.every(Number.isFinite)));
  return {f,v};
}
const st=[0,25,30,40,50];
assert.deepEqual(st.map(C.gate),['换嘴','点胶','取料','贴装','']);
for(let i=0;i<4;i++){
  assert.equal(C.nextGate(st[i]),st[i+1]);
  assert.equal(C.nextGate(st[i+1]-.001),st[i+1]);
  const cfg=B.defaults();
  assert.equal(C.cue(B.frame(cfg,st[i]),cfg,true).action,'ready');
}
const cases=[
  [{fault:'cal'},'cal','ninth'],[{pitch:980},'cal','pitch'],[{fault:'force'},'force','force'],
  [{board:'mirror',probe:'optic'},'probe','glare'],[{board:'film'},'probe','bend'],
  [{fault:'vision'},'vision','mark'],[{fault:'glue'},'glue','dry'],[{fault:'offset'},'offset','skew'],
  [{tip:'edge'},'tip','mismatch'],[{fault:'release'},'release','pin'],
  [{feed:'gel',fault:'release'},'release','stuck'],[{valve:'off'},'valve','valve'],[{fault:'vac'},'vac','leak'],
  [{flow:12},'flow','flow']
];
for(const [setup,problem,voice] of cases){
  const cfg={...B.defaults(),...setup,pattern:'star'},err=B.issue(cfg);
  assert(err,JSON.stringify(cfg));
  const {f,v}=render(cfg,50);
  assert(f.alarm&&!f.picked&&v.detail.alarm&&!v.detail.contact);
  assert.equal(f.s,err.at);assert.equal(v.action,'oops');assert.equal(v.detail.tone,'hold');
  assert.equal(v.detail.problem,problem);
  assert.equal(C.faultVoice(f,cfg),voice);
  render(cfg,50,true);
  assert(!B.frame(cfg,err.at-.01).alarm);
  Object.assign(cfg,err.fix);
  assert(!render(cfg,err.retry).f.alarm);
  assert.equal(render(cfg,50).v.action,'cheer');
}
for(const setup of [{},{part:'cap',tip:'edge',feed:'gel',flow:5,valve:'off',pitch:960,board:'film'},
  {part:'optic',board:'mirror',probe:'optic',fault:'force'}]){
  const c={...B.defaults(),...setup};
  for(const id of Object.keys(C.cases)){
    const from=C.loadCase(c,id),f=B.frame(c,50);
    assert(f.alarm&&from<f.s&&C.incident(f,c)===id);
    assert(c.part!=='cap'||c.feed==='gel');
    assert(!B.issue({...c,...f.alarm.fix}));
  }
}
console.log('PASS  Four command gates, 14 independent fault presets, per-cause voice, correction checkpoints');
const ray=B.rays,scale=B.footprint;
for(const fault of ['ok','offset','glue']){
  const cfg={...B.defaults(),pattern:'star',fault},parent=new T.Group(),draw=window.makeGlueTrace(parent,cfg);
  let last=false,opens=0;
  for(let i=0;i<=550;i++){
    const t=25+i/100,f=B.frame(cfg,t),{trace}=f;
    draw(f);
    if(trace.valve){
      if(!last)opens++;
      const n=opens-1;
      const at=j=>ray[2*n][j]+trace.strokes[n]*(ray[2*n+1][j]-ray[2*n][j]);
      near(f.dispX-B.P.bx-f.shift,at(0)*scale[0]);near(f.headZ-B.P.bz,at(1)*scale[1]);
      assert(C.cue(f,cfg).detail.contact);
    }
    last=trace.valve;
  }
  assert.equal(opens,4);
  for(const t of [28.25,27.54,27,26.65,25,28.25]){
    const {f,v}=render(cfg,t);draw(f);
    assert.equal(parent.children[0].visible,t>=26.48);
    assert.equal(v.detail.strokes.reduce((a,b)=>a+(b>0),0),f.trace.strokes.filter(Boolean).length);
    if(t>26.48){
      const [line1,line2,line3,line4,wet,tail]=parent.children[0].children;
      assert(!wet.visible);assert.equal(tail.visible,f.trace.valve);
      [line1,line2,line3,line4].forEach((l,i)=>assert.equal(l.visible,f.trace.strokes[i]>.0001));
    }
  }
}
console.log('PASS  Star dispensing, valve timing, nozzle coordinates and rewind for regular, thin and offset lines');
const cfgs=[{}, {feed:'gel',part:'cap',tip:'small',pattern:'star'}, {part:'optic',tip:'edge'}, {feed:'gel',pattern:'star'}];
for(const setup of cfgs){
  const cfg={...B.defaults(),...setup};
  for(let i=0;i<=200;i++){
    const {f,v}=render(cfg,i*.25);
    assert(!f.alarm&&v.label&&v.detail.progress>=0&&v.detail.progress<=1);
    if(cfg.part!=='die')assert(!f.star);
    if(f.picked)assert(f.pressure>80);
  }
  assert.equal(C.cue(B.frame(cfg,32),cfg).action,'pick');
  assert.equal(C.cue(B.frame(cfg,33.6),cfg).action,'wink');
  assert.equal(C.cue(B.frame(cfg,42.2),cfg).action,'place');
  assert.equal(C.cue(B.frame(cfg,43.7),cfg).action,'smug');
}
console.log('PASS  804 operator poses across bare die, capacitor, optical die and VR feed');
const read=k=>fs.readFileSync(path.join(__dirname,'../relay',k+'.js'),'utf8');
const bank=new Function(read('voice-data')+'\n'+read('voice-pack')+'\nreturn MAMBO_BANK;')();
class Sound{constructor(s){this.url=s;this.paused=true}pause(){this.paused=true}play(){this.paused=false;return Promise.resolve()}}
const doc={addEventListener(){},getElementById(){return {classList:{remove(){},add(){}}}}};
const score=new Function('MAMBO_BANK','Audio','document',read('scores')+'\nreturn makeScore()')(bank,Sound,doc);
for(const [, ,k] of cases)assert(score.speech[k]&&bank.urls[k]);
for(const [t,k] of [[.12,'swap'],[5.25,'vision'],[25.15,'dot'],[30.17,'pick'],[33.22,'hold'],[40.3,'press'],[43.7,'haji']]){
  score.cross('bonding',t-.04,t+.04,1);
  assert.equal(window.mamboSpeech()?.key,k);
}
score.cross('bonding',25,25.19,1,{star:true});
assert.equal(window.mamboSpeech().key,'trace');
score.speak('retry',1);score.cross('bonding',30,30.4,1,null,true);
assert.equal(window.mamboSpeech()?.key,'retry');
score.toggle();score.speak('leak',1);assert.equal(window.mamboSpeech(),null);
console.log('PASS  Action clips, recipe-specific speech, retry priorities and muted alarms');

const aim=(s,target)=>{
  const arm=op.crew.rig.arms.find(a=>a.s===s);
  const tip=new T.Vector3(-s*.0555,-.032-.088*1.08*1.22,.016).applyMatrix4(arm.hand.matrixWorld);
  return tip.distanceTo(target);
};
let maxLeft=0,maxDial=0,maxGlass=0;
const places=new Set(),voices=new Set(),ids=new Set();
for(const [setup,,voice] of cases){
  const c={...B.defaults(),...setup},stopped=B.frame(c,50),trial=window.makeBondDirector();
  const stopTime=stopped.s,id=C.incident(stopped,c),route=C.routes[id],walk=route.kind==='glass';
  const modes=new Set();
  ids.add(id);voices.add(voice);
  let taps=0,task,seen=0;
  for(let i=0;i<=201&&!task;i++){
    if(i===7)trial.react('wrong');
    if(i===125)assert(trial.recall(stopped.alarm));
    task=trial.draw(stopped,c,ms+=60,false,false);
    const m=trial.monitor;
    assert.equal(m.detail.incident,id);
    if(m.tap)taps++;
    modes.add(m.motion.mode);
    squad.update(stopped,m,ms);
    op.root.updateMatrixWorld(true);
    const {x,y,z}=op.root.position;
    if(m.motion.mode==='look'&&m.motion.phase>=1){
      seen++;
      if(walk){
        places.add(x);near(x,route.x);
        const rail=station.glass.clone().set(x+.03*route.side,-.71,station.glass.z);
        maxGlass=Math.max(maxGlass,aim(route.side,rail));
      }else assert(x<=station.desk.x&&x>station.desk.x-1);
    }
    if(i===9)assert.equal(m.detail.face,'squeeze');
    assert.equal(stopped.s,stopTime);
    assert.equal(m.press,0);
    near(y,-5.24);
    assert(x>=-15.7&&x<6.65&&z>4.48&&z<12.7);
    if(x>-11.83&&x<-7.3)assert(z>9.32,'Walk around the console, '+id);
    if(!walk)assert(x<=station.desk.x);
  }
  assert(seen>0);
  assert.equal(task,stopped.alarm);
  assert.deepEqual([...modes],walk?['startle','run','look','recover','operate']:['startle','look','recover','operate']);
  assert.equal(taps,route.steps*2);
  near(op.root.position.x,station.desk.x);near(op.root.position.z,station.desk.z);
}
assert.equal(ids.size,14);assert.equal(voices.size,14);assert.equal(places.size,9);
console.log('PASS  5 local diagnostics and 9 distinct window routes, correction, stopped interlock, footsteps and return');
const trial=window.makeBondDirector();
let presses=0,turns=0;
const c={...B.defaults(),pattern:'star'};
for(let i=0;i<=1000;i++){
  const n=i/20,f=B.frame(c,n);
  trial.draw(f,c,ms+=50,true,false);
  const m=trial.monitor;
  squad.update(f,m,ms);
  op.root.updateMatrixWorld(true);
  assert(op.root.position.x<=station.desk.x&&op.root.position.x>=station.desk.x-1.3);
  assert(m.detail.screenPoint.every(Number.isFinite));
  if(m.press>0){
    presses++;
    const key=station.key.clone().addScaledVector(station.axis,-m.press*station.stroke);
    maxLeft=Math.max(maxLeft,aim(-1,key));
  }
  if(m.adjust>0){turns++;maxDial=Math.max(maxDial,aim(1,station.dial))}
  if(n===17.3)near(m.detail.focus.x,f.headX+B.P.probe);
  if(n===27.5)near(m.detail.focus.x,f.dispX);
  if(n===32.3||n===42.3){near(m.watch,1);near(m.detail.focus.y,f.tipY)}
}
assert(presses>30&&turns>80);
console.log({maxLeft,maxDial,maxGlass});
assert(maxLeft<.015&&maxDial<.015&&maxGlass<.015);
console.log('PASS  1,001 frames at the side console, live tool gaze, button, dial and both hands at the glass');
