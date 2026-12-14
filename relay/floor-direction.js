(function(scope){
  const clamp=t=>Math.min(1,Math.max(0,t));
  const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
  const mix=(a,b,k)=>a+(b-a)*k;
  const {PI,sin,cos}=Math;
  // A two-part aisle path clears the projecting keyboard before turning
  // towards the window. Index by arc length so the running cadence is even.
  function aisle(desk,endX,endZ){
    const points=[];
    let length=0;
    const segment=(a,b,c,d)=>{
      for(let i=points.length?1:0;i<=64;i++){
        const t=i/64,v=1-t;
        const at=j=>v*v*v*a[j]+3*v*v*t*b[j]+3*v*t*t*c[j]+t*t*t*d[j];
        const x=at(0),z=at(1),p=points[points.length-1];
        if(p)length+=Math.hypot(x-p.x,z-p.z);
        points.push({x,z,length});
      }
    };
    const corner=[-9.35,10.8];
    segment([desk.x,desk.z],[desk.x-.18,10.35],[-11.79,10.8],corner);
    segment(corner,[-9.35+(endX+9.35)*.48,10.8],[endX-1.28,endZ+1.84],[endX,endZ]);
    return u=>{
      const d=clamp(u)*length;
      let lo=0,hi=points.length-1;
      while(hi-lo>1){const i=(lo+hi)>>1;if(points[i].length<d)lo=i;else hi=i}
      const a=points[lo],b=points[hi],k=clamp((d-a.length)/(b.length-a.length));
      return {x:mix(a.x,b.x,k),z:mix(a.z,b.z,k),yaw:Math.atan2(b.x-a.x,b.z-a.z)};
    };
  }
  // Coordinates in the enclosure system, +Z toward the aisle.
  scope.makeStationCrew=function(parent,station,kit){
    const T=scope.THREE;
    const shadow=scope.makeFloorSet(parent,kit);
    const actor=scope.makeFloorActor(parent,station);
    const scale=4.93,base=-5.24,{x:deskX,z:deskZ,yaw:deskYaw}=station.desk;
    const endZ=station.glass.z+3.08,paths=new Map();
    const pivot=actor.root;
    pivot.scale.setScalar(scale);
    let prevMode='',source=[],blendAt=0,previous=-10,last=-1000,turn=0;
    const left=new T.Vector3(),right=new T.Vector3(),look=new T.Vector3();
    const pressed=new T.Vector3(),rail=new T.Vector3(),other=new T.Vector3();
    const anchor=new T.Vector3(),target=new T.Vector3();
    function update(frame,state,now){
      const {action,detail,speech,motion:m,waiting,press=0,watch=0}=state;
      const route=detail.route,onGlass=route?.kind==='glass',side=route?.side||1;
      const elapsed=now*.001;
      let x=deskX,z=deskZ,yaw=deskYaw,speed=0,stride=0,phase=detail.progress;
      let mode=action==='cheer'?'cheer':waiting||action==='ready'?'idle':'operate';
      let reach=0,retreat=0;
      const dt=Math.min(120,Math.max(0,now-last)),jump=now-last>500||Math.abs(previous-frame.s)>.46;
      if(m){
        mode=m.mode;phase=m.phase;speed=m.speed;stride=m.stride;
        if(onGlass){
          const endX=route.x;
          if(!paths.has(endX))paths.set(endX,aisle(station.desk,endX,endZ));
          const pos=paths.get(endX)(m.distance);
          x=pos.x;z=pos.z;
          const glassYaw=side>0?2.53:2*PI-2.53;
          if(m.returning){
            yaw=mix(glassYaw,pos.yaw+PI,ease((m.elapsed-.17)/(m.start+.045)));
            yaw=mix(yaw,deskYaw,ease((m.atSite+.23)/.5));
            reach=mode==='recover'?1-ease(m.elapsed/.31):ease((m.atSite+.07)/.37);
          }else{
            const stepBack=1.12*sin(PI*clamp(m.elapsed/(m.start+.32)));
            x-=stepBack;z+=.41*stepBack;
            yaw=mix(deskYaw,pos.yaw,ease(m.elapsed/(m.start+.09)));
            yaw=mix(yaw,glassYaw,ease((m.atSite+.38)/.5));
            reach=ease(m.atSite/.41);
          }
          rail.set(endX+.03*side,-.71,station.glass.z);
          other.set(endX+2.59*side,-.062,station.glass.z);
        }else{
          const recoil=sin(PI*clamp(m.elapsed/m.start));
          retreat=m.returning?1-ease(m.elapsed/m.start):ease(m.elapsed/m.start);
          const recoilStep=m.returning?0:.89*recoil;
          x-=.86*retreat+recoilStep;z+=.29*retreat+.36*recoilStep;
          yaw=deskYaw-(m.returning?.25:.79)*recoil;
          reach=m.returning?ease(m.atSite/.3):ease(m.atSite/.26);
        }
        turn=0;
      }else{
        const greet=mode==='idle'||mode==='cheer';
        const happy=action==='smug'||action==='wink';
        const face=greet?1:happy?.89:0;
        turn=jump?face:mix(turn,face,1-Math.exp(-dt/88));
        if(press>0||state.adjust>0)turn=0;
        x-=1.15*turn;z+=.44*turn;
        yaw=mix(deskYaw,.29,turn);
        if(mode==='operate')reach=1-ease(turn/.46);
      }
      pivot.position.set(x,base,z);pivot.rotation.y=yaw;
      // Convert each target from the real control pedestal into the rig's own space.
      function local(out,point){
        const dx=point.x-x,dz=point.z-z;
        return out.set((dx*cos(yaw)-dz*sin(yaw))/scale,(point.y-base)/scale,(dx*sin(yaw)+dz*cos(yaw))/scale);
      }
      pressed.copy(station.key).addScaledVector(station.axis,-press*station.stroke);
      const atGlass=onGlass&&(mode==='look'||mode==='recover');
      local(left,atGlass?(side<0?rail:other):pressed);
      local(right,atGlass?(side>0?rail:other):station.dial);
      // Look at the selected mark or live overlay on the physical monitor,
      // then at the head and the end effector as the machine moves.
      const pixel=detail.screenPoint;
      target.copy(station.screen);
      if(pixel){
        target.addScaledVector(station.screenX,(pixel[0]-320)*5.39/640);
        target.addScaledVector(station.screenY,(184-pixel[1])*3.09925/368);
      }
      if(!m){
        target.lerp(station.dial,(state.preAdjust||0)*.83);
        target.lerp(pressed,(state.prePress||0)*.95);
      }
      target.lerp(detail.focus,atGlass?1:watch);
      local(look,target);
      const key=mode+'-'+(mode==='operate'?action:'');
      if(jump)source=[];
      else if(key!==prevMode){
        source=[];blendAt=now;
        actor.crew.root.traverseVisible(o=>{
          if(o.children.length||o.isGroup)source.push([o,o.position.clone(),o.quaternion.clone(),o.scale.clone()]);
        });
      }
      const lift=actor.pose(elapsed,{mode,phase,action,detail,speech,speed,stride,reach,left,right,look,elapsed:m?.elapsed,
        returning:!!m?.returning,atSite:m?.atSite,stationKind:route?.kind,side,watch,turn:state.turn,press,retreat,
        adjust:state.adjust,preAdjust:state.preAdjust,prePress:state.prePress});
      const back=!m&&(press>0||state.adjust>0)?0:1-ease((now-blendAt)/(mode==='run'?104:158));
      if(back>0)for(const [o,p,q,s] of source){o.position.lerp(p,back);o.quaternion.slerp(q,back);o.scale.lerp(s,back)}
      else if(source.length)source=[];
      if(!m&&(mode==='operate'||mode==='cheer'))actor.finishTurn(turn);
      last=now;prevMode=key;previous=frame.s;
      shadow(x,z,Math.max(0,lift||0)*scale,!!frame.alarm,now);
      anchor.set(x,base+scale*2.04+(lift||0)*scale,z);
    }
    return {update,anchor,actor};
  };
})(globalThis);
