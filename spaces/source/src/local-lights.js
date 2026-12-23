import {houseField,bindLightField} from './house-light-field.js';

// Fixed light counts keep shaders reusable on every switch. Retain the same
// slot across camera moves so a change of distance cannot swap wall masks.
export function createLightPool({THREE,scene,eye,sources,edition,plan}){
 const field=houseField(THREE,plan);
 const warm={A:0xffd7a0,B:0xffe2bf,C:0xffd196,D:0xffdcb2,E:0xffce91}[edition];
 const slots=Array.from({length:10},(_,i)=>{
  const light=i<5?new THREE.PointLight():new THREE.SpotLight();
  light.intensity=0;light.decay=1.65;
  light.visible=false;
  scene.add(light);
  if(light.isSpotLight)scene.add(light.target);
  return {light,i,source:null};
 });
 const groups=[slots.slice(0,5),slots.slice(5)],active=[[],[]];
 for(const f of sources){
  f.color??=warm;
  f.cool=(f.color&255)>=180;
 }
 let interior=false,night=false;
 function bind(slot,f){
  const {light,i}=slot;
  if(f===slot.source)return;
  slot.source=f;
  field.assign(i,f);
  light.intensity=0;
  if(!f)return;
  light.position.copy(f.p);light.distance=f.reach;light.color.setHex(f.color);
  if(f.target){
   light.target.position.copy(f.target);
   light.angle=f.angle??.94;
   light.penumbra=f.penumbra??.8;
  }
 }
 const direction=new THREE.Vector3();
 function update(){
  if(!interior)return;
  const p=eye.position;
  eye.getWorldDirection(direction);
  for(let k=0;k<2;k++){
   const candidates=active[k],pool=groups[k];
   for(const f of candidates){
    const d=f.p.distanceTo(p);
    const dx=f.p.x-p.x,dz=f.p.z-p.z;
    const facing=(dx*direction.x+dz*direction.z)/Math.max(.1,Math.hypot(dx,dz));
    const behind=field.blocked(p.x,p.z,f.p.x,f.p.z);
    // Favour an emitter visible through a doorway over a nearer one
    // behind a wall. Its bounced light remains present at any distance.
    // A nearby cove can include several emitters. Reserve direct light
    // for the furniture ahead before filling the ceiling behind the eye.
    f.score=d*(1-.51*facing)-.34*f.reach+(behind?6:0)
     +(f.p.y>2.4?(f.target ? .73 : 1.6):0)+(f.power<.06 ? .63 : 0);
    f.dist=d;
   }
   candidates.sort((a,b)=>a.score-b.score);
   const chosen=candidates.slice(0,pool.length);
   for(const s of pool)if(s.source&&!chosen.includes(s.source))bind(s,null);
   for(const f of chosen){
    let slot=pool.find(s=>s.source===f);
    if(!slot){slot=pool.find(s=>!s.source);bind(slot,f)}
    const edge=candidates[pool.length]?.score??12;
    const fade=1-THREE.MathUtils.smoothstep(f.dist,5.6,8.4);
    const blend=THREE.MathUtils.smoothstep(edge-f.score,0,.48);
    const gain=f.p.y>2.4?1.65:f.target?3.65:3.25;
    slot.light.intensity=f.power*gain*fade*(.12+.88*blend)*(night?1:1.08);
   }
  }
 }
 function sync(inside,evening){
  interior=inside;night=evening;
  const powered=sources.filter(f=>f.item.on);
  active[0]=powered.filter(f=>!f.target);
  active[1]=powered.filter(f=>f.target);
  for(const {light} of slots)light.visible=interior;
  field.bounce(powered);
  update();
 }
 return {sync,update,blocked:field.blocked,shadeWindow:field.shadeWindow,bind:(root,lid)=>bindLightField(THREE,root,lid,field)};
}
