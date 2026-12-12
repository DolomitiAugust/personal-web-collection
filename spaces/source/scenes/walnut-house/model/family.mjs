// The chaise follows the angled facade. The lounge faces +X, local u runs north.
export function sectional(api,frame,soft){
 const a=-Math.PI/2,f=frame(297.5,374,a);
 // Two independently upholstered bases over a recessed walnut rail.
 for(const [u,w,v,d] of [[-47.7,50.5,16.25,80.5],[25.4,95.2,.35,48.7]]){
   for(const i of [-1,1])for(const j of [-1,1]){
    const x=u+i*(w/2-5.3),z=v+j*(d/2-5.45);
    f.c('Recessed foot',x,z,2.0,1.49,3.88,'woodDark',1.81);
    f.c('Antique brass ferrule',x,z,.58,1.55,.7,'brass',1.55);
   }
   f.b('Solid walnut plinth',u,v,4.28,w-.25,d-.63,2.68,'wood',1.06);
   f.b('Upholstered spring deck',u,v,8.64,w+.03,d+.22,7.15,'sofa',2.71);
 }
 f.b('Back frame',0,-19.82,21.35,143.4,8.21,25.9,'sofa',3.94);
 for(const k of [-1,1]){
   const end=k===1?46.9:50.8;
   f.b('Padded track arm',k*67.23,(end-46.9)/2,17.48,12.1,end,21.2,'sofa',4.67);
   soft(f,a,'Rolled arm pad',k*67.39,(end-46.9)/2,27.24,12.21,end-.92,5.78,'sofa',2.61,0,0,0,.53);
 }
 // Low, deep cushions and loose feather backs with separate piped edges.
 for(const k of [-1,0,1]){
   const chaise=k===-1;
   soft(f,a,chaise?'Full length chaise':'Deep seat',k*41.36,chaise?21:5.28,15.92,
     41.1,chaise?71.72:40.24,8.34,'sofa',3.51,chaise?.004:.015,0,0,.86);
   soft(f,a,'Down-filled back',k*41.3,-10.68,28.9,40.95,12.3,21.73,'sofa',4.89,
     -.203+.016*k,-.013*k,-.005,.97);
 }
 soft(f,a,'Fern pillow',-47.5,1.05,29.84,21.87,8.32,21,'pine',3.37,-.32,-.185,-.22,1.63);
 soft(f,a,'Natural flax pillow',-33.4,4.54,26.22,19.61,7.76,14.1,'linen',3.08,-.365,.055,.16,1.35);
 soft(f,a,'Oatmeal pillow',46.87,.84,29.04,21,8.19,20.56,'taupe',3.64,-.298,.154,.27,1.56);
 soft(f,a,'Sage lumbar',33.81,6.8,26.14,23.37,8.14,14.32,'sage',3.12,-.27,.045,.215,1.26);
}

// Offset each profile along the outward normal of the curved walnut perimeter.
export function coffeeBase(api,f,turn){
 const {THREE:T,P,mesh}=api;
 const edge=new T.CatmullRomCurve3([[14.4,-1],[17.26,13.9],[10.7,25.4],[-4.47,31.75],[-13.2,30.8],
  [-18.8,22.25],[-17.68,11.93],[-15.52,2.83],[-19.96,-12.4],[-17.2,-22.3],[-9.14,-28.18],
  [2.57,-28.54],[14.44,-23.69],[18.7,-15.62]].map(([u,v])=>new T.Vector3(u,0,v)),true);
 const rings=[[-2.7,17.0],[-1.8,17.19],[-.66,17.77],[-.18,18.12],[0,18.55],[0,18.9],[-.07,19.24],[-.25,19.49],[-.5,19.64],[-.88,19.70]];
 const verts=[],uv=[],triangles=[],n=120;
 for(const [e,h] of rings)for(let k=0;k<n;k++){
   const t=k/n,point=edge.getPoint(t),dir=edge.getTangent(t);
   const x=point.x+e*dir.z,z=point.z-e*dir.x;
   verts.push(x/P,h/P,z/P);uv.push(.3+z/66,.22+x/66+(h-19.7)*.002);
 }
 const first=rings.length*n;
 verts.push(0,17/P,0,0,19.7/P,0);uv.push(.3,.22,.3,.22);
 for(let i=0;i<n;i++){
   const j=(i+1)%n,k=first-n;
   triangles.push(first,i,j, first+1,k+j,k+i);
   for(let t=0;t<rings.length-1;t++){
    const l=t*n+i,r=t*n+j;
    triangles.push(l,l+n,r, l+n,r+n,r);
   }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(triangles);g.computeVertexNormals();
 mesh('Freeform black walnut slab',g,'woodTop',...f.p(0,0,0),turn);
 // Three tapered legs set into a triangular apron with short brass ferrules.
 const legs=[[-9,-21,-6.6,-15.3],[12.42,1.32,8.94,1],[-9,23.6,-5.8,17]];
 for(const [i,[x,z,u,v]] of legs.entries()){
   const [, ,a,b]=legs[(i+1)%3];
   f.b('Solid apron',(u+a)/2,(v+b)/2,15.34,Math.hypot(a-u,b-v),1.93,3.62,'woodDark',.84,Math.atan2(b-v,a-u));
   const d=(h)=>[x+(h-.78)*(u-x)/16.22,z+(h-.78)*(v-z)/16.22,h];
   const [mx,mz]=d(9.74),dx=u-x,dz=v-z;
   const o=f.c('Sculpted walnut leg',mx,mz,9.74,1.03,Math.hypot(dx,dz,16.22)*.929,'wood',2.54);
   o.quaternion.multiply(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(dx,16.22,dz).normalize()));
   f.r('Brass ferrule',...d(.94),...d(2.58),1.12,'brass');
 }
}
export function mediaWall(api,frame){
 const f=frame(475.1,396,Math.PI/2);
 f.b('Flush mount',0,-1.29,57,35,1.07,16.81,'ink',.25);
 f.b('Display housing',0,.14,57,81.18,1.82,46.92,'black',.66);
 f.b('Flat screen',0,1.11,57.3,80.31,.22,45.39,'screen',.093);
 f.b('Brushed aluminium chin',0,1.26,34.1,80.42,.16,.43,'aluminium');
 f.b('Indicator',0,1.39,34.1,1.1,.08,.12,'light');
 for(const i of [-1,1])for(const j of [5,17]){
    f.c('Recessed console leg',i*47,j,3.69,1.06,7.12,'woodDark',1.52);
    f.c('Small brass shoe',i*47,j,.74,1.083,1.18,'brass');
 }
 f.b('Low stereo cabinet',0,10.36,14.62,106.5,19.5,16.68,'woodDark',.74);
 f.b('Hand finished top',0,10.75,23.44,107.36,20.72,1.43,'wood',.66);
 f.b('Equipment recess',0,20.14,14.64,104.3,.65,14.65,'recess',.19);
 for(const s of [-1,1]){
   f.b('Sliding tambour',s*34.86,20.71,14.6,34.13,.89,14.41,'wood',.18);
   for(let i=0;i<25;i++)f.b('Half-round walnut bead',s*(18.51+i*1.358),21.18,14.6,1.04,.59,14.3,'wood',.29);
   f.r('Brass finger rail',s*20.53,21.66,11.55,s*20.53,21.66,17.63,.234,'brass');
 }
 f.b('Media drawer',0,20.72,10.74,34.61,1.04,6.53,'wood',.28);
 f.b('Stream receiver',0,20.9,17.61,21.08,1,3.48,'black',.4);
 f.b('Status LED',7.81,21.42,17.5,.47,.1,.15,'readout');
 f.b('Soundbar fabric',0,12.49,26.28,49.3,5.53,3.89,'ink',1.85);
 f.b('Soundbar badge',0,15.275,26.2,1.9,.08,.36,'aluminium');
 for(let j=0;j<3;j++)f.b('Film annual',-39,10,24.93+j*1.52,13.2,9,1.48,['pine','cream','teal'][j],.19,.08*j);
 f.e('Stoneware',45.9,10,28.35,7.16,7.16,8.48,'ceramic');f.c('Vase neck',45.9,10,32.84,1.44,2.74,'ceramic');
}
