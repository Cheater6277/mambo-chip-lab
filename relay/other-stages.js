/* Auxiliary stations in the chip-on-board route.
 * Geometry uses illustrative world units. Each update samples an absolute,
 * normalized time so seeking backwards never accumulates transforms.
 */
(function () {
  'use strict';
  window.otherData = {
    dicing: {
      id:'dicing', duration:15, name:'晶圆切割', en:'Wafer Dicing', equipment:'单主轴晶圆切割机',
      intro:'先把晶圆切开。蓝膜留着，切好的裸片就不会散开。',
      source:'https://www.disco.co.jp/eg/products/dicer/dad3350.html',
      steps:[
        {name:'显微对准',info:'看右侧显微镜。吸盘微转，让切割道对齐进给方向。'},
        {name:'进给切割',info:'刀片旋转，水流冷却。吸盘带着晶圆往返，主轴逐道换位。'},
        {name:'转台换向',info:'抬刀，吸盘转过 90°。交叉切完，裸片仍排在蓝膜上。'}
      ]
    },
    wire: {
      id:'wire',duration:15,name:'引线键合',en:'Wire Bonding',equipment:'热超声金线球焊机',
      intro:'芯片贴牢了，还要接通电路。跟着金线看它怎样跨过裸片边缘。',
      source:'https://www.palomartechnologies.com/processes/wire-bonding/gold-wire',
      steps:[
        {name:'成球初焊',info:'电极放电，金丝末端熔成小球。瓷嘴在裸片焊盘上压出第一焊点。'},
        {name:'放线起弧',info:'线夹松开，瓷嘴边抬边放线。看线弧怎样越过裸片边缘。'},
        {name:'压焊断尾',info:'瓷嘴把金线压在板上焊盘。线夹闭合，焊头抬起扯断尾丝。'}
      ]
    },
    encap: {
      id:'encap',duration:15,name:'包封',en:'Glob Top Encapsulation',equipment:'视觉定位包封点胶机',
      intro:'细金线容易受损。这里用局部滴胶保护裸片和线弧，留出测试点。',
      source:'https://www.nordson.com/en/products/electronics-solutions-products/asymtek-spectrum-ii-s2-900-precision-fluid-dispensing-system',
      steps:[
        {name:'定位测高',info:'相机找板上标记，测高头读取表面高度。针头移到胶区上方。'},
        {name:'注胶包覆',info:'胶从针尖流下，沿裸片向外铺展。透过示意胶层，看它盖住线弧。'},
        {name:'收针固化',info:'先停胶，再收针。转到后续固化环节，外围金色测试点仍露在外面。'}
      ]
    },
    test: {
      id:'test',duration:15,name:'电气测试',en:'Electrical Test',equipment:'板级电测仪与压合夹具',
      intro:'包封后，电路还能接通吗？用弹簧探针接触板上预留的金色测试点。',
      source:'https://www.keysight.com/content/dam/keysight/en/doc/gate/application-notes/In-Circuit-Testplans.pdf#page=4',
      steps:[
        {name:'压合接触',info:'夹具沿导柱下降。针尖碰到测试点后停住，针筒内的弹簧继续压缩。'},
        {name:'逐点采集',info:'测试仪依次选通检测通道。每次读回响应，屏幕就多一条记录。'},
        {name:'判定松夹',info:'三个示例读数都在绿色区间。夹具上升，探针弹回，电路板可以取走。'}
      ]
    }
  };
  window.stationWork=id=>({
    dicing:[0,1.49,0,.265,.43,8.94],wire:[-.08,1.64,0,.29,.34,8.75],
    encap:[0,1.72,0,.39,.415,9.26],test:[0,1.66,0,.37,.33,8.85]
  }[id]);
  window.stationClose=(id,seconds)=>{
    const transition=(a,b,start,end)=>{
      const p=Math.max(0,Math.min(1,(seconds-start)/(end-start)));
      return a.map((v,i)=>v+(b[i]-v)*p*p*(3-2*p));
    };
    if(id==='dicing')return transition([1.77,1,.14,.22,.49,3.75],[-.72,1.12,.14,.24,.39,3.55],3.4,5);
    if(id==='wire')return transition([.78,1.43,.612,.12,.21,2.62],[1.50,1.23,.612,.08,.23,2.56],5.1,10.4);
    if(id==='encap')return transition([.1,1.36,.04,.34,.52,4.6],[0,1.33,.16,.32,.4,4.08],5,12);
    if(id==='test'){
      const touch=[2.32,1.18,.73,.42,.085,2.4];
      return seconds<5?transition([2.32,1.68,.73,.42,.085,2.94],touch,0,4.8):
        transition(touch,[0,2.77,-1.18,.15,.18,4.04],5.35,7.15);
    }
    return [0,1,.1,.29,.62,4.86];
  };
  window.buildOtherStage = function buildOtherStage(id, group, kit) {
    const T = window.THREE, { box, cyl } = kit, pi = Math.PI;
    const clamp = n => Math.max(0, Math.min(1, n));
    const ease = (time, start, end) => {
      const k = clamp((time - start) / (end - start));
      return k * k * (3 - 2 * k);
    };
    const signedPow = (x,p) => Math.sign(x)*Math.pow(Math.abs(x),p);
    const sub = (parent, x=0, y=0, z=0) => {
      const item = new T.Group();
      item.position.set(x,y,z);
      parent.add(item);
      return item;
    };
    const material = (color, metalness=.08, roughness=.36, extras={}) =>
      new T.MeshStandardMaterial({color,metalness,roughness,...extras});
    const lit = color => new T.MeshBasicMaterial({color});
    const white=material(0xeff6ff), azure=material(0x286bd3,.2), ink=material(0x223959,.26),
      trim=material(0x819ebf,.45), silver=material(0xcedff1,.52,.25), steel=material(0x7c9ab6,.55),
      charcoal=material(0x12243b), orange=material(0xff9038), gold=material(0xffbf36,.43,.24,{emissive:0x5a2801}),
      aqua=lit(0x5af4fc), lime=lit(0x54ffd1), lightGold=lit(0xffdc75);
    const mesh = (parent,geo,mat,x=0,y=0,z=0) => {
      const obj=new T.Mesh(geo,mat);
      obj.position.set(x,y,z);
      obj.castShadow=!mat.transparent && !mat.isMeshBasicMaterial;
      obj.receiveShadow=!mat.transparent;
      parent.add(obj);
      return obj;
    };
    const dot = (p,x,y,z,r,mat) => mesh(p,new T.SphereGeometry(r,14,10),mat,x,y,z);
    const tube = (p,pts,r,mat,segments=24) => {
      const curve=new T.CatmullRomCurve3(pts.map(pt=>new T.Vector3(...pt)));
      return mesh(p,new T.TubeGeometry(curve,segments,r,8,false),mat);
    };
    const disk = (p,x,y,z,r,h,mat,s=32)=>cyl(p,x,y,z,r,r,h,mat,s);
    const dial = (p,x,y,z,r,h,mat,s=32)=>{
      const obj=disk(p,x,y,z,r,h,mat,s);
      obj.rotation.x=pi/2;
      return obj;
    };
    const bolt=(p,x,y,z)=>disk(p,x,y,z,.052,.026,steel,6);
    // Anchors move with their owning subassembly. The cabinet view is left unlabelled.
    function mark(anchor, caption, term, work, close) {
      if(work) kit.pin?.(anchor,caption,work[0],work[1],term,'work');
      if(close) kit.pin?.(anchor,caption,close[0],close[1],term,'close');
    }
    function frame() {
      for (const side of [-1,1]) {
        box(group,side*2.86,.09,0,.82,.18,3.24,ink,.06);
      }
      box(group,0,.285,0,7.42,.36,3.8,white,.108);
      box(group,0,.435,0,7.19,.095,3.59,trim,.032);
      box(group,0,.475,0,6.98,.055,3.45,silver,.02);
      box(group,0,.213,1.893,7.10,.056,.03,azure,.009);
      for(const side of [-1,1]){
        for (let j=0;j<9;j++) box(group,side*(2.22+j*.122),.335,1.896,.062,.10,.018,ink,.018);
        for (const z of [-1.51,1.51]) bolt(group,side*3.32,.511,z);
        box(group,3.685*side,.312,0,.052,.153,1.8,azure,.018);
      }
      box(group,0,.33,1.91,1.42,.164,.038,ink,.017);
      box(group,-.17,.33,1.935,.91,.055,.02,aqua,.008);
      for(let i=0;i<3;i++) dial(group,.385+.099*i,.33,1.94,.034,.02,[lime,aqua,orange][i],12);
    }

    // Telescoping shafts, optical beam and moving wire travel between two actual joints.
    function extend(rod,base,top) {
      rod.position.y=(base+top)/2;
      rod.scale.y=Math.max(.001,top-base);
    }
    const vecY=new T.Vector3(0,1,0);
    function join(rod,a,b) {
      const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
      rod.position.set((b[0]+a[0])*.5,(b[1]+a[1])*.5,(b[2]+a[2])*.5);
      rod.scale.y=Math.max(.0001,d.length());
      if(d.lengthSq()>1e-9)rod.quaternion.setFromUnitVectors(vecY,d.normalize());
    }
    const plate=(p,x,y,z,w,h,s,col,bg)=>kit.label?.(p,x,y,z,w,h,s,col,bg);
    function optic(parent,x,y,z){
      const unit=sub(parent,x,y,z);
      box(unit,0,.92,0,.593,.726,.525,ink,.046);
      box(unit,0,.947,.285,.467,.486,.057,steel,.03);
      box(unit,0,1.04,.318,.245,.056,.008,aqua,.001);
      disk(unit,0,.443,0,.196,.287,trim);
      disk(unit,0,.324,0,.223,.105,ink);
      disk(unit,0,.186,0,.177,.189,charcoal);
      disk(unit,0,.1,0,.306,.144,steel);
      disk(unit,0,.015,0,.268,.035,aqua);
      disk(unit,0,-.005,0,.172,.017,charcoal);
      return unit;
    }
    function dicing(){
      // The chuck, not the spindle, supplies the cutting stroke. Z lifts before
      // every depth-wise index. The orthogonal set of kerfs rotates with the chuck.
      const origin=-.72,focus=1.77,z0=.14;
      box(group,0,.104,.03,8.73,.169,4.29,ink,.063);
      box(group,0,.187,.03,8.56,.057,4.17,steel,.03);
      for(const side of [-1,1]){
        box(group,0,.252,z0+side*.921,8.02,.101,.294,ink,.02);
        box(group,0,.316,z0+side*.921,7.949,.053,.185,silver,.02);
        box(group,0,.27,z0+side*1.81,8.51,.244,.177,trim,.031);
        box(group,side*4.155,.39,.015,.282,.511,3.98,trim,.051);
        box(group,side*4.052,1.971,-1.41,.535,3.243,.957,white,.08);
        box(group,side*4.055,1.982,-.92,.321,2.682,.044,trim,.012);
        for(let i=-3;i<=3;i++)bolt(group,i*1.14,.396,z0+side*1.806);
        for(let i=0;i<5;i++)box(group,side*(3.624-.122*i),.222,1.558,.088,.02,.359,ink,.006);
      }
      box(group,0,3.37,-1.385,8.66,.84,.923,white,.098);
      box(group,0,3.41,-.902,8.37,.44,.066,charcoal,.02);
      box(group,0,3.24,-.861,8.28,.05,.03,aqua,.006);
      plate(group,-2.738,3.452,-.861,2.235,.246,'DICING   /   X · θ','#ffffff','#172940');
      box(group,0,.278,.14,8.024,.084,.739,trim,.016);
      const slide=sub(group,0,0,z0),chuck=sub(slide);
      box(slide,0,.398,0,2.984,.122,2.289,silver,.028);
      disk(chuck,0,.483,0,1.485,.12,charcoal,64);
      disk(chuck,0,.561,0,1.731,.107,ink,80);
      disk(chuck,0,.639,0,1.735,.069,steel,80);
      disk(chuck,0,.68,0,1.696,.032,silver,80);
      disk(chuck,0,.705,0,1.535,.021,material(0x2e87ef,.18,.23),80);
      disk(chuck,0,.751,0,1.35,.072,material(0x3b5489,.37),96);
      for(let k=0;k<8;k++){
        const a=k*pi/4+pi/8;
        bolt(chuck,1.626*Math.cos(a),.697,1.626*Math.sin(a));
      }
      const dies=[0x5f78e7,0x789bea,0x6a5ad6,0x3f73c9,0x8176e1,0x51b0e9,0x7076de].map(c=>material(c,.35,.23));
      const streets=[[],[]],pitch=.403;
      for(let i=-3;i<3;i++)for(let j=-3;j<3;j++){
        const x=(i+.5)*pitch,z=(j+.5)*pitch;
        if(Math.hypot(x,z)>1.212)continue;
        box(chuck,x,.795,z,.383,.016,.383,dies[(i+2*j+15)%dies.length],0);
        box(chuck,x-.047,.805,z,.193,.006,.234,dies[(2*i+j+17)%dies.length],0);
        box(chuck,x+.118,.805,z,.064,.006,.245,silver,0);
      }
      for(let a=0;a<2;a++){
        const axes=sub(chuck);
        axes.rotation.y=-a*pi/2;
        for(const k of [0,-1,-2,1,2]){
          const half=Math.sqrt(1.35*1.35-(k*pitch)**2);
          const gap=box(axes,0,.809,k*pitch,2*half,.007,.025,aqua,0);
          streets[a].push({gap,half,k});
        }
      }
      box(group,focus,3.022,-.409,.674,.524,1.23,white);
      box(group,focus,2.377,-.184,.438,1.164,.377,steel);
      const lens=optic(group,focus,1.49,z0);
      const beam=mesh(group,new T.CylinderGeometry(.137,.405,.655,36,1,true),material(0x14bbf8,.08,.4,{transparent:true,opacity:.28,depthWrite:false}),focus,1.144,z0);
      tube(group,[[focus+.117,2.711,z0],[focus+.561,3.187,-.26],[focus+.39,3.598,-.874]],.05,charcoal);
      // Shield between the inspection and wet cutting zones.
      box(group,.507,2.02,-.113,.061,1.98,2.929,material(0x74bcdf,.05,.37,{transparent:true,opacity:.19,depthWrite:false}),0);
      box(group,.507,2.987,-.113,.098,.129,2.99,trim);
      box(group,.507,1.1,-.113,.079,.063,2.99,silver);
      box(group,origin,3.117,-.322,1.376,.383,3.835,white,.075);
      box(group,origin,2.963,-.263,.764,.167,3.561,ink);
      const carrier=sub(group,origin);
      // Rear-mounted motor, Y indexing slide, Z support, hub, guard and water nozzles.
      box(carrier,0,2.807,-.589,1.13,.252,1.529,trim);
      const ram=box(carrier,0,0,-.689,.755,1,.744,steel,.042);
      const saw=sub(carrier);
      dial(saw,0,0,-.824,.382,1.168,silver,44);
      dial(saw,0,0,-.274,.362,.353,ink,40);
      dial(saw,0,0,-1.415,.301,.167,azure);
      for(const z of [-1.255,-1.132,-.536,-.443])dial(saw,0,0,z,.403,.053,trim,40);
      box(saw,0,.346,-.679,.899,.249,.687,ink);
      const wheel=sub(saw);
      dial(wheel,0,0,0,.593,.024,steel,80);
      dial(wheel,0,0,.025,.479,.035,silver,80);
      dial(wheel,0,0,.049,.363,.058,trim,40);
      dial(wheel,0,0,.092,.246,.064,ink,40);
      dial(wheel,0,0,.128,.148,.056,orange,6);
      dial(wheel,0,0,.162,.087,.048,silver,6);
      for(let i=0;i<8;i++){
        const a=i*pi/4;
        dial(wheel,.304*Math.cos(a),.304*Math.sin(a),.092,.033,.026,ink,8);
      }
      const guard=new T.Shape();
      guard.absarc(0,0,.706,0,pi,false);
      guard.absarc(0,0,.611,pi,0,true);
      guard.closePath();
      mesh(saw,new T.ExtrudeGeometry(guard,{depth:.289,bevelEnabled:false,curveSegments:32}),azure,0,0,-.136);
      mesh(saw,new T.TorusGeometry(.66,.018,8,42,pi),silver,0,0,.155);
      box(saw,0,.537,-.255,.268,.226,.36,trim);
      const flush=sub(saw),spray=[];
      const water=material(0x4cdbff,.1,.12,{transparent:true,opacity:.76,depthWrite:false});
      for(const s of [-1,1]){
        tube(saw,[[.34*s,.29,-.72],[s*.73,.482,-.43],[s*.78,.011,.052],[s*.62,-.19,.112]],.043,ink);
        const nozzle=disk(saw,.621*s,-.191,.113,.08,.159,orange);
        nozzle.rotation.z=-s*.978;
        tube(flush,[[.585*s,-.211,.117],[.32*s,-.351,.093],[.113*s,-.482,.045]],.022,water);
        for(let i=0;i<8;i++)spray.push({s,i,drop:dot(flush,0,0,0,.013+(i%3)*.006,water)});
      }
      const vision=box(chuck,0,.824,0,2.672,.013,.035,lightGold,.003);
      mark(sub(saw,0,0,.165),'主轴刀片','晶圆切割',[-98,-71],[-110,-79]);
      mark(sub(lens,0,.08,.16),'对准显微镜','晶圆切割',[126,-61],[110,-62]);
      mark(sub(slide,.69,.693,1.17),'旋转吸盘','蓝膜盘',[109,28],null);
      mark(sub(saw,.602,-.18,.14),'冷却水嘴','晶圆切割',null,[117,-37]);
      mark(sub(chuck,-.488,.81,.847),'晶圆','晶圆与裸片',null,[-122,32]);
      // The first pass is slowed down. All other streets have their own
      // synchronized cut, retract and index windows in the compressed timeline.
      const cuts=[];
      [4.75,10.92].forEach((start,axis)=>{
        const dur=axis?1.58:2.19,fast=axis?.54:.684;
        streets[axis].forEach((st,i)=>{
          const at=start+(i?dur+fast*(i-1):0);
          cuts.push({...st,axis,at,len:i===0?dur:fast,dir:i%2?-1:1});
        });
      });
      return t=>{
        const sec=t*15;
        const turn=ease(sec,9.97,10.83);
        chuck.rotation.y=-.34*(1-ease(sec,.4,2.88))+turn*pi/2;
        let x=focus+(origin+1.652-focus)*ease(sec,3.47,4.74),z=0,lift=0;
        cuts.forEach(({gap,half,k,dir,len,at,axis},idx)=>{
          const p=(sec-at)/len;
          const next=cuts[idx+1]?.k??0;
          const fraction=ease(p,.113,.855);
          const q=dir*(2*fraction-1)*1.652;
          const progress=clamp((dir*q+half)/(2*half));
          gap.visible=progress>.001;gap.scale.x=Math.max(.001,progress);
          gap.position.x=dir*half*(progress-1);
          if(p>=0){
            x=origin-q;
            z=pitch*(k+(next-k)*ease(p,.937,1));
            lift=ease(p,.01,.107)-ease(p,.864,.94);
          }
        });
        if(sec<10.92)x+=3.304*turn;
        x+=(focus-(origin-1.652))*ease(sec,14.66,15);
        slide.position.x=x;
        carrier.position.z=z0+z;
        saw.position.y=1.749-.445*lift;
        extend(ram,saw.position.y+.443,2.928);
        wheel.rotation.z=-t*138;
        flush.visible=lift>.25;
        for(const {s,i,drop} of spray){
          const u=(sec*4+i*.185)%1;
          drop.position.set(s*(.119+.493*u),-.482+.186*Math.sin(pi*u)-.035*u,.046+u*(.04+.036*i));
        }
        vision.visible=beam.visible=sec<3.39;
      };
    }
    const surface=.752, boardPad=.795, diePad=.997;
    function arcPoints(s,z){
      return [[s*.776,diePad,z],[s*.792,1.295,z],[s*.949,1.461,z],
        [s*1.23,1.367,z],[s*1.51,1.076,z],[s*1.644,boardPad,z]];
    }
    function board(parent,omitOne=false){
      const green=material(0x059474,.12,.48),track=material(0x83e0bc,.25),
        die=material(0x213969,.42),circuit=material(0x577dee,.42,.21);
      box(parent,0,.527,0,6.055,.05,3.228,ink,.023);
      box(parent,0,.58,0,5.862,.08,3.105,silver,.036);
      box(parent,0,.655,0,5.726,.096,2.884,material(0x035441),.026);
      box(parent,0,.723,0,5.727,.058,2.883,green,.02);
      box(parent,0,.78,0,2.002,.055,1.959,orange,.038);
      box(parent,0,.877,0,1.898,.158,1.854,die,.053);
      box(parent,0,.954,0,1.715,.029,1.703,circuit,.022);
      box(parent,0,.976,0,1.191,.022,1.281,ink,.017);
      for(let j=0;j<5;j++){
        box(parent,-.468+j*.234,.994,-.22,.156,.015,.609,circuit,.011);
        box(parent,-.468+j*.234,.994,.38,.153,.016,.284,trim,.01);
      }
      for(const side of [-1,1]){
        for(let idx=0;idx<3;idx++){
          const z=(idx-1)*.612;
          box(parent,side*.776,.984,z,.174,.026,.201,gold,.008);
          box(parent,side*1.644,.774,z,.338,.042,.234,gold,.012);
          box(parent,side*1.986,.763,z,.61,.017,.048,track,.006);
          box(parent,side*2.172,.763,1.171*z,.044,.018,.268,track,.005);
          box(parent,side*2.27,.763,1.344*z,.233,.018,.052,track,.005);
          disk(parent,side*2.35,.77,1.344*z,.146,.04,gold);
          if(!(omitOne && side===1 && idx===2)){
            const wire=tube(parent,arcPoints(side,z),.023,gold,28);
            wire.castShadow=false;
            dot(parent,side*.776,.999,z,.065,gold).scale.y=.62;
          }
        }
        for(let j=0;j<2;j++){
          const z=j===0?-1.222:1.222;
          disk(parent,side*2.592,.765,z,.084,.023,gold,18);
          disk(parent,side*2.592,.781,z,.045,.017,ink,18);
          // Thin copper fan-outs and a bank of solderable pads.
          for(let k=0;k<6;k++){
            box(parent,side*(.156+k*.323),.765,z,.192,.018,.197,gold,.008);
          }
          box(parent,side*1.074,.761,z*.865,1.99,.017,.026,track,0);
        }
        box(parent,side*2.906,.784,0,.179,.268,.861,white,.037);
        bolt(parent,side*2.906,.93,0);
      }
    }


    function wiring(){
      frame();
      board(group,true);
      const z=.612, ceramic=material(0xfff4d2,.06,.289), ruby=lit(0xff7d55);
      // The wire supply and optical unit are on fixed supports. The bonder carries a
      // small XY carriage; its transducer and clamp share a local Z-flexure.
      box(group,.94,1.885,-1.84,3.02,2.697,.583,ink,.123);
      box(group,.94,2.067,-1.558,2.953,2.245,.151,white,.045);
      box(group,.94,2.242,-1.414,2.406,.837,.183,ink);
      for(const y of [2.04,2.485])box(group,.94,y,-1.29,2.381,.119,.146,silver,.024);
      box(group,1.12,3.165,-1.813,2.891,.246,.738,white);
      plate(group,.89,2.983,-1.478,1.868,.201,'THERMOSONIC  ·  Au','#315989','#eef5ff');
      box(group,-1.999,2.03,-1.749,.399,3.188,.391,trim);
      box(group,-1.999,3.421,-1.168,.382,.336,1.352,white);
      box(group,-1.999,3.032,-.632,.41,.756,.309,ink);
      disk(group,-1.999,.584,-1.734,.372,.146,ink);
      const spool=sub(group,-1.999,2.794,-.32);
      dial(spool,0,0,0,.555,.436,gold,48);
      for(let i=0;i<9;i++)dial(spool,0,0,-.18+.045*i,.559,.022,lightGold,44);
      dial(spool,0,0,-.246,.645,.045,ink,48);
      dial(spool,0,0,.246,.638,.043,material(0x9caab7,.22,.32,{transparent:true,opacity:.6,depthWrite:false}),48);
      dial(spool,0,0,.282,.266,.076,silver);
      dial(spool,0,0,.348,.155,.085,ink,8);
      for(let j=0;j<4;j++)dial(spool,.444*Math.cos(j*pi/2),.444*Math.sin(j*pi/2),.271,.061,.023,ink,20);
      tube(group,[[-1.955,3.466,-1.374],[-1.726,3.693,-.971],[-.889,3.654,-.331],[-.881,3.567,-.154]],.058,steel);
      dial(group,-.88,3.567,-.112,.122,.213,steel);
      dial(group,-.88,3.567,-.001,.065,.032,ink);
      tube(group,[[-2.213,3.314,-.044],[-1.571,3.576,-.044],[-1.013,3.66,-.044],[-.875,3.691,-.044]],.013,gold);
      const spanWire=disk(group,0,0,0,.013,1,gold,12);
      const head=sub(group),quill=sub(head,0,0,z);
      box(head,0,2.105,-1.092,.837,1.55,.314,trim,.04);
      box(head,0,2.055,-.891,.473,1.292,.121,charcoal);
      for(const s of [-1,1])box(head,s*.166,2.055,-.811,.074,1.231,.07,silver,.015);
      box(head,0,2.866,-.994,.609,.378,.359,ink);
      box(head,0,3.171,-.934,.181,.53,.244,silver);
      box(head,0,3.491,-.259,.152,.153,1.566,white);
      dial(head,0,3.41,z,.102,.219,trim);
      dial(head,0,3.417,z+.112,.052,.045,ink);
      const feed=disk(head,0,0,z,.013,1,gold,12);
      // Horizontal piezo stack, tapered horn and ceramic capillary.
      box(quill,0,.949,-1.318,.672,.637,.326,azure);
      dial(quill,0,.918,-1.043,.255,.531,ink,40);
      for(const dz of [-1.176,-1.07,-.967,-.864])dial(quill,0,.918,dz,.258,.027,silver,32);
      cyl(quill,0,.918,-.388,.089,.218,.81,silver).rotation.x=pi/2;
      box(quill,0,.917,0,.239,.232,.256,steel,.047);
      dial(quill,.002,.917,.123,.062,.073,ink,6);
      const nose=sub(quill);
      disk(nose,0,.715,0,.085,.799,ceramic,24);
      cyl(nose,0,.179,0,.085,.039,.278,ceramic,24);
      disk(nose,0,.032,0,.039,.061,ceramic,24);
      disk(nose,0,.006,0,.041,.011,trim,24);
      // Two clamping jaws above the capillary, positioned around the gold wire.
      box(quill,0,1.226,-.781,.128,.513,.155,steel);
      box(quill,0,1.395,-.453,.412,.167,.687,trim);
      const jaws=[];
      for(const side of [-1,1]){
        const jaw=sub(quill,0,1.364,0);
        box(jaw,side*.152,0,-.16,.241,.184,.407,ink,.03);
        box(jaw,side*.06,0,.018,.12,.129,.11,silver,.013);
        dial(jaw,side*.182,0,.058,.038,.016,steel,6);
        jaws.push({jaw,side});
      }
      const tail=disk(quill,0,0,0,.017,1,gold,14);
      tube(quill,[[.245,.92,-1.205],[.404,1.311,-1.109],[.424,1.289,-.594],[.146,1.38,-.519]],.033,azure);
      // Local EFO electrode pivots away before touchdown.
      const efo=sub(quill,-.626,.613,-.944);
      box(quill,-.405,.789,-1.067,.558,.18,.304,steel);
      disk(efo,0,.092,0,.123,.291,ink);
      tube(efo,[[0,0,0],[0,-.38,.115],[.074,-.619,.637],[.361,-.762,.924]],.054,steel);
      tube(efo,[[.345,-.75,.924],[.43,-.789,.944],[.523,-.789,.944]],.025,ink);
      const flash=dot(quill,-.055,-.173,0,.106,lit(0xc9f8ff));
      const glow=dot(quill,-.055,-.173,0,.204,material(0x4bdeff,0,.31,{transparent:true,opacity:.5,depthWrite:false}));
      const arc=tube(group,arcPoints(1,z),.025,gold,74);
      const startBall=dot(group,.776,0,z,.078,gold);
      const stitch=dot(group,1.644,boardPad,z,.058,gold);
      const target=mesh(group,new T.TorusGeometry(.156,.011,8,36),aqua);
      target.rotation.x=-pi/2;
      plate(group,0,.326,1.928,1.617,.203,'HEAT   ·   HOLD','#ffdd82','#1b334f');
      for(let i=0;i<5;i++)box(group,-.781+i*.391,.465,1.78,.307,.036,.044,i%2?ruby:lightGold);
      // Off-axis alignment scope on the fixed column, separate from the horn.
      box(group,-.566,2.659,-1.144,.687,.356,.977,trim);
      optic(group,-.602,1.781,-.469);
      mark(sub(spool,0,.094,.366),'金线卷轴','引线键合',[-111,-51],null);
      mark(sub(quill,0,1.364,.085),'线夹','引线键合',[112,-52],[118,-19]);
      mark(sub(quill,0,.195,.065),'瓷嘴','引线键合',[121,-31],[119,-57]);
      mark(sub(group,.776,diePad,.612),'裸片焊盘','引线键合',null,[-105,49]);
      mark(sub(group,1.644,boardPad,z),'板上焊盘','印制电路板',null,[95,49]);
      return t=>{
        const sec=t*15;
        const spark=ease(sec,.81,.96)-ease(sec,1.19,1.33);
        const formed=ease(sec,.87,1.381),approach=ease(sec,1.979,4.036),press=ease(sec,4.033,4.622);
        const rise=ease(sec,5,10.99),bond=ease(sec,10.76,11.392),pull=ease(sec,11.66,12.866),snap=ease(sec,12.93,14.66);
        const pos=arc.geometry.parameters.path.getPointAt(rise);
        const coscrub=.005*Math.sin(sec*53)*(press*(1-ease(sec,4.678,4.93))+bond*(1-ease(sec,11.4,11.57)));
        head.position.x=pos.x+coscrub;
        const dz=.743*(1-approach)+.152*approach*(1-press)+.089*press*(1-rise);
        quill.position.y=pos.y+dz+.132*pull+.747*snap;
        extend(feed,quill.position.y+1.059,3.41);
        join(spanWire,[-.876,3.691,-.044],[head.position.x,3.476,z]);
        const loose=ease(sec,4.62,5)-ease(sec,12.403,12.81);
        for(const {jaw,side} of jaws)jaw.position.x=side*(.013+.076*loose);
        spool.rotation.z=-rise*2.138-pull*.248;
        efo.rotation.x=-1.12*(1-ease(sec,.042,.64)+ease(sec,1.39,1.971));
        flash.visible=glow.visible=spark>.024;
        glow.material.opacity=.569*spark;
        glow.scale.setScalar(1+.148*Math.sin(54*sec));
        const tailLen=sec<5?.191-.117*formed:.136*pull;
        tail.visible=tailLen>.001;
        extend(tail,-tailLen,.007);
        startBall.visible=formed>.01;
        startBall.position.y=sec<5?quill.position.y-(.125-.043*formed-.037*press):diePad+.044;
        startBall.scale.set(formed*(1+.181*press),formed*(1-.419*press),formed*(1+.181*press));
        arc.geometry.setDrawRange(0,Math.round(rise*74)*8*6);
        stitch.visible=bond>.473;
        stitch.scale.set(1.84,.53,1.08);
        target.visible=sec<3.862 || sec>5.843&&sec<10.863;
        target.position.set(sec<5?.776:1.644,(sec<5?diePad:boardPad)+.026,z);
      };
    }
    function compound(parent){
      // Flatten a hemisphere into a rounded, rectangular potting meniscus.
      const geometry=new T.SphereGeometry(1,64,24,0,2*pi,0,pi/2);
      const attr=geometry.getAttribute('position');
      for(let i=0;i<attr.count;i++){
        const x=attr.getX(i), y=attr.getY(i), z=attr.getZ(i);
        attr.setXYZ(i,2.063*signedPow(x,.56),.956*signedPow(y,.59),1.081*signedPow(z,.56));
      }
      geometry.computeVertexNormals();
      const epoxy=material(0x253850,.04,.29,{transparent:true,opacity:.98});
      return mesh(parent,geometry,epoxy,0,surface,0);
    }

    function encapsulation(){
      // A pallet stops on the conveyor. The camera, laser gauge and valve ride the
      // carriage at three distinct offsets. Only the valve advances along Z.
      box(group,0,.179,0,8.735,.316,4.07,ink);
      box(group,0,.386,0,6.49,.219,3.389,silver);
      for(const side of [-1,1]){
        const z=side*1.726;
        box(group,0,.426,z,9.322,.278,.362,white);
        box(group,0,.58,z,9.312,.069,.234,charcoal);
        box(group,0,.654,z,9.312,.067,.074,silver,.007);
        for(let i=-5;i<=5;i++){
          dial(group,i*.841,.48,z+side*.167,.124,.073,trim,24);
          dial(group,i*.841,.48,z+side*.221,.046,.046,ink,8);
        }
        box(group,side*3.119,.533,.309,.153,.42,.319,azure);
        box(group,side*3.896,1.944,-1.938,.57,3.147,.579,white,.066);
        box(group,side*3.896,3.623,-.072,.522,.424,4.231,silver,.051);
        box(group,side*3.896,3.846,-.072,.318,.138,4.231,ink);
        box(group,side*3.896,1.944,1.987,.562,3.158,.496,white,.066);
        for(let i=0;i<3;i++)box(group,side*3.895,3.648-i*.107,2.239,.296,.061,.023,i===0?aqua:trim,.004);
      }
      board(group);
      const gantry=sub(group),head=sub(gantry),injector=sub(head);
      // The crossbar is behind the active tools and travels over both side rails.
      box(gantry,0,4.03,-.898,8.379,.436,.454,white,.047);
      box(gantry,0,3.848,-.689,7.612,.251,.101,charcoal);
      box(gantry,0,3.936,-.632,7.647,.066,.071,trim);
      for(const side of [-1,1])box(gantry,side*3.896,4.091,-.894,.684,.461,.799,azure);
      box(head,-.633,3.763,-.533,2.385,.843,.218,steel);
      box(head,-.657,3.957,-.361,2.308,.37,.133,white);
      box(head,0,3.337,-.306,.718,1.163,.232,ink);
      box(head,0,3.295,-.18,.408,.95,.124,silver);
      const camera=optic(head,-1.424,2.52,0);
      box(head,-1.412,3.533,-.24,.328,.337,.472,trim);
      const gauge=sub(head,-.729,2.529,0);
      box(gauge,0,.494,0,.465,1.021,.436,charcoal);
      box(gauge,0,.694,.226,.424,.433,.034,azure);
      box(gauge,0,-.017,0,.308,.068,.202,silver);
      box(gauge,0,-.055,0,.143,.022,.11,lit(0xfe4b45));
      box(head,-.724,3.299,-.223,.181,.589,.492,steel);
      tube(head,[[-.74,3.185,-.019],[-.727,3.87,.114],[-.389,4.308,-.043],[-.406,4.069,-.789]],.04,ink);
      // Offset reservoir mounted alongside the dispensing valve.
      disk(head,.601,3.051,0,.229,1.187,material(0xb2d8f2,.12,.22,{transparent:true,opacity:.69,depthWrite:false}));
      disk(head,.601,2.924,0,.197,.92,material(0x67529d));
      box(head,.589,3.402,-.232,.305,.33,.343,trim);
      for(const y of [2.489,3.659])disk(head,.601,y,0,.253,.128,ink);
      for(let i=0;i<5;i++)box(head,.656,2.722+i*.144,.224,.104,.018,.016,white,.002);
      cyl(head,.601,2.296,0,.221,.068,.264,trim);
      const hose=disk(head,0,0,0,.05,1,azure);
      const piston=disk(head,0,0,0,.121,1,steel);
      cyl(injector,0,.238,0,.038,.029,.476,steel);
      disk(injector,0,.501,0,.091,.147,orange);
      cyl(injector,0,.654,0,.19,.078,.179,silver);
      disk(injector,0,.992,0,.18,.59,trim);
      for(const y of [.772,1.196])disk(injector,0,y,0,.205,.081,ink);
      box(injector,0,1.413,0,.456,.354,.387,azure);
      plate(injector,0,1.412,.203,.37,.138,'VALVE','#ffffff','#2252ad');
      const violet=material(0x6657bf,.09,.164);
      const drop=dot(injector,0,-.032,0,.075,violet);
      const dome=compound(group);
      const capAnchor=sub(group);
      mark(sub(injector,0,.144,.04),'包封针头','点胶针头',[111,-61],[114,-47]);
      mark(capAnchor,'包封胶','包封保护',[-113,-59],[-109,-51]);
      mark(sub(gauge,0,.262,0),'测高头','传感器',[-106,-76],null);
      mark(sub(camera,0,.05,.073),'定位相机','基准标记',[-93,-31],null);
      mark(sub(group,2.35,.79,.823),'预留测试点','电气测试',null,[87,41]);
      const stream=disk(group,0,0,0,.058,1,violet);
      const live=new T.Color(0x705ad3),set=new T.Color(0x233753);
      const perimeter=sub(group);
      const sight=mesh(group,new T.CylinderGeometry(.09,.247,1,26,1,true),material(0x49cffa,.09,.34,{transparent:true,opacity:.214,depthWrite:false}));
      const laser=disk(group,0,0,0,.016,1,lit(0xff504e),10);
      const beamDot=dot(group,0,0,0,.044,lit(0xff6862));
      const gaugeTarget=mesh(group,new T.TorusGeometry(.159,.016,6,28),aqua);
      gaugeTarget.rotation.x=-pi/2;gaugeTarget.position.set(-2.592,.817,1.222);
      for(const side of [-1,1]){
        for(const end of [-1,1]){
          box(perimeter,side*1.89,.784,end*1.109,.444,.015,.029,aqua,0);
          box(perimeter,side*2.098,.784,end*.957,.029,.015,.333,aqua,0);
        }
      }
      return t=>{
        const seconds=t*15;
        const align=ease(seconds,.963,2.014),index=ease(seconds,2.821,3.941);
        const descend=ease(seconds,3.983,4.881),pour=ease(seconds,5.183,9.62);
        const retract=ease(seconds,10.102,11.507),harden=ease(seconds,11.645,14.35);
        head.position.x=-1.168+1.897*align-.729*index+2.117*ease(seconds,11.532,13.23);
        gantry.position.z=1.222*(1-align);
        injector.position.y=2.086-.859*descend+.717*pour+.273*retract;
        extend(piston,injector.position.y+1.524,3.962);
        join(hose,[.601,2.168,0],[.139,injector.position.y+1.031,0]);
        sight.visible=gaugeTarget.visible=seconds<.966;
        sight.position.set(head.position.x-1.424,1.664,gantry.position.z);sight.scale.y=1.677;
        laser.visible=beamDot.visible=seconds>2.021&&seconds<2.82;
        beamDot.position.set(head.position.x-.729,1.012,gantry.position.z);
        join(laser,[head.position.x-.729,2.477,gantry.position.z],[beamDot.position.x,1.012,beamDot.position.z]);
        drop.visible=seconds>4.752&&seconds<9.826;
        drop.scale.y=1+ease(seconds,4.762,5.18)-ease(seconds,9.419,9.798);
        stream.visible=seconds>5.068&&seconds<9.72;
        const sy=Math.max(1.01,surface+.953*Math.pow(pour,.48));
        extend(stream,sy,injector.position.y+.002);
        const width=Math.max(.001,Math.sqrt(pour));
        dome.visible=pour>.001;
        capAnchor.visible=pour>.05;
        capAnchor.position.set(-1.26*width,surface+.89*Math.pow(pour,.48),.18*width);
        dome.scale.set(width,Math.max(.001,Math.pow(pour,.48)),width);
        dome.material.color.copy(live).lerp(set,harden);
        dome.material.opacity=.445+.538*harden;
        perimeter.visible=seconds>=2.021&&seconds<5.669;
      };
    }
    function testing(){
      // Open-centre upper fixture, guided by four posts. The short transparent
      // barrels make the independent plunger and spring travel visible in close-up.
      frame();board(group);compound(group);
      const hardware=sub(group);
      const contacts=[],indicators=[],rams=[];
      const barrelGlass=material(0xb8cfe4,.22,.21,{transparent:true,opacity:.365,depthWrite:false});
      const darkGreen=material(0x08796d),safe=lit(0x155547);
      const backline=material(0x425c75),fire=lit(0xffb65c);
      for(const sign of [-1,1]){
        const x=sign*3.341;
        box(group,x,.719,0,.512,.435,2.786,ink,.044);
        for(const depth of [-1.012,1.012]){
          disk(group,x,1.893,depth,.087,2.968,silver);
          disk(group,x,3.36,depth,.143,.138,azure);
          disk(hardware,x,.874,depth,.153,.433,trim);
          disk(hardware,x,1.115,depth,.174,.094,ink);
        }
        const ram=disk(group,x,0,0,.096,1,silver);
        rams.push(ram);
        disk(group,x,3.611,0,.193,.829,steel);
        for(const h of [3.216,4.024])disk(group,x,h,0,.239,.088,ink);
        tube(group,[[x,3.871,.057],[x+sign*.338,4.132,.087],[x+sign*.511,3.44,-.484],[x+sign*.511,1.122,-1.513]],.049,azure);
        box(group,x,3.299,0,.579,.179,2.281,trim);
        box(hardware,sign*2.856,.908,0,1.241,.259,2.373,white,.054);
        box(hardware,sign*2.35,.918,0,.489,.315,2.275,darkGreen,.063);
        box(hardware,sign*2.35,.758,0,.45,.123,2.266,ink,.023);
        for(let j=0;j<3;j++){
          const z=(j-1)*.612*1.344;
          const probe=sub(hardware,sign*2.35,0,z);
          disk(probe,0,.512,0,.109,.392,barrelGlass);
          for(const h of [.298,.678])disk(probe,0,h,0,.116,.067,gold,30);
          const pin=sub(probe);
          disk(pin,0,.226,0,.044,.334,gold,18);
          cyl(pin,0,.046,0,.073,.015,.092,gold,18);
          disk(pin,0,.382,0,.081,.035,steel);
          const coil=tube(probe,Array.from({length:49},(_,k)=>{
            const u=k/48;
            return [Math.cos(10*pi*u)*.066,u,Math.sin(10*pi*u)*.066];
          }),.014,gold,69);
          contacts.push({coil,pin});
          const light=disk(hardware,sign*2.35,1.094,z,.079,.043,lime,16);
          indicators.push({light,j});
          const glow=mesh(group,new T.TorusGeometry(.159,.013,8,30),lime,sign*2.35,.799,z);
          glow.rotation.x=-pi/2;
          indicators[indicators.length-1].glow=glow;
          tube(hardware,[[sign*2.484,1.066,z],[sign*2.612,1.136,z],[sign*2.697,1.16,z-.088],[sign*2.756,1.124,-1.158]],.021,[azure,orange,ink][j]);
        }
        box(hardware,x,.873,-1.261,.32,.295,.555,trim,.029);
        box(hardware,sign*2.916,.879,-1.59,.938,.303,.362,azure,.024);
        box(group,sign*2.094,2.076,-1.839,.284,3.162,.282,ink,.033);
      }
      // Positioning pins and a green pass interval keep the mechanical stroke
      // and the electrical decision visually distinct.
      box(group,0,2.804,-1.583,4.66,2.048,.474,white,.149);
      box(group,0,2.817,-1.336,4.30,1.744,.119,ink,.098);
      box(group,0,2.818,-1.258,4.041,1.495,.058,charcoal,.056);
      const indicate=[];
      plate(group,-.479,3.36,-1.213,2.242,.245,'ICT    /    CONTACTS','#e5f7ff','#12243b');
      for(let j=0;j<3;j++){
        const y=3.081-j*.351;
        plate(group,-1.684,y,-1.214,.442,.247,'T0'+(j+1),'#b4dafa','#12243b');
        box(group,-.331,y,-1.207,2.129,.128,.035,backline,.013);
        box(group,-.353,y,-1.184,.929,.128,.035,safe,.008);
        for(const s of [-1,1])box(group,-.353+s*.469,y,-1.157,.022,.207,.022,lime,0);
        const marker=box(group,-1.394,y,-1.135,.081,.178,.024,aqua,.012);
        const status=dial(group,.97,y,-1.175,.076,.041,trim,24);
        indicate.push({marker,status});
      }
      const ring=mesh(group,new T.TorusGeometry(.316,.03,8,44),trim,1.523,2.749,-1.169);
      const check=tube(group,[[1.346,2.762,-1.159],[1.463,2.632,-1.159],[1.712,2.885,-1.159]],.05,lime,12);
      const pass=plate(group,1.507,2.258,-1.179,.77,.229,'PASS','#54ffd1','#12243b');
      mark(sub(group,1.523,2.749,-1.159),'合格判定','电气测试',[118,-49],null);
      mark(sub(hardware,2.35,.49,.823),'弹簧探针','电气测试',[105,-49],[111,-44]);
      mark(sub(group,2.35,.79,.823),'测试点','电气测试',[103,38],[114,34]);
      mark(sub(group,-3.341,2.324,1.012),'导柱','电气测试',[-91,-52],null);
      mark(sub(group,-.353,3.081,-1.184),'合格区间','电气测试',null,[-82,-52]);
      return t=>{
        const sec=t*15;
        const stroke=ease(sec,.329,4.811)-ease(sec,11.619,14.515);
        hardware.position.y=1.893-1.226*stroke;
        for(const ram of rams)extend(ram,hardware.position.y+1.004,3.232);
        const compression=Math.max(0,.79-hardware.position.y);
        for(const {coil,pin} of contacts){
          pin.position.y=compression;
          coil.position.y=.394+compression;coil.scale.y=.271-compression;
        }
        for(const {light,j,glow} of indicators){
          const start=5.811+j*1.371;
          light.material=sec>=start+.866&&stroke>.92?lime:stroke>.92?fire:trim;
          glow.visible=sec>=start&&sec<start+1.217;
        }
        for(const [i,{marker,status}] of indicate.entries()){
          const reading=ease(sec,5.811+i*1.371,6.677+i*1.371);
          marker.visible=reading>0;
          marker.position.x=-1.394+[.862,1.259,1.097][i]*reading;
          status.material=reading===1?lime:reading>0?fire:trim;
        }
        check.visible=sec>=10.456;
        if(pass)pass.visible=check.visible;
        ring.material=check.visible?lime:trim;
      };
    }
    const factory={dicing,wire:wiring,encap:encapsulation,test:testing}[id];
    if(!factory) throw new Error('未定义工序 '+id);
    const update=factory();
    update(0);
    return progress=>update(clamp(progress));
  };
})();
