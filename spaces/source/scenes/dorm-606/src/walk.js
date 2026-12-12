import { bathroomDoor } from './bath-door.js';
import { MathUtils } from 'three';

const eyeHeight = 1.58;
const radius = 0.105;
const speed = 1.25;
const keys = {
  KeyW:'forward', ArrowUp:'forward', KeyS:'back', ArrowDown:'back',
  KeyA:'left', ArrowLeft:'left', KeyD:'right', ArrowRight:'right',
};
const directions = ['forward','back','left','right'];

// Plan coordinates are [minX, maxX, minZ, maxZ], in metres.
const obstacles = [
  [-1.56,-0.49,-0.90,1.20], [0.49,1.56,-0.90,1.20], // Beds
  [1.10,1.31,-2.12,-1.93], // Waste basket beside the right desk
  [-1.46,-0.46,-1.35,-0.91], // Suitcase and open carton at the black bed end
  [-1.55,-0.59,-2.81,-2.19], [0.94,1.55,-1.89,-0.933], // Desk carcasses
  [-1.55,-1.42,-2.20,-1.99], [-0.78,-0.54,-2.20,-1.99], // Open cabinet doors and hanging clothes
  [-1.25,-0.77,-2.06,-1.58], [0.46,0.94,-1.68,-1.20], // Pulled-out chairs
  [-0.61,0.41,-2.71,-2.31], [-0.71,-0.39,-2.21,-1.99], // Clothes rack and tote
  [-1.56,-0.40,1.60,1.69], [0.40,1.56,1.60,1.69], // Balcony door jambs
  [-0.50,-0.42,1.62,bathroomDoor.start], [-0.50,-0.42,bathroomDoor.end,3.72], // Bathroom doorway
  [1.01,1.56,1.90,3.59], [0.57,1.01,1.75,2.18], // Counter and stool supporting the large laundry tub
  [0.36,0.54,1.83,2.17], [0.95,1.01,2.20,2.53], // Open carton and floor basin projecting beyond the stone
  [-1.25,-0.77,1.80,2.54], // Squat toilet and cistern
];
// Match the two door poses used by the model and its floor plan.
const openLeaf=[-.437,1.672,-.018,2.433], closedLeaf=[-.437,1.672,.432,1.672];
const bathroomLeaf=[bathroomDoor.hingeX,bathroomDoor.hingeZ,bathroomDoor.tipX,bathroomDoor.tipZ];
const clearance=radius+.019;

function contact(x,z,[ax,az,bx,bz]) {
  const vx=bx-ax, vz=bz-az;
  const t=MathUtils.clamp(((x-ax)*vx+(z-az)*vz)/(vx*vx+vz*vz),0,1);
  const dx=x-ax-t*vx, dz=z-az-t*vz;
  const distance=Math.hypot(dx,dz);
  return distance<clearance ? {dx,dz,distance} : null;
}

function canStand(x,z,leaf) {
  if (x < -1.56+radius || x > 1.56-radius || z < -2.82+radius || z > 3.65-radius) return false;
  for (const [left,right,near,far] of obstacles) {
    const dx=x-MathUtils.clamp(x,left,right), dz=z-MathUtils.clamp(z,near,far);
    if (dx*dx+dz*dz < radius*radius) return false;
  }
  return !contact(x,z,leaf) && !contact(x,z,bathroomLeaf);
}

function spawnNear(eye,leaf) {
  if (canStand(eye.x,eye.z,leaf)) return [eye.x,eye.z];
  // Inside-camera presets can put the lens closer to a jamb than a person fits.
  for (let dist=0.05; dist<=0.45; dist+=0.05) {
    for (let i=0; i<16; i++) {
      const angle=i*Math.PI/8, x=eye.x+dist*Math.cos(angle), z=eye.z+dist*Math.sin(angle);
      if (canStand(x,z,leaf)) return [x,z];
    }
  }
  return [0.08,0.94];
}

export function makeWalk({canvas,camera,onMove,onExit,isDoorClosed}) {
  const pad=document.querySelector('#walk-pad');
  const pressed=new Set(), touches=new Map();
  let listeners=null, drag=null, yaw=0, pitch=0;
  let oldCursor='', oldTouch='', oldPadTouch='';

  function canSwingDoor() {
    const {x,z}=camera.position;
    // Exclude the swept sector and the clearance around both end positions.
    const [ax,az,bx,bz]=openLeaf;
    const u=x-ax,v=z-az;
    if (v>=0 && v*(bx-ax)<=u*(bz-az) && Math.hypot(u,v)<closedLeaf[2]-ax+clearance) return false;
    return !contact(x,z,openLeaf) && !contact(x,z,closedLeaf);
  }

  function orient() {
    camera.rotation.set(pitch,-yaw,0,'YXZ');
    camera.updateMatrixWorld();
  }
  function advance(strafe,forward,distance) {
    const norm=Math.hypot(strafe,forward);
    if (!norm || !(distance>0)) return;
    const dx=(Math.cos(yaw)*strafe+Math.sin(yaw)*forward)*distance/norm;
    const dz=(Math.sin(yaw)*strafe-Math.cos(yaw)*forward)*distance/norm;
    // Check short increments and slide along whichever axis remains clear.
    const n=Math.ceil(distance/0.030), p=camera.position;
    const leaf=isDoorClosed() ? closedLeaf : openLeaf;
    for (let i=0;i<n;i++) {
      let x=p.x+dx/n,z=p.z+dz/n;
      // Retain the tangential movement along the angled glass leaf, so a
      // straight walk down the aisle can pass its projecting outer corner.
      const hit=contact(x,z,leaf);
      if (hit && hit.distance>0) {
        const push=(clearance+.0001)/hit.distance-1;
        x+=hit.dx*push;
        z+=hit.dz*push;
      }
      if (canStand(x,p.z,leaf)) p.x=x;
      if (canStand(p.x,z,leaf)) p.z=z;
    }
    camera.updateMatrixWorld();
  }
  function clearInput() {
    pressed.clear();
    if (drag) {
      if (canvas.hasPointerCapture(drag.id)) canvas.releasePointerCapture(drag.id);
      drag=null;
    }
    for(const [id,{button}] of touches) {
      if (button.hasPointerCapture(id)) button.releasePointerCapture(id);
    }
    touches.clear();
    if (listeners) canvas.style.cursor='grab';
  }
  function stop() {
    if (!listeners) return;
    listeners.abort(); listeners=null;
    clearInput();
    canvas.style.cursor=oldCursor; canvas.style.touchAction=oldTouch;
    if (pad) pad.style.touchAction=oldPadTouch;
  }
  function keyDown(e) {
    if (e.code==='Escape') {
      e.preventDefault(); stop(); onExit(); return;
    }
    if (!Object.hasOwn(keys,e.code) || e.altKey || e.ctrlKey || e.metaKey ||
        e.target?.closest?.('input,textarea,select,[contenteditable=true]')) return;
    e.preventDefault();
    if (!pressed.has(e.code)) { pressed.add(e.code); onMove(); }
  }
  function keyUp(e) {
    if (pressed.delete(e.code)) { e.preventDefault(); onMove(); }
  }
  function startDrag(e) {
    if (drag || e.button!==0) return;
    e.preventDefault();
    canvas.focus({preventScroll:true}); canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY}; canvas.style.cursor='grabbing';
  }
  function moveDrag(e) {
    if (!drag || drag.id!==e.pointerId) return;
    const sensitivity=2.45/Math.max(320,canvas.clientHeight);
    yaw+=(e.clientX-drag.x)*sensitivity;
    pitch=MathUtils.clamp(pitch-(e.clientY-drag.y)*sensitivity,-1.38,1.38);
    drag.x=e.clientX; drag.y=e.clientY;
    orient(); onMove();
  }
  function endDrag(e) {
    if (drag?.id!==e.pointerId) return;
    drag=null; canvas.style.cursor='grab';
  }
  function pressButton(e) {
    const button=e.target.closest?.('[data-step]');
    if (!button || !directions.includes(button.dataset.step) || e.button!==0) return;
    e.preventDefault();
    button.setPointerCapture(e.pointerId);
    touches.set(e.pointerId,{direction:button.dataset.step,button,stepped:false});
    onMove();
  }
  function releaseButton(e) {
    const touch=touches.get(e.pointerId);
    if (!touch) return;
    touches.delete(e.pointerId);
    // A short tap can start and end before the next animation frame.
    if (e.type==='pointerup' && !touch.stepped && !pressed.size && !touches.size) {
      const dir=touch.direction;
      advance(Number(dir==='right')-Number(dir==='left'),Number(dir==='forward')-Number(dir==='back'),0.075);
    }
    onMove();
  }
  function start(eye,look) {
    stop();
    const inRoom=eye.y>0.15 && eye.y<2.68 && Math.abs(eye.x)<1.8 && eye.z>-3 && eye.z<3.9;
    const [x,z]=inRoom ? spawnNear(eye,isDoorClosed() ? closedLeaf : openLeaf) : [0.08,0.94];
    camera.position.set(x,eyeHeight,z);
    const dx=look.x-eye.x, dy=look.y-eye.y, dz=look.z-eye.z;
    const horizontal=Math.hypot(dx,dz);
    yaw=inRoom && horizontal>0.001 ? Math.atan2(dx,-dz) : 0;
    pitch=inRoom && horizontal>0.001 ? MathUtils.clamp(Math.atan2(dy,horizontal),-1.38,1.38) : 0;
    orient();
    oldCursor=canvas.style.cursor; oldTouch=canvas.style.touchAction;
    canvas.style.cursor='grab'; canvas.style.touchAction='none';
    listeners=new AbortController();
    const opt={signal:listeners.signal};
    window.addEventListener('keydown',keyDown,opt);
    window.addEventListener('keyup',keyUp,opt);
    window.addEventListener('blur',clearInput,opt);
    document.addEventListener('visibilitychange',()=>{if(document.hidden) clearInput();},opt);
    canvas.addEventListener('pointerdown',startDrag,opt);
    canvas.addEventListener('pointermove',moveDrag,opt);
    for(const event of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(event,endDrag,opt);
    if (pad) {
      oldPadTouch=pad.style.touchAction; pad.style.touchAction='none';
      pad.addEventListener('pointerdown',pressButton,opt);
      for(const event of ['pointerup','pointercancel','lostpointercapture']) {
        pad.addEventListener(event,releaseButton,opt);
      }
      // Native keyboard and assistive activation has no pointerdown event.
      pad.addEventListener('click',e=>{
        const dir=e.target.closest?.('[data-step]')?.dataset.step;
        if (e.detail!==0 || !directions.includes(dir)) return;
        advance(Number(dir==='right')-Number(dir==='left'),Number(dir==='forward')-Number(dir==='back'),0.14);
        onMove();
      },opt);
    }
    onMove();
  }
  function step(deltaSeconds) {
    if (!listeners || (!pressed.size && !touches.size)) return false;
    const held = new Set([...pressed].map(code=>keys[code]));
    for (const {direction} of touches.values()) held.add(direction);
    const strafe=Number(held.has('right'))-Number(held.has('left'));
    const forward=Number(held.has('forward'))-Number(held.has('back'));
    if (!strafe && !forward) return false;
    const dt=Number.isFinite(deltaSeconds)?MathUtils.clamp(deltaSeconds,0,0.09):0;
    if (dt>0) for (const touch of touches.values()) touch.stepped=true;
    advance(strafe,forward,speed*dt);
    return true;
  }
  return {start,stop,step,canSwingDoor,get active(){return Boolean(listeners);}};
}
