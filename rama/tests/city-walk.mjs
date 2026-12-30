// node tests/city-walk.mjs · test the guide and the real roaming collision mesh.
import {walk,project,stand,realStep,realTime,naturalDuration,stops,duration,cityLabel,length} from '../city-walk.js';
import {cityScene} from '../city-scene.js';
import {voyage,project as lastView} from '../voyage.js';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {build} from '../model.js';
import {lookout} from '../lookout.js';
import {resolution} from '../resolution.js';
import {makeClearance} from '../clearance.js';
import {spatialIndex,sweeper} from '../collision.js';
import {traveller} from '../travel.js';
import data from '../map.json' with {type:'json'};

const close=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b);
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

const street=cityScene(stage,camera,boat);
const start=walk(0),end=voyage(420);
close(start.eye.distanceTo(end.eye),0);
lastView(camera,end);
const previous=camera.quaternion.clone();
project(camera,start);
close(previous.angleTo(camera.quaternion),0,1e-5);
assert.ok(length>5700&&length<5800);
assert.equal(walk(299).silent,true);
assert.equal(walk(322).listening,1);
for(const t of [...Object.values(stops),120,239,299,320,485,597,612,0]){
  const p=walk(t);
  project(camera,p);street(p);
  stage.updateMatrixWorld();
  stage.traverseVisible(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
  assert.ok(cityLabel(p,(zh,en)=>en).every(x=>typeof x==='string'&&x.length>0));
}
let prev,prior,maxTurn=0,maxLift=0,checked=0;
for(let i=0;i<=duration*20;i++){
  const t=i/20,p=walk(t);
  project(camera,p);
  if(prev){
    const turn=prev.angleTo(camera.quaternion)*20;
    maxTurn=Math.max(maxTurn,turn);
    assert.ok(turn<1.35,'Head turn at '+t+' = '+turn);
    assert.ok(prior.eye.distanceTo(p.eye)<.0017,'Jump at '+t);
  }
  for(const mate of p.companions){
    const up=new T.Vector3(0,-mate.foot.y,-mate.foot.z).normalize();
    assert.ok(mate.foot.clone().addScaledVector(up,.00168).distanceTo(p.eye)>.001,'Too close at '+t);
  }
  prev=camera.quaternion.clone();prior=p;
  if(i%200===0||t===120||t===299||t===322||t===597||t===duration){
    street(p,true);site=spatialIndex(street.solids);
  }else site=null;
  stand(camera,p);
  const expected=camera.position.clone();
  assert.ok(pilot.dismount(camera),'Cannot dismount at '+t);
  pilot.project(camera);
  const lift=expected.distanceTo(camera.position)*1000;
  maxLift=Math.max(maxLift,lift);
  assert.ok(lift<.65,'Unexpected jump '+lift+' at '+t);
  const {x,y,z}=camera.position;
  assert.equal(h.cast(x,Math.atan2(z,y),Math.hypot(y,z),0,0,0).time,1);
  checked++;
}
street(null);boat(null);
console.log('City walk passed',{duration,naturalDuration,length,maxTurn,maxLift,checked});
