'use strict';
// node tools/test-relay.cjs
// CPU-side regression of the actual teaching model and Three.js scene builders.
// The only stubs are the 2-D label canvas and DOM annotation buttons. No GPU or network.
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {createHash}=require('node:crypto');
global.window=globalThis;
const T=global.THREE=require('../relay/vendor/three.min.js');
require('../relay/vendor/RoundedBoxGeometry.js');
require('../relay/model.js');
require('../relay/mambo-outfit.js');
require('../relay/mambo.js');
require('../relay/cast.js');
require('../relay/campus.js');
require('../relay/other-stages.js');
const source=name=>readFileSync(join(__dirname,'../relay',name),'utf8');
const buildBonding=new Function(source('bond.js')+'\nreturn buildBonding')();
const world=source('world.js');
// Exercise the same geometry, material and grouping code as the displayed scene.
const begin=world.indexOf('let mats='),end=world.indexOf(';',world.indexOf('const kit=',begin));
assert(begin>=0&&end>begin,'Check kit extraction after a change to world.js');
const helpers=new Function('T','V','document',world.slice(begin,end+1)+'\nreturn kit;');
function fixture(){
  const pins=[];
  const document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})};
  const kit=helpers(T,T.Vector3,document);
  kit.pin=(obj,text,x,y,term,view='work')=>pins.push({obj,text,term,view});
  function anchor(term,view='work'){
    const pin=pins.find(p=>p.term===term&&p.view===view);
    assert(pin,'Missing '+view+' anchor: '+term);return pin.obj;
  }
  return {root:new T.Group(),kit,pins,anchor};
}
const close=(a,b,msg='',tolerance=1e-7)=>assert(Math.abs(a-b)<=tolerance,msg+' ('+a+' ≠ '+b+')');
const xyz=o=>o.getWorldPosition(new T.Vector3()).toArray();
function point(o,coords,msg,tol){
  const got=xyz(o);
  coords.forEach((v,i)=>{if(v!==null)close(got[i],v,msg+' / '+('XYZ'[i]),tol)});
}
const B=global.BondModel,{P,slots}=B;
const cfg=(p={})=>Object.freeze({...B.defaults(),...p});
const sample=(p,t=50)=>B.frame(cfg(p),t);
const tips=['flat','edge','small'],pairs=Object.entries({die:'flat',optic:'edge',cap:'small'});
const boards=['fr4','film','mirror'],feeds=['blue','gel'];
assert.deepEqual(Object.entries(B.tools).sort(),pairs.slice().sort());
assert.equal(new Set(Object.values(slots)).size,3);
for(const slot of Object.values(slots))assert(Number.isInteger(slot)&&slot>=0&&slot<7);
const chapter=B.lesson(cfg());
assert.equal(chapter.steps.length,10);assert.equal(chapter.duration,50);
for(const step of chapter.steps)assert(step.name&&step.info);

// Independently recompute errors from the fitted affine transform. The holdout
// must not influence the 9-point RMS, even for a wrong calibration pitch.
for(const pitch of [900,995,997,1000,1004,1010,1100]){
  for(const fault of ['ok','cal']){
    const c=cfg({pitch,fault}),f=B.calibrate(c);
    assert.equal(f.points.length,9);assert(f.coeff.every(Number.isFinite));
    const [a,b,k,d,u0,v0]=f.coeff;
    function residual([u,v,x,y]){
      const [X,Y]=f.map(u,v);
      close(X,a*(u-u0)+b*(v-v0));close(Y,k*(u-u0)+d*(v-v0));
      return Math.hypot(X-x,Y-y);
    }
    close(Math.sqrt(f.points.reduce((s,p)=>s+residual(p)**2,0)/9),f.rms);
    close(residual(f.ref),f.error);
    assert(f.points.every(p=>Math.hypot(p[0]-f.ref[0],p[1]-f.ref[1])>1));
    assert.equal(!!B.issue(c),f.error>3);
    if(fault==='cal')assert(f.rms>10&&f.error>3);
    else {
      assert(f.rms<.2);
      close(f.scale,pitch/200,'X scale',.02);close(f.scaleY,pitch/200,'Y scale',.02);
      if(pitch===1000)assert(f.error<.25);
      if(Math.abs(pitch-1000)>4)assert(f.error>3);
    }
  }
}
for(const t of [11.64,12.72,14]){
  const f=sample({},t),expected=t<12?0:t<13?1:2;
  close(f.tipY,.76,'Reference contact');close(f.reference,expected);close(f.force,expected);
}
close(sample({fault:'force'}).force,2.34,'Gain error');
for(const board of boards)for(const probe of ['touch','optic']){
  const mismatch=(board==='film'&&probe==='touch')||(board==='mirror'&&probe==='optic');
  const f=sample({board,probe},17.62);
  close(f.sample,1);close(f.probeY,.66+f.stock-.013-(board==='film'&&probe==='touch'?.08:0),'First sample');
  assert.equal(!!B.issue(cfg({board,probe})),mismatch);
  if(!mismatch){
    const second=sample({board,probe},19.24);close(second.sample,1);
    close(second.probeY-f.probeY,.026,'Two reference heights');
  }
}
console.log('PASS  Nine-point affine fit, independent holdout, force zero & two loads, contact/optical height');
for(let flow=0;flow<=100;flow++){
  const f=sample({flow},32.9);
  assert.equal(f.pressure>=85,flow>=35,'Flow / switch mismatch at '+flow);
  if(flow===0)assert.equal(f.pressure,0);
}
const tray=sample({feed:'gel',fault:'release'}),leak=sample({feed:'gel',fault:'vac'}),off=sample({feed:'gel',valve:'off'});
assert(tray.release===0&&tray.open&&tray.pressure>=85);
assert(leak.release===1&&leak.open&&leak.pressure===21);
assert(off.release===1&&!off.open&&!off.pressure);
assert(!sample({},31.649).open&&sample({},31.65).open);
assert(sample({},42.629).open&&!sample({},42.63).open);
assert(sample({},43).pressure===0);
assert.deepEqual(sample({fan:false},32.7),sample({fan:true},32.7));
assert(sample({feed:'gel'},31.3).release===1&&sample({feed:'blue'},31.3).release===0);
assert(sample({feed:'blue'},32.3).bottom>sample({feed:'gel'},32.3).bottom);
console.log('PASS  101 flow settings, vacuum timing, independent ionizer and feed release');

let trials=0,fixes=0;
const seenFaults=new Set();
function recover(c){
  const states=new Set();
  while(true){
    const key=JSON.stringify(c);
    assert(!states.has(key)&&states.size<9,'Cycle resolving '+key);states.add(key);
    const err=B.issue(c);
    const bad=c.fault!=='ok'||c.pitch!==1000||c.valve==='off'||c.flow<35||c.tip!==B.tools[c.part]||
      (c.board==='film'&&c.probe==='touch')||(c.board==='mirror'&&c.probe==='optic');
    assert.equal(!!err,bad,'Missing or unexpected fault '+key);
    if(!err){
      const done=B.frame(c,50);assert(done.contact&&done.cure===1&&!done.alarm);
      return;
    }
    assert(err.reason&&err.yes&&err.no&&err.why&&err.yes!==err.no);
    assert(err.retry>=0&&err.retry<err.at&&err.retry%5===0);
    const stopped=B.frame(c,err.at);
    assert(!B.frame(c,err.at-.001).alarm);
    assert.equal(stopped.alarm?.at,err.at);
    assert.equal(B.frame(c,50).s,err.at,'Scrubbing bypassed stop');
    assert(!stopped.picked&&!stopped.contact);
    if(!seenFaults.has(err.reason))assert.deepEqual(B.frame(c,50),stopped);
    seenFaults.add(err.reason);
    const before=c;c=cfg({...c,...err.fix});fixes++;
    if(err.retry===0){assert.equal(c.old,before.tip);assert.equal(c.tip,B.tools[c.part])}
    const replay=B.frame(c,err.retry);
    assert.equal(replay.s,err.retry);assert(!replay.alarm);
    if(B.issue(c))assert(B.issue(c).at>err.at,'Fault ordering '+key);
  }
}
for(const [part] of pairs)for(const feed of feeds)for(const tip of tips)
for(const fault of ['ok','cal','force','vision','glue','offset','vac','release'])
for(const pitch of [995,1000])for(const board of boards)for(const probe of ['touch','optic'])
for(const valve of ['off','auto'])for(const flow of [0,34,35,80,100])for(const fan of [true,false]){
  recover(cfg({part,feed,tip,fault,pitch,board,probe,valve,flow,fan}));trials++;
}
console.log('PASS  '+trials+' model configurations, '+fixes+' corrections with checkpoint replays');

let frames=0;
for(const [part,tip] of pairs)for(const feed of feeds)for(const board of boards){
  const c=cfg({part,tip,feed,board,probe:board==='film'?'optic':'touch'});
  const timeline=[];
  for(let i=0;i<=3000;i++){
    const f=B.frame(c,i/60),last=timeline.at(-1);
    assert(!f.alarm);assert.equal(f.step,Math.min(9,Math.floor(i/300)));
    for(const [k,v] of Object.entries(f))if(typeof v==='number')assert(Number.isFinite(v),k);
    if(last){
      const travel=Math.hypot(f.x-last.x,f.bottom-last.bottom,f.z-last.z);
      const axis=Math.hypot(f.headX-last.headX,f.tipY-last.tipY,f.headZ-last.headZ);
      assert(travel<.09&&axis<.13,'Position jump at '+f.s+' / '+part+' / '+board);
    }
    if(f.picked){
      close(f.x,f.headX,'Pick X');close(f.z,f.headZ,'Pick Y');close(f.bottom+f.h,f.tipY,'Contact');
      assert(f.pressure>=85&&f.active===tip);
    }
    if(f.s>=42.12){close(f.x,P.bx);close(f.z,P.bz);close(f.bottom,.73+f.stock);close(f.angle,0)}
    timeline.push(f);frames++;
  }
  for(let i=3000;i>=0;i--)assert.deepEqual(B.frame(c,i/60),timeline[i]);
  assert.deepEqual(B.frame(c,-1),timeline[0]);assert.deepEqual(B.frame(c,51),timeline[3000]);
}
console.log('PASS  '+frames+' forward and reverse motion samples on three height profiles');

// Hash only visible geometry and world transforms. Hidden subassemblies may
// retain their last transform without affecting the image (for example at cure).
function snapshot(root){
  root.updateMatrixWorld(true);
  const digest=createHash('sha256'),values=[];
  root.traverseVisible(o=>{
    if(!o.isMesh)return;
    const g=o.geometry,m=o.material;
    const count=g.drawRange.count;
    assert(count===Infinity||count>=0&&count<=(g.index||g.attributes.position).count,'Invalid draw range');
    values.push(...o.matrixWorld.elements,m.color.r,m.color.g,m.color.b,m.opacity,g.drawRange.start,count===Infinity?-1:count);
    const a=g.attributes.position;
    if(a.version)digest.update(a.array);
  });
  assert(values.length&&values.every(Number.isFinite),'Invalid matrix, material, or empty frame');
  return digest.update(new Float64Array(values)).digest('hex');
}
function validate(root){
  const geos=new Set();let meshes=0;
  root.traverse(m=>{
    if(!m.isMesh)return;
    meshes++;assert(m.material.isMaterial);
    if(geos.has(m.geometry))return;
    geos.add(m.geometry);
    for(const a of Object.values(m.geometry.attributes))assert(a.array.every(Number.isFinite),'Invalid geometry');
  });
  return meshes;
}
function checkScrub(root,times,draw){
  const expected=times.map(t=>{draw(t);return snapshot(root)});
  assert(new Set(expected).size>3,'No movement in scene');
  for(let i=times.length-1;i>=0;i--){
    draw(times[i]);assert.equal(snapshot(root),expected[i],'Scene not reversible at '+times[i]);
  }
}
const sequence=(n,step)=>Array.from({length:n+1},(_,i)=>i*step);

for(const [part,tip] of pairs)for(const old of tips){
  if(old===tip)continue;
  const feed=old==='edge'||part==='cap'?'gel':'blue';
  const board=part==='die'?'fr4':part==='optic'?'film':'mirror',probe=board==='film'?'optic':'touch';
  const c=cfg({part,tip,old,feed,probe,board});
  const {root,kit,anchor}=fixture();
  const update=buildBonding(root,kit,c);
  const chuck=anchor('tip'),cam=anchor('down'),needle=anchor('needle');
  const height=anchor(probe==='touch'?'touch':'optical','close');
  const rack=anchor('magazine').parent,cell=rack.parent;
  const draw=(t,view='work')=>{
    const f=B.frame(c,t);update(f,t*1000,view);root.updateMatrixWorld(true);return f;
  };
  draw(0);
  // The right-hand gauge used to pass through the side rail at the upward
  // camera. Test real world-space extents, not only the spindle centreline.
  const rails=cell.children.filter(o=>o.isMesh).map(o=>new T.Box3().setFromObject(o))
    .filter(bounds=>bounds.min.y>3&&bounds.max.z-bounds.min.z>5&&bounds.max.x-bounds.min.x<1)
    .sort((a,b)=>a.min.x-b.min.x);
  assert(rails.length>=2,'Missing the two outer travel rails');
  const leftLimit=Math.max(...rails.filter(r=>r.max.x<0).map(r=>r.max.x));
  const rightLimit=Math.min(...rails.filter(r=>r.min.x>0).map(r=>r.min.x));
  assert(Number.isFinite(leftLimit)&&Number.isFinite(rightLimit));
  const headBox=new T.Box3();
  const die=cell.children.find(o=>o.isGroup&&Math.abs(o.position.x-P.px)<.001&&Math.abs(o.position.y-.69)<.001&&Math.abs(o.position.z-P.pz)<.001);
  assert(die,'Find selected die in source nest');
  const nests=rack.children.filter(o=>o.isGroup&&o.children.some(child=>child.isMesh&&child.geometry.type==='TorusGeometry'));
  assert.equal(nests.length,7);
  nests.forEach((obj,j)=>point(obj,[P.rx+P.gap*j,0,P.rz],'Socket '+j));
  // Locate each independent nozzle body using its common machined collar.
  const hasCollar=o=>o.isGroup&&o.children.some(child=>child.isMesh&&child.geometry.parameters?.radiusTop===.161);
  const attached=chuck.children.filter(hasCollar);
  assert.equal(attached.length,3);
  const parked=tips.map(key=>{
    let tool;nests[slots[key]].traverse(o=>{if(hasCollar(o))tool=o});
    assert(tool,'Missing '+key+' nozzle in rack');return tool;
  });
  function check(t,view){
    const f=draw(t,view);
    if(t>=45){assert(!cell.visible);return}
    const expected=t<1.53?old:t<3.43?'':tip;
    assert.equal(f.active,expected);
    headBox.setFromObject(chuck.parent);
    assert(headBox.min.x>leftLimit&&headBox.max.x<rightLimit,'Moving carriage overlaps side rails at '+t);
    point(chuck,[f.headX,f.tipY,f.headZ],'Chuck');
    point(cam,[f.headX+P.cam,null,f.headZ],'Down camera');
    point(needle,[f.headX+P.disp,null,f.headZ],'Dispense');
    point(height,[f.headX+P.probe,f.probeY,f.headZ],'Gauge');
    point(die,[f.x,f.bottom,f.z],'Part');
    tips.forEach((key,j)=>{
      assert.equal(attached[j].visible,key===expected);
      assert.equal(parked[j].visible,key!==expected);
      point(parked[j],[P.rx+P.gap*slots[key],.47,P.rz],'Parked '+key);
      if(key===expected)point(attached[j],xyz(chuck),'Held '+key);
    });
    if(f.picked){point(die,[f.headX,f.tipY-f.h,f.headZ],'Picked');close(die.rotation.y,chuck.rotation.y)}
    if(t===7.5)point(cam,[P.cx,null,P.cz],'Calibration plate');
    if(t===13.8)point(chuck,[P.fx,.76,P.fz],'Force standard');
    if(t===15.51)point(height,[P.gx,.66,P.gz],'Z datum');
    if(t===17.5)point(height,[P.bx-.68,.66+f.stock-.013,P.bz-.21],'Sample A');
    if(t===19.2)point(height,[P.bx+.68,.66+f.stock+.013,P.bz+.21],'Sample B');
    if(t===21)point(cam,[P.bx-.95,null,P.bz-.713],'Fiducial A');
    if(t===23.3)point(cam,[P.bx+.95,null,P.bz+.713],'Fiducial B');
    if(t===29.56)point(cam,[P.bx,null,P.bz],'Wet deposit inspection');
    if(t===27||t===28)point(needle,[P.bx+(part==='cap'?(t===27?-.18:.18):0),.847+f.stock,P.bz],'Dispense pad');
    if(t===37.1)point(die,[P.ux,null,P.uz],'Up camera');
    if(t===44.6)point(die,[P.bx,.73+f.stock,P.bz],'Placed component');
  }
  for(const [at,key] of [[1.53,old],[3.43,tip]]){
    check(at-.0001);
    const j=tips.indexOf(key);
    const position=xyz(attached[j].visible?attached[j]:parked[j]);
    check(at+.0001);
    point(attached[j].visible?attached[j]:parked[j],position,'Tool handoff '+key);
    point(chuck,xyz(parked[j]),'Docking '+key);
  }
  for(const at of [33,34.85,38.18,40,42.65]){
    check(at-.00001);const position=xyz(die);check(at+.00001);
    point(die,position,'Part handoff '+at,.0001);
  }
  assert(validate(root)>100);
  checkScrub(root,[0,.93,1.529,1.53,2.71,3.429,3.43,3.99,7.5,9.7,11.6,13.8,15.51,17.5,19.2,21,23.3,27,28,29.56,29.95,31.1,32.4,33.1,34.6,37.1,40.2,42.4,43,44.6,45,47,50],t=>check(t,t>=30&&t<35?'close':'work'));
}
console.log('PASS  Seven sockets, six distinct tool swaps, bilateral handoffs, camera/probe/dispense registration');

for(let i=0;i<5;i++){
  const parent=new T.Group(),crew=makeCrew(parent,i);
  assert(crew.root.parent===parent);
  const bounds=new T.Box3().setFromObject(crew.root,true),size=bounds.getSize(new T.Vector3());
  assert(Math.abs(bounds.min.y)<.02&&size.y>1.9&&size.y<2.1);
  validate(crew.root);
  crew.root.position.set(i,.27,.48);
  for(const action of ['idle','work','take','give','wave','cheer','oops']){
    checkScrub(parent,sequence(16,.115),t=>crew.pose(t,action,1));
    point(crew.root,[i,.27,.48],'Pose overwrote world placement');
  }
}
console.log('PASS  Five crew rigs, seven joint animations, repeatable seeks');

{
  const {root,kit}=fixture(),stage=buildCampus(root,kit);
  for(const key of ['actors','anchors','sites','centers'])assert.equal(stage[key].length,5,key);
  assert.equal(new Set(stage.actors).size,5);assert(validate(root)>100);
  const stops=[];
  let last;
  for(let i=0;i<=900;i++){
    const t=i/30,j=Math.min(4,Math.floor(t/6));
    stage.update(t,1000*t,j);
    const pos=new T.Vector3(...xyz(stage.carrier));
    if(i%180===0&&i<900)stops.push(pos.clone());
    if(last)assert(pos.distanceTo(last)<.51,'Carrier jump at '+t);
    if(t-6*j<4)close(pos.distanceTo(stops[j]),0,'Carrier moved during operation');
    last=pos;
  }
  assert.equal(stops.length,5);
  for(let j=1;j<5;j++)assert(stops[j].distanceTo(stops[j-1])>1);
  checkScrub(root,sequence(120,.25),t=>stage.update(t,1000*t,Math.min(4,Math.floor(t/6))));
  console.log('PASS  Campus handoffs, five distinct stops, 901 carrier samples, 121 scene seeks');
}
for(const id of ['dicing','wire','encap','test']){
  const {root,kit,pins}=fixture(),unit=otherData[id],draw=buildOtherStage(id,root,kit);
  assert.equal(unit.id,id);assert.equal(unit.steps.length,3);assert.equal(unit.duration,15);
  assert(unit.steps.every(step=>step.name&&step.info));
  assert(unit.equipment&&unit.source.startsWith('https://'));
  assert(stationWork(id).length===6&&stationWork(id).every(Number.isFinite));
  assert(pins.some(p=>p.view==='close')&&pins.some(p=>p.view==='work'));
  const meshes=validate(root);
  checkScrub(root,sequence(60,.25),seconds=>{
    const pose=stationClose(id,seconds);
    assert(pose.length===6&&pose.every(Number.isFinite));
    draw(seconds/unit.duration);
  });
  console.log('PASS  '+id+' — '+meshes+' meshes, 61 forward/reverse samples including close cameras');
}


for(const fault of ['ok','force']){
  const lock=sample({fault},14.1).forceCal;
  assert.equal(lock.ready,3);
  close(lock.slope,.804);
  close(lock.check,fault==='ok'?1.708:1.98136);
  close(lock.error,fault==='ok'?0:.34);
  for(const [t,n] of [[11.4,0],[11.88,1],[12.64,2],[13.9,3]])assert.equal(sample({fault},t).forceCal.ready,n);
}
for(const [part,tip] of pairs){
  for(let i=2850;i<=3100;i++){
    const f=sample({part,tip},i/100);
    const clearance=Math.hypot(f.headX-(-2.971+2.551*f.pickupCam),f.headZ-P.pz);
    if(clearance<.55)assert(f.tipY>1.8,'Retractable feed imager clearance at '+f.s);
  }
  const pick=sample({part,tip},42.42);close(pick.bondForce,pick.targetForce);
  close(sample({part,tip},43.2).bondForce,0);
}
console.log('PASS  Reference Z block, force conversion, independent test load, nozzle clearance above feed imager');


const shifted=sample({fault:'offset'});
assert(shifted.wet.ready&&shifted.alarm&&shifted.wet.x>119&&shifted.wet.x<121);
close(shifted.headX+P.cam,P.bx);
close(shifted.headZ,P.bz);
close(sample({fault:'offset'},26.83).dispX,P.bx+shifted.shift);
console.log('PASS  Image-space offset propagated through fitted calibration, physical dispense motion and verification');
