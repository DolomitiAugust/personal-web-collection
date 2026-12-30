// Chapter 22. Work in metres on the developed water surface. +z on
// Resolution is starboard, i.e. *decreasing* cylinder angle. Distances on
// the chart use 8 km, but a metre of travel on the water uses 8.05 km.
import {Vector3,Quaternion,MathUtils} from './vendor/three.module.min.js';
import {sampleSwell} from './swell.js?v=25';
const {clamp,lerp,smoothstep:E}=MathUtils;
const {PI,cos,sin}=Math;
export const duration=420;
export const stops={voyage:0,seaTrial:18,turnAtMark:46,wake:67,castOff:96,northAstern:145,
  waterArch:164,overhead:180,greenWater:199,nineSectors:222,berthing:266,
  moored:293,landfall:303,dykeStairs:326,axialSea:340,firstReading:358,skyline:378,beckon:409};
export const ticks=Object.values(stops).slice(1);
export const datum=3.3,radius=8050;
const departure=-4996.1,berth=-1514.36,startZ=80.32*radius/8000,endZ=-7*radius/8000;
const V=10/3,R=30*V/PI,A=12,arc=A*PI/V;
// Centre of the half-turn is R metres off the measured line. Join and
// leave the two timing marks on quarter circles, with speed continuous.
const straight=arc+330+arc/2,trialEnd=straight+2*R/V+4;
const crossing=1260,slow=60,acc=12;
const cruise=(berth-departure)/(crossing-(slow+acc)/2);
// Warp only elapsed time. Each span has a short smooth shoulder with
// unit rate at both ends. Integrate exactly for repeatable seeking.
const spans=[[18,26,arc],[26,49,150],[49,60,30],[60,83,150],
  [83,89,arc/2],[89,94,trialEnd-straight],[102,154,600],[154,244,600],
  [244,291,60],[327,358,245]];
function clock(t){
  let s=t,rate=1;
  for(const [a,b,length] of spans){
    if(t<=a)break;
    const d=b-a,extra=length-d;
    if(t>=b){s+=extra;continue;}
    const ramp=Math.min(2,d/4),k=extra/(d-ramp),u=t-a,v=b-t;
    const edge=Math.min(u,v);
    s+=k*(u<ramp?u*u/(2*ramp):v<ramp?d-ramp-v*v/(2*ramp):u-ramp/2);
    rate+=k*Math.min(1,edge/ramp);break;
  }
  return [s,rate];
}
export const realTime=t=>clock(clamp(t,0,duration))[0];
export const naturalDuration=realTime(duration);
export function realStep(t,dt){
  const s=realTime(t)+dt;
  if(s>=naturalDuration)return duration;
  if(!dt)return t;
  let lo=t,hi=duration;
  for(let i=0;i<42;i++){
    const mid=(lo+hi)/2;
    if(realTime(mid)<s)lo=mid;else hi=mid;
  }
  return (lo+hi)/2;
}
function water(x,z,yaw,speed){
  return {x:x*.001,a:datum-z/radius,yaw,speed};
}
function trial(s){
  s=clamp(s,0,trialEnd);
  const home=departure+A,mark=startZ+A;
  if(s<arc){
    const v=V*s/arc,h=s*v/(2*A);
    return water(departure+A*sin(h),mark-A*cos(h),h,v);
  }
  const m=s-arc;
  if(m<150)return water(home,mark+m*V,PI/2,V);
  if(m<180){
    const b=(m-150)*PI/30;
    return water(home+R*(1-cos(b)),mark+500+R*sin(b),PI/2-b,V);
  }
  if(m<330)return water(home+2*R,mark+500-(m-180)*V,-PI/2,V);
  if(s<straight){
    const b=(m-330)*V/A;
    return water(departure+2*R+A*cos(b),mark-A*sin(b),-PI/2-b,V);
  }
  const left=trialEnd-s;
  return water(departure+V*(left<8?left*left/16:left-4),startZ,-PI,V*Math.min(1,left/8));
}
function passage(s){
  const left=crossing-clamp(s,0,crossing);
  const u=Math.max(0,s);
  const x=left<slow?berth-cruise*left*left/(2*slow):
    departure+cruise*(u<acc?u*u/(2*acc):u-acc/2);
  // A slight course correction lines up with the middle complex. Arrive
  // square to the berth and keep the last 70 metres free of side-slip.
  const k=clamp((x-departure-20)/(berth-departure-90),0,1);
  const dz=6*(endZ-startZ)*k*(1-k)/(berth-departure-90);
  return water(x,lerp(startZ,endZ,k*k*(3-2*k)),Math.atan(dz),
    cruise*Math.min(1,u/acc,left/slow)*Math.hypot(1,dz));
}
export function chart(x,u,h){
  const a=datum+u/8000,r=(radius-h)*.001;
  return new Vector3(x*.001,r*cos(a),r*sin(a));
}
const X=new Vector3(1,0,0),Y=new Vector3(0,1,0),Z=new Vector3(0,0,1);
const axis=(v,a)=>new Quaternion().setFromAxisAngle(v,a);
function interpolate(keys,t){
  for(let i=1;i<keys.length;i++){
    const [b,y]=keys[i],[a,x]=keys[i-1];
    if(t<=b)return lerp(x,y,E(t,a,b));
  }
  return keys.at(-1)[1];
}
// A short scene change at boarding and at dawn. The rest is one continuous
// eye path, from a seated passenger to the projecting toe of the staircase.
const course=[[0,.04],[6,-.23],[12,.06],[16,.06],[22,.02],[31,.14],
  [37,-.43],[42,-.43],[48,0],[60,0],[62,.2],[69,2.87],[73,2.87],[81,0],[91,0],[95,.2]];
const elevation=[[0,-.27],[6,-.43],[12,.14],[16,.14],[21,-.49],[27,-.13],
  [36,.31],[41,.34],[47,-.04],[54,.06],[60,-.14],[69,-.16],[73,-.13],[81,.06],[92,.21]];
const bearing=[[96,-.03],[102,-.49],[107,-.08],[113,.02],[121,.07],[133,.02],
  [145,2.81],[151,2.81],[160,0],[163,0],[170,-1.57],[173,-1.57],[181,1.57],
  [188,1.57],[197,1.49],[201,1.57],[208,.17],[215,-.43],[221,-.05],
  [227,-.59],[238,.46],[244,.09],[254,0],[270,0],[278,-.22],[286,-.18],
  [291,-.22],[294,-1.19],[297,-1.19],[301,0],[307,0],[310,1.8],[314,3.14],[317,3.14],
  [323,5.1],[327,4.72],[336,4.72],[343,3.098],[348,3.098],[355,4.71],
  [368,4.71],[374,4.71],[380,6.28],[386,5.36],[403,7.23],[407,8.36],[411,7.95],[420,7.95]];
const vertical=[[96,-.14],[102,-.29],[110,-.05],[123,.14],[134,-.11],[145,-.27],[151,.145],
  [160,.06],[165,.04],[171,.39],[178,.18],[181,.55],[185,1.538],[188,1.538],
  [195,-.34],[197,-1.08],[200,-.814],[202,-.814],[208,-.07],[216,-.33],[222,.185],
  [232,.26],[241,.51],[246,.52],[253,.033],[262,.036],[272,.47],[283,.67],
  [290,1.05],[294,.34],[297,.34],[299,.48],[302,-.22],[307,-.18],[314,-.925],[317,-.87],
  [323,.14],[327,.44],[335,.45],[343,.00],[348,.005],[355,.46],[358,.35],
  [360,.07],[362,.07],[364,.32],[367,.32],[370,.38],[374,.06],[380,.14],
  [386,.11],[394,.14],[403,.09],[410,-.59],[420,-.55]];

function onFoot(t,p,seconds){
  const e=(a,b)=>E(t,a,b);
  // Lower the feet onto the bow frame, take the inset rungs, then
  // cross the two metre high pier. Keep the central tread clear.
  let u=6.44+.56*e(307,311)+.54*e(319,326);
  let x=-1513.23+.046*e(302,304)+.97*e(304,307)+11.51*e(317,327);
  let h=2.1+1.58*e(302,305);
  if(t>=327){
    const f=clamp((seconds-realTime(327))/245,0,1);
    u=7.54+133.44*(f<.02?f*f/.04:f>.98?.98-(1-f)**2/.04:f-.01)/.98+4.02*e(370,375);
    const n=clamp((u-8)/.32,0,425);
    h=3.68+clamp(.2*((u-8)/.32+.5),0,85);
    p.step=n;
    x+=6.06*e(375,381)-6.32*e(401,410);
  }
  p.stride=u-7.54;
  // The crest is 87 m above the water. The eye stays just below
  // the last lip until the instrument has cleared it.
  const stride=p.still?0:.012*sin(11*t)*(e(327,329)-e(356,358));
  const dest=chart(x,u,h+stride);
  p.eye.y-=cos(p.a)*.00084*e(299,301);
  p.eye.z-=sin(p.a)*.00084*e(299,301);
  p.eye.lerp(dest,e(300,302));
}
// Fit a water plane to the centres of the six drums in raft.js. A lifted
// starboard drum gives a negative local X roll. Dampen the response when
// the tour compresses several seconds of travel into one screen second.
function afloat(p,t,warp,still){
  if(still||t>=299)return [0,0,0];
  const c=cos(p.yaw),s=sin(p.yaw),x=p.x*1000,u=(p.a-datum)*radius;
  const span=.942,beam=.561;
  let lift=0,bow=0,port=0;
  for(let i=-1;i<=1;i++)for(const j of [-1,1]){
    const dx=i*span,dz=j*beam;
    const [h]=sampleSwell(x+c*dx-s*dz,u-s*dx-c*dz,t);
    lift+=h;bow+=i*h;port-=j*h;
  }
  const response=(1-E(t,295,299))/Math.hypot(1,p.speed*(warp-1)/6);
  return [lift*response/6,bow*response/(4*span),port*response/(6*beam)];
}
export function voyage(t,still=false){
  const [time,warp]=clock(t),test=t<96,route=test?trial:passage;
  const seconds=time-realTime(test?18:102);
  const p=route(seconds);
  const [lift,pitch,roll]=afloat(p,t,warp,still);
  p.rotation=axis(X,p.a-PI).multiply(axis(Y,-p.yaw)).multiply(axis(Z,pitch)).multiply(axis(X,roll));
  p.center=new Vector3(p.x,(radius-lift)*.001*cos(p.a),(radius-lift)*.001*sin(p.a));
  p.trail=ago=>route(seconds-ago);
  p.lean=.28*(E(t,190,197)-E(t,202,207));
  p.eye=new Vector3(.00094,.00126,(.561+p.lean)*.001).applyQuaternion(p.rotation).add(p.center);
  if(t<16)p.eye=chart(-4999.18,-80.32,1.88);
  Object.assign(p,{kind:'voyage',trial:test,t,still,warp,clock:time,seconds,stride:0,
    aboard:t>=16?1-E(t,299,300):0,step:0,optic:1,
    wave:clamp((t-413)/4,0,1),cameraLift:E(t,382,386)-E(t,400,403),
    meter:.56*E(t,358,360)+.44*E(t,362,364)-E(t,367,369),
    bearing:interpolate(test?course:bearing,t)+(t<16?0:p.yaw),
    tilt:interpolate(test?elevation:vertical,t)+roll*.21,
    fade:1-E(Math.abs(t-16),.04,1.15)+1-E(Math.abs(t-96),.04,1.65)});
  if(t>=299)onFoot(t,p,time);
  return p;
}
export function lens(t){
  if(t>=222&&t<241)return 2.75;
  if(t>=250&&t<267)return 6;
  if(t>=340&&t<350)return 9;
  if(t>=410&&t<419)return 4;
  return 1;
}
export function project(camera,p,yaw=0,pitch=0,glass){
  const {t,eye,still}=p,a=Math.atan2(eye.z,eye.y);
  camera.position.copy(eye);
  camera.up.set(0,-cos(a),-sin(a));
  camera.lookAt(eye.x+1,eye.y,eye.z);
  camera.rotateY(-p.bearing-yaw);
  camera.rotateX(clamp(p.tilt+pitch,-1.548,1.548));
  const band=(a,b,c,d)=>E(t,a,b)-E(t,c,d);
  const auto=still?1:1+1.2*band(222,225,237,241)+4*band(250,254,261,267)+
    6*band(341,343,347,350);
  const zoom=p.optic=glass??auto;
  if(camera.zoom!==zoom||camera.near!==.000046){
    camera.zoom=zoom;camera.near=.000046;camera.updateProjectionMatrix();
  }
  const dx=p.x-eye.x,side=(p.center.y-eye.y)*sin(a)-(p.center.z-eye.z)*cos(a);
  p.pan=clamp((side*cos(p.bearing+yaw)-dx*sin(p.bearing+yaw))/.0018,-1,1);
}


export function voyageLabel(p,t){
  const {t:s,seconds,optic}=p;
  const distance=Math.max(0,Math.round(berth-p.x*1000));
  const shown=distance>999?(distance/1000).toFixed(1)+' km':distance+' m';
  const speed=(p.speed*3.6).toFixed(1)+' km/h';
  const elapsed=Math.min(330,Math.max(0,Math.floor(seconds-arc)));
  const mark=String(Math.floor(elapsed/60)).padStart(2,'0')+':'+String(elapsed%60).padStart(2,'0');
  const [title,detail]=
    s<9?[t('「决心」号','Resolution'),t('六只空桶，一张金属网','Six empty drums in a wire cradle')]:
    s<16?[t('北岸窄梯','North shore steps'),t('距纽约岛中心约 5 公里','Island centre ≈ 5 km')]:
    s<26?[t('第一次试航','Sea trial'),t('露比掌舵 · 20 千瓦','Ruby at the helm · 20 kW')]:
    s<83?[s<49?t('沿北崖','Along the north cliff'):s<60?t('回转','Turning about'):t('返航','Return run'),
      t('单程 500 米','500 m each way')+' · '+mark]:
    s<96?[t('试航结束','Trial complete'),t('往返 5 分 30 秒 · 直航 12 km/h','5 min 30 s · 12 km/h on the straight')]:
    s<113?[t('天亮出航','Setting out at daybreak'),t('诺顿船长 · 前排右舷','Captain Norton · Starboard bow')]:
    s<141?[t('横渡柱面海','Across the sea'),speed+' · '+t('距码头 ','Pier ')+shown]:
    s<155?[t('回望北岸','Looking astern'),t('北崖高 50 米','North cliff · 50 m')]:
    s<164?[t('前方的岛','The island ahead'),t('已航行 10 分钟','Ten minutes out')]:
    s<181?[t('两侧的海','Rising water'),t('视线沿着海面向上','Follow the sea up the wall')]:
    s<195?[t('头顶上的海','Water overhead'),t('距对面海面约 16 公里','Opposite surface ≈ 16 km')]:
    s<205?[t('一勺绿水','A spoonful of green'),t('海里有数不清的微小生命','Countless microscopic spheres')]:
    s<219?[t('底下的六只桶','Six drums beneath us'),t('还有四把桨和两组备用电池','Four paddles · Two spare batteries')]:
    s<241?[t('三个三','Three times three'),t('三组环城，各分三部','Three rings in three sectors each')]:
    s<250?[t('正中那一组','The central ring'),t('距码头 ','Pier ')+shown]:
    s<267?[t('堤下的码头','A pier beneath the dyke'),t('距码头 ','Pier ')+shown]:
    s<291?[t('靠岸','Coming alongside'),t('距码头 ','Pier ')+shown]:
    s<299?[t('系缆','Made fast'),t('纽约岛 · 北堤','New York · North dyke')]:
    s<310?[t('第一个上岸的人','First ashore'),t('诺顿船长','Captain Norton')]:
    s<321?[t('先等一等','Wait for my signal'),t('露比留守「决心」号','Ruby stays with Resolution')]:
    s<340||s>=350&&s<358?[t('沿堤而上','The dyke stair'),Math.min(425,Math.ceil(p.step))+' / 425']:
    s<350?[t('直直地看','Along the axis'),t('从这里看，水面是平的','In this direction the sea is flat')]:
    s<370?[t('先让仪表探头','Instrument first'),t('辐射正常','Radiation normal')]:
    s<382?[t('堤顶','On the crest'),t('堤宽 10 米 · 城区在下方 20 米','10 m across · 20 m down to the city')]:
    s<404?[t('罗摩的纽约','New York on Rama'),t('环城全景','A sweep across the rings')]:
    [t('上来吧','Come on up'),t('俯望码头','Looking down at the pier')];
  return [title,detail+(optic>1.3?' · '+optic.toFixed(1)+'×':'')];
}
