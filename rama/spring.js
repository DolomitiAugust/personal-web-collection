// Chapters 16–17. Camp is a few paces beyond the point at which the
// descent finishes. Use the same metre scale and +X view along the plain.
import {Vector3,MathUtils} from './vendor/three.module.min.js';
import * as up from './ascent.js?v=18';
import {centre} from './floes.js?v=17';
const {clamp,smoothstep:ease,lerp}=MathUtils;
const {sin,cos,atan2,hypot,PI,exp}=Math;
const V=(...a)=>new Vector3(...a);
export const ignition=up.duration,duration=ignition+3;
export const stops={spring:0,camp:6,warning:16,watch:29,shock:36,sweep:41,
  fracture:53,door:60,surge:74,pack:84,retreat:99,...up.stops,daybreak:ignition-3};
export const ticks=[15,29,38,53,61,77,96,110,...new Set([122,...up.ticks]),ignition];
export function realTime(time){
  if(time<=122)return time;
  return up.realTime(Math.min(time,ignition))+Math.max(0,time-ignition);
}
export const naturalDuration=realTime(duration);
export function realStep(time,dt){
  if(time<122&&time+dt<=122)return time+dt;
  const target=realTime(time)+dt;
  if(target>=naturalDuration-3)return Math.min(duration,ignition+target-(naturalDuration-3));
  return up.realStep(Math.max(time,122),dt-Math.max(0,122-time));
}
// Follow the light first along the plain and then through a quarter
// revolution. The station at +Z is an inferred longitude, not a heading
// change of the cylinder. No translation of the viewer during the zoom.
function search(time){
  const sweep=ease(time,44,53),s=PI*.5*sweep;
  const x=lerp(-15.96,-4.82,ease(time,41,44))+2.82*sweep;
  const radial=8+.05*ease(time,43.3,44);
  const beam=V(x,-radial*cos(s),radial*sin(s));
  if(time>=53)beam.copy(centre);
  if(time>85){
    const next=ease(time,85,99);
    beam.set(centre.x+.76*next,8.05*sin(.48*next),8.05*cos(.48*next));
  }
  return beam;
}
function onPlain(time,still){
  const e=(a,b)=>ease(time,a,b),hold=(a,b,c,d)=>e(a,b)*(1-e(c,d));
  const out=e(0,13.5),past=e(22.8,28),home=e(110,122);
  const x=-5.5+5.5*out+2*past-10*home;
  const stride=x+5.5+20*home;
  const gait=hold(0,1,12.5,13.5)+hold(22.8,23.8,27,28)+hold(110,111.5,120.5,122);
  const wind=.16*hold(10,14,17,20)+.21*hold(23,26,29,33)+.09*hold(35,37,38,39)+
    .94*e(95,103)*(1-.45*e(107,122));
  const kind=time<15?'camp':time<23?'warning':time<29?'outposts':time<38?'watch':
    time<41?'shock':time<53?'sweep':time<61?'fracture':time<74?'door':
    time<84?'surge':time<96?'pack':time<104?'gust':'retreat';
  const ground=V(-19.96+x*.001,-8,0),up=V(0,1,0);
  const shoulder=still?0:.009*gait*(1-cos(2*PI*stride/.74))+.002*sin(2*time)*(1-home);
  const rise=still?0:.78*hold(32,35,38,39.35);
  const eye=ground.clone().addScaledVector(up,(1.68-rise+shoulder+.010*home)*.001);
  const beam=search(time),aim=beam.clone();
  // The raised edge is nearer Alpha and stands in from the surface.
  const top=hold(60,68,72,78);
  aim.x-=.075*top;
  aim.z-=.077*top;
  const direction=aim.sub(eye);
  const searchYaw=atan2(direction.z,direction.x);
  const searchPitch=atan2(direction.y,hypot(direction.x,direction.z));
  const toSea=hold(38,41,93,99),raise=hold(16.5,18.8,22,23.8);
  let head=-1.01*hold(1,5,6,10)+1.11*hold(8,13,15.3,18.7);
  head+=-.16*hold(23.5,25,25.8,27.4)+.16*hold(25.8,27.5,28.6,30);
  head+=.33*hold(29,33,36,39)-.62*hold(93,99,102,107);
  head+=-PI*e(104,111);
  let tilt=-.14-.34*hold(1,5,7,10)-.19*hold(9,13,15,19)-.27*raise;
  tilt+=.17*hold(23,25,29,32)+.42*hold(94,99,102,106)+.26*e(114,122);
  head=lerp(head,searchYaw,toSea);
  tilt=lerp(tilt,searchPitch,toSea);
  if(!still){
    const dt=Math.max(0,time-38);
    tilt+=.022*sin(31*dt)*exp(-dt*2);
    head+=.008*sin(23*dt)*exp(-dt*2);
  }
  const optical=still?1:exp(Math.log(11)*hold(52,58,83,91)+Math.log(52/11)*hold(60,66,74,84));
  return {kind,eye,ground,up,beam,head,tilt,wind,forward:V(cos(head),0,sin(head)),gait,stride,
    metres:stride,warp:1,gravity:.56,raise,optic:optical,flight:6};
}
export function spring(at,still=false,real=false){
  const time=clamp(at,0,duration);
  const p=time<122?onPlain(time,still):up.ascend(Math.min(time,ignition),still,real);
  p.spring=true;p.time=time;
  p.travel=p.metres+(time>=122?17.5:0);
  p.optic??=1;
  p.beam??=centre;
  p.silent=time>=ignition-.12;
  p.light=ease(time,ignition,ignition+(still?2.4:.74));
  p.flash=still?0:p.light*(1-ease(time,ignition+.74,duration));
  return p;
}
export function project(camera,p,yaw=0,pitch=0,still=false){
  camera.zoom=p.optic;
  if(p.time>=122){
    up.project(camera,p,yaw,pitch,still);
    return;
  }
  camera.position.copy(p.eye);
  camera.up.copy(p.up);
  camera.lookAt(p.eye.x+1,p.eye.y,p.eye.z);
  camera.rotateY(-p.head-yaw);
  camera.rotateX(clamp(p.tilt+pitch,-1.54,1.54));
  camera.near=.000055;
  camera.updateProjectionMatrix();
}
