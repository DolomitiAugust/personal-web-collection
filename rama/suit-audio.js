// A pressure cycle inside the helmet. Each channel carries a gain curve,
// never a recording. Run the envelopes on the audio clock so a stationary
// view or a slow graphics frame cannot interrupt a breath.
const ticks=128;
function pressure(ctx){
  const lengths=[540,581,521,574];
  const buffer=ctx.createBuffer(3,lengths.reduce((a,b)=>a+b),ctx.sampleRate);
  const [inlet,outlet,valve]=[0,1,2].map(i=>buffer.getChannelData(i));
  const ease=t=>t*t*(3-2*t);
  let i=0;
  for(const n of lengths){
    const scale=n/550;
    for(let j=0;j<n;j++,i++){
      const t=j*4.3/n;
      const puff=(a,b,c)=>t<a||t>c?0:ease(t<b?(t-a)/(b-a):(c-t)/(c-b));
      inlet[i]=.059*scale*puff(.07,.66,1.55)*(.94+.06*Math.sin(.16*i));
      outlet[i]=.087/scale*puff(1.65,2.18,3.94)*(.91+.09*Math.sin(.114*i));
      // The regulator opens just ahead of the intake and settles again
      // as the pressure reverses. A little airflow persists in the pause.
      valve[i]=.016*puff(.03,.055,.14)+.009*puff(1.53,1.57,1.72)+.065*inlet[i];
    }
  }
  return buffer;
}

export function suitAudio(ctx,noise,output){
  const curve=ctx.createBufferSource(),split=ctx.createChannelSplitter(3);
  const mask=ctx.createBiquadFilter(),level=ctx.createGain();
  const nodes=[curve,split,mask,level],sources=[curve];
  curve.buffer=pressure(ctx);
  curve.loop=true;
  const rate=ticks/ctx.sampleRate,scale=Math.sqrt(ctx.sampleRate/48000);
  curve.playbackRate.value=rate;
  curve.connect(split);
  mask.type='lowpass';
  mask.frequency.value=3200;
  mask.Q.value=-3;
  level.gain.value=scale;
  mask.connect(level).connect(output);
  // All three flows stay centred and dry. Different rates keep the same
  // two seconds of white noise from repeating on the respiratory cycle.
  function air(channel,hz,q,speed,floor){
    const src=ctx.createBufferSource(),band=ctx.createBiquadFilter(),flow=ctx.createGain();
    src.buffer=noise;src.loop=true;src.playbackRate.value=speed;
    band.type='bandpass';band.frequency.value=hz;band.Q.value=q;
    flow.gain.value=floor;
    split.connect(flow.gain,channel);
    src.connect(band).connect(flow).connect(mask);
    sources.push(src);
    nodes.push(src,band,flow);
  }
  air(0,797,1.16,.927,0);
  air(1,385,1.05,.793,.007);
  air(2,2240,1.55,1.073,.0015);
  for(const src of sources)src.start();
  let load=0;
  return {
    update(effort=0){
      const next=Math.min(1,Math.max(0,effort));
      if(next===load||next>0&&Math.abs(next-load)<.015)return;
      const time=ctx.currentTime,tau=next>load?1.18:3.2;
      curve.playbackRate.setTargetAtTime(rate*(1+.91*next),time,tau);
      level.gain.setTargetAtTime(scale*(1+1.25*Math.sqrt(next)),time,.77*tau);
      load=next;
    },
    stop(){
      for(const src of sources)src.stop();
      for(const node of nodes)node.disconnect();
    }
  };
}
