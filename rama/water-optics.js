// Short underwater paths through green, particle-rich water. Everything
// here is in metres. Hull dimensions match raft.js, and the stair coordinate
// uses the original 8 km chart, not distance around the water at 8.05 km.
export const waterOptics=`
  uniform mat3 intoDrums;
  uniform vec3 drumOrigin;
  uniform bool atSteps;
  uniform float swellTime,swellPower;

  vec3 immersion(vec3 body,vec3 surface,float path){
    // Beer-Lambert attenuation. Red disappears first. The longer path of
    // the incoming light is folded into the effective extinction lengths.
    return mix(body,surface,exp(-max(0.,path)*vec3(3.72,1.51,2.21)));
  }
  float enterBox(vec2 p,vec2 ray,vec2 extent){
    vec2 safe=mix(vec2(.000001),ray,greaterThan(abs(ray),vec2(.000001)));
    vec2 a=(-extent-p)/safe,b=(extent-p)/safe;
    vec2 lo=min(a,b),hi=max(a,b);
    float t=max(0.,max(lo.x,lo.y));
    return t<=min(hi.x,hi.y)?t:1000.;
  }

  // Intersect the two rows of cylindrical floats, keeping the individual
  // barrel ends, orange hoops and outboard attached as the hull tilts.
  vec3 drums(vec3 light,vec3 p,vec3 ray,bool below){
    float t=enterBox(p.xz+vec2(1.637,0.),ray.xz,vec2(.146,.12));
    if(abs(p.y+t*ray.y-.30)>.46)t=1000.;
    vec3 paint=vec3(.014,.035,.04);
    float aa=max(.00001,dot(ray.yz,ray.yz));
    for(int i=0;i<2;i++){
      vec2 q=p.yz-vec2(.117,i==0?-.561:.561);
      float b=dot(q,ray.yz);
      float disc=b*b-aa*(dot(q,q)-.305*.305);
      if(disc<0.)continue;
      float r=sqrt(disc),d=max(0.,(-b-r)/aa);
      float x=p.x+ray.x*d;
      float section=.942*clamp(floor(x/.942+.5),-1.,1.);
      float axial=abs(x-section);
      if(axial>.451){
        // Ray meets a flat end instead of the curved side.
        float end=section+sign(x-section)*.451;
        if((x-end)*ray.x>=0.)continue;
        d+=(end-x)/ray.x;
        if(d>(r-b)/aa)continue;
        axial=.451;
      }
      if(d>=t)continue;
      t=d;
      float band=1.-smoothstep(.012,.024,abs(axial-.256));
      float metal=smoothstep(.405,.428,axial);
      paint=mix(vec3(.59,.53,.406),vec3(.92,.162,.019),band);
      paint=mix(paint,vec3(.085,.113,.11),metal);
      paint*=.79+.61*(q.x+t*ray.y);
    }
    if(t>8.)return light;
    return below?immersion(light,paint*.72,t):mix(paint,light,smoothstep(2.,8.,t));
  }

  // Refraction at vertical banks, the projecting pier and the twelve
  // submerged treads. Only search for treads close to the lower landing.
  vec3 submerged(vec3 body,vec2 p,vec3 ray,float h,float bank,vec2 outwardNormal){
    float path=1000.;
    vec3 finish=vec3(.021,.041,.034);
    if(abs(p.x)>4996.&&ray.x*p.x>0.)path=(5000.-abs(p.x))/abs(ray.x);
    float exitSpeed=-dot(outwardNormal,ray.xy);
    if(bank<4.&&exitSpeed>.0001)path=min(path,bank/exitSpeed);
    vec2 stair=vec2(p.x+5000.,-p.y-81.28);
    if(stair.x<5.&&abs(stair.y-1.9)<5.){
      float down=max(.01,-ray.z);
      for(int i=0;i<12;i++){
        float d=(h+.2*float(i))/down;
        if(d<0.||d>path)continue;
        vec2 hit=stair+vec2(ray.x,-ray.y)*d;
        float u=hit.y-.32*float(i);
        if(hit.x<0.||hit.x>1.6||u<0.||u>.32)continue;
        path=d;
        float lip=1.-smoothstep(.006,.032,abs(u-.304));
        finish=mix(vec3(.115,.117,.099),vec3(.39,.329,.218),lip);
      }
    }
    if(abs(p.x+1506.)<12.&&abs(p.y)<16.){
      float d=enterBox(p+vec2(1506.,0.),ray.xy,vec2(6.5,11.5));
      if(h+ray.z*d>=-2.)path=min(path,d);
    }
    return immersion(body,finish,path);
  }
`;
