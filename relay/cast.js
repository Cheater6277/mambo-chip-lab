/* Original cleanroom couriers. Local geometry and expression art.
   The parent transform belongs to the site; pose only drives the joints. */
(function(scope){
  'use strict';
  const profiles=[
    // seam, shadow, hair, light, iris, iris glint, distinctive forelock
    ['#2372ed','#19458e','#753c32','#d78954','#1773a9','#81edff',0],
    ['#00a884','#026667','#253853','#6681a4','#008d84','#70ffdb',1],
    ['#f08a19','#a74d21','#ad512e','#ffb052','#b85813','#ffde63',2],
    ['#8352df','#533280','#4c345f','#ae83c5','#8051c5','#dfb6ff',3],
    ['#ec5082','#99345f','#6c3343','#cb6882','#c43d71','#ffadbd',4],
    ['#7765be','#3e366c','#904a50','#cf867c','#e77a34','#ffd141',0]
  ];
  const PI=Math.PI,TAU=2*PI;
  function portrait(T,p){
    if(typeof document==='undefined'||!document.createElement)return null;
    const surface=document.createElement('canvas');
    surface.width=512;surface.height=400;
    const ctx=surface.getContext('2d');
    if(!ctx || !ctx.bezierCurveTo||typeof Path2D==='undefined')return null;
    const tex=new T.CanvasTexture(surface);
    tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    const [accent,ink,hair,highlight,eye,glow,i]=p;
    const path=(d,color,outline,size=1)=>{
      const shape=new Path2D(d);
      if(color){ctx.fillStyle=color;ctx.fill(shape)}
      if(outline){ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=size;ctx.strokeStyle=outline;ctx.stroke(shape)}
    };
    const oval=(x,y,w,h,color,r=0)=>{
      ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,r,0,TAU);ctx.fill();
    };
    const ombre=(y0,y1,colors)=>{
      const grad=ctx.createLinearGradient(0,y0,0,y1);
      colors.forEach((c,n)=>grad.addColorStop(n/(colors.length-1),c));
      return grad;
    };
    let previous='';
    function set(state){
      if(state===previous)return;
      previous=state;
      const happy=state==='cheer',blink=state==='blink',oops=state==='oops',talk=state==='talk';
      ctx.fillStyle=ombre(60,425,['#ffc299','#fff2d9','#ffe1c5','#ffceb1']);
      ctx.fillRect(0,0,512,400);
      for(const side of [-1,1]){
        ctx.save();
        if(side===1){ctx.translate(512,0);ctx.scale(-1,1)}
        const blush=ctx.createRadialGradient(112,279,0,112,279,59);
        blush.addColorStop(0,'#ff687aac');blush.addColorStop(1,'#ff758000');
        oval(112,279,63,38,blush);
        for(let k=-1;k<=1;k++)oval(110+k*14,280,3,9,'#fb657680',.43);
        path(oops?'M103 141Q132 147 185 116':'M102 138Q128 116 181 138',null,'#703e3a',8);
        if(happy||blink){
          path(happy?'M92 235Q137 145 194 226':'M97 219Q129 254 190 224',null,'#38233a',15);
          path(happy?'M94 232l-17 -10':'M101 221l-17 -1',null,'#38233a',7);
        }else{
          const k=oops?1.12:1;
          ctx.translate(145,211);ctx.scale(k,k);
          oval(0,3,56,63,'#fffefa');
          oval(3,1,45,60,'#30233a');
          oval(3,2,41,56,ombre(-58,56,['#231d3a',ink,eye,glow]));
          oval(4,-9,oops?16:23,oops?31:38,'#201c38');
          path('M-25 34 Q1 57 30 29 Q23 49 1 50 Q-17 48 -25 34Z',glow);
          oval(-15,-26,14,17,'white',.45);
          oval(22,14,7,9,'#fff');
          oval(-23,19,5,6,glow);
          path('M-58 -7 Q-55 -62 -11 -67 Q42 -74 55 -13 Q33 -49 9 -47 Q-30 -53 -58 -7Z','#33233a');
          path('M-48 -36l-23 -19 Q-47 -46 -35 -51 M-57 -14l-17 -12 L-50 -22Z','#33233a');
        }
        ctx.restore();
      }
      oval(256,259,6,3,'#d4695b79');
      if(happy||talk){
        ctx.save();ctx.translate(256,302);if(!happy)ctx.scale(.78,.73);
        path('M-41 -13 Q-39 39 0 38 Q38 39 41 -13 Q2 -3 -41 -13Z','#9c3845','#652b39',6);
        path('M-27 16Q-2 -7 27 16 Q0 51 -27 16Z','#ff8d94');
        ctx.restore();
      }else if(oops){
        oval(256,304,18,24,'#6a2b3e');oval(256,317,12,8,'#fc8491');
      }else path('M226 291 Q256 323 286 291',null,'#773448',8);
      // Five distinct fringes tucked under a single continuous hood seam.
      const sweep=[
        'M43 262 Q66 239 67 158 Q165 144 221 73 Q189 129 177 139 Q249 123 293 56 Q311 104 410 139 L399 91 Q437 138 449 226 L482 278',
        'M33 257 Q72 223 80 146 Q174 154 223 88 L214 141 Q265 134 296 72 L309 123 Q359 120 428 143 L443 221 L474 259',
        'M41 246 L77 169 L109 141 L87 142 Q152 112 167 92 L169 134 Q222 112 232 64 Q231 139 314 141 Q297 120 298 88 Q353 119 429 158 L455 235 L482 258',
        'M55 288 Q69 213 85 131 L192 132 L195 73 L212 137 L289 136 L305 39 L314 133 L419 133 Q450 158 456 272 L480 288',
        'M39 262 Q69 228 76 136 Q160 142 166 82 Q202 145 280 144 Q259 139 234 92 Q314 153 373 138 L352 87 Q399 139 427 142 Q436 226 480 268'
      ][i]+' L550 352 L550 -32 L-40 -32 L-40 351 Z';
      ctx.save();ctx.translate(0,7);
      path(sweep,'#b9543855');ctx.restore();
      path(sweep,ombre(0,178,[hair,highlight,hair]),'#502c3f',5);
      ctx.save();ctx.clip(new Path2D(sweep));
      path('M89 93 Q129 49 203 39 L172 54 L195 52 Q148 63 89 93Z M287 41 Q357 47 409 84 L360 66 L365 73 Q327 48 287 41Z','#fff1bc9e');
      ctx.restore();
      ctx.save();ctx.translate(432,132);ctx.rotate(-.39);
      if(i===0||i===2||i===4) {
        path('M0 -19L6 -6L20 -3L9 6L13 21L0 12L-14 19L-9 5L-19 -4L-5 -7Z','#ffdb56','#8f422e',3);
      } else {
        path('M-4 -21L9 3L-2 20L-15 -1Z','#fff','#2d506b',4);
        oval(-3,1,7,9,accent);
      }
      ctx.restore();
      tex.needsUpdate=true;
    }
    set('idle');
    return {tex,set};
  }

  // All the hood pieces use the same pixel-space pivot as the face and bangs.
  // Bake the folds, seams and glass highlights into four batches (hood, visor,
  // two independently moving ear covers). The face texture stays independent.
  function fitHood(T,actor,ears,i) {
    const pivot=actor.head, crown=pivot.getObjectByName('Crown');
    const {sin,cos,abs,sqrt,exp,pow,max,min}=Math, clamp=x=>min(1,max(0,x));
    const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
    const palette=new Map();
    const rgb=c=>{
      if(c?.isColor)return c;
      if(!palette.has(c))palette.set(c,new T.Color(c));
      return palette.get(c);
    };
    const shade=(a,b,s)=>rgb(a).clone().lerp(rgb(b),clamp(s));
    const origin=new T.Group();
    origin.name='Xiaoxin • clean hood';
    origin.position.x=11;
    pivot.add(origin);
    // Tuck the lower locks inside the fabric. The curled groups' nested
    // translations cancel at rest, so all vertices use the same crown origin.
    for(const part of crown.children){
      const back=/^Bob • back|^Nape/.test(part.name),curl=/^Curl [LR]/.test(part.name);
      if(!back&&!curl)continue;
      part.traverse(mesh=>{
        if(!mesh.isMesh)return;
        const v=mesh.geometry.attributes.position;
        for(let j=0;j<v.count;j++){
          const x=v.getX(j)-11,y=v.getY(j)-450,z=v.getZ(j);
          const r=back?Math.hypot(x/178,y/162,(z+9)/167):Math.hypot(x/153,y/145);
          const f=1/max(1,r);
          v.setXYZ(j,11+x*f,450+y*f,back?(z+9)*f-9:z-56*(1-f));
        }
        mesh.geometry.computeVertexNormals();
      });
    }
    function batch(parent,name,build){
      const coords=[],colors=[],tri=[];
      function surface(cols,rows,point){
        for(let j=0;j<=rows;j++)for(let k=0;k<=cols;k++){
          const [x,y,z,tint]=point(k/cols,j/rows),c=rgb(tint),p=coords.length/3;
          coords.push(x,y,z);colors.push(c.r,c.g,c.b);
          if(j&&k)tri.push(p-cols-2,p-1,p,p-cols-2,p,p-cols-1);
        }
      }
      build(surface);
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      geo.setIndex(tri);geo.computeVertexNormals();
      const mesh=new T.Mesh(geo,material);mesh.name=name;parent.add(mesh);
    }
    const ink=0x142451,white=0xfffeff,blue=profiles[i][0];
    const enamel=[0xffbc16,0x55ffc5,0xffac18,0xc996ff,0xff719e,0xffd15e][i];
    const signed=x=>Math.sign(x)*pow(abs(x),.91);
    batch(origin,'Soft shell • rolled hem',surface=>{
      // From the soft return of the hem over the cheeks to the nape.
      const rows=[
        [141,132,-17, 53,48,0x435078],[142,134,-17, 97,68,0x1a2a54],
        [144,136,-17,103,69,0x1a2a54],[146,140,-17,105,70,0xd2d9f2],
        [153,148,-16,109,68,white],[159,154,-15,108,67,0xe5e7fd],
        [162,158,-15,105,65,0xb3bbdf],[166,162,-14,103,65,0xfafaff],
        [182,177,-10, 88,59,white],[197,193, -5, 60,45,0xfbfaff],
        [201,200, -2, 22,34,0xe3e5fa],[201,201, -2,-19,23,0xd1d6ef],
        [199,199, -2,-54,10,0xdbe0fa],[187,187, -3,-89, 6,0xf4f6ff],
        [166,168, -3,-124,3,0xf9f9ff],[138,140, -3,-151,0,0xdfe3fa],
        [104,110, -3,-174,0,0xf5f5ff],[ 61, 64, -3,-189,0,0xe6e9ff],
        [  0,  0, -3,-196,0,0xefefff]
      ];
      surface(88,rows.length-1,(u,v)=>{
        const [w,h,y,z,r,c]=rows[Math.round(v*(rows.length-1))];
        const a=u*TAU,side=signed(sin(a)),up=signed(cos(a)),top=max(0,up);
        const fold=(.7*sin(14*a+v*6)+.3*sin(23*a-v*9))*clamp(.95-up)*sin(PI*v);
        const color=shade(c,0x8797cf,.29*clamp(-up*1.4+.15)+.51*max(0,fold)+.22*clamp(side));
        return [side*(w+6*fold),y+up*(h+5*fold),z+r*top+6*fold,color];
      });
      // Bias tape around the front opening plus the recessed seam at the
      // rear of the hood. Both follow the soft outline of the cloth.
      surface(88,2,(u,v)=>{
        const a=u*TAU,side=signed(sin(a)),up=signed(cos(a));
        return [(156+v*4)*side,-15+(151+v*4)*up,116+69*max(0,up),
          v===0?0x828db5:v===1?0x626e9f:0xdde1fd];
      });
      for(const s of [-1,1])surface(4,32,(u,v)=>{
        const a=(v-.5)*PI,angle=s*(.36-.27*sin(a)+.055*u);
        return [203*sin(angle)*cos(a),-2+202*sin(a),-197*cos(a)*cos(angle),
          u===0||u===1?0xa6acd1:0xe1e1f9];
      });
    });
    // A single curved lens with a raised nose bridge. The blue side clasp
    // overlaps the straps, which continue around the outside of the hood.
    batch(origin,'Blue safety visor • star badge',surface=>{
      function lens(u,v,depth,color,shrink=0){
        const x=(u*2-1)*(146-shrink),r=x/146;
        const low=77+30*exp(-((x/24)**2))+17*r*r,high=165-50*r*r+(i===3?13*abs(r):i===2?-16*r*r:0);
        const t=(v-.5)*sqrt(clamp(1-r**12))*(1-shrink*.025);
        const y=(low+high)*.5+t*(high-low);
        return [x,y,199-.00195*x*x-.32*(y-83)+depth,color];
      }
      surface(64,4,(u,v)=>lens(u,v,0,ink));
      for(const v of [0,1])surface(64,1,(u,k)=>{
        const [x,y,z]=lens(u,v,0,ink);
        return [x,y+(1-2*v)*k*4,z-k*16,v?blue:0x3156a1];
      });
      surface(64,4,(u,v)=>lens(u,v,3,v>.5?blue:0x70bfff,3));
      surface(64,4,(u,v)=>lens(u,v,5,v>.55?0x67ddff:0xd5faff,6));
      surface(64,4,(u,v)=>lens(u,v,7,0x1355a4,9));
      surface(64,8,(u,v)=>lens(u,v,8,shade(0xd6f4ff,blue,.25+.5*v+.06*cos(u*10)),12));
      for(const y of [.044,.83])surface(44,2,(u,v)=>lens(.06+u*.88,y+.033*v,9,0xe6fdff,12));
      for(const [x,w,c] of [[.215,.011,0xe6fbff],[.24,.067,white],[.816,.039,0xcbf6ff]]){
        surface(3,8,(u,v)=>lens(x+u*w+.075*v,v,10,c,12));
      }
      // Small cut-glass reflections that turn with the visor.
      for(const [x,y] of [[.145,.64],[.37,.79],[.757,.29]]){
        surface(8,1,(u,v)=>lens(x+.012*v*sin(u*TAU),y+.036*v*cos(u*TAU),11,white,12));
      }
      surface(72,4,(u,v)=>{
        const a=(.126+.748*u)*TAU,front=max(0,cos(a)),r=196+17*front-7*v;
        return [r*sin(a),80+23*v+6*cos(a),r*cos(a),v===0||v===1?0x153f91:blue];
      });
      for(const s of [-1,1]){
        surface(14,4,(u,v)=>{
          const a=u*TAU,k=v===0||v===1?.68:1;
          return [s*(146+12*k*sin(a)),86+35*v,135+21*k*cos(a),
            v===0||v===1?ink:shade(0x074aa7,0x37beff,.8*cos(a)-.45*sin(a))];
        });
      }
      // Moulded insignia on the hood, with no loose parts on the line.
      surface(3,1,(u,v)=>[-165+15*u,66+25*v,133+8*u-12*v,u===0||u===1?ink:blue]);
      const bevel=[[1,0,0x673529],[1,4,0x8e4117],[.86,6,0xff9e08],[.66,9,0xffca27],[0,13,0xffdc44]];
      const badge=(x,y,n,inner,size,turn)=>surface(n*2,bevel.length-1,(u,v)=>{
        const [k,z]=bevel[Math.round(v*(bevel.length-1))],a=u*TAU+turn;
        const r=(Math.round(u*n*2)%2?inner:1)*size*k;
        return [x+r*sin(a),y+r*cos(a),130+z+.45*(x+158+r*sin(a)),
          v<.3?ink:shade(enamel,white,.45*cos(a)-.32*sin(a)+v*.26)];
      });
      if(i===2){ // three honeycomb cells
        badge(-168,60,3,1,17,0);badge(-142,60,3,1,17,0);badge(-155,37,3,1,17,0);
      }else if(i===3){
        badge(-158,56,4,.40,33,0);badge(-136,38,4,.52,12,.17);
      }else if(i===4){
        for(let k=0;k<5;k++)badge(-158+16*sin(k*TAU/5),55+16*cos(k*TAU/5),5,1,14,0);
        surface(12,2,(u,v)=>[-158+11*(1-v)*sin(u*TAU),55+11*(1-v)*cos(u*TAU),149+v*4,0xffdb66]);
      }else if(i===5){
        badge(-156,57,4,.54,30,0);badge(-132,36,4,.54,15,-.3);
      }else if(i===1){
        badge(-158,55,4,1,29,0);badge(-131,36,4,1,12,.1);
      }else badge(-158,55,5,.55,31,-.09);
    });
    for(const s of [-1,1]){
      const base=new T.Group();
      base.position.set(s*111,145,-10);origin.add(base);ears.push({base,s});
      batch(base,'Hood • '+(s<0?'left':'right')+' ear',surface=>{
        const rows=[
          [-28,27,24,0x9ba8d6],[-10,51,42,0xe1e1f8],[-4,57,46,white],
          [3,57,46,0xb6bee1],[8,52,41,white],[20,53,41,0xdfdef4],[46,52,37,white],
          [74,45,32,white],[101,33,25,white],[133,20,17,white],
          [158,10,10,white],[167,5,6,0xb3bce5],[169,0,0,ink]
        ];
        surface(36,rows.length-1,(u,v)=>{
          const [y,w,h,c]=rows[Math.round(v*(rows.length-1))],a=u*TAU,q=sin(a);
          return [w*q,y,h*cos(a),abs(q)>.993?0x6776a5:shade(c,0xadb5dd,.46*q+.4*cos(a+PI))];
        });
        const pink=[
          [14,0,42],[28,15,44],[52,29,39],[78,30,34],[103,23,27],[133,11,19],[151,0,14]
        ];
        surface(16,pink.length-1,(u,v)=>{
          const [y,w,z]=pink[Math.round(v*(pink.length-1))],q=2*u-1;
          return [q*w,y,z-6*q*q,abs(q)>.97?0x945e79:shade(0xffc4ca,0xc15b7c,.24*q+.47*v*v+.28*abs(q)**4)];
        });
        // Double seam on the ear pocket, outlined against the white fabric.
        for(const d of [-1,1])surface(2,pink.length-1,(u,v)=>{
          const [y,w,z]=pink[Math.round(v*(pink.length-1))];
          return [d*(w+1.8*u),y,z-5+u,0x7b6384];
        });
        surface(32,2,(u,v)=>[54*sin(u*TAU),10+4*v+1.6*sin(u*TAU),44*cos(u*TAU),v===.5?white:0xa0addb]);
        if(s===1){
          for(const dy of (i===2?[41,54,67]:i===3?[56]:[41,56]))surface(24,1,(u,v)=>{
            const a=u*TAU,y=dy+7*v+5*sin(a);
            return [(54-(y-40)*.25)*sin(a),y,(44-(y-40)*.21)*cos(a),blue];
          });
          surface(4,2,(u,v)=>[19+10*(1-v)*sin(TAU*u),23+13*(1-v)*cos(TAU*u),46+v*6,v===0?0xa84820:0xffad08]);
        }
      });
    }
  }

  function makeCrew(parent,index=0,forceSuit=false){
    if(index===1&&!forceSuit&&scope.makeMambo)return scope.makeMambo(parent,{low:true});
    const T=scope.THREE;
    const i=Math.max(0,Math.min(profiles.length-1,index|0));
    const theme=profiles[i], [accent,trim]=theme;
    const paper=0xeef7ff, shadows=0xa7bed7, bright=0xffffff, charcoal=0x253c60;
    const materials=new Map();
    function paint(c){
      if(c?.isMaterial)return c;
      if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,metalness:.025,roughness:.55}));
      return materials.get(c);
    }
    function joint(base,x=0,y=0,z=0){
      const item=new T.Group();item.position.set(x,y,z);base.add(item);
      return item;
    }
    function mesh(base,geo,x,y,z,c,casts=true){
      const part=new T.Mesh(geo,paint(c));
      part.position.set(x,y,z);part.castShadow=casts;part.receiveShadow=false;
      base.add(part);
      return part;
    }
    const sphere=new T.SphereGeometry(1,16,10), small=new T.SphereGeometry(1,12,8);
    function bubble(p,x,y,z,rx,ry,rz,c,quality=0){
      const part=mesh(p,quality>0?new T.SphereGeometry(1,32,20):quality<0?small:sphere,x,y,z,c,quality>=0);
      part.scale.set(rx,ry,rz);
      return part;
    }
    const pad=(p,x,y,z,w,h,d,c,r=.025)=>mesh(p,new T.RoundedBoxGeometry(w,h,d,1,r),x,y,z,c,false);
    const band=(p,x,y,z,rt,rb,h,c)=>mesh(p,new T.CylinderGeometry(rt,rb,h,20),x,y,z,c,false);
    // Folded cloth with a strip of piping sewn into the same mesh. Rows
    // describe the height, two radii, seam angle and the amount of gathering.
    // Preserve the leg's original unit coordinates for the walking IK.
    const fabric=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
    const piping=new T.Color(accent),pipingDark=new T.Color(trim);
    const silk=new T.Color(0xfffeff),fold=new T.Color(0x8290c1);
    function cloth(parent,name,rows,side,kind){
      const coord=[],color=[],tri=[],cols=kind==='blouse'?44:26;
      const texel=(j,a,lift=0,ribbon=null)=>{
        const [h,x,z,angle,ruffle]=rows[j];
        const wave=Math.cos(a*7+j*.87)*.53+Math.sin(a*4-j*.65)*.47;
        const gathered=1+ruffle*wave;
        const rim=1-Math.cos(a),slant=Math.sin(a);
        const dye=ribbon||silk.clone().lerp(fold,Math.max(0,Math.min(.94,
          .07+.29*rim+.161*slant+1.5*ruffle+4.4*ruffle*wave+
          (j===0||j===rows.length-1?.42:0)+(j===rows.length-3?.19:0))));
        coord.push((gathered+lift)*x*slant,h,(gathered+lift)*z*Math.cos(a));
        color.push(dye.r,dye.g,dye.b);
      };
      const grid=(n,sample)=>{
        for(let j=0;j<rows.length;j++)for(let k=0;k<=n;k++){
          const p=coord.length/3;
          sample(j,k/n);
          if(j&&k)tri.push(p-n-2,p-1,p,p-n-2,p,p-n-1);
        }
      };
      grid(cols,(j,u)=>texel(j,u*TAU));
      for(const s of (side?[side]:[-1,1])){
        grid(3,(j,u)=>{
          const a=s*(rows[j][3]+(u-.5)*.165);
          texel(j,a,.028,u===0||u===1?pipingDark:piping);
        });
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(coord,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
      geo.setIndex(tri);geo.computeVertexNormals();
      const item=mesh(parent,geo,0,0,0,fabric);
      item.name=name;return item;
    }
    // Glove frame: -Y extends the fingers, -Z is the palm normal,
    // -s X is the thumb edge. At rest, left and right palms face inward.
    // The station's existing contact solver expects an unbent index at
    // (-s*.0555, -.032-.088*1.08*scale, .016), in this same hand frame.
    const nitrile=new T.MeshStandardMaterial({vertexColors:true,metalness:0,roughness:.69,side:T.DoubleSide});
    const blueFabric=new T.Color(0x60c9ff),blueCrease=new T.Color(0x167cc9);
    function gloveShape(parent,name,rows,n=12){
      const coord=[],tint=[],tri=[],dye=new T.Color();
      for(const [y,w,d,dark=0,x=0,z=0] of rows){
        const start=coord.length/3;
        for(let k=0;k<n;k++){
          const a=k/n*TAU,sn=Math.sin(a),cs=Math.cos(a);
          coord.push(x+sn*w,y,z+cs*d);
          const edge=sn*sn*.19+Math.max(0,-cs)*.075;
          dye.copy(blueFabric).lerp(blueCrease,Math.min(.96,dark+edge));
          tint.push(dye.r,dye.g,dye.b);
          if(start){
            const l=start+k,r=start+(k+1)%n;
            tri.push(l-n,l,r,r,r-n,l-n);
          }
        }
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(coord,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(tint,3));
      geo.setIndex(tri);geo.computeVertexNormals();
      const o=mesh(parent,geo,0,0,0,nitrile,false);
      o.name=name;return o;
    }
    // Two soft, overlapping phalanges per finger. The rounded bases keep
    // the stretch fabric continuous through opposition and flexion.
    function gloveDigit(root,stem,a,b,width){
      const w=width;
      gloveShape(root,stem+' • base',[
        [w*.7,0,0,.45],[w*.45,w*.87,w*.82,.38],[0,w,w,.16],
        [-a*.4,w*.97,w*.96,.05],[-a*.82,w*.92,w*.95,.09],
        [-a*.96,w*.95,w*.93,.21],[-a-w*.16,w*.87,w*.88,.24],
        [-a-w*.63,w*.67,w*.66,.28],[-a-w*.90,0,0,.37]
      ]);
      const knuckle=joint(root,0,-a,0);
      gloveShape(knuckle,stem+' • tip',[
        [w*.84,0,0,.45],[w*.57,w*.69,w*.68,.24],[0,w*.95,w*.94,.12],
        [-w*.36,w*.92,w*.93,.06],[-b*.54,w*.87,w*.92,0],
        [-b*.69,w*.82,w*.89,.025],[-b*.85,w*.72,w*.75,.062],
        [-b*.964,w*.39,w*.42,.07],[-b,0,0,.14]
      ]);
      return {knuckle,tip:joint(knuckle,0,-b,0)};
    }
    function glove(elbow,s){
      const hand=joint(elbow,0,-.224,0),digits=[],knuckles=[],tips=[];
      hand.name=s<0?'Glove • R':'Glove • L';
      // Elastic cuff vanishes into the sleeve. A narrow wrist widens toward
      // the index and little-finger knuckles, with a raised thumb pad.
      gloveShape(hand,'Glove • palm',[
        [.085,0,0,.44],[.063,.046,.046,.31],[.054,.055,.049,.14],
        [.044,.052,.043,.12],[.035,.055,.041,.14,-s*.002],
        [.017,.066,.042,.05,-s*.001],[0,.073,.041,.01,0,.002],
        [-.018,.075,.039,.025,0,.005],[-.033,.073,.034,.09,0,.008],
        [-.042,.066,.027,.14,0,.011],[-.050,.046,.021,.17,0,.013],
        [-.052,0,0,.21,0,.014]
      ],20);
      for(let k=0;k<4;k++){
        const finger=joint(hand,s*(k-1.5)*.037,[-.032,-.037,-.034,-.024][k],[.016,.012,.009,.006][k]);
        const len=[.088*1.08,.104,.092,.076][k],a=len*.485;
        const {knuckle,tip}=gloveDigit(finger,['Index','Middle','Ring','Little'][k],a,len-a,[.0189,.0195,.0184,.0165][k]);
        digits.push(finger);knuckles.push(knuckle);tips.push(tip);
      }
      const thumb=joint(hand,-s*.0555,-.002,-.026);
      const {knuckle:thumbJoint}=gloveDigit(thumb,'Thumb',.049,.058,.0224);
      // The contact lives on the pad, not on the end of the thumb bone.
      const thumbTip=joint(thumbJoint,0,-.043,.018);
      const pinchPoint=joint(hand,-s*.0555,-.083,-.0535);
      return {hand,digits,thumb,knuckles,tips,thumbJoint,thumbTip,pinchPoint};
    }
    // Compute the fingertip and thumb flexion angles for the two sides of a
    // 5 mm grip. The contact pads meet without turning the thumb backwards.
    function foldAt(a,b,down,inside,side){
      const d=Math.hypot(down,inside);
      const turn=side*Math.acos((a*a+d*d-b*b)/(2*a*d));
      const base=Math.atan2(inside,down)+turn;
      return [base,Math.atan2(inside-a*Math.sin(base),down-a*Math.cos(base))-base];
    }
    const fingerPinch=foldAt(.088*1.08*.485,.088*1.08*.515,.051,.067,-1);
    const thumbPinch=foldAt(.049,Math.hypot(.043,.018),.081,.03,1);
    thumbPinch[1]+=Math.atan2(.018,.043);
    // Articulation presets: four flexions, knuckle flexion ratio, spread,
    // thumb root bend / abduction / second joint. All units are radians.
    const gestures={
      rest:[[.13,.205,.30,.39],.87,.058,.385,.245,-.17],
      wave:[[.035,.066,.099,.14],.54,.15,.35,.68,-.22],
      press:[[0,.86,.99,1.07],.88,.049,.78,.07,-.07],
      point:[[0,1.07,1.13,1.18],.96,.052,.82,.09,-.28],
      // Fingers hook over a transverse push bar with the thumb underneath.
      rail:[[.38,.205,.275,.135],1,.035,1.7,.14,-1.137,[.9,1.395,1.065,.955]],
      tablet:[[.086,.047,.026,.012],.40,.032,1.235,0,-1.185],
      // The lower three fingers cradle the radio. Keep the keys clear.
      radio:[[.086,.777,.886,1.002],.40,.032,1.405,0,-.707,[.0344,.9488,1.0204,1.0948]],
      grip:[[.64,.73,.84,.91],1.09,.031,.99,.13,-.34],
      pinch:[[0,.33,.49,.62],.87,.083,0,0,0],
      cup:[[.18,.22,.28,.36],.82,.047,.42,.51,-.17],
      victory:[[.007,.035,1.15,1.18],.95,.055,.91,.08,-.11]
    };
    function handPose(s,style='rest',weight=1,wrist){
      const arm=arms[s<0?0:1],{shoulder,elbow,hand,digits,knuckles,thumb,thumbJoint}=arm;
      const amount=Math.min(1,Math.max(0,weight)),mix=(a,b)=>amount===1?b:a+(b-a)*amount;
      if(!amount)return arm;
      const [bend,ratio,spread,oppose,side,end,fold]=gestures[style]||gestures.rest;
      if(wrist===undefined){
        if(style==='wave'){
          handTarget.setFromEuler(roll.set(-PI+.09,-s*.08,-s*.32,'ZXY'));
          wrist=handTarget;
        }else{
          const yaw=style==='rest'?.86:style==='grip'?.83:style==='pinch'?.64:0;
          palmTurn.setFromEuler(roll.set(style==='rest'?.09:0,s*yaw,0,'YXZ'));
          hand.quaternion.slerp(palmTurn,amount);
        }
      }
      if(wrist){
        palmTurn.copy(shoulder.quaternion).multiply(elbow.quaternion).invert().multiply(wrist);
        hand.quaternion.slerp(palmTurn,amount);
      }
      for(let k=0;k<4;k++){
        const finger=digits[k],mid=knuckles[k],pinch=k===0&&style==='pinch';
        let fan=(k-1.5)*spread;
        if(style==='victory'&&k<2)fan=k?+.134:-.254;
        if(!k&&(pinch||style==='press'||style==='point'))fan=0;
        finger.rotation.set(mix(finger.rotation.x,pinch?fingerPinch[0]:bend[k]),0,mix(finger.rotation.z,s*fan));
        finger.scale.y=mix(finger.scale.y,!k&&style==='press'?1.22:1);
        mid.rotation.x=mix(mid.rotation.x,pinch?fingerPinch[1]:fold?.[k]??bend[k]*ratio);
      }
      thumb.rotation.set(mix(thumb.rotation.x,style==='pinch'?thumbPinch[0]:oppose),0,mix(thumb.rotation.z,-s*side));
      thumbJoint.rotation.x=mix(thumbJoint.rotation.x,style==='pinch'?thumbPinch[1]:end);
      return arm;
    }
    const root=joint(parent), body=joint(root), waist=joint(body,0,.388,0);
    root.name='crew-'+(i+1);
    const legs=[],arms=[],ears=[];
    for(const s of [-1,1]){
      const hip=joint(body,s*.13,.388,0),ankle=joint(hip,0,-.268,0);
      const trouser=cloth(hip,'Suit • gathered knee',[
        [-.55,.7,.7,.53,0],[-.36,.87,.88,.59,.13],[-.29,.94,.94,.74,.065],
        [-.20,.91,.9,.77,.11],[.04,1,1,.65,.032],[.20,1.07,1,.69,.06],
        [.29,1.06,.98,.81,.01],[.53,.99,.89,.81,.04],[.75,.98,.78,.66,.023],
        [.94,.71,.61,.67,0],[1,.04,.04,.69,0]
      ],s,'leg');
      trouser.position.y=-.117;trouser.scale.set(.115,.208,.108);
      band(ankle,0,.054,0,.122,.104,.066,accent);
      band(ankle,0,.064,0,.125,.117,.029,bright);
      pad(ankle,0,-.023,.037,.223,.155,.302,bright,.061);
      pad(ankle,0,-.055,.035,.226,.024,.303,accent,.011);
      const sole=pad(ankle,0,-.092,.035,.224,.056,.303,trim,.023);
      legs.push({hip,ankle,s,trouser,sole});
    }
    cloth(waist,'Suit • piped jacket',[
      [-.065,.03,.06,.81,0],[-.046,.143,.121,.97,.026],[-.026,.189,.141,1.1,.03],
      [.046,.24,.18,.99,.013],[.095,.232,.169,1.1,.067],[.145,.256,.191,1.28,.033],
      [.193,.257,.195,1.31,0],[.25,.25,.19,1.30,0],[.286,.241,.183,1.26,0],
      [.34,.225,.167,.9,.026],[.369,.226,.164,.7,.043],[.422,.20,.134,.52,.013],
      [.478,.09,.09,.54,0]
    ],0,'blouse');
    const belt=band(waist,0,.094,0,.261,.257,.051,0xbac6e3);belt.scale.z=.785;
    const pipingBelt=band(waist,0,.094,0,.262,.258,.037,bright);pipingBelt.scale.z=.79;
    pad(waist,0,.091,.201,.041,.066,.018,trim,.007);
    const collar=band(waist,0,.386,0,.203,.235,.073,accent);collar.scale.z=.88;
    pad(waist,0,.229,.193,.028,.242,.018,accent,.008);
    const zipper=joint(waist);
    pad(zipper,0,.313,.206,.038,.07,.015,trim,.005).rotation.z=.12;
    pad(zipper,0,.313,.215,.026,.06,.009,bright,.004).rotation.z=.12;
    pad(zipper,.002,.302,.22,.012,.021,.004,trim,.002).rotation.z=.12;
    // Contrast-stitched chip emblem, curved around the right chest. Keep the
    // four rows of leads in the same draw as the concentric center squares.
    const badge=[],threads=[];
    function stitch(x,y,w,h,depth,c){
      const color=new T.Color(c);
      for(const n of [0,1,2,2,1,3]){
        const u=.119+x+(n%2-.5)*w,v=.25+y+((n>>1)-.5)*h;
        const z=.195*Math.sqrt(1-(u/.257)**2-((v-.186)/.299)**2);
        badge.push(u,v,z+depth);threads.push(color.r,color.g,color.b);
      }
    }
    for(const s of [-1,1])for(const d of [-.029,-.01,.01,.029]){
      stitch(s*.054,d,.023,.011,.008,trim);
      stitch(d,s*.054,.011,.023,.008,trim);
    }
    stitch(0,0,.096,.096,.015,accent);
    stitch(0,0,.062,.062,.017,bright);
    stitch(0,0,.044,.044,.019,accent);
    const embroidery=new T.BufferGeometry();
    embroidery.setAttribute('position',new T.Float32BufferAttribute(badge,3));
    embroidery.setAttribute('color',new T.Float32BufferAttribute(threads,3));
    embroidery.computeVertexNormals();
    mesh(waist,embroidery,0,0,0,new T.MeshBasicMaterial({vertexColors:true}),false);
    const radio=joint(waist,-.183,.095,.134);radio.rotation.y=-.65;
    pad(radio,0,0,0,.122,.145,.062,trim,.022);
    pad(radio,0,0,.027,.105,.126,.012,0x273356,.005);
    pad(radio,0,.018,.036,.076,.047,.006,0x8aeeff,.002);
    for(const k of [-1,0,1])pad(radio,k*.025,-.029,.036,.014,.009,.005,k===1?0x6affe4:accent,.002);
    const tail=joint(waist,0,.065,-.162);
    bubble(tail,0,-.036,-.101,.078,.095,.156,accent).rotation.x=-.12;
    bubble(tail,0,-.15,-.23,.107,.206,.106,paper).rotation.x=.42;
    bubble(tail,0,-.277,-.294,.079,.1,.075,accent,-1).rotation.x=.56;
    for(const s of [-1,1]){
      const shoulder=joint(waist,s*.22,.323,.037),elbow=joint(shoulder,0,-.20,0);
      cloth(shoulder,'Suit • shoulder',[
        [-.26,.02,.02,1.4,0],[-.23,.074,.081,1.4,.03],[-.19,.099,.101,1.39,.08],
        [-.153,.103,.112,1.32,.04],[-.084,.098,.112,1.27,.024],[-.043,.102,.097,1.22,.03],
        [.005,.081,.079,1.18,0],[.05,.05,.053,1.12,.03],[.075,.002,.002,1,0]
      ],s,'arm');
      cloth(elbow,'Suit • cuff folds',[
        [-.16,.071,.072,1.38,0],[-.12,.083,.085,1.4,.02],[-.097,.102,.112,1.43,.089],
        [-.077,.091,.096,1.44,.12],[-.063,.102,.105,1.41,.045],[-.021,.095,.095,1.4,.011],
        [.015,.089,.096,1.42,.01],[.038,.076,.07,1.41,.04],[.067,.008,.008,1.4,0]
      ],s,'arm');
      band(elbow,0,-.137,0,.087,.08,.065,accent);
      band(elbow,0,-.166,0,.079,.071,.022,0x368ada);
      gloveShape(elbow,'Glove • cuff',[[-.14,.058,.058,.4],[-.173,.071,.069,.29],[-.18,.066,.062,.26],[-.19,.057,.053,.18],[-.216,.045,.043,.28],[-.234,0,0,.33]],16);
      arms.push({s,shoulder,elbow,...glove(elbow,s)});
    }
    const head=joint(waist,0,.829,0);
    let portraitArt=null,actor=null;
    if(scope.makeMambo){
      actor=scope.makeMambo(head,{headOnly:true,low:true,suit:i});
      fitHood(T,actor,ears,i);
      actor.root.scale.setScalar(.9);
      actor.root.position.set(-11*.9/346,-450*.9/346,.008);
    }else{
    bubble(head,0,0,0,.527,.467,.446,paper,1);
    portraitArt=portrait(T,theme);
    // Curve each point of the portrait around the actual hood, leaving a colored gasket.
    function dome(w,h,offset,c){
      const geo=new T.SphereGeometry(1,48,16,0,TAU,0,PI/2);
      geo.rotateX(PI/2);
      const {position,uv}=geo.attributes;
      for(let j=0;j<position.count;j++){
        const u=position.getX(j),v=position.getY(j);
        const x=u*w,y=v*h-.044;
        const z=.446*Math.sqrt(Math.max(0,1-(x/.527)**2-(y/.467)**2))+.036*(1-u*u-v*v)+offset;
        position.setXYZ(j,x,y,z);
        uv.array[2*j]=.5+u*.5;
        uv.array[2*j+1]=.5+v*.5;
      }
      geo.computeVertexNormals();
      return mesh(head,geo,0,0,0,c,false);
    }
    dome(.469,.37,.012,accent);
    dome(.449,.353,.022,trim);
    dome(.439,.342,.028,portraitArt?new T.MeshBasicMaterial({map:portraitArt.tex}):0xffcdab);
    const strap=mesh(head,new T.TorusGeometry(.459,.038,8,36),0,.207,-.057,accent,false);
    strap.rotation.x=PI/2+.12;
    strap.scale.set(1.025,.78,1.65);
    for(const s of [-1,1]){
      const side=joint(head,s*.492,.01,.012);
      side.rotation.z=-s*PI/2;
      band(side,0,.004,0,.145,.169,.091,trim);
      band(side,0,.06,0,.127,.138,.06,accent);
      band(side,0,.092,0,.084,.099,.024,bright);
      const base=joint(head,s*.305,.283,-.022);
      ears.push({base,s});
      const pinna=new T.SphereGeometry(1,16,15);
      const points=pinna.attributes.position;
      for(let j=0;j<points.count;j++){
        const y=points.getY(j),k=1-.41*y;
        points.setXYZ(j,points.getX(j)*k,y,points.getZ(j)*k-.12*y*y);
      }
      pinna.computeVertexNormals();
      mesh(base,pinna,0,.212,0,paper).scale.set(.123,.286,.101);
      mesh(base,pinna,0,.237,.041,accent).scale.set(.097,.238,.082);
      mesh(base,pinna,0,.239,.074,0xff9ea6,false).scale.set(.065,.18,.062);
    }
    const visor=joint(head,0,.361,.273);
    visor.rotation.x=-.79;
    pad(visor,0,0,0,.44,.154,.077,trim,.036);
    const lens=new T.MeshBasicMaterial({color:0xe1faff});
    if(i===1||i===3){
      pad(visor,0,0,.031,.354,.103,.046,accent,.023);
      band(visor,0,0,.067,.079,.089,.05,charcoal).rotation.x=PI/2;
      band(visor,0,0,.091,.056,.063,.015,lens).rotation.x=PI/2;
    }else{
      const glass=new T.MeshStandardMaterial({color:0x4ddeff,metalness:.27,roughness:.18});
      for(const s of [-1,1]){
        pad(visor,s*.099,0,.042,.171,.098,.04,glass,.019);
        pad(visor,s*.099-.018,.004,.064,.032,.081,.008,lens,.003).rotation.z=-.54;
      }
    }

    }
    const palmTurn=new T.Quaternion(),handTarget=new T.Quaternion(),roll=new T.Euler();
    const ease=u=>{const a=Math.max(0,Math.min(u,1));return a*a*(3-2*a)};
    // Deterministic FK. Sampling the same time in reverse returns the same pose.
    function pose(seconds=0,action='idle',amount=1,speech=null,deferFace=false){
      const t=Number.isFinite(seconds)?seconds:0, strength=Math.min(1,Math.max(0,amount));
      const phase=t+i*1.394, sin=Math.sin,cos=Math.cos;
      const weight=name=>action===name?strength:0;
      const push=weight('push'),work=weight('work'),give=weight('give')+push,take=weight('take'),carry=give+take;
      const cheer=weight('cheer'),wave=weight('wave'),oops=weight('oops');
      const q=t%4,gesture=ease((q-.035)/.31)*ease((3.97-q)/.34);
      const wink=weight('wink')*gesture,smug=weight('smug')*gesture;
      const cheeks=weight('reference')+weight('call')+weight('wink')+weight('smug')-wink-smug;
      const pinch=weight('reference')*(Math.exp(-(((q-.59)/.275)**2))+.83*Math.exp(-(((q-2.38)/.30)**2)));
      const chuckle=smug*(Math.exp(-(((q-.90)/.085)**2))+.8*Math.exp(-(((q-1.12)/.085)**2))+.72*Math.exp(-(((q-2.69)/.09)**2)));
      const beat=sin(phase*3.7),breath=sin(phase*2.8),nod=sin(phase*6.55);
      const jumpT=(.98*t+.03*i)%1;
      const hop=(jumpT-.17)/.56;
      const airborne=hop>0&&hop<1?4*hop*(1-hop):0;
      const squash=jumpT<.17?sin(PI*jumpT/.17):jumpT>.73?sin(PI*(jumpT-.73)/.27):0;
      const dance=scope.mamboStep?.(t,action,strength);
      const reveal=action==='jackpot'&&scope.dieReveal?.(t);
      body.position.y=.235*cheer*airborne+(dance?.rise||0)*.038;
      body.position.x=(dance?.sway||0)*.068;
      if(reveal){body.position.y+=.21*reveal.air;body.position.x+=.045*reveal.look}
      waist.position.y=.388+.011*breath-.053*cheer*squash+.015*work*nod+.026*wave*beat+
        .018*chuckle+.013*wink*sin(q*7)+.011*weight('call')*sin(q*19.5);
      waist.rotation.set(.072*work+.038*give-.11*oops+.042*smug,
        .09*work*beat-.173*smug+.106*wink,.018*beat+.064*wave+.077*smug-.111*wink+.029*chuckle);
      if(dance)waist.rotation.z+=.086*dance.sway;
      if(reveal){waist.rotation.z+=reveal.tilt*.38;waist.position.y-=reveal.dip*.043}
      for(const {hip,ankle,s} of legs){
        const bend=cheer*airborne*(s>0?.39:.2)+(s>0?.43*wink:.09*smug)+(dance?.step(s)||0)*.63;
        hip.rotation.x=bend+s*push*.50*sin(t*9);
        hip.rotation.z=s*cheer*airborne*.23+(s>0?.24*wink:-.09*smug);
        if(reveal){hip.rotation.x+=(.28+.12*s)*reveal.air;hip.rotation.z+=s*.34*reveal.air}
        ankle.rotation.set(-bend*.31,s*.12,0);
      }
      tail.rotation.y=.38*sin(4.6*phase)+.29*sin(10*phase)*cheer;
      tail.rotation.x=-.09+.08*beat-.26*cheer*airborne;
      if(reveal)tail.rotation.x-=.27*scope.dieReveal(t-.08).air;
      const pitch=-.16+.022*breath+.15*work+.053*work*nod+.129*carry-.102*cheer-.09*oops;
      head.rotation.set(pitch,.104*sin(phase*1.71)*(1-.65*carry)+wave*.123,-.023*beat+.088*wave+.087*cheer*nod-.119*oops);
      for(const {base,s} of ears){
        const flick=(.686*phase+(s+1)*.26)%1;
        const twitch=flick<.15?sin(flick*TAU/.15):0;
        base.rotation.set(.065+.055*beat+.175*twitch+.14*work*nod,s*.133,
          -s*(.188+.045*cos(phase*3.5+s)+.13*twitch+.12*cheer*beat+.33*oops));
        if(reveal)base.rotation.z-=s*(.06*reveal.air+.23*reveal.dip);
      }
      for(const {s,shoulder,elbow,hand} of arms){
        const push=(1+sin(phase*7.1+s*PI/2))/2;
        // Both palms meet a tray at y ≈ .70, z ≈ .47. Handed tasks differ by station.
        let reach=.046+.032*sin(phase*2.6+s),spread=.31+.023*beat,bend=.148+.053*sin(phase*3.2+s),curl=-.092;
        const mix=(amount,r,z,b,c=0)=>{
          reach+=amount*(r-reach);spread+=amount*(z-spread);
          bend+=amount*(b-bend);curl+=amount*(c-curl);
        };
        const job=[
          [1.04+.27*push,.159,.42],                  // steady the frame
          [.88+.35*push,.083,.61-.17*push],          // index the pickup tray
          [.92+.27*push,.118+.12*nod,.47],           // inspect the loop
          [1.09+.12*beat,.168+.18*push,.29],         // trace the perimeter
          [1.27-.42*push,.091,.41],                  // alternate test switches
          [.88+.35*push,.083,.61-.17*push]          // console duty
        ][i];
        mix(work,...job);
        mix(give,1.344,.036,.328);
        mix(take,1.285,.061,.504);
        mix(cheer,.32,1.79+.118*beat,.24,.251+.128*nod);
        const greeting=s===1?wave:0,peace=s===1?wink:0,hip=s===-1?smug:0;
        const pat=cheeks+(s<0?wink:smug),cover=s>0?smug:0;
        mix(greeting,.44,1.01+.068*nod,.28,1.24+.20*beat);
        if(s===-1)mix(wave,.14,.32,.16,-.085);
        mix(oops,.914,.545,1.255,-.52);
        mix(hip,.37,.93,.29,-1.92);
        mix(pat,1.345+.041*beat+.062*chuckle,.14-.20*cover,.91+.025*cover,-.097-.23*cover);
        if(pinch){reach+=.12*pinch;spread-=.077*pinch;bend+=.07*pinch}
        mix(peace,.26,1.71+.04*nod,.18,.32+.08*sin(8*q));
        if(reveal){
          const open=reveal.stretch;
          mix(strength,1.34-.92*open,.21+1.71*open,.94-.7*open,.32*open);
        }
        if(dance){
          const a=dance.open;
          mix(strength,.64+.44*(1-a)+.29*s*dance.sway,.36+a*1.33,1.12-.93*a,.24*a);
        }
        elbow.position.y=-.20-.032*pat-.017*cover;
        hand.position.y=-.224-.015*pat;
        shoulder.position.y=.323+.021*pat+.023*pinch;
        shoulder.rotation.set(-reach,0,s*spread);
        elbow.rotation.set(-bend,0,s*curl);
        handPose(s,'rest');
        hand.rotation.y+=.065*sin(phase*2.6+s);
        hand.rotation.z-=s*(.068+.048*nod);
        if(carry)handPose(s,'grip',carry);
        if(work)handPose(s,'cup',work);
        if(oops)handPose(s,'wave',.76*oops);
        if(cheer)handPose(s,'wave',.91*cheer);
        if(greeting){
          handTarget.setFromEuler(roll.set(-PI+.12+.082*nod,-s*.09,-s*(.26+.21*beat),'ZXY'));
          handPose(s,'wave',greeting,handTarget);
        }
        if(peace){
          handTarget.setFromEuler(roll.set(-PI+.14,-s*.16,-s*(.31+.078*sin(9*q)),'ZXY'));
          handPose(s,'victory',peace,handTarget);
        }
        if(pat){
          // Fingertips up alongside the cheek, palm turned inwards.
          handTarget.setFromEuler(roll.set(-PI+.33,s*(PI-.37),s*.19,'YXZ'));
          handPose(s,'cup',pat,handTarget);
        }
        if(hip)handPose(s,'grip',hip);
      }
      const blink=(phase*(.26+.021*i))%1;
      const state=oops>.45?'oops':cheer>.45?'cheer':blink>.957?'blink':
          ((wave>.34||carry>.5||work>.79)&&sin(phase*11.2)>.24)?'talk':'idle';
      if(actor){
        actor.pose(t,action,strength,speech,deferFace);
        // This suit owns the jump, so the portrait follows the collar only.
        actor.head.parent.parent.position.y=0;
      }else portraitArt?.set(speech?.mouth&&speech.mouth!=='rest'?'talk':state);
    }
    pose(0);
    return {root,pose,expression:actor?.expression,rig:{body,waist,head,arms,legs,ears,tail,handPose,zipper,radio}};
  }
  scope.makeCrew=makeCrew;
})(typeof window==='undefined'?globalThis:window);
