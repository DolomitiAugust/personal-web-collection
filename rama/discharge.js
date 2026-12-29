import * as T from './vendor/three.module.min.js';
import {randomStream} from './surfaces.js';

// An optional still, not a repeating strobe. Branches live in world
// space, terminate at the modelled tips, and disappear behind solid metal.
export function discharge(tips){
  const random=randomStream(2764),pos=[],tangent=[],edge=[],indices=[];
  function channel(a,b,order,jag){
    const path=[a];
    function split(start,end,n,spread){
      if(!n){path.push(end);return;}
      const mid=start.clone().lerp(end,.4+.2*random());
      mid.addScaledVector(new T.Vector3(random()-.5,random()-.5,random()-.5),spread);
      split(start,mid,n-1,spread*.56);
      split(mid,end,n-1,spread*.56);
    }
    split(a,b,order,jag);
    return path;
  }
  function stroke(path,power,taper){
    for(let i=0;i<path.length;i++){
      const prev=path[Math.max(i-1,0)],next=path[Math.min(i+1,path.length-1)];
      const dir=next.clone().sub(prev).normalize();
      const energy=power*(.74+.43*random())*(1-taper*i/(path.length-1));
      const k=pos.length/3;
      for(const sign of [-1,1]){
        pos.push(...path[i].toArray());
        tangent.push(...dir.toArray());
        edge.push(sign,energy);
      }
      if(i)indices.push(k-2,k-1,k,k,k-1,k+1);
    }
  }
  const [source,...ends]=tips.map(p=>new T.Vector3(...p));
  for(const end of ends){
    const bolt=channel(source,end,8,.52);
    stroke(bolt,1,0);
    for(let j=0;j<26;j++){
      const i=12+Math.floor(random()*200);
      const target=bolt[i+24].clone().addScaledVector(
        new T.Vector3(random()-.5,random()-.5,random()-.5),.76);
      const twig=channel(bolt[i],target,5,.135);
      stroke(twig,.12+.23*random(),.99);
    }
    // Small brush discharges on the six outer horns (shot 27-02).
    for(let j=0;j<32;j++){
      const far=end.clone().add(new T.Vector3(-.08-random()*.21,
        .225*(random()-.5),.225*(random()-.5)));
      stroke(channel(end,far,4,.03),.15+.25*random(),.99);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('axis',new T.Float32BufferAttribute(tangent,3));
  geo.setAttribute('edge',new T.Float32BufferAttribute(edge,2));
  geo.setIndex(indices);
  const arc=new T.Mesh(geo,new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      attribute vec2 edge;
      attribute vec3 axis;
      varying vec2 vArc;
      void main(){
        vec3 side=cross(axis,cameraPosition-position);
        side*=inversesqrt(max(dot(side,side),1e-10));
        float width=(.006+.014*edge.y)*clamp(distance(cameraPosition,position)*.16,.23,1.4);
        gl_Position=projectionMatrix*viewMatrix*vec4(position+side*edge.x*width,1.);
        vArc=edge;
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      varying vec2 vArc;
      void main(){
        #include <logdepthbuf_fragment>
        float x=abs(vArc.x);
        vec3 hot=vec3(3.4,4.4,6.2)*exp(-x*x*36.);
        vec3 haze=vec3(.35,.67,1.62)*exp(-x*x*5.);
        gl_FragColor=vec4((hot+haze)*vArc.y*vArc.y,1.);
      }`
  }));
  arc.material.forceSinglePass=true;
  arc.name='Six-branch discharge';
  const light=new T.PointLight(0x9ecaff,53,7,2);
  light.position.copy(source);
  arc.add(light);
  return arc;
}
