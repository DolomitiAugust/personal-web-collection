import assert from 'node:assert/strict';
import {PerspectiveCamera} from 'three';
import {interiorCamera} from '../src/interior-camera.js';
import {walkLook} from '../src/walk-look.js';
import {walkMotion,stickAxis} from '../src/walk-motion.js';

const near=(a,b,tol=1e-6)=>assert(Math.abs(a-b)<=tol,a+' vs '+b);
const free=(p,x,z)=>{p.x+=x;p.z+=z};
const simulate=(fps,ms,x,z,turn,reduced=false,fast=false)=>{
  const eye=new PerspectiveCamera();
  const walk=walkMotion(eye,free,{matches:reduced});
  walk.command(0,x,z,turn,fast);
  walk.command(ms,0,0,0,false);
  let before=0;
  for(let i=1;i<=fps*2;i++){
    walk.advance(1000*i/fps);
    if(1000*i/fps<=ms)before=eye.position.length();
  }
  assert(!walk.inMotion);
  return {position:eye.position,angle:eye.rotation.y,coast:eye.position.length()-before};
};

const reference=simulate(60,1000,0,1,1);
for(const hz of [10,15,24,30,60,90,120,144]){
  const straight=simulate(hz,1000,0,1,0);
  near(-straight.position.z,1.262,.001);
  assert(straight.coast>0&&straight.coast<.05);
  const curve=simulate(hz,1000,0,1,1);
  near(curve.position.distanceTo(reference.position),0,.0001);
  near(curve.angle,reference.angle,.0001);
  const tap=simulate(hz,12,0,1,0);
  assert(-tap.position.z>.007&&-tap.position.z<.009);
  assert(simulate(hz,12,0,0,1).angle>0);
  near(simulate(hz,1000,1,1,0).position.length(),straight.position.length(),.0001);
  near(simulate(hz,1000,0,1,0,true,true).position.length(),2.28);
}
assert.deepEqual(stickAxis(.07,-.07),[0,0]);
assert(Math.hypot(...stickAxis(.106,0))<.001);
assert(stickAxis(.9,.06)[1]>0);
near(Math.hypot(...stickAxis(2,-3)),1);

const eye=new PerspectiveCamera(),reduced={matches:false};
const walk=walkMotion(eye,free,reduced);
walk.command(0,0,1,0,true);
walk.advance(5000);
assert(eye.position.length()<=2.28*.15);
walk.stop();
const stopped=eye.position.clone();
walk.advance(5100);
assert(stopped.equals(eye.position)&&!walk.inMotion);

const camera=interiorCamera(eye,reduced);
eye.position.y=.49;eye.rotation.x=-.5;
camera.preset(28);camera.resize(1.5);
const startFov=eye.fov;
camera.advance(1/60,false);
near(eye.position.y,.49);
near(eye.fov,startFov);
eye.zoom=1.3;
for(let frame=0;frame<60;frame++){
  const prev=eye.position.y;
  camera.advance(1/60,frame===0);
  assert(eye.position.y>=prev&&eye.position.y-prev<.031);
}
near(eye.position.y,1.54);
near(eye.rotation.x,-Math.PI/30);
near(eye.zoom,1.3);
assert(!camera.changing);
eye.rotation.x=.25;
camera.setHeight(1.75);
for(let i=0;i<60;i++)camera.advance(1/60,false);
near(eye.position.y,1.75);
near(eye.rotation.x,.25);
eye.position.y=.9;
camera.preset(35);camera.keepPitch();
reduced.matches=true;
camera.advance(.016,true);
near(eye.position.y,1.75);
near(eye.rotation.x,.25);
assert(!camera.changing);
console.log('Walk timing, taps, stopping, joystick, height and reduced motion OK');

// A click, a short swipe with only a final pointerup, and a two-finger pinch
// must remain distinct even when no frame was painted between events.
const canvas=new EventTarget();
const picks=[];
let zoom=1,locks=0;
Object.assign(canvas,{clientHeight:400,focus(){},setPointerCapture(){}});
globalThis.window=new EventTarget();
globalThis.document=new EventTarget();
const look=walkLook({canvas,eye,active:()=>true,reduced,draw(){},
  framing:{keepPitch(){locks++}},zoom:r=>zoom*=r,pick:(x,y)=>picks.push([x,y])});
function touch(type,id,x,y){
  canvas.dispatchEvent(Object.assign(new Event(type),{button:0,pointerType:'touch',pointerId:id,clientX:x,clientY:y}));
}
touch('pointerdown',1,100,100);
touch('pointerup',1,101,100);
assert.deepEqual(picks,[[101,100]]);
const yaw=eye.rotation.y;
touch('pointerdown',1,100,100);
touch('pointerup',1,130,101);
look.advance(.016);
assert(eye.rotation.y>yaw);
assert.equal(locks,0);
touch('pointerdown',1,100,100);
touch('pointerdown',2,150,100);
touch('pointermove',2,175,100);
touch('pointerup',2,175,100);
touch('pointerup',1,100,100);
near(zoom,1.5);
assert.equal(picks.length,1);
assert.equal(look.changing,false);
console.log('Taps, swipe release and two-finger zoom OK');
