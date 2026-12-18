// Run with node scripts/check-furniture.mjs from spaces/source.
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {makeEdges} from '../src/edge-profiles.mjs';
import {hangCurtain,silkShades} from '../src/window-textiles.mjs';

const P=48.775;
function inspect(g){
 for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite));
 const {position,normal}=g.attributes,ids=g.index.array;
 const at=i=>new THREE.Vector3().fromBufferAttribute(position,i);
 const n=i=>new THREE.Vector3().fromBufferAttribute(normal,i);
 for(let i=0;i<ids.length;i+=3){
  const [a,b,c]=ids.subarray(i,i+3);
  const face=at(b).sub(at(a)).cross(at(c).sub(at(a)));
  assert(face.lengthSq()>1e-24,'Collapsed triangle');
  assert(face.dot(n(a).add(n(b)).add(n(c)))>0,'Winding and normals disagree');
 }
 g.computeBoundingBox();
 return g.boundingBox;
}

for(const [edition,name] of Object.entries({A:'NightstandTop',B:'Smoked oak work surface',C:'Hewn tea table',D:'Game board',E:'Pier table top'})){
 const edges=makeEdges(edition,P);
 assert.equal(edges.slab('Flush door',84,2,120,.1),null);
 for(const g of [edges.slab(name,34,18,1.9,.25),edges.slab('Oval table',34,34,1.9,0,true)]){
  const box=inspect(g);
  assert(box.getCenter(new THREE.Vector3()).length()<1e-6);
  assert(Math.abs(box.max.y*P-.95)<1e-5);
  assert(Math.abs(box.max.x*P-17)<1e-5);
 }
}

for(const [style,part] of [['A','Bedroom03_NightstandTop_492'],['A','TeaRoom_TeaCabinetCounter_303'],
 ['A','OpenKitchenShelf_725'],['B','Bedroom05_Wide oak raft_634'],['B','Dining_Bar worktop_183']]){
 const edges=makeEdges(style,P);
 assert(edges.slab(part,36,22,1.9,.3),part);
 assert(edges.slab('Bedroom01_SideTableTop_480',22,22,1.2,0,true));
}

const frame={p:(...p)=>p},surfaces=[];
function mesh(name,geometry){
 const o=new THREE.Mesh(geometry);o.name=name;surfaces.push(o);return o;
}
const noop=()=>{};
const api={THREE,P,mesh,group:noop,box:noop,cyl:noop,ball:noop,rod:noop};
for(const edition of ['A','B','E']){
 for(const sign of [-1,1]){
  for(const [width,span] of (edition==='E'?[[187,25],[209,28.71]]:[[150,11.5],[194,26]])){
   surfaces.length=0;
   hangCurtain({...api,edition},frame,0,width>200?1:-1,sign,width,span);
   if(edition==='E'&&width>200){
    const sheet=surfaces[0].geometry.attributes.position;
    const tape=surfaces.at(-1).geometry.attributes.position;
    assert(tape.getZ(tape.count-1)<sheet.getZ(sheet.count-1),'East curtain binding must face indoors');
   }
   for(const o of surfaces){
    const box=inspect(o.geometry);
    assert(box.min.y>0&&box.max.y*P<=128,'Curtain crossed the floor or rail');
    assert((sign>0?box.min.x:-box.max.x)*P>width/2-span*1.2);
   }
  }
 }
}
surfaces.length=0;
const south=[];
silkShades({...api,rod:(name,a,b)=>{
 if(name==='Silk shade bracket'&&b[1]>660&&b[1]<670)south.push(a[1]);
}});
assert(south.length===2&&south.every(z=>z>=673.33),'South shade bracket is clear of its lintel');
// Sample the overlap between consecutive folds, on the same suspension line.
const panels=surfaces.filter(o=>o.name==='Silk shade pocket');
for(let i=0;i<panels.length;i+=4){
 for(let j=0;j<3;j++){
  const upper=panels[i+j].geometry.attributes.position;
  const lower=panels[i+j+1].geometry.attributes.position;
  const stride=lower.count/9;
  for(let k=0;k<=8;k++){
   const t=k/8*(1-3.63/5.14);
   const depth=(attr,v)=>{
    const row=Math.min(7,Math.floor(v*8)),part=v*8-row;
    return Math.abs(attr.getZ(row*stride)*(1-part)+attr.getZ((row+1)*stride)*part);
   };
   assert(depth(upper,t+3.63/5.14)>depth(lower,t),'Crossing shade folds');
  }
 }
}
for(const o of surfaces)assert(inspect(o.geometry).min.y*P>105);
console.log('Furniture edges, bearing heights, curtain and shade geometry OK');
