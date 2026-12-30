// All three factories share the same road plan. Check the actual metal
// batch, including the crossings outside the expedition's walking route.
import assert from 'node:assert/strict';
import {Group} from '../vendor/three.module.min.js';
import {skyline} from '../distance-detail.js';
import {settlements} from '../settlements.js';
import data from '../map.json' with {type:'json'};

const island=new Group();
settlements(island,{...data,cities:[]});
const {geometry}=island.getObjectByName('new-york-metal');
const {position,aConduit}=geometry.attributes,indices=geometry.index.array;
assert(indices instanceof Uint16Array,'Keep the island metal batch within 16-bit indices');
const R=data.projection.referenceRadius,deck=R+data.sea.northCliff-.067;
const pipes=[],ends=new Map();
for(let i=0;i<position.count;i++){
  const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
  const offset=Math.atan2(z,y)-data.island.x/R;
  const arc=R*Math.atan2(Math.sin(offset),Math.cos(offset));
  const city=Math.round(arc/2.5),u=arc-2.5*city;
  const r=1000*Math.hypot(u,x),h=1000*(deck-Math.hypot(y,z));
  if(r<840||r>940||h<45||h>65)continue;
  const angle=Math.atan2(x,u)+Math.PI/2;
  const bank=Math.round(angle*6/Math.PI-.5);
  const drift=angle-(bank+.5)*Math.PI/6;
  if(Math.abs(drift)>.03)continue; // Ignore the metal ends beside radial streets.
  const lane=Math.round(drift/.009);
  assert(Math.abs(lane)<=1&&Math.abs(drift-lane*.009)<.00445,'Adjacent pipe lips overlap');
  const key=[city,bank,lane].join();
  pipes[i]={key,r};
  if(!ends.has(key))ends.set(key,0);
}
assert.equal(ends.size,3*12*3);

// Walk the same strips independently of their construction. Every
// profile runs from inside one wall to inside the other, with one
// complete turn per row and no duplicated vertex at the meridian.
assert(aConduit.array instanceof Uint16Array);
assert.equal(aConduit.count,position.count);
const profiles=new Map();
for(let i=0;i<position.count;i++){
  const packed=aConduit.getX(i);
  if(!pipes[i]){assert.equal(packed,0);continue;}
  const key=pipes[i].key;
  if(!profiles.has(key))profiles.set(key,[]);
  const profile=profiles.get(key);
  const distance=(packed>>4)/64-2;
  assert.equal(packed%16,profile.length%12);
  if(profile.length%12)assert.equal(distance,profile.at(-1));
  else if(profile.length)assert(distance>profile.at(-1));
  profile.push(distance);
}
for(const profile of profiles.values()){
  assert.equal(profile.length,20*12);
  assert(profile[0]<-1&&profile.at(-1)>61);
}
const far=skyline(geometry);
assert.equal(far.attributes.aConduit.count,far.attributes.position.count);
assert(far.attributes.aConduit.array.some(Boolean));

// Opposite edges of neighbouring triangles cancel. Any remaining edge
// must lie entirely inside one drum, including the back side of the tube.
const edges=new Map();
for(let i=0;i<indices.length;i+=3){
  if(!pipes[indices[i]])continue;
  for(let j=0;j<3;j++){
    const a=indices[i+j],b=indices[i+(j+1)%3];
    assert.equal(pipes[a].key,pipes[b].key);
    if(!edges.delete(b*65536+a))edges.set(a*65536+b,[a,b]);
  }
}
for(const [i,j] of edges.values()){
  const {key,r}=pipes[i],s=pipes[j].r;
  const side=Math.max(r,s)<858.3?1:Math.min(r,s)>923.5?2:0;
  assert.ok(side,'Open seam above the street');
  ends.set(key,ends.get(key)|side);
}
for(const [key,sides] of ends)assert.equal(sides,3,'Missing wall return at '+key);
console.log('108 conduit spans, swept material coordinates, clearances and embedded ends passed');
