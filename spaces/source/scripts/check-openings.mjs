// Run from spaces/source with node scripts/check-openings.mjs after packing walk.glb.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';

globalThis.self=globalThis;
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
loader.register(()=>({name:'NoImages',loadTexture:()=>Promise.resolve(new THREE.Texture())}));

// Load the actual browser modules, including their JSON imports, without
// starting the viewer. Editions C–E share the same door and window code.
const homes=['walnut-house','fourth-floor-milano','fourth-floor-wabi','fourth-floor-song','fourth-floor-paris'];
async function controls(i){
 const src=j=>fileURLToPath(new URL('../scenes/'+homes[j]+'/src/',import.meta.url));
 const bundle=await build({entryPoints:[src(Math.min(i,2))+'doors.js'],bundle:true,write:false,format:'esm'});
 const {makeDoors}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
 const {makeCasements}=await import('../scenes/'+homes[Math.min(i,1)]+'/src/casements.js');
 return {makeDoors,makeCasements};
}

function drive(item,on){
 assert(item.set(on),item.en);
 assert(item.update(.3),item.en+' skipped animation');
 assert(item.aperture>0&&item.aperture<1,item.en+' missing partial opening');
 assert.equal(item.update(.5),false,item.en);
 assert.equal(item.aperture,Number(on),item.en+' wrong aperture');
 assert.equal(item.on,on);
}

function checkDoors(root,plan,makeDoors){
 const eye={position:new THREE.Vector3(-2,1,-2)};
 const {items,meshes,hit}=makeDoors({THREE,root,plan,eye});
 assert.equal(items.length,13);
 const vertices=items.map(()=>[]),p=new THREE.Vector3();
 for(const object of meshes){
  const {index,attributes:{position}}=object.geometry,owner=new Map();
  for(let i=0;i<index.count;i+=3){
   const id=items.indexOf(hit({object,faceIndex:i/3}));
   assert(id>=0,'Unbound door face: '+object.material.name);
   for(let j=i;j<i+3;j++){
    const v=index.getX(j);
    if(owner.has(v))assert.equal(owner.get(v),id,'Vertex shared by independent doors');
    else owner.set(v,id);
   }
  }
  for(const [v,id] of owner){
   const world=()=>p.fromBufferAttribute(position,v).applyMatrix4(object.matrixWorld);
   vertices[id].push({world,open:world().clone()});
  }
 }
 for(const [i,item] of items.entries()){
  const {axis,center:[x,z],opening,kind}=plan.doors[i];
  drive(item,false);
  root.updateMatrixWorld(true);
  let travel=0;
  for(const {world,open} of vertices[i]){
   const q=world(),dx=Math.abs(q.x*1000-x),dz=Math.abs(q.z*1000-z);
   const [along,across]=axis==='x'?[dx,dz]:[dz,dx];
   assert(along<=opening/2+1&&across<=(kind==='double'?185:126),item.en+' outside closed span');
   travel=Math.max(travel,q.distanceTo(open));
  }
  assert(travel>.5,item.en+' did not move');
  drive(item,true);
  root.updateMatrixWorld(true);
  for(const {world,open} of vertices[i])assert(world().distanceTo(open)<.001,item.en+' drifted');
 }
}

function checkWindows(root,makeCasements){
 const sashes=[];
 root.traverse(o=>{if(Number.isFinite(o.userData.openAngle))sashes.push(o)});
 const {items,hit}=makeCasements(THREE,sashes);
 assert.equal(items.length,18);
 for(const [i,sash] of sashes.entries()){
  const item=items[i],angle=sash.userData.openAngle;
  let glass=false;
  sash.traverse(object=>{
   if(!object.isMesh)return;
   assert.equal(hit({object})===item,true,item.en+' wrong pick owner');
   if(/^(glass|frost)$/.test(object.material.name))glass=true;
  });
  assert(glass&&Math.abs(angle)>.2,item.en);
  for(const on of [true,false,true]){
   drive(item,on);
   assert(Math.abs(sash.rotation.y-(on?angle:0))<1e-6,item.en);
  }
 }
}

for(const [i,id] of homes.entries()){
 const base=new URL('../scenes/'+id+'/',import.meta.url);
 const plan=JSON.parse(await readFile(new URL('model/plan.json',base)));
 const data=await readFile(new URL('walk.glb',base));
 const {scene:root}=await loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'');
 const {makeDoors,makeCasements}=await controls(i);
 checkDoors(root,plan,makeDoors);
 checkWindows(root,makeCasements);
 console.log(id,'13 doors and 18 casements OK');
}
