import plan from '../model/plan.json';
import {createNavigation} from './navigation.js';

// Coordinates in the plan are millimetres from the top left corner.
function makeMap(){
 const button=document.getElementById('floorMap'),canvas=document.getElementById('locator');
 const ctx=canvas.getContext('2d'),base=document.createElement('canvas');
 base.width=canvas.width;base.height=canvas.height;
 const b=base.getContext('2d');
 b.scale(16,16);b.translate(.49,.49);b.scale(.001,.001);
 function path(points){
  b.beginPath();for(const [x,z] of points)b.lineTo(x,z);b.closePath();
 }
 path(plan.footprint);b.fillStyle='#eee9db';b.fill();
 b.strokeStyle='#676354';b.lineWidth=53;b.stroke();
 for(const [type,shapes] of Object.entries(plan.walls)){
  b.fillStyle=type==='windowPolygons'?'#90aea4':'#514c40';
  for(const item of shapes){
   if(Array.isArray(item)){
    const [x,z,X,Z]=item;b.fillRect(x,z,X-x,Z-z);
   }else{path(item.points);b.fill()}
  }
 }
 function show(eye){
  if(canvas.hidden)return;
  ctx.drawImage(base,0,0);ctx.save();
  ctx.translate((.49+eye.position.x)*16,(.49+eye.position.z)*16);
  ctx.rotate(-eye.rotation.y);
  ctx.fillStyle='#25796b55';
  ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,39,-2.24,-.9);ctx.fill();
  ctx.fillStyle='#035346';ctx.strokeStyle='white';ctx.lineWidth=2.65;
  ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(9,10);ctx.lineTo(0,6);ctx.lineTo(-9,10);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
 }
 return {button,canvas,show};
}

export function setupWalk({canvas,eye,active,draw,resize,translateLight}){
 const move=createNavigation(),stick=document.getElementById('stick'),thumb=stick.querySelector('i');
 const held=new Set(),map=makeMap();
 const keys=new Set(['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyQ','KeyE','ShiftLeft','ShiftRight']);
 let pointer=null,sx=0,sy=0,frame=0,last=0,walking=false;
 const has=(...names)=>Number(names.some(n=>held.has(n)));
 function tick(now){
  frame=0;
  if(!active()){stop();return}
  const seconds=Math.min(.16,Math.max(.001,(now-last)/1000));last=now;
  const x=sx+has('KeyD','ArrowRight')-has('KeyA','ArrowLeft');
  const forward=sy+has('KeyW','ArrowUp')-has('KeyS','ArrowDown');
  const rotation=has('KeyQ')-has('KeyE');
  if(!x&&!forward&&!rotation){draw();return}
  eye.rotation.y+=rotation*1.48*seconds;
  if(x||forward){
   if(!walking){
    walking=true;eye.zoom=1;
    eye.rotation.x=Math.min(.32,Math.max(-.29,eye.rotation.x));resize();
   }
   const pace=(has('ShiftLeft','ShiftRight')?2.28:1.32)*seconds/Math.max(1,Math.hypot(x,forward));
   const c=Math.cos(eye.rotation.y),s=Math.sin(eye.rotation.y);
   move(eye.position,(x*c-forward*s)*pace,(-forward*c-x*s)*pace);
   eye.position.y+=(1.54-eye.position.y)*(1-Math.exp(-6*seconds));
   translateLight();
  }
  draw();frame=requestAnimationFrame(tick);
 }
 function begin(){
  if(frame)return;
  last=performance.now()-16;
  tick(performance.now());
 }
 function clearPad(){
  pointer=null;sx=sy=0;thumb.style.transform='';
 }
 function stop(){
  held.clear();clearPad();cancelAnimationFrame(frame);frame=0;if(active())draw();
 }
 window.addEventListener('keydown',e=>{
  if(!active()||e.ctrlKey||e.metaKey||e.altKey||!keys.has(e.code)||e.target.closest('select,textarea,input,[contenteditable]'))return;
  if(!e.code.startsWith('Shift'))e.preventDefault();
  if(!held.has(e.code)){held.add(e.code);begin()}
 });
 window.addEventListener('keyup',e=>held.delete(e.code));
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
  stick.addEventListener(event,e=>{if(pointer===e.pointerId)clearPad()});
 }
 map.button.onclick=()=>{
  map.canvas.hidden=!map.canvas.hidden;
  map.button.setAttribute('aria-pressed',String(!map.canvas.hidden));
  map.show(eye);canvas.focus({preventScroll:true});
 };
 return {reset(){stop();walking=false},paint(){map.show(eye)},get walking(){return walking},get inMotion(){return !!frame}};
}
