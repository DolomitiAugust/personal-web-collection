import * as T from './vendor/three.module.min.js';
import {surveyor} from './crew.js?v=9';
import {slides} from './descent-path.js?v=14';
import {randomStream} from './surfaces.js?v=8';

const V=(...p)=>new T.Vector3(...p), ramp=T.MathUtils.smoothstep;
const additive={transparent:true,blending:T.AdditiveBlending,depthWrite:false};

// A small volume of motes in ship space, in metres. Wrap the volume
// outside the light. Turning the helmet sweeps the beam over the dust
// without dragging the dust with it. Seeking restores the same particles.
export function dust(parent){
  const seed=randomStream(1033),cells=new T.BufferGeometry();
  cells.setAttribute('position',new T.Float32BufferAttribute(
    Float32Array.from({length:3*1800},()=>seed()*15),3));
  const seconds={value:0};
  const cloud=new T.Points(cells,new T.ShaderMaterial({...additive,
    uniforms:{seconds},
    vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      uniform float seconds;
      varying float power;
      void main(){
        float size=fract(position.x*7.);
        vec3 drift=vec3(.017,-.028,.011)*seconds+.043*sin(position+seconds*.51);
        vec3 offset=mod(position+drift-cameraPosition*1000.+7.5,15.)-7.5;
        vec3 p=mat3(viewMatrix)*offset;
        float d=max(.001,length(p));
        float beam=smoothstep(.86,.984,-p.z/d);
        power=beam*smoothstep(.38,1.3,d)*(1.-smoothstep(2.,7.4,d));
        power*=.035+.28*size*size;
        gl_PointSize=clamp((3.+6.*size)/d,1.2,4.);
        gl_Position=projectionMatrix*vec4(p*.001,1.);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      varying float power;
      void main(){
        #include <logdepthbuf_fragment>
        vec2 d=2.*gl_PointCoord-1.;
        gl_FragColor=vec4(1.,.86,.67,power*exp(-4.*dot(d,d)));
      }`
  }));
  cloud.name='Helmet beam · motes';
  cloud.frustumCulled=false;
  parent.add(cloud);
  return seconds;
}

// These two point spread functions are attached to the helmet lens and
// the pack's rear reflector. Keep a small optical core even when the lens
// is smaller than a pixel. Both are occluded by the stair and the suit.
function glint(parent,x,y,rear){
  const bulb=new T.BufferGeometry();
  bulb.setAttribute('position',new T.Float32BufferAttribute([x,y,0],3));
  const lamp=new T.Points(bulb,new T.ShaderMaterial({...additive,
    uniforms:{glow:{value:rear?V(1.5,.39,.07):V(3.3,4.1,4.7)}},
    vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying float energy;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        float d=length(p.xyz)*1000.;
        gl_PointSize=17.+min(46.,360./(d+1.));
        energy=.82/(1.+d*.00054);
        gl_Position=projectionMatrix*p;
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform vec3 glow;
      varying float energy;
      void main(){
        #include <logdepthbuf_fragment>
        vec2 p=gl_PointCoord*2.-1.;
        float r2=dot(p,p);
        gl_FragColor=vec4(glow,energy*(exp(-r2*176.)+.062*exp(-r2*6.5)));
      }`
  }));
  parent.add(lamp);
}

// A tapered shaft seen through the air. Sample the shortest distance
// between the eye ray and the lamp's axis, with a finite penumbra and
// falloff. Only the front surface contributes. No extra scene lights.
export function headlamp(frame){
  const lamp=new T.Group();
  lamp.position.set(.188,1.821,0);
  const housing=new T.Mesh(new T.CylinderGeometry(.038,.032,.105,12).rotateZ(-Math.PI/2),
    new T.MeshStandardMaterial({color:0x4b5356,metalness:.45,roughness:.53}));
  lamp.add(housing);frame.add(lamp);
  glint(lamp,.056,0,false);
  glint(frame,-.35,1.38,true);
  const beam=new T.Mesh(new T.CylinderGeometry(1.92,.035,17,20,1,true)
    .translate(0,8.5,0).rotateZ(-Math.PI/2),
    new T.ShaderMaterial({...additive,
      vertexShader:`
        #include <common>
        #include <logdepthbuf_pars_vertex>
        varying vec3 p;
        varying vec3 eye;
        void main(){
          p=position;
          eye=(-modelViewMatrix[3].xyz*mat3(modelViewMatrix))*1.e6;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
          #include <logdepthbuf_vertex>
        }`,
      fragmentShader:`
        #include <common>
        #include <logdepthbuf_pars_fragment>
        varying vec3 p;
        varying vec3 eye;
        void main(){
          #include <logdepthbuf_fragment>
          vec3 dir=normalize(p-eye);
          float a=max(.0001,dot(dir.yz,dir.yz));
          float t=clamp(-dot(eye.yz,dir.yz)/a,0.,length(p-eye)+4.);
          vec3 q=eye+t*dir;
          float w=.035+.11*max(0.,q.x);
          float r=length(q.yz)/w;
          float density=exp(-3.1*r*r)*(1.-smoothstep(.3,1.,r));
          float path=1.-smoothstep(4.,17.,q.x);
          float light=path*density*min(2.,inversesqrt(a))/(1.+max(0.,q.x));
          gl_FragColor=vec4(.53,.74,1.,.54*light);
        }`
    }));
  beam.position.x=.053;
  lamp.add(beam);
  return lamp;
}

// Reuse the shore suit's textile, visor and breathing pack. The two
// distant body poses are baked once in suit space. Never reshape the
// shared geometry used by the ordinary walk and its collision mesh.
export function ridingSuit(base){
  const geo=base.clone(),position=geo.attributes.position;
  const ladder=position.clone(),rail=position.clone();
  // Keep each connected cuff, glove or sleeve rigid. The sewn pieces
  // have contiguous vertex runs, each beginning a fresh triangle strip.
  const faces=geo.index.array,starts=[],arms=new Uint8Array(position.count);
  let last=-1;
  for(let i=0;i<faces.length;i+=3){
    const a=faces[i],b=faces[i+1],c=faces[i+2];
    if(Math.min(a,b,c)>last)starts.push(Math.min(a,b,c));
    last=Math.max(last,a,b,c);
  }
  const box=new T.Box3(),centre=V();
  for(let j=0;j<starts.length;j++){
    const start=starts[j],stop=starts[j+1]??position.count;
    box.makeEmpty();
    for(let i=start;i<stop;i++)box.expandByPoint(centre.fromBufferAttribute(position,i));
    const {x,y,z}=box.getCenter(centre);
    if((Math.abs(z)>.255&&(y>.82||x>.10)||Math.abs(z)>.285)&&y<1.29&&y>.65)
      arms.fill(y>1.025?1:2,start,stop);
  }
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
    if(arms[i]){
      const side=Math.sign(z),joint=V(-.021+.053*side,1.072,z);
      const pivot=V(.011,1.36,z),axis=V(0,0,1),p=V(x,y,z);
      if(arms[i]===2)p.sub(joint).applyAxisAngle(axis,.52-.11*side).add(joint);
      p.sub(pivot).applyAxisAngle(axis,.92-.15*side).add(pivot);
      ladder.setXYZ(i,p.x,p.y,z);
      const grip=1-ramp(y,.88,1.16);
      rail.setXYZ(i,x+.1,y+.05*grip,z*(1-.51*grip));
    }else if(y<.93){
      const ankle=1-ramp(y,.15,.58),hip=1-ramp(y,.71,.93);
      ladder.setXYZ(i,x+.14*ankle+.18*ramp(y,.12,.4)*(1-ramp(y,.48,.93)),y,z);
      const bend=1-ramp(y,.48,.57),side=Math.sign(z);
      const thigh=1.36*hip,calf=-.98*bend;
      // Rotate first at the knee, then the hip.
      const a=x*Math.cos(calf)-(y-.52)*Math.sin(calf);
      const b=x*Math.sin(calf)+(y-.52)*Math.cos(calf)-.37;
      rail.setXYZ(i,a*Math.cos(thigh)-b*Math.sin(thigh),
        .89+a*Math.sin(thigh)+b*Math.cos(thigh),z+side*.128*hip);
    }
  }
  geo.morphAttributes.position=[ladder,rail];
  return geo;
}

function expedition(parent){
  let geometry;
  const party=[];
  for(const distance of [23,-32]){
    const frame=surveyor(parent,0,0,Math.PI),original=frame.children[0];
    geometry??=ridingSuit(original.geometry);
    const suit=new T.Mesh(geometry,original.material);
    suit.material.emissive.setRGB(.009,.014,.021);
    frame.remove(original);frame.add(suit);
    party.push({frame,suit,lamp:headlamp(frame),distance});
  }
  // One observer stays at the lip of Alpha. At one kilometre the
  // helmet is subpixel, but a look back still picks out a light.
  const sentry=surveyor(parent,-24.44827,.06069,Math.PI+.028,-.21);
  const watch=headlamp(sentry);
  watch.rotation.z=-1.18;

  const basis=new T.Matrix4();
  const facing=p=>new T.Quaternion().setFromRotationMatrix(
    basis.makeBasis(p.forward,p.up,p.right));
  const plain=V(-19.968,-7.99832,0);
  return pose=>{
    for(const {frame,suit,lamp,distance:spacing} of party){
      // The last rider brakes on the long fifth run. By the time the
      // lead pair look back from the plain, the third lamp is a speck
      // halfway up the bowl. All three remain at their original scale.
      const lastRun=Math.max(0,pose.metres-slides.at(-1).from);
      const distance=spacing>0?spacing:spacing-.625*lastRun*ramp(lastRun,0,85);
      // Leave space at the ladder head. At the far end the lead rider
      // steps aside and waits for us on the plain.
      const p=pose.along(distance);
      frame.quaternion.copy(facing(p));
      let ladder=+(p.kind==='ladder'),slide=+(p.kind==='slide');
      if(p.kind==='walk'){
        // Change pose on the transfer, keeping seated riders tangent to
        // the rail for the entire run and their eyes on the sampled path.
        if(!p.flight)frame.rotateY(Math.PI*ramp(p.d,1,9));
        const delta=p.d<p.remaining?-p.d:p.remaining;
        if(Math.abs(delta)<2.6){
          const q=pose.along(distance+delta+(p.d<p.remaining?-.001:.001));
          const blend=1-ramp(Math.abs(delta),0,2.6);
          if(q.kind==='ladder')ladder=blend;
          if(q.kind==='slide')slide=blend;
          frame.quaternion.slerp(facing(q),blend);
        }
      }
      suit.morphTargetInfluences[0]=ladder;
      suit.morphTargetInfluences[1]=slide;
      frame.position.set(0,-.00168,0).applyQuaternion(frame.quaternion).add(p.eye);
      if(distance<0){
        const wait=1-ramp(pose.metres,25,32);
        frame.position.x-=.0014*wait;
        frame.position.z+=.0013*wait;
      }
      const phase=pose.time+(distance<0?2:0);
      const gain=distance>0?1-ramp(p.eye.distanceTo(plain),.006,.021):0;
      if(gain){
        frame.position.lerp(V(-19.976,-8,.00182),gain);
        frame.quaternion.slerp(new T.Quaternion().setFromAxisAngle(V(0,1,0),2.6),gain);
      }
      lamp.rotation.set(0,.085*Math.sin(phase*.74),-.14-.95*ladder+.055*Math.cos(phase));
    }
  };
}

export function trail(scene,camera){
  const parent=new T.Group();
  parent.name='Alpha descent · survey party';
  parent.visible=false;
  scene.add(parent);
  let seconds,follow;
  return pose=>{
    parent.visible=!!pose;
    if(!pose)return;
    seconds??=dust(parent);
    seconds.value=pose.time;
    follow??=expedition(parent);
    follow(pose);
  };
}
