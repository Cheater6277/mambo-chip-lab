// Metre-scale set. All animations sample the same clock, including after seeking.
(function(scope){
'use strict';
function makeWalkKit(root){
  const T=scope.THREE,materials=new Map(),geos=new Map();
  const ease=(a,b,t)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)};
  const add=(parent,node,x=0,y=0,z=0)=>{parent.add(node);node.position.set(x,y,z);return node};
  const group=(parent,x,y,z)=>add(parent,new T.Group(),x,y,z);
  const mat=color=>{
    if(color?.isMaterial)return color;
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.66,metalness:.035}));
    return materials.get(color);
  };
  const geo=(id,fn)=>{if(!geos.has(id))geos.set(id,fn());return geos.get(id)};
  const box=(p,x,y,z,w,h,d,c,r=0)=>{
    const geom=r?geo('r'+[w,h,d,r],()=>new T.RoundedBoxGeometry(w,h,d,1,r)):geo('cube',()=>new T.BoxGeometry());
    const o=add(p,new T.Mesh(geom,mat(c)),x,y,z);
    if(!r)o.scale.set(w,h,d);
    return o;
  };
  const cyl=(p,x,y,z,rt,rb,h,c,n=20)=>add(p,new T.Mesh(geo('c'+[rt,rb,h,n],()=>new T.CylinderGeometry(rt,rb,h,n)),mat(c)),x,y,z);
  function sign(p,text,x,y,z,w,h,bg,fg='#ffffff',yaw=0){
    const cv=document.createElement('canvas');
    cv.height=100;cv.width=Math.min(1800,Math.max(48,Math.round(cv.height*w/h)));
    const g=cv.getContext('2d'),css=c=>typeof c==='number'?'#'+c.toString(16).padStart(6,'0'):c;
    if(bg){g.fillStyle=css(bg);g.fillRect(0,0,cv.width,100)}
    g.font='bold 65px "Microsoft YaHei",sans-serif';g.fillStyle=css(fg);g.textAlign='center';g.textBaseline='middle';
    g.fillText(text,cv.width/2,52,cv.width*.94);
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const node=add(p,new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:!bg})),x,y,z);
    node.rotation.y=yaw;return node;
  }
  // Batch static meshes without flattening the articulated parts of the set.
  function merge(g){
    const byMaterial=new Map(),mtx=new T.Matrix4(),norm=new T.Matrix3(),v=new T.Vector3();
    g.updateWorldMatrix(true,true);
    const local=g.matrixWorld.clone().invert();
    g.traverseVisible(o=>{
      if(!o.isMesh||Array.isArray(o.material)||o.material.vertexColors||o.material.transparent||o.isInstancedMesh||o.material.map)return;
      if(!byMaterial.has(o.material))byMaterial.set(o.material,[]);
      byMaterial.get(o.material).push(o);
    });
    for(const [material,items] of byMaterial){
      if(items.length<2)continue;
      const positions=[],normals=[],index=[];
      for(const o of items){
        mtx.multiplyMatrices(local,o.matrixWorld);norm.getNormalMatrix(mtx);
        const offset=positions.length/3,{position,normal}=o.geometry.attributes;
        for(let j=0;j<position.count;j++){
          v.fromBufferAttribute(position,j).applyMatrix4(mtx);positions.push(v.x,v.y,v.z);
          if(normal)v.fromBufferAttribute(normal,j).applyNormalMatrix(norm);else v.set(0,1,0);
          normals.push(v.x,v.y,v.z);
        }
        const vals=o.geometry.index?.array;
        for(let j=0;j<(vals?.length||position.count);j++)index.push(offset+(vals?vals[j]:j));
        o.parent.remove(o);
      }
      const combined=new T.BufferGeometry();
      combined.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      combined.setAttribute('normal',new T.Float32BufferAttribute(normals,3));combined.setIndex(index);
      g.add(new T.Mesh(combined,material));
    }
    return g;
  }
  return {T,root,group,box,cyl,mat,sign,merge,ease};
}
scope.makeWalkKit=makeWalkKit;
})(window);
