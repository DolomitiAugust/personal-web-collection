// One clock for the lamps, the sea, the air and the visitor's headlight.
// Chapter time is compressed. Each stop is a stable, shareable viewpoint.
export const secondsPerPhase=5;
export const phases=['ice','breakup','dawn','mist','cloud','day'];
const clamp=x=>Math.min(1,Math.max(0,x));
function ease(lo,hi,x){
  const t=clamp((x-lo)/(hi-lo));
  return t*t*(3-2*t);
}
// A slow shader compile or a dropped frame must not skip a whole scene.
// On normal displays each landmark costs at most one extra frame.
export function advance(at,elapsed){
  return Math.min(phases.length-1,Math.floor(at)+1,at+elapsed/secondsPerPhase);
}
export function lighting(at,seconds=0,running=false){
  // The ice breaks before daybreak (ch. 17). Six suns come on together,
  // in under a second. Warm diffuse light follows the cloud tube (ch. 21).
  const power=ease(1.405,1.57,at);
  const blue=1-ease(3,4.04,at);
  const ice=.44*(1-ease(.05,1,at))+.485*(1-ease(1,1.96,at))+.075*(1-ease(2,2.92,at));
  const mist=ease(2,3,at)*(1-ease(3,4,at));
  const cloud=ease(3.05,4,at)*(1-ease(4,5,at));
  const flare=running?power*(1-ease(1.57,1.99,at)):0;
  return {phase:at,ice:clamp(ice),power,blue,mist,cloud,flare,seconds};
}

export function awakening(invalidate,enter,depart){
  const $=id=>document.getElementById(id);
  const menu=$('light'),button=$('light-open'),panel=$('light-panel');
  const steps=Array.from(panel.querySelectorAll('[data-phase]'));
  const play=$('play'),slider=$('timescale');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const request=new URL(location.href).searchParams.get('light');
  const launch=request==='wake';
  const end=phases.length-1;
  let at=launch?(reduced.matches?2:0):phases.includes(request)?phases.indexOf(request):end;
  let running=launch&&!reduced.matches,inside=false;
  let last=null,clock=0,shown='';
  function show(open){
    panel.hidden=!open;
    button.setAttribute('aria-expanded',String(open));
  }
  function sync(link=true){
    const {t}=ArchiveLang;
    const i=Math.round(at);
    const label=steps[i].textContent;
    slider.value=at;
    slider.style.setProperty('--progress',(at/end*100)+'%');
    const display=label+running;
    if(!link&&display===shown)return;
    shown=display;
    button.setAttribute('aria-label',t('罗摩的苏醒，','Awakening, ')+label);
    $('light-name').textContent=running||i<end?label:t('苏醒','Awakening');
    menu.classList.toggle('playing',running);
    for(const b of steps)b.setAttribute('aria-pressed',String(b===steps[i]));
    play.setAttribute('aria-label',running?t('暂停','Pause'):t('播放罗摩的苏醒','Play the awakening'));
    slider.setAttribute('aria-valuetext',label);
    if(link){
      const url=new URL(location.href);
      if(!inside)url.searchParams.delete('light');
      else url.searchParams.set('light',running?'wake':phases[i]);
      if(url.href!==location.href)try{history.replaceState(history.state,'',url);}catch{}
    }
  }
  function seek(value,run=false){
    depart();
    at=value;running=run;last=null;
    if(!inside)enter();
    sync();invalidate();
  }
  play.onclick=()=>seek(at===end&&!running?0:at,!running);
  slider.oninput=()=>seek(slider.valueAsNumber);
  for(const b of steps)b.onclick=()=>seek(phases.indexOf(b.dataset.phase));
  button.onclick=()=>show(panel.hidden);
  menu.addEventListener('keydown',e=>{
    if(!panel.hidden&&e.key==='Escape'){e.stopPropagation();show(false);button.focus();}
    if(e.target===slider||e.key===' ')e.stopPropagation();
  });
  document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target))show(false);});
  menu.addEventListener('focusout',e=>{if(e.relatedTarget&&!menu.contains(e.relatedTarget))show(false);});
  window.addEventListener('archive-language',()=>sync(false));
  document.addEventListener('visibilitychange',()=>{last=null;});
  reduced.addEventListener('change',()=>{if(reduced.matches&&running)seek(Math.round(at));});
  sync(false);
  return {
    enable(active,phase){
      if(phase&&active){
        inside=true;
        at=phases.indexOf(phase);running=false;last=null;
        sync();
        return;
      }
      if(active===inside)return;
      inside=active;
      if(!active)running=false;
      if(at!==end||running||new URL(location.href).searchParams.has('light'))sync();
      last=null;
    },
    frame(time){
      const dt=last===null||document.hidden?0:Math.max(0,(time-last)/1000);
      last=time;
      if(!reduced.matches)clock+=dt;
      if(running&&inside&&dt>0){
        at=advance(at,dt);
        running=at<end;
        sync(!running);
      }
      return lighting(inside?at:end,reduced.matches?0:clock,running&&!reduced.matches);
    },
    get playing(){return running;}
  };
}
