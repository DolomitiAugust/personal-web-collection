import {tailor} from '../../fourth-floor-wabi/model/seating.mjs';
import {atelier} from './salon-trim.mjs';
import {bouquet} from '../../fourth-floor-milano/model/botanical.mjs';
const {PI,sin,cos}=Math;
// Seats tuck beneath the oval top, clear of both pedestal feet.
const places=[[555,360,0],[555,458,PI],[528,390,-PI/2],[528,428,-PI/2],[582,390,PI/2],[582,428,PI/2]];
const buffetDepth=13.5;
export const dinnerBlocks=[
 [482.98+(buffetDepth+1.9)/2,410,buffetDepth+1.9,93],[555,409,49.5,82.2],
 ...places.map(([x,z,a])=>[x+.8*sin(a),z-.8*cos(a),21,21.6,a])
];
export function dining(api){
 const sew=tailor(api,'paris');
 const {group,P,mesh,THREE:T,ball}=api;
 const {frame,tube,panel,rim,dado,chandelier}=atelier(api);
 const f=frame(482.98,410,-PI/2);
 dado(frame(482.98,418.1,-PI/2),160.82,3,false);
 group('Dining');
 const mid=buffetDepth/2;
 f.b('Buffet',0,mid,21,90,buffetDepth-1.15,32,'sage',.69);
 f.b('Marble top',0,mid,38,93,buffetDepth,1.96,'marble',.39);
 f.b('Quirk',0,mid,36.7,91,buffetDepth-.16,.69,'gilt',.16);
 for(const u of [-41,0,41])for(const v of [2.6,buffetDepth-2.6])f.c('Turned foot',u,v,2.6,1.27,5.2,'walnut',1.86);
 for(let j=0;j<4;j++){
  const u=(j-1.5)*21.91;
  f.b('Door seam',u,buffetDepth-.5,21,21.78,.25,29.7,'walnut');
  f.b('Painted panel',u,buffetDepth-.05,21,21.42,.93,29.33,'sage',.15);
  panel(f,u,buffetDepth+.57,21,16.62,24.5,'sage',1.19);
  panel(f,u,buffetDepth+.44,21,14.85,22.81,'gilt',.29);
  const k=u+(j%2?-8.21:8.21);
  f.r('Backplate',k,buffetDepth+.63,26,k,buffetDepth+1.5,26,1,'gilt');
  rim(f,'Drop ring',k,buffetDepth+1.71,24.96,1.2,.19,'gilt',true);
 }
 panel(f,0,.61,82,79,73);
 for(const s of [-1,1])panel(f,55.45*s,.67,82,22,73);
 f.b('Still life backing',0,1.28,81.63,52,1.5,59,'walnut',.33);
 for(const [size,r,v,k] of [[50.4,2.27,2.15,'gilt'],[48.1,.6,2.4,'bronze'],[46.5,1,2.35,'gilt'],[44.9,.51,2.5,'cream']])panel(f,0,v,81.63,size,size+7,r===2.27?'gilt':k,r);
 const pic=new T.PlaneGeometry(44.7/P,51.6/P);
 for(let i=0;i<4;i++)pic.attributes.uv.setY(i,1-pic.attributes.uv.getY(i));
 mesh('Still life with copper jug',pic,'oil',...f.p(0,2.48,81.63),f.a);
 f.r('Wall arm',0,0,115,0,8,115,.49,'bronze');
 f.r('Picture light',-17,8,114.51,17,8,114.51,1.55,'gilt');
 f.b('Picture bulb',0,8.13,113,32,.92,.7,'light');
 for(const u of [-32,-20])for(let i=0;i<4;i++)f.q('Dessert plates',u,mid,39+i*.62,'porcelain',[[0,0],[2.8,0],[5,.66],[5,.86],[2,.25],[0,.21]]);
 bouquet(api,...f.p(29,mid+.35,39),1.1);
 const t=frame(555,409);
 for(const z of [-19,19]){
  t.q('Fluted pedestal',0,z,0,'walnut',[[0,0],[9,0],[9,2],[7,2.6],[5,3],[4,5],[4,7],[6,11],[6.4,13],[6,15],[3.41,18],[3.41,25],[4.71,27],[4.93,29],[8.81,32],[0,34]]);
  for(let i=0;i<12;i++){
   const a=i*PI/6,u=cos(a),v=sin(a);
   t.r('Pedestal reed',3.36*u,z+3.36*v,18,3.36*u,z+3.36*v,25,.21,'woodTop');
  }
  for(const h of [6.51,18,24.63])rim(t,'Brass collar',0,z,h,h<7?4:3.46,.33,'gilt');
 }
 t.c('Skirt',0,0,33,22,4.22,'walnut').scale.z*=1.66;
 t.c('Oval extension table',0,0,35.86,24,2.26,'woodTop').scale.z*=1.66;
 for(const h of [34.98,36.66])rim(t,'Inlaid line',0,0,h,24,.21,'gilt').scale.y*=1.66;
 // The veneered top has a crossband, an inlaid thread and a bullnose.
 rim(t,'Eased oak rim',0,0,35.85,23.96,.77,'woodTop').scale.y*=1.66;
 for(const [r,w,m] of [[22.73,.31,'walnut'],[22.22,.072,'gilt'],[21.92,.11,'woodDark']])
  rim(t,'Parquetry border',0,0,36.96,r,w,m).scale.y*=1.66;
 rim(t,'Apron bead',0,0,31.27,22,.46,'woodDark').scale.y*=1.66;
 bouquet(api,555,409,37,.76);
 for(const [x,z,a] of places){
  const c=frame(x,z,a);
  for(const s of [-1,1]){
   for(const j of [-1,1]){
    const toe=c.c('Sabot',s*8.97,j*8.97,.76,.59,1.52,'gilt',.68);
    const shaft=c.c('Tapered stile',s*8.68,j*8.68,9.9,.65,17.23,'walnut',1.04);
    for(const o of [toe,shaft]){o.rotateY(-a);o.rotateZ(.031*s);o.rotateX(-.031*j)}
    c.c('Leg ring',s*8.47,j*8.47,16.48,1.05,.39,'gilt');
    c.c('Turned collar',s*8.44,j*8.44,17.31,1.16,1.17,'woodDark');
   }
   c.r('Splayed back',s*8.6,-8.42,19,s*7.61,-10.58,32.3,.79,'walnut');
   c.r('Heelrail',s*8.81,-9,6,s*8.81,9,6,.47,'walnut');
  }
  c.b('Seat rail',0,0,19,21,20,2.71,'walnut',1.22);
  sew(c,'Cushion',0,0,21,20.5,19.9,3.43,'oat',1.57,0,0,0,.44);
  // A table-side guest also sees the reverse of each woven insert.
  const oval=o=>{o.scale.y*=1.105;return o};
  const grille=c.c('Medallion',0,-10.65,38.24,9.26,1.1,'cane');
  grille.rotateY(-a).rotateX(PI/2);
  grille.scale.z*=1.105;
  oval(rim(c,'Bentwood',0,-10.65,38.24,9.43,.91,'walnut',true));
  for(const d of [-1,1]){
   oval(rim(c,'Recessed lip',0,-10.65+d*.52,38.24,8.7,.33,'woodDark',true));
   oval(rim(c,'Inlaid bead',0,-10.65+d*.77,38.24,9.06,.17,'gilt',true));
  }
  for(const s of [-1,1]){
   tube(c,'Shoulder',[[s*8.42,-8.78,24.18],[s*7.81,-10.01,29.44],[s*6.61,-10.65,31.17]],.45,'woodDark',12);
  }
  // Positions follow the elliptical edge; leave a full rim inside the top.
  const u=555+Math.sign(x-555)*13.48,v=409+Math.sign(z-409)*(x===555?29.65:15.51);
  const g=frame(u,v,a);
  g.q('Charger',0,0,37,'porcelain',[[0,0],[4,0],[6,.55],[6.3,.8],[6.3,1],[4.11,.33],[0,.33]]);
  rim(g,'Gilt lip',0,0,37.97,6.27,.096,'gilt');
  g.b('Napkin',0,0,37.83,4.31,7.22,.94,'linen',.45);
  g.b('Napkin band',0,0,38.29,4.37,1.56,.27,'wine',.09);
  for(const z of [-.62,.62])g.b('Braid',0,z,38.44,4.17,.095,.055,'gilt');
  g.c('Enamel medallion',0,0,38.47,.67,.11,'gilt');
  g.c('Garnet seal',0,0,38.56,.5,.11,'garnet');
  for(const x of [-1.21,.98])g.b('Pressed fold',x,0,38.24,.12,6.84,.11,'oat',.032);
  for(const s of [-1,1])g.r('Cutlery',s*7.4,-4,37.21,s*7.4,4,37.21,.17,'steel');
  g.b('Knife blade',7.72,2,37.23,.72,4.33,.16,'steel',.069);
  for(let j=-1;j<=1;j++)g.r('Fork tine',-7.4,1.6,37.2,-7.4+j*.51,4.93,37.32,.076,'steel');
  g.q('Stemware',5,7.31,37,'glass',[[0,0],[1.58,0],[1.58,.16],[.13,.39],[.13,3.8],[1.55,4.67],[1.84,5.48],[1.52,7.66],[1.39,7.69],[1.56,5.55],[0,4.24]]);
 }
 chandelier(555,409,93.16,14.6,5);
}
