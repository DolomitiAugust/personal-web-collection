import {Vector3,MathUtils} from './vendor/three.module.min.js';
import {poleX,bowl,landings,back,width,first,pitch,ladderHeight,
  half,rim,flightProfile} from './north-profile.js?v=14';
import {earthG,coast} from './mechanics.js?v=11';

// Route stations are in metres. Everything returned to the scene is km.
// Alpha is on the -Y meridian. We ride the +Z handrail, facing south.
const V=(...v)=>new Vector3(...v), R=8, meridian=bowl(R);
const {smoothstep:ease,clamp}=MathUtils;
const {hypot,sin,cos,asin}=Math;
const route=[];
let cursor=0;
function append(kind,flight,size,at){
  const part={kind,flight,from:cursor,to:cursor+size,size,at};
  route.push(part);
  cursor=part.to;
  return part;
}

function standing(eye){
  return {eye,origin:eye.clone().add(V(0,-.00168,0)),up:V(0,1,0),forward:V(1,0,0)};
}
function transfer(flight,points){
  const legs=points.slice(1).map((p,i)=>p.distanceTo(points[i])*1000);
  const size=legs.reduce((a,b)=>a+b,0);
  return append('walk',flight,size,d=>{
    let i=0;
    while(i+1<legs.length && d>legs[i])d-=legs[i++];
    const t=d/legs[i];
    return standing(points[i].clone().lerp(points[i+1],t));
  });
}

function ladder(r){
  const h=radius=>ladderHeight(meridian,R,radius);
  const slope=(h(r+.0001)-h(r-.0001))/.0002;
  const up=V(-slope,1,0).normalize(),forward=V(-1,-slope,0).normalize();
  const origin=V(h(r)-poleX,-r,0);
  const eye=origin.clone().addScaledVector(forward,-.00046);
  return {eye,origin,forward,up,rung:(r-first)/pitch-.5,pitch:pitch*1000*hypot(1,slope)};
}
// Clear the projecting floor and bottom casing before drifting back
// beneath Alpha to the first grip. No straight cut through the gallery.
const top=first+pitch*.5,bottom=landings[0]-.0017;
const lip=ladder(top).eye;
export const portal=transfer(0,[V(-24.4495,-.05901,0),V(-24.4467,-.05901,0),
  V(-24.446,-.05945,0),V(-24.4458,-.0605,0),V(-24.446,-.0627,0),
  V(-24.447,-.064,0),V(-24.45,lip.y,0),lip]);
export const climb=append('ladder',0,(bottom-top)*1000,d=>ladder(top+.001*d));

// Linear interpolation between the actual mesh edges avoids centimetres
// of error from evaluating the analytic bowl between its coarse knots.
function track(k,onFoot=false){
  const knots=flightProfile(meridian,R,k);
  const centres=knots.map(({rail:[h,r],walk})=>{
    if(onFoot)return V(walk[0]-poleX,-walk[1]*cos(half/walk[1]),0);
    const a=half/r,b=rim/r;
    return V(h-poleX,-r*(cos(a)+cos(b))/2,r*(sin(a)+sin(b))/2);
  });
  const marks=[0],tangents=[];
  for(let j=1;j<centres.length;j++){
    const span=centres[j].clone().sub(centres[j-1]);
    marks.push(marks.at(-1)+span.length()*1000);
    tangents.push(span.normalize());
  }
  // A continuous seat frame across the joints.
  const axis=centres.map((_,i)=>tangents[Math.max(i-1,0)].clone()
    .add(tangents[Math.min(i,tangents.length-1)]).normalize());
  function at(d){
    let lo=0,hi=marks.length-1;
    while(hi-lo>1){
      const m=(hi+lo)>>1;
      if(marks[m]<=d)lo=m;else hi=m;
    }
    const f=(d-marks[lo])/(marks[hi]-marks[lo]);
    const origin=centres[lo].clone().lerp(centres[hi],f);
    const forward=axis[lo].clone().lerp(axis[hi],f).normalize();
    if(onFoot){
      const pose=standing(origin.clone().add(V(0,.001694,0)));
      pose.grade=Math.atan2(forward.y,forward.x);
      return pose;
    }
    const up=V(-forward.y,forward.x,0).normalize();
    return {origin,up,forward,eye:origin.clone().addScaledVector(up,.00084)};
  }
  return {size:marks.at(-1),at};
}

export const crossings=[],slides=[];
let prev=ladder(bottom).eye;
for(let k=0;k<landings.length;k++){
  const line=track(k),start=line.at(0).eye;
  // Rise off the seat before the boots reach the transverse deck.
  const run=line.size-(k===landings.length-1?1000:2.65);
  const r=landings[k],x=meridian(asin(r/R))[0]+back-poleX;
  // Stand up, walk across the ten-metre terrace, then mount the next
  // rail beyond the far edge. Never interpolate through the deck lip.
  const y=-r+.00176;
  crossings.push(transfer(k+1,[prev,V(x+.0037,y,prev.z),V(x+width-.001,y,start.z),
    V(x+width+.00055,y,start.z),start]));
  slides.push(append('slide',k+1,run,line.at));
  prev=line.at(run).eye;
}
// 12-16. Leave the last kilometre for the walk. Dismount across the
// top of the rail, then follow the actual centreline of the treads.
const treads=track(landings.length-1,true);
const stride=d=>treads.at(treads.size-1000+d);
export const offRail=transfer(5,[prev,prev.clone().add(V(0,.00099,0)),
  V(prev.x,prev.y+.00095,.00248),stride(0).eye]);
export const steps=append('walk',5,1000,stride);
export const plain=transfer(6,[stride(1000).eye,V(-19.968,-7.99831,0)]);
export const length=cursor;
export const sections=route;

export function sample(metres){
  const m=clamp(metres,0,length);
  const part=route.find(p=>p.to>m)||plain;
  const d=m-part.from;
  const pose=part.at(d);
  pose.right=pose.forward.clone().cross(pose.up).normalize();
  return Object.assign(pose,{kind:part.kind,flight:part.flight,metres:m,
    gravity:earthG(hypot(pose.origin.y,pose.origin.z)),part,d,remaining:part.to-m});
}

// During a loose grip the free component of a rung-length descent drifts
// with the same co-rotating equations as free flight. The next grip
// recentres the body. Leave the rail frame fixed for the fingers.
export function sway(pose){
  const cycle=pose.rung-Math.floor(pose.rung);
  const p=pose.eye.clone(),v=V(0,-.00038,0);
  const dt=2*pose.pitch/(.38+Math.sqrt(.38**2+2*pose.pitch*pose.gravity*9.80665));
  coast(p,v,cycle*dt);
  return (p.z-pose.eye.z)*(1-ease(cycle,.66,1));
}
