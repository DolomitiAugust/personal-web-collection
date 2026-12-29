import {steps,offRail} from './descent-path.js?v=14';
import {inbound} from './inbound.js?v=13';
import {climber} from './climber.js?v=14';
import {trail} from './trail.js?v=14';
import {stops as descents,duration,ticks,ride,project,realStep} from './descent-motion.js?v=14';
import {stops,advance,passage,sight,clamp,ease,outer,gallery,inner,balcony,release,end} from './passage.js?v=13';

const $=id=>document.getElementById(id);
const names={
  approach:['接近罗摩','Approaching Rama'],disc:['北端圆盘','The northern disc'],
  alpha:['阿尔法气闸','Alpha airlock'],lock:['旋转气闸','Rotating airlock'],
  gallery:['五百米长廊','The long corridor'],exit:['北极出口','North portal'],
  ready:['黑暗中的平台','The platform in darkness'],flight:['照明弹','The flare'],
  light:['空心世界','A hollow world'],dark:['余光散尽','After the light']
};
const distance=k=>k<1?Math.round(k*1000)+' m':(k<10?k.toFixed(1):Math.round(k))+' km';

export function landing({scene,camera,stage,vessel,explorer,motion,enter,exit,take,invalidate}){
  const {t}=ArchiveLang,room=$('journey'),seek=$('seek'),roll=$('roll'),toss=$('throw');
  const hatch=vessel.getObjectByName('North lock 2').userData.open;
  let at=0,last=null,playing=false,yaw=0,pitch=0;
  let shot;
  const suit=climber(scene),party=trail(scene,camera);
  const down=$('descend'),grip=$('grip'),rate=$('speed');
  let descending=false,limit=end,braking=false,brake=0,speed=0,fast=false;
  const real=()=>speed===1&&!fast;
  const pace=()=>fast||speed===2?4:1;
  const modes=[['自动','Auto'],['实时','1×'],['快进','Fast']];
  function scale(){
    limit=descending?duration:end;
    seek.max=limit;
    room.setAttribute('aria-label',descending?t('向深渊下降','The descent'):t('登陆罗摩','Land on Rama'));
    for(const tick of $('track').querySelectorAll('i'))tick.remove();
    for(const mark of descending?ticks:[outer,gallery,inner,balcony,release]){
      const tick=document.createElement('i');
      tick.style.left=100*mark/limit+'%';
      $('track').append(tick);
    }
    seek.setAttribute('aria-label',descending?t('下降进度','Descent progress'):t('登陆进度','Landing timeline'));
  }
  function reading(p){
    const {kind,flight,gravity,rung,remaining}=p;
    const title=p.part===offRail?t('离开扶手','Dismount'):
      p.part===steps?t('最后一公里','The final kilometre'):
      kind==='ladder'?t('阿尔法直梯','Alpha ladder'):
      kind==='slide'?t('沿扶手滑行','Riding the rail')+' · '+flight+' / 5':
      flight===0?t('前往梯口','To the ladder'):
      flight===6?t('北平原','Northern plain'):
      t('第'+'一二三四五'[flight-1]+'环台','Terrace '+flight);
    const detail=kind==='ladder'?t('第 '+(1+Math.floor(rung))+' 级','Rung '+(1+Math.floor(rung))):
      kind==='slide'||p.part===steps?t('还剩 ','Left · ')+distance(remaining/1000):
      t('距轴 ','Axis · ')+distance(Math.hypot(p.eye.y,p.eye.z));
    const g=gravity.toFixed(gravity<.1?3:2)+' g';
    const factor=pace()*(real()?1:p.warp)*(1-brake)**2;
    const multiplier=playing&&factor>1.5?'　·　×'+Math.round(factor):'';
    return [title,detail+'　·　'+g+multiplier];
  }
  function set(node,text){if(node.textContent!==text)node.textContent=text;}
  function paint(){
    if(!shot)return;
    const {stage:key,metres,count}=shot;
    const value=key==='approach'?t('距北端 ','North end · ')+distance(Math.hypot(camera.position.x+25,camera.position.y,camera.position.z)):
      key==='disc'?t('直径 100 米','100 m diameter'):
      key==='alpha'?t('距舱门 ','Door · ')+distance(Math.hypot(camera.position.x+25.002,camera.position.y+.06291,camera.position.z)):
      key==='lock'?count+' / 6':
      key==='gallery'?Math.round(metres-18)+' / 500 m':
      key==='exit'?t('距平台 ','Platform · ')+distance((550.5-metres)/1000):
      key==='flight'?t('等待点燃','Waiting for ignition'):
      key==='light'?t('内径约 16 公里','Inner diameter ≈ 16 km'):
      key==='ready'?t('第八章','Chapter 8'):'';
    const [title,measure]=descending?reading(shot.descent):[t(...names[key]),value];
    set($('leg'),title);set($('measure'),measure);
    set($('take'),!descending&&at<outer?t('舱内漫游','Roam inside'):t('自由漫游','Roam'));
    const label=descending&&at===duration?t('重新下降','Replay descent'):
      !descending&&at===release?t('掷出照明弹','Throw the flare'):!descending&&at===end?t('重新登陆','Replay landing'):
      playing?t('暂停','Pause'):t('继续','Play');
    roll.dataset.playing=String(playing);
    roll.setAttribute('aria-label',label);
    roll.title=label;
    toss.hidden=descending||at!==release&&at!==end;
    down.hidden=descending||at!==end;
    rate.hidden=!descending;
    grip.hidden=!descending||at===duration;
    if(descending){
      set(rate,t(...modes[speed]));
      rate.title=t('切换速度 · 自动／实时／快进','Change speed · Auto / Real time / Fast');
      rate.setAttribute('aria-label',rate.title+' · '+rate.textContent);
      set(grip,!playing?t('继续下降','Continue'):braking?t('制动中','Braking'):
        key==='slide'?t('按住刹车','Hold to brake'):t('按住停下','Hold to stop'));
      grip.setAttribute('aria-pressed',String(braking));
    }
    set(toss,at===end?t('再掷一次','Throw again'):t('掷出照明弹','Throw the flare'));
    seek.value=at;
    seek.style.setProperty('--progress',100*at/limit+'%');
    seek.setAttribute('aria-valuetext',title+' '+measure);
    // A cut hides the turn from the split door into the axial corridor.
    // Keep a paused frame visible even when the scrubber stops on the cut.
    $('shade').style.opacity=!descending&&playing&&!motion.matches?1-ease(Math.abs(at-outer),.02,.48):0;
  }
  function play(on){
    playing=on;
    brake=0;braking=fast=false;
    last=null;
    invalidate();
  }
  function cue(time,run){
    at=clamp(time,0,limit);
    yaw=pitch=0;
    play(run&&(descending||at!==release)&&at!==limit);
  }
  function fire(){cue(release+.001,true);stage.focus({preventScroll:true});}
  function toggle(){
    if(descending){
      if(at===duration)cue(0,true);else play(!playing);
    }else if(at===release)fire();
    else if(at===end)cue(0,true);
    else play(!playing);
  }
  function manual(){
    if(descending){
      const p=shot.descent;
      const start=p.flight===6?'foot':p.flight?'descent':p.kind==='ladder'?'stairs':'threshold';
      take({start,light:'ice',adapted:p.time,resume:explorer.dismount()});
      return;
    }
    const start=at<gallery?'alpha':at<inner?'gallery':'threshold';
    take({start,light:'ice',resume:at>=outer,signal:at>release?at-release:undefined});
  }
  $('land').onclick=()=>enter('1');
  down.onclick=()=>enter('descent');
  rate.onclick=()=>{
    speed=(speed+1)%modes.length;
    paint();
    stage.focus({preventScroll:true});
    invalidate();
  };
  grip.onpointerdown=e=>{
    if(e.button!==0)return;
    grip.setPointerCapture(e.pointerId);
    if(!playing)play(true);else braking=true;
    e.preventDefault();
  };
  grip.onlostpointercapture=()=>{braking=false;};
  grip.onclick=e=>{if(!e.detail)toggle();};
  window.addEventListener('keyup',e=>{
    if(e.code==='KeyS')braking=false;
    if(e.code==='KeyW')fast=false;
  });
  window.addEventListener('blur',()=>{braking=fast=false;});
  $('leave').onclick=exit;
  $('take').onclick=manual;
  roll.onclick=toggle;
  toss.onclick=fire;
  seek.oninput=()=>cue(seek.valueAsNumber,false);
  window.addEventListener('archive-language',()=>{if(!room.hidden)paint();});
  document.addEventListener('visibilitychange',()=>{last=null;if(!document.hidden&&playing)invalidate();});
  motion.addEventListener('change',()=>{if(!room.hidden&&motion.matches)play(false);});
  document.addEventListener('keydown',e=>{
    if(room.hidden||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.code==='Escape')exit();
    else if(e.code==='Space'&&!e.target.closest('button')){
      if(!e.repeat)toggle();
    }else if(descending&&['KeyS','KeyW'].includes(e.code)){
      if(!e.repeat){
        if(e.code==='KeyS')braking=playing;
        else {
          if(!playing)toggle();
          fast=true;
        }
      }
    }else if(['KeyW','KeyA','KeyS','KeyD','KeyE','KeyQ'].includes(e.code)){
      manual();
      return; // The roaming handler receives the same first key.
    }else return;
    e.preventDefault();e.stopPropagation();
  },true);

  function frame(time){
    if(playing&&!document.hidden){
      const dt=last===null?0:(time-last)/1000;
      if(descending){
        const step=clamp(dt,0,.2);
        brake=clamp(brake+step*(braking?1.75:-2.5),0,1);
        const delta=step*pace()*(1-brake)**2;
        at=real()?realStep(at,delta):Math.min(duration,at+delta);
        if(brake===1||at===duration)play(false);
      }else{
        at=advance(at,dt);
        if(at===release||at===end)playing=false;
      }
      last=time;
      // Bring a visitor's temporary look-around back to the guided shot.
      const damp=Math.exp(-Math.min(dt,.15)*3);
      yaw*=damp;pitch*=damp;
      if(playing)invalidate();
    }
    if(descending){
      const p=ride(at,pace()*(1-brake)**2,playing?brake:1,motion.matches,real());
      project(camera,p,yaw,pitch,motion.matches);
      suit(p);party(p);
      shot={inside:true,metres:552,stage:p.kind,descent:p,at};
      paint();
      return shot;
    }
    const inside=at>=outer;
    hatch(inside?0:ease(at,outer-2.65,outer-.7));
    if(!inside){
      shot=inbound(camera,at);
      camera.rotateY(-yaw);
      camera.rotateX(pitch);
    }else{
      shot=passage(at);
      if(at===release)shot.signal=0;
      const [az,alt]=sight(at,motion.matches);
      explorer.guidePassage(shot.metres,az+yaw,clamp(alt+pitch,-1.53,1.53));
    }
    paint();
    return {inside,at,...shot};
  }
  return {
    frame,
    start(route,run,launch){
      descending=Object.hasOwn(descents,route);
      const time=descending?descents[route]:stops[route];
      speed=0;scale();
      room.hidden=false;
      if(launch)fire();else cue(time,run);
      stage.focus({preventScroll:true});
    },
    close(){
      if(room.hidden)return;
      suit(null);party(null);
      hatch(0);playing=false;last=null;
      room.hidden=true;
    },
    look(dx,dy){
      yaw+=dx;pitch=clamp(pitch+dy,-1.5,1.5);
      play(false);
    },
    reset(){yaw=pitch=0;invalidate();},
    pause(){if(!room.hidden)play(false);},
    get playing(){return playing;}
  };
}
