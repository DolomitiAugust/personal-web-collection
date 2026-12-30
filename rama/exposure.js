// Centre-weighted metering of the existing linear HDR mip chain. Only
// two 1×1 pixels survive between frames. No readback stalls the CPU.
import * as T from './vendor/three.module.min.js';

const meterShader=`
uniform sampler2D lit,previous;
uniform float level,dt,activeLight;
void main(){
  float total=0.,crest=0.,area=0.;
  for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){
    vec2 uv=.5+vec2(float(i),float(j))*.185;
    vec3 rgb=textureLod(lit,uv,level).rgb;
    float value=dot(rgb,vec3(.2126,.7152,.0722));
    float w=float((3-abs(i))*(3-abs(j)));
    float ev=log2(clamp(value,.018,1.55));
    total+=w*ev;
    crest+=w*max(0.,ev-log2(.28));
    // Measure coverage without centre weights. A thin lamp moving
    // through the middle of the frame still takes up very little sky.
    area+=smoothstep(.38,1.15,value);
  }
  float mean=total/81.;
  float shade=1.-smoothstep(log2(.15),log2(.46),mean);
  float broad=smoothstep(.04,.32,area/25.);
  // In shade discount the brightest part of isolated lamps. As an
  // opening fills the view reserve up to .18 stops for the street.
  float trim=shade*mix(.24*crest/81.,-.18,broad);
  float target=clamp((log2(.157)-mean)*.31+trim,-.74,.62)*activeLight;
  vec2 old=texture2D(previous,vec2(.5)).rg;
  float stops=dot(old,vec2(1.,1./255.))*2.-1.;
  // Fast contraction into light, slower dilation in shade. Small
  // ripples use the same rate in both directions to avoid pumping.
  float rate=mix(1.72,4.8,smoothstep(.04,.28,stops-target));
  float blend=dt<0.?1.:1.-exp(-dt*rate);
  stops=mix(stops,target,blend);
  float encoded=(.5+.5*stops)*255.;
  gl_FragColor=vec4(floor(encoded)/255.,fract(encoded),0.,1.);
}`;

export function exposure(renderer,geometry,vertexShader,lit){
  const targets=Array.from({length:2},()=>new T.WebGLRenderTarget(1,1,{
    minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:false
  }));
  const uniforms={lit:{value:lit},previous:{value:null},level:{value:0},
    dt:{value:-1},activeLight:{value:1}};
  const meter=new T.Mesh(geometry,new T.ShaderMaterial({
    uniforms,vertexShader,fragmentShader:meterShader,
    depthTest:false,depthWrite:false,toneMapped:false
  }));
  meter.frustumCulled=false;
  const here=new T.Vector3(),view=new T.Quaternion();
  let last,slot=0;
  return {
    sample(camera,lens,state,size){
      const now=state.frameTime,elapsed=(now-last)*.001;
      const cut=state.instant||!(elapsed>=0&&elapsed<.8)||
        here.distanceToSquared(camera.position)>.0225||Math.abs(view.dot(camera.quaternion))<.8;
      last=now;here.copy(camera.position);view.copy(camera.quaternion);
      uniforms.dt.value=cut?-1:Math.min(elapsed,.25);
      // Cover the gaps between taps on the longer axis without
      // averaging away a doorway on ultrawide displays.
      const span=Math.min(Math.sqrt(size.x*size.y),1.33*Math.min(size.x,size.y));
      uniforms.level.value=Math.max(0,Math.log2(span/5));
      uniforms.activeLight.value=state.power*(1-.86*state.cloud)*(1-.66*state.mist);
      uniforms.previous.value=targets[slot].texture;
      slot=1-slot;
      renderer.setRenderTarget(targets[slot]);
      renderer.render(meter,lens);
      renderer.setRenderTarget(null);
      return targets[slot].texture;
    },
    reset(){last=undefined;for(const target of targets)target.dispose();}
  };
}
