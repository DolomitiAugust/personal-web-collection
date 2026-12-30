// The live mesh must be watertight without replacing either collision belt.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {waterline} from '../wave-grid.js';
import {ocean,updateVoyage} from '../ocean.js';
import {voyage} from '../voyage.js';
import data from '../map.json' with {type:'json'};

const scene=new T.Group(),boat=new T.Group(),eye=new T.PerspectiveCamera();
boat.name='Resolution';
const material=ocean(data),u=material.uniforms;
const belts=[0,1].map(()=>new T.Mesh(new T.BufferGeometry(),material));
scene.add(boat,...belts);
const surface=waterline(scene,data,belts),before=belts[0].geometry;
const base={cloud:0,ice:0,power:1,seconds:3.25};
eye.position.set(-4.996,8.048,0);
const current=()=>belts[0].geometry;
const grid=surface.render(eye,base,current);
assert.notEqual(grid,before);
assert.equal(current(),before);
assert.equal(u.swellPower.value,1);
const {position:p,uv}=grid.attributes,indices=grid.index.array;
assert.ok(p.count<65536);
let area=0;
const edges=new Set();
for(let i=0;i<indices.length;i+=3){
  const [a,b,c]=indices.subarray(i,i+3);
  const ax=p.getX(a),ay=uv.getY(a);
  const twice=(p.getX(b)-ax)*(uv.getY(c)-ay)-(p.getX(c)-ax)*(uv.getY(b)-ay);
  assert.ok(twice>0);
  area+=twice/2;
  for(const [x,y] of [[a,b],[b,c],[c,a]]){
    if(!edges.delete(y*p.count+x))edges.add(x*p.count+y);
  }
}
assert.ok(Math.abs(area-20)<.00001); // ±10 km before clipping at the cliffs
const seam=new Set();
for(const key of edges){
  const x=Math.floor(key/p.count),y=key%p.count;
  if(Math.abs(p.getX(x))===10&&p.getX(x)===p.getX(y))continue;
  const point=i=>[p.getX(i),p.getY(i),p.getZ(i)].join(',');
  if(!seam.delete(point(y)+'/'+point(x)))seam.add(point(x)+'/'+point(y));
}
assert.equal(seam.size,0);
assert.throws(()=>surface.render(eye,base,()=>{
  assert.equal(belts[1].visible,false);
  throw Error('interrupted draw');
}),/interrupted draw/);
assert.equal(current(),before);
assert.equal(belts[1].visible,true);
for(const ice of [1,.5,.075]){
  assert.equal(surface.render(eye,{...base,ice},current),before);
  assert.equal(u.swellPower.value,0);
}
const sailing=voyage(67);
updateVoyage(sailing);
eye.position.copy(sailing.eye);
assert.equal(surface.render(eye,base,current),grid);
assert.equal(u.swellTime.value,67);
assert.ok(u.drumOrigin.value.equals(sailing.center));
updateVoyage(null);
eye.position.set(0,0,0);
assert.equal(surface.render(eye,base,current),before);
assert.equal(u.swellTime.value,base.seconds);
surface.release();
assert.equal(scene.children.length,3);
console.log('Waterline passed',p.count,'vertices');
