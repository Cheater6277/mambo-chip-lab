'use strict';
// Offline build. Run npm ci --prefix tools/mambo-export, then node tools/export-mambo.cjs.
// Use --test for the existing cleanroom model (in memory), --verify for the saved GLB.
// Pass --smug or --suit to build or verify the other models separately.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const local = require('node:module').createRequire(path.join(__dirname, 'mambo-export/package.json'));
const validator = local('gltf-validator');
const outputPath = (smug=false,suit=false)=>path.join(__dirname, suit?'../小芯-无尘服.glb':smug?'../曼波-得意脸.glb':'../曼波-立体角色.glb');

function makeModel(test=false, action='reference', time=0, suit=false) {
  const { createCanvas, Path2D, ImageData, DOMMatrix } = local('@napi-rs/canvas');
  const T = require('../relay/vendor/three.min.js');
  const document = { createElement(kind) {
    assert.equal(kind, 'canvas');
    return createCanvas(300, 150);
  } };
  // Only provide the drawing surface used by the local model factories. No renderer required.
  Object.assign(globalThis, { window: globalThis, document, THREE: T, Path2D, ImageData, DOMMatrix });
  require('../relay/vendor/RoundedBoxGeometry.js');
  if (test) require('../relay/cast.js');
  else {
    require('../relay/mambo-outfit.js');
    require('../relay/mambo.js');
    if(suit) require('../relay/cast.js');
  }
  const stage = new T.Group();
  const actor = test ? window.makeCrew(stage, 1) : suit ? window.makeCrew(stage,0,true) : window.makeMambo(stage, {outfit:'stage'});
  actor.pose(time, test ? 'wave' : action, 1);
  const {root} = actor;
  if(suit) root.name='小芯 · 无尘服';
  else root.name ||= 'Mambo';
  root.updateMatrixWorld(true);
  const bounds = new T.Box3().setFromObject(root, true);
  const size = bounds.getSize(new T.Vector3());
  console.log('Size XYZ', size.toArray().map(v => v.toFixed(4)).join(' × '));
  assert(size.x > 0 && size.y > 0 && size.z > 0 && Number.isFinite(size.length()));
  return root;
}

// Encode the visible, posed hierarchy as glTF 2.0, preserving local joint transforms.
// The binary chunk contains positions, normals, colors, UVs, indices and canvas PNGs.
function encode(root,scene='Reference') {
  const T = globalThis.THREE;
  const gltf = {
    asset: {version:'2.0', generator:'小芯接力站 / Static character export'},
    scene:0, scenes:[{name:scene, nodes:[]}],
    nodes:[], meshes:[], materials:[], accessors:[], bufferViews:[], buffers:[],
    images:[], textures:[], samplers:[]
  };
  const matIds = new Map(), textureIds = new Map(), attributes = new Map(), indices = new Map();
  const images = new Map(), samplerIds = new Map(), meshIds = new Map();
  const binary = [];
  let length = 0;
  function view(bytes, target) {
    const i = gltf.bufferViews.push({buffer:0, byteOffset:length, byteLength:bytes.length, target}) - 1;
    const pad = (-bytes.length) & 3;
    binary.push(bytes, Buffer.alloc(pad));
    length += bytes.length + pad;
    return i;
  }
  function texture(tex) {
    if (textureIds.has(tex)) return textureIds.get(tex);
    const image = tex.image;
    assert(image && image.width && image.height && image.toBuffer, 'Expected an embedded canvas texture');
    if (!images.has(image)) {
      const bufferView = view(image.toBuffer('image/png'));
      images.set(image, gltf.images.push({mimeType:'image/png',bufferView}) - 1);
    }
    function wrap(mode) {
      return mode===T.RepeatWrapping ? 10497 : mode===T.MirroredRepeatWrapping ? 33648 : 33071;
    }
    const sampler = {wrapS:wrap(tex.wrapS),wrapT:wrap(tex.wrapT),
      minFilter:tex.minFilter===T.NearestFilter ? 9728 : tex.generateMipmaps ? 9987 : 9729,
      magFilter:tex.magFilter===T.NearestFilter ? 9728 : 9729};
    const key = JSON.stringify(sampler);
    if (!samplerIds.has(key)) samplerIds.set(key,gltf.samplers.push(sampler)-1);
    const id = gltf.textures.push({source:images.get(image), sampler:samplerIds.get(key)}) - 1;
    textureIds.set(tex,id);
    return id;
  }
  function material(m) {
    if (matIds.has(m)) return matIds.get(m);
    const pbr = {
      baseColorFactor:[...m.color.toArray().map(c=>Math.max(0,Math.min(c,1))), m.opacity],
      metallicFactor:m.metalness??0, roughnessFactor:m.roughness??1
    };
    const out = {name:m.name || ('Paint-' + matIds.size), pbrMetallicRoughness:pbr};
    if (m.map) pbr.baseColorTexture = {index:texture(m.map)};
    if (m.side===T.DoubleSide) out.doubleSided = true;
    if (m.alphaTest>0) {out.alphaMode='MASK'; out.alphaCutoff=m.alphaTest;}
    else if (m.transparent || m.opacity<1) out.alphaMode='BLEND';
    if (m.isMeshBasicMaterial || m.isLineBasicMaterial) {
      gltf.extensionsUsed = ['KHR_materials_unlit'];
      out.extensions = {KHR_materials_unlit:{}};
    }
    if (m.emissive && m.emissive.getHex()) {
      out.emissiveFactor = m.emissive.toArray().map(c=>Math.min(1,c*m.emissiveIntensity));
    }
    const id = gltf.materials.push(out) - 1;
    matIds.set(m,id);
    return id;
  }
  function attr(g, key, m) {
    const data = g.getAttribute(key);
    const map = key==='uv' ? m.map : null;
    if (map?.matrixAutoUpdate) map.updateMatrix();
    const back = m.side===T.BackSide && key==='normal';
    const token = [g.uuid,key,back,map?.flipY,map?.matrix.elements].join('|');
    if (attributes.has(token)) return attributes.get(token);
    assert(data && data.count, 'Missing '+key+' on '+g.type);
    const n = data.itemSize, dst = new Float32Array(n * data.count);
    const lo = [Infinity,Infinity,Infinity], hi = [-Infinity,-Infinity,-Infinity];
    for (let i=0;i<data.count;i++) {
      const j=i*n;
      let x=data.getX(i), y=data.getY(i), z=n>2 ? data.getZ(i) : 0;
      if (map) {
        // Three.js CanvasTexture normally inverts the source image on upload.
        // glTF stores the PNG in its original orientation, so invert its V coordinate.
        const a = map.matrix.elements;
        [x,y] = [a[0]*x + a[3]*y + a[6], a[1]*x + a[4]*y + a[7]];
        if (map.flipY) y = 1-y;
      }
      if (key==='normal') {
        const norm = Math.hypot(x,y,z);
        const sign = back ? -1 : 1;
        if (norm>1e-12) { x*=sign/norm; y*=sign/norm; z*=sign/norm; }
        else {x=0;y=0;z=sign;}
      }
      dst[j]=x; dst[j+1]=y;
      if (n>2) dst[j+2]=z;
      if (n>3) dst[j+3]=data.getW(i);
      if (key==='position') for(let k=0;k<3;k++) {
        lo[k]=Math.min(lo[k],dst[j+k]); hi[k]=Math.max(hi[k],dst[j+k]);
      }
    }
    const info = {bufferView:view(Buffer.from(dst.buffer),34962),componentType:5126,count:data.count,type:'VEC'+n};
    if (key==='position') Object.assign(info,{min:lo,max:hi});
    const id = gltf.accessors.push(info)-1;
    attributes.set(token,id);
    return id;
  }
  function indexArray(g, start, count, back) {
    const key = [g.uuid,start,count,back].join('|');
    if (indices.has(key)) return indices.get(key);
    const small = g.attributes.position.count<65535;
    const data = small ? new Uint16Array(count) : new Uint32Array(count);
    for (let i=0;i<count;i++) data[i] = g.index ? g.index.getX(start+i) : start+i;
    if (back) for (let i=0;i<count;i+=3) [data[i],data[i+2]]=[data[i+2],data[i]];
    const id = gltf.accessors.push({
      bufferView:view(Buffer.from(data.buffer),34963),componentType:small?5123:5125,count,type:'SCALAR'
    })-1;
    indices.set(key,id);
    return id;
  }
  function mesh(o) {
    const g=o.geometry, mats=[].concat(o.material);
    const mode=o.isMesh ? 4 : o.isLineSegments ? 1 : o.isLineLoop ? 2 : o.isLine ? 3 : 0;
    const token = [g.uuid,mode,...mats.map(m=>m.uuid)].join('|');
    if (meshIds.has(token)) return meshIds.get(token);
    const max = g.index?.count ?? g.attributes.position.count;
    const parts = Array.isArray(o.material) ? g.groups : [{start:0,count:max,materialIndex:0}];
    const primitives = [];
    for (const part of parts) {
      const m = mats[part.materialIndex];
      if (!m.visible || m.opacity<=0) continue;
      const start = Math.max(part.start,g.drawRange.start);
      const count = Math.min(max,part.start+part.count,g.drawRange.start+g.drawRange.count)-start;
      if (count<=0) continue;
      const a = { POSITION:attr(g,'position',m) };
      if (g.attributes.normal) a.NORMAL=attr(g,'normal',m);
      if (m.vertexColors && g.attributes.color) a.COLOR_0=attr(g,'color',m);
      if (m.map) a.TEXCOORD_0=attr(g,'uv',m);
      const back = mode===4 && m.side===T.BackSide;
      const primitive={attributes:a, material:material(m), mode};
      if (g.index || back || start!==0 || count!==max) primitive.indices=indexArray(g,start,count,back);
      primitives.push(primitive);
    }
    if (!primitives.length) return;
    const id=gltf.meshes.push({name:o.name || ('Part-'+meshIds.size),primitives})-1;
    meshIds.set(token,id);
    return id;
  }
  function visit(o) {
    if (!o.visible) return;
    assert(!o.isSkinnedMesh && !o.isInstancedMesh, 'Bake skinned or instanced geometry before static export');
    const id = o.geometry ? mesh(o) : undefined;
    const children = o.children.map(visit).filter(i=>i!==undefined);
    if (id===undefined && !children.length) return;
    const node = {name:o.name || ((id===undefined?'Joint-':'Mesh-') + gltf.nodes.length),mesh:id};
    if (children.length) node.children=children;
    if (o.position.lengthSq()>0) node.translation=o.position.toArray();
    if (o.quaternion.w!==1) node.rotation=o.quaternion.clone().normalize().toArray();
    if (o.scale.x!==1 || o.scale.y!==1 || o.scale.z!==1) node.scale=o.scale.toArray();
    return gltf.nodes.push(node)-1;
  }
  gltf.scenes[0].nodes.push(visit(root));
  gltf.buffers.push({byteLength:length});
  for (const k of ['images','textures','samplers']) if (!gltf[k].length) delete gltf[k];
  const json=Buffer.from(JSON.stringify(gltf),'utf8');
  const padded=Buffer.concat([json,Buffer.alloc((-json.length)&3,0x20)]);
  const words=(...values)=>Buffer.from(new Uint32Array(values).buffer);
  return Buffer.concat([words(0x46546c67,2,28+padded.length+length,padded.length,0x4e4f534a),
    padded,words(length,0x004e4942),...binary]);
}

async function validate(glb) {
  assert.equal(glb.readUInt32LE(8),glb.length);
  const json=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)).toString());
  assert(json.meshes.length && json.nodes.length && json.materials.length);
  assert(json.images?.length, 'Missing canvas artwork');
  assert(json.images.every(i=>i.bufferView!==undefined && !i.uri));
  assert(json.buffers.every(b=>!b.uri));
  const {issues,info}=await validator.validateBytes(new Uint8Array(glb),{format:'glb',maxIssues:1000});
  console.log('GLB',glb.length,'bytes,',json.nodes.length,'nodes,',json.meshes.length,
    'meshes,',json.images.length,'textures,',info.totalTriangleCount,'triangles');
  console.log('Khronos glTF Validator:',issues.numErrors,'errors,',issues.numWarnings,'warnings');
  if (issues.numErrors || issues.numWarnings) console.log(issues.messages.filter(m=>m.severity<=1).slice(0,8));
  assert.equal(issues.numErrors,0,'GLB validation failed');
}

async function main() {
  const smug = process.argv.includes('--smug');
  const suit = process.argv.includes('--suit');
  assert(!(smug && suit),'Choose just one pose to export');
  const output = outputPath(smug,suit);
  if (process.argv.includes('--verify')) return validate(fs.readFileSync(output));
  const test = process.argv.includes('--test');
  const glb = suit ? encode(makeModel(test,'work',.4,true),'小芯 · 工作姿态') :
    smug ? encode(makeModel(test,'smug',1),'Smug') : encode(makeModel(test));
  await validate(glb);
  if (!test) {
    fs.writeFileSync(output,glb);
    assert(fs.readFileSync(output).equals(glb));
    console.log(output);
  }
}
module.exports={makeModel,encode,validate,outputPath};
if (require.main===module) main().catch(e=>{console.error(e);process.exitCode=1});
