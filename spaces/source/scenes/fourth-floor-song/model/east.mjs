import {tailor} from '../../fourth-floor-wabi/model/seating.mjs';
import {inkAndTea, guqin, brushwood} from './east-objects.mjs';
const {cos,sin,PI}=Math;

// North aisle, x=720 and z=383, continues past the central display to Suite 5.
// All dimensions below are in drawing units (48.775 to the metre).
export const eastBlocks=[
 [865,241,20.9,126],[789,309,91,6],[774,297,52,20],[825,298,20,20],
 [748,588,117,44],[723,553,27,28],[773,553,27,28],
 [723,623,27,28],[773,623,27,28],
 [657,486,22,78],[680,486,19,29],[636,505,14,128],
 [866,511,23,132],[851,640,16,16]
];
export const eastCameras={
 east:[[722,369,1.55],[760,565,1.07],19],
 tea:[[655,566,1.29],[759,596,.96],23],
 detailtea:[[797,558,1.36],[773,586,.871],34.5],
 listening:[[830,414,1.5],[704,553,1.03],18],
 studio:[[706,458,1.32],[656,486,.73],29],
 alcove:[[763,488,1.42],[866,511,1.12],25],
 entry:[[709,232,1.5],[799,283,1.08],18]
};
export const eastLamps=[
 ['书茶绢灯','Tea · Silk pendant',748,588,1.83,.61,2.7,1.62],
 ['琴案灯','Qin · Table lamp',643,450,1.18,.19,1.45],
 ['博古架灯','Gallery shelves',860,511,1.91,.29,1.8],
 ['窗前立灯','Window · Standing lamp',851,640,1.01,.21,1.6],
 ['玄关灯','Entrance · Sconce',824,301,1.45,.21,1.52]
];

function studioTools(api){
 const sew=tailor(api,'song');
 const {THREE:T,P,box,ball,mesh,cyl,rod}=api;
 return (x,z,a=0)=>{
  const p=(u,v,h)=>[x+cos(a)*u-sin(a)*v,z+sin(a)*u+cos(a)*v,h];
  const place=(n,g,m,u,v,h)=>mesh(n,g,m,...p(u,v,h),a);
  return {
   p,place,s:(...args)=>sew({p,a},...args),
   b:(n,u,v,h,w,d,t,m,r=0,offset=0)=>box(n,...p(u,v,h),w,d,t,m,r,a+offset),
   c:(n,u,v,h,r,t,m,rt=r)=>cyl(n,...p(u,v,h),r,t,m,rt),
   e:(n,u,v,h,w,d,t,m,ang=0)=>ball(n,...p(u,v,h),w,d,t,m,a+ang),
   line:(n,A,B,r,m)=>rod(n,p(...A),p(...B),r,m),
   turn:(n,u,v,h,path,m,segments=32)=>place(n,new T.LatheGeometry(path.map(([r,y])=>new T.Vector2(r/P,y/P)),segments),m,u,v,h),
   curve:(n,points,r,m,closed=false)=>place(n,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(([u,v,h])=>new T.Vector3(u/P,h/P,v/P)),closed),Math.max(points.length*3,16),r/P,7,closed),m,0,0,0),
   ring(n,u,v,h,r,t,m){place(n,new T.TorusGeometry(r/P,t/P,9,72),m,u,v,h)}
  };
 };
}

function desk(f,w,d,h){
 const dx=w/2-8,dz=d/2-2.65,side=dx-1;
 f.b('Inset table core',0,0,h-1.27,w-1.2,d-1.2,1.75,'woodDark',.24);
 f.b('Mitred rim',0,0,h-.49,w,d,.97,'wood',.2);
 f.b('Inset chestnut panel',0,0,h-.08,w-4,d-3,.18,'woodTop',.07);
 for(const s of [-1,1]){
  f.b('Copper reveal',0,s*(d/2-1),h-.98,w-1,.28,.36,'brass',.05);
  f.b('Waisted apron',0,s*dz,h-3.34,w-5,1.32,2.95,'woodDark',.12);
  f.b('Double stretcher',s*dx,0,7,1.75,d-4.7,2.1,'wood',.14);
  f.b('High stretcher',s*dx,0,10,1.51,d-4.7,1.62,'wood',.11);
  f.b('Long shoe',s*dx,0,1.33,3.42,d-1.7,2.24,'woodDark',.46);
  for(const e of [-1,1]){
   f.b('Trestle',s*dx,e*dz,h/2,2.51,2.43,h-2.5,'wood',.31);
   f.b('Bronze foot',s*dx,e*dz,.4,3.37,3,.8,'brass',.1);
   f.curve('Curved spandrel',[[s*side,e*dz,h-11],[s*(side-1),e*dz,h-7],[s*(side-4),e*dz,h-5],[s*(side-8),e*dz,h-4.1]],.61,'wood');
  }
 }
}
function chair(f){
 for(const s of [-1,1]){
  for(const t of [-1,1]){
   f.line('Tapered post',[s*10,t*9.7,.1],[s*9,t*8,20.3],.91,'woodDark');
   f.c('Foot ferrule',s*10,t*9.7,.54,.97,1.08,'brass');
  }
  f.line('Cross tie',[s*9.7,-9.3,6.6],[s*9.7,9.3,6.6],.62,'wood');
  f.line('Seat stretcher',[-9.65,s*9.15,s===1?7:9],[9.65,s*9.15,s===1?7:9],.69,'wood');
  f.line('Back post',[s*9,-8,20],[s*10,-10.5,40.8],.86,'wood');
  f.line('Arm support',[s*9,8,20],[s*11,7.5,31],.73,'wood');
  f.e('Arm return',s*11,10,30.7,1.88,1.88,1.88,'wood');
  f.e('Raised crest',s*13,-8.4,41.6,2.26,2.26,2.26,'woodDark');
  f.curve('Cranked arm',[[s*10,-10.5,33.2],[s*11,-6,32],[s*11.8,5,31.6],[s*11,10,30.7]],.94,'wood');
 }
 f.b('Seat rim',0,0,20.14,23,21.6,2.02,'wood',.6);
 f.s('Seat cushion',0,.23,21.86,20.56,19.6,1.82,'linen',.85,0,0,0,.31);
 f.curve('Yoke rail',[[-13,-8.4,41.6],[-10,-10.5,41],[0,-12.8,42.1],[10,-10.5,41],[13,-8.4,41.6]],1.13,'woodDark');
 for(const u of [-2.4,-1.2,0,1.2,2.4])f.curve('S-curved splat',[[u,-9.6,21],[u,-8.5,27],[u,-11.15,35],[u,-12.6,42]],.67,'wood');
 f.e('Splat medallion',0,-10.65,35,3.31,.64,3.31,'lacquer');
 f.ring('Brass inlay',0,-10.42,35,1.53,.11,'brass');
}

function gallery(F){
 const f=F(866,511,PI/2);
 f.b('Library rear',0,-10.55,55,131,.91,109,'woodPanel',.15);
 f.b('Pale silk backing',0,-9.93,65,78,.24,79,'paper');
 for(const x of [-64,-38.5,38.5,64])f.b('Library upright',x,0,54.9,1.72,21,109,'wood',.14);
 for(const h of [4,29,104.9,109])f.b('Shelf',0,0,h,131,22,1.92,'wood',.13);
 for(const s of [-1,1]){
  for(const h of [54,79])f.b('Book ledge',s*51,0,h,24,21,1.4,'wood',.15);
  for(let i=0;i<3;i++){
   const x=s*(10.6+i*21.36);
   f.b('Low closed storage',x,9.5,16.5,21.18,1.48,22.82,'woodPanel',.14);
   f.b('Inset bronze edge pull',x,10.44,25.8,5,.53,.47,'brass',.11);
  }
  for(let j=0;j<6;j++){
   const u=51*s;
   f.b('Stitched volume',u,1,55.43+j*1.5,15.1,11.1,1.44,j%2?'teal':'slate',.16);
   f.b('Folded paper',u,6.55,55.43+j*1.5,14.2,.27,.87,'book');
  }
  for(let j=0;j<6;j++){
   const u=51*s-7.6+3*j;
   f.b('Codex',u,1,37.95,2.87,10,15.93,['book','slate','olive'][j%3],.09);
   f.b('Title cartouche',u,6.08,41.51,1.6,.17,5,'cream');
  }
  f.turn('Celadon pot',51*s,2,79.7,[[0,0],[2.5,0],[2.5,.8],[5,4],[5.25,6],[3.1,7],[2.3,7.7],[2.4,10],[2.8,10.3],[2.15,10.3],[1.9,9],[0,8]],'celadon');
 }
 // A shallow round display with real depth between front and rear fillets.
 f.ring('Circular lightwell',0,-8.76,66.8,35.56,1.17,'woodDark');
 f.ring('Inner bronze bead',0,-7.99,66.8,34.51,.27,'brass');
 for(const u of [-12,12])f.b('Cornice return',u,-2.71,93.6,1.1,15.05,.94,'bronze',.16);
 f.b('Lit cornice',0,6,93.6,30,4,1.55,'woodTop',.28);
 f.b('Recessed glass',0,6.1,92.78,25.4,3.1,.49,'light',.23);
 for(const s of [-1,1])f.curve('Shelf bracket',[[37.9*s,4,36],[37*s,4,39],[34*s,4,42],[28*s,4,44.53]],.67,'woodDark');
 f.b('Bridged shelf',0,1,45,75.45,16.4,1.43,'woodTop',.17);
 brushwood(f,-9,1,45.72,1.12);
 f.turn('Honed stone dish',16,3,45.72,[[0,0],[3,0],[7,2],[7,2.4],[3.3,.7],[0,.7]],'sumi');
}
function entry(F){
 const cabinet=F(865,241,PI/2);
 cabinet.b('Set back plinth',0,-2.65,3.24,120,13.7,6.48,'lacquer',.24);
 cabinet.b('Brass plinth bead',0,4.21,5.1,119.62,.33,.34,'bronze',.07);
 cabinet.b('Suspended shoe case',0,-.2,54.6,126,20,97.3,'wood',.18);
 for(const u of [-47.1,-15.7,15.7,47.1]){
  cabinet.b('Framed shoe door',u,10.03,54.6,31.17,1.25,96.8,'woodPanel',.13);
  const pull=u-Math.sign(u)*12.5;
  cabinet.b('Lacquered escutcheon',pull,10.72,50,2.51,.27,14.16,'lacquer',.13);
  for(const h of [45,55])cabinet.c('Handle pad',pull,11.45,h,.52,1.21,'bronze').rotateX(PI/2);
  cabinet.b('Bronze tongue',pull,12.06,50,.87,.78,12,'brass',.24);
  for(const s of [-1,1])cabinet.b('Door stile',u+14.8*s,10.69,54.6,.93,.39,96.6,'wood',.16);
 }
 const f=F(789,309,PI);
 f.b('Light lime panel',0,-2.62,56,91,1.15,111.98,'earth',.08);
 for(const h of [3,31,103,112])f.b('Screen transom',0,0,h,91,2,2.15,'woodDark',.18);
 for(const u of [-44.3,-26.5,26.5,44.3]){
  f.b('Screen post',u,0,56,1.96,2.14,112,'wood',.12);
  for(const j of [-1,1])f.b('Thin brass inlay',u+j*.61,1.09,57,.16,.14,108,'brass');
 }
 for(const s of [-1,1]){
  for(let y=0;y<4;y++){
   const x=s*35.4,h=40+y*17.83;
   for(const k of [-1,1]){
    f.line('Openwork diamond',[x,0,h-8.86],[x+k*8.64,0,h],.51,'wood');
    f.line('Openwork diamond',[x,0,h+8.86],[x+k*8.64,0,h],.51,'wood');
   }
  }
 }
 f.line('Mirror backing',[0,-2.23,69],[0,-.79,69],22.91,'lacquer');
 f.ring('Inner mirror bead',0,.25,69,21.48,.26,'bronze');
 f.ring('Mirror rim',0,0,69,22.6,1.04,'brass');
 f.line('Polished disc',[0,-1,69],[0,.25,69],22.35,'mirror');
 f.b('Bench rail',15,12,20,51,19,2.61,'wood',.47);
 for(const x of [-8,38])f.b('Black lacquer foot',x,12,9.5,2.51,18,19,'woodDark',.3);
 for(let i=0;i<5;i++)f.b('Shoe shelf slat',15,5.4+i*3.3,5,46,2.6,1.48,'woodTop',.32);
 f.b('Bronze bench bead',15,21.44,19.8,49.88,.23,.22,'bronze',.09);
 f.s('Bolster seat',16,12,22.45,43,16.88,2.61,'linen',1.19,0,0,0,.31);
 f.c('Stone drift pedestal',-36,11,16,9.5,32,'slate',8);
 f.c('Plinth cap',-36,11,32.36,9,.76,'brass');
 brushwood(f,-36,11,32.74,.66);
 f.b('Lamp wall plate',-35,-1.72,81,5.24,.78,6.4,'bronze',.26);
 for(const h of [62.37,78.95])f.c('Sconce binding',-35,8,h,3.144,.26,'bronze');
 f.b('Wall lamp arm',-35,3.44,81,1.38,10.77,1.07,'brass');
 f.c('Warm glass column',-35,8,70.72,3.08,18.85,'light');
 for(const h of [61.06,80.39])f.c('Wall lamp cap',-35,8,h,3.33,.7,'brass');
}

export function east(api){
 const {group,cyl,box}=api,F=studioTools(api);
 group('Entry');entry(F);
 group('EastLounge');
 gallery(F);
 const book=F(636,505,-PI/2);
 book.b('Scroll chest',0,0,18,128,12.6,32,'woodPanel',.23);
 for(const u of [-48,-16,16,48]){
  book.b('Map drawer',u,6.47,18,31.52,1.11,31.21,'wood',.13);
  book.b('Brass grip',u,7.24,28.4,6,.88,.62,'brass',.08);
 }
 book.b('Chest cap',0,.5,34,129,14,1.73,'woodTop',.17);
 for(const j of [-1,1])book.b('Chest shoe',j*60,0,1.5,3.4,11.9,3,'woodDark',.13);
 for(let j=0;j<4;j++){
  book.c('Mounted scroll',-51+j*4.9,1,47.27,2.28,24.84,'paper');
  book.c('Scroll finial',-51+j*4.9,1,60.31,1.12,1.5,'wood');
  book.c('Silk binding',-51+j*4.9,1,51,2.37,1,'teal');
 }
 const d=F(657,486,-PI/2);
 desk(d,78,22,32.8);guqin(api,d);
 const bench=F(680,486,-PI/2);
 for(const u of [-10.3,10.3])bench.b('Qin seat leg',u,0,10.6,2.51,15.8,21.2,'wood',.25);
 bench.b('Qin seat rail',0,0,7,23,1.3,2.11,'woodDark',.11);
 bench.b('Qin seat',0,0,21.5,29,18.7,2.3,'woodDark',.5);
 bench.s('Qin silk pad',0,0,23,25.3,16.5,1.42,'teal',.7,0,0,0,.31);
 group('TeaRoom');
 desk(F(748,588),117,44,37.1);
 for(const x of [723,773]){
  chair(F(x,553));chair(F(x,623,PI));
 }
 inkAndTea(api,F);
 // Slender bronze lamp and a soft glow at the window.
 cyl('Stone base',851,640,1.11,7.57,2.22,'slate');
 cyl('Bronze stem',851,640,23,.7,42,'brass');
 cyl('Silk standing light',851,640,49.25,7.4,18,'light',6.75);
 cyl('Porcelain table lamp plinth',639,450,36,4.2,2.27,'celadon');
 cyl('Lamp reach',639,450,44,.58,15,'brass');
 box('Lamp reach',641,450,51,5.14,1.24,1.13,'brass',.1);
 cyl('Silk light',643,450,57.55,5.8,13,'light',4.84);
 for(const [x,z,h,R] of [[851,640,49.25,7.4],[643,450,57.55,5.8]]){
  const big=x===851;
  for(const s of [-1,1])cyl('Bronze welt',x,z,h+s*(big?9:6.5),R+(s===1?(big?-.49:-.78):.23),.67,'brass');
 }
 group('HighLights');
 for(const x of [729,767]){
  cyl('Rose',x,588,135.7,2.48,1.6,'woodDark');
  cyl('Pendant flex',x,588,116,.147,40,'sumi');
 }
 box('Horizontal silk lantern',748,588,89.25,55,13.7,12.3,'light',1.74);
 for(const s of [-1,1]){
  box('Pendant trim',748,588,89.25+s*6.19,55.2,13.8,1.16,'woodDark',.48);
  box('Pendant fillet',748,588,89.25+s*5.45,54.96,13.73,.37,'brass',.13);
 }
 for(const x of [724,726,770,772])box('Lantern rib',x,588,89.25,.51,13.95,11.31,'woodDark',.13);
}
