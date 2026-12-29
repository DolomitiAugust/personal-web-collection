// Run with node tests/inbound.mjs. Distances use the same kilometres as
// disks.js. Bound each plate and lock by its enclosing solid cylinder.
import assert from 'node:assert/strict';
import {Group,Raycaster,PerspectiveCamera,Vector3,Quaternion} from '../vendor/three.module.min.js';
import {disks} from '../disks.js';
import {fieldOfView} from '../optics.js';
import {inbound,arrivalDuration} from '../inbound.js';
import {omega} from '../mechanics.js';

const {PI,sin,cos,hypot,max,abs}=Math;
const locks=[PI/3,PI,5*PI/3].map(a=>[.058*cos(a),.058*sin(a)]);
const camera=new PerspectiveCamera();
const q=new Quaternion(),point=new Vector3();
const project=(x,y,z)=>{
  point.set(x,y,z).project(camera);
  assert.ok(abs(point.z)<1);
  return max(abs(point.x),abs(point.y));
};
function shot(seconds){
  const state=inbound(camera,seconds);
  camera.updateMatrixWorld();
  return state;
}
const aspects=[.35,9/20,9/16,3/4,1,4/3,3/2,16/9,2,21/9,3.5];
for(const aspect of aspects){
  camera.aspect=aspect;
  camera.fov=fieldOfView(aspect);
  let previous=Infinity;
  for(let i=0;i<=arrivalDuration*60;i++){
    const t=i/60;
    const {range,stage}=shot(t);
    const {x,y,z}=camera.position;
    assert.equal(stage,t<13?'approach':t<21?'disc':'alpha');
    assert.ok(range<=previous+1e-11&&range>0);
    previous=range;
    if(i)assert.ok(q.angleTo(camera.quaternion)<14*PI/180/60,'Abrupt turn at '+t);
    q.copy(camera.quaternion);
    // The near plane at the widest standard FOV has half-diagonal <= near.
    const lift=-25-x;
    function clear(height,radius,cy,cz){
      const gap=hypot(max(0,lift-height),max(0,hypot(y-cy,z-cz)-radius));
      assert.ok(gap>=.0019999&&gap>camera.near*1.42,'Contact at '+t);
    }
    assert.ok(lift>=.0019999&&lift>camera.near*1.42);
    clear(.004,.05,0,0);
    for(const [cy,cz] of locks)clear(.0045,.005,cy,cz);
  }
  // Trace the full outlines, including both rims and the top of each lock.
  for(const t of [0,5.5]){
    shot(t);
    if(!t)assert.ok(abs(camera.position.distanceTo(point.set(-25,0,0))-280)<1e-8);
    for(const sign of [-1,1])for(let i=0;i<192;i++){
      const a=i*PI/96;
      assert.ok(project(25*sign,10*cos(a),10*sin(a))<.96);
    }
  }
  shot(19);
  for(const [y,z] of locks)for(const x of [-25,-25.0045])for(let i=0;i<96;i++){
    const a=i*PI/48;
    assert.ok(project(x,y+.005*cos(a),z+.005*sin(a))<.8);
  }
  shot(arrivalDuration-3);
  for(const [centre,height,offset] of [[0,1.32,.77],[1.30,.4,.4]]){
    for(const side of [-1,1])for(const end of [-1,1]){
      const a=(centre+side*offset)/4.92;
      assert.ok(project(-25.002-end*height/1000,-.058-.00492*cos(a),-.00492*sin(a))<.90);
      assert.ok(abs(point.y)<.71,'Door overlaps playback controls');
    }
  }
  // Scrub from the door back to the distant hull and forward again.
  const pose=camera.matrixWorld.clone();
  const azimuth=t=>{
    shot(t);
    return Math.atan2(camera.position.z,camera.position.y);
  };
  assert.ok(abs(azimuth(3)-azimuth(2)+omega)<1e-10);
  assert.ok(abs(azimuth(19)-azimuth(18))<1e-10);
  shot(arrivalDuration);
  assert.ok(camera.matrixWorld.equals(pose));
}
// Use the actual curved doors and handwheel, stubbing only canvas paint.
// A leaf must slide behind the recessed spokes rather than cover them.
const paint=new Proxy({}, {get:()=>()=>{}});
globalThis.document={createElement:()=>({getContext:()=>paint})};
const shell=new Group();
disks(shell);
const lock=shell.getObjectByName('North lock 2');
camera.aspect=16/9;
camera.fov=fieldOfView(camera.aspect);
shot(arrivalDuration);
const ray=new Raycaster();
function hit(a,r,u=0,v=0){
  const at=point.set(-25.002-v,-.058-r*cos(a)+u*sin(a),-r*sin(a)-u*cos(a));
  ray.set(camera.position,at.sub(camera.position).normalize());
  return ray.intersectObject(lock,true)[0]?.object;
}
for(let i=0;i<=10;i++){
  lock.userData.open(i/10);
  shell.updateMatrixWorld();
  for(let k=0;k<6;k++){
    const t=k*PI/3;
    const spoke=hit(1.3/4.92,.00492*cos(.4/4.92)-.000002,.00021*cos(t),.00021*sin(t));
    assert.ok(spoke===lock,'Outer door obscures a spoke at step '+i);
  }
  if(i===0||i===10)for(const sign of [-1,1]){
    const face=hit(sign*.06,.00491);
    assert.ok(i===0?face?.parent===lock:face===lock,'Check the opening of both leaves');
  }
}
console.log('Approach, spin synchronisation, silhouette, three locks and doorway passed for',aspects.length,'aspect ratios');
