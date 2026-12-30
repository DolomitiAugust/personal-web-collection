// Resolution, ch. 22. Centres are in Rama's kilometre coordinates.
// Store the wake in a moving tangent plane in metres. This keeps foam
// attached to the two rows of drums even as we cross the angular seam.
import {Vector4,DataTexture,RepeatWrapping,LinearFilter,LinearMipmapLinearFilter} from './vendor/three.module.min.js';

const radius=8.05;
const ages=[.45,1.25,2.6,4.4,6.5,9];
const origin=new Vector4(0,0,0,-1),course=new Vector4();
const path=ages.map(()=>new Vector4());
export const wakeUniforms={
  whiteWater:{value:null},raftCentre:{value:origin},raftHeading:{value:course},raftTrail:{value:path}
};

// Independent eddies. The same 64 KiB tile supplies the broad swirls,
// lace and millimetre-scale scatter. No new asset or network request.
function eddies(){
  let seed=2223;
  const bits=Uint8Array.from({length:128*128*4},()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed>>>24;
  });
  const map=new DataTexture(bits,128,128);
  map.wrapS=map.wrapT=RepeatWrapping;
  map.magFilter=LinearFilter;
  map.minFilter=LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  return map;
}

// Reconstruct nine seconds of water from route history rather than the
// render loop. Pause, rewind and a direct arrival at the dock agree.
export function updateVoyage(p){
  if(!p){
    origin.w=-1;
    return;
  }
  wakeUniforms.whiteWater.value??=eddies();
  const {x,a,yaw,speed,t}=p,c=Math.cos(yaw),s=Math.sin(yaw);
  origin.set(x,radius*Math.cos(a),radius*Math.sin(a),speed);
  course.set(c,s,t,0);
  let lastX=0,lastY=0,age=0,run=0,cut=false;
  for(let i=0;i<ages.length;i++){
    const ago=ages[i],dt=ago-age;
    let u=-speed*ago,v=0;
    if(p.trail&&!cut){
      const q=p.trail(ago);
      const dx=(q.x-x)*1000,dy=1000*radius*Math.sin(a-q.a);
      u=dx*c+dy*s;
      v=dy*c-dx*s;
      // A new trip can begin at a different berth. Never connect two
      // unrelated waterlines with a diagonal streak across the sea.
      cut=Math.cos(a-q.a)<0||Math.hypot(u-lastX,v-lastY)>dt*4.8+.1;
    }
    if(cut){u=lastX;v=lastY;}
    const distance=Math.hypot(u-lastX,v-lastY);
    run+=distance;
    path[i].set(u,v,run,distance/dt);
    lastX=u;lastY=v;age=ago;
  }
  course.w=run;
}

export const wakeShader=`
  uniform sampler2D whiteWater;
  uniform vec4 raftCentre,raftHeading,raftTrail[${ages.length}];

  // The second coordinate here is starboard, opposite increasing theta.
  vec2 aboard(vec2 p){
    vec2 h=raftHeading.xy;
    return vec2(dot(h,p),dot(vec2(-h.y,h.x),p));
  }
  vec2 outward(vec2 p){
    vec2 h=raftHeading.xy;
    return p.x*vec2(h.x,-h.y)-p.y*h.yx;
  }

  // Nearest station on the polyline left behind the stern. The fourth
  // component is the speed at emission, so the wake can outlive the motor.
  vec4 traceWake(vec2 p){
    vec4 station=vec4(-p.x,p.y,0.,raftCentre.w);
    if(raftHeading.w<.03)return station;
    float best=1.e6;
    vec4 prev=vec4(0.,0.,0.,raftCentre.w);
    for(int i=0;i<${ages.length};i++){
      vec4 node=raftTrail[i];
      vec2 d=node.xy-prev.xy;
      float span=dot(d,d);
      float f=clamp(dot(p-prev.xy,d)/max(1.e-6,span),0.,1.);
      vec2 offset=p-prev.xy-d*f;
      float r2=dot(offset,offset);
      if(r2<best&&span>1.e-5){
        best=r2;
        float side=sign(d.y*offset.x-d.x*offset.y);
        station=vec4(mix(prev.z,node.z,f),side*sqrt(r2),float(i)+f,mix(prev.w,node.w,f));
      }
      prev=node;
    }
    return mix(vec4(-p.x,p.y,0.,raftCentre.w),station,smoothstep(.06,1.18,-p.x));
  }

  // xy are perturbations of the normal, z aerated water, w hull shade.
  vec4 bowAndWake(vec2 p,float pixel,vec2 lightPlane){
    float clock=raftHeading.z;
    float throttle=clamp(raftCentre.w/3.28,0.,1.);
    vec4 station=traceWake(p);
    float aft=station.x,side=abs(station.y);
    float v=clamp(station.w/3.28,0.,1.);
    float drive=v*(1.-smoothstep(1.1,${ages.length}.,station.z));
    float back=max(0.,1.42+aft);
    float distanceFromStern=max(0.,aft-1.55);
    vec2 drift=vec2(aft-clock*2.82,station.y);
    float lod=clamp(log2(max(1.,pixel*64.)),0.,7.);
    vec3 eddy=textureLod(whiteWater,drift*vec2(.011,.026),max(0.,lod-4.)).rgb-.5;
    vec3 froth=textureLod(whiteWater,drift*vec2(.052,.103)+.025*eddy.xy,max(0.,lod-2.25)).rgb-.5;
    vec3 grain=textureLod(whiteWater,drift*vec2(.337,.51)+.06*froth.xy,lod).rgb-.5;
    vec2 tipUV=p*vec2(.32,.69)+vec2(clock*.08,-clock*.023)+.036*froth.xy;
    vec3 tips=textureLod(whiteWater,tipUV,lod).rgb-.5;
    float bubbles=.85*eddy.x+froth.z+grain.y+.62*tips.y;

    // Water touches six individual drums. Fine rings remain after the
    // boat comes to rest. Locked to the hull, they do not slide on turns.
    vec2 q=vec2(p.x-.942*clamp(floor(p.x/.942+.5),-1.,1.),abs(p.y)-.561);
    vec2 edge=abs(q)-vec2(.405,.229);
    float rim=length(max(edge,vec2(0.)))+min(0.,max(edge.x,edge.y))-.055;
    float contact=1.-smoothstep(.005,.067,abs(rim));
    float rings=sin(47.*rim-4.7*clock+1.4*eddy.x)*exp(-5.2*abs(rim));
    vec2 shade=abs(p+lightPlane*.21)-vec2(1.44,.89);
    float blocked=1.-smoothstep(-.22,.36,max(shade.x,shade.y));
    float darkness=.53*blocked+.29*(1.-smoothstep(-.06,.055,rim));

    // Paired bow crests start at the outer drums. Farther aft the two
    // diverging wakes enclose a train of transverse gravity waves.
    float arm=side-.714-.354*back;
    float band=.109+.048*back;
    float cut=(arm+(eddy.y+.36*froth.y)*(.233+.051*back))/band;
    float cusp=smoothstep(-1.71,-1.34,aft)*exp(-.38*cut*cut);
    float bow=length(vec2((p.x-1.36)*.81,abs(p.y)-.561));
    float pressure=(1.-smoothstep(.18,.57,bow))*smoothstep(1.18,1.47,p.x);
    float fan=cusp*(.88+.25*sin(cut*5.+1.8*eddy.z));
    // Deep-water transverse wavenumber k = g / v² at the sea radius.
    float k=5.52/max(1.1,station.w*station.w);
    float swell=sin(k*(aft-.11*side*side)+.37*eddy.y)*
        smoothstep(.1,2.,aft)*(1.-smoothstep(-.1,.35,arm));
    vec2 waves=vec2(-.035*rings,.043*rings*sign(p.y));
    waves+=drive*(vec2(-.049*swell,.0)+vec2(.078*pressure,0.)+
          vec2(-.059,.153*sign(station.y))*fan*sin(2.6*cut));

    // Motor wash travels down the centre. Wind streaks and bubbles are
    // carried aft on the moving surface, with a softer broken outer edge.
    float breadth=.235+.091*distanceFromStern;
    float r=(station.y+(.48*eddy.y+.27*froth.x)*breadth)/breadth;
    float wake=smoothstep(1.45,1.82,aft)*exp(-.58*r*r);
    float whorl=exp(-1.2*abs(abs(r)-1.29));
    wake+=.33*whorl*smoothstep(2.,4.8,aft);
    float churn=drive*(.94*wake+.55*fan+.88*pressure);
    waves+=churn*(.37*eddy.xy+.32*froth.xy+.21*grain.xy);
    float density=churn*(.91+.78*bubbles+.54*froth.x+.39*grain.z);
    float foam=.11*churn+.84*smoothstep(.16,1.02,density);
    foam+=contact*(.14+.36*throttle)*(.72+.52*bubbles);

    // The ladle dips into the starboard bow wave (22-44). Water peels
    // around the lip of the bowl and the disturbance is carried aft.
    if(clock>193.&&clock<199.&&throttle>.1){
      float dip=smoothstep(193.,195.,clock)*(1.-smoothstep(197.8,199.,clock));
      vec2 spoon=p-vec2(.87,1.47);
      spoon.x+=max(0.,clock-198.)*2.8;
      float d=length(spoon);
      float pulse=sin(112.*d-15.*clock+grain.x)*dip*exp(-6.*abs(d-.09));
      waves+=.18*pulse*spoon/max(d,.001);
      foam+=.28*dip*(1.-smoothstep(.005,.022,abs(d-.089)));
      darkness+=.17*pulse;
    }
    // Small capillary facets catch stray reflections between crests.
    waves+=.051*tips.xy;
    darkness+=.095*tips.z+.08*froth.y;
    foam+=(.13+.59*churn)*smoothstep(.43,.84,tips.x+grain.y);
    return vec4(outward(waves),clamp(foam,0.,.97),darkness);
  }

  // Intersect the reflected ray with the pale drum sides at water level.
  // The same wave normal fragments the orange hoops and stern drive.
  vec3 raftImage(vec3 env,vec2 p,vec2 ray,float elevation){
    if(elevation<=.001)return env;
    vec2 h=p+ray*(.175/elevation);
    float axial=abs(h.x-.942*clamp(floor(h.x/.942+.5),-1.,1.));
    float drum=1.-smoothstep(.852,.94,max(abs(h.y),axial*1.91));
    float hoop=1.-smoothstep(.016,.048,abs(axial-.256));
    vec3 paint=mix(vec3(.47,.436,.307),vec3(.93,.196,.034),hoop);
    paint*=.54+.46*smoothstep(.22,.66,abs(h.y));
    vec2 motor=abs(p+ray*(.36/elevation)+vec2(1.64,0.));
    float shaft=1.-smoothstep(.16,.24,max(motor.x,motor.y));
    return mix(mix(env,paint,drum),vec3(.014,.039,.043),shaft);
  }
`;
