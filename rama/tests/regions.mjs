// Run with node tests/regions.mjs. Only canvas painting is stubbed.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {build} from '../model.js';
import {lookout} from '../lookout.js';
import {makeClearance} from '../clearance.js';
import {traveller} from '../travel.js';
import {sweeper,spatialIndex,regionalIndex} from '../collision.js';
import data from '../map.json' with {type:'json'};

const blank=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});
const gradient=()=>({addColorStop(){}});
globalThis.document={createElement(){
  const canvas={},ctx=new Proxy({canvas,createImageData:blank,
    getImageData:(x,y,w,h)=>blank(w,h),createLinearGradient:gradient,
    createRadialGradient:gradient},{get:(o,k)=>o[k]||(()=>{})});
  canvas.getContext=()=>ctx;return canvas;
}};

const {vessel,open,hull,shell,interior,lid}=build(data,{lazyHull:true});
open(false);
assert(!shell.visible&&!vessel.getObjectByName('North lock 2'));
const deck=lookout(data),groups=[interior,lid,deck];
const clearance=makeClearance(data,vessel,deck),each=clearance.each;
assert.equal(each.triangles(),0);
const pilot=traveller(data,clearance);
const north=each.triangles();
assert(north>0&&north<50000);
hull(true);open(false,'hull');
const plate=vessel.getObjectByName('North end plate');
assert(plate&&shell.visible&&vessel.getObjectByName('North lock 2'));
let disposed=0;
plate.material.map.addEventListener('dispose',()=>disposed++);
hull(false);hull(false);open(false);
assert.equal(disposed,1);
hull(true);open(true);
assert(plate===vessel.getObjectByName('North end plate')&&!lid.visible);
hull(false);open(false);

// Compare the same sweeps against a single tree over the full model.
// Exercise repeated jumps between zones, eviction and oblique, long casts.
const full=sweeper(spatialIndex(groups));
const camera=new T.PerspectiveCamera();
for(const id of ['shore','steps','raft','waterline','pier','plaza','new-york','quay',
    'paris','tokyo','beijing','london','rome','moscow','floor','leap','alpha','gallery',
    'threshold','cliffs','shore']){
  pilot.go(id);
  pilot.project(camera);
  const {x,y,z}=camera.position,a=Math.atan2(z,y),r=Math.hypot(y,z);
  for(const [dx,arc,up] of [[0,0,0],[0,0,-.12],[0,0,.03],[.12,.017,0],[-.26,-.002,.0002],[.04,-.12,-.05]]){
    const expected=full(x,a,r,dx,arc,up),actual=clearance.cast(x,a,r,dx,arc,up);
    assert(Math.abs(actual.time-expected.time)<1e-8,id+' '+[dx,arc,up]);
  }
  assert(each.triangles()<=240000);
}
each.release();
assert.equal(each.triangles(),0);
pilot.go('shore');
assert.equal(each.triangles(),north);
assert.equal(pilot.surface,'Rolled steel');

// A query larger than the cache must still visit every touched region.
const tiny=regionalIndex(groups,1);
let triangles=0;
tiny(-30,-12,-12,30,12,12,()=>triangles++);
assert.equal(triangles,tiny.triangles());
assert(triangles>900000);
tiny(30,30,30,31,31,31,()=>assert.fail());
assert.equal(tiny.triangles(),0);
console.log({north,triangles});
