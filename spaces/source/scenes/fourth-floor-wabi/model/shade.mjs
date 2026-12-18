/** Decode only stationary surfaces for baking. Output is piped to shade.py. */
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {Matrix4,Quaternion,Vector3} from 'three';
import {readFileSync} from 'node:fs';
import {once} from 'node:events';
await MeshoptDecoder.ready;
const file=readFileSync(process.argv[2]||new URL('../walk.glb',import.meta.url)),end=20+file.readUInt32LE(12);
const gltf=JSON.parse(file.subarray(20,end)),cache=new Map(),parts=[];
function read(key){
 const a=gltf.accessors[key],v=gltf.bufferViews[a.bufferView];
 if(!cache.has(v)){
  const {count,byteStride,byteOffset,byteLength,mode,filter}=v.extensions.EXT_meshopt_compression;
  const dst=new Uint8Array(count*byteStride);
  MeshoptDecoder.decodeGltfBuffer(dst,count,byteStride,file.subarray(end+8+byteOffset,end+8+byteOffset+byteLength),mode,filter);
  cache.set(v,dst);
 }
 const src=cache.get(v);
 const ArrayType=a.componentType===5122?Int16Array:Uint16Array;
 return new ArrayType(src.buffer,a.byteOffset||0,a.count*(v.byteStride||2)/2);
}
const counts=new Map();
for(const n of gltf.nodes)if(n.mesh!=null)counts.set(n.mesh,(counts.get(n.mesh)||0)+1);
function visit(index,parent){
 const n=gltf.nodes[index];
 if(/^(Doors|Casement_)/.test(n.name))return;
 const world=new Matrix4().compose(new Vector3(...n.translation||[0,0,0]),new Quaternion(...n.rotation||[0,0,0,1]),new Vector3(...n.scale||[1,1,1]));
 world.premultiply(parent);
 if(n.mesh!=null){
  const p=gltf.meshes[n.mesh].primitives[0],m=gltf.materials[p.material];
  if(m.alphaMode==='BLEND'||m.name==='glow')return;
  const pos=read(p.attributes.POSITION),norm=read(p.attributes.NORMAL),idx=read(p.indices);
  const grid=['tiles','wetTiles','rug','darkRug','aubusson'].includes(m.name);
  parts.push({mesh:counts.get(n.mesh)>1?-1:n.mesh,grid,vertices:pos.length/4,indices:idx.length,world:world.elements,pos,norm,idx});
 }
 for(const child of n.children||[])visit(child,world);
}
for(const id of gltf.scenes[0].nodes)visit(id,new Matrix4());
const out=process.stdout;
out.write(JSON.stringify({size:file.length,parts:parts.map(({pos,norm,idx,...r})=>r)})+'\n');
for(const {pos,norm,idx} of parts)for(const a of [pos,norm,idx]){
 if(!out.write(Buffer.from(a.buffer,a.byteOffset,a.byteLength)))await once(out,'drain');
}
