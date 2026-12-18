// Build optional movement indices. Positions, UVs, normals and all static meshes
// stay in the original walk.glb. Run after webmodel.mjs when changing geometry.
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {MeshoptSimplifier} from 'three/addons/libs/meshopt_simplifier.module.js';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
export async function writeMotion(scene){
await Promise.all([MeshoptDecoder.ready,MeshoptSimplifier.ready]);
const raw=readFileSync(new URL('walk.glb',scene));
const end=20+raw.readUInt32LE(12),data=JSON.parse(raw.subarray(20,end));
const views=new Map();
function attribute(id){
 const a=data.accessors[id],v=data.bufferViews[a.bufferView];
 const {count,byteStride,byteOffset,byteLength,mode,filter}=v.extensions.EXT_meshopt_compression;
 if(!views.has(a.bufferView)){
  const dst=new Uint8Array(count*byteStride);
  MeshoptDecoder.decodeGltfBuffer(dst,count,byteStride,raw.subarray(end+8+byteOffset,end+8+byteOffset+byteLength),mode,filter);
  views.set(a.bufferView,dst);
 }
 assert.equal(a.componentType,5123);
 return new Uint16Array(views.get(a.bufferView).buffer,a.byteOffset||0,a.count*byteStride/2);
}
const eligible=new Set();
function visit(i,inside=false){
 const n=data.nodes[i];
 inside=inside||/^(Bedroom|Bath|Kitchen|Dining|Entry|TeaRoom|Laundry|ExternalBasins|WestLounge|EastLounge)/.test(n.name);
 if(inside&&n.mesh!==undefined)eligible.add(n.mesh);
 for(const child of n.children||[])visit(child,inside);
}
for(const i of data.scenes[0].nodes)visit(i);
const bytes=[];
function encode(n){
 while(n>=128){bytes.push(128|(n&127));n>>>=7}
 bytes.push(n);
}
encode(raw.length);
let before=0,after=0,changed=0;
for(const [id,m] of data.meshes.entries()){
 const p=m.primitives[0],size=data.accessors[p.indices].count;
 before+=size/3;after+=size/3;
 if(size<900||!eligible.has(id)||data.materials[p.material].alphaMode==='BLEND')continue;
 const pos=attribute(p.attributes.POSITION),index=attribute(p.indices);
 const xyz=new Float32Array(pos.length/4*3);
 for(let i=0;i<pos.length/4;i++){
  for(let c=0;c<3;c++)xyz[i*3+c]=pos[i*4+c];
 }
 // Keep hard edges and disconnected parts intact. The error limit is in
 // quantized model units (roughly 0.36 mm per unit for the house furniture).
 const [lod]=MeshoptSimplifier.simplify(index,xyz,3,Math.floor(size*.28/3)*3,9,['ErrorAbsolute']);
 if(lod.length>=size*.9||!lod.length)continue;
 changed++;after-=(size-lod.length)/3;
 encode(id);encode(xyz.length/3);encode(size);encode(lod.length);
 let prev=0;
 for(const i of lod){
  assert(i<xyz.length/3);
  const d=i-prev;encode((d<<1)^(d>>31));prev=i;
 }
}
const file=gzipSync(new Uint8Array(bytes),{level:9});
console.log({before,after,changed,bytes:file.length});
writeFileSync(new URL('motion.bin',scene),file);

}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)await writeMotion(new URL('../',import.meta.url));
