// Check against the quantised models actually opened by the visitor.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {makeTaps} from '../src/tap-controls.js';

globalThis.self=globalThis;
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
loader.register(()=>({name:'NoImages',loadTexture:()=>Promise.resolve(new THREE.Texture())}));
const homes=['walnut-house','fourth-floor-milano','fourth-floor-wabi','fourth-floor-song','fourth-floor-paris'];
for(const [i,id] of homes.entries()){
 const data=await readFile(new URL('../scenes/'+id+'/walk.glb',import.meta.url));
 const {scene:root}=await loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'');
 const scene=new THREE.Scene();
 scene.add(root);
 const {items,meshes,hit}=makeTaps({THREE,root,scene,edition:'ABCDE'[i]});
 assert.equal(items.length,[7,7,7,9,8][i]);
 const opaque=[],stored=new Map();
 root.traverse(o=>{if(o.isMesh&&!o.material.transparent)opaque.push(o)});
 for(const group of ['Kitchen','Laundry','ExternalBasins','Bath05']){
  root.getObjectByName(group).traverse(o=>{
   if(!o.isMesh)return;
   for(const key of ['position','normal']){
    const a=o.geometry.attributes[key];
    stored.set(a,a.array.slice());
   }
  });
 }
 for(const item of items){
  const from=new THREE.Vector3(...item.view[0]);
  const dir=item.point.clone().sub(from).normalize();
  const ray=new THREE.Raycaster(from,dir);
  const target=ray.intersectObjects(meshes,false)[0];
  assert(target && hit(target)===item,item.zh+' not picked');
  ray.far=target.distance-.035;
  assert(!ray.intersectObjects(opaque,false).length,item.zh+' blocked');
  const before=scene.children.length;
  assert(!item.tick(.04) && item.set(true) && item.update(.08));
  assert(item.set(false) && !item.update(2) && !item.tick(.04));
  assert(item.set(true) && !item.update(2) && item.tick(.04));
  assert.equal(scene.children.length,before+2);
  const [jet,pool]=scene.children.slice(before);
  assert(jet.visible && pool.visible);
  const fall=item.point.y-pool.position.y;
  assert(fall>.16&&fall<.46,item.zh+' outlet height');
  if(item.en==='Kitchen sink')assert(fall>.36,id+' check for obstructions inside bowl');
  const moved=[...stored].filter(([a,b])=>!Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength).equals(Buffer.from(b.buffer)));
  assert(moved.length,item.zh+' static handle');
  item.set(false);item.update(2);
  assert(!jet.visible&&!pool.visible&&!item.tick(.1));
  for(const [attr,array] of moved)assert.deepEqual(attr.array,array,item.zh+' failed to reset');
 }
 console.log(id,items.length,'taps, clear views, flow and lever reset OK');
}
