import assert from 'node:assert/strict';
import {bufferRatio,renderBudget} from '../render-budget.js';

const b=renderBudget();
let time=0;
function frames(n,ms,delay=0){
  let q;
  for(let i=0;i<n;i++)q=b.sample(time+=ms,true,delay);
  return q;
}
assert.equal(frames(1,16),1);
assert.equal(frames(1,900),1);
assert.equal(frames(24,17),1,'a compilation stall should not cause a rescale');
assert.equal(frames(24,49,33),1,'discount automatic rotation timer');
assert.equal(frames(12,42),.88);
assert.equal(frames(12,43),.76);
assert.equal(frames(12,42),.60);
assert.equal(frames(24,29),.60);
assert.equal(frames(47,16),.60);
assert.equal(frames(1,16),.76);
assert.equal(b.sample(time+=50,false),1,'restore full detail on pause');
assert.equal(frames(1,20000),.76,'an idle interval is not a frame');
assert.equal(frames(96,17),1);
assert.equal(frames(5,90),.76);
b.reset();
assert.equal(frames(1,2000),1);
for(const [width,height,dpr] of [[320,395,1],[390,844,3],[1280,720,1],[1920,1080,2]]){
  const native=Math.min(dpr,Math.sqrt(900000/(width*height)));
  const pixels=q=>width*height*bufferRatio(width,height,native,q)**2;
  assert.equal(bufferRatio(width,height,native,1),native);
  assert(pixels(.6)<=pixels(.76)&&pixels(.76)<=pixels(.88)&&pixels(.88)<=pixels(1));
  assert(Math.abs(pixels(.6)-Math.min(pixels(1),Math.max(160000,pixels(1)*.36)))<.001);
}
console.log('Dynamic resolution thresholds, recovery and display limits passed');
