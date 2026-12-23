// Validate picking, motion and collision against the packed meshes shipped to visitors.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {makeCabinets} from '../src/cabinet-controls.js';

globalThis.self=globalThis;
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
loader.register(()=>({name:'NoImages',loadTexture:()=>Promise.resolve(new THREE.Texture())}));
const homes=['walnut-house','fourth-floor-milano','fourth-floor-wabi','fourth-floor-song','fourth-floor-paris'];
for(const [i,id] of homes.entries()){
  const data=await readFile(new URL('../scenes/'+id+'/walk.glb',import.meta.url));
  const {scene:root}=await loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'');
  const scene=new THREE.Scene(),eye=new THREE.PerspectiveCamera(96,.48,.025,200);
  scene.add(root);
  const edges=[];
  function furnitureEdge(){
    const idx=edges.length;
    edges.push([]);
    return (...edge)=>{edges[idx]=edge};
  }
  const edition='ABCDE'[i];
  const {items,meshes,hit}=makeCabinets({THREE,root,scene,eye,edition,furnitureEdge});
  assert.equal(items.length,[5,4,4,4,4][i]);
  const opaque=[],stored=new Map();
  root.traverse(o=>{if(o.isMesh&&!o.material.transparent)opaque.push(o)});
  for(const group of ['Kitchen','Dining','Bedroom05']){
    root.getObjectByName(group).traverse(o=>{
      if(!o.isMesh)return;
      const a=o.geometry.attributes.position;
      stored.set(a,Buffer.from(a.array.slice().buffer));
    });
  }
  const active=()=>edges.filter(e=>e.some(Boolean)).length;
  for(const item of items){
    eye.position.set(...item.view[0]);
    eye.lookAt(...item.view[1]);
    eye.updateMatrixWorld();
    const checkView=(center=false)=>{
      const p=item.point.clone().project(eye);
      assert(Math.abs(p.x)<1&&Math.abs(p.y)<1,item.zh+' off screen');
      const ray=new THREE.Raycaster();
      ray.setFromCamera(center?new THREE.Vector2(0,0):p,eye);
      const primary=ray.intersectObjects(meshes,false)[0];
      assert(primary&&hit(primary)===item,item.zh+' not picked');
      ray.far=primary.distance-.01;
      assert(!ray.intersectObjects(opaque,false).length,item.zh+' occluded');
    };
    checkView();
    checkView(true);
    assert(item.set(true)&&item.update(.24)&&item.aperture>0&&item.aperture<1);
    assert(item.set(false)&&!item.update(2)&&item.aperture===0);
    assert(item.set(true)&&!item.update(2)&&item.aperture===1);
    checkView();
    const sliding=edition==='C'&&item.kind==='cabinet';
    assert.equal(active(),sliding?0:item.kind==='drawer'?3:1);
    const changed=[...stored].filter(([a,buf])=>!buf.equals(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength)));
    assert(changed.length,item.zh+' stationary mesh');
    const opened=item.point.clone();
    assert(item.set(false)&&!item.update(2)&&!item.on&&active()===0);
    for(const [a,buf] of changed)assert(buf.equals(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength)),item.zh+' did not reset');
    eye.position.copy(opened);
    if(!sliding)assert(!item.set(true)&&!item.on,item.zh+' opened through camera');
  }
  console.log(id,items.length,'fronts, clear views, motion and collision OK');
}
