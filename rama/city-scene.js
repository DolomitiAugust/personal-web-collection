// Two people disembark. Ruby, the boat and the berth stay at their
// final chapter 22 coordinates when the visitor leaves the guided walk.
import {BoxGeometry,InstancedMesh,Matrix4,Vector3,Quaternion} from './vendor/three.module.min.js';
import {voyage,duration} from './voyage.js?v=20';
import {updateVoyage} from './ocean.js?v=20';
import {cityKit} from './city-kit.js?v=21';
import {cityCrew} from './city-crew.js?v=21';

export function cityScene(scene,camera,boat){
  const hands=cityKit(scene,camera),crew=cityCrew(scene);
  const dock={...voyage(duration),guard:true,speed:0,trail:null};
  const boxes=new InstancedMesh(new BoxGeometry(),undefined,2);
  const y=new Vector3(0,1,0),size=new Vector3(.00074,.00186,.00074);
  let active=false;
  function update(p,manual=false){
    if(!p){
      active=false;crew(null);hands(null);
      return;
    }
    if(!active){boat(dock,true);active=true;}
    dock.t=duration+(p.still?0:p.t);
    updateVoyage(dock);
    crew(p);hands(manual?null:p);
    if(!manual)return;
    p.companions.forEach(({foot},i)=>{
      const up=new Vector3(0,-foot.y,-foot.z).normalize();
      const q=new Quaternion().setFromUnitVectors(y,up);
      boxes.setMatrixAt(i,new Matrix4().compose(foot.clone().addScaledVector(up,size.y/2),q,size));
    });
    update.solids=[...boat.solids,boxes];
    return {...dock};
  }
  return update;
}
