// Run with node tests/gait.mjs. Only canvas painting is stubbed.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {gait,footing} from '../gait.js';
import {build} from '../model.js';
import {lookout} from '../lookout.js';
import {makeClearance} from '../clearance.js';
import {traveller} from '../travel.js';
import {radius} from '../collision.js';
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
const clearance=makeClearance(data,vessel,lookout(data));
const {cast}=clearance, pilot=traveller(data,clearance);
const camera=new T.PerspectiveCamera(61,16/9,.001,300);
const base=camera.clone(),contacts=[];
const body=gait(pilot,(...args)=>contacts.push(args));
function start(id,yaw){
  body.reset();contacts.length=0;
  pilot.go(id);
  if(yaw!==undefined)pilot.look(yaw-pilot.heading,0);
  pilot.project(base);
  return base.position.x;
}
function frame(dt,input={}){
  const result=body.advance(camera,dt,input);
  pilot.project(base);
  const {x,y,z}=base.position,r=Math.hypot(y,z);
  assert.equal(cast(x,Math.atan2(z,y),r,0,0,0).time,1,'body inside obstacle');
  const corner=camera.near*Math.hypot(1,Math.tan(camera.fov*Math.PI/360)*Math.hypot(1,camera.aspect));
  const offset=camera.position.distanceTo(base.position);
  assert(offset+corner<radius,'near plane outside swept body');
  if(input.still)assert(offset<1e-10&&camera.quaternion.angleTo(base.quaternion)<1e-6);
  return result;
}
const walk={forward:1.6};
for(const hz of [10,30,60,120]){
  const dt=1/hz,x=start('shore',0);
  const first=frame(dt,walk).rate;
  assert(first>0&&first<1);
  for(let i=1;i<2*hz;i++)frame(dt,walk);
  const release=base.position.x;
  for(let i=0;i<hz;i++)frame(dt);
  assert(!frame(dt).active);
  assert(Math.abs((base.position.x-release)*1000-.104)<.001);
  assert(Math.abs((base.position.x-x)*1000-3.158)<.002);
  assert.deepEqual(contacts.map(([kind,,foot])=>[kind,foot]),
    [-1,1,-1,1].map(foot=>['metal',foot]));
  body.look(.16,-.12);
  frame(dt);
  assert(pilot.heading>0&&pilot.heading<.16);
  for(let i=0;i<hz;i++)frame(dt);
  assert(Math.abs(pilot.heading-.16)<1e-8);
}
start('shore',0);
body.look(.13,.14);
assert(Math.abs(frame(1/60,{...walk,still:true}).rate-1.6)<.001);
assert(Math.abs(pilot.heading-.13)<1e-8);
assert(!frame(1/60,{still:true}).active);
start('steps');
const top=Math.hypot(base.position.y,base.position.z);
camera.aspect=3.5;camera.fov=90;
for(let i=0;i<180;i++)frame(1/30,walk);
assert(Math.hypot(base.position.y,base.position.z)>top+.001);
assert(contacts.length>5&&contacts.every(([kind])=>kind==='stone'));

// Walk directly into the vertical north cliff. No steps or stored
// velocity once blocked, even while holding the accelerator.
start('waterline',Math.PI);
for(let i=0;i<180;i++)frame(1/30,walk);
const atWall=base.position.clone(),count=contacts.length;
assert(count>3&&contacts.every(([kind])=>kind==='water'));
for(let i=0;i<30;i++)frame(1/30,{forward:120});
assert.equal(contacts.length,count);
assert(atWall.distanceTo(base.position)<1e-8);
assert(!frame(1/30).active);
start('waterline',0);
for(let i=0;i<60;i++)frame(1/30,{...walk,ice:1});
assert(contacts.length>=3&&contacts.every(([kind])=>kind==='ice'));
assert.equal(footing('Northern plain',0),'plain');
frame(1/30,{forward:120});
const release=base.position.x;
for(let i=0;i<30;i++)frame(1/30);
assert((base.position.x-release)*1000<.13);

// On the north deck, run and turn at takeoff. Keep the original momentum.
// On the narrow first landing, jump vertically to stay over the ledge.
for(const [site,duration] of [['shore',.857],['leap',8.53]]){
  start(site,0);
  if(site==='shore'){
    for(let i=0;i<30;i++)frame(1/30,walk);
    pilot.look(Math.PI/2,0);
  }
  const takeoff=base.position.x;
  contacts.length=0;
  assert(body.jump()&&!body.jump());
  let t=0;
  while(pilot.ballistic&&t<10){
    assert.equal(contacts.length,0);
    frame(1/60,walk);t+=1/60;
  }
  assert(Math.abs(t-duration)<.03,site+' flight time '+t);
  if(site==='shore')assert((base.position.x-takeoff)*1000>duration*1.5);
  for(let i=0;i<60;i++)frame(1/60);
  assert(!frame(1/60).active);
  assert(contacts.length===1&&contacts[0][3]);
}
console.log('First-person motion, clearance, surfaces and landings passed.');
