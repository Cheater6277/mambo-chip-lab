function makeWalkApp({score,icon}){
 const P=WalkPlan,root=document.getElementById('walk'),get=id=>document.getElementById('wk'+id);
 const fmt=x=>String(Math.floor(x/60)).padStart(2,'0')+':'+String(Math.floor(x%60)).padStart(2,'0');
 const button=(id,label,txt)=>'<button type="button" id="wk'+id+'" aria-label="'+label+'" title="'+label+'">'+txt+'</button>';
 root.innerHTML='<section class="wkFilm">'+
 '<div class="wkFrame"><canvas id="wkView" aria-label="早班跟拍，拖动环看，点击播放或暂停"></canvas>'+
 '<div class="wkHud"><div class="wkStation"><i id="wkLight"></i><b id="wkPhase"></b><span id="wkState"></span></div>'+
 '<div class="wkTools">'+button('Mute','关闭声音',icon('sound'))+button('Reset','恢复跟拍视角',icon('center'))+button('Full','沉浸模式',icon('expand'))+'</div></div>'+
 '<div id="wkIntro"><small>早班现场　/　DB-02</small><h1>跟曼波进厂</h1><p>从第一声刷卡，到第一颗合格首件</p>'+
 button('Begin','跟曼波进厂',icon('play')+'开始跟拍')+'<a class="twShortcut" href="#twin">首件保卫战 ↗</a></div>'+
 '<div id="wkSpeaker" hidden></div><div id="wkSpeech" hidden aria-live="polite"><b id="wkName"></b><span id="wkWords"></span></div>'+
 '<button id="wkTarget" hidden></button><div id="wkEnd" hidden><b>07 批已复机</b><span>真空恢复　·　首件合格　·　记录已交接</span>'+
 button('Again','重看早班',icon('reset')+'重看早班')+button('Deep','前往固晶工位','看固晶特写 '+icon('right'))+'</div>'+
 '<div id="wkMissing" hidden>当前环境无法打开三维视图。<button id="wkExit">打开厂区总览</button></div></div>'+
 '<div class="wkRibbon"><div class="wkPlayback">'+button('Prev','上一幕',icon('prev'))+button('Play','播放',icon('play'))+button('Next','下一幕',icon('next'))+'</div>'+
 '<span id="wkTime"></span><input id="wkSeek" type="range" aria-label="早班时间轴" min="0" max="'+P.duration+'" step=".01" value="0">'+
 '<span class="wkLength">'+fmt(P.duration)+'</span><div class="wkModes">'+button('Auto','连续跟拍','连续跟拍')+button('Hands','亲手操作','亲手操作')+'</div></div>'+
 '<div id="wkScenes" aria-label="按场景跳转">'+P.chapters.map(([t,s],i)=>'<button data-chapter="'+i+'"><span>'+String(i+1).padStart(2,'0')+'</span>'+s+'</button>').join('')+'</div></section>';
 const canvas=get('View'),slider=get('Seek'),target=get('Target'),scenes=[...root.querySelectorAll('[data-chapter]')];
 const visible=()=>!root.hidden;
 let stage,run=false,manual=false,waiting=null,t=0,frame=0,last=0,started=false,spoken=null,at=-1,drag=null,dragSeek=false;
 const voiceTrack=P.voices.map(([start,index,id,recorded])=>{
   const key=recorded?id:'walk_'+id;
   const clip=recorded?{duration:MAMBO_BANK.lengths[id],levels:MAMBO_BANK.levels[id],text:MAMBO_BANK.labels[id]}:window.WALK_LINES[id];
   return [start,index,id,recorded,clip,key];
 });
 function voiceAt(){
   const l=P.latest(voiceTrack,t);
   if(l&&t-l[0]<l[4].duration)return l;
 }
 function syncAudio(){
   const line=voiceAt();
   if(!run||line===spoken)return;
   if(line)score.dialogue(line[2],line[1],t-line[0],line[3]);
   spoken=line;
 }
 function place(el,pt,margin,lo,hi){
   const [x,y,ok]=stage.project(...pt),w=canvas.clientWidth,h=canvas.clientHeight;
   el.style.left=Math.max(margin,Math.min(w-margin,x))+'px';
   el.style.top=Math.max(lo,Math.min(h-hi,y))+'px';
   return ok&&x>12&&x<w-12&&y>lo&&y<h-hi;
 }
 function draw(){
   if(!visible()||!stage)return;
   const line=P.latest(voiceTrack,t),clip=line?.[4];
   const speaking=clip&&t-line[0]<clip.duration+.39&&!waiting,who=speaking?line[1]:-1;
   const signal=run?window.mamboSpeech?.():null;
   const actual=signal&&signal.key===line?.[5]?signal:null;
   let lip=actual;
   if(!lip&&speaking&&t-line[0]<clip.duration){
     const level=(clip.levels[Math.floor((t-line[0])*30)]||0)*.01;
     lip={level,mouth:level<.078?'rest':level<.32?'small':level<.65?'vowel':'open'};
   }
   if(lip&&line[3])lip={...lip,reaction:line[2]};
   stage.render(t,who,lip);
   const speech=get('Speech'),name=get('Name'),bubble=get('Speaker');
   speech.hidden=!speaking;bubble.hidden=true;
   if(speaking){
     if(get('Words').textContent!==clip.text){
       name.textContent=P.names[who];get('Words').textContent=clip.text;
       root.style.setProperty('--wkAccent',P.colors[who]);
       bubble.textContent=P.names[who];
     }
     const p=P.at(who,t);
     if(t>62&&!waiting&&canvas.clientWidth>540)bubble.hidden=!place(bubble,[p.x,1.78,p.z],74,82,125);
   }
   const [,phase,state]=P.latest(P.phases,t);
   if(get('Phase').textContent!==phase){
     get('Phase').textContent=phase;get('State').textContent=state;
     root.dataset.state=t>=64&&t<85?'alarm':t>=85&&t<94?'check':'run';
   }
   slider.value=t;slider.style.setProperty('--percent',(t/P.duration*100)+'%');
   slider.setAttribute('aria-valuetext',phase+' '+fmt(t));get('Time').textContent=fmt(t);
   const i=P.chapters.indexOf(P.latest(P.chapters,t));
   if(at!==i){
     at=i;scenes.forEach((el,k)=>el.setAttribute('aria-current',k===i?'step':'false'));
     const list=get('Scenes'),b=scenes[i];
     if(list.scrollWidth>list.clientWidth)list.scrollLeft=b.offsetLeft-(list.clientWidth-b.clientWidth)/2;
   }
   get('Intro').hidden=started;get('End').hidden=t<P.duration;
   target.hidden=!waiting;
   if(waiting){
     target.textContent=waiting[1];place(target,waiting.slice(2),77,92,68);
   }
 }
 function label(){
   const btn=get('Play'),title=run?'暂停':waiting?waiting[1]:t>=P.duration?'重播':'播放';
   btn.title=title;btn.setAttribute('aria-label',title);btn.innerHTML=icon(run?'pause':t>=P.duration?'reset':'play');
   get('Auto').setAttribute('aria-pressed',!manual);get('Hands').setAttribute('aria-pressed',manual);
 }
 function pause(){
   run=false;cancelAnimationFrame(frame);score.stop();spoken=null;label();
 }
 function tick(ts){
   if(!run||!visible())return;
   const old=t;t=Math.min(P.duration,t+Math.max(0,Math.min(.35,(ts-last)*.001)));last=ts;
   waiting=manual&&P.actions.find(([s])=>s>old&&s<=t);
   if(waiting)t=waiting[0];
   if(t>=P.duration||waiting)pause();
   else{
     for(const [s,key] of P.cues)if(s>old&&s<=t)score.fx(key);
     if(P.footfalls.some(s=>old<s&&s<=t))score.fx('step');
     syncAudio();frame=requestAnimationFrame(tick);
   }
   draw();
 }
 function start(){
   if(!stage||run||!visible())return;
   if(t>=P.duration){t=0;stage.reset()}
   run=true;waiting=null;started=true;score.unlock();syncAudio();label();last=performance.now();frame=requestAnimationFrame(tick);
   get('Intro').hidden=true;target.hidden=true;
 }
 function jump(next,play=true){
   pause();started=true;waiting=null;t=Math.max(0,Math.min(P.duration,next));
   stage?.reset();draw();label();if(play&&t<P.duration)start();
 }
 function toggle(){if(run)pause();else start()}
 function step(delta){jump(P.chapters[Math.max(0,Math.min(at+delta,P.chapters.length-1))][0])}
 function setMode(hands){
   manual=hands;
   if(waiting&&!hands)start();
   if(!started)get('Begin').innerHTML=icon('play')+(manual?'亲手刷卡进厂':'开始跟拍');
   label();draw();
 }
 function full(enable){
   document.body.classList.toggle('wkFull',enable);
   get('Full').innerHTML=icon(enable?'shrink':'expand');
   get('Full').setAttribute('aria-label',enable?'退出沉浸模式':'沉浸模式');
   get('Full').title=get('Full').getAttribute('aria-label');draw();
 }
 function show(){
   root.hidden=false;document.body.classList.add('walking');
   document.getElementById('walkHome').setAttribute('aria-current','page');
   for(const id of ['map','factoryHome','lab'])document.getElementById(id).removeAttribute('aria-current');
   document.getElementById('lab').innerHTML=icon('pulse')+'固晶工位';
   document.title='跟班进厂 · 曼波封测厂仿真和数字孪生';
   window.scrollTo({top:0});label();
   if(!stage)try{stage=makeWalkWorld(canvas)}
   catch(e){get('Missing').hidden=false;console.error(e);return}
   draw();
 }
 function hide(){
   pause();root.hidden=true;document.body.classList.remove('walking','wkFull');
   document.getElementById('walkHome').removeAttribute('aria-current');
 }
 get('Begin').onclick=get('Again').onclick=target.onclick=start;
 get('Play').onclick=toggle;get('Next').onclick=()=>step(1);get('Prev').onclick=()=>step(-1);
 get('Auto').onclick=()=>setMode(false);get('Hands').onclick=()=>setMode(true);
 get('Reset').onclick=()=>{stage?.reset();draw()};
 get('Mute').onclick=()=>document.getElementById('sound').click();
 get('Full').onclick=()=>full(!document.body.classList.contains('wkFull'));
 get('Deep').onclick=()=>location.hash='bonding';get('Exit').onclick=()=>location.hash='factory';
 scenes.forEach((el,i)=>el.onclick=()=>jump(P.chapters[i][0]));
 slider.onpointerdown=()=>{dragSeek=run;pause()};
 slider.oninput=()=>jump(+slider.value,false);
 slider.onchange=slider.onpointerup=()=>{if(dragSeek&&t<P.duration)start();dragSeek=false};
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,moved:0}};
 canvas.onpointermove=e=>{
   if(!drag||!stage)return;
   const dx=drag.x-e.clientX,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.moved+=Math.abs(dx)+Math.abs(dy);
   if(drag.moved>5){stage.orbit(dx,dy);if(!run)draw()}
 };
 canvas.onpointerup=()=>{if(drag&&drag.moved<6&&!waiting)toggle();drag=null};
 canvas.onpointercancel=()=>drag=null;
 canvas.addEventListener('wheel',e=>{if(e.ctrlKey)return;e.preventDefault();stage?.scale(e.deltaY*.0005);if(!run)draw()},{passive:false});
 window.addEventListener('resize',()=>{if(visible())draw()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&visible())pause()});
 document.addEventListener('keydown',e=>{
   if(!visible()||document.getElementById('panel').open||e.ctrlKey||e.altKey||e.metaKey||e.defaultPrevented)return;
   if(e.key==='Escape')full(false);
   if(e.target.closest('input,select'))return;
   if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();toggle()}
   if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1);
 });
 return {visible,show,hide,pause,restart:()=>jump(0),sound:on=>{
   const b=get('Mute');b.innerHTML=icon(on?'sound':'mute');
   b.title=on?'关闭声音':'开启声音';b.setAttribute('aria-label',b.title);
   spoken=null;if(on&&visible())syncAudio();
 }};
}
