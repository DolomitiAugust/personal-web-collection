import {call,footstep,mechanism} from './room-foley.js';

// The audio clock runs independently of the on-demand 3D renderer.
export function roomMix(ctx) {
  function gain(value,dest) {
    const node=ctx.createGain();
    node.gain.value=value;node.connect(dest);
    return node;
  }
  function lowpass(hz,dest) {
    const node=ctx.createBiquadFilter();
    node.frequency.value=hz;node.Q.value=-3;node.connect(dest);
    return node;
  }
  function stereo(pan,dest) {
    if (!ctx.createStereoPanner) return dest;
    const node=ctx.createStereoPanner();
    node.pan.value=pan;node.connect(dest);
    return node;
  }
  function fade(param,value,seconds=.07) {
    param.setTargetAtTime(value,ctx.currentTime,seconds);
  }
  function play(buffer,dest,loop=false) {
    const src=ctx.createBufferSource();
    src.buffer=buffer;src.loop=loop;src.connect(dest);src.start();
    return src;
  }
  const master=gain(0,ctx.destination), local=gain(.9,master);
  const wet=gain(.3,master);
  // Asymmetric early reflections and a short diffuse tail. Never route room
  // noise back into the reverb; changing rooms only changes the send level.
  const impulse=ctx.createBuffer(2,Math.ceil(.46*ctx.sampleRate),ctx.sampleRate);
  for (let c=0;c<2;c++) {
    const data=impulse.getChannelData(c);
    for (let i=Math.round(.021*ctx.sampleRate);i<data.length;i++) {
      data[i]=(Math.random()*2-1)*.021*Math.exp(-15*i/ctx.sampleRate);
    }
    for (const [ms,level] of [[9,.37],[17,-.28],[29,.21],[43,-.15]]) {
      data[Math.round((ms+c*1.7)*ctx.sampleRate/1000)]=level;
    }
  }
  const room=ctx.createConvolver();
  room.normalize=false;room.buffer=impulse;
  local.connect(room);room.connect(lowpass(4200,wet));

  // Distant street wash and air through leaves, at unrelated loop lengths.
  // The wind amplitude drifts slowly without scheduling animation frames.
  function air(dest,seconds,level,low,high,cycle) {
    const buffer=ctx.createBuffer(1,Math.floor(seconds*24000),24000);
    const data=buffer.getChannelData(0);
    for (let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
    const volume=gain(level,dest);
    const mod=ctx.createOscillator();
    mod.frequency.value=1/cycle;
    mod.connect(gain(level*.29,volume.gain));mod.start();
    const cut=ctx.createBiquadFilter();
    cut.type='highpass';cut.frequency.value=low;cut.Q.value=-3;
    cut.connect(lowpass(high,volume));
    play(buffer,cut,true);
  }
  const breeze=gain(0,master), direction=stereo(0,breeze), glass=lowpass(680,direction);
  air(master,3.7,.021,74,312,8.7);
  air(glass,5.13,.068,88,506,11.2);
  air(glass,4.7,.026,420,3100,5.9);
  fade(master.gain,.85,.07);
  let period, timer, voice;
  const daylight={
    morning:[.95,6],day:[1,15],afternoon:[.87,20],evening:[.64,9]
  };
  function schedule() {
    const gap=daylight[period][1]*(.6+Math.random());
    timer=setTimeout(()=>{
      voice=play(call(ctx,period==='evening'),glass);
      schedule();
    },1000*gap);
  }
  function space({level,pan,cutoff},reflection,time) {
    if (time!==period) {
      clearTimeout(timer);voice?.stop();voice=null;
      period=time;schedule();
    }
    fade(breeze.gain,level*daylight[time][0],.105);
    if (direction.pan) fade(direction.pan,pan);
    fade(glass.frequency,cutoff,.115);
    fade(wet.gain,reflection,.125);
  }
  function step(surface,{side,speed}) {
    const level=Math.min(1.1,.39+.37*speed)*(.95+.1*Math.random());
    play(footstep(ctx,surface),gain(level,stereo(side*.12,local)));
  }
  function device(kind,phase,pan,distance,through) {
    const level=(kind==='window' ? .62 : .88)*through/(1+.14*distance);
    const dest=gain(level,stereo(pan*.88,local));
    play(mechanism(ctx,kind,phase),through<.99?lowpass(650+3200*through,dest):dest);
  }
  function dispose(immediate) {
    clearTimeout(timer);
    const close=()=>ctx.close().catch(()=>{});
    if (immediate || ctx.state!=='running') return close();
    fade(master.gain,0,.008);
    setTimeout(close,45);
  }
  return {step,device,space,dispose};
}
