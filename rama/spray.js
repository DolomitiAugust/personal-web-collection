import * as T from './vendor/three.module.min.js';
import {gravity} from './mechanics.js?v=11';
import {randomStream} from './surfaces.js?v=8';
import {sampleSwell} from './swell.js?v=25';

const {PI,sin,cos,hypot}=Math,E=T.MathUtils.smoothstep;
const reach=56,life=1.18,drops=12;

// One batch for the fine drops and the slower sheets of suspended spray.
// Size is in metres. Fade unresolved highlights instead of allowing a
// pinprick of light to grow to a metre when viewed from far away.
function batch(capacity){
  const buffer=new T.InterleavedBuffer(new Float32Array(capacity*5),5).setUsage(T.DynamicDrawUsage);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.InterleavedBufferAttribute(buffer,3,0));
  geometry.setAttribute('sizeAlpha',new T.InterleavedBufferAttribute(buffer,2,3));
  const uniforms={height:{value:1},light:{value:new T.Vector3()}};
  const points=new T.Points(geometry,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      uniform float height;
      attribute vec2 sizeAlpha;
      varying float opacity;
      void main(){
        vec4 view=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*view;
        #include <logdepthbuf_vertex>
        float px=.0005*height*projectionMatrix[1][1]*sizeAlpha.x/max(-view.z,.0001);
        gl_PointSize=clamp(px,1.75,100.);
        opacity=sizeAlpha.y*min(1.,px/1.75);
      }`,
    fragmentShader:`
      #include <logdepthbuf_pars_fragment>
      varying float opacity;
      uniform vec3 light;
      void main(){
        #include <logdepthbuf_fragment>
        vec2 f=gl_PointCoord*2.-1.;
        float edge=max(0.,1.-dot(f,f));
        gl_FragColor=vec4(light,opacity*edge*edge*edge*(.72+.28*sin(13.*f.x+sin(8.*f.y))));
      }`
  }));
  const viewport=new T.Vector4();
  points.onBeforeRender=renderer=>{uniforms.height.value=renderer.getCurrentViewport(viewport).w;};
  points.name='Shore spray';
  points.frustumCulled=false;
  return points;
}

export function seaSpray(vessel,model){
  const R=model.projection.referenceRadius,radius=1000*(R+model.sea.northCliff);
  const g=1000*gravity(radius*.001),datum=model.island.x/R,half=model.sea.width*500;
  const a=model.island.width*500,b=model.island.length*radius/(2*R);
  const span=1+Math.ceil(Math.asin(reach/a)*32768/(2*PI));
  let points;
  function update(camera,clock,strength,{power=1,blue=0}={}){
    if(points)points.visible=false;
    if(!(power*strength>.01))return;
    const eye=camera.position,cx=1000*eye.x,h=radius-1000*hypot(eye.y,eye.z);
    if(Math.abs(h)>=reach)return;
    const theta=Math.atan2(eye.z,eye.y)-datum;
    const cs=radius*Math.atan2(sin(theta),cos(theta));
    const cliff=Math.abs(Math.abs(cx)-half)<reach;
    if(!cliff&&Math.abs(hypot(cx/a,cs/b)-1)*a>=reach)return;
    if(!points){
      points=batch((2*span+1)*drops);
      vessel.add(points);
    }
    const data=points.geometry.attributes.position.data;
    let n=0;
    // Fixed, periodic launch sites on the cliff and the elliptical dyke.
    // Reconstruct the last impact from the water clock, even after a seek.
    const sites=cliff?65536:32768,step=2*PI/sites;
    const centre=Math.round((cliff?cs/radius:Math.atan2(cs/b,cx/a))/step);
    const count=cliff?1+Math.ceil(reach/(radius*step)):span;
    for(let i=centre-count;i<=centre+count;i++){
      const id=(i+sites)%sites,seed=Math.imul(2654435761,id);
      const random=randomStream(seed^(seed>>>16));
      const angle=(i+.65*(random()-.5))*step;
      const x=cliff?Math.sign(cx)*half:a*cos(angle),s=cliff?radius*angle:b*sin(angle);
      const d=hypot(x-cx,s-cs,h);
      if(d>=reach)continue;
      // The pier and the last stair already occupy the waterline.
      if(cliff?x<0&&s> -86&&s< -78:x<0&&Math.abs(s)<12)continue;
      const delay=random()*life;
      const tick=Math.floor((clock+delay)/life),start=tick*life-delay;
      const [level,,,wash]=sampleSwell(x,s,start,strength);
      if(wash<=.36)continue;
      const burst=randomStream(seed+Math.imul(tick,1013904223));
      // The tip stations are closer together than those along the flanks.
      const width=cliff?1:hypot(a*sin(angle),b*cos(angle))/b;
      const energy=width*E(wash,.36,.82)*(1-E(d,32,reach))*E(d,.3,1.4);
      const normal=cliff?(x<0?0:PI):Math.atan2(s/(b*b),x/(a*a));
      const nx=cos(normal),ns=sin(normal),age=clock-start;
      for(let j=0;j<drops;j++){
        const fine=j<5,delay=.11*burst(),t=age-delay;
        const v=(.69+.76*burst()+.52*wash)*Math.sqrt(strength);
        const u=fine?t/(life-delay):t*g/(2*v);
        const run=.06+t*(.14+.56*burst()),side=(burst()-.5)*(.41+.83*t);
        const size=fine?.16+.32*u+.18*burst():.005+.013*burst();
        if(u<=0||u>=1)continue;
        // Large drops fall back under the local centrifugal acceleration.
        // The smaller fraction hangs briefly in the rising air.
        const lift=fine?v*t*(.52-.40*u):t*(v-.5*g*t);
        const r=(radius-level-lift)*.001,angle=datum+(s+ns*run+nx*side)/radius;
        const alpha=energy*sin(PI*u)*(fine?.065:.80);
        data.array[n++]=.001*(x+nx*run-ns*side);
        data.array[n++]=r*cos(angle);
        data.array[n++]=r*sin(angle);
        data.array[n++]=size;
        data.array[n++]=alpha;
      }
    }
    if(!n)return;
    data.clearUpdateRanges();
    data.addUpdateRange(0,n);
    data.needsUpdate=true;
    points.material.uniforms.light.value.set(.69-.37*blue,.81,.78+.33*blue).multiplyScalar(power);
    points.geometry.setDrawRange(0,n/5);
    points.visible=true;
  }
  return {update,dispose(){
    if(!points)return;
    vessel.remove(points);
    points.geometry.dispose();
    points.material.dispose();
    points=undefined;
  }};
}
