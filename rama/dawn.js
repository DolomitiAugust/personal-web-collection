// Chapter 18. Leave the eye on the 1,250th rung during both looks.
// All rotations take place in the local Alpha frame. No axial dolly.
import {MathUtils} from './vendor/three.module.min.js';
import {ascend} from './ascent.js?v=18';
import * as route from './dawn-path.js?v=18';
const {smoothstep:ease,clamp}=MathUtils;
const {PI,sin}=Math;
export const duration=213;
export const stops={dawn:0,glimpse:12,fingers:28,tether:36,latch:47,rollcall:56,
  turn:61,panorama:68,suns:82,overhang:93,releaseHook:106,finalClimb:120,
  lip:145,drift:150,thresholdView:169,vapour:176,winds:196};
export const ticks=[12,24,35,44,52,61,68,82,93,106,112,120,145,150,169,176,196];
export function realTime(t){return t<=120?t:route.realTime(t);}
export function realStep(t,dt){
  if(t+dt<=120)return t+dt;
  if(t<120){dt-=120-t;t=120;}
  return Math.min(duration,route.realStep(t,dt));
}
export const naturalDuration=realTime(duration);
function harness(time,still){
  const p=ascend(285,still),e=(a,b)=>ease(time,a,b);
  const inView=(a,b,c,d)=>e(a,b)-e(c,d);
  // The first involuntary glance is brief. Return to the wall as
  // the fingers tighten, and keep the clasp in sight while it locks.
  const glance=PI*inView(12,16.6,18.4,23);
  let head=glance+.43*e(37.8,42)-.05*e(44,50)-.38*e(56,59);
  let tilt=-.62+.11*e(8,12)+.50*inView(12,16.6,18.4,23)
    -.69*e(37.8,42)+.60*e(44,50);
  tilt+=1.99*e(56,60.7);
  // Secure in the tether, look up the column, then turn. Give the
  // distant south pole and curved water time to read at human FOV.
  head+=PI*e(61,67.8);
  tilt-=1.39*e(61,67.8)+.082*inView(61,67.8,82,88);
  head+=.19*inView(82,86,86.5,90)-.058*inView(86.5,90,91,94);
  tilt-=.32*e(86,90);
  // The stairs recede beneath the boots. The eye stays still
  // while the impression of which way is down changes.
  tilt-=1.16*e(92,98);
  head-=(PI-.38)*e(99,105);
  tilt+=1.54*e(98,102.2)-.66*e(103,106);
  head-=.38*e(113,117);
  tilt+=1.865*e(114,120);
  // Lean around the right shoulder, preserving the fixed glove anchors.
  p.lean=e(61,68)-e(99,105);
  p.eye.x+=.000195*p.lean;
  p.eye.z-=.00031*p.lean;
  const breath=still?0:inView(0,6,112,120);
  head+=.0038*breath*sin(time*1.41);
  tilt+=.005*breath*sin(time*1.77);
  return Object.assign(p,{head,tilt,warp:1,gait:0,speed:0,kind:'ladder',still});
}
export function dawn(at,still=false,real=false){
  const time=clamp(at,0,duration);
  const p=time<120?harness(time,still):route.climb(time,still,real);
  p.time=time;p.still=still;p.dawn=true;
  p.travel=p.metres-ascendStart;
  p.stride=p.distance;
  p.silent=time<2.2;
  p.mist=.82*ease(time,176,212);
  p.optic=1;
  return p;
}
const ascendStart=ascend(285).metres;
export function project(camera,p,yaw=0,pitch=0){
  camera.zoom=p.optic;
  camera.position.copy(p.eye);
  camera.up.set(0,1,0);
  camera.lookAt(p.eye.x-1,p.eye.y,p.eye.z);
  camera.rotateY(-p.head-yaw);
  camera.rotateX(clamp(p.tilt+pitch,-1.54,1.54));
  camera.near=.00006;
  camera.updateProjectionMatrix();
}

// Keep the fixed shoreline in frame when the field glass is raised.
// A cool plume grows just north of New York, then the field opens
// to its neighbours. The lens changes angular size, never eye position.
export function observe(camera,p,choice){
  const t=p.time;
  if(t<176)return;
  const first=ease(t,178,187),spread=ease(t,192,199);
  const wider=ease(t,200,205),lower=ease(t,206,212);
  const target=first-lower;
  const z=-.34-.88*spread,y=-7.61+.11*spread;
  const dx=-2.25-p.eye.x;
  p.head-=Math.atan2(-z,dx)*target;
  p.tilt+=Math.atan2(y-p.eye.y,Math.hypot(z,dx))*target;
  const width=4.4+6.4*spread+6.5*wider;
  const factor=Math.tan(camera.fov*PI/360)/Math.tan(width*PI/360);
  const fit=Math.min(14,Math.max(1,factor*Math.min(1,camera.aspect*1.45)));
  p.optic=choice===1||choice==null&&p.still?1:choice?fit:Math.pow(fit,target);
}
