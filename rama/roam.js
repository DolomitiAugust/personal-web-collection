import {traveller} from './travel.js?v=9';
import {lookout} from './lookout.js?v=9';
import {makeClearance} from './clearance.js?v=8';
import {discharge} from './discharge.js';

const $=id=>document.getElementById(id);
const codes=new Set(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','Space','ShiftLeft','ShiftRight',
  'ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
export function roaming({model,vessel,scene,stage,camera,invalidate,exit}){
  const stick=$('stick'), hint=$('tips'), jump=$('jump');
  let deck,pilot,flash,active=false,last=0,held=0,scroll=0;
  let pan=null,thumb=null,joyX=0,joyY=0;
  const keys=new Set(),climb=new Map();
  let start=new URL(location.href).searchParams.get('start');
  const pace=$('pace');
  let lastReading=0;
  const aerial=$('altitude');
  const settlements=[...model.cities,model.island];
  const islandStops=['pier','quay','southquay','plaza'];
  function localize(){
    const {t}=ArchiveLang;
    for(const g of jump.querySelectorAll('optgroup'))g.label=t(g.dataset.zhLabel,g.dataset.enLabel);
    const id=islandStops.includes(start)?'new-york':start?.replace(/-air$/,'');
    const spot=settlements.find(c=>c.id===id);
    aerial.hidden=aerial.disabled=!spot;
    if(!spot)return;
    const above=start.endsWith('-air');
    aerial.value=id+(above?'':'-air');
    aerial.textContent=above?t('回到街面','Street level'):t('俯瞰','Fly above ')+t(...spot.name);
  }
  window.addEventListener('archive-language',localize);
  const axis=(pos,neg)=>Number(keys.has(pos))-Number(keys.has(neg));
  function wake(){
    hint.classList.add('fade');
    invalidate();
  }
  function centerStick(){
    thumb=null;joyX=joyY=0;
    stick.firstElementChild.style.transform='';
  }
  function stop(){
    pace.textContent='';lastReading=0;
    keys.clear();climb.clear();pan=null;last=held=scroll=0;
    centerStick();
    stage.classList.remove('drag');
    for(const b of document.querySelectorAll('[data-rise]'))b.classList.remove('held');
  }
  function go(id){
    stop();
    pilot.go(id);
    // Keep the near figure in frame on tall phones, without moving it.
    if(camera.aspect<.65){
      if(id==='shore')pilot.look(.13,0);
      if(id==='floor')pilot.look(-.055,0);
      if(id==='paris')pilot.look(-.122,0);
      if(id==='london')pilot.look(.077,.083);
      if(id==='new-york')pilot.look(.012,.019);
    }
    if(id!==start){
      start=id;
      const url=new URL(location.href);
      if(id==='shore')url.searchParams.delete('start');
      else url.searchParams.set('start',id);
      try{history.replaceState(history.state,'',url);}catch{/* Local file viewer. */}
    }
    if(id==='discharge'&&!flash){
      flash=discharge(vessel.getObjectByName('South bowl').userData.tips);
      scene.add(flash);
    }
    if(flash)flash.visible=id==='discharge';
    localize();
    jump.selectedIndex=0;
    stage.focus({preventScroll:true});
    invalidate();
  }
  function enable(on){
    active=on;
    if(on&&!deck){deck=lookout(model);scene.add(deck);}
    if(deck)deck.visible=on;
    if(!on&&flash)flash.visible=false;
    $('controls').hidden=$('places').hidden=!on;
    if(on){
      if(!pilot)pilot=traveller(model,makeClearance(model,vessel,deck));
      hint.classList.remove('fade');
      stage.setAttribute('aria-describedby','tips');
      const known=Array.from(jump.options).some(o=>o!==aerial&&o.value&&o.value===start)||
        settlements.some(c=>c.id+'-air'===start);
      go(known?start:'shore');
    }else{
      stop();
      stage.removeAttribute('aria-describedby');
      if(document.pointerLockElement===stage)document.exitPointerLock();
    }
  }
  jump.addEventListener('change',()=>go(jump.value));
  function frame(time){
    const dt=last?Math.min(.10,Math.max(0,(time-last)/1000)):1/60;
    const f=axis('KeyW','KeyS')+joyY, s=axis('KeyD','KeyA')+joyX;
    const lift=axis('KeyE','KeyQ')+Number(keys.has('Space'))+
      Array.from(climb.values()).reduce((a,b)=>a+b,0);
    const turn=axis('ArrowRight','ArrowLeft'), tilt=axis('ArrowUp','ArrowDown');
    const moving=f||s||lift, distance=Math.max(1,Math.hypot(f,s));
    // At normal stride the viewer covers 1.6 metres in one second.
    const boost=keys.has('ShiftLeft')||keys.has('ShiftRight')||Math.hypot(joyX,joyY)>.96;
    held=moving&&(boost||lift)?held+dt:0;
    // Preserve a human stride on short presses. It takes ten seconds of
    // sustained acceleration to reach the long-distance flight speed.
    const ramp=Math.min(1,held/10);
    const {x,y,z}=camera.position;
    const inside=x< -24.44&&Math.abs(z)<.006&&Math.abs(y+.058)<.006;
    const station=(camera.position.x+25)*1000;
    // Slow to walking pace in a drum. Accelerate in the long, straight
    // gallery and decelerate smoothly approaching either bank of locks.
    const run=Math.max(0,Math.min(1,(station-18)/48,(518-station)/48));
    const boostSpeed=inside?(.0028+.047*run)*Math.min(1,held/2.2)**2:
      .0034*Math.min(1,held/1.5)+.115*ramp**3;
    const speed=.0016+(boost?boostSpeed:0);
    const step=dt*speed/distance;
    const rise=Math.sign(lift)*(inside?.003:.003+(boost?.117:.042)*ramp*ramp);
    const delta=scroll*(1-Math.exp(-dt*14));
    const coast=inside?Math.sign(delta)*Math.min(Math.abs(delta),dt*(.0048+.047*run)):delta;
    scroll-=delta;
    if(Math.abs(scroll)<.00002)scroll=0;
    pilot.look(turn*dt*1.36,tilt*dt*1.08);
    const settling=pilot.move(f*step+coast,s*step,rise*dt,dt);
    pilot.project(camera);
    if(!moving&&!scroll&&!settling){
      pace.textContent='';lastReading=0;
    }else if(!lastReading||time-lastReading>130){
      const radius=Math.hypot(camera.position.y,camera.position.z).toFixed(2);
      const rate=Math.hypot(x-camera.position.x,y-camera.position.y,z-camera.position.z)*1000/dt;
      pace.textContent=rate.toFixed(rate>=10?0:1)+' m/s  ·  '+
        ArchiveLang.t('距中轴 ','Axis distance ')+radius+' km';
      lastReading=time;
    }
    if(moving||turn||tilt||scroll||settling){last=time;invalidate();}
    else last=0;
  }
  window.addEventListener('keydown',e=>{
    if(!active||e.metaKey||e.ctrlKey||e.altKey||e.target===jump)return;
    if(e.code==='Escape'){
      if(document.pointerLockElement!==stage)exit();
      return;
    }
    if(e.code==='KeyR'||e.code==='Digit0'||e.code==='Home'){
      if(!e.repeat)go('shore');
    }else if(codes.has(e.code)){
      if(e.code==='Space'&&e.target.closest('button,a'))return;
      keys.add(e.code);
      if(!e.repeat)wake();
    }else return;
    e.preventDefault();
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',stop);
  document.addEventListener('visibilitychange',stop);
  document.addEventListener('pointerlockchange',stop);
  function look(dx,dy){
    const gain=1.75/Math.min(stage.clientWidth,stage.clientHeight);
    pilot.look(dx*gain,-dy*gain);
    wake();
  }
  stage.addEventListener('pointerdown',e=>{
    if(!active||pan||e.button!==0)return;
    stage.focus({preventScroll:true});
    stage.setPointerCapture(e.pointerId);
    pan={id:e.pointerId,x:e.clientX,y:e.clientY};
    stage.classList.add('drag');
  });
  stage.addEventListener('pointermove',e=>{
    if(!active||pan?.id!==e.pointerId||document.pointerLockElement===stage)return;
    look(e.clientX-pan.x,e.clientY-pan.y);
    pan.x=e.clientX;pan.y=e.clientY;
  });
  stage.addEventListener('lostpointercapture',e=>{
    if(pan?.id===e.pointerId){pan=null;stage.classList.remove('drag');}
  });
  // Dragging works even on hosts which don't support pointer lock.
  stage.addEventListener('dblclick',async e=>{
    if(!active||e.pointerType==='touch'||!stage.requestPointerLock)return;
    try{await stage.requestPointerLock();}catch{/* Continue with drag to look. */}
  });
  document.addEventListener('mousemove',e=>{
    if(active&&document.pointerLockElement===stage)look(e.movementX,e.movementY);
  });
  stage.addEventListener('wheel',e=>{
    if(!active)return;
    e.preventDefault();
    scroll=Math.max(-.012,Math.min(.012,scroll-e.deltaY*(e.deltaMode?.0006:.000016)));
    wake();
  },{passive:false});

  function steer(e){
    if(e.pointerId!==thumb)return;
    const rect=stick.getBoundingClientRect();
    const x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2;
    const max=rect.width*.34, k=Math.max(max,Math.hypot(x,y));
    joyX=x/k;joyY=-y/k;
    stick.firstElementChild.style.transform='translate('+joyX*max+'px,'+(-joyY*max)+'px)';
    wake();
  }
  stick.addEventListener('pointerdown',e=>{
    if(thumb!==null)return;
    thumb=e.pointerId;stick.setPointerCapture(thumb);steer(e);
  });
  stick.addEventListener('pointermove',steer);
  stick.addEventListener('lostpointercapture',e=>{if(thumb===e.pointerId)centerStick();});
  for(const b of document.querySelectorAll('[data-rise]')){
    b.addEventListener('pointerdown',e=>{
      b.setPointerCapture(e.pointerId);
      climb.set(e.pointerId,Number(b.dataset.rise));
      b.classList.add('held');
      wake();
    });
    b.addEventListener('lostpointercapture',e=>{
      climb.delete(e.pointerId);b.classList.remove('held');
    });
  }
  return {enable,frame,stop,get active(){return active;},
    get airborneView(){return start?.endsWith('-air');},
    get panorama(){return start==='north'||start==='south'||start==='discharge';}
  };
}
