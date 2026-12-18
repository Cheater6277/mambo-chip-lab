/* A working cutaway of the teaching plant. Each bay has local coordinates.
 * The AGV follows the same aisle centre lines as the painted floor guide.
 * Distances, transfer times and the exposed tooling are illustrative. */
(function(scope){
'use strict';
scope.makeFactoryWorld=function({canvas,onSelect,onLabel}){
  const T=scope.THREE, V=T.Vector3;
  const {PI,sin,cos,abs,min,max,hypot,atan2}=Math, tau=2*PI;
  const clip=(x,a=0,b=1)=>max(a,min(b,x)), ss=x=>(x=clip(x),x*x*(3-2*x));
  const ramp=(t,a,b)=>ss((t-a)/(b-a)), pulse=(t,a,b,c,d)=>ramp(t,a,b)-ramp(t,c,d);
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.05,150);
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
  const sky=new T.HemisphereLight(0xfafcff,0xb4c5eb,1.94),sun=new T.DirectionalLight(0xfff6e3,1.83);
  const fill=new T.DirectionalLight(0xe0f6ff,.87);
  sun.position.set(-15,33,15);fill.position.set(5,4,-4);scene.add(sky,sun,fill);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-18.3,right:18.3,bottom:-18.3,top:18.3,near:.2,far:70});
  sun.shadow.mapSize.set(canvas.clientWidth>700?2048:1024,canvas.clientWidth>700?2048:1024);
  sun.shadow.normalBias=.023;sun.shadow.bias=-.00021;
  const snow=0xf7fbff,paper=0xe3efff,steel=0x7493b6,satin=0xb0c8e4,ink=0x1a3356,slate=0x435c82,
    ocean=0x1c5de2,aqua=0x18cfe2,mint=0x0bba86,gold=0xffb922,apricot=0xff832d,
    rose=0xf35679,orchid=0x8464ec,teal=0x0b9d9e,navy=0x183150,glass=0x37709e;
  const group=(p,x=0,y=0,z=0)=>{
    const o=new T.Group();p.add(o);o.position.set(x,y,z);return o;
  };
  const base=group(scene), plant=group(scene), kinetic=[], zones={},crew=[],hits=[];
  const state={active:'gate',done:[],mode:'agv',paused:false,speed:1,hold:false};
  const flat=new T.MeshStandardMaterial({vertexColors:true,metalness:.05,roughness:.55});
  const geos=new Map(),paints=new Map(),built=new Set();
  function geom(id,build){if(!geos.has(id))geos.set(id,build());return geos.get(id)}
  function part(p,g,c,x,y,z){
    if(!c.isMaterial&&!paints.has(c))paints.set(c,new T.MeshStandardMaterial({color:c,metalness:.06,roughness:.46}));
    const m=new T.Mesh(g,c.isMaterial?c:paints.get(c));p.add(m);m.position.set(x,y,z);
    if(m.material.isMeshStandardMaterial)m.receiveShadow=m.castShadow=true;
    return m;
  }
  const cube=geom('cube',()=>new T.BoxGeometry());
  function box(p,x,y,z,w,h,d,c,r=0){
    if(r>0)return part(p,geom([w,h,d,r].join('/'),()=>new T.RoundedBoxGeometry(w,h,d,1,min(w/2,h/2,d/2,r))),c,x,y,z);
    const o=part(p,cube,c,x,y,z);o.scale.set(w,h,d);return o;
  }
  function disc(p,x,y,z,r,h,c,front=false,n=16){
    const o=part(p,geom('wheel'+n,()=>new T.CylinderGeometry(1,1,1,n)),c,x,y,z);
    o.scale.set(r,h,r);if(front)o.rotation.x=PI/2;return o;
  }
  function orb(p,x,y,z,rx,ry,rz,c){
    const o=part(p,geom('sphere',()=>new T.SphereGeometry(1,12,8)),c,x,y,z);
    o.scale.set(rx,ry,rz);return o;
  }
  function tube(p,coords,r,c){
    return part(p,new T.TubeGeometry(new T.CatmullRomCurve3(coords.map(a=>new V(...a))),18,r,6,false),c,0,0,0);
  }
  // One vertex-colour mesh per rigid unit. Children with animated transforms
  // have their own batches, so slides, clamps and doors remain independent.
  function batch(g){
    const list=g.children.filter(o=>o.isMesh&&o.material.isMeshStandardMaterial&&o.material!==flat);
    if(list.length<2)return;
    const verts=[],norm=[],colors=[],idx=[],v=new V(),n=new V(),normal=new T.Matrix3();
    for(const o of list){
      const a=o.geometry.attributes,indices=o.geometry.index,c=o.material.color,offset=verts.length/3;
      o.updateMatrix();normal.getNormalMatrix(o.matrix);
      for(let i=0;i<a.position.count;i++){
        v.fromBufferAttribute(a.position,i).applyMatrix4(o.matrix);
        n.fromBufferAttribute(a.normal,i).applyMatrix3(normal).normalize();
        verts.push(v.x,v.y,v.z);norm.push(n.x,n.y,n.z);colors.push(c.r,c.g,c.b);
      }
      if(indices)for(let i=0;i<indices.count;i++)idx.push(offset+indices.getX(i));
      else for(let i=0;i<a.position.count;i++)idx.push(offset+i);
      g.remove(o);
    }
    const geo=new T.BufferGeometry();
    for(const [key,data] of [['position',verts],['normal',norm],['color',colors]])geo.setAttribute(key,new T.BufferAttribute(new Float32Array(data),3));
    geo.setIndex(idx);part(g,geo,flat,0,0,0);
  }
  function paint(p,x,y,z,w,h,draw,width=384){
    const tex=document.createElement('canvas');tex.width=width;tex.height=Math.ceil(width*h/w);
    const ctx=tex.getContext('2d');ctx.scale(width/w,tex.height/h);draw(ctx,w,h);
    const map=new T.CanvasTexture(tex);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return part(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z);
  }
  function mark(p,x,y,z,w,h,txt,bg='#18447c',fg='#fff'){
    return paint(p,x,y,z,w,h,(ctx,w,h)=>{
      ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
      ctx.font='bold '+Math.ceil(h*100*.7)+'px "Segoe UI","Microsoft YaHei",sans-serif';
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=fg;ctx.scale(.01,.01);ctx.fillText(txt,50*w,50*h,89*w);
    },256);
  }
  const shadowMap=document.createElement('canvas');shadowMap.width=shadowMap.height=128;
  const ctx=shadowMap.getContext('2d'),grad=ctx.createRadialGradient(64,64,4,64,64,64);
  grad.addColorStop(0,'#1738669c');grad.addColorStop(.55,'#23437365');grad.addColorStop(1,'#284b7a00');
  ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
  const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowMap),transparent:true,depthWrite:false});
  function shadow(p,x,z,w,d,y=.082){
    const o=part(p,geom('plane',()=>new T.PlaneGeometry(1,1)),shade,x,y,z);
    o.rotation.x=-PI/2;o.scale.set(w,d,1);
  }
  // Common slab, service trench, outdoor arrival path and roof plant.
  shadow(base,.15,.2,45,29,-.81);
  box(base,0,-.56,0,31.15,.56,18.05,slate,.25);
  box(base,0,-.36,0,31.35,.15,18.27,ocean,.064);
  box(base,0,-.18,0,31.45,.34,18.35,paper,.16);
  box(base,0,-.03,0,30.99,.06,17.92,0xadc9e2);
  for(let i=-14;i<=14;i++)box(base,i,-.22,9.178,.75,.076,.02,i%4===0?aqua:steel);
  for(const s of [-1,1])for(let x=-12;x<=12;x+=1.5)disc(base,x,.02,s*8.72,.046,.01,steel);
  for(let i=0;i<25;i++){
    const x=-14.4+1.2*i;
    box(base,x,.94,-8.3,1.19,1.86,.13,paper);
    box(base,x,1.21,-8.22,1.07,1.05,.07,glass);
    box(base,x,1.59,-8.17,1.05,.16,.05,0x85ddef);
    box(base,x,1.24,-8.17,.045,1.05,.04,satin);
    if(i%4===0){
      box(base,x,1.06,-8.18,.13,2.08,.34,snow);
      box(base,x,1.97,-8.22,.26,.23,.42,steel);
    }
  }
  box(base,0,1.89,-8.28,30.28,.12,.27,snow);
  box(base,0,1.74,-8.12,30.28,.06,.08,aqua);
  for(const s of [-1,1])for(const z of [-7.35,-5.98,-4.6,4.6,5.98,7.35]){
    const p=group(base,14.32*s,0,z);
    box(p,0,.43,0,1.3,.84,1.16,paper,.085);
    disc(p,0,.87,0,.49,.04,slate);disc(p,0,.9,0,.42,.04,ink);
    const fan=group(p,0,.93,0);
    for(let i=0;i<3;i++)box(fan,0,.006*i,0,.75,.018,.13,steel).rotation.y=i*PI/3;
    disc(fan,0,.036,0,.108,.06,paper);
    kinetic.push(t=>fan.rotation.y=-t*4);batch(fan);
    for(let k=0;k<4;k++)box(p,0,.23+k*.118,.583,1,.048,.01,steel);
    batch(p);
  }
  for(const z of [-3,3])for(let x=-11;x<=11;x+=5.5){
    // Raised I/O roller table. AGVs stop at the line, not inside the cell.
    const dock=group(base,x,0,z-Math.sign(z)*1.03);
    box(dock,0,.18,0,1.08,.34,.56,slate);
    for(let j=-3;j<=3;j++)box(dock,j*.141,.375,0,.104,.055,.48,satin);
    for(const side of [-1,1])box(dock,.51*side,.39,0,.09,.08,.58,gold);
    batch(dock);
  }
  // One continuous guide path with tangent corner arcs.
  const aisle=[];
  for(const [x,z,a] of [[13,-2,-PI/2],[13,2,0],[-13,2,PI/2],[-13,-2,PI]]){
    for(let k=0;k<=12;k++){
      const u=a+k*PI/24;
      aisle.push([x+cos(u),z+sin(u)]);
    }
  }
  aisle.push(aisle[0]);
  const track=[];let length=0;
  for(let i=1;i<aisle.length;i++){
    const [x,z]=aisle[i-1],[u,v]=aisle[i],a=atan2(v-z,u-x),len=hypot(u-x,v-z);
    track.push({x,z,a,len,from:length});length+=len;
    for(const [offset,w,h,c] of [[0,1.53,.006,slate],[-.69,.043,.018,gold],[.69,.043,.018,gold],[0,.065,.021,aqua]]){
      box(base,(x+u)/2-sin(a)*offset,h,(z+v)/2+cos(a)*offset,len+(len<1?.106:.008),.01,w,c).rotation.y=-a;
    }
    if(len>10)for(let k=1;k<len;k+=1.6)for(const s of [-1,1]){
      box(base,x+k*cos(a),.032,z+s*.123,.36,.012,.065,snow).rotation.y=.68*s-a;
    }
  }
  batch(base);
  function bay(id,col,row,c,name){
    const x=5.5*col,z=6*row;
    const p=group(plant,x,0,z),shell=group(p),anchor=group(p,.16,1.88,-.34),status=group(p);
    const entry=zones[id]={id,x,z,p,c,anchor,status};
    p.name='Bay / '+id;p.userData.bay=id;
    box(shell,0,.02,0,5.4,.094,4.13,paper,.04);
    // Inlaid colour, low front cutaway and observation glass.
    box(shell,0,.056,0,5.3,.032,3.98,0xd0e2f4);
    for(let i=-2;i<=2;i++)box(shell,i,.075,0,.012,.004,3.89,0xb9d3ec);
    for(let i=-1;i<=1;i++)box(shell,0,.075,i,5.24,.004,.012,0xb9d3ec);
    box(shell,0,.095,1.91,5.17,.044,.106,c);
    for(const s of [-1,1]){
      box(shell,2.617*s,.26,-.48,.1,.41,2.92,snow);
      box(shell,2.617*s,.48,-.48,.105,.07,2.92,c);
      box(shell,2.617*s,.79,-1.46,.1,.61,.93,0x8cbddc);
      box(shell,2.617*s,1.16,-1.46,.11,.08,.97,snow);
    }
    box(shell,0,.58,-1.93,5.23,1.06,.12,snow);
    box(shell,0,1.13,-1.93,5.23,.082,.145,c);
    // Floor coding remains readable under the moving camera.
    box(shell,1.458,.102,1.628,1.913,.045,.425,ink);
    mark(shell,1.458,.126,1.628,1.907,.415,name).rotation.x=-PI/2;
    for(let i=0;i<4;i++)box(shell,1.88,.49+i*.093,-1.858,.87,.047,.029,satin);
    const beacon=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.22});
    entry.light=beacon;
    box(status,-2.13,.146,1.9,.83,.08,.14,beacon);
    for(const s of [-1,1]){
      box(status,2.49*s,.126,1.38,.072,.04,.77,beacon);
      box(status,2.14*s,.127,1.74,.76,.04,.072,beacon);
    }
    batch(shell);
    const hit=new T.Mesh(geom('pick',()=>new T.BoxGeometry(5.34,1.9,3.98)),new T.MeshBasicMaterial({visible:false}));
    hit.position.set(0,1,0);hit.name=id;hits.push(hit);p.add(hit);
    return p;
  }
  const sign=(p,x,h,z)=>{
    disc(p,x,h+.12,z,.034,.24,ink);
    for(let i=0;i<3;i++)disc(p,x,h+.274+i*.103,z,.082,.095,[mint,gold,rose][i]);
    disc(p,x,h+.536,z,.081,.034,ink);
  };
  function monitor(p,x,y,z,c,w=.77,h=.56){
    box(p,x,y,z,w,h,.103,ink,.03);
    box(p,x,y,z+.056,w*.89,h*.83,.02,0x133e63);
    for(let i=0;i<6;i++)box(p,x+(i-2.5)*w*.131,y+h*.217,z+.071,w*.075,h*.122,.019,i<5?c:gold);
    for(let i=0;i<8;i++){
      const hh=h*.32*(.21+.79*abs(cos(i*1.7)));
      box(p,x+(i-3.5)*w*.093,y-h*.29+.5*hh,z+.071,w*.058,hh,.02,i<6?0x72e8eb:c);
    }
  }
  function pack(p,x,y,z,c=gold,s=1){
    box(p,x,y+.193*s,z,.68*s,.366*s,.49*s,c);
    box(p,x,y+.403*s,z,.704*s,.054*s,.506*s,snow);
    box(p,x,y+.207*s,z+.246*s,.25*s,.109*s,.012*s,paper);
    box(p,x,y+.206*s,z+.253*s,.148*s,.038*s,.01*s,slate);
  }
  function table(p,x,z,w,d,y=.72){
    box(p,x,y,z,w,.1,d,snow,.042);
    box(p,x,y-.08,z,w-.08,.064,d-.04,slate);
    for(let i of [-1,1])for(let j of [-1,1])box(p,x+i*(w*.5-.12),y*.5,z+j*(d*.5-.1),.091,y,.098,steel);
    shadow(p,x,z,w*1.5,d*1.52);
  }
  function wafer(p,x,y,z,r){
    disc(p,x,y,z,r,.045,ink,false,40);
    disc(p,x,y+.027,z,r*.95,.024,0x354bbb,false,40);
    for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
      if(hypot(abs(i)+.5,abs(j)+.5)>4.65)continue;
      box(p,x+i*r*.203,y+.044,z+j*r*.203,r*.178,.01,r*.178,[0x3486ff,0x7378f8,0x64caff,0x5472d5][(i+j+12)%4]);
    }
  }
  const scale=.821;
  function person(parent,index,x,z,heading=0,action='work',second=false){
    const a=group(parent,x,parent===zones.clean?.p ? .097 : .077,z);
    shadow(a,0,0,1.01,.66,.009);
    const item={a,index,heading,action,phase:crew.length*1.07};
    crew.push(item);
    if(!second)zones[parent.userData.bay].staff=item;
    return item;
  }
  function room(id,col,row,c,txt,index,x,z,heading,action='work'){
    const p=bay(id,col,row,c,txt);
    person(p,index,x,z,heading,action);return p;
  }
  // The reception lane is separate from the material loading dock.
  {
    const p=room('gate',-2,1,ocean,'01   门岗',0,-1.39,1.04,.42,'wave');
    const guard=group(p,-1.67,0,-.66);
    box(guard,0,.44,0,1.56,.77,1.24,ocean,.043);
    box(guard,0,1.2,0,1.46,.91,1.15,glass);
    for(const s of [-1,1])for(const j of [-1,1])box(guard,s*.73,1.25,j*.583,.084,1.01,.084,snow);
    box(guard,0,1.19,.587,.055,.9,.041,snow);
    box(guard,0,1.73,0,1.91,.203,1.52,snow,.055);
    box(guard,0,1.84,0,1.88,.083,1.48,ocean,.038);
    mark(guard,0,.519,.637,1.35,.39,'SECURITY');
    batch(guard);shadow(p,-1.63,-.5,2.42,2.03);
    for(const s of [-1,1]){
      const x=.88+1.07*s;
      box(p,x,.56,.074,.263,.96,.35,ink,.055);
      box(p,x,.86,.268,.183,.19,.061,mint);
      box(p,x,.23,.262,.205,.06,.043,gold);
      box(p,x,.087,.74,.059,.02,2.27,snow);
    }
    for(let i=0;i<7;i++)box(p,.88+(i-3)*.257,.087,1.28,.151,.02,.54,snow);
    box(p,.87,.086,-1.03,.13,.019,.79,ocean);
    for(const s of [-1,1])box(p,.87+s*.115,.086,-1.29,.121,.021,.4,ocean).rotation.y=.72*s;
    const arm=group(p,-.17,.79,.286);
    for(let i=0;i<11;i++)box(arm,i*.185,0,0,.184,.134,.072,i%2?rose:snow);
    disc(arm,0,0,.02,.132,.088,gold,true);batch(arm);
    kinetic.push(t=>arm.rotation.z=1.19*pulse(t%6,1,2.3,4.2,5.4));batch(p);
  }
  {
    const p=room('clean',-1,1,aqua,'02   更衣',0,.59,.066,.19,'wave');
    for(let i=0;i<3;i++){
      const x=-2.19+i*.513;
      box(p,x,.86,-.92,.483,1.52,.76,i%2?satin:0x85b0d5,.031);
      for(let j=0;j<3;j++)box(p,x,1.38+j*.062,-.533,.27,.019,.017,slate);
      box(p,x+.133,.81,-.518,.044,.226,.058,snow);
    }
    table(p,-1.53,.56,1.48,.52,.396);
    const vents=[];
    for(const s of [-1,1]){
      const x=.59+1.04*s;
      box(p,x,1.03,-.136,.35,1.91,1.81,paper,.054);
      box(p,x,1.04,.786,.283,1.74,.054,steel);
      for(let i=0;i<8;i++)box(p,x,.32+i*.16,.827,.194,.074,.039,slate);
      box(p,x,1.681,.829,.2,.16,.045,mint);
      for(let j=0;j<3;j++)for(let i=0;i<3;i++){
        const y=.42+.5*j,z=.54-.62*i;
        disc(p,x-.189*s,y,z,.107,.114,slate).rotation.z=PI/2;
        const air=box(group(p),0,y,z,.26,.033,.038,aqua);
        vents.push({air,s,y,delay:(i+3*j)*.576});
      }
    }
    for(let j=0;j<11;j++)box(p,.59,.09,-.925+j*.16,1.72,.014,.103,steel);
    box(p,.59,1.967,-.07,2.56,.188,1.95,snow,.06);
    box(p,.59,1.94,.912,2.54,.183,.05,teal);
    for(let i=-3;i<=3;i++)box(p,.59+i*.29,2.073,-.045,.177,.032,1.55,satin);
    mark(p,.59,1.956,.949,1.55,.217,'AIR SHOWER','#147993');
    kinetic.push(t=>{
      const spray=t%5<3.85;
      for(const {air,s,y,delay} of vents){
        const u=(t*2.62+delay)%1;
        air.visible=spray;air.position.x=.59+s*(.737-.49*u);
        air.position.y=y+.049*sin(t*9+delay);air.scale.x=.085+.16*sin(u*PI);
      }
    });batch(p);
  }
  {
    const p=room('store',-2,-1,gold,'仓储 · IQC',2,1.76,1.064,-.7,'take');
    // Handheld reader. The grip centre is also the IK target so the prop
    // stays inside the glove as the operator sights the incoming tote.
    const inspector=zones.store.staff,reader=group(inspector.a);
    inspector.reader=reader;reader.name='IQC / Scanner';reader.scale.setScalar(scale);
    disc(reader,0,.016,0,.021,.21,navy);
    disc(reader,0,-.088,0,.025,.018,teal);
    box(reader,0,.139,.031,.105,.077,.161,ink,.019);
    box(reader,0,.141,.107,.096,.061,.024,teal,.009);
    box(reader,0,.142,.121,.077,.039,.012,navy,.005);
    box(reader,0,.142,.128,.064,.01,.004,aqua);
    box(reader,0,.179,.014,.035,.009,.022,mint);
    batch(reader);
    for(let i=0;i<=5;i++)for(const z of [-1.41,-.52])box(p,-2.24+.9*i,1.06,z,.083,2.02,.091,slate);
    for(let j=0;j<3;j++){
      box(p,0,.18+j*.643,-.973,4.72,.111,1.02,gold);
      for(let i=0;i<5;i++)if(i+j!==3)pack(p,-1.8+i*.9,.242+.643*j,-.891,[ocean,teal,apricot][(i+j)%3]);
    }
    for(const z of [.033,.573])box(p,0,.137,z,4.9,.089,.093,steel);
    const mast=group(p,0,0,.268),lift=group(mast);
    box(mast,0,.22,0,1,.19,.71,navy,.054);
    box(mast,-.463,1.26,0,.111,1.96,.12,apricot);
    box(mast,-.46,1.26,.064,.039,1.94,.025,snow);
    box(lift,0,0,0,.93,.113,.642,navy);pack(lift,0,.06,0,mint);
    batch(lift);batch(mast);batch(p);
    kinetic.push(t=>{const q=t%8;mast.position.x=-1.84+2.73*pulse(q,2,3.9,6.1,7.95);lift.position.y=.363+1.19*pulse(q,.32,1.8,4,5.56)});
  }
  function tool(id,col,row,c,txt,idx){
    const p=room(id,col,row,c,txt,idx,-1.757,.788,1.31);
    zones[id].staff.button=new V(-1.348,.663,1.051);
    const m=group(p,.51,0,-.31);shadow(p,.46,-.017,4.85,3.09);
    box(m,0,.47,0,3.4,.749,2.1,paper,.093);
    box(m,0,.176,0,3.49,.166,2.17,slate,.054);
    box(m,0,.874,0,3.41,.147,2.145,ink,.045);
    for(const x of [-1.09,0,1.09]){
      box(m,x,.504,1.052,1.031,.482,.04,snow,.02);
      box(m,x+.336,.621,1.076,.226,.055,.031,steel);
    }
    for(const s of [-1,1]){
      box(m,1.549*s,1.44,-.85,.223,1.18,.32,satin);
      box(m,1.549*s,1.473,-.682,.069,1.07,.065,steel);
      box(m,1.618*s,1.095,.06,.107,.169,1.85,paper);
    }
    box(m,0,2.069,-.812,3.397,.215,.631,snow,.064);
    box(m,0,2.052,-.486,3.301,.143,.042,c);
    box(m,0,1.6,-.956,2.94,.887,.076,glass);
    sign(m,1.36,2.191,-.788);
    // Swing-arm HMI on the aisle side with a separate enable control.
    box(p,-1.64,.735,-.336,1.51,.095,.151,slate);
    disc(p,-2.164,.892,-.331,.054,.527,steel);
    monitor(p,-2.164,1.225,-.31,c,.769,.562);
    box(p,-1.061,.473,.861,.142,.182,.662,slate);
    box(p,-1.284,.572,1.107,.595,.06,.455,steel,.02);
    disc(p,-1.348,.632,1.051,.076,.062,mint);
    disc(p,-1.143,.638,1.209,.054,.071,rose);
    batch(p);return m;
  }
  // A moving chuck under the fixed probe card, then the orthogonal cut passes.
  for(const probe of [true,false]){
    const p=probe?tool('probe',-1,-1,teal,'CP · 探针台',4):tool('dice',0,-1,ocean,'减薄 · 划片',0);
    const chuck=group(p,0,.986,.11);
    disc(chuck,0,0,0,.856,.087,steel,false,32);
    wafer(chuck,0,.073,0,.749);
    batch(chuck);
    const zhead=group(p);
    if(probe){
      box(p,0,1.963,-.32,.883,.24,1.15,snow);
      disc(zhead,0,1.677,0,.319,.473,slate);
      disc(zhead,0,1.441,0,.46,.078,teal);
      disc(zhead,0,1.37,0,.19,.093,gold);
      for(let i=-2;i<=2;i++)box(zhead,.043*i,1.282,0,.017,.103,.023,ink);
      kinetic.push(t=>{
        const q=t%6,u=q%.6;
        zhead.position.y=-.117*pulse(u,.022,.155,.353,.453);
        const step=Math.floor(q/.6)+ramp(u,.461,.593);
        chuck.position.x=.46*cos(PI*step/5);chuck.position.z=.28*sin(PI*step/5);
      });
    }else{
      disc(zhead,0,1.553,-.303,.239,.78,paper,true);
      disc(zhead,0,1.553,.158,.399,.073,satin,true,36);
      disc(zhead,0,1.553,.229,.163,.103,slate,true);
      disc(zhead,0,1.553,.286,.068,.035,apricot,true);
      box(zhead,0,1.821,.16,.966,.28,.344,ocean,.071);
      for(const s of [-1,1])box(zhead,s*.398,1.261,.23,.048,.308,.056,aqua).rotation.z=-s*.51;
      kinetic.push(t=>{
        const q=t%6;
        zhead.position.x=sin(t*2)*.7;zhead.position.y=.18*pulse(q,2.4,2.83,3.22,3.63)+.18*pulse(q,5.34,5.62,5.83,6);
        chuck.rotation.y=PI/2*ramp(q,2.82,3.2);
      });
    }
    batch(zhead);batch(p);
  }
  for(const bond of [true,false]){
    const p=bond?tool('bond',-2,0,mint,'DA · 固晶',1):tool('wire',-1,0,apricot,'WB · 键合',2);
    box(p,0,1.923,-.329,3.26,.18,.174,slate);
    box(p,0,1.923,-.22,3.2,.047,.059,satin);
    for(const s of [-1,1])box(p,.539,1.007,.22+s*.411,1.84,.113,.09,steel);
    for(let j=0;j<3;j++){
      const x=.03+j*.523;
      box(p,x,.994,.226,.46,.068,.624,gold);
      for(const s of [-1,1])for(let k=-2;k<=2;k++)box(p,x+.081*k,1.026,.226+.308*s,.048,.024,.232,apricot);
      if(!bond)box(p,x,1.066,.222,.274,.075,.284,navy);
    }
    const head=group(p),noz=group(head);
    box(head,0,1.783,-.053,.51,.488,.52,paper,.055);
    box(head,0,1.792,.224,.388,.284,.05,bond?teal:apricot);
    disc(noz,0,1.502,.132,.128,.28,steel);
    disc(noz,0,1.273,.132,.053,.24,gold);
    let chips,loop;
    if(bond){
      wafer(p,-.999,1.01,.181,.541);
      disc(head,.253,1.465,.122,.073,.226,ink);
      disc(head,.253,1.343,.122,.055,.031,aqua);
      chips=box(group(p),0,0,0,.28,.052,.275,navy);
    }else{
      disc(p,-1,1.495,-.413,.443,.35,apricot,true,32);
      disc(p,-1,1.495,-.21,.421,.08,gold,true,32);
      disc(p,-1,1.495,-.126,.142,.157,paper,true);
      loop=group(p,.53,1.094,.231);
      for(let i=-1;i<=1;i++){
        const x=i*.081;tube(loop,[[x,0,0],[x,.204,.132],[x,.167,.224],[x,-.038,.384]],.013,gold);
      }
      tube(p,[[-.96,1.928,-.13],[-.6,2.119,-.134],[.053,2.178,-.176],[.522,1.91,-.174]],.012,gold);
      batch(loop);
    }
    const warning=bond?group(p):null;
    if(bond){
      box(warning,-.25,1.67,.86,1.823,.42,.023,rose);
      mark(warning,-.25,1.67,.878,1.819,.416,'DB-02   HOLD','#db3956');
    }
    kinetic.push(t=>{
      if(bond){warning.visible=!!state.hold;if(state.hold)return}
      const q=t%4,travel=pulse(q,.79,1.7,2.76,3.94);
      head.position.x=bond?-1+1.53*travel:.53;
      head.position.z=bond?.09:.09+.37*travel;
      noz.position.y=.195-.255*pulse(q,.13,.49,.6,.79)-.271*pulse(q,1.74,2.16,2.38,2.77);
      if(bond){
        chips.position.set(head.position.x,q<2.19?1.133+noz.position.y:1.071,.222);
        if(q>=2.19)chips.position.x=.53;
        chips.visible=q>.46;
      }else loop.scale.set(1,.1+.9*travel,.015+.985*travel);
    });batch(p);batch(noz);batch(head);
  }
  {
    const p=tool('mold',0,0,orchid,'EMC · 塑封',3);
    const head=group(p),carrier=group(p);
    for(const x of [-1.245,1.245])for(const z of [-.487,.615])disc(p,x,1.53,z,.096,1.22,steel);
    box(p,0,2.087,.097,2.88,.227,1.615,orchid,.055);
    disc(p,0,2.25,.063,.417,.21,steel);
    disc(p,0,2.369,.063,.333,.043,paper);
    box(carrier,0,.997,.127,2.35,.081,1.114,gold);
    for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)box(carrier,i*.396,1.079,.113+j*.329,.301,.086,.243,ink);
    disc(head,0,1.835,.07,.287,.57,satin);
    box(head,0,1.594,.07,2.237,.226,1.219,slate,.058);
    box(head,0,1.449,.07,2.02,.091,1.13,0x495973);
    for(let i=-5;i<=5;i++)box(head,i*.192,1.599,.691,.096,.112,.035,gold).rotation.z=-.46;
    kinetic.push(t=>{
      const q=t%5;
      head.position.y=-.276*pulse(q,.41,.962,3.39,3.83);
      carrier.position.x=1.514*(ramp(q,3.88,5)-1+ramp(q,0,.41));
    });batch(head);batch(carrier);batch(p);
  }
  {
    // The laser marking pass follows forming in this lesson. A scanning
    // spot and an arriving mark are shown through a teaching cutaway.
    const p=tool('finish',1,0,ocean,'切筋 · 打标',0);
    const die=group(p),belt=group(p),spot=group(p),serial=group(belt);
    for(const x of [-1.288,-.046])disc(p,x,1.536,-.351,.092,1.131,satin);
    box(p,-.669,2.052,.017,1.569,.237,1.046,ocean,.059);
    disc(die,-.669,1.853,.146,.177,.772,steel);
    box(die,-.669,1.519,.18,1.186,.187,.917,slate,.043);
    for(let i=0;i<2;i++)box(die,-.669,1.346,-.158+i*.66,.739,.157,.151,satin);
    box(p,.666,1.909,-.21,.967,.341,.782,slate,.049);
    disc(p,.666,1.682,.106,.19,.272,steel);
    disc(p,.666,1.56,.106,.114,.133,ink);
    disc(p,.666,1.482,.106,.083,.016,teal);
    for(let s of [-1,1])box(p,0,1.014,.163+s*.523,3.211,.1,.063,steel);
    box(belt,0,1.124,.168,.76,.182,.499,navy,.036);
    for(const s of [-1,1])for(let i=-3;i<=3;i++){
      const x=i*.093,z=.168+.299*s;
      box(belt,x,1.114,z,.045,.038,.125,gold);
      box(belt,x,1.071,z+.064*s,.045,.115,.04,gold);
      box(belt,x,1.026,z+.108*s,.045,.039,.1,gold);
    }
    mark(serial,0,1.219,.168,.576,.212,'MB 07','#193355','#f9fffb').rotation.x=-PI/2;
    disc(spot,0,1.226,0,.046,.019,rose);
    disc(spot,0,1.24,0,.022,.019,snow);
    kinetic.push(t=>{
      const q=t%5;
      die.position.y=-.246*pulse(q,.69,1.18,1.56,1.98);
      belt.position.x=-1.483+.814*ramp(q,0,.579)+1.335*ramp(q,2.072,2.972)+.822*ramp(q,4.23,5);
      spot.visible=q>3.08&&q<4.107;
      spot.position.x=.436+.458*ramp(q,3.08,4.107);spot.position.z=.168+.069*sin(q*54);
      serial.visible=q>=4.107;
    });batch(p);batch(belt);batch(die);batch(spot);
  }
  {
    const p=room('burn',2,0,rose,'BI · 老化',4,-1.58,1,.712);
    shadow(p,.349,.055,4.54,2.57);
    for(let i=0;i<3;i++){
      const x=-.987+i*1.382;
      box(p,x,1.12,-.603,1.362,2.068,1.341,paper,.07);
      box(p,x,1.083,.074,1.2,1.563,.065,ink);
      box(p,x,2.025,.072,1.183,.166,.081,slate);
      for(let j=0;j<6;j++)box(p,x-.434+j*.158,2.024,.119,.086,.055,.014,j<4?mint:gold);
      for(let j=0;j<7;j++){
        const y=.46+j*.209;
        box(p,x,y,.12,1.061,.055,.061,steel);
        box(p,x,y+.068,.12,.857,.043,.061,i===0?gold:mint);
      }
    }
    const board=group(p,1.777,.899,0);
    box(board,0,0,.49,1.04,.06,1.019,teal);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)box(board,.299*i,.06,.522+.294*j,.224,.079,.211,navy);
    kinetic.push(t=>{board.position.z=.507-1.402*pulse(t%7,1,2.6,5.1,6.8)});
    batch(board);batch(p);
  }
  {
    const p=tool('test',1,1,teal,'FT · 终测',4);
    monitor(p,-.594,1.596,-.53,mint,1.503,.835);
    for(const x of [-.96,.09,1.017]){
      box(p,x,.996,.246,.87,.087,1.175,x>1?teal:steel);
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)box(p,x+i*.253,1.072,.237+j*.319,.218,.073,.224,ink);
    }
    box(p,.966,1.57,-.414,.879,.943,.332,paper,.048);
    box(p,0,1.883,.126,3.08,.098,.114,slate);
    const head=group(p);
    box(head,0,1.646,.223,.462,.48,.616,teal,.051);
    disc(head,0,1.349,.216,.118,.243,satin);
    box(head,0,1.229,.223,.233,.076,.244,slate);
    kinetic.push(t=>{
      const q=t%5;
      head.position.x=-.96+1.04*pulse(q,.47,1.244,4.28,4.945)+.931*pulse(q,2.48,3.221,4.113,4.839);
      head.position.y=-.076*(pulse(q,.057,.24,.316,.47)+pulse(q,1.302,1.53,2.153,2.425)+pulse(q,3.299,3.525,3.729,3.971));
    });batch(p);batch(head);
  }
  {
    const p=room('ship',2,1,apricot,'OQC · 发运',2,-1.622,1.299,.498,'give');
    const truck=group(p,.659,0,-.307);
    box(truck,0,.414,0,3.39,.239,1.566,slate,.053);
    box(truck,1.13,.943,0,1.054,.945,1.445,ocean,.111);
    box(truck,1.042,1.127,0,.694,.46,1.49,glass,.074);
    box(truck,1.535,1.132,0,.273,.392,1.36,glass,.057);
    box(truck,1.725,.631,0,.099,.189,1.521,paper,.043);
    for(const s of [-1,1]){
      for(const x of [-1.134,1.085]){
        disc(truck,x,.35,s*.756,.277,.171,ink,true);
        disc(truck,x,.35,s*.847,.128,.032,satin,true);
      }
      box(truck,1.244,.759,.753*s,.239,.093,.071,gold);
      box(truck,-.539,.973,s*.68,2.113,.884,.094,paper);
      box(truck,-.539,1.036,s*.731,2.111,.269,.023,apricot);
    }
    box(truck,-.534,1.451,0,2.197,.146,1.479,paper,.044);
    mark(truck,-.551,1.035,.745,1.66,.268,'MAMBO EXPRESS','#f78b24');
    box(p,-1.667,.385,-.312,1.601,.281,1.24,steel,.024);
    for(let i=-3;i<=3;i++)box(p,-1.668+i*.2,.54,-.319,.149,.041,1.06,paper);
    const pallet=group(p);pack(pallet,0,.567,-.283,gold,1.12);
    kinetic.push(t=>{
      pallet.position.x=-2.04+1.863*ramp(t%5,.381,3.56);
      pallet.visible=t%5<3.67;
    });batch(truck);batch(pallet);batch(p);
  }
  for(const lab of [true,false]){
    const p=lab?room('lab',1,-1,orchid,'R&D · 试产',3,-1.424,1.121,.77):
      room('service',2,-1,teal,'EE · 维修',1,-1.689,1.137,.767);
    table(p,.353,-.247,3.961,1.355);
    if(lab){
      monitor(p,1.179,1.374,-.703,orchid,1.38,.914);
      box(p,1.174,.878,-.703,.172,.211,.133,steel);
      disc(p,-.589,.847,-.107,.529,.125,slate);
      box(p,-.593,1.36,-.502,.236,1.22,.24,steel);
      const lens=group(p,-.586,1.611,-.074);
      box(lens,0,0,-.078,.419,.295,.86,orchid,.086);
      disc(lens,0,-.263,.06,.163,.326,ink);
      disc(lens,0,-.423,.06,.114,.091,aqua);
      wafer(p,-.584,.947,-.021,.394);
      for(let i=0;i<3;i++){
        disc(p,.49+i*.331,.893,.126,.12,.236,satin);
        disc(p,.49+i*.331,1.045,.126,.128,.082,[teal,rose,gold][i]);
      }
      kinetic.push(t=>lens.position.y=1.655+.061*sin(t*2.64));batch(lens);
    }else{
      box(p,.385,1.318,-.932,3.613,1.012,.105,slate);
      for(let j=0;j<10;j++){
        const x=-1.098+.329*j;
        disc(p,x,1.542,-.85,.115,.064,gold,true);
        box(p,x,1.328,-.804,.067,.398,.096,satin);
        box(p,x,1.193,-.808,.113,.3,.112,[teal,ocean,apricot][j%3]);
      }
      box(p,-.989,.904,-.215,.758,.258,.522,rose,.046);
      box(p,-.989,1.086,-.215,.366,.091,.124,ink);
      for(let i=0;i<4;i++){
        disc(p,.113+i*.385,.93,-.11,.148,.299,steel);
        disc(p,.113+i*.385,1.138,-.11,.071,.139,ink);
      }
      person(p,0,1.806,1.183,-1.159,'give',true);
    }
    batch(p);
  }
  {
    const p=room('meeting',0,1,0x3677d5,'交接 · 良率',5,-1.751,.676,.578,'wave');
    person(p,4,1.73,.832,-1.12,'work',true);
    person(p,0,1.583,-.615,-.93,'take',true);
    box(p,0,1.238,-1.568,3.213,1.714,.161,ink,.064);
    paint(p,0,1.246,-1.483,3.022,1.544,(c,w,h)=>{
      c.fillStyle='#153d60';c.fillRect(0,0,w,h);
      c.scale(.01,.01);c.fillStyle='#8af9f1';c.font='bold 18px "Segoe UI"';c.fillText('SHIFT   /   FPY',19,26);
      c.strokeStyle='#3d6587';c.lineWidth=1;
      for(let i=0;i<5;i++){c.beginPath();c.moveTo(17,44+i*22);c.lineTo(284,44+i*22);c.stroke()}
      c.strokeStyle='#ffe76a';c.lineWidth=3;c.beginPath();
      for(let j=0;j<13;j++){
        const y=[77,80,69,72,86,115,99,70,63,58,60,49,52][j],x=20+j*22;
        c.fillStyle=j===5?'#f35a84':'#23a099';c.fillRect(x-5,133-22-10*sin(j),10,22+10*sin(j));
        c.lineTo(x,y);
      }
      c.stroke();
    });
    table(p,0,.391,2.379,1.416,.643);
    for(const x of [-.67,.681]){
      box(p,x,.717,.363,.607,.034,.418,slate);
      box(p,x,.728,.363,.536,.034,.355,paper);
      disc(p,x,.81,.827,.095,.234,orchid);
    }
    batch(p);
  }
  // Fixed handover points, with dwell to move a tote between the vehicle
  // deck and the dock. In manual mode the same route uses a pushed cart.
  const shuttle=group(plant),body=group(shuttle),trolley=group(shuttle),carrier=group(shuttle);
  for(const x of [-11,-5.5]){
    const pickup=group(base,x,0,-4.043);
    box(pickup,0,.233,0,1.04,.301,.54,steel);
    for(let j=-3;j<=3;j++)box(pickup,j*.14,.388,0,.09,.038,.521,paper);
    batch(pickup);
  }
  shadow(shuttle,0,0,1.86,1.21,.054);
  box(body,0,.224,0,1.211,.206,.764,apricot,.069);
  box(body,0,.337,0,1.168,.12,.763,paper,.043);
  for(let i=-3;i<=3;i++)box(body,.137*i,.404,0,.094,.03,.713,steel);
  for(const s of [-1,1]){
    box(body,s*.56,.292,0,.12,.117,.509,ink,.034);
    box(body,s*.623,.296,0,.029,.061,.312,aqua);
    for(const x of [-.364,.364]){
      disc(body,x,.164,.373*s,.12,.09,navy,true);
      disc(body,x,.164,.429*s,.059,.032,steel,true);
      disc(trolley,x,.134,.373*s,.107,.075,slate,true);
    }
    box(trolley,-.506,.468,.306*s,.042,.26,.043,steel);
  }
  disc(body,.496,.451,.231,.097,.089,ink);
  disc(body,.496,.498,.231,.086,.017,aqua);
  box(body,0,.321,.39,.75,.124,.031,navy);
  box(body,0,.321,.41,.66,.049,.014,aqua);
  const handle=new V(-.502,.594,0);
  disc(trolley,handle.x,handle.y,0,.021,.677,ink,true);
  box(trolley,0,.335,0,1.161,.146,.772,teal,.036);
  const walker=person(shuttle,1,-.883,0,PI/2,'push',true);
  walker.a.position.y=.021;
  pack(carrier,0,.424,0,gold,1.138);
  for(let i=0;i<7;i++)box(carrier,.029*i-.089,.644,.29,.013,.089,.012,ink);
  batch(body);batch(carrier);batch(trolley);
  const shuttleAnchor=group(shuttle,0,1.18,0),target=new T.Mesh(geom('car',()=>new T.BoxGeometry(1.531,1,.973)),new T.MeshBasicMaterial({visible:false}));
  target.name='agv';target.position.y=.517;shuttle.add(target);hits.unshift(target);
  zones.agv={id:'agv',p:shuttle,anchor:shuttleAnchor,x:-11,z:-3};
  // The line starts at the north-east tangent. Distances are accumulated,
  // not sampled by frame, so the vehicle keeps its speed through curves.
  const north=track.find(o=>o.len>20&&o.z<0);
  const first=north.from+2,drop=5.5,step=2.11,stop=2.36;
  const arrived=group(base,-5.5,0,-4.035);
  pack(arrived,0,.3956,0,gold,1.138);batch(arrived);
  function vehicle(t){
    const auto=state.mode!=='manual',time=t%(length/step+2*stop);
    body.visible=auto;trolley.visible=!auto;walker.a.visible=!auto;
    const u=time-stop-drop/step,d=step*(time-min(stop,time)-clip(u,0,stop));
    const dist=(first+d)%length,sec=track.find(o=>dist<o.from+o.len)||track.at(-1);
    shuttle.position.set(sec.x+(dist-sec.from)*cos(sec.a),0,sec.z+(dist-sec.from)*sin(sec.a));
    // The route is a rounded rectangle. Interpolate tangent directions on
    // the small corner segments so the operator and handle turn together.
    const turn=sec.len<1?PI/24*((dist-sec.from)/sec.len-.5):0;
    shuttle.rotation.y=-sec.a-turn;
    zones.agv.x=shuttle.position.x;zones.agv.z=shuttle.position.z;
    carrier.visible=u<stop;
    arrived.visible=u>=stop&&u<stop+6;
    carrier.position.z=-1.022*(1-ramp(time,.21,stop-.147))-1.035*ramp(u,.23,stop-.123);
    const onDeck=1-clip(abs(carrier.position.z)/1.022);
    carrier.position.y=-.0284+onDeck*(auto?.012:.001);
    walker.distance=d;
    const remaining=min(d,abs(d-drop),length-d);
    walker.walk=ramp(remaining,0,.194);
  }
  let W=1,H=1,clock=0,travelTime=0,last=0,frame,disposed=false,near='',follow='',drag=null;
  let lastShadow=-Infinity,pressHold=false;
  const reduced=scope.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  const full={x:0,z:0,y:.744,yaw:.23,pitch:.855,zoom:1};
  const aim={...full},now={...full};
  const cast=new Map(),point=new V(),picker=new T.Raycaster();
  const listen=[];
  function add(name,cb,opts){
    canvas.addEventListener(name,cb,opts);
    listen.push(()=>canvas.removeEventListener(name,cb,opts));
  }
  function fit(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h||w===W&&h===H)return;
    W=w;H=h;renderer.setPixelRatio(min(scope.devicePixelRatio||1,1.51));renderer.setSize(w,h,false);
  }
  function focus(id,close=true){
    const bay=zones[id];
    if(!bay||!close){reset();return}
    if(id==='agv'&&near!=='agv')travelTime=0;
    near=id;follow=id;
    Object.assign(aim,{x:bay.x,z:bay.z+.159,y:id==='agv'?.782:.992,yaw:id==='agv'?.11:.21,pitch:id==='agv'?.658:.39,zoom:id==='agv'?1.30:1.045});
  }
  function reset(){near=follow='';Object.assign(aim,full)}
  function setState(input){
    Object.assign(state,input);
    for(const b of Object.values(zones)){
      if(!b.light)continue;
      b.light.color.set(state.hold&&state.active===b.id?rose:state.active===b.id?gold:state.done?.includes(b.id)?mint:steel);
      b.light.emissive.copy(b.light.color);
    }
  }
  // The camera can see adjacent stations even when following the cart.
  // Keep one complete, articulated rig per uniform and snapshot its joint
  // transforms for each worker. The foreground is posed last so a reused
  // rig cannot steal another worker's expression or station assignment.
  const background=new Map();
  function getCast(item){
    if(cast.has(item.index))return cast.get(item.index);
    const actor=scope.makeCrew(plant,item.index,true);
    actor.root.scale.setScalar(scale);
    cast.set(item.index,actor);
    const capacity=crew.filter(c=>c.index===item.index).length;
    const parts=[];
    // A neutral copy for colleagues, independent of the speaker's dynamic
    // canvas. All the other materials and geometry are shared as-is.
    actor.expression?.('soft',0,0);
    actor.root.traverseVisible(source=>{
      if(!source.isMesh)return;
      let material=source.material;
      if(material.map){
        const original=material.map.image,still=document.createElement('canvas');
        still.width=original.width;still.height=original.height;
        still.getContext('2d').drawImage(original,0,0);
        material=material.clone();
        material.map=new T.CanvasTexture(still);
        material.map.colorSpace=source.material.map.colorSpace;
        material.map.anisotropy=source.material.map.anisotropy;
      }
      const mesh=new T.InstancedMesh(source.geometry,material,capacity);
      mesh.name=source.name;mesh.count=0;mesh.visible=false;
      // Cull by worker below, never by the previous pose of a moving hand.
      mesh.frustumCulled=false;
      plant.add(mesh);parts.push({source,mesh});
    });
    background.set(item.index,{parts,count:0});
    actor.root.visible=false;
    return actor;
  }
  function posePerson(item,t,speech,front){
    const actor=getCast(item),{root}=actor;
    root.position.copy(item.a.getWorldPosition(point));
    root.rotation.y=item===walker?shuttle.rotation.y+item.heading:item.heading;
    root.visible=front;
    factoryPose(actor,item,t,speech,front);
    if(!front){
      const batch=background.get(item.index);
      root.updateMatrixWorld(true);
      for(const {source,mesh} of batch.parts)mesh.setMatrixAt(batch.count,source.matrixWorld);
      batch.count++;
    }
  }
  function inFrame(item){
    // The standing character, hands and ears fit within one world unit
    // of this centre. The camera uses an orthographic projection.
    item.a.getWorldPosition(point);
    point.y+=.82;point.applyMatrix4(camera.matrixWorldInverse);
    return abs(point.x)<camera.right+1&&abs(point.y)<camera.top+1;
  }
  const down=new V(0,-1,0);
  function attitude(fingers,back){
    const y=fingers.normalize().negate(),x=y.clone().cross(back).normalize();
    return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,x.clone().cross(y)));
  }
  const rot=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
  // Solve in the jacket frame. The elbow pole bends out of the torso and
  // a palm frame sets wrist roll independently of the forearm orientation.
  function reach(arm,destination,palm,pole){
    const {shoulder,elbow,hand}=arm;
    const axis=destination.sub(shoulder.position),d=clip(axis.length(),.111,.459);
    axis.normalize();
    const stretch=max(0,d-.402),upper=.20+stretch*.62,lower=.224+stretch*.38;
    const along=(upper*upper-lower*lower+d*d)/(2*d);
    pole.addScaledVector(axis,-axis.dot(pole)).normalize();
    const upperDir=axis.clone().multiplyScalar(along).addScaledVector(pole,Math.sqrt(max(0,upper*upper-along*along)));
    const lowerDir=axis.multiplyScalar(d).sub(upperDir).normalize();
    const forearm=new T.Quaternion().setFromUnitVectors(down,lowerDir);
    shoulder.quaternion.setFromUnitVectors(down,upperDir.normalize());
    elbow.position.y=-upper;elbow.quaternion.copy(shoulder.quaternion).invert().multiply(forearm);
    hand.position.y=-lower;
    hand.quaternion.copy(forearm).invert().multiply(palm);
  }
  function pushCart(rig){
    // Use distance, not time. During stance the shoe travels exactly as
    // far backwards in the jacket frame as the cart travels forwards.
    const stride=.18,walk=walker.walk,cycle=walker.distance/(4*stride*scale);
    const {body,waist,legs}=rig;
    body.position.y=-.04*cos(tau*cycle)**2*walk;
    body.position.x=.018*sin(tau*cycle)*walk;
    waist.rotation.x=.067+.018*walk;waist.rotation.z*=.32;
    for(const {s,hip,ankle,trouser} of legs){
      const u=(cycle+(s>0?.5:0))%1;
      const z=stride*walk*(u<=.5?1-4*u:2*ss(2*u-1)-1);
      const drop=hip.position.y+body.position.y-.12-.066*walk*max(0,-sin(tau*u))**2;
      hip.rotation.x=-atan2(z,drop);
      ankle.position.y=-hypot(z,drop);
      ankle.quaternion.copy(hip.quaternion).invert().multiply(rot(0,s*.082,0));
      const k=-ankle.position.y/.268;
      trouser.position.y=-.117*k;trouser.scale.y=.208*k;
    }
  }
  function factoryPose(actor,item,t,speech,front){
    // Never jump to the narration clock or a theatre pose on speech edges.
    actor.pose?.(t,'idle',1,speech,true);
    const rig=actor.rig,{head,waist,arms,handPose}=rig,{action,button,reader}=item;
    const q=t+item.phase,bob=sin(q*2.27),talk=ss(item.talk),alarm=ss(item.alarm);
    const onCart=item===walker,sign=action==='take'?-1:1;
    const wave=action==='wave',meet=item.a.parent===zones.meeting.p;
    const checking=button?pulse(q%4.2,.26,1.06,2.83,3.61)*(1-alarm)*(1-talk):0;
    const push=pulse(q%4.2,1.17,1.52,1.92,2.27)*checking;
    const scan=reader?pulse(q%5,.2,1.2,2.7,3.58)*(1-talk):0;
    waist.position.y=.388+.008*sin(q*2.8);
    waist.rotation.set(0,0,.014*sin(q*3.7));
    if(onCart)pushCart(rig);
    else {
      // The cart operator's suit is also reused by a stationary engineer.
      for(const {ankle,trouser} of rig.legs){
        ankle.position.y=-.268;trouser.position.y=-.117;trouser.scale.y=.208;
      }
      waist.rotation.x=.038+.059*checking-.074*alarm;
      waist.rotation.y=-.134*item.heading*talk;
      waist.rotation.z+=.018*bob;
    }
    const facing=.63*sin(now.yaw-item.heading);
    head.rotation.x=-.107+.028*bob+.061*checking+.047*talk*sin(5.6*q)+.039*alarm+.172*scan;
    head.rotation.y=onCart?0:.06*sin(1.91*q)+facing*(.21+.52*talk)-.107*scan;
    head.rotation.z=.033*bob-.078*alarm;
    const blink=(t+item.phase)%3.53<.111;
    const face=blink?'blink':alarm>.25?'worried':checking+scan>.5?'focus':wave?'soft':'idle';
    if(front)actor.expression?.(face+(speech?.mouth?'/'+speech.mouth:''),head.rotation.y,(checking+scan)*.35);
    for(const arm of arms){
      const {s}=arm;
      const position=new V(s*(.363+.012*bob),-.049,.092+.023*sin(q*2.6+s));
      const palm=rot(-.17,s*1.32,.094*s);
      const pole=new V(.72*s,-1,-.26);
      handPose?.(s,'rest',1,null);
      function gesture(to,rotation,style,w=1){
        if(w<=0)return;
        position.lerp(to,w);palm.slerp(rotation,w);handPose?.(s,style,w,null);
      }
      if(reader&&s<0){
        const grip=new V(-.25,.107+.083*scan,.317+.062*scan);
        const sight=rot(.34-.16*scan,.106+.14*scan*bob,0);
        reader.position.copy(waist.localToWorld(grip.clone()));
        item.a.worldToLocal(reader.position);
        reader.quaternion.copy(waist.quaternion).multiply(sight);
        const wrist=sight.multiply(rot(0,0,PI/2)).multiply(rot(-PI/2,0,0));
        gesture(grip.sub(new V(0,-.046,-.051).applyQuaternion(wrist)),wrist,'rail');
      }else if(onCart){
        const handlePoint=shuttle.localToWorld(handle.clone().setZ(-s*.197));
        const grip=waist.worldToLocal(handlePoint);
        const wrist=rot(-PI/2,0,0);
        gesture(grip.sub(new V(0,-.046,-.051).applyQuaternion(wrist)),wrist,'rail');
      }else{
        const guide=reader?s>0&&talk>0:sign===s;
        if(wave&&guide){
          // Keep the greeting below the ears and outboard of the hood.
          const swing=sin(q*6.45);
          gesture(new V(s*(.574+.029*swing),.369+.024*bob,.18),
            attitude(new V(s*(.29+.33*swing),1,.35),new V(0,0,-1)),'wave');
        }else if(button&&s<0){
          // Approach over the near edge. Keep the finger above the bezel
          // until the palm is aligned with the green enable switch.
          const target=item.a.parent.localToWorld(button.clone());
          const tip=waist.worldToLocal(target);
          tip.y+=.006+.065*(1-push);
          const finger=rot(-1.21+.26*push,.208-.074*push,0);
          const centre=tip.sub(new V(.0555,-.148,.016).applyQuaternion(finger));
          gesture(new V(-.404,.343,.226),rot(-1.78,-.49,0),'cup');
          gesture(centre,finger,'press',checking);
          pole.y=.049;
        }else if(!reader&&!button&&guide&&!wave){
          const point=action==='work'&&!meet;
          const sweep=.5+.5*sin(q*2.15);
          gesture(new V(s*(.361+.081*sweep),.158+.077*sweep,.291),
            attitude(new V(s*.36,.24+.21*sweep,.86),new V(s*.92,-.41,0)),point?'point':'cup',
            .65+.35*sweep);
        }
        if(guide&&!wave){
          gesture(new V(s*(.414+.039*bob),.218+.037*sin(4.6*q),.342),
            attitude(new V(s*.42,.26+.16*bob,1),new V(s*.79,-.76,0)),'cup',talk);
        }
        if(alarm)gesture(new V(s*.446,.316+.017*bob,.239),
          attitude(new V(s*.178,.741,.755),new V(s*.44,0,-1)),'wave',alarm);
      }
      reach(arm,position,palm,pole);
    }
  }
  function animateStaff(t,inClose,dt){
    const active=zones[near]?.staff,speech=inClose?scope.factorySpeech?.():null;
    for(const actor of cast.values())actor.root.visible=false;
    for(const batch of background.values())batch.count=0;
    const front=[];
    for(const item of crew){
      const {a}=item;
      if(!a.visible||!a.parent.visible){item.talk=item.alarm=0;continue}
      a.rotation.y=item.heading;
      const speaking=item===active&&!!speech,alarm=state.hold&&item===zones.bond.staff;
      item.talk=clip((item.talk||0)+(speaking&&!alarm?1:-1)*dt*2.46);
      item.alarm=clip((item.alarm||0)+(alarm?1:-1)*dt*2.95);
      if(inClose&&a.parent===zones[near].p)front.push(item);
      else if(inFrame(item))posePerson(item,t,null,false);
    }
    for(const {parts,count} of background.values()){
      for(const {mesh} of parts){
        mesh.visible=count>0;mesh.count=count;
        if(count)mesh.instanceMatrix.needsUpdate=true;
      }
    }
    for(const item of front)posePerson(item,t,item===active?speech:null,true);
  }
  function selection(x,y){
    const rect=canvas.getBoundingClientRect();
    picker.setFromCamera({x:2*(x-rect.left)/rect.width-1,y:1-2*(y-rect.top)/rect.height},camera);
    return picker.intersectObjects(hits,false).find(hit=>hit.object.parent.visible)?.object.name;
  }
  const fingers=new Map(),span=()=>{const [a,b]=[...fingers.values()];return hypot(a.x-b.x,a.y-b.y)};
  add('pointerdown',e=>{
    if(e.button!==0)return;
    canvas.setPointerCapture?.(e.pointerId);
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(fingers.size===1)drag={x:e.clientX,y:e.clientY,a:aim.yaw,b:aim.pitch,moved:false};
    else if(fingers.size===2&&drag){drag.moved=true;drag.span=max(2,span());drag.zoom=aim.zoom}
  });
  function zoom(next){aim.zoom=clip(next,.7,near?2.38:3.3)}
  add('wheel',e=>{e.preventDefault();zoom(aim.zoom*Math.exp(-.00124*e.deltaY))},{passive:false});
  add('pointermove',e=>{
    if(!drag||!fingers.has(e.pointerId))return;
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(fingers.size>1){zoom(drag.zoom*span()/drag.span);return}
    if(drag.span)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(hypot(dx,dy)>4)drag.moved=true;
    if(!drag.moved)return;
    aim.yaw=drag.a-.0068*dx;aim.pitch=clip(drag.b+.0058*dy,.215,1.441);
  });
  const up=e=>{
    fingers.delete(e.pointerId);
    if(fingers.size)return;
    const click=drag&&!drag.moved;drag=null;
    if(click&&e.type==='pointerup'){
      const id=selection(e.clientX,e.clientY);
      if(id)onSelect?.(id);
    }
  };
  add('pointerup',up);add('pointercancel',up);add('lostpointercapture',up);
  let mix=0;
  function draw(ms){
    if(disposed)return;
    frame=requestAnimationFrame(draw);
    if(document.hidden||!canvas.clientWidth||!canvas.clientHeight){last=0;return}
    if(last&&ms-last<15)return;
    const dt=last?clip((ms-last)/1000,0,.083):1/60;last=ms;
    if(!state.paused){
      const tick=dt*(Number(state.speed)||1);
      clock+=tick;travelTime+=tick*(state.mode==='manual'?.582:1);
    }
    for(const update of kinetic)update(clock);
    vehicle(travelTime);
    if(follow==='agv'){aim.x=zones.agv.x;aim.z=zones.agv.z}
    const rate=reduced?1:1-Math.exp(-dt*8.7);
    for(const key of Object.keys(aim))now[key]+=(aim[key]-now[key])*rate;
    mix+=((near?1:0)-mix)*rate;
    const {x,y,z,yaw,pitch,zoom}=now,aspect=W/H;
    const c=abs(cos(yaw)),s=abs(sin(yaw));
    const farSpan=max((32*c+19*s)/aspect,(19*c+32*s)*sin(pitch)+3.8*cos(pitch));
    const zoomSpan=max((6.35*c+4.97*s)/aspect,(4.96*c+6.24*s)*sin(pitch)+2.94*cos(pitch));
    const height=((1-mix)*farSpan+mix*zoomSpan)/zoom,width=height*aspect;
    Object.assign(camera,{left:-width/2,right:width/2,bottom:-height/2,top:height/2});
    camera.updateProjectionMatrix();
    camera.position.set(x+50*cos(pitch)*sin(yaw),y+50*sin(pitch),z+50*cos(pitch)*cos(yaw));
    camera.lookAt(x,y,z);camera.updateMatrixWorld();
    const close=near&&mix>.824&&hypot(x-aim.x,z-aim.z)<1.62;
    for(const b of Object.values(zones)){
      // Leave the whole floor visible during a pan. Lower the other bays
      // gradually at the end of a dolly so nearby walls do not block the lens.
      const occludes=near==='agv'&&b.z-z>1.65&&b.z-z<8;
      const mask=close&&b.id!==near&&b.id!=='agv'&&(near!=='agv'||occludes);
      b.p.position.y+=((mask?-2.84:0)-b.p.position.y)*rate;
      b.p.visible=b.p.position.y>-2.69;
      if(b.status)b.status.visible=b.id===state.active||state.done?.includes(b.id);
      if(b.light)b.light.emissiveIntensity=b.id===state.active?.41+.28*sin(4.1*clock):.08;
    }
    animateStaff(clock,close,state.paused?0:dt);
    if(ms-lastShadow>108||state.hold!==pressHold){
      renderer.shadowMap.needsUpdate=true;
      lastShadow=ms;pressHold=state.hold;
    }
    renderer.render(scene,camera);
    for(const b of Object.values(zones)){
      if(b.id!=='agv')b.anchor.position.y=close?2.62:1.94;
      else b.anchor.position.y=close?1.393:.87;
      const v=b.anchor.getWorldPosition(point).project(camera);
      const px=(v.x+1)*W/2,py=(1-v.y)*H/2;
      const show=(!close||b.id===near)&&px>23&&px<W-23&&py>18&&py<H;
      onLabel?.(b.id,px,py,show);
    }
  }
  function dispose(){
    disposed=true;cancelAnimationFrame(frame);observer?.disconnect();listen.forEach(off=>off());
    function release(item){
      if(!item||built.has(item))return;
      built.add(item);item.dispose();
    }
    scene.traverse(o=>{
      if(o.isInstancedMesh)release(o);
      release(o.geometry);
      for(const mat of [].concat(o.material||[])){release(mat.map);release(mat)}
    });
    paints.forEach(release);geos.forEach(release);release(flat);scene.clear();
    renderer.dispose();
  }
  const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(fit);
  observer?.observe(canvas);fit();setState({});frame=requestAnimationFrame(draw);
  return {focus,setState,resize:fit,dispose,reset};
};
})(typeof window==='undefined'?globalThis:window);
