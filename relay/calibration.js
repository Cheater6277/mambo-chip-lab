(function(){
'use strict';
const blue='#2c69e5',grey='#b7cae3',navy='#38567b',green='#049576',orange='#d57515',red='#d5503b';
const num=(x,n=2)=>Number(x).toFixed(n);
const path=(d,c=grey,w=2,dash='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-dasharray="${dash}"/>`;
const dot=(x,y,r=3,c=blue)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const label=(x,y,t,c=navy,size=10)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-weight="600" font-size="${size}">${t}</text>`;
const box=(x,y,w,h,c,r=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
const svg=body=>`<svg viewBox="0 0 120 68" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const pad=n=>String(n+1).padStart(2,'0');
const slot=key=>pad(BondModel.slots[key]);
const signed=(value,n=2)=>Math.abs(value)<.5*10**(-n)?num(0,n):(value>0?'+':'')+num(value,n);
const voltage=x=>Number(x.toFixed(5)).toFixed(Math.abs(x*1000-Math.round(x*1000))<1e-8?3:5);
function forceDetails(f){
  const k=f.forceCal;
  if(!k)return '';
  const stage=k.ready,verified=stage>=3,failed=verified&&Math.abs(k.error)>.00001;
  const point=(name,target,reading,ordinal)=>`<tr><th scope="row">${name}</th><td>${target} N</td><td>${stage>=ordinal?voltage(reading)+' mV':'待采样'}</td></tr>`;
  const convert=stage<2?'<p>先采集空载信号，再施加 1 N 参考力。两点到齐后计算换算斜率。</p>':
    `<p>两点确定直线。先扣除空载信号，再按斜率换算成力。</p>
    <div class="cl-math">斜率 = (${num(k.one,3)} − ${num(k.zero,3)}) mV ÷ 1 N = ${num(k.slope,3)} mV/N<br>
    力 = (信号 − ${num(k.zero,3)} mV) ÷ ${num(k.slope,3)} mV/N</div>`;
  const verify=verified?`<p>独立施加 2 N，第三点只用于检查。</p>
    <div class="cl-math${failed?' cl-failed':''}">(${voltage(k.check)} − ${num(k.zero,3)}) mV ÷ ${num(k.slope,3)} mV/N = ${num(k.estimate)} N<br>
    示值误差 = ${num(k.estimate)} − 2.00 = ${signed(k.error)} N${failed?'，复核未通过':'，本次复核通过'}</div>`:
    '<p>下一项检验使用独立的 2 N 参考力，观察前两点得出的换算关系在更高载荷下是否仍然适用。</p>';
  return `<section class="cl-force"><h4>虚拟参考加载</h4>
    <table><thead><tr><th>用途</th><th>参考力</th><th>传感器信号</th></tr></thead><tbody>
    ${point('① 零点',0,k.zero,1)}${point('② 换算',1,k.one,2)}${point('③ 复核',2,k.check,3)}</tbody></table>
    ${convert}${verify}<p>${failed?'本例在较高载荷时读数偏高。若控制器据此过早停止增压，接触力可能偏小。演示在贴装前暂停，待重新核对测量通道。':'贴装时，控制器将力反馈与目标值比较，调节 Z 轴施力。若读数有系统偏差，即使显示达到目标，实际接触力也可能不合适。'}</p></section>`;
}
const forceCurve={};
function curve(c){
  const key=c.fault==='force'?'bad':'ok';
  if(!forceCurve[key]){
    const cfg={...BondModel.defaults(),fault:key==='bad'?'force':'ok'};
    forceCurve[key]=Array.from({length:101},(_,i)=>BondModel.frame(cfg,10+i*.05));
  }
  return forceCurve[key];
}
function read(f,c){
  const s=f.s,chapter=f.step,P=BondModel.P;
  let title,figure,a,b,caption,explain;
  const alarm=f.alarm;
  if(chapter===0){
    const current=f.active?slot(f.active):'—';
    title='七位工具库';
    figure=range(7,i=>{
      const x=4+i*16,key=['flat','','edge','','small','',''][i],empty=f.active===key;
      const clr=!key?grey:key==='edge'?orange:key==='small'?'#e45588':blue;
      return box(x,28,14,17,empty?green:navy)+dot(x+7,34,4,'#102e50')+
        (key&&!empty?box(x+4,15,6,20,clr)+box(x+2,21,10,4,clr):'')+
        label(x+7,57,i+1,key?navy:'#7f94b0');
    })+path(`M${11+16*(f.headX-P.rx)/P.gap} 3v8`,green,5);
    a=f.active?`${current} · ${BondModel.tips[f.active].replace('吸嘴','')}`:'空夹头横移';
    b=`还 ${slot(f.old)} → 取 ${slot(c.tip)}`;
    caption=f.active?'已装 '+BondModel.tips[f.active]:'旧嘴已归还，等待取新嘴';
    explain='本课使用 01 平面橡胶、03 边缘接触、05 小口径圆吸嘴。看夹头底部与相应槽位，同一把工具只能在一处。更换后还需核对工作中心和工具长度。';
  }else if(chapter===1){
    const fit=f.fit,count=f.count,show=s>=9.66;
    title=`九点标定 · ${count}/9`;
    const x=u=>60+(u-320)*.143,y=v=>34+(v-240)*.117;
    figure=box(19,2,82,64,'#d8e7fb')+range(9,i=>{
      const [u,v]=fit.points[i];
      return dot(x(u),y(v),4,i>=count?'#fff':c.fault==='cal'&&i===8?red:blue);
    });
    if(count===9){
      const [u,v]=fit.ref,xx=x(u),yy=y(v);
      figure+=path(`M${xx-5} ${yy}h10M${xx} ${yy-5}v10`,show&&fit.error>3?red:green,2.4);
    }
    a=count<9?'识别标定点':`${num(fit.scale,3)} µm/px`;
    b=show?`复核 ${num(fit.error)} µm`:count<9?`间距 ${c.pitch} µm`:'第十点复核中';
    caption='下视相机 · 同一工作平面';
    explain='蓝点参与拟合，十字是独立复核点。像素当量表示图像中每像素对应的实际长度。把间距设错也可能得到很小的拟合残差，所以另用一个已知点核对。';
  }else if(chapter===2){
    const k=f.forceCal;
    title=k?['测力 · 采零点','测力 · 1 N','独立复核 · 2 N','复核结果'][k.ready]:'参考测力 · N';
    const samples=curve(c),n=Math.min(101,Math.floor((s-10)*20)+1);
    const line=(k,size)=>range(size,i=>`${i?'L':'M'}${8+i} ${56-20*samples[i][k]}`);
    figure=path('M8 5V56H113M8 16H113M8 36H113',grey,1.1)+path(line('reference',101),orange,2,'4 3')+path(line('force',n),blue,2.6)+dot(8+20*(s-10),56-20*f.force,3.4,alarm?red:blue);
    a=k&&k.ready===3?`误差 ${signed(k.error)} N`:`参考 ${num(k?.now??f.reference)} N`;
    b=k?k.ready===3?`示值 ${num(k.estimate)} N`:`${num(k.raw,3)} mV`:`实测 ${num(f.force)} N`;
    caption='橙色虚线为参考加载，蓝线为测力示值';
    explain=k?`当前参考力 ${num(k.now)} N，原始信号 ${voltage(k.raw)} mV。${k.ready>=2?'换算后示值 '+num(f.force)+' N。':'等待采齐两个标定点。'}`:'先找零，再用已知参考力核对示值。';
  }else if(chapter===3){
    const optic=c.probe==='optic',left=s>=17.38&&!alarm,right=s>=19.10&&!alarm;
    const base=.66+f.stock,xx=s<18?31:89;
    title=(optic?'光学测高':'接触测高')+' · 两点';
    figure=path('M9 50L111 40',green,6)+label(31,65,'A')+label(89,65,'B')+
      box(xx-9,2,18,14,navy)+path(`M${xx} 16V${16+(xx===31?29:23)*f.sample}`,optic?red:blue,optic?1.7:3.5);
    if(optic)figure+=path(`M${xx} ${16+(xx===31?29:23)*f.sample}L${xx+15} 10`,orange,1.6,'3 2');
    a=alarm?(optic?'回光饱和':'板面下挠'):right?'ΔZ 26 µm':left?'A 点已记录':'等待采样';
    b=right?`B ${num(f.stock*1000+13,0)} µm`:left?`A ${num(f.stock*1000-13,0)} µm`:s<16.52?'载具进站':'测量 A 点';
    if(s<16){
      title=(optic?'光学测高':'接触测高')+' · 基准块';
      figure=box(27,47,66,17,grey)+box(32,42,56,6,navy)+box(50,2,20,14,blue)+path('M60 16V'+(16+26*f.datum),optic?red:blue,optic?1.7:3.5)+label(60,60,'Z = 0',navy);
      a=s>=15.43?'基准已记录':'对准基准块';b='相对零位';
    }
    caption=s<16?'基准块作为本次相对测量的零位':'A、B 为板面两处采样位置';
    explain='先在基准块上记录读数，再求板面与基准的高度差。两点可提示高差，完整平面还需要更多非共线测点。接触测量会受支撑条件影响，光学测量需检查回光质量。';
  }else if(chapter===8){
    title='贴装 · 力反馈';
    const force=f.bondForce??0,target=f.targetForce??1;
    const y=18+17*Math.max(0,Math.min(1,(1.82-f.tipY)/.95));
    figure=box(15,54,76,8,green)+box(30,49,46,5,orange)+box(42,y-22,22,18,navy)+
      box(35,y-4,36,9,blue)+box(32,f.picked?y+5:f.contact?40:y+5,42,9,navy)+
      path('M104 8V58',grey,7)+path('M104 58V'+(58-50*Math.min(1,Math.max(0,force/2))),green,7)+path('M95 '+(58-target*25)+'h18',orange,2);
    a=`接触 ${num(force)} N`;
    b=force>.005?`目标 ${num(target)} N`:s<42?'按板高下降':'卸载回升';
    caption='绿柱为接触力，橙线为目标力，满刻度为 2 N';
    explain='板面高度决定从哪里开始减速。工具接触物料后，传感器的电信号按前面得到的关系转为力反馈，供控制器调整施力。吸嘴真空只负责保持物料。';
  }else{
    const captions=['找基准','点胶','取料','上视对准','贴装','热固化'];
    title=captions[chapter-4]+' · '+(chapter===9?'截面':'俯视');
    const x=u=>58+u*11,y=v=>35+v*10;
    if(chapter===9){
      figure=box(8,48,104,11,green)+box(25,42,70,6,orange)+box(30,27,60,15,navy)+path('M45 22q-5 -5 0 -11M60 22q-5 -5 0 -11M75 22q-5 -5 0 -11',orange);
    }else{
      const nx=x(f.headX),ny=y(f.headZ),cx=x(f.headX+P.cam),dx=x(f.dispX);
      figure=box(4,2,112,64,'#deebfc',6)+box(x(P.bx)-17,y(P.bz)-10,34,20,green)+dot(x(P.px),y(P.pz),10,navy)+dot(x(P.ux),y(P.uz),6,'#74a4d6')+
        path(`M${nx} ${ny}H${dx}`,navy,2.6)+dot(nx,ny,4,blue)+dot(cx,ny,3.5,'#fff')+dot(dx,ny,3.4,orange);
    }
    a=[s<21?'寻找 A':alarm?'B 点遮挡':f.positionOK?'A、B 已定位':'寻找 B',alarm?(f.shift?'中心偏右':'胶量不足'):f.star?('划胶 '+f.trace.strokes.filter(v=>v>0).length+' / 4'):f.glue<.01?'针尖对位':'已出胶',`真空 ${f.pressure}%`,`θ ${num(f.angle*180/Math.PI,1)}°`,f.contact?'接触胶层':'受控下降',`固化 ${Math.round(f.cure*100)}%`][chapter-4];
    b=['下视相机','针尖偏置补偿',f.vr?'VR 来料':'蓝膜来料','上视轮廓校正',s>42.63?'解除吸附':'使用测高结果','时间已压缩'][chapter-4];
    caption=chapter===9?'板面、胶层和物料':'蓝点为吸嘴，白点为下视相机，橙点为点胶针';
    explain=['镜头依次寻找两个基准点，修正板件的位置与方向。只找到一个圆点时仍缺少角度信息。','相机定位后，按已知偏置将针尖移到目标，并结合板面高度控制出胶间隙。','料盘释放与吸嘴吸取分别判断。板高标定不参与吸取真空的判断。','上视相机检查吸嘴上的物料方向，旋转轴修正偏角。角度为本次模拟值。','板面高度影响下降终点，参考力标定帮助检查接触力反馈。此处仅展示动作，没有实测力曲线。','镜头切换至后续固化工位。尺寸与时间均已缩放，进度只代表本段动画。'][chapter-4];
  }
  if(chapter===5&&f.wet.ready){
    const dx=f.wet.x*.21;
    title=(f.star?'胶路':'胶点')+'复拍 · 中心偏差';
    const resin=f.star?Array.from({length:4},(_,i)=>{
      const [u,v]=BondModel.rays[2*i],[r,q]=BondModel.rays[2*i+1];
      return path(`M${60+dx+u*17} ${34+v*15}L${60+dx+r*17} ${34+q*15}`,orange,f.glue*3+.6);
    }).join(''):dot(60+dx,34,Math.max(3,14*f.glue),orange);
    figure=box(7,3,106,62,navy,7)+box(32,11,56,46,'#ffda7d',3)+resin
      +path('M60 7V61M20 34H100','#afffff',1.3,'3 2')+dot(60+dx,34,2,'white');
    caption='青色十字为目标，白点为测得的出胶中心';
    a='X '+signed(f.wet.x,1)+' µm';b='Y '+signed(f.wet.y,1)+' µm';
    explain='相机先把图像位移转换成平面位移。针尖在镜头旁边，滑座还要扣除工具间距。视觉复核通过后，错误的工具间距仍会造成系统性偏移。';
  }
  return {title,figure:svg(figure),a,b,caption,explain};
}
let last=null;
window.readCalibration=function(f,c){
  const host=document.getElementById('calLive');
  if(!host||!f||!c)return;
  if(!last||last.host!==host||!host.firstElementChild){
    host.innerHTML='<div class="cl-head"><strong></strong><button type="button" data-readout="true">展开数据 ↗</button></div><div class="cl-row"><div class="cl-graph"></div><div><b></b><span></span></div></div>';
    last={host,h:host.querySelector('strong'),graph:host.querySelector('.cl-graph'),a:host.querySelector('b'),b:host.querySelector('span')};
  }
  const token=[Math.floor(f.s*15),f.step,f.forceCal?.ready,!!f.alarm,f.active,f.count,c.old,c.tip,c.part,c.feed,c.pitch,c.board,c.probe,c.fault,c.valve,c.flow].join('|');
  if(last.token===token)return;
  last.token=token;
  const data=read(f,c);
  host.classList.toggle('cl-alarm',!!f.alarm);
  if(last.h.textContent!==data.title)last.h.textContent=data.title;
  if(last.a.textContent!==data.a)last.a.textContent=data.a;
  if(last.b.textContent!==data.b)last.b.textContent=data.b;
  if(last.figure!==data.figure){last.graph.innerHTML=data.figure;last.figure=data.figure}
};
window.calibrationReport=function(f,c){
  if(!f||!c)return '';
  const data=read(f,c),fit=f.fit;
  let extra='';
  if(f.step===1){
    const [u,v,xx,yy]=fit.ref,[x,y]=fit.map(u,v);
    extra=f.count<9?'<p>采满九点后计算当量和残差。</p>':`<p>横向 ${num(fit.scale,4)} µm/px　纵向 ${num(fit.scaleY,4)} µm/px<br>拟合均方根误差 ${num(fit.rms,3)} µm</p>`+(f.s>=9.66?`<p>独立点已知坐标 (${xx}, ${yy}) µm<br>预测坐标 (${num(x)}, ${num(y)}) µm<br>误差 ${num(fit.error,3)} µm，课堂上限为 3 µm。</p>`:'<p>独立复核尚未完成。</p>');
    extra+=`<table><thead><tr><th>点</th><th>图像位置 / px</th><th>标定坐标 / µm</th></tr></thead><tbody>${range(f.count,i=>{const [u,v,x,y]=fit.points[i];return `<tr><td>${i+1}</td><td>${num(u,1)}, ${num(v,1)}</td><td>${x}, ${y}</td></tr>`})}</tbody></table>`;
  }
  if(f.step===2)extra=forceDetails(f);
  if(f.step===5&&f.wet.ready){
    const [A,B]=f.fit.coeff,{du,dv,x}=f.wet;
    extra=`<p>检测到的横、纵偏移分别为 ${num(du)} px、${num(dv)} px。取九点标定所得变换的第一行。</p><div class="cl-math">ΔX = ${num(A,4)} × ${num(du)} + ${num(B,4)} × ${num(dv)} ≈ ${num(x,1)} µm</div><p>${f.shift?'本例把针尖间距填小，滑座向左补偿不足，落点偏右。复核后换试板重放点胶。':'出胶中心落在目标处。中心位置和胶量要分别检查。'}示意图放大了横向误差。</p>`;
  }
  if(f.step===8&&f.forceCal){
    const k=f.forceCal;
    const target=f.targetForce??1;
    extra=`<div class="cl-math">零点 ${num(k.zero,3)} mV，斜率 ${num(k.slope,3)} mV/N<br>2 N 独立复核误差 ${signed(k.error)} N</div><p>本次贴装目标为 ${num(target)} N。按上面的线性换算，达到目标时对应的模拟信号为 ${voltage(k.zero+target*k.slope)} mV。当前接触力为 ${num(f.bondForce??0)} N。</p>`;
  }
  if(f.step===3)extra=`<p>基准块　${f.s>=15.43?'0 µm':'待记录'}</p><p>相对高度　A ${f.s>=17.38&&!f.alarm?num(f.stock*1000-13,0)+' µm':'—'}　B ${f.s>=19.1?num(f.stock*1000+13,0)+' µm':'—'}</p>`+(f.s>=19.1?`<div class="cl-math">目标在 A、B 中点。沿这条线作线性插值，得到中点相对基准的高度为 (${num(f.stock*1000-13,0)} + ${num(f.stock*1000+13,0)}) ÷ 2 = ${num(f.stock*1000,0)} µm。演示用这个值修正针尖和吸嘴的 Z 终点。</div>`:'');
  return `<div class="cl-report"><h3>${data.title}</h3><figure>${data.figure}<figcaption>${data.caption}</figcaption></figure><b>${data.a}　${data.b}</b><p>${data.explain}</p>${f.alarm?`<p class="cl-warning">${f.alarm.reason}</p>`:''}${extra}<small>虚拟示教数据仅用于理解原理，不能用于实机操作或验收。</small></div>`;
};
})();
