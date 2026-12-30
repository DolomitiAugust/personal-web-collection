import {Vector3} from './vendor/three.module.min.js';
import {fieldOfView} from './optics.js?v=22';
import {omega} from './mechanics.js?v=11';

export const arrivalDuration=34;
const {sin,cos,exp,log,hypot,PI,min,max}=Math;
const target=new Vector3();
// Aim between the outer jamb and the farthest tip of the recessed wheel.
// The handle is 1.3 metres from the door seam along a 4.92 m wall.
const angle=.43/4.92,face=.00491;
const standOff=.0029;

// The shot covers nearly five orders of magnitude. Interpolate the logarithm
// of the range in kilometres. Harmonic slopes keep the dolly moving in one
// direction without stopping at every keyframe.
const keys=[
  [0,280],[3,128],[6,56],[8,30],[10.5,10],[13,2.4],[16,.47],
  [18.5,.193],[20,.178],[21,.159],[24,.066],[27,.018],[29,.0065],[31,standOff]
].map(([t,r])=>({t,x:log(r)}));
const rate=(a,b)=>(b.x-a.x)/(b.t-a.t);
for(const [i,k] of keys.entries()){
  const a=keys[i-1],b=keys[i+1];
  k.speed=!b?0:!a?rate(k,b):2/(1/rate(a,k)+1/rate(k,b));
}
function rangeAt(t){
  const i=keys.findIndex(k=>k.t>t);
  if(i<0)return standOff;
  const a=keys[i-1],b=keys[i],dt=b.t-a.t,u=(t-a.t)/dt,v=1-u;
  return exp(a.x+(b.x-a.x)*u*u*(3-2*u)+dt*u*v*(v*a.speed-u*b.speed));
}

const unit=x=>max(0,min(1,x));
const ease=x=>x*x*(3-2*x);

// Inverse rotation puts an initially inertial camera in the rotating
// hull frame. Integrating the spin rate as it falls from omega to zero
// makes both attitude and velocity match the landing surface at t=18.
function residualSpin(t){
  if(t<6)return omega*(12-t);
  const x=unit((18-t)/12);
  return omega*12*x*x*x*(1-x/2);
}

// Evaluate an absolute time so pausing, seeking and resizing all reconstruct
// the same shot. The caller supplies the visitor's normal rectilinear lens.
export function inbound(camera,seconds){
  const t=max(0,seconds),aspect=camera.aspect;
  const ramp=(a,b)=>ease(unit((t-a)/(b-a)));
  // At the disc, frame all three locks even on very wide or tall displays.
  const pullback=max(.18,.042+max(.087*hypot(1,aspect),.083/aspect));
  // Frame the whole doorway including its wheel. Leave the upper and
  // lower 15% clear for the title and playback controls in landscape.
  const halfHeight=Math.tan(fieldOfView(aspect)*PI/360);
  const clearance=max(standOff,.00189/halfHeight,.00145/(halfHeight*aspect));
  const range=rangeAt(t)*(1+(pullback/.18-1)*ramp(11,17)*(1-ramp(21,29))
    +(clearance/standOff-1)*ramp(26,31));
  // As the rim fills the viewport, transfer attention from the centre
  // of the ship to the north hub. Approach the handle from outside Alpha.
  const lock=ramp(19.5,25.5),door=ramp(24,29);
  target.set(-25*ramp(5.5,10.5)-.002*lock,
    -.058*lock-face*cos(angle)*door,-face*sin(angle)*door);
  const pitch=1.39-ramp(5,15)+(PI/2-.39)*ramp(22,31);
  // Keep the long axis aligned with the screen's longer dimension, then
  // match the local vertical at the wall. Coupling the heading and bank
  // keeps a distant point on the end plate steady during the turn.
  const bank=-(.19+1.62*ease(unit((aspect-.72)/.64)))*(1-ramp(8,17));
  const heading=angle+bank+residualSpin(t);
  const c=cos(heading),s=sin(heading);
  const radial=range*sin(pitch),axial=range*cos(pitch);
  camera.position.set(-25-.002*lock-axial,target.y-radial*c,target.z-radial*s);
  const x=target.x-camera.position.x,d=hypot(x,radial);
  camera.up.set(-radial/d*cos(bank),x/d*c*cos(bank)+s*sin(bank),
    x/d*s*cos(bank)-c*sin(bank));
  camera.lookAt(target);
  camera.near=max(.00006,.001*range);
  camera.far=410;
  camera.updateProjectionMatrix();
  return {range:d,stage:t<13?'approach':t<21?'disc':'alpha'};
}
