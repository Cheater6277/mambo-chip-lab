(function(){
'use strict';
const moves=[
  ['mambo','曼波摇摆','M6 12Q9 9 11 12M14 12Q16 9 18 12M9 15Q13 19 16 14'],
  ['honey','哈吉米步','M7 12l3-1m5 0 3 1M10 16q2 2 5-1M4 3l1 4 4-1'],
  ['smug','欠欠偷笑','M6 10l5 1M14 11l5-1M8 11v2m8-2v2M9 16q2 2 4 0q2 2 4-1'],
  ['reference','捧脸','M8 9v3m8-3v3M9 15q3 4 6 0ZM4 19l2-3m14 3-2-3'],
  ['wink','吐舌比耶','M7 9v3m11-3-4 2 4 2M9 15q3 1 6 0q0 5-3 4t-3-4'],
  ['oops','吓一跳','M6 9l4 2-4 2m12-4-4 2 4 2M9 18q3-6 6 0Z'],
  ['cheer','欢呼','M6 12q2-4 4 0m4 0q2-4 4 0M9 15q3 6 6 0Z'],
  ['work','盯紧工位','M6 9l4 1m8-1-4 1M8 11v1m8-1v1M10 16h4']
];
const cues={mambo:'mambo',yay:'cheer',laugh:'smug',wow:'wink',duang:'honey',dou:'oops',aminos:'reference'};
const poseVoice={...Object.fromEntries(Object.entries(cues).map(([k,v])=>[v,k])),work:'duang'};
// Lead with the wind-up. Times are in the animation's 4 s loop, not audio offsets.
const startPose={mambo:.05,cheer:.025,smug:.51,wink:.32,honey:0,oops:.04,reference:0,work:.05};
const roster=['曼波','小芯','薄荷','麦穗','紫苏','桃乐'];
const specialties=['舞台领舞','工艺操作','视觉对位','引线键合','模塑包封','成品测试'];
// Build the chips only on the first discovery. All five share one indexed
// mesh, including the exposed die, terminals and the two sparkles.
function prizeChips(scene){
  const pos=[],rgb=[],ids=[];
  function tile(x,y,z,w,h,d,color){
    const start=pos.length/3,c=new THREE.Color(color);
    for(let n=0;n<8;n++){
      pos.push(x+w*((n&1)-.5),y+h*(((n>>1)&1)-.5),z+d*((n>>2)-.5));
      const tone=n>>2?1:.44;
      rgb.push(c.r*tone,c.g*tone,c.b*tone);
    }
    for(const i of [0,1,2,1,2,3,4,5,6,5,6,7,0,1,4,1,4,5,2,3,6,3,6,7,0,2,4,2,4,6,1,3,5,3,5,7])ids.push(start+i);
  }
  tile(0,0,0,1,1,.22,0x341e75);
  tile(0,0,.12,.83,.83,.06,0x8969e5);
  tile(0,0,.17,.61,.61,.066,0xffcd62);
  tile(0,0,.22,.49,.49,.05,0x4cffff);
  for(const s of [-1,1])for(const t of [-.31,0,.31]){
    tile(t,.57*s,0,.12,.22,.10,0xffda70);
    tile(.57*s,t,0,.22,.12,.10,0xffda70);
  }
  for(const [x,y,k] of [[.49,.49,1],[-.25,-.21,.55]]){
    tile(x,y,.29,.52*k,.07*k,.06,0xfffae5);tile(x,y,.29,.07*k,.52*k,.06,0xfffae5);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  geo.setIndex(ids);
  const mat=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
  const chips=Array.from({length:5},()=>{
    const chip=new THREE.Mesh(geo,mat);scene.add(chip);chip.name='Lucky die';return chip;
  });
  return (time,on,span)=>{
    const reveal=on?window.dieReveal(time):null;
    const narrow=Math.min(1,span/2.36);
    chips.forEach((chip,i)=>{
      const pop=reveal?.shine||0;
      chip.visible=pop>.003;
      if(!chip.visible)return;
      const a=i*1.25664+2.24*time,depth=(Math.cos(a)+1)*.5;
      const radius=(.51+.42*pop)*narrow;
      // On the near arc the dies sweep across the hem, clear of the face.
      chip.position.set(radius*Math.sin(a),1.25-.79*Math.cos(a)+.08*Math.sin(time*10+i),Math.cos(a)*.8);
      chip.rotation.set(.2*Math.sin(a),Math.sin(4*time+i)*.59,time*3+i*.65);
      chip.scale.setScalar((.108+.062*depth)*pop);
    });
  };
}
function theater(){
  const host=panel('曼波剧场');
  score.stop();
  const lines=MAMBO_BANK.keys;
  const lips=(k,name)=>`<button type="button" data-voice="${k}" aria-label="试听${name}" aria-pressed="false">${icon('play')}<span>${name}</span></button>`;
  host.innerHTML=`<section class="showRoom">
    <div class="nightSky">
      <div class="skyRings"></div>
      ${Array.from({length:23},(_,i)=>`<b class="starDot" style="left:${(26+i*47)%95+2}%;top:${5+(i*31)%72}%;--z:${i%4===0?14:4+i%3}px;animation-delay:${-i*.79}s"></b>`).join('')}
      <div class="mPlatform"><i></i></div><div class="mShade"></div>
      <canvas tabindex="0" role="button" aria-label="立体角色，拖动旋转，单击切换动作，连击三次触发彩蛋"></canvas>
      <div class="costume" aria-live="polite"><b>曼波</b><span>舞台领舞</span></div>
      <div class="mLens"><button data-ctl="zoom" title="切换特写" aria-label="切换特写">${icon('expand')}</button><button data-ctl="front" title="正面" aria-label="回到正面">${icon('reset')}</button></div>
      <div class="mFX" aria-hidden="true"></div>
      <div class="mFoot"><button data-ctl="freeze" aria-label="暂停动作">${icon('pause')}</button><input aria-label="动作进度" type="range" min="0" max="4" value="0" step="0.01"><output>0.0 s</output><button data-ctl="turn" aria-pressed="false">自动旋转</button></div>
    </div>
    <div class="mChoices">
      <div class="mRow"><strong>今天谁带班？</strong><button class="dispatchCrew" data-ctl="dispatch">换上无尘服去固晶 →</button></div>
      <div class="mRoster">${roster.map((name,i)=>`<button data-fit="${i}" aria-pressed="${i===0}" style="--badge:${['#9964b4','#2473ed','#009d83','#e88715','#7545d1','#df4676'][i]}"><i>${['♪','★','◆','⬢','✦','✿'][i]}</i>${name}</button>`).join('')}</div>
      <div class="mRow"><strong>表情与动作</strong><small>拖动旋转 · 连点她三下 ✦</small></div>
      <div class="mMoves">${moves.map(([id,name,m])=>`<button data-pose="${id}" aria-pressed="${id==='smug'}"><svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="${m}"/></svg>${name}</button>`).join('')}</div>
      <div class="mRow"><strong>声音排练</strong><small>已内置 ${lines.length} 段 · ${MAMBO_BANK.source}</small></div>
      <div class="mAudition">${lines.map(k=>lips(k,score.label(k))).join('')}</div>
      <div class="mSoundLine"><span aria-hidden="true" class="mBars"></span><div class="mStatus" role="status"></div></div>
    </div>
  </section>`;
  const el=sel=>host.querySelector(sel),all=sel=>host.querySelectorAll(sel);
  const box=el('.nightSky'),canvas=el('canvas'),slider=el('input[type=range]'),out=el('output'),shadow=el('.mShade'),fx=el('.mFX'),info=el('.mStatus');
  const ctl=k=>el('[data-ctl="'+k+'"]');
  const bars=el('.mBars');
  function cueWave(k){
    const levels=MAMBO_BANK.levels[k];
    bars.innerHTML=Array.from({length:30},(_,i)=>{
      const level=levels[Math.floor(i*levels.length/30)];
      return `<i style="--i:${i};height:${Math.round(3+level*.18)}px"></i>`;
    }).join('');
    bars.style.setProperty('--heard','0');
  }
  const hint=score.enabled?'点动作，听她接话':'已静音 · 仍可点音效试听';
  info.textContent=hint;cueWave('laugh');
  let audition=k=>score.speak(k,1,true).catch(()=>info.textContent='请再次点击试听');
  all('[data-voice]').forEach(b=>{
    const k=b.dataset.voice;
    b.title=MAMBO_BANK.files[k]+' · '+MAMBO_BANK.lengths[k].toFixed(2)+' s';
    b.onclick=()=>audition(k);
  });
  let renderer;
  try{renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true})}
  catch(err){box.innerHTML='<p>请开启浏览器的硬件加速以查看立体模型。</p>';all('[data-pose],[data-fit],[data-ctl=dispatch]').forEach(b=>b.disabled=true);clean=()=>score.stop();return}
  const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,.01,25);
  scene.add(new THREE.HemisphereLight(0xfffcfc,0xffdbef,1.91));
  const lamp=new THREE.DirectionalLight(0xffffff,2.12);lamp.position.set(-3,5,4);scene.add(lamp);
  const models=[makeMambo(scene)];
  let actor=models[0],suit=0,yaw=0,turning=false,zoom=0,target=0,press=null,motion='smug',time=.81,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cut=null,frame,last=0,w=1,h=1,wasPlaying=false,voiceKey='',ticket=0;
  let burst=null,taps=0,tappedAt=0;
  function resize(){
    w=box.clientWidth||1;h=box.clientHeight||1;
    renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.setSize(w,h,false);
  }
  const obs=new ResizeObserver(resize);obs.observe(box);resize();
  const pressed=(key,value)=>all('[data-'+key+']').forEach(n=>n.setAttribute('aria-pressed',n.dataset[key]===String(value)));
  function freeze(b){
    still=b;const button=ctl('freeze');button.innerHTML=icon(b?'play':'pause');
    button.setAttribute('aria-label',b?'继续动作':'暂停动作');
  }
  freeze(still);
  function pauseVoice(){
    ticket++;score.stop();voiceKey='';wasPlaying=false;
    pressed('voice','');info.textContent=hint;bars.style.setProperty('--heard','0');
  }
  function choose(id,phase=0){
    pauseVoice();
    box.classList.toggle('mPrize',id==='jackpot');
    const joints=[];
    actor.root.traverseVisible(o=>{
      if(o!==actor.root)joints.push([o,o.position.clone(),o.quaternion.clone(),o.scale.clone()]);
    });
    cut={joints,age:0};
    motion=id;time=phase;freeze(false);
    pressed('pose',id);
  }
  function perform(id){
    if(score.enabled)say(poseVoice[id],id);
    else choose(id,startPose[id]);
  }
  function say(k,id=cues[k]){
    choose(id,startPose[id]);
    const seq=++ticket;
    voiceKey=k;pressed('voice',k);cueWave(k);
    info.textContent=score.label(k)+'  ·  '+MAMBO_BANK.lengths[k].toFixed(2)+' s';
    score.speak(k,1,true).then(()=>{if(seq===ticket)wasPlaying=true}).catch(()=>{if(seq===ticket){pauseVoice();info.textContent='播放失败，请再点击一次'}});
  }
  function draw(now){
    const dt=last?Math.min(.095,(now-last)/1000):0;
    last=now;frame=requestAnimationFrame(draw);
    if(document.hidden)return;
    if(turning)yaw+=dt*.77;
    if(!still&&!voiceKey)time=(time+dt)%4;
    zoom+=(target-zoom)*(1-Math.exp(-dt*10));
    const spoken=window.mamboSpeech?.();
    if(spoken&&voiceKey){
      wasPlaying=true;
      const progress=Math.min(1,spoken.time/spoken.duration);
      // Drive the pose and waveform from the audio playhead. A slow first
      // frame or late decode cannot advance the character ahead of her voice.
      time=((startPose[motion]||0)+spoken.time)%4;
      bars.style.setProperty('--heard',Math.round(progress*30));
    }else if(wasPlaying)pauseVoice();
    if(motion==='jackpot'&&time>2.25&&!still)choose('smug',.68);
    actor.root.rotation.y=yaw;
    actor.pose(time,motion,1,spoken);
    if(cut){
      cut.age+=dt;
      const u=Math.min(1,cut.age/.19),back=1-u*u*(3-2*u);
      for(const [o,p,q,s] of cut.joints){
        o.position.lerp(p,back);o.quaternion.slerp(q,back);o.scale.lerp(s,back);
      }
      if(u>=1)cut=null;
    }
    const base=innerWidth<=757?(suit?2.91:2.79):2.64;
    const span=Math.max(base+(1.605-base)*zoom,(1.60-zoom*.19)*h/w);
    const center=span*(innerWidth<=757?.34:.382);
    const y=center+zoom*((suit?1.427:1.375)-center);
    Object.assign(cam,{left:-span*w/h/2,right:span*w/h/2,top:span/2,bottom:-span/2});
    cam.position.set(.03,y,7);cam.lookAt(.03,y,0);cam.updateProjectionMatrix();
    burst?.(time,motion==='jackpot',span*w/h);
    shadow.style.opacity=String((1-zoom)*(motion==='cheer'?.45+.36*Math.cos(time*8.23):.87));
    el('.mPlatform').style.transform=`translate(-50%,${zoom*230}%)`;
    slider.value=time;out.textContent=time.toFixed(1)+' s';
    const first=motion==='smug'&&time>.53&&time<1.47,second=motion==='wink'&&time>.49&&time<1.96;
    const mark=spoken&&voiceKey?score.label(voiceKey):motion==='jackpot'?'芯片雨！':motion==='honey'?['哈','吉','米～','♫'][Math.floor((time%2)*2)]:motion==='mambo'?(time%1<.38?'曼波！':'♪'):motion==='oops'&&time%1.8<.79?'!?':first?'哼哼':second?'✦':motion==='cheer'&&time%1.53<.66?'♪':'';
    fx.classList.toggle('longLine',mark.length>=5);
    const visible=mark&&!target&&Math.cos(yaw)>.68?mark:'';
    if(fx.textContent!==visible){fx.textContent=visible;fx.classList.toggle('isShown',!!visible)}
    renderer.render(scene,cam);
  }
  function spin(which){turning=which;ctl('turn').setAttribute('aria-pressed',turning)}
  function magnify(value){target=+value;ctl('zoom').innerHTML=icon(target?'shrink':'expand');ctl('zoom').setAttribute('aria-pressed',!!target)}
  ctl('zoom').onclick=()=>magnify(!target);
  ctl('front').onclick=()=>{spin(false);yaw=0;magnify(false)};
  ctl('turn').onclick=()=>spin(!turning);
  ctl('freeze').onclick=()=>{pauseVoice();freeze(!still)};
  slider.oninput=()=>{cut=null;pauseVoice();freeze(true);time=+slider.value};
  all('[data-pose]').forEach(button=>button.onclick=()=>perform(button.dataset.pose));
  audition=say;
  function selectCast(index){
    suit=index;
    models[suit]??=makeCrew(scene,suit-1,true);
    actor.root.visible=false;actor=models[suit];actor.root.visible=true;pressed('fit',suit);
    el('.costume b').textContent=roster[suit];
    el('.costume span').textContent=specialties[suit];
    ctl('dispatch').textContent=suit?'让'+roster[suit]+'去固晶 →':'换上无尘服去固晶 →';
    choose(['smug','work','wink','honey','mambo','cheer'][suit],.68);
  }
  all('[data-fit]').forEach(button=>button.onclick=()=>selectCast(+button.dataset.fit));
  ctl('dispatch').onclick=()=>{
    window.dutyIndex=suit===0?5:suit-1;
    window.dutyName=roster[suit];
    $('panel').close();cleanup();
    if(!bonding()||walk.visible()||factory.visible()||twin.visible())enter('bonding');
    else {world?.mount(data,cfg);changeView('shell',true);setTime(t,true)}
    score.fx('pop');
  };
  function poke(){
    const now=performance.now();
    taps=now-tappedAt<465?taps+1:1;tappedAt=now;
    if(taps===3){
      taps=0;
      burst??=prizeChips(scene);
      spin(false);yaw=0;magnify(false);
      if(score.enabled)say('yay','jackpot');else choose('jackpot');
      return;
    }
    const n=moves.findIndex(([m])=>m===motion);
    const id=moves[(n+1)%moves.length][0];
    perform(id);
  }
  canvas.onpointerdown=e=>{if(!e.isPrimary)return;canvas.setPointerCapture(e.pointerId);spin(false);press=[e.clientX,e.clientY,yaw]};
  canvas.onpointermove=e=>{if(press&&e.isPrimary)yaw=press[2]+(e.clientX-press[0])*5.5/w};
  canvas.onpointerup=e=>{if(!press||!e.isPrimary)return;if(Math.hypot(e.clientX-press[0],e.clientY-press[1])<6)poke();press=null};
  canvas.onpointercancel=()=>press=null;
  canvas.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){if(!e.repeat)poke();e.preventDefault()}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){spin(false);yaw+=e.key==='ArrowLeft'?-.19:.19;e.preventDefault()}
  };
  canvas.onwheel=e=>{e.preventDefault();magnify(e.deltaY<0)};
  frame=requestAnimationFrame(draw);
  clean=()=>{
    cancelAnimationFrame(frame);obs.disconnect();score.stop();ticket++;
    const cache=new Set(),drop=v=>{if(v&&!cache.has(v)){cache.add(v);v.dispose()}};
    scene.traverse(o=>{drop(o.geometry);for(const m of [].concat(o.material||[])){drop(m.map);drop(m)}});
    renderer.dispose();renderer.forceContextLoss();
    if(location.hash==='#mambo')history.replaceState(null,'','#'+stationId);
  };
}
$('theaterButton').onclick=theater;
if(location.hash==='#mambo')theater();
window.addEventListener('hashchange',()=>{if(location.hash==='#mambo')theater()});
})();
