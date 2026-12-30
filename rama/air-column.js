// A thin aerosol layer against the curved ground. Integrate density
// along the visible chord instead of sampling it at the observer.
// Coordinates and the two returned land/water path lengths are in km.
export const airColumn=`
float columnMean(vec2 p,vec2 q,float radius){
  // Density grows linearly in r² over the outer 460 m. In a segment
  // wholly inside the vessel, only the lower clamp needs a crossing.
  float inner=radius-.46;
  float lo=inner*inner;
  float start=dot(p,p)-lo,finish=dot(q,q)-lo;
  if(max(start,finish)<=0.)return 0.;
  vec2 d=q-p;
  float a=dot(d,d),b=dot(p,d);
  float integral=.5*(start+finish)-a/6.;
  float disc=b*b-a*start;
  if(a<=1.e-7&&min(start,finish)<0.){
    // Nearly parallel to the axis, the positive part is a triangle.
    float peak=max(start,finish);
    integral=.5*peak*peak/abs(start-finish);
  }else if(disc>0.&&a>1.e-7){
    // Remove the clear bore. Both ends can remain in the layer.
    // For a quadratic over a span t the trapezoid overestimates the
    // integral by a*t³/6. Its value at either crossing is zero.
    float root=sqrt(disc);
    float left=clamp((-b-root)/a,0.,1.);
    float right=clamp((-b+root)/a,0.,1.);
    if(right>left){
      float tail=1.-right;
      integral=left*(.5*start-a*left*left/6.)+tail*(.5*finish-a*tail*tail/6.);
    }
  }
  return clamp(integral/(radius*radius-lo),0.,1.);
}
vec2 lowColumn(vec3 origin,vec3 ray){
  vec3 end=origin+ray;
  // Orient the chord from north to south, split it at the two cliffs.
  if(ray.x<0.){end=origin;origin+=ray;ray=-ray;}
  float km=length(ray);
  vec2 cuts=clamp((vec2(-coast,coast)-origin.x)/max(ray.x,1.e-7),0.,1.);
  if(ray.x<1.e-7)cuts=vec2(origin.x< -coast?1.:0.,origin.x<=coast?1.:0.);
  vec2 p=origin.yz,q=end.yz;
  vec2 a=p+ray.yz*cuts.x,b=p+ray.yz*cuts.y;
  float land=0.,sea=0.;
  if(cuts.x>0.)land=cuts.x*columnMean(p,a,decks.x);
  if(cuts.y<1.)land+=(1.-cuts.y)*columnMean(b,q,decks.z);
  if(cuts.y>cuts.x)sea=(cuts.y-cuts.x)*columnMean(a,b,decks.y);
  return vec2(land,sea)*km;
}`;
