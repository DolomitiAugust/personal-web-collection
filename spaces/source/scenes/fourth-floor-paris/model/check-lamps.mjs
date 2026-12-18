import plan from './plan.json' with {type:'json'};
// Run after rebuilding walk.glb. The packed file merges many fittings into
// a single mesh, so checking the switch list alone cannot detect a dead LED.
import layout from './layout.json' with {type:'json'};
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {makeLamps} from '../../fourth-floor-wabi/src/lamps.js';
import {switchLocations} from '../../fourth-floor-milano/model/joinery.mjs';

globalThis.self=globalThis;
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
loader.register(()=>({name:'NoImages',loadTexture:()=>Promise.resolve(new THREE.Texture())}));
const bytes=await readFile(new URL('../walk.glb',import.meta.url));
const {scene:root}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const scene=new THREE.Scene(),eye=new THREE.PerspectiveCamera();
const materials=new Set(),px=([x,z,h])=>new THREE.Vector3((x-24)/48.775,h,(z-23.5)/48.775);
scene.add(root);
root.traverse(o=>{
 if(!o.isMesh)return;
 materials.add(o.material);
});
const {items,style,pickMeshes,hit}=makeLamps({plan,edition:'E',layout,THREE,root,eye,scene,px,materials});
const seen=new Set();
let faces=0;
for(const object of pickMeshes){
 const {material,geometry:g}=object;
 if(!material.emissiveMap)continue;
 const circuit=i=>Math.floor(g.attributes.uv1.getX(i)*(items.length+1))-1;
 const ix=g.index.array;
 for(let i=0;i<ix.length;i+=3){
  const a=ix[i],id=circuit(a);
  assert.equal(circuit(ix[i+1]),id,'A lamp face crosses two circuits');
  assert.equal(circuit(ix[i+2]),id,'A lamp face crosses two circuits');
  assert.notEqual(id,-1);
  assert.equal(hit({object,face:{a}}),items[id]);
  seen.add(items[id]);faces++;
 }
}
// Test the first opaque surface from the room side, not just the switch's
// distance to its intended position. Joinery must not conceal a rocker.
function pick(from,to){
 const dir=to.clone().sub(from);
 const ray=new THREE.Raycaster(from,dir.clone().normalize(),.001,dir.length()+.01);
 const first=ray.intersectObject(root,true).find(h=>!h.object.material.transparent);
 return first&&hit(first)?.zh;
}
for(const [x,z,h,name] of switchLocations){
 const to=new THREE.Vector3(x/1000,h/1000,z/1000);
 const reachable=[[.45,0],[-.45,0],[0,.45],[0,-.45]].some(([u,v])=>
  pick(to.clone().add(new THREE.Vector3(u,0,v)),to)===name.replace(/^卫浴 (\d+) 镜前灯$/,'洗漱灯 $1'));
 assert(reachable,'No reachable rocker for '+name);
}
for(const [name,from,to] of [
 ['冬园吊灯',[748,562,1.97],[748,618,1.97]],
 ['餐桌枝形灯',[590,415,1.91],[555,409,1.91]],
 ['客厅枝形灯',[363,424,2.16],[355,367,2.16]]
])assert.equal(pick(px(from),px(to)),name);
const data=[...materials].find(m=>m.name==='light').emissiveMap.image.data;
for(const [i,item] of items.entries()){
 assert(seen.has(item),'No emitter for '+item.en);
 eye.position.copy(item.point);
 for(const night of [false,true]){
  style(true,night);
  assert.equal(item.on,night);
  const before=data.slice();
  item.set(!night);
  const expected=before.slice();
  expected.fill(night?0:255,(i+1)*4,(i+2)*4);
  assert.deepEqual(data,expected,item.en);
  if(!night)assert(scene.children.some(o=>(o.isPointLight||o.isSpotLight)&&o.intensity>0),'No light for '+item.en);
  style(true,!night);
  assert.equal(item.on,!night);
  style(true,night);
  assert.equal(item.on,!night);
  item.set(night);
  assert.deepEqual(data,before);
 }
}
console.log('Checked',items.length,'day/night circuits,',faces,'emissive triangles and',switchLocations.length,'wall switches.');
