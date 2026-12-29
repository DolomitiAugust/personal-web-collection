// Run with node tests/airframe.mjs.
import assert from 'node:assert/strict';
import {Vector3} from '../vendor/three.module.min.js';
import {airframe} from '../airframe.js';
import {dragonfly} from '../dragonfly.js';
import {build} from '../model.js';
import {makeClearance} from '../clearance.js';
import data from '../map.json' with {type:'json'};

// A zero-thickness, single-sided wall with open edges. End positions
// alone cannot detect an excursion straight through it.
const wall=[0,0,0, 0,.1,0, 0,0,.1];
const obstacle={each(x0,y0,z0,x1,y1,z1,visit){visit(wall,0,3,6);}};
const clips=airframe(obstacle);
const point=(x,y=0,z=0)=>new Vector3(x,y,z);
for(const [y,z,expected] of [[.03,.03,true],[-.0068,.02,true],[-.0072,.02,false],
  [-.004,-.005,true],[-.005,-.005,false]]){
  const a=point(-.15,y,z), b=point(.15,y,z);
  assert.equal(clips(a,b),expected);
  assert.equal(clips(b,a),expected);
}
assert(!clips(point(-.1,.03,.03),point(-.0071,.03,.03)),'Ray crossed beyond current frame');
assert(clips(point(-.1,.03,.03),point(-.0069,.03,.03)),'Missing end cap');
assert(clips(point(0,.02,.02),point(0,.02,.02)),'Stationary contact');
assert(clips(point(.0069,-.1,.04),point(.0069,.2,.04)),'Parallel wing strike');
const body=airframe(obstacle,.0018);
for(const [y,expected] of [[-.0017,true],[-.0019,false]]){
  assert.equal(body(point(-.1,y,.02),point(.1,y,.02)),expected,'Free-floating clearance');
}

// Check the animated aircraft itself in km, including the moving wingtips.
const {craft,animate}=dragonfly(), vertex=new Vector3();
let reach=0;
for(let i=0;i<12;i++){
  animate(1/12,12,Math.cos(i*Math.PI/6),Math.sin(i*Math.PI/6));
  craft.updateMatrixWorld();
  craft.traverse(m=>{
    if(!m.isMesh)return;
    const p=m.geometry.attributes.position;
    for(let j=0;j<p.count;j++)
      reach=Math.max(reach,vertex.fromBufferAttribute(p,j).applyMatrix4(m.matrixWorld).lengthSq());
  });
}
assert(reach>.0065**2&&reach<.007**2,'Aircraft size or wingtip clearance');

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
const blocked=airframe(makeClearance(data,vessel));
assert(!blocked(point(-23.9),point(19)),'Blocked axial flight');
assert(!blocked(point(0,-.1),point(0,.1)),'Blocked crossing through axis');
assert(blocked(point(-24.3),point(-24.7)),'Open north hub');
const sea=data.projection.referenceRadius+data.sea.northCliff;
assert(!blocked(point(-1,sea-.008),point(1,sea-.008)),'Blocked above sea');
assert(blocked(point(-1,sea-.008),point(1,sea-.006)),'Clipped sea');
for(const [x,y,z] of vessel.getObjectByName('South bowl').userData.tips){
  assert(blocked(point(x-.2,y,z),point(x+.2,y,z)),'Clipped horn');
}
console.log('Swept aircraft, wing and tail clearance, axial flight, sea and horn contacts passed');
