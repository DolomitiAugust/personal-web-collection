// Run with node tests/biots.mjs. Exercise the actual geometry and sweep volumes.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {encounters} from '../biots.js';
import {collection} from '../biot-work.js';
import {lighting} from '../awakening.js';
import {sweeper} from '../collision.js';

const scene=new T.Scene(),sun=new T.DirectionalLight(),camera=new T.PerspectiveCamera();
sun.position.set(21,14,-14);
const life=encounters(scene,()=>{}),cast=sweeper(life.each);
const tick=(t,reduced=false,phase=5)=>life.update(camera,lighting(phase,t),sun,true,reduced);
const byName=name=>scene.getObjectByName(name);
const stand=(site,x,y,z)=>site.localToWorld(camera.position.set(x,y,z));
const rush=()=>cast(5.03965,2.98,7.549984-.00168,-.008,0,0);
assert.equal(tick(0),false);
assert.equal(scene.children.length,0);
await Promise.all([life.preload('crab'),life.preload('crab')]);
assert.equal(scene.children.length,1);
const yard=byName('Biots · crab'),crab=byName('Recycler');
assert.equal(crab.children.filter(n=>n.userData.contact).length,6);
stand(yard,0,1.68,0);
assert.equal(tick(0),false,'do not spawn around the visitor');
stand(yard,3.65,1.68,2.88);
assert.ok(tick(0));
assert.equal(rush().surface,'Biot');
assert.ok(rush().time>.18&&rush().time<.26,'stop before the carapace at high speed');
assert.equal(tick(10,true),false);
assert.ok(yard.visible&&crab.position.length()===0);
let prev=collection(0);
for(let i=1;i<=336;i++){
  const t=i/10,p=collection(t);
  tick(10+t);
  assert.ok(Math.hypot(p.x-prev.x,p.z-prev.z)<.08);
  assert.ok(Math.cos(p.yaw-prev.yaw)>Math.cos(.25),'turn continuously, including the loop seam');
  assert.ok(Math.hypot(crab.position.x-p.x,crab.position.z-p.z)<1e-6);
  assert.ok(Math.hypot(p.x+4.55,p.z-3.15)>=2.649);
  const loose=byName('Loose wing spar'),held=byName('Recovered spar');
  assert.ok(!(loose.visible&&held.visible));
  if(i===1||i===336)assert.ok(loose.visible);
  if(i===100)assert.ok(held.visible&&held.position.y>.75);
  if(i===180)assert.ok(held.visible&&held.position.x>1.5);
  if(i===184)assert.ok(!held.visible&&!loose.visible);
  prev=p;
}
// Walk into the outbound path. The robot waits without following the visitor.
stand(yard,-2.7,1.68,1.87);
for(let i=1;i<=150;i++)tick(43.6+i/10);
const waiting=crab.position.clone();
assert.ok(waiting.x<-.1&&waiting.x>-1.1);
for(let i=1;i<=20;i++)tick(58.6+i/10);
assert.ok(waiting.equals(crab.position));
stand(yard,3.65,1.68,2.88);
tick(60.7);
assert.ok(crab.position.x<waiting.x);
tick(61,false,0);
assert.ok(!yard.visible&&rush().time===1);

await life.preload('spider');
const camp=byName('Biots · spider');
stand(camp,1.47,1.696,.63);
assert.ok(tick(62));
const pair=camp.children.filter(o=>o.name==='Inspector');
assert.equal(pair.length,2);
for(const o of pair)assert.equal(o.children.filter(n=>n.name==='Pad').length,3);
for(let i=1;i<188;i++){
  tick(62+i/10);
  for(const o of pair){
    const pads=o.children.filter(n=>n.name==='Pad');
    assert.ok(pads.filter(n=>n.position.y<.03).length>=2);
  }
}

await life.preload('starfish');
const sea=byName('Biots · starfish');
stand(sea,-5.75,2.02,0);
assert.ok(tick(81)&&!camp.visible);
const marine=byName('Marine biots').children;
assert.equal(marine.filter(n=>n.name.startsWith('Ray ')).length,7);
assert.equal(marine.filter(n=>n.name.startsWith('Broken ray ')).length,2);
assert.equal(marine.filter(n=>n.name.endsWith('tender')).length,2);
const hub=byName('Nine-rayed biot'),water=hub.position.y;
tick(81.1);
assert.notEqual(hub.position.y,water);
life.hide();
assert.ok(scene.children.every(n=>!n.visible));
console.log('Biot encounters, work cycles, footsteps, waves and visitor clearance passed.');
