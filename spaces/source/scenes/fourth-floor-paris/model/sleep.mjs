import {drapery} from './sleep-drapery.mjs';
import {furniture} from './sleep-furniture.mjs';
const {PI,sin,cos}=Math,north=PI,east=-PI/2,west=PI/2;
export const sleepCameras={
 sw:[[133,299,1.30],[218,351,.96],20.2],
 nw:[[210,166,1.36],[123,92,.92],18.3],
 easel:[[198,104,1.49],[150,54,.92],27.5],
 bedroom:[[392,185,1.32],[391,75,.99],17.5],
 ne:[[943,92,1.43],[1033,154,.98],19.2],
 bay:[[941,605,1.28],[1056,520,1.09],19.68],
 nightbay:[[942,469,1.22],[1053,526,1.05],21],
 reading:[[937,597,1.26],[995,659,.73],23.41]
};
export const sleepBlocks=[
 [205,345,108,63],[246,302,19,18],[244.6,453,30,43],
 [93,150,69,104],[140,189,22,22],[146,54,86,31],[147,85,22,21],[241,100,30,75],
 [319,150,75,104],[283,74,30,63],[457,100,31,79],[425,101,24,22],[370,187,22,22],
 [997,184,80,104],[902,110,30,108],[1072,94,30,76],[1041,93,21,20],[1055,224,22,22],
 [1033,519,104,95],[1077,519,16,145],[1057,456,23,24],[1057,582,23,24],
 [902,525,30,113],[986,661,101,34],[1052,650,23,23]
];
export const sleepLamps=[
 ['客房陶灯','Cane room · Bedside',246,302,42.5/48.775,.23,1.61],
 ['花房床头灯','Florist room · Bedside',140,189,42.5/48.775,.24,1.68],
 ['秘书桌灯','Secrétaire · Desk lamp',449.48,74,53.5/48.775,.22,1.66],
 ['镜旁台灯','Vanity · Lamp',1072,68,53.5/48.775,.22,1.61],
 ['主卧北灯','Suite · North lamp',1057,456,42.5/48.775,.27,1.98],
 ['主卧南灯','Suite · South lamp',1057,582,42.5/48.775,.27,1.98],
 ['折窗边灯','Chaise · Lamp',1052,650,42.5/48.775,.18,1.64]
];
export function sleep(api){
 const {group,ball,mesh,P,THREE:T}=api;
 const {frame,coffer,mattress,table,lamp,stool,books,fillet,cartouche,panelling,chaise}=furniture(api);
 const signs=[-1,1];
 function night(x,z,a,key='porcelain',w=22){
  const f=frame(x,z,a);
  table(f,w,w,26,'ivory');
  lamp(f,0,0,26,key);
 }
 function ornament(f,h,s){
  f.r('Cameo backing',0,-.15,h,0,1.09,h,7.51*s,'ivory');
  cartouche(f,0,1.07,h,21*s,26*s,'gilt',.79,'powder');
  cartouche(f,0,1.44,h,18*s,23*s,'ivory',.42);
  // Small plaster cameo over the bed.
  f.r('Laurel stem',0,1.43,h-7*s,0,1.43,h+6*s,.31,'ivory');
  for(let i=0;i<3;i++)for(const side of signs){
   const leaf=ball('Laurel leaf',...f.p(side*2.32*s,1.38,h+(-3.8+i*3.89)*s),6.02*s,.55,2.29*s,'ivory',f.a);
   leaf.rotateZ(side*.51);
  }
 }
 function blossom(f,x,z,h,scale,azimuth,tilt,col){
  const {panel}=drapery(api,f),c=cos(tilt),s=sin(tilt);
  // Grow a whorl of concave petals from the calyx. Each lip curls back,
  // the outside petals opening further than the furled inner rings.
  for(let k=0;k<15;k++){
   const phase=k*2.39996+azimuth,g=k/14;
   panel('Cupped rose petal',col,6,4,(u,t)=>{
    const edge=(2*u-1)**2;
    const a=phase+(u-.5)*(1.2+t*.98)+.19*t;
    const r=scale*(.14*g+t*(.27+2.74*g)*(1-.25*edge)+.29*sin(PI*t)+.29*t**6);
    const rise=scale*(-.41+t*(3.9-1.63*g-.66*edge+.21*sin(phase))-.38*t**6);
    const along=r*cos(a-azimuth)*c+rise*s,across=r*sin(a-azimuth);
    return [x+along*cos(azimuth)-across*sin(azimuth),z+along*sin(azimuth)+across*cos(azimuth),
      h+rise*c-r*cos(a-azimuth)*s];
   });
  }
 }
 function bouquet(f,u,v,h,key,scale){
  const p=[[0,0],[4,0],[4.4,.57],[3.63,1.48],[2.35,2.35],[2.4,3.5],[4.81,5],[5.61,7.3],[5.57,8.3],[3.41,11],[3.8,12],[3.8,12.5],[3.21,12.5],[3.29,12],[2.84,10.9],[0,8.3]];
  f.q('Porcelain urn',u,v,h,key,p,scale);
  for(const [y,r] of [[.49,4.37],[3.22,2.47],[11.96,3.82]]){
   f.c('Gilt glaze band',u,v,h+y*scale,r*scale,.17,'gilt');
  }
  for(const j of [0,1,2,3,4,5,6]){
   const a=j*PI*2/6+.44,r=j===6?0:scale*(7+1.32*sin(5*j));
   const x=u+r*cos(a),z=v+r*sin(a),y=h+scale*(j===6?29:22+2.91*sin(j*3.7));
   const U=u+.17*(x-u),V=v+.17*(z-v);
   f.r('Stem',u,v,h+9*scale,U,V,h+13.1*scale,.144*scale,'moss');
   f.r('Stem',U,V,h+13.1*scale,x,z,y,.139*scale,'moss');
   const col=['rose','wine','ivory'][j%3];
   blossom(f,x,z,y,scale*(.87+.17*sin(j*7)),a,.7+.32*cos(j*11),col);
   for(let k=0;k<3;k++){
    const angle=a+k*2.23,t=.3+.16*k,L=scale*(4.9+sin(k+j*1.73));
    drapery(api,f).panel('Rose leaflet',k===1?'leaf':'moss',4,6,(u,v)=>{
     const breadth=L*.29*sin(PI*v)**.81*(2*u-1);
     return [U+(x-U)*t+v*L*cos(angle)-breadth*sin(angle),
      V+(z-V)*t+v*L*sin(angle)+breadth*cos(angle),
      (h+13.1*scale)*(1-t)+t*y+2.42*v+.69*sin(v*PI)+.45*Math.abs(2*u-1)*sin(PI*v)];
    });
   }
  }
 }
 group('Bedroom01');
 const cane=frame(205,345,west);
 mattress(cane,57,'guest','stripe');
 const guestWall=frame(259.53,345,west);
 panelling(guestWall,0,77);
 ornament(guestWall,85,1.08);
 coffer(frame(244.6,453,west),40,2,'walnut');
 night(246,302,west,'sage',18);
 group('Bedroom02');
 const flor=frame(93,150,north);
 mattress(flor,61,'flowers','rose');
 panelling(frame(93,204.21,north),0,76);
 ornament(frame(93,204.21,north),81,1);
 night(140,189,north,'rose');
 coffer(frame(241,100,west),71,3,'ivory');
 const florist=frame(146,54);
 table(florist,85,31,36,'ivory');
 stool(frame(147,85,north+.15),'stripe');
 bouquet(florist,-20,0,36,'porcelain',1.11);
 // Secateurs, cut stems, string and florist paper.
 florist.b('Brown florist paper',14,0,36.08,30,24,.16,'book',0,.05);
 for(let i=0;i<5;i++){
  const x=1+2.3*i,z=-2.2-1.36*i;
  florist.r('Rose cutting',24+.96*sin(i),5.4-i*1.25,36.45,x,z,36.53,.16,'leaf');
  blossom(florist,x,z,36.88,.46,PI+.44+.08*i,.61,i%2?'rose':'wine');
  const leaf=ball('Cut leaf',...florist.p((x+24)*.5,(z+5.4-i*1.25)*.5,36.55),3.8,1.19,.38,'leafLight',-.4);
  leaf.rotateZ(.15);
 }
 for(const side of signs){
  const loop=mesh('Secateurs loop',new T.TorusGeometry(1.57/P,.21/P,6,24),'gilt',...florist.p(12+side*1.52,9,36.43));
  loop.rotation.x=PI/2;
  florist.r('Bow',12+side*1.45,8,36.43,12,5.65,36.44,.23,'gilt');
  florist.b('Secateurs blade',12-side*.58,3.37,36.47,.55,4.98,.18,'steel',.08,-side*.23);

 }
 florist.c('Secateurs pin',12,5.65,36.63,.42,.52,'gilt');
 const spool=drapery(api,florist);
 spool.cord('Linen string','honey',[[30,-2,37.73],[29,.25,36.15],[30,3.34,36.1],[32.57,6.1,36.11],[31.23,9.74,36.1]],.105,24);
 for(let j=0;j<12;j++)florist.c('Winding',33,-2,36.3+j*.38,3.08,.25,'honey');
 florist.c('Twine spool',33,-2,38.45,3,4.9,'cane');
 florist.c('Spool core',33,-2,40.6,.96,1.4,'walnut');
 group('Bedroom03');
 mattress(frame(319,150,north),68,'writer','powder');
 panelling(frame(319,204.21,north),0,78);
 coffer(frame(283,74,east),59,2,'walnut');
 table(frame(370,187,north),22,22,26,'walnut');
 books(frame(370,187,north),0,0,26,3);
 const desk=frame(457,100,west);
 table(desk,78,30,37);
 stool(frame(425,101,east+.14),'velvet');
 desk.b('Morocco writing mat',0,6,37.11,40,15,.22,'leafDark',.1);
 desk.b('Secretaire crown',0,-7,69,78,15,2.2,'walnut',.42);
 desk.b('Secretaire back',0,-13,52,76,2,31,'woodDark');
 for(const i of [-37,-12,12,37])desk.b('Pigeonholes',i,-7,52,1.42,13,31,'walnut',.26);
 for(const h of [47.1,57.51])desk.b('Letter shelf',0,-7,h,74,13,1.16,'walnut');
 for(let j=0;j<3;j++)for(const i of [-1,0,1]){
  if(i<0&&j===0)continue;
  if((j+i+2)%3===0){books(desk,i*24,-6,47.68+(j-1)*10.41,3);continue}
  desk.b('Document drawer',i*24,-1,42.09+j*10.41,22,1.39,8.26,'woodPanel',.19);
  fillet(desk,i*24,-.27,42.09+j*10.41,20,6,'gilt');
  desk.r('Oval pull',i*24,-.41,42.09+j*10.41,i*24,1.31,42.09+j*10.41,.92,'gilt');
 }
 desk.b('Letter',0,6.6,37.27,13.5,10,.12,'paper',0,.14);
 for(let i=0;i<5;i++)desk.b('Ink',0,4+i*1.21,37.35,8+.58*sin(i*3),.15,.05,'ink',0,.14);
 desk.r('Fountain pen',-10,10,37.53,-13,2,37.53,.35,'ebony');
 desk.r('Pen ferrule',-12.71,2.77,37.54,-13,2,37.54,.387,'gilt');
 desk.r('Nib',-13,2,37.54,-13.36,1.04,37.56,.17,'gilt');
 desk.r('Pen clip',-10,10,37.88,-10.95,7.43,37.88,.1,'gilt');
 for(const [x,w,d] of [[0,38,13],[0,37,12]]){
  for(const s of signs){
   desk.b('Leather tooling',x+s*w/2,6,37.24,.09,d,.04,'gilt');
   desk.b('Leather tooling',x,6+s*d/2,37.24,w,.09,.04,'gilt');
  }
 }
 desk.c('Inkwell',15,4,38.54,1.98,2.77,'ink');
 desk.c('Cap',15,4,40.18,1.97,.49,'gilt');
 lamp(desk,-26,7.52,37,'moss');
 group('Bedroom04');
 mattress(frame(997,184,north),73,'rose','rose');
 panelling(frame(997,238.66,north),0,89);
 ornament(frame(997,238.66,north),88,1.31);
 coffer(frame(902,110,east),104,4,'ivory');
 const bedside=frame(1055,224,north);
 table(bedside,22,22,26,'ivory');
 books(bedside,0,0,26,2);
 const vanity=frame(1072,94,west);
 table(vanity,74,27,37,'ivory');
 lamp(vanity,-26,0,37,'rose');
 stool(frame(1041,93,east),'velvet',false);
 for(const s of signs){
  vanity.r('Mirror pier',s*16,-6,37,s*16,-6,65,1,'gilt');
  vanity.r('Pivot',s*16,-6,62,s*12.8,-6,62,.83,'gilt');
  vanity.c('Pier cap',s*16,-6,65,1.52,1.56,'gilt',.83);
 }
 cartouche(vanity,0,-6,62,27,37,'gilt',1.19,'mirror');
 cartouche(vanity,0,-5.42,62,25,34.8,'walnut',.44);
 for(let j=0;j<3;j++){
  const x=19+j*5.61,z=j%2?-3:1,h=5+j;
  vanity.b('Eau de parfum',x,z,37+h/2,4.7,4.41,h,['powder','rose','cream'][j],1.08);
  vanity.b('Label',x,z+2.2,37+h/2,3,.21,2,'paper');
  vanity.b('Label line',x,z+2.315,37+h/2,1.97,.05,.18,'gilt');
  vanity.c('Bottle ferrule',x,z,37+h,1.79,.36,'gilt');
  vanity.c('Atomizer neck',x,z,37.42+h,1.1,.93,'gilt');
  vanity.c('Stopper',x,z,38.64+h,1.71,1.47,'walnut');
 }
 vanity.c('Powder box',0,6,39.11,4.38,4.2,'rose');
 vanity.c('Bronze rim',0,6,41.26,4.47,.41,'gilt');
 vanity.c('Powder box lid',0,6,41.61,4.32,.42,'rose',4.01);
 vanity.c('Lid jewel',0,6,41.95,.87,.44,'gilt',.56);
 group('Bedroom05');
 mattress(frame(1033,519,west),88,'suite','powder');
 for(const s of signs){
  panelling(frame(1088.71,519+s*49,west),0,25,105);
  night(1057,519+s*63,west);
 }
 coffer(frame(902,525,east),110,4,'ivory');
 chaise(frame(986,661,north));
 night(1052,650,north,'powder');
}
