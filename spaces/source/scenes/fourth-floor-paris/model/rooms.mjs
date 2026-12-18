import {sleep,sleepCameras,sleepBlocks,sleepLamps} from './sleep.mjs';
import {east,eastCameras,eastBlocks,eastLamps} from './east.mjs';
import {west,westCameras,westBlocks,westLamps} from './west.mjs';
import {service,serviceCameras,serviceBlocks,serviceLamps} from './service.mjs';


const overhead=[
 ['左厅','Salon',411,378],['右厅','Music room',734,468],['厨房','Kitchen',547,562],
 ['客房','Guest',179,321],['画室','Flower studio',151,95],['写作间','Secrétaire',363,136],
 ['梳妆间','Dressing room',990,138],['主卧','Suite',984,543],
 ['西走廊','West hall',410,252],['东走廊','East hall',791,368]
];
export const coordinates={
 controlLabels:{
  '画室门':['花艺卧室门','Flower room'],
  '画室吸顶灯':['花艺卧室吸顶灯','Flower room · Ceiling'],
  '右厅双扇门':['琴厅双扇门','Music room double doors'],
  '画室 · 正窗':['花艺房 · 正窗','Flower room · Front'],
  '画室 · 侧窗':['花艺房 · 侧窗','Flower room · Side'],
  '右厅 · 茶桌':['右厅 · 冬园','Conservatory'],
  '左厅':['壁炉沙龙','Salon']
 },
 mapLabels:{4:['琴厅','Piano'],7:['冬园','Garden'],8:['书桌房','Desk'],11:['花艺房','Flowers']},
 cameras:{...westCameras,...eastCameras,...sleepCameras,...serviceCameras},
 blocks:[...westBlocks,...eastBlocks,...sleepBlocks,...serviceBlocks],
 lamps:[...westLamps,...eastLamps,...sleepLamps,...serviceLamps,
   ...overhead.map(([zh,en,x,z])=>[zh+'吸顶灯',en+' · Ceiling',x,z,2.74,.59,3.39])]
};
export function rooms(api){
 const {group,cyl}=api;
 west(api);east(api);sleep(api);service(api);
 group('HighLights');
 for(const [, ,x,z] of overhead){
  cyl('Bronze ceiling bezel',x,z,136,5.1,.72,'brass');
  cyl('Opal glass',x,z,135.25,4.76,.66,'light',4.5);
 }
}
