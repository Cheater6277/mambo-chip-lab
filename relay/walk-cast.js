(function(scope){
'use strict';
scope.makeWalkCast=function(kit){
 const {root,T,box,group,sign,ease}=kit,P=WalkPlan,V=T.Vector3;
 const {sin,cos,PI}=Math;
 const people=[],shadows=[];
 const cv=document.createElement('canvas');cv.width=cv.height=100;
 const ctx=cv.getContext('2d'),fade=ctx.createRadialGradient(50,50,0,50,50,49);
 fade.addColorStop(0,'rgba(23,54,98,.51)');fade.addColorStop(.54,'rgba(23,54,98,.25)');fade.addColorStop(1,'rgba(23,54,98,0)');
 ctx.fillStyle=fade;ctx.fillRect(0,0,100,100);
 const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false});
 const casual=makeMambo(root,{low:true});casual.root.scale.setScalar(.82);
 for(let id=0;id<6;id++){
   const cast=makeCrew(root,[5,3,4,0,2,1][id],true);
   cast.root.scale.setScalar(P.scales[id]);
   people.push(cast);
   const disc=new T.Mesh(new T.PlaneGeometry(1.23,.86),shade);
   root.add(disc);disc.rotation.x=-PI/2;shadows.push(disc);
 }
 const badge=group(root);
 box(badge,0,0,0,.153,.009,.099,0xfafcff,.004);
 // Keep the rigid, full-size pass in the same pinch throughout the walk.
 // A single printed face avoids floating numerals above the plastic.
 const label=document.createElement('canvas');
 label.width=435;label.height=273;
 const ink=label.getContext('2d');
 ink.fillStyle='#f7fbff';ink.fillRect(0,0,435,273);
 ink.fillStyle='#5147be';ink.fillRect(0,0,86,273);
 ink.fillStyle='#18caba';ink.fillRect(86,0,10,273);
 ink.fillStyle='#dce9ff';ink.fillRect(113,62,305,147);
 ink.fillStyle='#173966';ink.font='bold 124px sans-serif';ink.textBaseline='middle';
 ink.textAlign='center';ink.fillText('0518',265,141,287);
 ink.fillStyle='#41659e';ink.font='bold 32px sans-serif';
 ink.fillText('MAMBO    /    FAB 01',265,33,281);
 ink.fillStyle='#385982';
 for(let i=0;i<27;i++)ink.fillRect(125+i*10.57,227,i%4===1?7:3,28);
 ink.fillStyle='#ffce60';ink.fillRect(18,220,50,27);
 const passMap=new T.CanvasTexture(label);passMap.colorSpace=T.SRGBColorSpace;passMap.anisotropy=4;
 const badgeFace=new T.Mesh(new T.PlaneGeometry(.145,.091),new T.MeshBasicMaterial({map:passMap}));
 badge.add(badgeFace);badgeFace.position.y=.005;badgeFace.rotation.x=-PI/2;
 const wand=group(root),sparks=[];
 // Soften the costume swap locally, without flashing the entire frame.
 const glint=document.createElement('canvas');glint.width=glint.height=128;
 const pen=glint.getContext('2d'),light=pen.createRadialGradient(64,64,0,64,64,64);
 light.addColorStop(0,'#fff');light.addColorStop(.52,'#f7ffffdc');light.addColorStop(1,'#cceaff00');
 pen.fillStyle=light;pen.fillRect(0,0,128,128);
 const halo=new T.Mesh(new T.PlaneGeometry(1.75,2.22),new T.MeshBasicMaterial({
   map:new T.CanvasTexture(glint),transparent:true,depthWrite:false
 }));
 wand.add(halo);halo.position.set(.073,.82,.56);
 const star=new T.BufferGeometry();
 star.setAttribute('position',new T.Float32BufferAttribute([0,.083,0,-.013,.016,0,-.054,0,0,-.013,-.016,0,0,-.083,0,.013,-.016,0,.054,0,0,.013,.016,0],3));
 star.setIndex([0,1,7,1,2,3,1,3,5,1,5,7,3,4,5,5,6,7]);
 const inks=[0xffffff,0xffd45c,0xabf6ff].map(color=>new T.MeshBasicMaterial({color,side:T.DoubleSide}));
 for(let k=0;k<18;k++){
   const o=new T.Mesh(star,inks[k%3]);wand.add(o);sparks.push(o);
 }
 const tablet=group(root);
 box(tablet,0,0,0,.41,.255,.038,0x172d52,.012);
 box(tablet,0,0,.021,.385,.226,.008,0xd8f5ff);
 for(let n=0;n<4;n++){
   box(tablet,0,.041-.04*n,.028,.223+n*.018,.017,.008,0x56a7e2);
   box(tablet,-.15,.043-.04*n,.028,.018,.018,.008,0x12bd97);
 }
 sign(tablet,'DB-02    OK',0,.083,.029,.34,.045,0x1c688a);
 // Foot anchors are in metres, independent of the camera, the actor's
 // stride and the way the root turns. In particular the planted boot must
 // not follow the hip while its partner is in flight.
 const down=new V(0,-1,0),euler=new T.Euler();
 const mix=(a,b,u)=>a+(b-a)*u;
 const rot=(x,y,z)=>new T.Quaternion().setFromEuler(euler.set(x,y,z,'YXZ'));
 const active=(t,a,b,c,d)=>ease(a,b,t)*(1-ease(c,d,t));
 const peak=(t,a,width)=>Math.exp(-(((a-t)/width)**2));
 const shortest=(a,b)=>Math.atan2(sin(b-a),cos(b-a));
 const solePoint=new V();
 const clothCache=new WeakMap();
 function legMesh(mesh){
   if(!clothCache.has(mesh)){
     const pos=mesh.geometry.attributes.position;
     clothCache.set(mesh,{pos,base:pos.array.slice()});
   }
   return clothCache.get(mesh);
 }
 // The embroidered boots are one continuous loft. Keep the leather foot
 // rigid, flex the stocking at the knee and leave the top under the skirt.
 function bendStocking(leg,end,yaw,lift){
   const {hip,s}=leg,mesh=hip.children[0],{base,pos}=legMesh(mesh);
   const x=end.x-hip.position.x,y=end.y-hip.position.y+117,z=end.z;
   const c=cos(yaw+.055*s),sn=sin(yaw+.055*s);
   const flex=lift*22;
   for(let i=0,k=0;i<base.length;i+=3,k++){
     const X=base[i],Y=base[i+1],Z=base[i+2];
     const weight=Math.min(1,Math.max(0,-Y/100));
     const knee=4*weight*(1-weight);
     pos.setXYZ(k,X*c+Z*sn+weight*x,Y+weight*y,Z*c-X*sn+weight*z+knee*flex);
   }
   pos.needsUpdate=true;mesh.geometry.boundingSphere=null;
 }
 function gait(a,p,t,id,suit){
   const step=P.footprint(id,t),legs=suit?a.rig.legs:a.outfit.legs;
   const body=suit?a.rig.body:a.outfit.root.parent;
   const scale=a.root.scale.x,unit=scale/(suit?1:346);
   const amount=step?.strength||0,u=step?.u||0,stance=step?.stance||1;
   const stride=stance*cos(PI*u)*amount,shift=stance*sin(PI*u)*amount;
   const bob=(.003*amount-.025*stride*stride)/unit;
   body.position.set(.019*shift/unit,bob,0);
   if(suit){
     const {waist}=a.rig;
     waist.rotation.y+=.089*stride;waist.rotation.z+=.024*shift;
     waist.rotation.x+=amount*.034;
   }else body.rotation.y=.063*stride;
   for(const leg of legs){
     const {hip,s,ankle,trouser}=leg,swing=step&&s!==stance;
     // Smooth toe-off and heel strike, with a short double-support interval.
     const w=swing?ease(.036,.964,u):0;
     const lift=swing?sin(PI*w)*Math.min(1,step.step/.24):0;
     const left=swing?step.from:step?.fixed||p,right=swing?step.to:left;
     const toe=left.yaw+shortest(left.yaw,right.yaw)*w;
     const arc={x:mix(left.x,right.x,w),z:mix(left.z,right.z,w),yaw:toe};
     let wide=mix(left.wide||0,right.wide||0,w);
     if(swing&&suit){
       // Travel around the loaded foot instead of cutting through its toe.
       wide=Math.max(wide,P.clearance(step.fixed,arc,s,unit)-(step.fixed.wide||0));
     }
     const side=hip.position.x*unit+s*wide;
     const x=arc.x+side*cos(toe),z=arc.z-side*sin(toe);
     const yaw=toe-p.yaw-body.rotation.y;
     const y=a.root.position.y+.052*lift;
     const end=hip.parent.worldToLocal(solePoint.set(x,y,z));
     if(ankle){
       const pitch=.21*lift*(1-1.78*w);
       end.y+=.12+.19*Math.abs(pitch);
       end.sub(hip.position);
       const length=end.length(),ratio=length/.268;
       hip.quaternion.setFromUnitVectors(down,end.normalize());
       ankle.position.y=-length;
       ankle.quaternion.copy(hip.quaternion).invert().multiply(rot(pitch,yaw+.077*s,0));
       trouser.position.y=-.117*ratio;trouser.scale.y=.208*ratio;
       const {pos,base}=legMesh(trouser);
       for(let i=0;i<base.length;i+=3){
         const f=Math.max(0,1-((base[i+1]-.02)*1.72)**2);
         pos.array[i+2]=base[i+2]+.51*lift*f;
       }
       pos.needsUpdate=true;
     }else{
       hip.rotation.set(0,0,0);
       bendStocking(leg,end,yaw,lift);
     }
   }
   return {stride,shift,amount};
 }
 // End effectors are expressed in the jacket frame, +Z forward. The elbow
 // bends outward; the glove orientation is independent of the upper arm roll.
 function moveHand(a,s,goal,rotation,style,strength=1){
   const rig=a.rig,{shoulder,elbow,hand}=rig.arms[s>0?1:0];
   const axis=goal.clone().sub(shoulder.position);
   const dist=axis.length(),len=Math.min(.484,Math.max(.129,dist));
   axis.normalize();
   const pole=new V(.79*s,-1,-.26);
   pole.addScaledVector(axis,-axis.dot(pole)).normalize();
   const ext=Math.max(0,len-.419);
   const l1=.20+ext*.49,l2=.224+ext*.51;
   const reach=(len*len+l1*l1-l2*l2)/(2*len);
   const above=axis.clone().multiplyScalar(reach).addScaledVector(pole,Math.sqrt(Math.max(0,l1*l1-reach*reach)));
   const below=axis.multiplyScalar(len).sub(above);
   const qa=new T.Quaternion().setFromUnitVectors(down,above.normalize());
   const qb=new T.Quaternion().setFromUnitVectors(down,below.normalize());
   shoulder.quaternion.copy(qa);
   elbow.quaternion.copy(qa.invert().multiply(qb));elbow.position.y=-l1;
   hand.position.y=-l2;
   const fromTablet=style==='press'&&(a===people[2]||a===people[5]);
   rig.handPose(s,fromTablet?'tablet':'rest',1,null);
   if(strength)rig.handPose(s,style,strength,null);
   hand.quaternion.copy(qb.invert().multiply(rotation));
 }
 // Gaze shifts precede the nod; the pose does not depend on whether audio
 // is muted. Keep the broad emotes for the theater.
 function expression(a,id,t,line,suit,stride,air){
   const h=suit?a.rig.head:a.head;
   const span=(...b)=>active(t,...b);
   const blink=(t+1.19+id*.53)%3.81<.102;
   const watch=span(63.95,64.18,84.94,85.68),startle=span(63.96,64.12,64.74,65.11);
   let yaw=0,pitch=0,roll=0,nod=0,face='idle';
   if(id===0){
     const card=span(2,2.89,4.53,5.15),zip=span(12.16,12.59,13.46,14.06);
     const look=span(28.4,29.9,30.56,31.65);
     const chuckle=span(13.55,13.84,14.62,15.01),admire=span(40.58,40.96,41.45,42.08);
     const gust=span(23.66,23.91,24.56,24.96),cheer=span(100.50,100.83,101.45,101.98);
     yaw=-.32*span(.71,1.27,1.64,2.27)+.27*card+.27*span(5.07,5.55,6.21,7.13)
       +.28*look+.23*span(38.2,39.12,45.22,46.2)-.28*span(46.7,48.27,49.47,50.94)
       +.18*span(55,56,60.1,61.3)-.36*span(65.26,66,67,68)+.16*watch;
     pitch=.125*card+.122*span(9.71,10.47,11.55,12.32)+.174*zip+.091*span(27.5,28.15,29.65,30.03)+.057*span(34,35.1,37.74,39.35)-.082*startle;
     roll=.063*span(-1,-.8,.45,1.2)+.058*span(13.77,14.12,14.4,14.92)+air*.066*sin(9*t)-startle*.096;
     nod=.104*peak(t,5.22,.17)+.084*peak(t,13.82,.21)+.116*peak(t,98.39,.18)+.066*peak(t,98.87,.19);
     // Anticipate the sound with the head; the actual syllables drive the jaw.
     yaw+=.17*admire;
     roll-=.129*peak(t,.30,.22)+.124*chuckle+.102*admire+.10*cheer;
     nod+=.061*sin(15*t)*chuckle+.113*gust-.079*admire+.096*peak(t,100.98,.16);
     if(line?.reaction==='mambo')nod-=.026*line.level;
     if(chuckle>.59&&t<14.18||cheer>.52&&t<101.29)face='cheer';
     else if(gust>.67)face='breeze';
     else if(admire>.55)face='spark';
     else if(startle>.35)face='oops';
     else if(watch>.4)face='worried';
     else if(air>.6&&t<22.39)face='breeze';
     else if(t<.78||t>97.6||t>13.66&&t<14.83)face='soft';
   }else if(id===1){
     yaw=-.23*span(0,1,2.7,3.93)+.28*span(5.09,6.35,7.22,8.8);
     pitch=.15*span(2.35,3.1,4.27,5.3);nod=.14*peak(t,5.59,.18)+.10*peak(t,6.77,.21);
     if(t>4.56&&t<7.72)face='soft';
   }else if(id===2){
     pitch=.249*span(30.3,31.27,33.89,35.17);
     yaw=.31*span(33.86,34.66,35.7,36.78)-.14*span(37.1,37.88,39.86,40.8);
     nod=.122*peak(t,34.81,.19)+.11*peak(t,38.22,.22);
     if(t>=37.1)face='soft';
   }else{
     if(id===3){
       pitch=.18*span(68.7,69.12,70.33,71.1);
       yaw=-.29*span(70.67,71.55,72.72,73.56)+.22*span(75.3,76.32,84.6,86.16);
       nod=.123*peak(t,71.29,.24)+.085*peak(t,94.9,.22);
     }else if(id===4){
       pitch=.115*span(75,76.25,80,81.25);
       yaw=.18*span(76.47,76.83,78.29,79.12)-.17*span(85.56,86.27,87.1,87.98);
       nod=.113*peak(t,79.63,.23)+.14*peak(t,85.42,.19)+.091*peak(t,97.73,.25);
     }else{
       pitch=.27*span(91.55,92.36,93.92,94.57);
       yaw=.13*span(88.02,89.6,91.25,92.04)-.24*span(94.41,94.96,96.16,97.08);
       nod=.118*peak(t,94.39,.23)+.087*peak(t,95.64,.17);
     }
     if(t<94)face=id===3&&t<70.45?'worried':'focus';
     else {face='soft';roll=.042*sin(1.97*t+id);yaw+=(-.33+.046*id)*span(96.77,97.94,100.57,101.88)}
   }
   const lip=line?.mouth;
   if(blink&&face!=='oops'&&face!=='breeze')face='blink';
   a.expression?.(face+(lip?'/'+lip:''),Math.max(-.62,Math.min(.62,yaw*1.48)),pitch*2.15);
   // Cancel the hood rig's upward tilt when looking at objects below eye level.
   h.rotation.y=h.rotation.y*.42+yaw;
   h.rotation.x=h.rotation.x*.42+pitch+nod+.019*stride*stride+(line?.level||0)*.034;
   h.rotation.z=h.rotation.z*.62+roll-.019*stride;
 }
 function casualArms(t,step){
   const {outfit}=casual,span=(...v)=>active(t,...v);
   const hi=1-ease(.43,1.29,t),lift=ease(10.14,10.98,t),gown=lift?P.gown(t):null;
   const raise=span(2.83,3.59,4.94,5.66);
   const tap=span(3.47,4.12,4.57,4.97);
   const grip=1-ease(8.32,8.86,t),stow=ease(7.43,8.23,t);
   for(const {s,side} of outfit.arms){
     side.rotation.x=s*.4*step.stride*(1-lift)*(s>0?1-grip*(.72+.28*(raise+stow)):1-hi);
     if(s>0||hi<=0)outfit.gesture(s,'rest',1);
     if(lift){
       const world=new V(.232*s,-.028,-.129).applyAxisAngle(outfit.root.up,gown.yaw);
       world.add(new V(gown.x,gown.y,gown.z));
       outfit.reach(s,outfit.root.worldToLocal(world),lift);
     }
   }
   badge.visible=t<8.32;
   if(grip){
     outfit.presentCard(new V(.642,.786,-.551),tap,raise,grip,stow);
     outfit.cardSocket.getWorldPosition(badge.position);
     outfit.cardSocket.getWorldQuaternion(badge.quaternion);
   }
 }
 // The tablet, radio and zipper tab use the same local coordinates as the
 // glove contacts. Their motion is evaluated even if the user rewinds.
 const clerk=people[2].rig,clerkPad=tablet.clone();
 clerk.waist.add(clerkPad);clerkPad.scale.setScalar(.86);
 people[5].rig.waist.add(tablet);
 const ident=clerkPad.children.find(c=>c.material?.map);
 if(ident)clerkPad.remove(ident);
 sign(clerkPad,'C17     07',0,.083,.029,.34,.045,0x1c688a);
 for(const pad of [clerkPad,tablet]){
   box(pad,0,0,-.020,.32,.16,.005,0x355782,.002);
   sign(pad,'MAMBO  /  FAB',0,0,-.024,.26,.066,'#355782','#eef5ff',PI);
 }
 const slider=people[0].rig.zipper;
 if(slider){
   box(slider,0,.306,.24,.022,.017,.043,0x273a70,.004);
   box(slider,0,.30,.263,.026,.053,.011,0xbdd6fc,.005);
 }
 function suitedArms(a,id,t,step,air){
   const {waist,zipper,radio}=a.rig;
   const span=(...u)=>active(t,...u);
   const zip=!id?span(12.27,12.65,13.4,13.89):0;
   const call=!id?span(27.46,28.59,30.36,31.66):id===3?span(70.71,71.48,72.73,73.71):0;
   const up=ease(12.65,13.4,t);
   if(!id&&zipper)zipper.position.y=-.157*(1-up);
   if(radio&&(id===0||id===3)){
     const arc=sin(call*PI);
     radio.position.set(-.183-.026*call-.075*arc,.095+.23*call,.134+.231*call+.094*arc);
     radio.rotation.set(-.18*call,-.65+.31*call,-.17*call,'YXZ');
   }
   const signOff=id===5?span(89.24,90.28,96.52,97.63):0;
   const reading=id===2?span(29.61,31.1,34.67,37.34):signOff;
   const pad=id===2?clerkPad:tablet;
   if(id===2||id===5){
     pad.visible=true;
     pad.position.set(-.078*(1-reading),.078+.083*reading,.328+.057*reading);
     pad.rotation.set(-.49-.57*reading,PI,-.08*(1-reading),'YXZ');
     pad.scale.setScalar(id===2?.87:.95);
   }
   for(const s of [-1,1]){
     const swing=s*step.stride;
     const arm=new V(s*(.341+.009*step.amount+.007*sin(2*t+id)), -.051+.038*Math.abs(swing),.085-.115*swing);
     const palm=rot(-.065+.242*swing,s*.95,s*.043);
     let shape='rest',weight=0;
     function go(position,orientation,style,w){
       if(w<=0)return;
       arm.lerp(position,w);palm.slerp(orientation,w);
       shape=style;weight=w;
     }
     function contact(where,offset,orientation,style,w){
       go(where.sub(offset.applyQuaternion(orientation)),orientation,style,w);
     }
     function wave(w,time){
       const phase=(t-time)*8.3;
       const wave=rot(-2.85,-s*.23,-s*(.45+.26*sin(phase)));
       if(w<=0)return;
       // Interpolate through a neutral, extended wrist. The shortest arc
       // from down to up otherwise flips at 180° as the fingers sway.
       const via=rot(-1.45,s*.41,-s*.28);
       palm.slerp(via,w).slerp(via.slerp(wave,w),w);
       arm.lerp(new V(s*(.556+.035*sin(phase-.4)),.383+.036*cos(phase),.219),w);
       shape='wave';weight=w;
     }
     if(id===0&&t<12.68){
       go(new V(.28*s,.276,.32),rot(-1.41,s*1.23,0),'cup',1-ease(12.3,12.68,t));
     }
     if(id===1){
       // Keep both hands on the inside of the guard's desk.
       const greet=s<0?span(2.51,3.18,4.17,4.87):0;
       go(new V(.29*s,.053,.198),rot(-.71,s*1.17,0),'cup',1);
       if(greet)go(new V(-.346,.126,.344),rot(-1.36,-.43,-.2),'cup',greet);
     }
     if(air>0){
       const gust=sin(t*6.6+s);
       go(new V(s*(.498+.026*gust),.123+s*.052*gust,.19),rot(-1.46,s*.98,.15*s),'cup',air);
     }
     if(s===1&&zip>0){
       const orient=rot(-1.82,-1.02,-.15);
       contact(new V(.002,.299+zipper.position.y,.264),new V(-.0555,-.083,-.0535),orient,'pinch',zip);
     }
     if(id===0&&s<0){
       const check=span(12.3,12.71,13.14,13.54);
       go(new V(-.129,.083,.253),rot(-1.13,.74,.22),'cup',check);
     }
     const reachRadio=!id?span(27.04,27.46,31.66,32.08):id===3?span(70.27,70.71,73.71,74.2):0;
     const grasp=s<0&&radio?ease(0,.66,reachRadio):0;
     if(grasp){
       const release=1-ease(.56,1,reachRadio);
       const anchor=new V(-.104-.083*release,-.090-.046*release,.051).applyQuaternion(radio.quaternion).add(radio.position);
       go(anchor,radio.quaternion.clone().multiply(rot(0,.076,1.28)),'radio',grasp);
     }
     if(id===0){
       const gasp=span(63.97,64.27,64.61,65.32);
       go(new V(.37*s,.196,.342),rot(-2.15,-.15*s,-.2*s),'wave',gasp);
       if(s>0)wave(span(98.22,98.93,101.23,101.96),98.9);
       if(s<0)go(new V(-.24,.181,.286),rot(-1.69,.47,.44),'cup',span(100.32,100.87,101.32,101.87));
     }
     if(id===2||id===5){
       const tap=id===2?span(31.85,32.45,32.55,33.15):span(92.78,93.29,93.42,93.96);
       const holding=s<0?1:reading;
       if(holding){
         const local=new V(-s*(.205*pad.scale.x+.043),-.035,-.031).applyQuaternion(pad.quaternion).add(pad.position);
         const grip=pad.quaternion.clone().multiply(rot(0,0,s*PI/2)).multiply(rot(0,PI,0));
         go(local,grip,'tablet',holding);
       }
       if(s>0&&tap){
         // Release the edge, clear the bezel and descend onto the display.
         const advance=ease(.24,1,tap),arc=sin(PI*advance);
         const hit=pad.position.clone().add(new V(.037,.032,.026*pad.scale.x).applyQuaternion(pad.quaternion));
         contact(hit,new V(-.0555,-.148,.016),rot(-.55,-.23,-.16),'press',advance);
         arm.add(new V(-.13*ease(0,.25,tap)*(1-advance)-.135*arc,0,.032*arc).applyQuaternion(pad.quaternion));
       }
       if(id===2&&s>0)wave(span(37.38,38.24,39.63,40.66),38);
     }
     if((id===3||id===4)&&s>0){
       const press=id===3?span(69.04,69.58,70.33,70.7):span(76.43,76.94,79.24,79.74);
       // Protract the shoulder as the fingertip descends to the HMI.
       a.rig.arms[1].shoulder.position.set(.22+.026*press,.323,.037+.050*press);
       if(press){
         const key=P.panelKey,top=key.y-key.depth*key.stroke(t)+.017;
         const pt=waist.worldToLocal(new V(key.x,top+.002+.024*(1-ease(.55,1,press)),key.z));
         contact(pt,new V(-.0555,-.148,.016),rot(-.76,.03,0),'press',press);
         const clear=sin(PI*press);
         arm.y+=.073*clear;arm.z-=.062*clear;
       }
       if(id===4){
         const show=span(81.35,82.2,83.67,84.42);
         go(new V(.281,.334,.402),rot(-1.78,.14,0),'point',show);
       }
     }
     // Exchange acknowledgements are deliberately staggered.
     if(id===3&&s<0)go(new V(-.19,.142,.239),rot(-1.74,.45,.4),'cup',span(94.18,94.76,95.36,96));
     if(id===4&&s>0)go(new V(.343,.129,.313),rot(-1.32,.37,.6),'cup',span(85.19,85.7,86.5,87.16));
     if(id===4&&s<0)go(new V(-.115,.186,.257),rot(-1.61,.83,.52),'cup',span(97.52,98.36,99.42,100.34));
     if(id===3&&s>0)wave(span(99.43,100.11,100.83,101.43),100);
     moveHand(a,s,arm,palm,shape,weight);
   }
 }
 function update(t,speaker,speech){
   const span=(a,b,c,d)=>ease(a,b,t)-ease(c,d,t);
   const shine=span(11.75,12.21,12.42,13.11);
   wand.visible=shine>0;wand.position.set(4.8,0,-.72);
   halo.material.opacity=.89*peak(t,12.3,.104);
   if(wand.visible)sparks.forEach((o,i)=>{
     const a=2.2*t+.35*i,u=(i*.241+(t-11.75)*.82)%1;
     o.position.set(.607*cos(a),.10+1.59*u,.61*sin(a));
     o.scale.setScalar(shine*sin(PI*u)*(.91+.26*sin(18*t+i)));o.rotation.z=.38*sin(a*2);
   });
   casual.root.visible=t<12.3;badge.visible=false;tablet.visible=false;clerkPad.visible=false;
   for(let id=0;id<6;id++){
     const suited=id>0||!casual.root.visible;
     const alive=P.present(id,t);
     people[id].root.visible=alive&&suited;shadows[id].visible=alive;
     if(!alive)continue;
     const a=suited?people[id]:casual,o=a.root,p=P.at(id,t),line=speaker===id?speech:null;
     const blow=id===0?span(21,21.54,24.74,25.25):0;
     const hop=id===0?span(64,64.23,64.23,64.58)*.094:0;
     const wave=1-ease(.43,1.29,t);
     a.pose(t,!suited&&wave?'wave':'idle',suited?1:wave,line,true);
     shadows[id].position.set(p.x,.012,p.z);
     o.position.set(p.x,hop+.003,p.z);o.rotation.y=p.yaw;
     const step=gait(a,p,t,id,suited);
     if(!suited){
       casualArms(t,step);
       o.rotation.z=0;
     }else{
       const {waist,ears}=a.rig;
       if(id===0){
         waist.rotation.x+=.059*span(12.3,12.58,13.47,13.95);
         waist.rotation.z+=.039*sin(t*8)*blow-.078*span(64,64.25,64.55,65.24);
         const chuckle=span(13.55,13.84,14.62,15.01),cheer=span(100.50,100.83,101.45,101.98);
         waist.rotation.x+=.038*sin(15*t-.65)*chuckle-.038*cheer;
         for(const {base,s} of ears)base.rotation.z+=s*(.092*sin(t*13+s)*blow+.12*span(64,64.17,64.5,65.11)
           +.083*cos(t*12+s*.42)*(chuckle+cheer)-.081*peak(t,41.08,.29));
       }
       if(id===3||id===4)waist.rotation.x+=.032*(id===3?span(68.97,69.54,70.41,70.95):span(76.12,76.8,79.34,79.84));
       suitedArms(a,id,t,step,blow);
     }
     expression(a,id,t,line,suited,step.stride,blow);
   }
 }
 return {update,people,casual,badge,tablet,clerkPad};
};
})(window);
