// Run with node tests/scale.mjs. Only canvas painting is stubbed.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {build} from '../model.js';
import {lookout} from '../lookout.js';
import {makeClearance} from '../clearance.js';
import {traveller} from '../travel.js';
import {fieldOfView} from '../optics.js';
import {islandCrew,streetLight} from '../street.js';
import data from '../map.json' with {type:'json'};

const blank=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});
const gradient=()=>({addColorStop(){}});
globalThis.document={createElement(){
  const canvas={},ctx=new Proxy({canvas,createImageData:blank,
    getImageData:(x,y,w,h)=>blank(w,h),createLinearGradient:gradient,
    createRadialGradient:gradient},{get:(o,k)=>o[k]||(()=>{})});
  canvas.getContext=()=>ctx;return canvas;
}};
const {vessel,open}=build(data,{lazyHull:true});
open(false);
vessel.updateMatrixWorld(true);
const clearance=makeClearance(data,vessel,lookout(data)),pilot=traveller(data,clearance);
const R=data.projection.referenceRadius,deck=R+data.sea.northCliff-.067;
const {PI,cos,sin}=Math,angle=PI/12;
const [paving,metal,stone]=['paving','metal','stone'].map(n=>vessel.getObjectByName('new-york-'+n));
function point(u,v,h=0){
  const a=(data.island.x+u)/R;
  return new T.Vector3(v,(deck-h)*cos(a),(deck-h)*sin(a));
}
function tube(a){
  return point(.892*sin(a),-.892*cos(a),.057);
}
function hit(origin,dir,objects){
  return new T.Raycaster(origin,dir,.000001,.5).intersectObjects(objects)[0];
}

// Project the middle pipe and two clear gaps onto the actual paving.
// Trace back toward the local key, including walls in the visibility test.
const sun=new T.Vector3(...streetLight).normalize()
  .applyAxisAngle(new T.Vector3(1,0,0),data.island.x/R-PI);
assert(metal.castShadow&&paving.receiveShadow);
for(const offset of [-.025,0,.025]){
  const anchor=tube(angle+offset);
  const floor=hit(anchor,sun.clone().negate(),[paving]);
  assert(floor,'Missing pavement below pipe bank');
  const blocker=hit(floor.point,sun,[stone,metal]);
  if(offset===0){
    assert.equal(blocker?.object.name,metal.name);
    assert(blocker.point.distanceTo(anchor)<.005,'Shadow missed its pipe');
  }else assert(!blocker,'Street beside the pipe shadow is unlit');
}

const figures=vessel.getObjectsByProperty('name','Surveyor');
const crew=islandCrew.map(([u,v])=>figures.find(f=>f.position.distanceTo(point(u,v))<.00001));
assert(crew.length===2&&crew.every(Boolean));
for(const aspect of [16/9,390/794,21/9]){
  const camera=new T.PerspectiveCamera(fieldOfView(aspect),aspect,.00015,300);
  function visit(id){
    pilot.go(id,aspect);
    pilot.project(camera);
    camera.updateMatrixWorld();
  }
  function visible(p,subject){
    const ndc=p.clone().project(camera);
    assert(Math.max(Math.abs(ndc.x),Math.abs(ndc.y),Math.abs(ndc.z))<1,'Outside frame');
    const front=hit(camera.position,p.clone().sub(camera.position).normalize(),[metal,stone,...crew]);
    assert(front?.object===subject,'Occluded '+subject.name);
    return front.point;
  }
  visit('new-york');
  const heights=crew.map(frame=>{
    const suit=frame.children[0];
    visible(frame.localToWorld(new T.Vector3(0,1,0)),suit);
    suit.geometry.computeBoundingBox();
    const {min,max}=suit.geometry.boundingBox;
    const y=h=>frame.localToWorld(new T.Vector3(0,h,0)).project(camera).y;
    assert(y(min.y)>-.66&&y(max.y)<1,'Clipped suit');
    return y(max.y)-y(min.y);
  });
  assert(heights[0]/heights[1]>=9,'Near and far surveyors lost perspective');
  visit('pipes');
  for(const k of [-1,0,1]){
    const target=tube(angle+k*.009);
    assert(visible(target,metal).distanceTo(target)<.005,'A nearer pipe blocks the view');
  }
  const start=camera.position.clone();
  const ground=hit(start,camera.up.clone().negate(),[paving]);
  assert(Math.abs(ground.distance-.00168)<.000005,'Expected 1.68 m above the street');

  // Walk beneath the pipes. Count separate spans even where the gaps
  // are barely wider than the swept body.
  let under=false,spans=0;
  for(let i=0;i<440;i++){
    pilot.move(.00016,0,0,.1);
    pilot.project(camera);
    const {x,y,z}=camera.position,a=Math.atan2(z,y),r=Math.hypot(y,z);
    assert(pilot.grounded&&clearance.cast(x,a,r,0,0,0).time===1,'Interrupted walk');
    const overhead=clearance.cast(x,a,r,0,0,.07).time<1;
    if(overhead&&!under)spans++;
    under=overhead;
  }
  assert.equal(spans,3);
  assert(!under&&start.distanceTo(camera.position)>.070,'Did not clear the crossing');

  // Hold outside the first return. Moving in, across the metal or
  // dropping back down to street level must use the same solid skin.
  function clear(){
    pilot.project(camera);
    const {x,y,z}=camera.position;
    assert.equal(clearance.cast(x,Math.atan2(z,y),Math.hypot(y,z),0,0,0).time,1);
  }
  visit('ringwall');
  clear();
  assert(pilot.grounded);
  const wall=hit(camera.position,camera.getWorldDirection(new T.Vector3()),[metal,stone]);
  assert(wall?.object===stone&&wall.distance<.005,'Wet wall out of reach');
  const startAtWall=camera.position.clone();
  pilot.move(.002,0,0,.5);
  clear();
  assert(pilot.grounded&&startAtWall.distanceTo(camera.position)>.001,'Cannot follow the wall');

  visit('collar');
  clear();
  assert(!pilot.grounded);
  const lip=hit(camera.position,camera.getWorldDirection(new T.Vector3()),[metal,stone]);
  assert(lip?.object===metal&&lip.distance>.002&&lip.distance<.016,'Lost the collar in frame');
  for(const [forward,side] of [[.024,0],[0,-.024]]){
    visit('collar');
    // Face the inner wall squarely, or strafe into the nearest pipe
    // at its centre height, instead of glancing along its shoulder.
    pilot.look(angle-pilot.heading,0);
    if(side)pilot.move(0,0,-.006,1);
    clear();
    const from=camera.position.clone();
    for(let i=0;i<30;i++){
      pilot.move(forward/30,side/30,0,.05);
      clear();
    }
    const metres=1000*from.distanceTo(camera.position);
    assert(metres>6&&metres<14,`Expected ${side?'pipe':'wall'} contact, moved ${metres} m`);
  }
  visit('collar');
  pilot.move(0,0,-.075,1);
  clear();
  assert(pilot.grounded,'Did not reach the street below the shoulder');
}
console.log('Island crew perspective, eye height, three overhead pipes and street shadows passed');
