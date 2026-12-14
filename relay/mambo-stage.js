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
const cues={mambo:'mambo',yay:'cheer',laugh:'smug',wow:'wink',duang:'honey',dou:'oops',aminos:'oops'};
const roster=['曼波','小芯','薄荷','麦穗','紫苏','桃乐'];
const specialties=['舞台领舞','工艺操作','视觉对位','引线键合','模塑包封','成品测试'];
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
      <canvas tabindex="0" role="img" aria-label="立体角色，左右拖动旋转，点击切换动作"></canvas>
      <div class="costume" aria-live="polite"><b>曼波</b><span>舞台领舞</span></div>
      <div class="mLens"><button data-ctl="zoom" title="切换特写" aria-label="切换特写">${icon('expand')}</button><button data-ctl="front" title="正面" aria-label="回到正面">${icon('reset')}</button></div>
      <div class="mFX" aria-hidden="true"></div>
      <div class="mFoot"><button data-ctl="freeze" aria-label="暂停动作">${icon('pause')}</button><input aria-label="动作进度" type="range" min="0" max="4" value="0" step="0.01"><output>0.0 s</output><button data-ctl="turn" aria-pressed="false">自动旋转</button></div>
    </div>
    <div class="mChoices">
      <div class="mRow"><strong>今天谁带班？</strong><button class="dispatchCrew" data-ctl="dispatch">换上无尘服去固晶 →</button></div>
      <div class="mRoster">${roster.map((name,i)=>`<button data-fit="${i}" aria-pressed="${i===0}" style="--badge:${['#9964b4','#2473ed','#009d83','#e88715','#7545d1','#df4676'][i]}"><i>${['♪','★','◆','⬢','✦','✿'][i]}</i>${name}</button>`).join('')}</div>
      <div class="mRow"><strong>表情与动作</strong><small>拖动旋转 · 点她试试</small></div>
      <div class="mMoves">${moves.map(([id,name,m])=>`<button data-pose="${id}" aria-pressed="${id==='smug'}"><svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="${m}"/></svg>${name}</button>`).join('')}</div>
      <div class="mRow"><strong>声音排练</strong><small id="voiceSource"></small></div>
      <div class="mAudition"></div>
      <div class="mImport"><button data-ctl="load">导入 MP3</button><button data-ctl="resetAudio" hidden>恢复</button><input type="file" hidden multiple accept="audio/mpeg,.mp3"><button data-ctl="files" aria-expanded="false">文件名</button><small>仅本页 · 不上传</small></div>
      <div class="mFiles" hidden>可多选，单段 0.08 至 6 秒，最多 1 MiB。<br>${Object.values(MAMBO_BANK.files).join('　')}</div>
      <div class="mStatus" role="status">点音效试听，动作和口型跟着走</div>
    </div>
  </section>`;
  const el=sel=>host.querySelector(sel),all=sel=>host.querySelectorAll(sel);
  const box=el('.nightSky'),canvas=el('canvas'),slider=el('input[type=range]'),out=el('output'),shadow=el('.mShade'),fx=el('.mFX'),info=el('.mStatus');
  const ctl=k=>el('[data-ctl="'+k+'"]');
  const input=el('input[type=file]');
  let audition=k=>score.speak(k,1,true).catch(()=>info.textContent='请再次点击试听');
  function soundboard(){
    el('#voiceSource').textContent=MAMBO_BANK.source;
    el('.mAudition').innerHTML=lines.map(k=>lips(k,score.label(k))).join('');
    all('[data-voice]').forEach(b=>{
      const k=b.dataset.voice;
      b.title=MAMBO_BANK.files[k]+' · '+MAMBO_BANK.lengths[k].toFixed(2)+' s';
      b.onclick=()=>audition(k);
    });
    ctl('resetAudio').hidden=!MAMBO_BANK.source.startsWith('本地音效');
  }
  soundboard();
  ctl('load').title=Object.values(MAMBO_BANK.files).join(' / ');
  ctl('files').onclick=()=>{
    const help=el('.mFiles');
    help.hidden=!help.hidden;ctl('files').setAttribute('aria-expanded',String(!help.hidden));
    if(!help.hidden)help.scrollIntoView({block:'nearest'});
  };
  ctl('load').onclick=()=>input.click();
  input.onchange=async()=>{
    if(!input.files.length)return;
    ctl('load').disabled=ctl('resetAudio').disabled=true;
    info.textContent='正在读取口型节拍…';
    try{
      const {total}=await score.importAudio(input.files);
      soundboard();info.textContent='已替换 '+total+' / 7 段，点上方按钮试听';
    }catch(e){info.textContent=e.message}
    finally{input.value='';ctl('load').disabled=ctl('resetAudio').disabled=false}
  };
  ctl('resetAudio').onclick=()=>{score.resetAudio();soundboard();info.textContent='已恢复内置声音'};
  let renderer;
  try{renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true})}
  catch(err){box.innerHTML='<p>请开启浏览器的硬件加速以查看立体模型。</p>';all('[data-pose],[data-fit],[data-ctl=dispatch]').forEach(b=>b.disabled=true);clean=()=>score.stop();return}
  const scene=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,.01,25);
  scene.add(new THREE.HemisphereLight(0xfffcfc,0xffdbef,1.91));
  const lamp=new THREE.DirectionalLight(0xffffff,2.12);lamp.position.set(-3,5,4);scene.add(lamp);
  const models=[makeMambo(scene)];
  let actor=models[0],suit=0,yaw=0,turning=false,zoom=0,target=0,press=null,motion='smug',time=.81,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cut=null,frame,last=0,w=1,h=1,wasPlaying=false,voiceKey='',ticket=0;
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
    pressed('voice','');info.textContent='';
  }
  function choose(id,phase=0){
    pauseVoice();
    const joints=[];
    actor.root.traverseVisible(o=>{
      if(o!==actor.root)joints.push([o,o.position.clone(),o.quaternion.clone(),o.scale.clone()]);
    });
    cut={joints,age:0};
    motion=id;time=phase;freeze(false);
    pressed('pose',id);
  }
  function say(k){
    choose(cues[k],.12);
    const seq=++ticket;
    voiceKey=k;pressed('voice',k);
    info.textContent=score.label(k)+'  ·  '+MAMBO_BANK.lengths[k].toFixed(2)+' s';
    score.speak(k,1,true).catch(()=>{if(seq===ticket){pauseVoice();info.textContent='播放失败，请再点击一次'}});
  }
  function draw(now){
    const dt=last?Math.min(.095,(now-last)/1000):0;
    last=now;frame=requestAnimationFrame(draw);
    if(document.hidden)return;
    if(turning)yaw+=dt*.77;
    if(!still)time=(time+dt)%4;
    zoom+=(target-zoom)*(1-Math.exp(-dt*10));
    const spoken=window.mamboSpeech?.();
    if(spoken&&voiceKey){wasPlaying=true;time=(spoken.time+.12)%4}
    else if(wasPlaying){
      pauseVoice();
      if(!moves.some(([m])=>m===motion))choose('smug',0);
    }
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
    shadow.style.opacity=String((1-zoom)*(motion==='cheer'?.45+.36*Math.cos(time*8.23):.87));
    el('.mPlatform').style.transform=`translate(-50%,${zoom*230}%)`;
    slider.value=time;out.textContent=time.toFixed(1)+' s';
    const first=motion==='smug'&&time>.53&&time<1.47,second=motion==='wink'&&time>.49&&time<1.96;
    const mark=motion==='honey'?['哈','吉','米～','♫'][Math.floor((time%2)*2)]:motion==='mambo'?(time%1<.38?'曼波！':'♪'):motion==='oops'&&time%1.8<.79?'!?':first?'哼哼':second?'✦':motion==='cheer'&&time%1.53<.66?'♪':'';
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
  all('[data-pose]').forEach(button=>button.onclick=()=>choose(button.dataset.pose));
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
    if(!bonding())enter('bonding');
    else {world?.mount(data,cfg);changeView('shell',true);setTime(t,true)}
    score.fx('pop');
  };
  function poke(){
    const n=moves.findIndex(([m])=>m===motion);
    const id=moves[(n+1)%moves.length][0];
    choose(id,.09);score.fx(id==='oops'?'oops':'pop');
  }
  canvas.onpointerdown=e=>{if(!e.isPrimary)return;canvas.setPointerCapture(e.pointerId);spin(false);press=[e.clientX,e.clientY,yaw]};
  canvas.onpointermove=e=>{if(press&&e.isPrimary)yaw=press[2]+(e.clientX-press[0])*5.5/w};
  canvas.onpointerup=e=>{if(!press||!e.isPrimary)return;if(Math.hypot(e.clientX-press[0],e.clientY-press[1])<6)poke();press=null};
  canvas.onpointercancel=()=>press=null;
  canvas.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){poke();e.preventDefault()}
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
