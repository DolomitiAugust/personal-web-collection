import {createLightPool} from '../../../src/local-lights.js';
import {fixtureProfile,lightSources} from './lamp-profiles.js';
import {switchLocations} from '../../fourth-floor-milano/model/joinery.mjs';
// The GLB batches shades by finish, often across several rooms. A second UV
// selects the switch for each vertex. One tiny emission map serves every
// finish without splitting meshes or invalidating their movement indices.
export function makeLamps({layout,THREE,root,eye,scene,px,materials,plan,edition}){
 const profile=fixtureProfile(edition);
 const items=[],circuits=[],pickMeshes=[],targets=new Map();
 let interior=false,night=false;
 function lamp(zh,en,x,z,height,power,reach,sourceHeight,defaultOn=true){
  const states=[false,defaultOn],item={
   zh,en,point:px([x,z,height]),
   get on(){return states[+night]},
   set(on){
    states[+night]=!!on;
    sync();
    return true;
   }
  };
  items.push(item);
  circuits.push({item,power,reach,sourceHeight,bounds:new THREE.Box3()});
  return item;
 }

 for(const args of layout.lamps)lamp(...args);
 root.updateMatrixWorld(true);
 const width=items.length+1,levels=new Uint8Array(width*4);
 const emission=new THREE.DataTexture(levels,width,1);
 emission.channel=1;
 for(const m of materials){
  if(m.name!=='light')continue;
  m.emissiveMap=emission;
  m.emissive.setHex(profile.shade);
  m.emissiveIntensity=.83;
 }
 const switches=switchLocations.map(([x,z,h,zh])=>({
  point:new THREE.Vector3(x/1000,h/1000,z/1000),
  lamp:items.find(o=>o.zh===zh.replace(/^卫浴 (\d+) 镜前灯$/,'洗漱灯 $1'))
 }));
 const p=new THREE.Vector3();
 root.traverse(o=>{
  if(!o.isMesh)return;
  const m=o.material;
  if(m.name==='Ivory rocker'){
   targets.set(o,h=>switches.find(s=>h.point.distanceToSquared(s.point)<.067**2)?.lamp);
  }else if(m.emissiveMap===emission){
   // The encoder can instance a shower fitting across rooms. Each instance
   // still needs its own world-space switch coordinate.
   if(o.geometry.hasAttribute('uv1'))o.geometry=o.geometry.clone();
   const g=o.geometry;
   const position=g.attributes.position,uv=new Float32Array(position.count*2);
   for(let i=0;i<position.count;i++){
    p.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld);
    let id=0,best=Infinity;
    for(let j=0;j<items.length;j++){
     const d=items[j].point.distanceToSquared(p);
     if(d<best){best=d;id=j+1}
    }
    circuits[id-1].bounds.expandByPoint(p);
    uv[i*2]=(id+.5)/width;uv[i*2+1]=.5;
   }
   const attr=new THREE.BufferAttribute(uv,2);
   g.setAttribute('uv1',attr);
   targets.set(o,h=>items[Math.floor(attr.getX(h.face.a)*width)-1]);
  }else return;
  pickMeshes.push(o);
 });

 // Layout points identify each circuit even when gltfpack batches several
 // rooms. Measure each shade in world space before placing its actual light.
 const sources=circuits.flatMap(({item,power,reach,sourceHeight,bounds})=>{
  if(!power)return [];
  if(!bounds.isEmpty())bounds.getCenter(item.point);
  return lightSources(profile,px,item,item.point,power,reach,sourceHeight);
 });
 const pool=createLightPool({THREE,scene,eye,sources,edition,plan});
 function sync(){
  levels.fill(night?255:20,0,4);
  items.forEach((item,i)=>levels.fill(item.on?255:0,4*i+4,4*i+8));
  emission.needsUpdate=true;
  pool.sync(interior,night);
 }
 function style(inside,evening){
  interior=inside;night=evening;
  sync();
 }
 return {items,style,pool,update:pool.update,pickMeshes,hit:h=>targets.get(h.object)?.(h)};
}
