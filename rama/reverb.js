// Wet return only. The suit and direct path never enter the feedback
// network. All lengths are fixed to avoid pitch bends as the eye moves.
export function chamber(ctx,output){
  const nodes=[];
  function keep(node){nodes.push(node);return node;}
  function gain(value=1){
    const node=keep(ctx.createGain());
    node.gain.value=value;
    return node;
  }
  function delay(seconds){
    const node=keep(ctx.createDelay(seconds+.01));
    node.delayTime.value=seconds;
    return node;
  }
  function filter(type,hz){
    const node=keep(ctx.createBiquadFilter());
    node.type=type;node.frequency.value=hz;node.Q.value=-4;
    return node;
  }
  function pan(value){
    if(!ctx.createStereoPanner)return gain();
    const node=keep(ctx.createStereoPanner());
    node.pan.value=value;
    return node;
  }
  const input=gain(),wet=gain(0),air=filter('lowpass',7800);
  input.channelCount=1;input.channelCountMode='explicit';
  input.connect(filter('highpass',58)).connect(air);
  wet.connect(output);

  // Interpolate the two closest returns in log travel time. The first
  // metre matters at a wall and the last hundred across a valley.
  const wall=pan(0);
  wall.connect(wet);
  const taps=Array.from({length:6},(_,i)=>{
    const send=gain(0);
    air.connect(delay(.003*3**i)).connect(send).connect(wall);
    return send.gain;
  });

  // Two short all-pass sections scatter each impact into a cluster.
  function scatter(source,seconds,k){
    const echo=delay(seconds),out=gain();
    source.connect(echo).connect(gain(k)).connect(echo);
    source.connect(gain(-k)).connect(out);
    echo.connect(gain(1-k*k)).connect(out);
    return out;
  }
  const diffuse=scatter(scatter(air,.00617,.68),.01331,-.62);
  const feed=gain(.13),sum=gain(-.5),left=pan(-.81),right=pan(.81);
  diffuse.connect(feed);left.connect(wet);right.connect(wet);
  // Subtract half the sum from each of four paths. The resulting
  // reflection preserves energy. Each traversal then loses high
  // frequencies and a fraction of its pressure set by its duration.
  const paths=[.0377,.0623,.0967,.1489].map((seconds,i)=>{
    const line=delay(seconds),loss=filter('lowpass',3200),back=gain(0);
    feed.connect(line);
    line.connect(i===0||i===3?left:right);
    line.connect(loss).connect(back).connect(line);
    back.connect(sum).connect(line);
    return {seconds,tone:loss.frequency,amount:back.gain};
  });
  const previous=new Map();
  let stopped=false;
  function tune(param,value){
    const last=previous.get(param);
    if(last===undefined)param.value=value;
    else if(value!==last)param.setTargetAtTime(value,ctx.currentTime,.06);
    else return;
    previous.set(param,value);
  }
  function update({size,reflection,side,distance,transmission}){
    if(stopped)return;
    const t=Math.max(.003,2*distance/343);
    const index=Math.min(taps.length-1,Math.log(t/.003)/Math.log(3));
    for(let i=0;i<taps.length;i++){
      const d=Math.abs(i-index);
      tune(taps[i],d>=1?0:.39*reflection*Math.cos(.5*Math.PI*d));
    }
    if(wall.pan)tune(wall.pan,side*.91);
    tune(air.frequency,9400-3900*size);
    const decay=.57+3.38*size;
    tune(feed.gain,.12+.041*size);
    for(const path of paths){
      tune(path.amount,10**(-3*path.seconds/decay));
      tune(path.tone,4360-2050*size);
    }
    tune(input.gain,transmission>0?1:0);
    tune(wet.gain,transmission);
  }
  function stop(){
    if(stopped)return;
    stopped=true;
    wet.gain.setTargetAtTime(0,ctx.currentTime,.005);
    // Feedback paths must be broken even if the context is suspended.
    setTimeout(()=>{for(const node of nodes)node.disconnect();},55);
  }
  return {input,update,stop};
}
