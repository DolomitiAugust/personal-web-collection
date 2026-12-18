import {tailor} from '../../fourth-floor-wabi/model/seating.mjs';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {bouquet} from '../../fourth-floor-milano/model/botanical.mjs';
const {PI,sin,cos}=Math;
export const readingSeats=[[707,625,-PI/2-.45],[789,625,PI/2+.45]];
function armchair(f,sew){
 for(const s of [-1,1]){
  for(const v of [-1,1]){
   f.line('Splayed foot',[s*12,v*11.8,.48],[s*9.5,v*9.2,20.24],.87,'walnut');
   f.c('Foot cap',s*12,v*11.8,.86,.95,1.67,'brass');
  }
  f.line('Sway',[-11,s*10.75,8],[11,s*10.75,8],.58,'walnut');
  f.line('Sway',[s*10.86,-10.75,8],[s*10.86,10.75,8],.56,'walnut');
  f.tube('Bent arm',[[s*10,-9,19.03],[s*11,-11.51,31],[s*13.81,-6,33.58],[s*14.37,3,32.29],[s*12.7,9.64,29.13],[s*10,9.71,20.05]],.96,'walnut');
  f.tube('Bound rail',[[s*9.32,-9.24,20.12],[s*11.36,-11.55,31.14],[s*11.64,-12.43,37.81]],.78,'walnut');
 }
 f.c('Barrel seat',0,0,19.43,13.88,2.51,'walnut',14.47);
 f.ring('Edge binding',0,0,20.43,14.51,.19,'gilt').rotateX(PI/2);
 f.turn('Piped cushion',0,0,20.68,'stripe',[[0,0],[12.36,0],[13.26,.48],[13.77,1.32],[13.8,2.39],[13.2,3.15],[12.2,3.61],[8,3.87],[0,3.93]],48);
 f.ring('Cushion cord',0,0,22.75,13.73,.19,'wine').rotateX(PI/2);
 // Cane medallion fitted into the rebated rear hoop.
 f.line('Woven cane',[0,-12.91,37.81],[0,-12.15,37.81],11.65,'cane');
 for(const [r,w,v,m] of [[11.54,1.03,-12.5,'walnut'],[10.65,.33,-11.94,'gilt'],[10.65,.33,-13.06,'woodLight']]){
  f.ring('Medallion hoop',0,v,37.81,r,w,m);
 }
 sew(f,'Floral cushion',.46,-7.44,30.52,16.51,5.4,13.77,'floral',2.32,-.26,.078,.07,.83);
}
function coffee(f,u,v){
 f.turn('Porcelain saucer',u,v,36.69,'porcelain',[[0,0],[2.1,0],[2.55,.12],[3.72,.37],[4.08,.66],[4.03,.81],[3.67,.7],[2.85,.49],[2.2,.29],[0,.29]]);
 f.ring('Gold line',u,v,37.48,3.97,.041,'gilt').rotateX(PI/2);
 f.turn('Espresso cup',u,v,36.98,'porcelain',[[0,0],[1.17,0],[1.25,.24],[1.78,.65],[2.06,1.31],[2.22,2.06],[2.28,3.24],[2.13,3.24],[2.09,2.3],[0,1.68]]);
 f.ring('Gilded lip',u,v,40.23,2.21,.076,'gilt').rotateX(PI/2);
 f.tube('Porcelain loop',[[u+2.14,v,39.53],[u+3.22,v,39.68],[u+3.24,v,38.81],[u+1.87,v,37.96]],.203,'porcelain');
 f.c('Roast',u,v,39.71,2.11,.16,'coffee');
 f.ring('Crema',u,v,39.77,1.94,.17,'caramel').rotateX(PI/2);
 f.ring('Crema whirl',u+.18,v-.11,39.789,1.53,.029,'caramel').rotateX(PI/2);
 f.ring('Blue band',u,v,39.91,2.27,.038,'powder').rotateX(PI/2);
 f.ring('Sleeve trim',u,v,37.35,1.46,.045,'gilt').rotateX(PI/2);
 f.line('Spoon handle',[u-3.04,v-.12,37.51],[u-1.43,v-3.72,37.57],.127,'steel');
 f.e('Demitasse spoon',u-3.21,v+.5,37.56,.74,1.37,.29,'steel',.38);
}
// A rolled sheet of dough. Each turn narrows towards the tips; ridges run
// diagonally around the crust, exposing a fine, pale lamination at the seam.
function croissant(f,{THREE:T,P}){
 const rows=30,cols=10,span=2*PI,folds=[0,.201,.39,.56,.707,.835,.931,1];
 const point=(s,t,rim)=>{
  const a=s*(1.36+.056*s),arc=3.57+.06*sin(s*18),q=1-s*s;
  const r=(1.68*Math.pow(Math.max(0,q),.71)+.002)*(1+.025*sin(5*t+s*11)+.024*sin(13*t+s*17)+rim);
  const k=arc+r*cos(t);
  return [(.41+k*sin(a))/P,(37.04+r*(.69+.84*sin(t)))/P,(-8.93+k*cos(a)+.15*sin(s*5))/P];
 };
 const bins=[[],[],[]],tex=[[],[],[]];
 const emit=(id,v,s,t)=>{bins[id].push(...v);tex[id].push(s*2,t/span)};
 // Profiles are shared across turns to keep the surface closed.
 for(const side of [-1,1])for(let j=0;j<folds.length-1;j++){
  const row=(i,k)=>{
   const t=span*k/rows,b=i/cols;
   const L=folds[j],R=folds[j+1],x=L+(R-L)*b;
   const s=side*(x+.081*x*(1-x)*cos(t+.37)+.101*x*(1-x)*sin(t*2-.2)+.033*x*(1-x)*sin(5*t+side));
   const rim=[-.045,.02,.035,.056,.075,.091,.109,.093,.116,.055,-.045][i];
   return [point(s,t,rim),s,t];
  };
  let prev=Array.from({length:rows+1},(_,k)=>row(0,k));
  for(let i=1;i<=cols;i++){
   const next=prev.map((_,k)=>row(i,k));
   for(let k=0;k<rows;k++){
    const id=i===1||i===9&&k%5?1:i===10||i===8&&k%4===1?2:0;
    const [a,b,c,d]=[prev[k],prev[k+1],next[k],next[k+1]];
    for(const v of side>0?[a,c,b,c,d,b]:[a,b,c,c,b,d])emit(id,...v);
   }
   prev=next;
  }
 }
 for(const [id,m] of ['pastry','pastryLight','pastryDark'].entries()){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(bins[id],3));
  g.setAttribute('uv',new T.Float32BufferAttribute(tex[id],2));
  const dough=mergeVertices(g,.000001);dough.computeVertexNormals();
  f.place('Pâte feuilletée',dough,m,0,0,0);
 }
 for(let i=0;i<12;i++){
  const a=i*2.39,r=2.57+.9*sin(i*7);
  f.b('Flake',.5+r*cos(a),-6.55+r*sin(a),37.06,.09+.12*(1+sin(i)),.15,.082,i%3?'pastry':'pastryLight',0,a);
 }
}
function breakfast(f,api){
 f.turn('Pedestal',0,0,0,'cast',[[0,0],[8.7,0],[8.97,.59],[8.84,1.06],[6.7,1.68],[3.72,2.73],[3,5.49],[1.7,6.31],[1.6,28.7],[3.27,30.6],[4.2,33.42],[8.29,34.27],[8.29,34.94],[0,34.94]]);
 for(const y of [6.65,9.02,27.67])f.c('Pedestal band',0,0,y,1.82,.51,'brass');
 f.c('Marble bistro top',0,0,35.75,16.67,1.87,'marble');
 for(const h of [35.06,36.48])f.ring('Fine gallery line',0,0,h,16.64,.12,'brass').rotateX(PI/2);
 f.ring('Bound edge',0,0,35.97,16.61,.33,'gilt').rotateX(PI/2);
 coffee(f,-9,-2.8);coffee(f,9.04,.2);
 f.turn('Pastry plate',.5,-6.55,36.69,'porcelain',[[0,0],[3.6,0],[5.43,.41],[5.66,.56],[5.61,.7],[4.96,.58],[3.63,.31],[0,.31]]);
 f.ring('Dessert rim',.5,-6.55,37.37,5.52,.074,'powder').rotateX(PI/2);
 croissant(f,api);
 f.b('Linen napkin',.46,4.72,37.06,9.87,6.13,.73,'linen',.28,-.13);
 f.b('Woven ribbon',-2.15,5.06,37.44,.27,6.12,.09,'rose',0,-.13);
 f.b('Woven ribbon',-2.61,5.14,37.44,.11,6.12,.09,'rose',0,-.13);
}
export function winterGarden(api,F,{curtain}){
 const sew=tailor(api,'paris');
 const f=F(748,618);
 breakfast(f,api);
 bouquet(api,744,628.72,36.69,.59);
 for(const chair of readingSeats)armchair(F(...chair),sew);
 const window=F(746,665);
 window.line('Brass pole',[-110,0,128],[110,0,128],.54,'brass');
 for(const s of [-1,1]){
  window.e('Acorn end',s*110,0,128,4.33,2.77,2.77,'gilt');
  window.line('Curtain support',[s*103.58,0,128],[s*103.58,8.37,128],.43,'brass');
  curtain(window,0,1,s,209,28.71);
  for(let i=0;i<11;i++)window.ring('Curtain ring',s*(107-i*2.38),0,127.31,1.55,.16,'gilt').rotateY(PI/2);
 }
 api.group('HighLights');
 f.c('Ceiling rose',0,0,135.69,6.11,1.32,'ivory');
 f.c('Canopy',0,0,134.38,3.69,1.49,'brass',4.11);
 f.c('Pendant',0,0,120.21,.39,28.47,'brass');
 f.turn('Bell cap',0,0,104.1,'gilt',[[0,0],[5.81,0],[5.94,.51],[4.01,1.46],[1.97,2.61],[.81,4.13],[0,4.13]]);
 f.turn('Schoolhouse opal glass',0,0,96.1,'light',[[0,-8.87],[3.6,-8.49],[6.64,-7.26],[9.6,-5.25],[11.03,-2.6],[11.39,-.74],[11.22,.88],[10.02,2.89],[7.23,4.49],[5.25,5.58],[5.34,8.27],[0,8.27]],56);
 f.ring('Opal bead',0,0,94.28,11.31,.28,'brass').rotateX(PI/2);
 f.c('Knob',0,0,87.04,1.04,1.96,'brass',1.52);
}
