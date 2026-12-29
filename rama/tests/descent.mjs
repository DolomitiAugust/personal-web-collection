// Run with node tests/descent.mjs. Camera, speed and dismount on the actual model.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {build} from '../model.js';
import {makeClearance} from '../clearance.js';
import {traveller} from '../travel.js';
import {sample,length,climb,slides,crossings,steps,offRail,plain,sway} from '../descent-path.js?v=14';
import {ride,project,timeAt,ticks,duration,stops,naturalDuration,realStep} from '../descent-motion.js';
import {climber} from '../climber.js';
import {trail} from '../trail.js';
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

// Exercise both rigs on either side of the ladder, the dismount and
// the last tread, including a seek while braking.
const scene=new T.Scene(),suit=climber(scene),party=trail(scene,camera);
for(const m of [0,climb.from+1,climb.to-4,...slides.map(s=>s.from+3),
  offRail.from+.2,steps.from+1,plain.from-.1,plain.from+.1,length,steps.from,0]){
  const p=ride(timeAt(m),1,.5);
  project(camera,p,0,0,false);
  suit(p);party(p);
  scene.updateMatrixWorld();
  scene.traverseVisible(o=>{
    assert.ok(o.matrixWorld.elements.every(Number.isFinite),o.name);
    if(o.isSkinnedMesh)for(const bone of o.skeleton.bones)
      assert.ok(bone.matrixWorld.elements.every(Number.isFinite));
  });
}
suit(null);party(null);
assert.ok(scene.children.every(o=>!o.visible));
for(const hz of [5,24,60]){
  let t=0;
  for(let i=0;i<hz*100;i++)t=realStep(t,1/hz);
  assert.ok(Math.abs(t-realStep(0,100))<1e-7);
}
assert.equal(realStep(0,naturalDuration),duration);
assert.equal(slides.length,5);
assert.equal(crossings.length,5);
assert.equal(ticks.length,8);
assert.equal(steps.size,1000);
assert.ok(ride(stops.steps).stride<0);
assert.equal(ride(stops.ladder).kind,'ladder');
assert.equal(ride(stops.rail).kind,'slide');
assert.equal(ride(stops.fifth).flight,5);
assert.equal(ride(stops.plain).flight,6);
assert.ok(ride(duration).eye.distanceTo(new T.Vector3(-19.968,-7.99831,0))<1e-9);
assert.ok(Math.abs(sample(climb.to).gravity-.056)<.001);
assert.ok(Math.abs(sample(length).gravity-.559)<.001);
const gap=sample(climb.from+45.5*.9757);
assert.ok(sway(gap)>0&&sway(gap)<.00008);
assert.ok(slides[0].size>1000);
assert.ok(plain.from>10000);
for(const [i,leg] of slides.entries()){
  // The first rail run takes under two minutes at the natural rate.
  let seconds=0;
  for(let d=.5;d<leg.size;d++){
    const p=ride(timeAt(leg.from+d));
    assert.equal(p.flight,i+1);
    assert.ok(p.speed>=p.rate&&p.rate<=13);
    seconds+=1/p.rate;
  }
  if(!i)assert.ok(seconds>80&&seconds<120);
}
const entry=sample(0);
pilot.go('alpha');
pilot.follow(550.5,.055,-.12);
pilot.project(camera);
assert.ok(camera.position.distanceTo(entry.eye)<.00002);

let maxLift=0;
function dismount(m){
  const pose=ride(timeAt(m));
  assert.ok(Math.abs(pose.metres-m)<1e-7);
  project(camera,pose,.17,.12,false);
  const before=camera.getWorldDirection(new T.Vector3());
  assert.ok(pilot.dismount(camera),'Standing clearance at '+m);
  pilot.project(camera);
  const {x,y,z}=camera.position;
  const shift=pose.eye.distanceTo(camera.position)*1000;
  maxLift=Math.max(maxLift,shift);
  assert.ok(shift<2.001&&x===pose.eye.x);
  assert.ok(before.dot(camera.getWorldDirection(new T.Vector3()))>.999);
  assert.equal(h.cast(x,Math.atan2(z,y),Math.hypot(y,z),0,0,0).time,1);
}
for(let m=0;m<length;m+=1.125)dismount(m);
for(const part of [climb,...crossings,...slides,offRail,steps,plain]){
  for(const t of [part.from,part.to]){
    const prev=sample(t-.001),next=sample(t+.001);
    assert.ok(prev.eye.distanceTo(next.eye)<.0000021,'Discontinuity at '+t);
    for(let j=-50;j<=50;j++)dismount(Math.min(length,t+j*.04));
  }
}
dismount(length);
assert.ok(pilot.grounded);
pilot.go('foot');
assert.ok(pilot.grounded);
console.log('Alpha ladder, five rails and plain passed. Maximum stand correction (m)',maxLift);
