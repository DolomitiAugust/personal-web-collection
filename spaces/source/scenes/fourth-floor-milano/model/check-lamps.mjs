import plan from './plan.json' with {type:'json'};
// Run after rebuilding walk.glb. The packed file merges many fittings into
// a single mesh, so checking the switch list alone cannot detect a dead LED.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {makeLamps} from '../src/lamps.js';
import {switchLocations} from './joinery.mjs';

globalThis.self=globalThis;
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
loader.register(()=>({name:'NoImages',loadTexture:()=>Promise.resolve(new THREE.Texture())}));
const bytes=await readFile(new URL('../walk.glb',import.meta.url));
const {scene:root}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const scene=new THREE.Scene(),eye=new THREE.PerspectiveCamera(),wash=new THREE.MeshBasicMaterial();
const materials=new Set(),px=([x,z,h])=>new THREE.Vector3((x-24)/48.775,h,(z-23.5)/48.775);
scene.add(root);
root.traverse(o=>{
 if(!o.isMesh)return;
 if(o.material.name==='glow')o.material=wash;
 materials.add(o.material);
});
const {items,style,pickMeshes,hit}=makeLamps({plan,edition:'B',THREE,root,eye,scene,px,materials,wash});
const seen=new Set(),point=new THREE.Vector3();
let faces=0;
for(const object of pickMeshes){
 const {material,geometry:g}=object;
 const p=g.attributes.position;
 if(!material.emissiveMap)continue;
 const circuit=i=>Math.floor(g.attributes.uv1.getX(i)*(items.length+1))-1;
 const ix=g.index.array;
 for(let i=0;i<ix.length;i+=3){
  const a=ix[i],id=circuit(a);
  assert.equal(circuit(ix[i+1]),id,'A lamp face crosses two circuits');
  assert.equal(circuit(ix[i+2]),id,'A lamp face crosses two circuits');
  if(id===-1){
   point.fromBufferAttribute(p,a).applyMatrix4(object.matrixWorld);
   // TV indicator and oven mode key are permanently powered.
   assert(point.distanceTo(px([474,396,.7]))<.05||point.distanceTo(px([572,577,1.85]))<.05,
    'Unassigned emitter at '+point.toArray());
   continue;
  }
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
  pick(to.clone().add(new THREE.Vector3(u,0,v)),to)===name);
 assert(reachable,'No reachable rocker for '+name);
}
for(const [name,from,to] of [
 ['右厅茶桌吊灯',[747,557,1.87],[747,607,1.87]],
 ['餐厅吊灯',[587,417,1.769],[535.5,417,1.769]],
 ['玄关换鞋灯',[777,305,2.15],[777,305,2.4]],
 ['左厅壁灯',[318,343,1.55],[273,343,1.55]],
 ['卡座壁灯',[526,417,1.615],[486,417,1.615]]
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
