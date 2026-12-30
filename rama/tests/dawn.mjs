// node tests/dawn.mjs — exercise the actual projected route, clearance
// mesh and reversible clocks. Only 2D paint is stubbed in Node.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {build} from '../model.js';
import {makeClearance} from '../clearance.js';
import {traveller} from '../travel.js';
import {spring,project as before} from '../spring.js';
import {dawn,project,duration,stops,realTime,realStep,naturalDuration,observe} from '../dawn.js';
import {climb} from '../dawn-path.js';
import {dawnGear} from '../dawn-gear.js';
import {column} from '../dawn-view.js';
import {distanceDetail} from '../distance-detail.js';
import {halfSteps} from '../ascent-gear.js';
import {spatialIndex,sweeper} from '../collision.js';
import {coast} from '../mechanics.js';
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


const scene=new T.Scene(),gear=dawnGear(scene,camera),team=column(scene);
const extra=halfSteps(scene),ladderCast=sweeper(spatialIndex([extra]));
const fine=new Map();
vessel.traverse(o=>{if(o.userData.district)fine.set(o,o.geometry);});
const detail=distanceDetail({getDrawingBufferSize:v=>v.set(1080,720)},vessel);
const count=()=>[...fine.keys()].reduce((n,o)=>n+o.geometry.index.count/3,0);
const full=count();
let distant;
project(camera,dawn(70));
detail(camera,()=>{distant=count();});
assert.ok(distant<full,'Expected fewer triangles at the axis');
const checkFine=()=>{for(const [o,g] of fine)assert.equal(o.geometry,g);};
checkFine();
camera.zoom=80;camera.updateProjectionMatrix();
detail(camera,checkFine);
assert.throws(()=>detail(camera,()=>{throw Error('cancel');}),/cancel/);
checkFine();

// Rejoin the previous chapter in the same handhold and the same light.
before(camera,spring(288));
const oldEye=camera.position.clone(),oldHeading=direction();
project(camera,dawn(0));
close(camera.position.distanceTo(oldEye),0);
close(direction().dot(oldHeading),1);
close(dawn(0).rung,1250);
close(dawn(52).eye.distanceTo(dawn(0).eye),0);
close(dawn(120).eye.distanceTo(dawn(0).eye),0);
close(dawn(145).index,0);
close(dawn(145).travel,119.775,.001);
close(dawn(213).travel,185.800,.002);
close(dawn(176).mist,0);close(dawn(duration).mist,.82);
close(dawn(176).eye.distanceTo(dawn(duration).eye),0);
for(const t of [17,68,72,81,176,213]){
  project(camera,dawn(t));
  assert.ok(direction().x>.995,'South pole not in view at '+t);
}
// A 16 s free coast uses precisely the same spin and direction as roam.
const a=climb(149),b=climb(149.001),end=climb(165);
const start=a.eye.clone(),v=b.eye.clone().sub(start).multiplyScalar(1000);
coast(start,v,16);
close(start.distanceTo(end.eye),0,.000002);
for(const aspect of [390/810,1,1.78,2.4]){
  camera.aspect=aspect;
  for(const t of [188,198,204]){
    const p=dawn(t);
    observe(camera,p);
    assert.ok(p.optic>1.3&&p.optic<=14);
    project(camera,p);
    const plume=new T.Vector3(-2.25,-7.61,t<192?-.34:-1.22);
    assert.ok(direction().angleTo(plume.sub(p.eye))<.02);
    const calm=dawn(t,true);
    observe(camera,calm);
    close(calm.optic,1);
  }
}
camera.aspect=16/9;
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
  assert.equal(ladderCast(x,Math.atan2(z,y),Math.hypot(y,z),0,0,0).time,1);
  assert.equal(h.cast(x,Math.atan2(z,y),Math.hypot(y,z),0,0,0).time,1);
}
for(const t of Object.values(stops))release(dawn(t));
let previous,gaze,clock=0,angular=0,velocity=0;
const kinds=new Set();
for(let i=0;i<=duration*120;i++){
  const t=i/120,p=dawn(t);
  observe(camera,p);
  project(camera,p);
  const aim=direction();
  if(i){
    const elapsed=realTime(t);
    assert.ok(elapsed>clock,'clock stalled at '+t);
    close(realStep(previous.time,elapsed-clock),t);
    clock=elapsed;
    assert.ok(p.travel+1e-8>=previous.travel);
    const rate=aim.angleTo(gaze)*120;
    angular=Math.max(angular,rate);
    velocity=Math.max(velocity,p.eye.distanceTo(previous.eye)*120000);
    assert.ok(rate<1.1,'abrupt turn at '+t);
    assert.ok(velocity<10.2,'unexpected speed at '+t);
  }
  if(i%30===0){
    gear(p);team(p);
    scene.updateMatrixWorld(true);
    for(const o of scene.children)assert.ok(o.matrixWorld.elements.every(Number.isFinite));
  }
  if(!i||previous.kind!==p.kind||i%12===0||p.time>=120&&p.time<176&&i%3===0)release(p);
  kinds.add(p.kind);
  previous=p;gaze=aim;
}
gear(null);team(null);
assert.deepEqual([...kinds],['ladder','lip','float','portal']);
close(clock,naturalDuration);
close(realStep(0,naturalDuration+1),duration);
console.log('Dawn, safety line, climb, drift, mist, takeover and city detail passed',
  {duration,naturalDuration,maxLift,angular,velocity,full,distant});
