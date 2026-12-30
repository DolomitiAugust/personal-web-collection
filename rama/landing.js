import * as streets from './city-walk.js?v=25';
import {cityScene} from './city-scene.js?v=27';
import * as crossingSea from './voyage.js?v=25';
import {resolution} from './resolution.js?v=27';
import {analyser} from './storm-meter.js?v=19';
import * as weather from './storm.js?v=19';
import {stormCrew} from './storm-crew.js?v=19';
import * as morning from './dawn.js?v=18';
import {dawnGear} from './dawn-gear.js?v=18';
import {column,dawnLabel,lids} from './dawn-view.js?v=18';
import * as thaw from './spring.js?v=18';
import {springLabel} from './spring-labels.js?v=17';
import {alphaCamp} from './alpha-camp.js?v=34';
import {dispatch} from './dispatch.js?v=17';
import {halfSteps} from './ascent-gear.js?v=17';
import {evacuate} from './ascent.js?v=18';
import {fieldOfView} from './optics.js?v=22';
import * as shoreWalk from './shore.js?v=16';
import {shoreLabel} from './shore-labels.js?v=16';
import {shadows} from './long-shadows.js?v=16';
import {shoreAir} from './first-wind.js?v=16';
import * as crossing from './survey.js?v=15';
import {expedition,shoreParty} from './expedition.js?v=17';
import {surveyKit,shoreKit} from './survey-kit.js?v=17';
import {surveyLabel} from './survey-labels.js?v=15';
import {environment} from './foley.js?v=32';
import {steps,offRail} from './descent-path.js?v=14';
import {inbound} from './inbound.js?v=22';
import {climber} from './climber.js?v=18';
import {trail} from './trail.js?v=17';
import {stops as descents,duration,ticks,ride,project,realStep} from './descent-motion.js?v=19';
import {stops,advance,passage,sight,clamp,ease,outer,gallery,inner,balcony,release,end} from './passage.js?v=13';

export function hasRoute(route){
  return [stops,descents,crossing.stops,shoreWalk.stops,thaw.stops,morning.stops,
    weather.stops,crossingSea.stops,streets.stops].some(map=>Object.hasOwn(map,route));
}

const $=id=>document.getElementById(id);
const names={
  approach:['接近罗摩','Approaching Rama'],disc:['北端圆盘','The northern disc'],
  alpha:['阿尔法气闸','Alpha airlock'],lock:['旋转气闸','Rotating airlock'],
  gallery:['五百米长廊','The long corridor'],exit:['北极出口','North portal'],
  ready:['黑暗中的平台','The platform in darkness'],flight:['照明弹','The flare'],
  light:['空心世界','A hollow world'],dark:['余光散尽','After the light']
};
const distance=k=>k<1?Math.round(k*1000)+' m':(k<10?k.toFixed(1):Math.round(k))+' km';

export function landing({data,scene,camera,stage,vessel,hull,explorer,motion,enter,exit,take,invalidate}){
  const {t}=ArchiveLang,room=$('journey'),seek=$('seek'),roll=$('roll'),toss=$('throw');
  let hatch,suit,party,kit,team;
  let at=0,last=null,playing=false,yaw=0,pitch=0;
  let shot;
  const down=$('descend'),grip=$('grip'),rate=$('speed');
  const sound=environment();
  const next=$('journey-next'),listen=$('listen'),inspect=$('inspect');
  // These distant unlit settlements are outside the tracking beam.
  // Keep the cylinder, bowls and roof overhead, and leave collision
  // geometry intact. Restore the full scene on manual takeover.
  const omitted=new Set(['Surveyor','new-york','tokyo','moscow','beijing','rome','london']);
  const stills=[];
  vessel.traverse(o=>{if(omitted.has(o.name))stills.push(o);});
  const onward=$('sea-next'),springNext=$('spring-next'),glass=$('glass');
  let spring=false,camp,warning,escape,rungs;
  const dawnNext=$('dawn-next');
  let dawn=false,gear,line;
  const stormNext=$('storm-next');
  let storm=false,riders;
  const voyageNext=$('voyage-next');
  const cityNext=$('city-next');
  let voyage=false,boat,keepBoat=false,city=false,street,seaRoute=crossingSea;
  function roamSea(p){
    for(const o of absent)o.visible=!p;
    if(p?.kind==='city'){
      const dock=street(p,true);
      explorer.obstacles(street.solids);
      return dock;
    }
    if(!p)street?.(null);
    boat?.(p,true);
    explorer.obstacles(p?boat.solids:null);
  }
  const meter=analyser(scene);
  const blackout=$('shade');
  // Keep the camp or the return ladder in place when leaving the guide.
  function roamReturn(p){
    const here=p&&!p.dawn&&p.time<128;
    camp?.(here?p:null);
    rungs.visible=!!p&&!here;
    explorer.obstacles(here?camp.solids:rungs.visible?rungs:null);
  }
  // The later raft and static survey parties have not arrived. Leave
  // Paris and the island in the picture as silhouettes against the ice.
  const offshore=new Set(['Surveyor','Resolution','tokyo','moscow','beijing','rome','london']);
  const far=[];
  vessel.traverse(o=>{if(offshore.has(o.name))far.push(o);});
  const absent=far.filter(o=>o.name==='Resolution'||o.name==='Surveyor');
  let coast=false,crew,tools,cast,air,glassChoice,armChoice,optic=1,arm=0,controlTime;
  function resetShore(){
    glassChoice=armChoice=controlTime=undefined;
    optic=1;arm=0;
  }
  let walking=false,action=null,discontinuity=true,strideOffset=0,realGait=false;
  let descending=false,limit=end,braking=false,brake=0,speed=0,fast=false;
  const real=()=>speed===1&&!fast;
  const pace=()=>fast||speed===2?4:1;
  const modes=[['自动','Auto'],['实时','1×'],['快进','Fast']];
  function scale(){
    limit=voyage?seaRoute.duration:storm?weather.duration:dawn?morning.duration:spring?thaw.duration:coast?shoreWalk.duration:walking?crossing.duration:descending?duration:end;
    seek.max=limit;
    room.classList.toggle('survey',walking);
    room.setAttribute('aria-label',city?t('罗摩的纽约','New York, Rama'):voyage?t('柱面海之旅','Across the cylindrical sea'):storm?t('风暴过后','After the storm'):dawn?t('黎明','Dawn'):spring?t('罗摩的春天','Spring on Rama'):coast?t('冰封的柱面海','The frozen sea'):walking?t('穿越北平原','Crossing the northern plain'):descending?t('向深渊下降','The descent'):t('登陆罗摩','Land on Rama'));
    for(const tick of $('track').querySelectorAll('i'))tick.remove();
    for(const mark of voyage?seaRoute.ticks:storm?weather.ticks:dawn?morning.ticks:spring?thaw.ticks:coast?shoreWalk.ticks:walking?crossing.ticks:descending?ticks:[outer,gallery,inner,balcony,release]){
      const tick=document.createElement('i');
      tick.style.left=100*mark/limit+'%';
      $('track').append(tick);
    }
    seek.setAttribute('aria-label',city?t('步行进度','Walk progress'):voyage?t('航程进度','Voyage timeline'):walking?t('考察进度','Survey progress'):descending?t('下降进度','Descent progress'):t('登陆进度','Landing timeline'));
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
    const [title,measure]=city?streets.cityLabel(shot.survey,t):voyage?crossingSea.voyageLabel(shot.survey,t):storm?weather.stormLabel(shot.survey,t):dawn?dawnLabel(shot.survey,t):spring?springLabel(shot.survey,t):coast?shoreLabel(shot.survey,t):walking?surveyLabel(shot.survey,t):descending?reading(shot.descent):[t(...names[key]),value];
    const factor=walking&&playing?pace()*(real()?1:shot.survey.warp)*(1-brake)**2:0;
    set($('leg'),title);set($('measure'),measure+(factor>1.5?'　·　×'+Math.round(factor):''));
    set($('take'),!walking&&!descending&&at<outer?t('舱内漫游','Roam inside'):t('自由漫游','Roam'));
    const label=walking&&at===limit?t('重新考察','Replay survey'):descending&&at===duration?t('重新下降','Replay descent'):
      !walking&&!descending&&at===release?t('掷出照明弹','Throw the flare'):!walking&&!descending&&at===end?t('重新登陆','Replay landing'):
      playing?t('暂停','Pause'):t('继续','Play');
    roll.dataset.playing=String(playing);
    roll.setAttribute('aria-label',label);
    roll.title=label;
    toss.hidden=walking||descending||at!==release&&at!==end;
    down.hidden=walking||descending||at!==end;
    rate.hidden=!walking&&!descending;
    next.hidden=!descending||at!==duration;
    onward.hidden=!walking||voyage||storm||coast||spring||dawn||at!==limit;
    cityNext.hidden=!voyage||city||at!==limit;
    voyageNext.hidden=!storm||at!==limit;
    stormNext.hidden=!dawn||at!==limit;
    dawnNext.hidden=!spring||at!==limit;
    springNext.hidden=!coast||at!==limit;
    glass.hidden=voyage?seaRoute.lens(at)===1:storm?at<289||at>=356:dawn?at<185||at>=206:spring?at<53||at>=86:!(coast&&(at>=44&&at<57||at>=70&&at<86));
    listen.hidden=!walking||!sound.available;
    if(walking){
      const title=sound.enabled?t('关闭环境音','Mute environment'):t('开启环境音','Enable sound');
      listen.setAttribute('aria-label',title);
      listen.title=title;
      listen.setAttribute('aria-pressed',String(sound.enabled));
      // Optional repeat takes at the two actual inspection stations.
      // Leaving these untouched plays the entire walk without a prompt.
      action=at>=103&&at<105?{start:101,title:t('再次触摸','Touch again')}:
        at>=(playing?113:105)&&at<117?{start:105,title:t('敲击两次','Strike twice')}:
        at>=(playing?262:257)&&at<265?{start:257,title:t('触摸墙面','Touch wall')}:null;
      if(voyage){
        if(!glass.hidden)set(glass,shot.survey.optic>1.3?t('原视角','Unaided'):t('望远镜','Binoculars'));
        action=city?(
          !sound.enabled&&sound.available&&at>=278&&at<317?{unmute:true,title:t('开启声音','Enable sound')}:
          (at>=317&&at<347||at===limit)&&!sound.enabled&&sound.available?{unmute:true,start:309,title:t('开声再听','Listen with sound')}:
          at>=331&&at<347||at===limit?{start:309,title:t('再听一次','Listen again')}:null
        ):at===limit?{start:164,title:t('再看头顶的海','Replay water arch')}:null;
      }else if(storm){
        if(!glass.hidden)set(glass,shot.survey.optic>1.3?t('原视角','Unaided'):t('望远镜','Binoculars'));
        action=at===limit?{start:285,title:t('重看瀑布','Replay falls')}:null;
      }else if(coast){
        const p=shot.survey;
        if(!glass.hidden)set(glass,p.optic>1.3?t('原视角','Unaided'):t('望远镜','Binoculars'));
        action=at>=44&&at<58?{wave:true,title:p.wave>.5?t('放下手','Lower hand'):t('抬手','Raise hand')}:
          at>=158&&at<177?{start:158,title:t('重新取样','Sample again')}:null;
        if(playing&&at>=158&&at<174)action=null;
      }else if(spring){
        const p=shot.survey;
        if(!glass.hidden)set(glass,p.optic>1.3?t('原视角','Unaided'):t('望远镜','Binoculars'));
        action=
          !playing&&at>=61&&at<96?{start:53,title:t('重看破冰','Replay breakup')}:null;
      }else if(dawn){
        if(!glass.hidden)set(glass,shot.survey.optic>1.3?t('原视角','Unaided'):t('望远镜','Binoculars'));
        action=at===limit?{start:61,title:t('再看一次','Look again')}:
          !playing&&at>=44&&at<58?{start:35,title:t('重看搭钩','Replay hook')}:
          !playing&&at>=185?{start:176,title:t('重看起雾','Replay mist')}:null;
      }
      if(action)set(inspect,action.title);
    }
    inspect.hidden=!walking||!action;
    grip.hidden=storm?key!=='slide'&&key!=='ladder'&&!braking:!descending||at===duration;
    if(descending||walking){
      set(rate,t(...modes[speed]));
      rate.title=t('切换速度 · 自动／实时／快进','Change speed · Auto / Real time / Fast');
      rate.setAttribute('aria-label',rate.title+' · '+rate.textContent);
      if(descending||storm)set(grip,!playing?t('继续下降','Continue'):braking?t('制动中','Braking'):
        key==='slide'?t('按住刹车','Hold to brake'):t('按住停下','Hold to stop'));
      grip.setAttribute('aria-pressed',String(braking));
    }
    set(toss,at===end?t('再掷一次','Throw again'):t('掷出照明弹','Throw the flare'));
    seek.value=at;
    seek.style.setProperty('--progress',100*at/limit+'%');
    seek.setAttribute('aria-valuetext',title+' '+measure);
    // A cut hides the turn from the split door into the axial corridor.
    // Keep a paused frame visible even when the scrubber stops on the cut.
    if(voyage){
      blackout.style.background='';
      blackout.style.opacity=playing&&!motion.matches?(shot.survey.fade??0):0;
      return;
    }
    if(dawn){lids(blackout,at,playing&&!motion.matches);return;}
    const flash=spring&&shot.survey.flash;
    blackout.style.background=flash?'#d6eeff':'';
    blackout.style.opacity=spring?(motion.matches?0:flash ? .55*flash :
      playing?1-ease(at,0,1.3)+.93*ease(at,31,34)*(1-ease(at,38,39.2)):0):coast&&(playing||at===limit)&&!motion.matches?
      1-ease(at,0,1.4)+.97*ease(at,228,232):!walking&&!descending&&playing&&!motion.matches?1-ease(Math.abs(at-outer),.02,.48):0;
  }
  function play(on){
    playing=on;
    if(!on)sound.quiet();
    brake=0;braking=fast=false;
    last=null;
    invalidate();
  }
  function cue(time,run){
    if(voyage||storm||dawn||coast||spring)resetShore();
    discontinuity=true;
    at=clamp(time,0,limit);
    yaw=pitch=0;
    play(run&&(walking||descending||at!==release)&&at!==limit);
  }
  function fire(){cue(release+.001,true);stage.focus({preventScroll:true});}
  function toggle(){
    if(descending||walking){
      if(at===limit)cue(0,true);else play(!playing);
    }else if(at===release)fire();
    else if(at===end)cue(0,true);
    else play(!playing);
  }
  function manual(){
    if(voyage){
      const p=shot.survey;
      const start=city?(at<79?'quay':at<405?'new-york':at<546?'southquay':'plaza'):at<112?'raft':at<285?'sea':at<375?'pier':'quay';
      // Leave the boat at this precise station, with its own obstacle
      // index. The original static model is restored when changing stops.
      const dock=roamSea(p);
      if(city)streets.stand(camera,p);
      keepBoat=explorer.dismount(!motion.matches,city?p.eye:camera.position);
      if(!keepBoat)roamSea(null);
      take({start,light:'day',voyage:keepBoat?(dock??p):null,resume:keepBoat});
      return;
    }
    if(storm){
      const p=shot.survey;
      const start=p.station<536?'gallery':at<60?'threshold':at<104?'stairs':at<277?'descent':'waterfall';
      take({start,light:'cloud',storm:{seconds:p.still?0:at},resume:explorer.dismount(!motion.matches)});
      return;
    }
    if(dawn){
      const p=shot.survey;
      take({start:at<168?'stairs':'threshold',light:'dawn',adapted:24,
        dawn:{...p,eye:camera.position,optic:1},resume:explorer.dismount(!motion.matches)});
      return;
    }
    if(spring){
      const p=shot.survey;
      const start=p.time<139?'foot':p.kind==='ladder'?'stairs':'descent';
      const light=p.light>.5?'dawn':p.time>53?'breakup':'ice';
      take({start,light,adapted:24,spring:{...p,eye:camera.position,optic:1,flash:0},
        resume:explorer.dismount(!motion.matches)});
      return;
    }
    if(walking){
      const start=coast?(at<8?'paris':at<101?'blue':at>=143&&at<187?'blue':'steps'):at>=195?'paris':at<50?'foot':at<80||at>=142?'valley':'floor';
      take({start,light:'ice',adapted:24,shore:coast?{...shot.survey,boots:[],eye:camera.position}:null,resume:explorer.dismount(!motion.matches)});
      return;
    }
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
  next.onclick=()=>enter('crossing');
  onward.onclick=()=>enter('shore');
  springNext.onclick=()=>enter('spring');
  dawnNext.onclick=()=>enter('dawn');
  cityNext.onclick=()=>enter('newYork');
  voyageNext.onclick=()=>enter('voyage');
  stormNext.onclick=()=>enter('storm');
  glass.onclick=()=>{
    if(!voyage&&!storm&&!dawn&&!coast&&!spring)return;
    glassChoice=shot.survey.optic>1.3?1:voyage?seaRoute.lens(at):storm?(at<326?2.6:8):dawn?14:spring?52:at<59?18:6;
    controlTime=undefined;invalidate();
    stage.focus({preventScroll:true});
  };
  listen.onclick=async()=>{
    await sound.toggle();
    if(walking){paint();stage.focus({preventScroll:true});}
  };
  inspect.onclick=async()=>{
    if(city&&action?.unmute){
      const request=action;
      await sound.toggle();
      if(!city)return;
      if(sound.enabled&&request.start!=null)cue(request.start,true);
      else paint();
    }else if(coast&&action?.wave){
      armChoice=shot.survey.wave>.5?0:1;
      controlTime=undefined;invalidate();
    }else if(walking&&action)cue(action.start,true);
    stage.focus({preventScroll:true});
  };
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
  document.addEventListener('visibilitychange',()=>{last=null;if(document.hidden)sound.quiet();else if(playing)invalidate();});
  motion.addEventListener('change',()=>{if(!room.hidden&&motion.matches)play(false);});
  document.addEventListener('keydown',e=>{
    if(room.hidden||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.code==='Escape')exit();
    else if(e.code==='Space'&&!e.target.closest('button')){
      if(!e.repeat)toggle();
    }else if((descending||walking)&&['KeyS','KeyW'].includes(e.code)){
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
      if(descending||walking){
        const step=clamp(dt,0,walking?.12:.2);
        brake=clamp(brake+step*(braking?1.75:-2.5),0,1);
        const delta=step*pace()*(1-brake)**2;
        at=real()?(voyage?seaRoute.realStep:storm?weather.realStep:dawn?morning.realStep:spring?thaw.realStep:coast?shoreWalk.realStep:walking?crossing.realStep:realStep)(at,delta):
          city&&pace()===1?streets.autoStep(at,delta):Math.min(limit,at+delta);
        if(brake===1||at===limit)play(false);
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
    if(walking){
      const p=city?streets.walk(at,motion.matches,real(),pace()===4):voyage?crossingSea.voyage(at,motion.matches):storm?weather.storm(at,motion.matches,real(),pace()*(1-brake)**2,brake):
        (dawn?morning.dawn:spring?thaw.spring:coast?shoreWalk.shore:crossing.survey)(at,motion.matches,real());
      // Preserve the planted foot when switching time scales mid-step.
      const gaitMode=city&&pace()===4?'fast':real();
      if(discontinuity)strideOffset=0;
      else if(realGait!==gaitMode&&shot?.survey)strideOffset=shot.survey.stride-p.stride;
      realGait=gaitMode;
      p.stride+=strideOffset;
      if(voyage){
        if(seaRoute.lens(at)===1)glassChoice=undefined;
        const dt=controlTime===undefined?0:Math.min(.1,(time-controlTime)/1000);
        controlTime=time;
        seaRoute.project(camera,p,yaw,pitch,glassChoice);
        if(!motion.matches&&!discontinuity&&Math.abs(Math.log(p.optic/optic))>.002){
          optic*=Math.exp(Math.log(p.optic/optic)*(1-Math.exp(-dt*11)));
          p.optic=camera.zoom=optic;
          camera.updateProjectionMatrix();invalidate();
        }else optic=p.optic;
        if(city){
          const phase=strideOffset-1.28*Math.round(strideOffset/1.28);
          for(const mate of p.companions)mate.stride+=phase*(1-(mate.lock??0));
          street(p);
        }else boat(p);
      }else if(storm){
        if(at<289||at>=359)glassChoice=undefined;
        const dt=controlTime===undefined?0:Math.min(.1,(time-controlTime)/1000);
        controlTime=time;
        weather.project(camera,p,yaw,pitch,glassChoice);
        if(!motion.matches&&!discontinuity&&Math.abs(Math.log(p.optic/optic))>.002){
          optic*=Math.exp(Math.log(p.optic/optic)*(1-Math.exp(-dt*11)));
          p.optic=camera.zoom=optic;
          camera.updateProjectionMatrix();invalidate();
        }else optic=p.optic;
        riders(at>=44?p:null);meter(p);
      }else if(dawn){
        const dt=controlTime===undefined?0:Math.min(.1,(time-controlTime)/1000);
        controlTime=time;
        if(at<185||at>=206)glassChoice=undefined;
        morning.observe(camera,p,glassChoice);
        const delta=Math.log(p.optic/optic);
        if(!motion.matches&&!discontinuity&&Math.abs(delta)>.002){
          optic*=Math.exp(delta*(1-Math.exp(-dt*10)));
          p.optic=optic;
          invalidate();
        }else optic=p.optic;
        morning.project(camera,p,yaw,pitch);
        gear(p);line(p);
      }else if(spring){
        const dt=controlTime===undefined?0:Math.min(.1,(time-controlTime)/1000);
        controlTime=time;
        if(at<53||at>=90)glassChoice=undefined;
        if(at>=86&&glassChoice!==undefined)glassChoice=1;
        const halfWidth=camera.aspect*Math.tan(fieldOfView(camera.aspect)*Math.PI/360);
        const fit=Math.min(52,Math.max(6,Math.floor(halfWidth/.0118)));
        const lens=Math.min(fit,glassChoice??p.optic);
        const smooth=glassChoice!==undefined&&!motion.matches&&!discontinuity;
        optic=smooth?Math.exp(Math.log(optic)+(Math.log(lens)-Math.log(optic))*(1-Math.exp(-dt*8))):lens;
        if(Math.abs(lens-optic)>.005)invalidate();
        p.optic=optic;
        thaw.project(camera,p,yaw,pitch,motion.matches);
        camp(at<128?p:null);
        warning(at<122?p:null);
        escape(at>=122?p:null);
        rungs.visible=at>=128;
      }else if(coast){
        const dt=controlTime===undefined?0:Math.min(.10,(time-controlTime)/1000);
        controlTime=time;
        if(at<44||at>=60)armChoice=undefined;
        if(at>=58&&armChoice!==undefined)armChoice=0;
        if(at<44||at>=59&&at<70||at>=88)glassChoice=undefined;
        // Let each subject start with its own magnification. Release
        // the optics smoothly before looking along the curved sea.
        if(glassChoice!==undefined&&(at>=57&&at<59||at>=86))glassChoice=1;
        const lens=glassChoice??p.optic,hand=armChoice??p.wave;
        const k=motion.matches||discontinuity?1:1-Math.exp(-dt*9);
        optic=glassChoice===undefined?p.optic:optic+(lens-optic)*k;
        arm=armChoice===undefined?p.wave:arm+(hand-arm)*k;
        if(Math.abs(optic-lens)>.01||Math.abs(arm-hand)>.001)invalidate();
        // Reserve room for both flanking vessels or all three shadows
        // on a narrow phone. Change only magnification, never geometry.
        const halfWidth=camera.aspect*Math.tan(fieldOfView(camera.aspect)*Math.PI/360);
        const fit=Math.max(1.5,Math.floor(2*halfWidth/(at<59?.017:.139))/2);
        p.optic=Math.min(optic,fit);p.wave=arm;
        shoreWalk.project(camera,p,yaw,pitch,motion.matches);
        tools(p);cast(p,crew(p));air(p);
      }else{
        crossing.project(camera,p,yaw,pitch);
        kit??=surveyKit(scene,camera);team??=expedition(scene,camera);
        kit(p);team(p);
      }
      sound.frame(p,playing&&!document.hidden,discontinuity,data,camera);
      discontinuity=false;
      shot={inside:true,metres:p.station??552,stage:p.kind,survey:p,coast,spring,dawn,storm,voyage,at};
      paint();
      return shot;
    }
    if(descending){
      const p=ride(at,pace()*(1-brake)**2,playing?brake:1,motion.matches,real());
      project(camera,p,yaw,pitch,motion.matches);
      suit??=climber(scene);party??=trail(scene,camera);
      suit(p);party(p);
      shot={inside:true,metres:552,stage:p.kind,descent:p,at};
      paint();
      return shot;
    }
    const inside=at>=outer;
    if(!inside&&!hatch){
      hull(true);
      hatch=vessel.getObjectByName('North lock 2').userData.open;
    }
    hatch?.(inside?0:ease(at,outer-2.65,outer-.7));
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
    frame,roamReturn,roamSea,
    start(route,run,launch){
      coast=Object.hasOwn(shoreWalk.stops,route);
      spring=Object.hasOwn(thaw.stops,route);
      dawn=Object.hasOwn(morning.stops,route);
      city=Object.hasOwn(streets.stops,route);
      if(city&&Object.hasOwn(streets.closeViews,route))run=false;
      seaRoute=city?streets:crossingSea;
      voyage=Object.hasOwn(seaRoute.stops,route);
      if(voyage)boat??=resolution(scene,camera,data);
      if(city)street??=cityScene(scene,camera,boat);
      storm=Object.hasOwn(weather.stops,route);
      if(storm)riders??=stormCrew(scene);
      if(dawn){
        gear??=dawnGear(scene,camera);
        line??=column(scene);
        rungs??=halfSteps(scene);
        rungs.visible=true;
      }
      if(spring){
        camp??=alphaCamp(scene,camera);
        warning??=dispatch(scene,camera);
        escape??=evacuate(scene,camera);
        rungs??=halfSteps(scene);
      }
      walking=voyage||storm||dawn||spring||coast||Object.hasOwn(crossing.stops,route);
      if(coast){
        crew??=shoreParty(scene,camera);
        tools??=shoreKit(scene,camera);
        cast??=shadows(scene);
        air??=shoreAir(scene,camera);
      }
      if(walking)for(const o of voyage||storm||dawn?absent:spring||coast?far:stills)o.visible=false;
      descending=Object.hasOwn(descents,route);
      const time=voyage?seaRoute.stops[route]:storm?weather.stops[route]:dawn?morning.stops[route]:spring?thaw.stops[route]:coast?shoreWalk.stops[route]:walking?crossing.stops[route]:descending?descents[route]:stops[route];
      speed=0;scale();
      room.hidden=false;
      if(launch)fire();else cue(time,run);
      stage.focus({preventScroll:true});
    },
    close(){
      if(room.hidden)return;
      suit?.(null);party?.(null);
      if(walking){
        kit?.(null);team?.(null);sound.quiet();
        if(!keepBoat)for(const o of voyage||storm||dawn?absent:spring||coast?far:stills)o.visible=true;
        if(voyage||storm||dawn||coast||spring){
          if(voyage){
            if(!keepBoat){street?.(null);boat(null);}
            keepBoat=voyage=city=false;
          }else if(storm){riders(null);meter(null);storm=false;}
          else if(dawn){gear(null);line(null);rungs.visible=false;dawn=false;}
          else if(spring){camp(null);warning(null);escape(null);rungs.visible=false;spring=false;}
          else {tools(null);crew(null);cast(null);air(null);}
          camera.zoom=1;camera.updateProjectionMatrix();
          coast=false;
        }
        walking=false;
      }
      hatch?.(0);playing=false;last=null;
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
