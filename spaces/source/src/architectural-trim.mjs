// Cross sections in millimetres, measured from the plaster into the room.
// Extrude the whole section per run. A continuous profile survives grazing
// light without coincident stacked faces, even on the oblique window walls.
const sections={
 A:['Oiled oak bevel','wood',[[0,0],[13,0],[13,58],[12,61],[8,66],[6,67],[0,67]]],
 B:['Anodised skirting','oxide',[[0,0],[6,0],[6,27],[4,29],[2,29],[2,38],[0,38]]],
 C:['Cedar habaki','cedar',[[0,0],[9,0],[9,40],[7,42],[0,42]]],
 D:['Honed stone plinth','blackStone',[[0,0],[15,0],[15,11],[12,13],[12,52],[9,55],[0,55]]],
 E:['Painted ogee','ivory',[[0,0],[16,0],[16,9],[15,12],[12,14],[12,76],[14,78],[14,81],[13,82],[12,82],[11,83],[10,86],[9,90],[7,93],[4,94],[0,94]]],
 wet:['Tile cove','wetTiles',[[0,2],[16,2],[16,4],[12,5],[10,7],[9,10],[9,66],[7,68],[0,68]]]
};
function section(T,shape,length){
 const xyz=[],uv=[],index=[];
 const ends=T.ShapeUtils.triangulateShape(shape.map(([x,y])=>new T.Vector2(x,y)),[]);
 function vertex(x,[d,h]){
  xyz.push(.001*x,.001*h,.001*d);
  uv.push(x/1340,(h+d)/420);
 }
 const half=length/2;
 for(let i=0;i<shape.length;i++){
  const a=shape[i],b=shape[(i+1)%shape.length],n=xyz.length/3;
  vertex(-half,a);vertex(half,a);vertex(half,b);vertex(-half,b);
  index.push(n,n+1,n+2,n,n+2,n+3);
 }
 for(const side of [-1,1]){
  const start=xyz.length/3;
  for(const pt of shape)vertex(side*half,pt);
  for(const [a,b,c] of ends)index.push(start+a,start+(side<0?b:c),start+(side<0?c:b));
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(index);g.computeVertexNormals();
 return g;
}
export function wallFoot({THREE:T,mesh,group,P,edition},inside,damp){
 const k=P/1000;
 return p=>{
  group('WallsLow');
  const side=T.ShapeUtils.isClockWise(p.map(([x,z])=>new T.Vector2(x,z)))?1:-1;
  for(const [i,[x,z]] of p.entries()){
   const [u,v]=p[(i+1)%p.length],L=Math.hypot(u-x,v-z);
   if(L<255)continue;
   const dx=side*(u-x)/L,dz=side*(v-z)/L,mx=(x+u)/2,mz=(z+v)/2;
   const tx=mx-28*dz,tz=mz+28*dx;
   if(!inside(tx,tz))continue;
   const isWet=damp.some(path=>{
    let hit=false;
    for(const [j,[x0,z0]] of path.entries()){
     const [x1,z1]=path[(j+1)%path.length];
     if((z0>tz)!==(z1>tz)&&tx<x0+(x1-x0)*(tz-z0)/(z1-z0))hit=!hit;
    }
    return hit;
   });
   const [name,finish,profile]=sections[isWet?'wet':edition];
   mesh(name,section(T,profile,L-.6),finish,24+mx*k,23.5+mz*k,0,Math.atan2(dz,dx));
  }
 };
}

// The hinge rebate is 21 mm from the jamb. Keep the plinth outside it.
// The wet room floor is 3 mm above the hall. A shallow saddle clears the
// 12 mm undercut. Sliding doors already have a flush double guide.
export function thresholds({plan,group,edition},face){
 const [foot,trim,tall]={
  A:['wood','woodDark',80],B:['oxide','aluminium',39],
  C:['cedar','woodDark',51],D:['blackStone','bronze',72],E:['ivory','gilt',115]
 }[edition];
 group('WallsLow');
 for(const door of plan.doors){
  const [x,z]=door.center,a=door.axis==='x'?0:Math.PI/2,n=door.opening;
  const depth=door.kind==='double'?240:120;
  const b=face(x,z,a);
  if(door.kind!=='sliding'){
   const wet=n<=750;
   if(wet)b('Honed shower threshold',0,0,3.2,n-83,depth+8,6.4,'marble',1.8);
   if(!wet&&edition==='C')b('Timber sill plate',0,0,1.6,n-84,depth-3,3.2,'woodTop',1.1);
   for(const s of [-1,1])b('Floor transition',0,s*(depth/2-6),wet?6.8:edition==='C'?3.6:.68,
    n-84,4,1.25,trim);
  }
  for(const az of [a,a+Math.PI]){
   const edge=face(x,z,az);
   for(const sign of [-1,1]){
    if(edition==='B'){
     edge('Flush jamb return',sign*(n/2+3),depth/2+1,1035,6,2.6,2070,foot);
     continue;
    }
    const u=sign*(n/2+7);
    edge('Architrave foot',u,depth/2+9,tall/2,37,19,tall,foot);
    if(edition!=='C')edge('Plinth cap',u,depth/2+10,tall-5,39,21,5,edition==='E'?foot:trim,.95);
   }
   if(edition==='B')edge('Flush head return',0,depth/2+1,2074,n+12,8,8,foot);
  }
 }
}

// Keep the existing, single pick surface and circuit centres; the switch
// surround and contacts are passive details, not additional light sources.
export function wallControls({THREE:T,edition,mesh,P,group,mat},face,rockers){
 const k=P/1000,rocker=mat('enamel').clone();
 const [plate,colour,bezel,w,h]={
  A:['ink',0xf3ebd7,'aluminium',56,62],
  B:['oxide',0x695f54,'ink',76,70],
  C:['cedar',0xe0c89e,'woodDark',49,64],
  D:['woodDark',0x524335,'bronze',54,59],
  E:['gilt',0xf5e9cf,'bronze',50,50]
 }[edition];
 rocker.name='Ivory rocker';
 rocker.color.setHex(colour);
 rocker.roughness=edition==='C'?.65:.38;
 const round=new T.CylinderGeometry(1,1,1,20);
 round.clearGroups();round.rotateX(Math.PI/2);
 group('WallsUpper');
 for(const [x,z,a] of rockers){
  const b=face(x,z,a);
  const stud=(name,u,v,y,r,d,key)=>{
   const o=mesh(name,round,key,24+k*(x+u*Math.cos(a)-v*Math.sin(a)),23.5+k*(z+u*Math.sin(a)+v*Math.cos(a)),y*k,a);
   o.scale.set(r/1000,r/1000,d/1000);
  };
  b('Mounting gasket',0,1.5,1250,82,3,82,'ink');
  b('Switch plate',0,5,1250,86,6,86,plate,2.1);
  // Thin pick backing also catches clicks on the raised bezel.
  b('Rocker mounting insert',0,5,1250,85,2,85,rocker);
  if(edition==='E'){
   stud('Escutcheon',0,9,1250,32,3,bezel);
   stud('Beaded collar',0,11,1250,29,3,'gilt');
   stud('Porcelain centre',0,14,1250,25,5,rocker);
   stud('Toggle socket',0,18,1250,10,5,'bronze');
   stud('Toggle pin',0,24,1250,5,9,'gilt');
   stud('Porcelain toggle',0,34,1250,7,13,rocker);
  }else{
   b('Rocker frame',0,8.5,1250,w+6,2.5,h+6,bezel,1);
   b('Rocker recess',0,10,1250,w+2,1.5,h+2,'recess');
   b('Piano rocker',0,12,1250,w,6,h,rocker,1.8).rotateX(.048);
   b('Tactile index',0,14.2,1259-h/2,w*.34,1.3,1.8,bezel);
  }
  if(edition==='A'||edition==='E')for(const s of [-1,1]){
   stud('Countersunk screw',s*35,8.45,1250,3.1,1.6,bezel);
   b('Screw slot',s*35,9.4,1250,4,.65,.84,'ink').rotateZ(.33*s);
  }
 }
}
