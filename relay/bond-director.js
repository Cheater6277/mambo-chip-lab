(function(root){
  const steps={0:'换嘴',25:'点胶',30:'取料',40:'贴装'};
  const gate=s=>steps[s]||'';
  const nextGate=s=>[25,30,40,50].find(n=>n>s)||50;
  const slot=k=>String(1+root.BondModel.slots[k]).padStart(2,'0');
  function problem(f,c){
    if(!f.alarm)return '';
    if(f.step<6)return ['','cal','force','probe','vision',c.fault==='offset'?'offset':'glue'][f.step];
    if(c.tip!==root.BondModel.tools[c.part])return 'tip';
    if(c.fault==='release')return 'release';
    if(!f.open)return 'valve';
    return c.fault==='vac'?'vac':'flow';
  }
  // The same sensor can fail in very different ways. Keep physical cause,
  // voice and choreography together even if more than one setting is wrong.
  function incident(f,c){
    const id=problem(f,c);
    if(id==='cal'&&c.fault!=='cal')return 'pitch';
    if(id==='probe')return c.probe;
    if(id==='release')return c.feed==='gel'?'gel':'pin';
    return id;
  }
  const voices={cal:'ninth',pitch:'pitch',force:'force',touch:'bend',optic:'glare',
    vision:'mark',glue:'dry',offset:'skew',tip:'mismatch',pin:'pin',gel:'stuck',
    valve:'valve',vac:'leak',flow:'flow'};
  function faultVoice(f,c){return voices[incident(f,c)]}
  // x is a place in the aisle, not the position of the faulty component.
  // The operator stays outside the guard and looks diagonally into the cell.
  function panel(label,start,check){
    return {kind:'panel',side:1,label,start,check,duration:0,steps:0};
  }
  function glass(x,label,start,check,pace){
    const steps=Math.round((x+16.2)/1.87);
    return {kind:'glass',x,side:x<0?1:-1,label,start,check,steps,duration:steps*pace};
  }
  const routes={
    cal:panel('圈出第九点',.64,1.48),pitch:panel('核对标定片间距',.78,1.68),
    force:glass(-4.07,'看测力台',.72,1.05,.27),
    touch:glass(-2.69,'看板面下挠',.65,1.12,.255),
    optic:glass(1.27,'避开回光',.88,1.35,.227),
    vision:glass(3.33,'找基准 B',.61,1.31,.245),
    glue:glass(2.12,'比对胶点大小',.73,1.18,.244),
    offset:panel('核对针尖偏置',.58,1.67),
    tip:glass(-3.33,'核对工具槽',.72,1.25,.243),
    pin:glass(-1.67,'看膜下顶针',.61,1.15,.234),
    gel:glass(-.47,'看托盘膜面',.81,1.32,.262),
    valve:panel('查吸取阀状态',.57,1.43),
    vac:glass(4.27,'查真空表读数',.76,1.15,.212),
    flow:panel('查流量曲线',.88,1.6)
  };
  function focus(f,id){
    const p=root.BondModel.P;
    if(id==='vac')return {x:3.73,y:.84,z:3.74};
    if(id==='pin'||id==='gel')return {x:p.px,y:id==='pin'?.39:.68,z:p.pz};
    if(id==='tip')return {x:p.rx+p.gap*root.BondModel.slots[f.active],y:.52,z:p.rz};
    if(id==='glue')return {x:p.bx,y:.72+f.stock,z:p.bz};
    let x=f.headX,y=f.tipY,z=f.headZ;
    if(f.step===1||f.step===4||f.step===5&&f.s>28.73){x+=p.cam;y=.86+f.stock}
    else if(f.step===3){x+=p.probe;y=f.probeY}
    else if(f.step===5){x=f.dispX;y=1.68-.95*f.filled+f.stock}
    else if(f.step===7)y=f.bottom;
    return {x,y,z};
  }
  function faultLabel(f,c){
    if(f.step===1)return c.fault==='cal'?'第九点误识别':'标定间距有误';
    if(f.step===2)return '力值超差';
    if(f.step===3)return c.probe==='touch'?'测点下挠':'回光饱和';
    if(f.step===4)return '未找到 B 点';
    if(f.step===5)return c.fault==='offset'?'胶路偏移':'出胶不足';
    if(f.s<31)return '吸嘴不匹配';
    if(c.fault==='release')return c.feed==='gel'?'托盘未释放':'顶针未升起';
    if(!f.open)return '吸取阀未开';
    return c.fault==='vac'?'吸嘴真空不足':'真空建立超时';
  }
  // Derive gestures and readouts from the same reversible state as the mechanical station.
  function cue(f,c,waiting=false){
    const {s,step}=f, p=(s-5*step)/5;
    let action=['tool','calibrate','calibrate','calibrate','inspect','dispense','pick','inspect','place','inspect'][step];
    let label='',face='',contact=false,tone='normal';
    if(f.alarm){
      label=faultLabel(f,c);action='oops';tone='hold';
    }else if(waiting){
      label='确认'+gate(s);action='ready';face='smug';
    }else switch(step){
      case 0:
        label=s<1.53?'归还 '+slot(f.old)+' 号嘴':s<3.43?'取 '+slot(c.tip)+' 号嘴':slot(c.tip)+' 号嘴已锁紧';
        contact=s>=1&&s<=3.53;
        if(s>3.93){tone='success';action='wink'}
        break;
      case 1:
        contact=f.scan>.6;
        label=s<9?'标定 '+f.count+' / 9':s<9.79?'独立点复核':'复核通过';
        if(s>8.65&&s<9.22)face='glance';
        break;
      case 2:
        contact=f.forceCal.ready>0;
        label=s<11.7?'测力台清零':'读回 '+Math.max(0,f.force).toFixed(2)+' N';
        if(s>13.85)face='glance';
        break;
      case 3:
        contact=f.sample>.8||f.datum>.8;
        label=s<16?'测高基准':(c.probe==='touch'?'触针':'光学')+'测高 · '+(s<18?'A':'B');
        break;
      case 4:
        contact=f.scan>.7;
        label=f.positionOK?'基准已对齐':'寻标 · '+(s<22?'A':'B');
        if(f.positionOK){action='smug';tone='success'}
        break;
      case 5:
        contact=f.star?f.trace.valve:(s>=26.6&&s<27.1||c.part==='cap'&&s>=27.67&&s<28.08);
        label=s>=28.65?(f.star?'复拍胶路':'复拍胶点'):f.star?'划胶 '+f.trace.strokes.filter(v=>v>0).length+' / 4':s<26.6?'针尖对位':c.part==='cap'?'双点 · '+(s<27.67?'左':'右'):'中心点胶';
        if(s>=28.65)action='inspect';
        if(s>=29.7){face='smug';tone='success';label='复拍通过'}
        break;
      case 6:
        contact=f.open&&!f.picked;
        label=f.picked?'真空保持':f.open?'真空 '+f.pressure+'%':c.feed==='gel'?'托盘抽气':'顶针对位';
        if(f.picked){tone='success';action=s<34.2?'wink':'inspect'}
        break;
      case 7:
        contact=s>=36.8&&s<38.2;
        label=s<36.8?'移至上视镜头':s<38.2?'校正 '+(f.angle*180/Math.PI).toFixed(1)+'°':'移向基板';
        break;
      case 8:
        contact=f.bondForce>.001;
        label=s<41.58?'贴装对位':s<42.9?'压合 '+f.bondForce.toFixed(2)+' N':'解除真空 · 抬头';
        if(s>42.9){tone='success';action='smug'}
        break;
      case 9:
        contact=f.cure>0&&f.cure<1;
        label=s<45.7?'送入固化炉':'固化 '+Math.floor(f.cure*100)+'%';
        if(f.cure>=1){action='cheer';tone='success';label='固晶完成'}
        break;
    }
    const id=incident(f,c);
    return {label,action,detail:{progress:p,sample:f,problem:problem(f,c),incident:id,route:routes[id],focus:focus(f,id),alarm:!!f.alarm,tone,contact,step,stage:action,
      source:c.feed,tool:step===0&&f.active===f.old?f.old:c.tip,part:c.part,probe:c.probe,face,star:f.star,
      pathX:f.trace?.x,pathZ:f.trace?.z,strokes:f.trace?.strokes}};
  }
  root.BondCues={gate,nextGate,cue,problem,incident,voices,routes,faultVoice};
  const cases={
    cal:['第九点误识别',5],pitch:['标定间距填错',5,{pitch:960}],
    force:['测力值漂移',10],touch:['柔性板下挠',15,{board:'film',probe:'touch'}],
    optic:['光学回光饱和',15,{board:'mirror',probe:'optic'}],vision:['遮挡基准 B',20],
    glue:['出胶不足',25],offset:['针尖偏置填错',25],
    tip:['吸嘴不匹配',30,{}],vac:['吸嘴漏气',30],
    pin:['顶针未升起',30,{fault:'release',feed:'blue'}],
    gel:['托盘未释放',30,{fault:'release',feed:'gel'}],
    valve:['吸取阀关闭',30,{valve:'off'}],flow:['流量不足',30,{flow:15}]
  };
  function loadCase(cfg,id){
    const B=root.BondModel;
    const [,from,patch={fault:id}]=cases[id];
    // Preserve a compatible recipe, removing only competing fault injections.
    cfg.fault='ok';
    if(cfg.pitch!==1000)cfg.pitch=1000;
    if(cfg.flow<35)cfg.flow=80;
    if(cfg.board==='film'&&cfg.probe==='touch'||cfg.board==='mirror'&&cfg.probe==='optic')cfg.board='fr4';
    if(id==='pin'&&cfg.part==='cap')cfg.part='die';
    cfg.valve='auto';
    cfg.tip=B.tools[cfg.part];
    if(id==='tip')cfg.tip=cfg.tip==='edge'?'flat':'edge';
    Object.assign(cfg,patch);
    return from;
  }
  Object.assign(root.BondCues,{cases,loadCase});
// Alarm time keeps advancing after the process has stopped.
  const clamp=v=>Math.max(0,Math.min(1,v));
  function smooth(a,b,n){const t=clamp((n-a)/(b-a));return t*t*(3-2*t)}
  // A brief command precedes an automatic cycle. A press is not a copy of
  // valve-open time: in particular four glue strokes need only one command.
  function controls(f,c,action){
    const {s}=f;
    const span=(a,b,k=.2)=>smooth(a-k,a,s)*(1-smooth(b,b+k,s));
    let turn=.5,press=0,adjust=0,prePress=0,preAdjust=0,watch=0;
    const confirm=(start,end)=>{
      press=Math.max(press,span(start+.09,end-.09,.09));
      prePress=Math.max(prePress,span(start,end,.25));
    };
    const dial=(start,end,value)=>{
      turn+=value*smooth(start,end,s);
      adjust=Math.max(adjust,span(start+.04,end-.04,.04));
      preAdjust=Math.max(preAdjust,span(start,end,.26));
    };
    const select=(root.BondModel.slots[c.tip]-2)*.114;
    dial(.22,.84,select);
    dial(5.17,5.56,-select);
    dial(10.34,11.34,-.19);
    dial(12.46,13.45,.19);
    dial(16.05,16.6,.14);
    dial(18.08,18.57,-.14);
    dial(20.19,20.6,.16);
    dial(22.01,22.74,-.16);
    dial(25.16,25.73,f.star?.24:.12);
    dial(30.08,30.78,f.star?-.24:-.12);
    dial(37.38,38.18,-.24);
    dial(40.19,41.14,.24);
    confirm(.88,1.19);confirm(5.64,5.93);confirm(11.46,11.78);
    confirm(15.24,15.58);confirm(20.67,20.94);confirm(25.82,26.17);
    confirm(31.02,31.37);confirm(36.82,37.11);confirm(41.21,41.53);confirm(45.22,45.55);
    // Follow the real head between commands, returning to the magnified
    // camera image for mark finding, glue inspection and angle correction.
    watch=span(1.45,3.69,.31)+span(10.05,10.17,.23)+span(11.99,12.22,.24)+
      span(15.74,15.88)+span(16.93,17.65)+span(18.88,19.48)+span(21.41,21.66)+
      span(26.48,28.41,.28)+span(31.66,33.14)+span(34.66,36.44,.42)+span(38.61,39.97,.38)+
      span(41.82,42.85,.28);
    if(f.alarm||action==='ready'||action==='cheer'){
      press=prePress=preAdjust=adjust=watch=0;
      if(action==='ready'&&s===0)turn=.5;
    }
    return {press,prePress,adjust,preAdjust,turn,watch};
  }
  function travel(elapsed,returning,route){
    const onPanel=route.kind==='panel';
    const start=returning?(onPanel?.49:.34):route.start,runTime=route.duration;
    const u=runTime?clamp((elapsed-start)/runTime):Number(elapsed>=start),a=.17;
    const curve=(u<a?u*u/(2*a):u>1-a?(1-a)-(1-u)**2/(2*a):u-a/2)/(1-a);
    const distance=onPanel?0:returning?1-curve:curve;
    const speed=clamp(Math.min(u,1-u)/a);
    let mode=returning?'recover':'startle',phase=clamp(elapsed/start);
    if(u>0&&u<1){mode='run';phase=u}
    if(u>=1){mode=returning?'operate':'look';phase=clamp((elapsed-start-runTime)/.54)}
    return {mode,phase,distance,speed,returning,elapsed,route,start,atSite:elapsed-start-runTime,
      stride:curve*Math.PI*route.steps,done:returning&&elapsed>=start+runTime+.42};
  }
  function shot(s,waiting){
    if(waiting||s>=50)return 'shell';
    return s<.91||s>=4.05&&s<5.6||s>=19.55&&s<20.7||s>=24&&s<25.87||
      s>=33.45&&s<35.12||s>=39.76&&s<41.06||s>=43.26&&s<45?'shell':'close';
  }
  Object.assign(root.BondCues,{travel,shot});
  root.makeBondDirector=function(){
    const display=root.makeStationDisplay();
    const monitor={surface:display.surface,stamp:0,running:false};
    let elapsed=0,returnAt=Infinity,wrongUntil=-1,retryUntil=-1,last=null,previousStep=-1;
    let task=null,route=null;
    function clear(){
      elapsed=0;returnAt=Infinity;wrongUntil=-1;retryUntil=-1;previousStep=-1;task=route=null;
    }
    function react(key){
      if(key==='fault'||key==='reset')clear();
      if(key==='wrong')wrongUntil=elapsed+.89;
      if(key==='retry'){clear();retryUntil=performance.now()+850}
    }
    function recall(reason){
      if(task||!route)return false;
      task=reason;returnAt=Math.max(elapsed,route.start+route.duration+route.check);return true;
    }
    function draw(f,c,now,playing,waiting){
      const dt=last==null?0:Math.min(.10,Math.max(0,(now-last)/1000));last=now;
      const frame=cue(f,c,waiting),d=frame.detail;
      let motion=null,tap=false;
      if(f.alarm){
        route=d.route;
        elapsed+=dt;
        const returning=elapsed>=returnAt;
        motion=travel(returning?elapsed-returnAt:elapsed,returning,route);
        if(elapsed<wrongUntil)d.face='squeeze';
        if(returning)frame.label=route.kind==='panel'?'准备复核':'返回控制台';
        else if(motion.mode==='run')frame.label=route.x<0?'前往左窗':'前往右窗';
        else if(motion.mode==='look')frame.label=d.incident==='glue'&&f.star?'比对胶线粗细':route.label;
        if(motion.mode==='run'){
          const step=Math.floor(motion.stride/Math.PI);
          tap=step!==previousStep;previousStep=step;
        }else previousStep=-1;
      }else{
        if(task||elapsed>0)clear();
        if(now<retryUntil&&playing){frame.label='重新检查';d.face='wink'}
        if(f.s===0&&!playing&&!waiting){frame.action='ready';frame.label='点击开工'}
      }
      const hands=controls(f,c,frame.action);
      Object.assign(monitor,{action:frame.action,detail:d,label:frame.label,motion,tap,
        running:playing,waiting,speech:root.mamboSpeech?.(),now,...hands});
      monitor.stamp=display.update(frame.action,d);
      return motion?.done?task:null;
    }
    return {draw,react,monitor,recall,returning:()=>!!task};
  };
})(globalThis);
