'use strict';
// In-memory checks for the actual hand rigs. Uses the optional canvas
// dependencies installed for export-mambo. No WebGL or audio device needed.
const assert=require('node:assert/strict');
require('./export-mambo.cjs').makeModel();
for(const id of ['cast','walk-plan','walk-kit','walk-cast'])require('../relay/'+id+'.js');
const T=global.THREE,P=global.WalkPlan,V=T.Vector3;
const view=makeWalkCast(makeWalkKit(new T.Scene()));
const point=o=>o.getWorldPosition(new V());
const v=new V(),matrix=new T.Matrix4(),inverse=new T.Matrix4();
function vertices(obj,frame,visit){
  obj.updateWorldMatrix(true,true);
  if(frame){frame.updateWorldMatrix(true,false);inverse.copy(frame.matrixWorld).invert()}
  obj.traverseVisible(child=>{
    if(!child.isMesh)return;
    matrix.copy(child.matrixWorld);
    if(frame)matrix.premultiply(inverse);
    const pos=child.geometry.attributes.position;
    for(let i=0;i<pos.count;i++)visit(v.fromBufferAttribute(pos,i).applyMatrix4(matrix));
  });
}
const previous=new Map(),key=P.panelKey;
let wrists=0,contacts=0,maxDelta=0;
for(let i=0;i<=P.duration*60;i++){
  const t=i/60;
  view.update(t,-1,null);
  for(let id=0;id<6;id++){
    if(!P.present(id,t))continue;
    const rig=id===0&&t<12.3?view.casual.outfit:view.people[id].rig;
    for(const {hand} of rig.arms){
      const rotation=hand.getWorldQuaternion(new T.Quaternion());
      const last=previous.get(hand);
      if(last){
        const delta=rotation.angleTo(last);
        assert(delta<.27,`wrist jump at ${t} / ${id}: ${delta}`);
        maxDelta=Math.max(maxDelta,delta);
      }
      previous.set(hand,rotation);
      wrists++;
    }
    if(i%4===0&&!(id===0&&t>64&&t<64.58)){
      let floor=Infinity;
      for(const leg of rig.legs)vertices(leg.sole||leg.hip,null,p=>{floor=Math.min(floor,p.y)});
      assert(floor>-.001&&floor<.007,`foot at ${t} / ${id}: ${floor}`);
    }
    if(id===1||id===2){
      if(i%6===0)for(const {hand} of rig.arms)vertices(hand,null,p=>{
        if(id===1)assert(p.x<1.20&&p.z<-1.43,`hand through guard rail or desk at ${t}`);
        else assert(p.x>16.24&&p.z<-.80,`hand in rack or AGV lane at ${t}`);
      });
    }
    if(id===0&&t>1.48&&t<5.77){
      assert(view.badge.visible&&point(rig.cardSocket).distanceTo(view.badge.position)<1e-6);
      for(const obj of [rig.arms[1].side,view.badge])vertices(obj,null,p=>{
        if(p.x>.4555&&p.x<.7845&&p.z>-.736&&p.z<-.456)
          assert(p.y>.805||p.y<.698,`reader collision at ${t}`);
      });
      if(t>=4.12&&t<=4.52)assert(view.badge.position.distanceTo(new V(.59,.872,-.514))<.001);
    }
    if(id===0&&t>=10.98&&t<12.3){
      const g=P.gown(t);
      for(const {hand,s} of rig.arms){
        const wrist=new V(.232*s,-.028,-.129).applyAxisAngle(hand.up,g.yaw).add(new V(g.x,g.y,g.z));
        assert(point(hand).distanceTo(wrist)<.001,`gown slipped at ${t}`);
      }
    }
    if(id===0&&t>=12.65&&t<=13.40){
      const tab=rig.zipper.localToWorld(new V(.002,.299,.264));
      assert(point(rig.arms[1].pinchPoint).distanceTo(tab)<.001,`zipper gap at ${t}`);
    }
    if((id===0&&t>=27.46&&t<=31.66)||(id===3&&t>=70.71&&t<=73.71)){
      const wrist=rig.radio.worldToLocal(point(rig.arms[0].hand));
      assert(wrist.distanceTo(new V(-.104,-.09,.051))<.001,`radio dropped at ${t}`);
    }
    if((id===2&&t>=32.45&&t<=32.55)||(id===5&&t>=93.29&&t<=93.42)){
      const pad=id===2?view.clerkPad:view.tablet;
      const tip=pad.worldToLocal(point(rig.arms[1].tips[0]));
      assert(Math.abs(tip.z-.025)<.002&&Math.abs(tip.x)<.19&&Math.abs(tip.y)<.11);
    }
    if((id===3&&t>=69&&t<70.71)||(id===4&&t>=76.4&&t<79.75)){
      const arm=rig.arms[1],push=key.stroke(t);
      vertices(arm.shoulder,null,p=>{
        if(p.z<-.519&&Math.abs(p.x-key.x)<.353)
          assert(p.y>key.y-.024,`sleeve through deck at ${t}`);
      });
      if(push===1){
        const top=key.y+.017-key.depth,tip=point(arm.tips[0]);
        assert(tip.distanceTo(new V(key.x,top,key.z))<.003,`button missed at ${t}`);
        contacts++;
      }
    }
  }
}
// Rewinding across model swaps must restore the same finger and prop poses.
function shot(t){
  view.update(t,-1,null);
  const rig=t<12.3?view.casual.outfit:view.people[t<32?0:t<50?2:t<74?3:t<85?4:5].rig;
  return rig.arms.flatMap(a=>[a.hand,...(a.tips||[])].flatMap(o=>{
    o.updateWorldMatrix(true,false);
    return o.matrixWorld.elements.map(n=>n.toFixed(7));
  }));
}
const times=[.47,3.73,4.33,11.75,13.14,28.9,32.5,38.15,69.75,72,77.2,93.31,99];
const poses=times.map(shot);
for(let i=times.length-1;i>=0;i--)assert.deepEqual(shot(times[i]),poses[i]);
assert(contacts>150);
console.log('PASS',wrists,'wrist poses, max step',Math.round(maxDelta*180/Math.PI)+'°,',contacts,'key contacts, feet, props and rewind');
