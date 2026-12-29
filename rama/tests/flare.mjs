// Run with node tests/flare.mjs. Compare the compressed fuse to a free
// flight, then check isolation from the other interior and exterior views.
import assert from 'node:assert/strict';
import {Group,Matrix4,PointLight,Vector3} from '../vendor/three.module.min.js';
import {coast} from '../mechanics.js';
import {fuseAge,launch,surveyFlare,yieldAt} from '../flare.js';

assert.equal(fuseAge(.5),0);
assert.equal(fuseAge(5),120);
assert.equal(fuseAge(20),135);
const p=launch(.5,new Vector3()),v=new Vector3(.02,.00054,.00025);
const moved=new Vector3();
for(let frame=31;frame<=1200;frame++){
  const t=frame/60, dt=fuseAge(t)-fuseAge((frame-1)/60);
  assert.ok(dt>=0);
  coast(p,v,dt);
  launch(t,moved);
  assert.ok(p.distanceTo(moved)<1e-10);
  assert.ok(yieldAt(t)>=0&&yieldAt(t)<=1);
  if(t<=5||t>=19.8)assert.equal(yieldAt(t),0);
}
assert.equal(yieldAt(5.25),1);
assert.ok(yieldAt(9)>yieldAt(15));
assert.ok(yieldAt(18.85)>yieldAt(18));

const ship=new Group(),flare=surveyFlare(ship);
const light=new PointLight(0xc0e7ff,31,25,2);
light.position.set(-17,0,0);
const previous=light.clone();
flare.sample({landing:true,signal:.1});
assert.equal(ship.children.length,2);
assert.ok(ship.children.every(o=>o.visible));
// Compare all glove vertices to a cylinder enclosing the canister, in
// its local millimetres, at 1 ms intervals across the finger release.
const glove=ship.getObjectByName('Suit glove · 08-17');
const shell=ship.getObjectByName('Survey flare · 08-16');
const relative=new Matrix4(),instance=new Matrix4(),vertex=new Vector3();
let margin=Infinity;
for(let i=0;i<=216;i++){
  const t=.32+i*.001;
  flare.sample({landing:true,signal:t});
  ship.updateMatrixWorld();
  relative.copy(shell.matrixWorld).invert().multiply(glove.matrixWorld);
  for(const mesh of glove.children){
    const points=mesh.geometry.attributes.position;
    for(let j=0;j<mesh.count;j++){
      mesh.getMatrixAt(j,instance);
      instance.premultiply(relative);
      for(let k=0;k<points.count;k++){
        vertex.fromBufferAttribute(points,k).applyMatrix4(instance);
        const {x,y,z}=vertex;
        margin=Math.min(margin,Math.max(Math.abs(y)-63,Math.sqrt(x*x+z*z)-22));
      }
    }
  }
}
assert.ok(margin>0&&Number.isFinite(margin));
console.log('Minimum sampled glove vertex clearance, mm:',margin);
flare.sample({landing:true,signal:5.25});
assert.ok(ship.children.every(o=>!o.visible));
const view=()=>{
  assert.ok(light.position.distanceTo(launch(5.25,p))<1e-10);
  assert.ok(light.intensity>previous.intensity);
};
flare.illuminate(light,view);
assert.deepEqual(light.position,previous.position);
assert.throws(()=>flare.illuminate(light,()=>{throw Error('interrupted frame');}),/interrupted/);
for(const key of ['position','color','intensity','distance','decay'])assert.deepEqual(light[key],previous[key]);
flare.sample({landing:true});
assert.equal(flare.pulse.w,0);
flare.sample({landing:true,signal:0});
flare.sample({});
assert.ok(ship.children.every(o=>!o.visible));
assert.ok(flare.pulse.w<0);
console.log('Compressed two-minute fuse, rotating-frame flight, burn and light restoration passed');
