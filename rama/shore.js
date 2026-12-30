import {MathUtils,Vector3} from './vendor/three.module.min.js';

const {sin,cos,PI,min,max,hypot}=Math,{clamp,smoothstep:ease,lerp}=MathUtils;
const right=PI/2,bearing=3.3,paris=(bearing-PI)*8000,rim=256;
const V=(...a)=>new Vector3(...a);
export const source=V(-24.45,-.059,0);
// x is metres south of the cliff. w is metres west of the high end
// of the stair on the developed map. Both ice and street share angles.
export function place(x,w,drop=0){
  const a=bearing-w/8000,r=8+drop*.001;
  return V(-5+x*.001,r*cos(a),r*sin(a));
}
// The collision deck is a polygon. Put the tools on its actual chord.
function surface(w,r=8050){
  const pitch=2*PI/1536,a=bearing-w/8000;
  return r*cos(pitch/2)/cos((a/pitch%1-.5)*pitch)-8000;
}
const testW=83.54,testX=10;
export const strike=place(testX+.42,testW,surface(testW));
export const impact=158+4*.46;
export const island=place(0,0,-270).setX(0);
export const stops={shore:0,brink:42,shadows:51,curve:60,scope:70,cliff:100,
  stair:110,ice:144,chip:156,vial:169,breeze:208};
export const ticks=[34,44,59,71,88,111,145,158,170,187,213];

const parts=[];
let elapsed=0,walked=0,strides=0;
function leg(kind,end,length=0,speed=1.6){
  const start=parts.at(-1)?.end||0,span=end-start,natural=max(span,length/speed);
  parts.push({kind,start,end,length,natural,span,elapsed,walked,strides});
  elapsed+=natural;
  walked+=length;
  strides+=min(length,speed*span);
}
// After the expedition change and the rest stop, leave the south edge
// of Paris. The three-hour journey in chapter 15 began much earlier.
// Include the gentle bend on the plain in the walking clock.
let routeLength=0;
for(let i=1;i<=128;i++){
  const delta=smooth(i/128)-smooth((i-1)/128);
  routeLength+=hypot(6380/128,(paris-rim)*delta);
}
const run=81.60,stairLength=hypot(run,50);
leg('party',5,8);
leg('plain',34,routeLength);
leg('approach',44,99.24);
leg('shadow',59);
leg('curve',67);
leg('beacon',72,2.6);
leg('scope',88);
leg('east',101,rim+1.1);
leg('ledge',107,2.6);
leg('lip',111,1.6);
leg('stair',143,stairLength,1.69);
leg('pivot',145,testW-run);
leg('boot',150,.76);
leg('onIce',155,testX-1.6);
leg('kneel',158);
leg('chip',162);
leg('collect',170);
leg('vial',177);
leg('stand',182);
leg('return',187,testX-.84+testW-run);
leg('climb',203,stairLength,.84);
leg('rejoin',208,3.6);
leg('breeze',232,29);
export const duration=parts.at(-1).end,naturalDuration=elapsed,length=walked;
const partAt=t=>parts.find(k=>t<k.end)||parts.at(-1);
function smooth(x){return x*x*x*(10-15*x+6*x*x);}
const clock=(p,t)=>t*p.span+smooth(t)*(p.natural-p.span);
export function realTime(time){
  const l=partAt(time);
  return l.elapsed+clock(l,clamp((time-l.start)/l.span,0,1));
}
export function realStep(at,dt){
  const target=realTime(at)+dt;
  if(target>=naturalDuration)return duration;
  const l=parts.find(k=>k.elapsed+k.natural>target);
  let a=0,b=1;
  for(let i=0;i<34;i++){
    const t=(a+b)*.5;
    if(clock(l,t)<target-l.elapsed)a=t;else b=t;
  }
  return l.start+(a+b)*.5*l.span;
}
const direction=(a,yaw)=>V(cos(yaw),sin(yaw)*sin(a),-sin(yaw)*cos(a));
function progress(u,edge){
  const q=min(u,1-u)/edge;
  if(q>=1)return (u-.5*edge)/(1-edge);
  const d=edge*q*q*q*(1-.5*q)/(1-edge);
  return u<.5?d:1-d;
}
function steps(s){
  if(s<79.36)return s/.32;
  if(s<81.28)return 248+(s-79.36)/1.92;
  return 249+(s-81.28)/.32;
}
export function shore(at,still=false,real=false){
  const time=clamp(at,0,duration),l=partAt(time),{kind,span,natural}=l;
  const t=(time-l.start)/span,phase=clock(l,t)/natural;
  const E=(a,b)=>ease(time,a,b),during=(a,b,c,d)=>E(a,b)*(1-E(c,d));
  const u=progress(phase,min(.22,.74/natural)),d=l.length*u;
  const warp=1+30*t*t*(1-t)*(1-t)*(natural/span-1);
  const stride=real?l.walked+d:l.strides+min(l.length,span*l.length/natural)*progress(t,min(.22,.74/span));
  const gait=l.length?ease(min(phase,1-phase)*natural,0,.64):0;
  let x=-.76,w=rim,along=0,drop=0;
  if(time<5){x=-6488+d;w=paris;}
  else if(time<34){x=-6480+6380*u;w=lerp(paris,rim,smooth(u));}
  else if(time<44)x=-100+d;
  else if(time>=67&&time<72)x-=d;
  else if(time>=72&&time<101){x=-3.36;if(time>=88)w=rim-d;}
  else if(time>=101&&time<111){w=-1.1*(1-E(109,111));x=time<107?-3.36+d:-.76+d;}
  else if(time>=111&&time<143){x=.84;along=w=run*u;}
  else if(time>=143&&time<187){
    x=.84;w=testW;
    if(time<145)w=run+d;
    else if(time<150)x+=d;
    else if(time<155)x=1.60+d;
    else if(time<182)x=testX;
    else {x=testX-min(d,testX-.84);w-=max(0,d-(testX-.84));}
    drop=surface(w);
  }else if(time>=187&&time<203){x=.84;along=w=run*(1-u);}
  else if(time>=203){
    w=-1.1*E(203,204.8);
    x=.84-2.5*E(204.8,208);
    if(time>=208)x-=d;
  }
  const step=steps(along);
  const stairs=kind==='stair'||kind==='climb';
  if(stairs)drop=step>249?lerp(49.8,surface(w),step-249):.2*step;
  if(x<0)drop=surface(w,8000);
  const a=bearing-w/8000,up=V(0,-cos(a),-sin(a)),ground=place(x,w,drop);
  const height=1.68-.99*during(155,158,177,181)+
    (still?0:gait*(1-ease(real?1:warp,1.6,4))*.009*(1-cos(2*PI*stride/.79)));
  const eye=ground.clone().addScaledVector(up,height*.001);
  const face=right*(-during(86,90,99,103)+during(108,111,143,145))+
    PI*E(178,182)+right*during(185,187,203,206);
  const forward=direction(a,face);
  const scatter=during(40,44,66,70),reveal=during(67,73,84,88);
  const wave=during(51,52.5,56,57.5);
  const raise=during(68,72,84,88);
  const wind=E(213,218)*(1-E(219,224));
  const optic=1+(still?0:17*during(47,50,56.5,59)+5*during(72,75,83,86));
  // Keep both belayers against the cliff on the plain side, even
  // while Laura is at ice level. Keep the centre lane free on return.
  const heading=-right*during(86,90,99,103)-PI*E(204,208);
  const wait=during(95,100,205,209);
  function teammate(side){
    const space=side>0?3.6:6.8;
    const offset=side*lerp(.92,1.79,during(34,42,89,93));
    const ahead=space*(1-during(34,42,89,94))*(1-.36*E(204,208));
    const cx=min(-.58,time>=204?x-ahead:x+ahead*cos(heading)-offset*sin(heading));
    const cw=time>=204?w+offset:w+offset*cos(heading)+ahead*sin(heading);
    const vx=lerp(cx,-1.15,wait),vw=lerp(cw,-1.1+side*2.12,wait);
    return place(vx,vw,surface(vw,8000));
  }
  const peter=teammate(1),boris=teammate(-1);
  const beam=ground.clone().addScaledVector(forward,.008);
  beam.lerp(place(124,rim,50),scatter);
  const sweep=place(0,lerp(250,-160,E(74,82)),-540+90*sin(time*.87)).setX(-.13);
  beam.lerp(sweep,reveal);
  const p={time,t,kind,x,w,along,step,drop,up,ground,eye,height,forward,walkDir:forward,
    metres:l.walked+d,remaining:l.length-d,gait,stride,warp,wind,scatter,beam,reveal,optic,wave,
    strike,fracture:time-impact,peter,boris,heading,raise,teamGait:gait*(1-wait),pair:1,face};
  return p;
}
export function project(camera,p,yaw=0,pitch=0,still=false){
  const time=p.time,E=(a,b)=>ease(time,a,b),span=(a,b,c,d)=>E(a,b)*(1-E(c,d));
  const target=island.clone().sub(p.eye),v=direction(bearing-p.w/8000,right);
  const islandYaw=Math.atan2(target.dot(v),target.x);
  const islandPitch=Math.asin(target.dot(p.up)/target.length());
  let head=p.face,tilt=-.10;
  if(!still){
    head+=.21*span(6,12,15,22);
    tilt+=.27*span(6,12,15,22);
  }
  head+=1.39*span(58.6,61.5,63.5,67);
  tilt+=-.298*span(40,45,57,61)+.41*span(58.7,61,62,65);
  if(!still)tilt+=1.32*span(61.8,64.4,64.7,68.5);
  const look=span(66,70,85,88);
  head=lerp(head,islandYaw,look);
  tilt=lerp(tilt,islandPitch,look);
  tilt-=.51*span(96,101,105,110)+.48*span(106,112,140,145);
  head-=.23*span(113,118,121,128);
  if(!still){
    head-=.91*span(121,128,130,137);
    tilt+=.46*span(120,127,129,137);
  }
  tilt-=1.20*span(141,145,149,154)+.92*span(154,158,170,172.38)+.15*span(170,172.38,177,181);
  tilt+=.34*span(181,185,186,189)+.58*span(186,190,201,205);
  head+=.78*span(214,218,219,224)+2.85*E(222,231);
  tilt+=.22*E(213,218);
  camera.position.copy(p.eye);camera.up.copy(p.up);
  camera.lookAt(target.copy(p.eye).setX(p.eye.x+1));
  camera.rotateY(-head-yaw);
  camera.rotateX(clamp(tilt+pitch,-1.54,1.54));
  camera.near=.000055;
  camera.zoom=p.optic;
  camera.updateProjectionMatrix();
}
