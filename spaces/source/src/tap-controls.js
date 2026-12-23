const P=48.775, pi=Math.PI, modern=Math.atan2(33.51,65.03)+pi;
const stands={
 A:[[73,224,69,23,0],[533,174,25,18,pi/2],[600,197,23,17,pi/2],[975,309,41,22,0],[991,340,64,22,0]],
 B:[[73,221.52,69,23,0],[534.08,174,25,18,pi/2],[601.35,197,23,17,pi/2],[972.2,310.71,39.6,22,pi],[991,338.6,64,22,0]],
 D:[[74,221.4,67,22.4,0],[533.8,175,27,18,pi/2],[600.9,197,23,17.6,pi/2],[972.18,310.7,39.62,21.6,pi],[997,339,75,22.4,0]]
};
const labels=[['西侧洗手台','West basin'],['写作间洗手台','North basin'],['公卫洗手台','Hall basin'],['东侧洗手台','East basin'],['主卫洗手台','Suite basin']];

function outlets(e) {
 const list=[];
 function add(label,group,x,z,a,u,v,h){
  const c=Math.cos(a),s=Math.sin(a);
  const at=(du,dv,dy)=>[(x+(u+du)*c-(v+dv)*s-24)/P,(h+dy)/P,(z+(u+du)*s+(v+dv)*c-23.5)/P];
  list.push({label,group,x,z,a,u,v,h,at});
 }
 const kitchen=['厨房水槽','Kitchen sink'], utility=['洗衣池','Utility sink'];
 if(e==='A'||e==='B'){
  add(kitchen,'Kitchen',551,626,pi+Math.atan2(38,70),4,-10+.19*P,43.76+.27*P);
  add(utility,'Laundry',463,562,pi/2,-15,-3.25+.19*P,43.76+.27*P);
 }else if(e==='C'){
  add(kitchen,'Kitchen',551,626,modern,4,-8.675-1.92+8,54.07);
  add(utility,'Laundry',457.6,562,pi/2,-15,-1.4-5.25-1.92+8,54.07);
 }else if(e==='D'){
  add(kitchen,'Kitchen',551,626,modern,0,-2.11,54.035);
  add(utility,'Laundry',470.5,584.46,pi/2,0,-.98,54.035);
 }else add(kitchen,'Kitchen',551,626,modern,0,-11.18+7.6*1.21,43.94+8.76*1.21);
 const sinks=stands[e]??(e==='C'?stands.B:stands.D);
 sinks.forEach(([x,z,w,d,a],i)=>{
  const pair=(e==='D'||e==='E')&&w>55;
  const gap=(e==='D'?w*.242:(i?75:66)*.25);
  for(const u of pair?[-gap,gap]:[0]){
   let [zh,en]=labels[i];
   if(pair){zh+=u<0?' · 右':' · 左';en+=u<0?' · Right':' · Left'}
   const [v,h]={
    A:[-d/2+3.6+.15*P,42.16+.20*P],B:[0,49.65],C:[.17,49.14],D:[1.22,49.91],E:[-d/2+2.86+7.6*.79,41.74+8.76*.79]
   }[e];
   add([zh,en],i===4?'Bath05':'ExternalBasins',x,z,a,u,v,h);
   list.at(-1).d=d;
  }
 });
 return list;
}

// Move only the hardware in its local coordinate frame. The web models
// batch unrelated fittings by material and quantise positions independently.
function parts(T,root,site,match) {
 const {a,at,group}=site, origin=new T.Vector3(...at(0,0,0));
 const c=Math.cos(a),s=Math.sin(a),p=new T.Vector3();
 const batches=[];
 root.getObjectByName(group)?.traverse(mesh=>{
  if(!mesh.isMesh||!match.names.includes(mesh.material.name))return;
  const pos=mesh.geometry.attributes.position, inv=mesh.matrixWorld.clone().invert(), selected=[];
  for(let i=0;i<pos.count;i++){
   p.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld).sub(origin).multiplyScalar(P);
   const u=c*p.x+s*p.z,v=-s*p.x+c*p.z;
   if(match.test(u,v,p.y))selected.push([i,pos.getX(i),pos.getY(i),pos.getZ(i)]);
  }
  if(!selected.length)return;
  // A lever may rest against another fitting of the same metal. Reject
  // partial islands so a nearby collar cannot stretch when the lever turns.
  if(match.whole){
   const ids=new Set(selected.map(v=>v[0])),idx=mesh.geometry.index;
   const triangles=[];
   for(let j=0;j<idx.count;j+=3){
    const a=idx.getX(j),b=idx.getX(j+1),c=idx.getX(j+2);
    if(ids.has(a)||ids.has(b)||ids.has(c))triangles.push([a,b,c]);
   }
   let count;
   do{
    count=ids.size;
    for(const [a,b,c] of triangles)if(!ids.has(a)||!ids.has(b)||!ids.has(c)){
     ids.delete(a);ids.delete(b);ids.delete(c);
    }
   }while(count!==ids.size);
   const normal=mesh.geometry.attributes.normal;
   const rigid=selected.filter(v=>ids.has(v[0]));
   for(const v of rigid)v.push(new T.Vector3().fromBufferAttribute(normal,v[0]));
   if(rigid.length)batches.push({mesh,pos,inv,selected:rigid,normal});
  } else batches.push({mesh,pos,inv,selected});
 });
 return batches;
}
function lever(T,root,site,e) {
 const {group,at,a}=site,fixture=group==='Kitchen'||group==='Laundry';
 const rotations=[],half=pi/2;
 function bind(names,u,v,h,axis,theta,test){
  const pivot=new T.Vector3(...at(u,v,h));
  const dir=new T.Vector3(...axis).applyAxisAngle(new T.Vector3(0,1,0),-a);
  const selection=parts(T,root,site,{names,whole:true,test:(x,z,y)=>test(x-u,z-v,y-h)});
  const m=new T.Matrix4(),p=new T.Vector3();
  rotations.push(f=>{
   const turn=new T.Matrix4().makeRotationAxis(dir,theta*f);
   turn.setPosition(p.copy(pivot).sub(p.clone().applyMatrix4(turn)));
   for(const {mesh,pos,inv,selected,normal} of selection){
    m.multiplyMatrices(inv,turn).multiply(mesh.matrixWorld);
    for(const [idx,x,y,z,n] of selected){
     p.set(x,y,z).applyMatrix4(m);
     pos.setXYZ(idx,Math.round(p.x),Math.round(p.y),Math.round(p.z));
     p.copy(n);
     if(f)p.transformDirection(m);
     normal.setXYZ(idx,p.x,p.y,p.z);
    }
    pos.needsUpdate=normal.needsUpdate=true;
   }
  });
 }
 const y=[0,1,0],z=[0,0,1],x=[1,0,0];
 if(e==='E'){
  const scale=fixture?1.21:.79;
  for(const s of [-1,1])bind(['brass'],s*5*scale,-7.6*scale,-3.56*scale,y,s*.95,
   (u,v,h)=>Math.abs(u)<2.2*scale&&Math.abs(v)<2.2*scale&&Math.abs(h)<.45*scale);
 }else if(fixture&&e==='C'){
  bind(['woodDark'],2.74,-8,49-site.h,x,-.67,(u,v,h)=>Math.abs(u)<.32&&v>-.1&&v<3.28&&Math.abs(h)<.32);
 }else if(fixture&&e==='D'){
  bind(['brass'],1.87,-8,47.03-site.h,x,.64,(u,v,h)=>Math.abs(u)<.25&&Math.abs(v)<.25&&h>-.1&&h<4.1);
 }else if(fixture||e==='A'){
  const control=fixture?3.6:2.8;
  bind(fixture?['steel']:['chrome','ink'],control,-(fixture ? .19 : .15)*P,(fixture?48.4:46.7)-site.h,y,-.93,
   (u,v,h)=>Math.abs(u)<.34&&v>=-.1&&v<3.35&&Math.abs(h)<.3);
 }else{
  const [name,u,v,h,r]=e==='B'?['brass',5.35,2.36,51,.115]:
   e==='C'?['woodDark',5.3,2.21,50.91,.33]:['bronze',5,1.92,51.64,.24];
  bind([name],u,v-site.d/2,h-site.h,z,-half*.65,(x,z,y)=>Math.abs(x)<r&&Math.abs(z)<r&&y>-.15&&y<3.8);
 }
 return f=>{for(const rotate of rotations)rotate(f)};
}

// The original walnut carcass has a buried horizontal face across the sink.
// Recess just that face below the existing steel bowl so the waste is visible.
function recess(T,root,site){
 const batches=parts(T,root,site,{names:['woodDark'],test:(u,v,h)=>
  Math.abs(h+site.h-41.75)<.028&&Math.abs(u+4-14.9)<29&&Math.abs(v+site.v+.65)<12.6});
 const p=new T.Vector3();
 for(const {mesh,pos,inv,selected} of batches){
  for(const [idx,x,y,z] of selected){
   p.set(x,y,z).applyMatrix4(mesh.matrixWorld);p.y=34.36/P;p.applyMatrix4(inv);
   pos.setXYZ(idx,Math.round(p.x),Math.round(p.y),Math.round(p.z));
  }
  pos.needsUpdate=true;
 }
}


// A falling jet accelerates and narrows as it falls. The last water keeps
// travelling after the valve closes, leaving the stream empty at the top.
function water(T,root,scene,group,point) {
 const ray=new T.Raycaster(point,new T.Vector3(0,-1,0),.025,.58);
 const contact=ray.intersectObject(root.getObjectByName(group),true)[0];
 const fall=contact?.distance ?? .26;
 const normal=contact ? contact.face.normal.clone().transformDirection(contact.object.matrixWorld):new T.Vector3(0,1,0);
 if(normal.y<.86)normal.set(0,1,0);
 const pool=new T.Group();
 pool.position.copy(point);pool.position.y-=fall-.0015;
 pool.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),normal);
 const material=new T.MeshStandardMaterial({
  color:0xc7e5e9,roughness:.095,metalness:.23,emissive:0x384c53,
  transparent:true,opacity:.78,depthWrite:false,envMapIntensity:1.42
 });
 const geometry=new T.CylinderGeometry(1,1,1,12,18,true);
 const pos=geometry.attributes.position;
 const jet=new T.Mesh(geometry,material);
 jet.frustumCulled=false;
 jet.position.copy(point);
 const rings=[0,1].map(()=>{
  const ring=new T.Mesh(new T.TorusGeometry(.032,.00095,5,32),material.clone());
  ring.rotation.x=-pi/2;pool.add(ring);
  return ring;
 });
 const spray=new T.InstancedMesh(new T.SphereGeometry(1,6,4),material,12);
 spray.frustumCulled=false;
 pool.add(spray);scene.add(jet,pool);
 const dot=new T.Matrix4();
 const velocity=.87, seconds=(Math.sqrt(velocity**2+19.62*fall)-velocity)/9.81;
 let time=0;
 return (amount,on,dt)=>{
  time+=dt;
  const bottom=on?Math.min(1,amount*1.28):1;
  const top=on?0:1-amount;
  jet.visible=amount>0;
  pool.visible=amount>0 && bottom===1;
  if(!amount)return;
  for(let i=0;i<19;i++){
   const t=seconds*(top+(bottom-top)*i/18);
   const h=velocity*t+4.905*t*t;
   const radius=.0066*Math.sqrt(velocity/(velocity+9.81*t))*Math.min(1,amount*3);
   const wave=Math.sin(80*(time-t));
   for(let j=0;j<=12;j++){
    const a=j*pi/6;
    const r=radius*(1+.048*wave+.045*Math.sin(a*3+wave+t*12));
    pos.setXYZ(i*13+j,r*Math.sin(a),.001-h,r*Math.cos(a));
   }
  }
  pos.needsUpdate=true;
  geometry.computeVertexNormals();
  if(!pool.visible)return;
  rings.forEach((ring,i)=>{
   const t=(time*2.55+i*.5)%1;
   ring.scale.setScalar(.24+1.22*t);
   ring.material.opacity=.54*(1-t)*amount;
  });
  for(let j=0;j<spray.count;j++){
   const t=(time*(3.6+j*.115)+.618*j)%1;
   const a=j*2.4+Math.sin(time*2+j);
   const size=(.0011+.00025*(j%4))*amount;
   const r=.004+(.025+.006*(j%4))*t;
   const height=(.053+.018*(j%5))*t*(1-t);
   dot.makeScale(size,size*(1+Math.abs(t-.5)),size);
   dot.setPosition(r*Math.cos(a),height,r*Math.sin(a));
   spray.setMatrixAt(j,dot);
  }
  spray.instanceMatrix.needsUpdate=true;
 };
}

export function makeTaps({THREE:T,root,scene,edition}) {
 const meshes=[],hits=new Map(),sites=outlets(edition);
 root.updateMatrixWorld(true);
 if(edition==='A')recess(T,root,sites[0]);
 const box=new T.BoxGeometry(1,1,1),material=new T.MeshBasicMaterial();
 const items=sites.map(site=>{
  const {at,a,label:[zh,en],group}=site;
  const point=new T.Vector3(...at(0,0,0));
  const work=group==='Kitchen'||group==='Laundry';
  let camera=work?at(5,38,16):at(5,31,13);
  // Stand in the aisle, clear of the door sweep and the diagonal facade.
  if(group==='Laundry')camera=edition==='D'?at(-14,36,16):at(11,33,16);
  if(site.z===174||site.z===175)camera=at(-9,30,13);
  if(edition==='A'&&site.x===975)camera=at(-36,5,14);
  const view=[camera,at(0,0,work?-7:-5),work?29:32];
  let on=false,progress=0,flow,move;
  const item={
   zh,en,kind:'tap',point,view,get on(){return on},
   set(value){on=value;return true},
   update(dt){
    move??=lever(T,root,site,edition);
    flow??=water(T,root,scene,group,point);
    progress=Math.max(0,Math.min(1,progress+(on?1:-1)*dt/.31));
    move(progress*progress*(3-2*progress));
    flow(progress,on,0);
    return progress!==Number(on);
   },
   tick(dt){
    if(!progress)return false;
    flow(progress,on,dt);
    return true;
   }
  };
  function target(v,h,width,d,height){
   const proxy=new T.Mesh(box,material);
   proxy.position.set(...at(0,v,h));
   proxy.rotation.y=-a;proxy.scale.set(width,height,d);
   proxy.updateMatrixWorld(true);meshes.push(proxy);hits.set(proxy,item);
  }
  target(-4,work?-2:0,edition==='E' ? .38 : .31,.245,work ? .39 : .20);
  target(0,-5,.094,.094,.22);
  return item;
 });
 return {items,meshes,hit:({object})=>hits.get(object)};
}
