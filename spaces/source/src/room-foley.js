// Small mono sounds built only when needed. Contact noise describes the
// surface, short decaying modes describe the object struck by the impact.
const rate=24000, tau=2*Math.PI;
const vary=()=>.95+.1*Math.random();
function clip(ctx,seconds) {
  const buffer=ctx.createBuffer(1,Math.ceil(rate*seconds),rate);
  const samples=buffer.getChannelData(0);
  function layer(at,level,attack,decay,wave) {
    const start=Math.round(at*rate);
    const n=Math.min(samples.length-start,Math.ceil((attack+6*decay)*rate));
    for(let i=0;i<n;i++){
      const t=i/rate;
      const envelope=t<attack?t/attack:Math.exp((attack-t)/decay);
      samples[start+i]+=wave(t)*level*envelope;
    }
  }
  function ring(at,hz,level,decay) {
    layer(at,level,.0016,decay,t=>Math.sin(tau*hz*t));
  }
  function friction(at,level,attack,decay,lo,hi) {
    const a=1-Math.exp(-tau*hi/rate), b=1-Math.exp(-tau*lo/rate);
    let high=0,low=0;
    layer(at,level,attack,decay,()=>{
      const n=Math.random()*2-1;
      high+=a*(n-high);low+=b*(n-low);
      return high-low;
    });
  }
  return {buffer,ring,friction,layer};
}

export function footstep(ctx,surface) {
  const {buffer,ring,friction}=clip(ctx,.35);
  const soft=surface==='soft', tile=surface==='stone';
  const pitch=vary(), toe=.088*vary();
  // Shoe heel, then the quieter roll onto the forefoot.
  friction(0,soft ? .21:.32,.004,.029,38,380);
  ring(0,84*pitch,soft ? .036:.096,.024);
  ring(.003,132*pitch,soft ? .017:.039,.031);
  friction(toe,.13,.01,.03,55,520);
  friction(toe+.014,soft ? .044:.034,.024,.033,530,3200);
  if (soft) {
    friction(.008,.068,.02,.042,270,1800);
  } else if (tile) {
    friction(.002,.26,.001,.009,1150,8500);
    friction(toe,.092,.002,.017,700,5100);
    ring(.002,1870*pitch,.038,.012);
    ring(.002,3160*pitch,.019,.009);
  } else {
    friction(.002,.16,.002,.015,460,3250);
    ring(.003,215*pitch,.072,.035);
    ring(.003,352*pitch,.044,.026);
    ring(.006,618*pitch,.027,.018);
    ring(toe,211*pitch,.024,.019);
  }
  return buffer;
}

export function mechanism(ctx,kind,phase) {
  const {buffer,ring,friction}=clip(ctx,.52);
  const slider=kind==='slider', sash=kind==='window', pitch=vary()*(sash?1.32:1);
  function click(t,level) {
    friction(t,.22*level,.001,.009,930,7800);
    ring(t,1260*pitch,.064*level,.022);
    ring(t,2540*pitch,.041*level,.013);
    ring(t+.006,468*pitch,.043*level,.014);
  }
  function knock(level) {
    friction(0,.34*level,.003,.03,45,970);
    ring(.003,95*pitch,.135*level,.052);
    ring(.003,154*pitch,.088*level,.043);
    ring(.007,311*pitch,.051*level,.028);
  }
  if (phase==='closed') {
    knock(sash ? .56:1);
    click(.026,1);click(.061,.48);
  } else if (phase==='open') {
    knock(slider ? .45:.18);
    if (sash) click(.008,.42);
  } else if (slider) {
    friction(0,.17,.086,.13,160,1620);
    for(let i=0;i<6;i++) friction(.01+i*.068,.11,.005,.022,115,742);
  } else {
    if (phase==='opening') {click(0,.94);click(.056,.6)}
    friction(.035,.06,.083,.085,220,1370);
    ring(.045,192*pitch,.018,.058);
  }
  return buffer;
}

// Short, irregular calls heard through the same window filter as the breeze.
export function call(ctx,evening) {
  const {buffer,layer}=clip(ctx,1.25);
  const pitch=vary();
  for (let i=0,count=evening?6:2+Math.floor(Math.random()*2);i<count;i++) {
    const freq=(evening?3960:1970+Math.random()*820)*pitch;
    const bend=evening?70:(i%2?-1:1)*(250+Math.random()*530);
    const at=evening?i*.069:i*.259+.043*Math.random();
    layer(at,evening ? .011:.023,evening ? .008:.031,evening ? .01:.036,t=>{
      const phase=tau*(freq*t+bend*(t-.064*(1-Math.exp(-t/.064))));
      return Math.sin(phase+.38*Math.sin(t*119))+.12*Math.sin(phase*2);
    });
  }
  return buffer;
}

// Short contacts separate from the continuous water and motor beds.
export function fixtureAction(ctx,kind,on) {
  const {buffer,friction,ring}=clip(ctx,.62);
  if (kind==='curtain'||kind==='drawer') {
    const blind=kind==='curtain';
    friction(0,blind ? .074:.106,.092,.151,blind?700:130,blind?5400:1670);
    for(let j=0;j<6;j++)friction(.05+j*.057,.047,.004,.014,360,1930);
    if(!blind)ring(.46,169,.041,.031);
  } else if (kind==='cabinet') {
    friction(.012,.15,.005,.023,60,1240);
    ring(.018,248,.051,.033);
  } else if(kind==='tap'){
    friction(.018,.045,.008,.012,800,3700);
    ring(.025,1710,.012,.016);
  } else {
    ring(.017,on?986:740,.021,.034);
    ring(.082,on?1318:554,.019,.041);
  }
  return buffer;
}
