// Local print plates. No fetched images, model copies or prerecorded frames.
// Use the lesson's own cameras and copy WebGL output before the next RAF.
(()=>{
  'use strict';
  const $=id=>document.getElementById(id),scene=$('machine');
  const crew=['小芯','曼波','麦穗','紫苏','桃乐'];
  const stations=['晶圆切割','固晶','引线键合','包封','电气测试'];
  const colors=['#2366d6','#008577','#b55a04','#7742bc','#c23571'];
  const navy='#152e55',azure='#1a60d9',honey='#ffbe2f',mint='#08b99f',muted='#547299';
  const tau=Math.PI*2;
  let ctx;
  function rect(x,y,w,h,r,fill,edge,line=1){
    ctx.beginPath();ctx.roundRect(x,y,w,h,r);
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(edge){ctx.strokeStyle=edge;ctx.lineWidth=line;ctx.stroke()}
  }
  function dot(x,y,r,fill,edge,line=1){
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=fill;ctx.fill();
    if(edge){ctx.strokeStyle=edge;ctx.lineWidth=line;ctx.stroke()}
  }
  function track(points,stroke,w=3){
    ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.beginPath();
    for(const [x,y] of points)ctx.lineTo(x,y);
    ctx.stroke();
  }
  function glow(x,y,blur,color,draw){
    ctx.save();ctx.shadowOffsetX=x;ctx.shadowOffsetY=y;ctx.shadowColor=color;ctx.shadowBlur=blur;draw();ctx.restore();
  }
  function text(s,x,y,size,color=navy,align='left',weight=700){
    ctx.font=weight+' '+size+'px "Microsoft YaHei", "PingFang SC", sans-serif';
    ctx.textBaseline='middle';ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(s,x,y);
  }
  function spark(x,y,r,color){
    ctx.save();ctx.translate(x,y);ctx.scale(.81,1);ctx.beginPath();ctx.moveTo(0,-r);
    for(let i=0;i<4;i++){ctx.quadraticCurveTo(0,0,r,0);ctx.rotate(tau/4)}
    ctx.fillStyle=color;ctx.fill();ctx.restore();
  }
  function paper(id){
    ctx=$(id).getContext('2d');ctx.lineJoin=ctx.lineCap='round';ctx.imageSmoothingQuality='high';
    const bg=ctx.createLinearGradient(0,0,450,1080);
    bg.addColorStop(0,'#f7fcff');bg.addColorStop(.69,'#e4f4ff');bg.addColorStop(1,'#cfe7fc');
    ctx.fillStyle=bg;ctx.fillRect(0,0,1920,1080);
    const haze=ctx.createRadialGradient(960,650,38,960,650,1085);
    haze.addColorStop(0,'#ffffff');haze.addColorStop(.7,'#ffffff78');haze.addColorStop(1,'#ffffff00');
    ctx.fillStyle=haze;ctx.fillRect(0,0,1920,1080);
    for(let y=166;y<1080;y+=29)for(let x=22;x<1920;x+=29)dot(x,y,1.52,'#6794c635');
    // Silkscreen traces and plated vias at the edges of the board.
    for(const side of [0,1]){
      ctx.save();if(side){ctx.translate(1920,1080);ctx.rotate(Math.PI)}
      for(let i=0;i<4;i++){
        const x=48+i*22,y=447-i*39;
        track([[-4,770-i*27],[x,718-i*49],[x,y],[x+68,y-68],[x+68,y-117]],'#9ec8eb73',5);
        dot(x+68,y-117,10,'#f7fcff','#96bee2a6',4);
      }
      ctx.restore();
    }
    spark(1729,241,31,honey);spark(1696,268,13,azure);
    if(id==='campus'){spark(168,805,28,mint);spark(199,784,13,honey)}
  }
  function brand(map){
    const color=map?azure:'#008e83';
    ctx.save();ctx.translate(106,82);ctx.rotate(-.087);
    for(let i=0;i<4;i++){
      for(let n=-1;n<=1;n++)rect(34,n*19-5,19,10,3,'#f4af1d',navy,2);
      ctx.rotate(tau/4);
    }
    rect(-39,-39,78,78,18,color,navy,5);
    rect(-29,-29,58,58,12,null,'#ffffff82',3);
    for(const side of [-1,1]){
      const x=side*15;rect(x-4,-15,8,18,4,'white');
      track([[x-4,9],[x+2,9]],'#fc9bb3',5);
    }
    ctx.beginPath();ctx.moveTo(-8,6);ctx.quadraticCurveTo(0,18,8,6);ctx.strokeStyle='white';ctx.lineWidth=4;ctx.stroke();
    ctx.restore();
    const a=map?'一颗裸片，':'曼波的',b=map?'五站接力':'固晶工位',p=182,q=map?497:384;
    track([[q+4,112],[q+255,107]],'#ffdc80',20);
    text(a,p,76,64);text(b,q,76,64,color);
    spark(q+282,53,18,honey);
    const x=1856;
    text('小芯接力站',x,59,34,navy,'right');
    text(map?'封装园区  /  板上芯片封装':'固晶机  /  机旁操作与局部特写',x,106,24,muted,'right',600);
    const index=map?'01':'02';
    for(let i=0;i<5;i++)rect(x-309+i*22,46,14,26,5,map||i===1?colors[i]:'#cdddef');
    rect(52,983,128,53,13,'#ffffffbd','#b1cced',2);
    text('FIG. '+index,116,1011,23,muted,'center');
  }
  function plate(x,y,n,label,person){
    const color=colors[n],w=196+label.length*30,lo=x-w/2;
    glow(0,8,18,'#21518332',()=>rect(lo,y-32,w,66,19,'#ffffff'));
    rect(lo,y-32,w,66,19,null,color,3);
    rect(lo+8,y-24,55,50,13,color);
    text('0'+(n+1),lo+35,y+1,25,'white','center');
    text(label,lo+78,y,30);
    const edge=lo+88+label.length*30;
    track([[edge,y-13],[edge,y+13]],'#d8e2ed',3);
    text(person,(edge+lo+w)/2,y,25,color,'center');
  }
  function campus(world){
    const data={id:'campus',steps:stations.map((name,i)=>({name,color:colors[i]}))};
    world.mount(data,{});world.aim('work',true);world.tag(false);
    // Follow the wire-bonded board as it rounds the bend toward encapsulation.
    world.draw(16.97,{index:3},5230);
    paper('campus');
    glow(0,15,21,'#3768b132',()=>ctx.drawImage(scene,50,113,1820,877.5));
    brand(true);
    // The lesson offsets rear-row station 3 toward the camera. Follow the
    // projected rake so the plates leave all ears and toolheads visible.
    for(const [i,x,y] of [[0,545,183],[1,995,210],[2,1445,237],[3,1168,986],[4,684,956]]){
      const side=i<3?1:-1,anchor=y+side*55;
      track([[x,y],[x,anchor]],colors[i],4);dot(x,anchor,7,colors[i],'white',3);
      plate(x,y,i,stations[i],crew[i]);
    }
    spark(1602,914,20,honey);
    finish('campus');
  }
  function bonder(world){
    const cfg={...BondModel.defaults(),pattern:'star'};
    const frame=BondModel.frame(cfg,28.045),director=makeBondDirector();
    const now=6042;
    world.mount(BondModel.lesson(cfg),cfg);world.aim('shell',true);world.tag(false);
    director.draw(frame,cfg,now,true,false);
    world.draw(frame.s,frame,now,director.monitor);
    paper('bonder');
    ctx.drawImage(scene,-252,52,2240,1080);
    brand(false);
    const color=colors[1];
    // An optical inset from the actual close camera, not an enlarged crop
    // through the window. Keep time fixed so valve and needle still agree.
    world.aim('close',true);world.draw(frame.s,frame,now,director.monitor);
    const x=1693,y=797,r=154,crop=scene.height*.68;
    track([[1247,478],[1506,478],[x,y]],'white',10);
    track([[1247,478],[1506,478],[x,y]],color,4);
    dot(1247,478,11,color,'white',4);
    glow(0,10,27,'#1c407b47',()=>dot(x,y,r+13,'white'));
    ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.clip();
    ctx.fillStyle='#dcf5ff';ctx.fillRect(x-r,y-r,2*r,2*r);
    ctx.drawImage(scene,(scene.width-crop)/2,(scene.height-crop)/2,crop,crop,x-r,y-r,2*r,2*r);
    ctx.restore();
    dot(x,y,r,'transparent',color,5);
    rect(x-125,y+133,250,63,19,color,'white',5);
    text('星形划胶 · 第四笔',x,y+165,26,'white','center');
    plate(385,952,1,'机台操作员','曼波');
    ctx.save();ctx.translate(312,196);ctx.rotate(-.054);
    glow(0,6,15,'#325b9240',()=>rect(-127,-37,254,73,30,'white'));
    rect(-127,-37,254,73,30,null,navy,4);
    ctx.beginPath();ctx.moveTo(28,33);ctx.lineTo(55,57);ctx.lineTo(67,33);ctx.fillStyle='white';ctx.fill();ctx.stroke();
    text('画个星星！',7,0,34,navy,'center');spark(-94,0,21,honey);
    ctx.restore();
    finish('bonder');
  }
  function finish(id){
    document.querySelector('button[data-id="'+id+'"]').disabled=false;
  }
  for(const b of document.querySelectorAll('button[data-id]'))b.onclick=()=>{
    const id=b.dataset.id,a=document.createElement('a');
    a.download=id+'.png';a.href=$(id).toDataURL('image/png');document.body.append(a);a.click();a.remove();
  };
  for(const c of document.querySelectorAll('figure canvas'))c.onclick=()=>c.parentElement.classList.toggle('zoom');
  document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelector('.zoom')?.classList.remove('zoom')});
  async function render(){
    await document.fonts.ready;
    const world=createLab3D(scene,$('pins'));
    for(const [title,draw] of [['园区协作全景',campus],['固晶机与操作员',bonder]]){
      $('status').textContent='渲染中 · '+title;
      await new Promise(requestAnimationFrame);
      draw(world);
    }
    $('status').textContent='两张海报已就绪';
  }
  render().catch(e=>{$('status').textContent='渲染失败 · '+e.message;console.error(e)});
})();
