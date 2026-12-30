import {impacts} from './survey.js?v=15';

// Dry, local sound effects. No audio data is fetched or persisted.
// Start the graph only on a user gesture, with no room reverberation.
export function foley(){
  const Context=window.AudioContext||window.webkitAudioContext;
  let ctx,bus,noise,enabled=false,last=null,lastStep=-1,lastBreath=-5,lastGust=-2;
  const voices=new Set();
  function init(){
    ctx=new Context();
    bus=ctx.createGain();
    bus.gain.value=0;
    bus.connect(ctx.destination);
    noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
    const samples=noise.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  }
  function rub(freq,level,length,attack=.008,delay=0,q=.8){
    const at=ctx.currentTime+delay;
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),env=ctx.createGain();
    src.buffer=noise;
    filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=q;
    const gain=env.gain;
    gain.setValueAtTime(.0001,at);
    gain.linearRampToValueAtTime(level,at+attack);
    gain.exponentialRampToValueAtTime(.0001,at+length);
    src.connect(filter).connect(env).connect(bus);
    voices.add(src);
    src.start(at,Math.random()*(2-length),length);
    src.onended=()=>{voices.delete(src);src.disconnect();filter.disconnect();env.disconnect();};
  }
  function strike(strong){
    const force=strong?1:.68;
    rub(3800,.46*force,.064,.001);
    rub(610,.31*force,.09,.002);
    // Inharmonic resonances of the steel face, then the short rebound.
    for(const f of [728,1691,3148,5280])rub(f,.52*force,.32,.001,0,48);
    rub(2560,.14*force,.057,.003,.094);
  }
  function ice(p,now){
    const crossed=t=>last.time<t&&t<=p.time;
    if(crossed(147.25)||crossed(149.5)){
      rub(245,.24,.17);
      rub(2800,.086,.21);
    }
    if(crossed(147.32))rub(1920,.085,.56,.105,0,2);
    if(last.fracture<0&&p.fracture>=0){
      strike(false);
      // Three brittle splinters follow the hammer face.
      for(const dt of [.016,.052,.125]){
        rub(4230,.23,.085,.002,dt,1.8);
        rub(367,.32,.14,.003,dt);
      }
    }
    if(crossed(167.82)){
      rub(1160,.09,.058,.002);
      rub(3750,.21,.17,.001,0,39);
    }
    if(p.wind>.01&&now-lastGust>.37){
      rub(265+60*p.wind,.105*p.wind,1.36,.26,0,1.1);
      rub(1260,.032*p.wind,1.1,.35,.13);
      lastGust=now;
    }
  }
  function quiet(){
    last=null;lastStep=-1;lastBreath=-5;lastGust=-2;
    if(!ctx)return;
    bus.gain.setTargetAtTime(0,ctx.currentTime,.008);
    for(const voice of voices)voice.stop(ctx.currentTime+.04);
    voices.clear();
  }
  return {
    available:!!Context,
    get enabled(){return enabled;},
    async toggle(){
      if(enabled){quiet();enabled=false;return;}
      try{
        if(!ctx)init();
        await ctx.resume();
        enabled=ctx.state==='running';
      }catch{enabled=false;}
    },
    quiet,
    frame(p,playing,seek){
      if(!enabled||!playing)return;
      const now=ctx.currentTime;
      if(seek)quiet();
      if(!last){
        bus.gain.setTargetAtTime(.72,now,.035);
        last=p;
      }
      if(last.time<=p.time&&p.time-last.time<=.81){
        const coast=p.fracture!==undefined,stair=p.kind==='stair'||p.kind==='climb';
        if(coast)ice(p,now);
        else for(const [i,at] of impacts.entries())if(last.time<at&&p.time>=at)strike(i===1);
        const beat=k=>stair?Math.floor(k.step):Math.floor(k.stride/.79);
        if(p.kind!=='boot'&&p.gait>.05&&beat(last)!==beat(p)&&now-lastStep>(stair?.14:.21)){
          lastStep=now;
          rub(95,.54,.19,.008);
          rub(stair?465:305,.16,.14,.012,.019);
          if(p.kind==='onIce'||p.kind==='return')rub(2140,.07,.16,.03);
          rub(1470,.048,.25,.042,.024);
        }
        if(p.kind===last.kind&&['rappel','ascent'].includes(p.kind)&&
          Math.floor(p.t*18)!==Math.floor(last.t*18)){
          rub(740,.092,.37,.043);
          rub(1860,.066,.23,.02,.03,2.7);
        }
        if(last.kind!==p.kind)rub(1140,.042,.42,.075);
      }
      if(now-lastBreath>4.25){
        rub(620,.039,1.63,.45,0,1.4);
        rub(470,.048,1.85,.36,1.67,1.15);
        lastBreath=now;
      }
      last=p;
    }
  };
}
