import {sleepJoinery} from './sleep-joinery.mjs';

export const sleepCameras={
  sw:[[235,400,1.18],[158,351,.55],20],
  nw:[[198,170,1.21],[114,88,.85],19],
  bedroom:[[405,177,1.32],[356,84,.91],19],
  ne:[[935,91,1.24],[1020,164,.7],22],
  bay:[[917,603,1.2],[994,505,.98],20.5],
  reading:[[1060,583,1.08],[983,662,.68],23],
  nightbay:[[934,576,.94],[1012,486,.81],22]
};

export const sleepBlocks=[
  [157,353,61,97],[229,291,55,23],[208,361,17,17],[193,341.5,11,21],
  [150,52,84,26],[141,79,20,18],[94,158,102,65],[243,105,26,94],[62,110,14,14],
  [420,96,102,70],[313,192,91,23],[317,73,75,27],[315,99,19,20],[363,79,2,77],[448,143,16,16],
  [1035,148,102,78],[898,131,26,100],[927,51,61,24],[916,77,19,18],[1061,207,19,19],
  [985,522,91,101],[985,466,115,12],[1074,497,28,152],[900,548,29,67],
  [950,648,17,17],[1020,650,16,16]
];

export const sleepLamps=[
  ['客房行灯','Guest lantern',208,361,.35,.125,1.45],
  ['画室纸灯','Art room lantern',62,110,.204,.1,1.45],
  ['书桌小灯','Desk lamp',343,72,.994,.13,1.3],
  ['写作间床灯','Writer’s bedside',448,143,.33,.105,1.23],
  ['梳妆间立灯','Dressing room lantern',1061,207,.37,.15,1.5],
  ['主卧床头纸灯','Suite lantern',947,466,1.111,.23,1.94],
  ['折窗行灯','Bay lantern',950,648,.357,.2,1.57]
];
export function sleep(api){
  const {group,box,cyl,rod,ball,P,mesh,THREE:T}=api;
  const {local,bed,lantern,mats,branch,shojiCabinet,turned}=sleepJoinery(api);
  const {sin,cos,PI}=Math;
  function cabinet(x,z,w,d,a,h,n){
    const f=local(x,z,a);
    f.b('Foot',0,0,2,w-4,d-3,4,'woodDark');
    f.b('Tansu shadow',0,-.33,h/2+1,w,d-1,h-6,'woodDark');
    f.b('Cypress lid',0,0,h-1,w+.48,d+.4,2,'woodTop',.22);
    for(let i=0;i<n;i++){
      const step=(h-6)/n;
      f.b('Chest front',0,d/2-.1,4+step*(i+.5),w-.35,1.32,step-.25,'cedar');
      for(const s of [-1,1])f.b('Forged pull',s*w*.28,d/2+.99,4+step*(i+.5),5.6,1.23,.89,'sumi',.27);
    }
  }
  function desk(x,z,w,d,cx,cz){
    const f=local(x,z);
    f.b('Writing plank',0,0,35.1,w,d,2.2,'woodTop',.27);
    for(const s of [-1,1]){
      const u=s*(w*.5-5);
      for(const j of [-1,1])f.r('Trestle post',u,j*(d*.5-2),.46,u,j*4,34,1.09,'woodDark');
      f.b('Saddle',u,0,33.15,2.98,d-1,1.7,'wood',.13);
      f.b('Foot rail',u,0,7.75,1.5,d-6,1.5,'woodDark');
    }
    f.b('Table rail',0,-4,28,w-10,1.7,3.68,'cedar');
    for(const i of [-1,1])for(const j of [-1,1])
      rod('Stool leg',[cx+i*7.82,cz+j*7,.31],[cx+i*5.6,cz+j*4.78,19.7],.83,'woodDark');
    box('Stool',cx,cz,19.8,18,16,1.67,'wood',.37);
    box('Rush seat',cx,cz,21.4,18.6,16.4,1.8,'tatami',.77);
  }
  function books(x,z,h){
    for(let i=0;i<3;i++){
      const a=i*.096-.08;
      box('Cloth binding',x,z,h+i*1.64+.86,12.5,9.7,1.59,['taupe','sumi','sage'][i],.14,a);
      box('Pages',x,z+.24,h+i*1.64+.86,12.14,9.48,1.19,'cream',.12,a);
    }
  }
  group('Bedroom01');
  mats(163,355,90,118);
  bed(157,353,0,58,'olive','futon');
  lantern(208,361,0,8.46,true);
  cabinet(229,291,55,23,0,32,3);branch(222,291,32);
  // A rolled blanket on a second rush mat for the guest.
  rod('Rolled kakebuton',[193,331,6.49],[193,352,6.49],5.33,'oat');
  for(const z of [335,348])rod('Linen tie',[193,z-.8,6.49],[193,z+.8,6.49],5.47,'cushion');

  group('Bedroom02');
  bed(94,158,-PI/2,60,'sage','art');
  lantern(62,110,0,7.4);
  shojiCabinet(243,105,94,26,PI/2);
  desk(150,52,84,26,141,79);
  box('Felt mat',141,52,36.33,35,20,.24,'sumi',.1);
  box('Rice paper',141,52,36.52,30,17,.16,'paper',.05,-.056);
  for(let j=0;j<25;j++){
    const t=j*.238;
    ball('Brush mark',141+6*sin(t),52+6*cos(t),36.63,1.52+.76*sin(t),2.05,.064,'ink',-t);
  }
  box('Vermilion seal',152,57,36.65,1.18,1.18,.08,'clay');
  cyl('Inkstone',169,55,37,3.71,1.47,'sumi');
  cyl('Ink pool',169,55,37.77,2.8,.11,'ink');
  cyl('Stoneware pot',180,48,40,3.85,7.6,'earth');
  cyl('Pot opening',180,48,43.83,3.37,.12,'woodDark');
  for(let i=0;i<6;i++){
    const x=180+cos(i)*4,z=48+sin(i)*3;
    rod('Brush',[180,48,39],[x,z,53+i*.84],.29,'woodDark');
    cyl('Bristles',x,z,54.4+i*.84,.54,2.88,'sumi',.03);
  }

  group('Bedroom03');
  bed(420,96,PI/2,65,'slate','writing');
  cabinet(313,192,91,23,PI,37,4);books(291,192,37);branch(342,192,37);
  lantern(448,143,0,7.96,true);
  desk(317,73,75,27,315,99);
  lantern(343,72,36.2,6.08,true);books(292,70,36.2);
  box('Journal',315,74,36.72,19,13,.95,'paper',.16,.08);
  rod('Binding',[315.45,67.5,37.22],[314.55,80.5,37.22],.07,'earth');
  rod('Pencil',[326,76,36.53],[329,69,36.53],.18,'woodDark');
  // Partial-height open divider; terminate before the door approach.
  for(const z of [43,115])box('Screen foot',363,z,1.22,11,3,2.44,'woodDark',.13);
  for(let j=0;j<25;j++)box('Screen slat',363,43+j*3,41,1.66,.78,78,'cedar',.13);
  for(const h of [3,54,80])box('Screen bar',363,79,h,2.11,75,1.7,'woodDark');

  group('Bedroom04');
  bed(1035,148,PI/2,73,'taupe','vanity');
  shojiCabinet(898,131,100,26,-PI/2);
  cabinet(1061,207,19,19,PI/2,8,1);lantern(1061,207,8,7.45);
  desk(927,51,61,24,916,77);
  const mirror=mesh('Moon mirror',new T.CircleGeometry(17.1/P,68),'mirror',924,37,70);
  mirror.material.side=T.DoubleSide;
  mesh('Mirror beading',new T.TorusGeometry(17.26/P,.45/P,8,60),'woodDark',924,37.1,70);
  branch(949,53,36.2,.74);
  for(let i=0;i<3;i++){
    const x=903+i*5.5,h=4+i*1.6;
    cyl('Ceramic pot',x,53,36.2+h*.5,2.39,h,'celadon');
    cyl('Lacquer lid',x,53,36.64+h,2.37,.88,'sumi');
  }

  group('Bedroom05');
  bed(985,522,0,86,'olive','suite');
  shojiCabinet(1074,497,152,28,PI/2,4);
  cabinet(900,548,67,29,-PI/2,25,2);
  books(900,531,25);
  branch(906,564,25,1.06);
  // The bed is set away from the wall. Its shallow back is finished on both sides.
  box('Rear spine',985,465,21,114,9.8,42,'woodDark',.39);
  for(let i=0;i<7;i++)box('Earth inset',936.24+i*16.25,470.28,23,16.03,.97,36,'earth',.13);
  box('Bedhead ledge',985,466,42.76,115,12,1.71,'cedar',.24);
  lantern(947,466,43.62,7.86);branch(1030,466,43.62,.91);
  // Flush tatami bay, uninterrupted sill and one loose seat facing the glazing.
  mats(985,652,108,69);
  const f=local(985,640,.087);
  f.pad('Zabuton',0,0,3.65,30,27,4,'taupe',1.9,.0,0,.91);
  lantern(950,648,1.16,8.1,true);
  turned('Low tea stand',1020,650,1.16,[[0,0],[6.35,0],[5.8,.93],[3.5,9.71],[8.4,10.8],[8.4,11.9],[0,11.9]],'woodDark');
  turned('Tea bowl',1020,650,13.06,[[0,0],[1.8,0],[1.87,.53],[3.14,2.83],[3.22,4.5],[2.91,4.5],[2.48,2],[0,.68]],'clay');
}
