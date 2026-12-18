import {switchLocations} from '../../fourth-floor-milano/model/joinery.mjs';
import layout from '../model/layout.json' with {type:'json'};
// The GLB batches shades by finish, often across several rooms. A second UV
// selects the switch for each vertex. One tiny emission map serves every
// finish without splitting meshes or invalidating their movement indices.
export function makeLamps({THREE,root,eye,scene,px,materials}){
 const items=[],sources=[],pickMeshes=[],targets=new Map();
 let interior=false,night=false;
 function lamp(zh,en,x,z,height,power,reach,sourceHeight=height,defaultOn=true){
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
  if(power)sources.push({item,p:px([x,z,sourceHeight]),power,reach});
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
    uv[i*2]=(id+.5)/width;uv[i*2+1]=.5;
   }
   const attr=new THREE.BufferAttribute(uv,2);
   g.setAttribute('uv1',attr);
   targets.set(o,h=>items[Math.floor(attr.getX(h.face.a)*width)-1]);
  }else return;
  pickMeshes.push(o);
 });

 // Keep the number of lights fixed while indoors to avoid a shader rebuild
 // when switching the first lamp on. Fade at the edge of the active pool.
 const bulbs=Array.from({length:10},()=>new THREE.PointLight(0xffd69e,0,1,1.65));
 scene.add(...bulbs);
 const active=[];
 function update(){
  if(!interior)return;
  for(const f of active)f.dist=f.p.distanceToSquared(eye.position);
  active.sort((a,b)=>a.dist-b.dist);
  const rear=Math.min(64,active[bulbs.length]?.dist??64);
  bulbs.forEach((bulb,i)=>{
   const f=active[i];
   if(!f){bulb.intensity=0;return}
   bulb.position.copy(f.p);bulb.distance=f.reach;
   bulb.intensity=f.power*(1-THREE.MathUtils.smoothstep(f.dist,rear*.68,rear));
  });
 }
 function sync(){
  active.length=0;
  for(const f of sources)if(f.item.on)active.push(f);
  levels.fill(night?255:20,0,4);
  items.forEach((item,i)=>levels.fill(item.on?255:0,4*i+4,4*i+8));
  emission.needsUpdate=true;
  for(const bulb of bulbs)bulb.visible=interior;
  update();
 }
 function style(inside,evening){
  interior=inside;night=evening;
  sync();
 }
 return {items,style,update,pickMeshes,hit:h=>targets.get(h.object)?.(h)};
}
