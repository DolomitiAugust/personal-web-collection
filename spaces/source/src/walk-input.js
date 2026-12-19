import {stickAxis,walkMotion} from './walk-motion.js';

export function walkInput({canvas,eye,active,draw,move,map}){
  const stick=document.getElementById('stick'),thumb=stick.querySelector('i');
  const motion=walkMotion(eye,move,matchMedia('(prefers-reduced-motion: reduce)'));
  const keys=new Set(['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyQ','KeyE','ShiftLeft','ShiftRight']);
  const held=new Set();
  const has=(a,b)=>Number(held.has(a)||held.has(b));
  let pointer=null,sx=0,sy=0;

  function update(){
    motion.command(performance.now(),
      sx+has('KeyD','ArrowRight')-has('KeyA','ArrowLeft'),
      sy+has('KeyW','ArrowUp')-has('KeyS','ArrowDown'),
      has('KeyQ')-has('KeyE'),has('ShiftLeft','ShiftRight'));
    if(motion.inMotion)draw();
  }
  function clearPad(){
    const id=pointer;
    pointer=null;sx=sy=0;thumb.style.transform='';
    if(id!==null&&stick.hasPointerCapture(id))stick.releasePointerCapture(id);
  }
  function stop(){
    const repaint=motion.inMotion;
    held.clear();clearPad();motion.stop();
    if(repaint&&active())draw();
  }
  window.addEventListener('keydown',e=>{
    if(!active()||e.ctrlKey||e.metaKey||e.altKey||!keys.has(e.code)||
       e.target.closest?.('select,textarea,input,[contenteditable],dialog'))return;
    if(!e.code.startsWith('Shift'))e.preventDefault();
    if(!held.has(e.code)&&!e.repeat){held.add(e.code);update()}
  });
  window.addEventListener('keyup',e=>{if(held.delete(e.code)&&active())update()});
  window.addEventListener('blur',stop);
  window.addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',stop);

  function point(e){
    if(e.pointerId!==pointer)return;
    const box=stick.getBoundingClientRect(),range=box.width*.308;
    if(!range)return;
    const x=(e.clientX-box.left-box.width/2)/range,y=(box.top+box.height/2-e.clientY)/range;
    [sx,sy]=stickAxis(x,y);
    const scale=range/Math.max(1,Math.hypot(x,y));
    thumb.style.transform='translate('+x*scale+'px,'+(-y*scale)+'px)';
    update();
  }
  stick.addEventListener('pointerdown',e=>{
    if(!active()||pointer!==null||e.button!==0)return;
    e.preventDefault();canvas.focus({preventScroll:true});pointer=e.pointerId;
    stick.setPointerCapture(pointer);point(e);
  });
  stick.addEventListener('pointermove',point);
  for(const name of ['lostpointercapture','pointerup','pointercancel']){
    stick.addEventListener(name,e=>{if(pointer===e.pointerId){clearPad();update()}});
  }
  return {
    advance(now){if(active())return motion.advance(now);stop();return false},
    reset(){stop();map.close()},paint:map.paint,
    get inMotion(){return motion.inMotion}
  };
}
