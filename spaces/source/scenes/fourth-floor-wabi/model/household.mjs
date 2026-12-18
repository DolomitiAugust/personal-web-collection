// Small objects sit in the local coordinate system of each piece of furniture.
import {workshop} from './woodwork.mjs';
const {cos,sin,PI}=Math;

function cord(api,f,name,points,r,m,steps=12) {
 const {THREE:T,P,mesh}=api;
 const path=points.map(([u,v,h])=>new T.Vector3(u/P,h/P,v/P));
 const curve=new T.CatmullRomCurve3(path);
 return mesh(name,new T.TubeGeometry(curve,steps,r/P,6),m,...f.p(0,0,0),f.a);
}

export function atDoor(api,f){
 const {ball}=api;
 // Linen house shoes fit on the lower shelf. The vamps are arched over
 // the sole with a dark inner lining and an exposed piped front edge.
 for(const [start,tone] of [[-17,'olive'],[14,'blue']]){
  for(const s of [-1,1]){
   const u=start+s*3.56;
   f.b('Cork sole',u,1,5.39,5.86,13.15,.92,'straw',.44);
   f.b('Felt insole',u,1,5.91,5.61,12.98,.47,'oat',.21);
   ball('Woven slipper',...f.p(u,-1.08,6.07),5.94,8.85,5.13,tone,f.a);
   f.b('Slipper heel',u,6.85,6.16,4.92,.93,.54,tone,.2);
   ball('Open vamp',...f.p(u,1.59,6.13),4.89,3.95,3.57,'woodDark',f.a);
   cord(api,f,'Bound upper',[[u-2.68,1.69,6],[u-1.93,1.76,7.67],[u,1.79,8.15],[u+1.93,1.76,7.67],[u+2.68,1.69,6]],.14,'cream');
  }
 }
 // Indigo market bag suspended from the far peg, with sewn handles.
 const x=28;
 f.s('Washed canvas tote',x,-4.87,61,17.1,4.34,18.32,'blue',1.9,0,0,0,.19);
 for(const z of [-5.95,-3.37]){
  cord(api,f,'Loop handle',[[x-5.44,z,68.9],[x-4.5,z,75.8],[x-1.15,-5.48,83.16],[x+.66,-5.31,83.12],[x+4.57,z,75.23],[x+5.17,z,68.57]],.49,'fabric',24);
 }
 for(const u of [x-5.45,x+5.24])f.b('Reinforced seam',u,-2.44,62.67,.93,.58,14.33,'fabric',.075);
 f.b('Outer pocket',x,-2.18,59.03,9.89,.79,9.44,'slate',.18);
 f.b('Woven tag',x+3.4,-1.725,62.64,1.65,.17,.74,'paper');
 for(let i=0;i<9;i++)f.b('Sashiko stitch',x-4+i,-1.73,55.25,.55,.12,.11,'oat');
 // A ring and two keys lie inside the tray.
 const {THREE:T,mesh,P}=api;
 mesh('Keyring',new T.TorusGeometry(1.04/P,.087/P,6,22),'brass',...f.p(-21,1,23.05)).rotateX(PI/2);
 for(const a of [.27,1.53])f.b('Brass key',-21+1.56*cos(a),1+1.56*sin(a),23.18,2.63,.53,.19,'brass',.05,a);
}

// Shallow bamboo sieves on the dining wall. Alternating strips cross over
// under the bound outer rim. The central wall remains clear of cabinetry.
export function baskets(api){
 const {mesh,THREE:T,P}=api;
 const {frame}=workshop(api);
 const face=frame(483.31,391,-PI/2);
 for(const [u,h,R,tone] of [[-20,77,12.9,'straw'],[5.4,84.5,8.92,'woodPanel'],[1.1,65.8,6.77,'caramel']]){
  const at=(x,y,d)=>face.p(u+x,d,h+y);
  const rim=(r,d,thick,m)=>mesh('Bound split cane',new T.TorusGeometry(r/P,thick/P,6,56),m,...at(0,0,d),face.a);
  // Recessed back, raised lip and dark inner binding.
  face.q('Woven tray',u,.18,h,tone,[[0,0],[.71,.005],[.92,.058],[1,.166],[.96,.196],[.87,.095],[.68,.045],[0,.038]],R).rotation.z=-PI/2;
  rim(R*.996,.18+R*.169,.5,'woodPanel');
  rim(R*.918,.18+R*.129,.21,'woodDark');
  rim(R*.836,.18+R*.087,.26,'woodLight');
  for(let k=0;k<2;k++)for(let i=-8;i<=8;i++){
   const v=i*R*.09,l=R*Math.sqrt(.72-(i*.09)**2);
   const p=(t,j)=>[u+(k?v:t),.18+R*(.052+.058*(v*v+t*t)/(R*R))+.063*cos((j+i+k)*PI),h+(k?t:v)];
   cord(api,face,'Cane lattice',Array.from({length:7},(_,j)=>p((j-3)*l/3,j)),.104,k?'woodLight':'woodPanel',8);
  }
  for(let i=0;i<18;i++){
   const a=i*PI/9,du=R*cos(a),dh=R*sin(a);
   face.r('Rim binding',u+du*.925,R*.2+.16,h+dh*.925,u+du*1.025,R*.2+.16,h+dh*1.025,.155,'oat');
  }
 }
}

export function loungeTextiles(api,f,table){
 const {THREE:T,P,mesh,ball}=api;
 // Continuous over-arm throw. Cross section follows cushion, ledge, then gravity.
 const profile=[[32,19.32],[37,19.5],[41,19.62],[44,21.13],[46.8,24.11],[48.8,24.28],
  [52.6,24.32],[54.6,24.04],[54.94,21.9],[55.17,18],[56,13.21],[57,12.5],[57.72,10.22],[57.92,7.62],[58.11,4.6]];
 const fabric=(j,v)=>{
  const [u,h]=profile[j],fold=.255*sin(v*1.43+j*.23)+.105*sin(v*2.6+.58);
  const mix=Math.min(1,Math.max(0,(j-6)/3));
  return [u+mix*fold,v+2.25+.51*sin(.43*j+v*.3),h+(1-mix)*fold+(j===14?.58*sin(v*.8):0)];
 };
 const segments=32,width=14.1;
 const pos=[],ix=[],uv=[];
 for(let i=0;i<=segments;i++){
  for(let j=0;j<profile.length;j++){
   const [u,v,h]=fabric(j,.94+width*i/segments);
   pos.push(u/P,h/P,v/P);uv.push(j*.093,i/segments);
   const a=i*profile.length+j;
   if(i*j)ix.push(a-profile.length-1,a-1,a,a-profile.length-1,a,a-profile.length);
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(ix);g.computeVertexNormals();
 const m=api.mat('slate').clone();m.side=T.DoubleSide;
 mesh('Wool throw',g,m,...f.p(0,0,0),f.a);
 for(const j of [11,12,13]){
  const points=Array.from({length:26},(_,i)=>{const [u,v,h]=fabric(j,.94+width*i/25);return [u+.08,v,h]});
  cord(api,f,'Woven tumbling stripe',points,j===12?.19:.083,'oat',28);
 }
 for(let i=0;i<=26;i++){
  const [u,v,h]=fabric(14,.94+width*i/26);
  f.r('Wool tassel',u,v,h,u+.18*sin(i),v+.29*cos(i*7),h-1.26-.39*cos(i),.107,'oat');
 }
 // Indigo thread, four exposed sewing stations, and a maple bookmark.
 for(let i=0;i<4;i++){
  const v=-3.83+i*2.48;
  table.b('Stitch',8.73+.16*v,v+1.87,18.205,1.95,.13,.09,'blue',0,-.16);
 }
 table.b('Book spine cord',9.28,1.74,18.24,.15,8.35,.098,'blue',0,-.16);
 table.b('Ribbon end',17.2,6.67,17.6,1.19,4.72,.09,'clay',0,-.16);
 for(const [u,v,a] of [[-13,1,.77],[-8,-1,-.42]]){
  const l=ball('Citrus leaf',...table.p(u+1.07,v+.2,22.6),2.5,1.1,.22,'olive',a+table.a);
  l.rotateZ(-.18);
 }
 table.c('Tea coaster',-1,8,16.29,3.15,.32,'woodDark');
 table.q('Yunomi',-1,8,16.46,'celadon',[[0,0],[1.29,0],[1.29,.29],[1.89,.54],[2.2,3.43],[2.11,4.13],[1.9,4.13],[1.71,1],[0,.65]]);
 table.c('Steeped tea',-1,8,19.83,1.916,.09,'broth');
}
