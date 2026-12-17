import {switchLocations} from '../model/joinery.mjs';
import {wetRooms} from '../model/bath-plan.mjs';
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

 const reveal=lamp('左厅壁灯','Family · Reveal',273,343,1.56,0);
 for(const y of [.95,1.55,2.15])sources.push({item:reveal,p:px([279,343,y]),power:.073,reach:.91});
 const entry=lamp('玄关换鞋灯','Entry · Bench',777,305,2.31,.24,1.95,2.18);
 sources.push({item:entry,p:px([778,295,.26]),power:.043,reach:.78});
 lamp('左厅落地灯','Family · Floor lamp',335,439,1.63,.42,2.15,1.54);
 const library=lamp('右厅展示灯','Music · Niche',641.7,505,1.193,0);
 for(const [x,z,y,power,reach] of [[646,484,1.07,.089,1.26],[646,529,1.07,.089,1.26]]){
  sources.push({item:library,p:px([x,z,y]),power,reach});
 }
 const reading=lamp('右厅阅读灯','Music · Reading',752,451,1.32,.36,2.05,1.25);
 const tea=lamp('右厅茶桌吊灯','Music · Tea table',747,607,1.85,.3,1.76,1.58);
 const pendant=lamp('餐厅吊灯','Dining · Pendant',535.5,417,1.81,.42,2.12,1.62);
 const green=lamp('餐边柜台灯','Dining · Table lamp',591,321,1.17,.047,.8,1.14);
 const buffet=lamp('卡座壁灯','Dining · Banquette',486,417,1.625,0);
 for(const z of [389,445])sources.push({item:buffet,p:px([487,z,1.65]),power:.024,reach:.64});
 lamp('厨房灶台灯','Kitchen · Hob',509,561,1.81,.55,1.57,1.59);
 const prep=lamp('厨房备菜灯','Kitchen · Prep',503.16,534.73,1.815,.245,1.18,1.69);
 sources.push({item:prep,p:px([503.16,586.26,1.69]),power:.245,reach:1.18});
 lamp('餐边咖啡吧','Dining · Coffee',522,324.5,1.39,.07,.94,1.34);
 const laundry=lamp('洗衣台灯','Laundry · Counter',464,568,1.48,.128,1.11,1.4);
 lamp('客房床头灯 1','Guest · Bedside 1',122,320,.99,.13,1.22,.96);
 lamp('客房床头灯 2','Guest · Bedside 2',122,405,.99,.13,1.22,.96);
 const art=lamp('画室床头灯','Art · Bedside',168,190,1.01,.19,1.35,.99);
 const study=lamp('写作间阅读灯','Writing · Reading',285.5,150,.98,.21,1.48,.958);
 lamp('写作间书架灯','Writing · Shelves',271.2,70.1,.827,.084,.93);
 lamp('写作间台灯','Writing · Desk',461,45,1.11,.089,1.28,1.04);
 lamp('梳妆间壁灯 1','Vanity · Sconce 1',1073,231.1,1.21,.12,1.3,1.04);
 lamp('梳妆间壁灯 2','Vanity · Sconce 2',961,231.1,1.21,.12,1.3,1.04);
 lamp('主卧床屏灯','Suite · Headboard',1080,483,1.16,.26,1.63,1.15);
 lamp('主卧书格灯','Suite · Shelf',1075,576,.92,.18,1.5,.90);
 lamp('折窗阅读灯','Suite · Window',1032,644,1.12,.16,1.5,1.04);
 // Light the room side of each mirror. The light below its basin shares
 // the circuit, while each wet area has its own separately switched wash.
 const mirrors=[],showers=new Map(),tracks=[];
 for(const [i,[x,z]] of [[73,221],[534,174],[601,197],[972,311],[991,339]].entries()){
  const mirror=lamp('卫浴 '+(i+1)+' 镜前灯','Bath '+(i+1)+' · Mirror',x,z,1.44,.144,1.44,1.32);
  mirrors.push(mirror);
  sources.push({item:mirror,p:px([x,z,.625]),power:.015,reach:.64});
 }
 for(const [i,{name,back,low}] of wetRooms.entries()){
  const [x,z,a,left,right]=back,mid=(left+right)/2;
  const u=x+mid*Math.cos(a)-4*Math.sin(a),v=z+mid*Math.sin(a)+4*Math.cos(a);
  const y=low?1.34:2.63;
  showers.set(name,lamp('卫浴 '+(i+1)+' 淋浴灯','Bath '+(i+1)+' · Shower',u,v,y,.10,1.35,y-.08));
 }
 for(const [zh,en,x,z] of [
  ['左厅','Family',345,365],['右厅','Music',770,506],['厨房','Kitchen',540,562],
  ['客房','Guest',180,344],['画室','Art',141,93],['写作间','Writing',365,136],
  ['梳妆间','Vanity',995,143],['主卧','Suite',970,535],
  ['西走廊','West hall',410,252],['东走廊','East hall',794,368]
 ])tracks.push(lamp(zh+'吸顶灯',en+' · Ceiling',x,z,2.71,.76,3.3,2.57,true));
 const cove=lamp('全屋线性灯','All · Light strips',555,357,2.797,0);
 for(const [x,z] of [[345,388],[769,506],[540,560],[970,535],[396,252],[791,368]])sources.push({item:cove,p:px([x,z,2.59]),power:.21,reach:2.5});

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

 function nearest(point,keys,best=Infinity){
  let item;
  for(const key of keys){
   const d=key.point.distanceToSquared(point);
   if(d<best){best=d;item=key}
  }
  return item;
 }
 function diffuser(group,finish,point){
  // Long strips have vertices well outside a bulb's radius. Bind their
  // complete faces to one circuit, including the far ends of each track.
  if(finish==='light'){
   if(group==='Entry')return entry;
   if(group==='HighLights'){
    if(point.y>2.6)return nearest(point,tracks);
    if(Math.abs(point.z-tea.point.z)<.04)return tea;
   }
   if(group==='ExternalBasins')return nearest(point,mirrors);
   if(showers.has(group)){
    // Only the last bathroom contains an indoor vanity, below its shower wash.
    if(group==='Bath05'&&point.y<2.4)return mirrors[4];
    return showers.get(group);
   }
   if(group==='Dining'&&Math.abs(point.x-buffet.point.x)<.065)return buffet;
   if(group==='Kitchen'&&Math.abs(point.x-prep.point.x)<.025)return prep;
   if(Math.abs(point.x-reveal.point.x)<.05&&Math.abs(point.z-reveal.point.z)<.065)return reveal;
  }
  if(finish==='cove')return point.y>2?cove:laundry;
  if(finish==='Buffet concealed glow')return buffet;
  if(point.y<1.8&&Math.abs(point.x-library.point.x)<.042&&Math.abs(point.z-library.point.z)<2.1)return library;
  return nearest(point,items,.72**2); // Keep the TV and oven indicators independent.
 }
 // Opaque shades can hide the emitter from a tap. Also accept the exterior
 // of those lights, but not furniture batched into the same mesh.
 const shades=new Map([
  ['Parchment enamel',[pendant]],['brass',[pendant,tea]],['ink',[pendant,tea]],['oxide',[pendant]],['Bottle green enamel',[green]],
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
   if(m.name==='brass'||m.name==='ink'||m.name==='oxide'){
    let group=o;
    while(group.parent&&group.parent!==root)group=group.parent;
    if(!group.name.startsWith('HighLights'))return;
   }
   if(!g.boundingBox)g.computeBoundingBox();
   const bounds=g.boundingBox.clone().applyMatrix4(o.matrixWorld);
   const keys=shades.get(m.name).filter(key=>bounds.distanceToPoint(key.point)<.4);
   if(!keys.length)return;
   targets.set(o,h=>keys.find(key=>key===tea?
    Math.abs(h.point.x-key.point.x)<.8&&Math.abs(h.point.z-key.point.z)<.04&&Math.abs(h.point.y-key.point.y)<.08:
    h.point.distanceTo(key.point)<(key===pendant ? .6 : .21)));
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
