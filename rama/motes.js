import * as T from './vendor/three.module.min.js';
import {randomStream} from './surfaces.js?v=8';

// A 24 m repeating parcel, at rest in vessel coordinates. Each point
// wraps behind a 12 m radial fade, never at a visible edge of the view.
const vertexShader=`
#include <common>
#include <logdepthbuf_pars_vertex>
uniform vec3 centre,lightDir;
uniform mat4 intoSun;
uniform highp sampler2DShadow direct;
uniform float clock,scale,energy;
attribute float seed;
varying float scatter;
void main(){
  float time=clock*(.23+.21*seed);
  vec3 drift=vec3(sin(time+position.y),cos(.62*time+position.z),sin(.78*time+position.x));
  vec3 delta=mod(position+.11*drift-centre,24.)-12.;
  float d=length(delta);
  vec3 view=mat3(viewMatrix)*delta*.001;
  gl_Position=projectionMatrix*vec4(view,1.);
  #include <logdepthbuf_vertex>
  gl_PointSize=clamp(scale*(1.35+1.85*seed+2.8/max(d,.6)),2.2,5.);
  float range=smoothstep(.7,1.8,d)*(1.-smoothstep(6.,11.9,d));
  vec3 uv=(intoSun*vec4(cameraPosition+delta*.001,1.)).xyz;
  vec3 edge=abs(uv-.5);
  float inside=1.-smoothstep(.46,.5,max(edge.x,max(edge.y,edge.z)));
  float light=texture(direct,uv)*inside;
  float phase=max(0.,dot(delta,lightDir)/max(.01,d));
  float forward=.09+.52*pow(phase,4.)+.68*pow(phase,21.);
  scatter=energy*light*range*forward*(.16+.84*seed*seed);
}`;

const fragmentShader=`
#include <logdepthbuf_pars_fragment>
uniform vec3 tint;
varying float scatter;
void main(){
  #include <logdepthbuf_fragment>
  vec2 offset=gl_PointCoord*2.-1.;
  float r2=dot(offset,offset);
  gl_FragColor=vec4(tint*scatter*exp(-4.7*r2)*(1.-smoothstep(.58,1.,r2)),1.);
}`;

export function motes(sun){
  const uniforms={
    centre:{value:new T.Vector3()},lightDir:{value:new T.Vector3()},
    intoSun:{value:sun.shadow.matrix},direct:{value:null},
    clock:{value:0},scale:{value:1},energy:{value:0},tint:{value:new T.Vector3()}
  };
  function build(){
    const count=448,random=randomStream(3079);
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.BufferAttribute(Float32Array.from({length:3*count},()=>24*random()),3));
    geometry.setAttribute('seed',new T.BufferAttribute(Float32Array.from({length:count},random),1));
    const points=new T.Points(geometry,new T.ShaderMaterial({
      uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false,
      blending:T.AdditiveBlending,toneMapped:false
    }));
    points.frustumCulled=false;
    // Three creates the depth texture in the first shadow pass.
    points.onBeforeRender=()=>{
      uniforms.direct.value=sun.shadow.map?.depthTexture??null;
      if(!uniforms.direct.value)uniforms.energy.value=0;
    };
    return points;
  }
  let points;
  return {
    render(renderer,scene,camera,state,size){
      const {x,y,z}=camera.position,E=T.MathUtils.smoothstep;
      const floor=8+.05*E(x,-5.02,-4.98)-.5*E(x,4.98,5.02);
      const near=1-E(floor-Math.hypot(y,z),.058,.19);
      const clear=1-E(Math.max(state.cloud||0,state.mist||0),.1,.77);
      const energy=near*clear*state.power*(1-E(camera.zoom,1,1.36));
      if(!state.airborne||!(energy>.01))return renderer.render(scene,camera);
      points??=build();
      uniforms.centre.value.set(x*1000%24,y*1000%24,z*1000%24);
      uniforms.lightDir.value.subVectors(sun.position,sun.target.position).normalize();
      uniforms.clock.value=state.seconds||0;
      uniforms.scale.value=Math.sqrt(size.y/850);
      uniforms.energy.value=energy;
      const blue=state.blue||0;
      uniforms.tint.value.set(1-.55*blue,.81,.56+.58*blue);
      // One transparent draw after opaque surfaces in the original
      // depth buffer. No second full-screen MSAA resolve or mip chain.
      scene.add(points);
      try{renderer.render(scene,camera);}finally{scene.remove(points);}
    },
    dispose(){
      points?.geometry.dispose();
      points?.material.dispose();
      points=undefined;
      uniforms.direct.value=null;
    }
  };
}
