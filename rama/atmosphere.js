import * as T from './vendor/three.module.min.js';
import {randomStream} from './surfaces.js';

// Cache the stationary light field in vessel space. X covers 50 km, YZ
// cover the inhabited cylinder. R/G hold two light colours, B the fraction
// of direct light, A the density of the air. One voxel spans about 250 m.
function chamber(data){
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
    return [7.8*Math.cos(a),7.8*Math.sin(a)];
  });
  const edge=data.sea.width/2+data.lights.shoreGap;
  for(let k=0;k<n;k++)for(let j=0;j<n;j++){
    const y=18*((j+.5)/n-.5),z=18*((k+.5)/n-.5),r=Math.hypot(y,z);
    // Light from the sunset-side valley shines through the humid air.
    // Distance measured along the beam and across its spreading penumbra.
    const [sy,sz]=troughs[2], fall=(sy-y+z-sz)*.5, side=(y-sy+z-sz)*.707;
    const sheet=Math.exp(-((side/(.35+.195*Math.max(0,fall)))**2)-Math.max(0,fall)*.14)*sat(fall+.6);
    let dyz=Infinity;
    for(const [a,b] of troughs)dyz=Math.min(dyz,(y-a)**2+(z-b)**2);
    for(let i=0;i<nx;i++){
      const p=4*(i+nx*(j+n*k)),x=50*((i+.5)/nx-.5),ax=Math.abs(x);
      const dx=Math.max(0,edge-ax,ax-edge-data.lights.length);
      const lamp=1/(1+.44*(dyz+dx*dx));
      const origin=x+fall*1.5;
      const rays=sheet*sat((origin-edge)*.8)*sat((edge+data.lights.length-origin)*.8)*
        (.55+noise(origin*1.16,side*.78)*.72+.32*noise(origin*.55,side));
      // Planes perpendicular to the principal light. The broad shafts
      // remain stationary as the eye turns and crosses the axis.
      const u=.55*x-.825*y,v=.707*(z+y);
      const g=noise(u*.24,v*.28)+.55*noise(u*.73,v*.72)+.22*noise(u*2,v*2);
      const beam=sat(.49+g*1.25);
      const mist=noise(.43*x+z*.22,(r-6)*2.3)+.46*noise(x*1.2+z,.9*y-z);
      const marine=Math.exp(-.026*x*x)*Math.exp(-((r-7.7)**2)*1.4);
      field[p]=255*sat(.064+.68*lamp+.047*beam+.068*mist);
      field[p+1]=255*sat(.016+.32*beam**3+.14*lamp+.16*marine*beam+1.9*rays);
      field[p+2]=255*sat(.19+.90*beam+.27*lamp+.52*rays);
      field[p+3]=255*sat(.35+marine*.32+mist*(.19+.25*marine));
    }
  }
  const map=new T.Data3DTexture(new Uint8Array(field.buffer),nx,n,n);
  map.format=T.RGBAFormat;map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true;
  return map;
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
uniform vec2 px, slope;
uniform float logFar;
varying vec2 uvScreen;
const vec3 mainDir=normalize(vec3(21.,14.,-14.));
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
  return vec3((2.*uv-1.)*slope,-1.)*z;
}
float contact(vec3 p,float jitter){
  vec3 normal=cross(dFdx(p),dFdy(p));
  normal*=inversesqrt(max(dot(normal,normal),1.e-35));
  float sum=0.;
  vec2 dir=vec2(cos(jitter*6.283),sin(jitter*6.283));
  float radius=clamp(.09*-p.z,.00035,.12);
  for(int i=0;i<8;i++){
    float f=(float(i)+.75)*.125;
    vec2 offset=dir*(1.5+f*f*30.)*px;
    vec3 d=surface(uvScreen+offset)-p;
    float len=length(d);
    float height=dot(d,normal)/max(len,.000001);
    sum+=max(height-.07,0.)*(1.-smoothstep(radius*.12,radius,len));
    dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
  }
  return exp(-.47*sum);
}
vec4 volume(vec3 p){
  return texture(air,p/vec3(50.,18.,18.)+.5);
}
vec3 scatter(vec3 color,vec3 worldRay,float lengthKm,float jitter){
  float phase=max(0.,dot(worldRay,mainDir));
  vec3 ray=worldRay*lengthKm;
  vec4 here=volume(eye[3].xyz+ray);
  color*=mix(.32+.85*here.b,1.,smoothstep(.5,2.,luma(color)));
  vec3 glow=vec3(0.);
  float transmit=1.;
  vec3 cool=vec3(.13,.245,.33);
  vec3 warm=vec3(.64,.42,.221)*(.48+.89*pow(phase,4.)+2.75*pow(phase,26.));
  for(int j=0;j<16;j++){
    float t=(float(j)+.5+(jitter-.5)*.38)/16.;
    vec4 sampleAir=volume(eye[3].xyz+ray*t);
    float remain=exp(-lengthKm*(.012+.108*sampleAir.a)/16.);
    vec3 incident=cool*sampleAir.r+warm*sampleAir.g;
    glow+=transmit*(1.-remain)*incident;
    transmit*=remain;
  }
  // The lowest layer is thinner than a voxel. Integrate a short stretch
  // separately so successive rows of buildings recede into the light.
  vec3 nearAir=eye[3].xyz+worldRay*min(.5,lengthKm)*.65;
  float floorR=8.+.05*smoothstep(-5.1,-4.9,nearAir.x)-.5*smoothstep(4.96,5.04,nearAir.x);
  float low=smoothstep(floorR-.28,floorR,length(nearAir.yz));
  float veil=low*(.09*(1.-exp(-lengthKm*3.))+.155*(1.-exp(-lengthKm*.33)));
  vec3 dust=mix(vec3(.066,.10,.122),vec3(.235,.154,.078),phase*phase);
  return mix(color*transmit+glow,dust,veil);
}
vec3 glare(float level){
  vec3 c=textureLod(lit,uvScreen,level).rgb;
  return c*smoothstep(.11,.85,luma(c));
}
void main(){
  vec2 ndc=2.*uvScreen-1.;
  float jitter=hash(gl_FragCoord.xy);
  vec3 pos=surface(uvScreen);
  vec3 dir=mat3(eye)*normalize(pos);
  vec3 base=texture2D(lit,uvScreen).rgb;
  float ao=contact(pos,jitter);
  base*=mix(ao,1.,smoothstep(.22,1.,luma(base)));
  vec3 c=scatter(base,dir,length(pos),jitter);
  c+=.036*glare(2.5)+.055*glare(4.)+.077*glare(5.5);
  c*=1.-.21*dot(ndc,ndc);
  c=mix(vec3(luma(c)),c,.81);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb=gl_FragColor.rgb*.99+vec3(.012,.016,.019)+.016*(jitter-.5);
}`;

// Only the roaming camera allocates a depth target. The regular atlas
// views keep their original materials, lights and direct rendering path.
export function atmosphere(renderer,model){
  const highRange=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float');
  // A multisampling limit does not guarantee that the float attachment
  // and depth buffer share that sample count. Avoid extra buffers on touch.
  const gl=renderer.getContext();
  let samples=0;
  if(!matchMedia('(pointer: coarse)').matches){
    const supported=format=>gl.getInternalformatParameter(gl.RENDERBUFFER,format,gl.SAMPLES);
    const color=supported(highRange?gl.RGBA16F:gl.RGBA8),depth=supported(gl.DEPTH_COMPONENT24);
    samples=[2,4].find(n=>color?.includes(n)&&depth?.includes(n))||0;
  }
  const size=new T.Vector2();
  const lightField=chamber(model);
  const output=new T.WebGLRenderTarget(1,1,{
    type:highRange?T.HalfFloatType:T.UnsignedByteType,
    minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true,
    depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),
    samples
  });
  const uniforms={
    lit:{value:output.texture},depth:{value:output.depthTexture},air:{value:lightField},
    eye:{value:null},logFar:{value:0},px:{value:new T.Vector2()},slope:{value:new T.Vector2()}
  };
  const tri=new T.BufferGeometry();
  tri.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const post=new T.Mesh(tri,new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,depthTest:false,depthWrite:false}));
  const lens=new T.Camera();
  post.frustumCulled=false;
  return {
    render(scene,camera){
      renderer.getDrawingBufferSize(size);
      output.setSize(size.x,size.y);
      renderer.setRenderTarget(output);
      renderer.render(scene,camera);
      renderer.setRenderTarget(null);
      uniforms.eye.value=camera.matrixWorld;
      uniforms.logFar.value=Math.log2(camera.far+1);
      uniforms.px.value.set(1/size.x,1/size.y);
      const proj=camera.projectionMatrix.elements;
      uniforms.slope.value.set(1/proj[0],1/proj[5]);
      renderer.render(post,lens);
    },
    release(){output.dispose();}
  };
}
