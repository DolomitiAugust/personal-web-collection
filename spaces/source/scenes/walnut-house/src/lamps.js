import {switchLocations} from '../model/joinery.mjs';
// The GLB batches shades by finish, often across several rooms. A second UV
// selects the switch for each vertex. One tiny emission map serves every
// finish without splitting meshes or invalidating their movement indices.
export function makeLamps({THREE,root,eye,scene,px,materials,wash}){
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

 lamp('左厅蘑菇灯','Family · Table lamp',290,286,.74,.096,1.05,.71);
 lamp('左厅落地灯','Family · Floor lamp',287,455.5,1.45,.42,2.15,1.28);
 const library=lamp('右厅书柜灯','Music · Bookcase',641.71,506,1.194,0);
 for(const [x,z,y,power,reach] of [[646,513,1.05,.122,1.14],[645,560,1.83,.075,.88],[645,466,1.71,.084,.96]]){
  sources.push({item:library,p:px([x,z,y]),power,reach});
 }
 const reading=lamp('右厅阅读灯','Music · Reading',773.62,447.39,1.32,.36,2.05,1.25);
 lamp('右厅茶桌吊灯','Music · Tea table',778,631,1.85,.3,1.76,1.58);
 const pendant=lamp('餐厅吊灯','Dining · Pendant',544,420,1.82,.42,2.12,1.62);
 const green=lamp('餐边柜台灯','Dining · Table lamp',591,321,1.17,.047,.8,1.14);
 const buffet=lamp('餐边柜内灯','Dining · Cabinet',512,330.31,.889,0);
 for(const x of [512,584])sources.push({item:buffet,p:px([x,329,.76]),power:.024,reach:.64});
 lamp('厨房灶台灯','Kitchen · Hob',509,561,1.81,.55,1.57,1.59);
 lamp('厨房备菜灯','Kitchen · Prep',507.8,535,1.504,.245,1.18,1.38);
 const coffee=lamp('厨房咖啡角灯','Kitchen · Coffee',591,578,1.393,.07,.94,1.34);
 const laundry=lamp('洗衣台灯','Laundry · Counter',464,568,1.48,.128,1.11,1.4);
 lamp('客房床头灯 1','Guest · Bedside 1',250.55,315.65,.86,.13,1.22,.72);
 lamp('客房床头灯 2','Guest · Bedside 2',239.7,411.45,.86,.13,1.22,.72);
 const art=lamp('画室床头灯','Art · Bedside',168,190,1.01,.19,1.35,.99);
 const study=lamp('写作间阅读灯','Writing · Reading',285.5,150,.98,.21,1.48,.958);
 lamp('写作间书架灯','Writing · Shelves',271.2,70.1,.827,.084,.93);
 lamp('写作间台灯','Writing · Desk',466.5,58,1.11,.089,1.28,1.04);
 lamp('梳妆间壁灯 1','Vanity · Sconce 1',1081,68.5,1.21,.12,1.3,1.04);
 lamp('梳妆间壁灯 2','Vanity · Sconce 2',1081,180.5,1.21,.12,1.3,1.04);
 lamp('主卧吊灯 1','Suite · Pendant 1',1073.8,467.85,1.2,.21,1.61,1.04);
 lamp('主卧吊灯 2','Suite · Pendant 2',1073.8,574.35,1.2,.21,1.61,1.04);
 lamp('主卧落地灯','Suite · Floor lamp',982,612.4,1.54,.16,1.5,1.39);
 for(const [i,[x,z]] of [[73,214],[541,174],[607,197],[975,299],[991,330]].entries()){
  lamp('卫浴 '+(i+1)+' 镜前灯','Bath '+(i+1)+' · Mirror',x,z,2.04,.144,1.44,1.91);
 }
 for(const [zh,en,x,z] of [
  ['左厅','Family',345,365],['右厅','Music',770,506],['厨房','Kitchen',540,562],
  ['客房','Guest',180,344],['画室','Art',141,93],['写作间','Writing',365,136],
  ['梳妆间','Vanity',995,143],['主卧','Suite',970,535],
  ['西走廊','West hall',410,252],['东走廊','East hall',794,368]
 ])lamp(zh+'吸顶灯',en+' · Ceiling',x,z,2.71,.76,3.3,2.57,false);
 const cove=lamp('全屋吊顶灯带','All · Cove lighting',555,357,2.797,0);

 // Existing shelf lighting has a point source but no visible diffuser.
 const led=new THREE.Mesh(new THREE.BoxGeometry(.015,.006,.54),new THREE.MeshStandardMaterial({
  color:0xfff4e2,emissive:0xffebc0
 }));
 led.material.name='light';
 led.position.copy(coffee.point);
 root.add(led);materials.add(led.material);
 root.updateMatrixWorld(true);

 const width=items.length+1,levels=new Uint8Array(width*4);
 const emission=new THREE.DataTexture(levels,width,1);
 emission.channel=1;
 const strength=new Map([['cove',.62],['light',.45],['Milk glass',.41],
  ['Warm flax pleats',.22],['linen',.22],['Buffet concealed glow',1.4]]);
 for(const m of materials){
  if(!strength.has(m.name)||!m.emissive?.r)continue;
  m.emissiveIntensity=strength.get(m.name);
  m.emissiveMap=emission;
 }

 function diffuser(finish,point){
  if(finish==='cove')return point.y>2?cove:laundry;
  if(finish==='Buffet concealed glow')return buffet;
  if(Math.abs(point.x-library.point.x)<.042&&Math.abs(point.z-library.point.z)<2.1)return library;
  let best=.72**2,item;
  for(const key of items){
   const d=key.point.distanceToSquared(point);
   if(d<best){best=d;item=key}
  }
  return item; // Non-lamp emitters, e.g. the TV indicator, keep their own level.
 }
 // Opaque shades can hide the emitter from a tap. Also accept the exterior
 // of those lights, but not furniture batched into the same mesh.
 const shades=new Map([
  ['Parchment enamel',[pendant]],['brass',[pendant]],['ink',[pendant]],['Bottle green enamel',[green]],
  ['Ochre lamp lacquer',[art]],['Blue slate lacquer',[study]],['pine-solid',[reading,pendant]]
 ]);
 const switches=switchLocations.map(([x,z,h,zh])=>({
  point:new THREE.Vector3(x/1000,h/1000,z/1000),lamp:items.find(o=>o.zh===zh)
 }));
 const pos=new THREE.Vector3();
 root.traverse(o=>{
  if(!o.isMesh)return;
  const m=o.material,g=o.geometry;
  if(m.name==='Ivory rocker'){
   targets.set(o,h=>switches.find(s=>h.point.distanceToSquared(s.point)<.067**2)?.lamp);
  }else if(m===wash){
   // The LED itself is behind a plaster lip. Tap its visible ceiling wash.
   targets.set(o,()=>cove);
  }else if(m.emissiveMap===emission){
   const positions=g.attributes.position,uv=new Float32Array(positions.count*2);
   for(let i=0;i<positions.count;i++){
    pos.fromBufferAttribute(positions,i).applyMatrix4(o.matrixWorld);
    const id=items.indexOf(diffuser(m.name,pos))+1;
    uv[2*i]=(id+.5)/width;uv[2*i+1]=.5;
   }
   const attr=new THREE.BufferAttribute(uv,2);
   g.setAttribute('uv1',attr);
   targets.set(o,h=>items[Math.floor(attr.getX(h.face.a)*width)-1]);
  }else if(shades.has(m.name)){
   if(m.name==='brass'||m.name==='ink'){
    let group=o;
    while(group.parent&&group.parent!==root)group=group.parent;
    if(!group.name.startsWith('HighLights'))return;
   }
   if(!g.boundingBox)g.computeBoundingBox();
   const bounds=g.boundingBox.clone().applyMatrix4(o.matrixWorld);
   const keys=shades.get(m.name).filter(key=>bounds.distanceToPoint(key.point)<.4);
   if(!keys.length)return;
   targets.set(o,h=>keys.find(key=>h.point.distanceTo(key.point)<(key===pendant ? .39 : .21)));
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
  wash.opacity=interior&&cove.on ? .14 : 0;
  for(const bulb of bulbs)bulb.visible=interior;
  update();
 }
 function style(inside,evening){
  interior=inside;night=evening;
  sync();
 }
 return {items,style,update,pickMeshes,hit:h=>targets.get(h.object)?.(h)};
}
