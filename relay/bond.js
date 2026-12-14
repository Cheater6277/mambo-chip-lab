function buildBonding(parent,kit,cfg){
  /* All lengths here are in scene units. Repeated dies share meshes and materials. */
  const T=THREE;
  const {group,box,mesh,cyl,ring,wire,pin,label}=kit;
  const white=0xf6fbff,ice=0xd6e6fc,navy=0x192e4c,steel=0x7085a4,blue=0x265fda,deep=0x1246a8,
    bright=0x26ddf3,mint=0x29e6ae,orange=0xffa51d,gold=0xffcb55;
  const signal=c=>new T.MeshBasicMaterial({color:c});
  const glass=(color,opacity)=>new T.MeshPhongMaterial({color,transparent:true,opacity,depthWrite:false,side:T.DoubleSide});
  const alert=signal(0xff553a),led=signal(0x31f7b9),sky=signal(0x4ceaff);
  const groundSteel=new T.MeshStandardMaterial({color:0xd6e4ea,roughness:.24,metalness:.48});
  const clamp01=x=>Math.max(0,Math.min(1,x));
  function smooth(s,a,b){
    const t=clamp01((s-a)/(b-a));return t*t*(3-2*t);
  }
  const cell=group(parent),src=group(cell,-.42,0,2),dest=group(cell,.38,0,-2.02);
  const mirror=cfg.board==='mirror',flex=cfg.board==='film',contact=cfg.probe==='touch';
  const gel=cfg.feed==='gel',cap=cfg.part==='cap',optic=cfg.part==='optic';
  const front=(p,x,y,z,r,h,c)=>{
    const obj=cyl(p,x,y,z,r,r,h,c);obj.rotation.x=Math.PI/2;return obj;
  };
  function screw(p,x,y,z,r=.036){
    cyl(p,x,y,z,r,r,.031,steel,12);
    cyl(p,x,y+.016,z,.46*r,.46*r,.008,navy,6);
  }
  function stripe(p,x,y,z,count=6){
    box(p,x,y,z,.098*count,.107,.02,orange,0);
    for(let i=1;i<count;i+=1)box(p,x-.049*count+i*.098,y,z+.012,.052,.106,.012,navy,0).rotation.z=-.4;
  }
  // Wafer ring or flexible Vacuum Release tray. In close view, hide the front row to expose the section.
  const covers=group(src),frontDice=group(src),rearDice=group(src);
  let needle,net,markFeed;
  if(!gel){
    cyl(covers,0,.16,0,1.82,1.88,.31,steel,76);
    cyl(covers,0,.345,0,1.84,1.86,.112,navy,76);
    cyl(covers,0,.475,0,1.8,1.84,.155,ice,76);
    ring(covers,0,.632,0,1.74,.097,0xc6dbf8);
    ring(covers,0,.624,0,1.62,.034,0x6484ba);
    for(let a=0;a<12;a++){
      const x=Math.cos(a*Math.PI/6),z=Math.sin(a*Math.PI/6);
      screw(covers,1.736*x,.723,1.736*z,.044);
      if(!(a%3))box(covers,1.825*x,.65,1.825*z,.26,.11,.15,blue).rotation.y=Math.PI/2-a*Math.PI/6;
    }
    needle=group(src);
    cyl(needle,0,.015,0,.245,.28,.414,navy);
    cyl(needle,0,.31,0,.099,.19,.196,steel);
    cyl(needle,0,.547,0,.015,.035,.268,gold,18);
    // A stationary ejector cap supports the tape around the moving pin.
    cyl(src,0,.428,0,.212,.248,.094,navy);
    cyl(src,0,.532,0,.175,.211,.121,groundSteel);
    cyl(src,0,.623,0,.142,.172,.068,steel);
    ring(src,0,.658,0,.122,.017,navy);
    ring(src,0,.663,0,.055,.011,groundSteel);
    for(const side of [-1,1])front(src,.117*side,.537,.131,.024,.024,navy);
    markFeed=group(needle,0,.34,0);
  }else{
    box(covers,0,.22,0,3.46,.415,3.19,navy,.12);
    box(covers,0,.478,0,3.32,.18,3.13,steel);
    for(let s of [-1,1]){
      box(covers,1.6*s,.61,0,.156,.264,3.05,0x262337);
      box(covers,0,.61,1.44*s,3.14,.264,.16,0x262337);
      for(let v of [-1,1])screw(covers,s*1.594,.75,v*1.39,.055);
    }
    label(covers,0,.294,1.603,1.49,.197,'VR   /   GEL-PAK','#ffffff','#243655');
    // Split the plenum and mesh at the same section as the film. The tray
    // vacuum is plumbed to its own underside port, independent of the chuck.
    net=group(src);
    for(const frontHalf of [false,true]){
      const section=frontHalf?covers:net,z=frontHalf?.7325:-.6525;
      const span=frontHalf?1.265:1.505;
      for(let i=-9;i<=9;i++)
        box(section,i*.16,.624,z,.022,.088,span,steel,0);
      for(let i=frontHalf?1:-9;i<=(frontHalf?9:0);i++)
        box(section,0,.617,i*.15,2.96,.095,.022,steel,0);
      box(section,0,.352,z,3,.089,span,0x334e68);
      for(const sign of [-1,1])box(section,1.463*sign,.491,z,.071,.206,span,navy);
    }
    box(net,0,.489,-1.38,2.98,.227,.083,navy);
    cyl(net,0,.223,0,.139,.151,.194,groundSteel);
    cyl(net,0,.277,0,.155,.155,.048,blue);
    cyl(net,0,.378,0,.082,.082,.063,0x102132);
    ring(net,0,.411,0,.094,.017,bright);
    wire(cell,[[-.42,.278,2],[-.42,.108,1.846],[-.42,.135,.48],[1.8,.15,.02],[4.25,.18,1.31]],.046,bright);
    markFeed=group(net,0,.208,.136);
  }
  // Both tray types use a single deformable surface. In section the near
  // half disappears so the pin or the mesh is visible immediately below.
  const filmGeo=gel?new T.PlaneGeometry(3.14,2.84,72,72):new T.RingGeometry(0,1.655,64,56,0,Math.PI);
  filmGeo.rotateX(-Math.PI/2);
  const membrane=mesh(src,filmGeo,glass(gel?0x86c7fe:0x2388fa,.85),0,.686,0);
  if(!gel)mesh(covers,filmGeo,membrane.material,0,.686,0).rotation.y=Math.PI;
  const pos=filmGeo.attributes.position,deflection=new Float32Array(pos.count);
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i);
    deflection[i]=gel?-.116*Math.pow(Math.sin(x*Math.PI/.16)*Math.sin(z*Math.PI/.15),2)
      :.12*Math.max(0,1-(x*x+z*z)/.054)**2;
  }
  pin(markFeed,gel?'盘底抽气':'膜下顶针',-126,-12,gel?'gel':'pin','close');
  const dieW=cap?.48:.422,dieD=cap?.26:.401;
  function item(p,x,z,i=0,detail=false){
    const m=group(p,x,.69,z);
    if(cap){
      box(m,0,.09,0,.47,.18,.26,0xd59a5b,.026);
      for(const s of [-1,1])box(m,.183*s,.09,0,.115,.184,.264,ice,.02);
    }else{
      box(m,0,.036,0,dieW,.071,dieD,0x192e64,.011);
      const face=[0x5651bd,0x3463bf,0x446dd4,0x3d82d8,0x766cca,0x416ddf,0x486ccd];
      box(m,0,.074,0,.392,.015,.37,optic?0x101c43:face[(i+77)%7],.009);
      if(optic){
        cyl(m,0,.09,0,.129,.144,.033,0x0f576c,24);
        ring(m,0,.103,0,.114,.011,0x2dbfe0);
      }else{
        box(m,-.062,.084,0,.16,.006,.257,0x261e6d,0);
        box(m,.085,.083,-.027,.087,.008,.191,0x82cbfd,0);
      }
      if(detail) for(let j=0;j<6;j++)for(const s of [-1,1])
        box(m,-.138+j*.055,.089,s*.165,.034,.009,.029,gold,0);
    }
    return m;
  }
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
    if(!i&&!j)continue;
    if(gel?(Math.abs(i)>2||Math.abs(j)>2):(i*i+j*j>10))continue;
    const x=i*(gel?.565:cap?.52:.45),z=j*(gel?.473:cap?.368:.431);
    if(!gel&&cap&&Math.hypot(Math.abs(x)+dieW/2,Math.abs(z)+dieD/2)>1.62)continue;
    item(j>0?frontDice:rearDice,x,z,i+3*j);
  }
  const die=item(cell,0,0,1,true);
  const feedAnchor=group(src,-1.2,.694,.68);
  pin(feedAnchor,gel?'Gel-Pak VR 盘':'蓝膜盘',-88,-18,gel?'Gel-Pak':'蓝膜盘');
  // Board holder, contact pads, recognition fiducials and traces.
  box(dest,0,.146,0,3.18,.281,2.94,0x5c779d,.087);
  box(dest,0,.308,0,3.087,.095,2.84,navy);
  const skin=new T.MeshStandardMaterial({
    color:mirror?0xbbd5ed:flex?0xc77722:0x069d76,
    metalness:mirror?.46:.09,roughness:mirror?.13:.51
  });
  if(flex){
    // The die pad has backing. Only the two metrology sites span relief channels.
    box(dest,0,.494,0,.68,.276,2.69,0x94aec7,.018);
    for(const side of [-1,1]){
      box(dest,side*1.235,.494,0,.43,.276,2.69,0x94aec7,.018);
      box(dest,side*.68,.361,0,.68,.012,2.65,0x27354d,0);
      for(const x of [-.29,.29])box(dest,side*.68+x,.369,0,.024,.006,2.58,steel,0);
    }
  }else{
    box(dest,0,.431,0,2.91,.2,2.7,0x8cadd3);
    box(dest,0,.578,0,2.81,.108,2.58,mirror?0x607998:0x007955,.024);
  }
  box(dest,0,.646,0,.68,.028,2.53,skin,0);
  const gaugeBands=[];
  // Two separate meshes meet at the probe plane so the near half can be cut
  // away in close-up. Always start from the unloaded shape when scrubbing.
  function makeGaugeBand(side){
    const x=side*.68,z=side*.21,near=group(dest),parts=[];
    box(dest,side*1.2,.646,0,.36,.028,2.53,skin,0);
    function strip(p,z0,z1,y,h,color,rows){
      const geometry=new T.BoxGeometry(.68,h,z1-z0,32,1,rows);
      const mid=(z0+z1)*.5;
      mesh(p,geometry,color,x,y,mid);
      const pos=geometry.attributes.position,rest=new Float32Array(pos.count),weight=new Float32Array(pos.count);
      const blend=t=>Math.max(0,1-t*t)**2;
      for(let i=0;i<pos.count;i++){
        const u=pos.getX(i),v=pos.getZ(i)+mid-z;
        weight[i]=blend(u/.34)*blend(v/.57);
        const profile=flex?weight[i]:pos.getY(i)>0?blend(u/.122)*blend(v/.102):0;
        rest[i]=pos.getY(i)+side*.013*profile;
      }
      parts.push({geometry,pos,rest,weight});
    }
    strip(dest,-1.265,z,.646,.028,skin,28);
    strip(near,z,1.265,.646,.028,skin,28);
    const datum=group(dest,x,.66+side*.013,z+.005);
    if(flex){
      for(const v of [-.15,-.093,.093,.15])
        strip(v>0?near:dest,z+v-.011,z+v+.011,.662,.004,0xffca64,1);
      strip(dest,z-.001,z+.001,.646,.027,0xffcf6d,1);
      for(let j=-3;j<=3;j++)box(datum,j*.064,0,0,.041,.007,.006,sky,0);
    }else if(mirror){
      // Long specular streaks leave the two actual gauge points unobstructed.
      for(const v of [-.78,.77]){
        for(const shift of [0,.081])
          box(dest,x,.661,v+shift,.58,.002,shift?.016:.085,shift?white:0xddeeff,0).rotation.y=-.27;
      }
    }
    let last=-1;
    return (dip,section)=>{
      near.visible=!section;
      datum.visible=section&&dip>.014;
      if(last===dip)return;
      for(const {geometry,pos,rest,weight} of parts){
        for(let i=0;i<pos.count;i++)pos.setY(i,rest[i]-dip*weight[i]);
        pos.needsUpdate=true;
        geometry.computeVertexNormals();
        geometry.computeBoundingSphere();
      }
      last=dip;
    };
  }
  const fid=[],palletClamps=[];
  for(let s of [-1,1]){
    gaugeBands.push(makeGaugeBand(s));
    box(dest,s*1.5,.499,0,.13,.355,2.95,ice);
    for(const v of [-1,1]){
      screw(dest,s*1.495,.69,v*1.29,.048);
      cyl(dest,s*1.21,.663,v*1.084,.089,.09,.012,gold,20);
      cyl(dest,s*1.21,.672,v*1.084,.05,.05,.014,navy,20);
      // Low-profile edge clamps seat after the incoming pallet has stopped.
      // Keep both fiducials and the unsupported metrology strips unobstructed.
      const jaw=group(dest,s*1.499,.684,v*.857);
      cyl(dest,s*1.499,.678,v*.857,.069,.069,.131,steel,16);
      box(jaw,-s*.077,.038,0,.281,.067,.155,groundSteel,.018);
      box(jaw,-s*.168,-.009,0,.082,.03,.145,navy,.008);
      cyl(jaw,0,.088,0,.054,.054,.042,0x294456,6);
      palletClamps.push({jaw,s});
    }
    for(let i=0;i<8;i++){
      if(!flex||Math.abs(-.85+i*.24)<.27)box(dest,-.85+i*.24,.665,s*1.108,.134,.021,.208,gold,.006);
      box(dest,1.139*s,.665,-.73+i*.2,.213,.021,.099,gold,.006);
      const offset=-.385+i*.11;
      if(flex&&Math.abs(offset)>.30)continue;
      box(dest,offset,.671,.439*s,.07,.018,.114,gold,.004);
      box(dest,offset,.665,.632*s,.025,.009,.257,0x98e3aa,0);
      if(flex)continue;
      box(dest,.49*s,.671,offset,.12,.019,.065,gold,.004);
      if(Math.abs(offset-.21*s)>.115)box(dest,.759*s,.666,offset,.4,.009,.025,0x98e3aa,0);
      box(dest,-.595+i*.17,.666,.851*s,.025,.009,.26,0x98e3aa,0).rotation.y=(3.5-i)*s*.18;
    }
    fid.push(ring(dest,s*.95,.701,s*.713,.127,.024,sky));
    if(!flex)for(let j=-1;j<=1;j++){
      box(dest,s*.824,.718,-s*.71+j*.15,.243,.11,.104,ice);
      box(dest,s*.824,.729,-s*.71+j*.15,.131,.108,.109,navy);
    }
  }
  if(cap) for(const s of [-1,1])box(dest,s*.18,.677,0,.162,.028,.34,gold);
  else box(dest,0,.676,0,.675,.03,.626,gold);
  if(cfg.fault==='vision')box(dest,.95,.73,.713,.36,.12,.31,0x45476f);
  const crosshair=group(dest,0,.826,0);
  const aimColor=signal(0x00ecff);
  for(const x of cap?[-.18,.18]:[0]){
    ring(crosshair,x,0,0,cap?.102:.164,.009,aimColor);
    for(const side of [-1,1]){
      box(crosshair,x+side*(cap?.105:.18),0,0,.063,.012,.012,aimColor);
      box(crosshair,x,0,side*(cap?.105:.18),.012,.012,.063,aimColor);
    }
  }
  const epoxy=new T.MeshStandardMaterial({color:0xff9618,metalness:.09,roughness:.2});
  // The deposit begins as a dome on the pad. Clamp its top at the part's
  // underside and widen its footprint as the bond line is compressed.
  const dome=new T.SphereGeometry(1,36,20,0,2*Math.PI,0,Math.PI/2);
  const domePos=dome.attributes.position,initialDome=domePos.array.slice();
  const adhesive=Array.from({length:cap?2:1},()=>mesh(dest,dome,epoxy,0,.691,0));
  let flatten=0;
  function compressDome(factor){
    if(factor===flatten)return;
    flatten=factor;
    for(let j=0;j<domePos.count;j++)
      domePos.setY(j,Math.min(1,initialDome[3*j+1]*factor));
    domePos.needsUpdate=true;
    dome.computeVertexNormals();
    dome.computeBoundingSphere();
  }
  const filament=mesh(dest,new T.CylinderGeometry(.016,.036,1,20,1),epoxy,0,0,0);
  const star=window.makeGlueTrace?.(dest,cfg);
  const boardPin=group(dest,1.14,.69,.92);pin(boardPin,'PCB 电路板',53,-47,'carry');
  const {P,slots}=BondModel;
  const magenta=signal(0xff489c);
  // Two fixed Y rails, moving bridge and the common X carriage. All optical/tool
  // axes are defined by offsets from the spindle, not by the camera framing.
  for(const sign of [-1,1]){
    const x=sign*5.07;
    for(const z of [-3.69,2.72]){
      box(cell,x,1.81,z,.68,3.61,.67,0x4c6581,.08);
      box(cell,x,.33,z,.95,.62,.95,steel);
      for(const k of [-1,1])box(cell,x+k*.2,1.94,z+.341,.033,2.46,.03,0x263a51);
    }
    box(cell,x,3.65,-.35,.68,.52,7.36,steel);
    box(cell,x,3.96,-.35,.45,.12,7.34,navy);
    box(cell,x,4.04,-.35,.25,.052,7.34,ice);
    for(let j=0;j<10;j++)screw(cell,x,4.08,-3.56+j*.693);
  }
  const bridge=group(cell),head=group(bridge);
  for(const sign of [-1,1]){
    box(bridge,5.06*sign,4.18,-.9,.77,.28,1.11,deep);
    box(bridge,5.06*sign,4.5,-.9,.77,.52,1.06,ice);
    for(const v of [-1,1]){
      box(bridge,5.06*sign,4.135,-.9+v*.436,.635,.149,.297,navy,.026);
      box(bridge,5.06*sign,4.165,-.9+v*.585,.55,.119,.027,bright,.005);
      screw(bridge,5.099*sign,4.765,-.9+v*.337,.058);
    }
    box(bridge,5.051*sign,4.492,-.364,.553,.325,.047,steel,.02);
    for(const dx of [-.18,.18])front(bridge,5.051*sign+dx,4.49,-.331,.047,.029,navy);
  }
  box(bridge,0,4.44,-.92,9.74,.969,.64,0x4e677b);
  box(bridge,0,4.79,-.586,9.47,.096,.15,0xd7e6f5);
  box(bridge,0,4.12,-.586,9.47,.096,.15,ice);
  box(bridge,0,4.45,-.58,9.43,.31,.108,navy);
  for(let j=0;j<45;j++)box(bridge,-4.56+j*.205,4.44,-.508,.053,.166,.039,steel,0);
  // Horizontal drag chain. The return bend moves by half the carriage
  // displacement, preserving the length of both straight runs plus the arc.
  box(bridge,0,4.939,-.958,9.54,.046,.69,0x157f85,.012);
  box(bridge,-.64,5.017,-1.19,.245,.128,.22,steel,.018);
  box(head,.579,5.017,-.674,.419,.141,.526,navy,.031);
  function cableChain(){
    // Bake the two side plates, crossbar and pivot of each link into one
    // indexed mesh. Updating its vertices avoids a draw call per plate.
    const fixed=-.599,radius=.234,length=5.347,links=32,pitch=(length+Math.PI*radius)/links;
    const index=[],pos=[],normal=[],colors=[],cube=new T.BoxGeometry(1,1,1);
    const v=cube.attributes.position,n=cube.attributes.normal;
    function plate(x,y,z,w,h,d,color){
      const start=pos.length/3,col=new T.Color(color);
      for(let i=0;i<v.count;i++){
        pos.push(x+w*v.getX(i),y+h*v.getY(i),z+d*v.getZ(i));
        normal.push(n.getX(i),n.getY(i),n.getZ(i));
        colors.push(col.r,col.g,col.b);
      }
      for(const k of cube.index.array)index.push(k+start);
    }
    for(const side of [-1,1])plate(0,0,.078*side,pitch*.906,.122,.045,0x243951);
    plate(-.027,.035,0,.061,.045,.128,0x435673);
    plate(.059,.063,.078,.032,.01,.031,0xb3d4e8);
    for(const s of [-1,1])plate(0,0,s*.021,pitch*1.08,.033,.038,s<0?bright:orange);
    const geo=new T.BufferGeometry(),idx=[],palette=[],count=pos.length/3;
    const points=new T.BufferAttribute(new Float32Array(links*pos.length),3);
    const normals=new T.BufferAttribute(new Float32Array(links*pos.length),3);
    for(let j=0;j<links;j++){
      for(const k of index)idx.push(k+j*count);
      palette.push(...colors);
    }
    geo.setIndex(idx);
    geo.setAttribute('color',new T.Float32BufferAttribute(palette,3));
    geo.setAttribute('position',points);geo.setAttribute('normal',normals);
    const chain=mesh(bridge,geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.53}),0,5.028,-1.19);
    chain.frustumCulled=false;chain.castShadow=false;
    let previous;
    return x=>{
      if(x===previous)return;
      previous=x;
      const run=(length+x+.578-fixed)/2;
      for(let j=0;j<links;j++){
        const d=(j+.5)*pitch-run,a=Math.min(Math.PI,Math.max(0,d/radius));
        const c=Math.cos(a),s=Math.sin(a);
        const u=fixed+run+radius*s+Math.min(0,d)-Math.max(0,d-Math.PI*radius);
        const w=radius*(1-c);
        for(let k=0;k<count;k++){
          const i=k*3,o=j*count+k;
          points.setXYZ(o,u+c*pos[i]-s*pos[i+2],pos[i+1],w+s*pos[i]+c*pos[i+2]);
          normals.setXYZ(o,c*normal[i]-s*normal[i+2],normal[i+1],s*normal[i]+c*normal[i+2]);
        }
      }
      points.needsUpdate=normals.needsUpdate=true;
      geo.computeBoundingSphere();
    };
  }
  const moveChain=cableChain();
  pin(group(bridge,3.9,4.55,-.53),'XY 龙门',57,-35,'gantry');
  box(head,1.16,4.42,-.385,3.3,1.1,.32,0x1f4359,.05);
  box(head,1.16,3.57,-.313,3.22,1.44,.22,0xa9bfcf);
  box(head,1.08,4.82,-.179,3.02,.24,.17,0x127e89);
  label(head,1.09,4.82,-.08,1.58,.216,'Z   /   PR   /   DISP','#e3ffff','#13747e');
  for(const x of [-.162,2.489])for(const y of [4.119,4.79])
    box(head,x,y,-.492,.532,.228,.189,steel,.028);
  for(let j=0;j<4;j++){
    const x=[0,P.cam,P.disp,P.probe][j];
    const y=[4.432,4.33,4.345,3.906][j];
    cyl(head,x,y+.064,0,.074,.082,.136,groundSteel,8);
    cyl(head,x,y+.132,0,.068,.068,.055,navy);
    wire(head,[[x,y+.132,0],[x,4.964,.057],[x*.7+.181,5.131,-.264],[.413+.108*j,5.053,-.616]],.035,[bright,navy,orange,navy][j]);
  }
  // P&P spindle, coaxial theta motor and force pickup.
  cyl(head,0,3.564,0,.358,.358,1.79,0xd6e0e9);
  for(const y of [2.65,3.187,4.359])cyl(head,0,y,0,.37,.37,.146,navy);
  box(head,0,2.66,.263,.631,.552,.217,0x057967);
  for(let j=0;j<4;j++)front(head,-.217+j*.142,2.669,.38,.029,.038,j===0?led:gold);
  cyl(head,0,2.347,0,.312,.269,.334,steel);
  const shaft=cyl(head,0,2,0,.151,.151,1,groundSteel);
  const slide=group(head);
  box(slide,0,.731,-.199,.719,.194,.204,steel,.03);
  box(slide,0,.739,-.307,.588,.241,.066,0x13747e,.012);
  for(const s of [-1,1]){
    const x=s*.299;
    cyl(slide,x,1.586,-.207,.045,.045,1.562,groundSteel,16);
    box(head,x,2.691,-.182,.145,.567,.206,navy,.023);
    cyl(head,x,2.405,-.207,.071,.071,.056,steel,16);
    front(slide,x,.74,-.084,.039,.05,navy);
  }
  // Coiled vacuum line ends at the non-rotating union. The turns extend as
  // the Z slide travels, while the contact plane remains set by BondModel.
  const portX=-.332,portZ=.243;
  box(head,-.287,3.138,.182,.215,.115,.269,steel,.015);
  box(slide,-.296,.726,.037,.137,.092,.415,steel,.017);
  for(const [p,y] of [[head,3.058],[slide,.805]]){
    cyl(p,portX,y,portZ,.065,.065,.087,groundSteel,6);
    cyl(p,portX,y+(p===head?-.053:.053),portZ,.059,.059,.034,blue,16);
  }
  const coilPath=[];
  for(let i=0;i<=96;i++){
    const a=i*Math.PI/8,r=i&&i<96?.069:0;
    coilPath.push(new T.Vector3(Math.cos(a)*r,i/96,Math.sin(a)*r));
  }
  const coil=mesh(head,new T.TubeGeometry(new T.CatmullRomCurve3(coilPath),144,.019,7),0x08b5c6,portX,0,portZ);
  const chuck=group(head);
  cyl(chuck,0,.584,0,.188,.193,.17,navy);
  cyl(chuck,0,.495,0,.224,.224,.059,groundSteel);
  const pressureSeat=group(slide);
  cyl(pressureSeat,0,.661,0,.198,.205,.112,groundSteel);
  ring(pressureSeat,0,.613,0,.202,.012,steel);
  cyl(chuck,0,.563,0,.194,.194,.074,orange);
  const jaws=[];
  for(let j=0;j<3;j++){
    const a=j*Math.PI*2/3,seat=group(chuck);
    seat.rotation.y=a;
    const jaw=group(seat);
    const segment=new T.Shape();
    segment.absarc(0,0,.213,-.951,.951,false);
    segment.absarc(0,0,.163,.951,-.951,true);
    segment.closePath();
    const geo=new T.ExtrudeGeometry(segment,{depth:.101,bevelSize:.004,bevelThickness:.003,bevelSegments:1,curveSegments:12});
    geo.rotateX(-Math.PI/2);
    mesh(jaw,geo,0x415876,0,.362,0);
    cyl(jaw,.214,.414,0,.022,.022,.022,gold,8).rotation.z=Math.PI/2;
    jaws.push(jaw);
  }
  pin(chuck,'拾放头',-96,-42,'tip');
  const camera=group(head,P.cam,0,0);
  box(camera,0,3.973,0,.58,.77,.595,navy);
  box(camera,0,4.048,.307,.43,.089,.041,sky);
  cyl(camera,0,3.132,0,.209,.233,1.08,0x202736);
  for(const y of [2.667,2.927,3.459])cyl(camera,0,y,0,.258,.258,.085,steel);
  cyl(camera,0,2.447,0,.343,.35,.38,navy);
  cyl(camera,0,2.23,0,.33,.33,.055,sky);
  cyl(camera,0,2.2,0,.215,.215,.04,0x152348);
  pin(group(camera,0,2.2,0),'下视相机',14,-84,'down');
  const cone=mesh(camera,new T.CylinderGeometry(.124,.304,1,22,1,true),glass(0x22dbff,.28),0,1.45,0);
  const disp=group(head,P.disp,0,0),tube=group(disp);
  box(disp,0,3.69,-.284,.67,1.6,.16,0x8193ab);
  for(const side of [-1,1]){
    box(disp,side*.244,3.1,-.268,.066,2.321,.077,groundSteel,.012);
    box(tube,side*.244,1.628,-.236,.112,.398,.173,0x36485c,.033);
  }
  for(const h of [1.533,2.173]){
    cyl(tube,0,h,0,.293,.293,.107,0x36485c);
    box(tube,0,h,.265,.273,.108,.083,steel,.017);
    for(const s of [-1,1])front(tube,s*.087,h,.301,.026,.028,navy);
  }
  const depth=group(head,P.probe,0,0);
  box(depth,0,3.15,0,.405,1.528,.396,0x29859e);
  const touchProbe=group(depth);
  let probeRod,optics,incident,reflected,opticalState;
  if(contact){
    cyl(depth,0,2.308,0,.154,.098,.269,navy);
    cyl(depth,0,1.948,0,.052,.052,.472,steel);
    cyl(depth,0,1.757,0,.066,.059,.086,gold);
    cyl(depth,0,2.182,0,.105,.105,.048,ice);
    probeRod=cyl(touchProbe,0,0,0,.026,.026,1,steel);
    mesh(touchProbe,new T.SphereGeometry(.052,20,16),0xd9214e,0,.052,0);
    cyl(touchProbe,0,.13,0,.035,.029,.067,navy);
  }else{
    // Optical triangulation head, with separate transmit and receive windows.
    box(depth,.104,2.326,0,.537,.328,.421,navy);
    for(const x of [0,.224]){
      cyl(depth,x,2.118,0,.109,.095,.106,steel);
      cyl(depth,x,2.065,0,.078,.07,.021,x?sky:magenta);
      front(depth,x,2.309,.215,.042,.016,x?sky:magenta);
    }
    opticalState=front(depth,.29,2.414,.215,.023,.016,led);
    optics=group(depth);
    incident=cyl(optics,0,0,0,.01,.008,1,magenta,10);
    reflected=cyl(optics,.112,0,0,.016,.004,1,glass(mirror?0xff7040:0x53faff,.67),10);
    cyl(optics,0,.004,0,.033,.033,.008,magenta,16);
    ring(optics,0,.003,0,mirror?.098:.065,.009,mirror?alert:sky);
  }
  const socket=group(cell,P.rx,0,P.rz);
  // The pads park inside open bays. Pairs of movable fingers catch the
  // coloured tool shoulders, leaving the working faces off the floor.
  box(socket,1.53,.187,0,3.614,.36,.55,steel);
  box(socket,1.53,.365,0,3.592,.061,.531,navy,.012);
  for(const s of [-1,1]){
    box(socket,1.53,.515,.242*s,3.6,.321,.068,0x294b63,.01);
    box(socket,1.53,.653,.258*s,3.604,.032,.065,groundSteel,.008);
  }
  for(let i=0;i<=7;i++)
    box(socket,(i-.5)*P.gap,.533,0,.041,.324,.513,steel,.009);
  const hooks=[],ends=[],forks=[];
  function nozzle(p,type){
    const tool=group(p);
    cyl(tool,0,.412,0,.161,.161,.11,groundSteel);
    cyl(tool,0,.471,0,.103,.103,.013,0x284462);
    ring(tool,0,.468,0,.134,.009,steel);
    cyl(tool,0,.319,0,.177,.177,.066,type==='edge'?orange:type==='small'?0xe75794:blue);
    cyl(tool,0,.222,0,.121,.088,.163,steel);
    if(type==='edge'){
      box(tool,0,.137,0,.44,.065,.411,deep);
      for(const sign of [-1,1]){
        box(tool,sign*.184,.058,0,.058,.103,.396,navy,.006);
        box(tool,sign*.184,.005,0,.058,.011,.396,0x172138,.003);
      }
    }else if(type==='small'){
      cyl(tool,0,.073,0,.083,.065,.137,navy);
      ring(tool,0,.014,0,.066,.013,orange);
      cyl(tool,0,.003,0,.035,.035,.004,0x080d21);
    }else{
      cyl(tool,0,.108,0,.12,.153,.085,0x314768);
      box(tool,0,.039,0,.314,.074,.303,0x192338,.018);
      ring(tool,0,.007,0,.087,.007,steel);
      cyl(tool,0,.002,0,.06,.06,.004,0x050e1a);
    }
    return tool;
  }
  for(let i=0;i<7;i++){
    const p=group(socket,P.gap*i);
    cyl(p,0,.397,0,.19,.19,.012,0x102139);
    ring(p,0,.406,0,.179,.012,steel);
    for(const s of [-1,1]){
      const finger=group(p);
      box(finger,0,.713,s*.213,.29,.08,.173,groundSteel,.012);
      box(finger,0,.705,s*.291,.198,.068,.042,blue,.01);
      cyl(finger,0,.757,s*.238,.03,.03,.012,navy,6);
      forks.push({finger,s,i});
    }
    hooks.push(front(p,0,.565,.279,.034,.024,steel));
    label(p,0,.444,.279,.316,.143,'0'+(i+1),'#eef6fe','#26465e');
    if(i<6&&i%2===0){
      const type=['flat','edge','small'][i/2];
      ends.push({type,held:nozzle(chuck,type),parked:nozzle(group(p,0,.47,0),type)});
    }
  }
  pin(group(socket,1,.8,0),'七位工具库',-60,-38,'magazine');
  const hot=[];
  function spot(obj,title,x,y,term,valid){
    pin(obj,title,x,y,term,'close');hot.push([obj,valid]);
  }
  spot(group(chuck,0,.286,0),'换嘴夹头',-101,-57,'magazine',f=>f.s<5);
  spot(group(chuck,0,.025,0),BondModel.tips[cfg.tip],-116,-64,'tip',f=>f.s>=30&&f.s<35);
  // A metrology plate inside the common XY travel. Dots are measured in one camera field.
  const plate=group(cell,P.cx,0,P.cz),dots=[];
  box(plate,0,.299,0,1.952,.592,1.92,steel);
  box(plate,0,.638,0,1.758,.072,1.756,0xebfbff);
  for(let j=0;j<9;j++){
    const x=(j%3-1)*.56,z=(Math.floor(j/3)-1)*.56;
    cyl(plate,x,.681,z,.077,.077,.016,navy,20);
    dots.push(ring(plate,x,.696,z,.119,.015,led));
  }
  const check=group(plate,.364,.694,.235);
  for(let a of [0,Math.PI/2])box(check,0,0,0,.209,.017,.028,orange).rotation.y=a;
  spot(group(plate,-.563,.7,.56),'九点标定板',-122,27,'nine',f=>f.step===1);
  const forceCell=group(cell,P.fx,0,P.fz);
  box(forceCell,0,.244,0,.882,.466,.928,navy);
  cyl(forceCell,0,.548,0,.37,.394,.199,steel);
  const loadRing=ring(forceCell,0,.65,0,.341,.028,sky);
  cyl(forceCell,0,.694,0,.259,.267,.13,0xdadfe4);
  label(forceCell,0,.236,.471,.726,.219,'LOAD  /  N','#a8f9f6','#19324e');
  spot(group(forceCell,0,.654,.24),'基准测力台',-108,-24,'force',f=>f.step===2);
  // Lapped reference pad inside the probe travel. The stage model uses its top for Z=0.
  const datumBlock=group(cell,P.gx,0,P.gz);
  box(datumBlock,0,.264,0,.539,.508,.541,navy);
  cyl(datumBlock,0,.556,0,.221,.242,.092,steel);
  cyl(datumBlock,0,.63,0,.184,.184,.06,0xfef7ee);
  const zeroHalo=ring(datumBlock,0,.614,0,.198,.017,sky);
  label(datumBlock,0,.319,.272,.428,.155,'Z REF','#def5ff','#19324e');
  spot(group(datumBlock,0,.577,.159),'测高基准块',-102,18,contact?'接触式测高针':'光学测高传感器',f=>f.step===3&&f.s<16.24);
  spot(group(touchProbe),cfg.probe==='touch'?'测高针':'光学测高',118,-43,cfg.probe==='touch'?'touch':'optical',f=>f.step===3);
  if(flex)for(const side of [-1,1])
    spot(group(dest,side*.68,.504,side*.21),'悬空区剖面',side*89,41,contact?'touch':'optical',f=>f.step===3&&f.s>=16.5&&side===(f.s<18?-1:1));
  if(mirror&&!contact)spot(group(dest,-.68,.68,-.21),'镜面反光',-85,40,'optical',f=>f.step===3&&f.s>=16&&f.sample>.1&&f.s<18);
  spot(group(camera,0,2.2,0),'基板下视',-94,-31,'down',f=>f.step===4);
  spot(group(tube),'点胶针',-112,-55,'needle',f=>f.step===5&&f.s<28.88);
  spot(group(crosshair),cfg.pattern==='star'&&cfg.part==='die'?'复拍 · 胶路目标':'复拍 · 胶点目标',-122,-36,'offset',f=>f.s>=29.2&&f.s<30);
  spot(group(chuck,0,.041,0),'独立 Z 轴',-126,-62,'gantry',f=>f.step===8);
  const up=group(cell,P.ux,0,P.uz);
  box(up,0,.106,0,1.218,.201,1.182,steel,.071);
  for(const s of [-1,1])for(const v of [-1,1])screw(up,.473*s,.208,.457*v,.049);
  cyl(up,0,.417,0,.52,.583,.794,0x152130);
  for(const y of [.332,.678])ring(up,0,y,0,y<.5?.558:.534,.021,0x0b1726);
  wire(up,[[.503,.334,-.07],[.649,.284,-.06],[.863,.112,.111],[1.324,.094,.229]],.042,navy);
  cyl(up,0,.835,0,.505,.505,.091,steel);
  cyl(up,0,.897,0,.433,.433,.045,0x071020);
  cyl(up,0,.926,0,.192,.192,.026,0x41519f);
  const redLight=signal(0xff271f),lamp=ring(up,0,.954,0,.332,.044,redLight);
  const upLeds=[];
  ring(up,0,.931,0,.431,.022,groundSteel);
  ring(up,0,.942,0,.243,.02,0x202836);
  for(let i=0;i<20;i++){
    const a=i*Math.PI/10;
    upLeds.push(cyl(up,Math.cos(a)*.332,.988,Math.sin(a)*.332,.029,.034,.049,ice,10));
  }
  const redCone=mesh(up,new T.CylinderGeometry(.233,.339,.61,32,1,true),glass(0xff4d33,.123),0,1.31,0);
  spot(group(up,0,.946,.21),'上视镜头',128,12,'up',f=>f.step===7);
  pin(group(up,.093,.83,0),'上视相机',72,-65,'up');
  // Horizontal feed rails carrying a board pallet in from the right.
  for(const z of [-1.499,1.499]){
    box(cell,2.019,.187,P.bz+z,6.74,.336,.137,steel);
    box(cell,2.019,.381,P.bz+z,6.74,.077,.105,navy);
    box(cell,2.019,.304,P.bz+z+.077*Math.sign(z),6.74,.066,.033,groundSteel,.006);
    for(let i=0;i<9;i++)screw(cell,-1.145+i*.766,.43,P.bz+z);
  }
  // Infeed presence switch recessed next to the rail.
  box(cell,2.266,.294,P.bz-1.66,.597,.542,.189,navy,.035);
  box(cell,2.266,.47,P.bz-1.573,.353,.137,.052,steel,.013);
  const arrival=front(cell,2.266,.468,P.bz-1.544,.048,.024,sky);
  wire(cell,[[2.535,.285,P.bz-1.7],[2.846,.194,P.bz-1.827],[4.917,.188,P.bz-1.827]],.03,navy);
  label(dest,0,.213,1.479,1.299,.2,'CARRY  /  01','#ffffff','#294462');
  const waferYoke=group(cell,P.px,0,P.pz);
  box(cell,-4.446,.781,2,.338,1.524,.374,steel);
  box(cell,-3.644,1.47,2,1.82,.326,.552,steel);
  const beamBar=box(waferYoke,0,1.45,0,1,.226,.328,0x2e5267);
  cyl(waferYoke,0,1.471,0,.246,.283,.405,navy);
  ring(waferYoke,0,1.277,0,.214,.029,sky);
  const light=cyl(waferYoke,0,.963,0,.171,.239,.576,glass(0x6cefff,.3));
  const resin=cyl(tube,0,1.489,0,.242,.242,1,epoxy);
  const piston=cyl(tube,0,2.171,0,.248,.248,.094,0x235471);
  cyl(tube,0,1.565,0,.275,.275,1.58,glass(0xffdf88,.36));
  for(let i=0;i<10;i++)box(tube,-.056,1.039+i*.108,.267,i%2?.086:.153,.018,.018,0xfff6da,0);
  for(const y of [.815,2.28])cyl(tube,0,y,0,.304,.31,.136,ice);
  cyl(tube,0,.617,0,.223,.091,.27,groundSteel);
  cyl(tube,0,.432,0,.1,.1,.186,orange,8);
  for(const y of [.376,.467])ring(tube,0,y,0,.097,.012,deep);
  cyl(tube,0,.195,0,.032,.016,.39,groundSteel);
  cyl(tube,0,.318,0,.071,.047,.081,steel,8);
  cyl(tube,0,2.682,0,.113,.113,.742,groundSteel);
  cyl(disp,0,4.082,0,.174,.172,.537,navy);
  cyl(disp,0,3.817,0,.186,.186,.095,steel);
  box(disp,.142,4.099,.05,.293,.18,.177,steel);
  wire(disp,[[.209,4.099,.06],[.348,4.101,.08],[.33,4.493,.03],[0,4.418,0]],.033,orange);
  pin(tube,'点胶针',98,-42,'needle');
  // Side-mounted ionizer and air manifold. The ionizer is independent of the pickup circuit.
  const air=group(cell,3.73,0,2.62);
  box(air,0,.206,0,1.033,.3,2.98,steel);
  box(air,0,1.39,-.74,.91,2.32,.609,white,.09);
  const fan=group(air,.015,2.937,-.571);
  fan.rotation.x=-.085;fan.rotation.y=-.25;
  box(fan,0,0,0,1.266,1.266,.594,ice,.135);
  front(fan,0,0,.301,.556,.096,navy);
  const rotor=group(fan,0,0,.405);
  for(let j=0;j<6;j++){
    const a=group(rotor);a.rotation.z=j*Math.PI/3;
    const blade=box(a,.064,.283,0,.201,.407,.07,0x709bf5,.08);
    blade.rotation.z=-.46;
  }
  front(fan,0,0,.48,.148,.065,white);
  for(let r of [.248,.388,.539])ring(fan,0,0,.508,r,.014,0x9ebdd9).rotation.x=0;
  for(let j of [0,Math.PI/2])box(fan,0,0,.511,.021,1.093,.023,steel).rotation.z=j;
  const fanLamp=front(fan,.491,.494,.351,.058,.067,led);
  box(air,0,1.054,.51,1.027,1.501,.879,white,.1);
  box(air,0,1.499,.96,.85,.465,.05,navy);
  label(air,0,1.568,.993,.676,.143,'FLOW','#badefc','#192e4b');
  const bars=[];
  for(let i=0;i<10;i++)bars.push(box(air,(i-4.5)*.065,1.405,1,.043,.11,.02,sky));
  const dial=front(air,0,.841,.986,.303,.171,steel);
  front(air,0,.841,1.086,.257,.049,white);
  const arrow=group(air,0,.841,1.134);
  box(arrow,0,.092,0,.022,.216,.033,0xd83330);
  for(let i=0;i<10;i++){
    const a=group(air,0,.841,1.122);a.rotation.z=i*.43-1.94;
    box(a,0,.216,0,.012,.046,.023,navy,0);
  }
  const valve=group(air,0,2.092,.02);
  box(valve,0,0,0,.825,.459,.648,blue);
  box(valve,.145,0,.062,.464,.484,.688,navy);
  const valveLamp=front(valve,.13,0,.428,.078,.081,steel);
  for(let s of [-1,1]){
    cyl(valve,.321*s,-.318,0,.077,.082,.221,gold);
    wire(air,[[s*.321,1.86,0],[s*.519,1.71,.093],[s*.583,1.34,.33],[s*.467,1.099,.428]],.041,s>0?bright:deep);
  }
  wire(air,[[0,1.89,-.209],[.68,1.39,-.467],[.597,.427,-.552],[.389,.38,.324]],.051,0xff9d36);
  pin(fan,'离子风机',64,-66,'离子风机','air');
  pin(valve,'电磁阀',104,0,'电磁阀','air');
  pin(dial,'压力传感器',-112,6,'传感器','air');
  pin(bars[5],'流量控制器',-114,-34,'流量控制器','air');
  // A separate section model of the downstream heat cure.
  const cure=group(parent);
  box(cure,0,-.148,0,6.82,.698,3.98,white,.18);
  box(cure,0,.21,0,6.348,.191,3.626,navy);
  box(cure,0,.398,0,5.965,.218,3.18,steel);
  box(cure,0,.669,0,5.875,.338,2.521,0x09826a);
  const lines=(cap?[-1.25,1.25]:[0]).map(x=>{
    box(cure,x,.873,0,cap?.94:4.53,.082,2.237,gold);
    return box(cure,x,1.002,0,cap?.71:3.228,.201,2.108,orange);
  });
  box(cure,0,1.313,0,3.081,.435,2.077,cap?0xd98d59:navy);
  if(cap)for(const s of [-1,1])box(cure,1.253*s,1.313,0,.658,.455,2.081,ice);
  else{
    box(cure,0,1.537,0,2.93,.039,1.9,optic?0x165781:blue);
    for(const s of [-1,1])for(let i=0;i<10;i++)box(cure,i*.261-1.17,1.569,s*.811,.15,.041,.134,gold);
  }
  label(cure,0,-.143,2.006,3.19,.392,'热固化工位  /  截面示意');
  label(cure,0,.664,1.272,1.03,.254,'PCB','#ffffff','#067863');
  label(cure,0,1.315,1.052,1.12,.32,cap?'片式电容':'裸片','#ffffff','#182c4a');
  label(cure,cap?-1.25:0,1,1.064,.65,.186,'胶层','#622500','#ffc049');
  const heat=group(cure,0,1.785,0);
  for(let i=-2;i<=2;i++)wire(heat,[[i*.577,0,0],[i*.577+.09,.277,0],[i*.577-.09,.598,0],[i*.577,.84,0]],.038,orange);
  let lastRelease=-1;
  return (f,ms,view)=>{
    cell.visible=f.t<25;cure.visible=!cell.visible;
    if(cure.visible){
      heat.visible=f.cure<.99;
      heat.position.y=1.822+.165*Math.sin(5*f.t);
      for(const line of lines)line.material=kit.material(f.cure>.92?0xc56e30:orange);
      return;
    }
    feedAnchor.visible=view==='work';
    const section=view==='close'&&f.step===6;
    frontDice.visible=covers.visible=!section;
    if(gel)filmGeo.setDrawRange(0,section?72*38*6:filmGeo.index.count);
    membrane.material.opacity=section?.78:.9;
    if(needle)needle.position.y=f.release*.12;
    if(lastRelease!==f.release){
      for(let i=0;i<pos.count;i++)pos.setY(i,deflection[i]*f.release);
      pos.needsUpdate=true;
      filmGeo.computeVertexNormals();
      filmGeo.computeBoundingSphere();
      lastRelease=f.release;
    }
    die.position.set(f.x,f.bottom,f.z);die.rotation.y=f.angle;
    markFeed.visible=section;
    bridge.position.z=f.headZ;
    head.position.x=f.headX;
    moveChain(f.headX);
    dest.position.x=f.boardX;dest.position.y=f.stock;
    dest.visible=boardPin.visible=f.s>15;
    const unclamped=1-smooth(f.s,16.52,16.815);
    for(const {jaw,s} of palletClamps)jaw.rotation.z=-s*unclamped*.605;
    arrival.material=f.s>15&&Math.abs(f.boardX-2.266)<1.59?led:kit.material(0x4b6177);
    chuck.position.y=f.tipY;chuck.rotation.y=f.angle;
    slide.position.y=f.tipY;
    coil.position.y=f.tipY+.853;
    coil.scale.y=2.999-coil.position.y;
    pressureSeat.position.y=-.035*clamp01(Math.max(f.reference*.5,f.bondForce));
    const unlock=smooth(f.s,1.46,1.572)-smooth(f.s,3.307,3.435);
    for(const jaw of jaws)jaw.position.x=.044*unlock;
    const reach=f.tipY+.64;
    shaft.position.y=(reach+2.42)*.5;shaft.scale.y=Math.max(.012,2.42-reach);
    tube.position.y=1.407-(.56-f.stock)*f.filled;
    touchProbe.position.y=f.probeY;
    const site=f.s<18?0:1;
    const surface=f.s<16?.66:.66+f.stock+(site?.013:-.013);
    // Bend only after first contact, then recover as the ruby tip retracts.
    const dip=flex&&contact&&f.s>=16?Math.max(0,surface-f.probeY):0;
    gaugeBands.forEach((update,i)=>update(i===site?dip:0,
      flex&&i===site&&view==='close'&&f.step===3&&f.s>=16.5));
    if(contact){
      probeRod.scale.y=1.865-f.probeY-.052;
      probeRod.position.y=.052+probeRod.scale.y/2;
    }else{
      optics.visible=f.sample>.1;
      optics.position.y=surface;
      const gap=2.065-surface;
      incident.scale.y=gap;
      reflected.scale.y=Math.hypot(.224,gap);
      reflected.rotation.z=-Math.atan2(.224,gap);
      incident.position.y=reflected.position.y=gap*.5;
      opticalState.material=mirror&&f.s>=16&&optics.visible?alert:led;
    }
    for(const pair of ends){
      pair.held.visible=f.active===pair.type;pair.parked.visible=!pair.held.visible;
    }
    for(const {finger,s,i} of forks){
      const open=i===slots[f.old]?1-smooth(f.s,1.391,1.457):
        i===slots[cfg.tip]?smooth(f.s,3.436,3.518):0;
      finger.position.z=s*.098*open;
    }
    hooks.forEach((o,i)=>o.material=i===slots[f.active]?led:kit.material(steel));
    dots.forEach((o,i)=>{o.visible=i<f.count;o.material=i===8&&cfg.fault==='cal'?alert:led});
    check.visible=f.s>=9;
    loadRing.material=f.force>2.12?alert:f.force>.1?led:sky;
    zeroHalo.material=f.s>=15.43?led:sky;
    const illuminated=f.s>=36.92&&f.s<=38.18;
    redCone.visible=illuminated;
    lamp.material=illuminated?redLight:kit.material(0x852a29);
    for(const light of upLeds)light.material=illuminated?kit.material(0xffbeb3):kit.material(0xbd4034);
    waferYoke.position.x=-2.971+2.551*f.pickupCam;light.visible=f.pickupCam>.96;
    beamBar.scale.x=3.101+waferYoke.position.x;beamBar.position.x=-beamBar.scale.x/2;
    for(const [obj,valid] of hot)obj.visible=valid(f);
    crosshair.visible=f.s>=29.2&&f.s<30;
    star?.(f);
    const discharge=f.star?f.trace.strokes.reduce((a,v)=>a+v,0)*(cfg.fault==='glue'?.07:.25):f.glue+(cap?f.glue2:0);
    resin.scale.y=1.233-.053*discharge;
    resin.position.y=.83+resin.scale.y/2;
    piston.position.y=.877+resin.scale.y;
    filament.visible=false;
    adhesive.forEach((d,i)=>{
      d.position.x=(cap?i*.36-.18:0)+f.shift;
      const amount=i?f.glue2:f.glue;
      d.visible=!f.star&&amount>.001;
      if(f.star)return;
      const radius=cap?.089:.152,height=cap?.079:.116;
      const gap=f.s<40?height:Math.max(.001,f.bottom-f.stock-.691);
      const top=Math.min(height*amount,gap);
      // A clipped half-ellipsoid gives the part a flat wetted contact area
      // and a rounded edge. Correct its radius to conserve deposited volume.
      const factor=Math.max(1,height*amount/gap);
      compressDome(factor);
      const spread=radius*amount*Math.sqrt(2*factor/(3-1/(factor*factor)));
      d.scale.set(spread,top,spread);
      // Extrude from the needle, wet the pad, then neck down before the
      // second dot begins. A failed dose also reduces the strand diameter.
      const t0=i?27.59:26.52,t1=i?28.075:27.084;
      if(f.s<=t0||f.s>=t1+.089)return;
      const neck=1-smooth(f.s,t1,t1+.089);
      const y=tube.position.y-f.stock;
      const length=(y-.691-top*.904)*smooth(f.s,t0,t0+.089);
      const width=neck*(cfg.fault==='glue'?.42:1)*(cap?.76:1);
      filament.position.set(d.position.x,y-length/2,0);
      filament.scale.set(width,length,width);
      filament.visible=length>.0001&&width>.001;
    });
    fid.forEach((a,i)=>{a.visible=(f.s>=(i?23:20.69)&&f.s<25&&(!i||cfg.fault!=='vision'))});
    cone.visible=f.scan>.03;cone.material.opacity=.22*f.scan;
    cone.scale.y=1.513-(f.s>20?f.stock:0);cone.position.y=2.205-cone.scale.y/2;
    if(cfg.fan)rotor.rotation.z=-ms*.004;
    fanLamp.material=cfg.fan?led:alert;
    valveLamp.material=f.open?led:kit.material(steel);
    arrow.rotation.z=1.95-f.pressure*.039;
    bars.forEach((bar,i)=>bar.material=i<cfg.flow/10?sky:kit.material(steel));
  };
}
