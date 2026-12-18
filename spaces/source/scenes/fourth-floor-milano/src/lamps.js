import {createLightPool} from '../../../src/local-lights.js';
import {switchLocations} from '../model/joinery.mjs';
import {wetRooms} from '../model/bath-plan.mjs';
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
 const amber=0xffce98,opal=0xffdeba,task=0xffead2;
 const reveal=lamp('左厅壁灯','Family · Reveal',273,343,1.56);
 for(const y of [1.04,1.98])cast(reveal,[280,343,y],.105,1.04,amber,[274,356,y],1.17);
 const entry=lamp('玄关换鞋灯','Entry · Bench',777,305,2.33);
 cast(entry,2.22,.48,2.62,opal,[777,292,.47],.86);
 cast(entry,[777,294,.275],.036,.77,amber);
 const floor=lamp('左厅落地灯','Family · Floor lamp',335,439,1.63);
 cast(floor,1.55,.5,2.32,opal,[348,425,.43],.98);
 const library=lamp('右厅展示灯','Music · Niche',641.7,505,1.193);
 for(const z of [484,529])cast(library,[646,z,1.09],.089,1.26,amber);
 const reading=lamp('右厅阅读灯','Music · Reading',752,451,1.32);
 cast(reading,1.28,.203,1.34,task,[753,469,.76],.94);
 const tea=lamp('右厅茶桌吊灯','Music · Tea table',747,607,1.85);
 for(const x of [729,765])cast(tea,[x,607,1.78],.27,2.07,opal,[x,607,.74],.93);
 const pendant=lamp('餐厅吊灯','Dining · Pendant',535.5,417,1.81);
 // Three opal discs hang at staggered heights over the oval stone top.
 for(const [x,z,h,power] of [[532.7,400,1.74,.183],[537.5,417.4,1.64,.166],[534,434.4,1.86,.21]]){
  cast(pendant,[x,z,h],power,2.2,opal,[535.5,z,.78],.9);
 }
 const globe=lamp('餐边柜台灯','Dining · Table lamp',591,321,1.24);
 cast(globe,1.18,.063,.89,amber);
 const buffet=lamp('卡座壁灯','Dining · Banquette',486,417,1.625);
 for(const z of [378,456])cast(buffet,[490,z,1.55],.085,1.32,amber);
 cast(lamp('厨房灶台灯','Kitchen · Hob',509,561,1.81),1.69,.49,1.71,task,[511,561,.91],.88);
 const prep=lamp('厨房备菜灯','Kitchen · Prep',503.16,534.73,1.815);
 for(const z of [534.73,586.26])cast(prep,[503.16,z,1.73],.289,1.62,task,[510,z,.91],.96);
 cast(lamp('餐边咖啡吧','Dining · Coffee',522,324.9,1.39),1.34,.093,.98,opal,[522,333,.91],1.15);
 const laundry=lamp('洗衣台灯','Laundry · Counter',463.9,568.5,1.48);
 cast(laundry,1.42,.155,1.25,task,[462,564,.91],1.02);
 cast(lamp('客房床头灯 1','Guest · Bedside 1',122,320,.99),.96,.13,1.22,amber);
 cast(lamp('客房床头灯 2','Guest · Bedside 2',122,405,.99),.96,.13,1.22,amber);
 const art=lamp('画室床头灯','Art · Bedside',168,190.8,1.01);
 cast(art,.975,.181,1.38,opal,[168,185,.5],.86);
 const study=lamp('写作间阅读灯','Writing · Reading',285.3,150.2,.98);
 cast(study,[287,149,.936],.22,1.48,task,[304,133,.48],.83);
 cast(lamp('写作间书架灯','Writing · Shelves',271.2,70.1,.827),.79,.084,.93,amber);
 cast(lamp('写作间台灯','Writing · Desk',461,45.5,1.11),1.06,.098,1.28,task);
 cast(lamp('梳妆间壁灯 1','Vanity · Sconce 1',1073,231.1,1.21),1.19,.145,1.37,opal);
 cast(lamp('梳妆间壁灯 2','Vanity · Sconce 2',961,231.1,1.21),1.19,.145,1.37,opal);
 const head=lamp('主卧床屏灯','Suite · Headboard',1082.9,483,1.16);
 for(const z of [466,500])cast(head,[1079,z,1.13],.128,1.42,amber);
 cast(lamp('主卧书格灯','Suite · Shelf',1075,576.8,.92),.864,.112,1.25,opal);
 const windowLamp=lamp('折窗阅读灯','Suite · Window',1032,644,1.12);
 cast(windowLamp,1.06,.128,1.37,opal,[1027,645,.68],.83);

 const mirrors=[],showers=new Map(),tracks=[];
 // The under-basin strip sits at the front of the vanity, clear of its doors.
 for(const [i,[x,z,dx,dz]] of [[73,221,0,1],[534,174,-1,0],[601,197,-1,0],[972.2,311,0,-1],[991,339,0,1]].entries()){
  const mirror=lamp('卫浴 '+(i+1)+' 镜前灯','Bath '+(i+1)+' · Mirror',x,z,1.44);
  mirrors.push(mirror);
  cast(mirror,1.41,.146,1.48,task);
  cast(mirror,[x+9*dx,z+9*dz,.63],.026,.85,amber,[x+16*dx,z+16*dz,.04],1.03);
 }
 for(const [i,{name,back,low}] of wetRooms.entries()){
  const [x,z,a,left,right]=back,mid=(left+right)/2;
  const u=x+mid*Math.cos(a)-4*Math.sin(a),v=z+mid*Math.sin(a)+4*Math.cos(a);
  const y=low?1.34:2.63;
  const shower=lamp('卫浴 '+(i+1)+' 淋浴灯','Bath '+(i+1)+' · Shower',u,v,y);
  showers.set(name,shower);
  cast(shower,y-.075,low?.128:.34,low?1.7:3.04,opal,[u-11*Math.sin(a),v+11*Math.cos(a),.28],.92);
 }
 // The twin spots, louvre and continuous blade occupy different sections
 // of each rail. Match the spans and local X/Z axes in model/lighting.mjs.
 const blades=[];
 for(const [zh,en,x,z,cross,width] of [
  ['左厅','Family',345,365,1,148],['右厅','Music',770,506,0,170],['厨房','Kitchen',540,562,1,68],
  ['客房','Guest',180,344,1,75],['画室','Art',141,93,0,100],['写作间','Writing',365,136,0,98],
  ['梳妆间','Vanity',995,143,0,92],['主卧','Suite',970,535,1,116],
  ['西走廊','West hall',410,252,0,120],['东走廊','East hall',794,368,0,166]
 ]){
  const along=d=>cross?[x,z+d]:[x+d,z];
  const lens=along(3.25-width*.36),cell=along(3.28-width*.18);
  const track=lamp(zh+'吸顶灯',en+' · Ceiling',...cell,2.71);
  tracks.push(track);
  cast(track,[...lens,2.61],.88,3.72,en==='Kitchen'?task:opal,[...cell,.25],.83,.77);
  cast(track,[...cell,2.64],.29,2.91,opal);
  blades.push(along(.165*width));
 }
 const cove=lamp('全屋线性灯','All · Light strips',...blades[0],2.785);
 for(const [x,z] of blades)cast(cove,[x,z,2.63],.33,2.98,opal);

 root.updateMatrixWorld(true);

 const width=items.length+1,levels=new Uint8Array(width*4);
 const emission=new THREE.DataTexture(levels,width,1);
 emission.channel=1;
 const strength=new Map([['cove',.71],['light',.94]]);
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
    if(Math.abs(point.x-pendant.point.x)<.36&&Math.abs(point.z-pendant.point.z)<.68)return pendant;
   }
   if(group==='ExternalBasins')return nearest(point,mirrors);
   if(showers.has(group)){
    // Only the last bathroom contains an indoor vanity, below its shower wash.
    if(group==='Bath05'&&point.y<2.4)return mirrors[4];
    return showers.get(group);
   }
   if(group==='Dining'&&Math.abs(point.x-buffet.point.x)<.065)return buffet;
   if(group==='Kitchen'&&Math.abs(point.x-prep.point.x)<.025)return prep;
   if(group==='EastLounge'&&Math.abs(point.x-library.point.x)<.05)return library;
   if(group==='WestLounge'&&Math.abs(point.x-reveal.point.x)<.05&&Math.abs(point.z-reveal.point.z)<.065)return reveal;
  }
  if(finish==='cove')return group==='Laundry'?laundry:cove;
  return nearest(point,items,.72**2); // Keep the TV and oven indicators independent.
 }
 // Opaque shades can hide the emitter from a tap. Also accept the exterior
 // of those lights, but not furniture batched into the same mesh.
 const shades=new Map([
  ['HighLights',{brass:[pendant,tea],ink:[pendant,tea],oxide:[pendant,art]}],
  ['EastLounge',{ink:[reading],brass:[reading]}],['WestLounge',{ink:[floor],brass:[floor]}],
  ['Bedroom03',{oxide:[study],brass:[study]}],['Bedroom05',{ink:[windowLamp],brass:[windowLamp]}]
 ]);
 const switches=switchLocations.map(([x,z,h,zh])=>({
  point:new THREE.Vector3(x/1000,h/1000,z/1000),lamp:items.find(o=>o.zh===zh)
 }));
 const pos=new THREE.Vector3();
 root.traverse(o=>{
  if(!o.isMesh)return;
  const m=o.material,g=o.geometry;
  let group=o;
  while(group.parent&&group.parent!==root)group=group.parent;
  const shade=shades.get(group.name)?.[m.name];
  if(m.name==='Ivory rocker'){
   targets.set(o,h=>switches.find(s=>h.point.distanceToSquared(s.point)<.067**2)?.lamp);
  }else if(m===wash){
   // The LED itself is behind a plaster lip. Tap its visible ceiling wash.
   targets.set(o,()=>cove);
  }else if(m.emissiveMap===emission){
   const positions=g.attributes.position,uv=new Float32Array(positions.count*2);
   for(let i=0;i<positions.count;i++){
    pos.fromBufferAttribute(positions,i).applyMatrix4(o.matrixWorld);
    const id=items.indexOf(diffuser(group.name,m.name,pos))+1;
    uv[2*i]=(id+.5)/width;uv[2*i+1]=.5;
   }
   const attr=new THREE.BufferAttribute(uv,2);
   g.setAttribute('uv1',attr);
   targets.set(o,h=>items[Math.floor(attr.getX(h.face.a)*width)-1]);
  }else if(shade){
   if(!g.boundingBox)g.computeBoundingBox();
   const bounds=g.boundingBox.clone().applyMatrix4(o.matrixWorld);
   const keys=shade.filter(key=>bounds.distanceToPoint(key.point)<.8);
   if(!keys.length)return;
   targets.set(o,h=>keys.find(key=>key===tea?
    Math.abs(h.point.x-key.point.x)<.8&&Math.abs(h.point.z-key.point.z)<.04&&Math.abs(h.point.y-key.point.y)<.08:
    h.point.distanceTo(key.point)<(key===pendant ? .62 : key===floor ? .23 : .16)));
  }else return;
  pickMeshes.push(o);
 });

 const pool=createLightPool({THREE,scene,eye,sources,edition:'B',plan});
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
