// node tests/survey.mjs — exercise the actual projected route, clearance
// mesh and reversible clocks. Only 2D paint is stubbed in Node.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {build} from '../model.js';
import {makeClearance} from '../clearance.js';
import {traveller} from '../travel.js';
import {survey,project,length,duration,stops,realTime,naturalDuration,realStep,impacts} from '../survey.js';
import * as descent from '../descent-motion.js';
import {profile} from '../bank.js';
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
const bank=profile();
close(bank.slope,Math.PI/3);
close(bank.bank(bank.distance)[1],40);
close(bank.bank(bank.distance)[0]+bank.foot,50);
close(bank.bank(0)[1],0);
const paris=data.cities.find(c=>c.id==='paris');
close(survey(251).s/1000,paris.z-.0275);
close(survey(251).w,.74);
close(survey(248.5).height,1.31);
close(survey(103).w,1000);
close(survey(259).w,-9.44);
close(survey(259).h,1.25);
close(survey(103).h,-40);
close(survey(103).height,.69);
close(survey(123).yaw,0);
close(survey(120).pitch,.67);
for(const [i,at] of impacts.entries())close(survey(at).t,i?.72:.32);

const last=descent.ride(descent.duration);
descent.project(camera,last,0,0);
const end=direction();
const first=survey(0);
project(camera,first);
assert.ok(first.eye.distanceTo(last.eye)<1e-8);
assert.ok(direction().dot(end)>1-1e-8);

let maxLift=0;
function release(p){
  project(camera,p,.32,.27);
  const before=direction();
  assert.ok(pilot.dismount(camera),'blocked at '+p.time);
  pilot.project(camera);
  const {x,y,z}=camera.position;
  maxLift=Math.max(maxLift,p.eye.distanceTo(camera.position)*1000);
  assert.ok(maxLift<=2.001&&p.eye.x===x);
  assert.ok(before.dot(direction())>.999);
  assert.equal(h.cast(x,Math.atan2(z,y),Math.hypot(y,z),0,0,0).time,1);
}
for(const at of Object.values(stops))release(survey(at));
let prev,priorAim,seconds=0;
for(let i=0;i<=duration*120;i++){
  const t=i/120,p=survey(t);
  project(camera,p);
  const aim=direction();
  if(i){
    assert.ok(aim.angleTo(priorAim)<.022,'abrupt turn at '+t);
    assert.ok(p.eye.distanceTo(prev.eye)<.0021,'position jump at '+t);
    assert.ok(p.metres+1e-9>=prev.metres);
    assert.ok(realTime(t)>seconds);
    close(realStep(prev.time,realTime(t)-seconds),t);
  }
  seconds=realTime(t);
  if(!i||prev.kind!==p.kind||i%16===0||p.slope>0&&i%3===0)release(p);
  prev=p;priorAim=aim;
}
close(prev.metres,length);
close(seconds,naturalDuration);
close(realStep(0,naturalDuration+1),duration);
console.log('Northern plain, belay, floor and Paris passed', {duration,naturalDuration,length,maxLift});
