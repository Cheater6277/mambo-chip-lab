// Local coordinates of the machine enclosure. Artwork is static between recipes.
(function(scope){
  'use strict';
  const level=-5.9,columns=11,rows=9,width=columns*2.6,depth=rows*2.375;
  const cx=-4.1,cz=-7+depth/2;
  const stageY=level+.66,left=-15.7,right=6.65,back=4.48,front=12.7;
  const bays=7,bayWidth=204,treadWidth=bays*bayWidth,treadDepth=528;
  let deckCanvas,contactCanvas,treadCanvas;
  function canvas(w,h,paint){
    const el=scope.document?.createElement?.('canvas');
    if(!el)return null;
    el.width=w;el.height=h;
    const g=el.getContext?.('2d');
    if(!g?.createRadialGradient||!g.createLinearGradient||!g.beginPath)return null;
    paint(g);
    return el;
  }
  function surface(g){
    const x0=cx-width/2,z0=cz-depth/2;
    g.scale(48,48);g.translate(-x0,-z0);
    function fill(x,z,w,d,colour){
      g.fillStyle=colour;g.fillRect(x,z,w,d);
    }
    function stroke(points,colour,thickness){
      g.lineWidth=thickness;g.strokeStyle=colour;g.beginPath();
      points.forEach(([x,z],i)=>i?g.lineTo(x,z):g.moveTo(x,z));
      g.stroke();
    }
    function spot(x,z,w,h,inner,outer){
      g.save();g.translate(x,z);g.scale(w,h);
      const haze=g.createRadialGradient(0,0,.12,0,0,1);
      haze.addColorStop(0,inner);haze.addColorStop(1,outer);
      fill(-1,-1,2,2,haze);g.restore();
    }
    const base=g.createLinearGradient(-10,-4,6,13);
    base.addColorStop(0,'#e7f4fc');base.addColorStop(.55,'#d8e9f7');base.addColorStop(1,'#c5dbee');
    fill(x0,z0,width,depth,base);
    // Raised access panels with narrow silver joints and a row of perforated returns.
    for(let i=0;i<columns;i++){
      const x=x0+i*2.6;
      for(let j=0;j<rows;j++){
        const z=z0+j*2.375;
        if((i+j*3)%5<2)fill(x,z,2.6,2.375,'#ffffff21');
        stroke([[x,z+2.375],[x,z],[x+2.6,z]],'#acc6db',.027);
        stroke([[x+.04,z+2.32],[x+.04,z+.04],[x+2.55,z+.04]],'#ffffffbd',.028);
        if((i===columns-1||i===0)&&j>0&&j<rows-2){
          fill(x+.18,z+.19,2.24,2,'#edf6fe');
          fill(x+.205,z+.215,2.19,1.95,'#c4d7e8');
          for(let k=0;k<9;k++)for(let n=0;n<2;n++){
            const a=x+.35+n*1.03,b=z+.37+k*.197;
            fill(a,b+.045,.86,.083,'#eaf5ff');fill(a,b,.86,.075,'#8faac2');
          }
        }
      }
    }
    // Ground markings remain fixed under the cabinet when the viewer orbits.
    const tape='#6296c3';
    for(const s of [-1,1])for(const v of [-1,1]){
      const x=s*6.89,z=v*4.98;
      stroke([[x-1.5*s,z],[x,z],[x,z-1.47*v]],tape,.115);
      stroke([[x-1.03*s,z+.15*v],[x+.15*s,z+.15*v],[x+.15*s,z-1*v]],'#ffffff',.055);
      spot(5.64*s,3.81*v,.88,.74,'#2b48738a','#36537100');
    }
    // Diffuse occlusion under the plinth, including the shadow of the pendant arm.
    spot(0,0,10,7.36,'#526e96be','#5478a000');
    spot(0,0,8.63,6.72,'#244774b8','#284c7d00');
    spot(-8.05,5.45,3.94,2.1,'#4c74984c','#3c638d00');
    spot((left+right)/2,front-.15,(right-left)*.7,1.25,'#2945689b','#31476700');
    spot(7.06,(front+back)/2,1.72,4.86,'#29456880','#31476700');
    spot(left+.37,(front+back)/2,1.36,5.46,'#29456880','#31476700');
    for(const s of [-1,1]){
      spot(5.98*s,0,1.48,5.14,'#36517757','#43709900');
      spot(0,4.15*s,7.2,1.35,'#36517761','#43709900');
    }
    // A paired edge stripe and an inlaid lane marker along the operator aisle.
    fill(x0+.38,front+.42,width-.76,.145,'#568ec6');
    fill(x0+.38,front+.63,width-.76,.071,'#ffffff');
    for(let i=0;i<3;i++){
      const x=9.25-i*.63;
      stroke([[x,front-.07],[x+.42,front-.51],[x,front-.95]],'#578dc0',.17);
    }
    fill(x0+.08,z0+.06,width-.16,.075,'#ffffff');
    fill(x0+.08,z0+depth-.15,width-.16,.07,'#ffffff');
  }
  function tread(g){
    const tint=g.createLinearGradient(0,0,0,treadDepth);
    tint.addColorStop(0,'#a7bfd4');tint.addColorStop(.27,'#d8e7f1');tint.addColorStop(1,'#ebf4fb');
    g.fillStyle=tint;g.fillRect(0,0,treadWidth,treadDepth);
    for(let n=1;n<bays;n++){
      g.fillStyle='#8faac1';g.fillRect(n*bayWidth,0,2,treadDepth);
      g.fillStyle='#ffffff';g.fillRect(n*bayWidth+2,0,2,treadDepth);
    }
    for(let k=0;k<2;k++){
      const x=k?treadWidth-27:3;
      g.fillStyle='#395675';g.fillRect(x,6,24,treadDepth-11);
      for(let n=0;n<16;n++){
        const z=6+n*32;
        g.fillStyle='#fdd36d';g.beginPath();
        g.moveTo(x,z+10);g.lineTo(x+24,z);
        g.lineTo(x+24,z+16);g.lineTo(x,z+26);g.closePath();g.fill();
      }
    }
    for(let k=0;k<3;k++){
      g.fillStyle='#8daabe';g.fillRect(30,treadDepth-35+9*k,treadWidth-60,4);
      g.fillStyle='#ffffff';g.fillRect(30,treadDepth-31+9*k,treadWidth-60,2);
    }
    for(let i=0;i<bays;i++)for(const j of [48,156]){
      g.fillStyle='#8aa3bc';g.beginPath();g.arc(i*bayWidth+j,treadDepth-55,4,0,Math.PI*2);g.fill();
      g.fillStyle='#dbe8f3';g.fillRect(i*bayWidth+j-3,treadDepth-56,6,2);
    }
    // Flush painted corners mark the outboard standing area and leave
    // the inspection corridor all the way across the cabinet unobstructed.
    for(const s of [-1,1])for(const t of [-1,1]){
      const x=167+s*117,z=227+t*112;
      g.strokeStyle='#298da6';g.lineWidth=6;g.beginPath();
      g.moveTo(x-40*s,z);g.lineTo(x,z);g.lineTo(x,z-40*t);g.stroke();
    }
  }
  function contact(g){
    const falloff=g.createRadialGradient(96,96,0,96,96,96);
    falloff.addColorStop(0,'#163458cb');falloff.addColorStop(.41,'#234c78a1');
    falloff.addColorStop(.7,'#395f8537');falloff.addColorStop(1,'#30558200');
    g.fillStyle=falloff;g.fillRect(0,0,192,192);
  }
  scope.makeFloorSet=function(parent,kit){
    const T=scope.THREE;
    const texture=source=>{
      if(!source)return null;
      const tex=new T.CanvasTexture(source);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
      return tex;
    };
    deckCanvas??=canvas(width*48,depth*48,surface);
    contactCanvas??=canvas(192,192,contact);
    treadCanvas??=canvas(treadWidth,treadDepth,tread);
    const plane=(w,d,mat,x,y,z)=>{
      const obj=new T.Mesh(new T.PlaneGeometry(w,d),mat);
      obj.rotation.x=-Math.PI/2;obj.position.set(x,y,z);parent.add(obj);return obj;
    };
    const deck=plane(width,depth,new T.MeshBasicMaterial({
      color:deckCanvas?0xffffff:0xdbeafa,map:texture(deckCanvas)
    }),cx,level,cz);
    deck.name='Cleanroom • access floor';
    const inset=kit.box(parent,cx,level-.157,cz,width+.09,.298,depth+.09,0xbcd4e8,.048);
    const base=kit.box(parent,cx,level-.34,cz,width-.13,.112,depth-.13,0x7394bb,.027);
    inset.castShadow=base.castShadow=false;
    const shade=plane(width,depth,new T.ShadowMaterial({opacity:.21,color:0x234b76,depthWrite:false}),
      cx,level+.008,cz);
    shade.receiveShadow=true;
    // One continuous work surface between the machine controls and viewing port.
    const mx=(left+right)/2,mz=(back+front)/2,w=right-left,d=front-back;
    kit.box(parent,mx,level+.195,mz,w-.18,.38,d-.18,0x7189a5,.076);
    kit.box(parent,mx,stageY-.161,mz,w,.309,d,0xc4d7e7,.064);
    const platform=plane(w-.06,d-.06,new T.MeshBasicMaterial({
      color:treadCanvas?0xffffff:0xdcebf7,map:texture(treadCanvas)
    }),mx,stageY,mz);
    platform.name='Operator • inspection platform';
    plane(w-.06,d-.06,shade.material,mx,stageY+.008,mz).receiveShadow=true;
    kit.box(parent,right+.654,level+.166,mz,1.33,.328,3.92,0xc1d4e5,.055);
    kit.box(parent,right+1.183,level+.34,mz,.124,.023,3.79,0xf1b438,.009);
    kit.box(parent,right+.964,level+.34,mz,.104,.023,3.79,0x536784,.009);
    const mark=plane(5.1,3.78,new T.MeshBasicMaterial({
      map:texture(contactCanvas),transparent:true,depthWrite:false,opacity:.73
    }),-13.075,stageY+.018,8.03);
    mark.visible=!!contactCanvas;
    mark.name='Operator • contact';
    const slot=new T.MeshBasicMaterial({color:0x34bcd9});
    const strip=kit.box(parent,4.44,stageY-.154,front+.006,3.69,.084,.022,slot,0);
    strip.castShadow=strip.receiveShadow=false;
    return function(x,z,lift=0,alarm=false,now=0){
      const h=Math.min(1,Math.max(0,lift)*.72);
      // Clip to the landing so the translucent quad never floats beyond a ledge.
      const r=1+h*.26,dx=5.1*r,dz=3.78*r;
      const x0=x+.065-dx*.5,z0=z-.055-dz*.5;
      const a=Math.max(left,x0),b=Math.min(right,x0+dx);
      const c=Math.max(back,z0),d=Math.min(front,z0+dz);
      mark.visible=!!contactCanvas&&b>a&&d>c;
      if(mark.visible){
        mark.position.set((a+b)/2,stageY+.018,(c+d)/2);
        mark.scale.set((b-a)/5.1,(d-c)/3.78,1);
        const uv=mark.geometry.attributes.uv;
        for(let j=0;j<4;j++){
          uv.array[2*j]=((j%2?b:a)-x0)/dx;
          uv.array[2*j+1]=1-((j<2?c:d)-z0)/dz;
        }
        uv.needsUpdate=true;
      }
      mark.material.opacity=.73-.46*h;
      slot.color.set(alarm?(now%740<505?0xf36355:0xc14037):0x34bcd9);
    };
  };
})(typeof window==='undefined'?globalThis:window);
