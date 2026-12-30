import * as T from './vendor/three.module.min.js';
import {source} from './shore.js?v=16';

// Project from the real Alpha lamp through the animated vertices to the
// cylindrical ice. Keep the silhouette a few cm above its faceted chord.
// The 50 m cliff occludes the lower part of each projection.
function umbra(){
  const m=new T.MeshBasicMaterial({color:0x061017,side:T.DoubleSide});
  m.onBeforeCompile=s=>{
    s.uniforms.spindle={value:source};
    s.fragmentShader='varying float litEdge;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',
      '#include <clipping_planes_fragment>\nif(litEdge<0.)discard;');
    s.vertexShader='uniform vec3 spindle; varying float litEdge;\n'+s.vertexShader.replace('#include <project_vertex>',`
      vec3 world=(modelMatrix*vec4(transformed,1.)).xyz;
      vec3 ray=world-spindle;
      float a=dot(ray.yz,ray.yz),b=dot(world.yz,ray.yz);
      float c=dot(world.yz,world.yz)-8.04997*8.04997;
      float t=-c/(b+sqrt(max(0.,b*b-a*c)));
      vec3 contact=world+t*ray;
      litEdge=contact.x+4.87779;
      vec4 mvPosition=viewMatrix*vec4(contact,1.);
      gl_Position=projectionMatrix*mvPosition;
    `);
  };
  m.customProgramCacheKey=()=>'rim-umbra';
  return m;
}
const V=(...args)=>new T.Vector3(...args),Y=V(0,1,0);
export function shadows(scene){
  const group=new T.Group();
  group.name='Across the cliff';
  group.visible=false;
  scene.add(group);
  const cast=umbra(),partners=[];
  let visitor;
  function build(){
    const root=new T.Group(),shape=new T.SphereGeometry(1,14,10);
    root.scale.setScalar(.001);
    group.add(root);
    const oval=(x,y,z,w,h,r)=>{
      const o=new T.Mesh(shape,cast);
      o.frustumCulled=false;
      o.position.set(x,y,z);o.scale.set(w,h,r);
      root.add(o);
      return o;
    };
    function limb(radius){
      const o=oval(0,0,0,radius,1,radius),axis=V();
      return (a,b)=>{
        o.position.lerpVectors(a,b,.5);
        o.scale.y=axis.subVectors(b,a).length()/2+.045;
        o.quaternion.setFromUnitVectors(Y,axis.normalize());
      };
    }
    oval(0,1.63,0,.127,.16,.115);
    oval(0,1.48,0,.109,.10,.094);
    oval(0,1.223,0,.16,.331,.234);
    oval(-.132,1.20,0,.135,.277,.193);
    oval(0,.94,0,.155,.20,.192);
    for(const s of [-1,1]){
      const knee=V(.018,.506,.132*s),ankle=V(s*.065,.079,.16*s);
      limb(.106)(V(0,.94,.092*s),knee);
      limb(.082)(knee,ankle);
      oval(.046+s*.065,.07,.16*s,.163,.083,.069);
    }
    limb(.079)(V(0,1.39,-.19),V(0,1.10,-.305));
    limb(.059)(V(0,1.12,-.305),V(.12,.77,-.32));
    const upper=limb(.078),fore=limb(.061),hand=oval(0,0,0,.05,.103,.066);
    const shoulder=V(0,1.38,.203),right=V(),matrix=new T.Matrix4();
    return p=>{
      root.position.copy(p.ground);
      right.crossVectors(p.forward,p.up);
      root.quaternion.setFromRotationMatrix(matrix.makeBasis(p.forward,p.up,right));
      const a=p.wave*2.12+.25,angle=p.wave*(2.78+.22*Math.sin(p.time*5.3))+.08;
      const elbow=V(.045,1.38-.32*Math.cos(a),.203+.32*Math.sin(a));
      const wrist=V(.09,elbow.y-.29*Math.cos(angle),elbow.z+.29*Math.sin(angle));
      upper(shoulder,elbow);fore(elbow,wrist);
      hand.position.copy(wrist).add(V(0,-.07*Math.cos(angle),.07*Math.sin(angle)));
      hand.rotation.x=-angle;
    };
  }
  return (p,frames)=>{
    group.visible=!!p&&p.time>=40&&p.time<69;
    if(!group.visible)return;
    visitor??=build();
    visitor(p);
    frames.forEach((frame,i)=>{
      const body=frame.children[0];
      if(!partners[i]){
        const ghost=new T.SkinnedMesh(body.geometry,cast);
        ghost.frustumCulled=false;
        ghost.bindMode=T.DetachedBindMode;
        ghost.bind(body.skeleton,body.bindMatrix);
        group.add(ghost);
        partners.push(ghost);
      }
      const ghost=partners[i];
      ghost.geometry=body.geometry;
      body.matrixWorld.decompose(ghost.position,ghost.quaternion,ghost.scale);
    });
  };
}
