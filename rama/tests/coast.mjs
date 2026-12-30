// Run with node tests/coast.mjs. Only canvas painting is stubbed.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {ocean} from '../ocean.js';
import {build} from '../model.js';
import {lookout} from '../lookout.js';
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
const clearance=makeClearance(data,vessel,lookout(data));
const {cast}=clearance, pilot=traveller(data,clearance);
const camera=new T.PerspectiveCamera(61,16/9,.001,300);
const north=data.projection.referenceRadius,water=north+data.sea.northCliff;
const south=water-data.sea.southCliff,coast=data.sea.width/2;
const {length,width,depth,shoreGap,relativeToStairsX}=data.lights;
const start=coast+shoreGap,mid=start+length/2;
const meshes=name=>vessel.getObjectsByProperty('name',name);
const walls=meshes('Seawall'),sea=meshes('Cylindrical Sea');
const lamps=meshes('Linear sun'),banks=meshes('Valley banks');
assert.equal(lamps.length,6);
assert.equal(banks.length,6);

function near(actual,expected,tolerance,label){
  assert(Math.abs(actual-expected)<tolerance,label+' (km): '+actual+' vs '+expected);
}
// A sea reflection must look through the same aperture the walker
// can enter. Compare against the drawn diffuser, including its fillets.
const optics=ocean(data).uniforms;
assert.deepEqual(optics.trough.value.toArray(),[start,start+length,width/2,depth]);
for(const lamp of lamps){
  const {radial,keyDir}=lamp.material.uniforms;
  const {section}=lamp.geometry.attributes;
  const bounds=new T.Box3().setFromBufferAttribute(section);
  near(bounds.max.y/1000,optics.floorWidth.value,1e-7,'Reflecting half-width');
  near(bounds.min.z/1000,optics.trough.value.w,1e-7,'Reflecting depth');
  const c=radial.value.dot(optics.firstLight.value);
  assert(Math.abs(c*(4*c*c-3)-1)<1e-6,'Wrong lamp meridian');
  assert(banks.some(b=>b.material.uniforms.keyDir===keyDir),'Detached bank illumination');
}
// Compare the swept body stop with an independent ray through the drawn
// surface. Cover both sides of the lid seam and the middle of a facet.
function ground(group,x,a,target){
  const start=target-.01,c=Math.cos(a),s=Math.sin(a);
  const origin=new T.Vector3(x,start*c,start*s);
  const [hit]=new T.Raycaster(origin,new T.Vector3(0,c,s),0,.02).intersectObjects(group);
  const tag=x+' km, angle '+a;
  assert(hit,'Missing surface at '+tag);
  near(hit.distance,.01,.000018,'Surface radius at '+tag);
  const stop=cast(x,a,start,0,0,-.02);
  assert(stop.time<1&&stop.up>.99,'Fell through surface at '+tag);
  near(stop.time*.02+eye,hit.distance,.000002,'Floor contact at '+tag);
}
for(const [sign,r,group] of [[-1,north,meshes('Northern plain')],[1,south,meshes('Southern plain')]]){
  for(const sector of [-1.001,-.999,18.0625,52.999,53.001]){
    const a=sector*Math.PI/96;
    ground(sea,sign*(coast-.04),a,water);
    ground(group,sign*(coast+.04),a,r);
    const [hit]=new T.Raycaster(new T.Vector3(0,(r+.02)*Math.cos(a),(r+.02)*Math.sin(a)),
      new T.Vector3(sign,0,0)).intersectObjects(walls);
    near(hit?.distance,5,.000001,'Cliff plane');
    const stop=cast(sign*(coast-.2),a,r+.02,sign*.42,0,0);
    near(stop.time*.42+radius,.2,.000001,'Cliff sweep');
    assert(sign*stop.x<-.99);
    // The 1,536-sector plain tapers to the original 192 bowl chords.
    // At their joint a facet can lie up to 1.08 m inside the nominal radius.
    for(const x of [19.799,19.801,19.999,20,20.001]){
      const contact=cast(sign*x,a,r-.012,0,0,-.04);
      near(contact.time*.04+eye,.012,.00112,'Plain-to-bowl join');
    }
  }
  for(const deg of data.stairs.angles){
    const a=deg*Math.PI/180+relativeToStairsX/north;
    ground(lamps,sign*(mid+.42),a,r+depth);
    for(const d of [-1,1]){
      const end=sign*mid+d*length/2;
      ground(group,end+d*.05,a,r);
      const front=cast(end-d*.2,a,r+depth/2,d*.42,0,0);
      near(front.time*.42+radius,.2,.000003,'Valley end wall');
      assert(d*front.x<-.99);
      ground(group,sign*mid,a+d*(width/2+.002)/r,r);
      // Half way down either bank, a lateral sweep should meet the 60°
      // slope, allowing for the body's width, foot and the rounded edges.
      const side=cast(sign*mid,a,r+depth/2,0,d*width,0);
      near(side.time*width,width/2-depth/(2*Math.sqrt(3)),.002,'Valley side');
      assert(d*side.side<-.8&&side.up>.45&&side.up<.55);
    }
  }
}
console.log('Both coasts, sea, plain seams, bowl joins and six light valleys passed');

function position(){
  pilot.project(camera);
  const {x,y,z}=camera.position, a=Math.atan2(z,y),r=Math.hypot(y,z);
  assert.equal(cast(x,a,r,0,0,0).time,1,'Occupied position at '+camera.position.toArray());
  return {x,a,floor:r+eye};
}
for(const name of ['plain','valley','floor','plateau','cliffs']){
  pilot.go(name);
  const {x,floor}=position();
  assert(name==='plateau'||name==='cliffs'?x>0:x< -coast,'Unexpected start '+name);
  if(name==='floor')near(floor,north+depth,.000018,'Light valley floor');
  if(name==='plateau')near(floor,south,.000018,'South plateau');
}
pilot.go('waterline');
const mark=position();
near(mark.floor,water,.000018,'Waterline eye height');
near(mark.x,-4.99345,.000001,'Off the north stairs');
pilot.go('raft');
const pad=position();
pilot.go('blue');
const blue=position();
near(blue.floor,water,.000018,'Northern cliff from the water');
near(water-pad.floor,.0002,.000002,'Last dry tread');
pilot.go('steps');
const top=position();
near(top.floor,north,.000002,'Stairhead');
// Walk the entire unguarded staircase at 1.6 m/s. Check each pose against
// the actual cliff, raft, stair and water meshes, in both directions.
let current=top;
for(const direction of [1,-1]){
  for(let i=0;i<530;i++){
    pilot.move(.00016*direction,0,0,.1);
    const next=position();
    near(next.x,top.x,.00001,'Lateral drift on stair');
    near((current.a-next.a)*north,direction*.00016,.000003,'Blocked on stair');
    const drop=(next.floor-current.floor)*direction;
    assert(drop>-.000002&&drop<.000203,'Skipped or climbed a step');
    current=next;
  }
  near(current.floor,direction>0?water:north,.000018,'End of stair');
}
console.log('Raft landing and full stair round trip passed');

// A complete orbit at water level crosses both edges of the removable
// section. Keep the axis coordinate fixed and stress the solver at 1 km/s.
pilot.go('sea');
const seaStart=position();
const forward=camera.getWorldDirection(new T.Vector3());
const angle=Math.atan2(forward.y*Math.sin(seaStart.a)-forward.z*Math.cos(seaStart.a),forward.x);
pilot.look(-Math.PI/2-angle,0);
pilot.move(0,0,-.5,.1);
let theta=position().a,rotation=0;
for(let i=0;i<510;i++){
  pilot.move(.1,0,0,.1);
  const {x,a,floor}=position();
  near(x,seaStart.x,.000001,'Drift during sea orbit');
  near(floor,water,.000018,'Sea radius');
  const delta=Math.atan2(Math.sin(a-theta),Math.cos(a-theta));
  // A step lifts the eye by 23 cm, shortening the turning radius.
  near(delta*(water-eye),.1,.000005,'Interrupted sea orbit');
  rotation+=delta;
  theta=a;
}
assert(rotation>2*Math.PI,'Did not complete a full orbit');
console.log('51 km at water level passed');
