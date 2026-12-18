import {makeMap} from './floormap.js';
import {createNavigation} from './navigation.js';

export function setupWalk({layout,canvas,eye,active,draw,go}){
 const move=createNavigation(layout),stick=document.getElementById('stick'),thumb=stick.querySelector('i');
 const held=new Set(),map=makeMap({eye,canvas,go,labels:layout.mapLabels});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const keys=new Set(['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyQ','KeyE','ShiftLeft','ShiftRight']);
 let pointer=null,sx=0,sy=0,moving=false,last=0;
 let strafe=0,speed=0,turn=0;
 const has=(a,b)=>Number(held.has(a)||held.has(b));

 // Velocity, in metres or radians per second. A shorter braking interval
 // stops within a few centimetres even after a full-speed key release.
 function ease(value,target,dt){
  if(reduced.matches)return target;
  const brake=value*target<0||Math.abs(target)<Math.abs(value);
  const tau=brake ? .022 : .045;
  const next=target+(value-target)*Math.exp(-dt/tau);
  return Math.abs(next-target)<.005?target:next;
 }
 function advance(now){
  if(!moving)return;
  if(!active()){stop();return}
  const seconds=Math.min(.07,Math.max(.001,(now-last)/1000));last=now;
  const x=sx+has('KeyD','ArrowRight')-has('KeyA','ArrowLeft');
  const forward=sy+has('KeyW','ArrowUp')-has('KeyS','ArrowDown');
  const pace=(has('ShiftLeft','ShiftRight')?2.28:1.32)/Math.max(1,Math.hypot(x,forward));
  strafe=ease(strafe,x*pace,seconds);
  speed=ease(speed,forward*pace,seconds);
  turn=ease(turn,(has('KeyQ')-has('KeyE'))*1.48,seconds);
  moving=!!(strafe||speed||turn);
  eye.rotation.y+=turn*seconds;
  if(strafe||speed){
   const c=Math.cos(eye.rotation.y),s=Math.sin(eye.rotation.y);
   const beforeX=eye.position.x,beforeZ=eye.position.z;
   move(eye.position,(strafe*c-speed*s)*seconds,(-speed*c-strafe*s)*seconds);
   return Math.hypot(eye.position.x-beforeX,eye.position.z-beforeZ)>1e-7;
  }
 }
 function begin(){
  if(moving)return;
  moving=true;last=performance.now()-8;
  draw();
 }
 function clearPad(){
  pointer=null;sx=sy=0;thumb.style.transform='';
 }
 function stop(){
  held.clear();clearPad();moving=false;strafe=speed=turn=0;
  if(active())draw();
 }
 window.addEventListener('keydown',e=>{
  if(!active()||e.ctrlKey||e.metaKey||e.altKey||!keys.has(e.code)||e.target.closest('select,textarea,input,[contenteditable]'))return;
  if(!e.code.startsWith('Shift'))e.preventDefault();
  if(!held.has(e.code)){held.add(e.code);begin()}
 });
 window.addEventListener('keyup',e=>{if(held.delete(e.code)&&active())begin()});
 window.addEventListener('blur',stop);
 document.addEventListener('visibilitychange',stop);
 function point(e){
  if(e.pointerId!==pointer)return;
  const box=stick.getBoundingClientRect(),range=box.width*.308;
  const dx=e.clientX-box.left-box.width/2,dy=e.clientY-box.top-box.height/2;
  const radius=Math.max(range,Math.hypot(dx,dy));
  sx=dx/radius;sy=-dy/radius;
  if(Math.abs(sx)<.10)sx=0;
  if(Math.abs(sy)<.10)sy=0;
  thumb.style.transform='translate('+sx*range+'px,'+(-sy*range)+'px)';
  begin();
 }
 stick.addEventListener('pointerdown',e=>{
  if(!active()||pointer!==null||e.button!==0)return;
  e.preventDefault();canvas.focus({preventScroll:true});pointer=e.pointerId;
  stick.setPointerCapture(pointer);point(e);
 });
 stick.addEventListener('pointermove',point);
 for(const event of ['lostpointercapture','pointerup','pointercancel']){
  stick.addEventListener(event,e=>{if(pointer===e.pointerId){clearPad();begin()}});
 }
 return {advance,reset(){stop();map.close()},paint:map.paint,get inMotion(){return moving}};
}
