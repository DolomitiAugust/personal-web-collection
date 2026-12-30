// Step feedback must refer to the supporting triangle, even if a lower
// deck is in the same query or a section is built from instanced meshes.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {traveller} from '../travel.js';
import {spatialIndex,sweeper,radius} from '../collision.js';
import data from '../map.json' with {type:'json'};

const scene=new T.Group(),camera=new T.PerspectiveCamera(65,1,.001,300);
const slab=new T.BoxGeometry(.04,.0002,.04);
function deck(name,x,a,r,instanced){
  const mesh=instanced?new T.InstancedMesh(slab,undefined,1):new T.Mesh(slab.clone());
  const t=new T.Matrix4().makeRotationX(a)
    .setPosition(x,(r+.0001)*Math.cos(a),(r+.0001)*Math.sin(a));
  if(instanced)mesh.setMatrixAt(0,t);else mesh.geometry.applyMatrix4(t);
  mesh.name=name;scene.add(mesh);
}
const angle=data.island.x/data.projection.referenceRadius+.006;
deck('platform',-4.987,angle,8,true);
deck('lower',-4.987,angle,8.001,true);
deck('terrace',-24.469,Math.PI+.019,5/(2*Math.PI),false);
const clearance=()=>8;
clearance.cast=sweeper(spatialIndex([scene]));
const pilot=traveller(data,clearance);
for(const [id,material] of [['shore','platform'],['leap','terrace']]){
  for(const dt of [.1,1/30,1/120]){
    pilot.go(id);
    assert.equal(pilot.surface,material);
    assert.equal(pilot.impact,0);
    assert(pilot.jump()&&pilot.ballistic&&!pilot.jump());
    assert.equal(pilot.surface,'');
    let time=0;
    while(pilot.ballistic&&time<10){
      assert.equal(pilot.impact,0);
      pilot.move(0,0,0,dt);
      time+=dt;
    }
    assert(pilot.grounded&&!pilot.ballistic);
    assert.equal(pilot.surface,material);
    assert(Math.abs(pilot.impact-2.35)<.01);
    pilot.move(0,0,0,dt);
    assert.equal(pilot.impact,0);
  }
}
pilot.go('shore');
pilot.look(Math.PI*2,0);
assert(Math.abs(pilot.heading+.035)<1e-10);
pilot.move(0,0,.00008,.1);
assert(!pilot.ballistic&&!pilot.grounded&&pilot.surface==='');
pilot.move(0,0,-.0002,.1);
assert.equal(pilot.impact,2);
pilot.move(0,0,-.0002,.1);
assert.equal(pilot.impact,0);
for(const aspect of [.46,1.78,3.5]){
  camera.aspect=aspect;
  const margin=.00024;
  pilot.project(camera,margin);
  const slope=Math.tan(camera.fov*Math.PI/360);
  assert(camera.near>0&&camera.near*Math.hypot(1,slope,slope*aspect)+margin<radius);
}
console.log('Contact labels, impact speed, heading and near plane passed');
