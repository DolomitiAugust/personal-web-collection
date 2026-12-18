// Run from spaces/source with node scripts/check-lighting.mjs.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {houseField} from '../src/house-light-field.js';
import {configureDaylight} from '../src/residence-daylight.js';

// A window and a filled opening on either side of a partition.
const plan={
 walls:{exterior:[],interior:[[2950,0,3050,6000]],core:[],columns:[],polygons:[],tv:[]},
 windows:[{id:'front',centerline:[1000,0,3000,0]},
          {id:'closed',centerline:[3000,0,5000,0],infilled:true}]
};
const field=houseField(THREE,plan);
const {width,height,data}=field.map.image;
const sample=(x,z,tile,channel)=>data[4*((height/4*tile+Math.floor(z/.14))*width+Math.floor(x/.14))+channel];
assert(sample(2,1,0,0)>sample(2,4,0,0));
assert.equal(sample(4,1,0,0),0);
const source={p:new THREE.Vector3(2,1,1),reach:3,power:1};
field.assign(9,source);
field.bounce([source]);
for(const c of [1,2]){
 assert(sample(2,1,3,c)>0);
 assert.equal(sample(4,1,3,c),0);
}
field.assign(9,null);
field.bounce([]);
assert.equal(sample(2,1,3,1)+sample(2,1,3,2),0);

globalThis.self=globalThis;
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
loader.register(()=>({name:'NoImages',loadTexture:()=>Promise.resolve(new THREE.Texture())}));
const px=([x,z,h])=>new THREE.Vector3((x-24)/48.775,h,(z-23.5)/48.775);
const homes=['walnut-house','fourth-floor-milano','fourth-floor-wabi','fourth-floor-song','fourth-floor-paris'];
for(const [i,id] of homes.entries()){
 const base=new URL('../scenes/'+id+'/',import.meta.url);
 const json=async file=>JSON.parse(await readFile(new URL(file+'.json',base),'utf8'));
 const {edition}=await json('scene');
 const {makeLamps}=await import(new URL(i<2?'src/lamps.js':'../fourth-floor-wabi/src/lamps.js',base));
 const buf=await readFile(new URL('walk.glb',base));
 const {scene:root}=await loader.parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'');
 const scene=new THREE.Scene(),eye=new THREE.PerspectiveCamera();
 const materials=new Set(),wash=new THREE.MeshBasicMaterial();
 root.traverse(o=>{
  if(!o.isMesh)return;
  if(o.material.name==='glow')o.material=wash;
  materials.add(o.material);
 });
 const lamps=makeLamps({THREE,scene,eye,root,px,materials,wash,edition,
  plan:await json('model/plan'),layout:i>=2?await json('model/layout'):undefined});
 const lid=new THREE.Mesh(undefined,new THREE.MeshStandardMaterial()),light=new THREE.DirectionalLight();
 const rig=configureDaylight({THREE,edition,root,scene,lid,light,lamps,fill:new THREE.HemisphereLight(),
  bounce:new THREE.HemisphereLight(),diffuse:new THREE.AmbientLight()});
 const shader={uniforms:{},vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader};
 lid.material.onBeforeCompile(shader);
 assert.equal(shader.fragmentShader.match(/houseMask\[ UNROLLED_LOOP_INDEX/g)?.length,2);
 rig('morning',true);
 const from=light.position.clone();
 rig('afternoon',true);
 assert(from.distanceTo(light.position)>10);
 rig('evening',true);
 assert.equal(light.intensity,0);
 const lights=scene.children.filter(o=>o.isPointLight||o.isSpotLight);
 assert.equal(lights.length,10);
 const lit=()=>lights.some(o=>o.visible&&o.intensity>0);
 lamps.style(true,false);
 assert(!lit());
 for(const item of lamps.items){
  eye.position.copy(item.point);
  item.set(true);
  assert(lit(),id+' '+item.zh);
  item.set(false);
  assert(!lit(),id+' '+item.zh);
 }
 lamps.style(true,true);
 assert(lit());
 lamps.style(false,true);
 assert(!lit());
 lamps.style(true,false);
 assert(!lit());
 console.log(edition,lamps.items.length,'circuits OK');
}
