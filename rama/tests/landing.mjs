// Run with node tests/landing.mjs. Drive the guided walk through the
// actual collision mesh, including reverse seeks and manual hand-off.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {build} from '../model.js';
import {makeClearance} from '../clearance.js';
import {traveller} from '../travel.js';
import {advance,outer,gallery,inner,balcony,release,end,passage,station,sight} from '../passage.js';
import data from '../map.json' with {type:'json'};

const pixels=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});
const gradient=()=>({addColorStop(){}});
globalThis.document={createElement(){
  const canvas={},ctx=new Proxy({canvas,createImageData:pixels,
    getImageData:(x,y,w,h)=>pixels(w,h),createLinearGradient:gradient,
    createRadialGradient:gradient},{get:(o,k)=>o[k]||(()=>{})});
  canvas.getContext=()=>ctx;return canvas;
}};
const {vessel,open}=build(data);
const town=vessel.getObjectByName('Settlements'),barrel=vessel.getObjectByName('Outer barrel');
open(false,'hull');
assert.ok(!town.visible&&barrel.visible);
open(false,'passage');
const h=makeClearance(data,vessel),pilot=traveller(data,h);
const camera=new T.PerspectiveCamera(61,16/9,.00015,300);
for(const [at,metres] of [[outer,1],[gallery,18],[inner,518],[balcony,536],[release,550.5],[end,550.5]]){
  assert.equal(station(at),metres);
}
assert.equal(advance(release-.05,4),release);
assert.equal(advance(end-.05,2),end);
assert.equal(passage(release).stage,'ready');
assert.equal(passage(end).stage,'dark');

function verify(at){
  const {metres}=passage(at);
  open(false,metres<534?'passage':null);
  const [yaw,pitch]=sight(at);
  pilot.follow(metres,yaw,pitch);
  pilot.project(camera);
  const {x,y,z}=camera.position;
  assert.ok(Math.abs((25+x)*1000-metres)<.002,'Reached '+metres);
  assert.ok(pilot.grounded&&Math.abs(z)<1e-7&&Math.abs(y+.059)<.00003);
  assert.ok(h.cast(x,Math.atan2(z,y),Math.hypot(y,z),0,0,0).time>0);
  assert.equal(town.visible,metres>=534);
}
for(const hz of [5,30,120]){
  pilot.go('alpha');
  const turns=new Set();
  for(let t=outer;t<release;t=advance(t,1/hz)){
    verify(t);
    if(passage(t).count)turns.add(passage(t).count);
  }
  assert.deepEqual([...turns],[1,2,3,4,5,6]);
  verify(release);
}
for(const t of [end,outer,gallery,release,inner,outer,release+5.5,release+11,release+18,release]){
  verify(t);
  const before=camera.position.clone(),rotation=camera.quaternion.clone();
  pilot.move(0,0,0,1/30);pilot.project(camera);
  assert.ok(before.distanceTo(camera.position)<1e-8&&Math.abs(rotation.dot(camera.quaternion))>.9999999);
}
open(true);
assert.ok(town.visible);
console.log('Six drums, 500 m gallery, platform, replay, reverse seeks and manual hand-off passed');
