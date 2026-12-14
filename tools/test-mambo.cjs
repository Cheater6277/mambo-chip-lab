'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {makeModel}=require('./export-mambo.cjs');
const read=k=>fs.readFileSync(path.join(__dirname,'..',k));
makeModel();
require('../relay/cast.js');
const V=global.THREE;
const bank=new Function(String(read('relay/voice-data.js'))+'\nreturn MAMBO_BANK;')();
const publicFile=String(read('dist/index.html'));
const local=fs.existsSync(path.join(__dirname,'../relay/voice-local.js'));
assert.equal(bank.keys.length,7);
assert.equal(bank.source,'芯片拟声');
assert(!/data:audio\/(?:wav|mpeg);base64,[a-z0-9+/]{30}/i.test(publicFile));
if(local){
  const pack=new Function(String(read('relay/voice-data.js'))+'\n'+String(read('relay/voice-local.js'))+'\nreturn MAMBO_BANK;')();
  const oneFile=String(read('小芯接力站.html'));
  assert.equal(pack.source,'MamboAudio');
  for(const id of pack.keys){
    assert(oneFile.includes(pack.urls[id]));
    assert(!publicFile.includes(pack.urls[id]));
    assert(Math.abs(pack.levels[id].length/pack.fps-pack.lengths[id])<.035);
  }
}
console.log('PASS  Public synth and local MP3 builds isolated');
const root=new V.Group(),sets=[window.makeMambo(root),...Array.from({length:6},(_,i)=>window.makeCrew(root,i,true)),window.makeCrew(root,1)];
function state(model){
  const h=crypto.createHash('sha256');
  let count=0,painted=false;
  model.root.updateMatrixWorld();
  model.root.traverseVisible(o=>{
    assert(o.matrixWorld.elements.every(Number.isFinite),o.name);
    h.update(JSON.stringify(o.matrixWorld.elements));
    if(o.isMesh){
      count++;
      if(o.material.map?.name?.startsWith('Amber')){
        h.update(o.material.map.image.toBuffer('image/png'));painted=true;
      }
    }
  });
  assert(painted&&count>5);
  return h.digest('hex');
}
for(const [i,a] of sets.entries()){
  a.pose(0,'reference');const normal=state(a);
  a.pose(.92,'smug');const smirk=state(a);
  a.pose(.92,'smug',1,{level:.48,mouth:'vowel'});
  assert.notEqual(state(a),smirk);
  const poses=new Set();
  for(const m of ['smug','wink','oops','cheer','reference','work','mambo','honey']){
    for(let j=0;j<=12;j++){
      a.pose(j/3,m,1);a.root.updateMatrixWorld(true);
      a.root.traverseVisible(o=>assert(o.matrixWorld.elements.every(Number.isFinite)));
    }
    a.pose(.92,m,1);poses.add(state(a));
  }
  assert.equal(poses.size,8);
  a.pose(.92,'smug');assert.equal(state(a),smirk);
  a.pose(0,'reference');assert.equal(state(a),normal);
  console.log('PASS  Actor '+i+' · all eight poses, speech response, deterministic seeking and expression texture');
}
const voices=[];
class AudioMock{
  constructor(src){this.src=src;this.paused=true;voices.push(this)}
  play(){this.paused=false;return Promise.resolve()}
  pause(){this.paused=true}
}
const tag={classList:{add(){},remove(){}}};
const doc={addEventListener(){},getElementById:()=>tag};
const score=new Function('MAMBO_BANK','Audio','document',String(read('relay/scores.js'))+'\nreturn makeScore();')(bank,AudioMock,doc);
score.cross('campus',10.7,11,1);
assert.equal(window.mamboSpeech().key,'send');
score.cross('campus',28.7,29.8,4);
assert.equal(window.mamboSpeech().key,'reference');
assert.equal(window.mamboSpeech().index,1);
assert.equal(voices.filter(v=>!v.paused).length,1);
score.toggle();
assert.equal(window.mamboSpeech(),null);
score.speak('ah',1,true);
assert.equal(window.mamboSpeech().key,'ah');
score.stop();
score.speak('wow',1);
assert.equal(window.mamboSpeech(),null);
console.log('PASS  Speaker attribution, single clip at a time, explicit audition preserves mute');
