import {PerspectiveCamera,Vector3} from './vendor/three.module.min.js';
import {coast,gravity} from './mechanics.js?v=11';
import {airframe} from './airframe.js?v=11';

// Four entry points on the route, with no distance compression. The pilot
// can turn without having to look in the direction of the bicycle.
export const flights=['dragonfly','fly-test','fly-sea','fly-horn'];
const {PI,cos,sin,atan2,hypot,min,max,exp}=Math;
const clamp=(v,a,b)=>max(a,min(v,b));
const cruise=20/3600,sprint=30/3600; // km/s

export function flying(id,data,clearance){
  const bicycle=id!=='zero';
  const blocked=airframe(clearance,bicycle?.007:.0018);
  const island=data.island.x/data.projection.referenceRadius;
  // Initial position, local down, heading, inclination and gaze offset.
  const [x,r,a,yaw,pitch,gaze]={
    zero:[-23.96,0,PI,0,0,-.105],
    dragonfly:[-24.30,0,PI,0,0,-.11],
    'fly-test':[-21.5,1,PI,.24,-.22,-.125],
    'fly-sea':[-4.78,2,island-PI,0,.92,.12],
    'fly-horn':[19.32,.045,PI,0,.24,-.04]
  }[id];
  const p=new Vector3(x,r*cos(a),r*sin(a)),v=new Vector3();
  const frame=new PerspectiveCamera(),target=new Vector3(),previous=new Vector3();
  const forward=new Vector3(),right=new Vector3(),up=new Vector3(),control=new Vector3();
  let roll=a,heading=yaw,tilt=pitch,trim=pitch,bank=0,pan=0,head=gaze;
  let paused=false,active=false,drive=false,effort=0,contact=false,steer=0,lift=0;
  function orient(){
    const c=cos(roll),s=sin(roll);
    up.set(0,-c,-s);
    right.set(-sin(heading),s*cos(heading),-c*cos(heading));
    forward.set(cos(heading),s*sin(heading),-c*sin(heading))
      .multiplyScalar(cos(tilt)).addScaledVector(up,sin(tilt));
    frame.position.copy(p);
    frame.up.copy(up);
    frame.lookAt(target.copy(p).add(forward));
    frame.rotateZ(-bank);
  }
  function look(dx,dy){
    if(bicycle){
      pan=clamp(pan+dx,-2.15,2.15);
      head=clamp(head+dy,-1.27,1.26);
    }else{
      heading+=dx;
      tilt=clamp(tilt+dy,-1.53,1.53);
      orient();
    }
  }
  function action(){
    if(!bicycle){v.set(0,0,0);active=false;return;}
    if(!active){active=drive=true;contact=false;}
    else paused=!paused;
  }
  function step(dt,throttle,turn,climb,boost){
    const radius=hypot(p.y,p.z);
    if(bicycle){
      // No preferred vertical on the axis. Acquire it gently as the
      // aircraft descends. Never snap the view 180° on crossing the hub.
      if(radius>.012){
        const diff=atan2(p.z,p.y)-roll;
        roll+=clamp(atan2(sin(diff),cos(diff)),-dt*.31,dt*.31);
      }
      steer+=(turn-steer)*(1-exp(-dt*4));
      lift+=(climb-lift)*(1-exp(-dt*4));
      heading+=steer*dt*.32;
      // Hold the approach angle until the pilot first moves the stick
      // vertically, then ease back to level when the stick is released.
      if(climb)trim=0;
      tilt+=(trim+lift*.78-tilt)*(1-exp(-dt*1.45));
      bank+=(steer*.38-bank)*(1-exp(-dt*3));
      orient();
      const speed=drive?(boost?sprint:cruise):0;
      effort+=((speed/sprint)-effort)*(1-exp(-dt*2.7));
      // Simplified trim and drag in co-rotating air. Lift is limited by
      // the square of airspeed and the load at half the plain radius
      // (25-26). Below flying speed the bicycle really does sink.
      const flow=max(0,v.dot(forward));
      const capacity=gravity(4)*min(1,(flow/.00765)**2);
      const support=min(gravity(radius),capacity)*cos(bank);
      control.copy(forward).multiplyScalar(speed).sub(v)
        .multiplyScalar(drive?1.22:.62).clampLength(0,.0035);
      v.addScaledVector(control,dt).addScaledVector(up,dt*support);
    }else{
      // A suit impulse changes velocity. Releasing the keys does not
      // stop a weightless visitor. No 1/r term or minimum radius.
      control.copy(forward).multiplyScalar(throttle).addScaledVector(right,turn)
        .addScaledVector(up,climb).clampLength(0,1);
      if(control.lengthSq()&&v.dot(control)<(boost?.012:.003))v.addScaledVector(control,dt*(boost?.004:.0016));
    }
    previous.copy(p);
    coast(p,v,dt);
    if(Math.abs(p.x)>24.49||blocked(previous,p)){
      p.copy(previous);v.set(0,0,0);
      contact=true;active=drive=false;effort=0;
    }
    orient();
  }
  function move(dt,throttle,turn,climb,boost){
    if(paused)return false;
    if(throttle||turn||climb){
      contact=false;
      active=true;
      if(throttle>0)drive=true;
      else if(throttle<0)drive=false;
    }
    if(!active)return false;
    const n=max(1,Math.ceil(dt*60));
    for(let i=0;i<n&&active;i++)step(dt/n,throttle,turn,climb,boost);
    if(bicycle&&!drive&&hypot(p.y,p.z)<.00001&&v.length()<.00001&&!turn&&!climb){
      v.set(0,0,0);active=false;effort=0;
    }
    return active;
  }
  function project(camera,model,dt){
    camera.position.copy(p);
    camera.up.copy(frame.up);camera.quaternion.copy(frame.quaternion);
    camera.rotateY(-pan);camera.rotateX(head);
    const near=bicycle?.00004:.00015;
    if(camera.near!==near){camera.near=near;camera.updateProjectionMatrix();}
    if(bicycle){
      model.craft.position.copy(p);
      model.craft.quaternion.copy(frame.quaternion);
      model.animate(active&&!paused?dt:0,v.length()*1000,steer,lift,effort);
    }
  }
  orient();
  return {move,look,action,project,bicycle,position:p,velocity:v,
    get paused(){return paused;},get contact(){return contact;},get active(){return active;}};
}
