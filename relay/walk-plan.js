// The walking tour has one reproducible timeline. Units are seconds and metres.
(function(scope){
'use strict';
const pi=Math.PI,lerp=(a,b,k)=>a+(b-a)*k,clamp=x=>Math.max(0,Math.min(1,x));
const ease=(a,b,t)=>{let s=clamp((t-a)/(b-a));return s*s*(3-2*s)};
const names=['曼波','门岗 · 阿岗','仓管 · 栗子','技术员 · 小芯','设备 EE · 栗毛','工艺 PE · 薄荷'];
const colors=['#704acb','#26517f','#ad641c','#1762c5','#c54d69','#007e6a'];
const lines=[
 [.90,0,'hello'],[3,1,'card'],[6.09,1,'pass'],[10.18,0,'gown'],[16,0,'shower'],[21.28,0,'wind'],
 [27.88,0,'call'],[32.4,2,'send'],[37.94,2,'loaded'],[45.3,0,'dock'],[50.26,2,'in'],[55.25,0,'out'],
 [65.32,0,'fault'],[69.24,3,'hold'],[76.05,4,'check'],[80.1,4,'fix'],[85.05,4,'ok'],
 [89.55,5,'first'],[94.36,5,'release'],[98.1,0,'done']
];
// Unmodified MamboAudio takes fit between lines. The fourth field identifies
// a recording in the shared bank rather than a synthesized shift line.
const reactions=[
 [.05,0,'mambo',true],[5.055,0,'duang',true],[13.61,0,'laugh',true],
 [23.79,0,'aminos',true],[40.86,0,'wow',true],[64.115,0,'dou',true],[100.63,0,'yay',true]
];
const voices=[...lines,...reactions].sort((a,b)=>a[0]-b[0]);
const duration=102.5;
const chapters=[[0,'门岗刷卡'],[8.9,'换无尘服'],[15.3,'通过风淋'],[27.7,'仓库取料'],[38,'随车配送'],[47,'自动上下料'],[63.7,'报警到场'],[74.1,'设备排查'],[85,'首件放行']];
const phases=[
 [0,'早班报到','A01 · 人员入口'],[3,'门禁核验','工牌 0518'],[4.3,'通行许可','闸门开启'],
 [8.9,'更衣区','05 号更衣柜'],[12.4,'穿戴检查','帽口 · 拉链 · 手套'],
 [15.3,'风淋缓冲间','入口开启 · 出口锁闭'],[20.5,'双门互锁','人员在位'],[21,'风淋中','转身吹淋'],[25.5,'洁净区','入口锁闭 · 出口开启'],
 [27.7,'固晶区叫料','07 批 · 引线框架'],[32,'立库出料','满盒下行'],[34.5,'仓库取料','辊台接驳'],[38,'AGV 在途','原料仓 → DB-02'],
 [47,'机台对接','核对批号与目的地'],[50,'自动上料','蓝盒 → 进料口'],[55,'自动下料','回收口 → 橙盒'],[60,'移载完成','小车离站'],
 [64,'吸嘴真空低','DB-02 · 停机'],[69,'技术员接报','挂起 07 批'],[74.1,'设备工程师到场','核查真空曲线'],
 [80,'吸嘴漏气','停机换嘴'],[85,'真空恢复','试吸 · 待首件'],[89.45,'工艺工程师复核','贴装位置 · 胶量'],
 [94,'首件签核','DB-02 · 恢复生产'],[98,'交接完成','07 批 · 已记录']
];
// The finger, moving keycap and monitor use a single stroke.
const panelKey={x:26.04,y:.491,z:-.593,depth:.017,stroke(t){
 const pulse=(a,b,c,d)=>ease(a,b,t)-ease(c,d,t);
 return pulse(69.59,69.7,70.33,70.45)+pulse(76.95,77.2,79.24,79.42);
}};
// Manual mode stops at the actual scene objects before their state changes.
const actions=[
 [2.96,'刷工牌',.685,.759,-.634],[10.04,'换上无尘服',4.8,1.33,-1.84],
 [20.7,'确认风淋',9.99,1.38,-1.61],[27.75,'呼叫送料车',13.8,1.86,-1.38],
 [49.9,'确认移载',22.77,.97,-.31],[68.98,'挂起这批料',26.04,1.26,-.77],
 [79.89,'执行换嘴',24.91,1.42,-.91],[93.99,'签核首件',24.91,1.42,-.91]
];
const cues=[[4.28,'focus'],[5.16,'move'],[10.2,'click'],[12.04,'pop'],[16.7,'move'],[20.48,'click'],[21,'breeze'],[25.56,'focus'],[32,'click'],[37.76,'click'],[38,'move'],[47.22,'focus'],[49.94,'click'],[54.8,'click'],[59.72,'click'],[64,'trip'],[70.37,'click'],[81,'click'],[84.87,'focus'],[94.02,'done']];
const latest=(arr,t)=>arr.reduce((a,x)=>x[0]<=t?x:a,null);
function agv(t){return 12.55+1.88*ease(27,31,t)+8.77*ease(38,47,t)+6.8*ease(60,64,t)}
// Pose track keys: time, x, z, yaw (+Z is forward), optional hold or linear motion.
const tracks=[
 [[0,-1.66,.035,.28],[.38,-1.66,.035,.28],[.94,-1.51,.035,1.38],[1.19,-1.27,.028,1.58],[2.22,-.139,-.058,1.70],[2.78,.336,-.13,1.91],[4.91,.336,-.13,1.91],[5.2,.336,0,1.57],
 [6.05,1.08,0,1.57],[6.66,1.68,0,1.57],[7.2,2.24,0,1.66],[8.49,3.62,-.22,1.83],[9.12,4.32,-.45,2.28],[9.97,4.8,-1.1,3.14],[11.53,4.8,-1.1,3.14],[12.63,4.8,-.64,.1],
 [14.28,4.8,-.64,.13],[15,4.88,-.56,1.05],[16.95,6.38,0,1.57],[17.52,6.38,0,1.57],[19.6,8.75,0,1.57],
 [20.6,8.75,0,.04],[21.66,8.75,0,.04],[24.61,8.75,0,2*pi],[25.35,8.75,0,2*pi],
 [26.46,8.75,0,2.5*pi],[29.5,11.92,.67,1.03],[31.85,13.25,1.55,2.87],[36.9,13.25,1.55,2.72],
 [38.51,13.89,1.62,1.59],[46.7,22.25,1.62,1.60],[47.9,23.26,1.68,2.76],[49,23.96,1.85,3.42],
 [58.96,23.96,1.85,3.42],[61.6,24.38,1.7,2.85],[64.35,24.38,1.7,2.85],[65,24.38,1.7,1.25],
 [67.5,23.54,1.34,1.96],[72.51,23.54,1.34,1.97],[76,23.54,1.34,2.16],[84,23.54,1.34,2.28],
 [88.7,23.54,1.34,1.98],[95.35,23.54,1.34,1.81],[97.94,24.11,2.25,.77],[99.8,24.11,2.25,.16],[103,24.11,2.25,.15]],
 [[0,.39,-2.07,-.58],[2.95,.39,-2.07,-.13],[4.95,.39,-2.07,.06],[7,.39,-2.07,.66],[8.15,.39,-2.07,.86],[9.81,.39,-2.07,-.42]],
 // The inventory clerk remains in the marked alcove, clear of both the ASRS and the AGV.
 [[0,17.04,-1.4,-.86],[34.7,17.04,-1.4,-.92],[37.8,17.04,-1.4,-.45],[40.67,17.04,-1.4,-.25],[42.32,17.04,-1.4,.49],[53,17.04,-1.4,.52]],
 [[0,31,2,-1.72],[64.19,31,2,-1.72],[67.42,26.71,1.04,-2.03],[68.92,26.24,-.1,-2.99],[70.72,26.24,-.1,-2.99],[72.55,27.36,.21,-1.13],[83,27.36,.21,-1.65],[88.35,27.39,.3,-1.56],[96,27.39,.3,-1.4],[96.84,27.39,.92,-.21],[98.17,27.47,1.52,-.46]],
 [[0,31.7,2.41,-1.8],[71.22,31.7,2.41,-1.8],[73.99,27.91,1.91,-1.64],[75.31,26.24,1.23,-2.35],[76.22,26.24,-.1,-2.99],[79.94,26.24,-.1,-2.99],[81.52,25.48,.02,-2.35],[84.6,25.48,.02,-2.35],[85.81,25.78,.34,-1.17],[89.72,25.78,.34,-1.17],[95.8,25.78,.34,-1.35],[96.77,25.81,.51,.33],[97.96,26.36,1.49,.21],[98.63,26.37,1.52,-.28]],
 [[0,18.7,.61,1.67],[84.81,18.7,.61,1.67],[88.76,24.2,.16,1.74],[89.62,24.55,-.16,2.59],[91.81,24.55,-.16,2.59],[93.31,24.45,.17,1.35],[96.52,24.45,.17,.58],[98.32,25.27,1.51,.39],[99.22,25.27,1.52,-.08]]
];
function at(id,t){
 const k=tracks[id];let d=0;
 for(let j=1;j<k.length;j++){
   const [a,x,z,yaw]=k[j-1],[b,X,Z,Y]=k[j],l=Math.hypot(X-x,Z-z);
   if(t<=b){
     const u=clamp((t-a)/(b-a));
     const still=(v,w)=>v&&w&&v[1]===w[1]&&v[2]===w[2];
     const enter=j===1||still(k[j-2],k[j-1])?Math.min(.38,.18/(b-a)):0;
     const exit=j===k.length-1||still(k[j],k[j+1])?Math.min(.38,.26/(b-a)):0;
     // Short acceleration / braking ramps at stops, continuous travel between.
     const s=(u<enter?u*u/(2*enter):u>1-exit?1-(enter+exit)/2-(1-u)**2/(2*exit):u-enter/2)/(1-(enter+exit)/2);
     const ramp=ease(a-.18,a+.18,t)*(1-ease(b-.15,b+.13,t));
     const turn=id===0&&a===21.66;
     return {x:lerp(x,X,s),z:lerp(z,Z,s),yaw:lerp(yaw,turn?Y:yaw+Math.atan2(Math.sin(Y-yaw),Math.cos(Y-yaw)),ease(0,1,u)),distance:d+l*s+(turn?1.3*s:0),walk:turn?.72:Math.min(1,l/(b-a))*ramp};
   }
   d+=l;
 }
 return {x:k.at(-1)[1],z:k.at(-1)[2],yaw:k.at(-1)[3],walk:0,distance:d};
}
// Alternate planted feet along a path measured in metres. Include the arc
// of turning in place. Each anchor is world-fixed until the next toe-off.
const walks=[
 [[.38,2.78],[4.91,9.97],[11.53,12.63],[14.28,16.95],[17.52,20.6],[21.66,24.61],[25.35,31.85],[36.9,49],[58.96,61.6],[64.35,67.5],[95.35,98.3]],
 [],[],
 [[64.19,68.92],[70.72,72.55],[96,98.17]],
 [[71.22,76.22],[79.94,81.52],[84.6,85.81],[95.8,98.63]],
 [[84.81,89.62],[91.81,93.31],[96.52,98.32]]
];
const turnAngle=(b,a)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const footfalls=[];
const scales=[.82,.86,.81,.795,.865,.83];
// Support functions of a boot measured from the ankle. Project the two
// footprints on their common lateral axis so the toes clear during a pivot.
function clearance(a,b,s,scale){
 const d=turnAngle(b.yaw,a.yaw)*.5,yaw=a.yaw+d;
 const angle=d+.077*s;
 const gap=s*((b.x-a.x)*Math.cos(yaw)-(b.z-a.z)*Math.sin(yaw));
 const size=.227*Math.abs(Math.cos(angle))+.307*Math.abs(Math.sin(angle))-.07*s*Math.sin(angle);
 return (size*scale-gap)/Math.cos(d)-.26*scale;
}
const routes=walks.map((runs,id)=>runs.map(([start,end])=>{
 const n=Math.ceil((end-start)*60),path=[0],boot=id!==0||start>=14;
 const time=u=>lerp(start,end,u/n);
 let prev=at(id,start);
 for(let i=1;i<=n;i++){
   const a=at(id,time(i)),spin=turnAngle(a.yaw,prev.yaw);
   const dx=a.x-prev.x,dz=a.z-prev.z,cross=dx*Math.cos(a.yaw)-dz*Math.sin(a.yaw);
   path[i]=path[i-1]+Math.hypot(dx,dz,(boot?.408:.221)*spin,boot?1.41*cross:0);
   prev=a;
 }
 const length=path[n],count=Math.max(2,Math.round(length/(id>=3?.327:.302)));
 const locate=d=>{
   let j=1;
   while(j<n&&path[j]<d)j++;
   return time(j-1+clamp((d-path[j-1])/(path[j]-path[j-1]||1)));
 };
 // For a sidestep, lead with the nearer foot. Try either lead and allow
 // one extra contact to avoid a long reach into the final standing pose.
 function plan(steps,lead){
   const step=length/steps;
   const marks=Array.from({length:steps+1},(_,k)=>at(id,locate(k*step)));
   let cost=.025*(steps-count);
   if(boot){
     for(let k=1;k<steps;k++){
       const a=marks[k-1],m=marks[k],b=marks[k+1];
       const dx=b.x-a.x,dz=b.z-a.z;
       const side=dx*Math.cos(m.yaw)-dz*Math.sin(m.yaw);
       const forward=dx*Math.sin(m.yaw)+dz*Math.cos(m.yaw);
       m.yaw+=.65*side*forward/(dx*dx+dz*dz+.024);
     }
     // The end anchors are locked to the adjacent stationary poses.
     for(let k=1;k<=steps;k++){
       const a=marks[k-1],b=marks[k];
       const need=clearance(a,b,k%2?-lead:lead,scales[id]);
       if(need<=0)continue;
       if(k>1)a.wide=Math.max(a.wide||0,k===steps?need:need*.5);
       if(k<steps)b.wide=Math.max(b.wide||0,k===1?need:need*.5);
     }
     cost+=Math.max(...marks.map(m=>m.wide||0));
   }
   return {steps,lead,step,marks,cost};
 }
 const candidates=[plan(count,1)];
 if(boot)candidates.push(plan(count,-1),plan(count+1,1),plan(count+1,-1));
 const {steps,step,lead,marks}=candidates.sort((a,b)=>a.cost-b.cost)[0];
 // Touchdown follows the swing. Exclude the stationary heel at the start.
 if(id===0){
   for(let j=1;j<=steps;j++)footfalls.push(locate((j-.5)*step));
   footfalls.push(end);
 }
 return {start,end,n,path,steps,step,lead,marks};
}));
function footprint(id,t){
 const run=routes[id].find(r=>t>=r.start&&t<r.end);
 if(!run)return null;
 const {start,end,n,path,steps,step,lead,marks}=run;
 const h=(t-start)/(end-start)*n,j=Math.min(n-1,Math.floor(h));
 const phase=lerp(path[j],path[j+1],h-j)/step;
 const k=Math.min(steps,Math.floor(phase+.5));
 const u=k===0?phase*2:k===steps?1+2*(phase-steps):phase-k+.5;
 const strength=Math.min(1,step/.27)*ease(0,.56,phase)*ease(0,.56,steps-phase);
 return {stance:k%2?-lead:lead,u:clamp(u),strength,step,
   fixed:marks[k],from:marks[Math.max(0,k-1)],to:marks[Math.min(steps,k+1)]};
}
// The folded suit and both wrists follow one transform while turning away.
function gown(t){
 const p=at(0,t),deliver=ease(10.55,10.98,t),take=ease(11.46,12.22,t);
 const reach=.492-.094*take;
 return {deliver,take,x:p.x+reach*Math.sin(p.yaw),z:p.z+reach*Math.cos(p.yaw),
   y:.798+.026*ease(11,11.36,t)-.225*take,yaw:p.yaw};
}
function present(id,t){
 return [true,t<11.8,t>24&&t<53,t>62,t>71.1,t>80][id];
}
scope.WalkPlan={at,agv,scales,clearance,footfalls,footprint,panelKey,gown,present,duration,names,colors,actions,lines,reactions,voices,chapters,cues,latest,phases};
})(typeof window==='undefined'?globalThis:window);
