/* Tailored to the supplied front view. Coordinates in image pixels above
 * the ground. All visible parts, including trim, use solid 3-D geometry.
 * Batches are split at moving joints to keep the relay scene lightweight. */
(function(scope){
'use strict';
scope.makeMamboOutfit=function(parent,opts={}){
  const T=scope.THREE,V=T.Vector3,PI=Math.PI,TAU=PI*2;
  const {sin,cos,pow,abs,max,min}=Math;
  const skin=0xffe9ce,ivory=0xfff9ff,ink=0x3d3558,navy=0x45416b,
    plum=0x8d4058,red=0xb34755,leather=0x906056,gold=0xffdb9a,
    shade=0xc2afc5,edge=0x3c2946;
  const group=(p,name,x=0,y=0,z=0)=>{
    const a=new T.Group();a.name=name;a.position.set(x,y,z);p.add(a);return a;
  };
  const root=group(parent,'Mambo • race costume');
  const colors=new Map();
  const fabric=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
  function color(c){
    if(!colors.has(c))colors.set(c,new T.Color(c));
    return colors.get(c);
  }
  const shadow=(a)=>.7+.23*max(0,cos(a))+.087*cos(a+.86);
  function batch(p,name){
    const xyz=[],rgb=[],tri=[];
    const vert=(x,y,z,c,f=1)=>{
      const k=color(c);xyz.push(x,y,z);rgb.push(min(1,f*k.r),min(1,f*k.g),min(1,f*k.b));
    };
    function grid(w,h,point){
      const start=xyz.length/3;
      for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
        const at=start+j*(w+1)+i;
        point(i/w,j/h,i,j);
        if(i<w&&j<h)tri.push(at,at+1,at+w+1,at+w+1,at+1,at+w+2);
      }
    }
    // Horizontal elliptical pattern rings. Rows: y, half-width, half-depth,
    // pigment, x, z, brightness. Optional transform cuts curved fabric edges.
    function loft(rows,n=28,adjust=null){
      grid(n,rows.length-1,(u,v,i,j)=>{
        const [y,w,d,c,x=0,z=0,f=1]=rows[j],a=(u-.5)*TAU;
        const q=adjust?adjust(a,v,i,j):null;
        vert(x+sin(a)*w*(q?.r??1),y+(q?.lift??0),z+cos(a)*d*(q?.r??1),
          q?.c??c,f*(q?.f??1)*shadow(a));
      });
    }
    function oval(x,y,z,w,h,d,c,n=12,m=7,tilt=0){
      grid(n,m,(u,v)=>{
        const a=TAU*u,b=(v-.5)*PI,xx=sin(a)*cos(b)*w,yy=h*sin(b);
        vert(x+xx*cos(tilt)-yy*sin(tilt),y+xx*sin(tilt)+yy*cos(tilt),z+d*cos(a)*cos(b),c,
          .9+.102*cos(a+.68)*cos(b)+.094*sin(b));
      });
    }
    function cord(pts,r,c,n=6){
      const track=pts.map(a=>new V(...a)),normal=new V(),tangent=new V(),bitangent=new V();
      const z=new V(0,0,1),x=new V(1,0,0);
      grid(n,pts.length-1,(u,v,i,j)=>{
        const a=TAU*u,P=track[j];
        if(i===0){
          tangent.subVectors(track[min(j+1,pts.length-1)],track[max(j-1,0)]).normalize();
          normal.crossVectors(tangent,abs(tangent.z)<.98?z:x).normalize();
          bitangent.crossVectors(normal,tangent);
        }
        const rr=typeof r==='number'?r:r[j],m=rr*sin(a),l=rr*cos(a);
        vert(P.x+normal.x*m+bitangent.x*l,P.y+normal.y*m+bitangent.y*l,
          P.z+normal.z*m+bitangent.z*l,c,.87+.16*cos(a-.6));
      });
    }
    function strip(rows,c){
      grid(2,rows.length-1,(u,v,i,j)=>{
        const [l,r,y,z,tilt=0,dep=2,cc=c]=rows[j];
        vert(l+(r-l)*u,y+(u-.5)*tilt,z+dep*sin(u*PI),cc,[.78,1,.83][i]);
      });
    }
    function finish(){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      g.setIndex(tri);g.computeVertexNormals();
      const o=new T.Mesh(g,fabric);o.name=name;o.castShadow=true;
      p.add(o);return o;
    }
    return {loft,oval,cord,grid,vert,strip,finish,count:()=>xyz.length/3};
  }
  const body=batch(root,'Pleated dress • embroidered panels');
  // The front and back panels descend farther than the hip gussets.
  const flounce=(a,amt=1)=>(27*pow(abs(sin(a)),2.3)-3*cos(a))*amt;
  const pleat=a=>pow((1-cos(18*a))/2,3);
  const gathers=(a,v)=>({lift:flounce(a,1-.6*v)+1.55*cos(27*a)*(1-v),r:1-.023*pleat(a)+.012*sin(36*a),f:1-.15*pleat(a)});
  body.loft([[86,0,0,shade],[87,115,88,0xf4eaf5],[88.5,120,91,0xfffaff],
    [94,117,91,ivory],[110,108,83,0xfffbff],[129,103,76,shade],[152,88,69,shade]],144,gathers);
  const folds=a=>1-.056*pleat(a)+.004*sin(18*a);
  const rows=[[105.3,114.6,88.9,edge],[107,115,89,ink],[115.8,111,87,ink],
    [116.1,111,87,0xf2caad],[117.8,110.5,86.8,0xf2caad],[118,110.5,86.8,navy],
    [143,98,78,navy],[171,78,62,0x3b385f],[199,57,49,ink]];
  function drape(a,y){
    const k=max(0,min(1,(y-105)/94)),p=pleat(a);
    return {lift:flounce(a,pow(1-k,1.4))+1.3*cos(5*a)*(1-k),r:folds(a),f:1-.31*p+.036*cos(18*a+.43)};
  }
  body.loft(rows,108,(a,v,i,j)=>drape(a,rows[j][0]));
  // Surface coordinates keep the appliqué on the folds as the skirt flares.
  function cloth(a,y,h=1.35){
    let n=1;while(n<rows.length-1&&rows[n][0]<y)n++;
    const A=rows[n-1],B=rows[n],q=(y-A[0])/(B[0]-A[0]);
    const f=drape(a,y),w=A[1]+q*(B[1]-A[1]),d=A[2]+q*(B[2]-A[2]);
    return [sin(a)*(w*f.r+h),y+f.lift,cos(a)*(d*f.r+h)];
  }
  function stitch(x,y,pts,r=1,c=0xa69aad){
    body.cord(pts.map(([u,v])=>cloth(x+u/100,y+v,1.3)),r,c,4);
  }
  // Star flowers, stems, leaves, moon and embroidered crosses.
  for(let j=0;j<8;j++){
    const a=PI*j/4-.16;
    const flower=Array.from({length:11},(_,i)=>{
      const r=i%2?3.8:8;return [r*sin(i*PI/5),r*cos(i*PI/5)];
    });
    stitch(a,150,flower,1.3);
    stitch(a+.03,122,[[0,0],[4,7],[10,13],[20,18]],.95);
    stitch(a+.03,122,[[6,8],[16,11],[11,8],[6,8],[1,14],[-4,15],[0,10],[5,8]],1);
    stitch(a-.3,137,[[2,4],[5,2],[4,-2],[1,-4],[-5,-3]],1.15);
    stitch(a-.21,128,[[0,-2],[1,2],[2,-2],[0,0]],1.45);
  }
  for(const side of [-1,1]){
    const theta=(u,v)=>side*(.957+(u-.5)*(.163+.068*(1-v)));
    body.grid(8,9,(u,v)=>body.vert(...cloth(theta(u,v),104+75*v,2.7),ivory,.93+.07*cos(4*PI*u)));
    for(let i=0;i<4;i++)for(const s of [0,1]){
      const path=[];
      for(let k=0;k<=4;k++){
        const v=.28+(i+k/4)*.175,u=s?1-k/4:k/4;
        path.push(cloth(theta(u,v),104+75*v,3.8));
      }
      body.cord(path,1.6,ink,5);
    }
  }
  // Gathered blouse and collar under a deep red front-laced corset.
  body.loft([[202,55,43,0xc4aabf],[224,56,42,0xe0d0e1],[248,64,49,ivory],
    [276,70,51,0xfffbff],[287,64,44,0xf5eaf9],[301,28,27,ivory]],40);
  body.loft([[295,19,18,skin],[337,23,20,skin]],24);
  for(const s of [-1,1]){
    body.cord([[s*10,218,48],[s*11,247,50],[s*12,271,51],[s*9,287,45]],1.45,0xddcfe2);
    body.strip([[0,s*15,278,53,4],[s*25,s*40,288,42,3],[s*18,s*29,303,25,-2]],0xe6d3e7);
  }
  for(const y of [211,237])body.oval(3,y,51,4.3,4.3,2.6,0x958793);
  const corset=[[177,63,48,0x753343],[181,65,51,0x8d3040],[194,73,57,red],
    [211,63,52,red],[225,59,49,0x983f51],[231,58,48,0x532d38],[236,58,47,0x4a2c38]];
  body.loft(corset,52,(a,v)=>({lift:-13*pow(max(0,cos(a)),24)*v}));
  body.strip([[-16,21,182,61],[-15,20,195,58],[-14,19,220,51],[-13,19,225,49]],ivory);
  for(const s of [-1,1]){
    body.strip([[3+s*15,3+s*30,180,57],[3+s*13,3+s*28,196,58],[3+s*12,3+s*27,221,50],[3+s*11,3+s*31,230,46,10]],0x4a2d38);
  }
  for(let k=0;k<3;k++){
    const y=195+13*k,z=61-k*4.1;
    for(const s of [-1,1]){
      const x=3+s*(22-.6*k);
      body.oval(x,y,z,4.4,4.4,1.8,gold);
      body.oval(x,y,z+1.3,2.65,2.6,1.5,0x493146);
      if(k<2)body.cord([[x,y,z+2],[3,y+6.5,z+1.6+s*.62],[3-s*(21.4-.6*k),y+13,z-2]],1.45,ink);
    }
    body.cord([[-18,y,z+1.75],[3,y,z+3.1],[24,y,z+1.75]],1.15,ink);
  }
  // Double-looped bow with notched ribbon tails.
  for(const s of [-1,1]){
    const x=k=>4+s*k;
    body.strip([[x(3),x(10),293,55],[x(1),x(18),279,55,4*s],[x(4),x(26),262,54,3*s]],0x726ba3);
    body.strip([[x(1),x(4),293,55],[x(12),x(21),275,57,-5*s],[x(15),x(23),263,55,3*s]],0x8784b2);
    body.strip([[x(2),x(16),287,58,-4*s],[x(0),x(28),290,58,-5*s],[x(0),x(31),297,59,4*s],[x(0),x(28),300,57,6*s]],0x42385f);
    body.strip([[x(3),x(19),291,62],[x(5),x(29),294,62,-3*s],[x(8),x(25),297,61,4*s]],0x837eb0);
  }
  body.oval(4,294,62,7,6,5,0x625687);
  // Offset buckle and two hanging leather straps.
  body.loft([[178,70,57,0x563736],[178.2,83,66,0x71473f],[180,83,66,leather],[191,79,64,leather],
    [192.5,76,64,0x74463d],[192.7,69,55,0x683f39]],64,a=>({lift:6*sin(a)+1.3*cos(a)}));
  body.strip([[-71,-86,194,24,1],[-70,-105,180,40,4],[-84,-119,160,42,-7],[-100,-115,155,41,-6]],leather);
  body.strip([[-90,-79,166,42],[-74,-69,184,42],[-64,-53,191,35]],0x59383d);
  body.strip([[-115,-95,158,44,9],[-89,-65,175,43,7],[-68,-45,184,51,4],[-42,-25,185,57]],0x936359);
  const buckle=Array.from({length:25},(_,i)=>[45+13*cos(TAU*i/24),192+14*sin(TAU*i/24),56-5*cos(TAU*i/24)]);
  body.cord(buckle,2.4,gold,7);body.cord([[42,192,59],[60,196,54]],1.65,gold);
  body.strip([[5,26,190,65,-3],[13,34,174,64,-3],[29,49,147,70,3]],0x916159);
  body.strip([[27,49,153,74,2],[30,52,141,75,3],[33,51,139,74,2]],gold);
  body.oval(41,146,78,2,3,1,0xd49f72);
  body.strip([[-116,-103,165,44,5],[-74,-82,182,48,-2],[-57,-66,185,54]],0x7b504b);
  body.finish();

  const legs=[],arms=[];
  for(const s of [-1,1]){
    const hip=group(root,'Hip',s*39,117,0),shoe=batch(hip,'Embroidered boots');
    legs.push({hip,s});
    shoe.loft([[-58,16.5,15,skin],[-17,20.7,18.6,skin],[1,21,20,skin]],20);
    shoe.loft([[-46,20,19,plum],[-44,21,20,red],[-40,22,20,plum],[-36,23,21,0xb06766],[-31,23,20,0x723647]],22);
    shoe.loft([[-60,16,15,0xffdba5],[-56,17.3,17,0xf0cbb8],[-48,18.9,17.8,skin]],22);
    shoe.loft([[-114,8,14,edge,0,4],[-103,10,14,0x503044,0,4],[-84,14,14,0x583747],
      [-64,18,17,0x483041],[-59,18.6,18.4,edge]],24,a=>({lift:-2*cos(2*a)}));
    shoe.strip([[-15,15,-68,13],[-12,12,-59,16],[-9,9,-45,18]],ink);
    shoe.loft([[-117,0,0,edge,0,10],[-116,9,15,edge,0,10],
      [-114,9,16,0xf4c9a3,0,10],[-108,8,15,0xf4d0ac,0,10],[-105,7,10,0x694442,0,8]],16);
    for(const j of [-1,1])shoe.oval(j*7,-63,16,1.9,2,2,ivory,8,5);
    shoe.finish();

    const side=group(root,'Sleeve',s*58,277,4);
    const top=group(side,'Shoulder'),elbow=group(side,'Elbow'),hand=group(side,'Hand');
    const upper=batch(top,'Puff sleeve');
    upper.loft([[-18,1,1,shade],[-12,18,15,ivory],[2,26,23,0xfffbff],[27,28,24,ivory],[48,26,24,ivory],[60,20,20,0xf9ecf8],[72,0,0,0xd0bdd3]],24);
    upper.finish();
    const cuff=batch(elbow,'Ruffled cuff');
    cuff.loft([[-19,0,0,shade],[-14,18,15,0xf0e2ee],[-6,26,24,0xfffbff],
      [12,29,27,ivory],[37,25,24,0xfffbff],[50,19,19,0xf4e8f3],[55,18,18,ink],
      [58,18,18,navy],[60,18,18,0x8780aa],[62,17,17,ink],[64,16,16,ink],[64,0,0,0x737297]],26);
    cuff.finish();
    const palm=batch(hand,'Folded hand');
    palm.loft([[-6,11,11,0xf3d3bd],[4,12,12,skin],[21,14,11,skin],[34,14,10,skin],
      [46,12,10,skin],[52,0,0,skin]],20);
    const knuckles=[];
    for(const k of [-1,0,1]){
      knuckles.push(palm.count());
      palm.oval(k*7,45-abs(k)*2,0,6.8,17-abs(k)*2,8,skin,10,7);
    }
    knuckles.push(palm.count());
    palm.oval(-s*11,33,2,6,12,7,skin,10,6,-s*.31);
    const palmMesh=palm.finish();
    // Articulate the existing fingers, keeping both the reference mesh and
    // its UV-free static export untouched. The extended tips form a V.
    let peace=null;
    if(s>0){
      const attr=palmMesh.geometry.attributes.position;
      const rest=attr.array.slice(),delta=new Float32Array(rest.length);
      for(let i=0;i<knuckles.length;i++){
        const end=knuckles[i+1]??attr.count;
        for(let j=knuckles[i];j<end;j++){
          const x=rest[j*3],y=rest[j*3+1],z=rest[j*3+2];
          if(i===0||i===2){
            const sign=i===0?-1:1;
            const lift=(y-28)/30;
            delta[j*3]=sign*(17*lift-6)-.07*(x-sign*7);
            delta[j*3+1]=lift*(i===0?22:26);
            delta[j*3+2]=-lift*5;
          }else if(i===1){
            delta[j*3+1]=-9-.36*(y-45);
            delta[j*3+2]=7-.07*z;
          }else{
            delta[j*3]=6+.37*(y-32);
            delta[j*3+1]=-4;
            delta[j*3+2]=10;
          }
        }
      }
      let last=0;
      peace=function(amount){
        if(last===amount)return;
        last=amount;
        for(let i=knuckles[0]*3;i<rest.length;i++)attr.array[i]=rest[i]+amount*delta[i];
        attr.needsUpdate=true;
        palmMesh.geometry.boundingSphere=null;
        palmMesh.geometry.boundingBox=null;
      };
    }
    arms.push({side,s,top,elbow,hand,peace});
  }
  const tail=group(root,'Tail',0,183,-50),hair=batch(tail,'Layered tail');
  hair.loft([[-133,0,0,0x71334b,-11,-58],[-113,15,13,0x85344e,4,-61],
    [-95,21,19,0x8d4257,13,-66],[-64,22,19,0x9c4b62,19,-61],
    [-39,23,22,0x9a5165,12,-49],[-23,21,19,0xa25261,3,-36],
    [-11,16,20,0xa54d65,0,-20],[0,15,15,0x893848]],26);
  hair.loft([[-101,1,0,plum,29,-60],[-71,12,9,0xa65467,31,-63],
    [-40,11,7,0xa04b61,21,-49],[-10,9,9,0x844355,6,-28]],14);
  hair.finish();
  const sash=group(root,'Trailing sash',-105,353,-48),stream=batch(sash,'Satin streamer');
  stream.grid(5,9,(u,v)=>{
    const fold=6*sin(v*PI*1.8),cut=max(0,(v-.888)*9)*min(1,u*1.8)*25;
    stream.vert(-59*v+fold+41*u,-177*v+cut+3*u,-7-14*sin(v*PI)-6*cos(u*PI),
      u===0?0x814052:0xa74560,.94+.1*sin(3*u+v*2));
  });
  stream.finish();

  const axis=new V(0,1,0),d=new V(),e=new V(),w=new V(),h=new V();
  function link(mesh,start,end,rest){
    mesh.position.copy(start);
    d.subVectors(end,start);
    mesh.scale.y=d.length()/rest;
    if(mesh.scale.y>.0001)mesh.quaternion.setFromUnitVectors(axis,d.normalize());
  }
  const zero=new V();
  function smooth(x){
    const q=max(0,min(1,x));
    return q*q*(3-2*q);
  }
  function pose(t=0,action='reference',strength=1){
    const k=min(1,max(0,strength)),beat=sin(t*4.5),swing=sin(t*9);
    const staged=action==='smug'||action==='wink'||action==='oops';
    const dance=scope.mamboStep?.(t,action,k);
    const reveal=action==='jackpot'?scope.dieReveal(t):null;
    // Aligned to the four-second expression loop. Stateless evaluation
    // keeps arbitrary seeks and manual single-frame exports deterministic.
    const u=((t%4)+4)%4,phase=u*PI*.5;
    const glide=smooth(u/.4)*smooth((4-u)/.38);
    const pulseAt=(time,width)=>Math.exp(-((u-time)**2)/(width*width));
    const shrug=8*pulseAt(.9,.082)+5.5*pulseAt(1.12,.081)
      +4.3*pulseAt(2.58,.093)+3*pulseAt(2.79,.11);
    const flick=sin((u-1.15)*TAU*1.5);
    const accent=staged?(action==='oops'?.88+.12*glide:glide)*k:0;
    for(const {s,hip} of legs){
      const kick=action==='cheer'?k:0;
      const heel=action==='wink'&&s<0?accent*(.27+.28*pulseAt(1.15,.41)):0;
      hip.rotation.set(-kick*(.13+.15*s*beat)+heel,.055*s,s*(.012+heel*.22+kick*(.12+.084*s*beat)));
      if(reveal){hip.rotation.x-=(.25+s*.18)*reveal.air;hip.rotation.z+=s*.28*reveal.air}
      if(dance){hip.rotation.x-=.49*dance.step(s);hip.rotation.z+=s*.21*dance.step(s)}
    }
    tail.rotation.y=staged?.19*sin(phase*2)+.09*accent*flick:.19*sin(t*3.5)+.14*(action==='cheer'?swing:0);
    tail.rotation.x=.08*sin(staged?phase*2:t*3.14)-.12;
    sash.rotation.z=-.027+(staged?.032*sin(phase*2)+.024*sin(phase*3):.032*sin(t*3.02)+.024*beat);
    if(reveal){
      const follow=scope.dieReveal(t-.09);
      tail.rotation.y+=follow.tilt;
      tail.rotation.x-=.31*follow.air;
      sash.rotation.z-=.22*follow.air+.11*reveal.dip;
    }
    for(const {s,side,top,elbow,hand,peace} of arms){
      const pulse=sin(t*7+s),reach=opts.handZ||0;
      // Joint targets in the same local space as the face. The right hand
      // rests slightly higher, in keeping with the tilted head in the source.
      e.set(s*80,229+s*2,17);w.set(s*91,188,60);h.set(s*.5,-.74,.63);
      const move=(a,b,c)=>{
        d.set(...a);e.lerp(d,k);d.set(...b);w.lerp(d,k);d.set(...c);h.lerp(d,k);
      };
      side.position.y=277+(action==='smug'?shrug*accent*(s>0?1:.74):0);
      peace?.(action==='wink'?k*smooth((u-.16)/.28)*smooth((3.93-u)/.37):0);
      if(reveal){
        const f=reveal.stretch;
        move([s*(63+54*f),243+f*32,52],[s*(52+132*f),281+f*(14+s*11+18*reveal.air),108+f*16],
          [s*(.08+.66*f),1-.36*f,.17]);
      }else if(action==='reference'||staged){
        move([s<0?-63:72,s<0?246:250,52],[s<0?-42:57,s<0?277:280,102+reach],[s<0?.245:-.07,1,.22]);
        if(action==='reference'){
          const pinch=pulseAt(.585,.265)+.83*pulseAt(2.38,.3);
          w.x+=s*7*pinch;w.y+=15*pinch;w.z+=9*pinch;
          e.x-=s*10*pinch;e.y+=6*pinch;
        }
        // The wrist follows a curved path around the fringe and the belt.
        // The hand on the hip rolls palm-in; the other touches the mouth.
        const aim=(a,b,c,lift=0)=>{
          d.set(...a);e.lerp(d,accent);d.set(...b);w.lerp(d,accent);
          d.set(...c);h.lerp(d,accent);
          const arc=4*accent*(1-accent);
          w.z+=lift*arc;e.z+=lift*.4*arc;
        };
        if(action==='smug'){
          if(s<0)aim([-126,245+shrug*.8,21],[-102,207,40],[.95,-.28,.5],14);
          else aim([70,256+shrug,74],[39,295+shrug*.6,129+reach],
            [-.49+.045*sin(phase*3),.91,.08],6);
        }else if(action==='wink'){
          if(s<0)aim([-76,244,57],[-58,285,115+reach],[.19,1,.24],8);
          else aim([108,266+3*flick,75],[133+4*flick,305+4*cos(phase*3),147+reach],
            [.015+.18*flick,1,.149],14);
        }else if(action==='oops'){
          const gasp=12*pulseAt(.51,.14)+4*pulseAt(.98,.13)+2*cos(4*phase);
          const out=s>0?21-13*sin(1.92*t):0;
          aim([s*(83+gasp*.35),243+gasp,66+out*.4],[s*(66+gasp*.64),271+gasp,132+out+reach],
            [s*(.16+.067*flick),.98,.14],12);
        }
      }
      else if(dance){
        const a=dance.open,lift=17*s*dance.sway;
        move([s*(84+34*a),231+31*a+lift,46],[s*(69+94*a),264+18*a+lift,102-46*a],[s*a,1-a,.29]);
      }
      else if(action==='work')move([s*64,232,37],[s*47,211+pulse*10,98],[s*.03,-.5+pulse*.24,1]);
      else if(action==='give')move([s*60,235,45],[s*49,218,106],[-s*.23,.09,1]);
      else if(action==='take')move([s*66,229,44],[s*53,236,107],[-s*.21,.4,1]);
      else if(action==='wave'&&s<0)move([-104,270,53],[-131+12*beat,298,105],[-.22+.52*swing,1,.13]);
      else if(action==='cheer')move([s*113,281,49],[s*(139+8*beat),315+11*beat,108],[s*(.51+.22*beat),.92,.13]);
      e.sub(side.position);w.sub(side.position);
      link(top,zero,e,56);link(elbow,e,w,64);
      hand.position.copy(w);hand.quaternion.setFromUnitVectors(axis,h.normalize());
    }
  }
  pose();
  function reach(s,point,blend){
    const {side,top,elbow,hand}=arms.find(arm=>arm.s===s);
    w.copy(hand.position).lerp(d.copy(point).sub(side.position),blend);
    e.copy(elbow.position).lerp(d.copy(w).multiplyScalar(.48).add(new V(s*11,-27,4)),blend);
    link(top,zero,e,56);link(elbow,e,w,64);
    hand.position.copy(w);hand.quaternion.setFromUnitVectors(axis,h.set(.06*s,.07,1).normalize());
  }
  return {root,pose,legs,arms,reach};
};
})(typeof window==='undefined'?globalThis:window);
