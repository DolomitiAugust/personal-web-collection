import * as T from './vendor/three.module.min.js';
import {coast,omega} from './mechanics.js?v=11';
import {bowlDepth} from './poles.js?v=7';
import {randomStream} from './surfaces.js';

// Ch. 21, shots 47–54. Five terraces down, 3–4 km from the curtain.
// The camera rests on the actual 10 m wide fifth landing.
export const cascadeView=[-23.88477,Math.PI+.0025,.475,-.157,0];
// A tall display looks along the arc from farther round the same terrace.
export const cascadePortrait=[-23.88477,Math.PI-1.55,-1.022,.237,0];
const V=(...xyz)=>new T.Vector3(...xyz);
const {cos,sin,sqrt,PI}=Math;
// Source position and radial speed inferred, in km and km/s.
const sourceX=-20.43,sourceR=3.07,sourceA=PI+.05,outward=.071;

// A packet leaves the underside of the cloud already falling. Measure
// its time of impact against the same ellipsoid as the northern bowl.
function stream(data,x,r,a,speed){
  const p=V(x,r*cos(a),r*sin(a)),v=V(0,speed*cos(a),speed*sin(a));
  const h=(x+data.projection.length*.5)/bowlDepth;
  const rim=data.projection.referenceRadius*sqrt(1-h*h);
  const q=speed*speed+(omega*r)**2,b=speed*r;
  const duration=(sqrt(b*b+q*(rim*rim-r*r))-b)/q;
  function path(t){
    const pos=p.clone(),vel=v.clone();
    coast(pos,vel,t);
    return {pos,vel};
  }
  return {duration,path};
}

// Merge closed cross sections into one mesh. Time of flight is the
// longitudinal texture coordinate, so the silver threads accelerate
// and stretch with the water, even looking across the stream.
function ribbons(data,random,uniforms){
  const xyz=[],shading=[],flows=[],indices=[],n=6;
  for(let i=0;i<66;i++){
    const fine=i>34;
    const span=fine?.14:.088;
    const u=(random()+random()-1),w=(random()+random()-1);
    const a=sourceA+u*span/3;
    const fall=stream(data,sourceX+span*w,sourceR+w*.031,a,outward+u*(fine?.014:.004));
    const radius=(fine?.005:.018)*(.48+random());
    const seed=random()*62,amount=(fine?.32:.69)*(.7+.3*random());
    for(let j=0;j<=92;j++){
      const f=j/92,t=f*fall.duration;
      const {pos,vel}=fall.path(t);
      const cross=V(0,-vel.z,vel.y).normalize();
      const wobble=seed+.27*t;
      const size=radius*(.93-.32*f+.14*sin(wobble));
      pos.addScaledVector(cross,.01*sin(.62*wobble)+.0033*sin(3.9*wobble));
      pos.x+=.013*cos(.89*wobble)+.0023*sin(4.2*wobble);
      const k=xyz.length/3;
      for(let b=0;b<n;b++){
        const phi=2*PI*b/n+.27*wobble;
        const normal=V(cos(phi),cross.y*sin(phi),cross.z*sin(phi));
        xyz.push(...pos.clone().addScaledVector(normal,size).toArray());
        shading.push(...normal.toArray());
        flows.push(t,f,seed,amount);
        if(j){
          const c=k+b,d=k+(b+1)%n;
          indices.push(c-n,c,d,d,d-n,c-n);
        }
      }
    }
  }
  const geo=new T.BufferGeometry();
  for(const [key,v,num] of [['position',xyz,3],['normal',shading,3],['flow',flows,4]])
    geo.setAttribute(key,new T.Float32BufferAttribute(v,num));
  geo.setIndex(indices);
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      uniform float clock;
      attribute vec4 flow;
      varying vec4 strand;
      varying vec3 face;
      void main(){
        strand=flow;
        face=normal;
        float phase=(flow.x-clock)*.81+flow.z;
        vec3 p=position;
        p.yz+=.005*vec2(cos(phase*.51),sin(phase));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform float clock,light,strength;
      varying vec4 strand;
      varying vec3 face;
      void main(){
        #include <logdepthbuf_fragment>
        float age=strand.x-clock,a=age*1.18+strand.z;
        float turbulent=.38*sin(a)+.24*sin(a*2.9)+.12*sin(a*6.7)+.06*sin(a*17.);
        float froth=clamp(.58+turbulent,0.,1.);
        float sun=.86+.22*dot(normalize(face),vec3(-.58,.6,-.55));
        float plume=smoothstep(.0,.115,strand.y)*(1.-smoothstep(.79,1.01,strand.y)*.5);
        vec3 tint=mix(vec3(.12,.28,.34),vec3(1.03,1.21,1.24),froth);
        gl_FragColor=vec4(tint*sun*light,strength*strand.w*plume*(.12+.83*smoothstep(.2,.91,froth)));
      }`
  });
  material.forceSinglePass=true;
  const mesh=new T.Mesh(geo,material);
  mesh.name='Coriolis waterfall';
  return mesh;
}

// Billows of mist along the ballistic arc, plus a larger bank of spume
// thrown up from the impact. Shape and shading live in vessel space.
function vapour(flow,random,uniforms){
  const lobes=[];
  const spread=()=>random()+random()-1;
  function puff(p,r,density){
    lobes.push([p,r,density,random()*41]);
  }
  for(let i=0;i<340;i++){
    const f=random(),{pos}=flow.path(f*flow.duration);
    const w=.122+.192*f,r=(.14+.86*random())*w;
    pos.x+=spread()*w*1.4;
    pos.y+=spread()*w;
    pos.z+=spread()*w;
    puff(pos,r,.134+.234*random());
  }
  const top=flow.path(0).pos,foot=flow.path(flow.duration).pos;
  const radial=V(0,foot.y,foot.z).normalize(),side=V(0,-radial.z,radial.y);
  for(let i=0;i<125;i++){
    const p=top.clone().add(V(spread()*.66,spread()*.28,spread()*.64));
    puff(p,(.14+.48*random())*(1-.4*Math.abs(p.z)),.23+.34*random());
  }
  for(let i=0;i<205;i++){
    const s=spread()-.2;
    const pos=foot.clone().addScaledVector(radial,-.04-.32*random()**2-.18*s*s);
    pos.addScaledVector(side,s*.92);
    pos.x+=spread()*.5;
    puff(pos,.042+.32*random()**2,.22+.44*random());
  }
  const geo=new T.IcosahedronGeometry(1,1);
  geo.setAttribute('phase',new T.InstancedBufferAttribute(new Float32Array(
    lobes.flatMap(([p,r,d,seed])=>[d,seed])),2));
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      attribute vec2 phase;
      uniform float clock;
      varying vec4 puff;
      varying vec3 normalWorld;
      void main(){
        vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
        float w=clock*.26+phase.y;
        p+=.018*vec3(cos(w),sin(.64*w),sin(w));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        puff=vec4(p,phase.x*(.92+.08*sin(w)));
        normalWorld=normal;
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform float clock,light,strength;
      varying vec4 puff;
      varying vec3 normalWorld;
      float noise(vec3 p){
        vec3 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        vec4 n=dot(i,vec3(1.,41.,71.))+vec4(0.,41.,71.,112.);
        vec4 q=mix(fract(sin(n)*3426.4),fract(sin(n+1.)*3426.4),f.x);
        return mix(mix(q.x,q.y,f.y),mix(q.z,q.w,f.y),f.z);
      }
      void main(){
        #include <logdepthbuf_fragment>
        vec3 dir=normalize(cameraPosition-puff.xyz);
        float opacity=max(0.,dot(normalWorld,dir));
        opacity*=smoothstep(.0,.36,distance(cameraPosition,puff.xyz));
        vec3 p=puff.xyz*10.+clock*vec3(.0,.12,-.21);
        float erode=.59*noise(p)+.29*noise(3.*p)+.12*noise(8.*p);
        float density=opacity*opacity*smoothstep(.2,.76,erode);
        float sun=.36+.25*normalWorld.y+.43*erode;
        gl_FragColor=vec4(vec3(.78,.88,.93)*sun*light,strength*density*puff.w);
      }`
  });
  const mesh=new T.InstancedMesh(geo,material,lobes.length);
  const matrix=new T.Matrix4();
  lobes.forEach(([p,r],i)=>mesh.setMatrixAt(i,matrix.makeScale(r,r,r).setPosition(p)));
  mesh.name='Waterfall spray';
  mesh.renderOrder=1;
  return mesh;
}

// Tiny glints mark the spray. Eject droplets from the bowl, then let
// them fall back in the same rotating frame. In the vertex shader use
// the same inertial straight-line step as coast(), once per glint.
function splash(flow,random,uniforms){
  const {pos}=flow.path(flow.duration),r=Math.hypot(pos.y,pos.z);
  const up=V(0,-pos.y/r,-pos.z/r),cross=V(0,up.z,-up.y);
  const origins=[],jets=[],ages=[];
  for(let i=0;i<3200;i++){
    const lateral=(random()+random()-1)*.45;
    const point=pos.clone().addScaledVector(cross,lateral);
    point.x+=.12*random();
    const speed=.016+.035*random()**2,drift=.027*(random()-1);
    const v=V(.033*random(),0,0).addScaledVector(up,speed)
      .addScaledVector(cross,drift);
    const life=2*r*speed/(speed**2+(omega*r+drift)**2);
    origins.push(...point.toArray());
    jets.push(...v.toArray());
    ages.push(life,random()*life,random());
  }
  const geo=new T.BufferGeometry();
  for(const [key,v] of [['position',origins],['velocity',jets],['age',ages]])
    geo.setAttribute(key,new T.Float32BufferAttribute(v,3));
  const points=new T.Points(geo,new T.ShaderMaterial({
    uniforms:{...uniforms,spin:{value:omega}},transparent:true,depthWrite:false,
    vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      attribute vec3 velocity,age;
      uniform float clock,spin;
      varying float spray;
      void main(){
        float t=mod(clock+age.y,age.x);
        vec3 p=position+velocity*t;
        float c=cos(spin*t),s=sin(spin*t);
        p.yz=mat2(c,-s,s,c)*(p.yz+spin*t*vec2(-position.z,position.y));
        spray=sin(PI*t/age.x)*(.1+.38*age.z);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_PointSize=clamp(11.*age.z/gl_Position.w,1.,6.);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform float light,strength;
      varying float spray;
      void main(){
        #include <logdepthbuf_fragment>
        float f=1.-smoothstep(.0,.5,length(gl_PointCoord-.5));
        gl_FragColor=vec4(vec3(1.05,1.29,1.53)*light,strength*spray*f);
      }`
  }));
  points.name='Rebounding droplets';
  points.renderOrder=2;
  geo.computeBoundingSphere();
  geo.boundingSphere.radius+=2;
  return points;
}

export function waterfall(data){
  const random=randomStream(2151),group=new T.Group();
  const uniforms={clock:{value:0},light:{value:1},strength:{value:1}};
  const flow=stream(data,sourceX,sourceR,sourceA,outward);
  group.name='Northern waterfall';
  group.add(ribbons(data,random,uniforms),vapour(flow,random,uniforms),splash(flow,random,uniforms));
  return {group,view:cascadeView,update(state,visiting=true){
    uniforms.strength.value=visiting?1:T.MathUtils.smoothstep(state.cloud,0,.65);
    uniforms.clock.value=state.seconds;
    uniforms.light.value=.016+state.power*(1.2-.27*state.cloud);
  }};
}
