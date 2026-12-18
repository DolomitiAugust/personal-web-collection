import {doorEdge, resetDoorEdges} from './navigation.js';

// Keys are stable opening IDs from the CAD plan. Units below are millimetres.
const labels={
 '867':['走廊卫浴门','Hall bath'],
 '90B':['写作间门','Writing room'],
 '935':['写作间旁卫浴门','Bath by writing room'],
 '961':['画室门','Art room'],
 '998':['客房门','Guest room'],
 '99E':['客房卫浴门','Guest bath'],
 'A15':['主卧卫浴门','Suite bath'],
 'A47':['梳妆间卫浴门','Vanity bath'],
 'A66':['梳妆卧室门','Vanity bedroom'],
 '21EC':['厨房推拉门','Kitchen slider'],
 '2215':['主卧门','Bay suite'],
 '28D8':['右厅双扇门','Tea room double doors'],
 '2906':['走廊双扇门','Hall double doors']
};

// Match the original, fully open leaves in architecture.mjs. The point,
// collision edge and rendered panel are all derived from the same pose.
export function panels(door){
 const [x,z,u,v]=door.span,[l,t,r,b]=door.swingExtents;
 const along=door.axis==='x', width=door.opening;
 if(door.kind==='sliding'){
  const len=width*.487;
  return [1,0].map(i=>({
   slider:true,len,dx:i?width*(.218-.252+.487):0,
   x:(x+u)/2+(i?.218:.252)*width-len/2,z:z+(i-.5)*49,
   start:0,angle:0
  }));
 }
 const side=along?(b-z>z-t?1:-1):(r-x>x-l?1:-1);
 return door.hinges.map(([hx,hz],i)=>{
  const dir=(along?hx<(x+u)/2:hz<(z+v)/2)?1:-1;
  const theta=(door.kind==='double'?66:width<800?72:77)*Math.PI/180;
  const closed=along?Math.atan2(0,dir):Math.atan2(dir,0);
  const angle=(along?1:-1)*side*dir*theta;
  return {x:hx,z:hz,len:door.swingRadii[i]-14,dx:0,start:closed+angle,angle};
 });
}
export function pose(panel,closed){
 const a=panel.start-panel.angle*closed;
 return {x:panel.x-panel.dx*closed,z:panel.z,c:Math.cos(a),s:Math.sin(a)};
}

// Do not allow a door to sweep through a visitor, including instant changes
// when reduced motion is preferred. Nearby visitors can always step back.
function blocked(panels,from,to,position,initial=false){
 const steps=Math.ceil(Math.abs(to-from)*16);
 for(const panel of panels){
  if(!panel.angle&&!panel.dx)continue;
  let previous=0;
  for(let i=0;steps&&i<=steps;i++){
   const {x,z,c,s}=pose(panel,from+(to-from)*i/steps);
   const dx=position.x*1000-x,dz=position.z*1000-z;
   const t=Math.max(0,Math.min(panel.len,dx*c+dz*s));
   const distance=Math.hypot(dx-t*c,dz-t*s);
   // If a preset put the camera in the sweep, allow the panel to recede.
   if(distance<155&&(initial||distance<previous-1e-6))return true;
   previous=distance;
  }
 }
 return false;
}

// The web GLB batches every low/high door section by material. Partition
// faces once by their original leaf extents, leaving jambs and lintels fixed.
// This keeps the original UVs, draw calls, shadows and cutaway hierarchy.
function bindMesh(mesh,panels,THREE){
 const geo=mesh.geometry,{position,normal}=geo.attributes, index=geo.index;
 const faces=[],points=[],groups=new Map();
 const scale=mesh.matrixWorld.elements[0],glass=mesh.material.name==='frost';
 const hardware=mesh.material.name==='ink';
 const p=new THREE.Vector3();
 for(let i=0;i<position.count;i++){
  p.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld).multiplyScalar(1000);
  points.push({x:p.x,z:p.z,y:p.y,nx:normal.getX(i),nz:normal.getZ(i)});
 }
 const spans=panels.map(panel=>({...pose(panel,0),panel}));
 for(let i=0;i<index.count;i+=3){
  const indices=[index.getX(i),index.getX(i+1),index.getX(i+2)];
  const tri=indices.map(j=>points[j]);
  const part=spans.find(({x,z,c,s,panel})=>{
   if(panel.slider){
    if(!hardware&&!glass)return false;
    const pull=x+panel.len*.13;
    if(hardware&&tri.every(p=>p.y>973&&p.y<1227)){
     return tri.every(p=>Math.abs(p.z-z)<36&&Math.abs(p.x-pull)<11);
    }
    return tri.every(p=>Math.abs(p.z-z)<21&&p.x>=x-1&&p.x<=x+panel.len+1);
   }
   return tri.every(p=>{
    const dx=p.x-x,dz=p.z-z,t=dx*c+dz*s;
    return t>=-1&&t<=panel.len+1&&Math.abs(dz*c-dx*s)<(hardware?65:23)&&p.y<2059;
   });
  });
  if(!part)continue;
  const {panel}=part;
  faces[i/3]=panel.item;
  if(!groups.has(panel))groups.set(panel,new Set());
  for(const j of indices)groups.get(panel).add(j);
 }
 for(const [panel,vertices] of groups){
  if(!panel.angle&&!panel.dx)continue;
  // The glass planes share a mesh with unrelated glazing: move the node.
  if(glass){
   const base=mesh.parent.position.x;
   panel.apply.push(amount=>{mesh.parent.position.x=base-panel.dx*amount/1000});
   continue;
  }
  const [baseX,,baseZ]=mesh.matrixWorld.elements.slice(12);
  const toLocal=1/(scale*1000);
  panel.apply.push(amount=>{
   const r=-panel.angle*amount,c=Math.cos(r),s=Math.sin(r);
   for(const i of vertices){
    const {x,z,nx,nz}=points[i],dx=x-panel.x,dz=z-panel.z;
    position.setX(i,Math.round((panel.x+dx*c-dz*s-panel.dx*amount-baseX*1000)*toLocal));
    position.setZ(i,Math.round((panel.z+dx*s+dz*c-baseZ*1000)*toLocal));
    normal.setX(i,nx*c-nz*s);
    normal.setZ(i,nx*s+nz*c);
   }
   position.needsUpdate=normal.needsUpdate=true;
  });
 }
 // The source bounds describe the open model only. Include the sweep.
 if(!glass){
  const margin=1.3/scale;
  geo.boundingBox.expandByScalar(margin);
  geo.boundingSphere.radius+=margin;
 }
 return faces;
}

export function makeDoors({THREE,root,plan,eye}){
 const meshes=[],hits=new Map(),all=[];
 resetDoorEdges();
 root.updateMatrixWorld(true);
 const items=plan.doors.map(door=>{
  const [zh,en]=labels[door.id], leaves=panels(door), point=new THREE.Vector3();
  let progress=0,closed=0,on=true;
  function apply(amount){
   for(const leaf of leaves){
    const {x,z,c,s}=pose(leaf,amount);
    leaf.edge(x,z,x+leaf.len*c,z+leaf.len*s);
    for(const update of leaf.apply)update(amount);
    if(leaf===leaves[0]){
     const d=leaf.slider?leaf.len*.13:leaf.len-100;
     point.set((x+c*d)/1000,leaf.slider?1.1:1.02,(z+s*d)/1000);
    }
   }
   closed=amount;
  }
  const item={
   zh,en,point,get on(){return on},
   set(value){
    if(value===on)return true;
    if(blocked(leaves,closed,value?0:1,eye.position,true))return false;
    on=value;
    return true;
   },
   update(dt){
    const next=Math.max(0,Math.min(1,progress+(on?-1:1)*dt/.64));
    const amount=next*next*(3-2*next);
    // The visitor can also walk into the sweep after the animation starts.
    if(blocked(leaves,closed,amount,eye.position)){
     on=!on;
     return true;
    }
    apply(amount);progress=next;
    return progress!==(on?0:1);
   }
  };
  for(const leaf of leaves){
   leaf.apply=[];leaf.item=item;leaf.edge=doorEdge();
   all.push(leaf);
  }
  apply(0);
  return item;
 });
 for(const name of ['DoorsLow','DoorsUpper']){
  root.getObjectByName(name)?.traverse(mesh=>{
   if(!mesh.isMesh)return;
   const faces=bindMesh(mesh,all,THREE);
   meshes.push(mesh);
   hits.set(mesh,faces);
  });
 }
 return {items,meshes,hit:({object,faceIndex})=>hits.get(object)?.[faceIndex]};
}
