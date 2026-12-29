import {Box3,Ray,Triangle,Vector3} from './vendor/three.module.min.js';

function outside(a,b,c,min,max){
  return (a<min&&b<min&&c<min)||(a>max&&b>max&&c>max);
}

// The eye-to-wingtip distance is under 6.8 m. A 7 m ball encloses the
// entire aircraft through any roll or pitch, including a turn in place.
// Floating visitors use the same sweep with a smaller radius in km.
export function airframe(clearance,radius=.007){
  const r2=radius*radius;
  const box=new Box3(), ray=new Ray(), face=new Triangle(), point=new Vector3();
  const {a,b,c}=face;
  let end,length2,hit;

  function edge(u,v){
    // Restrict the ray to the current step. If its closest pair lies
    // beyond the step, the far end cap has already covered that case.
    return ray.distanceSqToSegment(u,v,point)<=r2&&point.distanceToSquared(ray.origin)<=length2;
  }
  function test(p,i,j,k){
    if(hit)return;
    // A leaf of the shared tree contains multiple faces. Cull each
    // separately before testing distances, especially over a dense city.
    const {min,max}=box;
    if(outside(p[i],p[j],p[k],min.x,max.x)||
       outside(p[i+1],p[j+1],p[k+1],min.y,max.y)||
       outside(p[i+2],p[j+2],p[k+2],min.z,max.z))return;
    a.fromArray(p,i);b.fromArray(p,j);c.fromArray(p,k);
    // A segment's closest approach to a triangle occurs at one of its
    // endpoints, at an edge, or where it crosses the face itself.
    hit=face.closestPointToPoint(ray.origin,point).distanceToSquared(ray.origin)<=r2;
    if(hit||!length2)return;
    hit=face.closestPointToPoint(end,point).distanceToSquared(end)<=r2||
      (ray.intersectTriangle(a,b,c,false,point)!==null&&point.distanceToSquared(ray.origin)<=length2)||
      edge(a,b)||edge(b,c)||edge(c,a);
  }
  // Vessel-space coordinates stay continuous across the zero-gravity axis.
  // Reuse the walking collision index and scan the whole swept capsule.
  return function blocked(from,to){
    hit=false;end=to;
    length2=from.distanceToSquared(to);
    ray.origin.copy(from);
    ray.direction.subVectors(to,from).normalize();
    const {min,max}=box.makeEmpty().expandByPoint(from).expandByPoint(to).expandByScalar(radius);
    clearance.each(min.x,min.y,min.z,max.x,max.y,max.z,test);
    return hit;
  };
}
