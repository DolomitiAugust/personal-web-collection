// Run with node tests/north.mjs. Only canvas painting is stubbed.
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
const hub=vessel.getObjectByName('Alpha passage');
const drums=hub.children.filter(t=>t.isGroup&&t.userData.rotor);
assert.equal(drums.length,6);

// Metres from the hatch plane, with y measured above the walking surface.
const p=new T.Vector3(),halfWidth=radius*1000,aisle=1.28;
function pose(){
  pilot.project(camera);
  const {x,y,z}=camera.position;
  p.set(x+25,y+.0607,z).multiplyScalar(1000);
  assert(h.cast(x,Math.atan2(z,y),Math.hypot(y,z),0,0,0).time>0,'Occupied pose '+p.toArray());
}
function go(name='alpha'){
  pilot.go(name);pose();
  assert(Math.abs(p.y-eye*1000)<.1&&Math.abs(p.z)<.05,name+' spawn');
}
function move(forward=0,side=0,up=0){
  pilot.move(forward/1000,side/1000,up/1000,.1);pose();
}
function walk(distance,frames){
  const target=p.x+distance;
  for(let i=0;i<frames;i++){
    move(distance/frames);
    assert(Math.abs(p.y-eye*1000)<.15&&Math.abs(p.z)<.05,'Left centreline at '+p.x);
  }
  assert(Math.abs(p.x-target)<.03,'Blocked before '+target+' m');
}

// Normal stride, boost and scroll. The rear seal must stop even a large step.
for(const n of [3388,6,2]){
  go();assert(p.x>0&&p.x<2);
  walk(542,n);walk(-542,n);
  move(-420);assert(p.x>=halfWidth&&p.x<1);
}
for(const name of ['alpha','threshold']){
  go(name);
  if(name==='threshold')assert(p.x>=535&&p.x<=544);
  walk(551-p.x,6);
  move(0,0,12);assert(p.y>10,'Outlet obstructed');
  move(10);assert(p.x>560,'Could not enter chamber');
}
for(const side of [-1,1]){
  go('gallery');walk(123-p.x,2);
  for(let i=0;i<36;i++){
    move(0,side*.16);
    assert(p.y<2.45,'Gained height against the wall');
  }
  assert(p.z*side>2&&p.z*side<3-halfWidth,'Gallery side wall');
}
go('gallery');move(0,0,80);
assert(p.y>4&&p.y<5.4,'Roof');
move(0,0,-80);assert(Math.abs(p.y-eye*1000)<.05,'Floor');
console.log('North passage, round trips, walls, roof, floor and outlet passed');

// While turning, the complete body lies inside this horizontal radius.
// Outside the turn the rotor presents its slot to the visitor. Check both
// bounds against each triangle, independent of the static collision index.
const core=Math.hypot(1+halfWidth,aisle);
const origin=new T.Vector3(),box=new T.Box3(),mat=new T.Matrix4();
for(const drum of drums){
  const center=drum.position.x;
  for(const sign of [-1,1]){
    go(center>500?'threshold':'alpha');
    walk(center-p.x,1);move(0,sign*3);
    const reach=sign*p.z+halfWidth+eye*1000*Math.abs(Math.sin(Math.atan2(camera.position.z,camera.position.y)));
    assert(reach>1&&reach<aisle,'Guard staves at '+center);
  }
  for(const dx of [-1,0,1]){
    hub.userData.align(-25+(center+dx)/1000);
    assert(Math.abs(drum.rotation.y-(dx+1)*Math.PI/2)<1e-8,'Drum alignment');
  }
  for(const mesh of drum.children){
    assert(mesh.userData.rotor&&mesh.isInstancedMesh);
    const {attributes:{position},index}=mesh.geometry;
    for(let j=0;j<mesh.count;j++){
      mesh.getMatrixAt(j,mat);
      const verts=Array.from({length:position.count},(_,i)=>{
        const v=new T.Vector3().fromBufferAttribute(position,i).applyMatrix4(mat);
        v.y=0;return v;
      });
      for(let i=0;i<index.count;i+=3){
        box.makeEmpty();
        for(let k=0;k<3;k++)box.expandByPoint(verts[index.getX(i+k)]);
        assert(box.distanceToPoint(origin)>core,'Drum crosses the turning area');
        assert(box.min.x> -1+halfWidth||box.min.z>aisle||box.max.z< -aisle,'Drum blocks its slot');
      }
    }
  }
}
console.log('Six guarded and rotating drums passed');
