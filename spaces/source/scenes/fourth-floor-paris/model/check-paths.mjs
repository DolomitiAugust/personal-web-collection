// Plan-level regression only. Use the actual browser barriers and hinged-leaf
// transforms, with the doors open. The avatar can reach a camera only by a
// connected path from the entry, never by jumping over an obstacle.
import assert from 'node:assert/strict';
import {panels,pose} from '../../fourth-floor-wabi/src/doors.js';
import {barriers} from '../../fourth-floor-wabi/src/navigation.js';
import plan from './plan.json' with {type:'json'};
import layout from './layout.json' with {type:'json'};
import design from '../scene.json' with {type:'json'};
for(const {view,id,evening} of design.rooms){
 if(view>1)assert(layout.cameras[id],id);
 if(evening)assert(layout.cameras[evening.slice(0,-5)],evening);
}
const step=30,w=Math.ceil(22072/step)+1,h=Math.ceil(13881/step)+1,mark=new Uint8Array(w*h);
const edges=barriers(layout);
for(const d of plan.doors)for(const l of panels(d)){
 const {x,z,c,s}=pose(l,0),dx=l.len*c,dz=l.len*s;
 edges.push({x,z,dx,dz,length2:dx*dx+dz*dz,radius:166});
}
for(const e of edges){
 const {x,z,dx,dz,length2,radius}=e;
 const minX=Math.min(x,x+dx)-radius,minZ=Math.min(z,z+dz)-radius,maxX=Math.max(x,x+dx)+radius,maxZ=Math.max(z,z+dz)+radius;
 for(let i=Math.max(0,Math.floor(minX/step));i*step<=maxX&&i<w;i++)for(let j=Math.max(0,Math.floor(minZ/step));j*step<=maxZ&&j<h;j++){
   const u=i*step-x,v=j*step-z,t=Math.max(0,Math.min(1,(u*dx+v*dz)/length2));
   if((u-dx*t)**2+(v-dz*t)**2<=radius**2)mark[i+j*w]=1;
 }
}
const at=([x,z])=>Math.round((x-24)*1000/48.775/step)+Math.round((z-23.5)*1000/48.775/step)*w;
const q=[at(layout.cameras.entry[0])];if(mark[q[0]])throw Error('Entry blocked');
mark[q[0]]=2;
for(let i=0;i<q.length;i++){
 const k=q[i];
 for(const p of [k+1,k-1,k-w,k+w])if(mark[p]===0){mark[p]=2;q.push(p)}
}
const blocked=Object.entries(layout.cameras).filter(([name,[from]])=>mark[at(from)]!==2).map(([name,[from]])=>[name,from,mark[at(from)]]);
console.log('open doors',plan.doors.length, 'grid',step,'area',q.length*step*step/1e6,'targets',Object.keys(layout.cameras).length,'blocked',blocked);
const conflicts=new Set();
for(const d of plan.doors)for(const l of panels(d))for(let t=0;t<=32;t++){
 const {x,z,c,s}=pose(l,t/32);
 for(let a=0;a<l.len;a+=10){
 const u=(x+a*c)*.048775+24,v=(z+a*s)*.048775+23.5;
 for(const [cx,cz,w,h,ang=0] of layout.blocks){
  const cos=Math.cos(ang),sin=Math.sin(ang);
  if(Math.abs((u-cx)*cos+(v-cz)*sin)<w/2+.9&&Math.abs((v-cz)*cos-(u-cx)*sin)<h/2+.9)conflicts.add(d.id+' @ '+cx+','+cz)
 }
 }
}
console.log('door intersections',Array.from(conflicts))
assert.deepEqual(blocked,[]);
assert.equal(conflicts.size,0);
