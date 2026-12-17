(function(scope){
'use strict';
scope.makeWalkCast=function(kit){
 const {root,T,box,cyl,group,sign,ease}=kit,P=WalkPlan,V=T.Vector3;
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
 for(let k=0;k<18;k++){
   const o=group(wand);sparks.push(o);
   for(const a of [-1,1])box(o,0,0,0,.017,.129,.017,new T.MeshBasicMaterial({color:k%3?0xffcf45:0xffffff})).rotation.z=a*PI/4;
 }
 const tablet=group(root);
 box(tablet,0,0,0,.41,.255,.038,0x172d52,.012);
 box(tablet,0,0,.021,.385,.226,.008,0xd8f5ff);
 for(let n=0;n<4;n++){
   box(tablet,0,.041-.04*n,.028,.223+n*.018,.017,.008,0x56a7e2);
   box(tablet,-.15,.043-.04*n,.028,.018,.018,.008,0x12bd97);
 }
 sign(tablet,'DB-02    OK',0,.083,.029,.34,.045,0x1c688a);
 const v=new V(),down=new V(0,-1,0);
 function reach(cast,s,world,w){
   if(w<=0)return;
   const {waist,arms}=cast.rig,{shoulder,elbow,hand}=arms.find(a=>a.s===s);
   const pt=waist.worldToLocal(world.clone()).sub(shoulder.position);
   const len=pt.length(),d=Math.min(.535,len);pt.normalize();
   const bend=new V(.66*s,-1,.02);bend.addScaledVector(pt,-bend.dot(pt)).normalize();
   let l=Math.max(.213,d*.505);
   const upper=pt.clone().multiplyScalar(d/2).addScaledVector(bend,Math.sqrt(Math.max(0,l*l-d*d/4)));
   const lower=pt.multiplyScalar(d).sub(upper);
   const a=new T.Quaternion().setFromUnitVectors(down,upper.normalize());
   const b=new T.Quaternion().setFromUnitVectors(down,lower.normalize());
   shoulder.quaternion.slerp(a,w);elbow.quaternion.slerp(a.invert().multiply(b),w);
   elbow.position.y=-.2-(l-.2)*w;hand.position.y=-.224-(l-.224)*w;
   hand.rotation.x*=1-w;
 }
 function update(t,speaker,speech){
   const span=(a,b,c,d)=>ease(a,b,t)-ease(c,d,t);
   const shine=span(11.75,12.21,12.42,13.11);
   wand.visible=shine>0;wand.position.set(4.8,0,-.72);
   if(wand.visible)sparks.forEach((o,i)=>{
     const a=2.2*t+.35*i;o.position.set(.54*cos(a),.08+((i*.381+(t-11.75)*1.37)%1.58),.54*sin(a));o.scale.setScalar(shine*(1+.26*sin(18*t+i)));o.rotation.y=a;
   });
   casual.root.visible=t<12.3;badge.visible=t>1.85&&t<5.32;tablet.visible=t>=89.15&&t<98;
   for(let id=0;id<6;id++){
     const suited=id>0||!casual.root.visible;
     const alive=[true,t<11.8,t>24&&t<53,t>62,t>69,t>80][id];
     people[id].root.visible=alive&&suited;shadows[id].visible=alive;
     if(!alive)continue;
     const a=suited?people[id]:casual,o=a.root,p=P.at(id,t),line=speaker===id?speech:null;
     const cycle=p.distance*2*PI/.76,walk=p.walk,bob=.021*Math.sin(cycle)**2*walk;
     const blow=id===0?span(21,21.54,24.74,25.25):0;
     const hop=id===0?span(64,64.22,64.22,64.52)*.136:0;
     const gesture=id===0?(t<1.5?'wave':t>10&&t<14.16?'work':blow||t>=64&&t<66?'oops':t>98?'wave':'idle'):
       id===1?'wave':id===2?(t<38?'work':'wave'):id===3&&t<68?'oops':id===4&&t<85||id===5&&t>89&&t<98?'work':line?'give':'idle';
     a.pose(t,gesture,id===1?.67:1,line,true);
     shadows[id].position.set(p.x,.012,p.z);
     o.position.set(p.x,bob+hop+.007,p.z);o.rotation.y=p.yaw;
     const head=suited?a.rig.head:a.head;
     const legs=suited?a.rig.legs:a.outfit.legs;
     const concern=id===0&&t>=64&&t<85||id===3&&t<73;
     const blink=(t+1.33+id*.53)%3.6<.12;
     let face=blink?'blink':concern?(t<64.8?'oops':'worried'):blow?'squeeze':t>94.3+id*.15&&(sin(t*2.1+id*1.6)>.16||t<96&&id===5)?'cheer':line?'small':id>=3&&t>70?'firm':'idle';
     if(!id&&t<.68)face='small';
     if(!id&&t>12.6&&t<14.1)face='wink';
     if(!id&&t>101)face='smug';
     if(t>98&&id>0)head.rotation.z+=.047*sin(4*t+id);
     const glance=suited?(id===0?(t<21?.18:t<25?0:t<38?-.23:t<64?.24:t<97?.41:0):id===5?-.26:.08):t<.7?0:t<2?-.3:.14;
     // A startled shout has a round mouth. Save the broad smile for release.
     const mouth=line?.mouth==='open'&&(concern||face==='firm')?'vowel':line?.mouth;
     a.expression?.(face+(mouth?'/'+mouth:''),glance,0);
     head.rotation.y+=glance*.57;
     if(!id&&t<1.2)head.rotation.z+=.08*(1-ease(.54,1.2,t));
     head.rotation.x+=walk*.026*sin(cycle)+.05*(line?sin(t*9):0)+(id===0&&t>2.6&&t<4.65?.24:0);
     head.rotation.z+=blow*.12*sin(t*13);
     for(const {s,hip,ankle} of legs){
       hip.rotation.x+=s*.61*sin(cycle)*walk;
       if(ankle)ankle.rotation.x-=.22*walk*Math.max(0,s*cos(cycle));
     }
     if(!suited){
       const {outfit}=a;
       for(const arm of outfit.arms)arm.side.rotation.x=-arm.s*.44*sin(cycle)*walk;
       const tap=span(2.58,4.14,4.51,5.24);
       if(badge.visible){
         const hand=outfit.arms[1].hand;
         outfit.reach(1,outfit.root.worldToLocal(v.set(.57,.992,-.475)),tap);
         hand.getWorldPosition(badge.position);
         badge.position.add(new V(.049,.037,-.085));
         badge.rotation.set(.4*(1-tap),.21*(1-tap),0);
       }
       for(const s of [-1,1])outfit.reach(s,outfit.root.worldToLocal(v.set(4.8-.22*s,.91,-1.51)),span(9.92,10.68,11.38,11.95));
     }else{
       for(const {s,shoulder,hand} of a.rig.arms){
         hand.position.y=-.224;
         shoulder.rotation.x-=s*.51*sin(cycle)*walk;
         shoulder.rotation.z+=s*blow*(.68+.06*sin(t*23));
       }
       if(!id){
         const zip=span(12.31,12.59,13.44,13.88);
         if(zip)reach(a,1,o.localToWorld(v.set(.05,.45+.31*ease(12.59,13.4,t),.235)),zip);
         if(t>28&&t<32)a.rig.arms[0].shoulder.rotation.x-=1.33*span(28,28.4,31,31.9);
       }
       if(id===3||id===4){
         const press=id===3?span(69,69.64,70.36,70.66):span(76.4,76.94,79.29,79.91);
         reach(a,1,v.set(26.04,.83,-.552),press);
         if(id===4){
           a.rig.head.rotation.y+=.25*span(77,78,79.8,80.5);
           reach(a,1,v.set(25.19,.83,-.355),span(81.5,82.1,83.71,84.6));
         }
       }
       if(id===5&&tablet.visible){
         tablet.position.copy(o.localToWorld(v.set(.02,.70,.38)));
         tablet.rotation.set(-1.06,p.yaw+PI,0,'YXZ');
         for(const s of [-1,1])reach(a,s,o.localToWorld(v.set(.19*s,.68+(s>0?.064*Math.sin(9*t):0),.35)),.97);
         head.rotation.x+=.29*span(91.5,92.4,94.4,95.1);
       }
     }
   }
 }
 return {update,people,casual,badge};
};
})(window);
