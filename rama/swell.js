// Metres along the axis and around the water at r = 8050 m. Quantise the
// circumferential wavenumber so the two edges of the unrolled sea agree.
import {gravity} from './mechanics.js?v=11';
const radius=8050,g=1000*gravity(radius/1000);
const modes=[
  // wavelength, heading (degrees), amplitude (m), phase
  [23,  29,.031, .38],[16, 158,.024,3.06],[11, -63,.020,5.74],
  [8.3,207,.014,1.72],[6.4,101,.010,4.28],[4.6,-18,.008,2.43]
].map(([length,angle,a,phase])=>{
  const k=2*Math.PI/length,b=angle*Math.PI/180;
  const v=Math.round(radius*k*Math.sin(b))/radius;
  // Deep-water dispersion at Rama's local centrifugal acceleration.
  return [Math.sign(Math.cos(b))*Math.sqrt(k*k-v*v),v,Math.sqrt(g*k),a,phase];
});
function waves(x,s,t){
  let height=0,dx=0,ds=0,dt=0;
  for(const [u,v,w,a,phase] of modes){
    const q=u*x+v*s-w*t+phase,c=a*Math.cos(q);
    height+=a*Math.sin(q);
    dx+=c*u;ds+=c*v;dt-=c*w;
  }
  return [height,dx,ds,dt];
}

// The dyke in settlements.js has a 5 km semi-axis on the 8 km chart.
// At water level its metric changes. Approximate signed distance by
// F/|grad F| and reflect across the local tangent. On a flat cliff the
// mirror is exact. Taper reflected energy smoothly back to open water.
const ratio=(1500/(5000*radius/8000))**2,falloff=18;
const saturate=x=>Math.min(1,Math.max(0,x));
export function sampleSwell(x,s,clock,strength=1){
  let [h,dx,ds,dt]=waves(x,s,clock);
  let d=5000-Math.abs(x),nx=-Math.sign(x),ns=0,mx=0,ms=0;
  if(Math.abs(x)<1550&&Math.abs(s)<5100){
    const l=Math.max(1,Math.hypot(x,s*ratio));
    d=(x*x+s*s*ratio-1500**2)/(2*l);
    mx=1/l;ms=ratio/l;nx=x*mx;ns=s*ms;
  }
  if(Math.abs(d)<falloff){
    const [r,gx,gs,gt]=waves(x-2*d*nx,s-2*d*ns,clock);
    const f=1-(d/falloff)**2,a=.45*f*f,da=-1.8*d*f/(falloff**2);
    // Differentiate the mirror mapping and its envelope, so specular
    // highlights track the actual curved wave fronts right up to the wall.
    const twice=2*(gx*nx+gs*ns);
    dx+=a*(1-2*d*mx)*(gx-twice*nx)+da*r*nx*(1-d*mx);
    ds+=a*(1-2*d*ms)*(gs-twice*ns)+da*r*ns*(1-d*ms);
    h+=a*r;dt+=a*gt;
  }
  const wash=saturate(1-Math.abs(d)/(1.5+1.5*strength))*
    saturate(.34+strength*(6*h+1.25*dt))*saturate(strength);
  return [h*strength,dx*strength,ds*strength,wash];
}

// Generate the shader coefficients from the same dispersion relation.
export const swellShader=`
vec4 gravityWave(vec2 p,float t,vec4 mode,float phase){
  float q=dot(mode.xy,p)-mode.z*t+phase;
  return mode.w*vec4(sin(q),cos(q)*vec3(mode.xy,-mode.z));
}
vec4 seaWaves(vec2 p,float t){
  return ${modes.map(([u,v,w,a,phase])=>
    `gravityWave(p,t,vec4(${u},${v},${w},${a}),${phase})`).join('+\n    ')};
}
vec4 sampleSwell(vec2 p,float clock,float strength){
  vec4 w=seaWaves(p,clock);
  float d=5000.-abs(p.x);
  vec2 n=vec2(-sign(p.x),0.),m=vec2(0.);
  if(abs(p.x)<1550.&&abs(p.y)<5100.){
    vec2 metric=vec2(1.,${ratio});
    float l=max(1.,length(p*metric));
    d=(dot(p,p*metric)-2250000.)/(2.*l);
    m=metric/l;
    n=p*m;
  }
  const float width=${falloff}.;
  if(abs(d)<width){
    vec4 r=seaWaves(p-2.*d*n,clock);
    float f=1.-d*d/(width*width);
    r.yz=(1.-2.*d*m)*reflect(r.yz,n);
    w+=.45*f*f*r;
    w.yz-=1.8*d*f/(width*width)*r.x*n*(1.-d*m);
  }
  float wash=clamp(1.-abs(d)/(1.5+1.5*strength),0.,1.)
             *clamp(.34+strength*(6.*w.x+1.25*w.w),0.,1.)*clamp(strength,0.,1.);
  return vec4(w.xyz*strength,wash);
}`;
