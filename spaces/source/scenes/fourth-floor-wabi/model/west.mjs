import {tailor} from './seating.mjs';
import {loungeTextiles} from './household.mjs';
import {workshop} from './woodwork.mjs';
import {greenery} from '../../fourth-floor-milano/model/botanical.mjs';

export const westBlocks=[
 [302.4,505.6,46.7,4.12,Math.atan2(87.3,171.2)],
 [365,327,112,41,.31],[346,390,62,30,.31],[402,450,38,38,2.48],
 [275,351,18,89],[467,423,18,104],[287,395,16,16],[296,476,18,18],
 [545,407,41,87.4],[517.5,407,19.5,80],[542,319,98,21],
 ...[-1,0,1].map(i=>[576,407+i*29,24,24,Math.PI/2]),
 [862.7,258,24.4,100],[795,301.6,74,23.8]
];
export const westCameras={
 living:[[372,504,1.5],[344,351,0.94],19],
 evening:[[337,491,1.49],[337,343,0.95],18.9],
 detail:[[379,434,1.16],[346,388,.39],36],
 lamp:[[426,288,1.38],[306,439,1.07],24],
 dining:[[687,342,1.52],[540,407,1],19],
 credenza:[[598,361,1.39],[528,321,1.05],24],
 entry:[[762,192,1.5],[809,287,1.09],17.5]
};
export const westLamps=[
 ['左厅纸灯','Family · Pendant',347,393,1.89,.48,2.64],
 ['矮脚行灯','Family · Floor lantern',287,395,.43,.17,1.19],
 ['餐桌纸灯','Dining · Pendant',545,407,1.79,.58,2.38],
 ['玄关脚灯','Entry · Low light',784,292,.26,.076,1.4]
];
export function west(api){
 const sew=tailor(api,'wabi');
 const {THREE:T,group,rod,box,mesh,P,ball}=api;
 const {frame,slab,lantern,vessel,spray}=workshop(api);
 const pi=Math.PI;
 group('WestLounge');
 // Slatted-back settee runs across the room. The rear rail remains visible
 // from the hall. Narrow end shelves replace separate side tables.
 const f=frame(365,327,.31);
 for(const u of [-47,0,47])for(const s of [-1,1]){
  f.b('Settee post',u,s*15,5.97,2.94,3.02,11.94,'woodDark',.27);
  f.b('Exposed peg',u,s*16.52,8,.92,.21,.58,'cedar',.08);
 }
 for(const v of [-15,15])f.b('Seat rail',0,v,8.3,106,2.93,4.4,'wood',.32);
 for(let i=-18;i<=18;i++)f.b('Mortised back splint',i*2.77,-18.3,21,1.35,1.34,22.4,'woodPanel',.23).rotateX(-.14);
 f.b('Back crest',0,-19.84,32,106,2.37,2.14,'wood',.41);
 f.b('Cedar deck',0,0,10.97,112,37.6,2.41,'woodTop',.3);
 for(const s of [-1,1]){
  sew(f,'Flax seat',s*23.75,1.5,15.26,47.42,34,6.37,'sofa',2.28,0,0,0,.55);
  sew(f,'Down back',s*23.3,-12.7,25.66,46.53,8.9,18.97,'sofa',3.54,-.18,0,0,.95);
  sew(f,'Hand-dyed pillow',s*36,-4,24.24,16.49,6.44,13.57,s===1?'taupe':'olive',2.8,-.21,.16*s,-s*.18,1.33);
  f.b('Elbow support',s*50.7,1,17,3.74,19,10,'woodPanel',.34);
  f.b('Elbow ledge',s*50.7,1,22.57,6.41,29.11,1.66,'wood',.33);
 }
 const mat=frame(350,387,.31);
 mat.b('Flatwoven flax rug',0,0,.28,136,110,.52,'rug',.23);
 for(const side of [-1,1]){
  for(const u of [62,63.4])mat.b('Woven end',side*u,0,.56,.42,109,.05,'taupe');
  for(let j=0;j<80;j++)mat.b('Uneven fringe',side*68.69,-54+j*1.36,.15,1.98+.71*Math.sin(j*7.5),.4,.15,'oat');
 }
 const table=frame(346,390,.31);
 slab(table,62,29,16.1,2.51,'woodTop');
 for(const u of [-21,21]){
  table.b('Slab bearer',u,0,7.05,3.67,22,13,'woodDark',.24);
  table.b('Through tenon',u*1.112,0,6.8,1.34,3.12,2.4,'wood',.15);
 }
 table.b('Trestle tie',0,0,6.8,43,3.12,2.4,'woodPanel',.17);
 for(const i of [0,1]){
  table.b('Thread-bound book',14,1,16.62+i*1.04,13.42,10.47,1.03,i?'paper':'olive',.09,-.16*i);
  table.b('Deckled pages',14,1,16.62+i*1.04,13.67,10.28,.73,'cream',.07,-.16*i);
 }
 table.b('Paper label',14.84,.12,18.2,2.21,6.1,.07,'oat',.02,-.16);
 vessel(table,-11,-1,16.1,7,'river');
 for(const [u,v] of [[-13,1],[-8,-1],[-12,-4]]){
  ball('Small citrus',...table.p(u,v,20.33),4.23,4.46,4.12,'ochre');
  table.c('Stem',u,v,22.35,.26,.53,'woodDark');
 }
 loungeTextiles(api,f,table);
 const chair=frame(402,450,2.48);
 for(const s of [-1,1]){
  chair.r('Raked front leg',s*16,15,0,s*16,7,24,1.24,'woodDark');
  chair.r('Raked back leg',s*16,-16,0,s*16,-10,24,1.24,'woodDark');
  chair.b('Armrest',s*16,-1,24.86,3.26,29.2,1.87,'woodTop',.58);
 }
 chair.b('Seat frame',0,0,13.35,31.3,30.42,2.96,'woodDark',.27);
 for(let j=-6;j<=6;j++)chair.b('Woven chair back',j*2.34,-15.47,23.8,2.21,1.52,19,'straw',.19).rotateX(-.21);
 sew(chair,'Canvas seat',0,1,17.14,29,29,4.8,'taupe',2.14);
 sew(chair,'Canvas sling',0,-11.33,26,27.53,5.48,16.03,'linen',2.51,-.23);
 lantern(287,395,20.94,8.5,31,false);
 group('HighLights');lantern(347,393,92.18,17.9,24);
 group('WestLounge');
 const shelf=frame(265.7,342,-pi/2);
 shelf.b('Earthen alcove',0,1.57,65,117,3,130,'earth',.35);
 shelf.b('Hewn step',-8,10,4.53,86,18,9.06,'woodDark',.27);
 shelf.b('Asymmetric sill',-8,10,9.75,87.3,18.88,1.53,'wood',.14);
 for(const u of [-53,37]){
  shelf.b('Alcove jamb',u,7.7,65,2.7,13,130,'woodPanel',.1);
  shelf.b('Joint',u,14.15,104,1.77,.42,2.01,'woodDark',.08);
 }
 shelf.b('Lintel',-8,7.7,105,92.6,13.25,4,'woodPanel',.17);
 spray(shelf,16,10,10.6,1.39);
 vessel(shelf,-29,10,10.6,8,'clay');
 // The irregular hammered ring casts its own shadow onto the lime plaster.
 const pts=Array.from({length:150},(_,j)=>{
  const t=.18+j/149*5.88,r=18+.55*Math.cos(2*t)+.13*Math.sin(9*t);
  return new T.Vector3(r*Math.cos(t)/P,r*Math.sin(t)/P,.002*Math.sin(6*t));
 });
 mesh('Open iron ring',new T.TubeGeometry(new T.CatmullRomCurve3(pts),150,.023,10),'sumi',270.4,355,65,pi/2);
 for(const z of [338,372])rod('Ring standoff',[268.8,z,65],[270.4,z,65],.42,'sumi');
 const c=frame(476.7,423,pi/2);
 c.b('Low tansu case',0,9,13.36,104,17.95,19,'woodDark',.23);
 for(const u of [-47,47])c.b('Tansu foot',u,9,2.1,3.03,15.2,4.2,'sumi',.14);
 for(const u of [-38.5,-12.85,12.85,38.5]){
  c.b('Sliding front',u,18.34,13.42,25.49,.91,17.8,'woodPanel',.1);
  c.c('Handle boss',u+9,18.92,13.4,.69,.63,'sumi').rotation.x=pi/2;
 }
 c.b('Timber cap',0,9.66,23.49,105,19.61,1.45,'cedar',.12);
 vessel(c,-21,11,24.24,7.92,'sumi');
 for(let j=0;j<3;j++)c.b('Sketchbook',25,10,24.89+1.35*j,16.9,12.4,1.32,j===0?'sage':'oat',.16,j*.06);
 greenery(api,296,476,0,1.04);
 // Park the overlapping shoji at the lounge end of two parallel tracks.
 // A panel at the opposite end would obstruct the washer door.
 const angle=Math.atan2(87.3,171.2),rail=frame(364.8,539.5,angle);
 group('WindowsUpper');
 for(const i of [0,1]){
  const [u,v]=rail.p(0,-i*2.13,0),win=frame(u,v,angle);
  const x=-72.9+i*6.15;
  win.b('Paper panel',x,0,65,40,.56,121,'shoji',.1);
  for(let j=-2;j<=2;j++)win.b('Shoji stile',x+j*9.83,-.48,65,Math.abs(j)===2?1.15:.46,.69,122,'woodPanel');
  for(let j=-6;j<=6;j++)win.b('Shoji crosspiece',x,-.5,65+j*9.98,40,.67,j%6?.41:1.28,'woodPanel');
  win.b('Koshi panel',x,-.55,10.8,39.92,.91,12.6,'woodPanel',.17);
 }
 rail.b('Recessed head track',-3,-1.1,126.7,191,4.72,1.9,'woodDark',.12);
}
