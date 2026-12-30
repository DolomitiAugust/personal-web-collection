// node tests/swell.mjs · waterline and the six-drum support plane.
import assert from 'node:assert/strict';
import {sampleSwell as wave} from '../swell.js';
import {voyage,datum,radius} from '../voyage.js';
import data from '../map.json' with {type:'json'};

const close=(a,b,e=1e-8)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b);
const end=Math.PI*radius,b=data.island.length*radius/(2*data.projection.referenceRadius);
const a=data.island.width*500,shore=data.sea.width*500;
const h=(x,s,t)=>wave(x,s,t)[0],eps=.0002;
let sea=0,wall=0,washMin=1,washMax=0;
for(let i=0;i<1024;i++){
  const t=.173*i,u=.053*i;
  const d=(i%180)*.1,x=(i%2?1:-1)*(shore-d);
  const east=wave(x,end,t),west=wave(x,-end,t);
  for(let k=0;k<4;k++)close(east[k],west[k]);
  // Independent central differences include the curved reflection
  // mapping, not just the direct waves in the middle of the sea.
  for(const [p,s] of [[x,31],[(a+d)*Math.cos(u),(b+d)*Math.sin(u)],[3000,1352]]){
    const [y,dx,ds,w]=wave(p,s,t);
    close(dx,(h(p+eps,s,t)-h(p-eps,s,t))/(2*eps));
    close(ds,(h(p,s+eps,t)-h(p,s-eps,t))/(2*eps));
    close(wave(p,s,t,1.65)[0],1.65*y);
    assert.ok(Math.abs(y)<.16&&w>=0&&w<=1);
  }
  const crest=wave(-shore,31,t);
  sea+=h(-3000,31,t)**2;wall+=crest[0]**2;
  washMin=Math.min(washMin,crest[3]);washMax=Math.max(washMax,crest[3]);
  assert.ok(wave(x,31,t,0).every(v=>v===0));
  assert.equal(wave(-3000,31,t)[3],0);
}
const rms=Math.sqrt(sea/1024),gain=Math.sqrt(wall/sea);
assert.ok(rms>.03&&rms<.04&&gain>1.3&&gain<1.6);
assert.ok(washMin<.05&&washMax>.94);

// While travelling at normal time the barrel centres fit a least-squares
// plane. Check its height and slopes in world coordinates at varied yaws.
const lift=p=>radius-1000*Math.hypot(p.center.y,p.center.z);
for(const t of [6,18,26,49,60,83,96,102,154,244,291,293]){
  const p=voyage(t),up=p.center.clone().setX(0).normalize().negate();
  let sum=0,pitch=0,roll=0;
  for(const x of [-.942,0,.942])for(const z of [-.561,.561]){
    const d=p.center.clone().set(x,0,z).applyQuaternion(p.rotation);
    const point=d.clone().addScaledVector(p.center,1000);
    const s=radius*(Math.atan2(-point.z,-point.y)+Math.PI-datum);
    const error=lift(p)+d.dot(up)-h(point.x,s,t);
    sum+=error;pitch+=x*error;roll+=z*error;
  }
  for(const value of [sum,pitch,roll])close(value,0,.0003);
  close(lift(voyage(t,true)),0);
}
close(lift(voyage(299)),0);
console.log('Swell passed',{rms,gain,washMin,washMax});
