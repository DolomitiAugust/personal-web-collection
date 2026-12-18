// Exercise the download/renderer handoff with real Three materials and no GPU.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';
import * as T from 'three';
import {prepareResidence} from '../src/walk-transfer.js';
import {compileFinishes} from '../src/first-light.js';
import {initialFinishes} from './initial-finishes.mjs';

async function run({inside=true,cached=false,fast=false,parallel=true,fail=false,superseded=false}={}){
  const finishes=['color map','floor normal','double blend','sheen rgba color','coat metal'];
  const events=[],sky=new T.Texture();
  let disposed=0,active=true;
  sky.addEventListener('dispose',()=>events.push('sky disposed'));
  class WebGLRenderer {
    shadowMap={};
    extensions={has:()=>parallel};
    getContext(){return {isContextLost:()=>false}}
    compile(scene,camera){
      events.push('compile');
      assert.equal(!!camera.isPerspectiveCamera,inside);
      assert.equal(scene.environment,sky);
      assert.equal(scene.children.filter(o=>o.isPointLight||o.isSpotLight).length,inside?10:0);
      const meshes=scene.children.filter(o=>o.isMesh);
      assert.equal(meshes.length,finishes.length);
      assert.equal(meshes[1].material.aoMap.channel,2);
      assert.equal(meshes[3].geometry.attributes.color.itemSize,4);
      for(const m of meshes)m.material.addEventListener('dispose',()=>disposed++);
    }
    dispose(){events.push('dispose')}
  }
  class GLTFLoader {
    setMeshoptDecoder(){return this}
    async parseAsync(){events.push('parse');return {}}
  }
  class TextureLoader {async loadAsync(){return sky}}
  const engine=Promise.resolve({THREE:{...T,TextureLoader,WebGLRenderer},GLTFLoader,compileFinishes,
    readShade:async()=>null,makeOutlook:()=>{events.push('garden');return {}}});
  const readModel=async onDownload=>{
    if(!cached)onDownload();
    if(!cached&&!fast)await delay(220);
    if(superseded)active=false;
    if(fail)throw Error('interrupted');
    return new ArrayBuffer(16);
  };
  const result=prepareResidence({engine,readModel,current:()=>active,pack:{finishes},asset:f=>f,indoor:()=>inside});
  if(fail)await assert.rejects(result,/interrupted/);
  else if(superseded)await assert.rejects(result,/Superseded/);
  else (await result).release?.();
  const warm=parallel&&!cached&&!fast;
  assert.deepEqual(events,[...(warm&&inside?['garden']:[]),...(warm?['compile']:[]),...(fail||superseded?['sky disposed','dispose']:['parse'])]);
  assert.equal(disposed,warm?finishes.length:0);
}
await Promise.all([run(),run({inside:false}),run({cached:true}),run({fast:true}),run({parallel:false}),run({fail:true}),run({superseded:true})]);
for(const key of ['walnut-house','fourth-floor-milano','fourth-floor-wabi','fourth-floor-song','fourth-floor-paris']){
  const file=name=>readFile(new URL('../scenes/'+key+'/'+name,import.meta.url));
  const flags=initialFinishes(await file('walk.glb'),await file('shade.bin'));
  assert.equal(new Set(flags).size,flags.length);
  for(const flag of ['color','floor','map','blend'])assert(flags.some(s=>s.includes(flag)),key+' missing '+flag);
  console.log(key,flags.length,'distinct finish combinations');
}
