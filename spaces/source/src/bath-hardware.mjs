import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// A fitting is built in its fixture's local frame (+v faces the room).
// Batch the small machined parts by finish, preserving the parent bath group.
export function hardware({THREE:T,P,mesh},frame,label,draw){
 const at=frame.at||frame.p;
 const [x,z,y]=at(0,0,0),[endX,endZ]=at(1,0,0);
 const angle=Math.atan2(endZ-z,endX-x),groups=new Map();
 function add(k,geometry,u,v,h){
  geometry.clearGroups();
  geometry.translate(u,h,v);
  if(!groups.has(k))groups.set(k,[]);
  groups.get(k).push(geometry);
 }
 function plate(k,u,v,h,w,d,t){
  add(k,new T.BoxGeometry(w,t,d),u,v,h);
 }
 // Cylinders start at the mounting surface and project outwards.
 function face(k,u,v,h,r,d,tip=r,n=16){
  add(k,new T.CylinderGeometry(tip,r,d,n).rotateX(Math.PI/2),u,v+d/2,h);
 }
 function stem(k,u,v,h,r,d,tip=r,n=16){
  add(k,new T.CylinderGeometry(tip,r,d,n),u,v,h+d/2);
 }
 function dot(k,u,v,h,r,n=8){
  add(k,new T.CircleGeometry(r,n),u,v,h);
 }
 function ring(k,u,v,h,r,band,front=true){
  const g=new T.RingGeometry(r-band,r,28);
  if(!front)g.rotateX(Math.PI/2);
  add(k,g,u,v,h);
 }
 // Tapered silicone nipples with a dark outlet instead of solid discs.
 function jet(k,u,v,h,r=.145,d=.21){
  add(k,new T.CylinderGeometry(r,r*.71,d,7,1,true),u,v,h-d/2+.012);
  add('ink',new T.CircleGeometry(r*.72,7).rotateX(Math.PI/2),u,v,h-d/2-d/2+.012);
 }
 function rose(k,v,h,bands){
  for(const [radius,count] of bands){
   for(let i=0;i<count;i++){
    const a=(i+radius*.27)*Math.PI*2/count;
    jet(k,Math.sin(a)*radius,v+Math.cos(a)*radius,h);
   }
  }
 }
 function hand(k,u,v,h,r){
  face(k,u,v-.02,h,r,.14,r*.94,24);
  ring('oxide',u,v+.128,h,r*.87,.068);
  for(const [q,n] of [[.38,6],[.68,12]]){
   for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n;
    dot('ink',u+r*q*Math.sin(a),v+.132,h+r*q*Math.cos(a),.096,7);
   }
  }
  dot('oxide',u,v+.135,h,.22);
 }
 function screw(k,u,v,h,r){
  face(k,u,v-.02,h,r,.12,r*.85,10);
  plate('ink',u,v+.103,h,r*1.18,.018,r*.22);
 }
 function clamp(k,u,h,depth){
  plate('ink',u,0,h,2.34,depth+.11,2.09);
  plate(k,u,0,h,2.25,depth+.48,1.96);
  screw('steel',u,(depth+.48)/2,h,.28);
 }
 draw({plate,face,stem,dot,ring,jet,rose,hand,screw,clamp});
 for(const [finish,pieces] of groups){
  const g=mergeGeometries(pieces);
  g.scale(1/P,1/P,1/P);
  mesh(label,g,finish,x,z,y,angle);
 }
}
