// Plan coordinates and angles match the survey in the adjacent residential study.
import {wetRoomBarriers,wetRooms} from '../../fourth-floor-milano/model/bath-plan.mjs';
import {wetAreas,basins,stool} from './wet-rooms.mjs';
import {kitchen,utility} from './service-galley.mjs';

const diagonal=Math.atan2(33.51,65.03);
export const serviceBlocks=[
 ...wetRoomBarriers,...basins.map(v=>v.slice(0,5)),stool,
 [504.2,559.5,29,66],[501,601,22,17],[503,611,7,9],[551,626,89.2,29,diagonal],
 [606,533,32,40],[589,575.75,33.5,36.5],
 [463,562,30,54]
];
export const serviceCameras={
 kitchen:[[574,519,1.52],[529,574,1.06],16.4],
 sink:[[558,558,1.42],[547,629,1.05],22],
 supper:[[555,509,1.5],[514,563,1.08],16.2],
 bathroom:[[997,399,1.48],[1013,338,1.15],15.4],
 laundry:[[366,485,1.48],[457,558,1.06],18]
};
export const serviceLamps=[
 ['灶间灯','Cooktop',507,561,1.76,.48,1.64],
 ['备餐灯','Preparation',595,576,1.53,.22,1.45],
 ['洗衣台灯','Laundry',465,569,1.67,.19,1.18],
 ...basins.map(([x,z,w,d,a],i)=>{
    const u=w*.31,v=-d/2+3;
    return ['洗漱灯 '+(i+1),'Basin '+(i+1),x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a),1.63,.20,1.43];
 }),
 ...wetRooms.map(({back:[x,z,a]},i)=>['淋浴灯 '+(i+1),'Shower '+(i+1),x-16.5*Math.sin(a),z+16.5*Math.cos(a),2.12,.18,1.56])
];

export function service(api){
 const {box,cyl,ball,rod,mesh,THREE:T,P}=api;
 function frame(x,z,a=0){
   const c=Math.cos(a),s=Math.sin(a),p=(u,v,h)=>[x+u*c-v*s,z+u*s+v*c,h];
   const m=(n,g,k,u,v,h)=>mesh(n,g,k,...p(u,v,h),a);
   return {p,m,
    b:(n,u,v,h,w,d,t,k,r=0,roll=0)=>box(n,...p(u,v,h),w,d,t,k,r,a+roll),
    c:(n,u,v,h,r,t,k,top=r)=>cyl(n,...p(u,v,h),r,t,k,top),
    e:(n,u,v,h,w,d,t,k)=>ball(n,...p(u,v,h),w,d,t,k,a),
    r:(n,u,v,h,U,V,H,r,k)=>rod(n,p(u,v,h),p(U,V,H),r,k),
    turn:(n,u,v,h,profile,k)=>m(n,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r/P,y/P)),48),k,u,v,h),
    tube:(n,points,r,k)=>m(n,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(([u,v,h])=>new T.Vector3(u/P,h/P,v/P))),32,r/P,8),k,0,0,0)
   };
 }
 wetAreas(api,frame,wetRooms);
 kitchen(api,frame,diagonal);
 utility(api,frame);
}
