import {softGoods} from '../../fourth-floor-milano/model/upholstery.mjs';
import {tableware} from '../../fourth-floor-milano/model/objects.mjs';
const {PI,sin,cos}=Math;
export function workshop(api){
 const {box,cyl,rod,ball,mesh,THREE:T,P}=api;
 const {wheel}=tableware(api),{soft}=softGoods(api);
 function frame(x,z,a=0){
   const p=(u,v,h)=>[x+cos(a)*u-sin(a)*v,z+sin(a)*u+cos(a)*v,h];
   return {p,a,
    b:(n,u,v,h,w,d,t,m,r=0,y=0)=>box(n,...p(u,v,h),w,d,t,m,r,a+y),
    c:(n,u,v,h,r,t,m,r2=r)=>cyl(n,...p(u,v,h),r,t,m,r2),
    r:(n,u,v,h,j,k,l,r,m)=>rod(n,p(u,v,h),p(j,k,l),r,m),
    s:(...args)=>soft({p},a,...args),
    q:(n,u,v,h,m,path,scale=1)=>wheel(n,...p(u,v,h),m,path,scale)
   };
 }
 function lantern(x,z,h,R,H,pendant=true){
  const f=frame(x,z);
  const radius=t=>R*(.21+.79*Math.pow(Math.max(0,Math.sin(t*PI)),.61))*(1.12-t*.24);
  const path=[];
  for(let i=0;i<=84;i++){
   const t=i/84;
   path.push([radius(t)+.075*Math.sin(i*PI/2),H*(t-.5)]);
  }
  const shade=f.q('Washi shade',0,0,h,'light',path);
  shade.material.side=T.DoubleSide;
  for(let i=1;i<21;i++){
   const t=i/21;
   mesh('Split bamboo rib',new T.TorusGeometry((radius(t)+.067)/P,.063/P,5,44),'woodPanel',x,z,h+H*(t-.5)).rotation.x=PI/2;
  }
  for(const s of [-1,1])f.c('Bound shade rim',0,0,h+s*H/2,R*.22,.42,'sumi');
  if(pendant){
   f.r('Braided flex',0,0,h+H/2,0,0,136.2,.117,'sumi');
   f.c('Ceiling rose',0,0,136,2.95,.84,'sumi');
  }else{
   for(const s of [-1,1])f.r('Lantern foot',s*R*.57,0,0,0,0,h-H/2,.32,'woodDark');
   f.r('Lantern tripod',0,-R*.61,0,0,0,h-H/2,.32,'woodDark');
  }
 }
 // Hand-planed slab. Width varies along both long edges. The broad faces
 // retain longitudinal UVs while the waney section catches the window light.
 function slab(f,w,d,h,t,key){
  const geometry=new T.BoxGeometry(w/P,t/P,d/P,72,2,10);
  const {position:p,uv}=geometry.attributes;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i)*P,y=p.getY(i)*P,z=p.getZ(i)*P;
   const skew=(.54*sin(.21*x)+.71*cos(.117*x)+.27*sin(.53*x+.6))*z*2/d+.34*sin(x*.123);
   const bevel=(Math.abs(y)>.02?.15:0);
   p.setXYZ(i,(x-Math.sign(x)*bevel*Math.pow(Math.abs(x)*2/w,18))/P,y/P,(z+skew-bevel*z*2/d)/P);
   uv.setXY(i,(x+.3*y)/79,(z+.75*y)/79);
  }
  geometry.clearGroups();geometry.computeVertexNormals();
  mesh('Planed slab with live edges',geometry,key,...f.p(0,0,h-t/2),f.a);
 }
 function vessel(f,u,v,h,r,m){
  f.q('Thrown rice bowl',u,v,h,m,[[0,0],[.44,0],[.46,.08],[.68,.14],[.88,.36],[1,.74],[1.005,.89],[.94,.91],[.88,.68],[.73,.36],[.36,.19],[0,.16]],r);
 }
 function spray(f,u,v,h,k=1){
  f.q('Wood-fired vase',u,v,h,'river',[[0,0],[3.05,0],[4.1,1.35],[4.47,5.46],[4.13,9.2],[3.7,10.8],[1.85,12.75],[1.69,14.26],[1.37,14.23],[1.41,12.8],[0,9]],k);
  for(const [dir,rise] of [[-1,22],[.25,17],[.56,14]]){
   const p=(u1,v1,h1)=>f.p(u+u1*k,v+v1*k,h+h1*k);
   let prev=p(0,0,11);
   for(let j=0;j<6;j++){
    const off=j*j*.74*dir,high=14+rise*j/5,depth=sin(j*2+dir);
    const tip=p(off,depth,high);
    rod('Bare winter branch',prev,tip,(.22-j*.023)*k,'woodDark');prev=tip;
    if(j<2)continue;
    for(const s of [-1,1]){
     const sprig=p(off+4*s,depth+s*2,high+4);
     rod('Twig',tip,sprig,.087*k,'woodDark');
     for(const t of [-1,1]){
      const leaf=ball('Olive leaf',...p(off+4.7*s+t*.75,depth+s*2+t,high+4.6),2.66*k,1.14*k,.29*k,j%2?'olive':'leaf',t+f.a);
      leaf.rotateZ(.55*t);
     }
    }
   }
  }
 }
 return {frame,lantern,slab,spray,vessel};
}
