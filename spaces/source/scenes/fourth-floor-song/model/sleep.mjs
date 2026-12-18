import {chamber} from './sleep-frames.mjs';
import {studio} from './sleep-studio.mjs';

const {PI}=Math,north=PI,east=-PI/2,west=PI/2;
export const sleepCameras={
 sw:[[244,294,1.52],[177,364,0.92],16.6],
 nw:[[225,169,1.5],[112,102,0.98],17.2],
 easel:[[201,96,1.59],[150,59,.746],24.7],
 bedroom:[[411,189,1.5],[352,94,0.98],16.9],
 ne:[[949,222,1.51],[987,112,0.98],17.1],
 bay:[[930,628,1.53],[1038,509,1],18.4],
 reading:[[923,594,1.19],[992,662,.73],23],
 nightbay:[[934,475,1.51],[1035,540,0.96],17.8]
};
export const sleepBlocks=[
 [171,344,104,66],[131,300,22,20],[228,449,46,28],[167,424,26,26,.48],
 [81,149,65,104],[150,60,92,34],[151,95,23,23],[221,51,47,28],[128,187,21,21],
 [320,150,104,72],[286,73,28,68],[374,55,80,28],[384,86,23,23],[462,89,20,70],
 [941,137,104,78],[1029,223,109,28],[1072,102,26,82],[1040,102,23,23],
 [1033,519,104,92],[1080,519,14,132],[1060,457,23,26],[1060,581,23,26],[900,525,28,118],
 [986,664,99,36],[1049,652,21,20]
];

export const sleepLamps=[
 ['客房瓷灯','Guest room · Porcelain lamp',131,300,.841,.19,1.65],
 ['画室床头灯','Studio · Lamp',128,187,.82,.16,1.43],
 ['写作间案灯','Writing room · Desk lamp',405,53,1.066,.2,1.54],
 ['妆台灯','Dressing table lamp',1073,72,1.066,.18,1.51],
 ['床屏北灯','Suite · North lamp',1060,457,.844,.26,1.99],
 ['床屏南灯','Suite · South lamp',1060,581,.844,.26,1.99],
 ['窗榻台灯','Bay · Table lamp',1049,652,.84,.17,1.6]
];

export function sleep(api){
 const {group,mesh,P,THREE:T}=api;
 const {at,table,bed,wardrobe,chair,lamp}=chamber(api);
 const {painting,pigments,books}=studio(api);
 const signs=[-1,1];

 group('Bedroom01');
 // The ordinary-height guest mattress is accessible from both long sides.
 bed(at(171,344,east),62,'sage');
 wardrobe(at(228,449,north),45);
 const night=at(131,300,east);
 table(night,22,20,26);lamp(night,26,'ceramic');
 chair(at(167,424,north+.48),'taupe',true);
 // Small botanical study above the bed.
 const print=at(116.4,344,east);
 print.b('Silk mount',0,0,79,48,.55,29,'teal');
 print.b('Silk painting',0,.35,79,43,.28,24,'oat');
 painting(print,0,.52,79,1.49,true);
 for(const h of [64,94])print.r('Scroll bar',-25,.24,h,25,.24,h,.68,'woodDark');

 group('Bedroom02');
 bed(at(81,149,north),61,'teal');
 wardrobe(at(221,51),46);
 const side=at(128,187,north);
 table(side,20,20,25);lamp(side,25);
 const drawing=at(150,60);
 table(drawing,92,34,36.7);
 pigments(drawing,36.7);
 chair(at(151,95,north-.16),'fabric');

 group('Bedroom03');
 bed(at(320,150,east),68,'blue');
 wardrobe(at(286,73,east),67);
 const desk=at(374,55);
 table(desk,80,28,37);books(desk,-24,-1,37,3,'teal');
 lamp(at(405,53),37,'ceramic');
 chair(at(384,86,north+.15),'teal');
 // A pair of pages lie open at the ribbon.
 for(const i of signs){
  desk.b('Folded cover',i*5.23,1,37.16,10.52,15.65,.32,'woodDark');
  desk.b('Book block',i*5.26,1,37.78,10.22,15.33,.91,'paper',.28);
  for(let j=0;j<9;j++)desk.b('Column',i*(1+j),.67,38.27,.17,11-(j===8?4:0),.078,'slate');
 }
 desk.b('Ribbon marker',0,4,38.32,.57,15,.11,'clay');
 // Two bays leave a turning space behind the open bedroom door.
 const bookcase=at(462,89,west);
 bookcase.b('Back',0,-8.56,52,70,1.32,101,'woodPanel');
 for(const u of [-34,0,34])bookcase.b('Bookcase side',u,0,52,1.8,18,104,'wood',.26);
 for(let j=0;j<6;j++)bookcase.b('Shelf',0,0,4+j*20,70,18,1.43,'woodTop',.19);
 for(const u of [-17,17]){
  bookcase.b('Folio cupboard',u,8,14,31.5,1.55,18.15,'woodPanel',.23);
  bookcase.e('Brass knob',u+11,9,14,1.21,1.21,1.21,'brass');
  for(let j=0;j<4;j++){
   const base=24.72+j*20;
   if(((u+17)/34+j+3)%3===0){
    books(bookcase,u+5,0,base,4,j%2?'sage':'taupe');continue;
   }
   for(let k=0;k<7;k++){
    const h=12.36+2*Math.sin(j*4+k*.56+u),x=u+(j%2?-14:1)+2.21*k;
    bookcase.b('Clothbound volume',x,0,base+h/2,2.06,10.55,h,['olive','sage','teal','book','blue','taupe','fabric'][k],.12);
    bookcase.b('Title slip',x,5.34,base+h-3.8,1.04,.14,4.3,'paper');
   }
  }
 }

 group('Bedroom04');
 bed(at(941,137,east),74,'taupe');
 wardrobe(at(1029,223,north),108,4);
 const vanity=at(1072,102,west);
 table(vanity,82,26,37);
 lamp(at(1073,72),37);
 chair(at(1040,102,east),'oat');
 // A swivelling, oval mirror loosely evokes a standing hand mirror.
 const glass=mesh('Mirror',new T.CircleGeometry(1/P,52),'mirror',...vanity.p(0,-6,62),west);
 glass.scale.set(13.18,17.58,1);glass.material.side=T.DoubleSide;
 const rim=mesh('Bronze rim',new T.TorusGeometry(13.5/P,.65/P,8,56),'brass',...vanity.p(0,-6,62),west);
 rim.scale.y=1.333;
 vanity.b('Mirror base',0,-6,38,35,9,2,'woodDark',.62);
 for(const i of signs){
  vanity.r('Hinge upright',i*15.07,-6,38,i*15.07,-6,64,.83,'wood');
  vanity.r('Hinge',i*13,-6,62,i*16.7,-6,62,.72,'brass');
  vanity.e('Hinge nut',i*16.8,-6,62,.87,2.15,2.15,'brass');
  vanity.c('Mirror post shoe',i*15.07,-6,39.7,1.69,1.41,'wood',1.23);
  vanity.c('Inlaid collar',i*15.07,-6,40.47,1.22,.22,'brass');
 }
 for(let j=0;j<3;j++){
  vanity.c('Round trousseau',25,-3,38.36+2.71*j,6.1,2.68,'clay');
  vanity.c('Trousseau rim',25,-3,39.68+2.71*j,6.13,.23,'brass');
 }
 vanity.c('Lacquer lid',25,-3,45.38,5.87,.47,'clay',5.39);
 vanity.c('Lotus mount',25,-3,45.73,1.66,.36,'brass',.91);
 vanity.e('Pearl knob',25,-3,46.31,1.7,1.7,1.18,'ceramic');
 vanity.b('Hairpin tray',0,6,37.48,18,7,.93,'woodDark',.39);
 for(const j of [-1,1]){
  vanity.b('Tray lip',0,6+j*3.18,38.02,17.7,.57,.79,'woodTop',.22);
  vanity.b('Tray end',j*8.6,6,38.02,.57,6.63,.79,'woodTop',.22);
  vanity.r('Hairpin',-6.2,j*1.08+6,38.21,6.1,j*1.08+6,38.21,.21,'brass');
  vanity.e('Jade finial',j*6.2,j*1.08+6,38.38,2.65,1.31,.88,'celadon');
 }

 group('Bedroom05');
 const suite=at(1033,519,west);
 bed(suite,88,'teal',true);
 painting(suite,0,-49.15,55.48,1.95,true);
 for(const s of signs){
  const stand=at(1060,519+s*62,west);
  table(stand,26,23,26);lamp(stand,26);
 }
 wardrobe(at(900,525,east),117,4);
 // Window seat with a continuous back rail below the sill; the centre and
 // seat are independent so neither cushion protrudes into the tea board.
 const bay=at(986,664,north);
 bay.b('Bay seat',0,0,14.2,98,35,3.1,'woodTop',.49);
 for(const i of signs){
  for(const j of signs)bay.b('Turned foot',43*i,j*13,6.37,3.9,3.9,12.74,'wood',.41);
  bay.b('Carved apron',0,14*i,11.2,86,2.1,4.6,'woodDark',.34);
  bay.b('Brass stringing',0,15.13*i,11.2,83,.25,.38,'brass');
  bay.s('Woven pad',i*29.71,.28,18.1,37,32,5.02,'linen',2.3,0,0,.53);
  bay.s('Neck pillow',i*34,-8.5,25.82,23,9.69,12,i>0?'teal':'taupe',4.73,-.15,.12*i,1.13);
  bay.b('Reading stand support',9*i,0,19.28,1.85,26,7.4,'wood',.24);
 }
 bay.b('Reading stand',0,0,23,22,30,1.94,'woodTop',.31);
 books(bay,0,.2,23.98,2,'teal');
 const end=at(1049,652,north);
 table(end,20,20,26);lamp(end,26,'ceramic');
}
