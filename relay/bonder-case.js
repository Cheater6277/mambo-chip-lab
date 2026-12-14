/* Teaching enclosure based on the visible front/side features in the
 * Datacon 2200 evo plus brochure. All coordinates are illustrative. */
(function(){
  'use strict';
  window.buildBonderCase=function buildBonderCase(parent,kit) {
    const T=window.THREE, {box,cyl}=kit;
    const shell=0xeae9e0,edge=0xc1c4c3,steel=0x8b9499,carbon=0x262c33,black=0x141d26;
    const mint=0x269889,signal=0x43efcd,red=0xe2422e,amber=0xffbf21;
    const silver=new T.MeshStandardMaterial({color:0xc6ccd0,roughness:.32,metalness:.52});
    const windowMat=(color,opacity)=>new T.MeshPhysicalMaterial({color,opacity,transparent:true,roughness:.118,metalness:.026,depthWrite:false});
    const selfLit=color=>new T.MeshBasicMaterial({color});
    const text=(o,x,y,z,w,h,s,f,b)=>kit.label?.(o,x,y,z,w,h,s,f,b);
    const sub=(o,x,y,z)=>{const gr=new T.Group();o.add(gr);gr.position.set(x,y,z);return gr};
    const disk=(o,x,y,z,r,h,c,n=36)=>cyl(o,x,y,z,r,r,h,c,n);
    const knob=(o,x,y,z,r,h,c,n=36)=>{const a=disk(o,x,y,z,r,h,c,n);a.rotation.x=Math.PI/2;return a};
    const p=parent;
    // Align the two through-ports with the rear PCB conveyor. The aperture
    // is cut through every laminate, including the outer trim and gasket.
    const lane=window.BondModel?.P.bz??-2.02;
    const arch=(center,width,color,inset=0)=>{
      // Extrude the entire side profile so the top of the door follows a tangent
      // into the roof instead of a chamfered corner.
      const shape=new T.Shape();
      const radius=3.032-inset,front=4.322-inset,rear=-4.352+inset;
      shape.moveTo(rear,-.971+inset);
      shape.lineTo(front,-.971+inset);
      shape.lineTo(front,3.149);
      shape.absarc(1.29,3.149,radius,0,Math.PI/2,false);
      shape.lineTo(-1.32,3.149+radius);
      shape.absarc(-1.32,3.149,radius,Math.PI/2,Math.PI,false);
      shape.closePath();
      const port=new T.Path();
      port.moveTo(lane-1.677,-.17);port.lineTo(lane-1.677,1.202);
      port.lineTo(lane+1.677,1.202);port.lineTo(lane+1.677,-.17);
      port.closePath();shape.holes.push(port);
      const g=new T.ExtrudeGeometry(shape,{depth:width,bevelEnabled:true,bevelThickness:.035,bevelSize:.031,bevelSegments:3,curveSegments:24});
      const mat=new T.MeshStandardMaterial({color,roughness:.42,metalness:.18});
      const panel=new T.Mesh(g,mat);
      panel.rotation.y=-Math.PI/2;
      panel.position.x=center+width*.5;
      panel.castShadow=panel.receiveShadow=true;
      p.add(panel);
    };
    // Plinth, narrow leveling wheels and the two unequal-width service doors.
    box(p,0,-3.038,-.029,12.291,4.366,8.622,edge,.073);
    box(p,0,-5.174,-.029,12.163,.224,8.488,shell,.047);
    box(p,0,-.916,-.054,12.237,.181,8.741,carbon,.024);
    box(p,0,-.726,-.011,12.373,.253,8.765,shell,.041);
    box(p,0,-.363,4.291,12.26,.556,.181,shell,.032);
    box(p,0,-.124,4.315,12.26,.069,.079,edge,.018);
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        const x=s*5.642,z=t*3.808;
        disk(p,x,-5.348,z,.202,.18,silver);
        disk(p,x,-5.541,z,.088,.256,steel);
        disk(p,x,-5.694,z,.194,.083,steel,6);
        disk(p,x,-5.802,z,.263,.142,silver);
        disk(p,x,-5.884,z,.278,.03,black);
      }
      box(p,s*6.157,-3.092,-.018,.098,4.097,8.562,shell,.036);
      for(const z of [-3.953,3.991])for(const y of [-4.809,-1.399]){
        disk(p,s*6.224,y,z,.045,.039,steel,8).rotation.z=Math.PI/2;
      }
      box(p,s*6.212,-3.736,-1.981,.055,1.731,3.099,edge,.03);
      for(let i=0;i<9;i++){
        box(p,s*6.248,-4.381+i*.164,-1.987,.042,.077,2.855,carbon,.012);
        box(p,s*6.276,-4.359+i*.164,-1.987,.053,.039,2.872,silver,.01).rotation.z=-s*.299;
      }
    }
    const split=-1.047;
    for(const [lo,hi] of [[-6.141,split],[split,6.141]]){
      const x=(lo+hi)*.5;
      box(p,x,-3.06,4.296,hi-lo-.046,4.033,.113,shell,.034);
      for(const s of [-1,1])for(const y of [-4.865,-1.258])knob(p,x+s*((hi-lo)*.5-.172),y,4.363,.037,.021,steel,6);
      for(const y of [-4.422,-1.786]){
        const hinge=x+Math.sign(x)*((hi-lo)*.5-.109);
        box(p,hinge,y,4.369,.185,.423,.046,edge,.012);
        disk(p,hinge,y,4.409,.061,.346,silver);
        disk(p,hinge,y,4.409,.065,.048,carbon);
      }
    }
    box(p,split-.322,-3.047,4.372,.357,.703,.044,carbon,.064);
    box(p,split-.305,-3.045,4.414,.168,.542,.046,steel,.035);
    knob(p,split-.302,-2.914,4.448,.067,.022,black);
    for(const s of [-1,1]){
      arch(s*5.958,.552,shell);
      arch(s*6.242,.042,edge,.031);
      arch(s*6.316,.065,shell,.104);
      for(const z of [-2.58,2.58]){
        for(const y of [2.827,3.579])box(p,s*6.527,y,z,.328,.081,.104,black,.03);
        box(p,s*6.673,3.206,z,.111,.826,.119,carbon,.045);
      }
      for(const end of [-1,1]){
        box(p,s*6.392,.519,lane+end*1.719,.132,1.555,.119,steel,.019);
        box(p,s*6.417,.519,lane+end*1.656,.173,1.294,.045,carbon,.008);
        for(const y of [-.086,1.127])
          disk(p,s*6.463,y,lane+end*1.719,.037,.043,carbon,6).rotation.z=Math.PI/2;
        box(p,s*5.977,.187,lane+end*1.499,1.20,.336,.137,steel,.026);
        box(p,s*5.977,.381,lane+end*1.499,1.20,.077,.105,black,.013);
        knob(p,s*6.561,.265,lane+end*1.499,.148,.133,silver);
        knob(p,s*6.561,.265,lane+end*1.499,.062,.147,carbon,8);
      }
      box(p,s*6.391,1.248,lane,.13,.123,3.551,steel,.017);
      box(p,s*6.391,-.212,lane,.13,.126,3.551,steel,.017);
      box(p,s*6.402,1.143,lane,.204,.105,3.312,carbon,.023);
      for(let i=0;i<7;i++)box(p,s*6.384,-.419,-2.632+i*.873,.041,.077,.469,steel,.009);
      for(const z of [-3.749,3.805])for(const y of [1.376,3.866])disk(p,s*6.385,y,z,.033,.063,steel,6).rotation.z=Math.PI/2;
    }
    // Housing above the working envelope, recessed upper instrument rail.
    box(p,0,2.116,-4.264,11.546,5.916,.229,shell,.059);
    box(p,0,5.706,-3.449,11.568,.806,1.396,shell,.11).castShadow=false;
    box(p,0,5.913,-.609,11.44,.387,5.369,shell,.146).castShadow=false;
    box(p,0,5.742,1.983,11.469,.567,.302,edge,.051).castShadow=false;
    box(p,0,5.752,2.144,11.213,.478,.119,shell,.019).castShadow=false;
    for(const x of [-4.93,-3.61,1.738,3.935]){
      box(p,x,5.754,2.221,.042,.39,.033,steel,.004);
    }
    box(p,-4.216,5.753,2.236,.361,.25,.041,slateCol);
    const statusLenses=[mint,amber,red].map((color,i)=>
      box(p,4.404+i*.23,5.753,2.228,.152,.259,.042,selfLit(color),.016));
    // Recessed work lights illuminate the head and the PCB, even under the
    // opaque roof. Keep the operator's view free of floating light cards.
    for(const s of [-1,1]){
      box(p,s*2.627,5.445,1.979,4.869,.043,.174,selfLit(0xd7fbff),.014).castShadow=false;
      const taskLight=new T.PointLight(0xe1f8ff,5.9,10,1.63);
      taskLight.position.set(s*2.627,5.269,1.872);
      p.add(taskLight);
    }
    // Outer handle and two door panes meet at the visible crease.
    const frameW=10.472,frontZ=4.38,lowY=.033,bendY=3.235,upperY=5.473,upperZ=2.264;
    const hd=Math.hypot(upperY-bendY,frontZ-upperZ);
    const incline=-Math.atan2(frontZ-upperZ,upperY-bendY);
    const raised=sub(p,0,(bendY+upperY)/2,(frontZ+upperZ)/2);
    raised.rotation.x=incline;
    const glass=windowMat(0x38677a,.102),upperGlass=windowMat(0x447c94,.137);
    box(p,0,(lowY+bendY)/2,frontZ,frameW,bendY-lowY,.062,glass,.021).castShadow=false;
    box(raised,0,0,0,frameW,hd,.062,upperGlass,.021).castShadow=false;
    for(const side of [-1,1]){
      const edgeX=side*frameW/2;
      box(p,edgeX,(lowY+bendY)/2,frontZ,.226,bendY-lowY+.184,.187,carbon,.044);
      box(raised,edgeX,0,0,.235,hd+.106,.183,carbon,.037);
      box(p,side*5.562,1.398,4.295,.459,3.934,.199,shell,.061);
      box(raised,side*5.558,0,-.052,.487,hd+.043,.234,shell,.062);
      box(p,side*5.694,4.466,1.739,.154,2.721,2.392,shell,.095);
      knob(p,side*5.26,3.235,4.473,.113,.076,black);
      knob(p,side*5.26,3.235,4.522,.061,.035,silver,6);
      box(p,side*5.081,1.624,4.424,.044,3.153,.046,steel,.011);
      box(raised,side*5.081,0,.053,.044,hd-.08,.039,steel,.011);
      const hinge=side*4.358;
      box(raised,hinge,hd*.5-.079,.093,.655,.231,.104,steel,.024);
      disk(raised,hinge,hd*.5+.042,.14,.097,.727,silver).rotation.z=Math.PI/2;
      for(const end of [-1,1])
        disk(raised,hinge+.249*end,hd*.5+.042,.14,.101,.064,carbon).rotation.z=Math.PI/2;
    }
    // Clear folded pane with a narrow bonded seam, not a horizontal rail
    // across the gantry and the operator's sight line.
    box(p,0,bendY,frontZ+.022,frameW+.081,.029,.052,windowMat(0xc6eff9,.48),.008).castShadow=false;
    box(raised,0,hd*.5,.001,frameW+.21,.127,.153,carbon,.044);
    box(raised,0,hd*.5+.033,.101,frameW+.176,.057,.033,silver,.015);
    box(p,0,-.032,4.405,frameW+.179,.147,.112,carbon,.016);
    box(p,0,-.31,4.338,frameW+.181,.409,.138,shell,.034);
    for(let i=0;i<6;i++)knob(p,-4.799+i*1.922,-.318,4.422,.043,.036,carbon,8);
    // Five recessed indicators fit between the existing fasteners. Only
    // the active inspection bay lights up; nothing overlays the glass.
    const indicators=Array.from({length:5},(_,i)=>{
      const x=-3.838+i*1.922;
      box(p,x,-.321,4.407,1.647,.193,.035,steel,.016);
      const lens=box(p,x,-.321,4.428,1.53,.121,.023,selfLit(0x596b78),.009);
      lens.castShadow=false;
      lens.name='Inspection bay '+(i+1);
      return lens;
    });
    for(const x of [-3.824,-1.253,1.253,3.824])
      box(p,x,-.062,4.496,.159,.17,.199,black,.028);
    box(p,0,-.062,4.552,7.897,.151,.136,silver,.048);
    for(const s of [-1,1])box(p,s*2.78,-.062,4.548,1.416,.186,.154,carbon,.055);
    // Left operator strip sits on the same inclination as the upper door.
    box(raised,-5.777,.069,.107,.875,2.324,.079,mint,.078);
    knob(raised,-5.771,.849,.211,.264,.097,amber);
    knob(raised,-5.771,.849,.321,.173,.187,red);
    for(const [i,col] of [signal,0x3678db,black].entries()){
      knob(raised,-5.751,.344-i*.48,.229,.12,.126,carbon);
      knob(raised,-5.751,.344-i*.48,.303,.093,.076,col);
    }
    text(p,-5.886,1.227,4.41,.831,.248,'2200 evo','#22568d','#ebeae4');
    box(p,-5.893,.506,4.424,.677,.701,.092,slateCol,.029);
    for(let i=0;i<3;i++)knob(p,-5.944+.157*i,.621,4.49,.043,.032,[signal,red,amber][i]);
    // A single left-facing pendant puts the operator on the outboard side
    // with a clear line of sight past the display to the machine window.
    // Keep the UI readable: mirror the mount points, never the whole mesh.
    const stand=sub(p,-8.05,-1.74,5.762);
    stand.name='Swing-arm console';
    stand.rotation.y=-.34;
    const anchor=new T.Vector3(-5.743,-2.414,4.529);
    const swivel=new T.Vector3(stand.position.x,-2.184,stand.position.z);
    const run=swivel.clone().sub(anchor),mid=anchor.clone().lerp(swivel,.5);
    const beam=sub(p,mid.x,mid.y,mid.z),span=run.length();
    beam.rotation.order='YXZ';
    beam.rotation.y=Math.atan2(run.z,-run.x);
    beam.rotation.z=-Math.atan2(run.y,Math.hypot(run.x,run.z));
    box(beam,0,0,0,span,.418,.444,shell,.075);
    box(beam,0,-.209,0,span-.322,.072,.324,carbon,.022);
    kit.wire?.(beam,[[-span/2,.232,0],[-.45*span,-.319,.154],[-.39*span,-.368,.091],
      [-.22*span,-.251,.068],[.24*span,-.249,.093],[.37*span,-.395,.12],[.45*span,-.41,.031],[span/2,0,0]],.056,carbon);
    box(p,anchor.x,anchor.y,4.371,.811,.989,.229,steel,.054);
    for(const pivot of [anchor,swivel]){
      const {x,y,z}=pivot;
      disk(p,x,y,z,.326,.719,silver);
      for(const s of [-1,1])disk(p,x,y+s*.262,z,.342,.078,carbon);
      disk(p,x,y+.352,z,.255,.119,steel,8);
    }
    // Compact keyboard tray stops short of the inspection corridor.
    box(stand,-.442,-.077,-.025,3.975,.269,2.331,shell,.089);
    box(stand,-.442,.044,-.023,3.857,.087,2.244,edge,.038);
    // The display sits behind the tray. Set its inboard corner clear of
    // the service door and leave room to lean over the left inspection bay.
    const post=sub(stand,-1.14,0,-2.297);
    box(post,0,-.035,.756,.796,.246,1.857,shell,.051);
    box(post,0,-.159,.681,.54,.044,1.59,carbon,.018);
    disk(post,0,.116,0,.398,.101,carbon);
    disk(post,0,.235,0,.332,.156,silver);
    box(post,0,1.146,0,.581,1.847,.382,steel,.075);
    box(post,0,.825,.214,.359,.982,.073,carbon,.019);
    for(const side of [-1,1]){
      disk(post,side*.263,1.719,.173,.138,.169,silver).rotation.z=Math.PI/2;
      kit.wire?.(post,[[side*.32,.098,1.328],[side*.445,.164,.581],[side*.521,.411,-.017],
        [side*.478,.856,-.184],[side*.34,1.168,-.017],[side*.385,1.392,.15]],.042,carbon);
    }
    // Screen face has the same 640:368 aspect as the live process canvas.
    // A single texture is uploaded only when the canvas stamp changes.
    const screen=sub(stand,-2,2.821,-1.77);
    screen.rotation.x=-.054;
    box(screen,0,0,-.172,5.684,3.397,.273,slateCol,.109);
    box(screen,0,0,-.015,5.774,3.508,.157,black,.067);
    box(screen,0,.041,.068,5.497,3.18,.027,carbon,.009);
    const display=new T.Mesh(new T.PlaneGeometry(5.39,3.09925),selfLit(0x142938));
    display.position.set(0,.041,.089);
    screen.add(display);
    const pilot=knob(screen,2.532,-1.631,.075,.037,.029,selfLit(signal),20);
    for(let i=0;i<4;i++)box(screen,1.678+.189*i,-1.631,.067,.123,.051,.027,steel,.007);
    for(const side of [-1,1]){
      for(let i=0;i<6;i++)box(screen,side*2.61,-1.013+.368*i,-.312,.097,.184,.034,carbon,.009);
    }
    // Low profile keyboard and a guarded mushroom emergency stop sit behind
    // the extended, inclined control deck. All active controls are 3-D.
    const keyboard=sub(stand,.354,.168,.063);
    keyboard.scale.set(.712,1,.812);
    keyboard.rotation.x=.07;
    box(keyboard,0,0,0,3.118,.156,1.548,slateCol,.057);
    for(let i=0;i<5;i++)for(let j=0;j<11;j++){
      if(i===4&&j>2&&j<8)continue;
      const wide=i===4&&j===2;
      const key=box(keyboard,wide?0:(j-5)*.263,.117,(i-2)*.276,
        wide?1.533:.231,.093,.239,j===10&&i===3?mint:i===0||j===0?edge:whiteKey,.022);
      key.castShadow=false;
    }
    disk(stand,-1.962,.156,-.389,.379,.137,carbon);
    disk(stand,-1.962,.243,-.389,.333,.063,amber);
    disk(stand,-1.962,.331,-.389,.157,.142,red);
    disk(stand,-1.962,.433,-.389,.249,.115,red);
    disk(stand,-1.962,.49,-.389,.213,.029,0xff5956);
    const track=sub(stand,-1.253,.109,.261);
    disk(track,0,.048,0,.343,.087,steel);
    disk(track,0,.087,0,.267,.057,carbon);
    const ball=new T.Mesh(new T.SphereGeometry(.201,28,18),silver);
    ball.position.y=.086;track.add(ball);
    for(const side of [-1,1])box(track,.385*side,.055,.061,.156,.114,.328,whiteKey,.027);

    // Build the supporting wedge from the actual slope of the control face.
    const deck=sub(stand,-1.73,.297,1.929);
    deck.rotation.x=.394;
    // Leave space for a gloved hand to turn the protruding knob without
    // burying a fingertip in the plate. The two contact heights stay fixed.
    const recess=.124,plate=sub(deck,0,-recess,0);
    const wedge=new T.Shape();
    wedge.moveTo(.685,-.307);wedge.lineTo(2.588,-.307);
    wedge.lineTo(2.588,-.15);wedge.lineTo(1.247,.41);wedge.lineTo(.685,.086);
    wedge.closePath();
    const chassis=new T.Mesh(new T.ExtrudeGeometry(wedge,{depth:2.384,bevelSegments:2,
      bevelThickness:.034,bevelSize:.031}),new T.MeshStandardMaterial({color:shell,roughness:.398,metalness:.133}));
    chassis.position.x=-.538;chassis.rotation.y=-Math.PI/2;
    chassis.castShadow=chassis.receiveShadow=true;stand.add(chassis);
    box(plate,0,0,0,2.534,.148,1.534,black,.057);
    box(plate,0,.086,0,2.461,.042,1.438,slateCol,.018);
    for(const x of [-1.141,1.141])for(const z of [-.618,.618])
      disk(plate,x,.119,z,.041,.023,silver,6);
    box(plate,.008,.112,-.035,.029,.012,1.12,steel,.004);
    const dial=sub(deck,-.75,0,-.062),start=sub(deck,.75,0,-.062);
    const axisStroke=.089;
    disk(start,0,.131-recess/2,0,.347,.072+recess,silver);
    disk(start,0,.169,0,.303,.067,black);
    const keyHalo=new T.Mesh(new T.TorusGeometry(.266,.019,10,48),selfLit(signal));
    keyHalo.rotation.x=Math.PI/2;keyHalo.position.y=.202;start.add(keyHalo);
    const cap=sub(start,0,0,0);
    disk(cap,0,.214,0,.24,.111,0x00745b);
    const lens=disk(cap,0,.269,0,.232,.048,selfLit(signal));
    const mark=new T.Mesh(new T.CircleGeometry(.103,3),selfLit(whiteKey));
    mark.rotation.x=-Math.PI/2;mark.position.y=.294;cap.add(mark);
    disk(dial,0,.14-recess/2,0,.367,.068+recess,silver);
    disk(dial,0,.176,0,.338,.061,black);
    for(let i=-6;i<=6;i++){
      const tick=sub(dial,0,-recess,0);tick.rotation.y=i*.381;
      box(tick,0,.116,-.444,i%3?.021:.035,.015,i%3?.074:.118,i===6?amber:whiteKey,.003);
    }
    const wheel=sub(dial,0,.184,0);
    disk(wheel,0,.047,0,.259,.132,carbon,32);
    for(let i=0;i<16;i++){
      const rib=sub(wheel,0,0,0);rib.rotation.y=i*Math.PI/8;
      box(rib,0,.057,-.257,.038,.101,.038,steel,.008);
    }
    disk(wheel,0,.113,0,.228,.045,silver);
    disk(wheel,0,.142,0,.174,.021,slateCol);
    box(wheel,0,.157,-.136,.045,.014,.177,amber,.005);
    for(const [x,w,s] of [[-.75,.508,'ADJ'],[.75,.72,'START']]){
      const badge=text(plate,x,.121,.557,w,.139,s,'#e3f3fb','#3d556b');
      if(badge)badge.rotation.x=-Math.PI/2;
    }
    // Three stacked Fresnel lenses are repeated by the small visor status
    // lights, so a hold remains visible from either side of the machine.
    const tower=sub(p,-4.318,6.101,1.042);
    disk(tower,0,.045,0,.286,.107,silver);
    disk(tower,0,.163,0,.099,.199,steel);
    const stack=[mint,amber,red].map((color,i)=>{
      const y=.392+i*.276;
      disk(tower,0,y-.139,0,.22,.043,carbon);
      const part=disk(tower,0,y,0,.215,.236,selfLit(color));
      for(const h of [-.063,.063])disk(tower,0,y+h,0,.22,.012,windowMat(0xffffff,.32)).castShadow=false;
      const glow=disk(tower,0,y,0,.252,.241,new T.MeshBasicMaterial({
        color,opacity:.219,depthWrite:false,transparent:true}));
      glow.castShadow=false;
      return {part,glow};
    });
    disk(tower,0,1.104,0,.229,.073,steel);
    // Absolute station contacts. Keep the key reference at its free height
    // so an arm solver can apply exactly the same travel as the plunger.
    p.updateWorldMatrix(true,true);
    const point=(o,x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(o.matrixWorld);
    p.userData.station={
      console:stand,desk:{x:stand.position.x-5.025,z:stand.position.z+2.268,yaw:1.835},
      key:point(start,0,.294,0),dial:point(dial,0,.3365,0),
      glass:point(p,2.78,-.062,4.625),look:point(p,.38,1.33,-1.6),
      screen:point(display,0,0,0),
      screenX:new T.Vector3(1,0,0).transformDirection(display.matrixWorld),
      screenY:new T.Vector3(0,1,0).transformDirection(display.matrixWorld),
      axis:new T.Vector3(0,1,0).transformDirection(deck.matrixWorld),
      stroke:axisStroke
    };
    let lcd,stamp;
    const unit=x=>Math.max(0,Math.min(1,Number(x)||0));
    const bright=[0x1cffb1,0xffc219,0xff3028],dim=[0x205548,0x70553b,0x682232];
    p.userData.showPanel=(frame={},monitor={},now=0)=>{
      const detail=monitor?.detail||{};
      const alarm=!!(frame.alarm||detail.alarm),running=!!monitor?.running&&!alarm;
      const level=alarm?2:running?0:1,flash=now%740<505;
      const push=unit(monitor?.press??(detail.contact&&!alarm?1:0));
      const turn=unit(monitor?.turn??(detail.stage==='calibrate'?detail.progress:.5));
      cap.position.y=-axisStroke*push;
      wheel.rotation.y=(.5-turn)*4.572;
      keyHalo.material.color.set(alarm?0x3f4950:running?0x23ffd1:0x5b9782);
      lens.material.color.set(alarm?0x286159:push>.1?0x18f890:running?0x08c785:0x099069);
      pilot.material.color.set(alarm?bright[2]:running?bright[0]:bright[1]);
      // The gaze target accounts for tool offsets and stays on the failed
      // part throughout inspection. Panel-only alarms leave the bays dark.
      const route=detail.route;
      const followX=alarm?(route?.kind==='glass'?detail.focus?.x??route.x:null):
        running&&frame.step<9?detail.focus?.x:null;
      const bay=Number.isFinite(followX)?Math.max(0,Math.min(4,Math.round((followX+3.838)/1.922))):-1;
      indicators.forEach((lens,i)=>{
        lens.material.color.set(i!==bay?0x596b78:alarm?(flash?0xffb320:0xb85e21):0x38e4ef);
      });
      stack.forEach(({part,glow},i)=>{
        const on=i===level&&(i!==2||flash),color=on?bright[i]:dim[i];
        part.material.color.set(color);
        glow.visible=on;
        statusLenses[i].material.color.set(color);
      });
      if(!monitor?.surface)return;
      if(!lcd){
        lcd=new T.CanvasTexture(monitor.surface);
        lcd.colorSpace=T.SRGBColorSpace;
        lcd.generateMipmaps=false;lcd.minFilter=T.LinearFilter;
        display.material.color.set(0xffffff);display.material.map=lcd;
        display.material.needsUpdate=true;
      }
      const revision=monitor.stamp??now;
      if(stamp!==revision||lcd.image!==monitor.surface){
        stamp=revision;lcd.image=monitor.surface;lcd.needsUpdate=true;
      }
    };
    p.userData.showPanel();
    return p;
  };
  const slateCol=0x3d556b,whiteKey=0xf9fbff;
})();
