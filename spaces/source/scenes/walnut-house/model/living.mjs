import {tableware} from './objects.mjs';
import {walnutLounge} from './armchair.mjs';
import {greenery,bouquet} from './botanical.mjs';
import {softGoods} from './upholstery.mjs';
import {sectional,coffeeBase,mediaWall} from './family.mjs';
import {library} from './library.mjs';
import {floorLamp} from './floorlamp.mjs';
import {readerTable} from './readertable.mjs';
export function living(api){
 const {THREE,group,box,ball,rod,cyl,mat,P,mesh}=api;
 const {soft,curtain}=softGoods(api);
 const pi=Math.PI,cos=Math.cos,sin=Math.sin;
 function frame(x,z,a=0){
   const p=(u,v,h)=>[x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a),h];
   return {p,b:(n,u,v,h,w,d,t,k,r=0,b=0)=>box(n,...p(u,v,h),w,d,t,k,r,a+b),c:(n,u,v,h,r,t,k,rt=r)=>cyl(n,...p(u,v,h),r,t,k,rt),
   e:(n,u,v,h,w,d,t,k,b=0)=>ball(n,...p(u,v,h),w,d,t,k,a+b),
   r:(n,u,v,h,uu,vv,hh,r,k)=>rod(n,p(u,v,h),p(uu,vv,hh),r,k)};
 }
 function lounge(x,z,a,color){
  walnutLounge(api,frame(x,z,a),a,color,soft);
 }
 function plant(x,z,h=0,s=1){greenery(api,x,z,h,s)}
 function rug(x,z,w,d,theme){
   const f=frame(x,z);
   f.b('Flatweave',0,0,.38,w,d,.65,'rug',.28);
   for(const s of [-1,1])for(const j of [0,1]){
    f.b('Border',s*(w/2-3-j*1.3),0,.75,.42,d-6,.08,'seam');
    f.b('Border',0,s*(d/2-3-j*1.3),.75,w-6,.42,.08,'seam');
   }
   if(theme==='olive'){
    for(let i=0;i<3;i++)f.b('Inlaid stripe',w*.36+3*i,0,.81,1.25,d-9,.09,i===1?'linen':theme);
   }else{
    for(const s of [-1,1])for(const k of [0,1,2])f.b('Woven transverse line',0,s*(d*.5-9-1.6*k),.77,w-6,k===0?1.45:.54,.06,k===2?'taupe':'pine');
   }
   for(const s of [-1,1])for(let i=0;i<26;i++)f.b('Fringe',-w*.46+i*w*.92/25,s*(d/2+.75),.32,.53,2.4,.22,'linen');
 }
 function coffee(x,z,turn=0){
   const f=frame(x,z,turn);
   coffeeBase(api,f,turn);
   function book(u,v,h,w,d,t,col,ang,top){
    const local=frame(...f.p(u,v,0).slice(0,2),ang+turn);
    for(const sign of [0,1])local.b('Book cloth',0,0,h+.075+sign*(t-.15),w,d,.15,col,.055);
    local.b('Spine',-w*.5+.1,0,h+t/2,.21,d,t,col,.1);
    local.b('Page edges',0,0,h+t/2,w-.48,d-.5,t-.3,'cream',.09);
    if(top){
     local.b('Paper jacket',1,0,h+t+.012,w-2.2,d-.1,.026,'cream');
     local.c('Cover motif',1.1,-1,h+t+.043,2.41,.025,'pine');
     for(let j=0;j<4;j++)local.b('Letterpress line',1,2.05+j*.42,h+t+.044,6.3-j%2*1.48,.16,.02,'ink');
    }
   }
   book(-6.5,6,19.7,15,11.3,1.38,'teal',.155,false);
   book(-7,5,21.08,12,9.65,1.17,'pine',-.095,true);
   tableware(api).cup(frame(...f.p(7,-5,0).slice(0,2),turn+.58),turn+.58,19.7);
   bouquet(api,...f.p(-8.8,-9.2,19.7),.87);
 }
 function side(x,z,mode){
   cyl('Low plinth',x,z,1.1,8.5,1.6,'ink');cyl('Round pedestal',x,z,11,.84,20,'ink');
   cyl('Walnut side table',x,z,22.3,12.8,2.4,'wood');
   if(mode){cyl('Lamp foot',x,z,24.3,5,1.5,'brass');cyl('Lamp neck',x,z,31,.56,13,'ink');
     ball('Frost globe',x,z,40,13,13,13,'light');}
   else plant(x,z,23.5,.36);
 }
 function archPrint(x,z,a){
   const f=frame(x,z,a);
   f.b('Oak frame',0,0,79,63,1.65,43,'woodDark',.32);
   f.b('Mount',0,.85,79,61,.15,41,'cream');
   const art=new THREE.PlaneGeometry(55/P,35/P);
   mesh('Gouache on paper',art,x>800?'arcPrint':x>400?'bauPrint':'midPrint',...f.p(0,.94,79),a);
 }
 group('WestLounge');
 rug(354,374,151,159,'olive');
 sectional(api,frame,soft);coffee(359,347,.021);
 side(290.5,285.6,1);floorLamp(api,287,462,pi);
 mediaWall(api,frame);archPrint(267.5,354,-pi/2);
 const wallWood=(x,z,a,w)=>{
   const f=frame(x,z,a);
   f.b('Walnut dado',0,0,24.5,w,1.45,49,'wood',.23);
   f.b('Chair rail',0,1,49.7,w+1,2.3,1.5,'woodDark',.35);
   for(let j=1;j<6;j++)f.b('Dado joint',(j/6-.5)*w,.8,24.5,.25,.23,48.7,'woodDark');
 };
 wallWood(266.6,340,-pi/2,116);
 wallWood(878.1,511,pi/2,148);
 group('Dining');archPrint(484.5,414,-pi/2);group('WestLounge');
 plant(355,509,0,1.02);
 group('EastLounge');
 library(api);
 rug(742,504.5,148,142,'pine');
 lounge(771,466,1.21,'olive');
 lounge(773,544,1.946,'linen');
 readerTable(api,764.4,505,1.43);
 archPrint(877.5,502,pi/2);plant(849,555,0,1.09);
 // An articulated brass reading light behind the northern seat.
 const floor=frame(790,433,.85);
 floor.c('Counterweight',0,0,.89,7.26,1.71,'ink',7.18);
 floor.c('Brass step',0,0,1.98,3.6,.57,'brass',3.3);
 floor.r('Lamp post',0,0,2.21,0,0,63.31,.53,'ink');
 floor.r('Elbow',-1.2,0,63.31,1.2,0,63.31,1.21,'brass');
 floor.r('Cantilever',0,-5,61.24,0,21.8,72.4,.35,'brass');
 floor.r('Balance piston',0,-6,60.83,0,-1,62.92,.91,'ink');
 floor.r('Lamp hinge',0,21.8,72.4,0,21.8,69.2,.76,'brass');
 floor.c('Shallow enamel cone',0,21.8,66.47,6.59,6.4,'pine',2.39);
 floor.c('Brass rolled edge',0,21.8,63.29,6.61,.38,'brass');
 floor.c('Opal diffuser',0,21.8,63.07,6.21,.23,'light');
 // High rail and softly rippled curtains, set inside the actual window reveals.
 group('WindowsUpper');
 for(const [x,z,xx,zz,side] of [[113,40,186,40,1],[310,40,426,40,1],[949,40,1020,40,1],[650,669,844,669,-1],[286,498,419,566,-1],[157,433,219,465,-1],[40,89,40,161,-1],[933,687,1042,687,-1]]){
  const angle=Math.atan2(zz-z,xx-x),w=Math.hypot(xx-x,zz-z),f=frame((x+xx)/2,(z+zz)/2,angle);
  f.r('Track',-w/2-3,0,127,w/2+3,0,127,.66,'ink');
  for(const s of [-1,1]){
   curtain(f,angle,side,s,w,x===286&&s===1?11.5:Math.min(26,w*.28));
  }
 }
}
