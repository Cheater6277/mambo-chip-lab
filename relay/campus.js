/* A five-stop, reversible miniature production line. The PCB transport deck is
 * a map metaphor. The detailed work cells are opened separately by the UI. */
(function () {
  'use strict';
  window.buildCampus = function buildCampus(parent, kit) {
    const T = window.THREE, V = T.Vector3, pi = Math.PI;
    const {box, group, mesh, cyl, ring, wire} = kit;
    const snow=0xf6fbff, porcelain=0xe9f3ff, pale=0xadc5e1, ink=0x142947, slate=0x486381,
      aluminum=0x839eba, brass=0xe6962e, gold=0xffbc30, amber=0xff781a, mint=0x19ebc1,
      jade=0x008361, pcb=0x0a9079, silicon=0x344aca, cyan=0x43def4, electric=0x215ee7;
    const colors=[0x2372ed,0x00a884,0xf08a19,0x8352df,0xec5082];
    const clamp=u=>Math.max(0,Math.min(1,u));
    const smooth=(x,a,b)=>{const s=clamp((x-a)/(b-a));return s*s*(3-2*s)};
    const disk=(p,x,y,z,r,h,c,n=32)=>cyl(p,x,y,z,r,r,h,c,n);
    const face=(p,x,y,z,r,h,c,n=32)=>{
      const o=disk(p,x,y,z,r,h,c,n);o.rotation.x=pi/2;return o;
    };
    const orb=(p,x,y,z,r,c)=>mesh(p,new T.SphereGeometry(r,16,12),c,x,y,z);
    const glow=color=>new T.MeshBasicMaterial({color});
    const aqua=glow(0x35ffdf),sunny=glow(0xffe276),lit=glow(0xf9ffff),pulse=glow(0x4fcaff);
    const wood=0xc37d20,night=0x182f4b;
    const system=group(parent);
    const sites=[], anchors=[], centers=[], actors=[], teams=[], cells=[], runners=[], beacons=[], monitors=[];
    const mergedMaterial=new T.MeshStandardMaterial({vertexColors:true,metalness:.115,roughness:.36});
    // Flatten nonmoving, opaque geometry in each rigid assembly. This keeps
    // the tiny etched tracks, pads, solder joints and side vents inexpensive.
    function bake(g){
      g.updateWorldMatrix(true,true);
      const inv=g.matrixWorld.clone().invert();
      const parts=[],pos=[],norm=[],rgb=[],idx=[];
      g.traverse(o=>{
        if(o.isMesh && o.material.isMeshStandardMaterial && !o.material.transparent &&
           !o.material.map && o.material!==mergedMaterial)parts.push(o);
      });
      if(parts.length<2)return g;
      for(const o of parts){
        const geom=o.geometry.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld));
        const a=geom.attributes.position, n=geom.attributes.normal, c=o.material.color, offset=pos.length/3;
        for(let i=0;i<a.count;i++){
          pos.push(a.getX(i),a.getY(i),a.getZ(i));
          norm.push(n.getX(i),n.getY(i),n.getZ(i));
          rgb.push(c.r,c.g,c.b);
        }
        if(geom.index)for(let i=0;i<geom.index.count;i++)idx.push(offset+geom.index.getX(i));
        else for(let i=0;i<a.count;i++)idx.push(offset+i);
        geom.dispose();o.parent.remove(o);
      }
      const b=new T.BufferGeometry();
      for(const [key,arr] of [['position',pos],['normal',norm],['color',rgb]])
        b.setAttribute(key,new T.BufferAttribute(new Float32Array(arr),3));
      b.setIndex(idx);
      mesh(g,b,mergedMaterial,0,0,0);
      return g;
    }
    // Rounded, horizontally extruded ceramic panels with an inset bevel.
    function panel(p,x,y,z,w,d,h,r,c){
      const a=w/2,b=d/2, bevel=Math.min(.04,h*.24,r*.24);
      const s=new T.Shape();
      s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.absarc(a-r,-b+r,r,-pi/2,0,false);
      s.lineTo(a,b-r);s.absarc(a-r,b-r,r,0,pi/2,false);
      s.lineTo(-a+r,b);s.absarc(-a+r,b-r,r,pi/2,pi,false);
      s.lineTo(-a,-b+r);s.absarc(-a+r,-b+r,r,pi,pi*1.5,false);s.closePath();
      const geo=new T.ExtrudeGeometry(s,{depth:h-2*bevel,bevelEnabled:true,bevelSize:bevel,
        bevelThickness:bevel,bevelSegments:2,curveSegments:4});
      geo.rotateX(-pi/2);
      return mesh(p,geo,c,x,y-h/2+bevel,z);
    }
    function stripe(p,from,to,y,width,height,c){
      const dx=to[0]-from[0],dz=to[1]-from[1];
      const b=box(p,(from[0]+to[0])/2,y,(from[1]+to[1])/2,Math.hypot(dx,dz)+.008,height,width,c,0);
      b.rotation.y=-Math.atan2(dz,dx);
      return b;
    }
    function trace(p,coords,y,width,c){
      for(let i=1;i<coords.length;i++)stripe(p,coords[i-1],coords[i],y,width,.016,c);
    }
    // A chamfered PCB panel, alignment bores, edge fingers and fan-out traces.
    const board=group(system);
    panel(board,0,-.655,.08,16.67,10.92,.26,1.18,aluminum);
    panel(board,0,-.536,.08,16.87,11.04,.125,1.24,0x4771bd);
    panel(board,0,-.427,.08,16.94,11.09,.225,1.27,porcelain);
    panel(board,0,-.319,.08,16.58,10.75,.063,1.08,0xbed9ef);
    for(const sx of [-1,1]){
      for(const [x,z] of [[7.59,-4.74],[7.53,4.76]]){
        disk(board,sx*x,-.276,z,.264,.042,brass);
        disk(board,sx*x,-.247,z,.174,.029,slate);
        disk(board,sx*x,-.23,z,.125,.026,ink);
      }
      for(let j=0;j<6;j++){
        const x=sx*(5.9+.196*j);
        box(board,x,-.273,5.15,.124,.027,.51,gold,.01);
        box(board,x,-.411,5.623,.124,.108,.015,brass,0);
      }
    }
    // Copper rushes and display vias fill the corner by the final tester.
    for(let i=0;i<5;i++){
      const x=-7.93+i*.25,z=3.88-i*.24;
      trace(board,[[-7.23+i*.25,-.45],[x,.25],[x,z],[-7.22+i*.25,z+.71]],-.26,.064,i%2?0x7da1c8:0xcc8a3d);
      disk(board,-7.22+i*.25,-.251,z+.71,.11,.03,gold);
      disk(board,-7.22+i*.25,-.224,z+.71,.054,.032,slate);
    }
    for(const sx of [-1,1])for(let i=0;i<3;i++){
      const f=.425+i*.18;
      trace(board,[[sx*.26,.09],[sx*1.02,.09],[sx*(.98+f),f+.05],[sx*(1.32+f),f+.05],[sx*(2.12+f),f+.85]],-.253,.045,i===1?brass:0x83abc9);
    }
    bake(board);
    const backZ=-3.3,nearZ=2.91,backLane=-1.48,nearLane=4.73;
    const locs=[[-5.31,backZ],[0,backZ],[5.31,backZ],[2.82,nearZ],[-2.82,nearZ]];
    const gateX=[-5.24,0,5.24,2.82,-2.82],rad=1.11,bend=6.58;
    // Continuous center line with two tangent 90-degree corners.
    const start=-7.55,farX=bend+rad,topLength=bend-start,bow=pi*rad/2,straight=nearLane-backLane-2*rad;
    const bottomStart=topLength+bow*2+straight;
    const length=bottomStart+bend+5.35;
    function sample(s,offset=0){
      if(s<topLength)return [start+s,backLane+offset,0];
      s-=topLength;
      if(s<bow){const a=s/rad;return [bend+Math.sin(a)*(rad-offset),backLane+rad-Math.cos(a)*(rad-offset),a]}
      s-=bow;
      if(s<straight)return [farX-offset,backLane+rad+s,pi/2];
      s-=straight;
      if(s<bow){const a=pi/2+s/rad;return [bend+Math.sin(a)*(rad-offset),nearLane-rad-Math.cos(a)*(rad-offset),a]}
      return [bend-(s-bow),nearLane-offset,pi];
    }
    const docks=gateX.map((x,i)=>i<3?x-start:bottomStart+bend-x);
    const road=group(system);
    // One watertight U-shaped strip per layer avoids a chain of overlapping
    // tiles. The carrier and copper rails use the same arc-length sampler.
    const stations=[0,topLength];
    for(let i=1;i<=16;i++)stations.push(topLength+bow*i/16);
    stations.push(topLength+bow+straight);
    for(let i=1;i<=16;i++)stations.push(topLength+bow+straight+bow*i/16);
    stations.push(length);
    function rail(offset,width,y,h,color){
      const shape=new T.Shape(),left=stations.map(d=>sample(d,offset-width/2));
      const right=stations.map(d=>sample(d,offset+width/2)).reverse();
      left.concat(right).forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));
      shape.closePath();
      const geo=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false}).rotateX(-pi/2);
      mesh(road,geo,color,0,y-h,0);
    }
    rail(0,1.125,-.013,.26,slate);rail(0,1.087,.057,.082,porcelain);
    rail(0,.912,.082,.071,0x254569);
    for(const s of [-1,1]){
      rail(.458*s,.108,.122,.112,brass);rail(.462*s,.071,.144,.042,gold);
      rail(.322*s,.029,.097,.021,0x78b9d1);
    }
    for(let d=.22;d<length-.1;d+=.263){
      const [x,z,a]=sample(d);
      box(road,x,.093,z,.099,.011,.604,0x355c82,0).rotation.y=-a;
    }
    for(let d=.65;d<length-.2;d+=.905){
      if(docks.some(s=>Math.abs(d-s)<.69))continue;
      const [x,z,a]=sample(d),arrow=group(road,x,.121,z);
      arrow.rotation.y=-a;
      for(const s of [-1,1])box(arrow,0,0,s*.101,.29,.032,.07,0x6bdee4,0).rotation.y=.77*s;
    }
    bake(road);
    for(let j=0;j<14;j++){
      const dot=group(system);
      for(const s of [-1,1])box(dot,0,0,s*.323,.27,.028,.051,aqua,0);
      runners.push(dot);
    }
    // Substrate, bare die and the changing workpiece on the transfer pallet.
    function substrate(p,w,d,y,pads=7){
      box(p,0,y,0,w,.131,d,jade,.045);
      box(p,0,y+.071,0,w-.03,.028,d-.03,pcb,.021);
      for(const side of [-1,1]){
        for(let i=1;i<=pads;i++){
          const x=(i/(pads+1)-.5)*w;
          box(p,x,y+.094,side*(d/2-.128),.102,.025,.181,gold,.009);
          if(i%2)box(p,x,y+.088,side*(d/2-.312),.033,.02,.25,0x78c076,0);
        }
        for(const z of [-.26,0,.26]){
          box(p,side*w*.388,y+.094,z,.175,.025,.116,gold,.008);
          box(p,side*w*.301,y+.09,z,.24,.018,.037,0x82d7a2,0);
        }
      }
    }
    function chip(p,x,y,z,w,d,h){
      const die=group(p,x,y,z);
      box(die,0,h*.5,0,w,h,d,ink,.025);
      box(die,0,h+.006,0,w*.96,.017,d*.96,0x4346bd,.01);
      for(let i=0;i<3;i++){
        box(die,(-.302+i*.302)*w,h+.021,-d*.06,w*.24,.018,d*.56,i===0?0x88e2fc:0x6386ff,0);
        for(let s of [-1,1])box(die,(-.302+i*.302)*w,h+.024,s*d*.391,.118*w,.023,.114*d,gold,0);
      }
      return die;
    }
    const sled=group(system),tray=group(sled);
    panel(tray,0,.084,0,1.19,.884,.137,.105,snow);
    panel(tray,0,.161,0,1.094,.789,.057,.08,ink);
    for(let s of [-1,1]){
      box(tray,.56*s,.132,0,.117,.237,.423,amber,.04);
      box(tray,0,.103,.456*s,.607,.109,.035,0xff9a21,.02);
    }
    bake(tray);
    const card=group(sled),part=group(sled),loop=group(sled),cap=group(sled);
    box(card,0,.221,0,.968,.074,.712,pcb,.02);
    for(let i=-2;i<=2;i++)for(let s of [-1,1])box(card,.15*i,.266,s*.291,.087,.025,.102,gold,0);
    chip(part,0,0,0,.478,.381,.126);
    for(const s of [1,-1])for(const z of [-.104,.104]){
      wire(loop,[[s*.135,.406,z],[s*.234,.507,z],[s*.337,.49,z],[s*.406,.264,z]],.018,gold);
    }
    box(cap,0,.398,0,.826,.293,.519,0x242c48,.132);
    bake(card);bake(part);bake(loop);
    const badge=group(sled,0,.68,0);
    const v1=box(badge,-.068,.014,0,.075,.203,.074,aqua);v1.rotation.z=.78;
    const v2=box(badge,.084,.064,0,.075,.331,.074,aqua);v2.rotation.z=-.71;
    // Independent housings share a single load port and crew interface.
    function island(i,x,z){
      const s=group(system,x,0,z),fixed=group(s);
      s.name='workshop-'+i;
      const c=colors[i],width=i<3?4.84:5.02;
      panel(fixed,0,-.152,0,width,2.88,.23,.32,0x647d9c);
      panel(fixed,0,-.007,0,width+.025,2.932,.128,.342,c);
      panel(fixed,0,.096,0,width-.014,2.88,.134,.32,snow);
      panel(fixed,0,.169,0,width-.242,2.636,.026,.24,0xe1eefb);
      for(const a of [-1,1]){
        box(fixed,a*1.981,.026,1.45,.475,.123,.055,ink,.018);
        for(let k=-1;k<=1;k++)box(fixed,a*1.981+k*.127,.026,1.48,.063,.069,.029,pale,.005);
      }
      for(let k=0;k<=2;k++){
        box(fixed,.92+.36*k,.198,1.153,.177,.021,.17,aluminum,0).rotation.y=pi*.25;
      }
      const machine=group(s,.699,.183,-.057);
      const seat=group(fixed,-1.43,.182,-.102);
      disk(seat,0,.021,0,.742,.049,0x8caacf);
      ring(seat,0,.058,0,.678,.052,c);
      disk(seat,0,.067,0,.627,.069,snow);
      const team=window.makeCrew(s,i);
      team.root.position.set(-1.426,.284,-.182);
      team.root.scale.setScalar(1.12);team.root.rotation.y=.26;
      actors.push(team.root);teams.push(team);
      const desk=group(fixed,-1.208,.187,.628);desk.rotation.y=.28;
      box(desk,0,.203,0,.857,.393,.441,slate,.085);
      box(desk,0,.436,0,1.077,.185,.557,snow,.073);
      box(desk,0,.441,.27,.797,.079,.024,c,.012);
      const pad=group(desk,0,.567,0);pad.rotation.x=-.23;
      box(pad,-.136,0,0,.569,.096,.406,ink,.043);
      box(pad,-.136,.059,0,.469,.023,.311,0x79d7ef,.02);
      disk(pad,.323,.044,0,.132,.106,c,18);
      const active=group(s);
      face(active,-1.126,.619,.919,.049,.036,aqua,12);
      const signal=group(s,1.98,.19,-.917);
      disk(signal,0,.532,0,.056,1.031,slate,12);
      disk(signal,0,1.055,0,.122,.095,ink,16);
      disk(signal,0,1.179,0,.104,.156,c,16);
      disk(signal,0,1.35,0,.104,.16,amber,16);
      disk(signal,0,1.523,0,.105,.175,mint,16);
      disk(signal,0,1.634,0,.105,.048,slate,16);
      const light=disk(signal,0,1.523,0,.112,.186,aqua,16);
      bake(signal);
      const floor=group(active,0,0,0);
      box(floor,0,.038,1.48,2.55,.065,.027,aqua,.014);
      for(let a of [-1,1]){
        box(floor,a*(width*.5+.023),.006,0,.047,.069,1.97,aqua,.023);
      }
      const dock=group(s,gateX[i]-x,.134,1.82);
      box(dock,0,0,0,1.307,.032,.803,0x51719a,.009);
      for(let a of [-1,1])box(dock,0,.024,.398*a,1.307,.047,.095,c,.013);
      bake(dock);
      const lamp=ring(active,-1.43,.232,-.102,.721,.043,aqua);
      sites.push(s);beacons.push({light,active,lamp});
      const y=i<3?3.264:-.412;
      anchors.push(group(s,0,y,i<3?-.046:2.17));
      centers.push(new V(x,1.13,z));
      bake(fixed);
      cells.push([dicing,attach,bond,encap,probe][i](machine,c));
    }
    // Station 1. The spindle axis is horizontal. The chuck rotates a quarter
    // turn only after the blade is clear of the wafer.
    function dicing(p,c){
      const base=group(p),table=group(p),head=group(p),blade=group(head);
      disk(base,0,.115,0,1.206,.199,slate,56);
      ring(base,0,.202,0,1.125,.089,c);
      disk(table,0,.276,0,1.159,.119,snow,56);
      disk(table,0,.358,0,1.05,.084,electric,56);
      ring(table,0,.413,0,1.045,.067,aluminum);
      for(let j=0;j<8;j++){
        const a=j*pi/4;disk(table,Math.cos(a)*1.06,.474,Math.sin(a)*1.06,.048,.028,ink,10);
      }
      const rainbow=[0x655be3,0x5669e9,0x4e96f3,0x80ddfb,0xd38ff9,0x9d7bf1];
      for(let x=-4;x<4;x++)for(let z=-4;z<4;z++){
        const u=(x+.5)*.227,v=(z+.5)*.227;
        if(Math.hypot(u,v)>.894)continue;
        box(table,u,.42,v,.21,.056,.208,rainbow[(x+z+12)%6],.004);
      }
      for(let s of [-1,1]){
        box(base,s*1.1,.883,-.876,.304,1.731,.422,snow,.093);
        box(base,s*1.1,1.179,-.651,.17,.789,.07,c,.028);
      }
      box(base,0,1.811,-.892,2.683,.493,.546,c,.127);
      box(base,0,1.812,-.608,2.415,.24,.044,ink,.023);
      box(base,0,1.813,-.576,2.294,.077,.039,pale,.009);
      const slide=box(p,0,0,-.491,.57,1,.273,aluminum,.04);
      box(head,0,.18,-.366,.755,.782,.601,snow,.132);
      face(head,0,0,-.374,.355,.768,slate);
      // Partial safety cover above the disc leaves the lower cutting edge visible.
      const shape=new T.Shape();
      shape.absarc(0,0,.596,.01,pi-.01,false);shape.absarc(0,0,.438,pi-.01,.01,true);shape.closePath();
      const cover=mesh(head,new T.ExtrudeGeometry(shape,{depth:.401,curveSegments:18,bevelSize:.021,bevelThickness:.025,bevelSegments:1}),c,0,0,-.204);
      face(blade,0,0,0,.493,.089,aluminum,48);
      face(blade,0,0,.044,.448,.057,0xc3dbea,48);
      face(blade,0,0,.082,.296,.074,slate,40);
      face(blade,0,0,.138,.17,.114,amber);
      face(blade,0,0,.21,.092,.068,ink,6);
      for(let k=0;k<8;k++)face(blade,.365*Math.sin(k*pi/4),.365*Math.cos(k*pi/4),.08,.033,.024,ink,10);
      const spray=group(head);
      for(let s of [-1,1]){
        const nozzle=cyl(head,.488*s,-.088,.048,.082,.05,.272,gold,16);
        nozzle.rotation.z=-s*.54;
        const line=cyl(spray,.326*s,-.326,.046,.021,.042,.353,pulse,10);
        line.rotation.z=-s*.66;
      }
      bake(base);bake(table);bake(blade);bake(head);
      const kerfs=[0,1].map((v,i)=>box(table,0,.456,0,1,.025,.041,aqua,0));
      kerfs[1].rotation.y=-pi/2;
      return u=>{
        const d=smooth(u,.15,.45),q=smooth(u,.64,.903);
        const cut=smooth(u,.017,.152)-smooth(u,.444,.532)+smooth(u,.581,.649)-smooth(u,.9,.994);
        table.rotation.y=pi*.5*smooth(u,.49,.612);
        head.position.set(-.979+1.958*(d-q),1.329-.403*cut,0);
        blade.rotation.z=-u*119;spray.visible=cut>.84;
        slide.position.x=head.position.x;slide.position.y=(head.position.y+1.814)/2;
        slide.scale.y=1.814-head.position.y;
        kerfs[0].visible=d>.005;kerfs[0].position.x=.913*(d-1);kerfs[0].scale.x=d*1.826;
        kerfs[1].visible=q>.005;kerfs[1].position.z=.913*(1-q);kerfs[1].scale.x=q*1.826;
      };
    }
    // Station 2. A vacuum collet traverses the pick nest and board. Glue is
    // already dispensed, leaving one visual idea for this stop of the tour.
    function attach(p,c){
      const fixed=group(p),tool=group(p),part=group(p),carriage=group(p);
      panel(fixed,0,.128,.023,2.677,1.996,.25,.17,slate);
      panel(fixed,0,.269,.031,2.567,1.893,.126,.172,porcelain);
      box(fixed,-.755,.374,.12,.871,.098,1.377,night,.054);
      for(const z of [-.5,.74])chip(fixed,-.755,.419,z,.464,.413,.094);
      const card=group(fixed,.479,.336,.127);
      substrate(card,1.438,1.602,.075,5);
      box(card,0,.166,0,.609,.043,.552,gold,.01);
      const glue=orb(p,.479,.52,.127,.153,amber);
      for(const s of [-1,1]){
        box(fixed,s*1.12,1.113,-.841,.339,1.732,.333,snow,.052);
        box(fixed,s*1.12,1.077,-.666,.168,1.187,.057,c,.027);
      }
      box(fixed,0,2.02,-.815,2.648,.472,.45,c,.098);
      box(fixed,0,2.015,-.563,2.395,.186,.076,slate,.021);
      box(fixed,0,2.014,-.514,2.282,.093,.055,snow,.021);
      box(carriage,0,2.024,-.283,.742,.305,1.318,snow,.073);
      box(carriage,0,1.875,.125,.816,.844,.69,c,.129);
      box(carriage,0,1.752,.462,.561,.273,.055,night,.036);
      face(carriage,-.13,1.763,.501,.064,.038,aqua,12);
      box(carriage,.082,1.763,.501,.17,.043,.038,snow,0);
      wire(carriage,[[-.207,2.112,-.645],[-.45,2.512,-.329],[-.329,2.447,.106],[-.218,2.214,.164]],.061,ink);
      disk(carriage,0,1.446,.127,.268,.203,slate);
      const ram=disk(p,0,0,.127,.145,1,aluminum);
      disk(tool,0,.369,0,.19,.152,ink);
      disk(tool,0,.287,0,.191,.063,gold);
      cyl(tool,0,.198,0,.135,.074,.145,aluminum);
      box(tool,0,.068,0,.309,.131,.289,ink,.022);
      chip(part,0,0,0,.464,.413,.094);
      bake(fixed);bake(tool);bake(part);bake(carriage);
      return u=>{
        const lift=smooth(u,.197,.349),move=smooth(u,.358,.628),down=smooth(u,.632,.809);
        const back=smooth(u,.88,1),x=-.755+1.234*move;
        const y=.42+.433*lift-.308*down;
        const tip=y+.13+.411*(1-smooth(u,.015,.181))+.365*back;
        carriage.position.x=tool.position.x=ram.position.x=x;
        tool.position.set(x,tip,.127);part.position.set(x,y,.127);
        ram.position.y=(tip+.399+1.458)/2;ram.scale.y=1.458-tip-.399;
        glue.scale.set(1+.78*down,.714-.5*down,1+.78*down);
      };
    }
    function pcbMount(fixed){
      panel(fixed,0,.111,.031,2.676,1.976,.217,.181,slate);
      panel(fixed,0,.211,.04,2.576,1.856,.147,.138,porcelain);
      substrate(fixed,2.348,1.588,.337);
      box(fixed,0,.469,0,1.163,.094,.909,brass,.048);
      chip(fixed,0,.514,0,1.038,.79,.167);
    }
    const trajectory=(side,z)=>[[side*.39,.721,z],[side*.591,1.156,z],[side*.84,1.047,z],[side*.925,.447,z]];
    function leads(p,exclude=false){
      for(const s of [-1,1])for(const z of [-.261,0,.261]){
        if(exclude&&s===1&&z===.261)continue;
        wire(p,trajectory(s,z),.035,gold);
        orb(p,s*.39,.709,z,.068,gold);
      }
    }
    // Station 3. Pay out the wire along a true curve between the two pads.
    function bond(p,c){
      const fixed=group(p),head=group(p),tool=group(p),reel=group(head,-.16,.116,0);
      pcbMount(fixed);leads(fixed,true);
      box(fixed,-.97,1.127,-.92,.455,2.104,.539,snow,.128);
      box(fixed,-.964,1.187,-.643,.238,1.438,.043,c,.011);
      box(fixed,.041,2.015,-.862,2.524,.497,.611,c,.117);
      box(fixed,.173,2.032,-.527,2.138,.163,.086,night,.022);
      box(head,0,.001,-.513,.555,.373,1.273,porcelain,.06);
      box(head,0,.002,.137,.616,.613,.541,slate,.084);
      face(reel,0,0,.287,.409,.097,ink,40);
      face(reel,0,0,.37,.336,.127,gold,40);
      face(reel,0,0,.449,.212,.087,brass,30);
      face(reel,0,0,.5,.109,.094,night,12);
      face(reel,.269,0,.452,.033,.035,snow,12);
      wire(head,[[.162,.115,.382],[.226,-.166,.43],[.115,-.3,.375],[.027,-.385,.183]],.021,gold);
      disk(tool,0,.301,0,.125,.297,slate);
      cyl(tool,0,.099,0,.088,.032,.207,snow);
      const ram=disk(p,0,0,.26,.061,1,aluminum);
      const arc=wire(p,trajectory(1,.261),.037,gold);
      const ball=orb(p,0,0,.261,.069,gold);
      bake(fixed);bake(reel);bake(tool);bake(head);
      return u=>{
        const a=smooth(u,.25,.802),down=smooth(u,.006,.183),up=smooth(u,.855,1);
        const path=arc.geometry.parameters.path,pt=path.getPointAt(a);
        const y=pt.y+.065+(1-down)*.438+up*.616;
        head.position.set(pt.x,2.087,0);reel.rotation.z=-a*3.15;
        tool.position.set(pt.x,y,.261);ball.position.set(.39,.721+(1-down)*.438,.261);
        ram.position.x=pt.x;ram.position.y=(y+.342+1.923)/2;ram.scale.y=1.923-y-.342;
        arc.geometry.setDrawRange(0,Math.floor(a*32)*8*6);
      };
    }
    // Station 4. A transparent meniscus makes the wire loops legible through
    // the resin. The downward tip follows the growing dome without clipping it.
    function encap(p,c){
      const fixed=group(p),syringe=group(p),domeGroup=group(p);
      pcbMount(fixed);leads(fixed);
      box(fixed,-1.106,.947,-.808,.423,1.884,.542,c,.069);
      box(fixed,-.583,1.847,-.828,1.401,.35,.441,snow,.082);
      box(fixed,0,1.851,-.412,.48,.385,1.083,c,.082);
      wire(fixed,[[-1.137,1.648,-.813],[-1.131,2.325,-.796],[-.538,2.441,-.604],[-.153,2.229,-.083]],.067,slate);
      disk(syringe,0,.745,0,.283,.689,c);
      disk(syringe,0,1.066,0,.329,.153,porcelain);
      disk(syringe,0,1.172,0,.144,.115,aluminum);
      disk(syringe,0,.423,0,.312,.126,ink);
      for(let j=0;j<4;j++)box(syringe,-.08,.585+j*.106,.265,.136*(j%2?.67:1),.033,.039,snow,.008);
      cyl(syringe,0,.286,0,.148,.053,.184,brass,20);
      disk(syringe,0,.1,0,.046,.214,aluminum,20);
      const shellGeo=new T.SphereGeometry(1,32,18,0,pi*2,0,pi*.5);
      const attr=shellGeo.attributes.position;
      const sq=n=>Math.sign(n)*Math.abs(n)**.61;
      for(let j=0;j<attr.count;j++)attr.setXYZ(j,sq(attr.getX(j)),sq(attr.getY(j)),sq(attr.getZ(j)));
      shellGeo.computeVertexNormals();
      const resin=new T.MeshStandardMaterial({color:0x4c37bb,transparent:true,opacity:.58,roughness:.183,metalness:.168,depthWrite:false});
      const dome=mesh(domeGroup,shellGeo,resin,0,0,0);
      domeGroup.position.y=.434;
      const flow=disk(p,0,0,0,.056,1,0x8a52ef,16);
      const drop=orb(p,0,0,0,.091,0x7772ff);
      bake(fixed);bake(syringe);
      return u=>{
        const infeed=smooth(u,.061,.209),pour=smooth(u,.233,.763),out=smooth(u,.761,.946);
        const h=.434+.92*Math.pow(pour,.42),edge=Math.max(.712,h);
        const tip=1.487-.618*infeed+.552*Math.sqrt(pour)+.179*out;
        syringe.position.y=tip;flow.visible=u>.215&&u<.781;
        drop.position.y=tip-.047;drop.visible=u<.78&&u>.095;
        flow.position.y=(tip+edge)/2;flow.scale.y=Math.max(.018,tip-edge);
        dome.visible=pour>.003;
        dome.scale.set(1.137*Math.sqrt(pour),h-.434,.689*Math.sqrt(pour));
        resin.opacity=.451+.234*out;
      };
    }
    // Station 5. Contacts land outside the potting compound on the board's
    // test pads. Show the measured trace only while there is contact.
    function probe(p,c){
      const fixed=group(p),moving=group(p),pins=group(p);
      pcbMount(fixed);
      box(fixed,0,.61,.018,1.413,.488,1.025,0x192744,.18);
      box(fixed,0,.855,.018,.35,.022,.348,0x42517a,.013);
      for(const s of [-1,1]){
        box(fixed,s*1.18,1.021,-.694,.195,1.954,.204,aluminum,.047);
        box(fixed,s*1.18,.614,.568,.16,.949,.18,aluminum,.04);
        box(moving,s*1.039,.043,-.047,.488,.232,1.352,c,.087);
        box(moving,s*1.039,.18,-.047,.51,.122,1.379,porcelain,.064);
        for(const z of [-.26,0,.26]){
          disk(moving,.944*s,-.163,z,.087,.313,slate,16);
          disk(moving,.944*s,.263,z,.057,.059,c,12);
          cyl(pins,.944*s,.13,z,.042,.032,.254,gold,16);
          disk(fixed,.944*s,.435,z,.081,.035,gold,16);
        }
      }
      box(fixed,0,1.734,-.889,2.648,1.223,.405,c,.13);
      box(fixed,0,1.754,-.69,2.525,1.127,.166,ink,.098);
      box(fixed,0,1.756,-.581,2.296,.888,.069,0x143255,.047);
      for(let i=-3;i<=3;i++)box(fixed,i*.279,1.753,-.531,.018,.765,.016,0x3f607d,0);
      for(let i=-1;i<=1;i++)box(fixed,0,1.753+i*.228,-.531,2.165,.02,.017,0x3f607d,0);
      const curve=[[-.99,1.763],[-.62,1.758],[-.498,1.872],[-.329,1.631],[-.188,2.071],[.027,1.507],[.151,1.791],[.31,1.868],[.441,1.767],[.853,1.76]];
      const wave=wire(p,curve.map(([x,y])=>[x,y,-.493]),.036,aqua);
      const cursor=box(p,-.98,1.766,-.513,.03,.771,.025,sunny,0);
      const check=group(p,0,1.773,-.473);
      const tickA=box(check,-.164,-.061,0,.125,.377,.064,aqua,.043);
      const tickB=box(check,.127,.057,0,.125,.722,.064,aqua,.043);
      tickA.rotation.z=.787;tickB.rotation.z=-.792;
      bake(fixed);bake(moving);bake(pins);
      return u=>{
        const down=smooth(u,.028,.239)-smooth(u,.762,.969);
        const read=smooth(u,.257,.755),pass=smooth(u,.77,.915);
        moving.position.y=1.423-.54*down;
        pins.position.y=Math.max(.457,moving.position.y-.53);
        wave.visible=pass<.45;wave.geometry.setDrawRange(0,Math.floor(32*read)*8*6);
        cursor.visible=read>.004&&read<.999;cursor.position.x=-.99+1.947*read;
        check.visible=pass>.43;check.scale.setScalar(.589+pass*.489);
      };
    }
    for(let i=0;i<5;i++)island(i,...locs[i]);
    // Each step reserves the last two seconds for a handoff on the carrier.
    // A time seek recomputes both the package state and the technician poses.
    const idle=[.05,.168,.61,.612,.701];
    const rest=[1,1,1,1,1];
    const done=group(system);
    for(let i=0;i<15;i++){
      const x=-4.32+(i%5)*1.83,z=-2.49+(i%3)*2.206;
      const chiplet=box(done,x,1.75,z,.101,.19,.059,colors[i%5],.013);
      chiplet.rotation.z=i*.94;
    }
    let reaction=null;
    function react(index,mode,now){
      if(mode==='clear'){reaction=null;return}
      if(!reaction||reaction.index!==index||reaction.mode!==mode)reaction={index,mode,at:now};
    }
    function update(t,ms,selected){
      const sec=Math.max(0,Math.min(30,t)),i=Math.min(4,Math.floor(sec/6)),u=sec-i*6;
      const view=selected>=0&&selected<5?selected:i;
      const handoff=i<4?smooth(u,4,6):0;
      const tick=(ms||0)/1000;
      const distance=docks[i]+(i===4?0:(docks[i+1]-docks[i])*handoff);
      const [x,z,a]=sample(distance);
      sled.position.set(x,.171,z);sled.rotation.y=-a;
      const changed=i+(u>=3.89?1:0);
      card.visible=changed>=2;part.visible=changed>=1&&changed<=3;
      part.position.y=changed>=2?.272:.204;
      loop.visible=changed===3;cap.visible=changed>=4;
      badge.visible=changed===5;badge.position.y=.82+.051*Math.sin(tick*4);
      badge.rotation.y=a+.15;
      const shout=window.mamboSpeech?.();
      const age=reaction?Math.max(0,(ms-reaction.at)/1000):Infinity;
      const waiting=reaction?.mode==='hover',life=reaction?.mode==='oops'?1.34:.83;
      const response=waiting?smooth(age,0,.2):smooth(age,0,.12)*(1-smooth(age,life-.24,life));
      for(let n=0;n<5;n++){
        const work=clamp((sec-6*n)/4);
        // Resting islands show a characteristic sample until their turn.
        cells[n](n>i?idle[n]:n===i?work:rest[n]);
        let action='idle',strength=1,turn=0;
        if(sec>=28.7){action=['cheer','mambo','honey','mambo','cheer'][n];strength=n===4?1:smooth(sec,28.7,29.41)}
        else if(n===i&&u>.075){
          if(u<3.7){action='work';strength=smooth(u,.075,.396)}
          else if(i===4){action='cheer';strength=smooth(u,3.7,4.353)}
          else {action='give';strength=smooth(u,3.7,4.133)*(1-smooth(u,5.48,6));turn=(n<3?.35:-.46)*strength}
        }else if(n===i+1&&u>4.81){
          action='take';strength=smooth(u,4.81,5.614)*(1-smooth(u,5.8,6));
          turn=(n<3?-.32:.32)*strength;
        }else if(n===view&&Math.cos(tick*1.55)>.14){
          action='wave';strength=smooth(Math.cos(tick*1.55),.14,.63);
        }
        const crew=teams[n];
        crew.root.rotation.y=.267+turn+.041*Math.sin(tick*1.78+n);
        const spoken=shout?.index===n?shout:null;
        if(spoken?.key==='ah'){action='oops';strength=1}
        if(n===1&&action==='idle')action='smug';
        let phase=sec>=28.7?tick-28.7+n*.09:tick+n*.583;
        crew.root.rotation.z=0;
        if(response>0){
          const target=reaction.index;
          if(n===target){
            action=waiting?'take':reaction.mode==='oops'?'oops':['cheer','mambo','honey','wink','cheer'][n];strength=response;
            phase=age;
            crew.root.rotation.z=waiting?-.072*response:action==='oops'?.104*response*Math.sin(age*17):0;
          }else{
            const dx=locs[target][0]-locs[n][0];
            crew.root.rotation.y+=Math.sign(dx)*response*.39;
            crew.root.rotation.z=.062*response*Math.sign(dx);
            if(!waiting&&reaction.mode==='oops'&&n===1&&strength===1){action='smug';phase=age+.51}
          }
        }
        crew.pose(phase,action,strength,spoken);
        const b=beacons[n];
        b.active.visible=n===view||sec>=29.59;
        b.light.visible=n===view||n<i||sec>=29;
        b.lamp.scale.setScalar(1+.043*Math.sin(tick*4.52));
      }
      for(let j=0;j<runners.length;j++){
        const s=(tick*1.24+j*length/runners.length)%length;
        const [px,pz,angle]=sample(s);
        runners[j].position.set(px,.129,pz);
        runners[j].rotation.y=-angle;
      }
      done.visible=sec>=28.86;
      if(done.visible)done.children.forEach((o,j)=>{
        const f=(sec-28.86)*1.072;
        o.position.y=1.83+Math.sin(f*pi*.832)*(1.15+.28*(j%4))+.23*Math.sin(tick*2+j);
        o.rotation.x=tick*3+j;
      });
    }
    update(0,0,0);
    return {anchors,actors,sites,centers,update,react,carrier:sled};
  };
})();
