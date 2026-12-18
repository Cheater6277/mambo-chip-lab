'use strict';
const $=id=>document.getElementById(id);
const paths={
  screen:'<rect x="2" y="4" width="20" height="14" rx="3"/><path d="M8 21h8M10 8l5 3-5 3Z"/>',
  map:'<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15M15 6v15"/>',
  book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
  help:'<circle cx="12" cy="12" r="9.5"/><path d="M9.2 9a2.9 2.9 0 1 1 4.4 2.5Q12 12.3 12 14M12 17v.2"/>',
  mute:'<path d="M11 4 5.5 9H2.5v6h3l5.5 5ZM16 10l5 5m-5 0 5-5"/>',
  sound:'<path d="M11 4 5.5 9H2.5v6h3l5.5 5ZM15 8q4 4 0 8M18 5q7 7 0 14"/>',
  video:'<rect x="2" y="4" width="20" height="16" rx="3"/><path fill="currentColor" d="M10 9l5 3-5 3Z"/>',
  hand:'<path d="M8 12V5a1.7 1.7 0 0 1 3.4 0v6-2a1.6 1.6 0 1 1 3.2 0v2.5-1.1a1.6 1.6 0 1 1 3.2 0v2-1a1.6 1.6 0 1 1 3.2 0v4A6.6 6.6 0 0 1 14.4 22h-2a6 6 0 0 1-4.7-2.2l-4.4-5.4a1.8 1.8 0 0 1 2.6-2.5L8 14Zm-5-8 1.4 1.3M5.6 1l.6 1.2"/>',
  tag:'<path d="M3 4a1 1 0 0 1 1-1h8l9 9a2 2 0 0 1 0 3l-6 6a2 2 0 0 1-3 0l-9-9Z"/><circle cx="8" cy="8" r="1.4"/>',
  expand:'<path d="M3 9V3h6M15 3h6v6M3 15v6h6m6 0h6v-6"/>',
  shrink:'<path d="M9 3v6H3M21 9h-6V3M9 21v-6H3m18 0h-6v6"/>',
  library:'<path d="M4 4h4v16H4zm6 0h4v16h-4zm6 1 3-1 3 15-3 1zM4 15h10"/>',
  play:'<path fill="currentColor" d="M6 4.4q0-1.5 1.4-.8l12.4 7.5q1.4.9 0 1.8L7.4 20.4q-1.4.7-1.4-.8Z"/>',
  pause:'<path stroke-width="4" d="M8 5v14M16 5v14"/>',
  prev:'<path d="M5 5v14M19 5l-11 7 11 7Z" fill="currentColor"/>',
  next:'<path d="M19 5v14M5 5l11 7-11 7Z" fill="currentColor"/>',
  reset:'<path d="M4 11a8.5 8.5 0 1 1 2 7M4 5v6h6"/>',
  check:'<path d="M4.5 12 10 17.5 20 6.5"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  up:'<path d="m6 15 6-6 6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',
  left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',
  external:'<path d="M10 5H4v15h15v-6M13 3h8v8M21 3l-10 10"/>'
};
const icon=id=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${paths[id]}</svg>`;
Object.assign(paths,{
  cube:'<path d="M12 2 3 7v10l9 5 9-5V7Zm0 20V12L3 7m9 5 9-5M7.5 4.5l9 5"/>',
  back:'<path d="m9 6-6 6 6 6M3 12h18"/>',
  info:'<circle cx="12" cy="12" r="9.2"/><path d="m12 11 0 5M12 7.3v.1"/>',
  sliders:'<path d="M4 3v9m0 6v3M12 3v3m0 6v9M20 3v9m0 6v3"/><circle cx="4" cy="15" r="2.6"/><circle cx="12" cy="9" r="2.6"/><circle cx="20" cy="15" r="2.6"/>',
  pulse:'<path d="M2 12h5l3-9 4 18 3-9h5"/>',
  rotate:'<path d="M7 6C.5 9 .5 15 7 17M17 6c6.5 3 6.5 9 0 11m-10-5v5H2m15-5v5h5"/><path d="M12 4v16"/>',
  center:'<path d="M3 8V3h5M16 3h5v5M3 16v5h5m8 0h5v-5"/><circle cx="12" cy="12" r="4"/>',
  fan:'<circle cx="12" cy="12" r="2.2"/><path d="M11 10C6-1 22 0 15 7q-2 2-2 3m1 1c11-5 10 11 3 4q-2-2-3-2m-1 1c5 11-11 10-4 3q2-2 2-3m-1-1C-1 18 0 2 7 9q2 2 3 2"/>',
  gauge:'<path d="M3 18a10 10 0 1 1 18 0ZM12 14l5-6"/><circle cx="12" cy="14" r="1.5"/>',
  valve:'<path d="M3 9l18 10V9L3 19ZM12 14V5M8 5h8"/>',
  sensor:'<circle cx="12" cy="12" r="4"/><path d="M2 12h4m12 0h4M12 2v4m0 12v4"/><circle cx="12" cy="12" r="8"/>',
  drop:'<path d="M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13Z"/>',
  twin:'<path d="m12 2 9 5v10l-9 5-9-5V7Zm0 20V12L3 7m9 5 9-5M8 5l9 5m-9 0 9-5"/>',
  full:paths.expand
});
document.querySelectorAll('[data-i]').forEach(n=>n.insertAdjacentHTML('afterbegin',icon(n.dataset.i)));
function miniFeed(gel){
  const tiles=Array.from({length:gel?16:49},(_,i)=>{
    const x=i%(gel?4:7)-(gel?1.5:3),z=Math.floor(i/(gel?4:7))-(gel?1.5:3);
    if(!gel&&x*x+z*z>10)return '';
    const r=gel?14:10;
    return `<rect x="${x*r-r*.39}" y="${z*r-r*.39}" width="${r*.78}" height="${r*.78}" rx=".9" fill="${gel?'#40598c':(i%3===0?'#697bfc':'#2d5bd4')}" stroke="${gel?'#111d37':'#9ed7ff'}" stroke-width=".85"/>`;
  }).join('');
  return `<svg viewBox="0 0 108 61" aria-hidden="true"><ellipse cx="53" cy="50" rx="42" ry="7" fill="#d5e4fa"/>
    ${gel?'<path d="M9 25 52 5l47 19v10L56 55 9 36Z" fill="#253350"/><path fill="#657692" d="M9 25 52 4l47 20-43 21Z"/><path d="M20 25 52 10l35 14-32 16Z" fill="#add6fe" stroke="#253350"/>':'<ellipse cx="54" cy="32" rx="47" ry="22" fill="#657ba2"/><ellipse cx="54" cy="27" rx="47" ry="22" fill="#cadaf2" stroke="#839dcc"/><ellipse cx="54" cy="27" rx="40" ry="18" fill="#6499f4" stroke="#366bd5"/>'}
    <g transform="translate(54 ${gel?25:27}) scale(${gel?.83:1.12} ${gel?.39:.49}) rotate(40)">${tiles}</g></svg>`;
}
$('blue').firstElementChild.innerHTML=miniFeed(false);
$('gel').firstElementChild.innerHTML=miniFeed(true);
const B=BondModel;
let cfg=B.defaults(),data,stationId='',stations=[],world,view='work',playing=false,t=0,last=0,step=-1;
let f=null,alarm=null,showAir=false,clean=null,showTags=true;
const bonding=()=>stationId==='bonding';
let director=null,handsOn=false,quietUntil=0,autoShot=true,returnView='';
const waiting=()=>bonding()&&handsOn&&!playing&&!alarm&&!!BondCues.gate(t);
function operationHint(){
  if(t===0)return '点我确认换嘴。换好后，我会完成开机标定和基板定位。';
  if(t===25)return f.star?'确认划胶，我来启动。看针尖怎么画完四笔。':'点我确认点胶。出胶后，我们还要复拍检查。';
  if(t===30)return cfg.feed==='gel'?'点我取料。先让托盘膜下凹，再给吸嘴抽真空。':'点我取料。看准顶针和吸嘴，等真空建立再上提。';
  return '点我贴装。落到胶面，控力压合，再关真空抬头。';
}
const fmt=n=>String(n).padStart(2,'0');
const clock=n=>fmt(Math.floor(n/60))+':'+fmt(Math.floor(n%60));
const routeIds=['dicing','bonding','wire','encap','test'];
const stationTerm=()=>data.id==='encap'?'包封保护':data.name;
const score=makeScore(),home=()=>stationId==='campus';
const factory=makeFactoryApp({score,enter,icon,panel});
const walk=makeWalkApp({score,icon});
const twin=makeTwinApp({score,icon,panel});
const colors=['#2573ed','#059d83','#d77810','#814edd','#d94686'];
const crew=['小芯','曼波','麦穗','紫苏','桃乐'];
const onDuty=()=>window.dutyName||'曼波';
const verbs=['切出裸片','贴到板上','接通焊盘','保护金线','检查通断'];
const cargo=['整片晶圆','单颗裸片','贴好裸片的板','已接线的板','包封后的板','合格品'];
const clues=['沿切割道分开晶圆，蓝膜托住每一颗裸片。','把裸片固定到电路板，先点胶，再拾取和贴装。','让金线跨过裸片边缘，连接两端焊盘。','封装胶要盖住裸片和线弧，留出测试点。','压下弹簧探针，逐路测量，看看能否通过。'];
const artwork=[
 '<circle cx="23" cy="23" r="18" fill="#778afb"/><path d="M9 14h28M6 22h34M8 30h30M14 8v30M22 6v34M30 7v31" stroke="#dbecff" stroke-width="1.8"/>',
 '<path d="m3 31 20-10 20 10-20 10Z" fill="#00816b"/><path d="m13 29 10-5 10 5-10 5Z" fill="#ffc451"/><path d="m16 7h14v12l-4 3v5h-6v-5l-4-3Z" fill="#2164ae"/>',
 '<rect x="3" y="28" width="40" height="8" rx="2" fill="#178e85"/><path d="M14 19h18v10H14z" fill="#3e5ff1"/><path d="M6 28Q7 7 18 19M28 19Q39 7 40 28" fill="none" stroke="#f1a115" stroke-width="3"/>',
 '<rect x="3" y="30" width="40" height="6" rx="2" fill="#07a98e"/><path d="M7 30V19Q10 8 23 8T39 19V30Z" fill="#756bd2"/><path d="m13 17 3-3h9" stroke="#e6eaff" stroke-width="3" fill="none"/>',
 '<rect x="4" y="6" width="38" height="27" rx="4" fill="#214367"/><path d="M7 20h9l4-8 5 14 4-6h10" fill="none" stroke="#52f5c2" stroke-width="2.6"/><path d="M22 33v5M13 39h20" stroke="#264b7a" stroke-width="4"/>'];
const art=i=>`<svg viewBox="0 0 46 46" aria-hidden="true">${artwork[i]}</svg>`;
let race=false,correct=0,miss=0,lock=false,mode='cal',lastStation='bonding',lastZone='',lastPanel='',lastAlert='',lastDetail='',trialMessage='';
function snapshotStations(){
  stations=routeIds.map(id=>id==='bonding'?B.lesson(cfg):otherData[id]);
  stations.forEach((s,i)=>s.number=i+1);
  data=home()?{id:'campus',name:'工序地图',duration:30,steps:stations.map((s,i)=>({name:s.name,info:clues[i],color:colors[i]}))}:stations.find(s=>s.id===stationId);
}
function changeView(key,instant=false){
  view=key;
  const guided=bonding()&&autoShot&&view!=='air'&&!alarm;
  $('cueCam').setAttribute('aria-pressed',guided);
  $('studio').dataset.camera=key;
  updateSection();
  document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',!guided&&b.dataset.view===view));
  world?.aim(view,instant);
}
// The magnified section follows the same carrier release, Z travel and pickup state as the 3D model.
function updateSection(){
  const active=bonding()&&view==='close'&&f&&t>=30&&t<35;
  $('section').hidden=!active;
  if(!active)return;
  const r=f.release,vr=f.vr,up=13.44*r;
  $('section').dataset.term=vr?'Gel-Pak':'顶针';
  $('lattice').style.display=vr?'':'none';
  $('eject').style.display=vr?'none':'';
  $('eject').setAttribute('transform','translate(0 '+(-up)+')');
  $('suction').style.opacity=r;
  const wave=Array.from({length:6},(_,i)=>'Q'+(29+i*28)+' '+(63+29*r)+' '+(43+i*28)+' 63').join(' ');
  const film=vr?'M8 63H15 '+wave+'H192':'M8 63H40 Q60 63 74 '+(63-up)+'H126 Q140 63 160 63H192';
  $('membrane').setAttribute('d',film);
  const y=-Math.min(46,(f.bottom-.69)*112);
  const nozzle=y+9-Math.max(0,f.tipY-f.bottom-f.h)*39;
  $('cutDie').setAttribute('transform','translate(0 '+y+')');
  $('cutDie').firstElementChild.setAttribute('fill',cfg.part==='cap'?'#d19551':'#2c6dee');
  $('cutNozzle').setAttribute('transform','translate(0 '+nozzle+')');
  $('vacArrow').style.opacity=f.pressure/100;
  $('cutEnd').setAttribute('d',cfg.tip==='edge'?'M56 25h88v12h-9v-7H65v7h-9Z':cfg.tip==='flat'?'M75 28h50v9H75Z':'M90 28h20v9H90Z');
  const phase=f.alarm?'已暂停':f.picked?'已拾取':r>.08?(vr?'膜面下凹':'顶针抬升'):(vr?'胶膜贴合':'蓝膜贴合');
  if($('phase').textContent!==phase)$('phase').textContent=phase;
}
function say(msg,hop=false){
  $('message').textContent=msg;
  if(hop){
    $('guide').classList.remove('jump');void $('guide').offsetWidth;$('guide').classList.add('jump');
  }
}
function sync(){
  const star=cfg.part==='die'&&cfg.pattern==='star';
  $('traceDemo').disabled=cfg.part!=='die';
  $('traceDemo').setAttribute('aria-pressed',star);
  $('traceDemo').textContent=star?'✓ 星形划胶':'星形划胶';
  $('traceDemo').title=cfg.part!=='die'?'切换为标准裸片后可试星形划胶':star?'恢复中心点胶':'播放四笔放射状胶路';
  $('handsOn').setAttribute('aria-pressed',handsOn);
  $('handsOn').textContent=handsOn?'✓ 逐步确认':'逐步确认';
  const active=activeCase();
  document.querySelectorAll('[data-case]').forEach(n=>n.classList.toggle('on',n.dataset.case===active));
  for(const id of ['tip','fault','part','flow','valve','board','probe','pitch'])$(id).value=cfg[id];
  $('blue').setAttribute('aria-pressed',cfg.feed==='blue');
  $('gel').setAttribute('aria-pressed',cfg.feed==='gel');
  $('feedHelp').dataset.term=cfg.feed==='blue'?'蓝膜盘':'Gel-Pak';
  $('fault').querySelector('option[value=release]').textContent=cfg.feed==='gel'?'托盘未释放':'顶针未升起';
  $('flowText').textContent=cfg.flow+'%';
  $('flow').style.setProperty('--pct',cfg.flow+'%');
  $('fan').setAttribute('aria-pressed',cfg.fan);
  $('fanState').textContent=cfg.fan?'风机运转，带电表面可通过离子风中和。':'风机已停，静电积累风险增加。不会直接切断吸嘴真空。';
}

function showMode(key,aim=true){
  mode=key;showAir=mode==='air';
  for(const [id,m] of Object.entries({air:'air',calibrate:'cal',normal:'recipe',failures:'faults'}))$(id).hidden=m!==key;
  document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===key));
  $('openAir').hidden=true;
  if(aim){
    if(showAir){if(t>=45){pause();setTime(32.5,true)}changeView('air');if(!alarm)say('离子风机中和静电。吸取阀接通真空，调节开度会改变真空建立速度。')}
    else if(view==='air'){changeView(autoShot?BondCues.shot(t,waiting()):'work');if(!alarm)say(t===0?data.intro:data.steps[step].info)}
  }
  if(f&&bonding())monitor();
}
function activeCase(){
  return B.issue(cfg)?BondCues.incident(B.frame(cfg,50),cfg):'';
}
function playCase(id){
  const from=BondCues.loadCase(cfg,id);
  applyConfig(true,from);openAction();
  if(!alarm&&!waiting())start();
}
function follow(instant=false){
  if(!bonding()||showAir)return;
  const next=alarm?'shell':autoShot?BondCues.shot(t,waiting()):view;
  if(instant||view!==next)changeView(next,instant);
}
function openAction(){
  if(showAir)showMode('recipe',false);
  if(autoShot)follow();
  else if(alarm||view==='shell'||waiting())changeView('shell');
  else changeView('close');
}
function drawControls(){
  document.body.classList.toggle('isBond',bonding());
  if(bonding()&&!director)director=makeBondDirector();
  $('cueCam').hidden=$('opAction').hidden=!bonding();
  $('guide').hidden=bonding();
  $('seek').max=data.duration;
  $('lab').innerHTML=icon('cube')+(home()?(stations.find(s=>s.id===lastStation)?.name||'固晶'):data.name)+'工位';
  for(const k of ['lab','map']){if((k==='map')===home())$(k).setAttribute('aria-current','page');else $(k).removeAttribute('aria-current')}
  for(const [id,vis] of Object.entries({config:bonding(),chapters:bonding(),lesson:!home()&&!bonding(),dispatch:home(),ribbon:home()}))$(id).hidden=!vis;
  document.body.classList.toggle('overview',home());
  document.querySelector('.stationnav').hidden=home();
  document.querySelector('.talk').hidden=home();
  $('num').textContent=fmt(data.number||0);$('name').textContent=data.name;$('en').textContent=data.en||'';
  $('machine').textContent=bonding()?'Besi Datacon · 实机与交接':home()?'':data.equipment+' · 实机与交接';
  $('equipment').title='看结构、比实机、练习岗位交接';
  $('allStations').innerHTML=`<b>${fmt(data.number||0)}</b> / ${fmt(stations.length)}`;
  $('backStation').disabled=data.number===1;$('forwardStation').disabled=data.number===stations.length;
  for(const [i,el] of [...document.querySelectorAll('[data-view]')].entries())el.textContent=(home()?['全景','跟拍','俯视']:bonding()?['工作台','动作特写','整机联动']:['工作台','动作跟拍','整机外观'])[i];
  if(home()){
    $('jobs').innerHTML=stations.map((s,i)=>`<button data-job="${i}" style="--site:${colors[i]}">${art(i)}<span><b>${s.name}</b><small>${verbs[i]}</small></span><i>${icon('right')}</i></button>`).join('');
  }else if(!bonding()){
    $('lesson').innerHTML=`<h2>${icon('book')}${verbs[data.number-1]}</h2><p>${data.intro}</p>`+
      data.steps.map((v,i)=>`<button class="story" data-step="${i}"><b>${fmt(i+1)}　${v.name}</b><p>${v.info}</p></button>`).join('')+
      `<button class="airBtn" data-term="${stationTerm()}">${icon('book')}查阅本课术语<i>${icon('right')}</i></button>`;
  }else{
    $('lesson').replaceChildren();
    $('scenarios').innerHTML=Object.entries(BondCues.cases).map(([k,[name]])=>{
      const heading=k==='cal'?'标定与点胶':k==='tip'?'取料与气路':'';
      return (heading?'<h3>'+heading+'</h3>':'')+`<button data-case="${k}">${name}</button>`;
    }).join('');
    showMode(mode,false);
  }
  sync();lastZone='';lastPanel='';lastAlert='';lastDetail='';
}
function syncCourse(){
  const first=bonding()&&step>=4?4:0,last=bonding()&&step<4?4:data.steps.length;
  const key=data.id+first;
  if(key!==lastZone){
    lastZone=key;
    $('steps').innerHTML=data.steps.slice(first,last).map((s,i)=>`<button data-step="${first+i}"><b>${first+i+1}</b>${s.name}</button>`).join('<i></i>');
    $('setup').classList.toggle('on',!first);$('process').classList.toggle('on',!!first);
  }
  document.querySelectorAll('[data-step]').forEach(b=>{
    const i=+b.dataset.step;
    b.classList.toggle('active',step===i&&t<data.duration);
    if(b.parentNode!==$('steps'))return;
    const past=i<step||t===data.duration;
    b.classList.toggle('passed',past);
    b.firstChild.innerHTML=past?icon('check'):String(i+1);
    b.disabled=home()&&race;
  });
  if(bonding())$('moment').textContent=(step<4?'准备':'贴装')+' · '+data.steps[step].name+' ↗';
}
function monitor(){
  if(!bonding()||!f)return;
  const paused=!!alarm;
  const state=paused?'已暂停':!cfg.fan?'静电风险':t===data.duration?'已完成':playing?'运行中':t===0?'就绪':'暂停中';
  const rows=[
    ['gauge','吸嘴真空','真空回路',f.pressure+'%'+(f.pressure>=85?' · 已建立':''),f.pressure>=85?'good':paused&&t>=32.8?'bad':''],
    ['sensor','视觉传感器','传感器',f.positionOK?'已定位':cfg.fault==='vision'&&paused?'标记遮挡':t>=20?'识别中':'待检测',f.positionOK?'good':paused?'bad':''],
    ['valve','吸取电磁阀','电磁阀',cfg.valve==='off'?'强制关闭':f.open?'开启':'关闭',f.open?'good':''],
    ['fan','离子风机','离子风机',cfg.fan?'运行中':'已停止',cfg.fan?'good':'bad']
  ];
  const releaseError=paused&&cfg.fault==='release'&&t>=32;
  const releaseSignal=releaseError?(f.vr?'未建立':'未升起'):f.release>.92?(f.vr?'已建立':'已顶起'):f.release>.01?(f.vr?'切换中':'移动中'):'待机';
  rows.splice(2,0,['drop',f.vr?'VR 盘底真空':'顶针位置',f.vr?'Gel-Pak':'顶针',releaseSignal,releaseError?'bad':f.release>.92?'good':'']);
  if(showAir){
    const zState=t<4?(f.active?'工具交接':'夹头横移'):f.step===2?(f.reference>0?'加载中':f.tipY<.78?'参考面':'接近 / 抬升'):t<30.48?'安全高度':t<31.6?'下探中':t<33?'取料位':t<34.76?'抬升中':t<40.15?'移载位':t<42.11?'下降中':t<42.9?'贴装位':t<44.6?'回升中':'已回升';
    rows.splice(3,0,
      ['center','Z 轴位置','传感器',zState,''],
      ['sensor',f.star?'胶路检测':'胶点检测','点胶',t<26.55?'待检测':!f.wet.ready?'待复拍':f.glue<.5?'胶量偏少':f.shift?'胶点偏位':'通过',!f.wet.ready?'':f.glue<.5||f.shift?'bad':'good']);
  }
  if(t<20&&!showAir){
    rows.splice(0,4,
      ['cube','夹头','magazine',B.tips[f.active]||'空夹头',''],
      ['sensor','视觉复核','nine',t<9.66?'待复核':f.fit.error.toFixed(2)+' µm',t<9.66?'':f.fit.error>3?'bad':'good'],
      ['gauge','测力元件','force',f.force.toFixed(2)+' N',f.force>2.1?'bad':''],
      ['center','板面 Z 偏差',cfg.probe==='touch'?'touch':'optical',t<15.43?'等待测高':t<17.38?'已记零位':alarm?'无效':(f.stock*1000+(t<19.1?-13:13)).toFixed(0)+' µm',t>=17.38&&!alarm?'good':'']);
  }
  if(t>=25&&t<30&&!showAir)rows[0]=['drop',f.star?'胶路中心偏差':'胶点中心偏差','offset',f.wet.ready?(f.wet.x>0?'+':'')+f.wet.x.toFixed(1)+' µm':'待复拍',!f.wet.ready?'':f.shift?'bad':'good'];
  if(t>=25&&t<30&&!showAir){
    const valveOpen=f.star?f.trace.valve:t>=26.6&&t<27.1||cfg.part==='cap'&&t>=27.67&&t<28.08;
    rows[2]=['valve','点胶阀','点胶',valveOpen?'出胶中':f.star&&t>26.5&&t<28.1?'关阀换向':'关闭',valveOpen?'good':''];
    rows[3]=['sensor',f.star?'胶线复拍':'胶点复拍','offset',!f.wet.ready?'待复拍':f.glue<.5?'胶量不足':f.shift?'中心偏右':'通过',!f.wet.ready?'':f.glue<.5||f.shift?'bad':'good'];
  }
  if(t>=40&&t<45&&!showAir)rows[1]=['gauge','压合力 / 目标','force',f.bondForce.toFixed(2)+' / '+f.targetForce.toFixed(2)+' N',f.bondForce===f.targetForce?'good':''];
  if(mode==='cal'&&window.readCalibration)readCalibration(f,cfg);
  if($('status').textContent!==state){
    $('status').innerHTML='<i></i>'+state;
    $('status').classList.toggle('warn',paused||!cfg.fan);
  }
  if($('readings').childElementCount!==rows.length){
    $('readings').innerHTML=rows.map(()=>'<div class="meter"><button></button><b></b></div>').join('');
  }
  rows.forEach(([ico,name,term,value,cls],i)=>{
    const row=$('readings').children[i],b=row.firstChild,val=row.lastChild;
    if(b.textContent!==name||b.dataset.term!==term){b.innerHTML=icon(ico)+name;b.dataset.term=term}
    if(val.textContent!==value)val.textContent=value;
    val.className=cls;
  });
}

const getSec=()=>home()?6:5;
function playLabel(){
  const [symbol,txt]=waiting()?['play','确认'+BondCues.gate(t)]:alarm?['help','判断原因']:playing?['pause','暂停']:t===data.duration?['reset','再来一次']:home()&&race&&!lock?['help','提示']:t>0?['play','继续']:home()?['play','开始接力']:['play','开始演示'];
  $('play').innerHTML=icon(symbol)+txt;
}
function story(){
  const end=t>=30,i=step,transit=!end&&t-i*6>=4;
  const tok=[race,lock,end,i,transit,correct,miss,trialMessage].join(',');
  if(tok===lastPanel)return;
  lastPanel=tok;
  const asking=race&&!lock&&!end;
  $('currentJob').innerHTML=`<small>${race?'接力 '+correct+' / 5　失误 '+miss:'第 '+fmt(i+1)+' 站　/　05'}</small>
  ${race?'':'<button id="shiftScore" title="处理五站模拟交接单">交接班 '+shiftProgress()+'/5 ↗</button>'}
  <h2>${end?'封装完成！':asking?'下一站交给谁？':crew[i]+' · '+verbs[i]}</h2>
  <p>${end?'裸片固定在板上，金线连通焊盘，包封层保护内部。电测通过！':asking?(trialMessage||'手上是'+cargo[i]+'。'+verbs[i]+'，该送到哪个工位？'):transit&&i<4?crew[i]+'把'+cargo[i+1]+'交给'+crew[i+1]+'。':clues[i]}</p>`;
  if(!race)$('shiftScore').onclick=()=>{
    const host=panel('五站交接班 · '+shiftProgress()+' / 5',true);
    host.innerHTML=machineReport(routeIds[i],'handoff');
  };
  $('visit').innerHTML=(race?(end?'再来一轮':'退出挑战'):'进入'+stations[i].name+'工位')+icon('right');
  $('dispatchNote').innerHTML=asking?`<button id="parcel" aria-label="拖动工件">${icon('cube')}${cargo[i]} · 拖到工位</button>`:`<div class="cargo">${icon('cube')} ${cargo[i]} ${icon('right')} <b>${cargo[i+1]}</b></div>`;
  $('watch').classList.toggle('on',!race);$('race').classList.toggle('on',race);
  document.querySelectorAll('[data-job]').forEach((node,j)=>{
    node.style.order=race?[3,1,4,0,2][j]:j;
    node.classList.toggle('live',!asking&&i===j);node.classList.toggle('past',j<i||end);
    node.querySelector('i').innerHTML=icon(j<i||end?'check':'right');
  });
  document.body.classList.toggle('challenge',race);document.body.classList.toggle('complete',end);document.body.classList.toggle('asking',asking);
  $('mc').textContent=asking?trialMessage||'把「'+cargo[i]+'」交给下一位工程师':end?'全员完成接力':t===0?'固定裸片，连通电路，再包封保护。':crew[i]+' · '+verbs[i];
  const narration=$('narration');
  if(!narration.hidden)$('mc').textContent=narration.textContent;
  $('seek').disabled=race;
}
function diagnose(){
  const n=$('diagnose');n.hidden=!alarm;
  const key=alarm?.reason||'';
  if(lastAlert===key)return;
  lastAlert=key;
  if(!alarm){n.replaceChildren();return}
  const choices=[alarm.yes,alarm.no];
  if(Math.round(alarm.at*10)%2)choices.reverse();
  n.innerHTML=`<b>先检查哪一项？</b><p>${key}</p>`+choices.map(txt=>`<button data-repair="${txt===alarm.yes?'ok':'why'}">${txt}</button>`).join('')+`<p id="why"></p><div class="diagMore"><button data-repair="replay">重看反应</button>${t<20||f.step===5?'<button data-readout="1">测量数据 ↗</button>':''}<button data-repair="reset">恢复正常</button></div>`;
  document.querySelector('.inspector').scrollTop=0;
}
function setTime(value,force=false){
  const endCue=t!==data.duration&&playing;
  t=Math.max(0,Math.min(data.duration,value));
  f=bonding()?B.frame(cfg,t):home()?{index:Math.min(4,Math.floor(t/6))}:null;
  if(bonding()){
    t=f.s;
    if(t>=45&&t<50&&view!=='close'&&view!=='shell')changeView('close',true);
  }
  const next=Math.min(data.steps.length-1,Math.floor(t/getSec()));
  const finished=t===data.duration,newAlarm=f?.alarm||null;
  const faultChanged=alarm?.reason!==newAlarm?.reason;
  alarm=newAlarm;
  if(alarm||finished){playing=false;force=true}
  if(home()&&race&&lock&&t>=correct*6){playing=lock=false;force=true}
  if(faultChanged&&alarm){
    returnView=view;
    director?.react('fault');score.fault(BondCues.incident(f,cfg));
    changeView('shell');
  }
  if(faultChanged&&!alarm){
    director?.react('reset');
    if(bonding()&&autoShot&&!showAir)changeView(BondCues.shot(t,waiting()));
  }
  if(bonding()&&autoShot&&!alarm)follow();
  if(step!==next||force||faultChanged){
    const entered=step!==next;step=next;
    syncCourse();diagnose();playLabel();
    if(!home()){
      const text=waiting()?operationHint():alarm?alarm.reason:finished?(data.number===stations.length?'电测通过，去地图看大家一起庆祝吧！':bonding()&&cfg.part==='cap'?'电容贴装完成。下一站回到裸片的引线键合。':data.name+'完成！接下来是'+stations[data.number].name+'。'):t===0&&!playing?data.intro:data.steps[step].info;
      say(text,entered||finished||!!alarm);
      $('speech').classList.toggle('problem',!!alarm);$('fix').hidden=!alarm;
      $('fix').textContent='去判断';
      $('guide').children[0].hidden=finished;$('guide').children[1].hidden=!finished;
      if(finished&&endCue){score.fx('done');score.speak('wow',data.number-1)}
    }
  }
  if(home())story();
  if(bonding())updateSection();
  const cut=playing&&bonding()&&view!=='shell'&&Math.abs(t-45)<.46;
  $('transfer').hidden=!cut;
  if(cut){
    const u=Math.max(0,Math.min(1,(.46-Math.abs(t-45))/.31));
    $('transfer').style.opacity=u*u*(3-2*u);
  }
  $('seek').style.setProperty('--pct',t/data.duration*100+'%');$('seek').value=t;
  if($('time').dataset.value!==String(Math.floor(t))||force){
    $('time').innerHTML=`<b>${clock(t)}</b> / ${clock(data.duration)}`;
    $('time').dataset.value=Math.floor(t);
    $('seek').setAttribute('aria-valuetext',data.steps[step].name+' · '+clock(t));
  }
  $('prev').disabled=t===0||race;$('next').disabled=finished||!!alarm||race;
  monitor();
}
function pause(){playing=false;$('transfer').hidden=true;score.stop();$('shout').classList.remove('shouting');quietUntil=0;playLabel();if(f)monitor()}
function start(){
  if(alarm){goRepair();return}
  if(t>=data.duration){if(race){newRace();return}t=0}
  if(home()&&race&&!lock){trialMessage='提示 · '+clues[step];story();return}

  score.unlock();last=performance.now();playing=true;setTime(t,true);
  if(!t&&!home()&&!bonding())score.narrate(({dicing:'dice',wire:'cobwire',encap:'encap',test:'boardtest'})[stationId],data.number-1);
  if(innerWidth<=980)$('player').scrollIntoView({block:'nearest',behavior:'smooth'});
}
function goRepair(){
  if(document.body.classList.contains('focused'))$('expand').click();
  $('diagnose').scrollIntoView({block:'nearest',behavior:'smooth'});
  $('diagnose').querySelector('button')?.focus({preventScroll:true});
}
function fix(){
  if(!alarm||!director.recall(alarm))return;
  changeView('shell');
  for(const b of $('diagnose').querySelectorAll('[data-repair]:not([data-repair="reset"])'))b.disabled=true;
  $('why').textContent=director.monitor.detail.route.kind==='panel'?'判断正确。'+onDuty()+'会在控制台复核，再重试这一段。':'判断正确。等'+onDuty()+'回到控制台，再重试这一段。';
  score.correct();
  if(innerWidth<=980)$('player').scrollIntoView({block:'nearest',behavior:'smooth'});
}
function resumeAtDesk(task){
  if(!alarm||task.reason!==alarm.reason){director.react('reset');return}
  const cp=task.retry;
  Object.assign(cfg,task.fix);
  director.react('reset');
  applyConfig(true,cp);
  if(alarm)return;
  if(showAir)changeView('air');
  else if(!autoShot)changeView(returnView||'shell');
  start();director.react('retry');score.speak('retry',1);quietUntil=performance.now()+920;
}
function drawStation(now){
  const done=director.draw(f,cfg,now,playing,waiting());
  if(done){resumeAtDesk(done);return false}
  const m=director.monitor;
  m.autoShot=autoShot;
  if(m.tap)score.fx('step');
  const label=waiting()?'确认'+BondCues.gate(t):m.label;
  const speaker=$('speech').querySelector('strong');
  if(speaker.textContent!==onDuty())speaker.textContent=onDuty();
  if($('opLabel').textContent!==label)$('opLabel').textContent=label;
  const op=$('opAction'),tone=waiting()?'wait':m.detail.tone;
  if(op.dataset.tone!==tone)op.dataset.tone=tone;
  const name=onDuty()+' · '+(alarm?'判断原因':waiting()?label:playing?'暂停演示':t>=50?'再来一次':'开始或继续');
  if(op.getAttribute('aria-label')!==name)op.setAttribute('aria-label',name);
  return true;
}
function frameLoop(now){
  if(!walk.visible()&&!factory.visible()&&!twin.visible()&&!$('panel').open&&document.visibilityState==='visible'){
    if(playing){
      const manual=bonding()&&handsOn,prior=t,goal=manual?BondCues.nextGate(t):home()&&race?correct*6:data.duration;
      const speed=Number($('speed').value);
      const next=Math.min(goal,t+Math.min(.2,Math.max(0,(now-last)/1000))*speed);
      const stopAt=manual&&next===goal&&goal<data.duration;
      if(stopAt)playing=false;
      setTime(next,stopAt);
      if(!alarm)score.cross(stationId,prior,t,home()?step:data.number-1,f,now<quietUntil,speed);
    }
    if(bonding()&&!drawStation(now)){last=now;requestAnimationFrame(frameLoop);return}
    world?.draw(t,f,now,director?.monitor);
  }
  last=now;requestAnimationFrame(frameLoop);
}
function applyConfig(rebuild=true,second=0){
  pause();snapshotStations();sync();step=-1;
  if(rebuild)world?.mount(data,cfg);
  setTime(second,true);
}
function enter(id,animate=true,writeHash=true){
  if($('panel').open)$('panel').close();
  const fromFactory=factory.visible()||walk.visible()||twin.visible();
  if(twin.visible())twin.hide();
  if(walk.visible())walk.hide();
  if(factory.visible())factory.hide();
  if(stationId===id&&!fromFactory)return;
  score.stop();quietUntil=0;$('shout').classList.remove('shouting');
  const celebrate=stationId==='test'&&t>=data.duration&&id==='campus';
  playing=false;race=lock=false;step=-1;alarm=null;f=null;
  document.body.classList.remove('challenge','asking','complete');
  $('seek').disabled=false;stationId=id;snapshotStations();
  if(!home())lastStation=id;
  if(animate){
    score.fx('move');
    $('curtain').textContent=(home()?'':fmt(data.number)+'  ·  ')+data.name;
    $('curtain').classList.remove('arrive');void $('curtain').offsetWidth;$('curtain').classList.add('arrive');
  }
  mode='cal';showAir=false;autoShot=true;director?.react('reset');
  drawControls();world?.mount(data,cfg);changeView(bonding()?'shell':'work',animate?'arrival':true);
  setTime(celebrate?28.2:home()&&animate&&!fromFactory?6*routeIds.indexOf(lastStation):0,true);
  if(celebrate)start();
  document.title=data.name+' · 曼波封测厂仿真和数字孪生';
  document.querySelector('.inspector').scrollTop=0;
  if(!bonding())$('speech').querySelector('strong').textContent='小芯';
  if(animate&&innerWidth<=980)$('player').scrollIntoView({block:'nearest',behavior:'smooth'});
  if(writeHash&&animate&&location.hash!=='#'+id)location.hash=id;
}
function jump(i,play=false){
  const auto=playing||play;pause();
  setTime(i*getSec(),true);
  if(bonding()&&autoShot&&!alarm)follow();
  if(auto&&!alarm&&!waiting()&&t<data.duration)start();
}
function newRace(enable=true){
  pause();score.stop();world?.react(-1,'clear');race=enable;correct=miss=0;trialMessage='';lock=false;
  changeView('work');setTime(0,true);score.fx('pop');
}
function site(i){
  if(!home()||i<0||i>4)return;
  if(!race){enter(routeIds[i]);return}
  if(lock||correct>=5)return;
  if(i!==correct){world?.react(i,'oops');miss++;trialMessage=stations[i].name+'要等到拿到'+cargo[i]+'。现在先'+verbs[correct]+'！';score.fx('oops');score.speak('ah',i);story();return}
  world?.react(i,'success');trialMessage='';correct++;lock=true;score.fx('done');start();
}
$('race').onclick=()=>newRace();
$('watch').onclick=()=>{newRace(false);start()};
$('visit').onpointerdown=()=>{if(!race&&playing)pause()};
$('visit').onclick=()=>race?newRace(t>=data.duration):enter(stations[step].id);
$('dispatchNote').onpointerdown=e=>{
  const src=e.target.closest('#parcel');if(!src)return;
  e.preventDefault();const ghost=src.cloneNode(true);ghost.removeAttribute('id');ghost.className='ghostParcel';document.body.append(ghost);
  src.setPointerCapture(e.pointerId);
  let prev=-1,at=-100;
  const target=ev=>{
    const node=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-job],[data-site]');
    return node?Number(node.dataset.job??node.dataset.site):world?.locate(ev.clientX,ev.clientY)??-1;
  };
  function hover(n){
    if(prev===n)return;
    prev=n;world?.react(n,n<0?'clear':'hover');
    document.querySelectorAll('[data-job],[data-site]').forEach(b=>b.classList.toggle('dropHere',n===Number(b.dataset.job??b.dataset.site)));
  }
  function move(ev){
    ghost.style.left=ev.clientX+'px';ghost.style.top=ev.clientY+'px';
    if(ev.timeStamp-at>42){hover(target(ev));at=ev.timeStamp}
  }
  move(e);src.onpointermove=move;
  src.onpointercancel=()=>{ghost.remove();hover(-1)};
  src.onpointerup=ev=>{ghost.remove();hover(-1);site(target(ev))};
};
$('play').onclick=()=>playing?pause():start();
function commandOperator(){if(alarm)goRepair();else if(playing)pause();else start()}
$('opAction').onclick=commandOperator;
$('cueCam').onclick=()=>{
  if(showAir)showMode('recipe',false);
  autoShot=true;changeView(alarm?'shell':BondCues.shot(t,waiting()));score.fx('move');
};
$('handsOn').title='在换嘴、点胶、取料、贴装前等待确认';
$('handsOn').onclick=()=>{
  handsOn=!handsOn;
  pause();sync();
  if(handsOn){
    if(showAir)showMode('recipe',false);
    const target=alarm?t:t>=50?0:[40,30,25,0].find(v=>v<=t);
    setTime(target,true);changeView('shell');score.fx('pop');
  }else{
    setTime(t,true);if(!alarm&&t<50)start();
  }
};
$('traceDemo').onclick=()=>{
  if(cfg.part!=='die')return;
  if(showAir)showMode('recipe',false);
  cfg.pattern=cfg.pattern==='star'?'dot':'star';
  applyConfig(true,25);openAction();if(!alarm&&!waiting())start();
};
$('fix').onclick=goRepair;
$('reset').onclick=()=>{if(race){newRace();return}pause();setTime(0,true)};
$('prev').onclick=()=>jump(t===data.duration?step:step-1);
$('next').onclick=()=>jump(step+1);
$('seek').oninput=e=>{pause();setTime(+e.target.value,true)};
$('backStation').onclick=()=>enter(stations[data.number-2].id);
$('forwardStation').onclick=()=>enter(stations[data.number].id);
function resetRecipe(){cfg=B.defaults();applyConfig();autoShot=true;changeView('shell');document.querySelectorAll('[data-case]').forEach(n=>n.classList.remove('on'))}
$('clearCase').onclick=$('defaults').onclick=resetRecipe;
function loadFeed(type){
  cfg.feed=type;
  if(type==='blue'&&cfg.part==='cap'){cfg.old=cfg.tip;cfg.part='die';cfg.tip='flat'}
  applyConfig(true,30);openAction();score.fx('move');if(!alarm&&!waiting())start();
  if(!alarm&&!waiting())say(type==='blue'?'前排已隐藏。看顶针怎样托起裸片。':'看网格之间的膜。盘底抽气让膜下凹，吸嘴真空负责拾取。');
}
$('blue').onclick=()=>loadFeed('blue');$('gel').onclick=()=>loadFeed('gel');
function swapTool(key,play=true){
  if(key!==cfg.tip)cfg.old=cfg.tip;
  cfg.tip=key;
  applyConfig();openAction();
  if(play&&!waiting())start();
}
$('part').onchange=e=>{
  cfg.part=e.target.value;if(cfg.part==='cap')cfg.feed='gel';
  swapTool(B.tools[cfg.part]);
};
$('tip').onchange=e=>swapTool(e.target.value);
$('toolBay').onclick=()=>swapTool(cfg.tip);
for(const [id,when] of [['pitch',5],['board',15],['probe',15]]){
  $(id).onchange=e=>{cfg[id]=id==='pitch'?+e.target.value:e.target.value;applyConfig(true,when);openAction();if(!alarm)start()};
}
$('setup').onclick=()=>{showMode('cal');jump(0,true);openAction()};
$('process').onclick=()=>{showMode('recipe');jump(4,true);openAction()};
$('moment').onclick=()=>book(['magazine','nine','force',cfg.probe==='touch'?'touch':'optical','datum','glue',cfg.feed==='blue'?'pin':'gel','up','blt','cure'][step]);
$('fan').onclick=()=>{cfg.fan=!cfg.fan;sync();monitor();if(!alarm)say($('fanState').textContent);world?.resize()};
function refreshAir(){
  sync();
  if(t>=33){
    pause();setTime(30,true);say('气路参数已更改。点「继续」从取料前重放，观察真空建立时间。');
  }else setTime(t,true);
}
$('flow').oninput=e=>{cfg.flow=+e.target.value;refreshAir()};
$('valve').onchange=e=>{cfg.valve=e.target.value;refreshAir()};
$('backAir').onclick=()=>showMode('recipe');
$('homeCam').onclick=()=>changeView(view);
$('toggleTags').onclick=()=>{showTags=!showTags;$('toggleTags').setAttribute('aria-pressed',showTags);world?.tag(showTags)};
$('expand').onclick=()=>{
  const big=document.body.classList.toggle('focused');
  $('expand').innerHTML=icon(big?'shrink':'expand');
  $('expand').title=big?'缩小场景':'放大场景';$('expand').setAttribute('aria-label',$('expand').title);
};
$('sound').onclick=()=>{
  const on=score.toggle();$('sound').innerHTML=icon(on?'sound':'mute');
  factory.sound(on);walk.sound(on);
  $('sound').title=on?'关闭声音':'开启声音';$('sound').setAttribute('aria-label',$('sound').title);
};
$('twinHome').onclick=()=>{location.hash='twin/'+twin.current()};
$('walkHome').onclick=()=>{if(walk.visible())walk.restart();else location.hash='walk'};
$('factoryHome').onclick=()=>{if(factory.visible()){factory.resetView();return}location.hash='factory'};
$('lab').onclick=()=>factory.visible()||walk.visible()||twin.visible()?enter('bonding'):home()?enter(lastStation):bonding()?$('cueCam').click():changeView('work');
$('map').onclick=$('allStations').onclick=()=>factory.visible()||walk.visible()||twin.visible()?enter('campus'):home()?newRace(false):enter('campus');
function cleanup(){clean?.();clean=null;$('content').replaceChildren()}
function panel(title,mini=false){
  if(walk.visible())walk.pause();
  else if(factory.visible()){factory.interrupt();score.stop()}else pause();
  cleanup();
  $('panel').classList.toggle('mini',mini);$('panelHeading').textContent=title;
  if(!$('panel').open)$('panel').showModal();
  $('panel').scrollTop=0;
  return $('content');
}
$('historyRead').onclick=()=>{
  if(!bonding())return;
  const checkpoints=[['换嘴',3.98],['九点',9.8],['测力',14],['测高',19.3],['复拍',29.63],['压合',42.48]];
  const host=panel('测量回看',true);
  const available=checkpoints.map(([,time])=>t>=Math.floor(time/5)*5);
  host.innerHTML=`<div class="hist"><p>按当前工况重算。可查看时间轴已走过的测量点，主场景保持暂停。</p><div>${checkpoints.map(([name],i)=>`<button data-record="${i}" ${available[i]?'':'disabled'}>${name}</button>`).join('')}</div></div><div id="storedReport"></div>`;
  const tabs=Array.from(host.querySelectorAll('[data-record]'));
  function inspect(i){
    const instant=Math.min(t,checkpoints[i][1]);
    tabs.forEach((n,j)=>n.setAttribute('aria-pressed',i===j));
    $('storedReport').innerHTML=calibrationReport(B.frame(cfg,instant),cfg);
    $('panel').scrollTop=0;
  }
  tabs.forEach((n,i)=>n.onclick=()=>inspect(i));
  inspect(available.lastIndexOf(true));
};
const demoLinks={};
for(const [keys,label,second,mode] of [
  ['gantry magazine tool','看龙门换嘴',.1,'cal'],['pixel nine','看九点复核',5,'cal'],['force','看测力曲线',10,'cal'],
  ['carry','看载具入轨',15,'cal'],['touch optical','看板面测高',15.45,'cal'],['datum align down','看双点定位',20,'cal'],
  ['offset glue needle','看针尖对位',25,'cal'],['material pin tape gel feed tip collet passive','看物料拾取',30,'recipe'],
  ['fan flow valve sensor switch vacuum','看气路动作',30,'air'],['up','看上视对准',35,'recipe'],
  ['blt cure','看固化截面',45,'recipe']
])for(const key of keys.split(' '))demoLinks[key]={label,second,mode};
function visitTerm(id,key){
  if(id.startsWith('factory/')){
    $('panel').close();
    if(location.hash==='#'+id)factory.show(id.split('/')[1]);else location.hash=id;
    return;
  }
  enter(id);
  const act=demoLinks[key];if(!act||!bonding())return;
  if(key==='optical'||key==='touch')cfg.probe=key==='touch'?'touch':'optic';
  if(key==='pin'||key==='tape'){cfg.feed='blue';if(cfg.part==='cap'){cfg.part='die';cfg.tip='flat'}}
  if(key==='gel')cfg.feed='gel';
  if(key==='passive'){cfg.feed='gel';cfg.part='cap';cfg.tip='small'}
  if(key==='collet'){cfg.part='optic';cfg.tip='edge'}
  showMode(act.mode,false);applyConfig(true,act.second);changeView(act.mode==='air'?'air':'close');
  if(innerWidth<=980)$('player').scrollIntoView({block:'start'});
}
function book(term=''){clean=makeHandbook(panel('术语手册'),term,visitTerm,demoLinks)}
$('book').onclick=()=>book(walk.visible()?'agv':factory.visible()||twin.visible()?'mes':home()?'cut':stationTerm());$('guide').onclick=()=>book(stationTerm());
$('dismiss').onclick=()=>$('panel').close();
$('panel').onclose=()=>{if(!$('panel').open)cleanup()};
$('panel').onclick=e=>{
  if(e.target!==$('panel'))return;
  const r=$('panel').getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('panel').close();
};
$('equipment').onclick=()=>{panel(data.equipment,true).innerHTML=window.machineReport?machineReport(stationId):`<div class="article"><p>${data.intro}</p><a href="${data.source}" target="_blank" rel="noreferrer">查看设备资料</a></div>`};
$('primer').onclick=()=>{
  const labels=['板和载具','加裸片','接金线','包封保护'];
  const article=panel('芯片封装 · 从裸片到成品',true);
  article.innerHTML=`<div class="basics">
    <p>封装让裸片固定在合适的位置，接通外部电路，并得到保护。这里选一条板上芯片路线（COB），看看每一步给成品加了什么。</p>
    <div class="layers">${labels.map((x,i)=>`<button data-layer="${i}">${x}</button>`).join('')}</div>
    <svg viewBox="0 0 470 178" role="img" aria-label="板上芯片装配截面及可移走的进板载具">
     <g data-part="0">
      <path fill="#748bab" d="M50 116h24v14h286v-14h24v29H50Z"/><path fill="#53698a" d="M57 145h320v6H57z"/>
      <text x="213" y="165" font-size="12" text-anchor="middle" fill="#354e70">Carry · 工作时托住电路板</text>
     </g>
     <rect x="77" y="104" width="281" height="25" rx="3" fill="#108976"/>
     <text x="217" y="122" font-size="13" text-anchor="middle" fill="white">PCB 电路板</text>
     <path stroke="#f3ac39" stroke-width="6" d="M77 102h64m153 0h64m-179 0h78"/>
     <g data-part="1">
      <rect x="174" y="91" width="88" height="8" rx="3" fill="#e38b3b"/>
      <rect x="170" y="65" width="96" height="27" rx="2" fill="#274fae"/>
      <path stroke="#ffbe2d" stroke-width="5" d="M179 65h15m48 0h15"/>
      <text x="218" y="83" font-size="14" text-anchor="middle" fill="white">裸片</text>
      <path d="M252 95h128" stroke="#bd691c" fill="none"/><text x="388" y="100" font-size="13" fill="#9d5514">胶层</text>
     </g>
     <g data-part="2" fill="none">
      <path d="M118 100Q159 3 186 63M250 63Q280 2 318 100" stroke="#ed9b00" stroke-width="4"/>
      <path d="M152 45H92" stroke="#b06512"/><text x="55" y="49" fill="#915113" font-size="13">金线</text>
     </g>
     <g data-part="3">
      <path d="M94 99Q94 23 178 23H258Q341 23 341 99Z" fill="#6758d5" fill-opacity=".24" stroke="#6e5ac1" stroke-width="2"/>
      <path d="M292 29H366" stroke="#52439a"/><text x="370" y="33" font-size="13" fill="#4e429b">包封胶</text>
     </g>
    </svg>
    <p id="description" aria-live="polite"></p>
    <h3>什么能贴，贴在哪里？</h3>
    <p>Material 是被贴的物料。除裸片外，片式电容也能贴装。光纤阵列还要考虑夹持和光学对准。读到 CoC 时要看上下文，光器件载体与芯片堆叠是两种用法。</p>
    <div class="links">${[['carry','入料载具'],['material','被贴物料'],['passive','无源器件'],['fiber','光纤阵列'],['coc','Chip on Carrier'],['stack','Chip on Chip']].map(([id,name])=>`<button data-term="${id}">${name} ↗</button>`).join('')}</div>
    <button id="goBond">进入固晶工位，跟着龙门看动作 →</button>
  </div>`;
  function select(i){
    article.querySelectorAll('[data-layer]').forEach(n=>n.setAttribute('aria-pressed',+n.dataset.layer===i));
    article.querySelectorAll('[data-part]').forEach(g=>{
      const k=+g.dataset.part,visible=k?k<=i:i<3;
      g.style.opacity=visible?1:0;g.style.transform=visible?'none':k?'translateY(-18px)':'translateY(24px)';
    });
    $('description').textContent=[
      'Carry 是这里的入料载具，负责托住、定位 PCB。出站时可以移走载具，PCB 留在产品里。',
      '针头在焊盘点胶，吸嘴把裸片放到胶层上，随后固化。裸片朝上的焊盘为接线留出了位置。',
      '引线从裸片焊盘起弧，跨过边缘，落到板上焊盘。电流有了进出芯片的通路。',
      '包封胶盖住金线和裸片，两侧留出测试点。图中把胶画成透明的，便于观察内部结构。'
    ][i];
  }
  article.querySelectorAll('[data-layer]').forEach(n=>n.onclick=()=>select(+n.dataset.layer));select(3);
  $('goBond').onclick=()=>{enter('bonding');start()};
};
$('help').onclick=()=>{
  panel('操作指南',true).innerHTML=`<div class="article">
    <h3>仿真挑战</h3><p>选一张工程单，先测量，再用对照试验排查原因。联系研发室、设备商或物料商，调整试片并复验。点击「协作地图」查看各部门交接的内容，在「追溯记录」回看读数。数据与厂商回执均为教学模拟，不会发送真实工单。</p>
    <h3>跟曼波进厂</h3><p>点「跟曼波进厂」从门岗出发。默认连续跟拍，切换「亲手操作」后，点读卡器、衣柜或机台上的提示就能继续。拖动画面可以环看，切镜后恢复跟拍。进度条可回看对白，点击章节可直接去现场。报警处理为压缩演示，实际维护按厂内规程执行。</p>
    <h3>带一颗裸片跑完五站</h3><p>「看接力」让小队自动演示。切到「亲手接力」，把工件拖到正确的工位，或点设备和站牌。完成当前动作后再交给下一位。地图上的「交接班」会给出五份工位记录，试着找对接手的岗位和排查依据。</p>
    <h3>跟着机构看动作</h3><p>地图上点击工位可进入设备。用「动作跟拍」看微小动作，拖动旋转，滚轮或双指缩放。点标注查手册，点设备名对照实机和练习交接。空格播放或暂停，左右键切步骤。</p>
    <h3>厂区总览</h3><p>厂区总览里点建筑查看工作细节，点「跟班巡厂」自动切换讲解。点击「当班任务」处理一批产品，去「值班簿」看损失和交接记录。在工单中可切换搬运方式和筛选路线。工序时间是教学节奏。</p>
    <h3>试试标定和排障</h3><p>进入固晶，切换标准片间距、板面或探头，看看复核结果。选「换料」看换嘴和取料，选「排障」复现一次故障，根据现场读数选择解决方法。</p>
    <h3>模型范围</h3><p>厂区演示有引脚封装工单，五站演示单独采用板上芯片（COB）路线。五站间的接力和转运是比喻。标定作为准备课单独演示，实际设备按换型、换具或维护情况决定复核项目。所有信号、时间、尺寸与阈值均为教学样例，不能用作实机操作参数。</p>
    <h3>跟值班员开机</h3><p>在「曼波剧场」挑选队员，点「去固晶」让她上岗。点值班员或机身左侧的控制台开始、暂停。「协作跟拍」在操作员和机构之间切镜，「整机联动」能连续看到她的操作。报警时，她会就地核对屏幕，或绕过控制台到观察窗前检查。窗下的琥珀灯指示排查区域。点「重看反应」可以重听语音、观察手势。开启「逐步确认」可以在换嘴、点胶、取料和贴装前亲自下指令。选标准裸片后，点「星形划胶」切换胶路。</p>
    <h3>角色和声音</h3><p>点「曼波剧场」可以选队员、切换表情、拖动进度看动作，点人物也会有反应。扬声器控制工位和接力的声音，剧场的试听按钮可以单独播放。厂区与五站演示都内置曼波语音讲解，剧场另有七段角色原声。点表情动作即可听到配套音效，静音时仍可点声音按钮单独试听。地图里的服饰是角色造型，实际入场着装以所在洁净区要求为准。</p></div>`;
};
document.addEventListener('click',e=>{
  const n=e.target.closest('button');if(!n)return;
  const d=n.dataset;
  if(d.term)return book(d.term);
  if(d.mode)return showMode(d.mode);
  if(d.job!==undefined)return site(+d.job);
  if(d.readout)return panel('标定与测量',true).innerHTML=calibrationReport(f,cfg);
  if(d.repair){
    if(d.repair==='reset')return resetRecipe();
    if(d.repair==='replay'){
      if(!alarm||director.returning())return;
      director.react('fault');changeView('shell',true);
      score.fault(BondCues.incident(f,cfg));
      if(innerWidth<=980)$('player').scrollIntoView({block:'nearest',behavior:'smooth'});
      return;
    }
    if(d.repair==='ok')fix();else{$('why').textContent=alarm.why;director?.react('wrong');score.wrong();n.disabled=true}
    return;
  }
  if(d.case)return playCase(d.case);
  if(d.step!==undefined){jump(+d.step,true);return}
  if(d.view){
    if(bonding())autoShot=false;
    if(showAir)showMode('recipe',false);
    if(bonding()&&t>=45&&d.view==='work'){pause();setTime(0,true)}
    changeView(d.view);score.fx('move');
  }
});
document.addEventListener('keydown',e=>{
  if(walk.visible()||factory.visible()||twin.visible()||$('panel').open||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return;
  if(e.key==='Escape'&&document.body.classList.contains('focused')){$('expand').click();return}
  if(e.target.closest('input,select'))return;
  if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();$('play').click()}
  if(e.key==='ArrowLeft')$('prev').click();
  if(e.key==='ArrowRight')$('next').click();
});
function route(animate=true){
  const id=location.hash.slice(1);
  const challenge=id==='twin'||id.startsWith('twin/');
  if(!id||id==='walk'||id==='factory'||id.startsWith('factory/')||challenge){
    if($('panel').open)$('panel').close();
    if(playing)pause();
    if(document.body.classList.contains('focused'))$('expand').click();
    if(challenge){
      if(walk.visible())walk.hide();
      if(factory.visible())factory.hide();
      twin.show(...id.split('/').slice(1));return;
    }
    if(twin.visible())twin.hide();
    if(!id||id==='walk'){
      if(factory.visible())factory.hide();
      walk.show();return;
    }
    if(walk.visible())walk.hide();
    factory.show(id.split('/')[1]);return;
  }
  enter(routeIds.includes(id)?id:'campus',animate,false);
}
try{world=createLab3D($('gl'),$('labels'),book,site,commandOperator)}catch(err){$('noGL').hidden=false;console.error(err)}
window.addEventListener('hashchange',()=>route());
route(false);
requestAnimationFrame(frameLoop);
