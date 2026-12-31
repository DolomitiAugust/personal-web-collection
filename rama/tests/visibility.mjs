// Run with node tests/visibility.mjs. Verify against the original New York
// triangles, including triangles with all three vertices outside the view.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {distanceDetail} from '../distance-detail.js';
import {settlements} from '../settlements.js';
import {makeClearance} from '../clearance.js';
import {traveller} from '../travel.js';
import {fieldOfView} from '../optics.js';
import data from '../map.json' with {type:'json'};

const vessel=new T.Group();
vessel.name='Interior';
settlements(vessel,data);
const camera=new T.PerspectiveCamera(55,16/9,.0001,300);
const sun=new T.DirectionalLight(),map={enabled:true,needsUpdate:false};
sun.castShadow=true;
const renderer={getDrawingBufferSize:v=>v.set(1280,720),shadowMap:map};
const pilot=traveller(data,makeClearance(data,vessel),null);
const render=distanceDetail(renderer,vessel,sun);
const batches=['stone','metal'].map(name=>{
  const mesh=vessel.getObjectByName('new-york-'+name);
  mesh.castShadow=true;
  return {mesh,material:mesh.material,geometry:mesh.geometry};
});
const total=batches.reduce((n,b)=>n+b.geometry.index.count/3,0);
const view=new T.Frustum(),matrix=new T.Matrix4();
const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
function restored(){
  for(const {mesh,geometry,material} of batches){
    assert.ok(mesh.visible&&mesh.geometry===geometry&&mesh.material===material);
    assert.equal(mesh.geometry.groups.length,0);
  }
}
function check(){
  let drawn=0;
  view.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  for(const {mesh,geometry} of batches){
    assert.equal(mesh.geometry,geometry);
    const p=geometry.attributes.position.array,f=geometry.index.array;
    if(mesh.visible&&!geometry.groups.length){drawn+=f.length/3;continue;}
    assert.ok(geometry.groups.length<=4);
    const rejected=(start,end)=>{
      for(let i=start;i<end;i+=3){
        a.fromArray(p,3*f[i]).applyMatrix4(mesh.matrixWorld);
        b.fromArray(p,3*f[i+1]).applyMatrix4(mesh.matrixWorld);
        c.fromArray(p,3*f[i+2]).applyMatrix4(mesh.matrixWorld);
        assert.ok(view.planes.some(q=>q.distanceToPoint(a)<0&&q.distanceToPoint(b)<0&&
          q.distanceToPoint(c)<0),'removed a potentially visible triangle');
      }
    };
    let end=0;
    for(const run of geometry.groups){
      assert.ok(run.start>=end&&run.start%3===0&&run.count%3===0);
      rejected(end,run.start);
      end=run.start+run.count;
      drawn+=run.count/3;
    }
    rejected(end,f.length);
  }
  return drawn;
}
const counts=[];
for(const aspect of [16/9,390/810]){
  camera.aspect=aspect;camera.fov=fieldOfView(aspect);camera.updateProjectionMatrix();
  for(const id of ['new-york','pipes','steps']){
    pilot.go(id,aspect);pilot.project(camera);
    for(let k=0;k<20;k++)render(camera,()=>{});
    render(camera,()=>{
      const n=check();
      if(id==='new-york'){assert.ok(n>0&&n<total*.7);counts.push(n);}
    });
    restored();
  }
}
// Even completely hidden walls can cast a shadow. A thrown render must
// also restore all geometry, groups and materials for the next sweep.
map.needsUpdate=true;
render(camera,restored);
map.needsUpdate=false;
vessel.rotation.x=.025;
assert.throws(()=>render(camera,()=>{check();throw Error('cancel');}),/cancel/);
restored();
console.log('Conservative visibility and shadow restoration passed. Island stone + metal',
  {total,landscape:counts[0],portrait:counts[1]});
