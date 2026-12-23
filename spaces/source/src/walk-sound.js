import {footing} from './footing.js';
import {bearing,openingSounds,outside,soundPaths,stride} from './room-acoustics.js';
import {roomMix} from './room-mix.js';

export function walkSound({eye,edition,plan,doors,windows,home=[],blocked,active,period,roomAt,toggle}) {
  const Audio=window.AudioContext||window.webkitAudioContext;
  const walk=stride(), mechanisms=openingSounds(doors,windows);
  const through=soundPaths(plan,doors,blocked);
  let ctx,mix;
  const states=new Map();
  toggle.checked=false;
  toggle.disabled=!Audio;

  function device(item,kind,phase) {
    const p=item.point;
    mix.device(kind,phase,bearing(eye,p),Math.hypot(eye.position.x-p.x,eye.position.z-p.z),
      through(eye.position,p,item));
  }
  function advance(now,moved) {
    if (!mix) return;
    const p=eye.position, surface=footing(edition,p.x,p.z);
    const step=walk.sample(p,now,moved);
    if (step) mix.step(surface,step);
    mechanisms.update(p,device);
    for(const item of home){
      const changed=states.has(item)&&states.get(item)!==item.on;
      states.set(item,item.on);
      if(changed||item.on&&item.tick){
        const q=item.point;
        mix.fixture(item,bearing(eye,q),Math.hypot(p.x-q.x,p.z-q.z),through(p,q),changed);
      }
    }
    const room=roomAt(p);
    const reflection=surface==='soft' ? .14 : surface==='stone' ? .47 : .29;
    const spacious=[2,3,4,7].includes(room);
    mix.space(outside(eye,windows,through),reflection*(spacious?1.16:1),period());
  }
  function reset() {
    walk.reset(eye.position);
    mechanisms.reset();
  }
  function stop(immediate) {
    if (!ctx) return;
    if (mix) mix.dispose(immediate);
    else ctx.close().catch(()=>{});
    ctx=mix=null;
    states.clear();
  }
  function failed() {
    stop(true);
    toggle.checked=false;
  }
  function resume() {
    if (!ctx || ctx.state==='running') return;
    const current=ctx;
    current.resume().catch(()=>{if(ctx===current) failed()});
  }
  function sync() {
    if (!toggle.checked || !active() || document.hidden) {
      stop(document.hidden);return;
    }
    if (ctx) return;
    try {
      ctx=new Audio({latencyHint:'interactive'});
      resume();
      mix=roomMix(ctx);
      reset();advance(performance.now(),false);
    } catch {failed()}
  }
  function hide(){stop(true)}
  function dispose(){
    hide();
    toggle.removeEventListener('change',sync);
    document.removeEventListener('visibilitychange',sync);
    window.removeEventListener('pagehide',hide);
    window.removeEventListener('pageshow',sync);
    window.removeEventListener('pointerdown',resume);
    window.removeEventListener('keydown',resume);
  }
  toggle.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',hide);
  window.addEventListener('pageshow',sync);
  // Mobile browsers may wait for another gesture after an interruption.
  window.addEventListener('pointerdown',resume);
  window.addEventListener('keydown',resume);
  return {advance,reset,sync,dispose};
}
