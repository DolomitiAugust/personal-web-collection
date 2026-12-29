// Run with node tests/awakening.mjs. Use the same cameras, light curves
// and collision mesh as the web viewer. Only canvas painting is stubbed.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {phases,lighting,advance,secondsPerPhase} from '../awakening.js';
import {fieldOfView,radiansPerPixel,axialView,islandOrbit,islandView} from '../optics.js';
import {build} from '../model.js';
import {makeClearance} from '../clearance.js';
import {traveller} from '../travel.js';
import {eye} from '../collision.js';
import data from '../map.json' with {type:'json'};

assert.deepEqual(phases,['ice','breakup','dawn','mist','cloud','day']);
assert.equal(advance(0,12),1,'First frame compilation skipped breakup');
assert.equal(advance(1.3,14),2,'Skipped dawn');
assert.equal(advance(3,2.5),3.5);
assert.equal(advance(5,10),5);
const [ice,broken,dawn,mist,cloud,day]=phases.map((_,i)=>lighting(i));
assert(ice.ice===1&&ice.power===0&&broken.power===0&&broken.ice<1);
assert(broken.ice>dawn.ice&&dawn.ice>0&&dawn.power===1&&dawn.blue===1);
assert(mist.ice===0&&mist.mist===1&&mist.cloud===0);
assert(cloud.mist===0&&cloud.cloud===1&&cloud.blue<.01);
assert(day.ice===0&&day.power===1&&day.cloud===0&&day.blue===0);
let prev=ice,onset,lit,peak=0;
for(let i=0;i<=500;i++){
  const t=i/100,s=lighting(t,t*secondsPerPhase,true);
  assert(s.ice<=prev.ice&&s.power>=prev.power&&s.blue<=prev.blue);
  assert.equal(lighting(t).flare,0,'No flash while scrubbing');
  if(s.power>0)onset??=s.seconds;
  if(s.power===1)lit??=s.seconds;
  if(t<=1||t>=2)assert.equal(s.flare,0);
  peak=Math.max(peak,s.flare);
  prev=s;
}
assert(prev.seconds===25&&peak>.9&&lit>onset&&lit-onset<1,'Compressed dawn timing');
console.log('Ice breakup, dawn, rising mist, cloud tube and daylight passed');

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
const R=data.projection.referenceRadius,water=R+data.sea.northCliff;
const meridian=Math.PI+data.lights.relativeToStairsX/R;
const v=new T.Vector3();
function upright(camera,angle){
  const up=new T.Vector3(0,-Math.cos(angle),-Math.sin(angle));
  const forward=camera.getWorldDirection(v);
  up.addScaledVector(forward,-up.dot(forward)).normalize();
  assert(up.dot(v.set(0,1,0).applyQuaternion(camera.quaternion))>.99999,'Unwanted roll');
}
const island=vessel.getObjectByName('new-york');
for(const aspect of [32/9,2.4,16/9,4/3,1,.88,.87,.75,.46,.4]){
  const camera=new T.PerspectiveCamera(fieldOfView(aspect),aspect,.014,300);
  const p=camera.projectionMatrix.elements;
  assert(camera.fov<=74&&Math.hypot(1/p[0],1/p[5])<=1.000001,'Diagonal exceeds 90 degrees');
  assert(Math.abs(p[0]*aspect-p[5])<1e-9,'Distorted pixels');
  assert(Math.abs(radiansPerPixel(camera,800)*400*p[5]-1)<1e-9,'Drag sensitivity');
  axialView(camera,1.2,-.61,meridian);
  upright(camera,meridian);
  axialView(camera,0,0,meridian);
  assert(camera.getWorldDirection(v).x>.99999,'Axis reset');
  islandView(camera,data,...islandOrbit(aspect));
  upright(camera,Math.atan2(camera.position.z,camera.position.y));
  // Project the entire built island, including the crest, pier and crowns.
  const box=new T.Box3();
  island.traverse(m=>{
    if(!m.isMesh)return;
    const pos=m.geometry.attributes.position;
    for(let i=0;i<pos.count;i++)box.expandByPoint(v.fromBufferAttribute(pos,i).project(camera));
  });
  assert(box.min.z> -1&&box.max.z<1&&box.min.x>-.96&&box.max.x<.96&&
    box.min.y>-.87&&box.max.y<.87,'Island clipped at '+aspect);
  assert(Math.max(box.max.x-box.min.x,box.max.y-box.min.y)>1.2,'Island too small');
}
console.log('Rectilinear lens, local vertical and island framing passed');

const clearance=makeClearance(data,vessel),pilot=traveller(data,clearance);
const camera=new T.PerspectiveCamera(fieldOfView(16/9),16/9,.001,300);
const rig=vessel.getObjectByName('Alpha passage').userData.searchlights;
assert.equal(vessel.getObjectsByProperty('name','Linear sun').length,6);
assert.equal(rig.sources.length,2);
const lenses=vessel.getObjectByName('Searchlight lenses');
for(const sun of [0,.5,1]){
  rig.setPower(sun);
  assert.equal(lenses.material.uniforms.power.value,sun);
}
for(const [i,source] of rig.sources.entries()){
  const {x,y,z}=rig.targets[i];
  assert(Math.abs(x)<data.sea.width/2&&Math.abs(Math.hypot(y,z)-water)<1e-6,'Beam off sea');
  // Sweep through the trunnions, 10 cm clear of the platform floor.
  const hit=clearance.cast(source.x-.00052,Math.PI,.0606-eye,0,-Math.sign(source.z)*.005,0);
  assert(hit.time>.38&&hit.time<.46,'Missing lamp or obstructed aisle');
}
assert.equal(eye,.00168);
for(const id of ['eye','lamps','icefield']){
  pilot.go(id);pilot.project(camera);camera.updateMatrixWorld();
  const {x,y,z}=camera.position,r=Math.hypot(y,z),a=Math.atan2(z,y);
  upright(camera,a);
  assert.equal(clearance.cast(x,a,r,0,0,0).time,1,id+' overlaps geometry');
  if(id==='eye')assert(x< -20&&r<.2&&camera.getWorldDirection(v).x>.98);
  if(id==='icefield')assert(Math.abs(x)<5&&water-r>1&&water-r<1.3);
  if(id==='icefield'||id==='lamps'){
    const spot=rig.targets[1].clone().project(camera);
    assert(Math.max(Math.abs(spot.x),Math.abs(spot.y),Math.abs(spot.z))<1,'Lost ice target at '+id);
  }
  if(id==='lamps'){
    assert(Math.abs(y+.0607-eye)<.00003&&clearance.cast(x,a,r,0,0,-.00001).time<1);
    for(let j=0;j<25;j++)pilot.move(.00016,0,0,.1);
    pilot.project(camera);
    assert(camera.position.x> -24.448,'Blocked before leaving the balcony');
  }
}
console.log('Searchlight positions, new viewpoints and eye height passed');
