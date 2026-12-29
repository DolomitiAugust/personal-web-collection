import * as T from '../vendor/three.module.min.js';

// Soft ambient occlusion in orthographic view. One screen pixel spans
// the same distance at every depth, including in the dimension drawing.
const fragmentShader=`
uniform sampler2D depth, surface;
uniform vec2 pixel;
uniform float stepKm, rangeKm;
varying vec2 coord;
float at(vec2 uv){return texture2D(depth,uv).x;}
void main(){
  float z=at(coord);
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec3 p=vec3(gl_FragCoord.xy*stepKm,-rangeKm*z);
  vec3 n=normalize(cross(dFdx(p),dFdy(p)));
  vec2 v=coord-vec2(.34,.79);
  vec3 col=vec3(.079,.095,.116)*max(.1,1.-.94*length(v))+.004;
  vec4 pixelColor=texture2D(surface,coord);
  float shade=1.;
  if(z<1.){
    vec2 d=vec2(cos(6.283*jitter),sin(6.283*jitter));
    float ao=0.;
    float radius=min(2.7,90.*stepKm);
    for(int k=0;k<24;k++){
      float t=(float(k)+.5)/24.;
      vec2 q=d*(1.5+t*t*radius/stepKm);
      vec3 delta=vec3(q*stepKm,(z-at(coord+q*pixel))*rangeKm);
      float len=length(delta);
      ao+=max(0.,dot(delta,n)/len-.04)*(1.-smoothstep(radius*.18,radius,len));
      d=mat2(-.7374,.6755,-.6755,-.7374)*d;
    }
    shade=exp(-ao*.173);
  }
  gl_FragColor=vec4(pixelColor.rgb*shade+col*(1.-pixelColor.a),1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(jitter-.5)*.009;
}`;

export function studio(renderer,scene){
  renderer.setClearColor(0,0);
  const gl=renderer.getContext();
  const target=new T.WebGLRenderTarget(1,1,{
    depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),
    samples:matchMedia('(pointer:coarse)').matches?0:Math.min(4,gl.getParameter(gl.MAX_SAMPLES))
  });
  const uniforms={depth:{value:target.depthTexture},surface:{value:target.texture},
    pixel:{value:new T.Vector2()},stepKm:{value:0},rangeKm:{value:0}};
  const post=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,fragmentShader,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position,1.);}'
  }));
  post.frustumCulled=false;
  const lens=new T.Camera(),size=new T.Vector2();
  const light=(color,intensity,x,y,z)=>{
    const lamp=new T.DirectionalLight(color,intensity);
    lamp.position.set(x,y,z);
    scene.add(lamp);
    return lamp;
  };
  scene.add(new T.HemisphereLight(0xfffbf3,0xbfcde4,.72));
  const key=light(0xfff5e8,2.7,-23,40,-6);
  light(0xd5e5ff,.65,8,2,32);
  light(0xfef8ef,.47,12,-10,-21);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  key.castShadow=true;
  key.shadow.mapSize.set(2048,2048);
  key.shadow.normalBias=.017;
  key.shadow.bias=-.0002;
  key.shadow.radius=4;
  Object.assign(key.shadow.camera,{left:-29,right:29,top:29,bottom:-29,near:5,far:92});
  key.shadow.camera.updateProjectionMatrix();
  return camera=>{
    renderer.getDrawingBufferSize(size);
    target.setSize(size.x,size.y);
    uniforms.pixel.value.set(1/size.x,1/size.y);
    uniforms.stepKm.value=(camera.right-camera.left)/size.x;
    uniforms.rangeKm.value=camera.far-camera.near;
    renderer.setRenderTarget(target);
    renderer.render(scene,camera);
    renderer.setRenderTarget(null);
    renderer.render(post,lens);
  };
}
