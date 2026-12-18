import {createLightPool} from '../../../src/local-lights.js';
import {switchLocations} from '../model/joinery.mjs';
// The GLB batches shades by finish, often across several rooms. A second UV
// selects the switch for each vertex. One tiny emission map serves every
// finish without splitting meshes or invalidating their movement indices.
export function makeLamps({THREE,root,eye,scene,px,materials,wash,plan}){
 const items=[],sources=[],pickMeshes=[],targets=new Map();
 let interior=false,night=false;
 function lamp(zh,en,x,z,height,defaultOn=true){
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
  return item;
 }
 // Fixture centres are in plan units; emitter height and reach are metres.
 // A numeric origin keeps the fixture's footprint. A tuple locates one
 // section of a longer diffuser, or moves a lamp clear of its backing.
 function cast(item,origin,power,reach,color,target,angle=.94,penumbra=.74){
  const p=Array.isArray(origin)?px(origin):item.point.clone().setY(origin);
  sources.push({item,p,power,reach,color,target:target&&px(target),angle,penumbra});
 }
 const amber=0xffc68b,opal=0xffdbab,task=0xffe6c7;
 cast(lamp('左厅蘑菇灯','Family · Table lamp',290.5,285.6,.74),.7,.102,1.04,amber);
 cast(lamp('左厅落地灯','Family · Floor lamp',287,455.5,1.45),1.28,.42,2.15,opal);
 const library=lamp('右厅书柜灯','Music · Bookcase',641.71,506,1.194);
 // Keep the light in front of the walnut shelves, directed back at the spines.
 for(const [z,y,power] of [[505.5,1.12,.101],[461.7,1.96,.079],[576.9,1.04,.071],[591.3,1.92,.057],[515.7,2.43,.076]]){
  cast(library,[646,z,y],power,1.08,amber,[637,z,y-.39],1.13);
 }
 const reading=lamp('右厅阅读灯','Music · Reading',773.62,447.39,1.32);
 cast(reading,1.25,.42,2.05,task,[771,466,.54],.86);
 cast(lamp('右厅茶桌吊灯','Music · Tea table',778,631,1.85),1.61,.43,2.04,opal,[778,631,.76],1.09);
 const pendant=lamp('餐厅吊灯','Dining · Pendant',544,420,1.82);
 cast(pendant,1.62,.54,2.32,opal,[544,420,.77],1.07);
 const green=lamp('餐边柜台灯','Dining · Table lamp',591,321,1.17);
 cast(green,1.12,.06,.86,amber);
 const buffet=lamp('餐边柜内灯','Dining · Cabinet',512,330.31,.889);
 for(const x of [512.2,583.8])cast(buffet,[x,329,.78],.025,.64,amber);
 cast(lamp('厨房灶台灯','Kitchen · Hob',509,561,1.81),1.69,.49,1.71,task,[511,561,.91],.88);
 cast(lamp('厨房备菜灯','Kitchen · Prep',507.8,535,1.504),1.43,.212,1.29,task,[511,535,.91],1.05);
 const coffee=lamp('厨房咖啡角灯','Kitchen · Coffee',591,578,1.393);
 cast(coffee,1.34,.086,.96,opal,[585,578,.91],1.08);
 const laundry=lamp('洗衣台灯','Laundry · Counter',463.9,568.5,1.48);
 cast(laundry,1.42,.155,1.25,task,[462,564,.91],1.02);
 cast(lamp('客房床头灯 1','Guest · Bedside 1',250.55,315.65,.86),.75,.13,1.22,amber);
 cast(lamp('客房床头灯 2','Guest · Bedside 2',239.7,411.45,.86),.75,.13,1.22,amber);
 const art=lamp('画室床头灯','Art · Bedside',168,190.8,1.01);
 cast(art,.95,.19,1.35,opal);
 const study=lamp('写作间阅读灯','Writing · Reading',285.3,150.2,.98);
 cast(study,[287,149,.936],.22,1.48,task,[304,133,.48],.83);
 cast(lamp('写作间书架灯','Writing · Shelves',271.2,70.1,.827),.79,.084,.93,amber);
 cast(lamp('写作间台灯','Writing · Desk',466.5,58,1.11),1.06,.098,1.28,task);
 cast(lamp('梳妆间壁灯 1','Vanity · Sconce 1',1081,68.5,1.21),1.19,.145,1.37,opal);
 cast(lamp('梳妆间壁灯 2','Vanity · Sconce 2',1081,180.5,1.21),1.19,.145,1.37,opal);
 cast(lamp('主卧吊灯 1','Suite · Pendant 1',1073.8,467.85,1.2),1.04,.21,1.61,amber);
 cast(lamp('主卧吊灯 2','Suite · Pendant 2',1073.8,574.35,1.2),1.04,.21,1.61,amber);
 cast(lamp('主卧落地灯','Suite · Floor lamp',982,612.4,1.54),1.39,.18,1.58,opal);
 const mirrors=[];
 for(const [i,[x,z,dx,dz]] of [[73,214,0,1],[541,174,-1,0],[607,197,-1,0],[975,299,0,1],[991,330,0,1]].entries()){
  const mirror=lamp('卫浴 '+(i+1)+' 镜前灯','Bath '+(i+1)+' · Mirror',x,z,2.04);
  mirrors.push(mirror);
  cast(mirror,[x+3*dx,z+3*dz,1.97],.272,1.92,task,[x+17*dx,z+17*dz,1.1],1.01);
 }
 const tracks=[];
 for(const [zh,en,x,z] of [
  ['左厅','Family',345,365],['右厅','Music',770,506],['厨房','Kitchen',540,562],
  ['客房','Guest',180,344],['画室','Art',141,93],['写作间','Writing',365,136],
  ['梳妆间','Vanity',995,143],['主卧','Suite',970,535],
  ['西走廊','West hall',410,252],['东走廊','East hall',794,368]
 ]){
  const shade=lamp(zh+'吸顶灯',en+' · Ceiling',x,z,2.71,false);
  tracks.push(shade);
  cast(shade,2.6,.96,3.58,en==='Kitchen'?task:opal,[x,z,.16],1.23,.85);
 }
 // Indirect bounce beneath the thirteen recessed perimeter trays. These
 // sources follow the same circuit as the concealed strip and its visible wash.
 const cove=lamp('全屋吊顶灯带','All · Cove lighting',555,357,2.681);
 for(const [x,z] of [[371,309],[377,491],[553,366],[716,440],[765,627],[146,176],
  [369,177],[986,210],[989,443],[186,304],[551,587],[796,352],[408,231],[122,252],[1017,379]]){
  cast(cove,[x,z,2.55],.207,2.55,opal);
 }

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
 const strength=new Map([['cove',.62],['light',.89],['Milk glass',.82],
  ['Warm flax pleats',.22],['linen',.22],['Buffet concealed glow',1.4]]);
 for(const m of materials){
  if(!strength.has(m.name)||!m.emissive?.r)continue;
  m.emissiveIntensity=strength.get(m.name);
  m.emissiveMap=emission;
 }

 function diffuser(group,finish,point){
  // Restrict broad surfaces to their own room. TV indicators are unassigned.
  if(finish==='cove')return group==='Laundry'?laundry:cove;
  if(group==='ExternalBasins'||group==='Bath05'){
   return mirrors.reduce((a,b)=>a.point.distanceToSquared(point)<b.point.distanceToSquared(point)?a:b);
  }
  if(group==='HighLights'&&point.y>2.57){
   return tracks.reduce((a,b)=>a.point.distanceToSquared(point)<b.point.distanceToSquared(point)?a:b);
  }

  if(finish==='Buffet concealed glow')return buffet;
  if(group==='EastLounge'&&Math.abs(point.x-library.point.x)<.042&&Math.abs(point.z-library.point.z)<2.1)return library;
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
   let group=o;
   while(group.parent&&group.parent!==root)group=group.parent;
   const positions=g.attributes.position,uv=new Float32Array(positions.count*2);
   for(let i=0;i<positions.count;i++){
    pos.fromBufferAttribute(positions,i).applyMatrix4(o.matrixWorld);
    const id=items.indexOf(diffuser(group.name,m.name,pos))+1;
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

 const pool=createLightPool({THREE,scene,eye,sources,edition:'A',plan});
 function sync(){
  levels.fill(night?255:20,0,4);
  items.forEach((item,i)=>levels.fill(item.on?255:0,4*i+4,4*i+8));
  emission.needsUpdate=true;
  wash.opacity=interior&&cove.on ? .14 : 0;
  pool.sync(interior,night);
 }
 function style(inside,evening){
  interior=inside;night=evening;
  sync();
 }
 return {items,style,pool,update:pool.update,pickMeshes,hit:h=>targets.get(h.object)?.(h)};
}
