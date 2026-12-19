// Process drags independently of the joystick. A tap must never also turn
// the camera, and a pinch must never operate a door or a switch.
export function walkLook({canvas,eye,active,framing,reduced,draw,zoom,pick}){
  const fingers=new Map();
  let tap,pan=0,tilt=0,vertical=0;

  function advance(dt){
    const k=reduced.matches?1:1-Math.exp(-dt/.030);
    const dx=Math.abs(pan)<.0003?pan:pan*k;
    const dy=Math.abs(tilt)<.0003?tilt:tilt*k;
    eye.rotation.y+=dx;
    eye.rotation.x=Math.max(-1.49,Math.min(1.49,eye.rotation.x+dy));
    pan-=dx;tilt-=dy;
  }
  function clear(){
    fingers.clear();tap=null;
    pan=tilt=vertical=0;
  }
  function drag(e){
    const id=e.pointerId,prev=fingers.get(id);
    if(!active()||!prev)return;
    const x=e.clientX,y=e.clientY;
    let dx=x-prev.x,dy=y-prev.y;
    if(tap){
      const distance=Math.hypot(dx,dy);
      if(distance<=tap.radius)return;
      // Start at the rim of the tap area, without a jump at the threshold.
      dx*=1-tap.radius/distance;
      dy*=1-tap.radius/distance;
      tap=null;
    }
    if(fingers.size===1&&(dx||dy)){
      const radians=eye.getEffectiveFOV()*Math.PI/180/Math.max(1,canvas.clientHeight);
      vertical+=dy;
      // A slight finger wobble during a horizontal turn must not pin a
      // low detail shot to the floor when the visitor starts walking.
      if(Math.abs(vertical)>3)framing.keepPitch();
      pan+=dx*radians;
      tilt+=dy*radians;
      draw();
    }else if(fingers.size===2){
      const [,other]=[...fingers].find(([key])=>key!==id);
      const distance=Math.hypot(other.x-prev.x,other.y-prev.y);
      const next=Math.hypot(other.x-x,other.y-y);
      if(distance>4&&next>4&&distance!==next)zoom(next/distance);
    }
    prev.x=x;prev.y=y;
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!active()||e.button!==0||fingers.size>=2)return;
    canvas.focus({preventScroll:true});
    canvas.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    vertical=0;
    tap=fingers.size===1?{id:e.pointerId,time:e.timeStamp,radius:e.pointerType==='touch'?8:4}:null;
  });
  canvas.addEventListener('pointermove',drag);
  for(const name of ['pointerup','pointercancel','lostpointercapture']){
    canvas.addEventListener(name,e=>{
      if(!fingers.has(e.pointerId))return;
      if(name==='pointerup')drag(e);
      fingers.delete(e.pointerId);
      const click=name==='pointerup'&&active()&&tap?.id===e.pointerId&&e.timeStamp-tap.time<550;
      tap=null;vertical=0;
      if(click)pick(e.clientX,e.clientY);
    });
  }
  canvas.addEventListener('wheel',e=>{
    if(!active())return;
    e.preventDefault();
    zoom(Math.exp(-Math.max(-160,Math.min(160,e.deltaY))*.0015));
  },{passive:false});
  window.addEventListener('blur',clear);
  document.addEventListener('visibilitychange',clear);
  return {advance,clear,get changing(){return !!(pan||tilt)}};
}
