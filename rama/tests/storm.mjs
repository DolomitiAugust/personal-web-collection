// node tests/storm.mjs. The actual decks, lock, crew and terrain are
// used for the descent. Only the offline canvas artwork is stubbed.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {build} from '../model.js';
import {makeClearance} from '../clearance.js';
import {traveller} from '../travel.js';
import {storm,project,stormLabel,stops,duration,naturalDuration,realStep,realTime} from '../storm.js';
import {analyser} from '../storm-meter.js';
import {stormCrew} from '../storm-crew.js';
import {waterfall} from '../cascade.js';
import {bowlDepth} from '../poles.js';
import {omega} from '../mechanics.js';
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

const close=(a,b,eps=1e-7)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b);
assert.equal(duration,360);
assert.ok(naturalDuration>1250&&naturalDuration<1350);
for(const hz of [5,30,60]){
  let t=0;
  for(let i=0;i<1250*hz;i++)t=realStep(t,1/hz);
  close(realTime(t),1250);
  close(realStep(t,naturalDuration-1250),duration);
}
for(const [a,b,m] of [[104,126,790],[182,183,2970],[188,202,2976],[229,244,3435],[283,360,4087.65]]){
  close(storm(a).metres,m);close(storm(b).metres,m);
  close(realTime(b)-realTime(a),b-a);
}
const rig=new T.Scene(),crew=stormCrew(rig,camera),meter=analyser(rig);
for(const t of [...Object.values(stops),4,37,65,89,111,115,120,132,180,191,223,235,257,278,309,341,360,115,0]){
  const p=storm(t);
  project(camera,p);
  assert.ok(Math.abs(p.pan)<=1);
  assert.ok(stormLabel(p,a=>a).every(s=>s&&!s.includes('NaN')));
  crew(t>=44?p:null);meter(p);
  rig.updateMatrixWorld();
  rig.traverseVisible(o=>{
    assert.ok(o.matrixWorld.elements.every(Number.isFinite));
    if(o.isSkinnedMesh)for(const bone of o.skeleton.bones)
      assert.ok(bone.matrixWorld.elements.every(Number.isFinite));
  });
}
assert.ok(rig.children.every(o=>!o.visible));
for(const t of [191,344,316,115]){
  const p=storm(t,true);
  project(camera,p);close(p.optic,1);
}
const look=t=>{
  const p=storm(t);
  project(camera,p);camera.updateMatrixWorld();return p;
};
for(const aspect of [1.78,.48]){
  camera.aspect=aspect;
  look(191);
  const other=storm(182).along(-1.65).eye.clone().project(camera);
  assert.ok(Math.max(Math.abs(other.x),Math.abs(other.y))<.5);
  look(347);
  const a=data.island.x/8;
  const centre=new T.Vector3(0,7.99*Math.cos(a),7.99*Math.sin(a)).project(camera);
  assert.ok(Math.max(Math.abs(centre.x),Math.abs(centre.y))<.5);
}

// Sample every 50 ms, including braking and the moving lock. There
// must be a collision-free place to stand *at* each takeover station.
let previous,priorEye,lastM=0,maxLift=0,maxTurn=0,samples=0;
for(let i=0;i<=duration*20;i++){
  const t=i/20,p=look(t);
  assert.ok(p.metres+1e-9>=lastM);lastM=p.metres;
  if(previous){
    maxTurn=Math.max(maxTurn,previous.angleTo(camera.quaternion)*20);
    assert.ok(priorEye.distanceTo(camera.position)<.00385,'Jump at '+t);
  }
  previous=camera.quaternion.clone();priorEye=camera.position.clone();
  if(p.station!=null)vessel.getObjectByName('Alpha passage').userData.align(p.eye.x);
  assert.ok(pilot.dismount(camera),'Blocked at '+t);
  pilot.project(camera);
  const lift=p.eye.distanceTo(camera.position)*1000;
  assert.ok(lift<=2.001,'Ejected from rail at '+t);
  maxLift=Math.max(lift,maxLift);
  const {x,y,z}=camera.position;
  assert.equal(h.cast(x,Math.atan2(z,y),Math.hypot(y,z),0,0,0).time,1);
  samples++;
}
assert.ok(maxTurn<2.55,'Sharp turn '+maxTurn);
const falls=waterfall(data,vessel);
falls.update({cloud:1,power:1,seconds:322},false);
for(const o of falls.group.children)for(const a of Object.values(o.geometry.attributes))
  assert.ok(a.array.length>0&&a.array.every(Number.isFinite));
const jets=falls.group.getObjectByName('Rebounding droplets').geometry.attributes;
let maxError=0;
for(let i=0;i<jets.position.count;i++){
  const [x,y,z]=new T.Vector3().fromBufferAttribute(jets.position,i);
  const [vx,vy,vz]=new T.Vector3().fromBufferAttribute(jets.velocity,i);
  const life=jets.age.getX(i);
  const wall=t=>8*Math.sqrt(1-(Math.min(0,x+vx*t+20)/bowlDepth)**2);
  const height=t=>wall(t)-Math.hypot(y+t*(vy-omega*z),z+t*(vz+omega*y));
  assert.ok(life>0&&height(.5*life)>0);
  maxError=Math.max(maxError,Math.abs(height(life)),Math.abs(height(0)));
}
assert.ok(maxError<.000035);
console.log('After the storm passed',{duration,naturalDuration,maxTurn,samples,maxLift,drops:jets.position.count,maxError});
