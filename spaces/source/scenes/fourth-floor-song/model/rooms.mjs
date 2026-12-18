import {sleep,sleepCameras,sleepBlocks,sleepLamps} from './sleep.mjs';
import {east,eastCameras,eastBlocks,eastLamps} from './east.mjs';
import {west,westCameras,westBlocks,westLamps} from './west.mjs';
import {service,serviceCameras,serviceBlocks,serviceLamps} from './service.mjs';


const overhead=[
 ['左厅','Family',411,378],['右厅','Study',734,468],['厨房','Kitchen',547,562],
 ['客房','Guest',179,321],['画室','Art room',151,95],['写作间','Writing room',363,136],
 ['梳妆间','Dressing room',990,138],['主卧','Suite',984,543],
 ['西走廊','West hall',410,252],['东走廊','East hall',791,368]
];
export const coordinates={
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
