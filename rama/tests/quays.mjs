// Run with node tests/quays.mjs. Only canvas painting is stubbed.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {build} from '../model.js';
import {lookout} from '../lookout.js';
import {makeClearance} from '../clearance.js';
import {traveller} from '../travel.js';
import {eye} from '../collision.js';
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
function position(){
  pilot.project(camera);
  const {x,y,z}=camera.position,a=Math.atan2(z,y),r=Math.hypot(y,z);
  assert.equal(cast(x,a,r,0,0,0).time,1,'Body in structure at '+camera.position.toArray());
  const offset=a-data.island.x/north;
  const u=north*Math.atan2(Math.sin(offset),Math.cos(offset));
  return {v:x*1000,u:u*1000,h:(water-r-eye)*1000};
}
function near(value,target,error,label){
  assert(Math.abs(value-target)<error,label+' expected '+target+', got '+value);
}
function step(forward,side=0){
  pilot.move(forward*.001,side*.001,0,.1);
  return position();
}
// All test distances below are in metres. Keep each advance shorter
// than one tread, so that a missed step is observable in either direction.
pilot.go('pier');
const berth=position();
let current=berth;
near(current.h,2,.02,'Pier deck');
for(const dir of [1,-1]){
  let rises=0,i=0;
  while(dir>0?current.u<145:current.u>berth.u){
    assert(++i<550,'Cannot finish the outer stair');
    const next=step(dir*.28);
    near(next.v,-1500.5,.005,'Outer stair drift');
    near((next.u-current.u)*dir,.28,.004,'Blocked on pier flight at '+current.u);
    const rise=(next.h-current.h)*dir;
    assert(rise>-.004&&rise<.21,'Skipped a step on pier flight at '+current.u+' rise '+rise);
    if(rise>.17)rises++;
    current=next;
  }
  assert.equal(rises,425,'Pier risers');
  if(dir===1){
    near(current.h,87,.02,'Head of the pier stair');
    const crest=step(0,5.5);
    near(crest.h,87,.02,'Pier to crest');
    // Walk along the curved crest to the inner staircase and back.
    const arc=crest.u*(water-.087-eye)/north;
    const entrance=step(-arc);
    near(entrance.u,0,.02,'Walk to the north entrance');
    near(entrance.h,87,.02,'North entrance height');
    near(step(arc).u,crest.u,.02,'Return along the crest');
    current=step(0,-5.5);
    near(current.v,-1500.5,.005,'Crest to pier');
  }else near(current.h,2,.02,'Return to pier deck');
}
console.log('Pier round trip passed');

// At both ends, test the central flight and the smooth lanes to its
// left and right. The apron is flat, so use one continuous sweep there.
for(const [id,dir] of [['quay',1],['southquay',-1]]){
  for(const lane of [0,-5.4,5.4]){
    pilot.go(id);
    let p=step(0,-lane);
    near(p.h,87,.02,id+' crest');
    const start=p.v,apron=Math.abs(start)-94-1140;
    near(start,-dir*1495,5,id+' on the 10 m crest');
    for(const travel of [dir,-dir]){
      let rises=0;
      if(travel!==dir)p=step(travel*apron);
      for(let i=0;i<200;i++){
        const next=step(.47*travel);
        near(next.u,lane,.04,id+' lane drift');
        near(next.v-p.v,.47*travel,.002,id+' blocked in lane '+lane+' at '+p.v);
        const drop=(p.h-next.h)*travel*dir;
        assert(drop>-.004&&drop<(lane ? .16 : .21),id+' unexpected drop '+drop+' at '+p.v);
        if(drop>.17)rises++;
        p=next;
      }
      assert.equal(rises,lane ? 0 : 100,id+' risers in lane '+lane);
      if(travel===dir){
        p=step(travel*apron);
        near(p.v,-dir*1140,.01,id+' to plaza');
        near(p.h,67,.09,id+' street level');
      }else {
        near(p.h,87,.02,id+' return to dyke');
        near(p.v,start,.01,id+' return');
      }
    }
    console.log(id,lane,'passed');
  }
}
