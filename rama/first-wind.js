import * as T from './vendor/three.module.min.js';
import {place} from './shore.js?v=16';

function reflection(){
  // A specular catch on the near face of the central tower. Additive
  // optics respect the depth of any foreground island structures.
  const geometry=new T.PlaneGeometry(1,1);
  const material=new T.ShaderMaterial({
    uniforms:{energy:{value:0}},depthWrite:false,transparent:true,blending:T.AdditiveBlending,
    vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec2 v;
      void main(){
        v=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      varying vec2 v;
      uniform float energy;
      void main(){
        #include <logdepthbuf_fragment>
        float r=dot(v,v);
        float star=3.4*exp(-r*1680.)+.36*exp(-r*47.)+
          .62*exp(-abs(v.y)*196.-abs(v.x)*5.)+.18*exp(-abs(v.x)*174.-abs(v.y)*6.);
        gl_FragColor=vec4(vec3(1.,.85,.64)*energy*star,1.);
      }`
  });
  const spark=new T.Mesh(geometry,material);
  spark.name='Reflected searchlight';
  spark.position.copy(place(0,0,-437)).setX(-.161);
  spark.scale.set(.53,.32,1);
  return spark;
}
function specks(){
  const geometry=new T.BufferGeometry(),points=new Float32Array(3*125),start=[];
  let seed=1548;
  function rand(){seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296;}
  for(let i=0;i<points.length;i+=3)start.push(.6+6*rand(),-1.3+2.8*rand(),12*rand());
  const pos=new T.BufferAttribute(points,3);
  geometry.setAttribute('position',pos);
  const motes=new T.Points(geometry,new T.PointsMaterial({color:0xffe4b4,size:.000009,
    transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
  motes.name='First breeze';motes.frustumCulled=false;
  const rotation=new T.Matrix4();
  function drift(p){
    motes.position.copy(p.eye);
    const ahead=p.forward.clone(),right=ahead.clone().cross(p.up);
    motes.quaternion.setFromRotationMatrix(rotation.makeBasis(ahead,p.up,right));
    const t=p.time-213;
    motes.material.opacity=.36*p.wind;
    for(let i=0;i<points.length;i+=3){
      const x=start[i],phase=start[i+2];
      const w=(phase+(.32+.12*x)*t*p.wind)%12-6;
      points[i]=x*.001;
      points[i+1]=(start[i+1]+.075*Math.sin(1.8*t+phase))*.001;
      points[i+2]=w*.001;
    }
    pos.needsUpdate=true;
  }
  return {motes,drift};
}
export function shoreAir(scene,camera){
  let spark,dust;
  return p=>{
    const shine=p&&p.time>77&&p.time<82;
    if(shine&&!spark){spark=reflection();scene.add(spark);}
    if(spark)spark.visible=!!shine;
    if(shine){
      spark.quaternion.copy(camera.quaternion);
      spark.material.uniforms.energy.value=4.2*Math.exp(-(((p.time-79.4)/.29)**2));
    }
    if(p?.wind&&!dust){dust=specks();scene.add(dust.motes);}
    if(dust)dust.motes.visible=!!p?.wind;
    if(p?.wind)dust.drift(p);
  };
}
