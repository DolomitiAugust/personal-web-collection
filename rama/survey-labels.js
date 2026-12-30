import {impacts} from './survey.js?v=15';
const titles={
  turn:['北平原','Northern plain'],crossing:['穿越北平原','Crossing the plain'],
  detour:['向右绕行','The detour'],west:['走向直谷','The approach to the valley'],
  brink:['直谷','The valley'],secure:['系好安全绳','Tying in'],
  rappel:['沿绳下降','Rappelling'],back:['谷底','At the foot of the bank'],
  kneel:['乳白色的谷底','A milky surface'],touch:['触摸谷底','Touching the floor'],
  hammer:['敲击试验','Testing the surface'],rise:['绳索的另一端','The far end of the rope'],
  floor:['直谷深处','Inside the valley'],return:['回到坡脚','Back to the bank'],
  ascent:['攀回平原','Climbing out'],release:['解开安全绳','Untying'],
  east:['向东折返','Eastbound'],cityTurn:['前往巴黎','Towards Paris'],
  approach:['前往巴黎','Towards Paris'],ramp:['巴黎入口','Entering Paris'],
  avenue:['无门之城','A city without doors'],groove:['街心的细槽','A groove in the street'],
  branch:['沿着支槽','Following a branch'],wall:['密封的墙壁','The sealed wall'],
  withdraw:['仰望巴黎','Looking up'],paris:['巴黎','Paris']
};
const measure=m=>m>=1000?(m/1000).toFixed(2)+' km':Math.round(m)+' m';
export function surveyLabel(p,t){
  const {kind,time,h,metres,remaining}=p;
  let detail=t('已走 ','Walked ')+measure(metres);
  if(kind==='turn')detail=t('距轴 8 公里','8 km from axis')+'　·　0.56 g';
  else if(kind==='crossing'||kind==='west'||kind==='east'||kind==='approach')
    detail=t('还剩 ','Left · ')+measure(remaining);
  else if(kind==='brink'||kind==='secure')detail=t('宽 100 米　·　深 40 米','100 m across　·　40 m deep');
  else if(kind==='ascent'||kind==='rappel')detail=t('深度 ','Depth ')+measure(-h)+'　·　60°';
  else if(kind==='floor')detail=t('全长 10 公里','10 km long');
  else if(kind==='hammer')detail=time<impacts[0]?t('地质锤','Geologist’s hammer'):
    time<impacts[1]?t('第一次　·　轻敲','First strike　·　Light'):t('第二次　·　重敲','Second strike　·　Hard');
  else if(time>=91&&time<133)detail=t('平原下方 40 米','40 m below the plain');
  else if(kind==='groove'||kind==='branch')detail=t('槽宽 5 厘米','5 cm across');
  else if(time>=211&&time<275)detail=t('楼高 35 米','35 m high');
  return [t(...titles[kind]),detail];
}
