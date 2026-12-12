import {tableware} from './objects.mjs';
import {greenery,bouquet} from './botanical.mjs';
import {softGoods} from './upholstery.mjs';
// The two seating arrangements face in opposite directions, as in the plan.
export function living(api){
 const {THREE,group,box,ball,rod,cyl,mat,P,mesh}=api;
 const {soft,curtain,tube}=softGoods(api);
 const pi=Math.PI,cos=Math.cos,sin=Math.sin;
 function frame(x,z,a=0){
   const p=(u,v,h)=>[x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a),h];
   return {p,b:(n,u,v,h,w,d,t,k,r=0,b=0)=>box(n,...p(u,v,h),w,d,t,k,r,a+b),c:(n,u,v,h,r,t,k,rt=r)=>cyl(n,...p(u,v,h),r,t,k,rt),
   e:(n,u,v,h,w,d,t,k,b=0)=>ball(n,...p(u,v,h),w,d,t,k,a+b),
   r:(n,u,v,h,uu,vv,hh,r,k)=>rod(n,p(u,v,h),p(uu,vv,hh),r,k)};
 }
 function sofa(x,z,angle,cushion){
  const f=frame(x,z,angle);
  for(const u of [-42,42])for(const v of [-13,13])f.c('Spun foot',u,v,3.4,1.1,6.6,'ink');
  f.b('Walnut surround',0,0,8.1,99,37.4,4.8,'wood',1.4);
  f.b('Sofa padding',0,0,12.2,97,36.4,5.5,'sofa',2.1);
  f.b('Sofa back',0,-15.2,23,96,7.1,26,'sofa',2.4);
  for(const j of [-1,1]){
   f.b('Rounded armrest',j*45.6,0,20,8,37.8,20.4,'sofa',3.7);
   f.b('Timber arm cap',j*45.6,-1,30.3,6.8,30,.76,'wood',.36);
  }
  for(const j of [-1,0,1]){
   soft(f,angle,'Boxed seat',j*27.9,3.35,17.5,27.55,31.6,7.52,'sofa',2.3,.023,.01*j,0,.6);
   soft(f,angle,'Lumbar support',j*27.9,-9.95,29.2,27.4,9.8,23.2,'sofa',3.5,-.139,.01*j,0,.96);
  }
  soft(f,angle,'Terra linen pillow',-30.2,.5,30.5,19.5,6.9,20,cushion,2.75,-.29,-.23,-.14,1.61);
  soft(f,angle,'Herringbone pillow',29,.04,30.45,20.8,7.7,20.5,'taupe',3.18,-.22,.17,.36,1.53);
  soft(f,angle,'Boucle accent',19,5.6,27.75,20,6.7,13.5,'coralLight',2.22,-.25,.17,.1,1.3);
 }
 function lounge(x,z,a,color){
  const f=frame(x,z,a);
  for(const u of [-15.8,15.8]){
    tube(f,a,[[u,-14,1.6],[u,-3,1.6],[u,10.5,1.6],[u,12.8,2.2],[u,14,4.8],[u,14,22.7],[u,13.3,25.5],[u,10.7,26.7],[u,-10,26.7],[u,-13.5,25.9],[u,-14.7,23],[u,-14.7,5],[u,-14.6,1.6]],.65,'chrome','Bent chromed frame');
    f.r('Back upright',u,-12.6,13,u,-18,36,.61,'chrome');
    for(const j of [-1,1]){f.b('Glide',u,j*10,.78,1.6,4,.78,'ink',.3);f.c('Arm bolt',u,j*9,28.64,.33,.18,'brass');}
    f.b('Wood arm',u,.4,27.8,3.4,26.5,1.5,'wood',.65);
  }
  for(const v of [-12,12])f.r('Cross member',-16,v,13,16,v,13,.75,'ink');
  soft(f,a,'Sling seat',0,.5,16.6,29.8,29.95,6.02,color,2.22,-.09,0,0,.62);
  soft(f,a,'Seat back',0,-14.5,27.72,30.4,5.3,20.8,color,2.42,-.24,0,0,.69);
  f.b('Walnut crest rail',0,-18.1,36.5,33,2.6,2.3,'wood',1);
 }
 function plant(x,z,h=0,s=1){greenery(api,x,z,h,s)}
 function rug(x,z,w,d,theme){
   const f=frame(x,z);
   f.b('Flatweave',0,0,.38,w,d,.65,'rug',.28);
   for(const s of [-1,1])for(const j of [0,1]){
    f.b('Border',s*(w/2-3-j*1.3),0,.75,.42,d-6,.08,'seam');
    f.b('Border',0,s*(d/2-3-j*1.3),.75,w-6,.42,.08,'seam');
   }
   for(let i=0;i<3;i++)f.b('Inlaid stripe',-w*.36+3*i,0,.81,1.25,d-9,.09,i===1?'linen':theme);
   for(const s of [-1,1])for(let i=0;i<26;i++)f.b('Fringe',-w*.46+i*w*.92/25,s*(d/2+.75),.32,.53,2.4,.22,'linen');
 }
 function coffee(x,z,turn=0){
   const f=frame(x,z,turn);
   for(const j of [-14.5,14.5]){
    for(const v of [-14.5,14.5])f.r('Blackened tube',j,v,1.6,j,v,18,.61,'ink');
    f.r('Foot rail',j,-14.5,1.65,j,14.5,1.65,.61,'ink');
   }
   f.b('Lower tray',0,0,6.6,30,30,1.5,'wood',.55);
   f.b('Walnut coffee table',0,0,18.4,40,40,2.6,'wood',1.22);
   function book(u,v,h,w,d,t,col,ang,top){
    const local=frame(...f.p(u,v,0).slice(0,2),ang+turn);
    for(const sign of [0,1])local.b('Book cloth',0,0,h+.075+sign*(t-.15),w,d,.15,col,.055);
    local.b('Spine',-w*.5+.1,0,h+t/2,.21,d,t,col,.1);
    local.b('Page edges',0,0,h+t/2,w-.48,d-.5,t-.3,'cream',.09);
    if(top){
     local.b('Paper jacket',1,0,h+t+.012,w-2.2,d-.1,.026,'cream');
     local.c('Cover motif',1.1,-1,h+t+.043,2.41,.025,'coral');
     for(let j=0;j<4;j++)local.b('Letterpress line',1,2.05+j*.42,h+t+.044,6.3-j%2*1.48,.16,.02,'ink');
    }
   }
   book(-6.5,6,19.7,15,11.3,1.38,'teal',.155,false);
   book(-7,5,21.08,12,9.65,1.17,'coral',-.095,true);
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
 function screen(x,z,a){
   const f=frame(x,z,a);
   f.b('Display housing',0,0,60,71,2.3,41.6,'black',.95);
   f.b('Flat screen',0,1.26,60.3,69.7,.4,39.6,'screen',.19);
   f.b('Indicator',0,1.59,39.8,1.1,.2,.19,'light');
   for(const i of [-1,1])f.b('Timber stretcher',i*30,9,5.4,3,13,10.8,'woodDark',.5);
   f.b('Entertainment cabinet',0,9,15,82,17.8,16.2,'wood',.8);
   f.b('Shadow reveal',0,18.1,15,80.2,.7,14.6,'ink');
   for(let i=-1;i<=1;i++)f.b('Walnut front',i*26.6,18.6,15,26,.65,13.8,'wood',.3);
   f.b('Speaker',0,10,25.2,39,4.7,3.6,'ink',1.5);
   for(let j=0;j<3;j++)f.b('Art books',-29,9,24.15+j*1.52,12,8,1.48,['coral','cream','teal'][j],.22,.06*j);
   f.e('Stoneware',29,10,27.6,8,8,10,'ceramic');f.c('Vase neck',29,10,32.8,1.7,3.5,'ceramic');
 }
 function archPrint(x,z,a){
   const f=frame(x,z,a);
   f.b('Oak frame',0,0,79,63,1.65,43,'woodDark',.32);
   f.b('Mount',0,.85,79,61,.15,41,'cream');
   const art=new THREE.PlaneGeometry(55/P,35/P);
   mesh('Gouache on paper',art,x>800?'arcPrint':x>400?'bauPrint':'midPrint',...f.p(0,.94,79),a);
 }
 group('WestLounge');
 rug(342,366,125,153,'rust');sofa(292.5,364,-pi/2,'coral');lounge(344,296,.14,'coral');lounge(344,434,pi-.13,'taupe');coffee(346,365,.06);
 side(289.8,295,1);side(289.8,434,0);screen(475.1,418,pi/2);archPrint(267.5,360,-pi/2);
 const wallWood=(x,z,a,w)=>{
   const f=frame(x,z,a);
   f.b('Walnut dado',0,0,24.5,w,1.45,49,'wood',.23);
   f.b('Chair rail',0,1,49.7,w+1,2.3,1.5,'woodDark',.35);
   for(let j=1;j<6;j++)f.b('Dado joint',(j/6-.5)*w,.8,24.5,.25,.23,48.7,'woodDark');
 };
 wallWood(266.6,340,-pi/2,116);
 wallWood(878.1,511,pi/2,148);
 group('Dining');archPrint(484.5,414,-pi/2);group('WestLounge');
 plant(425,505,0,.99);plant(304,467,0,.96);
 group('EastLounge');
 rug(808,502,120,138,'teal');sofa(858.3,500,pi/2,'rust');lounge(810,435,-.18,'coral');coffee(808,501,-.045);
 side(862,431,0);side(862,570,1);screen(630,505,-pi/2);archPrint(877.5,502,pi/2);plant(665,557,0,1.03);
 // High rail and softly rippled curtains, set inside the actual window reveals.
 group('WindowsUpper');
 for(const [x,z,xx,zz,side] of [[113,40,186,40,1],[310,40,426,40,1],[949,40,1020,40,1],[650,669,844,669,-1],[286,498,456,585,-1],[157,433,219,465,-1],[40,89,40,161,-1],[933,687,1042,687,-1]]){
  const angle=Math.atan2(zz-z,xx-x),w=Math.hypot(xx-x,zz-z),f=frame((x+xx)/2,(z+zz)/2,angle);
  f.r('Track',-w/2-3,0,127,w/2+3,0,127,.66,'ink');
  for(const s of [-1,1]){
   curtain(f,angle,side,s,w,Math.min(26,w*.28));
  }
 }
}
