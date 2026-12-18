import {atelier,fireplace} from './salon-trim.mjs';
import {softGoods} from '../../fourth-floor-milano/model/upholstery.mjs';
import {greenery,bouquet} from '../../fourth-floor-milano/model/botanical.mjs';
import {dining,dinnerBlocks} from './salle.mjs';

const {PI,cos,sin}=Math;
const settee=[354,439,PI-.18], pair=[[317,287,-.53],[396,294,.45]];
export const westBlocks=[
 [277,340,24,84],[354,439,113,46,settee[2]],...pair.map(([x,z,a])=>[x,z,38,40,a]),
 [354,368,52,34,-.18],[429,441,16,16],[301,482,19,19],[469,419,15,76],[445.5,517.61,42,3.31],
 ...dinnerBlocks
];
export const westCameras={
 living:[[462,352,1.32],[307,367,1.14],18.7],
 evening:[[434,268,1.38],[327,386,1.02],22.5],
 detail:[[309,360,1.42],[273,341,1.28],29],
 lamp:[[296,321,1.43],[372,447,1.04],24.4],
 dining:[[660,361,1.43],[541,415,1.13],22.7],
 credenza:[[528,354,1.41],[489,408,1.17],22.3]
};
export const westLamps=[
 ['客厅枝形灯','Salon · Chandelier',355,367,2.16,.58,2.82,1.87],
 ['壁炉左灯','Mantel · Left',274.57,387.15,87/48.775,.2,1.58],
 ['壁炉右灯','Mantel · Right',274.57,293.55,87/48.775,.2,1.58],
 ['沙发落地灯','Sofa · Floor lamp',429,441,1.37,.26,1.68],
 ['餐桌枝形灯','Dining · Chandelier',555,409,1.91,.53,2.62,1.66],
 ['餐柜壁灯','Buffet · Picture light',491,410,2.32,.22,1.82]
];
export function west(api){
 const {mesh,P,THREE:T,group,ball}=api;
 const {frame,tube,rim,chandelier,panel,dado}=atelier(api);
 const {curtain}=softGoods(api);
 fireplace(api);
 dado(frame(270.18,418.5,-PI/2),32.61,1);
 dado(frame(265.65,465,-PI/2),60.08,2);
 dado(frame(476.94,416,PI/2),156.4,4);
 dado(frame(342,210.09),148,4);
 group('WestLounge');
 // A fixed painted screen hides the laundry cabinet from the settee.
 // Its clear end opens onto the long window, outside the furniture grouping.
 const screen=frame(445.5,517.61,PI);
 screen.b('Screen infill',0,0,52.9,40.8,2,105.8,'sage',.44);
 for(const x of [-19.73,19.73])screen.b('Screen post',x,0,54.1,2.54,3.12,108.2,'ivory',.37);
 for(const side of [-1,1]){
  const p=frame(445.5,517.61,side>0?PI:0);
  panel(p,0,1.19,23,31,33,'ivory',1.14);
  panel(p,0,1.23,61,31,35,'ivory',1.14);
  const points=Array.from({length:25},(_,i)=>[15.5*cos(PI*i/24),1.26,78.5+15.5*sin(PI*i/24)]);
  tube(p,'Half-round fan',points,.59,'ivory',36);
  for(let i=1;i<8;i++)p.r('Fanlight divider',0,1.23,78.5,...points[i*3],.26,'cream');
  p.r('Medallion',0,1.1,78.5,0,1.86,78.5,2.18,'gilt');
 }
 screen.b('Screen crown',0,0,106.7,42.04,3.77,2.61,'ivory',.37);
 // Bronze floor lamp with a gathered skirt and a pull chain.
 const lamp=frame(429,441);
 lamp.q('Lamp foot',0,0,0,'gilt',[[0,0],[7.6,0],[7.62,.86],[7.1,1.71],[5.9,1.82],[4,2.09],[2.3,2.8],[1.6,4],[1.4,5],[.83,5.2],[.75,11],[.55,12],[.51,62]]);
 lamp.c('Socket',0,0,62,1.61,4,'bronze');
 lamp.c('Pleated light',0,0,66.82,10.6,13.7,'light',5.69);
 for(let j=0;j<44;j++){
  const a=PI*j/22;
  lamp.r('Silk pleat',10.62*cos(a),10.62*sin(a),60,5.71*cos(a),5.71*sin(a),73.57,.14,'cream');
 }
 for(const [h,r] of [[60,10.62],[73.6,5.73]])rim(lamp,'Shade braid',0,0,h,r,.22,'gilt');
 lamp.r('Pull chain',2,0,63,2,0,54,.083,'brass');
 ball('Chain weight',431,441,54,.75,.75,1.93,'gilt');
 greenery(api,301,482,0,1.23);
 const drape=frame(367,546,Math.atan2(33.51,65.03));
 drape.r('Window pole',-99,0,129,99,0,129,.59,'gilt');
 for(const s of [-1,1]){
  curtain(drape,drape.a,-1,s,187,25);
  ball('Finial',...drape.p(s*99,0,129),3,3,3,'gilt');
  for(let i=0;i<7;i++)rim(drape,'Drapery ring',s*(96-i*3.61),0,128.37,1.16,.14,'gilt',true).rotateY(PI/2);
 }
 const rug=frame(353,369,-.18);
 rug.b('Carpet backing',0,0,.27,134,156,.53,'rug',.24);
 const woven=new T.PlaneGeometry(155.92/P,133.92/P);
 const carpet=mesh('Rose medallion',woven,'aubusson',353,369,.59,PI/2-.18);
 carpet.rotateX(-PI/2);
 // Furniture floats clear of the walls to preserve the cross-hall route.
 function bergere(x,z,a,wide=false){
  const f=frame(x,z,a),w=wide?53.5:18,k=wide?'velvet':'stripe';
  for(const i of [-1,1])for(const j of [-1,1]){
   f.q('Turned caster',i*(w-2),j*15,.51,'walnut',[[0,0],[.78,0],[1.01,.68],[.83,1.29],[1.71,3.1],[1.65,4.21],[1.22,4.4],[1.19,5.21],[2.03,5.65],[1.94,8],[0,8]]);
   f.c('Ferrule',i*(w-2),j*15,1.28,1.03,1.12,'gilt');
  }
  f.b('Carved seat rail',0,0,8,2*w+1,37.3,4.19,'walnut',1.12);
  f.s('Seat apron',0,.4,13,2*w+1.4,37.12,7.9,k,2.55);
  f.b('Brass fillet',0,18.64,8.31,w*2-1,.17,.36,'gilt');
  for(const s of [-1,1]){
   f.s('Upholstered wing',s*(w-2),.45,21.11,6.86,37.8,19.5,k,3.1);
   f.s('Scroll arm',s*(w-1.14),.65,29.96,9.57,39.74,8.1,k,3.9);
   f.r('Rolled arm',s*(w-1.15),19.9,29.96,s*(w-1.15),21.52,29.96,3.61,k);
   rim(f,'Arm welt',s*(w-1.15),21.61,29.96,3.34,.18,wide?'rose':'walnut',true);
   tube(f,'Curved arm front',[[s*(w-3),19,8],[s*(w-1),19.9,16],[s*(w-3.15),19.85,23],[s*(w-2),20.1,27]],.88,'walnut');
   ball('Gilt button',...f.p(s*(w-1.15),21.62,29.96),1.12,.69,1.12,'gilt',a);
  }
  f.s('Padded back',0,-15.26,27,w*2,9.8,30.7,k,4.71,-.12);
  const count=wide?3:1,dx=(2*w-11)/count;
  for(let i=0;i<count;i++){
   const u=(i-(count-1)*.5)*dx;
   f.s('Squab cushion',u,5,18.1,dx-.37,28.6,7.64,k,3.23,0,0,0,.72);
   f.s('Back cushion',u,-8.48,31.2,dx,9.6,23.82,k,4.31,-.2,0,0,.73);
   if(wide)for(let j=-1;j<=1;j++)ball('Tuft',...f.p(u+8.61*j,-3.34,33.5),1.07,1.57,1.07,'wine',a);
  }
  const trim=[[-w+1,-13.5,30],[-w+2,-15.8,39],[-w*.79,-16,42],[0,-16,45],[w*.79,-16,42],[w-2,-15.8,39],[w-1,-13.5,30]];
  tube(f,'Crest rail',trim,1.22,'walnut',48);
  if(wide)for(const s of [-1,1])f.s('Down pillow',s*36,1,30.82,18.94,7.87,19.91,s<0?'floral':'rose',3.44,-.26,-s*.15,.27*s,1.68);
 }
 bergere(...settee,true);for(const p of pair)bergere(...p);
 const t=frame(354,368,-.18);
 for(const i of [-1,1])for(const j of [-1,1]){
  t.r('Gallery table leg',i*17,j*10,1.27,i*17,j*10,20,.63,'bronze');
  t.c('Shoe',i*17,j*10,1.07,1.05,.9,'gilt');
 }
 for(const [h,m] of [[6.3,'walnut'],[20.2,'marble']]){
  t.c('Oval table',0,0,h,25.6,1.33,m).scale.z*=.65;
  for(const dh of [-.62,.63])rim(t,'Ormolu moulding',0,0,h+dh,25.6,.31,'gilt').scale.y*=.65;
 }
 for(const [h,turn,k] of [[21.54,.11,'hardcover'],[22.86,-.04,'wine']]){
  t.b('Binding',-9,1,h,14.9,9.33,1.28,k,.18,turn);
  t.b('Deckle edge',-9,1.15,h,14.38,9.29,.88,'paper',.09,turn);
 }
 bouquet(api,...t.p(9.1,-1.4,20.87),.74);
 const c=frame(469,419,PI/2);
 c.b('Pier table top',0,0,37,74,14.6,1.63,'marble',.28);
 c.b('Pier table apron',0,0,34.2,70,12.8,4.11,'walnut',.45);
 for(const u of [-33,33])for(const v of [-5,5])c.c('Taper',u,v,16.11,.9,32.22,'walnut',1.46);
 panel(c,0,6.56,34.21,64,2.95,'gilt',.3);
 bouquet(api,...c.p(18,0,37.83),1.18);
 chandelier(355,367,105.35,18.3,6);
 dining(api);
}
