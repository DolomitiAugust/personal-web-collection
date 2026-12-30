// Chapter 23 · on foot from the moored raft to the far side of the island.
// u is the chart arc in metres (positive to the left when heading south).
// v is the axial coordinate in metres. h is measured above sea level.
import {Vector3,MathUtils} from './vendor/three.module.min.js';
import {chart,datum} from './voyage.js?v=25';

const {PI,cos,sin,hypot,abs,min,max}=Math,{clamp,smoothstep:E,lerp}=MathUtils;
const V=(...a)=>new Vector3(...a);
export const duration=612;
const chapters={newYork:0,downDyke:21,apron:79,noDoor:107,factory:128,
  spokes:158,lightBearing:184,recordStreet:232,quietStreet:278,earToGround:290,
  earToWall:309,ownPulse:318,farSide:347,southSteps:419,blackCliff:478,
  seaBeyond:492,blueRamp:508,airfield:551,sealedVault:581,emptyHand:593};
// Inspection links use the existing camera and play button. Opening
// one pauses on the material without adding stops to the tour ruler.
export const closeViews={wallDetail:120,underPipes:173,streetLevel:299,wallLevel:322};
export const stops={...chapters,...closeViews};
export const ticks=Object.values(chapters).slice(1);

// Symmetric ease with a long constant-speed middle. Pauses are in
// narrative seconds, including when the viewer chooses real time.
function travel(t,a,b,ramp=2){
  if(t<=a)return 0;
  if(t>=b)return 1;
  const r=min((b-a)/2,ramp),s=t-a,l=b-t;
  return (s<r?s*s/(2*r):l<r?b-a-r-l*l/(2*r):s-r*.5)/(b-a-r);
}
function key(t,pairs){
  for(let i=1;i<pairs.length;i+=2){
    if(t<=pairs[i-1]){
      if(i===1)return pairs[i];
      return lerp(pairs[i-2],pairs[i],E(t,pairs[i-3],pairs[i-1]));
    }
  }
  return pairs.at(-1);
}

// Meet the centres of the actual straight facets of two curved factory
// shells, accounting for the small sagitta of the city mesh. The base
// of the outer bank has 20 spans, the inner bank 16.
const bay=PI/6-.038-.012;
const first=.038+2.5*bay/20,outer=1062*cos(bay/40);
const angle=PI/2+.016+7.5*(bay-.004-.027)/16;
const inner=861*cos((bay-.004-.027)/32);
const road=892,wallEnd=1014.5;
const ring=(r,a)=>[r*sin(a),-r*cos(a)];
function plan(t){
  const go=(a,b,from,to,r)=>lerp(from,to,travel(t,a,b,r));
  let u,v,heading=0;
  if(t<24){
    u=go(7,23,145,0);
    v=go(0,5,-1500.964,-1495.5);
    heading=PI/2*(1-E(t,20,24));
  }else if(t<103){
    u=go(86,103,0,(outer+7)*sin(first));
    v=t<79?go(24,79,-1495.5,-1410):go(79,103,-1410,-(outer+7)*cos(first));
    heading=-.42*E(t,86,99);
  }else if(t<145){
    const back=travel(t,131,144);
    const radial=outer+7-6.49*(travel(t,104,114)-travel(t,127,131));
    [u,v]=ring(radial,first);
    u*=1-back;v=lerp(v,-1088,back);
    heading=key(t,[103,-.42,107,first,127,first,131,1.72,141,1.72,145,0]);
  }else if(t<161){
    u=0;v=go(145,161,-1088,-road);
    heading=-PI/2*E(t,157,161);
  }else if(t<399){
    const theta=t<205?go(161,187,0,PI/6):t<251?go(205,232,PI/6,PI/3):
      t<345?go(251,281,PI/3,angle):go(345,398,angle,PI);
    const r=road-(road-inner-.13)*(travel(t,306,316)-travel(t,332,344));
    [u,v]=ring(r,theta);
    heading=theta-PI/2-PI/2*E(t,394,399);
  }else if(t<505){
    u=0;v=t<419?go(399,419,road,1410):go(419,476,1410,1498.14);
    heading=PI*E(t,499,505);
  }else if(t<546){
    u=go(505,510,0,5.4);
    v=t<532?go(510,532,1498.14,1409):go(532,546,1409,1118);
    heading=PI-.5*PI*E(t,543,546);
    heading=-heading;
  }else{
    u=t<584?go(546,584,5.4,1005):go(584,592,1005,wallEnd-.89)-2*travel(t,602,606);
    v=go(546,571,1118,1080);
    heading=-PI/2;
  }
  return {u,v,heading};
}
// The inner approach has four flights of 25 risers. The identical blue
// strips between them descend continuously. Match the apron bevel too.
function footing(u,v){
  const s=1500-abs(v);
  if(s<10.12)return {h:87};
  if(s>87.72){
    const h=abs(u)>8.1?67:67+.045*(1-E(s,357,358));
    return {h};
  }
  const f=clamp(Math.floor((s-9.42)/19),0,3),d=s-10.92-19*f;
  const drop=.19955,rise=v<0?-drop:drop;
  const h=87-drop*(f*25+clamp(d/.64,0,25));
  const stair=abs(u)<2.7&&d>=-.8&&d<16.8?
    {u:v<0?d:16-d,run:.64,count:25,rise}:null;
  return {h,stair};
}

// Preserve the original 612 s shot coordinates for the timeline and
// fast-forward. In Auto, let close surfaces move slowly across the eye.
// Clocks share a path and stop at the same points, including mid-stride.
function speedLimit(t,u,v){
  if(t<24)return 4.4;                  // crest, 10 m across
  if(t>=510&&t<=532)return 2.15;      // sloping blue strip
  const r=hypot(u,v);
  const gap=min(abs(r-outer),abs(r-921),abs(r-inner),t>=546?wallEnd-u:Infinity);
  return 1.65+4.35*E(gap,2,32)+3*E(gap,42,110);
}
const hz=20,table=new Float64Array(duration*hz+1),dist=table.slice(),phase=table.slice();
const auto=table.slice(),autoPhase=table.slice();
{
  // Limit acceleration in both directions so that we brake *before*
  // approaching a wall. Each sample represents the middle of a step.
  const speed2=table.slice(),accel=1.18;
  let prior=plan(0);
  for(let i=1;i<table.length;i++){
    const p=plan(i/hz),{u,v}=p,stairs=abs(v)>1412&&abs(v)<1490;
    const step=hypot(v-prior.v,(u-prior.u)*(8050-footing(u,v).h)/8000);
    dist[i]=dist[i-1]+step;
    phase[i]=phase[i-1]+min(step,(stairs?1.65:1.5)/hz);
    table[i]=table[i-1]+max(1/hz,step/(stairs?1.07:1.55));
    speed2[i]=min(step*hz,speedLimit(i/hz,u,v))**2;
    prior=p;
  }
  for(let i=2;i<table.length;i++)
    speed2[i]=min(speed2[i],speed2[i-1]+accel*(dist[i]-dist[i-2]));
  for(let i=table.length-2;i>0;i--)
    speed2[i]=min(speed2[i],speed2[i+1]+accel*(dist[i+1]-dist[i-1]));
  for(let i=1;i<table.length;i++){
    const step=dist[i]-dist[i-1];
    const dt=step?max(1/hz,step/Math.sqrt(speed2[i])):1/hz;
    auto[i]=auto[i-1]+dt;
    // Anchor the gait to the stair treads. Elsewhere cap only the
    // cadence, using elapsed seconds rather than compressed shot time.
    const stairs=i>=24*hz&&i<=79*hz||i>=419*hz&&i<=476*hz;
    autoPhase[i]=autoPhase[i-1]+min(step,(stairs?1.65:1.5)*dt);
  }
}
function read(values,t){
  const s=clamp(t,0,duration)*hz,i=min(Math.floor(s),values.length-2);
  return lerp(values[i],values[i+1],s-i);
}
export const naturalDuration=table.at(-1),autoDuration=auto.at(-1),length=dist.at(-1);
export const realTime=t=>read(table,t);
export const autoTime=t=>read(auto,t);
export const autoRate=t=>{
  t=clamp(t,0,duration);
  const a=max(0,t-1/hz),b=min(duration,t+1/hz);
  return min(1,(b-a)/(autoTime(b)-autoTime(a)));
};
export const realStep=(t,dt)=>advance(table,t,dt);
export const autoStep=(t,dt)=>advance(auto,t,dt);
function advance(clock,t,dt){
  const s=read(clock,t)+dt;
  if(s>=clock.at(-1))return duration;
  if(s<=0)return 0;
  let lo=0,hi=clock.length-1;
  while(hi>lo+1){
    const i=(hi+lo)>>1;
    if(clock[i]<s)lo=i;else hi=i;
  }
  return (lo+(s-clock[lo])/(clock[hi]-clock[lo]))/hz;
}

// The companions generally lead by a few metres. At the wall or by a
// drop they stop to the side, leaving clear space to lean and stand up.
function companions(p){
  const {t,u,v,heading,still,stride}=p;
  const band=(a,b,c,d)=>E(t,a,b)-E(t,c,d);
  const wait=band(99,103,127,131),silence=band(278,281,341,345),
    end=E(t,578,584),atSea=band(470,475,506,510);
  const face=band(0,2,5,8)+band(109,113,124,128)+band(285,288,335,339)+E(t,588,591);
  const advance=1-max(wait,silence,end,atSea);
  return [0,1].map(i=>{
    const side=i?1.03:-1.03,lead=i?5.65:3.32;
    const route=t<7?PI/2:heading;
    let U=u-lead*sin(route)-side*cos(route),W=v+lead*cos(route)-side*sin(route);
    W=lerp(-1495.5-side,W,E(t,5,7));
    U=lerp(U,(outer+7)*sin(first)+(i?3.4:-3.4),wait);
    W=lerp(W,-(outer+7)*cos(first)-(i?4.6:1.4),wait);
    const [a,b]=ring(road+2*i,angle+(i?.007:.004));
    U=lerp(U,a,silence);W=lerp(W,b,silence);
    U=lerp(U,i?5.7:3.4,atSea);W=lerp(W,1495.6,atSea);
    U=lerp(U,1004.2+i*1.8,end);W=lerp(W,1077-i*2.2,end);
    const {h,stair}=footing(U,W);
    const facing=Math.atan2(U-u,v-W);
    const back=band(0,2,4,7);
    const yaw=route+(wait||end?Math.atan2(sin(facing-route),cos(facing-route))*face:
      (PI-.09)*((i?1:-1)*back+band(285,288,335,339)));
    const tilt=.79*band(188+i,192+i,198,201)-.46*band(289,296,302,307);
    // Each 19 m flight and landing takes 15 full strides. Make up
    // the 20 cm difference on the flat landing, keeping the planted
    // foot at the centre of every tread on all four runs. Blend any
    // phase offset on the approach, outside the treads.
    const north=t<200,enter=north?24:419,leave=north?79:469;
    const line=band(enter-4,enter-1,leave,leave+2);
    let travelled=stride+lead;
    if(line){
      const tm=clamp(t,enter,leave);
      const x=plan(tm).v-(north?-1489.08:1416.08)+lead;
      const correction=.2*(E(x,16.6,18.4)+E(x,35.6,37.4)+E(x,54.6,56.4));
      const delta=x+correction-(read(strides(p.real,p.fast),tm)+lead);
      travelled+=line*(delta-1.28*Math.round(delta/1.28));
    }
    const ramp=t>=510&&t<532?x=>footing(U,W-x).h-h:null;
    return {foot:chart(W,U,h),yaw,look:(i?-.19:.16)+.25*sin(t*.27+i),tilt,stair,ramp,
      stride:travelled,lock:line,gait:p.gait*advance*E(t,7,8),still};
  });
}

const look=[0,1.666815,4,.15,7,1.60,18,1.53,24,0,35,-.08,47,.12,59,-.13,75,0,
  87,-.23,96,-.69,104,-.14,111,first,126,first,131,1.76,140,1.72,145,0,
  152,.07,157,-.23,161,-1.57,182,-1.09,187,-1.047,193,.522,200,.522,205,-1.047,
  228,-.53,232,-.92,238,-.48,245,.96,250,.64,254,-.5,279,.22,290,.22,306,.22,
  310,1.64,313,1.64,318,angle-PI/2,330,angle-PI/2,337,1.49,345,angle-PI/2,
  353,.42,363,.67,386,1.39,394,1.55,399,0,402,.08,403.6,-.47,406,.02,408,.19,418,.02,436,-.11,448,.086,
  469,0,478,0,484,-.12,490,.17,495,1.34,498,1.41,505,PI,510,PI,531,PI,
  541,PI+.12,546,4.67,551,3.94,557,4.79,570,4.94,580,4.70,592,4.71,601,4.71,608,2.16,612,1.99];
const pitch=[0,-.55,4,-.11,8,-.19,16,.30,22,-.21,27,-.47,38,-.26,46,.1,57,-.34,70,-.20,
  78,.19,86,.07,95,.50,105,.69,112,-.11,116,-.16,126,-.16,129,.64,135,.45,145,.19,
  155,.43,163,.08,168,.22,173,1.15,176,.43,180,.16,185,.08,190,.94,195,.855,200,.9,205,.06,220,.33,232,.07,
  242,.18,249,.19,260,.76,270,.47,278,.085,285,.065,290,-.24,294,-.59,296,-.16,303,-.16,
  307,-.21,310,.09,314,.125,318,-.03,330,-.03,334,.06,339,.8,345,.15,360,.33,366,.72,371,.19,380,.12,
  389,.52,399,.06,402,.17,403.6,.91,406,.17,418,.15,427,.34,452,.17,470,.33,477,-.054,481,.031,490,.03,
  495,.34,498,.47,506,-.03,514,-.32,528,-.21,540,.05,546,.14,551,.68,557,.13,569,.12,581,.54,
  589,.11,593,-.16,601,-.16,605,.43,609,-.15,612,-.09];

// Look up along real roof edges as their apparent elevations increase.
// The shell profiles in settlements.js share the 500 m central tower's
// vertical scale. Keep a little of the wall in front of us, even at its foot.
const outerLip=ring(1042,first),innerLip=ring(848,angle);
function gaze(t,u,v){
  let bearing=key(t,look),tilt=key(t,pitch);
  function follow([x,y],height,weight){
    const dx=(x-u)*(8050-67)/8000,dy=y-v;
    const azimuth=Math.atan2(-dx,dy);
    bearing+=weight*Math.atan2(sin(azimuth-bearing),cos(azimuth-bearing));
    tilt=lerp(tilt,min(1.25,Math.atan2(height-1.68,hypot(dx,dy))),weight);
  }
  if(t>89&&t<111)follow(outerLip,140*500/746,E(t,89,97)-E(t,104,111));
  if(t>334&&t<345)follow(innerLip,195*500/746,E(t,334,338)-E(t,340,345));
  if(t>573&&t<589)follow([wallEnd,1080],64,E(t,573,581)-E(t,584,589));
  return {bearing,tilt};
}
const strides=(real,fast)=>real?dist:fast?phase:autoPhase;
export function walk(t,still=false,real=false,fast=false){
  t=clamp(t,0,duration);
  const p=plan(t),{v,u}=p,{h,stair}=footing(u,v);
  const band=(a,b,c,d)=>E(t,a,b)-E(t,c,d);
  const speed=(read(dist,t+.05)-read(dist,t-.05))*10;
  const rate=real||fast?1:autoRate(t);
  const warp=real?1:max(1,(realTime(t+.05)-realTime(t-.05))*10*rate);
  const stride=read(strides(real,fast),t),gait=E(speed*rate,.015,.85);
  const up=V(0,-cos(datum+u/8000),-sin(datum+u/8000));
  const floor=band(290,296,303,308),brace=band(315,318,330,333);
  const touch=band(115,118,123,126),release=band(593,596,598,601);
  const sway=still||stair?0:.007*gait*(1-E(warp,1.1,2.9))*sin(stride*PI/.69);
  const eye=chart(v,u,h+1.68-1.545*floor+sway);
  const {bearing,tilt}=gaze(t,u,v);
  const arm=brace>0?angle:release>0?-PI/2:first;
  const toward=V(cos(arm),sin(arm)*sin(datum+u/8000),-sin(arm)*cos(datum+u/8000));
  const normal=floor>0?up.clone():toward.negate();
  const gap=brace>0?hypot(u,v)-inner:floor>0?1.68-floor*1.545:release>0?wallEnd-u:hypot(u,v)-outer;
  const contact=eye.clone().addScaledVector(normal,-gap*.001);
  Object.assign(p,{kind:'city',t,still,real,fast,warp,stride,gait,stair,h,eye,up,tilt,bearing,
    touch,brace,release,floor,normal,contact,gap,optic:1,metres:read(dist,t),
    cameraLift:band(232,235,248,251),listening:band(317,319,329,331),
    level:band(295,296,303,304),silent:t>=296&&t<303,
    pulse:0,pan:0});
  p.companions=companions(p);
  return p;
}

export function lens(t){return t>=478&&t<492?5:1;}
export function project(camera,p,yaw=0,elevation=0,glass){
  camera.position.copy(p.eye);
  camera.up.copy(p.up);
  camera.lookAt(p.eye.x+1,p.eye.y,p.eye.z);
  camera.rotateY(-p.bearing-yaw);
  camera.rotateX(clamp(p.tilt+elevation,-1.538,1.538));
  if(!p.still)camera.rotateZ(-p.floor*.84-p.brace*.074);
  p.pan=cos(yaw);
  const zoom=p.optic=glass??(p.still?1:1+3.6*(E(p.t,479,482)-E(p.t,488,492)));
  if(camera.zoom!==zoom||camera.near!==.000027){
    camera.zoom=zoom;camera.near=.000027;camera.updateProjectionMatrix();
  }
}

// Expand a crouch to the normal upright footprint before handing over.
// The same contact normal points from the sealed wall into the street.
export function stand(camera,p){
  if(p.floor)camera.position.addScaledVector(p.up,.001545*p.floor);
  if(p.brace&&p.gap<.54)camera.position.addScaledVector(p.normal,(.54-p.gap)*.001);
}


export function cityLabel(p,t){
  const at=p.t;
  const lines=at<7?['罗摩的纽约','New York, Rama','露比留下看船','Ruby stays with the raft']:
    at<21?['北堤','North dyke','堤顶宽 10 米','10 m across']:
    at<79?['沿阶入城','Into the city','下降 20 米','20 m down']:
    at<107?['第一道环墙','Outer ring','楼梯和升降梯在哪儿？','Where are the stairs and lifts?']:
    at<128?['摸索墙面','Tracing the wall','连一扇门也没有','No sign of a door']:
    at<140?['整座岛是一部机器？','A machine the size of an island?','原料会是海水吗？','Could seawater feed it?']:
    at<158?['拉维的猜想','Ravi’s guess','这里造的是罗摩人？','Could it make Ramans?']:
    at<184?['同心环道','Concentric streets','直路像车轮的辐条','Short streets like spokes']:
    at<205?['抬头辨向','Look up','光带指向南北','The light runs north to south']:
    at<232?['弯道','Around the bend','下一个路口停一下','Stop at the next junction']:
    at<251?['记录路口','Survey the junction','拍下四周的街道','Record the surrounding streets']:
    at<278?['迷宫深处','Into the maze','已走 '+(p.metres/1000).toFixed(2)+' 公里',(p.metres/1000).toFixed(2)+' km on foot']:
    at<290?['停下脚步','Stand still','城里没有一点机器声','No machinery can be heard']:
    at<309?['贴地听','Ear to the ground',at<303?'……':'一片寂静',at<303?'…':'Silence']:
    at<325?['靠近墙面','At the wall','用右耳贴着听','Listen with your right ear']:
    at<347?['再听一会儿','Listen again','是自己的脉搏','Your own pulse']:
    at<399?['沉睡的城市','The sleeping city','什么会唤醒它？','What could wake it?']:
    at<419?['城的另一侧','The far side','前方是南堤','The south dyke ahead']:
    at<478?['登上南堤','Up the south dyke','一百级台阶','100 steps']:
    at<492?['南岸黑崖','The black cliff','高 500 米 · 不见梯道','500 m high · No stairs in sight']:
    at<508?['柱面海','The cylindrical sea','会有海底通道吗？','A passage under the sea?']:
    at<546?['蓝色坡道','The blue ramp','折回城内','Back into the city']:
    at<581?['空旷的广场','An open expanse','这里能停下飞行器吗？','Room to land an aircraft?']:
    at<593?['封闭的穹库','Sealed vault','没有窗，也没有缝隙','No windows or seams']:
    at<602?['收回手','Draw back','我们毕竟是客人','We are guests here']:
    ['空手而归','Empty-handed','回去找露比','Back to Ruby'];
  return [t(lines[0],lines[1]),t(lines[2],lines[3])];
}
