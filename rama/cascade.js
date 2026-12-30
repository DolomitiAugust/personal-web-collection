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
  const strands=66,dense=35,segments=92,n=6;
  const count=strands*(segments+1)*n;
  const xyz=new T.BufferAttribute(new Float32Array(count*3),3);
  const shading=new T.BufferAttribute(new Float32Array(count*3),3);
  const flows=new T.BufferAttribute(new Float32Array(count*4),4);
  const indices=new Uint16Array(strands*segments*n*6);
  let cursor=0;
  for(let i=0;i<strands;i++){
    const fine=i>=dense;
    const span=fine?.14:.088;
    const u=(random()+random()-1),w=(random()+random()-1);
    const a=sourceA+u*span/3;
    const fall=stream(data,sourceX+span*w,sourceR+w*.031,a,outward+u*(fine?.014:.004));
    const radius=(fine?.005:.018)*(.48+random());
    const seed=random()*62,amount=(fine?.32:.69)*(.7+.3*random());
    for(let j=0;j<=segments;j++){
      // Let the last cross section pass under the metal. At a grazing
      // landing a jet's near edge can strike later than its centre.
      const f=1.015*j/segments,t=f*fall.duration;
      const {pos,vel}=fall.path(t);
      const cross=V(0,-vel.z,vel.y).normalize();
      const wobble=seed+.27*t;
      const size=radius*(.93-.32*f+.14*sin(wobble));
      pos.addScaledVector(cross,.01*sin(.62*wobble)+.0033*sin(3.9*wobble));
      pos.x+=.013*cos(.89*wobble)+.0023*sin(4.2*wobble);
      const k=(i*(segments+1)+j)*n;
      for(let b=0;b<n;b++){
        const phi=2*PI*b/n+.27*wobble;
        const x=cos(phi),y=cross.y*sin(phi),z=cross.z*sin(phi);
        const c=k+b,d=k+(b+1)%n;
        xyz.setXYZ(c,pos.x+size*x,pos.y+size*y,pos.z+size*z);
        shading.setXYZ(c,x,y,z);
        flows.setXYZW(c,t,f,seed,amount);
        if(j){
          indices[cursor++]=c-n;indices[cursor++]=c;indices[cursor++]=d;
          indices[cursor++]=d;indices[cursor++]=d-n;indices[cursor++]=c-n;
        }
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',xyz);
  geo.setAttribute('normal',shading);
  geo.setAttribute('flow',flows);
  geo.setIndex(new T.BufferAttribute(indices,1));
  const split=dense*segments*n*6;
  // Resolve the central sheet in depth so the cloud volume stops at its
  // near surface. Keep the thin, separate outer jets translucent.
  geo.addGroup(0,split,0);
  geo.addGroup(split,indices.length-split,1);
  // A small, tileable eddy field. Mipmap it so the sub-metre flecks
  // seen up close dissolve into a stable sheen from the fifth terrace.
  const seed=randomStream(2149);
  const field=new T.DataTexture(Uint8Array.from({length:128*128},()=>seed()*256),128,128,T.RedFormat);
  field.wrapS=field.wrapT=T.RepeatWrapping;
  field.magFilter=T.LinearFilter;
  field.minFilter=T.LinearMipmapLinearFilter;
  field.generateMipmaps=true;field.needsUpdate=true;
  const shared={...uniforms,eddy:{value:field}};
  const material=new T.ShaderMaterial({
    uniforms:shared,transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      uniform float clock;
      attribute vec4 flow;
      varying vec4 strand;
      varying vec3 face,site;
      void main(){
        strand=flow;
        face=normal;
        float phase=(flow.x-clock)*.81+flow.z;
        vec3 p=position;
        p.yz+=.005*vec2(cos(phase*.51),sin(phase));
        p+=normal*(.0016*sin(phase*2.7)+.00082*sin(phase*5.2));
        site=p;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform float clock,light,strength;
      varying vec4 strand;
      varying vec3 face,site;
      uniform sampler2D eddy;
      void main(){
        #include <logdepthbuf_fragment>
        // Following a packet with age keeps the froth attached to the
        // flow as it accelerates. The cross-section breaks it into fine
        // filaments, resolved near the falls and integrated at a distance.
        float age=strand.x-clock,a=age*1.18+strand.z;
        vec3 n=normalize(face);
        vec3 eye=normalize(cameraPosition-site);
        float longitude=dot(n,vec3(.68,-.73,.71));
        float skew=longitude*5.+sin(a*.93)+.63*sin(2.57*a+.7*longitude);
        float line=skew*4.1+age*1.3;
        float streak=sin(line)*max(0.,1.-.35*fwidth(line));
        float turbulent=.36*sin(a)+.24*sin(a*2.9+skew*.3)+.16*sin(a*6.7)
                       +.066*sin(a*17.)+.116*sin(skew)+.088*streak;
        vec2 uv=vec2(.012*skew+.016*n.z,.11*age+.002*sin(skew*1.43))+strand.z;
        float swirl=texture2D(eddy,uv*.44).r-.5;
        float fleck=texture2D(eddy,uv*vec2(3.9,6.)+.038*swirl).r-.5;
        float aeration=.69*swirl+.51*fleck;
        float froth=smoothstep(.09,.97,.48+turbulent+.15*strand.y+aeration);
        vec3 lamp=normalize(vec3(-.68,.54,-.39));
        float sun=.69+.26*dot(n,lamp)+.068*streak;
        float plume=smoothstep(.0,.067,strand.y)*(1.-smoothstep(.88,1.01,strand.y)*.36);
        // Cool, shaded water shows through between aerated streams.
        float edge=1.-abs(dot(eye,n));
        vec3 tint=mix(vec3(.051,.149,.177),vec3(1.02,1.18,1.21),froth)*sun;
        vec3 micro=normalize(n+vec3(fleck,-swirl,aeration)*.59);
        float glint=pow(max(0.,dot(reflect(-eye,micro),lamp)),38.);
        tint+=vec3(1.,.93,.79)*(.23*edge*edge+glint*(.64+.42*streak));
        float coverage=strand.w>.42?.69+.23*froth:strand.w*(.34+.89*froth);
        // Fine threads break into droplets before the denser stream.
        float fray=max(.0,edge-.32)*(.62-.37*strand.w);
        coverage*=smoothstep(-.47,.01,aeration-fray);
        if(coverage*plume<.04)discard;
        gl_FragColor=vec4(tint*light,strength*coverage*plume);
      }`
  });
  material.forceSinglePass=true;
  const core=material.clone();
  core.uniforms=shared;
  const mesh=new T.Mesh(geo,[core,material]);
  mesh.name='Coriolis waterfall';
  return mesh;
}

// Billows of mist along the ballistic arc, plus a larger bank of spume
// thrown up from the impact. Shape and shading live in vessel space.
function vapour(flow,random,uniforms){
  const lobes=[];
  const spread=()=>random()+random()-1;
  function puff(p,r,density,tail){
    lobes.push([p,r,density,random()*41,tail]);
  }
  for(let i=0;i<340;i++){
    const f=random(),{pos}=flow.path(f*flow.duration);
    const w=.116+.224*f,r=(.18+.82*random())*w;
    pos.x+=spread()*w*1.4;
    pos.y+=spread()*w;
    pos.z+=spread()*w;
    puff(pos,r,.173+.305*random());
  }
  // Spindrift shears off each side and lags the dense stream. Align
  // wisps with the local tangent; there is no global vertical here.
  for(let i=0;i<165;i++){
    const f=.13+.87*random(),{pos,vel}=flow.path(f*flow.duration);
    const tangent=vel.normalize(),side=V(0,-tangent.z,tangent.y);
    const width=.062+.292*f;
    pos.addScaledVector(side,(.4+spread())*width);
    pos.x+=spread()*width;
    puff(pos,width*(.1+.43*random()),.14+.24*random(),tangent);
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
    puff(pos,.068+.38*random()**2,.26+.49*random());
  }
  // Low bursts of white water bridge the last few metres to the wet
  // cladding underneath the slower, billowing bank of mist.
  for(let i=0;i<132;i++){
    const s=spread()*.54;
    const pos=foot.clone().addScaledVector(radial,-.037-.07*random()**2);
    pos.addScaledVector(side,s);
    pos.x+=spread()*.175;
    puff(pos,.028+.093*random(),.41+.43*random());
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
        normalWorld=normalize(mat3(instanceMatrix)*normal);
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
        opacity*=smoothstep(.0,.125,distance(cameraPosition,puff.xyz));
        vec3 p=puff.xyz*10.+clock*vec3(.0,.12,-.21);
        float erode=.53*noise(p)+.30*noise(3.*p)+.17*noise(8.*p);
        float density=opacity*opacity*smoothstep(.2,.76,erode);
        float sun=.41+.26*normalWorld.y+.45*erode;
        gl_FragColor=vec4(vec3(.78,.88,.93)*sun*light,strength*density*puff.w);
      }`
  });
  const mesh=new T.InstancedMesh(geo,material,lobes.length);
  const matrix=new T.Matrix4();
  lobes.forEach(([p,r,,,tail],i)=>{
    if(tail)matrix.makeBasis(V(r,0,0),V(0,tail.z*r,-tail.y*r),tail.multiplyScalar(r*3.45));
    else matrix.makeScale(r,r,r);
    mesh.setMatrixAt(i,matrix.setPosition(p));
  });
  mesh.name='Waterfall spray';
  mesh.renderOrder=1;
  return mesh;
}

// Tiny glints mark the spray. Eject droplets from the bowl, then let
// them fall back in the same rotating frame. In the vertex shader use
// the same inertial straight-line step as coast(), once per glint.
function splash(data,flow,random,uniforms){
  const foot=flow.path(flow.duration).pos;
  const theta=Math.atan2(foot.z,foot.y);
  const {referenceRadius:R,length}=data.projection;
  const wall=x=>R*R*(1-(Math.min(0,x+length*.5)/bowlDepth)**2);
  const origins=[],jets=[],ages=[];
  for(let i=0;i<3200;i++){
    const a=theta+(random()+random()-1)*.068;
    const x=foot.x+.26*random()-.082,r=sqrt(wall(x));
    const point=V(x,r*cos(a),r*sin(a));
    const up=V(0,-cos(a),-sin(a)),cross=V(0,-sin(a),cos(a));
    const speed=.016+.035*random()**2,drift=.027*(random()-1);
    const v=V(.033*random(),0,0).addScaledVector(up,speed)
      .addScaledVector(cross,drift);
    // Each jet rebounds from its own point on the bowl. The straight
    // inertial path can cross the joint onto the plain before landing.
    const lateral=omega*r+drift;
    let lo=0,hi=30;
    for(let j=0;j<15;j++){
      const t=(lo+hi)/2;
      if((r-speed*t)**2+(lateral*t)**2>wall(x+v.x*t))hi=t;
      else lo=t;
    }
    const life=(lo+hi)/2;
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
        gl_PointSize=clamp(6.8*age.z/gl_Position.w,1.,4.);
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

// Conform runoff to the existing metal plates, including the cut into
// each seam. Clipping this decal to nearby triangles avoids a second
// island-sized sheet of water and leaves the collision surface untouched.
function runoff(flow,vessel,uniforms){
  const foot=flow.path(flow.duration).pos;
  const side=V(0,-foot.z,foot.y).normalize();
  const xyz=[];
  const onPlate=([a,b,c],x)=>Math.min(a[x],b[x],c[x])<foot[x]+2.35&&
    Math.max(a[x],b[x],c[x])>foot[x]-2.35;
  const v=[V(),V(),V()];
  vessel.getObjectByName('Interior').traverse(mesh=>{
    if(mesh.name!=='Bowl cladding'&&mesh.name!=='Northern plain')return;
    const {index,attributes}=mesh.geometry;
    for(let i=0;i<index.count;i+=3){
      for(let j=0;j<3;j++)v[j].fromBufferAttribute(attributes.position,index.getX(i+j));
      if(onPlate(v,'x')&&onPlate(v,'y')&&onPlate(v,'z'))
        for(const p of v)xyz.push(p.x,p.y,p.z);
    }
  });
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  const material=new T.ShaderMaterial({
    uniforms:{...uniforms,impact:{value:foot},across:{value:side}},
    transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec3 wet;
      void main(){
        wet=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform float clock,light,strength;
      uniform vec3 impact,across;
      varying vec3 wet;
      float ripple(vec2 p){
        vec2 i=floor(p),d=fract(p);
        d=d*d*(3.-2.*d);
        vec4 h=fract(sin(dot(i,vec2(1.,57.))+vec4(0.,1.,57.,58.))*392.41);
        return mix(mix(h.x,h.y,d.x),mix(h.z,h.w,d.x),d.y);
      }
      void main(){
        #include <logdepthbuf_fragment>
        vec2 q=vec2(wet.x-impact.x,dot(wet,across));
        vec2 v=(q+vec2(-.17,.43))*vec2(1.28,.64);
        float r=length(v);
        if(r>1.36)discard;
        float coast=r+.27*ripple(q*5.)+.17*ripple(q*21.)+.07*ripple(q*96.);
        float film=1.-smoothstep(.83,1.34,coast);
        vec2 outflow=vec2(q.x,q.y*.36);
        float travel=length(outflow);
        float phase=travel*85.-clock*2.+3.*ripple(q*14.);
        vec3 up=normalize(vec3(max(0.,-wet.x-20.)*3.16,-wet.yz));
        vec3 eye=normalize(cameraPosition-wet);
        vec2 wave=vec2(sin(phase),cos(phase*1.7))*.065+
                  .14*(vec2(ripple(q*108.+clock*.35),ripple(q*55.-clock*.58))-.5);
        vec3 n=normalize(up+across*wave.y+vec3(wave.x,0.,0.));
        vec3 ray=reflect(-eye,n);
        // Mirror the luminous inner cloud cylinder and the falling sheet.
        float a=clamp(dot(-wet.yz,ray.yz)/max(.001,dot(ray.yz,ray.yz)),0.,12.);
        float cloud=1.-smoothstep(2.6,4.4,length(wet.yz+a*ray.yz));
        float silver=pow(max(0.,dot(ray,normalize(vec3(-.08,.46,-.88)))),10.);
        float fresnel=pow(1.-clamp(dot(eye,n),.0,1.),3.);
        float wash=1.-smoothstep(.145,.63,travel+.16*ripple(q*29.));
        vec3 tint=vec3(.012,.027,.033)+vec3(.78,.82,.83)*
            ((.06+.43*fresnel)*cloud+silver*.43+wash*(.25+.43*ripple(q*60.+clock)));
        gl_FragColor=vec4(tint*light,film*strength*.79);
      }`
  });
  material.forceSinglePass=true;
  const mesh=new T.Mesh(geo,material);
  mesh.name='Runoff over the northern bowl';
  mesh.renderOrder=-1;
  return mesh;
}

export function waterfall(data,vessel){
  const random=randomStream(2151),group=new T.Group();
  const uniforms={clock:{value:0},light:{value:1},strength:{value:1}};
  const flow=stream(data,sourceX,sourceR,sourceA,outward);
  group.name='Northern waterfall';
  const sheet=ribbons(data,random,uniforms);
  if(vessel)group.add(runoff(flow,vessel,uniforms));
  group.add(sheet,vapour(flow,random,uniforms),splash(data,flow,random,uniforms));
  return {group,view:cascadeView,update(state,visiting=true){
    uniforms.strength.value=visiting?1:T.MathUtils.smoothstep(state.cloud,0,.65);
    sheet.material[0].depthWrite=uniforms.strength.value>.5;
    uniforms.clock.value=state.seconds;
    uniforms.light.value=.016+state.power*(1.2-.27*state.cloud);
  }};
}
