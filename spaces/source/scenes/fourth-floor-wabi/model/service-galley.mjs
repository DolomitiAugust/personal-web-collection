import {fridge} from '../../fourth-floor-milano/model/fridge.mjs';
import {appliances} from '../../fourth-floor-milano/model/appliances.mjs';
import {sinkDetail} from '../../fourth-floor-milano/model/sinkdetail.mjs';
import {hearth,linenPress} from './service-objects.mjs';

function sinkDeck(f,w,d,x,z,W,D){
 const h=43.7;
 const top=(a,b,c,e)=>f.b('Honed stone deck',a,b,h-.89,c,e,1.78,'celadon',.06);
 top((x-W/2-w/2)/2,0,w/2+x-W/2,d);
 top((x+W/2+w/2)/2,0,w/2-x-W/2,d);
 for(const s of [-1,1]){
   top(x,(z+s*(D+d)/2)/2,W,(d-D)/2-z*s);
   f.b('Inset steel side',x+s*(W/2-.16),z,39.4,.32,D,8.6,'steel',.12);
   f.b('Inset steel end',x,z+s*(D/2-.16),39.4,W,.32,8.6,'steel',.12);
   f.b('Sink rim',x+s*W/2,z,43.78,.84,D+.8,.16,'steel',.07);
   f.b('Sink lip',x,z+s*D/2,43.78,W,.84,.16,'steel',.07);
 }
 f.b('Draining slope',x,z,35.22,W,D,.42,'steel',.15);
 f.c('Drain',x,z,35.46,1.39,.17,'ink');
 f.c('Stopper',x,z,35.63,1.21,.17,'steel');
 const b=z-D/2-1.92;
 f.c('Tap neck',x,b,44,1.08,.61,'brass');
 f.tube('Brass tap',[[x,b,44],[x,b,53],[x,b+.8,58],[x,b+4.4,59.5],[x,b+8,57.8],[x,b+8,54.6]],.44,'brass');
 f.c('Aerator',x,b+8,54.39,.54,.64,'oxide');
 f.r('Mixer control',x,b,49,x+2.74,b,49,.54,'brass');
 f.r('Paddle',x+2.74,b,49,x+2.74,b+3.2,49,.26,'woodDark');
}

function cabinet(f,x,w,d){
 f.b('Shadow foot',x,0,2.55,w-3,d-4,5.1,'sumi');
 f.b('Panel backing',x,-.91,19.8,w,d-1.9,29.4,'woodDark');
 f.b('Rear strip',x,-d*.5+.52,38.2,w,1,7.62,'woodPanel');
 for(const sign of [-1,1]){
   const u=x+sign*w/4;
   f.b('Sliding front',u,d*.5-.73,23.43,w/2-.18,1.17,36.43,'woodPanel',.13);
   for(const h of [7,39.96])f.b('Sliding rail',u,d*.5-.11,h,w/2-.19,.33,2.79,'woodTop',.04);
   const grip=u+sign*(w/4-3.4),face=d*.5-.145;
   f.b('Oxidised iron inset',grip,face+.07,30,1.67,.17,6.6,'sumi',.07);
   for(const end of [-1,1]){
    f.b('Cedar pocket cheek',grip+end*.91,face+.24,30,.24,.55,6.88,'woodTop',.08);
    f.b('Dovetailed return',grip,face+.24,30+end*3.36,1.82,.55,.24,'woodTop',.08);
    f.r('Cup pin',grip,face+.11,30+end*2.92,grip,face+.20,30+end*2.92,.12,'brass');
   }
   f.b('Finger ledge',grip+sign*.64,face+.46,30,.32,.14,6.45,'woodDark',.065);
 }
}
function jar(f,x,z,h,s,m){
 f.turn('Glazed grain jar',x,z,h,[[0,0],[2.1*s,0],[2.5*s,1],[2.5*s,6*s],[2*s,6.5*s],[2*s,7*s],[0,7*s]],m);
 f.c('Cedar stopper',x,z,h+7.37*s,s*2.17,.74*s,'woodTop');
 f.c('Knob',x,z,h+8*s,.68*s,.55*s,'woodDark');
}

export function kitchen(api,frame,diagonal){
 const {group,box}=api;
 group('Kitchen');
 const heat=frame(504.2,559.5,-Math.PI/2);
 cabinet(heat,0,66,27.64);
 heat.b('Pale cooktop run',0,0,42.82,66,28.84,1.76,'celadon',.22);
 heat.b('Gable end',32.74,-.65,23.57,.84,26.25,36.62,'woodPanel',.08);
 heat.b('Clay wall lining',0,-14.06,71,66,.64,54.6,'earth');
 for(let i=0;i<11;i++)for(let j=0;j<3;j++){
   heat.b('Vertical fired tile',(i-5)*5.99,-13.46,50.63+13.82*j,5.87,.56,13.68,(j+2*i)%5?'celadon':'trim',.12);
 }
 heat.b('Radiant glass',-1.5,0,43.95,30,22.2,.49,'sumi',.22);
 for(const u of [-8.6,5.5]){
   heat.c('Burner ring',u,0,44.22,5.91,.05,'steel');
   heat.c('Induction zone',u,0,44.25,5.81,.04,'sumi');
 }
 for(let j=0;j<4;j++)heat.b('Burner mark',j*1.87,8.78,44.24,.86,.13,.06,'white');
 heat.turn('Earthen donabe',-8.6,0,44.27,[[0,0],[4,0],[5.2,1],[6.2,3.7],[6.6,4.6],[6.56,5.13],[5.7,5.17],[0,5.2]],'clay');
 heat.turn('Dark glazed lid',-8.6,0,49.47,[[0,0],[5.8,0],[5.86,.37],[4.19,1.59],[1.17,2.01],[1,2.6],[1.49,2.71],[1.58,3.22],[0,3.42]],'sumi');
 for(const s of [-1,1])heat.e('Pot ear',-8.6+s*6.11,0,48.54,3.57,4.12,1.17,'clay');
 heat.b('Extraction plaster bulkhead',0,-4.8,109.15,66,18.8,44.16,'plaster',.62);
 heat.b('Inset extractor',-1.5,-2.8,86.48,35.6,22.27,1.41,'sumi',.18);
 for(let i=0;i<13;i++)heat.b('Filter reed',-1.5,-12.6+i*.99,85.74,29,.27,.13,'aluminium');
 heat.b('Cooktop lamp',-1.5,3,85.69,28,1.27,.28,'light',.11);
 for(const u of [-25.36,23.63]){
   heat.b('Salt ledge',u,-9.14,65.27,14.4,8.54,1.28,'woodDark',.17);
   for(const s of [-1,1])jar(heat,u+s*3.14,-9,65.91,s>0?1:.87,s>0?'cream':'olive');
 }
 heat.b('End grain board',22.31,1,44.36,17.1,17.8,1.32,'woodTop',.58);
 heat.turn('Rice bowl',19.7,-2.1,45.02,[[0,0],[2,0],[2.1,.65],[3.52,1.36],[4.38,3.87],[4.16,4.1],[3.26,1.71],[1.79,.86],[0,.72]],'ceramic');
 for(let i=0;i<2;i++)heat.r('Chopstick',16,6+i*.53,45.21,28,5.4+i*.53,45.21,.14,'woodDark');
 jar(heat,-25,-6,43.72,1.36,'cream');
 hearth(api,heat);

 const sink=frame(551,626,diagonal+Math.PI);
 // Follow the actual mitre at the oblique window wall.
 const corner=[[489.78,592.5],[518.62,592.5],sink.p(44.6,14.4,0),sink.p(44.6,-14.4,0),[489.78,610.32]]
   .map(([x,z])=>[(x-24)*1000/api.P,(z-23.5)*1000/api.P]);
 api.prism('Corner plinth',corner,0,41.92/api.P,'woodPanel');
 api.prism('Mitred stone return',corner,41.92/api.P,43.7/api.P,'celadon');
 cabinet(sink,14.85,58.15,28.23);
 sinkDeck(sink,89.2,28.8,4,0,30,17.35);
 sinkDetail(api,sink);
 fridge(api);
 const oven=frame(589,575.75,Math.PI/2);
 appliances(api,sink,oven);
 for(const s of [-1,1]){
   oven.b('Baking station side',s*16.47,-.52,21,3.36,30,41.93,'woodPanel',.15);
   oven.b('Oven edge',-1+13.65*s,14.64,21.19,1.41,1.65,22.25,'steel');
   oven.r('Oven dial',-1+9*s,14.98,36.5,-1+9*s,16.82,36.5,1.21,'steel');
 }
 oven.b('Oven feet',0,-1,2.6,30,27.87,5.18,'sumi');
 oven.b('Oven front',-1,14.66,36.5,28.88,1.79,7.51,'oxide');
 oven.b('Oven bottom',-1,14.49,7.91,28.88,1.58,3.92,'oxide');
 oven.r('Oven handle',-12,17.43,33,10,17.43,33,.54,'woodDark');
 oven.b('Preparation counter',0,0,42.74,36.5,31.63,1.92,'woodTop',.22);
 oven.b('Hutch lining',0,-14.54,74.66,36.32,2.3,61.87,'woodPanel',.16);
 for(const s of [-1,1])oven.b('Cupboard stanchion',s*17.55,-8.4,74.7,1.3,13.04,61.89,'woodTop',.09);
 for(const h of [75.8,91.1,105])oven.b('Pottery shelf',0,-8.46,h,35.1,13.24,1.25,'woodTop',.11);
 oven.b('Hutch downlight',0,-6.12,75.09,30,1,.21,'light');
 for(let i=0;i<4;i++)jar(oven,-12+i*8,-8,76.43,.89+i*.075,['cream','clay','sumi','olive'][i]);
 for(let j=0;j<3;j++)for(let i=0;i<2;i++)oven.turn('Stacked crockery',-10+j*10,-8,91.73+i*1.22,[[0,0],[1.8,0],[2,.72],[4.4,2.26],[4.28,2.51],[1.88,1.11],[0,.8]],'ceramic');
}

export function utility(api,frame){
 const f=frame(463,562,Math.PI/2);
 api.group('Laundry');
 const wash=frame(457.6,562,Math.PI/2);
 cabinet(wash,-15.6,21.8,18.66);
 wash.b('Sink gable',-26.11,-.73,23.55,.76,17.01,36.7,'woodPanel',.06);
 sinkDeck(wash,53,18.7,-15,-1.4,15.98,10.5);
 f.b('Washer shelf return',6.85,-9.15,42.81,39.3,10.4,1.78,'celadon',.1);
 f.b('Washer',11,0,21.1,29.6,27.2,41.52,'enamel',.77);
 f.b('Console',11,13.71,37.22,29,.56,7.87,'ceramic',.21);
 f.r('Drum rim',11,13.62,18.39,11,15.1,18.39,11.9,'steel');
 f.r('Drum seal',11,15.1,18.39,11,15.48,18.39,10.91,'sumi');
 f.e('Washer glass',11,15.26,18.39,18.2,3.04,18.2,'smoke');
 f.b('Washer controls',18.1,14.03,37.7,10,.44,4.49,'smoke',.13);
 for(let i=0;i<6;i++)f.b('Mode indicator',14.95+1.18*i,14.28,37.8,.67,.07,.29,i===2?'readout':'steel');
 f.r('Dial',8.19,14.1,37.21,8.19,15.18,37.21,2.46,'aluminium');
 f.b('Detergent dispenser',1.62,14,37.3,8.42,.74,5.44,'white',.18);
 f.b('Finger pull',1.62,14.45,35.69,6.61,.23,.61,'oxide');
 for(const s of [-1,1])f.c('Drying rail support',s*23,10,117.4,.32,37.81,'brass');
 f.r('Clothes rail',-25,10,98.46,25,10,98.46,.48,'woodDark');
 for(const h of [82,101])f.b('Laundry shelf',6,-7.28,h,39,11.82,1.3,'woodTop',.15);
 f.b('Laundry back',6,-13.64,80,39,.85,72,'earth');
 f.b('Laundry task lamp',6,-2.41,81.21,35,.76,.3,'light');
 for(let j=0;j<3;j++){
   jar(f,-8+j*7.1,-7,82.65,1.11,j===1?'clay':'cream');
   f.b('Hand linen',11,1,44.98+j*2.56,16-j*.43,10.26,2.56,j===2?'sage':'linen',1.12);
 }
 linenPress(api,f,wash);
}
