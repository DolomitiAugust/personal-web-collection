import assert from 'node:assert/strict';
import {outside,soundPaths,bearing,stride,openingSounds} from '../src/room-acoustics.js';
import {footstep,mechanism,call} from '../src/room-foley.js';

const at=(x,z=0)=>({x,z});
const eye={position:at(0),rotation:{y:0}};
const door={point:at(1),aperture:1};
const windows=[1,3,5].map(x=>({point:at(x+1),aperture:0}));
const plan={doors:[{span:[1000,-500,1000,500]}]};
const clear=soundPaths(plan,[door],()=>false);
const blocked=soundPaths(plan,[door],()=>true);
const near=outside(eye,windows,clear);
windows[0].aperture=.5;
const half=outside(eye,windows,clear);
windows[0].aperture=1;
const full=outside(eye,windows,clear);
assert(full.level>half.level && half.level>near.level);
assert(full.cutoff>half.cutoff && half.cutoff>near.cutoff);
assert(outside(eye,windows,blocked).level<near.level*2);
assert(full.pan>.7);
eye.rotation.y=Math.PI;
assert(outside(eye,windows,clear).pan<-.7);
assert(Math.abs(bearing(eye,at(0,2)))<1e-6);
door.aperture=0;
assert(outside(eye,windows,clear).level<half.level);
assert.equal(clear(eye.position,at(2),door),1);
assert.equal(clear(eye.position,at(2,2)),1);
eye.position=at(-6);
assert(outside(eye,windows,clear).level<near.level);

for(const fps of [10,30,60,120]){
  const walk=stride(),steps=[];
  walk.reset(at(0));
  for(let i=1;i<=fps*3;i++){
    const step=walk.sample(at(i*1.32/fps),1000*i/fps,true);
    if(step)steps.push(step.side);
  }
  assert.deepEqual(steps,[-1,1,-1,1,-1,1,-1]);
  assert.equal(walk.sample(at(3.96),3400,false),undefined);
  walk.reset(at(15));
  assert.equal(walk.sample(at(15),4000,false),undefined);
  assert.equal(walk.sample(at(15.06),4100,true),undefined);
}

door.aperture=1;
for(const w of windows)w.aperture=0;
const emitted=[], watch=openingSounds([door],windows);
const tick=()=>watch.update(at(0),(item,kind,phase)=>emitted.push([kind,phase,item.point.x]));
tick(); // blocked attempt, no motion
door.aperture=.4;tick();
door.aperture=.7;tick(); // collision reverses the swing
door.aperture=1;tick();
for(const w of windows)w.aperture=1;
tick();tick(); // one frame, reduced motion
assert.deepEqual(emitted,[['door','closing',1],['door','opening',1],['door','open',1],['window','open',2]]);
door.aperture=0;watch.reset();tick();
assert.equal(emitted.length,4);

const ctx={createBuffer(ch,n,hz){
  assert.equal(ch,1);assert.equal(hz,24000);
  const data=new Float32Array(n);
  return {getChannelData:()=>data};
}};
function energy(buffer){
  const data=buffer.getChannelData(0);
  let sum=0;
  for(const sample of data){
    assert(Math.abs(sample)<1);
    sum+=sample*sample;
  }
  assert(sum>.001);
  return sum;
}
for(let i=0;i<6;i++){
  const soft=energy(footstep(ctx,'soft'));
  for(const surface of ['stone','wood'])assert(energy(footstep(ctx,surface))>soft*1.8);
  for(const kind of ['slider','door','window']){
    for(const phase of ['opening','open','closing','closed'])energy(mechanism(ctx,kind,phase));
  }
  for(const evening of [true,false])energy(call(ctx,evening));
}
console.log('Walk audio OK: paths, pan, openings, reduced motion, stride and sound levels');
