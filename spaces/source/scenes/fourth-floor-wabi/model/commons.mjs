import {atDoor,baskets} from './household.mjs';
import {workshop} from './woodwork.mjs';
export function commons(api){
 const {group,box,cyl,rod,P,THREE:T,mesh}=api;
 const {frame,slab,lantern,vessel,spray}=workshop(api);
 const pi=Math.PI;
 group('Entry');
 // Keep the genkan visually distinct without introducing a physical step.
 box('Flamed stone genkan',806.9,264.12,.085,138.1,99.55,.17,'wetTiles');
 box('Flush oak threshold',806.9,213.76,.1,138.1,1.33,.2,'woodDark');
 box('Return threshold',738.7,264,.13,1.39,99,.24,'woodDark');
 const shoe=frame(875.8,258,pi/2);
 shoe.b('Recessed shoe plinth',0,10.5,3,95,20,6,'sumi',.1);
 shoe.b('Shoe cupboard shadow',0,11,59.3,98,21.6,107,'woodDark',.13);
 for(const sign of [-1,1]){
  shoe.b('Sliding lattice door',sign*24.45,22.45,59.3,48.51,1.12,106.7,'woodPanel',.12);
  for(let i=0;i<24;i++)shoe.b('Cypress batten',sign*(1.1+i*2.024),23.56,59.38,1.43,1.07,106.6,'cedar',.06);
  shoe.b('Iron pull',sign*4.1,24.31,53,1.13,.68,16,'sumi',.22);
 }
 shoe.b('Solid capping',0,12.4,113.63,98.74,24.42,1.45,'woodTop',.16);
 const seat=frame(795,302,pi);
 seat.b('Mud plaster behind bench',0,-10.8,57,78,2.31,114,'earth',.14);
 for(const x of [-33,33])seat.b('Bench trestle',x,0,10.1,3.1,19.8,20.2,'woodDark',.17);
 seat.b('Bench shelf',0,0,4.1,65,18.3,1.61,'wood',.15);
 seat.b('Bench light',11,9.4,17.94,39,.61,.29,'light',.08);
 seat.b('Light rail',0,8.54,18.51,67.7,1.22,1.12,'woodDark',.14);
 slab(seat,75,21,21.85,2.62,'woodTop');
 seat.s('Indigo seat cushion',12,.5,23.41,36,18.5,3.02,'blue',1.35,0,0,0,.32);
 // Thin upright screen has three open rails for scarves and hook pegs.
 for(let i=0;i<18;i++)seat.b('Vertical lattice',i*2.5-5,-8.55,65,.94,1.62,89,'woodDark',.1);
 for(const h of [33,82,108])seat.b('Lattice tie',16,-7.98,h,44.1,1.08,1.17,'woodDark',.07);
 for(let j=0;j<3;j++)seat.r('Turned hook',3+j*12.5,-8,82,3+j*12.5,-4.22,83,.66,'cedar');
 seat.b('Mirror backing',-22,-9.1,70,27,1.53,72,'woodDark',.29);
 seat.b('Full length mirror',-22,-8.23,70,25.55,.33,70.6,'mirror',.16);
 vessel(seat,-21,1,21.85,4.9,'sumi');
 atDoor(api,seat);
 group('Dining');
 baskets(api);
 const f=frame(545,407,pi/2);
 for(const x of [-30,30]){
  for(const s of [-1,1])f.r('Table splayed leg',x,s*16,0,x,s*9.8,32.9,1.82,'woodPanel');
  f.b('Table rail',x,0,32.1,4.4,34,2.16,'woodDark',.16);
 }
 f.b('Through stretcher',0,0,29.6,63,2.66,4.81,'woodPanel',.2);
 slab(f,87.4,40,35.8,2.78,'woodTop');
 for(const i of [-1,1]){
  const c=frame(545+i*14,407-i*21,pi/2*i);
  c.b('Linen placemat',0,0,35.91,17.5,10.91,.19,'oat',.09);
  vessel(c,-1,0,36,4.45,i===1?'clay':'celadon');
  vessel(c,5.4,2,36,2.32,'sumi');
  for(const j of [0,1])c.r('Pair of chopsticks',-7+j*.64,-4,36.17,-7+j*.72,5.55,36.17,.135,'woodDark');
 }
 spray(f,1,1,35.88,.64);
 const bench=frame(517.5,407,pi/2);
 for(const x of [-30,30])bench.b('Mortise end',x,0,10,3.25,17.1,20,'woodPanel',.16);
 bench.b('Central stretcher',0,0,8,64,2.81,2,'woodDark',.23);
 bench.b('Bench seat',0,0,20.58,80,19.5,2.29,'woodTop',.32);
 for(const x of [-26,0,26])bench.s('Woven pad',x,0,22.25,22,17,1.57,'tatami',.66,0,0,0,.19);
 for(const i of [-1,0,1]){
  const c=frame(575,407+i*29,pi/2);
  for(const x of [-8.6,8.6])for(const z of [-8.5,8.5])
   c.r('Round spindle',x*1.13,z*1.18,0,x,z,21.2,1.02,'woodPanel');
  c.b('Oak chair seat',0,0,21.39,22,21,1.58,'woodPanel',.61);
  c.b('Woven seat',0,0,22.31,19.4,18.4,.86,'tatami',.39);
  for(const x of [-8,-4,0,4,8])c.r('Back spindle',x,-9.16,21.3,x,-11.5,36,.65,'wood');
  const pts=Array.from({length:23},(_,j)=>new T.Vector3((j-11)/P,0,(j-11)**2*.025/P));
  const crest=mesh('Bent crest',new T.TubeGeometry(new T.CatmullRomCurve3(pts),28,1.05/P,12),'woodPanel',...c.p(0,-11.86,36.6),c.a);
  crest.scale.y=1.67;
 }
 const cupboard=frame(542,319);
 cupboard.b('Mizuya plinth',0,0,3,91,15,6,'sumi',.11);
 cupboard.b('Mizuya cabinet',0,0,22.5,97,18,34,'woodPanel',.23);
 for(let i=0;i<4;i++){
  cupboard.b('Sliding timber front',i*23.95-35.92,9.6,22.5,23.73,1.13,33.45,'wood',.14);
  cupboard.b('Recessed pull',i*23.95-43.97,10.2,24.9,1.28,.21,6.2,'woodDark',.09);
 }
 cupboard.b('Cedar counter',0,0,40.12,98,21,1.38,'woodTop',.17);
 // Backless dish cabinet forms a low screen to the passage behind.
 for(const h of [57,75])cupboard.b('Display shelf',-16,0,h,63,15.4,1.22,'woodPanel',.18);
 for(const u of [-47.1,-17,14.88])cupboard.b('Joinery upright',u,0,57.9,1.45,15.21,34.37,'woodPanel',.11);
 for(const u of [-39,-26,-7,6]){
  for(let j=0;j<3;j++)vessel(cupboard,u,0,40.83+1.3*j,4.37,u<0?'ceramic':'clay');
  vessel(cupboard,u,0,57.62,u<0?4.74:3.34,u<0?'sumi':'celadon');
 }
 spray(cupboard,33,0,40.82,.98);
 group('HighLights');lantern(545,407,87.3,17.21,20.6);
 group('WindowsUpper');
 for(const [x,z,w,a] of [[149.5,37.8,74,0],[368,37.9,117,0],[984,38,73,0],[37.8,125,73,pi/2],[985,686,107,0],[185,454.4,73,.475]]){
  const b=frame(x,z,a);
  // Split bamboo is backed by linen. Round the reeds on the room side
  // and wrap the lift tapes over the roll at the foot of each shade.
  b.b('Reed blind',0,0,108,w,.23,19,'tatami',.05);
  const side=z<200&&x>100?1:-1;
  for(let j=0;j<24;j++){
   const y=99.75+.753*j;
   b.r('Woven reed lip',-w*.5,side*.04,y,w*.5,side*.04,y,.252,j%5?'cedar':'woodLight');
  }
  b.r('Rolled bamboo',-w/2,0,98.6,w/2,0,98.6,1.27,'woodPanel');
  for(const u of [w*.32,-w*.32]){
   b.b('Braid',u,side*.32,108.3,.48,.14,18.5,'woodDark',.045);
   for(let j=0;j<16;j++){
    const pt=k=>b.p(u,1.3*Math.cos(k*pi/8),98.6+1.3*Math.sin(k*pi/8));
    rod('Braid on roll',pt(j),pt(j+1),.17,'woodDark');
   }
  }
  const end=side*.445*w;
  b.r('Braided pull',end,side*1.38,98.8,end,side*1.38,90,.082,'woodPanel');
  b.c('Cedar toggle',end,side*1.38,89.5,.46,1.6,'cedar',.32);
 }
}
