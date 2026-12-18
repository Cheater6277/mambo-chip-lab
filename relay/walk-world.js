(function(scope){
'use strict';
scope.makeWalkWorld=function(canvas){
 const T=THREE,P=WalkPlan,scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.035,52);
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 const kit=makeWalkKit(scene),{ease}=kit;
 scene.background=new T.Color(0xc0ddf8);scene.fog=new T.FogExp2(0xd1e6fb,.042);
 const sky=new T.HemisphereLight(0xf8faff,0xc6d9ff,1.92),sun=new T.DirectionalLight(0xfff4e7,1.67),rim=new T.DirectionalLight(0xe7f9ff,.79);
 sun.position.set(3,6,4);rim.position.set(-3,4,-3);scene.add(sky,sun,rim);
 const entry=makeWalkEntry(kit),line=makeWalkLine(kit),cast=makeWalkCast(kit);
 const eye=new T.Vector3(),look=new T.Vector3(),vec=new T.Vector3();
 let width=0,height=0,pan=0,tilt=0,zoom=1,lastShot;
 function resize(){
   const w=canvas.clientWidth,h=canvas.clientHeight;
   if(!w||!h||w===width&&h===height)return;
   width=w;height=h;camera.aspect=w/h;
   renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5,Math.sqrt(2130000/(w*h))));
   renderer.setSize(w,h,false);
 }
 function project(x,y,z){
   vec.set(x,y,z).project(camera);
   return [(vec.x+1)*width/2,(1-vec.y)*height/2,vec.z>0&&vec.z<1];
 }
 // Cut on contact or a change of speaker. Between cuts the camera travels
 // with the actor, trolley or moving box, not with an overhead map pivot.
 function direct(t){
   const {x,z}=P.at(0,t),car=P.agv(t),X=car-.43,slide=ease(34.5,37.7,t),shift=ease(50,54.6,t);
   const tech=P.at(3,t),ee=P.at(4,t),pe=P.at(5,t);
   let shot=0,fov=48;
   function aim(i,a,b,c,d,e,f,l=48){shot=i;eye.set(a,b,c);look.set(d,e,f);fov=l}
   if(t<2.14){
     // Leave room for the title at left, or underneath her on narrow screens.
     const k=ease(.21,2.62,t),phone=1-ease(.85,1.45,camera.aspect);
     // Pan ahead of her first steps, leaving the floor visible under the boots.
     aim(1,-.55+1.45*k,1.31-.12*k,2.95-.14*k,
       x-.46+.84*k+.52*phone*(1-k),.685-.18*phone*(1-k),-.25,46);
   }else if(t<3.61){
     const k=ease(2.14,3.7,t);
     aim(2,2.76-.31*k,1.43+.14*k,-.18-.29*k,x+.08,.73+.16*k,-.71-.165*k,49);
   }else if(t<4.86){
     // Same side of the gate. Track the hand across the near rim so both
     // the printed pass and its green confirmation remain above subtitles.
     const k=ease(3.61,4.13,t)-ease(4.57,4.97,t);
     aim(3,1.39-.055*k,1.24+.02*k,-.392-.041*k,.555,.762+.028*k,-.421-.046*k,37);
   }else if(t<6.34){
     const k=ease(4.86,6.34,t);
     aim(4,x+2.27-.43*k,1.57-.17*k,.095+.64*k,.39,.877,-.935-.185*k,49);
   }else if(t<8.32){
     // Stay inside the clear lane until her trailing foot passes the pedestal.
     const k=ease(7.05,8.32,t);
     aim(4.5,x+2.68-1.7*k,1.55-.33*k,.15+1.87*k,x-.53+.56*k,.94-.02*k,-.96-.31*k,47);
   }
   else if(t<11.8){
     // Follow her hands to the hanger without aligning the guard's raised
     // arm with the rail in the sightline behind the locker.
     const k=ease(8.32,10.66,t);
     aim(5,x+.98+.9*k,1.22+.03*k,2.02-2.89*k,x+.03+.05*k,.92+.08*k,-1.27-.2*k,47);
   }else if(t<15.24)aim(6,5.45-.53*ease(11.8,15,t),1.01,2.05,4.8,.85,-.68,46);
   else if(t<19.92)aim(7,x-2.14,1.29,1.06-.29*ease(16,19,t),x+.46,.89,0,51);
   else if(t<25.61)aim(8,8.54+.88*ease(20,25.5,t),1.37,2.79,8.81,1,0,51);
   else if(t<27.65)aim(9,x-1.49-.53*ease(26.6,27.65,t),1.29,z+1,x+.64,.96,z,53);
   // Reverse as she calls the warehouse. A trailing camera would be
   // trapped inside the airlock as the exit door closes behind her.
   else if(t<30.31)aim(9.5,14.42,1.43,2.62,12.22,1.08,-.23,51);
   else if(t<32.35)aim(10,15.34,1.72,5.27,14.87,1.24,-.22,44);
   else if(t<34.4)aim(10.5,16.28,1.39,1.42,16.99,1.03,-1.33,47);
   else if(t<38.1)aim(11,14.97,1.91,1.01,14,.9,-1.32+1.15*slide,44);
   else if(t<40.33)aim(11.5,16.04,1.48,4.95,15.19,.91,.15,45);
   else if(t<46.92)aim(12,car+2.95,1.29+.66*ease(38,47,t),3.7,car-.04,.8,.48,41);
   else if(t<50)aim(13,21.11,2.18,4.2,23.51,1.05,-.14,45);
   else if(t<55)aim(14,21.68,1.94,1.24,X,.9,-.21-1.1*shift,44);
   else if(t<60)aim(15,24.87,1.78,1.35,23.63,.89,-1.29+1.14*ease(55.2,59.55,t),43);
   else if(t<64)aim(16,21.94,1.78,4.51,24.78,1.08,-.28,44);
   else if(t<65.13)aim(170,25.81,1.08,.26+.74*ease(64,65.13,t),24.33,1.03,1.7,47);
   else if(t<66.23)aim(17,26.72,1.29,3.16,24.64,1.17,.86,46);
   else if(t<69)aim(18,tech.x-2.5,1.29,3.01,tech.x-.44,.93,tech.z-.13,44);
   else if(t<71)aim(19,24.5,.935,-.47-.16*ease(69,70.68,t),26.06,.867,-.446,45);
   else if(t<74.1)aim(20,24.92,1.25,3.49,26.6,.96,.59,40);
   else if(t<76.49)aim(21,ee.x-2.37,1.36,3.52,ee.x-.52,.94,ee.z-.23,42);
   else if(t<78.39)aim(220,26.04,1.251,-.043,26.04,1.251,-.757,57);
   else if(t<79.85)aim(22,24.26,.98,-.55-.102*ease(78.39,79.68,t),26.07,.862,-.31,42);
   else if(t<84.94)aim(23,24.52+.51*ease(80.17,85,t),1.419,-.292,24.91,1.114+.18*(1-ease(79.91,80.63,t)),-1.26,40);
   else if(t<87.22)aim(24,24.57,1.21,2.98,25.77,.97,.3,42);
   else if(t<89.44){
     const k=ease(87.96,89.44,t);
     aim(25,pe.x+1.56-.38*k,1.11,-.26-.124*k,pe.x-.06,.952,pe.z+.13,56);
   }
   else if(t<92.25)aim(26,25.49,1.187,-.01-.158*ease(89.6,91.7,t),24.64,1.04,-.54,61);
   else if(t<96.8)aim(27,25.36,1.39,3.09,25.1,.89,.07,43);
   else if(camera.aspect<.95)aim(28,25.65,1.75,5.8,25.65,.94,1.59,52);
   else aim(28,25.58,1.35,5.74-.22*ease(97,102,t),25.52,.98,1.76,45);
   if(shot!==lastShot){pan=tilt=0;zoom=1;lastShot=shot}
   eye.sub(look).applyAxisAngle(camera.up,pan).multiplyScalar(zoom);
   eye.y+=tilt;eye.add(look);eye.y=Math.min(3.23,Math.max(.24,eye.y));
   // Keep the end shot on the aisle side of the opposite bank of tools.
   if(shot===28)eye.z=Math.min(5.8,eye.z);
   camera.position.copy(eye);camera.lookAt(look);
   camera.fov=Math.min(86,fov*Math.max(1,Math.pow(1.52/camera.aspect,.58)));
   camera.updateProjectionMatrix();camera.updateMatrixWorld();
 }
 function render(t,speaker,speech){
   resize();direct(t);entry(t,camera);line(t,camera);cast.update(t,speaker,speech);
   // First-person insert from the EE's eye line, looking at the vacuum graph.
   if(lastShot===220)cast.people[4].root.visible=false;
   renderer.render(scene,camera);
 }
 return {render,project,orbit(dx,dy){
   pan=Math.min(.93,Math.max(-.93,pan+dx/width*2.7));
   tilt=Math.max(-.73,Math.min(.91,tilt+dy/height*2.25));
 },scale(d){zoom=Math.min(1.2,Math.max(.7,zoom+d))},reset(){pan=tilt=0;zoom=1}};
};
})(window);
