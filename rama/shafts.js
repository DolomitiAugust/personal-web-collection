// Integrate the visible chord of each searchlight in the air, clipped
// by the first opaque surface. The two beams fixed to Alpha converge on
// kilometre-scale ellipses in the ice. All coordinates in km.
export const shafts=`
uniform vec3 lampOrigin[2],lampAim[2];
vec3 surveyBeams(vec3 origin,vec3 ray,float depth){
  float light=0.;
  for(int i=0;i<2;i++){
    vec3 span=lampAim[i]-lampOrigin[i];
    vec3 axis=normalize(span),offset=origin-lampOrigin[i];
    float along=dot(offset,axis),cosine=dot(ray,axis);
    float lo=0.,hi=depth;
    if(abs(cosine)>.00001){
      float a=-along/cosine,b=(length(span)-along)/cosine;
      lo=max(lo,min(a,b));hi=min(hi,max(a,b));
    }
    if(lo>=hi)continue;
    vec3 delta=ray-cosine*axis,lateral=offset-along*axis;
    float d2=max(dot(delta,delta),.0000001);
    float t=clamp(-dot(delta,lateral)/d2,lo,hi);
    float x=along+t*cosine;
    if(x<0.||x>length(span))continue;
    float width=.00031+(i==0?.0187:.0221)*x;
    float r=length(lateral+t*delta)/width;
    if(r>1.5)continue;
    float core=1.-smoothstep(.55,1.,r);
    float halfChord=width*inversesqrt(d2);
    float segment=min(t+halfChord,hi)-max(t-halfChord,lo);
    float density=segment/(width+.0007);
    float depthFade=exp(-t*.033)/(1.+.13*x);
    light+=(.58*core+.42*exp(-2.6*r*r))*depthFade*min(4.,density);
  }
  return light*vec3(.138,.089,.041);
}
`;
