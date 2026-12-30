// node tests/spring.mjs — exercise the actual projected route, clearance
// mesh and reversible clocks. Only 2D paint is stubbed in Node.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {build} from '../model.js';
import {makeClearance} from '../clearance.js';
import {traveller} from '../travel.js';
import {spring,project,duration,stops,realTime,naturalDuration,realStep,ignition} from '../spring.js';
import {halfSteps} from '../ascent-gear.js';
import {alphaCamp} from '../alpha-camp.js';
import {centre,floes,updateBreakup} from '../floes.js';
import {ocean} from '../ocean.js';
import {searchlights} from '../searchlight.js';
import {spatialIndex,sweeper} from '../collision.js';
import data from '../map.json' with {type:'json'};

const blank=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});
const gradient=()=>({addColorStop(){}});
globalThis.document={createElement(){
  const canvas={},ctx=new Proxy({canvas,createImageData:blank,
    getImageData:(x,y,w,h)=>blank(w,h),createLinearGradient:gradient,
    createRadialGradient:gradient},{get:(o,k)=>o[k]||(()=>{})});
  canvas.getContext=()=>ctx;return canvas;
}};
const {vessel,open}=build(data);
open(false);
const h=makeClearance(data,vessel),pilot=traveller(data,h);
const camera=new T.PerspectiveCamera(61,16/9,.001,300);
const direction=()=>camera.getWorldDirection(new T.Vector3());
const close=(a,b,eps=1e-7)=>assert.ok(Math.abs(a-b)<eps,a+' != '+b);


const scene=new T.Scene(),camp=alphaCamp(scene,camera);
let hits=[0,0];
for(const time of [0,6,13,21,28,36,70,99,116,122]){
  const p=spring(time);
  camp(p);
  const cast=sweeper(spatialIndex([camp.solids]));
  const {x}=p.eye;
  assert.equal(cast(x,Math.PI,7.99832,0,0,0).time,1);
  for(const [i,d] of [-.005,.005].entries())
    if(cast(x,Math.PI,7.99832,0,d,0).time<1)hits[i]++;
}
assert.ok(hits.every(n=>n>0));
camp(null);
const water=ocean(data),breakup=floes(scene),group=scene.children.at(-1);
const lamp=searchlights(new T.Group());
close(lamp.targets[1].distanceTo(centre),0);
const p=spring(70);
close(spring(44).beam.setX(0).dot(p.beam),0);
close(p.beam.distanceTo(centre),0);
close(p.optic,52);
close(spring(70,true).optic,1);
assert.ok(p.eye.distanceTo(centre)>21);
updateBreakup(water,p);breakup(p);
assert.equal(water.uniforms.springBeam.value.w,70);
assert.ok(group.visible&&group.children[1].visible&&!group.children[2].visible);
breakup(spring(80));
assert.ok(group.children[2].visible);
breakup({...p,eye:centre});
assert.ok(!group.visible);
updateBreakup(water,null);breakup(null);
assert.ok(water.uniforms.springBeam.value.w<0);
close(spring(122).eye.distanceTo(spring(122-1e-9).eye),0);
close(realTime(196)-realTime(188),3600);
close(realTime(228)-realTime(223),1800);
close(spring(232).rung,0);
close(spring(ignition).rung,1250);
close(spring(ignition).light,0);
close(spring(ignition+.74).light,1);
close(spring(ignition+.74,true).flash,0);
assert.ok(spring(ignition).silent&&spring(duration).silent);
assert.ok(!spring(ignition-1).silent);
assert.equal(new Set(Object.values(stops)).size,Object.keys(stops).length);

const extra=halfSteps(scene);
assert.equal(extra.count,749);
const ladderCast=sweeper(spatialIndex([extra]));
let maxLift=0;
function release(p){
  project(camera,p,.32,.27);
  const before=direction();
  assert.ok(pilot.dismount(camera),'blocked at '+p.time);
  camera.zoom=1;
  pilot.project(camera);
  const {x,y,z}=camera.position;
  maxLift=Math.max(maxLift,p.eye.distanceTo(camera.position)*1000);
  assert.ok(maxLift<=2.001&&Math.abs(p.eye.x-x)<1e-7,'shift at '+p.time);
  assert.ok(before.dot(direction())>.999,'look at '+p.time);
  if(p.time>=128)assert.equal(ladderCast(x,Math.atan2(z,y),Math.hypot(y,z),0,0,0).time,1);
  assert.equal(h.cast(x,Math.atan2(z,y),Math.hypot(y,z),0,0,0).time,1);
}
for(const at of Object.values(stops))release(spring(at));
let prev,prevAim,seconds=0;
const flights=new Set(),rungs=new Set();
for(let i=0;i<=duration*120;i++){
  const t=i/120,p=spring(t);
  project(camera,p);
  const aim=direction();
  if(i){
    assert.ok(aim.angleTo(prevAim)<.02,'abrupt turn at '+t);
    assert.ok(p.eye.distanceTo(prev.eye)<.00315,'jump at '+t);
    assert.ok(p.travel+1e-9>=prev.travel);
    assert.ok(realTime(t)>seconds);
    close(realStep(prev.time,realTime(t)-seconds),t);
  }
  if(p.kind==='treads')flights.add(p.flight);
  if(p.kind==='ladder')rungs.add(Math.floor(p.rung));
  if(!i||prev.kind!==p.kind||i%12===0||p.kind==='ladder'&&i%3===0)release(p);
  prev=p;prevAim=aim;seconds=realTime(t);
}
assert.deepEqual([...flights],[5,4,3,2,1]);
assert.equal(rungs.size,1251);
close(seconds,naturalDuration);
close(realStep(0,naturalDuration+1),duration);
console.log('Camp, ice, five flights, ladder, dawn and takeover passed',
  {metres:prev.travel,duration,naturalDuration,maxLift});
