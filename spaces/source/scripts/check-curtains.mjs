// Exercise the shipped meshopt data, including its packed UV transforms.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {makeCurtains} from '../src/curtain-controls.js';

globalThis.self=globalThis;
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
loader.register(()=>({name:'NoImages',loadTexture:()=>Promise.resolve(new THREE.Texture())}));
const homes=['walnut-house','fourth-floor-milano','fourth-floor-wabi','fourth-floor-song','fourth-floor-paris'];

for(const [i,id] of homes.entries()){
 const data=await readFile(new URL('../scenes/'+id+'/walk.glb',import.meta.url));
 const {scene:root}=await loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'');
 const {items,meshes,hit}=makeCurtains({THREE,root,edition:'ABCDE'[i]});
 assert.equal(items.length,[8,8,8,6,2][i]);
 const stored=new Map(),opaque=[];
 root.traverse(o=>{
  if(!o.isMesh)return;
  if(!o.material.transparent)opaque.push(o);
  if(!/^(WindowsUpper|TeaRoom|WestLounge)$/.test(o.parent.parent?.name))return;
  const p=o.geometry.attributes.position;
  stored.set(o,p.array.slice());
 });
 const ray=new THREE.Raycaster();
 function visible(item){
  const eye=new THREE.Vector3(...item.view[0]);
  return meshes.some(o=>{
   if(hit({object:o})!==item)return false;
   ray.set(eye,o.position.clone().sub(eye).normalize());
   const target=ray.intersectObject(o,false)[0],front=ray.intersectObjects(opaque,false)[0];
   return target&&(!front||target.distance<front.distance+.085);
  });
 }
 for(const item of items){
  assert(visible(item),item.zh+' hidden when open');
  assert(item.set(false)&&item.update(.32));
  assert(item.set(true)&&!item.update(2));
  item.set(false);
  assert.equal(item.update(2),false);
  assert.equal(item.aperture,0);
  root.updateMatrixWorld(true);
  assert(visible(item),item.zh+' hidden when closed');
 }
 // A missed vertex in a shared batch can turn a cord into a long spike.
 for(const [o,before] of stored){
  const g=o.geometry,p=g.attributes.position,index=g.index.array;
  const stride=p.data?.stride??3,offset=p.offset??0;
  const scale=o.matrixWorld.elements[0]*48.775;
  for(let a=0;a<index.length;a++){
   const u=index[a]*stride+offset,v=index[a%3===2?a-2:a+1]*stride+offset;
   for(let axis=0;axis<3;axis++){
    const delta=(p.array[u+axis]-before[u+axis])-(p.array[v+axis]-before[v+axis]);
    assert(Math.abs(delta*scale)<10,o.name+' detached triangle');
   }
  }
 }
 for(const item of items){item.set(true);item.update(2)}
 for(const [o,before] of stored)assert.deepEqual(o.geometry.attributes.position.array,before,o.name);
 console.log(id,items.length,'window treatments, clear views, reversal and geometry OK');
}
