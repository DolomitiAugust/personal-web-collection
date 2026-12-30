import {MathUtils,Vector3} from './vendor/three.module.min.js';
import {gravity} from './mechanics.js?v=11';
import {climb,slides,crossings,plain,sections,offRail,steps,length,sample,sway} from './descent-path.js?v=14';

const {smoothstep:ease,clamp,lerp}=MathUtils;
const {sin,cos,min,max,sqrt,atan2,PI}=Math;
// Integrate a travel clock once. Its inverse makes timeline dragging,
// going back a flight and switching to 1x independent of frame rate.
// In a rotating frame the potential drop per kg is ½ ω² (r²-r0²).
function speed(p){
  const {kind,d,remaining:r,flight,part}=p;
  if(kind==='ladder'){
    const natural=lerp(.57,1.16,sqrt(p.gravity/.056));
    return [natural,1+43*ease(d,4,55)*ease(r,4,68)];
  }
  if(kind==='slide'){
    const r0=-part.at(0).origin.y;
    const energy=gravity(1)*(p.origin.y**2-r0**2)*1e6;
    // A gloved rider trims speed during the run and brakes before the
    // lip. Never accelerate indefinitely or skate off the end.
    const natural=min(13,sqrt(1.55**2+max(0,energy)),sqrt(1.5**2+4.3*r));
    const boost=flight===5?14:flight===1?5:4.6;
    return [natural,1+boost*ease(d,5,flight===5?130:55)*ease(r,5,flight===5?200:57)];
  }
  if(part===steps)return [1.65,1+38*ease(d,2,36)*ease(r,5,46)];
  if(part===offRail)return [1.2,1];
  if(flight===0)return [1.55,1+3.8*ease(d,5,19)*ease(r,2,16)];
  if(flight===6)return [1.6,1+1.4*ease(d,1,9)*ease(r,1,10)];
  return [1.5,1+.76*ease(d,1,3)*ease(r,1,3)];
}
const marks=[];
let clock=0,elapsed=0;
for(const part of sections){
  const steps=Math.ceil(part.size/(part.kind==='slide'?1:.2)),ds=part.size/steps;
  for(let i=0;i<steps;i++){
    const m=part.from+ds*i;
    const [rate,warp]=speed(sample(m+ds*.5));
    marks.push({m,clock,elapsed,rate,warp});
    elapsed+=ds/rate;
    clock+=ds/(rate*warp);
  }
}
export const duration=Math.ceil(clock*100)/100;
export const naturalDuration=elapsed;
marks.push({m:length,clock:duration,elapsed,rate:0,warp:1});
function locate(key,value){
  let lo=0,hi=marks.length-1;
  while(hi-lo>1){
    const m=(lo+hi)>>1;
    if(marks[m][key]<=value)lo=m;else hi=m;
  }
  const a=marks[lo],b=marks[hi];
  return [a,b,clamp((value-a[key])/(b[key]-a[key]),0,1)];
}
export function timeAt(m){
  const [a,b,f]=locate('m',m);
  return lerp(a.clock,b.clock,f);
}
// Keep real-time playback invariant to frame rate, including a frame
// that straddles the change from a fast rail to a slow transfer.
export function elapsedAt(time){
  const [a,b,f]=locate('clock',time);
  return lerp(a.elapsed,b.elapsed,f);
}
export function realStep(time,dt){
  const [a,b,t]=locate('clock',time);
  const [lo,hi,u]=locate('elapsed',lerp(a.elapsed,b.elapsed,t)+dt);
  return lerp(lo.clock,hi.clock,u);
}
export const stops={descent:0,ladder:timeAt(climb.from+1.5),rail:timeAt(slides[0].from+3),
  fifth:timeAt(slides[4].from),steps:timeAt(steps.from+1),plain:timeAt(plain.from+1)};
export const ticks=[climb,...crossings,steps,plain].map(s=>timeAt(s.from));

export function ride(time,pace=1,brake=0,still=false,real=false){
  const [a,b,f]=locate('clock',time);
  const metres=lerp(a.m,b.m,f),p=sample(metres);
  p.time=time;
  p.warp=a.warp;
  p.rate=a.rate;
  p.speed=a.rate*(real?1:a.warp)*pace;
  p.brake=max(brake,p.kind==='slide'?1-ease(p.remaining,0,22):0);
  if(p.kind==='ladder'&&!still){
    const drift=sway(p);
    p.eye.z+=drift;
    // Transfer weight from one shoulder to the other. The hands, not
    // the eyes, absorb the rapid cycles during time compression.
    const gait=1-ease(p.speed,1.5,3);
    p.eye.z+=.000013*sin(PI*p.rung)*gait;
  }
  if(p.part===steps||p.part===plain){
    // Two 36 cm treads per stride. Suppress fast oscillations in the
    // time-lapse and stop the gait before the final turn.
    p.stride=metres-plain.from;
    p.gait=still?0:(1-ease(p.speed,2.1,4))*ease(length-metres,0,2);
    p.eye.y+=.000012*p.gait*(1-cos(2*PI*p.stride/.72));
  }
  p.along=offset=>sample(metres+offset);
  return p;
}

const aim=new Vector3();
const slope=pose=>atan2(pose.forward.y,pose.forward.x);
const inclines=slides.map(s=>[slope(s.at(0)),slope(s.at(s.size))]);
// Pitch is relative to the seated or standing frame. This avoids a
// horizon flip when looking over the lip of a nearly vertical flight.
export function project(camera,p,yaw,pitch,still){
  const {d,remaining:r,flight,kind}=p;
  let tilt=0,turn=0,look=-.23;
  if(kind==='ladder'){
    // Glance over a shoulder while coasting. The close rungs leave
    // the frame before time compression would make them flicker.
    const glance=still?0:ease(d,4,16)*ease(r,5,24);
    turn=PI-(1.94+.3*ease(d,60,600))*glance;
    look=-1.01-.15*ease(d,3,12)*ease(r,3,15)+(.7+.27*ease(d,45,470))*glance;
  }else if(kind==='slide'){
    tilt=slope(p);
    // Look ahead along the rail and briefly check the braking hand.
    const check=still?0:ease(r,1,9)*(1-ease(r,10,27));
    const launch=flight===1&&!still?ease(d,0,2)*(1-ease(d,3,9)):0;
    look=-.18-.76*check-.8*launch;
    turn=-.09;
    if(flight===5&&!still){
      const glance=ease(d,850,2200)*ease(r,1350,2500);
      look+=.47*glance;
      turn-=.41*glance;
    }
  }else if(!flight){
    turn=.055+(PI-.055)*ease(d,1.5,10);
    look=-.12-.57*ease(d,0,5)+.63*ease(d,5,14)-.95*(1-ease(r,0,3));
  }else if(p.part===offRail){
    const recenter=ease(d,0,p.part.size);
    tilt=inclines.at(-1)[1]*(1-recenter);
    turn=-.09*(1-recenter)-.29*sin(PI*recenter);
    look=-.18-.20*recenter-.36*sin(PI*recenter);
  }else if(p.part===steps){
    // Watch the two-step gait at the transition to level ground.
    look=-.38+.24*ease(d,0,10)-1.16*(1-ease(r,2,8));
  }else if(flight===6){
    // The last 32 metres are on foot. Follow the landing party, then
    // turn towards the eight-kilometre climb back to the axis.
    turn=PI*ease(d,12,26);
    look=-1.30+1.34*ease(d,.75,6.6)+.68*ease(d,21,31);
  }else{
    const rise=ease(d,0,flight===1?5:3.7),sit=1-ease(r,0,4);
    tilt=(flight===1?0:inclines[flight-2][1])*(1-rise)+inclines[flight-1][0]*sit;
    turn=(flight===1?PI:-.09)*(1-rise)-.09*sit;
    look=-.18-(flight===1?.83:0)*(1-rise)-.24*rise*(1-sit);
  }
  camera.position.copy(p.eye);
  camera.up.set(-sin(tilt),cos(tilt),0);
  camera.lookAt(aim.set(cos(tilt),sin(tilt),0).add(p.eye));
  camera.rotateY(-turn-yaw);
  camera.rotateX(clamp(look+pitch,-1.55,1.55));
  if(camera.near!==.00007){camera.near=.00007;camera.updateProjectionMatrix();}
}
