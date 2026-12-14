(function(scope){
  scope.makeGlueTrace=function(parent,cfg){
    if(cfg.pattern!=='star'||cfg.part!=='die')return null;
    const T=scope.THREE,model=scope.BondModel;
    const path=model.rays.map(([x,z])=>[x*model.footprint[0],z*model.footprint[1]]);
    const holder=new T.Group();holder.name='Star dispense • die pad';parent.add(holder);
    const resin=new T.MeshStandardMaterial({color:0xf67c24,roughness:.22,metalness:.11});
    const bead=new T.SphereGeometry(1,16,10),rod=new T.CylinderGeometry(1,1,1,16);
    function add(p,g){const o=new T.Mesh(g,resin);p.add(o);return o}
    const edges=Array.from({length:4},(_,i)=>{
      const [x,z]=path[2*i],[a,b]=path[2*i+1],g=new T.Group();holder.add(g);
      g.position.set(x,0,z);g.rotation.y=-Math.atan2(b-z,a-x);
      const line=add(g,rod);line.rotation.z=-Math.PI/2;
      const left=add(g,bead),right=add(g,bead);
      return {g,line,left,right,len:Math.hypot(a-x,b-z)};
    });
    const wet=add(holder,bead),tail=add(holder,rod);
    const width=cfg.fault==='glue'?.006:.017;
    return f=>{
      holder.visible=f.s>=26.48&&f.s<45;if(!holder.visible)return;
      holder.position.set(f.shift,.695,0);
      const {x,z,valve,strokes}=f.trace;
      const r=width*(1+.72*f.spread),h=width*(1.41-.71*f.spread);
      edges.forEach(({g,line,left,right,len},i)=>{
        g.visible=strokes[i]>.0001;
        const length=len*strokes[i];
        line.position.x=length/2;line.scale.set(h,Math.max(.0001,length),r);
        left.scale.set(r,h,r);right.scale.copy(left.scale);right.position.x=length;
      });
      tail.visible=valve;
      tail.position.set(x*model.footprint[0],.076,z*model.footprint[1]);
      tail.scale.set(width*.5,.152,width*.5);
      wet.visible=f.spread>0;
      const grow=Math.max(.001,f.spread);
      wet.scale.set(.223*grow,.036,.196*grow);
    };
  };
})(window);
