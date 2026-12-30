import {gait} from './gait.js?v=33';
import {radiansPerPixel} from './optics.js?v=22';
import {traveller} from './travel.js?v=34';
import {eye,spatialIndex,sweeper} from './collision.js?v=27';
import {earthG} from './mechanics.js?v=11';
import {flying,flights} from './flight.js?v=11';
import {dragonfly} from './dragonfly.js?v=11';
import {lookout} from './lookout.js?v=28';
import {makeClearance} from './clearance.js?v=27';
import {discharge} from './discharge.js';
import {encounters,habitat} from './biots.js?v=34';

const $=id=>document.getElementById(id);
const loadSuit=()=>import('./walker.js?v=33');
// A downward-facing bookmark must start with the boots already present.
// Other views can defer the whole kit until a visitor starts walking.
const entrySuit=globalThis.location?.hash==='#roam'&&
  new URLSearchParams(location.search).get('look')==='down'
  ?await loadSuit().catch(()=>null):null;
const codes=new Set(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ShiftLeft','ShiftRight',
  'ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
export function roaming({model,vessel,scene,stage,camera,invalidate,exit,depart,daylight}){
  const life=encounters(scene,invalidate);
  const stick=$('stick'), hint=$('tips'), jump=$('jump');
  let deck,pilot,clearance,flight,modelPlane,flash,active=false,last=0,held=0,scroll=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let body,sound,loading,effort=0,blurred=false;
  let suit,tailoring,motion,geometry;
  let pan=null,thumb=null,joyX=0,joyY=0;
  const keys=new Set(),climb=new Map();
  let start=new URL(location.href).searchParams.get('start');
  const pace=$('pace');
  let lastReading=0;
  const aerial=$('altitude');
  const settlements=[...model.cities,model.island];
  const islandStops=['pier','quay','southquay','ringwall','pipes','collar','plaza'];
  const action=$('action');
  const gText=r=>earthG(r).toFixed(r<1.5?3:2)+' g';
  // The same small speaker control as in the guided walk. Keep free
  // walking muted until requested, with no AudioContext on page load.
  const listen=$('listen').cloneNode(true);
  listen.id='foot-audio';
  $('light').before(listen);
  function audioState(){
    const on=!!sound?.enabled;
    listen.hidden=!active||!sound?.available;
    listen.setAttribute('aria-pressed',String(on));
    listen.title=ArchiveLang.t(on?'关闭空间音效':'开启空间音效',on?'Mute spatial audio':'Enable spatial audio');
    listen.setAttribute('aria-label',listen.title);
  }
  function prepareSound(){
    if(!loading&&!sound&&(window.AudioContext||window.webkitAudioContext)){
      loading=import('./foley.js?v=32').then(({environment})=>{
        sound=environment();audioState();
        if(active&&sound.enabled)invalidate();
      }).catch(()=>{loading=null;});
    }
  }
  listen.onclick=async()=>{
    if(!active||!sound)return;
    stage.focus({preventScroll:true});
    listen.disabled=true;
    await sound.toggle();
    listen.disabled=false;
    audioState();invalidate();
  };
  function hear(state){
    if(!sound?.enabled||blurred||document.hidden)return;
    if(flight?.paused){sound.quiet();return;}
    sound.walk(model,camera,state,effort);
  }
  function dress(state,sun){
    if(!suit)return;
    if(!active||flight||standFrom||!motion){suit.hide();return;}
    suit.update(motion,state,sun);
  }
  function actionName(){
    const {t}=ArchiveLang;
    const label=!flight?t('跳跃','Jump'):!flight.bicycle?t('制动','Stop'):
      !flight.active?t('起飞','Fly'):flight.paused?t('继续','Play'):t('暂停','Hold');
    if(action.textContent!==label)action.textContent=label;
    action.hidden=!flight&&!pilot?.grounded;
  }
  function instructions(){
    const {t}=ArchiveLang;
    const keys=hint.querySelector('.keys'),touch=hint.querySelector('.touch');
    if(flight?.bicycle){
      keys.textContent=t('W 蹬踏　S 滑行　A D 转向　E Q 升降　空格暂停　拖动环顾',
        'W pedal · S glide · A/D steer · E/Q climb/dive · Space pause · Drag to look');
      touch.textContent=t('前推蹬踏　后拉滑行　左右转向　滑动环顾','Push to pedal · Pull to glide · Drag to look');
    }else if(flight){
      keys.textContent=t('失重　WASD 推进　E Q 升降　空格制动　拖动环顾','Weightless · WASD impulse · E/Q up/down · Space brake');
      touch.textContent=t('失重　摇杆推进　松手漂浮','Push to accelerate · Release to drift');
    }else{
      const g=pilot?.grounded?gText(Math.hypot(camera.position.y,camera.position.z)+eye)+'　':'';
      keys.textContent=pilot?.grounded?g+t('WASD 行走　拖动环顾　空格跳跃　E Q 升降　Shift 加速',
        'WASD walk · Drag to look · Space jump · E/Q up/down · Shift boost'):
        t('WASD 移动　拖动环顾　E Q 升降　Shift 加速','WASD move · Drag to look · E/Q up/down · Shift boost');
      touch.textContent=g+t('轻推行走　推满加速　滑动环顾','Stick to move · Drag to look');
    }
    actionName();
  }
  function localize(){
    instructions();audioState();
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
    body?.reset();effort=0;
    centerStick();
    stage.classList.remove('drag');
    for(const b of document.querySelectorAll('[data-rise]'))b.classList.remove('held');
  }
  function go(id,resume=false){
    stop();sound?.quiet();
    life.hide();
    motion=null;suit?.hide();
    flight=id==='zero'||flights.includes(id)?flying(id,model,clearance):null;
    if(flight?.bicycle&&!modelPlane){modelPlane=dragonfly();scene.add(modelPlane.craft);}
    if(modelPlane)modelPlane.craft.visible=!!flight?.bicycle;
    prepareSound();
    const url=new URL(location.href);
    const down=url.searchParams.get('look')==='down'&&url.searchParams.get('start')===id;
    if(flight)flight.project(camera,modelPlane,0);
    else {
      if(entrySuit)suit??=entrySuit.walker(scene,geometry);
      else if(!tailoring){
        tailoring=loadSuit().then(({walker})=>{
          suit=walker(scene,geometry);
          if(active&&!flight)invalidate();
        }).catch(error=>{tailoring=null;console.warn('Suit unavailable',error);});
      }
      if(!resume)pilot.go(id,camera.aspect,down);
      pilot.project(camera);
    }
    hint.classList.remove('fade');
    if(!resume)standFrom=null;
    start=id;
    if(url.searchParams.get('start')!==id){
      url.searchParams.delete('look');
      url.searchParams.set('start',id);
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
  // Snapshot stationary expedition equipment on takeover. The temporary
  // obstacle index is independent of the hull and released on departure.
  let site;
  function obstacles(group){site=group?spatialIndex(Array.isArray(group)?group:[group]):null;}
  let following=false;
  function prepare(){
    if(pilot)return;
    deck=lookout(model);scene.add(deck);
    clearance=makeClearance(model,vessel,deck);
    const shell=clearance.each;
    const each=(...args)=>{
      shell(...args);
      if(site)site(...args);
    };
    // Use the moving volumes for sweeps, never as visible surfaces for
    // the visitor's projected shadow.
    clearance.cast=sweeper((...args)=>{each(...args);life.each(...args);});
    geometry={each,cast:clearance.cast};
    // A guide or a selected landmark supplies the first pose.
    pilot=traveller(model,clearance,null);
    body=gait(pilot,(...args)=>{if(!blurred)sound?.footfall(...args);});
  }
  function guidePassage(metres,heading,elevation){
    if(!following){
      prepare();
      deck.visible=false;
      pilot.go('alpha');
      following=true;
    }
    pilot.follow(metres,heading,elevation);
    pilot.project(camera);
  }
  let standFrom=null;
  function dismount(stand=false,origin=camera.position){
    prepare();
    following=pilot.dismount(camera);
    standFrom=following&&stand?{eye:origin.clone(),orientation:camera.quaternion.clone(),at:null}:null;
    return following;
  }
  function enable(on,destination,resume=false){
    if(active&&!on)sound?.quiet();
    active=on;
    if(on)prepare();
    if(deck)deck.visible=on;
    if(!on&&flash)flash.visible=false;
    if(!on&&modelPlane)modelPlane.craft.visible=false;
    $('controls').hidden=$('places').hidden=!on;
    if(on){
      hint.classList.remove('fade');
      stage.setAttribute('aria-describedby','tips');
      if(destination)start=destination;
      const known=Array.from(jump.options).some(o=>o!==aerial&&o.value&&o.value===start)||
        settlements.some(c=>c.id+'-air'===start);
      go(known?start:'shore',resume&&following);
      following=false;
    }else{
      stop();
      life.hide();
      motion=null;suit?.hide();
      clearance?.each.release();
      audioState();
      stage.removeAttribute('aria-describedby');
      if(document.pointerLockElement===stage)document.exitPointerLock();
    }
  }
  jump.addEventListener('change',()=>{
    depart();
    if(habitat(jump.value))daylight();
    go(jump.value);
  });
  function perform(){
    if(!active)return;
    if(flight)flight.action();
    else if(standFrom||!body.jump())return;
    actionName();lastReading=0;
    wake();
  }
  action.onclick=perform;
  function frame(time,ice=0){
    if(reduced.matches)standFrom=null;
    if(standFrom){
      // Only the eyes rise here. Keep the swept standing body still
      // until they meet it, so input cannot cut a corner at the lip.
      pilot.project(camera);
      standFrom.at??=time;
      const gap=standFrom.eye.distanceTo(camera.position);
      const turn=camera.quaternion.angleTo(standFrom.orientation);
      const ms=Math.min(540,Math.max(1,gap*750000,turn*640));
      const u=Math.min(1,(time-standFrom.at)/ms);
      if((gap>.00006||turn>.01)&&u<1){
        const blend=1-u*u*(3-2*u);
        camera.position.lerp(standFrom.eye,blend);
        camera.quaternion.slerp(standFrom.orientation,blend);
        last=time;invalidate();return;
      }
      standFrom=null;
    }
    const dt=last?Math.min(.10,Math.max(0,(time-last)/1000)):1/60;
    const f=axis('KeyW','KeyS')+joyY, s=axis('KeyD','KeyA')+joyX;
    const lift=axis('KeyE','KeyQ')+
      Array.from(climb.values()).reduce((a,b)=>a+b,0);
    const turn=axis('ArrowRight','ArrowLeft'), tilt=axis('ArrowUp','ArrowDown');
    const moving=f||s||lift, distance=Math.max(1,Math.hypot(f,s));
    // At normal stride the viewer covers 1.6 metres in one second.
    const boost=keys.has('ShiftLeft')||keys.has('ShiftRight')||Math.hypot(joyX,joyY)>.96;
    if(flight){
      flight.look(turn*dt*1.36,tilt*dt*1.08);
      const running=flight.move(dt,f,Math.max(-1,Math.min(1,s)),Math.sign(lift),boost);
      flight.project(camera,modelPlane,dt);
      effort=flight.bicycle&&running?Math.max(.18,Math.min(1,f)):0;
      actionName();
      if(!lastReading||time-lastReading>130||!running){
        const r=Math.hypot(camera.position.y,camera.position.z);
        const speed=flight.velocity.length()*(flight.bicycle?3600:1000);
        const {t}=ArchiveLang;
        const status=flight.contact?t('已避障 · 转向或重选起点','Obstacle · Turn or restart'):
          flight.paused?t('已暂停','Paused'):speed.toFixed(1)+(flight.bicycle?' km/h':' m/s');
        pace.textContent=hint.classList.contains('fade')?
          status+'　·　'+gText(r)+'　·　'+t('距轴 ','Axis ')+r.toFixed(2)+' km':'';
        lastReading=time;
      }
      if(running||turn||tilt||moving){last=time;invalidate();}
      else last=0;
      return;
    }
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
    const step=1000*speed/distance;
    const rise=Math.sign(lift)*(inside?.003:.003+(boost?.117:.042)*ramp*ramp);
    const delta=scroll*(1-Math.exp(-dt*14));
    const coast=inside?Math.sign(delta)*Math.min(Math.abs(delta),dt*(.0048+.047*run)):delta;
    scroll-=delta;
    if(Math.abs(scroll)<.00002)scroll=0;
    const result=body.advance(camera,dt,{
      forward:f*step,side:s*step,rise:rise*1000,wheel:coast*1000,
      pan:turn*1.36,nod:tilt*1.08,still:reduced.matches,ice
    });
    const {active:settling,rate,radius}=result;
    motion=result.motion;
    effort=pilot.grounded?Math.min(1,.23*rate):0;
    actionName();
    if(!moving&&!scroll&&!pilot.ballistic&&rate<.01){
      pace.textContent='';lastReading=0;
    }else if(!lastReading||time-lastReading>130){
      pace.textContent=rate.toFixed(rate>=10?0:1)+' m/s  ·  '+gText(radius+(pilot.grounded?eye:0))+'  ·  '+
        ArchiveLang.t('距中轴 ','Axis distance ')+radius.toFixed(2)+' km';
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
      if(!e.repeat){
        depart();
        go(flight||start==='leap'||start==='waterfall'?start:'shore');
      }
    }else if(e.code==='Space'){
      if(e.target.closest?.('button,a,input'))return;
      if(!e.repeat)perform();
    }else if(codes.has(e.code)){
      keys.add(e.code);
      if(!e.repeat)wake();
    }else return;
    e.preventDefault();
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  function silence(){
    stop();
    if(active)sound?.quiet();
  }
  window.addEventListener('blur',()=>{blurred=true;silence();});
  window.addEventListener('focus',()=>{blurred=false;if(active)invalidate();});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)silence();
    else if(active)invalidate();
  });
  document.addEventListener('pointerlockchange',stop);
  function look(dx,dy){
    const gain=radiansPerPixel(camera,stage.clientHeight);
    (flight||body).look(dx*gain,-dy*gain);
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
    if(flight)return;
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
  return {enable,frame,hear,dress,life,stop:silence,guidePassage,dismount,obstacles,get active(){return active;},
    get waterfall(){return active&&start==='waterfall';},
    get airborne(){return active&&!!flight;}};
}
