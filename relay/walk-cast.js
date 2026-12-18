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
   cast.root.scale.setScalar([.82,.86,.81,.795,.865,.83][id]);
   people.push(cast);
   const disc=new T.Mesh(new T.PlaneGeometry(1.23,.86),shade);
   root.add(disc);disc.rotation.x=-PI/2;shadows.push(disc);
 }
 const badge=group(root);
 box(badge,0,0,0,.153,.009,.099,0xfafcff,.004);
 box(badge,-.055,.005,0,.031,.003,.096,0x4c56dc);
 sign(badge,'0518',.019,.007,.001,.092,.051,'#e5eeff','#14346e').rotation.x=-PI/2;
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
 // Distance is integrated once so seeking and reverse scrubbing keep the same
 // foot on the ground. Include the arc swept by the feet during the air shower.
 const hz=60,arc=people.map((_,id)=>{
   const data=new Float32Array(Math.ceil(P.duration*hz)+2);
   let prev=P.at(id,0);
   for(let i=1;i<data.length;i++){
     const b=P.at(id,i/hz),dy=b.yaw-prev.yaw;
     data[i]=data[i-1]+Math.hypot(b.x-prev.x,b.z-prev.z,.112*Math.atan2(sin(dy),cos(dy)));
     prev=b;
   }
   return data;
 });
 const down=new V(0,-1,0),vec=new V(),q=new T.Quaternion(),euler=new T.Euler();
 const mix=(a,b,u)=>a+(b-a)*u;
 const saturate=x=>Math.max(0,Math.min(1,x));
 const rot=(x,y,z)=>new T.Quaternion().setFromEuler(euler.set(x,y,z,'YXZ'));
 const active=(t,a,b,c,d)=>ease(a,b,t)*(1-ease(c,d,t));
 const peak=(t,a,width)=>Math.exp(-(((a-t)/width)**2));
 function gait(a,p,t,id,suit){
   const h=t*hz,j=Math.floor(h),data=arc[id];
   const distance=mix(data[j],data[j+1],h-j);
   const speed=(data[Math.min(data.length-1,j+9)]-data[Math.max(0,j-9)])/.30;
   const amount=ease(.02,.59,speed),cycle=distance/(id>=3?.71:.63);
   const stride=cos(2*PI*cycle)*amount,shift=sin(2*PI*cycle)*amount;
   const legs=suit?a.rig.legs:a.outfit.legs;
   const before=P.at(id,Math.max(0,t-.13)),after=P.at(id,Math.min(P.duration,t+.13));
   const dx=after.x-before.x,dz=after.z-before.z;
   const dir=saturate((dx*sin(p.yaw)+dz*cos(p.yaw))/(Math.hypot(dx,dz)||1));
   const turn=ease(.12,.44,Math.abs(sin(after.yaw-before.yaw)));
   const u=vec;
   if(suit){
     const {body,waist}=a.rig;
     body.position.y=-.033*stride*stride+.003*amount;
     body.position.x=.013*shift;
     waist.rotation.y+=.117*stride;waist.rotation.z+=.037*shift;
     waist.rotation.x+=amount*.041;
   }
   for(const {hip,s,ankle,trouser} of legs){
     const step=(cycle+(s>0?.5:0))%1;
     const lift=Math.max(0,-sin(step*PI*2))*amount;
     const advance=(step<=.5?1-step*4:2*ease(.5,1,step)-1)*amount;
     const forward=advance*mix(.056,id>=3?.181:.16,dir)*(1-.65*turn);
     if(ankle){
       const angle=lift*.18*sin((step-.5)*PI*4);
       const y=.12+.064*lift+Math.max(.182*angle,-.115*angle);
       u.set(.006*s*lift,y-hip.position.y-a.rig.body.position.y,forward);
       const d=u.length(),k=d/.268;
       hip.quaternion.setFromUnitVectors(down,u.normalize());
       ankle.position.y=-d;
       ankle.quaternion.copy(hip.quaternion).invert().multiply(q.setFromEuler(euler.set(angle,.077*s,0,'YXZ')));
       trouser.position.y=-.117*k;trouser.scale.y=.208*k;
     }else{
       const theta=-forward*2.66;
       hip.rotation.x=theta;
       // The little boots have an integral heel. Correct for the offset toe.
       hip.position.y=117*cos(theta)+10*sin(theta)+19*lift+Math.abs(sin(theta))*15.6;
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
     yaw=-.32*span(.71,1.27,1.64,2.27)+.27*card+.27*span(5.07,5.55,6.21,7.13)
       +.28*look+.23*span(38.2,39.12,45.22,46.2)-.28*span(46.7,48.27,49.47,50.94)
       +.18*span(55,56,60.1,61.3)-.36*span(65.26,66,67,68)+.16*watch;
     pitch=.125*card+.122*span(9.71,10.47,11.55,12.32)+.174*zip+.091*span(27.5,28.15,29.65,30.03)+.057*span(34,35.1,37.74,39.35)-.082*startle;
     roll=.063*span(-1,-.8,.45,1.2)+.058*span(13.77,14.12,14.4,14.92)+air*.066*sin(9*t)-startle*.096;
     nod=.104*peak(t,5.22,.17)+.084*peak(t,13.82,.21)+.116*peak(t,98.39,.18)+.066*peak(t,98.87,.19);
     if(startle>.35)face='oops';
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
   const tap=span(2.51,4.12,4.52,5.25);
   const showing=span(1.48,1.94,5.34,5.77);
   for(const {s,side} of outfit.arms){
     side.rotation.x=-s*.322*step.stride*(1-lift)*(s>0?1-showing:1-hi);
     if(s>0||hi<=0)outfit.gesture(s,'rest',1);
     if(lift){
       const world=new V(.232*s,-.028,-.129).applyAxisAngle(outfit.root.up,gown.yaw);
       world.add(new V(gown.x,gown.y,gown.z));
       outfit.reach(s,outfit.root.worldToLocal(world),lift);
     }
   }
   badge.visible=showing>0;
   if(badge.visible){
     outfit.presentCard(new V(.59,.872,-.514),tap,showing);
     outfit.cardSocket.getWorldPosition(badge.position);
     outfit.cardSocket.getWorldQuaternion(badge.quaternion);
     badge.scale.setScalar(.001+.999*showing);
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
     const arm=new V(s*(.341+.014*step.amount+.007*sin(2*t+id)), -.056+.056*Math.abs(swing),.092-.132*swing);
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
       if(s>0)wave(span(98.22,98.93,100.59,101.5),98.9);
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
         for(const {base,s} of ears)base.rotation.z+=s*(.092*sin(t*13+s)*blow+.12*span(64,64.17,64.5,65.11));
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
