import {wetRooms,wetRoomBarriers} from '../../fourth-floor-milano/model/bath-plan.mjs';
import {galley} from './service-kitchen.mjs';
import {salons} from './service-water.mjs';

const pi=Math.PI,slope=Math.atan2(33.51,65.03);
// Wall runs use the dimensioned plumbing returns. Positive local v faces out.
const stands=[
 [74,221.4,66,22.4,0],[533.8,175,26.5,18,pi/2],[600.9,197,22.6,17.6,pi/2],
 [972.18,310.7,39,21.6,pi],[997,339,75,22.4,0]
];
export const serviceBlocks=[
 ...wetRoomBarriers,...stands,
 [505,549.25,31,88],[497.6,601,16,16],[551,626,89,30,slope],
 [606.8,540.8,30,70.8],[462,559,31,31],[470,584.5,23.6,19.6]
];
export const serviceCameras={
 kitchen:[[580,511,1.52],[534,574,1.08],16.6],
 supper:[[542,586,1.51],[582,533,1.13],16.5],
 sink:[[546,546,1.35],[549,626,.99],24],
 bathroom:[[1008,398,1.48],[1012,337,1.15],15.8],
 laundry:[[374,503,1.47],[457,563,1.04],17]
};
export const serviceLamps=[
 ['烟罩灯','Range hood',513,549,1.73,.43,1.86],
 ['烘焙台灯','Baking counter',603,557,1.53,.3,1.65],
 ['洗衣壁灯','Laundry sconce',473,584.5,1.59,.22,1.4],
 ...stands.map(([x,z,w,d,a],i)=>['洗漱灯 '+(i+1),'Vanity '+(i+1),x+(d/2-5)*Math.sin(a),z-(d/2-5)*Math.cos(a),2,.35,1.75]),
 ...wetRooms.map(({back:[x,z,a]},i)=>['淋浴灯 '+(i+1),'Shower '+(i+1),x-19*Math.sin(a),z+19*Math.cos(a),2.48,.28,2.03])
];

export function service(api){
 const {THREE:T,box,ball,rod,cyl,mesh,P}=api;
 function frame(x,z,a=0){
  const s=Math.sin(a),c=Math.cos(a);
  const at=(u,v,h)=>[x+c*u-s*v,z+s*u+c*v,h];
  const b=(n,u,v,h,w,d,t,k,r=0)=>box(n,...at(u,v,h),w,d,t,k,r,a);
  const r=(n,u,v,h,i,j,l,t,k)=>rod(n,at(u,v,h),at(i,j,l),t,k);
  const disc=(n,u,v,h,t,l,k,q=t)=>cyl(n,...at(u,v,h),t,l,k,q);
  const e=(n,u,v,h,w,d,t,k)=>ball(n,...at(u,v,h),w,d,t,k,a);
  function curve(n,pts,t,k,count=18){
   const path=new T.CatmullRomCurve3(pts.map(([u,v,h])=>new T.Vector3(u/P,h/P,v/P)));
   return mesh(n,new T.TubeGeometry(path,count,t/P,8),k,...at(0,0,0),a);
  }
  function lathe(n,u,v,h,points,k,segments=24,turn=false){
   const g=new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r/P,y/P)),segments);
   if(turn)g.rotateX(pi/2);
   return mesh(n,g,k,...at(u,v,h),a);
  }
  const front=(n,u,v,h,p,k,N=24)=>lathe(n,u,v,h,p,k,N,true);
  function panel(u,v,h,w,t,k='sage'){
   b('Panel field',u,v,h,w-.2,.93,t-.21,k,.09);
   for(const j of [-1,1]){
    b('Frame stile',u+j*(w/2-1.1),v+.52,h,1.92,.52,t-.21,k,.12);
    b('Frame rail',u,v+.52,h+j*(t/2-1.1),w-4.1,.52,1.98,k,.09);
    b('Ovolo',u+j*(w/2-2.28),v+.47,h,.49,.34,t-4.18,k,.14);
    b('Ovolo',u,v+.47,h+j*(t/2-2.28),w-4.84,.34,.49,k,.14);
   }
  }
  function knob(x,v,h){
   front('Turned escutcheon',x,v,h,[[1.07,0],[1.07,.11],[.94,.22],[.83,.22],[.69,.15],[.51,.27],[.39,.73],[.78,1],[.84,1.34],[.57,1.57],[0,1.66]],'brass',24);
   front('Button inset',x,v+1.55,h,[[.54,0],[.46,.12],[0,.18]],'porcelain',20);
  }
  function grip(u,v,h,w){
   for(const j of [-1,1]){
    r('Rail bracket',u+j*w/2,v,h,u+j*w/2,v+1.51,h,.33,'bronze');
    const end=u+j*w/2;
    front('Reeded pull rose',end,v-.08,h,[[.83,0],[.83,.13],[.74,.21],[.6,.21],[.59,.29],[.37,.41],[0,.41]],'gilt',16);
    r('Bronze sleeve',end-j*.41,v+1.51,h,end+j*.52,v+1.51,h,.45,'bronze');
    r('Rail end bead',end+j*.62,v+1.51,h,end+j*.84,v+1.51,h,.46,'gilt');
    e('Porcelain finial',end+j*.97,v+1.51,h,.5,.66,.66,'porcelain');
   }
   r('Gallery pull',u-w/2-.85,v+1.51,h,u+w/2+.85,v+1.51,h,.37,'brass');
  }
  function tap(u,v,h,k=1){
   const p=(x,y,t)=>[u+x*k,v+y*k,h+t*k];
   for(const s of [-1,1]){
    const x=5*s;
    disc('Valve base',...p(x,0,.27),1.24*k,.54*k,'brass');
    disc('Hot and cold',...p(x,0,2.7),.76*k,4.85*k,'brass');
    r('Crosshead',...p(x-1.64,0,5.2),...p(x+1.64,0,5.2),.28*k,'brass');
    r('Crosshead',...p(x,-1.64,5.2),...p(x,1.64,5.2),.28*k,'brass');
    for(const j of [-1,1]){
     e('Olive terminal',...p(x+1.66*j,0,5.2),.84*k,.67*k,.67*k,'brass');
     e('Olive terminal',...p(x,1.66*j,5.2),.67*k,.84*k,.67*k,'brass');
    }
    lathe('Valve escutcheon',...p(x,0,.41),[[1.22,0],[1.2,.22],[.92,.39],[.88,.57],[.7,.72]],'gilt',20);
    disc('Enamel dot',...p(x,0,5.652),.205*k,.033*k,s<0?'wine':'blue');
    disc('Porcelain insert',...p(x,0,5.48),.54*k,.3*k,'porcelain');
   }
   r('Bridge',...p(-5,0,2.9),...p(5,0,2.9),.41*k,'brass');
   curve('Gooseneck',[p(0,0,2.85),p(0,0,9.7),p(0,1.4,12.4),p(0,4,13.1),p(0,6.6,12.1),p(0,7.6,9.7)],.44*k,'gilt');
   disc('Stem ring',...p(0,0,4.29),.66*k,.68*k,'bronze');
   disc('Strainer collar',...p(0,7.6,9.35),.66*k,.9*k,'brass');
   disc('Strainer face',...p(0,7.6,8.84),.51*k,.16*k,'oxide');
  }
  return {b,r,c:disc,e,curve,lathe,front,at,panel,knob,grip,tap,a};
 }
 galley(api,frame,slope);
 salons(api,frame,wetRooms,stands);
}
