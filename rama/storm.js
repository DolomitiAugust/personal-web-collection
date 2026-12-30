// Chapter 21. Joe rides between Mercer and Myron. The same rungs,
// rail centreline and 10 m decks serve both visits to the northern bowl.
import {MathUtils,Vector3,Quaternion} from './vendor/three.module.min.js';
import {timeAt,elapsedAt,ride,project as descend} from './descent-motion.js?v=19';
const {clamp,smoothstep:E,lerp}=MathUtils;
export const duration=360;
export const stops={storm:0,cloudTube:19,returnRail:44,airTest:104,cloudDive:175,
  whiteout:182,lookBack:189,hush:229,breakCloud:262,terrace:278,
  cataract:293,waterArc:309,greenSea:332};
export const ticks=Object.values(stops).slice(1);

// At each observation point, slow all the way to rest. Ease velocity
// on both sides of a stop, keeping the original path parametrisation.
const legs=[[44,104,0,790],[126,182,790,2970],[183,188,2970,2976],[202,229,2976,3435],[244,278,3435,4085],[278,283,4085,4087.65]]
  .map(([from,to,a,b])=>({from,to,start:timeAt(a),end:timeAt(b)}));
function progress(t){
  for(const {from,to,start,end} of legs){
    if(t<=from)return [start,0];
    if(t<to){
      const u=t-from,v=to-t,span=to-from;
      const k=(end-start)/(span-2);
      const d=u<2?u*u/4:v<2?span-2-v*v/4:u-1;
      return [start+k*d,k*Math.min(1,u/2,v/2)];
    }
  }
  return [legs.at(-1).end,0];
}
// The two playback clocks have a common film position. Never shorten
// a deliberate pause or a slow braking shot in real time.
const hz=20,clock=new Float64Array(duration*hz+1);
let prior=0;
for(let i=1;i<clock.length;i++){
  const elapsed=elapsedAt(progress(i/hz)[0]);
  clock[i]=clock[i-1]+Math.max(1/hz,elapsed-prior);
  prior=elapsed;
}
export const naturalDuration=clock.at(-1);
export function realTime(t){
  const i=clamp(t,0,duration)*hz,j=Math.min(Math.floor(i),clock.length-2);
  return lerp(clock[j],clock[j+1],i-j);
}
export function realStep(t,dt){
  const target=realTime(t)+dt;
  if(target>=naturalDuration)return duration;
  let lo=0,hi=clock.length-1;
  while(hi>lo+1){
    const mid=(lo+hi)>>1;
    if(clock[mid]<target)lo=mid;else hi=mid;
  }
  return (lo+(target-clock[lo])/(clock[hi]-clock[lo]))/hz;
}

export function storm(t,still=false,real=false,pace=1,brake=0){
  const at=clamp(t,0,duration);
  const [time,rate]=progress(at);
  const p=ride(time,pace,brake,still,real);
  p.stormTime=at;p.still=still;p.optic=1;p.pan=0;
  p.stride=p.metres;
  p.warp=rate*p.warp;
  p.speed=p.rate*pace*(real?Math.min(1,p.warp):p.warp);
  p.brake=Math.max(p.brake,1-E(rate,0,.66));
  if(at<44){
    // Floated back through the gallery. The sixth rotating lock has its
    // single opening at x=533 m. Hold still before it swings open.
    p.station=531.8+18.7*E(at,1,21);
    p.kind='lock';
    p.eye.set(-25+p.station*.001,-.05901,0);
    p.speed=p.warp=1;
  }
  p.meter=E(at,104,107)-E(at,122,125);
  p.fog=E(-p.eye.y,2.65,2.98)-E(-p.eye.y,3.57,3.81);
  p.unsealed=E(at,118,119)-E(at,151,153);
  return p;
}

const aim=new Vector3(),course=new Quaternion();
const frame=(camera,p,yaw,pitch)=>{
  camera.position.copy(p.eye);
  camera.up.set(0,1,0);
  camera.lookAt(aim.set(1,0,0).add(p.eye));
  camera.rotateY(-yaw);
  camera.rotateX(pitch);
};
export function project(camera,p,yaw=0,pitch=0,glass){
  const t=p.stormTime,still=p.still;
  const w=(a,b,c,d)=>E(t,a,b)-E(t,c,d);
  let zoom=1;
  if(t<44){
    const glance=still?0:w(23,30,32,40);
    frame(camera,p,.055*E(t,35,44)+.43*glance,
      -.26+.28*E(t,0,8)-.14*E(t,37,44)-.15*glance);
  }else{
    // Keep a local forward vector even where the rail is nearly
    // vertical. A horizontal world camera here would tumble at the lip.
    descend(camera,p,0,0,still);
    if(t>=97&&t<104){
      // Start turning before both feet are on the first deck. The
      // short walk across it is too quick for a natural half turn.
      frame(camera,p,lerp(Math.PI,.22,E(t,97,104)),lerp(-1.018,-.13,E(t,99,104)));
    }else if(t>=104&&t<129){
      course.copy(camera.quaternion);
      frame(camera,p,.22-.20*p.meter,-.13-.195*p.meter);
      camera.quaternion.slerp(course,E(t,126,129));
    }else if(t>=175&&t<203){
      const back=w(186,191,194,200),weight=w(175,179,201,203);
      // Look back in the plane of the rail so both sleeves and the
      // line of the handrail stay at the bottom of the frame.
      camera.rotateY(-weight*(.09+Math.PI*back));
      camera.rotateX((.158-.46*back)*weight);
    }else if(t>=218&&t<226&&!still){
      camera.rotateX(-.89*w(219,222,223,226));
    }else if(t>=226&&t<=245){
      camera.rotateY(-.29*w(229,232,233,237)+.38*w(236,239,240,244));
      camera.rotateX(.15*w(226,230,241,245));
    }else if(t>=261){
      course.copy(camera.quaternion);
      const south=E(t,321,333),arc=E(t,297,316),reveal=E(t,285,293);
      const fit=clamp((camera.aspect-.63)/.7,0,1);
      const centre=.48*fit+.18*(1-fit);
      // Look down the plain first, then trace the stream from its
      // emergence at the underside of the cloud to the wet bedrock.
      const fall=lerp(-.046,1.01,arc)-.10*Math.sin(arc*Math.PI);
      const trace=w(289,295,316,322);
      let h=lerp(-.53,lerp(centre,fall,trace),reveal);
      let v=lerp(-.342,lerp(-.116,.258-.53*arc-.295*Math.sin(Math.PI*arc),trace),reveal);
      // Sight New York through the gaps to the left of the waterfall.
      h=lerp(h,-.087+E(t,342,357)*.063,south);
      v=lerp(v,-.166,south);
      frame(camera,p,h,v);
      camera.quaternion.slerp(course,1-E(t,261,268));
      const sea=E(t,332,341)-E(t,351,359);
      const auto=still?1:Math.exp(Math.log(2.05)*trace+Math.log(7.4)*sea);
      const lens=glass==null?auto:lerp(glass,1,E(t,355,359));
      zoom=clamp(lens,1,Math.max(2.5,Math.min(10,6.8*camera.aspect)));
    }
  }
  p.optic=camera.zoom=zoom;
  camera.rotateY(-yaw);
  camera.rotateX(clamp(pitch,-1.5,1.5));
  camera.near=.00007;
  camera.updateProjectionMatrix();
  // Stereo bearing of the loudest part of the falling stream.
  p.pan=aim.set(-20.43,-5.208,1.219).sub(p.eye).normalize()
    .applyQuaternion(course.copy(camera.quaternion).invert()).x;
}

export function stormLabel(p,t){
  const s=p.stormTime;
  const gravity=p.gravity.toFixed(3)+' g';
  const radius=t('距中轴 ','To axis ')+Math.round(-p.eye.y*1000)+' m';
  if(s<13)return [t('风暴过后','After the storm'),t('四十八小时后 · 阿尔法','48 hours later · Alpha')];
  if(s<44)return [t('云中的长廊','A corridor of cloud'),t('云筒内径约 5 至 6 公里','Clouds · 5–6 km across')];
  if(s<102)return [s<59?t('重返直梯','Back to the ladder'):t('直梯下降','Down the ladder'),radius+'　·　'+gravity];
  if(s<125)return s<114?[t('第一环台','First terrace'),t('复核空气读数','Checking the air')]:
    [t('第一口空气','A breath of air'),t('氧气超过一半 · 湿度 80%','Oxygen over 50% · RH 80%')];
  if(s<176)return [t('沿扶手滑行','Riding the rail'),radius+'　·　'+gravity];
  if(s<182)return [t('进入云层','Into the cloud'),radius];
  if(s<225)return [t('白雾之中','Whiteout'),t('能见度约 10 米','Visibility ≈ 10 m')];
  if(s<263)return [t('听','Listen'),s<240?t('第四环台上方','Above the fourth terrace'):t('水声','Falling water')];
  if(s<277)return [t('穿出云底','Below the cloud'),radius+'　·　'+gravity];
  if(s<287)return [t('第五环台','Fifth terrace'),t('俯瞰北平原','The northern plain')];
  if(s<326)return [t('横弯的瀑布','The curving waterfall'),t('距出水处约 3.6 公里','Source ≈ 3.6 km away')];
  return [t('绿色的柱面海','A green sea'),t('远望纽约岛','New York in the distance')+(p.optic>1.1?'　·　'+p.optic.toFixed(1)+'×':'')];
}
