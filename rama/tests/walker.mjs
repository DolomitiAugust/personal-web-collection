import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {walker} from '../walker.js';
import {spatialIndex,sweeper,eye,radius} from '../collision.js';

const scene=new T.Scene(),deck=new T.Group(),sun=new T.DirectionalLight();
sun.position.set(-2,3,-1);
// Two treads separated along the centreline, and a wall just outside
// the swept visitor. Dimensions below are millimetres.
function box(x,y,z,w,h,d){
  const mesh=new T.Mesh(new T.BoxGeometry(w/1e6,h/1e6,d/1e6));
  mesh.geometry.translate(x/1e6,-8+y/1e6,z/1e6);deck.add(mesh);
}
box(0,-50,1000,4000,100,2000);
box(0,-250,-1000,4000,100,2000);
box(374,1050,0,100,2100,4000);
const each=spatialIndex([deck]),cast=sweeper(each);
const rig=walker(scene,{each,cast}),light={power:1,ice:0};
const shadow=scene.children.find(m=>m!==rig.root);
const m={anchor:new T.Vector3(0,-8+eye+1e-7,0),heading:0,grounded:true,
  still:false,step:0,foot:1,stride:.77,along:1,across:0,weight:0,dip:0,offset:0};
const draw=()=>rig.update(m,light,sun);
const initial=draw(),[left,right]=initial.limbs;
assert.equal(rig.root.children.length,13);
assert.equal(rig.root.scale.x,.001);
assert(Math.abs(right.ankle.y-.135)<.001);
assert(Math.abs(right.ankle.y-left.ankle.y-.2)<.001);
assert(shadow.visible&&shadow.geometry.drawRange.count>0);
const {silhouette,strength}=shadow.material.uniforms;
const serial=silhouette.value.version;
draw();
assert.equal(silhouette.value.version,serial,'idle pose remapped');
assert(strength.value>0);
light.power=0;draw();
assert.equal(strength.value,0);
light.power=1;
const v=new T.Vector3();
function maxX(){
  let max=-Infinity;
  for(const mesh of rig.root.children){
    mesh.updateMatrix();
    const attr=mesh.geometry.attributes.position;
    for(let i=0;i<attr.count;i++){
      v.fromBufferAttribute(attr,i).applyMatrix4(mesh.matrix);
      max=Math.max(max,v.x);
    }
  }
  return max;
}
m.anchor.z=.0007;
m.anchor.y=-Math.sqrt((-8+eye+1e-7)**2-m.anchor.z**2);
m.weight=1;
for(let i=0;i<24;i++){
  m.step=i%12/12;m.foot=i<12?1:-1;
  draw();
  assert(maxX()<.324,'suit crossed wall');
}
assert(silhouette.value.version>serial);
m.anchor.x=-.0009;
m.foot=1;m.step=0;
draw();
assert(right.ankle.x>left.ankle.x&&right.wrist.x<left.wrist.x);
const planted=right.ankle.x;
m.step=.5;draw();
assert(Math.abs(planted-right.ankle.x-.385)<.002);
assert(left.ankle.y>right.ankle.y+.08);
assert(maxX()<1.224);
m.weight=0;m.grounded=false;m.ballistic=true;
m.anchor.y+=.00031;draw();
assert(left.ankle.y>.19&&right.ankle.y>.19);
m.anchor.y+=.003;draw();
assert(!shadow.visible);
rig.hide();assert(!rig.root.visible);
// No direction of swing may escape a fully enclosed footprint.
const tight=walker(scene,{each,cast:()=>({time:0})});
m.anchor.set(0,-8+eye+1e-7,.0007);m.grounded=true;m.weight=1;
for(let i=0;i<8;i++){
  m.along=Math.cos(i*Math.PI/4);m.across=Math.sin(i*Math.PI/4);
  for(const step of [0,.3,.5,.8]){
    m.step=step;tight.update(m,light,sun);
    for(const mesh of tight.root.children){
      mesh.updateMatrix();
      const pos=mesh.geometry.attributes.position;
      for(let j=0;j<pos.count;j++){
        v.fromBufferAttribute(pos,j).applyMatrix4(mesh.matrix);
        assert(Math.hypot(v.x,v.z)<radius*1000,mesh.name+' outside clearance');
      }
    }
  }
}
console.log('Suit fit, tread support, step phase, reach, jump, shadow and idle cache passed');
