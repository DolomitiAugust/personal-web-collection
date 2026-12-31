// Run with node tests/diagram.mjs. Track the actual canvas allocations and
// the material switch used when entering and leaving the cylinder.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {build} from '../model.js';
import {detail} from '../closeup.js';
import {interior} from '../interior.js';
import data from '../map.json' with {type:'json'};

const sheets=[];
const blank=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});
const gradient=()=>({addColorStop(){}});
globalThis.document={createElement(){
  const canvas={},ctx=new Proxy({canvas,createImageData:blank,
    getImageData:(x,y,w,h)=>blank(w,h),createLinearGradient:gradient,
    createRadialGradient:gradient},{get:(o,k)=>o[k]||(()=>{})});
  canvas.getContext=()=>ctx;
  sheets.push(canvas);
  return canvas;
}};
globalThis.matchMedia=()=>({matches:true});
const renderer={getContext:()=>({}),extensions:{has:()=>false}};
const count=()=>['1024x3072','512x2048','2048x192'].map(
  size=>sheets.filter(c=>c.width+'x'+c.height===size).length);
const {vessel,open,populate,hull,lid,section,shell}=build(data,{
  lazyHull:true,lazyDiagram:true,lazyInterior:true
});
open(false,'hull');
hull(true);
const cover=lid.children.slice();
assert.ok(lid.visible&&shell.visible&&cover.some(m=>m.name==='Outer barrel'));
assert.ok(vessel.getObjectByName('North lock 2'));
assert.equal(vessel.getObjectByName('Interior').children.length,0);
assert.equal(section.children.length,0);
assert.deepEqual(count(),[0,0,0]);

open(false,'landing');
const innerSea=lid.getObjectByName('Cylindrical Sea');
assert.ok(innerSea.visible&&vessel.getObjectByName('Alpha passage'));
populate();
populate();
assert.equal(vessel.getObjectsByProperty('name','Cylindrical Sea').length,2);
assert.equal(vessel.getObjectsByProperty('name','Alpha passage').length,1);
detail(vessel);
const cabin=interior(renderer,vessel,data,new T.DirectionalLight());
const field=vessel.getObjectByName('Northern plain');
const sea=vessel.getObjectByName('Cylindrical Sea');
const cut=vessel.getObjectByName('Longitudinal section');
assert.deepEqual(count(),[0,0,0]);

open(false,'passage');
assert.ok(!innerSea.visible);
const ground=field.material.map;
assert.ok(ground?.isCanvasTexture);
cabin.enable(true);
open(false);
hull(false);
assert.ok(innerSea.visible&&cover.every(m=>!m.visible));
assert.ok(field.material.map===ground&&sea.material.isShaderMaterial);
assert.deepEqual(count(),[1,0,0]);

open(true);
hull(true);
cabin.enable(false);
assert.ok(!lid.visible&&section.visible&&cover.every(m=>m.visible));
const water=sea.material.map;
assert.ok(water?.isCanvasTexture&&cut.material.map?.isCanvasTexture);
assert.ok(sea.material.bumpMap===water&&sea.material.emissiveMap===water);
assert.equal(field.material.emissiveMap,ground);
open(false);
cabin.enable(true);
assert.equal(field.material.map,ground);
open(true);
cabin.enable(false);
assert.equal(sea.material.map,water);
assert.deepEqual(count(),[1,1,1]);
open(false,'hull');
assert.ok(lid.visible&&!innerSea.visible&&cover.every(m=>m.visible));
console.log('Hull, entrance, indoor and cutaway texture lifetimes passed');
