import {MathUtils,Vector3} from './vendor/three.module.min.js';
import {profile} from './bank.js?v=15';

const {sin,cos,PI,min,max}=Math,{clamp,smoothstep:ease,lerp}=MathUtils;
const half=PI/2,bank=profile();
// Unrolled local metres from Alpha: +s along the spindle, +w to the
// visitor's right (west). Project every sample back onto the cylinder.
const radius=8000,camp=3548,edge=950,centre=1000,paris=8000,stepBack=.74;
function point(s,w,h=0){
  const a=PI-w/radius,r=(radius-h)*.001;
  return new Vector3(s*.001-20,r*cos(a),r*sin(a));
}
const anchor=point(camp,edge-1.7,1),lip=point(camp,edge);
const foot=edge+50-bank.foot;
const parts=[];
let elapsed=0,distance=0,strides=0;
function leg(kind,end,length=0,rate=1.6){
  const from=parts.at(-1)?.end||0,span=end-from;
  const natural=max(span,length/rate);
  parts.push({kind,from,end,span,natural,elapsed,length,distance,strides});
  elapsed+=natural;
  distance+=length;
  strides+=min(length,span*rate);
}
// Time is compressed only between stops. The first and last strides
// approach real walking speed. Stationary observations are never sped up.
leg('turn',5);
leg('crossing',37,camp-32);
leg('detour',40);
leg('west',58,edge-.72);
leg('brink',66);
leg('secure',72,.72);
leg('rappel',91,bank.distance,.73);
leg('back',97,centre-foot,1.1);
leg('kneel',101);
leg('touch',105);
leg('hammer',113);
leg('rise',120);
leg('floor',128);
leg('return',133,centre-foot,1.1);
leg('ascent',148,bank.distance,.83);
leg('release',151,3);
leg('east',173,edge-3);
leg('cityTurn',177);
leg('approach',211,paris-507-camp);
leg('ramp',218,12,1.6);
leg('avenue',246,495-27.5-stepBack);
leg('groove',251,stepBack*half);
leg('branch',257,9.44+stepBack);
leg('wall',262);
leg('withdraw',269,9.44);
leg('paris',276);
export const duration=parts.at(-1).end,naturalDuration=elapsed,length=distance;
export const stops={crossing:0,valley:56,rappel:68,sample:97,hammer:105,ascent:126,
  paris:207,avenue:221,groove:245,wall:256};
export const ticks=[40,58,72,97,113,133,151,177,211,246,262];
export const impacts=[105+.32*8,105+.72*8];
const partAt=time=>parts.find(l=>time<l.end)||parts.at(-1);
const smooth=t=>t*t*t*(10+t*(6*t-15));
const smoothRate=t=>30*t*t*(1-t)*(1-t);
const clock=(l,t)=>t*l.span+smooth(t)*(l.natural-l.span);
export function realTime(at){
  const l=partAt(at);
  return l.elapsed+clock(l,clamp((at-l.from)/l.span,0,1));
}
export function realStep(at,dt){
  const time=realTime(at)+dt;
  if(time>=naturalDuration)return duration;
  const l=parts.find(k=>time<k.elapsed+k.natural);
  let lo=0,hi=1;
  for(let i=0;i<34;i++){
    const t=(lo+hi)/2;
    if(clock(l,t)<time-l.elapsed)lo=t;else hi=t;
  }
  return l.from+l.span*(lo+hi)/2;
}
// Ease the velocity near a stationary observation.
function gait(t,blend){
  const x=min(t,1-t);
  if(x>blend)return (t-.5*blend)/(1-blend);
  const q=x/blend,f=blend*(q*q*q*(1-.5*q))/(1-blend);
  return t<.5?f:1-f;
}
export function survey(at,still=false,real=false){
  const time=clamp(at,0,duration),l=partAt(time),{kind,span,natural}=l;
  const t=(time-l.from)/span,phase=clock(l,t)/natural;
  const warp=1+smoothRate(t)*(natural/span-1);
  const u=gait(phase,min(.22,.8/natural)),d=u*l.length;
  const metres=l.distance+d,remaining=l.length-d;
  const E=(a,b)=>ease(time,a,b),window=(a,b,c,d)=>E(a,b)*(1-E(c,d));
  const slopeLeg=kind==='rappel'||kind==='ascent';
  const gaitWeight=l.length?ease(min(phase,1-phase)*natural,0,.65):0;
  const stride=real?metres:l.strides+min(l.length,span*l.length/natural)*gait(t,min(.22,.8/span));
  let s=camp,w=0,h=0,slope=0;
  if(time<37)s=32+d;
  if(time>=40&&time<58)w=d;
  if(time>=58&&time<72)w=edge-.72+d;
  if(time>=72&&time<148){
    const travel=kind==='rappel'?d:kind==='ascent'?bank.distance-d:bank.distance;
    const [offset,depth,incline]=bank.bank(travel);
    w=edge+offset;h=-depth;slope=incline;
    if(time>=91&&time<133)w=kind==='back'?foot+d:kind==='return'?centre-d:centre;
  }
  if(time>=148&&time<173)w=(kind==='release'?edge:edge-3)-d;
  if(time>=177){
    s=kind==='approach'?camp+d:kind==='ramp'?paris-507+d:kind==='avenue'?paris-495+d:paris-27.5;
    // Keep the 5 cm junction in sight while stepping round it.
    if(kind==='groove'){
      s-=stepBack*cos(half*u);
      w=stepBack*sin(half*u);
    }
    h=max(0,-.05+1.3*clamp((s-paris+507)/12,0,1));
    if(time>=251&&time<269)w=kind==='branch'?stepBack-d:kind==='withdraw'?d-9.44:-9.44;
  }
  // Keep boots on the deck while body poses and look direction change
  // independently. Inspection points always face their real surface.
  const angle=PI-w/radius,up=new Vector3(0,-cos(angle),-sin(angle));
  const axis=yaw=>new Vector3(cos(yaw),sin(yaw)*sin(angle),-sin(yaw)*cos(angle));
  const body=half*(E(37,40)-2*E(62,67)+window(94,97,124,128)+E(173,177)-(kind==='groove'?u:window(246,251,269,275)));
  const pair=1-window(52,55,63,66)-window(147,149,152,155)-E(241,244);
  const guard=time>=61&&time<151;
  const rope=window(66,71,147,149);
  const kneel=window(97,101,113,117);
  const low=window(68,72,91,94)+window(129,133,148,150);
  const sway=still||slopeLeg||kind==='groove'?0:gaitWeight*(real?1:1-ease(warp,1.2,3));
  const height=1.69-.14*low-kneel-.38*window(245,248,249,252)-.04*window(254,257,262,265)+
    .04*window(210,211,218,219)+.009*sway*(1-cos(2*PI*stride/.79));
  const ground=point(s,w,h),eye=ground.clone().addScaledVector(up,height*.001);
  let yaw=body+PI*(1-E(0,5)),pitch=.72-.82*E(.5,4.8);
  // Look down the ten-kilometre cut, then at the rope and back up
  // towards the two anchors. The camera never rolls around its axis.
  yaw-=1.18*window(58,61,61,64);
  pitch+=-.65*window(55,58,59,61)-.21*window(59,61,62,65)+.18*window(64,67,67,70)
    -.91*window(68,71,79,84)+1.01*window(80,85,87,91)-.9*window(88,92,94,97)
    -.92*kneel+.77*window(114,118,120,123)+.13*window(120,123,124,127)
    +.78*window(126,130,133,138)+1.03*window(133,138,139,144)-.72*window(139,145,148,151);
  if(!still)pitch-=.36*window(73,76,78,81);
  yaw-=1.53*window(114,118,120,123);
  if(!still){
    yaw+=.32*window(10,15,16,21)-.27*window(184,191,195,202)+.66*window(220,226,228,234);
    pitch+=.23*window(10,15,16,21)+.57*window(208,214,216,222)+.62*window(221,227,228,236);
  }
  pitch-=.29*window(246,248,249,251);
  pitch+=-.93*window(242,246,251,257)-.06*window(251,257,262,266)+.97*window(262,266,269,274)+.24*E(269,276);
  return {time,t,kind,up,forward:axis(body),walkDir:axis(body),anchor,lip,ground,eye,
    metres,remaining,pair,guard,rope,slope,gait:slopeLeg?0:gaitWeight,stride,
    h,s,w,height,warp,yaw,pitch};
}
const aim=new Vector3();
export function project(camera,p,yaw=0,pitch=0){
  camera.position.copy(p.eye);
  camera.up.copy(p.up);
  camera.lookAt(aim.copy(p.eye).setX(p.eye.x+1));
  camera.rotateY(-p.yaw-yaw);
  camera.rotateX(clamp(p.pitch+pitch,-1.55,1.55));
  if(camera.near!==.000055){camera.near=.000055;camera.updateProjectionMatrix();}
}
