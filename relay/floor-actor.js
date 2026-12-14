/* Local pose controller for the operator on the machine floor.
   The station owns the route and the root transform. Targets are expressed
   in unscaled actor space: feet at y=0, forward +Z, left −X, right +X. */
(function(scope){
  'use strict';
  const {sin,cos,min,max,abs,PI,hypot,atan2}=Math,TAU=2*PI;
  const clamp=(q,a=0,b=1)=>min(b,max(a,q||0));
  const mix=(a,b,q)=>a+(b-a)*q;
  function ease(a,b,p){const u=clamp((p-a)/(b-a));return u*u*(3-2*u)}
  // Notice, check, report. The hand motion illustrates the observed symptom,
  // never an attempted repair on a moving bonder. Mirror at the left window.
  //                 onset       inspection   report    gesture     hop   tilt   cycle
  const cues={
    cal:          ['puzzled',   'search',    'puzzled','grid',      .00, .24, 4.30],
    pitch:        ['glance',    'puzzled',   'firm',   'span',      .00,-.18, 4.72],
    force:        ['squeeze',   'firm',      'worried','level',     .34,-.09, 3.84],
    touch:        ['worried',   'puzzled',   'worried','bend',      .00, .19, 4.52],
    optic:        ['squeeze',   'search',    'dazzled','shade',     .43,-.18, 3.71],
    vision:       ['search',    'search',    'puzzled','scan',      .00, .27, 4.15],
    glue:         ['puff',      'search',    'puff',   'pinch',     .00,-.17, 3.95],
    offset:       ['puzzled',   'glance',    'firm',   'shift',     .00, .12, 4.10],
    tip:          ['firm',      'puzzled',   'firm',   'no',        .00,-.08, 3.62],
    pin:          ['oops',      'worried',   'puzzled','lift',      .72, .09, 4.27],
    gel:          ['puff',      'puzzled',   'puff',   'pull',      .00, .21, 4.50],
    valve:        ['firm',      'firm',      'puff',   'stop',      .00, .05, 3.82],
    vac:          ['oops',      'search',    'worried','listen',   1.00,-.22, 4.46],
    flow:         ['worried',   'puff',      'puzzled','rise',      .00, .14, 5.00]
  };
  function incident(d){
    const key=d.incident||d.problem;
    return cues[key]||cues[key==='probe'?d.probe==='optic'?'optic':'touch':
      key==='release'?d.source==='gel'?'gel':'pin':'vac'];
  }
  function makeFloorActor(parent,station){
    const T=scope.THREE,root=new T.Group();
    root.name='Xiaoxin • die bonder operator';
    parent.add(root);
    const crew=scope.makeCrew(root,scope.dutyIndex??5,true);
    const {body,waist,head,arms,legs,ears,tail}=crew.rig;
    const V=(...v)=>new T.Vector3(...v),Q=()=>new T.Quaternion();
    const down=V(0,-1,0),armAxis=V(),pole=V(),elbowDirection=V(),finger=V(),goal=V();
    const chest=new T.Matrix4(),local=new T.Matrix4(),palm=Q(),localTurn=Q(),upper=Q(),lower=Q(),roll=new T.Euler();
    const dialAxis=V(0,1,0),twist=Q(),upAxis=V(0,1,0);
    const footMatrix=new T.Matrix4(),solePoint=V();
    const wrist=V(),hoodCenter=V();
    let lookingSince=null,celebrating=false;
    const hood=head.getObjectByName('Xiaoxin • clean hood'),hoodPath=[],hoodMatrix=new T.Matrix4();
    for(let node=hood;node&&node!==waist;node=node.parent)hoodPath.unshift(node);
    const usable=v=>v&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&Number.isFinite(v.z);
    // Snapshots around route boundaries do not depend on previous samples.
    function reset(){
      body.position.set(0,0,0);waist.position.set(0,.388,0);head.position.set(0,.829,0);
      for(const {s,hip,ankle,trouser} of legs){
        hip.position.set(.13*s,.388,0);hip.rotation.y=0;
        ankle.position.set(0,-.268,0);
        trouser.position.set(0,-.117,0);trouser.scale.set(.115,.208,.108);
      }
      for(const {s,shoulder} of arms)shoulder.position.set(s*.22,.323,.037);
    }
    function face(name,speech,x=0,y=0){
      if(name)crew.expression?.(name+(speech?.mouth?'/'+speech.mouth:''),x,y);
    }
    function align(){
      body.updateMatrix();waist.updateMatrix();
      chest.multiplyMatrices(body.matrix,waist.matrix);
      local.copy(chest).invert();localTurn.setFromRotationMatrix(local);
    }
    // The goggles are the frontmost surface when she bends down or turns
    // toward the viewer. Test their actual vertices in local coordinates so
    // the animated head stays just clear of the glass.
    function clearVisor(cmd,windowYaw){
      if(!hood)return;
      if(!usable(cmd.left)&&!usable(cmd.right))return;
      const nx=sin(windowYaw||0),nz=cos(windowYaw||0);
      const glass=windowYaw&&usable(cmd.left)?cmd.left.x*nx+cmd.left.z*nz:
        max(.554,cmd.left?.z||0,cmd.right?.z||0);
      hoodMatrix.copy(chest);
      for(const node of hoodPath){node.updateMatrix();hoodMatrix.multiply(node.matrix)}
      const m=hoodMatrix.elements,dx=m[2]*nz+m[0]*nx,dy=m[6]*nz+m[4]*nx,
        dz=m[10]*nz+m[8]*nx,offset=m[14]*nz+m[12]*nx;
      let z=0;
      for(const part of hood.children){
        if(!part.isMesh)continue;
        const v=part.geometry.attributes.position.array;
        for(let k=0;k<v.length;k+=3)z=max(z,dx*v[k]+dy*v[k+1]+dz*v[k+2]+offset);
      }
      head.position.z-=clamp((z-glass+.016)/(chest.elements[10]*nz+chest.elements[8]*nx),0,.106);
    }
    // Two-link analytic solve. Use the actual tip of the index finger as
    // the contact point, accounting for its offset from the palm center.
    function reach(chain,point,weight,flat,dial,turn,press,signal,windowYaw=0){
      if(!usable(point)||weight<=0)return;
      const {s,shoulder,elbow,hand,digits,thumb}=chain;
      const pitch=flat?-2.34:-1.579-clamp((point.y-.665)*1.54,-.32,.39);
      const yaw=flat?windowYaw:clamp((point.x-.22*s)*1.48,-.46,.46);
      const tilt=flat?-.09*s:s*(.12+.14*press);
      palm.setFromEuler(signal?roll.set(signal.pitch,s*signal.yaw,s*signal.roll,'ZYX'):
        roll.set(pitch,yaw,tilt,flat?'YXZ':'ZYX'));
      if(dial){
        // Match the inclined dial's real axis. Let the knob roll under the
        // glove as the wrist reaches a comfortable pronation angle.
        if(station?.axis)dialAxis.copy(station.axis).applyAxisAngle(upAxis,-root.rotation.y);
        palm.setFromEuler(roll.set(-.53,-.46,-.4,'ZYX'));
        palm.premultiply(twist.setFromAxisAngle(dialAxis,turn*.38));
      }
      for(let i=0;i<digits.length;i++){
        const f=digits[i],curl=signal?signal.curl:flat?-.03:dial?-.69-.16*i:-.85-.11*i;
        const spread=flat?.16:signal?.open ? .11 : .048;
        f.rotation.set(mix(f.rotation.x,i?curl:signal?.index||0,weight),0,
          mix(f.rotation.z,i?s*(i-1.2)*spread:0,weight));
        f.scale.y=mix(f.scale.y,i?(flat?1.03:.93):signal?.open?1.04:1.22,weight);
      }
      thumb.rotation.set(mix(thumb.rotation.x,signal?.thumb??(dial?-.93:-.35),weight),0,
        mix(thumb.rotation.z,s*(flat||signal?.open?-.91:dial?.12:-.29),weight));
      finger.set(-s*.0555,-.032-.088*1.08*1.22,.016).applyQuaternion(palm);
      if(signal)finger.set(0,0,0);
      goal.copy(point).sub(finger).applyMatrix4(local);
      // Sleeve unfolds from the shoulder and cuff before the elbow locks.
      shoulder.position.z+=weight*(signal?.088:flat?.055:.035+.045*ease(.628,.73,point.z));
      if(signal){
        shoulder.position.x+=weight*s*.058;
        shoulder.position.y+=weight*.042;
      }
      armAxis.copy(goal).sub(shoulder.position);
      const distance=armAxis.length();
      if(distance<1e-6)return;
      armAxis.divideScalar(distance);
      const extra=clamp(distance-.409,0,.115);
      const l1=.20+.53*extra,l2=.224+.47*extra;
      elbow.position.y=-mix(.20,l1,weight);hand.position.y=-mix(.224,l2,weight);
      const d=clamp(distance,abs(l1-l2)+.008,l1+l2-.001);
      if(signal)pole.set(.91*s,-.86,.86);
      else pole.set(.59*s,-1,-.08);
      pole.addScaledVector(armAxis,-pole.dot(armAxis)).normalize();
      const a=(l1*l1-l2*l2+d*d)/(2*d);
      elbowDirection.copy(armAxis).multiplyScalar(a).addScaledVector(pole,Math.sqrt(max(0,l1*l1-a*a)));
      upper.setFromUnitVectors(down,elbowDirection.normalize());
      lower.setFromUnitVectors(down,goal.copy(armAxis).multiplyScalar(d).addScaledVector(elbowDirection,-l1).normalize());
      shoulder.quaternion.slerp(upper,weight);
      elbow.quaternion.slerp(upper.invert().multiply(lower),weight);
      hand.quaternion.slerp(lower.invert().multiply(localTurn).multiply(palm),weight);
    }
    // The free hand travels in front of the collar or just outside the hood.
    // k follows the inspection beat, then settles as she reports to the viewer.
    const signal={};
    function gesture(chain,name,k,weight,report=0){
      if(weight<=0)return;
      const s=chain.s,up=.5-.5*cos(k*TAU),wave=sin(k*TAU);
      let x=.41,y=.87,z=.35,pitch=-2.95,yaw=.12,tilt=.1,curl=-1.37,index=0,thumb=-.54;
      switch(name){
        case 'grid': // Read three positions in each row of the calibration image.
          x=.36+.116*cos(3*TAU*k);y=.79+.155*up;z=.44;pitch=-2.18;tilt=.27*wave;break;
        case 'span': // Show the pitch with two raised index fingers.
          x=.126+.287*up;y=.786+.04*up;z=.40;pitch=-2.74;break;
        case 'level':
          x=.42;y=.956-.251*up;z=.362;pitch=-1.45;curl=-.12;yaw=-.73;break;
        case 'bend':
          x=.36;y=.854-.198*up;z=.38;pitch=-1.52+.77*up;tilt=.37;break;
        case 'shade':
          x=.433+.068*report;y=1.095+.028*wave-.245*report;z=.434-.169*report;
          pitch=.22;yaw=-.31;tilt=-2.41+.32*wave;curl=-.13;break;
        case 'scan':
          x=.435+.124*wave;y=.862+.087*up;z=.41;pitch=-2.15;tilt=-.63*wave;break;
        case 'pinch':
          x=.47;y=.915+.041*wave;z=.328;pitch=-2.84;yaw=.91;tilt=-.46;
          index=-.64-.91*up;thumb=-1.49+.55*up;break;
        case 'shift':
          x=.37+.241*wave;y=.80;z=.455;pitch=-2.18;yaw=.58*wave;tilt=-.54*wave;break;
        case 'no':
          x=.502+.041*wave;y=.89;z=.328;tilt=.63*wave;break;
        case 'lift':
          x=.48;y=.68+.347*up;z=.299;pitch=-3.15;break;
        case 'pull':
          x=.481;y=.902-.248*up;z=.287;pitch=-1.49+.53*up;
          curl=-.13-1.39*up;index=curl;thumb=-.54-.31*up;break;
        case 'stop':
          x=.442+.071*up;y=.863+.026*wave;z=.36;pitch=-3.13;tilt=.17;curl=-.06;break;
        case 'listen': // Cup an ear by the vacuum line, then turn to report.
          x=.53+.039*wave;y=1.069-.224*report;z=.19+.087*report;
          pitch=-3.23;tilt=-.13;yaw=1.58;curl=-.46;index=-.32;break;
        case 'rise':
          x=.45;y=.672+.31*up;z=.35;pitch=-1.71;tilt=-.17;curl=-.173;yaw=-.68;break;
        case 'chin':
          x=.136;y=.824+.016*wave;z=.412;pitch=-2.47;tilt=.32;curl=-1.24;index=-.76;break;
        case 'hip':
          x=.321;y=.513+.019*wave;z=.193;pitch=-.93;tilt=.49;curl=-1.19;index=-1.02;break;
        case 'back':
          x=.48;y=.66-.162*up;z=.16;pitch=-1.97;tilt=-1.36;curl=-.15;break;
      }
      wrist.set(s*x,y,z);
      // The circular hood can overhang a wrist when she crouches or turns
      // back. Slide the free glove along its rim instead of through the visor.
      hoodCenter.copy(head.position).applyMatrix4(chest);
      const dx=wrist.x-hoodCenter.x,dz=wrist.z-hoodCenter.z,dy=wrist.y-hoodCenter.y;
      const radius=name==='chin'?.634:.627;
      const expand=Math.sqrt(max(0,radius*radius-dy*dy)/(dx*dx+dz*dz+.00001));
      if(expand>1){wrist.x+=dx*(expand-1);wrist.z+=dz*(expand-1)}
      Object.assign(signal,{pitch,yaw,roll:tilt,curl,index,thumb,open:curl>-.5});
      reach(chain,wrist,weight,false,false,0,0,signal);
    }
    // Actual rounded soles, independent of stage translation, yaw and scale.
    function floorHeight(){
      let y=Infinity;
      for(const {hip,ankle,sole} of legs){
        hip.updateMatrix();ankle.updateMatrix();sole.updateMatrix();
        footMatrix.multiplyMatrices(hip.matrix,ankle.matrix).multiply(sole.matrix);
        const a=sole.geometry.attributes.position;
        for(let j=0;j<a.count;j++)
          y=min(y,solePoint.fromBufferAttribute(a,j).applyMatrix4(footMatrix).y+body.position.y);
      }
      if(y<0)body.position.y-=y;
      return max(0,y);
    }
    // A local panel fault only needs a short two-step retreat. Offset the
    // planted boot by the corresponding part of the aisle translation.
    // Sampling u backwards gives the return without another animation.
    function stepBack(u){
      if(!(u>0&&u<1))return;
      for(const {s,hip,ankle,trouser} of legs){
        const swing=clamp(2*u-(s>0?1:0)),lift=sin(PI*swing);
        const z=.155*(u-ease(0,1,swing)),pitch=-s*.109*lift;
        const drop=.268-.066*lift,len=hypot(drop,z);
        hip.rotation.set(-atan2(z,drop),0,0);
        ankle.position.y=-len;
        ankle.rotation.set(pitch-hip.rotation.x,s*.12,0);
        trouser.position.set(0,-len*.438,.015*lift);
        trouser.scale.set(.115+.006*lift,.074+.5*len,.108);
      }
      body.position.x=.028*sin(TAU*u);
    }
    // The free side is on the left of this console. Reuse the theatre's
    // victory sign on that side so the elbow doesn't sweep across the dial.
    function mirrorSign(){
      const [left,right]=arms;
      function swap(a,b){
        const q=a.quaternion,r=b.quaternion;
        const {x,y,z,w}=q;
        q.set(r.x,-r.y,-r.z,r.w);r.set(x,-y,-z,w);
        const height=a.position.y,size=a.scale.y;
        a.position.y=b.position.y;b.position.y=height;
        a.scale.y=b.scale.y;b.scale.y=size;
      }
      swap(left.shoulder,right.shoulder);swap(left.elbow,right.elbow);
      swap(left.hand,right.hand);swap(left.thumb,right.thumb);
      left.digits.forEach((finger,i)=>swap(finger,right.digits[i]));
    }
    // Applied after pose blending: a straight slerp from the dial to the
    // cheek would cut through the shelf. Tuck the elbow behind the hip
    // while passing its edge, freeing the hand before the next command.
    function finishTurn(turn){
      const arm=arms[1];
      if(celebrating){
        arm.shoulder.position.z-=.13*sin(PI*turn);
        arm.shoulder.position.x-=.042*sin(PI*turn);
        return;
      }
      if(!(turn>.045&&turn<.875))return;
      const fold=ease(.045,.094,turn)*(1-ease(.57,.875,turn));
      arm.shoulder.quaternion.slerp(upper.setFromEuler(roll.set(.35,0,.18)),fold);
      arm.elbow.quaternion.slerp(lower.setFromEuler(roll.set(-1.4,.05,-.16)),fold);
    }
    // During stance the boot travels back at the route speed for a nominal
    // .76-unit stride. The swing arc has matching tangents at toe-off and
    // heel-strike, so the foot does not skid or reverse at either boundary.
    function run(t,stride,speed,phase,speech,detail,cmd){
      const [,checking,,cue,jolt,tilt]=incident(detail);
      const side=cmd.side||-1,returning=cmd.returning;
      const cautious=cue==='bend'||cue==='pull'||cue==='level';
      const k=speed,step=sin(stride),beats=sin(2*stride),brake=ease(.77,.99,phase)*(1-k);
      body.position.y=k*(-.039+.055*step*step);
      waist.position.set(.024*k*cos(stride),.388-.047*brake,0);
      waist.rotation.set(.126*k-.118*brake,-.17*step*k,.071*cos(stride)*k);
      const tracking=ease(.56,.93,phase);
      head.rotation.set(-.163*k-.047+.041*beats*k+(cautious?.104:0),
        -.094*step*k+side*tracking*.32,-.047*step*k-.046*brake+tilt*.46);
      tail.rotation.x=-.38*k+.18*k*beats;tail.rotation.y=.49*step*k;
      for(const {s,hip,ankle,trouser} of legs){
        const q=atan2(s*step,s*cos(stride)),limit=1.14,swingLength=TAU-2*limit,rate=.76/TAU;
        const stance=abs(q)<=limit;
        const u=stance?0:((q<0?q+TAU:q)-limit)/swingLength;
        const z=k*(stance?-rate*q:
          mix(-rate*limit,rate*limit,ease(0,1,u))-rate*swingLength*u*(1-u)*(1-2*u));
        const flex=sin(PI*u)*k,bootPitch=.446*sin(TAU*u)*k+.081*flex;
        const lift=.108*flex+.036*k*max(0,1-abs(cos(stride))*3);
        const floor=.12*cos(bootPitch)+max(.186*sin(bootPitch),-.116*sin(bootPitch));
        const drop=max(.064,.388+body.position.y-floor-lift);
        const len=hypot(drop,z),bend=-atan2(z,drop);
        hip.rotation.set(bend,0,0);
        ankle.position.y=-len;
        ankle.rotation.set(bootPitch-bend,s*.085,0);
        // Gather the coverall above the boot while the knee is flexed.
        trouser.position.set(0,-len*.438,.038*flex);
        trouser.scale.set(.115+.006*flex,.074+.5*len,.108+.012*flex);
      }
      for(const {s,shoulder,elbow,hand,digits,thumb} of arms){
        const swing=-s*step;
        shoulder.rotation.set(-.15+(.72+.37*jolt)*k*swing,0,s*(.28+.12*k));
        elbow.rotation.set(-.39-.72*k-.16*k*swing,0,-s*.19*k);
        hand.rotation.set(0,s*.46,0);
        for(const f of digits)f.rotation.x=-.45-.98*k;
        thumb.rotation.z=-s*.29;
      }
      for(const {base,s} of ears)base.rotation.x+=k*(.14+.127*sin(2*stride+s*.4));
      face(detail.face||((t+.13)%2.91<.094?'blink':returning?'small':checking),speech,
        side*tracking,cautious?.6:0);
    }
    function startle(phase,speech,detail,cmd){
      const [notice,checking,,cue,jolt,tilt]=incident(detail);
      const u=clamp((phase-.135)/.57),air=4*u*(1-u)*jolt;
      const dip=sin(PI*clamp(phase/.135))+.95*sin(PI*clamp((phase-.705)/.295));
      const flinch=ease(.02,.24,phase)*(1-ease(.64,1,phase)),beat=sin(phase*TAU);
      const shake=cue==='stop'||cue==='no';
      const retreat=cue==='shade'||cue==='listen'||cue==='level';
      body.position.y=.187*air;
      waist.position.y=.388-.061*dip*(.44+.56*jolt)-(cue==='bend'?.062*flinch:0);
      waist.rotation.set((retreat?-.17:.046)*flinch+.08*dip,0,-tilt*.34*flinch);
      head.rotation.set(-.137*air+.087*dip+(cue==='bend'?.19*flinch:0),
        (shake?.33*sin(TAU*phase*1.82):cue==='shift'||cue==='scan'?.41*beat:-.17)*flinch,tilt*flinch);
      for(const {hip,ankle,s} of legs){
        hip.rotation.set((s>0?.47:-.24)*air,0,s*.196*air);
        ankle.rotation.x=-hip.rotation.x*.76;
      }
      for(const {s,base} of ears)base.rotation.z-=s*(.19*air+.21*tilt*beat);
      align();clearVisor(cmd);
      for(const arm of arms){
        const {s,shoulder,elbow,digits}=arm;
        shoulder.rotation.set(-.42,0,s*(.54+1.07*flinch*jolt));
        elbow.rotation.set(-.62,0,s*(.11+.37*flinch));
        digits.forEach((f,j)=>f.rotation.set(-.22,0,s*(j-1.5)*.18));
        if(cue==='listen')continue; // Full jump and spread arms at a sudden leak.
        const other=cue==='span'||cue==='stop'?cue:cue==='shade'?'back':cue==='rise'?'hip':'chin';
        gesture(arm,s<0?cue:other,phase,flinch);
      }
      face(detail.face||(phase<.14&&jolt>.3?'squeeze':phase<.85?notice:checking),speech,
        shake?-beat:cue==='grid'||cue==='shift'?.8*beat:0,cue==='bend'?1:-.29*air);
    }
    function work(t,cmd,mode,action,detail,speech){
      const viewing=mode==='look'||mode==='recover';
      const glass=viewing&&(cmd.stationKind||detail.route?.kind)!=='panel';
      const phase=clamp(cmd.phase),amount=clamp(cmd.reach??(mode==='recover'?1-phase:1));
      const progress=clamp(detail.progress??phase),beat=sin(3.47*t),watch=clamp(cmd.watch);
      const festive=action==='wink'||action==='smug';
      if(!viewing&&festive&&amount<.18){
        crew.pose(.42+progress*2.48,action,1,speech,true);
        if(action==='wink'&&cmd.side===1)mirrorSign();
        face(detail.face||action,speech);
        return;
      }
      const [,checking,reporting,cue,,tilt,cycle]=incident(detail);
      const side=cmd.side||detail.route?.side||-1;
      const age=max(0,cmd.atSite??(Number.isFinite(cmd.elapsed)?cmd.elapsed-2.26:t-lookingSince));
      const checkTime=age%cycle;
      // Inspect, turn to explain, then return attention to the same location.
      // Target changes drive the normal work gaze, not the speech envelope.
      const ask=mode==='look'?ease(1.1,1.58,checkTime)*(1-ease(cycle-1.23,cycle-.68,checkTime)):0;
      // First verify the physical point. Open to a three-quarter profile
      // for the hand signal, then look directly back to report the result.
      const showing=glass?ease(.32,.86,checkTime)*(1-ease(cycle-.82,cycle-.25,checkTime)):0;
      const report=mode==='recover'?.36*(1-phase):detail.face==='squeeze'?1:ask;
      const k=checkTime/cycle*3,wave=sin(k*TAU),swing=.5-.5*cos(k*TAU);
      const wrong=detail.face==='squeeze',sample=detail.sample||{};
      const focus=usable(cmd.look)?cmd.look:usable(cmd.right)?cmd.right:cmd.left;
      let pitch=usable(focus)?atan2(1.14-focus.y,hypot(focus.z,focus.x)):0;
      let yaw=usable(focus)?atan2(focus.x,focus.z):0;
      const blink=(t+.3)%3.23<.096;
      let faceName=blink?'blink':'small';
      if(viewing){
        const horizontal=cue==='scan'||cue==='shift'||cue==='span'||cue==='grid';
        const vertical=cue==='level'||cue==='bend'||cue==='pull'||cue==='rise'||cue==='lift';
        const shake=wrong||cue==='no'||cue==='stop';
        const crouch=cue==='bend'||cue==='pull'||cue==='lift';
        if(horizontal)yaw+=.27*wave;
        if(vertical)pitch+=(cue==='lift'||cue==='rise'?-.14:.14)*swing;
        yaw=mix(clamp(yaw,-.91,.91),-side*(glass?1.52:1.23),report);
        if(shake)yaw+=.153*sin(4*PI*k)*(wrong?1:report);
        pitch=mix(pitch,-.11,report)+(mode==='recover'?.21*sin(PI*phase):0);
        waist.position.set(0,.388+.012*beat-(crouch?.065*swing:.01*wave),0);
        waist.rotation.set((cue==='shade'?-.064:glass?.066:.013)*amount,
          -side*report*(glass?.086:.176),.026*beat+(horizontal?.052*wave:.018*tilt));
        const swivel=glass?mix(.79*yaw,.19*yaw-.61*side,showing*(1-report)):
          mix(.47*yaw-.28*side,.79*yaw,report);
        head.rotation.set(clamp(.63*pitch,-.35,.36)+.026*beat,
          clamp(swivel,-1.28,1.28),side*tilt*(.68+.34*wave)+.038*beat);
        faceName=mode==='recover'?'wink':blink?'blink':report>.45?reporting:checking;
        for(const {base,s} of ears){
          base.rotation.z+=s*(.11*report+(cue==='listen'?.19*wave:0));
          base.rotation.x+=(cue==='level'||cue==='bend'?.22*swing:0);
        }
      }else{
        // Correlate tiny weight shifts with the actual slide, force and probe
        // channels, including paused, reversed and single-step playback.
        const step=detail.step;
        const load=step===0?clamp((1.67-sample.tipY)/1.2):step===2?clamp(sample.force/2):
          step===3?clamp(sample.sample):step===5?clamp(sample.filled):step===6?clamp(sample.pressure/100):
          step===8?clamp(sample.bondForce/sample.targetForce):0;
        const lean=step===7?sample.angle||0:step===5?(detail.pathX||0)*.043:
          step===1?(((sample.count||1)-1)%3-1)*.024:0;
        const press=clamp(cmd.press),adjust=clamp(cmd.adjust);
        waist.position.set(0,.388+.009*beat-.022*load-.009*press,0);
        waist.rotation.set(.017+.057*press+.047*load,-side*.019*watch,.013*beat-.027*adjust);
        head.position.z-=(.064+.017*press)*amount;
        // The eyes lead the chin. The machine moves at a longer range than
        // the control tray, so the same tilt would miss the nearby dial.
        head.rotation.set(clamp(.61*pitch,-.27,.39)+.011*beat-.028*press,
          clamp(.388*yaw,-.57,.57)-side*(.324-.131*watch),lean+.017*beat+.032*load);
        for(const {base,s} of ears)base.rotation.z+=s*(.07*load-.054*press);
        if((press||adjust)&&!blink)faceName='reference';
      }
      const windowYaw=glass&&usable(cmd.left)&&usable(cmd.right)?
        clamp(atan2(cmd.left.z-cmd.right.z,cmd.right.x-cmd.left.x),-.95,.95):0;
      align();clearVisor(cmd,windowYaw);
      for(const chain of arms){
        const {s,shoulder,elbow}=chain,point=s<0?cmd.left:cmd.right;
        shoulder.rotation.set(-.56-.12*beat,0,s*.36);
        elbow.rotation.set(-.68,0,-s*.24);
        if(viewing){
          // Mirror across the two windows. Only one glove touches the guard.
          // At a panel alarm keep both hands away from the start control.
          if(glass&&s===side)reach(chain,point,amount,true,false,0,0,null,windowYaw);
          else{
            const paired=cue==='span'||cue==='stop';
            const sign=s!==side||paired?cue:cue==='shift'?'lift':cue==='rise'?'hip':'chin';
            gesture(chain,sign,k,amount,report);
          }
          continue;
        }
        if(!usable(point))continue;
        const dial=s>0,press=clamp(cmd.press??(detail.contact?1:0));
        const contact=dial?cmd.adjust:cmd.press;
        const approach=contact>0?1:clamp((dial?cmd.preAdjust:cmd.prePress)??1);
        const lift=detail.alarm?1:1-approach;
        const spin=Number.isFinite(cmd.turn)?(.5-cmd.turn)*4.572:.74*sin(progress*TAU*1.14-.8);
        wrist.copy(point);
        wrist.y+=lift*(.073+.022*beat+.02*watch);
        wrist.x+=lift*s*(dial?.126:.06);
        wrist.z+=lift*(dial?.014:-.09);
        reach(chain,wrist,contact>0?1:amount,false,dial,spin*(1-lift),press);
      }
      const eyeX=(yaw-head.rotation.y-waist.rotation.y)*(glass?3.05:1.4);
      const eyeY=(pitch-head.rotation.x-waist.rotation.x)*3.2;
      face(detail.face||faceName,speech,eyeX,eyeY);
    }
    function pose(t=0,cmd={}){
      const {action='idle',mode='idle',speech=null,detail={}}=cmd;
      const phase=clamp(cmd.phase),speed=clamp(cmd.speed??1);
      const stride=Number.isFinite(cmd.stride)?cmd.stride:t*14;
      if(mode!=='look')lookingSince=null;
      else if(lookingSince===null||lookingSince>t)lookingSince=t;
      reset();
      celebrating=mode==='cheer';
      const base=mode==='cheer'?'cheer':mode==='startle'?'oops':mode==='idle'?action:'idle';
      const custom=mode==='run'||mode==='startle'||mode==='operate'||mode==='look'||mode==='recover';
      crew.pose(t,base,1,speech,custom||!!detail.face);
      if(mode==='run')run(t,stride,speed,phase,speech,detail,cmd);
      else if(mode==='startle')startle(phase,speech,detail,cmd);
      else if(mode==='operate'||mode==='look'||mode==='recover')work(t,cmd,mode,action,detail,speech);
      else if(detail.face)face(detail.face,speech);
      if(cmd.stationKind==='panel')stepBack(cmd.retreat);
      return floorHeight();
    }
    pose();
    return {root,crew,pose,finishTurn};
  }
  scope.makeFloorActor=makeFloorActor;
})(typeof window==='undefined'?globalThis:window);
