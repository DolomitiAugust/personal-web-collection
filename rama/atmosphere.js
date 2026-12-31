import {profile} from './bank.js?v=15';
import {airColumn} from './air-column.js?v=24';
import {motes} from './motes.js?v=31';
import {exposure} from './exposure.js?v=29';
import {shafts} from './shafts.js?v=10';
import * as T from './vendor/three.module.min.js';
import {randomStream} from './surfaces.js?v=8';

// Cache the stationary light field in vessel space. X covers 50 km, YZ
// cover the inhabited cylinder. R/G hold two light colours, B the fraction
// of direct light, A the density of the air. One voxel spans about 250 m.
function chamber(data,decks){
  const nx=160,n=72,field=new Uint8ClampedArray(nx*n*n*4);
  const random=randomStream(8231);
  const seed=Float32Array.from({length:16384},()=>random()-.5);
  const sat=x=>Math.max(0,Math.min(x,1));
  function noise(x,y){
    const i=Math.floor(x),j=Math.floor(y),k=i+j*151;
    let u=x-i,v=y-j;
    u*=u*(3-2*u);v*=v*(3-2*v);
    return (1-v)*((1-u)*seed[k&16383]+u*seed[k+1&16383])+
      v*((1-u)*seed[k+151&16383]+u*seed[k+152&16383]);
  }
  const troughs=data.stairs.angles.map(deg=>{
    const a=deg*Math.PI/180+data.lights.relativeToStairsX/data.projection.referenceRadius;
    return [Math.cos(a),Math.sin(a)];
  });
  const {length,width,depth,shoreGap}=data.lights;
  const edge=data.sea.width/2+shoreGap;
  const foot=profile(width*1000,depth*1000).foot*.001;
  const voxel=18/n;
  // Three valleys on each plain. Integrate the angular footprint once
  // for each cross-section, at the radius of its actual trough mouths.
  function section(y,z,radius){
    const sy=troughs[2][0]*radius,sz=troughs[2][1]*radius;
    const fall=(sy-y+z-sz)*.5,side=(y-sy+z-sz)*.707;
    const sheet=Math.exp(-((side/(.35+.195*Math.max(0,fall)))**2)-Math.max(0,fall)*.14)*sat(fall+.6);
    let dyz=Infinity,fan=0;
    for(const [a,b] of troughs){
      const height=radius-(a*y+b*z),lateral=z*a-y*b;
      dyz=Math.min(dyz,height*height+lateral*lateral);
      const h=Math.max(0,height);
      // Project the rim onto the luminous floor. Much less of the
      // 52.6 m diffuser is visible at a grazing angle. Widen only the
      // unresolved mouth by the transverse footprint of one voxel.
      const half=width*.5+voxel*.34;
      const projected=foot*h;
      const overlap=sat(.5+(half*(h+depth)-Math.abs(lateral)*depth)/
        (2*projected+voxel*depth));
      const spine=lateral/(half+.042*h);
      const angle=lateral/(half+.235*h);
      const skirt=overlap/(1+angle*angle);
      fan+=(.89*Math.exp(-spine*spine)+.49*skirt)/(1+.235*h);
    }
    return {dyz,fan,sheet,fall,side};
  }
  // The axial and radial factors of the light falloff are independent.
  // Evaluate them per station and cross-section, not for each voxel.
  const axial=Array.from({length:nx},(_,i)=>{
    const x=50*((i+.5)/nx-.5),ax=Math.abs(x);
    const start=edge-ax,end=start+length,dx=Math.max(0,start,ax-edge-length);
    return {x,start,end,dx2:dx*dx,humidity:Math.exp(-.026*x*x),cap:.32*sat((ax-21)*.6)};
  });
  // Each half-row shares one set of trough angles and one radius.
  function halfRow(offset,y,z,r,lo,deck){
    const {dyz,fan,sheet,fall,side}=section(y,z,deck);
    // Dust and droplets concentrate at the wall. The axial air stays
    // clear enough to see the horn sockets through 45 km of atmosphere.
    const radial=sat(r/6.4),haze=radial*radial*(3-2*radial);
    const moisture=Math.exp(-((r-7.7)**2)*1.4),v=.707*(z+y);
    const d2=dyz+voxel*voxel;
    for(let i=lo;i<lo+nx/2;i++){
      const p=4*(i+offset),{x,start,end,dx2,cap,humidity}=axial[i];
      const lamp=1/(1+.44*(dyz+dx2));
      const origin=x+fall*1.5;
      const lit=sheet*sat((origin-edge)*.8)*sat((edge+length-origin)*.8);
      const rays=lit===0?0:lit*
        (.55+noise(origin*1.16,side*.78)*.72+.32*noise(origin*.55,side));
      // Planes perpendicular to the principal light. The broad shafts
      // remain stationary as the eye turns and crosses the axis.
      const u=.55*x-.825*y;
      const g=noise(u*.24,v*.28)+.55*noise(u*.73,v*.72)+.22*noise(u*2,v*2);
      const beam=sat(.49+g*1.25);
      const mist=noise(.43*x+z*.22,(r-6)*2.3)+.46*noise(x*1.2+z,.9*y-z);
      const marine=humidity*moisture;
      // Integrate the finite line along X once, when building the
      // shared volume. Fade at the actual ends rather than extending
      // a uniform column across the water. Keep the central air clear.
      const span=.5*(end/Math.sqrt(d2+end*end)-start/Math.sqrt(d2+start*start));
      const fans=fan*(.05+.95*haze)*span;
      field[p]=255*sat(.027+.32*lamp+.021*beam+.036*mist+fans*(.64+.56*beam));
      field[p+1]=255*sat(.007+.25*(beam*beam*beam)+.18*lamp+.13*marine*beam+1.98*rays);
      // The light reaching the facing wall follows the same footprint
      // as the fan in the air, including its two axial falloffs.
      field[p+2]=255*sat(.084+.93*beam+.46*lamp+.68*rays+1.02*fans+cap);
      field[p+3]=255*sat((.052+.948*haze)*(.32+marine*.26+mist*(.24+.24*marine)));
    }
  }
  for(let k=0;k<n;k++)for(let j=0;j<n;j++){
    const y=18*((j+.5)/n-.5),z=18*((k+.5)/n-.5),r=Math.hypot(y,z);
    const row=nx*(j+n*k);
    halfRow(row,y,z,r,0,decks.x);
    halfRow(row,y,z,r,nx/2,decks.z);
  }
  const map=new T.Data3DTexture(new Uint8Array(field.buffer),nx,n,n);
  map.format=T.RGBAFormat;map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true;
  return map;
}

// Tileable, band-limited turbulence. The finer scales erode the outline
// of each bank without paying for a noise function at every ray step.
function vapourNoise(){
  const n=64,seed=randomStream(1892),size=n*n*n;
  const cells=new Float32Array(size);
  for(let i=0;i<size;i++)cells[i]=seed()-.5;
  const bytes=new Uint8ClampedArray(size);
  function line(a,b,u){return cells[a]*(1-u)+cells[b]*u;}
  function octave(i,j,k,s){
    const r=n/s, m=r-1,x=i/s|0,y=j/s|0,z=k/s|0;
    const u=i/s-x,v=j/s-y,w=k/s-z;
    const x1=(x+1)&m,y1=(y+1)&m,z1=(z+1)&m;
    const a=x+y*n+z*n*n,b=x1+y*n+z*n*n,d=(y1-y)*n,e=(z1-z)*n*n;
    return (line(a,b,u)*(1-v)+line(a+d,b+d,u)*v)*(1-w)+
      (line(a+e,b+e,u)*(1-v)+line(a+e+d,b+e+d,u)*v)*w;
  }
  for(let k=0;k<n;k++)for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const a=i+n*(j+n*k);
    bytes[a]=128+196*octave(i,j,k,8)+113*octave(i,j,k,4)+68*octave(i,j,k,2)+36*cells[a];
  }
  const noise=volumeTexture(bytes,n,n,n);
  noise.wrapR=noise.wrapS=noise.wrapT=T.RepeatWrapping;
  return noise;
}
function volumeTexture(bytes,nx,ny,nz){
  const tex=new T.Data3DTexture(new Uint8Array(bytes.buffer),nx,ny,nz);
  tex.format=T.RedFormat;
  tex.minFilter=tex.magFilter=T.LinearFilter;
  tex.needsUpdate=true;
  return tex;
}

// 18-55…59. Seed slender plumes on the sea, never on the island. In
// the rotating frame a rising parcel leads the wall. All crests bend
// the same way, then spread. Cache the envelope at ~105 m resolution.
function steam(data){
  const nx=96,n=160,bytes=new Uint8ClampedArray(nx*n*n),random=randomStream(8116);
  const R=data.projection.referenceRadius,sea=R+data.sea.northCliff;
  const xScale=nx/data.sea.width,scale=n/(2*sea);
  const tau=Math.PI*2;
  for(let j=0;j<75;j++){
    const x=j===73?-2.25:j===74?-2.09:(random()-.5)*(data.sea.width-1.1);
    const a=j===73?3.17:j===74?3.485:tau*(j+random())/73;
    const l=R*Math.acos(Math.cos(a-data.island.x/R));
    if(Math.hypot(l/(data.island.length*.5),x/(data.island.width*.5))<1.08)continue;
    const height=1.5+random()*3.6,drift=.2+random()*.3,tilt=random()-.5;
    const width=j>=73?.132:.141+.127*random();
    for(let h=0;h<height;h+=.05){
      const t=h/height,theta=a+drift*t*t*(.4+.6*t)+.013*Math.sin(5*h+j);
      const cx=nx*.5-.5+xScale*(x+tilt*t*t+.08*Math.cos(h*3+j));
      const cy=n*.5-.5+scale*(sea-h)*Math.cos(theta);
      const cz=n*.5-.5+scale*(sea-h)*Math.sin(theta);
      const r=scale*width*(.78+t*1.92+.16*Math.sin(h*6+j));
      const density=Math.min(1,(1-t)*3, .42+t*2)*250;
      for(let k=Math.max(0,Math.ceil(cz-r));k<n&&k<=cz+r;k++)
        for(let v=Math.max(0,Math.ceil(cy-r));v<n&&v<=cy+r;v++){
          const d=(v-cy)**2+(k-cz)**2;
          for(let i=Math.max(0,Math.ceil(cx-r));i<nx&&i<=cx+r;i++){
            const id=i+nx*(v+n*k);
            const value=1-(d+(i-cx)**2)/(r*r);
            if(value>0)bytes[id]=Math.max(bytes[id],density*value*value);
          }
        }
    }
  }
  return volumeTexture(bytes,nx,n,n);
}

// 18-54…60. At first light the steam is only hundreds of metres high.
// Unroll the 50.58 km sea into the four quadrants of a 3D atlas. Each
// layer is 30 m high, each texel 78 x 53 m. A gutter on each arc keeps
// linear filtering continuous at the four joins, even at longitude zero.
function firstMist(data){
  const nx=128,ny=240,layers=40,nz=4*layers;
  const bytes=new Uint8ClampedArray(nx*ny*nz),random=randomStream(1841);
  const R=data.projection.referenceRadius,sea=R+data.sea.northCliff;
  const tau=Math.PI*2,arc=tau*sea,dx=nx/data.sea.width,dy=4*(ny-2)/arc;
  function parcel(x,s,h,r,value){
    const u=(s/arc-Math.floor(s/arc))*4,face=Math.floor(u);
    const cx=nx*.5-.5+x*dx,cy=.5+(u-face)*(ny-2),cz=h/.03;
    const rx=r*dx*1.32,ry=r*dy,rz=r/.03;
    for(let k=Math.max(0,Math.ceil(cz-rz));k<layers&&k<=cz+rz;k++){
      const dz=((k-cz)/rz)**2;
      for(let j=Math.ceil(cy-ry);j<=cy+ry;j++){
        const d=dz+((j-cy)/ry)**2;
        if(d>=1)continue;
        const shift=j<1?-1:j>=ny-1?1:0;
        const row=j-shift*(ny-2),z=k+((face+shift+4)%4)*layers;
        for(let i=Math.max(0,Math.ceil(cx-rx));i<nx&&i<=cx+rx;i++){
          const id=i+nx*(row+ny*z),f=1-d-((i-cx)/rx)**2;
          if(f>0)bytes[id]=Math.max(bytes[id],value*f*f);
        }
      }
    }
  }
  // The first three plumes break the near shore of New York's silhouette.
  const leading=[[-2.25,3.17,.85],[-2.9,3.29,.63],[-2.09,3.485,.78],
    [-3.28,3.036,.66],[-1.87,3.37,.48],[-2.55,3.64,.72]];
  for(let j=-leading.length;j<84;j++){
    const [x,a,height]=j<0?leading[j+leading.length]:
      [(random()-.5)*(data.sea.width-1.2),tau*(j+random())/84,.43+random()*.5];
    if(j>=0&&a>2.95&&a<3.7&&x<0)continue;
    const l=R*Math.acos(Math.cos(a-data.island.x/R));
    if(Math.hypot(l/(data.island.length*.5),x/(data.island.width*.5))<1.12)continue;
    const drift=.14+.1*random(),tilt=(random()-.5)*.18;
    const width=.073+.033*random(),curl=.092+.036*random();
    for(let i=0;i<=72;i++){
      const u=i/72,t=Math.min(1,u*1.34),bend=Math.max(0,(u-.746)*16);
      const h=height*t+curl*(Math.cos(bend)-1);
      const s=sea*a+drift*t*t*t+curl*Math.sin(bend)+.021*Math.sin(t*9+j);
      const r=width*(.84+.65*t+.22*Math.sin(14*t-j));
      const along=x+tilt*t*t+.027*Math.sin(13*t-j);
      parcel(along,s,h,r,246*(1-.74*u*u*u));
      if(t>.42)parcel(along-.054,s-.082+.048*Math.cos(t*12+j),h,.62*r,110*(1-u));
    }
  }
  for(let face=0;face<4;face++)for(let k=0;k<layers;k++){
    const a=(face*layers+k)*ny*nx,b=(((face+1)%4)*layers+k)*ny*nx;
    bytes.copyWithin(a+(ny-1)*nx,b+nx,b+2*nx);
    bytes.copyWithin(b,a+(ny-2)*nx,a+(ny-1)*nx);
  }
  return volumeTexture(bytes,nx,ny,nz);
}

const vertexShader=`
varying vec2 uvScreen;
void main(){
  uvScreen=position.xy*.5+.5;
  gl_Position=vec4(position.xy,0.,1.);
}`;

const fragmentShader=`
uniform sampler2D lit,depth;
uniform highp sampler3D air;
uniform mat4 eye;
uniform vec2 px, slope, lensShift;
uniform float logFar;
uniform bool economy;
uniform highp sampler3D turbulence,steamMap;
uniform vec3 wind;
uniform vec2 lightAxis;
uniform float power,blue,mist,cloud,flare,pupil;
uniform vec4 tracking;
uniform vec4 signal;
varying vec2 uvScreen;
float hash(vec2 p){
  vec3 a=fract(p.xyx*.1031);
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float luma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
// Invert the logarithmic depth used to resolve centimetres and kilometres
// in the same draw. In view space, -z equals the perspective divisor.
vec3 surface(vec2 uv){
  float z=exp2(texture2D(depth,uv).x*logFar)-1.;
  return vec3((2.*uv-1.+lensShift)*slope,-1.)*z;
}
// Occlude the sky hemisphere near a contact, from the small gap
// under a boot out to the foot of a tower. Off-screen taps must not
// extend the edge of the framebuffer into a false vertical wall.
float contact(vec3 p,float jitter){
  vec3 normal=cross(dFdx(p),dFdy(p));
  normal*=inversesqrt(max(dot(normal,normal),1.e-35));
  float sum=0.;
  float radius=clamp(.118*-p.z,.00025,.105);
  float spread=clamp(radius/(-p.z*2.*slope.y*px.y),6.,32.);
  vec2 dir=vec2(cos(jitter*3.14159),sin(jitter*3.14159));
  int pairs=economy?3:5;
  for(int i=0;i<pairs;i++){
    float f=(float(i)+.45)/float(pairs);
    vec2 offset=dir*(1.25+f*f*spread)*px;
    for(int j=0;j<2;j++){
      vec2 uv=uvScreen+(j==0?offset:-offset);
      vec3 d=surface(uv)-p;
      float len=length(d);
      float horizon=dot(d,normal)/max(len,.000001);
      float range=1.-smoothstep(radius*.12,radius,len);
      float inside=step(max(abs(uv.x-.5),abs(uv.y-.5)),.5);
      sum+=max(horizon-.082,0.)*range*inside;
    }
    dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
  }
  // Preserve the integrated occlusion when using fewer directions.
  return .17+.83*exp(-.48*sum*(5./float(pairs)));
}
vec4 volume(vec3 p){
  return texture(air,p/vec3(50.,18.,18.)+.5);
}
uniform vec3 decks;
uniform float coast,eyeRadius,bankFog;
uniform vec3 keyDir,island;
uniform vec4 marine;
#ifdef WEATHER
uniform float firstLight;
// Clip to the annulus from sea level to 1.15 km altitude. In the
// doorway each ray meets one arc. During a free walk the same ray can
// also cross a second patch of mist on the far side of the cylinder.
vec4 rising(vec3 origin,vec3 dir,float start,float end,float jitter){
  const vec4 clearAir=vec4(0.,0.,0.,1.);
  float a=dot(dir.yz,dir.yz),r2=dot(origin.yz,origin.yz);
  float jump=0.,split=end;
  if(a>1.e-8){
    float b=dot(origin.yz,dir.yz),c=b*b-a*r2;
    float outer=c+a*8.05*8.05;
    if(outer<=0.)return clearAir;
    start=max(start,(-sqrt(outer)-b)/a);
    end=min(end,(sqrt(outer)-b)/a);
    if(end<=start)return clearAir;
    float inner=c+a*6.90*6.90;
    if(inner>0.){
      split=clamp((-sqrt(inner)-b)/a,start,end);
      float farEdge=clamp((sqrt(inner)-b)/a,start,end);
      if(split==start)start=farEdge;
      else jump=farEdge-split;
    }
  }else if(r2<6.90*6.90)return clearAir;
  float stride=(end-start-jump)/48.;
  if(stride<=0.)return clearAir;
  // Close to the axis the angle changes by less than .002 rad along
  // the segment. Use a tangent expansion there instead of 48 arctangents.
  vec2 n=normalize(origin.yz+dir.yz*start);
  float angle=atan(n.y,n.x);
  if(angle<0.)angle+=6.2831853;
  float elapsed=firstLight-176.,shear=smoothstep(15.,37.,elapsed);
  float gain=smoothstep(.0,.13,mist);
  float transmit=1.;
  vec3 glow=vec3(0.);
  for(int i=0;i<48;i++){
    float t=start+(float(i)+.5+(jitter-.5)*.85)*stride;
    if(t>split)t+=jump;
    vec3 p=origin+dir*t;
    float h=8.05-length(p.yz);
    float theta=r2<.01?angle+dot(vec2(-n.y,n.x),p.yz)/(8.05-h):atan(p.z,p.y);
    float s=8.05*theta;
    float delay=4.3-4.3*cos(2.7*(p.x+2.25)+20.*(theta-3.17));
    float age=elapsed-delay;
    float cover=smoothstep(h-.055,h+.11,age*.059);
    if(cover<=0.)continue;
    // Trace the parcel backwards through the shear. Near the sea the
    // base stays anchored while the plume head leads the turning floor.
    vec3 q=vec3(p.x,50.*fract(theta*.15915494),h-.033*elapsed);
    float curl=texture(turbulence,q*vec3(.55,.8,.64)).r-.5;
    float eddy=texture(turbulence,q.yzx*1.58).r-.5;
    float drift=h*h*(.009*elapsed+.37*shear);
    float w=s-drift+(.062+h*(.16+.54*shear))*curl+.059*eddy;
    float u=fract(w/50.579642)*4.;
    float v=clamp(h+(.045+h*(.076+.31*shear))*eddy,.0,1.17);
    vec3 uvw=vec3(.5+p.x*.1,(1.+238.*fract(u))/240.,(40.*floor(u)+.5+v/.03)/160.);
    float density=texture(steamMap,uvw).r*cover;
    if(density<.002)continue;
    float thread=texture(turbulence,q*4.).r-.5;
    float detail=clamp(1.+2.1*eddy+1.9*thread,.1,2.);
    float scatter=1.-exp(-stride*gain*density*detail*(12.-5.*shear));
    vec3 light=vec3(.84,1.02,1.21)*(.83+.38*h-.32*thread)*exp(-.02*t);
    glow+=transmit*scatter*light;
    transmit*=1.-scatter;
    if(transmit<.02)break;
  }
  return vec4(glow,transmit);
}
// 21-06…21-08. A closed cloud deck winding around a clear 5–6 km
// bore. Near the northern stairs the bank is deeper. It thins towards
// the lip above the waterfall, revealing the water as it leaves cloud.
vec4 cloudBank(vec3 origin,vec3 dir,float km,float jitter){
  const vec4 airOnly=vec4(0.,0.,0.,1.);
  if(km<=max(2.10-eyeRadius,eyeRadius-3.97))return airOnly;
  float start=0.,end=km;
  // Intersect the ray with the annulus. The empty axial opening may
  // separate two visible segments, especially from inside the bank.
  float a=dot(dir.yz,dir.yz),r2=dot(origin.yz,origin.yz);
  float jump=0.,split=end;
  if(a>1.e-8){
    float b=dot(origin.yz,dir.yz),c=b*b-a*r2;
    float outer=c+a*3.97*3.97;
    if(outer<=0.)return airOnly;
    start=max(start,(-sqrt(outer)-b)/a);
    end=min(end,(sqrt(outer)-b)/a);
    if(end<=start)return airOnly;
    float inner=c+a*2.10*2.10;
    if(inner>0.){
      split=clamp((-sqrt(inner)-b)/a,start,end);
      float farEdge=clamp((sqrt(inner)-b)/a,start,end);
      if(split==start)start=farEdge;
      else jump=farEdge-split;
    }
  }else if(r2<2.10*2.10||r2>3.97*3.97)return airOnly;
  float span=end-start-jump;
  if(span<=0.)return airOnly;
  mat2 spin=mat2(wind.x,-wind.y,wind.y,wind.x);
  // The inner curls lead the bulk flow by ~5 m/s at the bore.
  // Rotate two sampling frames independently so shear never builds
  // up into stretched or pinched streaks over a long flight.
  float lead=.041*wind.z;
  vec2 turn=vec2(cos(lead),sin(lead));
  mat2 shear=mat2(turn.x,-turn.y,turn.y,turn.x)*spin;
  // Grazing rays can run for tens of kilometres through the bank.
  // Spend shorter intervals on nearby cloud and integrate each actual
  // interval, preserving optical depth and avoiding a stack of ridges.
  float bend=.84*(1.-smoothstep(0.,span,start))*smoothstep(3.,9.,span);
  float transmit=1.,cursor=0.;
  vec3 glow=vec3(0.);
  // Incident light from the nearest three valleys shines through
  // the deck. Use the sampled light field for the narrowest beams.
  for(int j=0;j<40;j++){
    float u=(float(j)+1.)/40.;
    float nextStep=span*u*(1.-bend*(1.-u));
    float ds=nextStep-cursor;
    float t=start+cursor+(.5+(jitter-.5)*.7)*ds;
    cursor=nextStep;
    if(t>split)t+=jump;
    vec3 p=origin+dir*t;
    float r=length(p.yz);
    vec3 q=vec3(p.x-.078*wind.z,spin*p.yz);
    vec3 uv=q*vec3(.127,.194,.194);
    float swell=texture(turbulence,uv).r-.5;
    vec2 curl=shear*p.yz;
    float grain=texture(turbulence,vec3(curl,p.x-.164*wind.z)*.58).r-.5;
    float steps=smoothstep(21.1,23.6,abs(p.x));
    float base=3.21+.49*steps+.04*smoothstep(-18.,-4.,p.x);
    float wave=swell*.78+grain*.31;
    float inside=min(r-2.72+wave,base-r+wave*.67);
    if(inside<-.29)continue;
    float edge=texture(turbulence,vec3(curl.y,p.x-.229*wind.z,curl.x)*1.97).r-.5;
    float exposed=smoothstep(-.15,.16,inside+.30*edge);
    if(exposed<.002)continue;
    float veil=smoothstep(2.68,3.03,r)*(1.-smoothstep(base-.2,base,r));
    float density=exposed*(9.+4.*veil*steps);
    float extinction=1.-exp(-ds*density*cloud*cloud);
    vec4 lamp=volume(p);
    vec2 n=p.yz/r;
    float w=dot(n,lightAxis);
    float sector=max(0.,(4.*w*w-3.)*w);
    float shafts=sector*sector*(.24+1.75*lamp.r);
    float sunny=clamp(.09+.54*sector+.65*lamp.r+.26*n.y,.01,1.);
    float high=1.-smoothstep(.0,.33,inside);
    // The edge facing a trough is backlit. Sample the occluding
    // billow ahead of this parcel for a cool, recessed lee side.
    vec3 beam=vec3(.12*sign(-p.x),spin*n);
    float litSide=swell+.5-texture(turbulence,uv+beam*.049).r;
    float glowSide=clamp(.5+litSide*2.49-.42*exposed-.30*grain-.34*edge,.02,1.);
    vec3 silvery=vec3(.054,.074,.102)+glowSide*glowSide*vec3(.38,.46,.57);
    vec3 incident=silvery+vec3(1.,.689,.335)*(.04+glowSide*.96)
        *(shafts+.55*lamp.r+.41*lamp.g+sunny*(.17+1.32*high));
    incident=mix(incident,vec3(.27,.31,.36)+.077*dir.x,veil*.66);
    float haze=1.-exp(-.035*t);
    incident=mix(incident,vec3(.101,.128,.164),haze);
    glow+=transmit*extinction*incident;
    transmit*=1.-extinction;
    if(transmit<.009)break;
  }
  // Seen axially through a thick cloud, the three closer valleys leave
  // three warm slits. The far side fills a soft halo around the horns.
  float axial=1.-smoothstep(1.5,2.62,sqrt(r2));
  if(axial>.001&&a>.0001){
    float b=dot(origin.yz,dir.yz);
    vec3 hit=origin+dir*((sqrt(b*b+a*(decks.x*decks.x-r2))-b)/a);
    if(hit.x>coast)hit=origin+dir*((sqrt(b*b+a*(decks.z*decks.z-r2))-b)/a);
    float w=dot(normalize(hit.yz),lightAxis);
    float d2=max(0.,(1.-(4.*w*w-3.)*w)*14.22);
    float x=max(0.,abs(abs(hit.x)-11.5)-5.);
    float d=d2+x*x;
    float farShore=smoothstep(0.,6.,hit.x);
    float light=.84*exp(-d*3.)+2.9*exp(-d*46.);
    float leak=mix(light,.36*exp(-x*x*.15-d2*.045),farShore);
    glow+=vec3(1.,.82,.58)*leak*axial*(1.-transmit)*(.36+1.2*luma(glow));
  }
  return vec4(glow,transmit);
}
// During the short awakening transition, integrate the remnants of
// the rising plumes against the forming cloud deck.
vec4 steamLayer(vec3 dir,float km,float jitter){
  const vec4 emptyAir=vec4(0.,0.,0.,1.);
  vec3 origin=eye[3].xyz;
  float start=0.,end=km;
  if(abs(dir.x)>.00001){
    vec2 slab=(vec2(-5.,5.)-origin.x)/dir.x;
    start=max(0.,min(slab.x,slab.y));
    end=min(end,max(slab.x,slab.y));
  }else if(abs(origin.x)>5.)return emptyAir;
  if(end<=start)return emptyAir;
  if(firstLight>176.)return rising(origin,dir,start,end,jitter);
  float stride=(end-start)/64.;
  float transmit=1.;
  vec3 glow=vec3(0.);
  float phase=.91*wind.z;
  vec2 sway=vec2(cos(phase),sin(phase));
  mat2 gust=mat2(sway.x,-sway.y,sway.y,sway.x);
  // Let steam rise from the sea first. Once the clouds have started
  // forming, the crests disperse in place rather than sinking again.
  float front=8.05-(.23+5.42*smoothstep(0.,1.,mist+1.5*cloud));
  // The radial norm is convex along a chord. If both ends are
  // below the plume front, the whole sea interval is clear.
  if(max(length(origin.yz+dir.yz*start),length(origin.yz+dir.yz*end))<=max(2.3,front-.3))return emptyAir;
  for(int j=0;j<64;j++){
    float t=start+(float(j)+.5+(jitter-.5)*.93)*stride;
    vec3 p=origin+dir*t;
    float r=length(p.yz);
    if(r<=2.3)continue;
    // Keep every source fixed on the water. The head bends in a
    // passing gust whose phase differs along and around the cylinder.
    float h=max(0.,8.05-r);
    vec2 drift=gust*p.yz;
    float lean=.0016*h*(drift.x+.15*p.x*drift.y);
    vec3 src=p+vec3(.004*h*drift.y,vec2(p.z,-p.y)*lean);
    float plume=mist*texture(steamMap,src/vec3(10.,16.1,16.1)+.5).r;
    plume*=smoothstep(front-.3,front+.3,r);
    if(plume<.005)continue;
    // Follow the arch of the plume as it rises towards the spindle.
    // Whole numbers of repeats join the two sides of the atan cut.
    float turn=atan(p.z,p.y)*.159154943-.0035*h*h;
    vec3 q=vec3(p.x,turn,h-.39*wind.z);
    float grain=texture(turbulence,q*vec3(.25,15.,.36)).r-.5;
    float edge=texture(turbulence,q.yzx*vec3(53.,1.2,1.2)-vec3(0.,.11*wind.z,0.)).r-.5;
    float cover=plume*max(0.,1.55+grain*2.2+edge*2.);
    float extinction=1.-exp(-stride*(cover*.85+plume*.9));
    vec4 lamp=volume(p);
    float shade=clamp(.84-1.23*grain+.37*edge+.25*lamp.b,.28,1.38);
    vec3 incident=mix(vec3(.23,.27,.32),vec3(.31,.51,.67),blue);
    // cos(3*azimuth) brings out the three lamp sectors through the mist.
    vec2 n=p.yz/r;
    float azimuth=dot(n,lightAxis);
    float sector=max(0.,(4.*azimuth*azimuth-3.)*azimuth);
    float gold=sector*sector*(.37+lamp.r);
    incident+=mix(vec3(1.,.73,.43),vec3(.18,.62,1.),blue)*(lamp.r+.18*lamp.g+gold);
    glow+=transmit*extinction*incident*shade*exp(-.042*t);
    transmit*=1.-extinction;
    if(transmit<.012)break;
  }
  return vec4(glow,transmit);
}
// A veil on the first few metres of open water. Integrate only the
// visible chord in the existing weather pass. The distant plume atlas
// has 105 m voxels, too coarse to follow wisps past the boat.
vec4 seaVeil(vec3 dir,float km,float jitter,vec4 behind){
  float start=0.,end=min(156.,1000.*km);
  float x=1000.*eye[3].x;
  if(abs(dir.x)>.00001){
    vec2 cut=(vec2(-coast,coast)*1000.-x)/dir.x;
    start=max(start,min(cut.x,cut.y));
    end=min(end,max(cut.x,cut.y));
  }else if(abs(x)>1000.*coast)return behind;
  vec2 n=eye[3].yz/eyeRadius;
  float down=dot(n,dir.yz),side=dot(vec2(-n.y,n.x),dir.yz);
  // A 156 m tangent falls at most 1.54 m below a flat datum. Clip
  // conservatively against the tangent, then restore curvature below.
  if(abs(down)>.00001){
    vec2 cut=(marine.y-vec2(0.,12.))/down;
    start=max(start,min(cut.x,cut.y));
    end=min(end,max(cut.x,cut.y));
  }else if(marine.y>12.)return behind;
  if(end<=start)return behind;
  int count=economy?7:12;
  float stepM=(end-start)/float(count),column=0.;
  // Rise, drift with the rotation, then break into thinner curls.
  // Both noise periods divide the full circumference at the chart seam.
  vec3 drift=marine.w*vec3(.58,1.62,.31);
  for(int i=0;i<count;i++){
    float s=start+(float(i)+.24+.52*jitter)*stepM;
    float arc=side*s;
    float h=marine.y-down*s-arc*arc/(2000.*eyeRadius);
    if(h<=.03||h>=10.)continue;
    vec2 p=vec2(x+dir.x*s,marine.x+arc*8./eyeRadius);
    vec2 q=p*.001/island.yz;
    float open=smoothstep(1.,1.018,dot(q,q));
    if(open<=0.)continue;
    vec3 parcel=vec3(p,h)-drift;
    vec3 uv=parcel/vec3(94.,125.663706,27.);
    float body=texture(turbulence,uv).r;
    float curl=texture(turbulence,uv*vec3(3.7,3.,2.4)+.47*body+vec3(.03*h,0.,.012*marine.w)).r;
    float cloudlet=smoothstep(.43,.78,body+.54*(curl-.5)-.022*h);
    float edge=smoothstep(.03,.56,h)*(1.-smoothstep(2.,10.,h));
    column+=open*cloudlet*edge*(1.-smoothstep(64.,156.,s));
  }
  float extinction=1.-exp(-.026*stepM*column*marine.z);
  float forward=max(0.,dot(keyDir,dir));
  vec3 light=mix(vec3(.49,.47,.41),vec3(.38,.61,.83),blue)*(.73+.64*pow(forward,6.));
  return mix(behind,vec4(light,0.),extinction);
}
void main(){
  vec3 p=surface(uvScreen);
  // Interleaved offsets distribute samples across each neighbourhood.
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec3 dir=mat3(eye)*normalize(p);
  float km=length(p);
  vec4 fog=vec4(0.,0.,0.,1.);
  if(cloud>.001)fog=cloudBank(eye[3].xyz,dir,km,jitter);
  if(mist>.001){
    vec4 steam=steamLayer(dir,km,jitter);
    float side=smoothstep(2.9,3.5,length(eye[3].yz));
    fog=vec4(mix(fog.rgb+fog.a*steam.rgb,steam.rgb+steam.a*fog.rgb,side),fog.a*steam.a);
  }
  if(marine.z>.001)fog=seaVeil(dir,km,jitter,fog);
  gl_FragColor=fog;
}
#else
uniform sampler2D weatherMap;
uniform vec2 weatherSize;
// Integrate the slowly varying weather at half resolution. Reconstruct
// the RGB radiance and transmittance independently of surface colour.
// Reject samples across depth edges to keep rails and crew in silhouette.
vec3 resolveWeather(vec3 sceneAir,float front){
  vec2 centre=uvScreen*weatherSize;
  vec4 total=vec4(0.);
  float weight=0.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 pos=floor(centre)+vec2(x,y)+.5;
    vec2 uv=pos/weatherSize;
    // Compare distances, not stored log depths. A glove at 13 cm
    // and the street beyond it are close in the log depth buffer.
    float z=exp2(texture2D(depth,uv).r*logFar)-1.;
    float dz=(z-front)/max(.001,min(front,z));
    vec2 d=pos-centre;
    float w=exp2(-1.56*dot(d,d))/(1.+94.*dz*dz);
    total+=texture2D(weatherMap,uv)*w;
    weight+=w;
  }
  if(weight<.003)return sceneAir;
  return (total.rgb+total.a*sceneAir)/weight;
}
// Trace through a moving, projected cloud shadow and its penumbra.
// Coordinates are constant on a line parallel to the dominant rays,
// so the warm breaks in the haze meet sunlit patches on the plain.
float cloudBreak(vec3 p){
  vec3 q=p-dot(p,keyDir)*keyDir;
  vec3 uv=q*.064+vec3(.003,-.009,.008)*wind.z;
  float a=texture(turbulence,uv).r;
  return smoothstep(.35,.70,a+.38*(texture(turbulence,uv*4.1).r-.5));
}
${shafts}
${airColumn}
uniform sampler2D adaptation;
uniform highp sampler2DShadow sunMap;
uniform mat4 intoSun;
uniform float streets,walkDay;

// The chamber voxels are wider than a street. Trace the closest 520 m
// against the *same* orthographic shadow map as the lit architecture.
// Project the ray once, then advance linearly in shadow coordinates.
// Fade at the atlas boundary and stop at the first visible surface.
float litAir(vec3 dir,float span,float noise){
  vec3 origin=(intoSun*vec4(eye[3].xyz,1.)).xyz;
  vec3 stepRay=mat3(intoSun)*dir*span/8.;
  vec3 uv=origin+stepRay*(.16+.68*noise);
  float sum=0.;
  for(int i=0;i<8;i++){
    vec3 edge=abs(uv-.5);
    float inside=1.-smoothstep(.455,.5,max(edge.x,max(edge.y,edge.z)));
    sum+=inside*texture(sunMap,uv);
    uv+=stepRay;
  }
  return sum*.125;
}
vec3 scatter(vec3 color,vec3 worldRay,float lengthKm,float frontZ,float jitter){
  float phase=max(0.,dot(worldRay,keyDir));
  vec3 ray=worldRay*lengthKm;
  vec4 here=volume(eye[3].xyz+ray);
  float level=luma(color);
  float gain=mix(.32+.85*here.b,.115+1.27*here.b,power);
  float highlight=smoothstep(.5,2.,level);
  color*=mix(gain,1.,highlight);
  // Soft fill where an observer can see into the dark grain of metal.
  if(cloud>.001&&eyeRadius+lengthKm>3.6&&bankFog<.65){
    float deck=smoothstep(3.6,5.8,length((eye[3].xyz+ray).yz))*cloud;
    float gap=cloudBreak(eye[3].xyz+ray);
    color*=mix(vec3(1.),mix(vec3(.47,.54,.61),vec3(1.56,1.40,1.23),gap),
      deck*(1.-smoothstep(.4,2.,level)));
  }
  float fill=power*(1.-smoothstep(.04,1.4,lengthKm));
  color*=1.+fill*.48/(1.+29.*level);
  vec3 glow=vec3(0.);
  float transmit=1.;
  vec3 cool=mix(vec3(.204,.335,.444),vec3(.126,.49,1.16),blue);
  vec3 warm=mix(vec3(.82,.55,.27),vec3(.09,.20,.41),blue)*(.48+.89*pow(phase,4.)+2.75*pow(phase,26.));
  // A dormant cylinder has no sunlight to integrate. One attenuation
  // term replaces 16 volume samples per pixel during the night walk.
  if(bankFog>.64||(cloud>.001&&lengthKm<.016))transmit=exp(-.029*lengthKm);
  else if(power==0.&&cloud==0.&&mist==0.)transmit=exp(-.059*lengthKm);
  else {
    // Short rays see only one or two 250 m voxels. Spend the saved
    // taps on occlusion along the much finer street-scale light field.
    int count=lengthKm<.14?2:lengthKm<.84?5:lengthKm<2.6?9:16;
    if(economy)count=lengthKm<.14?2:lengthKm<.84?4:lengthKm<2.6?6:10;
    float width=1./float(count);
    float corridor=smoothstep(1.2,14.,lengthKm);
    // Between two faces of the cylinder most of the luminous dust
    // sits at the ends of the ray. Spend shorter, steadier steps near
    // those faces and recover the distance through the clear core.
    float bend=.78*corridor*smoothstep(5.4,7.52,eyeRadius);
    float entry=0.;
    float offset=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    for(int j=0;j<count;j++){
      // Decorrelate successive strata. Long rays otherwise align
      // into rings where a 10 km light trough enters the next cell.
      float u=fract(offset+float(j)*.61803399+jitter*.56);
      float q=(float(j)+1.)*width;
      float exitAt=mix(q,q*q*(3.-2.*q),bend);
      float stride=exitAt-entry;
      float t=entry+(.5+mix((jitter-.5)*.45,(u-.5)*(.54-.47*bend),corridor))*stride;
      entry=exitAt;
      vec4 sampleAir=volume(eye[3].xyz+ray*t);
      float remain=exp(-lengthKm*(.009+.13*sampleAir.a)*stride);
      // Forward scattering lights the dust above the six bright trenches.
      float high=sampleAir.r*sampleAir.r;
      vec3 incident=cool*sampleAir.r+warm*sampleAir.g+vec3(.58,.72,.90)*high;
      float fans=high*sampleAir.b*(1.-blue*.46);
      // Droplets pick up the cold centre of each fan. Dust on
      // either side gets the warmer grazing light from the plain.
      incident+=vec3(.52,.72,1.03)*fans*(.51+.8*phase*phase);
      incident+=vec3(.015,.029,.047)*corridor*(.19+.81*sampleAir.b);
      incident+=warm*sampleAir.g*sampleAir.g*(1.-blue)*.50;
      if(cloud>.001&&j%4==1&&eyeRadius+lengthKm>3.6){
        float radial=length((eye[3].xyz+ray*t).yz);
        float deck=smoothstep(3.6,5.8,radial)*cloud;
        if(deck>.001){
          float gap=cloudBreak(eye[3].xyz+ray*t);
          incident+=deck*gap*gap*2.68*vec3(.40,.287,.177)*(.14+sampleAir.g*3.+sampleAir.b*.31);
        }
      }
      glow+=transmit*(1.-remain)*incident;
      transmit*=remain;
    }
  }
  // Resolve the boundary layer separately from the 250 m light
  // field. Clip it against both coastlines and the first visible
  // surface. A view across the axis can cross the shallow layer twice.
  float veil=0.;
  vec3 dust=vec3(0.);
  if(lengthKm>.004&&power>.001&&bankFog<.65){
    vec2 column=lowColumn(eye[3].xyz,ray);
    float path=column.x+column.y;
    if(path>.0001){
      float wet=column.y/path;
      float sunward=phase*phase;
      float tau=.43*(1.-exp(-path*.36))+.108*(1.-exp(-path*2.4));
      // The thin maritime layer has lower contrast than backlit
      // dust over the plain. Keep the 500 m south cliff dark.
      veil=(1.-exp(-tau))*mix(1.,.48,wet)*smoothstep(.004,.045,lengthKm);
      dust=mix(vec3(.095,.148,.183),vec3(.34,.217,.118),sunward);
      dust=mix(dust,vec3(.048,.078,.101),wet);
      dust=mix(dust,vec3(.049,.154,.31),blue);
      // Only the nearby part of a ray can cast urban shafts. The
      // dyke looks out on water and inwards on the dusty streets.
      if(streets>.001&&lengthKm>.007){
        float span=min(.52,lengthKm);
        vec3 nearAir=eye[3].xyz+worldRay*span*.5;
        float sea=1.-smoothstep(coast-.03,coast+.11,abs(nearAir.x));
        float land=1.;
        if(sea>0.){
          float arc=8.*(3.14159265-atan(nearAir.z,-nearAir.y))-island.x;
          float edge=length(vec2(nearAir.x,arc)/island.yz);
          land=1.-sea*smoothstep(.89,1.025,edge);
        }
        float altitude=mix(nearAir.x<0.?decks.x:decks.z,decks.y,sea)-length(nearAir.yz);
        float local=streets*land*(1.-smoothstep(.11,.425,altitude))*smoothstep(.007,.075,lengthKm);
        if(local>.001){
          float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
          float sunlit=litAir(worldRay,span,noise);
          float extent=1.-exp(-span*2.8);
          float forward=.114+.33*sunward+1.08*pow(phase,12.);
          vec3 source=mix(vec3(1.,.715,.414),vec3(.46,.79,1.35),blue);
          glow+=source*(sunlit*forward*extent*.52*local);
          dust*=mix(vec3(1.),vec3(.57,.73,.92)+.54*sunlit,local);
        }
      }
    }
  }
  vec3 tint=vec3(1.);
  if(walkDay>0.){
    // A sightline to the opposite plain crosses less low dust than a
    // grazing ray to a nearer ridge. Use the full chord for colour,
    // so the wall keeps receding as it bends overhead.
    float reach=lengthKm/(lengthKm+.45*decks.x);
    tint+=walkDay*(1.-highlight)*mix(vec3(.064,.004,-.052),vec3(-.20,-.012,.158),reach);
    // Clear the foreground and roll off only the light scattered on
    // long sunward paths. Leave the lamps and lit surfaces intact.
    veil*=1.-.40*walkDay*fill;
    glow/=1.+walkDay*reach*max(0.,luma(glow)-.08);
  }
  // Dark adaptation preserves just the silhouette of the opposite
  // wall. Keep the dormant fans completely out of the night sky.
  vec3 night=vec3(.004,.009,.017)*(1.-transmit);
  vec3 sceneAir=tint*mix(color*transmit+mix(night,glow,power),dust,veil*power);
  // Half-resolution weather must not spread over centimetre-wide rails.
  // In the whiteout use native depth for each glove, tread and helmet.
  if(mist+cloud>.001){
    float gap=max(2.10-eyeRadius,eyeRadius-3.97);
    float x=eye[3].x;
    bool seaRay=min(x,x+ray.x)<coast&&max(x,x+ray.x)>-coast;
    if(bankFog<.48&&(((mist>.001||marine.z>.001)&&seaRay)||(cloud>.001&&lengthKm>gap))){
      float nearEye=1.-smoothstep(0.,.48,bankFog);
      sceneAir=mix(sceneAir,resolveWeather(sceneAir,frontZ),nearEye);
    }
    if(bankFog>.001){
      vec3 draft=eye[3].xyz+worldRay*.016;
      float eddy=texture(turbulence,draft*6.1+vec3(.061,-.09,.15)*wind.z).r-.5;
      float airLight=dot(worldRay,vec3(.085,.026,-.065));
      vec3 pale=vec3(.49,.53,.57)+airLight+.215*eddy;
      sceneAir=mix(sceneAir,pale,1.-exp(-min(lengthKm,.5)*bankFog*(167.+52.*eddy)));
    }
  }
  if(tracking.w>0.){
    // Fade unlit detail beyond the lamp pool, preserving the faint
    // silhouette of the cylinder and the long, converging valley walls.
    sceneAir*=mix(vec3(1.),vec3(.25,.35,.47),smoothstep(.035,.62,lengthKm));
    vec3 origin=vec3(-24.45,-.059,0.);
    vec3 axis=normalize(tracking.xyz-origin);
    vec3 rel=eye[3].xyz-origin;
    float x=dot(axis,rel),d=dot(worldRay,axis);
    vec3 perpendicular=rel-axis*x;
    vec3 off=worldRay-axis*d;
    float k=max(dot(off,off),1.e-7);
    float at=clamp(-dot(off,perpendicular)/k,0.,lengthKm);
    float width=max(.0004,tracking.w*(x+at*d));
    float radial=length(perpendicular+at*off)/width;
    float chord=width*inversesqrt(k);
    float fog=(min(lengthKm,at+chord)-max(0.,at-chord))/width;
    vec3 source=origin-eye[3].xyz;
    float angle=length(worldRay-normalize(source));
    float glare=step(length(source)-.01,lengthKm)*(.29/(1.+5400.*angle*angle)+3.2*exp(-angle*angle*64000.));
    sceneAir+=vec3(1.,.72,.4)*(.009*min(8.,fog)*exp(-2.8*radial*radial)+glare);
  }
  if(signal.w>0.){
    // Integrate inverse square scattering from the moving source along
    // the visible segment of the ray. Fold in a small soft core for the
    // finite optical resolution. The near rail masks the direct glare.
    vec3 centre=signal.xyz-eye[3].xyz;
    float along=dot(centre,worldRay);
    float offset=length(centre-along*worldRay);
    float r=sqrt(offset*offset+.00035);
    float density=(atan(lengthKm-along,r)+atan(along,r))/r;
    vec3 light=vec3(.63,.86,1.);
    sceneAir+=light*signal.w*.0042*density;
    if(along>0.&&along<lengthKm){
      float angle=offset/along;
      float width=max(.0029,2.2*px.y*slope.y);
      float core=9.*exp(-angle*angle/(width*width));
      float haze=1.85/(1.+angle*angle*5800.);
      sceneAir+=signal.w*(vec3(1.,.99,.91)*core+light*haze);
    }
  }
  if(signal.w<0.&&power<1.)sceneAir+=(1.-power)*surveyBeams(eye[3].xyz,worldRay,lengthKm);
  return sceneAir;
}
// Condensation stays on the curved visor. A few drops coalesce and
// slide down the sides as Joe emerges, leaving the centre clear.
uniform vec2 visor;
vec3 condensation(vec3 light,vec2 screen,float scale){
  vec2 coord=(screen-.5)*vec2(px.y/px.x,1.)*scale;
  vec2 tile=floor(coord);
  vec3 seed=fract(tile.xyx*vec3(.1031,.1137,.0973));
  seed+=dot(seed,seed.yzx+33.33);
  vec3 rnd=fract((seed.xxy+seed.yzz)*seed.zyx);
  float edge=smoothstep(.36,1.,2.*length(screen-.5));
  float grow=visor.x*edge*smoothstep(.38,.86,rnd.z);
  if(grow<.03)return light;
  float drift=smoothstep(.26,.76,fract(visor.y*.038+rnd.y))-.5;
  vec2 q=fract(coord)-.5-(rnd.xy-.5)*.52;
  q.y+=drift*.25;
  q/=max(.012,grow*(.021+.105*rnd.x));
  q.y*=.92-.13*drift;
  float r=dot(q,q);
  if(r>1.4)return light;
  float body=1.-smoothstep(.65,1.3,r);
  vec3 reflected=textureLod(lit,clamp(screen+.029*q,.0,1.),2.).rgb;
  vec3 lens=mix(.74*light,clamp(reflected,vec3(0.),vec3(1.1)),.19);
  float glint=exp(-15.*dot(q-.32,q-.32))+.35*max(0.,-q.y);
  return mix(light,lens+vec3(.51,.59,.60)*glint,body*grow*.86);
}
// Extract only the bright tail of the existing HDR mip chain. Limit
// veiling glare from the 10 km diffusers even when a whole pixel is lit.
// Three angular radii remain stable through resizing and budget changes.
uniform float haloLevel;
vec3 glare(float level){
  vec3 c=textureLod(lit,uvScreen,level).rgb;
  float y=luma(c);
  float shoulder=smoothstep(.18,.96,y);
  return c*shoulder/(1.+.23*max(0.,y-1.));
}
void main(){
  vec2 ndc=2.*uvScreen-1.;
  float jitter=hash(gl_FragCoord.xy);
  vec3 pos=surface(uvScreen);
  vec3 dir=mat3(eye)*normalize(pos);
  vec3 base=texture2D(lit,uvScreen).rgb;
  float ao=contact(pos,jitter);
  base*=mix(ao,1.,smoothstep(.32,1.36,luma(base)));
  vec3 c=scatter(base,dir,length(pos),-pos.z,jitter);
  // Dark adaptation brings out the distant contours without burning
  // out a nearby glove, the torch cone or a companion's helmet lens.
  if(pupil>0.){
    float farField=smoothstep(.008,.5,length(pos));
    vec3 lifted=c*(.55+2.85*farField)/(1.+luma(c)*21.);
    c+=lifted*pupil*vec3(.94,.99,1.);
  }
  vec3 bloom=.063*glare(haloLevel)+.058*glare(haloLevel+1.45)+.042*glare(haloLevel+3.);
  c+=bloom*(1.-.64*cloud);
  // A soft, bounded halo at ignition leaves nearby silhouettes legible.
  c+=flare*(vec3(.036,.084,.145)+min(bloom*.7,vec3(.31)))*smoothstep(.0,.36,length(pos));
  if(visor.x>.001){
    c=condensation(c,uvScreen,8.);
    c=condensation(c,uvScreen,17.);
  }
  // Grade in scene-linear light. Let warm crests separate from blue
  // skylight without colouring the flare, black level or whiteout.
  vec2 code=texture2D(adaptation,vec2(.5)).rg;
  float ev=dot(code,vec2(1.,1./255.))*2.-1.;
  float day=power*(1.-blue)*(1.-cloud);
  c*=exp2(ev*power);
  float Y=luma(c);
  vec3 shade=vec3(.78,.94,1.075);
  vec3 sunlit=vec3(1.075,1.008,.93);
  vec3 balance=mix(shade,sunlit,smoothstep(.03,.48,Y));
  c*=mix(vec3(1.),balance,day*(1.-smoothstep(.9,2.,Y)));
  c*=mix(1.,.78+.32*smoothstep(.008,.32,Y),day);
  c*=1.-.17*dot(ndc,ndc);
  c=mix(vec3(luma(c)),c,.81-.075*day);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb=gl_FragColor.rgb*.99+vec3(.012,.016,.019)+.016*(jitter-.5);
}
#endif
`;

// The meter, glare and final pass only read RGB. R11F_G11F_B10F is a
// filterable WebGL 2 format with half the storage of RGBA16F, including
// every mip and every MSAA sample. Weather still needs transmittance in A.
function sceneBuffer(renderer,packed,type){
  const gl=renderer.getContext();
  const supported=format=>gl.getInternalformatParameter(gl.RENDERBUFFER,format,gl.SAMPLES);
  const depth=matchMedia('(pointer: coarse)').matches?null:supported(gl.DEPTH_COMPONENT24);
  function samples(format){
    if(!depth)return 0;
    const color=supported(format);
    return [2,4].find(n=>color?.includes(n)&&depth.includes(n))||0;
  }
  const rgba=samples(type===T.HalfFloatType?gl.RGBA16F:gl.RGBA8);
  const rgb=packed&&rgba?samples(gl.R11F_G11F_B10F):0;
  const output=new T.WebGLRenderTarget(2,2,{
    minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true,
    depthTexture:new T.DepthTexture(2,2,T.UnsignedIntType)
  });
  // Four packed samples plus depth cost more than two RGBA16F samples.
  if(packed&&(!rgba||rgb>0&&rgb<=rgba)){
    // Probe the texture and the multisample attachment once. Preserve
    // antialiasing on drivers that only support it with the RGBA target.
    output.texture.format=T.RGBFormat;
    output.texture.type=T.UnsignedInt101111Type;
    const previous=renderer.getRenderTarget();
    for(const n of rgb?[0,rgb]:[0]){
      output.samples=n;
      renderer.setRenderTarget(output);
      const complete=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
      renderer.setRenderTarget(previous);
      output.dispose();
      if(!complete)break;
      if(n===rgb)return output;
    }
  }
  output.texture.format=T.RGBAFormat;
  output.texture.type=type;
  output.samples=rgba;
  return output;
}

// Interior views share a single HDR render target and the same volume.
export function atmosphere(renderer,model,rig,sun){
  const packed=renderer.extensions.has('EXT_color_buffer_float');
  const highRange=packed||renderer.extensions.has('EXT_color_buffer_half_float');
  const type=highRange?T.HalfFloatType:T.UnsignedByteType;
  const output=sceneBuffer(renderer,packed,type),samples=output.samples;
  const size=new T.Vector2();
  const north=model.projection.referenceRadius,water=north+model.sea.northCliff;
  const decks=new T.Vector3(north,water,water-model.sea.southCliff);
  const lightField=chamber(model,decks);
  const dust=motes(sun);
  const angle=model.stairs.angles[0]*Math.PI/180+model.lights.relativeToStairsX/model.projection.referenceRadius;
  const weatherTarget=new T.WebGLRenderTarget(1,1,{
    type,depthBuffer:false,
    minFilter:T.NearestFilter,magFilter:T.NearestFilter
  });
  let banks,wisps,noise;
  const uniforms={
    economy:{value:false},haloLevel:{value:0},
    decks:{value:decks},coast:{value:model.sea.width*.5},
    island:{value:new T.Vector3(model.island.x,model.island.width*.5,model.island.length*.5)},
    adaptation:{value:null},intoSun:{value:sun.shadow.matrix},sunMap:{value:null},
    keyDir:{value:new T.Vector3()},streets:{value:0},walkDay:{value:0},
    marine:{value:new T.Vector4()},
    visor:{value:new T.Vector2()},firstLight:{value:0},eyeRadius:{value:0},bankFog:{value:0},
    weatherMap:{value:null},weatherSize:{value:new T.Vector2()},
    lampOrigin:{value:rig.sources},lampAim:{value:rig.targets},
    lightAxis:{value:new T.Vector2(Math.cos(angle),Math.sin(angle))},
    turbulence:{value:null},steamMap:{value:null},wind:{value:new T.Vector3()},
    tracking:{value:new T.Vector4(0,0,0,0)},
    pupil:{value:0},power:{value:1},blue:{value:0},mist:{value:0},cloud:{value:0},flare:{value:0},
    signal:{value:new T.Vector4(0,0,0,-1)},
    lit:{value:output.texture},depth:{value:output.depthTexture},air:{value:lightField},
    eye:{value:null},logFar:{value:0},px:{value:new T.Vector2()},slope:{value:new T.Vector2()},lensShift:{value:new T.Vector2()}
  };
  const tri=new T.BufferGeometry();
  tri.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const post=new T.Mesh(tri,new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,depthTest:false,depthWrite:false}));
  const vapour=new T.Mesh(tri,new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,
    defines:{WEATHER:1},depthTest:false,depthWrite:false}));
  vapour.frustumCulled=false;
  const lens=new T.Camera();
  const meter=exposure(renderer,tri,vertexShader,output.texture);
  post.frustumCulled=false;
  // Keep the generated bytes for a later visit. Unbind before disposing
  // or Three will upload even an unused sampler again on the next draw.
  function bindVolume(uniform,texture){
    if(uniform.value===texture)return;
    const old=uniform.value;
    uniform.value=texture;
    old?.dispose();
  }
  function clearWeather(){
    if(!uniforms.weatherMap.value)return;
    uniforms.weatherMap.value=null;
    weatherTarget.dispose();
  }
  return {
    render(scene,camera,state={},pulse){
      uniforms.signal.value.copy(pulse);
      uniforms.pupil.value=state.pupil||0;
      const beam=state.beam;
      if(beam)uniforms.tracking.value.set(beam.x,beam.y,beam.z,state.spring?.012:.0042);
      else uniforms.tracking.value.w=0;
      for(const name of ['power','blue','mist','cloud','flare'])
        uniforms[name].value=state[name]??(name==='power'?1:0);
      const dawn=state.dawn?.time||0;
      uniforms.firstLight.value=dawn;
      const t=state.seconds||0;
      uniforms.visor.value.set(state.condensate||0,t);
      // Changing cloud cover must not multiply the accumulated time.
      const spin=.003*t;
      uniforms.wind.value.set(Math.cos(spin),Math.sin(spin),.041*t);
      renderer.getDrawingBufferSize(size);
      // Keep a dead band between dropping MSAA and restoring it. A resize
      // already discards all attachments, so only invalidate explicitly
      // when the sample count changes at the same drawing-buffer size.
      const quality=state.quality??1;
      if(quality<=.8)uniforms.economy.value=true;
      else if(quality>=.99)uniforms.economy.value=false;
      const economy=uniforms.economy.value;
      const count=economy?0:samples;
      if(count!==output.samples&&output.width===size.x&&output.height===size.y)output.dispose();
      output.samples=count;
      output.setSize(size.x,size.y);
      renderer.setRenderTarget(output);
      dust.render(renderer,scene,camera,state,size);
      renderer.setRenderTarget(null);
      uniforms.eye.value=camera.matrixWorld;
      uniforms.keyDir.value.subVectors(sun.position,sun.target.position).normalize();
      uniforms.sunMap.value=sun.shadow.map.depthTexture;
      uniforms.adaptation.value=meter.sample(camera,lens,state,size);
      uniforms.logFar.value=Math.log2(camera.far+1);
      uniforms.px.value.set(1/size.x,1/size.y);
      const proj=camera.projectionMatrix.elements;
      uniforms.slope.value.set(1/proj[0],1/proj[5]);
      // 0.46 degrees for the inner lobe, capped at high magnification.
      uniforms.haloLevel.value=T.MathUtils.clamp(Math.log2(.004*size.y*proj[5]),0,5.5);
      // Reconstruct off-centre rays too, so zooming toward a fingertip
      // keeps the shafts and wisps registered with the geometry.
      uniforms.lensShift.value.set(proj[8],proj[9]);
      // The unobstructed core and the under-cloud world share the same
      // volume. Inside the deep bank around the stair, a metre-scale
      // Beer-Lambert term takes over. At the centre the transmittance
      // at ten metres is about .19. Skip the distant pass entirely.
      const r=Math.hypot(camera.position.y,camera.position.z),E=T.MathUtils.smoothstep;
      uniforms.eyeRadius.value=r;
      const cover=uniforms.cloud.value,mist=uniforms.mist.value;
      // Fade continuously from the last clouds into free daylight.
      // Keep the original grade for chapter lighting and axial views.
      uniforms.walkDay.value=state.onFoot?
        E(r,decks.z-.64,decks.z-.12)*uniforms.power.value*(1-uniforms.blue.value)*(1-cover)*(1-mist):0;
      const bank=cover*cover*E(Math.abs(camera.position.x),21.1,23.6)*E(r,2.65,2.98)*(1-E(r,3.57,3.81));
      uniforms.bankFog.value=bank;
      uniforms.streets.value=sun.shadow.camera.right<2.1?
        state.power*E(r,6.98,7.42)*(1-cover):0;
      // Unroll relative to the island without a cut through the city.
      // Stop before the first light expedition sees the steam start.
      const {x,y,z}=camera.position,h=1000*(water-r);
      const longitude=Math.atan2(z,y)-model.island.x/north;
      const arc=1000*north*Math.atan2(Math.sin(longitude),Math.cos(longitude));
      const marine=uniforms.power.value*Math.min(1,mist+.48*cover)*
        (1-E(Math.abs(x)-uniforms.coast.value,.09,.156))*
        E(h,-.08,.16)*(1-E(h,62,148))*(1-E(state.ice||0,0,.075));
      uniforms.marine.value.set(arc,h,marine,t);
      const weather=mist>.001||cover>.001;
      bindVolume(uniforms.turbulence,weather?(noise??=vapourNoise()):null);
      let atlas=null;
      if(mist>.001)atlas=dawn>176?(wisps??=firstMist(model)):(banks??=steam(model));
      bindVolume(uniforms.steamMap,atlas);
      // The distant contribution fades to zero at .48. Keep its scratch
      // buffer across a brief skim of the bank, free it in deep fog.
      if(weather&&bank<.48){
        const half=uniforms.weatherSize.value;
        const limit=economy?.4:.5,budget=economy?220000:340000;
        const scale=cover>.001?Math.min(limit,Math.sqrt(budget/(size.x*size.y))):limit;
        half.copy(size).multiplyScalar(scale).ceil();
        weatherTarget.setSize(half.x,half.y);
        renderer.setRenderTarget(weatherTarget);
        renderer.render(vapour,lens);
        renderer.setRenderTarget(null);
        uniforms.weatherMap.value=weatherTarget.texture;
      }else if(!weather||bank>=.65)clearWeather();
      renderer.render(post,lens);
    },
    release(){
      dust.dispose();output.dispose();clearWeather();meter.reset();
      bindVolume(uniforms.steamMap,null);
      bindVolume(uniforms.turbulence,null);
      lightField.dispose();
    }
  };
}
