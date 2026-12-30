// node tests/shore.mjs — exercise the actual projected route, clearance
// mesh and reversible clocks. Only 2D paint is stubbed in Node.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {build} from '../model.js';
import {makeClearance} from '../clearance.js';
import {traveller} from '../travel.js';
import {shore,project,length,duration,stops,realTime,naturalDuration,realStep,impact,
  strike,source,island} from '../shore.js';
import {ocean,updateIce} from '../ocean.js';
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

const p=shore(52.5);
close(p.optic,18);
close(shore(52.5,true).optic,1);
close(shore(79.4).optic,6);
close(shore(79.4,true).optic,1);
close(shore(111).step,0);
close(shore(143-1e-6).step,250);
close(shore(187).step,250);
close(shore(203).step,0);
close(shore(158).height,.69);
close(shore(impact).fracture,0);
close(strike.distanceTo(shore(impact).ground)*1000,.42);
close(island.x-p.eye.x,5.00076);
assert.ok(realTime(143)-realTime(111)<60);
const sea=data.projection.referenceRadius+data.sea.northCliff;
close(sea,8.05);
close(Math.hypot(strike.y,strike.z),sea,1.8e-5);
const lightRay=new T.Ray(source,p.eye.clone().sub(source).normalize());
const axisDistance=new T.Vector3();
for(const ground of [p.ground,p.peter,p.boris]){
  // The beam crosses the same 8.05 km cylinder as the rendered ice.
  const dir=ground.clone().addScaledVector(p.up,.00168).sub(source);
  lightRay.direction.copy(dir).normalize();
  let lo=dir.length(),hi=lo+.3;
  for(let i=0;i<36;i++){
    const at=(lo+hi)/2,hit=lightRay.at(at,axisDistance);
    if(Math.hypot(hit.y,hit.z)<sea)lo=at;else hi=at;
  }
  assert.ok(axisDistance.x>-4.877&&axisDistance.x< -4.86);
}
const water=ocean(data);
updateIce(water,shore(160));
const u=water.uniforms;
assert.ok(u.iceStrike.value.w>0);
updateIce(water,p);
assert.ok(u.iceStrike.value.w<0);
updateIce(water,null);
assert.equal(u.iceBeam.value.w,0);

let maxLift=0;
function release(p){
  project(camera,p,.32,.27);
  const before=direction();
  assert.ok(pilot.dismount(camera),'blocked at '+p.time);
  camera.zoom=1;
  pilot.project(camera);
  const {x,y,z}=camera.position;
  maxLift=Math.max(maxLift,p.eye.distanceTo(camera.position)*1000);
  assert.ok(maxLift<=2.001&&p.eye.x===x);
  assert.ok(before.dot(direction())>.999);
  assert.equal(h.cast(x,Math.atan2(z,y),Math.hypot(y,z),0,0,0).time,1);
}
for(const at of Object.values(stops))release(shore(at));
let prev,prevAim,seconds=0;
const steps=new Set();
for(let i=0;i<=duration*120;i++){
  const t=i/120,p=shore(t);
  project(camera,p);
  const aim=direction();
  if(i){
    assert.ok(aim.angleTo(prevAim)<.022,'abrupt turn at '+t);
    assert.ok(p.eye.distanceTo(prev.eye)<.0036,'jump at '+t);
    assert.ok(p.metres+1e-9>=prev.metres);
    assert.ok(realTime(t)>seconds);
    close(realStep(prev.time,realTime(t)-seconds),t);
  }
  if(p.kind==='stair')steps.add(Math.min(249,Math.floor(p.step)));
  if(!i||prev.kind!==p.kind||i%12===0||p.step>0&&i%3===0)release(p);
  prev=p;prevAim=aim;seconds=realTime(t);
}
assert.equal(steps.size,250);
close(prev.metres,length);
close(seconds,naturalDuration);
close(realStep(0,naturalDuration+1),duration);
console.log('Cliff, shadows, steps, ice, rewind and takeover passed',{length,duration,naturalDuration,maxLift});
