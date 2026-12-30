import {Vector3,MathUtils} from './vendor/three.module.min.js';
import {ascend,position} from './ascent.js?v=18';
import {omega,coast,earthG} from './mechanics.js?v=11';

const {clamp,smoothstep:ease}=MathUtils;
const {PI,sin,cos,hypot,min}=Math;
const V=(...a)=>new Vector3(...a);
const start=ascend(285),top=start.index*start.pitch,rate=.56;
const lip=start.eye.clone().add(V(0,.001*top,0));
const begin=120,release=145,launch=149,catchAt=165,finish=176;

// Only compress the long straight pull. The two ramps each last
// 1.5 physical seconds and lose half that time to acceleration.
const ramp=1.5,extra=top/rate+ramp-(release-begin);
export function realTime(t){
  const u=clamp((t-begin-2)/(release-begin-4),0,1);
  return t+extra*u*u*u*(10+u*(6*u-15));
}
export function realStep(t,dt){
  const target=realTime(t)+dt;
  if(target<=begin)return target;
  if(target>=release+extra)return target-extra;
  let a=begin,b=release;
  for(let i=0;i<40;i++){
    const mid=(a+b)/2;
    if(realTime(mid)<target)a=mid;else b=mid;
  }
  return (a+b)/2;
}
function pull(t){
  const u=clamp((t-begin-2)/(release-begin-4),0,1);
  const warp=1+30*extra*u*u*(1-u)*(1-u)/(release-begin-4);
  const s=realTime(t)-begin,total=release+extra-begin;
  const q=min(s,total-s)/ramp;
  if(q>=1)return {warp,d:rate*(s-ramp*.5),speed:rate};
  const span=rate*ramp*q*q*q*(1-.5*q);
  return {warp,d:s<total*.5?span:top-span,speed:rate*ease(q,0,1)};
}

// Work in km in the rotating frame. Slip beneath the pressure casing,
// then rise beyond the very end of the projecting balcony. The doorway
// is 2.36 m ahead of the final visor position. Floating high in it keeps
// both shores visible between the lintel and the edge of the deck.
const hub=(x,y)=>V(-25+.001*x,-.058+.001*y,0);
const push=hub(510,-7.18),edge=hub(551,-6.8),door=hub(541.64,1.66);

// Aim for the moving edge in inertial coordinates. The middle stretch
// is a free coast with the same Coriolis drift as the earlier descent.
const dt=catchAt-launch,angle=omega*dt;
const initial=V((edge.x-push.x)/dt,(edge.y*cos(angle)-push.y)/dt,
  edge.y*sin(angle)/dt-omega*push.y);
function drift(t){
  const eye=push.clone(),velocity=initial.clone();
  coast(eye,velocity,t-launch);
  return {eye,velocity};
}

// Cubic Hermite joins match the velocity on both sides of each catch.
function join(t,a,b,p,q,v,w){
  const h=b-a,u=(t-a)/h;
  const eye=p.clone().lerp(q,u*u*(3-2*u))
    .addScaledVector(v,h*u*(1-u)**2).addScaledVector(w,h*u*u*(u-1));
  const velocity=q.clone().sub(p).multiplyScalar(6*u*(1-u)/h)
    .addScaledVector(v,(1-u)*(1-3*u)).addScaledVector(w,u*(3*u-2));
  return {eye,velocity};
}
const catchSpeed=drift(catchAt).velocity;
const apex=hub(554.6,-3.7),rising=V(0,.00228,0);
const returned=hub(551,.42),inward=V(-.00225,.00048,0);
function transfer(t){
  if(t<launch)return join(t,release,launch,lip,push,V(),initial);
  if(t<catchAt)return drift(t);
  if(t<167.5)return join(t,catchAt,167.5,edge,apex,catchSpeed,rising);
  if(t<170.5)return join(t,167.5,170.5,apex,returned,rising,inward);
  return join(t,170.5,finish,returned,door,inward,V());
}

// Arc-length stations for the queue. The lookup only converts metres to
// time, so the actual poses always lie on the curve, even at the bends.
const hz=60,marks=[top];
let prev=lip;
for(let i=1;i<=(finish-release)*hz;i++){
  const {eye}=transfer(release+i/hz);
  marks.push(marks.at(-1)+eye.distanceTo(prev)*1000);
  prev=eye;
}
const length=marks.at(-1);
function metres(t){
  const u=(t-release)*hz,i=min(Math.floor(u),marks.length-2);
  return MathUtils.lerp(marks[i],marks[i+1],u-i);
}
function at(d){
  if(d<0)return position(start.metres+d);
  if(d<top)return frame(d,release);
  let i=0,j=marks.length-1;
  while(j-i>1){
    const k=(i+j)>>1;
    if(marks[k]<=d)i=k;else j=k;
  }
  const f=clamp((d-marks[i])/(marks[j]-marks[i]),0,1);
  return frame(min(length,d),release+(i+f)/hz);
}

function frame(d,t,transferPose){
  const rise=min(top,d),ladder=d<top;
  const origin=start.origin.clone().add(V(0,.001*rise,0));
  const eye=ladder?start.eye.clone().add(V(0,.001*rise,0)):(transferPose??transfer(t)).eye;
  const kind=ladder?'ladder':t<launch?'lip':t<catchAt?'float':'portal';
  // Keep the grip frame fixed until the hands have cleared the ladder.
  // The body follows the gaze, rotating only after the release.
  const unhook=ease(t,147,launch);
  const turn=PI*(ease(t,147,151)-ease(t,162,169.5));
  const up=start.up.clone(),forward=V(-cos(turn),0,-sin(turn));
  const right=forward.clone().cross(up);
  if(unhook)origin.lerp(eye.clone().addScaledVector(up,-.00169),unhook);
  return {kind,eye,origin,up,forward,right,brace:1-ease(t,release,147),index:start.index-rise/start.pitch,
    pitch:start.pitch,rung:start.rung+rise/start.pitch,distance:start.distance+rise,
    metres:start.metres+d,remaining:length-d,gravity:earthG(hypot(eye.y,eye.z))};
}

export function climb(time,still=false,real=false){
  const t=clamp(time,begin,finish);
  const q=t<release?null:transfer(t);
  const s=q?{warp:1,d:metres(t),speed:q.velocity.length()*1000}:pull(t);
  const p=frame(s.d,t,q),E=(a,b)=>ease(t,a,b);
  const speed=s.speed*(real?1:s.warp),gait=min(1,speed/.9);
  if(!still&&t<release){
    p.eye.z+=.000013*(1-ease(speed,1.8,4.2))*gait*sin(PI*p.rung);
  }
  const head=PI*(E(release,151)-E(162,169.5)+E(170,finish));
  const tilt=1.265*(1-E(141,150))+.148*(E(120,126)-E(141,150))
    -.087*(E(141,150)-E(156,162))+.53*(E(161,167)-E(167,171.5));
  return Object.assign(p,{time:t,still,speed,warp:s.warp,gait,head,tilt,
    along:offset=>at(s.d+offset)});
}
