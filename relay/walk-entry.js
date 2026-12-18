/* Visitor gate, gowning and air shower. The corridor follows +X.
 * Movable parts are sampled from story time, including while scrubbing.
 * The wall nearest the camera is a cutaway, never a second exit. */
(function(scope){
'use strict';
scope.makeWalkEntry=function({T,root,group,box,cyl,sign,ease,merge}){
  const {PI,sin,cos,min,max,abs}=Math;
  const snow=0xf7fbff,paper=0xe2efff,blue=0x167af6,indigo=0x164284,
    ink=0x152b50,steel=0x7994b6,silver=0xaec3da,mint=0x15d7b2,teal=0x018c99,
    gold=0xffb82a;
  const set=group(root,0,0,0),fixed=group(set,0,0,0),front=group(set,0,0,0);
  const basic=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1});
  const glass=basic(0x65cffe,.17),lamp=basic(0xf7feff),grant=basic(blue),airLED=basic(0x286482);
  const type='"Microsoft YaHei","Segoe UI",sans-serif';
  // Printed surfaces stay sharp up close. Give each floor section a single
  // draw call including its painted route, joint lines and contact shadows.
  function print(g,x,y,z,w,h,draw,pixels=384){
    const sheet=document.createElement('canvas');
    sheet.width=pixels;sheet.height=Math.round(pixels*h/w);
    const c=sheet.getContext('2d');c.scale(pixels/w,sheet.height/h);
    draw(c,w,h);
    const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const layer=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
    layer.position.set(x,y,z);g.add(layer);return layer;
  }
  function text(c,str,x,y,h,color,fit){
    c.fillStyle=color;c.font='bold '+(h*100)+'px '+type;c.textAlign='center';c.textBaseline='middle';
    c.save();c.scale(.01,.01);c.fillText(str,x*100,y*100,fit*100);c.restore();
  }
  function rect(c,x,y,w,h,bg){c.fillStyle=bg;c.fillRect(x,y,w,h)}
  function poly(c,bg,pts){
    c.fillStyle=bg;c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath();c.fill();
  }
  function shade(c,x,y,w,h,alpha=.33){
    c.save();c.translate(x,y);c.scale(w,h);
    const grad=c.createRadialGradient(0,0,0,0,0,1);
    grad.addColorStop(0,'rgba(42,66,107,'+alpha+')');grad.addColorStop(1,'rgba(51,84,135,0)');
    rect(c,-1,-1,2,2,grad);c.restore();
  }
  function emblem(c,x,y,s,fg,bg){
    c.save();c.translate(x,y);c.scale(s,s);
    for(let i=-1;i<=1;i++){
      rect(c,i*.28-.055,-.65,.11,1.3,fg);
      rect(c,-.65,i*.28-.055,1.3,.11,fg);
    }
    rect(c,-.5,-.5,1,1,fg);rect(c,-.4,-.4,.8,.8,bg);
    for(const n of [-1,1]){
      poly(c,fg,[[n*.25,-.83],[n*.39,-.27],[n*.08,-.27]]);
      rect(c,n*.17-.055,-.12,.11,.22,fg);
    }
    rect(c,-.08,.16,.16,.05,fg);c.restore();
  }
  const bands=[[-8,1.25,'#e7eff9','#2376ee'],[1.25,7,'#e1e8fa','#8278df'],[7,10.5,'#a4c5d8','#03b2b5'],[10.5,11.2,'#e7f6fc','#10b39e']];
  for(const [a,b,bg,accent] of bands){
    print(set,(a+b)/2,0,0,b-a,6,(c,w,h)=>{
      rect(c,0,0,w,h,bg);
      for(let i=0;i<w;i+=.75)rect(c,i,0,.009,h,'#afc7df');
      for(let j=0;j<=h;j+=.75)rect(c,0,j,w,.009,'#afc7df');
      for(const j of [0,6]){
        const edge=c.createLinearGradient(0,j,0,j===0?.8:5.2);
        edge.addColorStop(0,'#4f78a662');edge.addColorStop(1,'#6492be00');
        rect(c,0,0,w,h,edge);
      }
      if(a===7){
        rect(c,.08,1.35,w-.16,3.3,'#7392ac');
        for(let x=.12;x<w-.1;x+=.055)rect(c,x,1.4,.032,3.2,'#c3d9e7');
        for(let z=1.4;z<=4.6;z+=.8)rect(c,.1,z,w-.2,.024,'#5b809f');
        for(const z of [1.2,4.72]){
          rect(c,0,z,w,.08,'#143859');
          for(let x=0;x<w-.1;x+=.18)poly(c,'#ffcb57',[[x,z],[x+.08,z],[x+.14,z+.08],[x+.06,z+.08]]);
        }
        for(const r of [.58,.64]){
          c.strokeStyle='#e8fbff';c.lineWidth=.022;
          c.beginPath();c.arc(w/2,3,r,0,2*PI);c.stroke();
        }
      }else{
        for(const side of [-1,1]){
          rect(c,0,3+side*.9,w,.033,accent);
          rect(c,0,3+side*.97,w,.012,accent);
        }
        for(let x=.7;x<w-.25;x+=1.4){
          for(const u of [-.075,.075])poly(c,accent,[[x+u,2.83],[x+.125+u,3],[x+u,3.17],[x+.075+u,3.17],[x+.2+u,3],[x+.075+u,2.83]]);
        }
      }
      if(a===-8){
        for(const z of [2.32,3.68])shade(c,8.97,z,1.68,.53,.44);
        shade(c,8.5,2,1.45,.8);
      }
      if(a===1.25){
        for(let i=0;i<8;i++)shade(c,.5+i*.7,.93,1.37,.71,.23);
        rect(c,2.97,1.19,1.18,.64,'#8b87d5');
        rect(c,3.03,1.24,1.06,.54,'#b6b3f7');
      }
      rect(c,0,0,w,.045,'#718ba9');
    },Math.min(2048,Math.max(192,Math.round((b-a)*200)))).rotation.x=-PI/2;
  }
  // Recessed light boxes, return grilles and the jointed cleanroom walls.
  box(fixed,1.6,3.67,0,19.2,.14,6,paper);
  box(fixed,-8.06,1.8,0,.12,3.6,6,paper);
  for(const side of [-1,1]){
    const g=side<0?fixed:front;
    box(g,1.6,1.8,3.055*side,19.2,3.6,.11,snow);
    box(g,1.6,.08,2.968*side,19.2,.16,.064,steel);
    box(g,1.6,3.46,2.945*side,19.2,.28,.11,indigo);
    box(g,1.6,3.28,2.94*side,19.2,.052,.12,blue);
    for(let i=-8;i<11;i++)box(g,i,.99,2.99*side,.013,1.98,.02,silver);
    for(let i=-7;i<11;i+=2){
      box(fixed,i,3.55,side*1.38,1.56,.08,.59,silver,.035);
      box(fixed,i,3.5,side*1.38,1.48,.045,.52,lamp,.02);
    }
  }
  for(let i=-8;i<11;i++)box(fixed,i,3.594,0,.013,.012,6,silver);
  for(let i=-7;i<11;i+=3){
    box(fixed,i,3.56,0,.89,.08,.9,steel);
    for(let n=-4;n<=4;n++)box(fixed,i+n*.095,3.512,0,.064,.028,.83,paper);
  }
  // Daylight behind the checkpoint. The windows face the campus entrance.
  print(set,-4.72,1.82,-2.965,6.48,2.55,(c,w,h)=>{
    const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#72bff9');sky.addColorStop(.74,'#e0fdff');sky.addColorStop(1,'#9fd7c6');
    rect(c,0,0,w,h,sky);
    for(let i=0;i<23;i++)rect(c,i*.35,h-.6-abs(sin(i*12))*.67,.32,1.34,'#b2d8f0');
    for(let i=0;i<3;i++){
      const x=i*2.6-.5,y=1+i%2*.34;
      rect(c,x,y,2.23,1.5,'#dceefa');rect(c,x,y,2.23,.11,'#819ebc');
      rect(c,x,y,.45,1.5,'#a0bbdc');
      for(let j=0;j<3;j++)rect(c,x+.58,y+.22+j*.3,1.6,.13,'#7499b8');
    }
    for(let i=0;i<22;i++){
      c.fillStyle=i%2?'#64c9b4':'#80dcc4';
      c.beginPath();c.arc(i*.32,2.43+sin(i*1.4)*.09,.29,0,2*PI);c.fill();
    }
    for(let x=0;x<8;x+=1.6)poly(c,'#ffffff45',[[x,0],[x+.42,0],[x-.43,h],[x-.85,h]]);
  },1024);
  for(let i=0;i<=5;i++)box(fixed,-7.96+i*1.296,1.82,-2.91,.078,2.72,.12,snow);
  for(const y of [.51,3.11])box(fixed,-4.72,y,-2.89,6.6,.09,.2,steel);
  box(fixed,-.09,1.77,-2.93,2.75,3.05,.13,indigo,.06);
  print(set,-.09,2.11,-2.858,2.68,1.26,(c,w,h)=>{
    rect(c,0,0,w,h,'#164284');emblem(c,.47,.62,.5,'#e1fcff','#164284');
    text(c,'曼波封测厂',1.68,.51,.286,'white',1.58);
    text(c,'MAMBO   /   FAB   01',1.69,.87,.13,'#a5deff',1.52);
  },640);
  box(fixed,-.09,.95,-2.845,2.6,.045,.035,mint);
  for(let j=0;j<10;j++)box(fixed,-1.31+j*.274,.53,-2.84,.12,.53,.046,blue);
  // Lower the desk below the officer’s elbows. The end rail and screen
  // leave a clear standing bay around (0.39, -2.07).
  const counter=group(fixed,0,-.225,0);
  box(fixed,.31,.201,-1.2,1.68,.402,.39,indigo,.07);
  box(counter,.31,.66,-1.2,1.75,.085,.46,snow,.034);
  box(counter,.31,.566,-1,1.55,.038,.025,blue);
  sign(set,'01   门岗    /    SECURITY',.31,.189,-.995,1.28,.165,'#164284');
  box(counter,-.26,.773,-1.2,.04,.15,.05,ink);
  box(counter,-.26,.91,-1.2,.389,.26,.052,ink,.024).rotation.x=.105;
  box(counter,-.26,.91,-1.17,.065,.065,.017,silver,.006);
  box(counter,-.02,.715,-1.17,.18,.016,.21,steel);
  box(counter,-.02,.727,-1.17,.152,.012,.173,paper);
  for(let i=0;i<3;i++)box(counter,-.045,.737,-1.12-.047*i,.073,.006,.012,steel);
  for(const [z,w] of [[-1.97,1.73],[1.97,1.73]]){
    const p=z<0?fixed:front;
    box(p,1.25,.399,z,.055,.581,w,glass);
    for(const y of [.12,.69])box(p,1.25,y,z,.094,.054,w,steel);
    for(const u of [-.815,.815])box(p,1.25,.35,z+u,.082,.7,.076,indigo);
  }
  const paddles=[];
  for(const side of [-1,1]){
    const p=fixed,z=.685*side;
    box(p,1.13,.08,z,1.19,.16,.27,ink,.036);
    box(p,1.13,.4075,z,1.24,.565,.246,paper,.078);
    box(p,1.13,.655,z,1.28,.12,.265,indigo,.04);
    box(p,1.16,.728,z,.92,.032,.095,grant,.015);
    box(p,.535,.465,z,.07,.11,.156,grant,.025);
    const wing=group(set,1.25,0,.557*side);
    box(wing,0,.516,-.265*side,.041,.528,.514,glass);
    for(const y of [.264,.763])box(wing,0,y,-.265*side,.044,.039,.532,blue,.013);
    box(wing,0,.515,-.502*side,.054,.54,.057,grant,.021);
    cyl(wing,0,.525,0,.061,.061,.687,steel);
    merge(wing);wing.scale.y=.81;paddles.push({wing,side});
  }
  sign(set,'员工通道   →',1.13,.391,.821,.8,.175,'#164284');
  // Keep the reader above belt level and below the fringe of the operator.
  const tap=group(set,.685,.759,-.634);
  box(tap,0,-.024,0,.27,.045,.21,ink,.016);
  box(tap,0,-.009,0,.249,.018,.19,grant,.009);
  print(tap,0,.001,0,.234,.175,(c,w,h)=>{
    rect(c,0,0,w,h,'#192f50');
    for(let i=1;i<=3;i++){
      c.strokeStyle='white';c.lineWidth=.007;c.beginPath();
      c.arc(.119,.108,i*.019,-2.29,-.85);c.stroke();
    }
    text(c,'刷 卡',.118,.138,.044,'#95edff',.16);
  },144).rotation.x=-PI/2;
  const pulses=[0,.5].map(k=>{
    const material=basic(mint,.62);
    const ring=new T.Mesh(new T.RingGeometry(.954,1,40),material);
    ring.rotation.x=-PI/2;tap.add(ring);return {ring,material,k};
  });
  // Gowning cabinets. The assigned cubby exposes the suit until changeover.
  const violet=0x7462cf,rim=0x6979a9;
  box(fixed,4.37,1.295,-2.464,4.92,2.51,1.056,rim,.06);
  box(fixed,4.37,2.54,-2.405,5.02,.145,1.2,paper,.048);
  box(fixed,4.37,.079,-2.43,4.96,.158,1.19,indigo);
  box(fixed,4.37,2.89,-2.735,4.99,.53,.41,violet,.064);
  sign(set,'02    更衣区    /    GOWNING',4.37,2.89,-2.525,3.12,.312,'#7462cf');
  // Offset sliding rails keep the panel and its handle outside the head path.
  for(const y of [.128,2.48])box(fixed,4.402,y,-1.804,1.65,.051,.173,silver,.017);
  let hatch;
  for(let i=0;i<6;i++){
    const x=4.8+(i-3)*.801,chosen=i===3;
    const door=group(chosen?set:fixed,x-.389,0,chosen?-1.77:-1.905);
    if(chosen){
      hatch=door;
      box(fixed,x,1.306,-1.952,.794,2.305,.036,ink);
    }
    box(door,.389,1.306,0,.775,2.282,.07,chosen?violet:i%2?0xbacdff:paper,.032);
    for(let j=0;j<4;j++)for(const y of [.33,2.117]){
      box(door,.389,y+.057*j,.039,.417,.023,.013,chosen?ink:rim,.006);
    }
    box(door,.669,1.252,.05,.07,.257,.043,ink,.014);
    box(door,.669,1.29,.072,.039,.084,.012,chosen?mint:gold);
    sign(door,'0'+(i+2),.39,1.844,.038,.289,.202,chosen?'#fec946':'#6576b0',chosen?'#2c1956':'#fff');
    if(chosen)merge(door);
  }
  const cubby=group(set,4.8,0,-1.932);
  for(const y of [.66,1.89,2.22])box(cubby,0,y,.006,.722,.039,.011,silver);
  for(const s of [-1,1]){
    box(cubby,s*.14,.397,.006,.198,.351,.012,paper,.006);
    box(cubby,s*.14,.283,.013,.216,.158,.008,blue);
    box(cubby,s*.14,.581,.009,.208,.052,.013,steel);
  }
  for(const s of [-1,1])box(cubby,.121*s,1.713,.012,.28,.029,.009,gold).rotation.z=-s*.38;
  box(cubby,0,1.83,.01,.027,.106,.012,gold);
  const suit=group(cubby,0,0,0);
  for(const s of [-1,1]){
    box(suit,.098*s,1.184,.009,.187,.857,.01,snow,.005);
    box(suit,.233*s,1.374,.008,.114,.458,.01,paper).rotation.z=s*.221;
    box(suit,.281*s,1.136,.013,.119,.075,.012,blue);
    box(suit,.098*s,.769,.013,.185,.071,.012,blue);
  }
  box(suit,0,1.417,.015,.283,.429,.012,snow);
  box(suit,0,1.399,.025,.026,.435,.009,blue);
  box(suit,0,1.178,.025,.39,.031,.009,blue);
  box(suit,0,1.621,.025,.144,.048,.009,blue);
  box(suit,.102,1.482,.025,.07,.07,.009,blue);
  box(suit,0,2.04,.009,.404,.202,.014,paper);
  box(suit,0,2.039,.021,.319,.104,.01,blue);
  merge(suit);
  // The outfit printed on the back panel is a dressing guide. The folded
  // set itself slides out between the hands and comes away with the wrists.
  const slideTray=group(cubby,0,.689,0);
  box(slideTray,0,0,0,.537,.035,.42,silver,.012);
  for(const s of [-1,1])box(slideTray,.233*s,.02,0,.03,.031,.41,steel,.012);
  merge(slideTray);
  const uniform=group(set,4.8,.798,-1.93);
  for(let i=0;i<2;i++){
    box(uniform,0,.085*i-.044,0,.386,.09,.217,i?snow:paper,.032);
    box(uniform,0,.085*i-.044,0,.041,.093,.221,blue,.014);
  }
  box(uniform,.105,.088,0,.076,.008,.069,blue,.003);
  box(uniform,.105,.093,0,.04,.005,.036,paper);
  box(uniform,0,.018,.11,.051,.031,.01,gold,.004);
  merge(uniform);
  // Shoe bench and glove dispenser on the near wall.
  box(front,4.07,.464,2.53,3.18,.097,.54,0xffc67a,.036);
  for(const x of [2.64,4.07,5.5])box(front,x,.208,2.53,.103,.416,.45,steel);
  box(front,5.86,1.371,2.82,.61,.7,.317,paper,.029);
  box(front,5.86,1.329,2.643,.464,.105,.048,ink);
  box(front,5.86,1.296,2.597,.265,.152,.023,snow);
  // Side plenums contain the circular jets. Keep their air paths visible
  // through the near cutaway, even when the near plenum is hidden.
  const jets=[];
  for(const s of [-1,1]){
    const p=s<0?fixed:front;
    box(p,8.75,1.72,s*2.513,3.45,3.44,.955,paper);
    box(p,8.75,1.495,s*2.072,3.39,2.98,.134,steel,.058);
    box(p,8.75,1.593,s*1.98,3.31,2.715,.08,0xb2cddb);
    box(p,8.75,2.642,s*1.925,3.349,.506,.045,teal);
    box(p,8.75,2.351,s*1.91,3.302,.046,.059,airLED);
    if(s===-1)sign(set,'03    风淋室    /    AIR SHOWER',8.75,2.666,-1.897,2.52,.288,'#018c99');
    for(let i=0;i<3;i++){
      const x=7.636+i*.974;
      box(p,x,1.324,1.913*s,.825,1.89,.058,silver,.023);
      box(p,x,.226,1.913*s,.866,.251,.087,ink,.024);
      for(let j=0;j<4;j++)box(p,x,.134+j*.056,1.86*s,.793,.023,.038,steel);
      for(let j=0;j<3;j++){
        const y=.657+j*.609;
        const tilt=-s*PI/2;
        for(const [z,r,h,color] of [[1.879,.206,.087,steel],[1.827,.172,.055,paper],[1.786,.139,.062,ink],[1.739,.089,.05,snow],[1.709,.057,.03,ink]]){
          cyl(p,x,y,z*s,r,r*1.017,h,color,24).rotation.x=tilt;
        }
        jets.push({x,y,s,dx:(1-i)*.43,dy:(1-j)*.126});
      }
    }
  }
  // Interlock panel beside the jets. The reader shows the cycle state,
  // so a viewer can follow the interlock without relying on the soundtrack.
  const screen=group(set,9.99,1.38,-1.61),cycle=[];
  box(screen,0,0,-.15,.365,.638,.28,ink,.048);
  box(screen,0,0,-.029,.339,.59,.046,paper,.02);
  box(screen,0,0,-.017,.291,.36,.031,ink,.015);
  sign(screen,'风   淋',0,.219,.001,.235,.074,'#e2efff','#164284');
  for(const [id,title] of ['就绪','互锁','04','03','02','01','完成'].entries()){
    const label=sign(screen,title,0,.026,.002,.265,.203,'#152b50',id===0?'#9cdafa':'#8effe3');
    cycle.push(label);
  }
  const bars=[];
  for(let i=0;i<4;i++){
    const led=basic(0x4a658c);
    box(screen,-.095+i*.064,-.115,.002,.049,.023,.017,led);
    bars.push(led);
  }
  cyl(screen,0,-.237,.004,.037,.037,.022,airLED).rotation.x=PI/2;
  const doors=[];
  for(const x of [7,10.5]){
    const lamp=basic(0xffa82f);
    box(fixed,x,3.24,0,.32,.72,6,paper);
    box(fixed,x,3.016,0,.373,.273,4.06,indigo);
    for(const s of [-1,1]){
      const p=s<0?fixed:front;
      box(p,x,1.45,2.116*s,.115,2.9,1.766,paper);
      box(p,x,1.45,1.244*s,.261,2.899,.134,steel);
      box(p,x-.027,1.48,1.332*s,.317,2.834,.07,lamp);
      box(p,x-.172,1.533,1.604*s,.119,.616,.344,ink,.056);
      for(const [i,c] of [[1,lamp],[0,steel],[-1,steel]]){
        cyl(p,x-.237,1.533+.136*i,1.606*s,.037,.037,.014,c).rotation.z=PI/2;
      }
      const wing=group(set,0,0,0);
      box(wing,x,1.428,0,.031,2.799,1.157,glass);
      for(const edge of [-1,1]){
        box(wing,x,1.434,.563*edge,.068,2.826,.054,silver);
        box(wing,x,1.432,edge*.543,.074,2.81,.02,lamp);
      }
      for(const y of [.087,.845,2.789])box(wing,x,y,0,.044,y===.845?.047:.127,1.162,y===.845?teal:steel);
      merge(wing);doors.push({x,s,wing,lamp});
    }
    sign(set,x===7?'03   风淋入口':'04   进入车间',x-.191,3.018,0,1.741,.195,'#164284','#ffffff',-PI/2);
    box(fixed,x,.006,0,.211,.012,2.736,steel);
    for(const n of [-1,1])box(fixed,x+.072*n,.013,0,.018,.007,2.735,ink);
  }
  // The wind is one dynamic mesh. Each streamline consists of short tapered
  // ribbons travelling away from a matching nozzle, then down to the return.
  const count=jets.length*3,parts=6,verts=new Float32Array(count*parts*18);
  const windGeo=new T.BufferGeometry(),windMat=basic(0x42e4ff,.7);
  windMat.side=T.DoubleSide;
  const positions=new T.BufferAttribute(verts,3);
  windGeo.setAttribute('position',positions);
  const wind=new T.Mesh(windGeo,windMat);
  wind.frustumCulled=false;set.add(wind);
  function blow(t,intensity,cut){
    wind.visible=intensity>0;
    if(!wind.visible)return;
    windMat.opacity=.78*intensity;
    let k=0;
    for(let i=0;i<count;i++){
      const {x,y,s,dx,dy}=jets[Math.floor(i/3)];
      const near=cut&&s===1,phase=(t*1.75+.731*i)%1;
      let a,b,d,r;
      for(let n=0;n<=parts;n++){
        const u=phase*.68+.32*n/parts,f=5*u+t*11+i;
        const px=x+u*dx+.094*u*cos(f),py=y+u*dy+.108*u*sin(f)-.235*u*u;
        const pz=s*((near?1.38:1.687)-u*(near?1.04:1.32));
        const w=(near?.011:.028)*sin(PI*n/parts)*sin(PI*phase);
        if(n){
          verts[k++]=a;verts[k++]=b-r;verts[k++]=d;
          verts[k++]=a;verts[k++]=b+r;verts[k++]=d;
          verts[k++]=px;verts[k++]=py-w;verts[k++]=pz;
          verts[k++]=px;verts[k++]=py-w;verts[k++]=pz;
          verts[k++]=a;verts[k++]=b+r;verts[k++]=d;
          verts[k++]=px;verts[k++]=py+w;verts[k++]=pz;
        }
        a=px;b=py;d=pz;r=w;
      }
    }
    positions.needsUpdate=true;
  }
  merge(fixed);merge(front);
  return function entry(t,camera){
    const cz=camera?.position.z??3;
    const cut=cz>1.45;
    front.visible=!cut;
    set.visible=t<46.92||camera?.position.x<15;
    if(!set.visible)return;
    const span=(a,b,c,d)=>ease(a,b,t)-ease(c,d,t);
    const cleared=t>=4.3&&t<8;
    grant.color.set(cleared?mint:blue);
    for(const {wing,side} of paddles)wing.rotation.y=-side*1.54*span(4.3,5.1,8,8.7);
    for(const {ring,k,material} of pulses){
      const q=((t-4.3)*1.6+k+1)%1;
      ring.visible=t>=4.3&&t<5.6;
      material.opacity=.72*span(4.3,4.4,5.2,5.6)*(1-q);
      const r=.042+.082*q;
      ring.scale.set(r,r*.8,1);ring.position.y=.003+.009*q;
    }
    hatch.position.x=4.411-.801*span(10,10.58,13.77,14.5);
    const outfit=WalkPlan.gown(t);
    slideTray.position.z=-.21+.441*outfit.deliver*(1-ease(11.46,11.99,t));
    uniform.visible=t>=10.55&&t<12.3;
    if(uniform.visible){
      uniform.position.set(outfit.x,outfit.y,outfit.z-.47*(1-outfit.deliver));
      uniform.rotation.y=outfit.yaw-Math.PI;
    }
    const air=span(21,21.32,24.76,25);
    airLED.color.set(air>.05?mint:0x286482);
    const state=t<20.45?0:t<21?1:t<25?2+Math.floor(t-21):6;
    for(let i=0;i<cycle.length;i++)cycle[i].visible=i===state;
    for(let i=0;i<bars.length;i++)bars[i].color.set(i+2<=state?mint:0x4a658c);
    for(const {x,wing,s,lamp} of doors){
      const amount=x===7?span(16.3,17.6,19.6,20.45):span(25.5,26.5,29,30);
      wing.position.z=s*(.593+1.186*amount);
      wing.visible=s<0||!cut||amount<.95;
      lamp.color.set(amount>.005?mint:air>.01?0xff8750:0xffbc41);
    }
    blow(t,air,cut);
  };
};
})(window);
