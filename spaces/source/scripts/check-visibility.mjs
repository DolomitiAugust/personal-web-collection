// From spaces/source: node scripts/check-visibility.mjs
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {WebGLShadowMap} from 'three/src/renderers/webgl/WebGLShadowMap.js';
import {interiorCamera} from '../src/interior-camera.js';

// Use Three's actual shadow-pass traversal. Only the GPU calls are stubbed.
const noop=()=>{},casters=[];
const shadows=new WebGLShadowMap({
 getRenderTarget:noop,getActiveCubeFace:noop,getActiveMipmapLevel:noop,setRenderTarget:noop,clear:noop,
 state:{setBlending:noop,setScissorTest:noop,viewport:noop,
  buffers:{depth:{getReversed:()=>false,setTest:noop},color:{setClear:noop}}},
 renderBufferDirect:(_camera,_scene,_geo,_material,mesh)=>casters.push(mesh.id)
},{update:o=>o.geometry},{maxTextureSize:2048});
shadows.enabled=true;
const sun=new THREE.DirectionalLight();
sun.position.set(5.7,13.5,24);sun.target.position.set(11,0,7);
sun.updateMatrixWorld();sun.target.updateMatrixWorld();
Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:48});
sun.shadow.camera.layers.enable(1);

globalThis.self=globalThis;
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
loader.register(()=>({name:'NoImages',loadTexture:()=>Promise.resolve(new THREE.Texture())}));
const px=([x,z,h])=>new THREE.Vector3((x-24)/48.775,h,(z-23.5)/48.775);
const homes=['walnut-house','fourth-floor-milano','fourth-floor-wabi','fourth-floor-song','fourth-floor-paris'];
for(const [i,id] of homes.entries()){
 const base=new URL('../scenes/'+id+'/',import.meta.url);
 const json=async name=>JSON.parse(await readFile(new URL(name+'.json',base)));
 const {indoorVisibility}=await import('../scenes/'+homes[Math.min(i,1)]+'/src/visibility.js');
 const bytes=await readFile(new URL('walk.glb',base));
 const {scene:root}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'');
 const {rooms,edition}=await json('scene');
 const [from,to,lens]=i===0?(await import('../scenes/walnut-house/src/walk-views.js')).nightCameras.get(2).slice(1):
  i===1?(await import('../scenes/fourth-floor-milano/src/walk-views.js')).roomViews[0].slice(1):
  (await json('model/layout')).cameras[rooms[0].id];
 const eye=new THREE.PerspectiveCamera(55,1,.025,240);
 eye.position.copy(px(from));eye.lookAt(px(to));eye.updateMatrixWorld();
 const framing=interiorCamera(eye,{matches:false});
 framing.preset(lens);framing.resize(1.5);
 const frustum=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse));
 const visibility=indoorVisibility(THREE,root,(await json('model/plan')).walls);
 const meshes=[];
 root.traverse(o=>{
  if(/^(CutCaps|WallCaps|CapsLow|LowCaps|WallCut)/i.test(o.name))o.visible=false;
  if(!o.isMesh)return;
  o.castShadow=!o.material.transparent&&o.parent?.name!=='Floor';
  o.layers.enable(7); // Regression: restoring the default layer alone loses extra memberships.
  meshes.push(o);
 });
 function triangles(){
  let n=0;
  root.traverseVisible(o=>{
   if(o.isMesh&&eye.layers.test(o.layers)&&frustum.intersectsObject(o))n+=o.geometry.index.count/3;
  });
  return n;
 }
 function shadowIds(){
  casters.length=0;shadows.render([sun],root,eye);
  return casters.slice();
 }
 const state=()=>meshes.map(o=>[o.visible,o.layers.mask]);
 const original=state(),before=triangles(),expected=shadowIds();
 visibility.hide(eye);
 const after=triangles();
 assert(after>0&&after<before,id+' did not cull any in-frustum furniture');
 assert.deepEqual(shadowIds(),expected,id+' changed the shadow pass');
 assert(expected.some(n=>!eye.layers.test(root.getObjectById(n).layers)),id+' missing shadow-only caster');
 visibility.restore();
 assert.deepEqual(state(),original,id+' did not restore visibility and layers');
 assert.equal(triangles(),before);
 console.log(edition,before,'->',after,'candidate triangles;',expected.length,'shadow draws preserved');
}
