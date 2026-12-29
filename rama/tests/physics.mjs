// Run with node tests/physics.mjs. Physical units are km and seconds.
import assert from 'node:assert/strict';
import {Vector3,PerspectiveCamera} from '../vendor/three.module.min.js';
import {omega,period,coast,earthG} from '../mechanics.js';
import {flying,flights} from '../flight.js';
import {airframe} from '../airframe.js';
import {build} from '../model.js';
import {lookout} from '../lookout.js';
import {makeClearance} from '../clearance.js';
import {traveller} from '../travel.js';
import {waterfall} from '../cascade.js';
import data from '../map.json' with {type:'json'};

const V=(...p)=>new Vector3(...p);
const near=(x,y,d)=>assert(Math.abs(x-y)<d,`${x} not within ${d} of ${y}`);
assert.equal(period,240);
near(omega*period,2*Math.PI,1e-12);
near(earthG(8),.559,.0003);
near(earthG(4),earthG(8)/2,1e-12);
assert.equal(earthG(0),0);
// A free traveller on the axis keeps going. In the rotating frame
// an outward-moving drop lags the hull and a jumper leads it.
let p=V(),v=V(.003,0,0);
coast(p,v,period);near(p.x,.72,1e-12);assert.equal(p.y*p.y+p.z*p.z,0);
p=V(0,3,0);v=V(0,.07,0);
const p0=p.clone(),v0=v.clone();
coast(p,v,50);
assert(p.z<0&&p.length()>7);
coast(p,v,-50);
near(p.distanceTo(p0),0,1e-12);near(v.distanceTo(v0),0,1e-12);

const blank=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});
const gradient=()=>({addColorStop(){}});
globalThis.document={createElement(){
  const canvas={},ctx=new Proxy({canvas,createImageData:blank,
    getImageData:(x,y,w,h)=>blank(w,h),createLinearGradient:gradient,
    createRadialGradient:gradient},{get:(o,k)=>o[k]||(()=>{})});
  canvas.getContext=()=>ctx;return canvas;
}};
const {vessel,open}=build(data);open(false);
const clearance=makeClearance(data,vessel,lookout(data));
const pilot=traveller(data,clearance);
const camera=new PerspectiveCamera(52,16/9,.00015,300);
function pose(){
  pilot.project(camera);
  const {x,y,z}=camera.position;
  const a=Math.atan2(z,y),r=Math.hypot(y,z);
  assert.equal(clearance.cast(x,a,r,0,0,0).time,1,'Body intersected a mesh');
  return {r,a};
}
for(const id of ['shore','leap']){
  for(const dt of [1/60,.1]){
    pilot.go(id);
    const {r,a}=pose();
    assert(pilot.jump()&&!pilot.jump(),'No double jump');
    let min=r,t=0;
    while(!pilot.grounded&&t<10){
      pilot.move(0,0,0,dt);t+=dt;min=Math.min(min,pose().r);
    }
    // Independent straight-line intersection with the rotating cylinder.
    const u=.00235,w=r*omega;
    const time=2*r*u/(w*w+u*u),drift=2*Math.atan(u/w)-omega*time;
    near(t,time,dt+.03);
    near(min,r*w/Math.hypot(w,u),.000012);
    near((pose().a-a)*r,drift*r,.000015);
    assert(pilot.grounded);
    if(dt===.1)console.log(id,'hang time',time,'s, height',(r-min)*1000,'m, drift',drift*r*1000,'m');
  }
}
// With an oblique launch the sloped rim should guide the traveller
// along the wall, not trap the rotated body at first contact.
for(const [id,f,s] of [['leap',-.0016,0],['leap',-.003,.004],['stairs',.0016,0]]){
  pilot.go(id);
  assert(pilot.jump(f,s));
  for(let i=0;!pilot.grounded&&i<240;i++){
    pilot.move(0,0,0,.1);
    pose();
  }
  assert(pilot.grounded,'Stuck on the rim '+id);
}
for(const aspect of [.46,1.78]){
  pilot.go('waterfall',aspect);
  const {r,a}=pose(),floor=clearance(camera.position.x,a);
  near(r+.00168,floor,.00001);assert(pilot.grounded);
  // The 192-sided rim is up to 0.54 m inside the ideal 4 km circle.
  near(floor,4,.00055);
}
const falls=waterfall(data);
falls.update({seconds:12,power:1,cloud:1},false);
for(const mesh of falls.group.children)assert(mesh.geometry.attributes.position.array.every(Number.isFinite));
console.log('Spin, gravity, swept jumps and both waterfall landings passed');

const blocked=airframe(clearance);
for(const id of flights){
  const f=flying(id,data,clearance);
  assert(!blocked(f.position,f.position),id+' starts in a wall');
  for(let i=0;i<120;i++)f.move(.1,i===0?1:0,0,0,false);
  near(f.velocity.length()*3600,20,.05);
  f.action();const hold=f.position.clone();
  assert(f.paused&&!f.move(.1,1,0,0,true)&&hold.equals(f.position));
  f.action();
  for(let i=0;i<100;i++)f.move(.1,1,0,0,true);
  near(f.velocity.length()*3600,30,.03);
  if(id==='fly-horn'){
    for(let i=0;i<1400&&!f.contact;i++)f.move(.1,1,0,0,true);
    assert(f.contact&&!blocked(f.position,f.position)&&!f.active,'Horn impact');
  }
  if(id==='dragonfly'){
    for(let i=0;i<140;i++)f.move(.1,-1,0,0,false);
    near(f.velocity.length(),0,1e-8);near(f.position.y,0,1e-10);
    for(let i=0;i<60;i++)f.move(.1,1,1,-1,true);
    assert(f.position.y<-.002&&f.position.z>.002,'Turn and descend');
  }
  if(id==='fly-sea'){
    // Level out from the initial climb before releasing the pedals.
    for(let i=0;i<80;i++)f.move(.1,1,0,i===0?-1:0,false);
    const r=Math.hypot(f.position.y,f.position.z);
    for(let i=0;i<120;i++)f.move(.1,-1,0,0,false);
    assert(Math.hypot(f.position.y,f.position.z)>r+.01,'Lost lift at low speed');
  }
}
const suit=flying('zero',data,clearance);
for(let i=0;i<10;i++)suit.move(.1,1,0,0,false);
const initial=suit.position.clone();
for(let i=0;i<100;i++)suit.move(.1,0,0,0,false);
near(suit.position.x-initial.x,.016,1e-10);
suit.action();assert(!suit.active&&suit.velocity.length()===0);
console.log('Zero-g drift, braking, cruise, steering, gliding and horn avoidance passed');
