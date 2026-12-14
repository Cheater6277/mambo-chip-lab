/* Each cover encloses its own live cell. Exterior proportions are shortened for
 * the teaching cutaway, with deliberately broad windows to keep motion visible. */
(function(){
  'use strict';
  window.stationShell=id=>({
    dicing:[0,1.17,0,-.38,.19,15],wire:[.24,1.05,0,.47,.24,15.1],
    encap:[.2,1.1,0,.50,.21,15.32],test:[0,.68,0,.4,.32,14.34]
  }[id]);
  window.buildHousing=function buildHousing(parent,kit,station){
    const T=window.THREE,{box,cyl}=kit;
    const id=typeof station==='string'?station:station.id;
    const white=0xf5f8fb,pale=0xb1c3d1,slate=0x445468,dark=0x1c2738,voidBlack=0x122133;
    const cyan=0x40cde0,blue=0x2162bc,orange=0xf27a24,mint=0x1fc88b,yellow=0xfabd39;
    const glass=(col,a)=>new T.MeshPhysicalMaterial({color:col,transparent:true,depthWrite:false,opacity:a,metalness:.035,roughness:.155});
    const frontGlass=glass(0x4ba6c1,.139),shade=glass(0x327aad,.248);
    const text=(m,x,y,z,w,h,label,c='#e4f8ff',b='#213044')=>kit.label?.(m,x,y,z,w,h,label,c,b);
    const disk=(m,x,y,z,r,h,c,n=34)=>cyl(m,x,y,z,r,r,h,c,n);
    const panel=(m,x,y,z,r,h,c,n=34)=>{
      const d=disk(m,x,y,z,r,h,c,n);
      d.rotation.x=Math.PI/2;
      return d;
    };
    function sub(p,x,y,z){
      const g=new T.Group();p.add(g);g.position.set(x,y,z);return g;
    }
    function eStop(p,x,y,z){
      panel(p,x,y,z,.196,.063,yellow);
      panel(p,x,y,z+.069,.088,.159,0x9a232c);
      panel(p,x,y,z+.145,.142,.11,0xe53f3b);
    }
    function tower(x,y,z,h=.373){
      disk(parent,x,y,z,.19,.101,slate);
      disk(parent,x,y+h*.5,z,.062,h,pale);
      for(let i=0;i<3;i++){
        disk(parent,x,y+h+i*.169+.094,z,.124,.151,[mint,yellow,0xde464d][i]);
        disk(parent,x,y+h+i*.169+.177,z,.124,.021,slate);
      }
    }
    function enclosure(width,depth,top,body=white,rear=white){
      const p=parent;
      box(p,0,-2.04,0,width,2.831,depth,body,.126);
      box(p,0,-3.465,0,width-.249,.209,depth-.279,slate);
      for(const side of [-1,1]){
        for(const end of [-1,1]){
          disk(p,side*(width/2-.518),-3.601,end*(depth/2-.581),.121,.212,slate);
          disk(p,side*(width/2-.518),-3.747,end*(depth/2-.581),.197,.105,dark);
        }
        for(let j=0;j<11;j++)box(p,side*(width/2+.001),-2.651+j*.1,0,.023,.044,2.631,slate,.011);
      }
      if(top>0)box(p,0,top/2-.29,-depth/2+.147,width,top+.619,.309,rear,.047);
    }
    function handle(x,y,z,h=.867,c=slate){
      for(const sign of [-1,1])box(parent,x,y+sign*(h-.126)*.5,z,.083,.116,.213,c,.023);
      box(parent,x,y,z+.111,.081,h,.111,c,.031);
    }
    function ledBank(p,x,y,z,count=3){
      for(let i=0;i<count;i++){
        panel(p,x+.19*i,y,z,.069,.032,voidBlack,16);
        panel(p,x+.19*i,y,z+.031,.054,.034,[mint,cyan,yellow][i%3],16);
      }
    }
    function terminal(p,x,y,z,s,title,mode){
      const m=sub(p,x,y,z);m.scale.setScalar(s);
      box(m,0,0,0,2.865,1.916,.179,dark,.085);
      box(m,0,0,.089,2.709,1.759,.031,voidBlack,.042);
      text(m,0,.698,.114,2.626,.282,title,'#ffffff','#255b91');
      box(m,-.334,-.077,.118,1.804,1.054,.023,0x21456a,.02);
      if(mode==='wafer'){
        panel(m,-.334,-.077,.14,.466,.033,blue,44);
        for(let i=-2;i<=2;i++){
          const length=Math.sqrt(.47*.47-(i*.175)**2)*2;
          box(m,-.334+i*.175,-.077,.163,.019,length,.012,cyan,0);
          box(m,-.334,-.077+i*.175,.163,length,.019,.012,cyan,0);
        }
        box(m,-.334,-.077,.175,1.549,.026,.012,yellow,0);
      }else{
        box(m,-.334,-.077,.141,1.62,.864,.034,0x12816f,.012);
        box(m,-.334,-.077,.166,.665,.573,.034,mode==='wire'?blue:slate,.041);
        for(const side of [-1,1])for(let i=0;i<4;i++){
          const a=-.349+.178*i;
          box(m,-.334+side*.613,a,.168,.137,.098,.035,yellow,0);
          if(mode==='wire')box(m,-.334+side*.415,a,.19,.335,.015,.022,yellow,0);
        }
      }
      for(let i=0;i<4;i++)box(m,.944,.336-i*.268,.117,.586,.17,.034,[blue,slate,slate,mint][i],.025);
      for(let i=0;i<7;i++)box(m,-1.069+i*.351,-.741,.125,.305,.121,.025,i===0?cyan:slate,.012);
      return m;
    }
    function benchWing(x,y,z,scale,title,mode){
      const p=parent;
      box(p,x-.382,y+.209,z-.783,1.146,.185,.178,slate);
      disk(p,x,y+.227,z-.747,.098,.498,pale);
      box(p,x,y+.155,z-.385,.198,.163,.799,slate);
      const panelHead=sub(p,x,y,z);
      panelHead.rotation.y=mode==='wire'?-.228:-.114;
      terminal(panelHead,0,0,0,scale,title,mode);
      box(panelHead,0,-.918,.119,2.312,.133,.611,white,.042);
      box(panelHead,-.131,-.831,.138,1.672,.064,.499,dark,.022);
      for(let j=0;j<3;j++)box(panelHead,-.131,-.793,.009+.125*j,1.479,.041,.081,trimCol,.009);
      panel(panelHead,.952,-.899,.427,.064,.043,blue,18);
    }
    const trimCol=0x8096aa;
    function dicing(){
      const p=parent;
      enclosure(9.833,5.462,5.734,pale,slate);
      box(p,0,4.681,0,9.837,2.274,5.512,0x252e3c,.136);
      box(p,0,3.387,.071,9.823,.337,5.332,slate,.055);
      box(p,0,5.834,0,9.756,.126,5.408,slate,.04);
      box(p,0,3.292,2.774,9.788,.066,.051,cyan,.01);
      text(p,-2.956,5.294,2.773,2.889,.348,'DICING   /   01','#eeeeef','#252e3c');
      terminal(p,-.16,4.61,2.791,.977,'X  /  THETA    ·    ALIGN','wafer');
      eStop(p,3.421,4.651,2.814);
      ledBank(p,2.725,5.321,2.833,5);
      box(p,-3.166,4.137,2.787,2.076,.348,.065,0x121a27);
      for(let i=0;i<5;i++)box(p,-3.822+i*.327,4.136,2.83,.197,.149,.026,i===1?mint:slate,.025);
      for(const sign of [-1,1]){
        box(p,sign*4.745,1.464,-.43,.354,3.746,4.574,slate);
        box(p,sign*4.745,1.489,2.391,.354,3.843,.793,white);
        box(p,sign*4.942,1.643,-.158,.059,2.789,3.492,pale,.041);
        box(p,sign*4.963,1.955,-.121,.052,1.771,2.781,slate,.032);
        box(p,sign*2.441,-.083,2.721,4.846,.432,.218,dark,.058);
        box(p,sign*2.37,-.08,2.864,4.129,.163,.097,pale,.03);
        box(p,sign*2.434,-2.063,2.736,4.77,2.488,.129,white,.05);
        box(p,sign*2.434,-1.204,2.828,1.209,.119,.121,slate,.035);
        for(let i=0;i<11;i++)box(p,sign*2.436+(i-5)*.229,-2.868,2.811,.085,.362,.036,slate,.012);
      }
      for(const x of [-2.01,2.517]){
        box(p,x,1.689,2.688,x<0?5.145:3.926,3.09,.081,frontGlass,.016);
      }
      box(p,.571,1.63,2.761,.121,3.208,.111,trimCol);
      handle(.781,2.31,2.863,.868,dark);
      box(p,0,-.521,2.67,9.784,.338,.308,slate);
      box(p,0,-.521,2.835,8.744,.087,.034,voidBlack);
    }
    function wire(){
      const p=parent;
      enclosure(9.628,5.236,4.216,white,pale);
      box(p,0,-.347,2.528,9.672,.672,.297,dark);
      text(p,-3.299,-.313,2.695,2.137,.316,'BALL   /   03');
      box(p,0,4.382,-.332,9.689,.359,4.556,white,.088);
      box(p,0,4.212,1.898,9.612,.214,.149,dark,.041);
      box(p,0,4.235,1.989,8.917,.052,.039,blue);
      for(const side of [-1,1]){
        box(p,side*4.593,2.021,-1.567,.436,4.166,1.826,white);
        box(p,side*4.566,2.006,.492,.312,3.995,2.381,shade);
        box(p,side*4.573,2.029,1.812,.438,4.312,.42,slate);
        box(p,side*4.518,.452,1.965,.485,.711,.653,pale);
        box(p,side*2.342,-1.824,2.637,4.561,1.966,.095,white);
        box(p,side*2.342,-2.892,2.641,4.41,.24,.054,dark,.018);
        box(p,side*2.342,-1.097,2.723,1.137,.124,.159,slate,.026);
        for(let i=-3;i<=3;i++)box(p,side*2.29+i*.24,-2.896,2.676,.12,.116,.035,trimCol,.021);
      }
      // Tilted transparent hood and a separate binocular observation port.
      box(p,0,2.383,2.177,8.689,3.432,.055,frontGlass,.025).rotation.x=-.133;
      box(p,0,.661,2.427,8.69,.119,.199,slate);
      box(p,-.154,.704,2.548,1.551,.119,.211,dark);
      const scope=sub(p,-.57,3.979,2.225);
      box(scope,0,.088,-.226,.986,.615,.766,white,.11);
      box(scope,0,.032,.125,.799,.396,.623,pale,.042);
      for(const s of [-1,1]){
        const eyepiece=sub(scope,s*.238,.056,.264);eyepiece.rotation.x=.858;
        disk(eyepiece,0,.293,0,.163,.54,dark);
        disk(eyepiece,0,.546,0,.209,.117,slate);
        disk(eyepiece,0,.609,0,.147,.035,voidBlack);
        disk(eyepiece,0,.639,0,.102,.027,blue);
      }
      ledBank(p,2.97,-.341,2.696);eStop(p,3.989,-.321,2.676);
      tower(-3.776,4.593,-1.609,.877);
      benchWing(4.557,2.923,2.513,.838,'VISION    /    BALL BOND','wire');
    }
    function encap(){
      const p=parent;
      enclosure(9.812,5.369,4.724);
      box(p,0,4.761,-.034,9.827,.656,5.337,white,.083);
      box(p,0,4.44,2.674,9.826,.161,.13,dark,.026);
      text(p,-2.759,4.803,2.647,3.081,.249,'DISPENSING    /    04','#304765','#f5f8fb');
      box(p,0,-.318,2.624,9.792,.631,.193,white,.048);
      box(p,0,-.62,2.732,9.688,.089,.046,0x2186bb,.002);
      eStop(p,3.96,-.319,2.757);ledBank(p,2.939,-.308,2.774);
      for(const sign of [-1,1]){
        box(p,sign*4.688,2.237,2.434,.434,4.471,.491,white);
        box(p,sign*4.736,2.764,-.154,.343,3.398,4.784,white);
        box(p,sign*4.743,.544,-2.265,.356,1.17,.761,white);
        // Feed-through openings on both side walls retain the conveyor profile.
        box(p,sign*4.91,.486,.005,.074,1.033,4.265,voidBlack);
        box(p,sign*5.235,.492,0,.799,.273,3.548,pale,.023);
        for(const k of [-1,1]){
          box(p,sign*5.23,.653,1.608*k,.874,.178,.143,dark);
          for(let j=0;j<3;j++)dialRoller(sign*(4.971+j*.292),1.721*k);
        }
        for(let j=0;j<5;j++)box(p,sign*4.917,3.405-.09*j,-.934,.04,.041,1.899,slate,.01);
        box(p,sign*2.391,-2.055,2.713,4.715,2.511,.092,pale);
        box(p,sign*2.391,-2.055,2.759,4.673,2.465,.074,white);
        handle(sign*.409,-1.529,2.86,.719);
      }
      function dialRoller(x,z){panel(p,x,.541,z,.107,.156,0x5b788a)}
      box(p,0,2.181,2.527,8.91,4.276,.086,shade,.023);
      for(const side of [-1,1])box(p,side*4.384,2.119,2.538,.154,4.381,.077,slate);
      handle(-4.033,2.244,2.692,1.049,dark);
      for(const y of [.555,3.804])box(p,4.449,y,2.721,.277,.488,.176,trimCol);
      tower(-3.859,5.092,-1.791,.481);
      benchWing(3.739,2.644,2.895,.769,'PATH    /    GLOB TOP','encap');
    }
    function test(){
      const p=parent;
      // Open-center top contact fixture, framed by a press gantry and mounted
      // on a drawer-style instrument rack instead of a second cleanroom hood.
      enclosure(9.672,5.289,0,slate);
      box(p,0,.088,-2.434,9.297,.18,.314,slate);
      box(p,0,4.286,-.019,8.183,.374,1.029,white,.07);
      box(p,0,4.291,.512,8.214,.184,.037,dark);
      text(p,-.124,4.297,.544,2.368,.153,'CONTACT   TEST    /   05');
      for(const side of [-1,1]){
        box(p,side*4.016,2.205,-.455,.362,4.426,.567,trimCol);
        box(p,side*4.016,2.205,-.164,.116,4.308,.063,slate);
        box(p,side*4.023,.271,-.175,.623,.522,2.891,white);
        box(p,side*4.336,1.919,-.187,.078,3.465,3.891,frontGlass);
        box(p,side*4.341,1.922,1.768,.129,3.388,.157,slate);
        box(p,side*4.336,1.381,1.882,.05,2.021,.075,mint);
        box(p,side*4.344,3.655,-.201,.136,.136,3.945,trimCol);
        box(p,side*4.041,-.143,2.571,.964,.724,.423,dark);
        panel(p,side*4.029,-.071,2.831,.179,.129,mint);
        box(p,side*4.314,-2.024,2.679,.601,2.553,.112,dark);
        for(let j=0;j<6;j++)panel(p,side*4.308,-.967-j*.417,2.747,.081,.083,0xc7d4de,8);
      }
      box(p,0,-.264,2.584,6.941,.751,.281,white);
      eStop(p,2.802,-.241,2.734);
      ledBank(p,-3.039,-.234,2.732,4);
      for(let i=0;i<3;i++){
        const y=-1.184-.847*i;
        box(p,0,y,2.684,7.867,.762,.218,pale,.045);
        box(p,0,y,2.83,7.707,.674,.088,white,.047);
        text(p,-2.316,y,2.892,1.944,.327,['01    SOURCE','02    MATRIX','03    METER'][i]);
        box(p,1.881,y,2.881,2.548,.415,.045,dark,.02);
        for(let j=0;j<8;j++)box(p,.818+j*.303,y,2.918,.122,.068,.039,j===i?mint:slate,.006);
        for(const side of [-1,1])box(p,side*3.606,y,2.988,.087,.478,.226,slate,.017);
      }
    }
    const build={dicing,wire,encap,test}[id];
    if(build)build();
    return parent;
  };
})();
