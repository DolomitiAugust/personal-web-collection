// Track centres and widths use the same drawing coordinates as the model.
// The window groups are material batches, not separate meshes per leaf.
const P=48.775, PI=Math.PI;
const openings=['upper_bed2','upper_bed3','upper_east','bay_center','diagonal_living','south_living','left_bed2','diagonal_bed1'];
const diffusion={drape:.72,shoji:.35,silk:.46,bamboo:.56};
const names=[
 ['西北房正窗','NW front'],['北房','North room'],['东北房','NE room'],
 ['主卧','Suite'],['左厅','West lounge'],['右厅','East lounge'],
 ['西北房侧窗','NW side'],['客房','Guest room']
];
const titles={
 drape:['窗帘','curtains'],bamboo:['竹帘','reed blind'],silk:['丝帘','silk shade'],
 shoji:['障子','shoji']
};
const world=(x,z,h)=>[(x-24)/P,h/P,(z-23.5)/P];
function rail(index,x,z,w,angle=0,type='drape'){
 const c=Math.cos(angle),s=Math.sin(angle),face=z<100?1:-1;
 return {index,x,z,w,c,s,face,angle,type,
  place:(u,v,h)=>world(x+u*c-v*s,z+u*s+v*c,h)};
}
function tracks(edition){
 if(edition==='E')return [rail(4,367,546,187,Math.atan2(33.51,65.03)),rail(5,746,665,209)];
 if(edition==='D')return [[149.5,40,74],[368,40,117],[984,40,73],[985,686,107],
  [374,546,192,Math.atan2(87,171)],[746,666,190]].map(([x,z,w,a],i)=>rail(i,x,z,w,a,'silk'));
 if(edition==='C')return [
  rail(4,364.8,539.5,192,Math.atan2(87.3,171.2),'shoji'),rail(5,747,669,230,0,'shoji'),
  ...[[149.5,37.8,74],[368,37.9,117],[984,38,73],[985,686,107],[37.8,125,73,PI/2],
   [185,454.4,73,.475]].map(([x,z,w,a],i)=>rail(i<4?i:i+2,x,z,w,a,'bamboo'))];
 return [[113,40,186,40],[310,40,426,40],[949,40,1020,40],[933,687,1042,687],
  [286,498,419,566],[650,669,844,669],[40,89,40,161],[157,433,219,465]]
  .map(([x,z,u,v],i)=>rail(i,(x+u)/2,(z+v)/2,Math.hypot(u-x,v-z),Math.atan2(v-z,u-x)));
}

function endpoint(t,edition,m,u,v,h,uv,j,tex){
 const {w,type,index}=t, sign=Math.sign(u);
 if(type==='shoji'){
  if(index===4){
   if(!['shoji','woodPanel'].includes(m)||u>-46||u<-94||v>1||v<-3.4)return;
   // Staggered leaves on two tracks, leaving the washer at the east end clear.
   return [u+(v<-1.1?86.75:52.9),v,h];
  }
  if(m==='shoji'||(m==='cedar'&&Math.abs(u)>56.9&&Math.abs(u)<114.3&&Math.abs(v)<1.15))
   return [u-sign*57.19,v,h];
  return;
 }
 if(type==='bamboo'){
  if(h<88||h>118||Math.abs(v)>2)return;
  if(['tatami','cedar','woodLight','woodDark','woodPanel'].includes(m))return [u,v,h-54];
  return;
 }
 if(type==='silk'){
  if(m==='shoji'||(m==='woodDark'&&h<111)||m==='silk'||
    (m==='bronze'&&Math.abs(h-102.53)<.8&&Math.abs(Math.abs(u)-w/2+1)<.6))
   return [u,v,h-65];
  return;
 }
 const french=edition==='E',start=w/2+(french?2.5:3);
 if(french&&m==='gilt'&&tex.repeat.x>1){
  // Slide each brass ring as a rigid object along its pole.
  const east=index===5,pitch=east?2.38:3.61,count=east?10:6;
  if(h>125&&Math.abs(v)<1.8){
   const ring=Math.round((start-Math.abs(u))/pitch);
   if(ring>=0&&ring<=count&&Math.abs(start-Math.abs(u)-ring*pitch)<.35)
    return [u-sign*ring*((start-.38)/count-pitch),v,h];
  }
  // The unfastened cords stay at the outer jamb, clear of the moving hem.
  if(h>41&&h<55&&Math.abs(u)>start-13&&Math.abs(u)<start+2&&Math.abs(v)<5.4)
   return [sign*(start+1)+(u-sign*(start-4))*.22,v*.54,h];
  return;
 }
 if(m!=='curtain'&&!(french&&m==='gilt'))return;
 // Recover the sewn position from the GLB's quantized texture transform.
 // A French leading edge has its own gilt material and offset UVs.
 const span=french?(index===5?28.71:25):index===4&&sign>0?11.5:Math.min(26,w*.28);
 const a=Math.min(1,(uv.getX(j)*tex.repeat.x+tex.offset.x)*17/span);
 const drop=Math.min(1,uv.getY(j)*tex.repeat.y/4.2);
 const edge=sign*(start*(1-a)-.18*a+.23*Math.sin(a*10)*drop);
 // The full-height panels pass behind the two writing desks and bay seat.
 let depth=v;
 if(edition==='B'&&index<2)depth-=6*Math.min(1,drop*2.25);
 if(edition==='B'&&index===3)depth+=3.2*Math.min(1,drop*2);
 return [edge,depth,h];
}

// Store deltas once. Interpolate from the original quantized drawing so
// reversing halfway never accumulates rounding errors in the compressed GLB.
function bind(T,mesh,rails,edition) {
 const g=mesh.geometry,{position:p,uv}=g.attributes;
 const m=mesh.material.name,tex=mesh.material.map;
 const vector=new T.Vector3(),scale=mesh.matrixWorld.elements[0]*P;
 const batches=new Map();
 for(let j=0;j<p.count;j++){
  vector.fromBufferAttribute(p,j).applyMatrix4(mesh.matrixWorld);
  const x=vector.x*P+24,z=vector.z*P+23.5,h=vector.y*P;
  for(const t of rails){
   const u=(x-t.x)*t.c+(z-t.z)*t.s,v=(z-t.z)*t.c-(x-t.x)*t.s;
   if(Math.abs(u)>t.w/2+5||Math.abs(v)>6)continue;
   const target=endpoint(t,edition,m,u,v,h,uv,j,tex);
   if(!target)continue;
   const du=target[0]-u,dv=target[1]-v;
   if(!batches.has(t))batches.set(t,[]);
   batches.get(t).push(j,p.getX(j),p.getY(j),p.getZ(j),
    (du*t.c-dv*t.s)/scale,(target[2]-h)/scale,(du*t.s+dv*t.c)/scale);
   break;
  }
 }
 if(!batches.size)return;
 if(!g.boundingBox)g.computeBoundingBox();
 if(!g.boundingSphere)g.computeBoundingSphere();
 g.boundingBox.expandByScalar(125/scale);
 g.boundingSphere.radius+=125/scale;
 for(const [t,values] of batches){
  const data=new Float32Array(values);
  // As the pleats spread, their highlights broaden. Transform each normal
  // by the inverse stretch along the track without touching the UVs.
  const n=g.attributes.normal,original=m==='curtain'?new Float32Array(values.length/7*3):null;
  if(original)for(let i=0,k=0;i<data.length;i+=7,k+=3){
   const j=data[i];original[k]=n.getX(j);original[k+1]=n.getY(j);original[k+2]=n.getZ(j);
  }
  t.move.push(f=>{
   for(let i=0;i<data.length;i+=7)p.setXYZ(data[i],
    Math.round(data[i+1]+data[i+4]*f),Math.round(data[i+2]+data[i+5]*f),Math.round(data[i+3]+data[i+6]*f));
   p.needsUpdate=true;
   if(original){
    const stretch=1/(1+f*(Math.max(1.6,t.w/40)-1))-1;
    for(let i=0,k=0;i<data.length;i+=7,k+=3){
     const x=original[k],y=original[k+1],z=original[k+2];
     const delta=stretch*(x*t.c+z*t.s);
     n.setXYZ(data[i],x+delta*t.c,y,z+delta*t.s);
    }
    n.needsUpdate=true;
   }
  });
 }
}

// Keep the original roll, woven hem and pull cord together. Feed additional
// cloth from the rail behind them, with horizontal reeds or silk pockets.
function dropPanel(T,group,t,material) {
 const reed=t.type==='bamboo',drop=reed?54:65,head=reed?117.5:126;
 const nx=reed?12:32,ny=reed?216:96;
 const pos=[],uv=[],idx=[],colors=[];
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  const a=i/nx,b=j/ny;
  const bulge=reed ? .104*Math.cos(j*2*PI/3):1.24*Math.sin(b*PI*6)**2;
  const sag=reed?0:.67*Math.sin(a*PI*Math.ceil(t.w/46))**2*b;
  const y=drop*b+sag;
  pos.push((a-.5)*t.w/P,-y/P,t.face*(bulge+(reed ? .014:.26))/P);
  uv.push(a*t.w/38,b*1.6);
  const light=reed&&j%3===0 ? .66:1;
  colors.push(light,light,light);
  const k=j*(nx+1)+i;
  if(i&&j)idx.push(k-nx-2,k-1,k,k-nx-2,k,k-nx-1);
 }
 const g=new T.BufferGeometry();
 g.setIndex(idx);
 for(const [field,n,d] of [['position',3,pos],['uv',2,uv],['color',3,colors]])
  g.setAttribute(field,new T.Float32BufferAttribute(d,n));
 g.computeVertexNormals();
 const cloth=material.clone();
 cloth.side=T.DoubleSide;cloth.vertexColors=true;
 // The parent material uses a UV transform for packed integer coordinates.
 for(const key of ['map','normalMap','roughnessMap'])if(cloth[key]){
  const map=cloth[key]=cloth[key].clone();
  map.offset.set(0,0);map.repeat.set(1,1);
 }
 const panel=new T.Mesh(g,cloth);
 panel.name=reed?'Reed backing':'Silk backing';
 panel.castShadow=panel.receiveShadow=true;
 panel.position.set(...t.place(0,0,head));panel.rotation.y=-t.angle;
 panel.visible=false;group.add(panel);
 t.move.push(f=>{panel.visible=f>0;panel.scale.y=Math.max(.001,f)});
}

export function makeCurtains({THREE:T,root,edition,shadeWindow}) {
 const items=[],owners=new Map(),rails=tracks(edition);
 const shadeMaterials=new Map();
 root.updateMatrixWorld(true);
 for(const t of rails)t.move=[];
 const upper=root.getObjectByName('WindowsUpper');
 const gather=edition==='E'?['WestLounge','TeaRoom']:edition==='C'?['WindowsUpper','TeaRoom']:['WindowsUpper'];
 const allowed=edition==='C'?['shoji','cedar','woodPanel','woodDark','tatami','woodLight']:
  edition==='D'?['shoji','woodDark','silk','bronze']:['curtain','gilt'];
 for(const key of gather)root.getObjectByName(key)?.traverse(mesh=>{
  if(!mesh.isMesh||!allowed.includes(mesh.material.name))return;
  const parts=key==='TeaRoom'?rails.filter(t=>t.index===5):
   key==='WestLounge'?rails.filter(t=>t.index===4):rails;
  if(!mesh.material.map&&['curtain','gilt'].includes(mesh.material.name))return;
  bind(T,mesh,parts,edition);
  if(key==='WindowsUpper')shadeMaterials.set(mesh.material.name,mesh.material);
 });
 const box=new T.BoxGeometry(1,1,1),mat=new T.MeshBasicMaterial({side:T.DoubleSide});
 for(const t of rails){
  if(!t.move.length)continue;
  const {type,index,w,face}=t,vertical=type==='silk'||type==='bamboo';
  let added=false;
  const hitRegions=[];
  const [name,english]=names[index],[suffix,label]=titles[type];
  const target=t.place(0,0,vertical?88:70);
  // Clear the hanging lantern and fireplace foliage in the saved views.
  const [shift,back]=({A3:[17,89],D5:[0,159],E4:[-32,110],E5:[0,144]})[edition+index]
   ??[0,Math.max(89,w*.76)];
  const eye=t.place(shift,face*back,78);
  let progress=0,on=true;
  const item={kind:'curtain',zh:name+(name.endsWith('窗')&&suffix==='窗帘'?'帘':suffix),en:english+' '+label,
   point:new T.Vector3(...target),view:[eye,target,18],
   get on(){return on},get aperture(){return 1-progress},
   set(value){on=value;return true},
   update(dt){
    if(!added&&vertical){
     const material=shadeMaterials.get(type==='bamboo'?'tatami':'shoji');
     if(material)dropPanel(T,upper,t,material);
     added=true;
    }
    const next=on?0:1;
    progress+=Math.sign(next-progress)*Math.min(Math.abs(next-progress),dt/(vertical?1.13:.94));
    const amount=progress*progress*(3-2*progress);
    shadeWindow?.(openings[index],diffusion[type]*amount);
    for(const fn of t.move)fn(amount);
    for(const fn of hitRegions)fn(amount);
    return progress!==next;
   }
  };
  items.push(item);
  function region(dimensions){
   const target=new T.Mesh(box,mat);
   target.rotation.y=-t.angle;
   const fit=f=>{
    const [x,z,h,width,depth,height]=dimensions(f);
    target.position.set(...t.place(x,z,h));
    target.scale.set(width/P,height/P,depth/P);
    target.updateMatrixWorld();
   };
   fit(0);hitRegions.push(fit);owners.set(target,item);
  }
  if(vertical) {
   const head=type==='bamboo'?117.5:126;
   region(f=>{
    const height=head-44-(type==='bamboo'?54:65)*(1-f);
    return [0,face,head-height/2,w,4,height];
   });
  } else if(type==='shoji'){
   if(index===4)for(const i of [0,1])region(f=>[-72.9+6.15*i+f*(i?86.75:52.9),-i*2.13,65,40,2,122]);
   else for(const sign of [-1,1])region(f=>[sign*(85.6-57.19*f),0,60,56.84,2.2,119]);
  } else for(const s of [-1,1]){
   const edge=w/2+3;
   const open=index===4&&s>0&&edition!=='E'?8:Math.min(20,w*.19);
   region(f=>{
    const width=open+(edge-open)*f;
    return [s*(edge-width/2),face*1.5,64,width,7.5,126];
   });
  }
 }
 return {items,meshes:[...owners.keys()],hit:h=>owners.get(h.object)};
}
