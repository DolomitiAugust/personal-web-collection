import {wetRooms,wetRoomBarriers} from '../../fourth-floor-milano/model/bath-plan.mjs';
import {washrooms} from './service-water.mjs';
import {workrooms} from './service-kitchen.mjs';

// One local system per cabinet or fitted run: +v points towards the user.
const pi=Math.PI,slope=Math.atan2(33.51,65.03);
const vanity=[
 [74,221.4,67,22.4,0],[533.8,175,27,18,pi/2],[600.9,197,23,17.6,pi/2],
 [972.18,310.7,39.62,21.6,pi],[997,339,75,22.4,0]
];
export const serviceBlocks=[
 ...wetRoomBarriers,...vanity,
 [505,540,30.8,69],[504.4,583.9,29.9,18.8],[498,601,17,16],
 [551,626,89,28.8,slope],[606.8,540.8,30,70.8],
 [462,559,31,31],[470.5,584.46,23.4,19.56],
 [1078,361.5,14,14]
];
export const serviceCameras={
 kitchen:[[574,519,1.52],[535,575,1.05],16.1],
 sink:[[556,549,1.44],[546,625,.98],22.5],
 supper:[[536,585,1.51],[582,541,1.09],16.4],
 bathroom:[[1006,396,1.48],[1010,338,1.16],15.7],
 laundry:[[378,496,1.47],[460,566,1.04],17.5]
};
export const serviceLamps=[
 ['灶间灯','Hob light',600,541,1.74,.48,1.65],
 ['备餐灯','Prep light',505,584,1.56,.33,1.6],
 ['洗衣台灯','Laundry',474,584.46,1.56,.24,1.37],
 ...vanity.map(([x,z,w,d,a],i)=>['洗漱灯 '+(i+1),'Vanity '+(i+1),x+(d/2-3)*Math.sin(a),z-(d/2-3)*Math.cos(a),2,.35,1.79]),
 ...wetRooms.map(({back:[x,z,a]},i)=>['淋浴灯 '+(i+1),'Shower '+(i+1),x-18*Math.sin(a),z+18*Math.cos(a),2.46,.26,2.02])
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
  function curve(n,pts,t,k){
   return mesh(n,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([u,v,h])=>new T.Vector3(u/P,h/P,v/P))),24,t/P,8),k,...at(0,0,0),a);
  }
  function clay(n,u,v,h,points,k){
   return mesh(n,new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r/P,y/P)),32),k,...at(u,v,h),a);
  }
  // Lathe around the local front axis. Profiles are [radius, depth] so
  // adjacent seals, bevels and glass can share a precisely fitted edge.
  function face(n,u,v,h,points,k,segments=40){
   const g=new T.LatheGeometry(points.map(([r,q])=>new T.Vector2(r/P,q/P)),segments);
   g.rotateX(pi/2);
   return mesh(n,g,k,...at(u,v,h),a);
  }
  // Cut through the stone at each basin. Rounded wells are open at the top
  // with a continuous curved transition from the rim to the waste.
  function inset(w,d,h,centres,W,D,depth,k){
   const slab=new T.Shape(),m=w/2/P,n=d/2/P;
   slab.moveTo(-m,-n);slab.lineTo(-m,n);slab.lineTo(m,n);slab.lineTo(m,-n);slab.closePath();
   const ring=(path,X,Z,w,d,R)=>{
    const l=(X-w/2)/P,r=(X+w/2)/P,t=(-Z+d/2)/P,b=(-Z-d/2)/P,q=R/P;
    path.moveTo(l+q,b);path.lineTo(r-q,b);path.quadraticCurveTo(r,b,r,b+q);
    path.lineTo(r,t-q);path.quadraticCurveTo(r,t,r-q,t);path.lineTo(l+q,t);
    path.quadraticCurveTo(l,t,l,t-q);path.lineTo(l,b+q);path.quadraticCurveTo(l,b,l+q,b);
    return path;
   };
   for(const [X,Z] of centres){
    slab.holes.push(ring(new T.Path(),X,Z,W,D,2));
    const xyz=[],indices=[];let row=0;
    for(const [loss,drop] of [[-.18,1.61],[.2,depth-1.72],[.71,depth-.64],[1.63,depth-.19],[3.4,depth]]){
     const pts=ring(new T.Path(),X,Z,W-loss*2,D-loss*2,1.8-loss*.29).getPoints(5).slice(0,-1);
     const length=pts.length;
     pts.forEach((pt,i)=>{
      xyz.push(pt.x,-drop/P,-pt.y);
      const A=i+row*length,B=(i+1)%length+row*length;
      if(row)indices.push(A-length,B-length,B,B,A,A-length);
      if(row===4&&i>0&&i<length-1)indices.push(row*length,A,B);
     });
     row++;
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(indices);
    g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(xyz.length*2/3),2));
    g.computeVertexNormals();
    mesh('Undermounted well',g,k,...at(0,0,h),a);
    disc('Waste ferrule',X,Z,h-depth+.11,1.14,.22,'oxide');
    clay('Drain cap',X,Z,h-depth+.17,[[.72,0],[.91,.08],[.93,.22],[.76,.3],[0,.32]],k==='steel'?'steel':'brass');
   }
   const stone=new T.ExtrudeGeometry(slab,{depth:1.7/P,curveSegments:5,bevelEnabled:false});
   stone.clearGroups();stone.rotateX(-pi/2);
   // Follow the same rounded rectangle as the cutout. Sampling the
   // original curves keeps long horizontal edges straight at all widths.
   for(const [X,Z] of centres){
    const path=ring(new T.Path(),X,Z,W+.16,D+.16,2.08);
    const lip=new T.Curve();
    lip.getPoint=t=>{
     const p=path.getPoint(t);
     return new T.Vector3(p.x,0,-p.y);
    };
    mesh('Eased sink lip',new T.TubeGeometry(lip,84,.104/P,6,true),'marble',...at(0,0,h-.04),a);
   }
   b('Under-counter shadow',0,d/2-.88,h-1.87,w-.3,.79,.33,'bronze');
   mesh('Continuous honed deck',stone,'marble',...at(0,0,h-1.7),a);
  }
  function panel(X,V,H,w,t){
   // Recess the field with a fine inner bead and solid rails. Grain
   // follows the rails horizontally and the uprights vertically.
   b('Floating field',X,V,H,w-.14,.86,t-.16,'woodPanel',.09);
   for(const side of [-1,1]){
    b('Outer stile',X+side*(w/2-.72),V+.47,H,1.25,.34,t-.17,'woodPanel',.05);
    b('Inner bead',X+side*(w/2-1.48),V+.43,H,.2,.18,t-2.86,'woodDark');
    b('Rail bead',X,V+.43,H+side*(t/2-1.48),w-3.1,.18,.2,'woodDark');
    b('Tenoned rail',X,V+.47,H+side*(t/2-.72),w-2.8,.34,1.25,'wood',.05);
   }
  }
  return {b,r,c:disc,e,curve,clay,face,at,panel,inset};
 }
 workrooms(api,frame,slope);
 washrooms(api,frame,wetRooms,vanity);
}
