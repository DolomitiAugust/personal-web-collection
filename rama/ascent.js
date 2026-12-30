import * as T from './vendor/three.module.min.js';
import {bowl,landings,first,poleX,grips,pitch,ladderHeight,flightProfile,half} from './north-profile.js?v=14';
import {earthG} from './mechanics.js?v=11';
import {climber} from './climber.js?v=18';
import {evacuationGear} from './ascent-gear.js?v=17';

// The way up uses the centre of the treads, not the descent rails.
// Distances in metres except for world coordinates (km).
const {cos,sin,atan2,hypot,PI,min,max}=Math;
const {lerp,clamp,smoothstep:ease}=T.MathUtils;
const V=(...xy)=>new T.Vector3(...xy);
const wall=bowl(8),halfPitch=500*pitch;
const Y=V(0,1,0),front=V(-1,0,0),right=V(0,0,-1);
const rise=1.7;
const legs=[];
let station;
let finish=122,elapsed=122,length=0,step=0;
function add(kind,flight,end,size,seconds,at){
  const span=end-finish;
  legs.push({kind,flight,start:finish,end,span,size,from:length,at,seconds,elapsed,step});
  elapsed+=seconds;
  finish=end;
  length+=size;
  if(kind==='treads')step+=Math.floor(size/.36);
}

function flight(index){
  const path=flightProfile(wall,8,index).reverse().map(({walk:[h,r]})=>
    V(h-poleX,-r*cos(half/r),0));
  const marks=[0],grades=[];
  for(let j=1;j<path.length;j++){
    const v=path[j].clone().sub(path[j-1]);
    marks.push(marks.at(-1)+v.length()*1000);
    grades.push(atan2(v.y,-v.x));
  }
  const slopes=path.map((p,j)=>.5*((grades[j-1]??grades[0])+(grades[j]??grades.at(-1))));
  const size=marks.at(-1);
  function at(d){
    let lo=0,hi=marks.length-1;
    while(hi-lo>1){
      const m=(lo+hi)>>1;
      if(marks[m]<=d)lo=m;else hi=m;
    }
    const u=clamp((d-marks[lo])/(marks[hi]-marks[lo]),0,1);
    const origin=path[lo].clone().lerp(path[hi],u);
    const grade=lerp(slopes[lo],slopes[hi],u);
    // On steep sections ordinary walking gives way to a climb.
    // Increase stand-off to clear the treads with the whole helmet.
    const stand=.455*sin(grade)*ease(grade,.16,1.15);
    const eye=origin.clone().add(V(.001*stand,.001699,0));
    return {eye,origin,grade};
  }
  return {size,at};
}
const stairs=landings.map((_,i)=>flight(i));

// The earlier descent counts primary rungs (10-22). Here the party
// uses the intermediate grips too (17-52). Count each one passed by
// the feet, keeping the eyes and the IK anchors on the actual ladder.
function ladder(d){
  const r=landings[0]-(rise+d)*.001;
  const h=r=>ladderHeight(wall,8,r);
  const slope=(h(r+.0001)-h(r-.0001))/.0002;
  const up=V(-slope,1,0).normalize(),forward=V(-1,-slope,0).normalize();
  const origin=V(h(r)-poleX,-r,0);
  return {origin,up,forward,eye:origin.clone().addScaledVector(forward,-.00046),
    grade:0,rung:d/halfPitch,index:2*(r-first)/pitch-1,pitch:halfPitch*hypot(1,slope)};
}

let end=V(-19.968,-7.99831,0);
function cross(kind,n,t,q,seconds,grade=0){
  const a=end,b=q.eye,size=a.distanceTo(b)*1000;
  add(kind,n,t,size,seconds??size/1.55,d=>{
    const u=size?d/size:0,eye=a.clone().lerp(b,u);
    return {eye,origin:eye.clone().addScaledVector(Y,-.001697),
      grade:lerp(grade,q.grade,ease(u,0,1))};
  });
  end=b;
}
cross('departure',5,139,stairs[4].at(0));
for(let n=5;n>=1;n--){
  const {size,at}=stairs[n-1];
  const seconds=size/(n>2?1.17:.62);
  add('treads',n,[219,208,185,177,169][n-1],size,seconds,at);
  const last=at(size);
  end=last.eye;
  const next=n===1?ladder(0):stairs[n-2].at(0);
  if(n===1||n===3){
    const rest={eye:end.clone().lerp(next.eye,.51),grade:0};
    if(n===3)station=rest.eye.clone().addScaledVector(Y,-.001697);
    const kind=n===3?'oxygen':'muster';
    cross(kind,n,n===3?188:223,rest,undefined,last.grade);
    cross(kind,n,n===3?196:228,rest,n===3?3600:1800);
    cross(kind,n,n===3?199:232,next);
  }else cross('terrace',n,n===5?172:n===4?180:211,next,undefined,last.grade);
}
const base=length;
const lift=1250*halfPitch;
add('ladder',0,285,lift,lift/.56,ladder);
export const duration=finish,naturalDuration=elapsed;
export const stops={withdraw:122,lightsUp:147,oxygen:185,muster:219,vertical:232,count:270,rungs:279};
export const ticks=[122,139,169,185,199,219,232,277];

// Clock compression falls away at every transfer and at both ends
// of the ladder. The two rests really take an hour and half an hour
// in real-time mode. The map is monotonic even when standing still.
// A real-time visitor waits only while seated. Sitting down, fitting
// the hood and getting back on our feet keep their ordinary duration.
function restSpan(l){
  return l.kind==='oxygen'?.5:1;
}
function phase(l,u){
  return l.size?u:clamp((l.span*u-1)/restSpan(l),0,1);
}
function warp(l,u){
  const q=phase(l,u);
  return l.span*u+(l.seconds-l.span)*q*q*q*(10+q*(6*q-15));
}
function segment(time){
  return legs.find(l=>l.end>time)??legs.at(-1);
}
export function realTime(time){
  const l=segment(time);
  return l.elapsed+warp(l,clamp((time-l.start)/l.span,0,1));
}
export function realStep(time,dt){
  const s=realTime(time)+dt;
  if(s>=elapsed)return finish;
  const l=legs.find(l=>l.elapsed+l.seconds>s);
  let a=0,b=1;
  for(let i=0;i<35;i++){
    const u=.5*(a+b);
    if(warp(l,u)<s-l.elapsed)a=u;else b=u;
  }
  return l.start+(a+b)*.5*l.span;
}
function pose(l,d){
  const p=l.at(d);
  p.up??=Y.clone();
  p.forward??=front.clone();
  p.right=right.clone();
  p.kind=l.kind;
  p.flight=l.flight;
  p.metres=l.from+d;
  p.step=l.step+(l.kind==='treads'?Math.floor(d/.36):0);
  return p;
}
// Used by the procession. Extra length lets the leading suit continue
// its climb while Norton is counting his last few rungs.
export function position(m){
  const l=legs.find(k=>k.from+k.size>m)??legs.at(-1);
  return pose(l,clamp(m-l.from,0,l.kind==='ladder'?lift+104:l.size));
}
export function ascend(at,still=false,real=false){
  const time=clamp(at,122,finish),l=segment(time),u=(time-l.start)/l.span;
  const v=warp(l,u)/l.seconds,d=v*l.size,p=pose(l,d);
  const q=phase(l,u);
  const warpRate=1+30*q*q*(1-q)*(1-q)*(l.seconds-l.span)/(l.size?l.span:restSpan(l));
  const speed=l.size/l.seconds*(real?1:warpRate);
  const gait=l.size?min(1,speed/.9):0;
  const ladder=p.kind==='ladder';
  const drift=still?0:(sin(.31*time)+.46*sin(1.06*time))*ease(time,122,123);
  const wind=(1-ease(time,139,194))*(.72+.18*drift);
  const relaxed=still?0:(1-ease(speed,1.8,4.2))*ease(time,122,123)*(1-ease(time,284,285));
  const stride=ladder?d:p.metres;
  p.eye.y+=.000008*relaxed*gait*(1-cos(PI*stride/.36))*(ladder?0:1);
  p.eye.z+=.000013*relaxed*gait*sin(PI*stride/(ladder?halfPitch:.72))+.000014*drift*wind;
  // Lower the gaze with the seated body during both pauses.
  p.eye.y-=.00051*(ease(time,188,189)-ease(time,195,196)+
                          ease(time,223,224)-ease(time,227,228));
  p.along=distance=>position(p.metres+distance);
  return Object.assign(p,{time,wind,gait,stride,warp:warpRate,speed,still,
    gravity:earthG(hypot(p.origin.y,p.origin.z)),remaining:length-p.metres,
    distance:d,base,flightLength:l.size});
}

export function project(camera,p,yaw=0,pitch=0,still=false){
  const t=p.time,E=(a,b)=>ease(t,a,b),during=(a,b,c,d)=>E(a,b)*(1-E(c,d));
  let tilt=p.grade*.78-.16,turn=0;
  if(t<139){
    tilt+=.28*(1-E(122,127));
    if(!still)tilt+=.37*during(126,131,133,138);
  }else if(t<232){
    // Raise our gaze to pick out distant helmet lights on the curve.
    const gaze=during(146,150,159,165);
    tilt+=gaze*(.26+.22*p.grade);
    if(!still)turn+=.36*during(140,142,143,147)-.21*during(164,166,167,170);
    // Keep the approaching flight in frame after clearing the crest.
    const steep=during(168,171,216,219);
    tilt+=.20*steep*(1-during(184,185,199,201));
    const air=during(185,188,196,199),gather=during(219,222,228,231);
    turn+=.90*air-.20*gather;
    tilt+=(-.47-p.grade*.78)*air+(.19-p.grade*.78)*gather;
    tilt+=.97*E(229,232);
  }else{
    const watch=during(233,238,272,279);
    tilt=.81+.647*watch-1.43*E(275,283);
    if(!still)turn=.065*sin(.5*t)*watch+.08*during(278,280,281,284);
  }
  camera.position.copy(p.eye);camera.up.copy(Y);
  camera.lookAt(p.eye.x-1,p.eye.y,p.eye.z);
  camera.rotateY(-turn-yaw);
  camera.rotateX(clamp(tilt+pitch,-1.54,1.54));
  camera.near=.00006;
  camera.zoom=1;
  camera.updateProjectionMatrix();
}

export function evacuate(scene,camera){
  let gear,suit;
  return p=>{
    if(!p){gear?.(null);suit?.(null);return;}
    gear??=evacuationGear(scene,position,base,station);
    gear(p);
    suit??=climber(scene);
    if(p.kind==='ladder'){
      suit({...p,rung:p.index,remaining:p.distance});
    }else if((p.kind==='treads'&&p.flight===5&&p.grade<.44)||p.kind==='departure'){
      suit({...p,kind:'walk',gait:p.still?0:p.gait*(1-ease(p.speed,2.1,4)),grade:p.grade});
    }else suit(null);
  };
}
