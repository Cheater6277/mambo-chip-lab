// Pure timeline and pose checks. Does not create an audio device.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
function read(id){return fs.readFileSync(path.join(__dirname,'../relay/'+id+'.js'),'utf8')}
require('../relay/walk-plan.js');
const P=globalThis.WalkPlan;
const clips=JSON.parse(read('dialogue-pack').trim().slice('window.WALK_LINES='.length,-1));
assert.equal(P.lines.length,20);
assert.equal(P.actions.length,8);
const bank=new Function(read('voice-data')+'\n'+read('voice-pack')+'\nreturn MAMBO_BANK;')();
assert.equal(P.voices.length,27);
assert.deepEqual(new Set(P.reactions.map(r=>r[2])),new Set(bank.keys));
for(const [i,[start,actor,key,recorded]] of P.voices.entries()){
  const end=start+(recorded?bank.lengths[key]:clips[key].duration);
  assert(!recorded||actor===0);
  assert(end<=(P.voices[i+1]?.[0]??P.duration),key+' overlaps next cue');
  assert(P.actions.every(([t])=>t<start||t>=end),key+' cut by manual pause');
}
assert(P.footfalls.length>70);
assert(P.footfalls.every((t,i)=>i===0||t>P.footfalls[i-1]));
assert.deepEqual(new Set(P.lines.map(x=>x[1])),new Set([0,1,2,3,4,5]));
assert.equal(Object.keys(clips).length,P.lines.length);
for(const [i,[s,actor,k]] of P.lines.entries()){
  const c=clips[k],end=s+c.duration;
  assert(end<(P.lines[i+1]?.[0]??P.duration),k+' crosses a line');
  assert(c.duration>1&&c.text&&P.names[actor]&&Math.abs(c.levels.length-c.duration*30)<2,k);
  assert(P.actions.every(([t])=>t<s||t>=end),k+' interrupted by manual hold');
  assert.equal(P.latest(P.lines,s+.1)[2],k);
}
for(const marks of [P.lines,P.actions,P.chapters,P.phases,P.cues]){
  marks.forEach(([t],i)=>assert(t>=0&&t<=P.duration&&(!i||t>marks[i-1][0])));
}
let samples=0;
for(let i=0;i<=P.duration*60;i++){
  const t=i/60,x=P.agv(t);
  for(let id=0;id<6;id++){
    const p=P.at(id,t),prev=P.at(id,t-1/60);
    const d=Math.hypot(p.x-prev.x,p.z-prev.z);
    const dy=p.yaw-prev.yaw;
    assert(d<.05&&Math.abs(Math.atan2(Math.sin(dy),Math.cos(dy)))<.139,JSON.stringify({t,id,p,prev}));
    if(t>=27&&t<65&&id!==5)assert(Math.abs(x-p.x)>1.18||Math.abs(p.z)>.8,'cart/actor collision '+t+' '+id);
    if(!id&&t>=20.5&&t<=25.5)assert(p.x===8.75&&p.z===0);
    if(P.present(id,t))for(let j=0;j<id;j++){
      if(!P.present(j,t))continue;
      const other=P.at(j,t);
      assert(Math.hypot(other.x-p.x,other.z-p.z)>1.04,`hood clearance ${id}/${j} at ${t}`);
    }
    samples++;
  }
}
for(const [t,x] of [[31,14.43],[38,14.43],[47,23.2],[60,23.2],[64,30]]){
  assert(Math.abs(P.agv(t)-x)<1e-6);
}
for(const [id,t,x,z] of [[0,4.3,.336,-.13],[0,10,4.8,-1.1],[1,6.8,.39,-2.07],[2,39,17.04,-1.4],[3,70,26.24,-.1],[4,78,26.24,-.1],[5,91,24.55,-.16]]){
  const pos=P.at(id,t);assert(Math.hypot(pos.x-x,pos.z-z)<.01);
}
console.log('PASS',samples,'poses, gate, interlock, two AGV stops, three on-site roles, 20 lines, 7 original reactions, 8 handoffs');
