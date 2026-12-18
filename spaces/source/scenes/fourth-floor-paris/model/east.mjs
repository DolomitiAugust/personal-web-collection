import {softGoods} from '../../fourth-floor-milano/model/upholstery.mjs';
import {greenery,bouquet} from '../../fourth-floor-milano/model/botanical.mjs';
import {piano,pianoPose} from './east-piano.mjs';
import {winterGarden,readingSeats} from './east-garden.mjs';

const {cos,sin,PI}=Math,sides=[-1,1];
const [x,z,a]=pianoPose;
export const eastBlocks=[
 [x,z,72,81,a],[x-53*sin(a),z+53*cos(a),29,17,a],
 [692,470,17,17],[748,618,33.5,33.5],...readingSeats.map(([x,z,a])=>[x,z,31,32,a]),
 [654,609,22,22],[843,625,20,20],[831,591,14,14],
 [868,501,21,144],[799,302,54,22],[866,235,18,113],[833,292,13,13]
];
export const eastCameras={
 east:[[636,391,1.54],[766,521,1.02],18.8],
 listening:[[675,369,1.52],[762,511,1.03],19.5],
 tea:[[663,568,1.31],[762,619,.996],22.8],
 detailtea:[[735,581,1.32],[748,617,.72],35.1],
 studio:[[710,411,1.32],[749,476,.93],31.2],
 alcove:[[808,564,1.39],[871,500,1.21],20.8],
 entry:[[703,220,1.52],[813,292,1.06],18.5]
};
export const eastLamps=[
 ['冬园吊灯','Conservatory · Opal pendant',748,618,1.97,.53,2.56,1.65],
 ['琴谱灯','Piano · Reading lamp',692,470,1.31,.28,1.79,1.09],
 ['藏书柜灯','Books · Gallery lamp',854,501,2,.29,1.68,1.88],
 ['冬园落地灯','Conservatory · Floor lamp',831,591,1.43,.24,1.71,1.17],
 ['玄关壁灯','Entrance · Sconce',766,306,1.67,.35,1.91,1.51]
];

// Face the local +v axis. All lengths use the plan grid (48.775 per metre).
function ateliers(api){
 const {THREE:T,P,box,rod,ball,cyl,mesh}=api;
 return (x,z,a=0)=>{
  const p=(u,v,h)=>[x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a),h];
  const place=(name,g,m,u,v,h)=>mesh(name,g,m,...p(u,v,h),a);
  return {p,a,place,
   b:(name,u,v,h,w,d,t,m,r=0,angle=0)=>box(name,...p(u,v,h),w,d,t,m,r,a+angle),
   line:(name,start,end,r,m)=>rod(name,p(...start),p(...end),r,m),
   c:(name,u,v,h,r,t,m,top=r)=>cyl(name,...p(u,v,h),r,t,m,top),
   e:(name,u,v,h,w,d,t,m,angle=0)=>ball(name,...p(u,v,h),w,d,t,m,a+angle),
   turn:(name,u,v,h,m,path,n=32)=>place(name,new T.LatheGeometry(path.map(([r,y])=>new T.Vector2(r/P,y/P)),n),m,u,v,h),
   ring:(name,u,v,h,r,t,m)=>place(name,new T.TorusGeometry(r/P,t/P,7,56),m,u,v,h),
   tube:(name,pts,r,m,closed=false)=>place(name,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([u,v,h])=>new T.Vector3(u/P,h/P,v/P)),closed),Math.max(18,pts.length*3),r/P,7,closed),m,0,0,0),
   panel:(u,v,h,w,t,m,k=.65)=>{
    for(const s of sides){
     box('Panel stile',...p(u+s*(w-k)/2,v,h),k,k,t,m,.13,a);
     box('Panel rail',...p(u,v,h+s*(t-k)/2),w-k*2,k,k,m,.13,a);
    }
   }
  };
 };
}
function library(F){
 const f=F(868,501,PI/2);
 f.b('Recessed plinth',0,-1,2.6,141,17,5.2,'walnut');
 f.b('Library case',0,-.81,18.4,141,19,26.65,'walnut');
 f.b('Olive backcloth',0,-9.55,70.3,141,1.31,80.5,'moss');
 for(const u of [-70,-23.33,23.33,70]){
  f.b('Pilaster',u,0,71,2.65,20,79,'walnut',.19);
  f.c('Reed',u,10,65.6,1.06,66.8,'woodTop');
  for(const h of [35,96])f.c('Pilaster cuff',u,10,h,1.32,1.61,'brass');
 }
 for(const [h,d,w,m] of [[32,22,144,'woodTop'],[110.8,22,144,'walnut'],[112.3,23,145,'brass'],[113.6,25,147,'walnut']]){
  f.b('Crown',0,0,h,w,d,m==='brass'?.6:2.08,m,.24);
 }
 let seed=378918;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 for(const u of [-46.66,0,46.66]){
  for(const side of sides){
   const X=u+side*11.56;
   f.b('Fitted door',X,9.1,18.1,22.62,1.64,24.79,'woodPanel',.15);
   f.panel(X,9.98,18.1,18.66,21.4,'woodTop',.69);
   f.e('Escutcheon',u+side*3.62,10.11,20.61,1.84,.46,2.58,'bronze');
   f.e('Cabinet pull',u+side*3.62,10.85,20.61,1.36,1.44,1.36,'gilt');
  }
  const arch=Array.from({length:17},(_,i)=>[u+22.35*cos(i*PI/16),9.42,89.1+18.23*sin(i*PI/16)]);
  f.tube('Arched header',arch,1.64,'walnut');
  f.tube('Gilt arch bead',arch.map(([u,v,h])=>[u,v+1.56,h]),.26,'brass');
  for(const h of [51.8,71,90]){
   f.b('Shelf',u,-.64,h,44.99,18.94,1.18,'woodTop',.16);
   f.b('Shelf nosing',u,8.97,h,44.08,.41,.81,'walnut',.12);
   f.b('Shelf inlay',u,9.19,h+.19,44.08,.09,.095,'brass');
  }
  for(const h of [33.04,52.39,71.59]){
   if((!u&&h===52.39)||(u<0&&h===71.59)||(u>0&&h===33.04)){
    f.turn('Porcelain urn',u,0,h,'porcelain',[[0,0],[4.5,0],[4.7,.8],[2.1,1.88],[2.13,3.04],[4.9,5.4],[5.54,7.82],[5.04,9.91],[2.21,11.85],[2.05,13.69],[3.2,14.2],[3.02,14.78],[2.01,14.6],[1.74,13.51],[0,9.1]]);
    f.ring('Urn rim',u,0,h+14.55,3.06,.18,'gilt').rotateX(PI/2);
    for(const s of sides)f.tube('Urn handle',[[u+s*4.8,0,h+7.6],[u+s*6.3,0,h+11],[u+s*4.5,0,h+12.6],[u+s*2.21,0,h+12.1]],.29,'brass');
    continue;
   }
   // A few flat volumes break up the upright spines and bookend a row.
   const pile=h===52.39||u===0&&h===71.59;
   if(pile){
    let y=h;
    for(let k=0;k<4;k++){
     const w=15.7-k*.83,thick=2.61-.14*k,A=k%2?.053:-.022;
     const X=u+12.38+(rand()-.5)*.82,V=rand()-.33;
     f.b('Deckled text block',X,V,y+thick/2,w-.45,9,thick-.29,'paper',0,A);
     const cloth=['bookLeather','hardcover','burgundy','moss'][k];
     for(const H of [y+.096,y+thick-.096])f.b('Folio board',X,V,H,w,9.44,.192,cloth,0,A);
     f.b('Bound edge',X+w*.488,V+w*A/2,y+thick/2,.33,9.2,thick,cloth,0,A);
     y+=thick;
    }
   }
   const stop=u+(pile?3.35:21.26);
   let x=u-21.34,series=0;
   while(x<stop-1.7){
    const w=Math.min(stop-x,1.29+rand()*2.11),T=11.42+rand()*5.47,b=x+w/2,z=rand()*1.58-.63;
    const style=Math.floor(rand()*5),cloth=['burgundy','hardcover','bookLeather','moss','wine','taupe','slate'][Math.floor(rand()*7)];
    f.b('Clothbound folio',b,z,h+T/2,w,10.22,T,cloth,.12);
    const bands=style===0?[1.14,1.48,T-1.15,T-1.5]:style===1?[2.01,T-2.35]:style===2?[.84,T-1,T-6.9]:style===3?[T-2,T-2.31]:[];
    for(const y of bands)f.b('Spine gilding',b,z+5.14,h+y,w*.9,.082,.13,'gilt');
    const title=h+T*.65;
    if(style===1||style===2)f.b('Contrasting label',b,z+5.135,title,w*.93,.07,2.9,cloth==='bookLeather'?'hardcover':'bookLeather');
    for(let j=0;j<2+series%2;j++){
     f.b('Gold tooling',b,z+5.186,title+.66-j*.51,w*(.31+rand()*.44),.042,.142,'gilt');
    }
    if(style!==4)f.b('Printer mark',b,z+5.139,h+3.49,.47,.084,.47,'gilt').rotateZ(Math.PI*.25);
    if(style===0||style===3)f.b('Bookmark',b,z+4.07,h+T+.041,.34,2.54,.09,'wine');
    x+=w+.13;series++;
   }
  }
 }
 f.b('Lamp plate',0,10.36,108.8,5.1,1.34,3.16,'bronze',.18);
 f.line('Lamp reach',[0,10.43,108.7],[0,14,98.45],.46,'brass');
 f.line('Gallery bar',[-14.6,14,98.52],[14.6,14,98.52],1.05,'gilt');
 f.b('Library opal diffuser',0,14,97.56,28,1.48,.77,'light',.22);
}

function vestibule(api,F){
 const f=F(799,313.63,PI),{THREE:T,P}=api;
 f.b('Boiserie',0,-.04,68,100,.46,132,'ivory');
 for(const k of [-32.9,32.9])f.panel(k,.31,71,30.89,104,'cream',1);
 for(const s of sides){
  f.b('Frieze',0,.51,71+s*54.2,100,.86,1.61,'cream',.22);
  f.panel(s*33,.46,71,27.16,100,'gilt',.24);
 }
 // Demi-lune marble console with a bowed apron.
 const outline=new T.Shape();
 outline.absellipse(0,0,26.37/P,20.8/P,PI,PI*2,false,0);
 outline.closePath();
 const g=new T.ExtrudeGeometry(outline,{depth:1.56/P,bevelSize:.23/P,bevelThickness:.19/P,bevelSegments:3});
 g.rotateX(-PI/2);g.clearGroups();
 f.place('Demilune console',g,'marble',0,.92,37.64);
 for(const [h,m,t] of [[37.01,'walnut',.68],[35.37,'walnut',1.41],[34.11,'brass',.31]]){
  f.tube('Curved apron',Array.from({length:17},(_,i)=>[25.2*cos(PI*i/16),1.5+19.08*sin(PI*i/16),h]),t,m);
 }
 for(const i of [.18,.5,.82]){
  const u=25.2*cos(PI*i),v=1.5+19.08*sin(PI*i);
  f.c('Fluted leg',u,v,17.97,.86,33.28,'walnut',1.24);
  f.c('Gilt foot',u,v,1.61,.97,3.22,'brass');
  f.c('Collar',u,v,33.1,1.45,1.92,'brass');
  f.line('Tie',[u,v,7],[0,8.62,7],.65,'walnut');
 }
 f.c('Terminal',0,8.62,7.8,1.37,2.71,'gilt',.88);
 f.e('Finial',0,8.62,9.6,2.26,2.26,2.83,'brass');
 const mirror=f.place('Oval mirror',new T.CircleGeometry(20/P,80),'mirror',0,1.63,78.53);
 mirror.scale.y=1.41;
 for(const [r,t,m] of [[21.12,1.56,'bronze'],[21.63,.56,'gilt'],[19.75,.36,'gilt']]){
  f.ring('Oval frame',0,r===21.12?.84:2.03,78.53,r,t,m).scale.y=1.41;
 }
 for(const a of [-1,1]){
  const l=f.e('Ribbon',a*2.71,2.56,110.36,6.06,1.26,3.2,'gilt');l.rotateZ(a*.37);
  f.tube('Ribbon tail',[[0,2.93,110],[a*1.96,3,107.52],[a*4.48,3,106.19]],.53,'gilt');
 }
 f.e('Bow knot',0,3.11,110,2.16,2.45,2.31,'brass');
 bouquet(api,...f.p(11,7,39.4),.84);
 f.c('Key tray',-5,9.41,39.72,4.13,.71,'porcelain',4.81);
 f.ring('Key ring',-5.94,9,40.25,.98,.135,'brass').rotateX(PI/2);
 f.line('Key',[-5.17,9.4,40.27],[-2.54,10.43,40.27],.17,'gilt');
 f.b('Ward',-2.67,10.88,40.31,.61,.94,.32,'gilt');
 f.e('Escutcheon',33,.84,74,4.45,1.6,8,'brass');
 f.tube('Sconce arm',[[33,1,73],[33,5,71.4],[33,7.5,74.3],[33,7.5,78]],.48,'brass');
 f.c('Sconce',33,7.5,81.4,5.2,8.87,'light',3.55);
 for(const [h,r] of [[77,5.25],[85.84,3.59]])f.ring('Sconce binding',33,7.5,h,r,.19,'gilt').rotateX(PI/2);
 const shoe=F(866,235,PI/2);
 shoe.b('Hall press',0,0,51,110,17.42,101,'powder',.28);
 for(const h of [4.51,99.1,102.18])shoe.b('Frieze',0,.54,h,112.77,18.65,2.24,'ivory',.34);
 for(const u of [-41,-13.66,13.66,41]){
  shoe.b('Fielded door',u,8.9,52.08,26.92,1.35,92,'powder',.18);
  for(const [h,t] of [[27,36],[72.22,46]]){
   shoe.panel(u,9.68,h,22,t,'ivory',.63);
   shoe.panel(u,9.68,h,20,t-2,'gilt',.21);
  }
  shoe.e('Pull',u+(Math.abs(u)>20?-1:1)*Math.sign(u)*11,10.31,47,1.13,1.44,1.23,'brass');
 }
 const stand=F(833,292);
 stand.c('Cast foot',0,0,1,6.61,2,'cast',5.14);
 stand.c('Coat tree',0,0,43,.84,83.89,'walnut');
 stand.e('Pole finial',0,0,85,3.28,3.28,4.2,'gilt');
 for(let i=0;i<5;i++){
  const x=cos(i*PI*.4),z=sin(i*PI*.4);
  stand.tube('Bentwood hook',[[0,0,77],[x*4,z*4,74],[x*6,z*6,76],[x*6,z*6,80]],.44,'walnut');
  stand.e('Hook stop',6*x,6*z,80,1.57,1.57,1.57,'brass');
 }
}

function floorLight(F,x,z,h,{THREE:T,P}){
 const f=F(x,z);
 f.turn('Foot',0,0,0,'brass',[[0,0],[6.27,0],[6.37,.52],[5.88,1.15],[2.1,2],[1.67,3.32],[1.45,4],[0,4]]);
 f.c('Reading light post',0,0,h/2,.57,h,'brass');
 // Model the folds so that the shade still reads as fabric with lights off.
 const folds=72,shade=new T.CylinderGeometry(5.71/P,8.48/P,12.6/P,folds*2,1);
 const pos=shade.attributes.position;
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),k=1+.019*cos(folds*Math.atan2(x,z));
  pos.setXYZ(i,x*k,pos.getY(i),z*k);
 }
 shade.computeVertexNormals();shade.clearGroups();
 f.place('Pleated shade',shade,'light',0,0,h);
 f.turn('Turned lamp neck',0,0,h-13.21,'bronze',[[.57,0],[.95,.37],[.91,.71],[.64,1.29],[.87,2.31],[1.26,3.42],[1.19,4.05],[.93,5.04],[1.11,6.1],[.81,7.03]],24);
 for(const y of [4.11,h-9.22,h-7.26])f.c('Gilt collar',0,0,y,1.29,.33,'gilt');
 for(const [y,r] of [[-6.27,8.49],[6.27,5.78]])f.ring('Trim',0,0,h+y,r,.17,'gilt').rotateX(PI/2);
 f.e('Shade finial',0,0,h+6.67,2.23,2.23,2.1,'brass');
}
export function east(api){
 const F=ateliers(api);
 api.group('Entry');vestibule(api,F);
 api.group('EastLounge');
 const wall=F(628.13,504,-PI/2);
 for(const u of [-43,0,43]){
  wall.panel(u,1,20,39.37,30,'ivory',1.12);
  wall.panel(u,1.15,82,39.37,76,'ivory',1.28);
  wall.panel(u,1.13,82,35.44,72,'gilt',.24);
 }
 wall.b('Dado rail',0,1,39.86,131,1.67,2.56,'ivory',.22);
 library(F);
 piano(api,F);
 floorLight(F,692,470,63.9,api);
 api.group('TeaRoom');
 winterGarden(api,F,softGoods(api));
 greenery(api,654,609,0,.91);
 greenery(api,843,625,0,.73);
 floorLight(F,831,591,69.75,api);
}
