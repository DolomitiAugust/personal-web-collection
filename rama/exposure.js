// Centre-weighted metering of the existing linear HDR mip chain. Only
// two 1×1 pixels survive between frames. No readback stalls the CPU.
import * as T from './vendor/three.module.min.js';

const meterShader=`
uniform sampler2D lit,previous;
uniform float level,dt,activeLight;
void main(){
  float total=0.;
  for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){
    vec2 uv=.5+vec2(float(i),float(j))*.185;
    vec3 rgb=textureLod(lit,uv,level).rgb;
    // Geometric mean with clamped highlights. A thin strip of sun
    // crossing a doorway should never black out an entire street.
    float value=dot(rgb,vec3(.2126,.7152,.0722));
    float w=float((3-abs(i))*(3-abs(j)));
    total+=w*log2(clamp(value,.018,1.55));
  }
  float target=clamp((log2(.157)-total/81.)*.31,-.68,.62)*activeLight;
  vec2 old=texture2D(previous,vec2(.5)).rg;
  float stops=dot(old,vec2(1.,1./255.))*2.-1.;
  // Pupils contract faster than they dilate. Negative dt means a cut.
  float blend=dt<0.?1.:1.-exp(-dt*(target<stops?4.8:1.62));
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
      uniforms.level.value=Math.max(0,Math.log2(Math.min(size.x,size.y)/5));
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
