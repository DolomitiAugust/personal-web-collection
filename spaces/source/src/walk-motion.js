// Velocities are in metres and radians per second. Integrate over the
// interval, not just at its end, so a tap between two frames still counts.
function step(axis,target,dt,reduced,turn=false){
  const v=axis.speed;
  const braking=Math.abs(target)<Math.abs(v);
  const tau=turn ? (braking ? .028 : .070) : (braking ? .034 : .078);
  const delta=reduced?0:(v-target)*Math.exp(-dt/tau);
  axis.speed=Math.abs(delta)<.001?target:target+delta;
  return target*dt+(reduced?0:tau*(v-target-delta));
}

export function stickAxis(x,y){
  const r=Math.hypot(x,y);
  if(r<=.105)return [0,0];
  const travel=(Math.min(1,r)-.105)/.895;
  // A light nudge makes a small step, without snapping diagonals to an axis.
  const gain=travel*(.52+.48*travel)/r;
  return [x*gain,y*gain];
}

export function walkMotion(eye,move,reduced){
  const side={speed:0},forward={speed:0},yaw={speed:0};
  const events=[];
  const idle={x:0,z:0,turn:0};
  let target=idle,time=null;

  function command(now,x,z,turn,fast){
    const pace=(fast?2.28:1.32)/Math.max(1,Math.hypot(x,z));
    const next={at:now,x:x*pace,z:z*pace,turn:turn*1.48};
    const prev=events.at(-1)??target;
    if(prev.x===next.x&&prev.z===next.z&&prev.turn===next.turn)return;
    if(time===null)time=now;
    events.push(next);
  }
  function integrate(end){
    // Sample the heading halfway through each short arc, including turns
    // against a wall. All collision displacements stay in world coordinates.
    while(time<end){
      const until=Math.min(end,time+1000/60);
      const dt=(until-time)/1000;
      time=until;
      const x=step(side,target.x,dt,reduced.matches);
      const z=step(forward,target.z,dt,reduced.matches);
      const angle=step(yaw,target.turn,dt,reduced.matches,true);
      const heading=eye.rotation.y+angle*.5;
      eye.rotation.y+=angle;
      if(x||z){
        const c=Math.cos(heading),s=Math.sin(heading);
        move(eye.position,x*c-z*s,-z*c-x*s);
      }
    }
  }
  function advance(now){
    if(time===null)return false;
    const {x,z}=eye.position;
    // Recover time on slower phones, but never replay a long background stall.
    time=Math.max(time,now-150);
    let i=0;
    while(i<events.length&&events[i].at<=now){
      integrate(events[i].at);
      target=events[i++];
    }
    if(i)events.splice(0,i);
    integrate(now);
    if(!events.length&&!target.x&&!target.z&&!target.turn&&!side.speed&&!forward.speed&&!yaw.speed)time=null;
    return Math.hypot(eye.position.x-x,eye.position.z-z)>1e-7;
  }
  function stop(){
    time=null;target=idle;events.length=0;
    side.speed=forward.speed=yaw.speed=0;
  }
  return {command,advance,stop,get inMotion(){return time!==null}};
}
