// Run with node tests/cities.mjs. Check the towns and cross New York with the same
// collision mesh, gravity, stairs and camera as the first-person view.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {build} from '../model.js';
import {lookout} from '../lookout.js';
import {makeClearance} from '../clearance.js';
import {traveller} from '../travel.js';
import {eye} from '../collision.js';
import data from '../map.json' with {type:'json'};

// Only canvas drawing is stubbed in Node.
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
const pilot=traveller(data,clearance);
const camera=new T.PerspectiveCamera(61,16/9,.001,300);
const R=data.projection.referenceRadius, water=R+data.sea.northCliff;
const centre=data.island.x/R;

// Kilometres in chart coordinates. Store the prescribed path separately
// from the camera position so steering cannot hide an obstruction.
function near(actual,target,tol,label){
  assert(Math.abs(actual-target)<tol,`${label}: expected ${target}, got ${actual}`);
}
// The cutaway must remove the whole settlement on a removable patch.
assert.equal(data.cities.length,6);
for(const site of [...data.cities,data.island]){
  const {id}=site,group=vessel.getObjectByName(id);
  assert(group?.children.some(m=>m.isMesh&&m.userData.district===id),id+' missing geometry');
  const lid=group.parent.name==='Removable arc';
  assert.equal(lid,id==='london'||id==='beijing',id+' cutaway');
  for(const air of [false,true]){
    const view=id+(air?'-air':'');
    pilot.go(view);
    pilot.project(camera);
    const {x,y,z}=camera.position,a=Math.atan2(z,y),r=Math.hypot(y,z);
    assert(Math.abs(x-site.z+20)<2.5&&Math.cos(a-site.x/R)>.97,view+' destination');
    assert.equal(clearance.cast(x,a,r,0,0,0).time,1,view+' obstructed');
    const ground=id==='new-york'?water-.067:id==='paris'?R-.00125:
      site.z<20?R:water-data.sea.southCliff;
    if(air){
      assert(ground-r>.48&&ground-r<2.35,view+' height');
      continue;
    }
    near(r,ground-eye,.00003,view+' eye height');
    for(let i=0;i<100;i++)pilot.move(.00016,0,0,.1);
    pilot.project(camera);
    assert(camera.position.distanceTo(new T.Vector3(x,y,z))>.0159,view+' first 16 m');
  }
}
console.log('Seven street and aerial pairs, section ownership and first 16 m passed');

function sample(u,v){
  pilot.project(camera);
  const {x,y,z}=camera.position,a=Math.atan2(z,y),r=Math.hypot(y,z);
  const offset=a-centre,arc=R*Math.atan2(Math.sin(offset),Math.cos(offset));
  const at=`(${u}, ${v})`;
  near(arc,u,.00004,'Eastward drift at '+at);
  near(x,v,.00004,'Axial drift at '+at);
  const forward=camera.getWorldDirection(new T.Vector3());
  assert(forward.x>.99,'Lost southward heading at '+at);
  near(forward.y*Math.sin(a)-forward.z*Math.cos(a),0,1e-8,'Heading drift at '+at);
  assert.equal(clearance.cast(x,a,r,0,0,0).time,1,'Body in structure at '+at);
  assert(clearance.cast(x,a,r,0,0,-.00001).time<1,'No ground support at '+at);
  return {u,v,r,a,h:water-r-eye};
}
pilot.go('quay');
let p=sample(0,-1.491);
near(p.h,.087,.00002,'North crest');
function advance(u,v){
  const falling=pilot.move(v-p.v,-(u-p.u)*p.r/R,0,.1);
  assert(!falling,`Lost footing at (${u}, ${v})`);
  p=sample(u,v);
}
function straight(end,stairs=0){
  const start=p.v,n=Math.ceil((end-start)/(stairs ? .00047 : .0025));
  let rises=0;
  for(let i=1;i<=n;i++){
    const h=p.h;
    advance(0,start+(end-start)*i/n);
    if(stairs){
      const rise=(p.h-h)*stairs;
      assert(rise>-.000004&&rise<.00021,'Unexpected step at '+p.v);
      if(rise>.00017)rises++;
    }else near(p.h,.067,.00007,'Street level at '+p.v);
  }
  if(stairs)assert.equal(rises,100,'Missing step on '+(stairs<0?'north':'south')+' stair');
}

// Walk both flights in increments shorter than one tread. Between
// the two radial streets the outer ring road passes under six pipe banks.
const road=.892;
straight(-1.406,-1);
straight(-road);
const sector=Math.ceil(Math.PI*road/(12*.0025)),count=12*sector;
for(let i=1;i<=count;i++){
  const t=Math.PI*i/count;
  advance(road*Math.sin(t),-road*Math.cos(t));
  near(p.h,.067,.00002,'Ring road level at '+t);
  if(i%(2*sector)===sector){
    // Under the centre pipe in each bank, verify the overhead obstruction
    // and both solid facades without taking the walker off course.
    const overhead=clearance.cast(p.v,p.a,p.r,0,0,.08);
    near(overhead.time*.08,.051,.002,'Pipe clearance at '+t);
    for(const d of [-1,1]){
      const wall=clearance.cast(p.v,p.a,p.r-.0005,-d*.05*Math.cos(t),d*.05*Math.sin(t),0);
      near(wall.time*.05,d>0?.029:.031,.002,'Side wall at '+t);
    }
  }
}
straight(1.406);
straight(1.495,1);
near(p.h,.087,.00002,'South crest');
console.log('New York north-to-south walk passed');
