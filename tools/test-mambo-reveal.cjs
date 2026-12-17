'use strict';
// Offline rig test. No audio device, playback runtime or browser is used.
const {strict:assert}=require('node:assert');
const fs=require('node:fs'),path=require('node:path');
const {makeModel}=require('./export-mambo.cjs');
makeModel();require('../relay/cast.js');
const T=global.THREE,stage=new T.Group();
const actors=[window.makeMambo(stage),...Array.from({length:6},(_,i)=>window.makeCrew(stage,i,true))];
function snapshot(actor,time,action){
  actor.pose(time,action,1);
  actor.root.updateMatrixWorld(true);
  let face;
  const transforms=[];
  actor.root.traverseVisible(node=>{
    assert(node.matrixWorld.elements.every(Number.isFinite));
    transforms.push(node.matrixWorld.elements.slice());
    if(node.material?.map?.name?.startsWith('Amber'))face=node.material.map.image.toBuffer('image/png');
  });
  assert(face&&transforms.length>12);
  return {transforms,face};
}
for(const actor of actors){
  const normal=snapshot(actor,0,'reference');
  const blush=snapshot(actor,.59,'reference');
  const bright=snapshot(actor,.38,'jackpot');
  const landed=snapshot(actor,.93,'jackpot');
  assert(!bright.face.equals(normal.face));
  assert(!blush.face.equals(normal.face));
  assert(!bright.face.equals(landed.face));
  assert.deepEqual(snapshot(actor,.38,'jackpot'),bright);
  assert.deepEqual(snapshot(actor,0,'reference'),normal);
  if(actor.rig){
    assert(actor.root.getObjectByName('Suit • piped jacket'));
    assert.equal(actor.rig.legs.length,2);
  }
}
const code=fs.readFileSync(path.join(__dirname,'../relay/mambo-stage.js'),'utf8');
const build=new Function('THREE',code.slice(code.indexOf('function prizeChips('),code.indexOf('function theater()'))+'\nreturn prizeChips;')(T);
const prizes=new T.Group(),sample=build(prizes);
assert.equal(prizes.children.length,5);
assert.equal(new Set(prizes.children.map(c=>c.geometry)).size,1);
for(const width of [1.45,2.15,3.24]){
  for(let i=0;i<90;i++){
    sample(i/40,true,width);
    for(const obj of prizes.children)if(obj.visible){
      assert(obj.position.toArray().every(Number.isFinite));
      assert(Math.abs(obj.position.x)<width/2);
      assert(obj.position.y>.3&&obj.position.y<2.2);
    }
  }
}
sample(.48,true,2.7);
assert(prizes.children.every(c=>c.visible));
sample(.48,false,2.7);
assert(prizes.children.every(c=>!c.visible));
console.log('PASS  Seven reversible star-eye and cheek poses, shared geometry, 270 orbit samples and cleanup');
