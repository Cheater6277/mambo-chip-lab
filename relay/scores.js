function makeScore(){
  let ac,current,voice=null,enabled=true,actor=0,noise,lineTimer;
  const sources=new Set(),lines=window.FACTORY_LINES||{};
  const bank=MAMBO_BANK;
  for(const [id,line] of Object.entries(window.WALK_LINES||{})){
    const key='walk_'+id;
    bank.urls[key]=line.url;bank.starts[key]=0;bank.levels[key]=line.levels;
    bank.lengths[key]=line.duration;bank.volumes[key]=.92;bank.labels[key]=line.text;
  }
  const caption=document.getElementById('narration');
  for(const [id,line] of Object.entries(lines)){
    const key='guide_'+id;
    bank.urls[key]=line.url;bank.starts[key]=0;bank.levels[key]=line.levels;
    bank.lengths[key]=line.duration;bank.volumes[key]=.92;bank.labels[key]=line.text;
  }
  const guideDone=()=>{
    if(caption)caption.hidden=true;
    window.onGuideChange?.(null);
  };
  // Optional deployment check. Tap only this page's playing voice element.
  // Never route the monitor to the speakers or request a microphone.
  const probe=window.location?.search && new URLSearchParams(window.location.search).get('soundcheck')==='1'
    ? makeVoiceProbe() : null;
  function makeVoiceProbe(){
    const display=document.createElement('div');
    display.style.cssText='position:fixed;z-index:99999;bottom:8px;left:50%;transform:translateX(-50%);width:max-content;max-width:94vw;pointer-events:none;border-radius:8px;background:#102746ec;color:#ecfaff;font:600 12px/1.6 system-ui;padding:4px 10px';
    display.textContent='音轨自检 · 等待角色开口';
    const panel=document.getElementById('panel');
    document.body.append(display);
    panel?.addEventListener('close',()=>document.body.append(display));
    const data=new Float32Array(2048);
    let stream,source,meter,peak,frames,overlap,title;
    function end(){
      source?.disconnect();
      stream?.getTracks().forEach(t=>t.stop());
      stream=source=meter=null;
    }
    function begin(element){
      end();
      // A modal dialog is in the browser's top layer, above fixed elements.
      (panel?.open?panel:document.body).append(display);
      title='音轨自检 · '+label(current);
      peak=frames=overlap=0;
      display.textContent=title+' · 等待音轨';
      try{
        stream=element.captureStream();
        source=ac.createMediaStreamSource(stream);
        meter=ac.createAnalyser();meter.fftSize=data.length;
        source.connect(meter);
      }catch{
        end();display.textContent=title+' · 浏览器暂不支持音轨检测';
      }
    }
    function sample(mouth){
      if(!meter)return;
      meter.getFloatTimeDomainData(data);
      let value=0;
      for(let i=0;i<data.length;i++)value=Math.max(value,Math.abs(data[i]));
      peak=Math.max(peak,value);
      if(value>.01){
        frames++;
        if(mouth!=='rest')overlap++;
      }
      const db=peak>0?(20*Math.log10(peak)).toFixed(1)+' dBFS':'等待信号';
      display.textContent=title+' · 峰值 '+db+' · 有声帧张口 '+overlap+'/'+frames;
    }
    return {begin,sample,end};
  }
  function stopVoice(){
    clearTimeout(lineTimer);lineTimer=undefined;
    probe?.end();
    if(voice&&current?.startsWith("guide_"))guideDone();
    voice?.pause();voice=null;
  }
  function stop(){
    stopVoice();
    // Discard scheduled notes too. Suspending alone would replay them on unmute.
    for(const source of sources){source.stop();source.disconnect()}
    sources.clear();
  }
  window.mamboSpeech=()=>{
    if(!voice||voice.paused||voice.ended)return null;
    const time=Math.max(0,voice.currentTime-MAMBO_BANK.starts[current]);
    if(time>=MAMBO_BANK.lengths[current])return null;
    const f=time*MAMBO_BANK.fps,i=Math.floor(f),row=MAMBO_BANK.levels[current];
    const level=((row[i]||0)*(1+i-f)+(row[i+1]||0)*(f-i))*.01;
    const mouth=level<.078?'rest':level<.32?'small':level<.65?'vowel':'open';
    probe?.sample(mouth);
    return {index:actor,key:current,clip:MAMBO_BANK.cues[current]||current,time,duration:MAMBO_BANK.lengths[current],level,mouth};
  };
  const speech={
    ninth:'第九点歪啦！',pitch:'间距不对呀！',force:'读数偏高啦！',bend:'板子弯啦！',glare:'好刺眼呀！',
    mark:'看不清啦！',dry:'胶太少啦！',skew:'胶偏啦！',mismatch:'换个吸嘴！',pin:'顶针没动！',
    stuck:'还粘着呢！',valve:'阀没开呀！',leak:'咦？没吸住！',flow:'吸得太慢啦！',
    swap:'换吸嘴！',dot:'开始点胶！',trace:'画个星星！',pick:'准备取料！',press:'轻轻压！',
    stop:'等一下！',retry:'再试一次！',vision:'拍个照！',haji:'哈吉米！',ah:'啊～～！',
    go:'出发喽！',take:'接住啦！',check:'对准啦！',wow:'完成啦！',cut:'切好啦！',hold:'吸住啦！',
    send:'交给你啦！',coat:'包好喽！',test:'通过啦！',trill:'嘚嘚嘚……诶！',reference:'哒哒哒～'
  };
  const label=key=>MAMBO_BANK.labels[key]||speech[key];
  const clips=new Map();
  for(const key of MAMBO_BANK.keys){
    register(key);
  }
  function register(key){
    const clip=new Audio(MAMBO_BANK.urls[key]);
    if(key.startsWith('guide_'))clip.addEventListener('ended',()=>{if(voice===clip&&clip.ended)guideDone()});
    if(probe){
      clip.addEventListener('playing',()=>{if(voice===clip&&!clip.paused)probe.begin(clip)});
      clip.addEventListener('ended',()=>{if(voice===clip&&clip.ended)probe.end()});
    }
    clip.preload='auto';clips.set(key,clip);
  }
  function unlock(){
    if(!enabled||!window.AudioContext)return;
    ac??=new AudioContext();
    if(ac.state!=='running')ac.resume().catch(()=>{});
  }
  function silence(){
    stop();
    if(ac?.state==='running')ac.suspend().catch(()=>{});
  }
  function playSource(source,output,t,ms,volume,attack=.009){
    const gain=ac.createGain(),end=t+ms/1000;
    gain.gain.setValueAtTime(.0001,t);
    gain.gain.exponentialRampToValueAtTime(volume,t+attack);
    gain.gain.exponentialRampToValueAtTime(.0001,end);
    output.connect(gain);gain.connect(ac.destination);
    sources.add(source);source.onended=()=>sources.delete(source);
    source.start(t);source.stop(end+.01);
  }
  function hit(from,to,ms,volume=.045,type='sine',delay=0){
    if(!enabled||!ac)return;
    const t=ac.currentTime+delay,osc=ac.createOscillator();
    osc.type=type;osc.frequency.setValueAtTime(from,t);osc.frequency.exponentialRampToValueAtTime(to,t+ms/1000);
    playSource(osc,osc,t,ms,volume);
  }
  // A narrow band of noise for air, suction, and the impact of a relay.
  function air(from,to,ms,volume,delay=0){
    if(!enabled||!ac)return;
    if(!noise){
      noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
      const samples=noise.getChannelData(0);
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    }
    const t=ac.currentTime+delay,src=ac.createBufferSource(),filter=ac.createBiquadFilter();
    src.buffer=noise;filter.type='bandpass';filter.Q.value=1.4;
    filter.frequency.setValueAtTime(from,t);filter.frequency.exponentialRampToValueAtTime(to,t+ms/1000);
    src.connect(filter);playSource(src,filter,t,ms,volume,Math.min(.035,ms/10000));
  }
  // Each transient precedes a single spoken line, even when machine time is held.
  // The sound design illustrates the fault and does not reproduce a vendor alarm.
  const faults={
    cal(){hit(1320,1320,90);hit(1320,1320,90,.045,'sine',.077);hit(1120,360,193,.056,'triangle',.154);return 245},
    pitch(){hit(660,660,310);hit(700,700,300,.04,'sine',.01);return 142},
    force(){hit(224,62,248,.118,'triangle');hit(520,900,185,.041,'sine',.09);return 165},
    touch(){hit(650,172,391,.067,'triangle');hit(277,355,178,.04,'sine',.132);return 190},
    optic(){[1050,1570,2200].forEach((n,i)=>hit(n,n*1.3,210,.027,'sine',.04*i));return 128},
    vision(){air(2960,990,67,.22);air(1840,670,83,.21,.077);hit(915,580,176,.041,'sine',.142);return 228},
    glue(){hit(543,968,84,.055);air(1700,810,104,.12,.063);hit(478,293,109,.058,'sine',.15);return 200},
    offset(){hit(760,1380,210,.045,'triangle');hit(1380,650,183,.046,'triangle',.127);return 167},
    tip(){for(const t of [0,.121]){air(3400,510,73,.23,t);hit(1740,1540,142,.044,'triangle',t)}return 207},
    pin(){hit(347,96,96,.096,'triangle');hit(326,91,84,.065,'triangle',.066);return 95},
    gel(){air(660,2300,359,.19);hit(229,683,245,.048,'triangle',.043);hit(467,133,140,.052,'sine',.203);return 235},
    valve(){air(1240,670,52,.21);hit(340,318,352,.052,'triangle',.031);return 125},
    vac(){air(3900,1800,620,.22);air(3250,1470,358,.11,.215);return 103},
    flow(){air(780,1920,528,.135);for(const t of [0,.125,.25])hit(631,622,92,.039,'sine',t);return 250}
  };
  function fault(id){
    stop();
    document.getElementById('shout').classList.remove('shouting');
    const key=BondCues.voices[id];
    if(!enabled||!ac){speak(key,1);return}
    const leadIn=faults[id]();
    lineTimer=setTimeout(()=>{
      speak(key,1);
      if(lines.alarm)lineTimer=setTimeout(()=>narrate('alarm',1),MAMBO_BANK.lengths[key]*1000+180);
    },leadIn);
  }
  function wrong(){
    stop();
    hit(580,428,128,.047,'triangle');hit(419,275,212,.043,'triangle',.088);
    speak('stop',1);
  }
  function correct(){
    stop();
    document.getElementById('shout').classList.remove('shouting');
    hit(659,659,221);hit(988,988,318,.045,'sine',.094);
  }
  function dialogue(id,index,offset=0,recorded=false){
    const key=recorded?id:'walk_'+id;
    if(!enabled||!bank.urls[key]||offset>=bank.lengths[key])return;
    if(!clips.has(key))register(key);
    speak(key,index,true).catch(()=>{});
    // Seek relative to the audible start, including each MP3's lead silence.
    if(offset>.04)voice.currentTime=bank.starts[key]+offset;
  }
  function fx(k){
    if(k==='trip'){hit(1040,948,188,.038,'triangle');hit(1040,948,180,.031,'triangle',.28)}
    if(k==='breeze')for(let i=0;i<5;i++)air(930+i*30,1530,908,.033,i*.72);
    if(k==='step'){hit(226,81,88,.049,'triangle');hit(478,187,42,.024,'sine',.018)}
    if(k==='click'){hit(1330,210,82,.073,'triangle');hit(1190,550,89,.06,'sine',.086)}
    if(k==='focus'){hit(1540,1400,93,.026);hit(2080,2000,100,.024,'sine',.075)}
    if(k==='move'){hit(160,730,256,.049,'triangle');hit(410,169,210,.042,'triangle',.162)}
    if(k==='pop'){hit(453,919,190,.052);hit(915,1400,123,.04,'sine',.062)}
    if(k==='oops'){hit(447,390,150,.044,'triangle');hit(348,154,363,.046,'triangle',.122)}
    if(k==='done')[659,831,988,1318,1661].forEach((n,i)=>hit(n,n,480,.032,'sine',i*.076));
  }
  function narrate(id,index=1){
    const line=lines[id];
    if(!line||!enabled)return false;
    const key='guide_'+id;
    if(!clips.has(key))register(key);
    const promise=speak(key,index,true),active=voice;
    if(caption){caption.querySelector('span').textContent=line.text;caption.hidden=false}
    window.onGuideChange?.(id,line);
    promise.catch(()=>{if(voice===active&&current===key)guideDone()});
    return true;
  }
  function speak(key,index=0,preview=false){
    if(!preview){
      const node=document.getElementById('shout');
      node.textContent=label(key);node.classList.remove('shouting');void node.offsetHeight;node.classList.add('shouting');
    }
    if(!enabled&&!preview)return;
    stopVoice();current=key;actor=index;voice=clips.get(MAMBO_BANK.cues[key]||key);
    voice.currentTime=MAMBO_BANK.starts[key];voice.volume=MAMBO_BANK.volumes[key];
    voice.preservesPitch=true;voice.playbackRate=1;
    const playing=voice.play();if(!preview)playing.catch(()=>{});return playing;
  }
  const events={
    campus:[[.15,'go'],[3.65,'cut'],[4.33,'move'],[6.07,'take'],[8.9,'click'],[9.5,'hold'],[10.25,'move'],[10.84,'send'],[14.5,'pop'],[15.83,'check'],[16.6,'move'],[18.18,'take'],[20.06,'pop'],[21.5,'coat'],[22.56,'move'],[24.36,'click'],[26.85,'focus'],[27.56,'test'],[28.8,'done'],[29,'reference',1]],
    bonding:[[.12,'swap'],[1.52,'click'],[3.43,'click'],[4.09,'take'],[5.25,'vision'],[5.84,'focus'],[7.19,'focus'],[8.71,'focus'],[9.01,'trill'],[11.55,'click'],[13.6,'click'],[15.3,'move'],[17.33,'focus'],[19.14,'focus'],[20.8,'focus'],[23.1,'focus'],[24.21,'check'],[25.15,'dot'],[26.8,'pop'],[29.5,'focus'],[30.17,'pick'],[31.63,'click'],[33.22,'hold'],[35.23,'move'],[37.2,'focus'],[38.45,'move'],[40.3,'press'],[42.28,'click'],[43.7,'haji'],[45.2,'move']],
    dicing:[[2.7,'focus'],[3.65,'move'],[5.1,'click'],[10.61,'move'],[14.09,'cut']],
    wire:[[2.85,'pop'],[4.29,'click'],[7.1,'move'],[11.64,'click'],[14,'check']],
    encap:[[2.16,'focus'],[5.18,'pop'],[10.34,'move'],[13.52,'coat']],
    test:[[4.13,'click'],[6.6,'focus'],[8.48,'focus'],[10.6,'click'],[13.21,'test']]
  };
  // The close-up follows a separate COB recipe. Narration uses real seconds
  // while the machine timeline can run at four speeds.
  const guideTimes=[[.12,'swap'],[5.13,'cal'],[10.1,'force'],[15.1,'height'],[20.12,'align'],[25.1,'glue'],[30.1,'pick'],[35.12,'inspect'],[40.1,'press']];
  function cross(id,a,b,index,frame,quiet=false,speed=1){
    const guided=id==='bonding'&&lines.swap;
    const relay=id==='campus'&&lines.relay0;
    if(relay&&!quiet){
      for(let i=0;i<5;i++){
        const at=i===4?25.2:6*i+.08;
        if(a<at&&b>=at&&(!voice||voice.paused||voice.ended||!current?.startsWith('guide_')))narrate('relay'+i,i);
      }
    }
    if(guided&&!quiet){
      for(const [at,k] of guideTimes)if(a<at&&at<=b){
        const key=k==='glue'&&frame?.star?'trace':k==='pick'?(frame?.vr?'gel':frame?.flatPick?'flatpick':'pick'):k;
        if(lines[key]&&b+(lines[key].duration+.04)*speed<=(frame?.alarmAt??Infinity)&&(!voice||voice.paused||voice.ended||!current?.startsWith('guide_')))narrate(key,index);
      }
    }
    const track=events[id]||[];
    for(const [t,k,person] of track)if(t>a&&t<=b){
      if(!speech[k])fx(k);
      else if(!quiet){
        if(relay&&(k!=='reference'||(voice&&!voice.paused&&!voice.ended)))continue;
        if(guided&&(k!=='haji'||(voice&&!voice.paused&&!voice.ended)))continue;
        const key=k==='dot'&&frame?.star?'trace':k;
        // Voices play at natural speed. Leave space for the next line or
        // machine alarm instead of cutting a word in half, even at 2×.
        const nextLine=track.find(([at,cue])=>at>t&&speech[cue]);
        const limit=Math.min(frame?.alarmAt??Infinity,nextLine?.[0]??Infinity);
        if(b+(MAMBO_BANK.lengths[key]+.035)*speed<=limit)speak(key,person??index);
      }
    }
  }
  document.addEventListener('pointerdown',unlock,{passive:true});
  document.addEventListener('keydown',unlock);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  window.factorySpeech=window.mamboSpeech;
  return {fx,cross,speak,narrate,dialogue,fault,wrong,correct,unlock,silence,stop,speech,label,get enabled(){return enabled},toggle(){enabled=!enabled;if(enabled)unlock();else silence();return enabled}};
}
