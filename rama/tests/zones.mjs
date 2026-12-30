// node tests/zones.mjs — real geometry and projection, no canvas or WebGL.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {distanceDetail} from '../distance-detail.js';
import {detail} from '../closeup.js';
import {surveyor} from '../crew.js';
import {settlements} from '../settlements.js';
import data from '../map.json' with {type:'json'};

const vessel=new T.Group(),towns=new T.Group();
vessel.add(towns);
settlements(towns,data);
const paris=towns.getObjectByName('paris-stone'),tokyo=towns.getObjectByName('tokyo-stone');
const exact=paris.geometry,back=tokyo.geometry;
const crew=[-12,-12.003].map(x=>surveyor(vessel,x,8,Math.PI).children[0]);
const suit=crew[0].geometry;
const sun=new T.DirectionalLight();
sun.castShadow=tokyo.castShadow=true;
const camera=new T.PerspectiveCamera(50,16/9,.0001,300);
const renderer={getDrawingBufferSize:v=>v.set(1280,720),shadowMap:{enabled:true}};
const render=distanceDetail(renderer,vessel,sun);
const size=g=>Object.values(g.attributes).reduce((n,a)=>n+a.array.byteLength,g.index.array.byteLength);

// The diagram's alloy and satin finishes share one monochrome tile.
detail(vessel);
function tile(mesh){
  const shader={uniforms:{},vertexShader:'',fragmentShader:''};
  mesh.material.onBeforeCompile(shader);
  return shader.uniforms.detailSheet.value;
}
const plates=tile(paris);
assert.equal(plates,tile(tokyo));
assert.equal(plates.format,T.RedFormat);
assert.equal(plates.image.data.length,plates.image.width*plates.image.height);

camera.position.set(0,-8,0);
camera.lookAt(-12,-8,0);
towns.visible=false;
render(camera,()=>assert.equal(paris.geometry,exact,'Hidden ancestor'));
towns.visible=true;
let distant,lowSuit;
render(camera,()=>{
  distant=paris.geometry;
  lowSuit=crew[0].geometry;
  assert.equal(tokyo.geometry,back,'Behind the camera');
  assert.equal(crew[1].geometry,lowSuit,'Shared distant suit');
  assert.ok(lowSuit.index.count<suit.index.count/3);
  assert.ok(size(distant)<size(exact)/3);
  assert.ok(distant.index.count<exact.index.count/3);
  for(const [key,attr] of Object.entries(distant.attributes)){
    assert.notEqual(attr.array.buffer,exact.attributes[key].array.buffer);
    assert.equal(attr.count,distant.attributes.position.count);
    assert.equal(attr.normalized,key!=='position');
  }
  assert.ok(distant.index.array.every(i=>i<distant.attributes.position.count));
});
assert.equal(paris.geometry,exact);
assert.equal(crew[0].geometry,suit);

// A shadow caster behind the eye still contributes on a light update.
sun.target.position.copy(back.boundingSphere.center);
sun.position.copy(sun.target.position).addScalar(4);
renderer.shadowMap.needsUpdate=true;
render(camera,()=>assert.notEqual(tokyo.geometry,back));
renderer.shadowMap.needsUpdate=false;
assert.throws(()=>render(camera,()=>{
  assert.equal(paris.geometry,distant);
  throw Error('cancel');
}),/cancel/);
assert.equal(paris.geometry,exact);

// One turn away keeps the distant mesh warm. A prolonged close approach
// releases its buffers. Neither case replaces CPU geometry between draws.
let released=0,unloaded=0;
distant.addEventListener('dispose',()=>released++);
exact.addEventListener('dispose',()=>unloaded++);
camera.zoom=8;
camera.updateProjectionMatrix();
render(camera,()=>assert.equal(paris.geometry,exact));
camera.zoom=1;
camera.updateProjectionMatrix();
render(camera,()=>assert.equal(paris.geometry,distant));
camera.position.x=-11.98;
for(let i=0;i<100;i++)render(camera,()=>{
  assert.equal(paris.geometry,exact);
  assert.equal(crew[0].geometry,suit);
});
assert.equal(released,1);
assert.equal(unloaded,0);
camera.position.x=0;
let rebuilt;
for(let i=0;i<100;i++)render(camera,()=>{
  rebuilt??=paris.geometry;
  assert.equal(paris.geometry,rebuilt);
});
assert.notEqual(rebuilt,distant);
assert.deepEqual(rebuilt.index.array,distant.index.array);
assert.equal(unloaded,1);
assert.equal(paris.geometry,exact);
rebuilt.addEventListener('dispose',()=>released++);
render.release();
render.release();
assert.equal(released,2);
assert.equal(unloaded,1);
console.log('Regional detail, projection, shadows and eviction passed',
  {parisBytes:[size(exact),size(distant)],suitTriangles:[suit.index.count/3,lowSuit.index.count/3]});
