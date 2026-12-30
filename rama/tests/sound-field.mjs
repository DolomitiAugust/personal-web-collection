import assert from 'node:assert/strict';
import {acousticField} from '../sound-field.js';
import {lighting} from '../awakening.js';
import data from '../map.json' with {type:'json'};

const R=data.projection.referenceRadius,water=R+data.sea.northCliff;
const day=lighting(5),axis={x:1,y:0,z:0},reverse={x:-1,y:0,z:0};
function field(x,h,arc=0,right=axis,state=day){
  const a=(data.island.x+arc)/R,r=water-h;
  return acousticField(data,{x,y:r*Math.cos(a),z:r*Math.sin(a)},right,state);
}
const coast=-data.sea.width/2;
const shore=field(coast+.013,.05168),steps=field(coast+.001,.024);
const boat=field(coast+.00655,.00168),plateau=field(-coast+.004,.50168);
assert(boat.sea>steps.sea&&steps.sea>shore.sea&&shore.sea>plateau.sea);
assert(boat.foam>shore.foam&&shore.foam>plateau.foam);
assert(boat.pan<-.5&&shore.pan<0&&plateau.pan<0);
assert.equal(boat.pan,-field(coast+.00655,.00168,0,reverse).pan);
assert.equal(field(coast+.00655,.00168,0,axis,lighting(0)).sea,0);
const below=field(coast+.00655,-.001);
assert.equal(below.sea+below.transmission+below.falls,0);

// Follow the melt and a continuous descent to the surface.
let prev=0;
for(let i=0;i<=500;i++){
  const level=field(coast+.002,.052-.0001*i,0,axis,lighting(.01*i)).sea;
  assert(level>=prev&&level-prev<.02);
  prev=level;
}

// Wall reflections follow the listener. The sea is screened in the
// street and the same point on the next turn of the chart sounds alike.
const street=field(-.892,.06868,.041),pier=field(-1.5005,.004);
const near=field(-.86146*Math.cos(.108),.06868,.86146*Math.sin(.108));
assert(street.sea<pier.sea*.04&&street.reflection>pier.reflection);
assert(near.side>.95&&near.distance<.5&&street.distance>25);
assert(Math.abs(field(-.892,.06868,.041+2*Math.PI*R).sea-street.sea)<1e-10);
const tangent={x:0,y:Math.sin(data.island.x/R),z:-Math.cos(data.island.x/R)};
const west=field(0,.01,-Math.PI*R+.0001,tangent),east=field(0,.01,Math.PI*R-.0001,tangent);
assert(Math.abs(west.pan-east.pan)<.001);
const lock=x=>acousticField(data,{x,y:-.059,z:0},axis,day);
assert.equal(lock(-24.999).transmission,0);
assert(lock(-24.963).size<street.size&&street.size<pier.size);
assert.equal(lock(-24.963).sea,0);

const point={x:-23.885,y:-4,z:0};
const jet=(s,right=axis)=>acousticField(data,point,right,s);
assert.equal(jet(day).falls,0);
assert(jet(lighting(4)).falls>.5&&jet(lighting(4)).jetPan>.8);
assert.equal(jet({...day,waterfall:true}).jetPan,-jet(lighting(4),reverse).jetPan);
assert.equal(jet({...day,waterfall:true}).falls,jet(lighting(4)).falls);
assert.equal(field(coast,.003,0,axis,lighting(4)).falls,0);
console.log('Sea distance, ice, island screening, room scale and waterfall bearing passed');
