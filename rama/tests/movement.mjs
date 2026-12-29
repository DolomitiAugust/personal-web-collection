import * as T from '../vendor/three.module.min.js';
import {build} from '../model.js';
import {lookout} from '../lookout.js';
import {makeClearance} from '../clearance.js';
import {traveller} from '../travel.js';
import {eye,radius} from '../collision.js';
import data from '../map.json' with {type:'json'};

// Rendering is disabled, but all scene geometry is built from the shipping
// mesh generators. Only the 2D appearance of procedural maps is stubbed.
const blank=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});
const gradient=()=>({addColorStop(){}});
globalThis.document={createElement(){
  const canvas={};const ctx=new Proxy({canvas,createImageData:blank,
    getImageData:(x,y,w,h)=>blank(w,h),createLinearGradient:gradient,
    createRadialGradient:gradient},{get:(o,k)=>o[k]||(()=>{})});
  canvas.getContext=()=>ctx;return canvas;
}};
const {vessel,open}=build(data);open(false);
const deck=lookout(data),h=makeClearance(data,vessel,deck);
const pilot=traveller(data,h),cam=new T.PerspectiveCamera(75,16/9,.001,200);
let home,current,err=0,success=0,moves=0,casts=0,rayCount=0,boxes=0;
const anchors={
  shore:[-4.987,data.island.x/8+.006,8],
  paris:[-12.0275,Math.PI,7.99875],
  quay:[-1.495,data.island.x/8,7.963]
};

// Extract world-space triangles independently of the motion solver, retaining
// the original Three.js transforms. Group into one-metre environment bins.
const areas={};
const X=new T.Vector3(1,0,0);
for(const name of Object.keys(anchors)) {
  const [x0,a0,r0]=anchors[name];
  const up=new T.Vector3(0,-Math.cos(a0),-Math.sin(a0));
  const right=new T.Vector3(0,Math.sin(a0),-Math.cos(a0));
  const origin=up.clone().multiplyScalar(-r0);origin.x=x0;
  const local=p=>{const d=p.clone().sub(origin).multiplyScalar(1000);return new T.Vector3(d.x,d.dot(right),d.dot(up));};
  const source=name==='shore'?[deck,...vessel.getObjectsByProperty('name','Cylindrical Sea')]:
                  [vessel.getObjectByName(name==='quay'?'new-york':name)];
  let triangles=[];
  const zone=new T.Box3(new T.Vector3(-100,-75,-105),new T.Vector3(120,75,105));
  const world=new T.Matrix4(), ins=new T.Matrix4();
  for(const src of source){
    src.updateWorldMatrix(true,true);
    src.traverse(o=>{
      if(!o.isMesh)return;
      const pos=o.geometry.attributes.position,verts=o.geometry.index.array;
      for(let i=0;i<(o.isInstancedMesh?o.count:1);i++) {
        world.copy(o.matrixWorld);
        if(o.isInstancedMesh){o.getMatrixAt(i,ins);world.multiply(ins);}
        const pts=Array.from({length:pos.count},(_,j)=>local(new T.Vector3().fromBufferAttribute(pos,j).applyMatrix4(world)));
        for(let j=0;j<verts.length;j+=3){
          const tri=new T.Triangle(...[0,1,2].map(k=>pts[verts[j+k]]));
          const b=new T.Box3().setFromPoints([tri.a,tri.b,tri.c]);
          if(zone.intersectsBox(b))triangles.push({b,tri,name:o.name+'/'+i+'/'+j/3});
        }
      }
    });
  }
  const spatial=new Map();
  for(const face of triangles){
    const {b}=face;
    for(let x=Math.floor(Math.max(zone.min.x,b.min.x)/2);x<=Math.floor(Math.min(zone.max.x,b.max.x)/2);x++){
      for(let y=Math.floor(Math.max(zone.min.y,b.min.y)/2);y<=Math.floor(Math.min(zone.max.y,b.max.y)/2);y++){
        const key=x*1000+y;if(!spatial.has(key))spatial.set(key,[]);
        spatial.get(key).push(face);
      }
    }
  }
  function near(b) {
    const nearby=[];
    for(let x=Math.floor(b.min.x/2);x<=Math.floor(b.max.x/2);x++)
      for(let y=Math.floor(b.min.y/2);y<=Math.floor(b.max.y/2);y++)
        for(const face of spatial.get(x*1000+y)||[])if(b.intersectsBox(face.b))nearby.push(face);
    return nearby;
  }
  areas[name]={a0,local,near,zone};
  console.log('Independent geometry',name,triangles.length);
}
const fmt=p=>p?('('+p.toArray().map(v=>v.toFixed(4)).join(', ')+')'):'';
function assert(ok,msg){if(!ok)throw Error(msg+' '+fmt(current))}
const epsilon=.003;
const body=new T.Box3(new T.Vector3(-radius*1000+epsilon,-radius*1000+epsilon,-eye*1000+epsilon),new T.Vector3(radius*1000-epsilon,radius*1000-epsilon,radius*1000-epsilon));
function read(){
  pilot.project(cam);
  const p=cam.position,r=Math.hypot(p.y,p.z),a=Math.atan2(p.z,p.y);
  current=home.local(p);
  assert(Number.isFinite(p.x+a+r),'NaN');
  assert(h.cast(p.x,a,r,0,0,0).time>0,'Solver found occupied endpoint');casts++;
  // Also test independently for triangle overlap at a pose using Three.Box3.
  const rot=home.a0-a;
  const local=t=>t.clone().sub(current).applyAxisAngle(X,-rot);
  const nearby=home.near(body.clone().expandByScalar(.25).translate(current));
  for(const face of nearby){
    const {a,b,c}=face.tri,triangle=new T.Triangle(local(a),local(b),local(c));
    boxes++;assert(!body.intersectsTriangle(triangle),'Endpoint through '+face.name);
  }
  return current;
}
function reset(id) {
  home=areas[id];pilot.go(id);
  // The north entrance view starts 4 m nearer the steps. Keep the
  // original pier and stair sweeps anchored at the centre of the crest.
  if(id==='quay')pilot.move(-.004,0,0,.1);
  pilot.project(cam);
  const view=cam.getWorldDirection(new T.Vector3());
  const yaw=Math.atan2(view.y*Math.sin(home.a0)-view.z*Math.cos(home.a0),view.x);
  pilot.look(-yaw,0);
  return read();
}
function ray(a,b){
  rayCount++;
  const delta=b.clone().sub(a),total=delta.length();
  const ray=new T.Ray(a,delta.normalize()), pt=new T.Vector3();
  const bbox=new T.Box3().setFromPoints([a,b]).expandByScalar(.00001);
  let distance=Infinity, hit='';
  for(const {tri,name} of home.near(bbox)){
    if(ray.intersectTriangle(tri.a,tri.b,tri.c,false,pt)){
      const d=pt.distanceTo(a);
      if(d>=.00001&&d<distance&&d<total-.00002){distance=d;hit=name;}
    }
  }
  return [distance,hit];
}
function walk(f,s=0,u=0,n=1,dt=.1,trace=true){
  for(let i=0;i<n;i++){
    const prev=current;
    pilot.move(f/1000/n,s/1000/n,u/1000/n,dt);
    moves++;read();
    if(trace&&prev.distanceTo(current)>.00001){
      for(const z of [0,-.89,-1.44]){
        const offset=new T.Vector3(0,0,z);
        const [d,face]=ray(prev.clone().add(offset),current.clone().add(offset));
        assert(!isFinite(d),'Crossed '+face+' at height offset '+z+'m t='+d+' from '+fmt(prev)+' move '+[f,s,u,n,i]);
      }
    }
  }
  return current;
}
function test(title,id,fn){
  try{reset(id);fn();success++;console.log('OK',title,fmt(current));}
  catch(e){err++;console.log('FAIL',title,e.message)}
}
for(const sign of [-1,1]) {
  test('normal stride front rail '+sign,'shore',()=>{
    walk(0,sign*6,0,40);const [d]=ray(new T.Vector3(0,sign*6,.96),new T.Vector3(22,sign*6,.96));
    assert(isFinite(d),'Test ray missed rail');walk(20,0,0,125);
    assert(current.x>10.9&&current.x<d-radius*1000+.015,'walk crossed rail or stopped short');
    // One post at z=5.872 projects a .201 m foot under the traveller's
    // shoe. Measure its actual upper face instead of assuming no foot.
    const foot=new T.Vector3(11.482,sign*5.872,.3);
    const [drop]=ray(foot,foot.clone().add(new T.Vector3(0,0,-.35)));
    assert(drop>.098&&drop<.100,'rail foot absent');
    const contact=foot.z-drop;
    assert(Math.abs(current.z-eye*1000-contact)<.002,'rail climbed');
  });
  test('oblique front rail '+sign,'shore',()=>{
    walk(25,sign*13,0,50);
    assert(current.x>10&&current.x<11.22&&Math.abs(current.y)>5.5,'oblique sweep missed or no sliding');
  });
  for(const distance of [105.16,420]){
    test('fast frontal '+sign+' '+distance,'shore',()=>{
      walk(0,sign*7);walk(distance);
      assert(current.x>10.7&&current.x<11.23,'fast rail crossing');
    });
    test('fast lateral '+sign+' '+distance,'shore',()=>{
      walk(0,sign*distance);
      assert(sign*current.y>14&&sign*current.y<14.5,'fast side crossing');
    });
  }
  test('rail overflight '+sign,'shore',()=>{
    walk(0,sign*6);walk(17);walk(0,0,2);walk(9);
    assert(current.x>18&&current.z>3.65,'flight failed');
    walk(0,0,-150);assert(current.z< -46&&current.z> -49,'ocean descent failed');
  });
  for(const [n,distance] of [[150,24],[1,105.16],[1,420]])test('Paris wall '+sign+' '+distance,'paris',()=>{
    const [d]=ray(current,current.clone().add(new T.Vector3(0,sign*20,0)));
    assert(d>9.8&&d<10.2,'Paris test ray missed wall');
    walk(0,sign*distance,0,n);
    assert(sign*current.y>8.5&&sign*current.y<9.7,'Paris wall bypass');
  });
  test('Paris oblique '+sign,'paris',()=>{
    walk(7,sign*19,0,35);
    assert(sign*current.y>8.5&&sign*current.y<9.7&&current.x>4,'Paris diagonal bypass');
  });
  test('Paris fly across to roof '+sign,'paris',()=>{
    walk(0,sign*20);walk(0,0,40);walk(0,sign*17.75);walk(0,0,-96);
    assert(current.z>36.7&&current.z<36.95,'incorrect roof clearance');
  });
  test('pier into wall '+sign,'quay',()=>{
    walk(0,sign*5);walk(-11);walk(0,0,-145);
    assert(current.z> -84&&current.z< -82,'pier landing');
    const [d]=ray(current,current.clone().add(new T.Vector3(15,0,0)));
    assert(d>5&&d<7.5,'quay wall ray');
    const start=current.x;walk(260);
    assert(current.x<start+d-.3&&current.x> -6,'quay wall');
    walk(0,0,88);walk(10);
    assert(current.x>3,'quay overflight');
  });
}
test('slow gate','shore',()=>{walk(20,0,0,125);assert(current.x>19.9,'gate blocked')});
test('fast gate','shore',()=>{walk(420);assert(current.x>419.9,'gate blocked')});
test('shore body below top cannot cross','shore',()=>{
  walk(0,6);walk(0,0,.6);walk(18);assert(current.x<11.25,'under-height bypass');
});
test('Paris longitudinal street','paris',()=>{
  walk(102,0,0,102);assert(current.x>101.8,'Paris blocked');
});
test('NY steps and ramps','quay',()=>{
  walk(94,0,0,940);assert(current.x>93,'quay descent blocked');
  for(let i=0;i<60;i++)walk(0);
  assert(current.z< -17.9&&current.z> -18.7,'quay street reached');
  walk(-94,0,0,940);assert(current.x<.2&&current.z>1.6,'quay ascent blocked');
});
console.log({success,err,moves,casts,boxes,rayCount});
process.exitCode=err?1:0;
