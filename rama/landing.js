import {inbound} from './inbound.js?v=13';
import {advance,passage,sight,clamp,ease,outer,gallery,inner,balcony,release,end} from './passage.js?v=13';

const $=id=>document.getElementById(id);
const names={
  approach:['接近罗摩','Approaching Rama'],disc:['北端圆盘','The northern disc'],
  alpha:['阿尔法气闸','Alpha airlock'],lock:['旋转气闸','Rotating airlock'],
  gallery:['五百米长廊','The long corridor'],exit:['北极出口','North portal'],
  ready:['黑暗中的平台','The platform in darkness'],flight:['照明弹','The flare'],
  light:['空心世界','A hollow world'],dark:['余光散尽','After the light']
};
const distance=k=>k<1?Math.round(k*1000)+' m':(k<10?k.toFixed(1):Math.round(k))+' km';

export function landing({camera,stage,vessel,explorer,motion,enter,exit,take,invalidate}){
  const {t}=ArchiveLang,room=$('journey'),seek=$('seek'),roll=$('roll'),toss=$('throw');
  const hatch=vessel.getObjectByName('North lock 2').userData.open;
  let at=0,last=null,playing=false,yaw=0,pitch=0;
  let shot;
  seek.max=end;
  for(const mark of [outer,gallery,inner,balcony,release]){
    const tick=document.createElement('i');
    tick.style.left=100*mark/end+'%';
    $('track').append(tick);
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
    const title=t(...names[key]);
    set($('leg'),title);set($('measure'),value);
    set($('take'),at<outer?t('舱内漫游','Roam inside'):t('自由漫游','Roam'));
    const label=at===release?t('掷出照明弹','Throw the flare'):at===end?t('重新登陆','Replay landing'):
      playing?t('暂停','Pause'):t('继续','Play');
    roll.dataset.playing=String(playing);
    roll.setAttribute('aria-label',label);
    roll.title=label;
    toss.hidden=at!==release&&at!==end;
    set(toss,at===end?t('再掷一次','Throw again'):t('掷出照明弹','Throw the flare'));
    seek.value=at;
    seek.style.setProperty('--progress',100*at/end+'%');
    seek.setAttribute('aria-valuetext',title+' '+value);
    // A cut hides the turn from the split door into the axial corridor.
    // Keep a paused frame visible even when the scrubber stops on the cut.
    $('shade').style.opacity=playing&&!motion.matches?1-ease(Math.abs(at-outer),.02,.48):0;
  }
  function play(on){
    playing=on;
    last=null;
    invalidate();
  }
  function cue(time,run){
    at=clamp(time,0,end);
    yaw=pitch=0;
    play(run&&at!==release&&at!==end);
  }
  function fire(){cue(release+.001,true);stage.focus({preventScroll:true});}
  function toggle(){
    if(at===release)fire();
    else if(at===end)cue(0,true);
    else play(!playing);
  }
  function manual(){
    const start=at<gallery?'alpha':at<inner?'gallery':'threshold';
    take({start,light:'ice',resume:at>=outer,signal:at>release?at-release:undefined});
  }
  $('land').onclick=()=>enter(0,true);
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
    }else if(['KeyW','KeyA','KeyS','KeyD','KeyE','KeyQ'].includes(e.code)){
      manual();
      return; // The roaming handler receives the same first key.
    }else return;
    e.preventDefault();e.stopPropagation();
  },true);

  function frame(time){
    if(playing&&!document.hidden){
      const dt=last===null?0:(time-last)/1000;
      at=advance(at,dt);
      if(at===release||at===end)playing=false;
      last=time;
      // Bring a visitor's temporary look-around back to the guided shot.
      const damp=Math.exp(-Math.min(dt,.15)*3);
      yaw*=damp;pitch*=damp;
      if(playing)invalidate();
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
    start(time,run,launch){
      room.hidden=false;
      if(launch)fire();else cue(time,run);
      stage.focus({preventScroll:true});
    },
    close(){
      if(room.hidden)return;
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
