function createLab3D(canvas,pins,onTerm,onSite,onOperator){
  const T=THREE, V=T.Vector3, scene=new T.Scene(), camera=new T.OrthographicCamera(-6,6,3,-3,.05,100);
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.45));
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap;
  const hemi=new T.HemisphereLight(0xf3f9ff,0x9eb2e2,1.88);
  const sun=new T.DirectionalLight(0xfffbef,2.12);
  sun.position.set(-4,10,5);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-11,right:11,top:10,bottom:-10,near:1,far:28});
  sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.014;sun.shadow.bias=-.00018;
  const back=new T.DirectionalLight(0xb0e4ff,1.55);back.position.set(2,5,-5);
  const fill=new T.DirectionalLight(0xd5e8ff,.64);fill.position.set(6,3,4);
  scene.add(sun,hemi,back,fill);
  let mats=new Map(), geos=new Map();
  function material(c){
    if(c?.isMaterial)return c;
    if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.39,metalness:.11}));
    return mats.get(c);
  }
  function geometry(key,build){if(!geos.has(key))geos.set(key,build());return geos.get(key)}
  function mesh(parent,geo,c,x,y,z){
    const o=new T.Mesh(geo,material(c));o.position.set(x,y,z);o.castShadow=!o.material.transparent;o.receiveShadow=true;parent.add(o);return o;
  }
  function box(p,x,y,z,w,h,d,c,r=.06){
    const radius=Math.min(r,w*.36,h*.36,d*.36);
    const geo=geometry([w,h,d,radius].join(':'),()=>radius>.003?new T.RoundedBoxGeometry(w,h,d,1,radius):new T.BoxGeometry(w,h,d));
    return mesh(p,geo,c,x,y,z);
  }
  function cyl(p,x,y,z,rt,rb,h,c,seg=40){
    return mesh(p,geometry(`c${rt}:${rb}:${h}:${seg}`,()=>new T.CylinderGeometry(rt,rb,h,seg)),c,x,y,z);
  }
  function ring(p,x,y,z,r,w,c){
    const m=mesh(p,geometry(`r${r}:${w}`,()=>new T.TorusGeometry(r,w,8,60)),c,x,y,z);m.rotation.x=Math.PI/2;return m;
  }
  function wire(p,points,r,c){
    const path=new T.CatmullRomCurve3(points.map(v=>new V(...v)));
    return mesh(p,new T.TubeGeometry(path,32,r,8,false),c,0,0,0);
  }
  function group(p,x=0,y=0,z=0){
    const o=new T.Group();p.add(o);o.position.set(x,y,z);return o;
  }
  function label(p,x,y,z,w,h,text,color='#30486e',bg='#f5faff'){
    const surface=document.createElement('canvas');
    surface.width=512;surface.height=Math.round(512*h/w);
    const ctx=surface.getContext('2d');
    ctx.fillStyle=bg;ctx.fillRect(0,0,surface.width,surface.height);
    ctx.font=`bold ${Math.round(surface.height*.67)}px Arial, Microsoft YaHei`;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle=color;ctx.fillText(text,256,surface.height*.54,486);
    const tex=new T.CanvasTexture(surface);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    const obj=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}),x,y,z);obj.castShadow=false;return obj;
  }
  const white=0xf0f6ff, blue=0x2564dd, trim=0x52698c, black=0x182e4b, pale=0xc0d0e7;
  const kit={box,cyl,ring,wire,label,mesh,group,material};
  const shadow=document.createElement('canvas');shadow.width=shadow.height=256;
  const ctx=shadow.getContext('2d'),grad=ctx.createRadialGradient(128,128,20,128,128,128);
  grad.addColorStop(0,'#214887a6');grad.addColorStop(.65,'#37538553');grad.addColorStop(1,'#44609800');ctx.fillStyle=grad;ctx.fillRect(0,0,256,256);
  const ground=new T.Mesh(new T.PlaneGeometry(15,9),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false}));
  ground.rotation.x=-Math.PI/2;scene.add(ground);
  const floor=new T.Mesh(new T.PlaneGeometry(200,200),new T.ShadowMaterial({opacity:.145,color:0x305288}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
  const grid=new T.GridHelper(130,130,0x76a0ce,0x8ab1df);grid.material.transparent=true;grid.material.opacity=.19;grid.material.depthWrite=false;scene.add(grid);
  let root,platform,inside,exterior,enclosure,shiftCrew,liveState,update,station,config,view='work',showPins=true,handles=[],curing=false;
  let time=0,anim=0,dirty=true,frame=null;
  function base(p){
    box(p,0,-.32,0,9.56,.61,4.88,white,.15);
    box(p,0,-.014,0,9.31,.05,4.68,pale,.023);
    box(p,0,-.64,0,9.24,.14,4.62,trim,.06);
    box(p,0,-.49,2.445,9.25,.066,.014,blue,0);
    for(const s of [-1,1]){
      for(const v of [-1,1])cyl(p,s*4.13,-.787,v*1.79,.32,.28,.18,black);
      for(let i=0;i<10;i++)box(p,s*(3.09+i*.134),-.238,2.446,.059,.226,.018,trim,.005);
      for(let z=-1.9;z<=2;z+=.98)box(p,s*4.783,-.277,z,.02,.26,.74,0x9baecd);
      for(let i=0;i<5;i++)cyl(p,s*4.46,.025,-1.86+i*.92,.052,.05,.034,trim,12);
    }
    box(p,0,-.244,2.45,1.07,.236,.03,black);
    for(let i=0;i<4;i++)box(p,-.34+i*.22,-.246,2.47,.158,.093,.03,i===3?0xffbd4e:0x38eaca);
    label(p,-1.95,-.23,2.451,1.43,.25,'CHIP LAB');
    for(let i=0;i<9;i++)box(p,1.16+i*.139,-.24,2.45,.081,.19,.02,i%2?black:0xffb42d,0).rotation.z=-.35;
  }
let campus=null,badges=[],manual=false;
  const mix=(a,b,x)=>a.map((v,i)=>v+(b[i]-v)*x);
  const sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  function closeUp(s){
    if(station.id!=='bonding')return stationClose(station.id,s);
    const {px,pz,bx,bz,ux,uz,cx,cz,fx,fz,rx,rz}=BondModel.P;
    const old=config.old===config.tip?(config.tip==='flat'?'edge':'flat'):config.old;
    const bay=k=>rx+BondModel.slots[k]*BondModel.P.gap;
    const star=config.part==='die'&&config.pattern==='star';
    const frames=[
      [0,-2.23,1.43,-.16,.18,.36,6.24],[1.23,bay(old),1.01,rz,.39,.54,2.41],[1.76,bay(old),1.04,rz,.39,.54,2.3],
      [2.52,(bay(old)+bay(config.tip))/2,1.22,rz,.36,.55,3.38],[3.21,bay(config.tip),1.01,rz,.37,.53,2.29],[3.9,bay(config.tip),1.01,rz,.37,.53,2.29],[4.86,cx-.37,1.12,cz+.55,.04,.58,4.65],
      [5.55,cx,.83,cz,.08,1.006,3.64],[9.7,cx,.84,cz,.12,.988,3.48],
      [10.97,fx,1.203,fz,.16,.562,3.48],[14.21,fx,1.09,fz,.189,.547,3.14],
      [15.08,BondModel.P.gx,1.175,BondModel.P.gz,.154,.571,3.72],[15.81,BondModel.P.gx,1.174,BondModel.P.gz,.14,.52,3.59],
      [16.83,bx,1.13,bz,.12,.357,3.7],[19.46,bx,1.125,bz,.125,.37,3.46],
      [20.73,bx-.56,1.46,bz-.4,.19,.46,4.44],[21.6,bx-.56,1.46,bz-.4,.19,.46,4.44],
      [23,bx+.6,1.413,bz+.568,.2,.43,4.26],[24.51,bx+.6,1.413,bz+.568,.2,.43,4.26],
      [25.3,bx,1.37,bz,.27,.42,3.65],
      [26.34,bx,.898,bz,.24,star?.8:.33,star?1.69:1.93],[28.41,bx,.87,bz,.28,star?.84:.35,star?1.48:1.78],
      [29.21,bx,.84,bz,.084,.89,2.218],[29.72,bx,.84,bz,.082,.913,2.174],
      [30.25,px,1,.1,.22,.55,5.69],
      [31.46,px,1.01,pz,.19,.29,2.21],[33.32,px,1.04,pz,.19,.29,2.17],[34.8,px,1.36,pz,.18,.31,3.62],
      [35.78,(px+ux)/2,1.48,(pz+uz)/2,.03,.32,4.24],
      [36.97,ux,1.38,uz,-.21,.195,2.33],[38.19,ux,1.38,uz,-.18,.193,2.28],
      [39.05,(ux+bx)/2,1.46,(uz+bz)/2,.04,.35,4.49],
      [40,bx,1.17,bz,.29,.221,3.3],[41.72,bx,.841,bz,.29,.164,1.6],[42.95,bx,.841,bz,.29,.164,1.6],[44.9,bx,.948,bz,.39,.55,2.594]];
    let i=1;while(i<frames.length-1&&s>frames[i][0])i++;
    const a=frames[i-1],d=frames[i];
    const lens=mix(a,d,sm((s-a[0])/(d[0]-a[0]))).slice(1);
    if(frame&&frame.s===s){
      // Follow the moving tool on transfers, leaving the pad in frame during dispense.
      const track=(x,z,weight)=>{lens[0]+=(x-lens[0])*weight;lens[2]+=(z-lens[2])*weight};
      const ramp=(a,b,c,d)=>sm((s-a)/(b-a))*(1-sm((s-c)/(d-c)));
      track(frame.headX,frame.headZ,.88*ramp(.15,1.03,3.92,4.85));
      track(frame.headX+BondModel.P.probe,frame.headZ,.48*ramp(16.22,16.96,19.25,19.94));
      track(frame.headX+BondModel.P.cam,frame.headZ,.55*ramp(20.05,20.71,23.85,24.63));
      track(frame.dispX,frame.headZ,.45*ramp(25.48,26.1,28.35,28.77));
      track(frame.headX,frame.headZ,.91*ramp(30.02,30.89,43.88,44.58));
      lens[1]+=(frame.tipY+.04-lens[1])*.38*ramp(33.08,34.7,40.45,41.79);
      lens[1]+=frame.stock*.76*(ramp(16.11,16.7,29.49,29.95)+ramp(40,41.5,44.44,44.99));
    }
    return lens;
  }
  function fly(t){
    const i=Math.min(4,Math.floor(t/6)),p=campus.centers[i],q=campus.centers[Math.min(i+1,4)];
    // Ease into the receiving operator before the hand-off ends, then pull out to the machine.
    const u=t%6,step=sm((u-3.64)/2.36),rx=1-sm((u-1.07)/1.02)+(i<4?sm((u-5.24)/.76):0);
    const cam=[p.x+(q.x-p.x)*step-1.21*rx,1.18+.38*rx,p.z+(q.z-p.z)*step-.07*rx,.18*Math.cos(t*.43)+.11*rx,.35-.16*rx,5.66-2.28*rx];
    return mix(cam,[0,1.12,0,.125,.5,10.24],sm((t-27.87)/2));
  }
  function dispose(){
    if(!root)return;
    const seen=new Set();
    root.traverse(item=>{
      if(item.geometry&&!seen.has(item.geometry)){item.geometry.dispose();seen.add(item.geometry)}
      for(const m of [].concat(item.material||[]))if(!seen.has(m)){m.map?.dispose();m.dispose();seen.add(m)}
    });
    mats.clear();geos.clear();scene.remove(root);pins.replaceChildren();handles=[];
  }
  function addPin(obj,caption,dx,dy,term=caption,mode='work'){
    const b=document.createElement('button');b.type='button';b.className='tag';
    b.textContent=caption;b.title='查看'+term;
    const leader=document.createElement('i');b.append(leader);pins.append(b);
    b.addEventListener('click',()=>onTerm(term));
    handles.push({b,obj,dx,dy,mode,leader});
  }
  kit.pin=addPin;
function mount(data,cfg){
    dispose();enclosure=shiftCrew=liveState=null;station=data;config=cfg;curing=false;campus=null;badges=[];time=0;
    root=group(scene);platform=group(root);exterior=group(root);inside=group(root);
    if(station.id==='campus'){
      campus=buildCampus(inside,kit);update=campus.update;
      badges=station.steps.map((item,i)=>{
        const btn=document.createElement('button');btn.className='site';btn.dataset.site=i;
        btn.style.setProperty('--site',item.color);
        btn.innerHTML='<b>0'+(i+1)+'</b>'+item.name;
        btn.onclick=()=>onSite(i);pins.append(btn);return btn;
      });
    }else{
      base(platform);
      if(station.id==='bonding'){
        platform.scale.set(1.2,1,1.73);
        enclosure=buildBonderCase(exterior,kit);
        shiftCrew=makeStationCrew(exterior,enclosure.userData.station,kit);
        update=buildBonding(inside,kit,cfg);
      }else{buildHousing(exterior,kit,station);update=buildOtherStage(station.id,inside,kit)}
    }
    frame=null;dirty=true;
  }
  const focus={x:0,y:1.42,z:0,az:.36,pitch:.47,zoom:1};
  let tween=null,span=7.6,width=1,height=1;
  function shellShot(){
    // Project the whole bay from the machine side of the pendant. Looking
    // from the opposite side would put the hood between lens and display.
    const main=[-4.47,-.59,3.25,.451,.165,18.84];
    const desk=[-10.48,-.59,6.65,.637,.171,13.89];
    const moving=liveState?.motion;
    if(moving){
      const {distance:k,route,elapsed,atSite,returning}=moving;
      if(route.kind==='panel'){
        return mix(main,desk,returning?1-sm(elapsed/.88):sm(elapsed/.65));
      }
      const roam=mix(main,[route.x*.49,-.78,5.58,.13*route.side,.185,16.61],k);
      const inspect=[route.x+1.85*route.side,-.63,5.77,.976*route.side,.147,13.95];
      const u=returning?1-sm(elapsed/.74):sm((atSite+.28)/.97);
      return mix(roam,inspect,u);
    }
    if(liveState?.autoShot&&!liveState.waiting&&time>2&&time<45)
      return mix(main,[-7.68,-.68,5.01,.602,.173,15.99],sm((time-2)/.65)*(1-sm((time-44.1)/.9)));
    return main;
  }
  function target(){
    const id=station.id,bond=id==='bonding';
    if(campus)return view==='close'?fly(time):view==='shell'?[0,.79,0,0,1.06,13.89]:[0,1.05,0,.128,.5,10.26];
    if(curing)return [0,.87,.08,.32,.34,6.81];
    if(view==='work')return bond?[0,1.72,.05,.245,.57,12.12]:stationWork(id);
    if(view==='shell')return bond?shellShot():stationShell(id);
    if(view==='close')return closeUp(time);
    return [3.76,1.76,2.6,-.274,.196,5.18];
  }
  function aim(newView='work',instant=false){
    const switching=view!==newView&&station.id==='bonding'&&(view==='shell'||newView==='shell');
    view=newView;manual=false;
    const [x,y,z,az,pitch,s]=target();
    const dest={x,y,z,az,pitch,zoom:1};
    if(instant===true||matchMedia('(prefers-reduced-motion: reduce)').matches){
      tween=null;Object.assign(focus,dest);span=s;
    }else {
      if(instant==='arrival'){Object.assign(focus,dest,{zoom:.83,az:az-.21,pitch:pitch+.13});span=s}
      tween={start:performance.now(),a:{...focus},from:span,duration:instant==='arrival'?785:switching?366:530};
    }
    dirty=true;
  }
  function locate(x,y){
    if(!campus)return -1;
    const r=canvas.getBoundingClientRect();
    const ray=new T.Raycaster();ray.setFromCamera({x:(x-r.left)/r.width*2-1,y:1-(y-r.top)/r.height*2},camera);
    if(x<r.left||x>r.right||y<r.top||y>r.bottom)return -1;
    const all=campus.sites;
    const found=ray.intersectObjects(all,true).find(a=>{
      for(let o=a.object;o;o=o.parent)if(!o.visible)return false;
      return true;
    });
    for(let o=found?.object;o;o=o.parent){const i=all.indexOf(o);if(i>=0)return i%5}
    return -1;
  }
  function siteLabels(){
    const active=view==='close'?Math.min(4,Math.floor((time+1.1)/6)):frame?.index||0;
    const used=[];
    [active,...badges.map((_,i)=>i).filter(i=>i!==active)].forEach(i=>{
      const node=badges[i];
      const q=campus.anchors[i].getWorldPosition(new V()).project(camera);
      node.hidden=!showPins||Math.abs(q.x)>.973||Math.abs(q.y)>.974||view==='close'&&i!==active;
      node.classList.toggle('now',i===active);
      if(node.hidden)return;
      const x=Math.max(node.offsetWidth/2+4,Math.min(width-node.offsetWidth/2-4,(q.x+1)*width/2));
      const y=Math.max(21,Math.min(height-24,(1-q.y)*height/2));
      const w=node.offsetWidth,h=node.offsetHeight;
      if(used.some(r=>Math.abs(x-r.x)<(r.w+w)/2+3&&Math.abs(y-r.y)<(r.h+h)/2+3)){node.hidden=true;return}
      used.push({x,y,w,h});
      node.style.transform='translate(-50%,-50%) translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)';
    });
  }
  function resize(){
    width=Math.max(1,canvas.parentElement.clientWidth);height=Math.max(1,canvas.parentElement.clientHeight);
    renderer.setSize(width,height,false);dirty=true;
  }
  new ResizeObserver(resize).observe(canvas.parentElement);resize();
  function project(){
    const {x,y,z,az,pitch,zoom}=focus;
    const minW=campus?(view==='close'?Math.min(6.28,span*1.19):18.65):curing?8.4:view==='shell'?(station.id==='bonding'?Math.min(27.7,span*1.49):14):view==='work'?(station.id==='bonding'?15.1:12.05):view==='air'?5.6:Math.min(4.75,span*1.26);
    const ratio=width/height, h=Math.max(span,minW/ratio)/zoom;
    const w=h*ratio;
    Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});
    camera.position.set(x+18*Math.sin(az)*Math.cos(pitch),y+18*Math.sin(pitch),z+18*Math.cos(az)*Math.cos(pitch));
    camera.lookAt(x,y,z);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
  const exclusions=Array.from(canvas.closest('.studio').querySelectorAll('.heading,.views,.camera,.guide,#opAction,.speech,#gesture,#section'));
  function positionLabels(){
    const ref=pins.getBoundingClientRect(),used=[];
    for(const element of exclusions){
      const r=element.getBoundingClientRect();
      if(!r.width)continue;
      used.push({x:r.x-ref.x,y:r.y-ref.y,w:r.width,h:r.height});
    }
    for(const {b,obj,dx,dy,mode,leader} of handles){
      if(!showPins||mode!==view||curing||!obj.visible){b.hidden=true;continue}
      const point=obj.getWorldPosition(new V()).project(camera);
      const px=(point.x+1)*width/2,py=(1-point.y)*height/2;
      if(px<0||py<0||px>width||py>height){b.hidden=true;continue}
      b.hidden=false;
      const scale=Math.min(1,width/735);
      const w=b.offsetWidth,h=b.offsetHeight;
      let x,y;
      const collides=()=>used.some(r=>r.x<x+w+6&&x<r.x+r.w+6&&y<r.y+r.h+6&&r.y<y+h+6);
      const fits=[[dx,dy],[dx,-dy],[-dx,dy],[-dx,-dy],[-112,0],[110,0],[0,96],[0,-108]].some(([a,c])=>{
        x=Math.min(width-w-8,Math.max(8,px+a*scale-w/2));
        y=Math.min(height-h-6,Math.max(5,py+c*scale-h/2));
        return !collides()&&(Math.abs(px-x-w/2)>w/2+4||Math.abs(py-y-h/2)>h/2+4);
      });
      if(!fits){b.hidden=true;continue}
      used.push({x,y,w,h});
      b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      const vx=px-x-w/2,vy=py-y-h/2;
      leader.style.width=Math.hypot(vx,vy)+'px';
      leader.style.transform=`rotate(${Math.atan2(vy,vx)}rad)`;
    }
  }
  function draw(t,f,now,monitor){
    if(!update)return;
    const isBond=station.id==='bonding';
    if(t!==time||frame!==f)dirty=true;
    time=t;frame=f;liveState=monitor;
    if(isBond&&view==='shell'&&now-anim>=30)dirty=true;
    const cut=isBond&&t>=45&&view!=='shell';
    if(curing!==cut){curing=cut;aim(view,true)}
    if(tween||!manual&&(view==='close'||isBond&&view==='shell')&&dirty){
      const [x,y,z,az,pitch,s]=target();
      const dest={x,y,z,az,pitch,zoom:1};
      if(tween){
        const k=sm((now-tween.start)/tween.duration);
        for(const key in focus)focus[key]=tween.a[key]+(dest[key]-tween.a[key])*k;
        span=tween.from+(s-tween.from)*k;
        if(k===1)tween=null;dirty=true;
      }else{Object.assign(focus,dest);span=s}
    }
    if(!dirty&&!((campus||isBond&&config.fan&&!cut)&&now-anim>(campus?43:84)))return;
    const moveLabels=dirty;
    anim=now;dirty=false;
    platform.visible=!cut&&!campus;exterior.visible=!campus&&!cut&&view==='shell'&&(!isBond||span>9.5);
    root.scale.x=exterior.visible?({dicing:.68,bonding:1,encap:.8}[station.id]||1):1;
    grid.visible=!campus&&!(isBond&&exterior.visible);
    ground.visible=grid.visible;
    grid.position.y=ground.position.y=floor.position.y=exterior.visible?(isBond?-6.38:-3.8):cut?-.54:-.88;
    grid.position.y+=.002;ground.position.y+=.001;
    if(campus){
      // Move the nearer row out of the line of sight in rear-row tracking shots.
      const hideFront=sm((-focus.z-.35)/2.42)*sm((7.4-span)/1.73)*sm((.73-focus.pitch)/.22);
      for(const o of campus.sites.slice(3)){
        o.position.y=-3.65*hideFront;
        o.visible=hideFront<.996;
      }
      update(t,now,f?.index||0);
    }
    else if(isBond){
      update(t>=45&&!cut?BondModel.frame(config,44.99):f,now,view);
      if(exterior.visible&&monitor?.detail){
        enclosure.userData.showPanel(f,monitor,now);
        shiftCrew.update(f,monitor,now);
      }
    }
    else update(t/station.duration);
    project();
    if(isBond){
      const a=exterior.visible?shiftCrew.anchor.clone().project(camera):null;
      const x=a?Math.max(16,Math.min(84,(a.x+1)*50)):50;
      const y=a?Math.max(14,Math.min(63,(1-a.y)*50-4)):17;
      pins.parentElement.parentElement.style.setProperty('--reply-x',x.toFixed(1)+'%');
      pins.parentElement.parentElement.style.setProperty('--reply-y',y.toFixed(1)+'%');
    }
    renderer.render(scene,camera);if(moveLabels){if(campus)siteLabels();else positionLabels()}
  }
  const touches=new Map();
  const pinch=()=>{const [a,b]=touches.values();return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
  function zoom(f){manual=true;tween=null;focus.zoom=Math.max(.63,Math.min(3.1,focus.zoom*f));dirty=true}
  function rotate(dx,dy){manual=true;tween=null;focus.az-=dx*.007;focus.pitch=Math.min(1.46,Math.max(.08,focus.pitch+dy*.006));dirty=true}
  let press=null;
  canvas.onpointerdown=e=>{
    press=touches.size?null:[e.clientX,e.clientY];
    canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    canvas.style.cursor='grabbing';
  };
  canvas.onpointermove=e=>{
    const old=touches.get(e.pointerId);if(!old)return;
    const d=touches.size>1?pinch():0;
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(d)zoom(pinch()/d);
    else rotate(e.clientX-old.x,e.clientY-old.y);
  };
  function pickedPerson(e){
    const r=canvas.getBoundingClientRect(),ray=new T.Raycaster();
    ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},camera);
    const first=ray.intersectObject(exterior,true).find(hit=>{
      for(let p=hit.object;p;p=p.parent)if(!p.visible)return false;
      return true;
    });
    if(!first)return false;
    for(let p=first.object;p;p=p.parent)
      if(p===shiftCrew.actor.root||p===enclosure.userData.station.console)return true;
    return false;
  }
  canvas.onpointerup=e=>{
    if(press&&Math.hypot(e.clientX-press[0],e.clientY-press[1])<6){
      if(campus){const i=locate(e.clientX,e.clientY);if(i>=0)onSite(i)}
      else if(shiftCrew&&exterior.visible&&pickedPerson(e))onOperator?.();
    }
    press=null;
  };
  canvas.onlostpointercapture=e=>{touches.delete(e.pointerId);canvas.style.cursor='grab'};
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.00125))},{passive:false});
  canvas.addEventListener('keydown',e=>{
    const fn={ArrowUp:()=>rotate(0,10),ArrowDown:()=>rotate(0,-10),ArrowLeft:()=>rotate(10,0),ArrowRight:()=>rotate(-10,0),'+':()=>zoom(1.1),'=':()=>zoom(1.1),'-':()=>zoom(.9)}[e.key];
    if(fn){e.preventDefault();fn()}
  });
  return {mount,aim,draw,locate,react(i,action){campus?.react(i,action,performance.now());dirty=true},tag(v){showPins=v;dirty=true},resize};
}
