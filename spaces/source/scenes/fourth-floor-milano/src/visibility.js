// Cull only static furniture. Keep walls, animated windows, portals, and the
// complete shadow map. A whole box must be hidden behind ONE full-height wall.
export function indoorVisibility(THREE,root,walls){
 const boxes=[],planes=[],hidden=[];
 const frustum=new THREE.Frustum(),clip=new THREE.Matrix4();
 root.updateMatrixWorld(true);
 for(const group of root.children){
  if(!/^(Bedroom|Bath|Kitchen|Dining|Entry|TeaRoom|Laundry|ExternalBasins|WestLounge|EastLounge)/.test(group.name))continue;
  group.traverse(o=>{
   if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh)return;
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
   const bounds=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld).expandByScalar(.003);
   boxes.push({o,bounds,mask:0});
  });
 }
 for(const key of ['interior','exterior','core','columns','tv']){
  for(const [x,z,u,v] of walls[key]){
   // Use a segment inside each solid wall. Never bridge a doorway or window.
   const along=u-x>v-z;
   const a=along?'z':'x',b=along?'x':'z';
   const mid=(along?z+v:x+u)/2000;
   const lo=(along?x:z)/1000+.015,hi=(along?u:v)/1000-.015;
   if(hi-lo>.25)planes.push({a,b,mid,lo,hi});
  }
 }
 function blocked(box,p){
  if(box.min.y<0||box.max.y>2.8||p.y<=0||p.y>=2.8)return false;
  for(const {a,b,mid,lo,hi} of planes){
   const d=mid-p[a];
   if(Math.abs(d)<.06||(d>0?box.min[a]<=mid:box.max[a]>=mid))continue;
   // Project all four horizontal corners onto the wall's centre line.
   const t=d/(box.min[a]-p[a]),s=d/(box.max[a]-p[a]);
   const l=box.min[b]-p[b],h=box.max[b]-p[b];
   if(p[b]+Math.min(l*t,l*s)>lo&&p[b]+Math.max(h*t,h*s)<hi)return true;
  }
  return false;
 }
 return {
  hide(eye){
   eye.updateMatrixWorld();
   frustum.setFromProjectionMatrix(clip.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse));
   for(const box of boxes){
    const {o,bounds}=box;
    if(!o.visible||!o.layers.test(eye.layers))continue;
    if(!frustum.intersectsBox(bounds)||blocked(bounds,eye.position)){
     // The sun's shadow camera sees layers 0 and 1. The eye only sees 0.
     // Setting visible=false would also remove the caster behind the wall.
     box.mask=o.layers.mask;
     hidden.push(box);
     o.layers.set(1);
    }
   }
  },
  restore(){for(const {o,mask} of hidden)o.layers.mask=mask;hidden.length=0}
 };
}
