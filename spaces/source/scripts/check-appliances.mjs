// Check against the quantised models actually opened by the visitor.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {makeAppliances} from '../src/appliance-controls.js';

// The readout uses a 2D canvas. The browser test covers actual pixels.
globalThis.document={createElement:()=>({
 getContext:()=>({fillRect(){},fillText(){},beginPath(){},moveTo(){},lineTo(){},fill(){}})
})};
globalThis.self=globalThis;
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
loader.register(()=>({name:'NoImages',loadTexture:()=>Promise.resolve(new THREE.Texture())}));
const homes=['walnut-house','fourth-floor-milano','fourth-floor-wabi','fourth-floor-song','fourth-floor-paris'];
for(const [i,id] of homes.entries()){
 const data=await readFile(new URL('../scenes/'+id+'/walk.glb',import.meta.url));
 const {scene:root}=await loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'');
 const scene=new THREE.Scene();
 scene.add(root);
 const {items,meshes,hit}=makeAppliances({THREE,scene,edition:'ABCDE'[i]});
 assert.deepEqual(items.map(item=>item.kind),i===3?['washer','dryer','hob']:['washer','hob']);
 root.updateMatrixWorld(true);
 const opaque=[];
 root.traverse(o=>{if(o.isMesh&&!o.material.transparent)opaque.push(o)});
 for(const item of items){
  const from=new THREE.Vector3(...item.view[0]);
  const dir=new THREE.Vector3(...item.view[1]).sub(from).normalize();
  const ray=new THREE.Raycaster(from,dir);
  const target=ray.intersectObjects(meshes,false)[0];
  assert(target && hit(target)===item,id+' '+item.kind+' not picked');
  ray.far=target.distance-.035;
  assert(!ray.intersectObjects(opaque,false).length,id+' '+item.kind+' blocked');
  const before=scene.children.length;
  assert(!item.on&&!item.tick(.03));
  item.set(true);
  assert(item.on&&item.tick(.03));
  const model=scene.children[before];
  assert(model.visible);
  assert.equal(model.children.length,i===4&&item.kind==='hob'?3:2);
  item.set(false);
  assert(!model.visible&&!item.tick(.03));
  item.set(true);
  assert.equal(scene.children.length,before+1);
  assert(model.visible);
 }
 items[0].set(false);
 assert(items.slice(1).every(item=>item.on));
 console.log(id,items.length,'appliances, line of sight, independent switches and reuse OK');
}
