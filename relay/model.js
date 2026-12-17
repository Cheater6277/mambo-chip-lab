/* Reversible educational model. Units of the pressure switch, flow and stroke are normalized.
   This file also runs under Node for the fault and motion tests. */
(function(root){
  const defaults=()=>({pattern:'dot',feed:'blue',part:'die',tip:'flat',fault:'ok',fan:true,valve:'auto',flow:80,old:'edge',probe:'touch',board:'fr4',pitch:1000});
  const tools={die:'flat',optic:'edge',cap:'small'};
  const names={die:'标准裸片',optic:'光敏裸片',cap:'片式电容'};
  const tips={flat:'平面橡胶吸嘴',edge:'边缘接触吸嘴',small:'小口径圆吸嘴'};
  const clamp=x=>Math.max(0,Math.min(1,x));

// Model coordinates are deliberately expanded for visibility. The calibration data below is synthetic.
  const P={px:-.42,pz:2,bx:.38,bz:-2.02,ux:1.81,uz:.48,cx:-2.58,cz:-2.15,fx:-4.21,fz:-1.65,gx:-1.755,gz:-.83,rx:-4.07,rz:-.14,gap:.51,cam:.91,disp:1.78,probe:2.46};
  const slots={flat:0,edge:2,small:4};
  // Four continuous strokes, including a closed-valve move between strokes.
  // Model coordinates only, not a dispensing recipe.
  const rays=[[-1,1],[1,-1],[-1,-1],[1,1],[-.74,0],[.74,0],[0,-.78],[0,.78]];
  const footprint=[.181,.166];
  function traceAt(s){
    const ramp=q=>{const a=clamp(q);return a*a*(3-2*a)};
    const strokes=[],starts=[26.48,26.95,27.42,27.82],ends=[26.83,27.30,27.70,28.10];
    let x=0,z=0,valve=false;
    const move=(i,p)=>{x+=(rays[i][0]-x)*p;z+=(rays[i][1]-z)*p};
    for(let n=0;n<4;n++){
      const a=starts[n],b=ends[n],prev=n?ends[n-1]:26;
      const ratio=ramp((s-a)/(b-a));
      move(n*2,ramp((s-prev)/(a-prev)));move(n*2+1,ratio);
      strokes.push(ratio);valve ||= s>=a&&s<b;
    }
    const end=1-ramp((s-28.44)/.25);
    return {x:x*end,z:z*end,strokes,valve};
  }
  function lesson(c){
    const cap=c.part==='cap',vr=c.feed==='gel';
    return {id:'bonding',name:'固晶',en:'Die Attach',equipment:'多芯片固晶机',duration:50,
      intro:cap?'两端各点一滴导电胶，电容端电极才有各自的连接。':'前方取裸片，后方贴到板上。先让吸嘴、镜头与工作台对准同一坐标。',
      steps:[
        {name:'换吸嘴',info:'我来选吸嘴。旧嘴回槽，等夹头抬起，再横移取新嘴。'},
        {name:'九点标定',info:'用一幅图里的九对坐标建立映射，再用第十点独立复核。'},
        {name:'标定力',info:'用零点和 1 N 求出信号换算关系，再加载 2 N 独立复核。'},
        {name:'测板高',info:'探头先读基准块。再测板面 A、B 两处，补偿点胶和贴装高度。'},
        {name:'找基准',info:'下视镜头先看 A，再看 B。两点决定这块板的位置和转角。'},
        {name:'点胶',info:cap?'两端焊盘各点一滴，留出中间的绝缘区。':c.pattern==='star'&&c.part==='die'?'四笔胶线在中心交会。换向时关阀，针尖离开后再复拍。':'扣除镜头与针尖的固定偏置，把针尖移到焊盘中心。'},
        {name:'取料',info:vr?'盘底抽气让膜下凹。吸嘴再抽气，带走物料。':'顶针从膜下托起裸片。我得等吸嘴真空建立，才能提起它。'},
        {name:'对准',info:'上视镜头从下方看物料，拾放头根据图像修正偏转。'},
        {name:'贴装',info:'轻轻压到目标力，再关真空。抬头时，物料要留在板上。'},
        {name:'固化',info:'转入后续热固化工位。看胶层在物料与基板之间定型。'}
      ],source:'https://www.besi.com/products-technology/product-details/product/datacon-2200-evo-plus/',part:names[c.part]};
  }
  // Centred least squares fit: U,V -> physical X,Y. The check point is never used in the fit.
  function calibrate(c){
    const measured=(x,y,i)=>[320+.1999*x+.005*y+.035*Math.sin(i*7)+(c.fault==='cal'&&i===8?13:0),240+.004*x-.2001*y+.04*Math.cos(i*6.4)];
    let points=Array.from({length:9},(_,i)=>{
      const x=(i%3-1)*1000,y=(1-Math.floor(i/3))*1000;
      return [...measured(x,y,i),x*c.pitch/1000,y*c.pitch/1000];
    });
    const sum=fn=>points.reduce((s,p)=>s+fn(p),0);
    const U=sum(p=>p[0])/9,V=sum(p=>p[1])/9;
    const a=sum(([u])=>(u-U)**2),b=sum(([u,v])=>(u-U)*(v-V)),d=sum(([,v])=>(v-V)**2);
    function coeff(k){
      const l=sum(p=>(p[0]-U)*p[k]),m=sum(p=>(p[1]-V)*p[k]);
      return [(d*l-b*m)/(a*d-b*b),(a*m-b*l)/(a*d-b*b)];
    }
    const [A,B]=coeff(2),[C,D]=coeff(3);
    const map=(u,v)=>[A*(u-U)+B*(v-V),C*(u-U)+D*(v-V)];
    const calc=(u,v,x,y)=>{const [X,Y]=map(u,v);return Math.hypot(X-x,Y-y)};
    const ref=[...measured(650,-420,14),650,-420];
    return {points,coeff:[A,B,C,D,U,V],map,scale:Math.hypot(A,C),scaleY:Math.hypot(B,D),ref,error:calc(...ref),rms:Math.sqrt(sum(p=>calc(...p)**2)/9)};
  }
  const cache=new Map();
  function fit(c){
    const key=c.pitch+'|'+(c.fault==='cal');
    if(!cache.has(key))cache.set(key,calibrate(c));
    return cache.get(key);
  }
  function issue(c){
    const fail=(at,reason,fix,yes,no,why,retry)=>({at,reason,fix,yes,no,why,retry});
    if(fit(c).error>3)return fail(9.78,c.fault==='cal'?'第九点识别偏了，独立复核没通过。':'九点拟合很整齐，但第十点偏了。检查标定片的真实间距。',{pitch:1000,...(c.fault==='cal'?{fault:'ok'}:{})},'核对间距并重新标定','增大贴装力','力影响接触。这里偏的是像素与实际距离的换算。',5);
    if(c.fault==='force')return fail(14.1,'参考载荷 2.00 N，读回 2.34 N。复核误差超过教学限值。',{fault:'ok'},'重标并复核测力曲线','调整吸嘴真空','真空用来拿住物料，贴装力来自独立的 Z 轴控制。',10);
    if(c.probe==='touch'&&c.board==='film')return fail(17.66,'未支撑的柔性区域在针下挠曲，读数跟着下沉。',{probe:'optic'},'改用光学测高','继续下压','继续下压会改变板形，换成非接触测量再比较。',15);
    if(c.probe==='optic'&&c.board==='mirror')return fail(17.7,'这块高反光试片的回光已饱和，当前测点无有效高度。',{probe:'touch'},'在支撑基准区用测高针','沿用上一板高度','上一板的高度无法代表当前板。此例有可接触的支撑区。',15);
    if(c.fault==='vision')return fail(23.5,'找到 A 点，B 点被遮挡，板的转角还不确定。',{fault:'ok'},'恢复 B 点后复拍','只用 A 点','一个圆点无法单独确定平面转角。',20);
    const star=c.part==='die'&&c.pattern==='star';
    if(c.fault==='offset')return fail(29.63,'基准 A、B 已通过。复拍显示胶量正常，'+(star?'胶路':'胶点')+'却向右偏了约 120 µm。',{fault:'ok'},'复核相机到针尖的偏置','增加出胶量','增大胶点不能修正中心。镜头和针尖在不同的位置，须复核两者的坐标关系。',25);
    if(c.fault==='glue')return fail(29.63,star?'复拍发现胶线过细，先别把裸片压下去。':'复拍发现胶点偏小，先别把物料压下去。',{fault:'ok'},'换试板并复核出胶','加大吸嘴真空','吸嘴不控制出胶。先核对针阀和试点。',25);
    if(c.tip!==tools[c.part])return fail(30.48,names[c.part]+'与当前接触区不匹配。请回工具库换嘴。',{tip:tools[c.part],old:c.tip},'换成'+tips[tools[c.part]],'只提高流量','提高流量不能改变吸嘴的接触区域。',0);
    if(c.fault==='release')return fail(32.46,c.feed==='blue'?'膜下顶针没升起，裸片还粘在蓝膜上。':'盘底没有释放，胶膜仍紧贴物料。',{fault:'ok'},c.feed==='blue'?'恢复顶升并复测':'恢复盘底抽气','强行上提吸嘴','先解除料盘对物料的约束，避免带料或损伤。',30);
    if(c.valve==='off')return fail(32.82,'吸取阀保持关闭，压力没有变化。',{valve:'auto'},'恢复自动阀控','增大流量','阀没打开，调高开度也无法接通吸取支路。',30);
    if(c.fault==='vac')return fail(32.86,'吸取阀已开，压力曲线却停在低位。',{fault:'ok'},'复查吸嘴密封','关闭离子风机','离子风机控制静电。检查吸嘴与物料间的密封。',30);
    if(c.flow<35)return fail(32.9,'达到拾取时限，吸嘴真空仍不足。',{flow:80},'恢复支路开度','重标视觉','压力建立太慢与相机坐标无关。',30);
    return null;
  }
  function frame(c,second){
    const err=issue(c),s=Math.min(Math.max(0,second),err?err.at:50),t=Math.max(0,s-20);
    const ease=(a,b)=>{const u=clamp((s-a)/(b-a));return u*u*(3-2*u)};
    const gate=(a,b,d,e)=>ease(a,b)-ease(d,e);
    const vr=c.feed==='gel',cap=c.part==='cap',open=c.valve==='auto'&&s>=31.65&&s<42.63;
    const release=c.fault==='release'?0:vr?gate(30.08,31,34.08,34.8):gate(31.72,32.17,33.05,33.68);
    const vacuum=(c.valve==='off'||!c.flow?0:c.fault==='vac'?.21:1)*gate(31.65,31.65+57/Math.max(1,c.flow),42.63,43);
    const pressure=Math.round(vacuum*100);
    const {px,pz,bx,bz,ux,uz,cx,cz,fx,fz,rx,rz,gap,cam,disp,probe}=P;
    const old=c.old===c.tip?(c.tip==='flat'?'edge':'flat'):c.old;
    const ret=rx+slots[old]*gap,acq=rx+slots[c.tip]*gap;
    // The wet deposit is imaged with the calibrated down camera. For the teaching
    // fault, the observed centroid has moved 24 pixels horizontally.
    const fitXY=fit(c),[A,B,C,D]=fitXY.coeff;
    const du=c.fault==='offset'?24:0,dv=c.fault==='offset'?.48:0;
    const wet={du,dv,x:A*du+B*dv,y:C*du+D*dv,ready:s>=29.55};
    const shift=wet.x*.002; // amplified lateral excursion on screen
    const dx=shift+(cap?-.18+.36*ease(27.18,27.6):0);
    const pickupCam=gate(28.82,29.48,30.12,30.67);
    const seek=[[0,-.36,-.68],[.98,ret,rz],[1.95,ret,rz],[2.86,acq,rz],[3.98,acq,rz],[5.48,cx-cam,cz],[9.8,cx-cam,cz],
      [10.65,fx,fz],[14.35,fx,fz],[14.99,P.gx-probe,P.gz],[15.91,P.gx-probe,P.gz],[16.8,bx-.68-probe,bz-.21],[17.9,bx-.68-probe,bz-.21],[18.64,bx+.68-probe,bz+.21],[19.53,bx+.68-probe,bz+.21],
      [20.7,bx-.95-cam,bz-.713],[21.73,bx-.95-cam,bz-.713],[23,bx+.95-cam,bz+.713],[24.55,bx+.95-cam,bz+.713],
      [25.97,bx-disp+dx,bz],[28.69,bx-disp+dx,bz],[29.23,bx-cam,bz],[29.69,bx-cam,bz],[30.72,px,pz],[34.85,px,pz],[36.93,ux,uz],[38.18,ux,uz],[39.96,bx,bz],[44.22,bx,bz],[45,bx-1,bz]];
    let i=1;while(i<seek.length-1&&s>seek[i][0])i++;
    const [a,X,Z]=seek[i-1],[b,X2,Z2]=seek[i],w=ease(a,b);
    const star=c.part==='die'&&c.pattern==='star',trace=star?traceAt(s):null;
    const headX=X+(X2-X)*w+(trace?.x||0)*footprint[0],headZ=Z+(Z2-Z)*w+(trace?.z||0)*footprint[1];
    const h=cap?.18:.088,rise=ease(33,34.76),place=ease(40.15,42.11),lift=ease(42.9,44.18);
    const stock=c.board==='film'?-.054:c.board==='mirror'?.077:0;
    const bottom=.69+(vr?0:.12*release)*(1-rise)+.93*rise-(.89-stock)*place;
    const dock=gate(1,1.39,1.61,1.96)+gate(2.9,3.29,3.52,3.95);
    const touch=gate(10.7,11.49,14.12,14.35);
    // The retractable feed camera sweeps below the tool before pickup.
    // Keep the Z spindle clear until the camera slide has left the pickup axis.
    const tipY=(s<30?1.67-1.20*dock-.91*touch:bottom+h+(.98-h)*(1-ease(30.73,31.6))+.82*lift)+.245*gate(28.6,29.41,30.42,30.82);
    const reference=ease(11.82,12.41)+ease(12.95,13.62)-2*ease(14.11,14.34);
    // Two independent reference loads give offset and conversion gain (mV/N).
    // This simulated channel can drift after training. The 2 N point is held out.
    const zero=.100,one=.904,slope=one-zero;
    const drift=c.fault==='force'?1.17:1;
    const check=zero+2*drift*slope,estimate=(check-zero)/slope;
    const raw=zero+reference*slope*(1+(drift-1)*ease(12.67,13.62));
    const force=(raw-zero)/slope;
    const forceCal={zero,one,slope,check,estimate,error:estimate-2,raw,now:reference,ready:s<11.7?0:s<12.58?1:s<13.81?2:3};
    const targetForce=cap?.48:c.part==='optic'?.65:1;
    const bondForce=targetForce*gate(41.58,42.11,42.67,42.9);
    const datum=gate(15,15.36,15.57,15.88);
    const sample=datum+gate(16.85,17.38,17.73,17.92)+gate(18.65,19.1,19.35,19.54);
    const surface=s<16?.66:.66+stock+(s<18?-.013:.013);
    const probeY=1.59-(1.59-surface+(s>=16&&c.board==='film'&&c.probe==='touch'?.08:0))*sample;
    const active=s<1.53?old:s<3.43?'':c.tip;
    return {s,t,old,active,star,trace,reference,force,forceCal,bondForce,targetForce,datum,probeY,sample,stock,headZ,headX,fit:fitXY,wet,shift,pickupCam,
      x:s<=34.85?px:s>40?bx:headX,z:s<=34.85?pz:s>40?bz:headZ,
      boardX:bx+6*(1-ease(14.96,16.52)),open,pressure,release,vr,tipY,h,bottom,
      angle:.141*(ease(34.86,36.8)-ease(37.38,38.18)),dispX:headX+disp,
      filled:gate(26,26.46,28.14,28.68),glue:(c.fault==='glue'?.28:1)*ease(26.6,27.1),
      glue2:(c.fault==='glue'?.28:1)*ease(27.67,28.08),
      spread:ease(41.58,42.1),scan:gate(29.18,29.31,29.65,29.75)+gate(20.66,20.77,21.46,21.7)+gate(22.96,23.1,23.8,24.2)+gate(5.48,5.7,9.6,9.8),
      count:Math.min(9,Math.max(0,Math.floor((s-5.65)*2.75)+1)),cure:ease(45.7,49.85),
      flatPick:cap,alarmAt:err?.at,alarm:err&&s>=err.at?err:null,step:Math.min(9,Math.floor(s/5)),picked:s>=33&&s<42.65,positionOK:s>=24,contact:s>=42.1};
  }
  root.BondModel={defaults,lesson,issue,frame,names,tips,tools,P,slots,calibrate,rays,footprint,traceAt};
})(globalThis);
