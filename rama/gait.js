// Personal motion is evaluated in metres. The traveller still owns the
// swept body and its ballistic trajectory in Rama's kilometre frame.
import {Vector3,MathUtils} from './vendor/three.module.min.js';
import {gravity} from './mechanics.js?v=11';

const {exp,hypot,sin,cos,PI}=Math,{clamp,smoothstep}=MathUtils;
const bounded=(n,max)=>clamp(n,-max,max);

export function footing(name,ice){
  if(name==='Cylindrical Sea')return ice>=.4?'ice':'water';
  if(name.endsWith(' plain'))return 'plain';
  if(/stone|paving|North shore descent/i.test(name))return 'stone';
  return 'metal';
}

export function gait(pilot,contact){
  let vx,vs,aim,tilt,step,foot,weight,lag,landing,elapsedHit,drift;
  const previous=new Vector3();
  // Shared by the eye, pressure suit and its projected shadow. Keep the
  // undisturbed eye anchor even while the camera catches up on stairs.
  const motion={anchor:previous};
  let along,across;
  let placed;
  function reset(){
    vx=vs=aim=tilt=step=weight=lag=landing=elapsedHit=drift=0;
    foot=1;placed=false;along=across=0;
  }
  reset();

  // Keep the total drag angle. Consume a bounded remainder after release,
  // so tracking is immediate even after a slow frame or a fast sweep.
  function turn(dt,pan,nod,still){
    const tau=still?0:.029;
    const k=tau?exp(-dt/tau):0;
    const x=aim+pan*dt,y=tilt+nod*dt;
    aim=bounded(aim*k+tau*pan*(1-k),.045);
    tilt=bounded(tilt*k+tau*nod*(1-k),.045);
    if(Math.abs(aim)<.00004)aim=0;
    if(Math.abs(tilt)<.00004)tilt=0;
    pilot.look(x-aim,y-tilt);
  }
  function jump(){
    const c=cos(pilot.heading),s=sin(pilot.heading);
    // Preserve momentum even if the head turned since the last footfall.
    if(!pilot.jump((vx*c-vs*s)*.001,(-vx*s-vs*c)*.001))return false;
    vx=vs=weight=step=0;
    return true;
  }

  function advance(camera,dt,{forward=0,side=0,rise=0,wheel=0,pan=0,nod=0,still=false,ice=0}){
    const margin=still?0:.00024;
    if(!placed){
      pilot.project(camera,margin);
      previous.copy(camera.position);
      placed=true;
    }
    const ground=pilot.grounded,air=pilot.ballistic;
    const r=hypot(previous.y,previous.z);
    const localG=gravity(r)*1000;
    const load=clamp(Math.sqrt(localG/5.5),.42,1);
    turn(dt,pan,nod,still);
    const c=cos(pilot.heading),s=sin(pilot.heading);
    // Store momentum in the cylinder's tangent frame. Integrate an
    // exponential response exactly, including the distance in this frame.
    // The long-distance boost and the scroll wheel are separate drives:
    // releasing Shift must never coast tens of metres through a doorway.
    const speed=hypot(forward,side);
    const fraction=Math.min(1,1.9/Math.max(speed,.001));
    const tx=(forward*c-side*s)*fraction,ts=(-forward*s-side*c)*fraction;
    const walking=ground&&!rise;
    const tau=still||!walking?0:(speed?.091:.065)/(.75+.25*load);
    const blend=tau?1-exp(-dt/tau):1;
    const dx=(vx-tx)*tau*blend,ds=(vs-ts)*tau*blend;
    vx+=blend*(tx-vx);vs+=blend*(ts-vs);
    if(!walking||(!speed&&hypot(vx,vs)<.004))vx=vs=0;
    const f=forward*dt+dx*c-ds*s+wheel;
    const l=side*dt-dx*s-ds*c;
    const flying=pilot.move(f*.001,l*.001,rise*.001*dt,dt);
    pilot.project(camera,margin);
    const position=camera.position,R=hypot(position.y,position.z);
    const deltaX=(position.x-previous.x)*1000;
    const arc=(position.z*previous.y-position.y*previous.z)*1000/r;
    const height=(r-R)*1000;
    const distance=hypot(deltaX,arc);
    const elapsed=Math.max(.001,dt);
    const rate=hypot(distance,height)/elapsed;
    previous.copy(position);

    // Subtract the component lost to a collision, preserving wall slides.
    // A stationary walker pushing into a rail has no gait or stored push.
    const mx=f*c-l*s-deltaX,ms=-f*s-l*c-arc;
    const miss=mx*mx+ms*ms;
    if(!pilot.grounded)vx=vs=0;
    else if(miss>1e-10){
      const loss=Math.max(0,(vx*mx+vs*ms)/miss);
      vx-=mx*loss;vs-=ms*loss;
      if(hypot(vx,vs)<.004)vx=vs=0;
    }

    const impact=pilot.impact;
    const standing=pilot.grounded&&walking;
    const pace=standing?distance/elapsed:0;
    const stride=.77+.24*(1-load)+.08*smoothstep(pace,1.6,4);
    const activity=smoothstep(pace,.04,1.24)*(1-smoothstep(pace,3.7,6));
    if(impact>.28&&pilot.grounded){
      const force=clamp(impact/3,.18,1);
      contact(footing(pilot.surface,ice),force,foot,true);
      landing=force;elapsedHit=0;weight=step=0;
    }else if(standing&&pace>.01&&pace<6){
      step+=Math.min(distance/stride,dt*2.85);
      if(step>=1){
        step-=1;foot=-foot;
        contact(footing(pilot.surface,ice),(.19+.55*activity)*(.58+.42*load),foot,false);
      }
    }else if(!standing||pace>=6)step=0;

    let dip=0,offset=0;
    if(still){
      weight=lag=landing=elapsedHit=drift=0;
    }else{
      // The feet climb a tread in one sweep. The eyes follow over several
      // frames. A critically damped compression absorbs landing impacts.
      lag=bounded(lag*exp(-dt/.068)-(standing?height:0),.22);
      weight+=(activity-weight)*(1-exp(-dt/.061));
      const goal=air&&flying?bounded(height/elapsed,2.5)*.002:0;
      drift+=(goal-drift)*(1-exp(-dt/.113));
      if(Math.abs(lag)<.00013)lag=0;
      if(weight<.003)weight=0;
      if(Math.abs(drift)<.00004)drift=0;
      if(elapsedHit>.56)landing=0;
      const phase=step*PI;
      const sway=foot*sin(phase)*weight;
      const bob=-cos(phase*2)*weight;
      const t=elapsedHit/.064;
      dip=landing*t*exp(1-t);
      const up=bounded(lag+.014*bob-.055*dip,.225);
      offset=up;
      const lateral=.011*sway;
      // Camera offsets incl. the entire near plane fit inside the already
      // swept footprint. Never feed them back into the next physics step.
      position.addScaledVector(camera.up,up*.001);
      position.x-=s*lateral*.001;
      position.y+=previous.z/R*c*lateral*.001;
      position.z-=previous.y/R*c*lateral*.001;
      camera.rotateX(drift+.0016*bob-.009*dip);
      camera.rotateZ(.0026*sway);
      if(landing)elapsedHit+=dt;
    }
    // A slide along a wall can have a different direction from the keys.
    // Retain that direction while the final step settles.
    if(!weight)along=across=0;
    else if(distance>1e-5){
      const k=1-exp(-dt/.055);
      along+=k*((deltaX*c-arc*s)/distance-along);
      across+=k*((-deltaX*s-arc*c)/distance-across);
    }
    Object.assign(motion,{step,foot,weight,along,across,stride,dip,offset,still,
      heading:pilot.heading,grounded:pilot.grounded,ballistic:pilot.ballistic});
    return {active:!!(aim||tilt||vx||vs||flying||weight||lag||landing||drift),rate,radius:R,motion};
  }
  return {reset,jump,advance,look(dx,dy){aim+=dx;tilt+=dy;}};
}
