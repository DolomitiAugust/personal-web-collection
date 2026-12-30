import * as T from './vendor/three.module.min.js';
import {randomStream} from './surfaces.js?v=8';

// The six swell amplitudes total 107 mm. Allow the full 45% cliff
// return and 65% cloud gain underneath the air shared with the viewer.
const crest=8.05-.00026,dryAir=8.05-.0009;

export function dustEnergy({x,y,z},state,zoom=1){
  if(!state.airborne||!state.power)return 0;
  const E=T.MathUtils.smoothstep,r=Math.hypot(y,z);
  const floor=8+.05*E(x,-5.02,-4.98)-.5*E(x,4.98,5.02);
  const near=1-E(floor-r,.058,.19);
  const dry=(1-E(r,dryAir,crest))*(1-E(state.ice||0,.13,.72));
  const clear=1-E(Math.max(state.cloud||0,state.mist||0),.1,.77);
  return near*dry*clear*state.power*(1-E(zoom,1,1.35));
}

// An axial draft through a repeating 24 m parcel. Project each eddy
// into the local gravity frame at its own anchor, independent of gaze.
// The cross-stream excursion stays below 1 m so a wrap at 12 m occurs
// where the particle has already vanished.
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
  vec3 delta=mod(position-centre,24.)-12.;
  vec3 anchor=cameraPosition+delta*.001;
  vec2 down=normalize(anchor.yz);
  vec2 along=vec2(-down.y,down.x);
  // Slightly denser filaments wheel together. Heavy flecks ride
  // lower in a curl and catch light as they turn through it.
  float sheet=dot(anchor,vec3(187.,-418.,287.))+.09*clock;
  float curl=dot(anchor,vec3(-263.,394.,535.))-.156*clock+.5*sin(sheet);
  float turn=6.2831853*seed+clock*(.27+.39*seed);
  delta.yz+=along*(.73*sin(curl)+.11*cos(turn))
           +down*(.29*cos(curl)+.08*sin(turn)+.12*seed);
  float d=length(delta);
  vec3 view=mat3(viewMatrix)*delta*.001;
  gl_Position=projectionMatrix*vec4(view,1.);
  #include <logdepthbuf_vertex>
  gl_PointSize=clamp(scale*(1.78+1.96*seed+2.4/max(d,.6)),2.6,5.2);
  float range=smoothstep(.6,1.7,d)*(1.-smoothstep(6.,10.95,d));
  vec3 world=cameraPosition+delta*.001;
  range*=1.-smoothstep(${dryAir},${crest},length(world.yz));
  vec3 uv=(intoSun*vec4(world,1.)).xyz;
  vec3 edge=abs(uv-.5);
  float inside=1.-smoothstep(.46,.5,max(edge.x,max(edge.y,edge.z)));
  float light=texture(direct,uv)*inside;
  float phase=max(0.,dot(delta,lightDir)/max(.01,d));
  // Diffuse light reaches between the ring walls even where a
  // direct ray to the nearest illuminated valley is blocked.
  float forward=.13+.47*pow(phase,4.)+.62*pow(phase,21.);
  float gleam=(.76+.24*sin(turn))*(.73+.27*cos(sheet));
  scatter=energy*range*gleam*(.16+.84*seed*seed)*(.065+light*forward);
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
    const count=832,random=randomStream(3079);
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
      const energy=dustEnergy(camera.position,state,state.zoom??camera.zoom);
      if(!(energy>.01))return renderer.render(scene,camera);
      const {x,y,z}=camera.position;
      points??=build();
      const t=state.seconds||0;
      uniforms.centre.value.set((x*1000-.103*t)%24,y*1000%24,z*1000%24);
      uniforms.lightDir.value.subVectors(sun.position,sun.target.position).normalize();
      uniforms.clock.value=t;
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
