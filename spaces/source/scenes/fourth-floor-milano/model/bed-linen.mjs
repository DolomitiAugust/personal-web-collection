// Work on the filled face of each pillow only. Keep the seam and the
// underside in place so the separate cord follows the original contour.
export function shapePillow(mesh,P,phase,depth,flat=false){
 const g=mesh.geometry, p=g.attributes.position;
 g.computeBoundingBox();
 const {min,max}=g.boundingBox, axis=flat?'z':'y', front=flat?'y':'z';
 const {exp,sin,abs}=Math;
 for(let i=0;i<p.count;i++){
  const h=flat?p.getY(i):p.getZ(i);
  if(h<=0)continue;
  const x=(2*p.getX(i)-max.x-min.x)/(max.x-min.x);
  const y=(2*(flat?p.getZ(i):p.getY(i))-max[axis]-min[axis])/(max[axis]-min[axis]);
  const squeeze=(a,b)=>exp(-3.6*(1-abs(a))) * (.5+.5*sin(10*b+4*a+phase))**4;
  const hollow=exp(-6*(x-.11*sin(phase))**2-4*(y+.13)**2);
  const pull=squeeze(x,y)+squeeze(y,-x);
  const weight=Math.max(0,(h/max[front]-.19)/.81);
  const delta=depth*(.95*hollow+2.05*pull-.23*sin(x*7+phase+y*2))*weight/P;
  if(flat)p.setY(i,h-delta);else p.setZ(i,h-delta);
 }
 g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
}
