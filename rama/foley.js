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
  function rub(freq,level,length,attack=.008,delay=0,q=.8,out=bus){
    const at=ctx.currentTime+delay;
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),env=ctx.createGain();
    src.buffer=noise;
    filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=q;
    const gain=env.gain;
    gain.setValueAtTime(.0001,at);
    gain.linearRampToValueAtTime(level,at+attack);
    gain.exponentialRampToValueAtTime(.0001,at+length);
    src.connect(filter).connect(env).connect(out);
    voices.add(src);
    src.start(at,Math.random()*(2-length),length);
    src.onended=()=>{voices.delete(src);src.disconnect();filter.disconnect();env.disconnect();};
  }
  // Free walking: one contact from the collision solver, never a looping
  // gait. The heel travels through the suit first, then the sole settles.
  let soles;
  function footfall(surface,force,foot,landed){
    if(!enabled||document.hidden||ctx.state!=='running'||!(force>0))return;
    const now=ctx.currentTime;
    if(!landed&&now-lastStep<.13)return;
    if(lastStep<0)bus.gain.setTargetAtTime(.68,now,.003);
    lastStep=now;
    soles??=[-.12,.12].map(side=>{
      const pan=ctx.createStereoPanner?.();
      if(!pan)return bus;
      pan.pan.value=side;
      pan.connect(bus);
      return pan;
    });
    const out=landed?bus:soles[foot<0?0:1];
    const weight=(.18+.82*Math.min(force,1))*(landed?1.19:1);
    const tint=.95+.1*Math.random();
    const hit=(hz,gain,len,rise=.003,delay=0,q=.8)=>
      rub(hz*tint,gain*weight,len,rise,delay,q,out);
    hit(landed?84:110,.57,landed?.32:.20,.008);
    hit(322,.16,.146,.011,landed?.012:.029);
    if(landed)hit(168,.21,.19,.018,.051);
    switch(surface){
      case 'metal':
        hit(610,.20,.14,.002,0,3);
        hit(2010,.10,.21,.002,.012,7);
        break;
      case 'stone':
        hit(815,.094,.108);
        hit(2450,.048,.14,.021,.027);
        break;
      case 'ice':
        hit(1570,.082,.11,.002,0,2);
        hit(3750,.072,.13,.003,.026,2.8);
        break;
      case 'water':
        hit(580,.12,.27,.029);
        hit(2300,.076,.31,.039,.031);
        break;
      default: hit(1260,.058,.22,.042,.014);
    }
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
  // Low impact travels through the hull, then brittle splinters and a
  // long wash. Leave gaps between impacts, including total silence at dawn.
  function spring(p,now){
    const t=p.time,crossed=n=>last.time<n&&t>=n;
    if(crossed(16.75)||crossed(22.55)){
      rub(1470,.095,.09,.004);
      rub(580,.12,.15,.012,.047);
    }
    if(crossed(38)||crossed(76.6)){
      rub(59,1.95,1.94,.042);
      rub(116,.86,1.89,.105,.04);
      rub(412,.39,1.36,.023,.093);
      for(let i=0;i<12;i++){
        const delay=.132+.039*i+.003*i*i;
        rub(890+607*(i%5),.152-.007*i,.44,.008,delay,2.8);
      }
    }
    if(t>38&&t<97&&now-lastGust>.41){
      const w=t<53?.29:t<62?.64:t<76?.42:t<87?.98:.37;
      rub(73+23*Math.sin(t*2),.98*w,1.81,.31);
      rub(323,.24*w,1.75,.47,.07);
      rub(860,.089*w,1.63,.24,.23,1.4);
      lastGust=now;
    }else if(p.wind>.01&&now-lastGust>.38){
      rub(175+38*Math.sin(t),.33*p.wind,1.72,.29);
      rub(702+165*Math.cos(t*.7),.078*p.wind,1.47,.36,.1,1.25);
      lastGust=now;
    }
    if(t>52&&t<96&&Math.floor(t*1.74)>Math.floor(last.time*1.74)){
      const w=.25+.15*Math.sin(t*13);
      rub(290,w,.37,.012);
      rub(1020,w*.36,.23,.006,.03,1.86);
      rub(2350,w*.28,.21,.004,.083,3.5);
    }
    if(crossed(191.9)||crossed(194.1)){
      rub(1380,.26,.124,.002);
      rub(496,.19,.28,.014,.05);
      rub(2320,.066,1.39,.12,.14);
    }
    if(p.gait>.02&&now-lastStep>.265){
      if(p.kind==='ladder'&&Math.floor(p.rung)!==Math.floor(last.rung)){
        rub(702,.129,.145,.011);
        rub(1680,.077,.26,.026,.028,2.25);
        rub(363,.13,.152,.023,.04);
        lastStep=now;
      }else if(p.kind!=='ladder'&&Math.floor(p.stride/.72)!==Math.floor(last.stride/.72)){
        const w=.36+.63*Math.sqrt(p.gravity/.56);
        rub(110,.51*w,.25,.008);
        rub(378,.155*w,.19,.008,.019);
        rub(1490,.052*w,.29,.044,.023);
        lastStep=now;
      }
    }
    const sealed=t>192;
    if(now-lastBreath>(sealed?3.45:4.2)&&!(t>31&&t<39)){
      rub(sealed?820:540,sealed?.075:.027,1.49,.39,0,1.3);
      rub(sealed?493:385,sealed?.093:.036,1.67,.42,1.53,1.7);
      lastBreath=now;
    }
  }
  // Sound reaches the listener through the suit. A dry double impact
  // and the high resonance of the gate are followed by silence.
  function dawn(p,now){
    const t=p.time,crossed=n=>last.time<n&&t>=n;
    const breathing=t<30?2.52:t<60?4.85:4.15;
    if(now-lastBreath>breathing&&t<207&&!(t>65&&t<78)){
      const deep=t>=29&&t<52,force=t<24?.15:deep?.12:.057;
      rub(867,force,1.46,.37,0,1.42);
      rub(391,force*1.12,1.79,.47,deep?1.91:1.32,1.19);
      lastBreath=now;
    }
    if(crossed(36.6)||crossed(42.6)||crossed(48.3)||crossed(108.5)){
      rub(341,.16,.61,.11);
      rub(1580,.042,.46,.14,.24,1.7);
    }
    if(crossed(52)||crossed(112)){
      rub(315,.61,.101,.003);
      rub(1838,.39,.049,.001);
      rub(4583,.15,.085,.001,.026,2);
      rub(835,.39,.14,.001,.053);
      for(const f of [1349,2872,5176])rub(f,.25,.257,.002,.056,35);
    }
    if(t>=56&&t<61&&Math.floor(t*1.2)>Math.floor(last.time*1.2)){
      rub(462,.071,.083,.003);
      rub(1742,.044,.175,.017,.04,3);
    }
    if(t>120&&t<145&&Math.floor(p.rung)!==Math.floor(last.rung)&&now-lastStep>.28){
      rub(637,.12,.108,.007);
      rub(1730,.063,.18,.011,.034);
      lastStep=now;
    }
    if(crossed(149)||crossed(165)){
      rub(171,.24,.44,.018);
      rub(1097,.15,.18,.011,.025);
    }
  }
  // The water is audible before the bend is visible. Wind fills both
  // ears, but the revealed jet has a stable bearing in the bowl frame.
  let weather;
  function bed(type,hz,rate){
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),env=ctx.createGain();
    const pan=ctx.createStereoPanner?.();
    src.buffer=noise;src.loop=true;src.playbackRate.value=rate;
    filter.type=type;filter.frequency.value=hz;filter.Q.value=.6;
    env.gain.value=0;
    src.connect(filter).connect(env);
    if(pan)env.connect(pan).connect(bus);else env.connect(bus);
    voices.add(src);src.start(0,Math.random());
    src.onended=()=>{voices.delete(src);src.disconnect();env.disconnect();filter.disconnect();pan?.disconnect();};
    return (level,bearing,corner=hz)=>{
      env.gain.setTargetAtTime(level,ctx.currentTime,.12);
      filter.frequency.setTargetAtTime(corner,ctx.currentTime,.18);
      pan?.pan.setTargetAtTime(bearing,ctx.currentTime,.17);
    };
  }
  function weatherTrack(p,now){
    const t=p.stormTime;
    const crossed=x=>last.stormTime<x&&x<=t;
    const ramp=(a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
    weather??={wind:bed('bandpass',310,.92),bass:bed('lowpass',135,1.13),
      wash:bed('bandpass',1160,.773),hiss:bed('bandpass',5600,1.3)};
    const falls=.23*ramp(221,236)+.43*ramp(237,252)+.34*ramp(254,267);
    const direction=p.pan*ramp(242,268),pulse=1+.074*Math.sin(t*1.37)+.05*Math.sin(t*2.31);
    const rush=p.kind==='slide'?Math.min(1,p.speed/13):0;
    const breeze=.17+.24*ramp(4,17)+rush*.54;
    const seal=1-p.unsealed;
    weather.wind(.16*breeze*pulse,.4*Math.sin(t*.54),310+160*rush-110*p.fog);
    weather.bass(.08+falls*.47*pulse,.32*direction);
    weather.wash((.025*breeze+.13*falls)*pulse,.92*direction,1980-840*seal-570*p.fog);
    weather.hiss((.024*falls+.021*breeze)*(1-.86*p.fog),direction*.83,5400-1750*seal);
    if(crossed(3.8)||crossed(6.1)||crossed(110.1)||crossed(111.6)||crossed(118.3)||crossed(152)){
      rub(480,.29,.14,.002);rub(2140,.15,.08,.003,.019);
      if(t<8)rub(147,.53,1.82,.34);
      if(t>118)rub(3110,.11,.87,.038,.09);
    }
    if(crossed(181.92)||crossed(182.44)||crossed(228.42)){
      rub(99,.56,.35,.005);rub(672,.21,.19,.008,.03);
    }
    if(p.kind==='ladder'&&Math.floor(p.rung)!==Math.floor(last.rung)&&now-lastStep>.32){
      rub(603,.087,.29,.018);rub(1724,.043,.14,.01,.024);lastStep=now;
    }
    if(p.kind==='slide'&&now-lastGust>.24&&p.speed>.07){
      rub(800+900*p.brake,.055+.09*p.brake,.73,.083);
      rub(252,.13+.16*p.brake,.52,.054,.032,1.6);lastGust=now;
    }
    if(now-lastBreath>4.08||crossed(119)){
      const amplitude=t>225&&t<244?.023:.073;
      rub(731,amplitude,1.81,.42,0,1.25);
      rub(401,amplitude*1.23,1.84,.54,1.62,1.4);
      lastBreath=now;
    }
  }
  // The motor is behind the observer until disembarkation. Its two
  // noisy bearings slow together, then leave only the slap of the sea.
  let afloat;
  function seaTrack(p,now){
    const {t,pan}=p;
    const drive=Math.min(1,p.speed/3.4);
    const crossed=x=>last.t<x&&t>=x;
    const pulse=1+.16*Math.sin(t*3.23)+.11*Math.sin(t*7.2);
    const distance=Math.max(.035,1/Math.sqrt(1+p.eye.distanceTo(p.center)*1100));
    if(crossed(16)||crossed(96)){quiet();last=p;bus.gain.setTargetAtTime(.72,now,.11);}
    afloat??={air:bed('lowpass',545,.87),motor:bed('bandpass',120,.759),
      clatter:bed('bandpass',1525,1.17),water:bed('bandpass',540,.962),
      foam:bed('bandpass',3700,1.156)};
    afloat.air(.074+.025*Math.sin(.83*t),.36*Math.cos(.49*t),405+175*drive);
    afloat.motor(.61*drive*(1+.043*Math.cos(t*21)),pan*.59,53+95*drive);
    afloat.clatter(.051*drive*pulse,.73*pan,741+1237*drive);
    afloat.water(distance*(.084+.21*drive)*pulse,-pan*.38,495+341*drive);
    afloat.foam(distance*(.021+.060*drive)*pulse,pan*.71);
    if(crossed(18.1)||crossed(102.1)||crossed(292.8)||crossed(384)){
      rub(483,.24,.17);rub(2205,.128,.096,.002,.028);
    }
    if(crossed(197.4)||crossed(198.2)||crossed(200.1)){
      rub(1652,.114,.32,.047);rub(4179,.054,.19,.019,.073);
    }
    if(t>=300&&now-lastStep>.29&&(
      Math.floor(p.step)!==Math.floor(last.step)||Math.floor(p.eye.x*1420)!==Math.floor(last.eye.x*1420))){
      rub(155,.33,.25,.009);rub(609,.081,.12,.015);
      rub(2420,.04,.14,.02,.035);lastStep=now;
    }
    if(t>=327&&now-lastBreath>4.18){
      rub(746,.042,1.37,.46);rub(417,.061,1.76,.49,1.52);lastBreath=now;
    }
  }
  // No machine underneath the street. While the right ear rests on
  // the wall the visitor hears a pair of soft thuds from their own body.
  // Schedule against the audio clock even in accelerated travel.
  let surf,nextBeat=0;
  function cityTrack(p,now){
    const {t,gait,stride,listening}=p;
    const crossed=x=>last.t<x&&t>=x;
    const coast=Math.max(0,1-Math.min(t,Math.abs(t-489))/38);
    if(coast>0)surf??=bed('bandpass',640,.86);
    surf?.(.056*coast*(1+.25*Math.sin(.7*t)),.4*p.pan);
    if(listening>0){
      if(now>=nextBeat){
        const k=listening*(1+.055*Math.sin(now*1.4));
        rub(76,1.48*k,.256,.021,0,1.65);
        rub(164,.31*k,.134,.015);
        rub(102,1.01*k,.196,.016,.18,1.35);
        rub(213,.19*k,.114,.01,.185);
        nextBeat=now+.84+.035*Math.sin(now*1.77);
      }
      return;
    }
    if(gait&&now-lastStep>.26&&Math.floor(stride/.69)!==Math.floor(last.stride/.69)){
      rub(p.stair?208:152,.36*gait,.24,.009);
      rub(p.stair?942:536,.10*gait,.145,.015);
      rub(2290,.036*gait,.16,.023,.029);
      lastStep=now;
    }
    if(crossed(117.7)||crossed(122.9)||crossed(294.7)||crossed(305)||crossed(315.7)||crossed(332.3)||crossed(596))
      rub(827,.095,.52,.096);
    if(crossed(235)||crossed(242)||crossed(248)){
      rub(2080,.11,.077,.002);rub(799,.175,.084,.002,.042);
    }
  }
  function quiet(){
    weather=afloat=surf=null;
    nextBeat=0;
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
    quiet,footfall,
    frame(p,playing,seek){
      if(!enabled||!playing)return;
      const now=ctx.currentTime;
      if(p.silent){if(last)quiet();return;}
      if(seek)quiet();
      if(!last){
        bus.gain.setTargetAtTime(.72,now,.035);
        last=p;
      }
      if(p.kind==='city'){cityTrack(p,now);last=p;return;}
      if(p.kind==='voyage'){seaTrack(p,now);last=p;return;}
      if(p.stormTime!=null){
        weatherTrack(p,now);last=p;return;
      }
      if(p.dawn){
        if(last.time<=p.time&&p.time-last.time<=.81)dawn(p,now);
        last=p;return;
      }
      if(p.spring){
        if(last.time<=p.time&&p.time-last.time<=.81)spring(p,now);
        last=p;
        return;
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
