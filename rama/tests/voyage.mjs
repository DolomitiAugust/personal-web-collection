// node tests/voyage.mjs · coastal trial, axial crossing and island stair.
// The canvas stubs affect texture artwork only. Use the real geometry.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {voyage,project,stops,realTime,realStep,naturalDuration,duration,voyageLabel,radius,datum,chart} from '../voyage.js';
import {build} from '../model.js';
import {lookout} from '../lookout.js';
import {resolution} from '../resolution.js';
import {makeClearance} from '../clearance.js';
import {spatialIndex,sweeper} from '../collision.js';
import {traveller} from '../travel.js';
import data from '../map.json' with {type:'json'};

const close=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b);
const at=t=>voyage(t);
close(data.island.x/8,datum);
close(data.landing.x/8,datum);
close(at(0).x,-4.9961);
close((at(0).a-datum)*8000,-80.32);
close((at(26).a-at(49).a)*radius,500);
close((at(83).a-at(60).a)*radius,500);
close(realTime(83)-realTime(26),330);
close(at(60).speed*3.6,12);
close(at(154).seconds,600);close(at(244).seconds,1200);
close(at(291).x,-1.51436);close(at(291).speed,0);
close((at(291).a-datum)*8000,7);
for(let s=0;s<naturalDuration;s+=1.13)close(realTime(realStep(0,s)),s);
assert.equal(realStep(0,naturalDuration),duration);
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
const camera=new T.PerspectiveCamera(54,16/9,.001,300);
const stage=new T.Scene(),boat=resolution(stage,camera,data);
const h=makeClearance(data,vessel,lookout(data));
let site;
h.cast=sweeper((...args)=>{h.each(...args);if(site)site(...args);});
const pilot=traveller(data,h);
vessel.getObjectByName('Resolution').visible=false;

for(const t of [...Object.values(stops),197,201,365,388,415,0]){
  const p=at(t);project(camera,p);boat(p);
  stage.updateMatrixWorld();
  stage.traverseVisible(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
}
let prev,prior,maxTurn=0,maxLift=0,checked=0;
for(let i=0;i<=duration*20;i++){
  const t=i/20,p=at(t);
  project(camera,p);
  assert.ok(voyageLabel(p,z=>z).every(s=>s&&!s.includes('NaN')));
  if(prev&&t!==16&&t!==96){
    const turn=prev.angleTo(camera.quaternion)*20;
    maxTurn=Math.max(maxTurn,turn);
    assert.ok(turn<1.35,'Head turn at '+t+' = '+turn);
    assert.ok(prior.eye.distanceTo(p.eye)<.0019,'Jump at '+t);
    assert.ok(prior.center.distanceTo(p.center)<.0019,'Vessel jump at '+t);
  }
  if(t>=102&&t<=291)assert.ok(p.x>=prior.x-1e-10);
  if(t>=327&&t<=375)assert.ok(p.step>=prior.step-1e-9);
  if(t===186)assert.ok(camera.getWorldDirection(new T.Vector3()).dot(camera.up)>.999);
  if(t===365){
    const above=radius-Math.hypot(p.eye.y,p.eye.z)*1000;
    assert.ok(above<87&&above>86.78);
  }
  if(t===394)close(p.eye.distanceTo(chart(-1494.644,145,88.68)),0);
  prev=camera.quaternion.clone();prior=p;

  // A full index of the moving mesh at representative headings, plus
  // all the entry/exit steps and a 50 ms sweep of the entire stone stair.
  if(t<291&&i%100!==0&&![16,49,60,83,94,96,145,186,200,222,269,287,290].includes(t))continue;
  if(t<=291||t===293||t===299){
    boat(p,true);site=spatialIndex(boat.solids);
  }
  assert.ok(pilot.dismount(camera),'Cannot dismount at '+t);
  pilot.project(camera);
  const lift=camera.position.distanceTo(p.eye)*1000;
  assert.ok(lift<1.15,'Unexpected jump '+lift+' at '+t);
  maxLift=Math.max(maxLift,lift);
  const {x,y,z}=camera.position;
  assert.equal(h.cast(x,Math.atan2(z,y),Math.hypot(y,z),0,0,0).time,1);
  checked++;
}
boat(null);
console.log('Voyage passed',{duration,naturalDuration,maxTurn,maxLift,checked});
