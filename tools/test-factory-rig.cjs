'use strict';
// node tools/test-factory-rig.cjs
// Drive the real factory clock, including LOD swaps, with a CPU-only renderer.
// No browser, audio player or network access is needed.
const assert=require('node:assert/strict');
require('./export-mambo.cjs').makeModel();
require('../relay/cast.js');
require('../relay/factory-world.js');
const T=global.THREE,V=T.Vector3,actors=[],build=global.makeCrew;
let frame,scene,ms=100,line=null;
global.makeCrew=(...args)=>{const actor=build(...args);actors.push(actor);return actor};
global.matchMedia=()=>({matches:true});
global.factorySpeech=()=>line;
global.requestAnimationFrame=fn=>{frame=fn;return 1};
global.cancelAnimationFrame=()=>{};
T.WebGLRenderer=class {
  shadowMap={};
  setPixelRatio(){} setSize(){} dispose(){}
  render(graph){scene=graph;scene.updateMatrixWorld(true)}
};
const canvas={clientWidth:980,clientHeight:614,addEventListener(){},removeEventListener(){}};
const world=makeFactoryWorld({canvas});
const down=new V(0,-1,0),sample=new V(),bar=new V(0,-.046,-.051),previous=new Map();
const delta=1/60;
let n=0,contact=0,walking=0;
const tick=(dt=delta)=>{frame(ms);ms+=dt*1000;n++};
function inspect(actor,y,dt){
  const {legs,arms}=actor.rig;
  const ground=Math.min(...legs.map(({ankle})=>ankle.localToWorld(new V(0,-.12,0)).y));
  assert(Math.abs(ground-y)<.00001,'Foot contact lost on frame '+n);
  for(const {shoulder,elbow,hand} of arms){
    const bend=down.angleTo(sample.copy(down).applyQuaternion(hand.quaternion));
    assert(bend<1.11,'Wrist bent behind forearm on frame '+n);
    for(const joint of [shoulder,elbow,hand]){
      const prior=previous.get(joint);
      if(prior)assert(prior.angleTo(joint.quaternion)<dt*15,'Joint snapped on frame '+n);
      previous.set(joint,joint.quaternion.clone());
    }
  }
}
for(const id of ['gate','clean','store','meeting','bond','wire','service','ship']){
  world.focus(id);previous.clear();
  // Start and stop a line and enter/leave the hold state mid-gesture.
  for(let j=0;j<324;j++){
    line=j>=110&&j<165?{time:(j-110)*delta,mouth:'open',level:.65}:null;
    world.setState({active:id,hold:id==='bond'&&j>=200&&j<235});
    tick();
    const crew=actors.filter(actor=>actor.root.visible);
    assert(crew.length>0);
    for(const actor of crew)inspect(actor,id==='clean'?.097:.077,delta);
    if(id!=='bond')continue;
    const bay=scene.getObjectByName('Bay / bond');
    const inv=bay.matrixWorld.clone().invert();
    const arm=crew[0].rig.arms[0];
    const tip=arm.tips[0].getWorldPosition(sample).applyMatrix4(inv);
    if(Math.hypot(tip.x+1.348,tip.y-.663,tip.z-1.051)<.006)contact++;
    arm.shoulder.traverseVisible(mesh=>{
      if(!mesh.isMesh)return;
      const attr=mesh.geometry.attributes.position,transform=inv.clone().multiply(mesh.matrixWorld);
      for(let i=0;i<attr.count;i++){
        const v=sample.fromBufferAttribute(attr,i).applyMatrix4(transform);
        if(v.x<=-1.5815||v.x>=-.9865||v.z<=.8795||v.z>=1.3345)continue;
        assert(Math.abs(v.y-.572)>=.03,'Arm through panel on frame '+n);
        if(Math.hypot(v.x+1.348,v.z-1.051)<.076)assert(v.y>=.662||v.y<=.601,'Finger through switch on frame '+n);
      }
    });
  }
}
assert(contact>3,'Index finger did not reach the green switch');
console.log('PASS  '+n+' station poses, speech, alert, stable wrist angles and switch contact');
world.setState({mode:'manual',active:'agv'});world.focus('agv');previous.clear();
let last=null;
for(let i=0;i<940;i++){
  tick(1/30);
  const actor=actors.find(a=>a.root.visible);
  inspect(actor,.021,1/30);
  const trolley=scene.getObjectByName('agv').parent;
  if(last)assert(trolley.quaternion.angleTo(last)<.05,'Turn discontinuity at '+i);
  last=trolley.quaternion.clone();
  for(const {hand,s} of actor.rig.arms){
    const grip=trolley.worldToLocal(hand.localToWorld(sample.copy(bar)));
    assert(Math.hypot(grip.x+.502,grip.y-.594,grip.z+s*.197)<.00001,'Lost the handle on frame '+i);
  }
  if(actor.rig.legs.some(l=>l.ankle.localToWorld(sample.set(0,-.12,0)).y>.047))walking++;
}
assert(walking>200,'Pushcart operator did not step');
world.reset();tick();assert(!actors.some(a=>a.root.visible));
world.focus('service');tick();previous.clear();
for(const a of actors)if(a.root.visible)inspect(a,.077,delta);
world.dispose();
console.log('PASS  940 cart frames, steering, feet, both grips, wide view and suit reuse');
