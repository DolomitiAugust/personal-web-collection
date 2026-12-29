// Run with node tests/poles.mjs. Only canvas painting is stubbed.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {build} from '../model.js';
import {makeClearance} from '../clearance.js';
import {traveller} from '../travel.js';
import {eye,radius} from '../collision.js';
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

function pose(name){
  pilot.project(camera);
  const {x,y,z}=camera.position,a=Math.atan2(z,y),r=Math.hypot(y,z);
  assert.equal(h.cast(x,a,r,0,0,0).time,1,name+' intersects geometry');
  return {x,a,r};
}
for(const id of ['north','south','stairs','descent','horn','discharge','alpha','gallery','threshold']){
  pilot.go(id);
  const {x,a,r}=pose(id);
  assert(id==='south'||id==='horn'||id==='discharge'?x>0:x< -10,'Wrong destination '+id);
  if(id==='stairs'){
    // The first ring has circumference 5 km. Allow 1 cm for the flat
    // footprint standing across two faceted panels.
    assert(Math.abs(5/(2*Math.PI)-r-eye)<.00001,'Terrace eye height');
    const floor=h.cast(x,a,r,0,0,-.001);
    assert(floor.time<.01&&floor.up>.99,'Not standing on first terrace');
  }
}
console.log('Nine spawn positions and first terrace passed');

const {tips}=vessel.getObjectByName('South bowl').userData;
assert.equal(tips.length,7);
assert.equal(new Set(tips.map(p=>p.join(','))).size,7);
const shell=vessel.getObjectByName('Great horn and six satellites');
const target=new T.Mesh(shell.geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));
for(const [i,[x,y,z]] of tips.entries()){
  const a=Math.atan2(z,y),r=Math.hypot(y,z);
  // Drive a single 420 m scroll sweep through the tip. Offset the
  // central approach by 10 m to stay outside the axial exclusion zone.
  const front=h.cast(x-.2,a,r+(i?0:.01),.42,0,0);
  assert(front.time>.45&&front.time<.7&&front.x<0,'Tip '+i);
  // Cut radially across the taper one kilometre behind the point.
  // Independently compare first contact with the rendered triangles.
  const travel=i?1.6:.79;
  const start=new T.Vector3(x+1,(r+.8)*Math.cos(a),(r+.8)*Math.sin(a));
  const inward=new T.Vector3(0,-Math.cos(a),-Math.sin(a));
  const [hit]=new T.Raycaster(start,inward,0,travel).intersectObject(target);
  const side=h.cast(x+1,a,r+.8,0,0,travel);
  assert(hit&&side.time>0&&side.time<1&&side.up<0,'Taper '+i);
  const gap=hit.distance-side.time*travel;
  assert(gap>=0&&gap<.003,'Unexpected clearance at horn '+i);
}
pilot.go('horn');
pilot.move(0,0,.7,.1);
assert(pose('Great Horn stop').r>.2,'Passed through Great Horn');
console.log('Great Horn and all six satellite tips and tapers passed');
