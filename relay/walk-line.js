/* One continuous cleanroom aisle for the walk-through. All positions are
 * metres, with +z facing the pedestrian lane. The yellow-backed magazine
 * and the orange return stay in world space throughout a transfer. */
(function (scope) {
'use strict';
scope.makeWalkLine=function(kit){
  const {T,root,group,box,cyl,sign,ease,merge}=kit;
  const {PI,sin,min}=Math;
  const s=(t,a,b)=>ease(a,b,t),pulse=(t,a,b,c,d)=>s(t,a,b)-s(t,c,d);
  const clean=0xf4faff,pearl=0xdceaf6,steel=0x93afcb,slate=0x577491,
    ink=0x223e5e,night=0x122842,blue=0x226be2,navy=0x164284,
    teal=0x08a99c,amber=0xffb321,apricot=0xf66927;
  const white='#ffffff',indigo='#164284';
  const lit=c=>new T.MeshBasicMaterial({color:c});
  const led=lit(0xefffff),cyan=lit(0x53f4ef),green=lit(0x42f4ac);
  const glass=new T.MeshBasicMaterial({color:0x89d5ff,transparent:true,opacity:.14,depthWrite:false});
  const room=group(root,0,0,0);
  room.name='MB / cleanroom A';
  const floor=group(room,0,0,0);
  const post=(p,x,y,z,r,h,c,segments=16)=>cyl(p,x,y,z,r,r,h,c,segments);
  const lens=(p,x,y,z,r,h,c)=>{const o=post(p,x,y,z,r,h,c);o.rotation.x=PI/2;return o};
  const grip=(p,x,y,z,w,c)=>{
    for(const d of [-1,1])box(p,x+d*(w/2-.014),y,z,.028,.026,.055,c);
    box(p,x,y,z+.029,w,.032,.025,c,.008);
  };
  const shadowTex=document.createElement('canvas');
  shadowTex.width=shadowTex.height=96;
  const brush=shadowTex.getContext('2d'),rad=brush.createRadialGradient(48,48,6,48,48,48);
  rad.addColorStop(0,'rgba(8,28,60,.55)');rad.addColorStop(.7,'rgba(12,49,88,.32)');rad.addColorStop(1,'rgba(28,57,94,0)');
  brush.fillStyle=rad;brush.fillRect(0,0,96,96);
  const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowTex),transparent:true,depthWrite:false});
  function shadow(p,x,z,w,d,y=.012){
    const m=new T.Mesh(new T.PlaneGeometry(w,d),shade);m.rotation.x=-PI/2;m.position.set(x,y,z);p.add(m);
  }
  // Sealed floor panels, distinct material and personnel aisles, FFU grid.
  box(floor,23.6,-.075,-.5,24.8,.15,17,0xc8ddeb);
  box(floor,23.6,4.88,-.5,24.8,.16,17,pearl);
  for(let i=0;i<=20;i++){
    const x=11.2+i*1.24;
    box(floor,x,.0005,-.5,.012,.001,17,0xb3c8da);
    box(floor,x,4.773,-.5,.046,.048,17,steel);
  }
  for(let i=0;i<=14;i++){
    const z=-8.9+i*1.2;
    box(floor,23.6,.0005,z,24.8,.001,.012,0xb3c8da);
    box(floor,23.6,4.773,z,24.8,.048,.046,steel);
  }
  for(let i=0;i<10;i++)for(let j=0;j<5;j++){
    const x=12.44+i*2.48,z=-7.1+3.6*j;
    box(floor,x,4.733,z,2.40,.092,1.09,steel);
    box(floor,x,4.673,z,2.31,.044,.982,pearl);
    for(let k=-2;k<=2;k++)box(floor,x,4.644,z+k*.16,2.13,.018,.043,slate);
    box(floor,x,4.727,z+1.15,2.34,.106,.43,steel);
    box(floor,x,4.665,z+1.15,2.25,.046,.355,led);
  }
  for(const side of [-1,1]){
    const z=side>0?8:-9;
    box(floor,23.6,2.4,z,24.8,4.8,.16,pearl);
    for(let i=0;i<10;i++){
      const x=12.44+i*2.48;
      box(floor,x,2.26,z-side*.12,2.42,2.39,.08,steel);
      box(floor,x,2.26,z-side*.146,2.31,2.22,.089,0x74a2c6);
      box(floor,x,2.76,z-side*.19,2.31,.32,.014,0x9cc9e1);
      box(floor,x,2.26,z-side*.197,.042,2.31,.02,pearl);
    }
    for(const [y,h,c] of [[.13,.26,slate],[.75,.08,blue],[3.65,.13,navy],[4.03,.18,steel]])
      box(floor,23.6,y,z-side*.19,24.8,h,.08,c);
    for(let i=0;i<4;i++){
      const pipe=post(floor,23.6,4.33,z-side*(.36+i*.21),.075,24.5,[steel,teal,blue,steel][i]);
      pipe.rotation.z=PI/2;
    }
  }
  box(floor,36,2.4,-.5,.18,4.8,17,pearl);
  for(const z of [-6,5.5]){
    box(floor,11.27,2.4,z,.14,4.8,z<0?6:5,pearl);
    box(floor,11.36,.18,z,.06,.36,z<0?6:5,slate);
  }
  // Back face of the airlock after the entry cutaway is out of view.
  const airlock=group(room,11.19,0,0);
  box(airlock,0,2.4,0,.115,4.8,6.12,pearl);
  box(airlock,.135,3.031,0,.23,.377,2.862,navy);
  box(airlock,.268,3.025,0,.039,.083,1.205,cyan);
  for(const d of [-1,1]){
    box(airlock,.114,1.429,.62*d,.158,2.858,1.22,steel);
    box(airlock,.194,1.429,.62*d,.06,2.815,1.181,clean);
    box(airlock,.233,1.639,.62*d,.029,1.442,.934,ink);
    box(airlock,.251,1.639,.62*d,.024,1.352,.835,0x83c7f3);
    box(airlock,.24,.671,.62*d,.03,.076,1.202,blue);
  }
  merge(airlock);
  for(let i=-2;i<3;i++){
    const door=group(floor,35.81,0,.6+i*3.65);
    for(const d of [-1,1]){
      box(door,0,1.52,.635*d,.18,3.04,1.26,steel);
      box(door,-.081,1.54,.635*d,.067,2.87,1.185,clean);
      box(door,-.114,1.7,.635*d,.045,1.37,.86,slate);
      box(door,-.131,1.7,.635*d,.025,1.29,.79,0x80bed9);
      box(door,-.14,.94,.635*d,.035,.086,1.18,blue);
    }
    box(door,-.03,3.17,0,.34,.25,2.74,navy);
    box(door,-.19,3.17,0,.05,.062,1,cyan);
  }
  // The taped route runs parallel to the pedestrian aisle.
  box(floor,23.87,.0025,0,23.88,.004,1.51,0x537392);
  box(floor,23.87,.0055,0,23.88,.003,.056,cyan);
  for(const d of [-1,1]){
    box(floor,23.87,.006,d*.722,23.88,.004,.055,amber);
    box(floor,23.53,.0035,1.78+d*.741,24.34,.004,.056,teal);
  }
  for(let i=0;i<15;i++)for(const d of [-1,1]){
    const x=12.34+i*1.56;
    box(floor,x,.006,d*.136,.284,.005,.053,clean).rotation.y=d*.71;
    box(floor,x,.005,1.79+d*.108,.28,.004,.066,teal).rotation.y=d*.67;
    box(floor,x,.006,.535*d,.74,.004,.018,steel);
  }
  for(const x of [14.43,23.2]){
    for(const d of [-1,1]){
      box(floor,x+.97*d,.009,0,.033,.002,1.36,clean);
      box(floor,x+.90*d,.009,.581,.163,.002,.046,clean);
    }
    box(floor,x,.009,0,.256,.002,.256,night);
    box(floor,x,.0105,0,.16,.002,.16,led);
    box(floor,x,.012,0,.085,.002,.085,night);
  }

  // A recessed dispatch bay between storage and the next machine keeps
  // hands, hoods and boots out of the material-transfer aisle.
  box(floor,17.04,.0025,-1.59,1.394,.004,1.44,teal);
  box(floor,17.04,.0055,-1.59,1.318,.002,1.35,0xa5d9dc);
  for(const d of [-1,1])box(floor,17.04+d*.523,.007,-1.005,.202,.002,.051,clean);
  box(floor,17.04,1.116,-2.72,1.415,2.23,.121,pearl,.048);
  box(floor,17.04,.158,-2.631,1.396,.316,.075,steel);
  sign(floor,'发料复核   /   01',17.04,1.965,-2.653,1.287,.29,'#087d7c',white);
  for(let i=0;i<5;i++){
    const x=16.637+i*.2;
    box(floor,x,.772,-2.653,.088,.694,.018,0x9ac5d3);
  }
  // The AGV clears the zebra crossing before technicians enter the bay.
  // These are floor markings, not a substitute for an actual traffic interlock.
  for(const x of [24.61,25.62,26.63,27.64]){
    for(let j=0;j<5;j++)box(floor,x,.007,-.495+.2475*j,.675,.003,.121,0x92b2ca);
  }

  // Neighbouring assembly cells leave a clear sightline down the aisle.
  function adjacent(x,z,yaw,style){
    const p=group(floor,x,0,z);
    p.rotation.y=yaw;
    const c=style===0?blue:teal;
    for(const d of [-1,1]){
      box(p,d*.58,.094,0,.39,.188,1.29,slate);
      box(p,d*.453,.495,0,.889,.71,1.49,pearl);
      grip(p,d*.36,.66,.75,.224,slate);
      for(let k=0;k<3;k++)box(p,d*.53,.25+k*.05,.75,.368,.028,.02,slate);
      box(p,d*.86,1.41,0,.099,1.09,1.47,clean);
    }
    box(p,0,.873,0,1.83,.092,1.53,c);
    box(p,0,1.389,-.577,1.66,.958,.275,slate);
    box(p,0,1.312,.41,1.68,.768,.61,ink);
    box(p,0,1.312,.721,1.56,.659,.024,0x386b94);
    for(const dx of [-.69,-.13,.28,.63]){
      box(p,dx,1.267,.742,.096,.538,.028,steel);
      box(p,dx,1.54,.746,.137,.12,.039,c);
    }
    box(p,0,1.925,0,1.93,.362,1.59,clean,.071);
    box(p,0,1.814,.791,1.771,.028,.034,c);
    box(p,-.51,1.944,.805,.597,.103,.05,navy);
    box(p,.615,1.971,.796,.29,.075,.037,green);
    post(p,.687,2.209,0,.042,.327,ink);
    post(p,.687,2.339,0,.071,.142,green);
    box(p,1.008,1.332,.6,.08,.7,.092,slate);
    box(p,1.018,1.474,.662,.443,.36,.115,ink);
    box(p,1.018,1.474,.724,.398,.291,.021,navy);
    for(let k=-1;k<=1;k++)box(p,1.018+.1*k,1.461,.739,.066,.13+.058*k,.018,cyan);
    shadow(room,x,z,3.65,2.94);
  }
  for(const x of [18.69,20.99,28.75,31.34,33.91])adjacent(x,-2.48,0,x<24?0:1);
  for(let i=0;i<8;i++)adjacent(14.2+i*2.71,-6.91,0,i%2);
  for(let i=0;i<7;i++)adjacent(13.7+i*3.04,6.98,PI,i%2);
  for(const x of [16.33,27.06,32.65]){
    box(floor,x,2.4,-4.21,.495,4.8,.49,clean);
    box(floor,x,.196,-4.21,.554,.392,.545,slate);
    box(floor,x,1.813,-4.21,.52,.218,.521,blue);
    box(floor,x,3.736,-4.21,.509,.087,.509,teal);
    box(floor,x,4.495,-4.21,.806,.61,.811,pearl);
  }
  function header(x,z,label,c){
    const top=3.89;
    for(const dx of [-1.07,1.07])post(floor,x+dx,4.31,z,.017,.92,slate);
    box(floor,x,top,z,2.66,.492,.11,ink,.045);
    sign(floor,label,x,top,z+.061,2.579,.418,c,white);
  }
  header(14,-1.63,'A1   ·   原料暂存',indigo);
  header(19,-2.31,'A2   ·   晶圆准备',indigo);
  header(24.3,-1.92,'A3   ·   固晶区',indigo);
  header(30.32,-2.11,'A4   ·   键合区','#007e78');
  merge(floor);

  // Horizontal rollers are at a common height of 720 mm. Each station has
  // its own retractable nose so the AGV can pass the unoccupied ports.
  const rack=group(room,14,0,-1.47), elevator=group(room,14,0,-1.47);
  const carrier=group(room,0,0,0);
  carrier.name='AGV 07 / dual roller deck';
  const mobile=group(carrier,0,0,0);
  const dock=group(room,23.2,0,-1.47);
  const rail=(p,x,y,z,w,d)=>{
    for(const f of [-1,1])box(p,x+f*(w/2-.012),y+.018,z,.036,.118,d,steel,.009);
    box(p,x,y-.05,z,w,.085,d,ink);
    const count=Math.round(d/.104);
    for(let i=0;i<count;i++){
      const a=post(p,x,y,z+d*((i+.5)/count-.5),.03,w-.048,i%2?pearl:steel,12);
      a.rotation.z=PI/2;
    }
  };
  const feet=(p,w,d)=>{
    for(const a of [-1,1])for(const b of [-1,1]){
      post(p,w*a,.038,d*b,.075,.058,slate);
      post(p,w*a,.083,d*b,.045,.072,steel);
    }
  };
  const wareLamp=lit(0x4bfbca),inLamp=lit(0x66bcfa),outLamp=lit(0x66bcfa);
  function bridge(x,status){
    const b=group(room,x,0,-1.06);
    rail(b,0,.69,.052,.714,.53);
    for(const d of [-1,1]){
      box(b,.357*d,.672,.307,.043,.105,.048,amber);
      lens(b,.357*d,.698,.333,.017,.018,status);
    }
    return merge(b);
  }
  const binTip=bridge(14,wareLamp),feedTip=bridge(22.77,inLamp),exitTip=bridge(23.63,outLamp);
  const liftLamp=lit(0xffffff);
  // ASRS centre shuttle and four banks of keyed inventory slots.
  shadow(room,14,-1.71,6.32,2.9);
  box(rack,0,.187,-.18,4.48,.35,1.54,slate,.06);
  box(rack,0,.276,.598,4.46,.085,.034,blue);
  box(rack,0,1.689,-.696,4.43,2.897,.484,ink);
  for(const d of [-1,1]){
    box(rack,d*2.137,1.694,-.127,.205,2.921,1.507,clean,.032);
    box(rack,d*2.137,1.715,.631,.067,2.77,.041,blue);
    box(rack,d*.562,1.65,-.119,.128,2.811,1.446,slate);
    box(rack,d*.563,1.672,.618,.116,2.748,.062,pearl);
    box(rack,d*.481,1.66,.375,.044,2.704,.074,steel);
    box(rack,d*.481,1.66,-.389,.044,2.704,.074,steel);
    box(rack,d*.447,1.681,-.331,.019,2.656,.022,liftLamp);
    box(rack,d*1.33,1.681,0,.053,2.613,1.12,steel);
    for(let j=0;j<4;j++){
      const y=.43+j*.655;
      box(rack,d*1.33,y,0,1.403,.08,1.09,steel);
      box(rack,d*1.33,y,.539,1.404,.069,.065,pearl);
      for(let i=0;i<2;i++){
        if((j===2&&i==1&&d<0)||(i===0&&j===0&&d>0))continue;
        const x=(.992+i*.696)*d;
        box(rack,x,y+.28,-.02,.609,.475,.795,j%2?navy:slate,.027);
        box(rack,x,y+.45,-.016,.615,.083,.82,j%2?steel:pearl,.012);
        box(rack,x,y+.16,.392,.47,.068,.035,j===2?teal:steel);
        box(rack,x-.17,y+.31,.39,.155,.079,.015,clean);
        for(let k=-2;k<=2;k++)box(rack,x-.17+k*.023,y+.31,.404,k%2?.015:.009,.056,.014,ink);
        grip(rack,x+.12,y+.313,.399,.222,amber);
        box(rack,x+.199,y,.579,.108,.032,.017,green);
      }
    }
  }
  box(rack,0,3.188,-.116,4.542,.335,1.556,pearl,.078);
  box(rack,0,3.108,.665,4.381,.063,.046,blue);
  sign(rack,'原料立库   /   ASRS – 01',0,3.23,.675,2.309,.188,indigo);
  for(const d of [-1,1])box(rack,d*1.691,3.219,.671,.631,.054,.029,cyan);
  box(rack,0,.455,.014,1.02,.15,1.034,pearl);
  sign(rack,'出库   OUT',0,.459,.541,.684,.123,indigo);
  merge(rack);
  rail(elevator,0,.69,0,.834,.824);
  for(const d of [-1,1]){
    box(elevator,d*.433,.701,0,.058,.186,.788,amber);
    box(elevator,d*.445,.701,.336,.073,.207,.146,slate);
    box(elevator,d*.43,.712,.425,.051,.113,.044,liftLamp);
  }
  merge(elevator);

  // Autonomous carrier. Separate trays allow it to collect the return
  // without waiting for the newly delivered magazine to be consumed.
  const driveLamp=lit(0x44f2ec),readyLamp=lit(0x04dab3);
  shadow(carrier,0,0,2.95,1.87,.019);
  box(mobile,0,.175,0,1.783,.205,.992,night,.096);
  box(mobile,0,.256,0,1.831,.138,1.04,blue,.064);
  box(mobile,0,.421,0,1.812,.293,1.036,clean,.078);
  box(mobile,0,.572,0,1.76,.084,.984,ink,.034);
  box(mobile,0,.595,.479,1.38,.032,.015,driveLamp);
  sign(mobile,'AGV • 07',0,.409,.526,.555,.173,indigo);
  for(const a of [-1,1]){
    rail(mobile,a*.43,.69,0,.762,.907);
    box(mobile,a*.43,.606,.487,.41,.049,.028,amber);
    for(const d of [-1,1]){
      const wheel=post(mobile,.608*a,.123,.444*d,.123,.112,night);
      wheel.rotation.x=PI/2;
      lens(mobile,.608*a,.123,.491*d,.084,.031,steel);
      lens(mobile,.608*a,.123,.505*d,.044,.024,ink);
      box(mobile,.82*a,.275,.475*d,.153,.069,.069,amber,.025);
      box(mobile,.714*a,.44,.495*d,.209,.069,.047,driveLamp,.018);
    }
    box(mobile,a*.89,.337,0,.052,.196,.575,navy,.02);
    box(mobile,a*.909,.348,0,.021,.058,.423,driveLamp);
    sign(mobile,a>0?'07  →':'07',a*.909,.49,0,.365,.097,0x206de4,white,a*PI/2);
    box(mobile,a*.84,.689,0,.048,.162,.813,steel,.014);
    box(mobile,a*.84,.77,0,.049,.039,.815,amber,.014);
    lens(mobile,a*.389,.414,.51,.059,.045,ink);
    lens(mobile,a*.389,.414,.536,.036,.016,a<0?readyLamp:0xf24c48);
  }
  box(mobile,0,.673,0,.072,.17,.849,pearl);
  post(mobile,0,.765,.38,.062,.12,ink);
  post(mobile,0,.819,.38,.063,.037,driveLamp);
  merge(mobile);

  const magazine=(filled)=>{
    const p=group(room,0,.96,0);
    p.name=filled?'C17 / lead frames':'C16 / empty magazine';
    const tone=filled?blue:apricot;
    box(p,0,-.212,0,.592,.056,.581,slate,.018);
    box(p,0,.184,0,.59,.067,.591,tone,.024);
    box(p,0,.216,0,.47,.031,.418,filled?amber:clean,.012);
    box(p,0,.229,0,.267,.022,.197,navy,.012);
    for(const d of [-1,1]){
      box(p,d*.269,-.005,0,.052,.368,.557,tone,.012);
      box(p,d*.265,.013,.279,.038,.31,.025,filled?amber:pearl);
      box(p,d*.259,-.124,.282,.067,.085,.026,slate);
      for(let k=0;k<5;k++)box(p,.296*d,-.099+k*.05,.005,.018,.024,.336,navy);
      box(p,d*.207,.216,0,.019,.038,.432,slate);
    }
    box(p,0,.001,-.259,.511,.345,.03,ink);
    if(filled){
      for(let i=0;i<6;i++){
        box(p,0,-.152+i*.049,.007,.498,.023,.497,amber);
        box(p,0,-.146+i*.049,.255,.416,.008,.008,clean);
      }
    }else {
      for(const d of [-1,1])for(let i=0;i<6;i++)box(p,d*.221,-.143+i*.049,.007,.057,.016,.484,steel);
    }
    box(p,0,.136,.283,.481,.124,.023,tone,.01);
    sign(p,filled?'C17    满料':'C16    空盒',0,.136,.301,.432,.093,filled?indigo:'#b1430f');
    return merge(p);
  };
  const full=magazine(true),empty=magazine(false);

  // Two I/O ports under one enclosure. The shutter is closed except for
  // the actual exchange. The light curtain is illustrated by its end caps.
  const staticCell=group(room,0,0,0);
  shadow(room,24.27,-1.81,6.36,3.36);
  box(dock,0,.322,-.275,1.907,.561,1.605,pearl,.042);
  box(dock,0,.193,.531,1.839,.07,.048,navy);
  box(dock,0,1.324,-.896,1.855,1.591,.38,ink);
  box(dock,0,1.76,-.275,1.897,.816,1.605,clean,.046);
  box(dock,0,1.896,.534,1.902,.079,.03,blue);
  box(dock,0,1.772,.547,1.554,.133,.039,ink);
  for(const d of [-1,1]){
    const x=d*.43;
    rail(dock,x,.69,0,.78,.858);
    box(dock,d*.893,.972,-.116,.106,1.027,1.277,steel);
    box(dock,d*.891,.996,.521,.071,.742,.025,pearl);
    box(dock,x,1.791,.57,.673,.067,.018,d<0?inLamp:outLamp);
    box(dock,x,.393,.548,.681,.211,.027,steel);
    sign(dock,d<0?'01   上料':'02   回空',x,.394,.566,.63,.152,d<0?indigo:'#b74b0f');
    for(const f of [-1,1]){
      box(dock,x+f*.375,.973,.36,.055,.499,.041,amber);
      box(dock,x+f*.375,.963,.386,.035,.301,.023,night);
    }
  }
  box(dock,0,.962,-.067,.059,.921,1.189,slate);
  box(dock,0,1.333,-.004,1.744,.067,.904,led);
  sign(dock,'DB-02    /    自动移载',0,2.038,.535,1.503,.171,indigo);
  merge(dock);
  const shutter=(x)=>{
    const p=group(room,x,0,-.985);
    box(p,0,1.006,0,.763,.657,.033,slate);
    for(let i=0;i<7;i++)box(p,0,.72+.089*i,.022,.757,.073,.017,steel);
    box(p,0,.721,.029,.74,.054,.021,amber);
    for(let i=-3;i<=3;i++)box(p,i*.098,.721,.038,.033,.052,.01,ink).rotation.z=-.44;
    return merge(p);
  };
  const shutterIn=shutter(22.77),shutterOut=shutter(23.63);

  // DB-02. Keep the axes visible through the normal, closed front window.
  const unit=group(staticCell,24.91,0,-1.79);
  feet(unit,.631,.643);
  box(unit,0,.432,-.069,1.611,.721,1.851,steel,.043);
  box(unit,0,.477,.807,1.598,.636,.102,clean,.029);
  box(unit,0,.831,-.036,1.652,.104,1.873,ink,.021);
  box(unit,0,.875,.893,1.609,.045,.043,blue);
  box(unit,0,1.448,-.757,1.623,1.24,.425,slate);
  for(const d of [-1,1]){
    box(unit,.758*d,1.38,-.051,.107,1.129,1.821,pearl,.023);
    box(unit,.745*d,1.401,.836,.099,1.018,.085,ink,.025);
    box(unit,d*.392,.465,.856,.757,.581,.049,pearl);
    grip(unit,d*.217,.664,.879,.221,slate);
    for(let k=0;k<4;k++)box(unit,d*.406,.267+k*.047,.883,.431,.024,.011,slate);
    box(unit,d*.625,1.284,.882,.027,.326,.024,ink);
  }
  box(unit,0,2.04,-.039,1.661,.359,1.937,clean,.082);
  box(unit,0,1.857,.861,1.539,.096,.088,ink,.024);
  box(unit,0,1.93,.911,1.487,.034,.029,blue);
  box(unit,0,1.859,.634,1.349,.05,.093,led);
  sign(unit,'DB-02    固晶',-.191,2.063,.937,.966,.177,indigo);
  const status=lit(0xffba24),red=lit(0x76404c),yellow=lit(0xab8060),go=lit(0x358888);
  box(unit,.541,2.053,.938,.209,.065,.04,status,.012);
  post(unit,.61,2.269,.52,.03,.22,ink);
  for(const [k,c] of [go,yellow,red].entries()){
    post(unit,.61,2.381+.122*k,.52,.084,.107,c);
    post(unit,.61,2.316+.122*k,.52,.086,.026,ink);
  }
  post(unit,.61,2.694,.52,.087,.039,ink);
  box(unit,0,1.374,.853,1.397,.916,.015,glass);
  box(unit,0,1.579,-.157,1.401,.221,.245,steel,.02);
  for(const y of [1.512,1.639])box(unit,0,y,-.035,1.402,.059,.077,ink);
  box(unit,0,.924,.301,1.399,.112,.911,slate);
  // Feeder and leadframe. The head moves horizontally only after retract.
  post(unit,-.337,.997,.329,.304,.043,steel,36);
  post(unit,-.337,1.022,.329,.275,.017,blue,36);
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(i*i+j*j<=6&&i*i+j*j!==0)
    box(unit,-.337+i*.089,1.04,.329+.089*j,.079,.017,.079,navy);
  box(unit,.348,1.005,.329,.588,.039,.363,amber);
  for(const d of [-1,1])box(unit,.348,1.022,.329+d*.166,.626,.059,.043,ink);
  for(let i=-2;i<=2;i++){
    box(unit,.348+i*.114,1.029,.329,.089,.01,.099,pearl);
    for(const d of [-1,1])for(let j=-1;j<2;j++)box(unit,.348+i*.114+j*.029,1.027,.329+d*.093,.014,.013,.098,night);
  }
  const railFoot=group(room,24.91,0,-1.461);
  box(railFoot,0,1.569,-.326,.259,.253,.187,navy,.021);
  for(const d of [-1,1])box(railFoot,.104*d,1.661,-.193,.059,.098,.553,steel,.012);
  merge(railFoot);
  const slide=group(room,24.91,0,-1.461);
  box(slide,0,1.593,-.142,.307,.331,.297,blue,.023);
  box(slide,0,1.579,.032,.289,.288,.079,pearl,.02);
  for(const d of [-1,1])box(slide,d*.103,1.581,.077,.034,.251,.018,slate);
  box(slide,-.123,1.436,.024,.067,.125,.104,night);
  post(slide,-.123,1.368,.031,.04,.057,cyan);
  merge(slide);
  const tool=group(slide,0,0,0);
  post(tool,0,1.567,0,.061,.36,steel);
  post(tool,0,1.392,0,.083,.217,amber);
  box(tool,0,1.388,.077,.076,.064,.024,status);
  merge(tool);
  // Two independent collets. At the exchange pose their collars sit on
  // the tool magazine before the head retracts and moves to the next nest.
  const socketZ=.643,seat=1.037,slot=.123;
  for(const d of [-1,1]){
    post(unit,slot*d,.994,socketZ,.088,.035,slate);
    post(unit,slot*d,1.023,socketZ,.072,.025,d<0?amber:teal);
    post(unit,slot*d,1.036,socketZ,.048,.007,night);
  }
  function collet(color){
    const g=group(room,0,0,0);
    post(g,0,.026,0,.029,.052,steel);
    post(g,0,.062,0,.05,.034,night);
    post(g,0,.077,0,.053,.025,color);
    post(g,0,.091,0,.048,.015,pearl);
    return merge(g);
  }
  const original=collet(apricot),replacement=collet(green);
  const die=box(room,0,0,-1.461,.078,.021,.078,navy);
  const starts=[55,59.5,85,94,98.5];
  const indexed=starts.map(()=>box(room,0,1.045,-1.461,.078,.021,.078,navy));

  // Screen, acknowledgement controls and vacuum history.
  const key=WalkPlan.panelKey,panel=group(staticCell,key.x,0,-.77);
  box(panel,0,.91,-.484,.677,1.716,.651,pearl,.055);
  box(panel,0,1.247,-.046,.739,.681,.107,night,.042);
  box(panel,0,key.y-.072,.008,.707,.096,.487,slate,.026);
  const keyLamp=lit(0x226be2);
  const confirm=post(room,key.x,key.y,key.z,.054,.034,keyLamp);
  for(const [x,c] of [[-.214,0xdb3538],[0,blue],[.217,green]]){
    post(panel,x,key.y-.026,.177,.073,.036,night);
    if(x)post(panel,x,key.y,.177,.054,.034,c);
  }
  for(let i=0;i<4;i++)box(panel,0,.102+i*.066,-.151,.432,.027,.066,slate);
  box(panel,0,.7,-.143,.552,.203,.035,indigo,.018);
  sign(panel,'DB-02    |    操作台',0,.7,-.122,.496,.102,indigo);
  sign(panel,'设备监控',0,1.678,-.153,.603,.112,indigo);
  const cv=document.createElement('canvas');
  cv.width=512;cv.height=426;
  const ctx=cv.getContext('2d'),map=new T.CanvasTexture(cv);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const lcd=new T.Mesh(new T.PlaneGeometry(.666,.552),new T.MeshBasicMaterial({map}));
  lcd.position.y=1.26;lcd.position.z=.013;panel.add(lcd);
  merge(staticCell);
  let lastPaint;
  function updateScreen(t){
    const i=t<55?0:t<64?1:t<76?2:t<84.7?3:t<94?4:1;
    const frame=i*10000+Math.floor(min(99,t)*8);
    if(lastPaint===frame)return;
    lastPaint=frame;
    const color=['#6bafff','#39edbc','#ff735e','#ffbc3f','#ffcb54'][i];
    const label=['等待上料','生产运行','吸嘴真空低','真空排查','首件验证'][i];
    ctx.fillStyle='#102748';ctx.fillRect(0,0,512,426);
    ctx.fillStyle=color;ctx.fillRect(0,0,512,86);
    ctx.font='bold 42px "Microsoft YaHei",sans-serif';
    ctx.fillStyle='#031e3c';ctx.fillText('DB-02',17,58);ctx.fillText(label,222,58);
    ctx.fillStyle='#d3eeff';ctx.font='bold 34px sans-serif';ctx.fillText('真空反馈  /  VAC',22,141);
    ctx.fillStyle=color;ctx.fillText(['IDLE','OK','LOW','TEST','OK'][i],390,142);
    for(let j=0;j<5;j++){ctx.fillStyle='#28517c';ctx.fillRect(23,182+j*43,465,2)}
    ctx.strokeStyle=color;ctx.lineWidth=8;ctx.beginPath();
    for(let j=0;j<=129;j++){
      const u=t+(j-129)/6;
      const y=u<55?340:u<64?211+sin(u*6)*7:u<83.5?333+9*sin(u*3):u<84.7?333-120*s(u,83.5,84.7):211+7*sin(u*6);
      ctx.lineTo(24+3.59*j,y);
    }
    ctx.stroke();
    ctx.fillStyle=color;ctx.font='bold 28px "Microsoft YaHei",sans-serif';
    ctx.fillText(['等待对接','配方已载入','设备暂停  /  批次隔离','设备暂停  /  正在诊断','试吸确认  /  待放行'][i],22,402);
    map.needsUpdate=true;
  }

  function update(t,camera){
    airlock.visible=t>=46.92&&(camera?.position.x??0)>=15;
    const drive=s(t,38,47),leave=s(t,60,64);
    const x=12.55+1.88*s(t,27,31)+8.77*drive+6.80*leave;
    const lift=1.3*(1-s(t,32,34.25)),load=s(t,34.5,37.7),send=s(t,50,54.6),ret=s(t,55.2,59.55);
    carrier.position.x=x;
    elevator.position.y=lift+1.30*s(t,39,42);
    full.position.set(14+8.77*drive,.96+lift,-1.47*(1-load+send));
    empty.position.set(23.63+6.80*leave,.96,-1.47*(1-ret));
    binTip.position.z=-1.38+.535*pulse(t,31.2,34.4,37.45,38);
    feedTip.position.z=-1.38+.535*pulse(t,47,49.6,54.7,55.5);
    exitTip.position.z=-1.38+.535*pulse(t,47,49.6,59.33,60);
    shutterIn.position.y=.685*pulse(t,48.1,49.95,54.7,55.7);
    shutterOut.position.y=.685*pulse(t,54.4,55.17,59.11,59.86);
    liftLamp.color.set(t>=32&&t<38?0xffbd30:0xa1f7fc);
    wareLamp.color.set(t>=34.4&&t<38?0x51f9bb:0xffbbe1);
    inLamp.color.set(t>=50?0x2bf4c0:t>=47?0xffbe39:0x7cb1f8);
    outLamp.color.set(t>=59.55?0x2bf4c0:t>=55.1?0xffbe39:0x7cb1f8);
    driveLamp.color.set((t>=31&&t<38||t>=47&&t<60)?0x1df4ae:0x46dbff);
    readyLamp.color.set(t>=34&&t<38||t>=47&&t<60?0xffb734:0x23d9eb);

    const fault=t>=64&&t<84.7,run=t>=55&&t<64||t>=94;
    const flash=sin((t-64)*8)>-.28;
    red.color.set(fault&&flash?0xff3f33:0x823747);
    yellow.color.set(!fault&&!run?0xffbf0e:0x855329);
    go.color.set(run?0x27ffab:0x235858);
    status.color.set(fault?(flash?0xff3526:0xd65032):run?0x38f7ad:0xffbe2b);
    const push=key.stroke(t);
    confirm.position.y=key.y-key.depth*push;
    keyLamp.color.set(push>.4?0x52f2ff:blue);
    updateScreen(t);
    const u=t<55?0:t<64?(t-55)%4.5:t<85?0:t<94?min(4.5,t-85):(t-94)%4.5;
    const move=pulse(u,.9,1.97,3.26,4.5);
    const low=pulse(u,.04,.39,.51,.87)+pulse(u,2.04,2.41,2.57,3.02);
    const exchange=pulse(t,80.15,80.94,84.05,84.97);
    const dockLow=pulse(t,80.95,81.36,81.57,81.99)+pulse(t,82.84,83.28,83.57,83.99);
    const xs=-.337+move*.685;
    slide.position.x=24.91+xs+exchange*(.337-slot+2*slot*s(t,82,82.77));
    slide.position.z=-1.461+(socketZ-.329)*exchange;
    railFoot.position.x=slide.position.x;
    tool.position.y=-.133*low-(1.188-seat)*dockLow;
    function locate(g,d,onHead){
      if(onHead)g.position.set(slide.position.x,1.188+tool.position.y,slide.position.z);
      else g.position.set(24.91+d*slot,seat,-1.79+socketZ);
    }
    locate(original,-1,t<81.46);locate(replacement,1,t>=83.41);
    die.position.x=24.91+(u<2.49?xs:.348);
    die.position.y=u<.46||u>2.49?1.045:1.177+tool.position.y;
    // Keep the first article on the centre pad until PE signs it off.
    // Subsequent indexing clears the pocket before the head returns.
    const step=i=>{
      if(i===2)return s(t,94,94.6);
      const a=starts[i];return s(t,a+3.4,a+4.17);
    };
    for(let i=0;i<indexed.length;i++){
      let count=0;
      for(let k=i;k<starts.length;k++)count+=step(k);
      const o=indexed[i];
      o.visible=t>starts[i]+3.33&&count<2.66;
      o.position.x=24.91+.348+.114*count;
    }
    die.visible=u<=3.33;
    room.visible=t>=16;
  }
  update(0);
  return update;
};
})(window);
