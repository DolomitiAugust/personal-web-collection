import {tailor} from '../../fourth-floor-wabi/model/seating.mjs';
// Drawing coordinates in plan units. Seats face the +v axis of their local frame.
import {runner,scroll} from './west-textiles.mjs';
import {workshop} from '../../fourth-floor-wabi/model/woodwork.mjs';
import {softGoods} from '../../fourth-floor-milano/model/upholstery.mjs';
import {greenery} from '../../fourth-floor-milano/model/botanical.mjs';
const {PI,cos,sin}=Math;
// Keep the table settings independent of how far the chairs tuck under the top.
const chairRadius=35;
const seats=Array.from({length:6},(_,i)=>{const a=PI*i/3;return [551+chairRadius*cos(a),407+chairRadius*sin(a),a+PI/2]});
export const westBlocks=[
 [292,351,41,114],[350,360,36,49],[399,328,33,32,1.15],[399,392,33,32,2],
 [288,437,15,15],[469,402,15,102],[322,491,17,17],[551,407,61,61],
 ...seats.map(([x,z,a])=>[x+sin(a),z-cos(a),25.6,25,a]),[546,320,106,20]
];
export const westCameras={
 living:[[444,451,1.53],[321,353,0.98],18.9],
 evening:[[467,282,1.52],[318,370,1],19.3],
 detail:[[360,402,1.23],[350,360,.49],32],
 lamp:[[372,282,1.18],[307,447,1.04],26],
 dining:[[683,346,1.53],[542,409,1.02],19.5],
 credenza:[[602,367,1.39],[542,319,1.02],21.4]
};
export const westLamps=[
 ['左厅纱灯','Lounge · Silk pendant',351,360,1.97,.57,2.74],
 ['棋榻旁的立灯','Lounge · Floor lamp',288,437,1.14,.31,1.53],
 ['餐厅圆灯','Dining · Pendant',551,407,1.86,.57,2.81],
 ['餐瓷柜灯','Dining · Display',546,322,1.62,.21,1.7]
];
export function west(api){
 const sew=tailor(api,'song');
 const {group,box,mesh,THREE:T,P,cyl,ball}=api;
 const {frame,vessel}=workshop(api);
 const {tube}=softGoods(api);
 function curve(f,points,r,m='wood',label='Curved rail'){
  tube(f,f.a,points,r,m,label);
  for(const p of [points[0],points.at(-1)])ball('Rounded rail end',...f.p(...p),2*r,2*r,2*r,m);
 }
 function hoop(x,z,h,r,m='brass',k=.22){
  mesh('Turned bead',new T.TorusGeometry(r/P,k/P,7,64),m,x,z,h).rotation.x=PI/2;
 }
 function pendant(x,z,h,R,H,stand=false){
  group(stand?'WestLounge':'HighLights');
  const f=frame(x,z);
  if(stand){
   f.c('Foot',0,0,1,7.3,2,'woodDark',6.8);hoop(x,z,1.5,7,'brass');
   f.c('Turned stem',0,0,(h-H/2)/2,1,h-H/2,'wood',.79);
   for(const hh of [5,9,h-H/2-1])f.c('Brass ferrule',0,0,hh,1.25,1.65,'brass');
  }else{
   f.c('Ceiling rosette',0,0,135.8,3.93,1.21,'woodDark');
   f.c('Flex',0,0,(h+135)/2,.17,135-h,'sumi');
  }
  f.c('Woven silk diffuser',0,0,h,R,H,'light',R*.91);
  for(let j=0;j<16;j++){
   const a=PI*j/8,u=R*cos(a),v=R*sin(a);
   f.r('Reeded stave',u,v,h-H/2,u*.91,v*.91,h+H/2,.14,'wood');
  }
  for(const s of [-1,1]){
   const r=R*(s<0?1:.91);
   hoop(x,z,h+s*H/2,r,'woodDark',.51);
   hoop(x,z,h+s*(H/2-1.42),r+.05,'brass',.16);
  }
  f.c('Suspension plate',0,0,h+H/2,2,1,'brass');
  const low=h-H/2;
  hoop(x,z,low-.09,R*.89,'bronze',.15);
  hoop(x,z,low-.13,R*.86,'wood',.082);
  for(let i=0;i<8;i++){
   const a=i*PI/4;
   f.r('Spoke',0,0,low-.16,cos(a)*R*.89,sin(a)*R*.89,low-.11,.072,'bronze');
  }
  f.q('Lotus knop',0,0,low,'bronze',[[0,-1.73],[.64,-1.56],[.96,-1.22],[1.04,-.91],[.83,-.52],[2.12,-.33],[2.4,-.1],[2.4,.1],[0,.1]]);
  hoop(x,z,low-.18,2.25,'woodDark',.16);
 }
 function chair(x,z,a,dining=false){
  const f=frame(x,z,a),w=dining?10.6:14.7,d=dining?10.5:13.4,H=dining?20.6:17.8,top=H+(dining?18:20);
  for(const s of [-1,1]){
   for(const v of [-1,1]){
    f.r('Tapered leg',s*w,v*d,0,s*(w-1.55),v*(d-1.25),H,.92,'wood');
    f.c('Foot cap',s*w,v*d,.52,.95,1,'brass');
   }
   f.r('Tenoned rail',-w+.68,s*(d-.63),7.8,w-.68,s*(d-.63),7.8,.56,'wood');
   for(const v of [-1,1])f.c('Foot binding',s*w,v*d,1.31,.96,.19,'bronze');
   f.r('Side apron',s*(w-1),-d+1,H-2,s*(w-1),d-1,H-2,.85,'woodDark');
   f.r('Stretcher',s*(w-.42),-d+.42,6,s*(w-.42),d-.42,6,.67,'woodPanel');
   f.r('Back stile',s*(w-2),-d+2,H,s*(w-2),-d+1,top-2,.87,'wood');
   f.r('Front apron',-w+1,s*(d-1),H-2,w-1,s*(d-1),H-2,.92,'wood');
   if(!dining)f.r('Elbow support',s*(w-1.4),d*.66,H,s*w,d*.63,H+10,.94,'wood');
  }
  f.b('Seat frame',0,0,H,2*w+1,2*d+1,1.72,'wood',.52);
  sew(f,'Upholstered seat',0,0,H+2,2*w-.8,2*d-1,2.81,dining?'oat':'sage',1.18,0,0,0,.45);
  const arc=[[-w-1,-d+6,top-3],[-w*.61,-d+.23,top-1.2],[0,-d-1.7,top],[w*.61,-d+.23,top-1.2],[w+1,-d+6,top-3]];
  if(!dining){arc.unshift([-w+.77,d*.9,H+9.69],[-w-1,d*.56,H+10],[-w-2,-1,top-6]);arc.push([w+2,-1,top-6],[w+1,d*.56,H+10],[w-.77,d*.9,H+9.69])}
  curve(f,arc,dining?1.14:1.28);
  for(const sign of [-1,1]){
   const u=sign*(w-1.7);
   f.r('Apron peg',u,d-.49,H-2,u,d+.02,H-2,.29,'bronze');
   if(!dining){
    f.r('Rest collar',sign*(w-.028),d*.63,H+8.28,sign*w,d*.63,H+8.92,1,'bronze');
    f.r('Elbow bracket',sign*(w-1.3),d*.66,H+5.1,sign*(w-1),d*.22,H,.56,'wood');
   }
  }
  f.r('Splat roundel',0,-d-.8,top-8,0,-d-.17,top-8,1.76,'bronze');
  f.r('Splat inlay',0,-d-.18,top-8,0,-d-.04,top-8,1.37,'lacquer');
  for(let j=-2;j<=2;j++)curve(f,[[j*1.42,-d+1.2,H],[j*1.15,-d+.1,H+7],[j*1.14,-d-2,top-3],[j*1.44,-d-1.5,top]],.76,'woodPanel','Curved back splat');
 }
 function vase(f,u,v,h,k=1,m='celadon'){
  f.q('Plum vase',u,v,h,m,[[0,0],[3.16,0],[3.32,.73],[2.69,3],[3.29,6],[4.91,10.3],[4.96,11.8],[4.43,12.75],[2.3,13.67],[1.5,14.15],[1.47,15.3],[1.88,15.81],[1.81,16.11],[1.35,16.11],[1.15,15.28],[1.06,14.16],[0,11.89]],k);
 }
 group('WestLounge');
 const wall=frame(266.15,345,-PI/2);
 wall.b('Silk surround',0,0,72,107,.98,41,'silk',.13);
 for(const s of [-1,1]){
  wall.b('Inner fillet',0,.54,72+s*17.42,99.23,.14,.28,'bronze');
  wall.b('Inner fillet',s*49.46,.54,72,.26,.14,35.08,'bronze');
  wall.b('Chestnut frame',0,.27,72+s*20.65,108,.85,1.13,'woodDark',.11);
  wall.b('Chestnut frame',s*53.5,.27,72,1.12,.85,41.4,'woodDark',.11);
 }
 const picture=new T.PlaneGeometry(98/P,34.2/P);
 for(let i=0;i<4;i++)picture.attributes.uv.setY(i,1-picture.attributes.uv.getY(i));
 mesh('Shoals and peaks on silk',picture,'landscape',266.74,345,72,-PI/2);
 const f=frame(292,351,-PI/2);
 for(const s of [-1,1]){
  for(const v of [-1,1]){
   f.b('Raised couch post',s*51,v*16.85,14.9,2.78,2.77,29.8,'wood',.32);
   f.b('Bronze shoe',s*51,v*16.85,.81,2.84,2.83,1.62,'brass',.12);
  }
  f.b('Inset tenon',s*51,18.22,26.4,1.54,.15,1.52,'woodDark',.075);
  f.b('Lower binding',s*51,0,28.74,3.45,36,.33,'bronze',.082);
  f.b('Mortised apron',0,s*16.8,13.15,102,2.37,4.8,'woodPanel',.29);
  f.b('Fine bronze line',0,s*18.04,14.37,100,.16,.31,'brass');
  f.b('Side rail',s*51,0,30,3.64,37,2.43,'wood',.52);
  for(const v of [-10,-5,0,5,10])f.b('Open spindle',s*51,v,22.9,.92,.92,13.2,'wood',.16);
  f.b('Short end',s*51,0,13.18,2.62,35,4,'woodPanel',.2);
 }
 f.b('Couch bed',0,0,16.5,108,39,2.67,'woodTop',.38);
 f.b('Couch back',0,-17,26.3,102,2.27,19.2,'woodPanel',.21);
 f.b('Back cap',0,-17,36,106,3,1.44,'wood',.25);
 sew(f,'Bench cushion',0,2,19.9,99,31.6,5.01,'sofa',1.95,0,0,0,.54);
 for(const i of [-1,0,1])sew(f,'Silk back cushion',i*32.83,-11,29.1,32.56,8.15,19,'sofa',3.55,-.18,0,0,.76);
 for(const i of [-1,1])sew(f,'Bolster cushion',i*39,-3.67,28.35,16,7.7,15,i===1?'teal':'damask',3,-.26,.13*i,i*-.58,1.33);
 runner(api,f);
 const mat=frame(353,360);
 mat.b('Hemp rug',0,0,.25,132,149,.49,'rug',.21);
 for(const i of [-1,1])for(const j of [1.6,3.1]){
  mat.b('Woven border',i*(66-j),0,.53,.46,149-2*j,.06,'darkRug');
  mat.b('Woven border',0,i*(74.5-j),.53,132-2*j,.46,.06,'darkRug');
 }
 chair(399,328,1.15);chair(399,392,2);
 const t=frame(350,360);
 for(const s of [-1,1])for(const v of [-1,1]){
  t.b('Waisted table leg',s*15,v*21,10,2.33,2.33,19,'wood',.21);
  t.b('Turned foot',s*15.23,v*21.27,1.4,2.93,3.02,1.8,'woodDark',.21);
 }
 for(const s of [-1,1]){
  t.b('Skirt',s*15,0,16.56,1.5,42,3.8,'wood',.21);
  t.b('Apron',0,s*21,16.56,30,1.5,3.8,'wood',.19);
 }
 t.b('Waist',0,0,18.67,33,46,1.56,'woodDark',.14);
 t.b('Tabletop',0,0,20.23,36,49,1.86,'woodTop',.33);
 for(const sign of [-1,1]){
  t.b('Inlaid stringing',sign*16.45,0,21.18,.159,45.95,.061,'woodDark');
  t.b('Inlaid stringing',0,sign*22.92,21.18,32.98,.158,.061,'woodDark');
  t.b('Bronze edge',sign*17.94,0,20.4,.18,47.79,.18,'bronze');
  t.b('Bronze edge',0,sign*24.42,20.4,34.94,.21,.18,'bronze');
  for(const end of [-1,1]){
   t.b('Inlaid corner',sign*15.7,end*22.15,21.19,1.64,1.64,.051,'woodDark');
   t.b('Centre key',sign*15.7,end*22.15,21.23,1.05,1.05,.04,'woodLight');
  }
 }
 t.b('Game board',0,0,22.06,23.8,25,1.8,'woodLight',.19);
 for(let i=-9;i<=9;i++){
  t.b('Vertical file',1.17*i,0,22.98,.064,22.22,.031,'sumi');
  t.b('Horizontal rank',0,1.23*i,22.985,21.12,.06,.032,'sumi');
 }
 for(const u of [-6,0,6])for(const v of [-6,0,6])t.c('Star point',u*1.17,v*1.23,23.01,.139,.037,'sumi');
 for(const [i,stones] of [[[6,6],[7,4],[4,5],[3,6],[-6,-6],[-6,5],[-5,4],[-4,6],[6,-7],[4,-4],[3,-6]],[[5,6],[5,5],[3,5],[2,6],[-7,6],[-5,5],[-4,5],[5,-6],[6,-5],[3,-3],[2,-5]]].entries()){
  const m=i?'shellStone':'blackStone';
  for(const [u,v] of stones)ball('Go stone',350+1.17*u,360+1.23*v,23.28,1.12,1.12,.63,m);
  const s=i?-1:1;
  const x=s*8,z=s*17.6;
  t.q('Go bowl',x,z,21.17,'woodDark',[[0,0],[1.96,0],[2.13,.15],[2.14,.37],[2.91,.74],[3.32,1.21],[3.6,1.86],[3.66,2.54],[3.6,2.94],[3.44,3.42],[3.19,3.86],[3.05,4],[2.89,3.98],[2.86,3.84],[3,3.16],[2.83,2.5],[0,2.5]]);
  hoop(350+x,360+z,25.13,3.04,'bronze',.057);
  hoop(350+x,360+z,21.56,2.15,'lacquer',.1);
  for(const [r,n,h,angle] of [[0,1,24,0],[1.14,6,24,0],[2.29,12,24,.03],[.71,3,24.56,.51],[1.88,9,24.55,.24],[1.09,5,25.05,.31]]){
   for(let j=0;j<n;j++){
    const a=angle+j*PI*2/n;
    const o=ball('Stone',350+x+r*cos(a),360+z+r*sin(a),h+.043*sin(j*6.61),1.1,1.1,.63,m);
    o.rotation.x=.18*sin(a*5);o.rotation.z=.22*cos(a*3);
   }
  }
  t.q('Turned lacquer lid',s*-.72,z,21.17,'lacquer',[[0,.87],[1.42,.78],[2.56,.47],[2.89,.25],[2.97,.05],[3.2,0],[3.36,.034],[3.39,.27],[3.21,.47],[2.96,.66],[2.46,.87],[1.97,1],[1.23,1.14],[.74,1.18],[0,1.19]]);
  hoop(350-s*.72,360+z,21.56,3.28,'bronze',.056);
  hoop(350-s*.72,360+z,22.29,1.36,'woodDark',.08);
  t.c('Lid inlay',s*-.72,z,22.38,.31,.048,'shellStone');
 }
 const side=frame(468.4,402,PI/2);
 for(const u of [-46,46])for(const v of [-5.3,5.3])side.b('Console upright',u,v,17.9,2.14,2.13,35.8,'woodDark',.22);
 side.b('Floating drawer',0,0,30.7,94,13,8.35,'woodPanel',.23);
 side.b('Console top',0,0,36.19,102,15.2,2.64,'wood',.24);
 for(const u of [-30,0,30]){
  side.b('Drawer face',u,6.92,30.6,29.51,1.1,7.5,'wood',.18);
  side.r('Bronze pull',u,7.5,31.3,u,8.79,31.3,.73,'brass');
 }
 vase(side,-22,0,37.51,1.14);vase(side,-10,2,37.51,.57,'ceramic');
 greenery(api,322,491,0,1.07);
 pendant(351,360,96.1,15.5,12.5);pendant(288,437,55.61,7.5,25,true);

 group('Dining');
 const c=frame(546,320);
 c.b('Recessed plinth',0,0,3,100,16,6,'woodDark');
 c.b('Buffet',0,0,21.75,106,18,32.54,'woodPanel',.31);
 c.b('Stone cap',0,0,38.65,106,20.2,1.38,'marble',.19);
 for(let i=0;i<4;i++){
  const x=-39.36+26.24*i;
  c.b('Silk inset',x,9.5,22,25.81,1.01,31,'straw',.11);
  for(const s of [-1,1]){
   c.b('Frame',x+12.32*s,10,22,1.46,1,31.34,'wood',.19);
   c.b('Frame',x,10,22+s*14.86,25.62,1,1.59,'wood',.13);
  }
  for(let j=-8;j<=8;j++)c.b('Reed',x+j*1.31,10.2,22,.28,.46,28.5,'woodPanel');
  c.r('Round pull',x+(i%2?-9:9),10,25,x+(i%2?-9:9),11.54,25,.91,'brass');
 }
 for(const u of [-51,51])c.b('Pier',u,0,60,1.95,17,41.4,'wood',.22);
 for(const h of [80.3,59.55])c.b('Serving shelf',0,0,h,104,18,1.51,'wood',.24);
 c.b('Silk back',0,-8.74,59,101,.84,41,'earth',.13);
 c.b('Under-shelf glow',0,4,78.92,68.2,.74,.51,'light');
 for(const [u,r] of [[-35,.89],[-23,.55],[4,1.14],[32,.8]])vase(c,u,0,60.32,r,u===4?'celadon':'ceramic');
 for(const u of [-40,-25,-10,25,39])for(let j=0;j<3;j++)vessel(c,u,0,39.35+j*1.58,5.48,u>0?'ceramic':'celadon');
 const d=frame(551,407);
 d.c('Circular pedestal foot',0,0,1.33,16.66,2.66,'woodDark',15.3);
 d.c('Recessed foot',0,0,3.1,12,1.47,'brass');
 d.c('Staved pedestal',0,0,18.4,9.5,30,'woodPanel',7.8);
 for(let i=0;i<32;i++){let a=i*PI/16;d.r('Reeding',9.48*cos(a),9.48*sin(a),3.61,7.81*cos(a),7.81*sin(a),32,.36,'wood')}
 d.c('Underplate',0,0,33.55,18,3.55,'woodDark',26);
 d.c('Round family table',0,0,35.7,30.5,2.46,'woodTop');
 hoop(551,407,36,30.5,'woodDark',.43);hoop(551,407,36.92,29.54,'brass',.11);
 d.c('Stone inset',0,0,36.94,13.2,.22,'marble');
 for(const [x,z,a] of seats){
  chair(x,z,a,true);
  const g=frame(551+(x-551)*23.1/chairRadius,407+(z-407)*23.1/chairRadius,a);
  g.c('Lacquer charger',0,0,37.14,6.43,.41,'lacquer');
  const [px,pz]=g.p(0,0,0);
  hoop(px,pz,37.34,6.29,'bronze',.059);
  vessel(g,0,0,37.36,4.09,'ceramic');vessel(g,-5.44,4.74,36.97,1.96,'celadon');
  g.b('Chopstick rest',7,2,37.32,2,.92,.76,'ceramic',.21);
  for(const u of [6.6,7.32])g.r('Chopstick',u,-5,37.1,u,5.4,38.14,.16,'woodDark');
 }
 vase(d,0,0,37.06,.68);
 const spray=[
  [[0,0,46],[.21,.15,49],[-1.4,.95,52.6],[-1.1,1.37,55.9],[-4,1,60],[-4.8,1.5,65.5]],
  [[-1.4,.95,52.6],[-4.2,2.1,54],[-8.1,1.2,56.6],[-10.7,1,56.97]],
  [[-4,1,60],[-7,-.29,62.23],[-7.8,-.6,64.4]],
  [[.21,.15,49],[2.57,.45,52.4],[6.18,-.11,54.1],[8,-.69,57.8],[11,-.48,60]],
  [[2.57,.45,52.4],[3.6,2,55.4],[3.58,2.2,57.12]]
 ];
 for(const [k,points] of spray.entries()){
  for(let i=1;i<points.length;i++){
   const [u,v,h]=points[i];
   d.r('Plum twig',...points[i-1],u,v,h,(k===0?.26:.16)-i*.018,'woodDark');
   if(i===1&&k===0)continue;
   if(i===points.length-1||i%2===0){
    ball('Calyx',...d.p(u,v,h),.48,.48,.59,'clay');
    for(let j=0;j<5;j++){
     const a=2*PI*j/5+k;
     ball('Plum petal',...d.p(u+.18*cos(a)+.12,v+.53*cos(a),h+.53*sin(a)),.42,.81,.85,'ceramic');
    }
    ball('Stamen',...d.p(u+.34,v,h),.37,.37,.41,'ochre');
   }else ball('Bud',...d.p(u,v,h),.68,.68,.87,'clay');
  }
 }
 scroll(api,frame(482.945,410,-PI/2));
 pendant(551,407,90.72,18,9.13);
}
