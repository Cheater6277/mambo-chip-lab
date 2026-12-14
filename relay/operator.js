/* Screen pixels for the physical monitor on the machine. */
(function(scope){
  'use strict';
  const PI=Math.PI,tau=2*PI,{sin,cos,min,max,abs}=Math;
  const clamp=x=>min(1,max(0,x||0)),mix=(a,b,k)=>a+(b-a)*k;
  function smooth(a,b,x){const k=clamp((x-a)/(b-a));return k*k*(3-2*k)}
  const phases={
    ready:'待机',tool:'选嘴',calibrate:'标定',dispense:'点胶',
    pick:'取料',place:'贴装',inspect:'复检'
  };
  const rays=[[-1,1],[1,-1],[-1,-1],[1,1],[-.74,0],[.74,0],[0,-.78],[0,.78]];
  function radialPath(detail,p){
    const t=smooth(.30,.64,p)*4,i=min(3,Math.floor(t)),from=rays[2*i],to=rays[2*i+1];
    const strokes=[0,1,2,3].map(k=>clamp(detail.strokes?.[k]??(t-k)));
    const point=[detail.pathX,detail.pathZ].map((v,j)=>Number.isFinite(v)?
      min(1,max(-1,v)):mix(from[j],to[j],strokes[i]));
    return {point,strokes};
  }
  function signalAt(state,p,tool,star,cap){
    const u=smooth(.17,.83,p);
    switch(state){
      case 'tool':return [.118,[.344,.559,.785][tool]];
      case 'calibrate':return [.118,.72-.33*smooth(.08,.35,p)];
      case 'dispense':{
        const [x,y]=star?.point||[cap?2*smooth(.43,.52,p)-1:0,0];
        return [.136+.059*x,.567+.133*y];
      }
      case 'pick':return [.119,.711-.218*smooth(.35,.74,p)];
      case 'place':return [.122,.418+.34*smooth(.28,.67,p)];
      case 'inspect':return [.133+.064*sin(u*tau),.574-.123*cos(u*tau)];
      default:return [.118,.76];
    }
  }
  // Pixel coordinates on the actual 640 × 368 display, shared by gaze and graphics.
  function screenPoint(d,tool,star){
    const f=d.sample,p=d.progress;
    if(d.alarm){
      const stop={cal:[520,277],pitch:[397,150],force:[484,93],touch:[390,261],optic:[389,232],
        vision:[496,184],glue:[391,184],offset:[522,186],tip:[321,151],pin:[392,218],
        gel:[392,244],valve:[392,193],vac:[314,253],flow:[393,184]};
      return stop[d.incident];
    }
    switch(d.step){
      case 0:return [251+143*tool,207];
      case 1:{
        const n=max(0,(f?.count||1)-1);
        return p>=.8?[465,239]:[396+((n%3)-1)*106,207+(Math.floor(n/3)-1)*77];
      }
      case 2:return [396,148+51*(f?.reference||0)];
      case 3:return [262+130*(smooth(.17,.37,p)+smooth(.56,.76,p)),208+44*(f?.sample||0)];
      case 4:{const k=smooth(.35,.63,p);return [266+245*k,248-90*k]}
      case 5:{
        const [x,y]=star?.point||[d.part==='cap'?.84*(2*smooth(.43,.52,p)-1):0,0];
        return [396+x*101,207+y*72];
      }
      case 6:return [396+74*smooth(.71,.94,p),207-55*smooth(.6,.95,p)];
      case 8:return [396,116+111*(f?clamp((1.62-f.bottom)/(.89-f.stock)):0)];
      default:return [396,207];
    }
  }
  function makeDisplay(T){
    if(!scope.document?.createElement)return null;
    const surface=scope.document.createElement('canvas');
    const W=640,H=368;surface.width=W;surface.height=H;
    const g=surface.getContext('2d');if(!g)return null;
    const tex=new T.CanvasTexture(surface);
    tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    tex.name='Operator • live pendant display';
    const cool='#56caff',ink='#0c1a35',dim='#315577',white='#effbff',gold='#ffcc65';
    const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    const line=(points,c,width=5)=>{
      g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
      g.lineWidth=width;g.strokeStyle=c;g.stroke();
    };
    const text=(s,x,y,size,c=white,align='left')=>{
      g.font='bold '+size+'px "Microsoft YaHei", "PingFang SC", sans-serif';
      g.fillStyle=c;g.textBaseline='middle';g.textAlign=align;g.fillText(s,x,y);
    };
    const circle=(x,y,r,c,w=0)=>{
      g.beginPath();g.arc(x,y,r,0,tau);
      if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
      else{g.fillStyle=c;g.fill()}
    };
    const chip=(x,y,size,c)=>{
      const r=size/2;
      box(x-r,y-r,size,size,c);box(x-r*.78,y-r*.78,size*.78,size*.78,ink);
      box(x-r*.56,y-r*.56,size*.56,size*.56,c);circle(x-r*.42,y-r*.42,r*.12,white);
    };
    // Full-face alarm cards replace the tiny process overlay. A beam, a
    // diaphragm and a blocked valve must stay distinct on a ~72px monitor.
    // The shapes show fault categories, not measured values or limits.
    function drawFault(detail){
      const red='#ff6554',cyan='#66eafa',rail='#b32638';
      const labels={cal:'标定',force:'测力',probe:'测高',vision:'寻标',glue:'缺胶',offset:'偏移',
        tip:'吸嘴',release:'脱膜',valve:'阀门',vac:'真空',flow:'流量',hold:'暂停'};
      const problem=Object.prototype.hasOwnProperty.call(labels,detail.problem)?detail.problem:
        (['tip','cal','force','probe','vision','glue','vac'][detail.step]||'hold');
      const X=(x,y,r,c=red,width=27)=>{
        line([[x-r,y-r],[x+r,y+r]],c,width);line([[x-r,y+r],[x+r,y-r]],c,width);
      };
      const arrow=(x,y,end,clr)=>{
        const dx=end>x?1:-1;
        line([[x,y],[end,y],[end-39*dx,y-39],[end,y],[end-39*dx,y+39]],clr,23);
      };
      const star=(x,y,r,c,w)=>{
        X(x,y,r,c,w);line([[x-r,y],[x+r,y]],c,w);line([[x,y-r],[x,y+r]],c,w);
      };
      box(0,0,W,H,red);box(0,0,150,H,rail);box(150,13,W-163,H-26,ink);
      const label=detail.incident==='pitch'?'间距':problem==='release'&&detail.source==='gel'?'释放':labels[problem];
      text(label[0],76,81,108,white,'center');text(label[1],76,200,108,white,'center');
      box(45,279,21,57,white);box(89,279,21,57,white);
      if(detail.incident==='pitch'){
        for(const x of [240,390,540]){
          circle(x,114,21,cyan);line([[x,161],[x,199]],white,10);
        }
        line([[240,186],[540,186]],white,10);
        text(Math.round(detail.sample.fit.points[1][2]-detail.sample.fit.points[0][2])+' µm',390,272,71,gold,'center');
      }else if(problem==='cal'){
        for(let j=0;j<9;j++)circle(248+j%3*136,81+Math.floor(j/3)*98,21,j===8?dim:cyan);
        circle(520,277,39,white,12);X(553,231,30);
      }else if(problem==='force'){
        box(242,184,122,126,cyan);box(425,62,122,248,red);
        line([[204,184],[584,184]],gold,17);text('N',302,110,100,white,'center');
      }else if(problem==='probe'){
        box(328,50,120,60,white);
        if(detail.probe==='optic'){
          line([[214,296],[566,296]],cyan,32);line([[350,112],[390,264],[439,112]],gold,21);
          star(389,232,66,red,25);circle(389,232,28,white);
        }else{
          line([[390,104],[390,253]],white,26);
          line([[211,202],[261,202],[390,285],[519,202],[569,202]],cyan,32);
          line([[255,185],[525,185]],dim,11);circle(390,248,32,red);
        }
      }else if(problem==='vision'){
        for(const [x,c,letter] of [[286,cyan,'A'],[496,red,'B']]){
          circle(x,184,86,c,18);text(letter,x,190,123,white,'center');
        }
        line([[424,266],[568,102]],red,27);
      }else if(problem==='glue'){
        if(detail.star){
          star(391,184,106,dim,56);star(391,184,106,gold,12);
        }else{
          circle(391,184,115,cyan,20);circle(391,184,31,gold);
        }
        arrow(189,184,266,red);arrow(593,184,516,red);
      }else if(problem==='offset'){
        circle(294,186,90,cyan,15);
        line([[194,186],[395,186]],cyan,13);line([[294,85],[294,287]],cyan,13);
        if(detail.star)star(522,186,58,red,20);
        else circle(522,186,67,red);
        arrow(346,186,431,gold);
      }else if(problem==='tip'){
        box(231,52,187,47,white);
        if(detail.tool==='edge'){box(251,92,31,105,white);box(367,92,31,105,white)}
        else if(detail.tool==='small')box(304,92,40,105,white);
        else box(249,92,151,105,white);
        box(212,236,230,65,cyan);X(521,183,53);
      }else if(problem==='release'){
        box(291,59,202,95,white);box(312,90,160,45,dim);
        box(191,154,400,32,detail.source==='gel'?gold:cool);
        if(detail.source==='gel'){
          for(const x of [284,392,500])line([[x,212],[x,301],[x-25,272],[x,301],[x+25,272]],white,20);
        }else line([[392,321],[392,218],[346,260],[392,218],[438,260]],white,30);
        X(392,256,58);
      }else if(problem==='valve'){
        line([[189,194],[594,194]],dim,38);line([[189,194],[260,194]],cyan,38);
        line([[261,90],[520,298],[520,90],[261,298],[261,90]],white,21);
        line([[392,64],[392,315]],red,38);
      }else if(problem==='vac'){
        line([[389,55],[389,172],[329,115],[389,172],[449,115]],red,33);
        box(203,217,375,91,dim);box(220,234,78,57,red);
        box(473,198,17,129,cyan);
      }else if(problem==='flow'){
        line([[210,58],[210,284],[587,284]],white,11);
        line([[210,89],[587,89]],cyan,9);
        const end=detail.sample.pressure/100;
        line(Array.from({length:24},(_,i)=>[210+16*i,281-192*end*(i/23)**1.8]),gold,17);
        text(detail.sample.pressure+'%',481,160,68,red,'center');
      }else{
        line([[393,47],[558,313],[228,313],[393,47]],gold,26);
        line([[393,145],[393,210]],white,30);circle(393,262,17,white);
      }
    }
    let previous='';
    function draw(state,p,mode,tool,touch,xy,detail,star){
      const {step,stage,sample}=detail,gel=detail.source==='gel',optic=detail.probe==='optic',cap=detail.part==='cap';
      const tick=Math.round(p*64);
      const key=[state,tick,mode,tool,gel,step,touch,stage,cap,optic,star?.point,star?.strokes,
        detail.incident,detail.problem,detail.star,sample?.count,detail.alarm&&sample?.pressure].join('/');
      if(key===previous)return;
      previous=key;
      g.lineCap='round';g.lineJoin='round';
      if(mode==='hold'){
        drawFault(detail);
        tex.needsUpdate=true;return;
      }
      const good=mode==='success',light=good?'#67f2a5':'#47e8ed';
      const progress=smooth(.17,.83,p),cx=396,cy=207;
      box(0,0,W,H,ink);
      for(let x=158;x<W;x+=32)box(x,76,1,274,'#19314f');
      for(let y=85;y<H;y+=32)box(158,y,472,1,'#19314f');
      box(0,0,W,78,'#183858');box(0,0,10,78,light);
      const specific=state==='inspect'||state==='calibrate'||step===9?
        ({1:'九点',2:'校力',3:'测高',4:'寻标',7:'对准',9:'固化'})[step]:null;
      const tag=good?'完成':state==='pick'?(gel?'GEL':'蓝膜'):
        step===3?(optic?'光学':'接触'):state==='dispense'?(star?'划胶':cap?'双点':'单点'):
        state==='tool'?['平嘴','细嘴','边缘'][tool]:state==='calibrate'?'CAL':'HMI';
      text(specific||phases[state],31,40,52);text(tag,606,41,40,light,'right');
      if(Number.isInteger(step)&&step>=0)text(String(step+1).padStart(2,'0'),193,42,31,cool);
      box(16,91,129,237,'#172f4d');
      for(let i=0;i<3;i++){
        const y=127+i*81,hot=Math.round((xy[1]*H-127)/81)===i;
        box(25,y-27,111,55,hot?'#23679a':'#254463');
        if(state==='tool'){
          box(64,y-17,31,18,hot?white:cool);
          if(i===2){box(64,y,7,15,cool);box(88,y,7,15,cool)}
          else box(i===0?64:74,y,i===0?31:11,15,hot?white:cool);
        }else if(i===0){
          circle(80,y,15,cool,5);circle(80,y,4,white);
        }else if(i===1){line([[62,y],[98,y],[84,y-12],[98,y],[84,y+12]],white,6)}
        else line([[64,y],[76,y+11],[96,y-11]],cool,7);
      }
      if(specific==='校力'){
        const y=133+52*(sample?clamp((1.67-sample.tipY)/.91):smooth(.11,.32,p)*(1-smooth(.82,.94,p)));
        box(243,280,306,24,light);box(298,245,196,35,cool);
        box(313,218,166,27,white);box(368,92,56,y-60,white);
        box(348,y+12,96,22,cool);
        for(const x of [256,536]){
          const y=149+51*(sample?sample.reference/2:progress);
          line([[x,110],[x,y],[x-20,y-20],[x,y],[x+20,y-20]],gold,9);
        }
      }else if(specific==='测高'){
        const x=262+130*(smooth(.17,.37,p)+smooth(.56,.76,p));
        const surface=264-14*(x-262)/260;
        line([[202,267],[584,247]],light,23);
        box(x-43,111,86,60,white);box(x-30,160,60,22,cool);
        if(optic){
          line([[x-22,181],[x,surface-10],[x+22,181]],gold,6);circle(x,surface-10,9,white);
        }else{
          const y=surface-17-29*(sample?1-sample.sample:abs(sin(2*PI*p)));
          line([[x,181],[x,y]],gold,12);circle(x,y,10,white);
        }
        for(let k=0;k<3;k++)text(['Z','A','B'][k],262+k*130,302,34,cool,'center');
      }else if(specific==='寻标'){
        const cx=266+245*smooth(.35,.63,p);
        line([[266,248],[511,158]],dim,8);
        for(const [x,y,c] of [[266,248,'A'],[511,158,'B']]){
          circle(x,y,30,light,9);circle(x,y,8,white);
          text(c,x+73,y,32,cool);
        }
        const cy=248-90*smooth(.35,.63,p);
        circle(cx,cy,52,gold,5);line([[cx-64,cy],[cx+64,cy]],gold,3);line([[cx,cy-64],[cx,cy+64]],gold,3);
      }else if(specific==='固化'){
        box(225,286,342,22,cool);box(259,269,274,15,gold);box(272,231,248,38,white);
        for(const x of [291,396,501]){
          const wave=Array.from({length:20},(_,i)=>[x+12*sin(i*.42+6*p),115+4.8*i]);
          line(wave,gold,11);
        }
      }else if(state==='calibrate'||specific==='九点'){
        // Nine marks are imaged together. Show the independent check mark
        // separately instead of implying nine successive machine moves.
        for(let k=0;k<9;k++){
          const x=cx+((k%3)-1)*106,y=cy+(Math.floor(k/3)-1)*77;
          const found=sample?k<sample.count:p>.13;
          circle(x,y,15,found?light:dim,6);
          circle(x,y,6,found?white:dim);
        }
        if(p>=.8){
          const x=cx+69,y=cy+32;
          circle(x,y,22,gold,5);line([[x-29,y],[x+29,y]],gold,3);line([[x,y-28],[x,y+28]],gold,3);
        }else line([[246,112+191*progress],[546,112+191*progress]],cool,6);
      }else if(state==='dispense'){
        box(cx-138,cy-106,276,211,'#367776');box(cx-127,cy-95,254,189,'#143a50');
        const at=([x,y])=>[cx+x*101,cy+y*72];
        const [x,y]=detail.screenPoint;
        if(star){
          for(let k=0;k<8;k+=2)line([at(rays[k]),at(rays[k+1])],dim,13);
          star.strokes.forEach((fraction,n)=>{
            if(fraction<=0)return;
            const a=rays[2*n],b=rays[2*n+1];
            line([at(a),at(a.map((v,i)=>mix(v,b[i],fraction)))],gold,15);
          });
        }else{
          const pads=cap?[cx-85,cx+85]:[cx];
          pads.forEach((px,i)=>{
            const fill=sample?(i?sample.glue2:sample.glue):smooth(.32+.21*i,.42+.21*i,p);
            box(px-36,cy-48,72,96,dim);
            if(fill>0)circle(px,cy,32*fill,gold);
          });
        }
        circle(x,y,20,white,6);circle(x,y,8,light);
      }else if(state==='pick'){
        if(gel){
          box(cx-138,cy-103,276,206,cool);
          box(cx-124,cy-89,248,178,'#3e5277');
        }else{
          circle(cx,cy,113,'#c9e2f3');circle(cx,cy,101,'#1262bb');
        }
        for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){
          if(x||y)chip(cx+x*(gel?74:52),cy+y*52,38,'#96c9ea');
        }
        const y=cy-55*smooth(.6,.95,p),x=cx+74*smooth(.71,.94,p);
        chip(x,y,49,gold);circle(x,y,36,white,4);
      }else if(state==='tool'){
        for(let n=0;n<3;n++){
          const x=251+n*143,active=n===tool,c=active?white:'#6081a2';
          box(x-50,cy-65,100,20,c);box(x-30,cy-45,60,62,c);
          if(n===0)box(x-35,cy+15,70,39,c);
          if(n===1)box(x-11,cy+11,22,48,c);
          if(n===2){box(x-30,cy+13,14,42,c);box(x+16,cy+13,14,42,c)}
          box(x-55,cy+69,110,14,active?light:dim);
          if(active){box(x-15,cy-80,30,10,light);circle(x,cy+2,10,'#3593c8')}
        }
      }else if(specific==='对准'){
        const a=sample?.angle??.23*(smooth(.08,.36,p)-smooth(.48,.72,p));
        const points=[[-74,-74],[74,-74],[74,74],[-74,74],[-74,-74]];
        line(points.map(([x,y])=>[cx+x,cy+y]),cool,7);
        line(points.map(([x,y])=>[cx+x*cos(a)-y*sin(a),cy+y*cos(a)+x*sin(a)]),gold,8);
        line([[cx-145,cy],[cx+145,cy]],light,3);line([[cx,cy-112],[cx,cy+112]],light,3);
      }else if(state==='place'){
        const y=detail.screenPoint[1];
        box(207,287,373,22,'#4aae99');box(252,270,285,17,gold);
        box(292,y+19,206,24,cool);box(cx-39,91,78,y-68,white);
        for(const x of [251,541]){
          line([[x,139],[x,227],[x-21,201],[x,227],[x+21,201]],light,10);
        }
        if(touch)box(278,260,236,8,light);
      }else{
        chip(cx,cy,156,cool);
        for(const s of [-1,1])for(const v of [-1,1]){
          line([[cx+s*122,cy+v*70],[cx+s*122,cy+v*102],[cx+s*86,cy+v*102]],white,10);
        }
        if(state==='inspect'){
          const x=cx+66*sin(progress*tau),y=cy-41*cos(progress*tau);
          line([[x,y],[x+69,y+60]],gold,19);circle(x,y,44,ink);circle(x,y,40,gold,9);
          line([[x-20,y],[x-4,y+15],[x+19,y-14]],light,9);
        }
      }
      if(touch){circle(xy[0]*W,xy[1]*H,30,light,5);circle(xy[0]*W,xy[1]*H,9,white)}
      if(good){
        circle(558,257,55,ink);circle(558,257,49,light,8);
        line([[531,256],[551,275],[584,238]],light,12);
      }
      box(0,H-14,W,14,dim);box(0,H-14,W*p,14,light);
      tex.needsUpdate=true;
    }
    return {tex,draw};
  }

  scope.makeStationDisplay=function(){
    const display=makeDisplay(scope.THREE);
    return {
      surface:display?.tex.image,
      update(action,detail){
        const state=Object.prototype.hasOwnProperty.call(phases,action)?action:
          (['tool','calibrate','calibrate','calibrate','inspect','dispense','pick','inspect','place','inspect'][detail.step]||'ready');
        const tool=detail.tool==='edge'?2:detail.tool==='small'?1:0,p=detail.progress;
        const star=state==='dispense'&&detail.star?radialPath(detail,p):null;
        const xy=signalAt(state,p,tool,star,detail.part==='cap');
        detail.screenPoint=screenPoint(detail,tool,star);
        display?.draw(state,p,detail.tone,tool,!!detail.contact,xy,detail,star);
        return display?.tex.version||0;
      }
    };
  };
})(typeof window==='undefined'?globalThis:window);
