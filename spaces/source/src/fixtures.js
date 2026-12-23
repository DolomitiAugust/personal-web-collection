import {makeAppliances} from './appliance-controls.js';
import {makeCabinets} from './cabinet-controls.js';
import {makeCurtains} from './curtain-controls.js';
import {makeTaps} from './tap-controls.js';

export function makeFixtures(options){
 const {THREE,eye,blocked}=options;
 const parts=[makeCabinets(options),makeTaps(options),makeAppliances(options),makeCurtains(options)];
 const items=parts.flatMap(p=>p.items);
 const moving=items.filter(item=>item.tick);
 const direction=new THREE.Vector3(),delta=new THREE.Vector3();
 return {
  items,meshes:parts.flatMap(p=>p.meshes),
  hit(h){
   for(const part of parts){
    const item=part.hit(h);
    if(item)return item;
   }
  },
  animate(dt){
   // Don't keep the renderer awake for a running machine across the home.
   let visible=false;
   eye.getWorldDirection(direction);
   for(const item of moving){
    if(!item.on)continue;
    const p=eye.position,q=item.point;
    delta.subVectors(q,p);
    if(delta.lengthSq()>30||direction.dot(delta)<-.25||blocked(p.x,p.z,q.x,q.z))continue;
    if(item.tick(dt))visible=true;
   }
   return visible;
  }
 };
}
