import {residenceMap} from '../../../src/residence-map.js';
import plan from '../model/plan.json';

// The drawing is in millimetres. Navigation and the labelled points below
// use metres, with the same origin and axes as the walk camera.
const rooms=[
 [11,2.5,1.95,'画室','Art'],[8,7.04,1.95,'写作间','Writing'],[12,19.78,2.24,'梳妆间','Vanity'],
 [28,16.1,4.7,'玄关','Entry'],
 [10,2.8,6.14,'客房','Guest'],[2,6.65,8.1,'左厅','Family'],[3,10.92,6.73,'餐厅','Dining'],
 [4,15.1,9.18,'右厅','Lounge'],[9,20.3,6.92,'卫浴','Bath'],
 [6,10.46,12.16,'厨房','Kitchen'],[7,15.36,11.32,'茶席','Tea'],[5,19.8,10.77,'主卧','Suite'],
 [15,8.28,10.26,'洗衣','Laundry']
];

// Wall centre lines and open-plan boundaries. Leave circulation space
// unassigned rather than jumping to a bedroom on the other side of a wall.
export function roomAt({x,z}){
 if(x<0||x>22.072||z<0||z>13.881||z>7.41+.5152*x)return null;
 if(z<3.767&&x<12.132)return x<4.85?11:x<9.295?8:null;
 if(x>17.56){
  if(z<4.474)return 12;
  if(z>=7.974)return 5;
  if(x>19.09&&z>6.17)return 9;
  return null;
 }
 if(x<4.89&&(x<3.661||z>5.174))return x<1.8&&z>5.424?null:10;
 // The recess north of the entry bench stops at the return wall.
 if(x>=12.132&&z>=(x>=14.782?3.48:4.086)&&z<6.078)return 28;
 if(z<5)return null;
 if(x<9.35)return z>10.23?15:2;
 if(z<6.08)return null;
 if(x<12.323)return z<9.793?3:6;
 return z<10.42?4:7;
}

export function makeMap(options){
 return residenceMap(options,plan,rooms,roomAt);
}
