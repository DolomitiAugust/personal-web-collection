// node tests/water-budget.mjs · adaptive sea detail and resource lifetime.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {waterline} from '../wave-grid.js';
import {ocean,updateVoyage} from '../ocean.js';
import {voyage} from '../voyage.js';
import data from '../map.json' with {type:'json'};

const vessel=new T.Group(),boat=new T.Group(),eye=new T.PerspectiveCamera();
boat.name='Resolution';
const sea=ocean(data),u=sea.uniforms;
const belts=[0,1].map(()=>new T.Mesh(new T.BufferGeometry(),sea));
vessel.add(boat,...belts);
const surface=waterline(vessel,data,belts),original=belts[0].geometry;
const renderer={getCurrentViewport:v=>v.set(0,0,1280,720)};
const draw=()=>{
  sea.onBeforeRender(renderer);
  return belts[0].geometry;
};
function render(quality,ice=0){
  u.ice.value=ice;
  const g=surface.render(eye,{quality,seconds:3,ice,cloud:0},draw);
  assert.ok(belts[0].geometry===original);
  assert.ok(belts[1].visible);
  return g;
}
const sailing=voyage(67);
updateVoyage(sailing);
eye.position.copy(sailing.eye);
const full=render(),origin=u.chartOrigin.value.clone();
assert.ok(render(.92)===full);
const lean=render(.68);
assert.ok(lean.index.count<.45*full.index.count);
assert.ok(u.chartOrigin.value.equals(origin));
assert.equal(u.swellPower.value,1);
assert.equal(u.swellTime.value,67);
assert.ok(u.drumOrigin.value.equals(sailing.center));
assert.ok(render(.92)===lean);
assert.ok(render(1)===full);
assert.ok(render(.68)===lean);
assert.ok(u.packMap.value===null);
updateVoyage(null);

// The central four metres in both directions and the remote ring keep
// the exact same positions. Check every shared edge, including the seam.
function fixedPoints(g){
  const {position:p,uv}=g.attributes,points=[],ring=2*Math.PI*8.05;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),s=uv.getY(i)*ring;
    if((Math.abs(x)<.00401&&Math.abs(s)<.00401)||(s>.081&&s<ring-.081))
      points.push(x,p.getY(i),p.getZ(i),uv.getY(i));
  }
  return points;
}
assert.deepEqual(fixedPoints(lean),fixedPoints(full));
const {position:p,uv}=lean.attributes,ids=new Map(),edges=new Set();
const point=Array.from({length:p.count},(_,i)=>{
  const key=[p.getX(i),p.getY(i),p.getZ(i)].join(',');
  if(!ids.has(key))ids.set(key,i);
  return ids.get(key);
});
let area=0;
for(let i=0;i<lean.index.count;i+=3){
  const [a,b,c]=lean.index.array.subarray(i,i+3);
  const twice=(p.getX(b)-p.getX(a))*(uv.getY(c)-uv.getY(a))-
              (p.getX(c)-p.getX(a))*(uv.getY(b)-uv.getY(a));
  assert.ok(twice>0);
  area+=twice/2;
  for(const [x,y] of [[a,b],[b,c],[c,a]]){
    if(Math.abs(p.getX(x))===10&&p.getX(x)===p.getX(y))continue;
    if(!edges.delete(point[y]*p.count+point[x]))edges.add(point[x]*p.count+point[y]);
  }
}
assert.ok(Math.abs(area-20)<.00001);
assert.equal(edges.size,0);

// A binocular view still resolves short waves from a distance.
eye.position.set(0,0,0);
assert.ok(render(.68)===original);
assert.ok(u.waveSpan.value/u.viewHeight.value>2.6);
eye.zoom=250;
eye.updateProjectionMatrix();
render(.68);
assert.ok(u.waveSpan.value/u.viewHeight.value<.09);
render(1);
assert.equal(u.waveSpan.value,0);
assert.ok(u.packMap.value===null);
eye.position.copy(sailing.eye);
assert.ok(render(.68,1)===original);
const field=u.packMap.value;
assert.equal(field.image.width,512);
assert.ok(render(.68)===lean);
assert.ok(render(.68,.5)===original);
assert.ok(u.packMap.value===field);
const disposed=[];
for(const g of [full,lean])g.addEventListener('dispose',()=>disposed.push(g.id));
surface.release();
assert.deepEqual(disposed,[full.id,lean.id]);
assert.ok(render(.68)!==lean);
surface.release();
console.log('Water budget passed',full.index.count/3,'→',lean.index.count/3,'triangles');
