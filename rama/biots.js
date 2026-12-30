import * as T from './vendor/three.module.min.js';
import {radius} from './collision.js?v=27';

// Positions in the cylinder, distances in km. Only the nearby habitat
// loads its mesh builders. A bookmark prepares that one before first paint.
const sites={
  crab:[5.036,2.98,7.549984],
  spider:[-19.960,Math.PI,8],
  starfish:[-4.98875,3.3-.08032/8,8.05]
};
export const habitat=id=>Object.hasOwn(sites,id);
const {sin,cos,PI,min,max,hypot}=Math;
const V=()=>new T.Vector3();

// Each proxy is a closed prism, including top and underside for jumps
// and free elevation. Store its vertices in the same km frame as sweeper.
function obstacles(frame){
  const all=[],v=V();
  function add(geo,name){
    const vertices=geo.attributes.position,indices=geo.index.array;
    const p=new Float32Array(vertices.count*3),bounds=new T.Box3();
    function place(x,y,z){
      bounds.makeEmpty();
      for(let i=0;i<vertices.count;i++){
        v.fromBufferAttribute(vertices,i);
        v.x+=x;v.y+=y;v.z+=z;
        v.applyMatrix4(frame.matrixWorld).toArray(p,3*i);
        bounds.expandByPoint(v);
      }
    }
    function each(x,y,z,X,Y,Z,visit){
      const {min:a,max:b}=bounds;
      if(a.x>X||a.y>Y||a.z>Z||b.x<x||b.y<y||b.z<z)return;
      for(let i=0;i<indices.length;i+=3)
        visit(p,indices[i]*3,indices[i+1]*3,indices[i+2]*3,name);
    }
    all.push({each,bounds});
    return place;
  }
  return {
    box(x,y,z,w,h,d){add(new T.BoxGeometry(w,h,d),'Equipment')(x,y,z);},
    body(r,h){
      const width=r/cos(PI/12);
      return add(new T.CylinderGeometry(width,width,h,12).translate(0,h/2,0),'Biot');
    },
    clear(eyePoint){
      // Do not materialise a sunlit work site around someone who arrived
      // in the dark. Leave the same room for the boots as for the eyes.
      v.copy(eyePoint);
      const r=hypot(v.y,v.z);
      v.y*=1+.00068/r;v.z*=1+.00068/r;
      const c=Math.abs(v.y)/(r+.00068),s=Math.abs(v.z)/(r+.00068);
      const size=new T.Vector3(radius,.001*c+radius*s,.001*s+radius*c);
      const bounds=new T.Box3().setFromCenterAndSize(v,size.multiplyScalar(2));
      return !all.some(o=>o.bounds.intersectsBox(bounds));
    },
    each(...args){for(const o of all)o.each(...args);}
  };
}

async function build(id){
  const [x,a,r]=sites[id];
  const frame=new T.Group();
  frame.name='Biots · '+id;
  frame.position.set(x,r*cos(a),r*sin(a));
  frame.rotation.x=a-PI;
  frame.scale.setScalar(.001);
  frame.updateMatrixWorld(true);
  frame.visible=false;
  const solids=obstacles(frame),visitor=V(),worldToSite=frame.matrixWorld.clone().invert();
  let animate;
  if(id==='starfish'){
    const {marine}=await import('./biot-marine.js?v=34');
    const water=marine(x*1000,(a-3.3)*r*1000);
    frame.add(water.root);
    solids.body(2.48,1.03)(0,-.42,0);
    animate=(dt,now,p,state)=>water.pose(now,state.seconds,1+.65*state.cloud);
  }else{
    const {workshop}=await import('./biot-work.js?v=34');
    animate=await workshop(id,frame,solids);
  }
  let elapsed=0;
  return {
    frame,each:solids.each,
    show(position,dt,state,sun){
      visitor.copy(position).applyMatrix4(worldToSite);
      if(!frame.visible){
        animate(0,elapsed,visitor,state,sun);
        if(!solids.clear(position))return false;
        frame.visible=true;
        return true;
      }
      elapsed+=dt;
      animate(dt,elapsed,visitor,state,sun);
      return true;
    }
  };
}

export function encounters(scene,invalidate){
  const cache=new Map(),loading=new Map();
  let active,last;
  function hide(){
    if(active)active.frame.visible=false;
    active=last=null;
  }
  function preload(id){
    if(!habitat(id)||cache.has(id))return;
    if(!loading.has(id)){
      loading.set(id,build(id).then(site=>{
        scene.add(site.frame);cache.set(id,site);
      }).catch(error=>console.warn('Biot habitat unavailable',error)));
    }
    return loading.get(id);
  }
  function nearby(p){
    for(const id in sites){
      const [x,a,r]=sites[id];
      if(Math.abs(p.x-x)<.085&&Math.hypot(p.x-x,p.y-r*cos(a),p.z-r*sin(a))<.085)return id;
    }
  }
  function update(camera,state,sun,enabled,reduced){
    const id=enabled&&state.phase>4.12&&nearby(camera.position);
    const site=cache.get(id);
    if(active!==site)hide();
    if(!site){
      if(id&&!loading.has(id))preload(id).then(invalidate);
      return false;
    }
    active=site;
    const dt=!reduced&&last!=null?min(.12,max(0,state.seconds-last)):0;
    last=state.seconds;
    return site.show(camera.position,dt,state,sun)&&!reduced;
  }
  function each(...args){if(active?.frame.visible)active.each(...args);}
  return {update,preload,hide,each};
}
