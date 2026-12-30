import * as T from './vendor/three.module.min.js';
import {shade} from './biot-shade.js?v=34';
import {eye,radius} from './collision.js?v=27';
import {gravity} from './mechanics.js?v=11';

const {PI,sin,cos,atan2,hypot,tan,min,max}=Math;
const visitorRadius=radius*1000*Math.SQRT2+.026;
const ease=T.MathUtils.smoothstep;
const grade=z=>z>0?z*tan(PI/192):-z*tan(PI/1536);
const standOff=2.65,flight=.70,acceleration=gravity(7.55)*1000;

// One visit consists of working, turning, crossing and returning. Ease
// position and velocity together so the IK feet can follow ground travel.
export function trip(t,a,b,from,to,work,turn,walk){
  const half=work+turn*2+walk,period=2*half;
  const back=t%period>=half,u=t%half;
  const angle=atan2(b.z-a.z,b.x-a.x);
  const k=T.MathUtils.clamp((u-work-turn)/walk,0,1);
  const along=k-sin(2*PI*k)/(2*PI),f=back?1-along:along;
  const length=hypot(b.x-a.x,b.z-a.z);
  const heading=angle+(back?PI:0);
  const short=d=>atan2(sin(d),cos(d));
  const departure=u<half-turn;
  const start=departure?(back?to:from):heading;
  const delta=short((departure?heading:(back?from:to))-start);
  const q=T.MathUtils.clamp((u-(departure?work:half-turn))/turn,0,1);
  const pivot=delta*q*q*(3-2*q),spin=6*delta*q*(1-q)/turn;
  return {x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,yaw:start+pivot,pivot,spin,
    distance:length*(back?1+along:along),speed:length*(1-cos(2*PI*k))/walk,
    working:1-ease(u,work-.72,work)+ease(u,half-.54,half),back,u};
}

// The visitor moves first. Prevent a worker from entering the visitor's
// swept footprint, including while the visitor stands on its back.
export function occupied(p,a,b,size,height){
  if(p.y>height+eye*1000+.055||p.y<-.34)return false;
  const dx=b.x-a.x,dz=b.z-a.z;
  const t=max(0,min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/max(.000001,dx*dx+dz*dz)));
  const d=hypot(p.x-a.x-t*dx,p.z-a.z-t*dz);
  return d<visitorRadius+size/cos(PI/12)+.035;
}

function mover(frame,solids,model,route,size,height,kind){
  const {root,pose}=model;
  frame.add(root);
  const place=solids.body(size,height),shadow=shade(root,kind);
  const spar=root.getObjectByName('Recovered spar');
  let t=0,last;
  return (dt,now,visitor,state,sun)=>{
    let p=route(t+dt);
    // A stationary observer can hold up a worker, never be pushed along
    // or followed. Resume from the same point when the aisle is clear.
    if(last&&(p.x!==last.x||p.z!==last.z)&&occupied(visitor,last,p,size,height))p=last;
    else {t+=dt;last=p;}
    const y=kind==='spider'?grade(p.z):0;
    root.position.set(p.x,y,p.z);
    root.rotation.set(kind==='spider'?(p.z>0?-PI/192:PI/1536):0,-p.yaw,0);
    place(p.x,y,p.z);
    if(spar){
      pose(t,p.distance,p.speed,p.cut,p.carry,p.pivot,p.spin);
      if(p.drop>=1)spar.visible=false;
      if(p.drop>0){
        // Ballistic release from the raised shears to the dark centre.
        spar.position.x+=(standOff-1.04)*p.drop;
        spar.position.y+=p.drop*(.5*acceleration*flight*flight*(1-p.drop)-.76);
        spar.rotation.x=3.9*p.drop;
      }else spar.rotation.x=0;
    }else pose(t,p.distance,p.speed,p.working,p.pivot,p.spin);
    shadow(sun,state);
    return p;
  };
}

export function collection(t){
  const a={x:0,z:0},b={x:-4.55,z:3.15},angle=atan2(b.z,b.x);
  const d=1-standOff/hypot(b.x,b.z);
  b.x*=d;b.z*=d;
  const p=trip(t,a,b,PI/2,angle,5.6,1.9,7.4);
  p.drop=p.back?T.MathUtils.clamp((p.u-.86)/flight,0,1):0;
  p.carry=p.back?1-ease(p.u,.86+flight,2.16):ease(p.u,3.65,5.31);
  p.cut=p.back?ease(p.u,15.94,16.8):1-ease(p.u,5.31,5.6);
  return p;
}

export async function workshop(id,frame,solids){
  if(id==='crab'){
    const [{crab},{yard}]=await Promise.all([import('./biot-crab.js?v=34'),import('./biot-yard.js?v=34')]);
    const tube=yard(frame,solids);
    const recycle=mover(frame,solids,crab(),collection,1.54,1.17,'crab');
    return (...args)=>{
      const p=recycle(...args);
      tube.visible=p.carry===0&&(!p.back||p.u>14);
    };
  }
  const [{spider},{equipment}]=await Promise.all([import('./biot-spider.js?v=34'),import('./alpha-camp.js?v=34')]);
  equipment(frame,(x,y,z,w,h,d)=>solids.box(x,y+grade(z),z,w,h+.022,d));
  const seek=(a,b,heading,offset)=>mover(frame,solids,spider(),
    t=>trip(t+offset,a,b,heading,heading,4.3,.79,3.28),.444,.53,'spider');
  const blue=seek({x:1.12,z:-1.143},{x:2.21,z:-1.294},-PI/2,0);
  const tanks=seek({x:-1.68,z:1.607},{x:-.73,z:2.043},PI/2,6.46);
  return (...args)=>{blue(...args);tanks(...args);};
}
