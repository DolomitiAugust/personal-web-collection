import {tailor} from '../../fourth-floor-wabi/model/seating.mjs';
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
 living:[[453,266,1.52],[331,379,1.01],18.5],
 evening:[[461,350,1.52],[309,360,1.04],16.8],
 detail:[[309,360,1.42],[273,341,1.28],29],
 lamp:[[296,321,1.43],[372,447,1.04],24.4],
 dining:[[682,353,1.51],[551,407,1.01],19],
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
 const sew=tailor(api,'paris');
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
 // The bolster follows a rising rail at the back. Each station carries
 // the depth, lateral offset, height and two radii, in drawing units.
 function rolledArm(f,side,w,k){
  const stations=[
   [-19,-1.63,33.2,.07,.07],[-18,-1.63,33.2,3,3.5],
   [-16,-1.62,33.1,4.33,4.65],[-13,-1.45,32.3,4.3,4.8],
   [-9,-1.21,31,4.22,4.64],[-4,-1.26,29.82,4.12,4.16],
   [2,-1.2,29.49,4.25,4.23],[8,-1.08,29.71,4.32,4.26],
   [14,-.84,30.2,4.62,4.48],[17,-.72,30.62,4.95,4.65],
   [18.62,-.77,30.8,4.8,4.54],[19.7,-.77,30.8,4.43,4.17],
   [19.7,-.77,30.8,4.43,4.17],
   [20.31,-.77,30.8,3.71,3.52],[20.6,-.77,30.8,2.93,2.83],
   [20.81,-.77,30.8,2.12,2.03],[20.87,-.77,30.8,1.21,1.12],
   [20.67,-.77,30.8,.7,.7],[20.54,-.77,30.8,.07,.07]
  ];
  const verts=[],uv=[],indices=[],N=32;
  const base=side*(w-.77);
  for(const [j,[v,d,h,rx,ry]] of stations.entries()){
   for(let i=0;i<=N;i++){
    const a=i*2*PI/N,ruffle=j<9?0:.049*sin(16*a+.3*(j===12?11:j));
    const px=(rx+ruffle)*cos(a),py=(ry+ruffle)*sin(a);
    verts.push((side*(w+d)+px)/P,(h+py)/P,v/P);
    // Plain piping separates the striped piece on the front from the sleeve.
    uv.push(j>=12?px/28:i/N,j>=12?py/28:v/30);
    if(i&&j&&j!==12){
     const n=j*(N+1)+i;
     indices.push(n-N-2,n-N-1,n,n-N-2,n,n-1);
    }
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);g.computeVertexNormals();
  mesh('Scroll bolster',g,k,...f.p(0,0,0),f.a);
  const trim=k==='stripe'?'oat':'wine';
  rim(f,'Arm piping',base,19.69,30.8,4.45,.166,trim,true).scale.y*=.94;
  const scroll=Array.from({length:29},(_,i)=>{
   const a=PI*(i*2.35/28-.08),r=4.42-i*.133;
   const depth=20.9-.045*(r-1.3)**2-.21*Math.max(0,r-2.47)**2-.22*Math.max(0,1.2-r);
   return [base+side*r*cos(a),depth,30.8+r*.945*sin(a)];
  });
  tube(f,'Scrolled welt',scroll,.135,trim,38);
  ball('Covered button',...f.p(base,20.74,30.8),1.24,.75,1.24,trim,f.a);
  const front=[[w-2.88,18.2,7.28],[w-1.12,19.07,12.81],[w-2.01,19.41,17.6],
   [w-2.54,19.6,22.4],[w-1.84,19.79,25.12],[w+.62,19.8,26.29],
   [w+3.26,19.65,28.02],[w+3.84,19.5,30.14]];
  tube(f,'Swan support',front.map(([d,v,h])=>[side*d,v,h]),.94,'walnut',26);
  tube(f,'Inlaid reed',front.map(([d,v,h])=>[side*d,v+.91,h]),.099,'gilt',26);
 }
 // Furniture floats clear of the walls to preserve the cross-hall route.
 function bergere(x,z,a,wide=false){
  const f=frame(x,z,a),w=wide?53.5:18,k=wide?'velvet':'stripe';
  for(const i of [-1,1])for(const j of [-1,1]){
   f.q('Turned caster',i*(w-2),j*15,.51,'walnut',[[0,0],[.78,0],[1.01,.68],[.83,1.29],[1.71,3.1],[1.65,4.21],[1.22,4.4],[1.19,5.21],[2.03,5.65],[1.94,8],[0,8]]);
   f.c('Ferrule',i*(w-2),j*15,1.28,1.03,1.12,'gilt');
  }
  f.b('Carved seat rail',0,0,8,2*w+1,37.3,4.19,'walnut',1.12);
  sew(f,'Seat apron',0,.4,13,2*w+1.4,37.12,7.9,k,2.55);
  f.b('Brass fillet',0,18.64,8.31,w*2-1,.17,.36,'gilt');
  for(const s of [-1,1]){
   sew(f,'Upholstered wing',s*(w-2),.45,21.11,6.86,37.8,19.5,k,3.1);
   rolledArm(f,s,w,k);
  }
  const rise=wide?2.8:6.8;
  function arch(obj,half){
   const g=obj.geometry,pos=g.attributes.position;
   for(let j=0;j<pos.count;j++){
    const u=pos.getX(j)*P/half,y=pos.getY(j)*P;
    const influence=Math.max(0,(y+5)/20);
    pos.setY(j,(y+rise*(1-u*u)*influence)/P);
    pos.setZ(j,pos.getZ(j)+(wide?.64:2.2)*u*u/P);
   }
   g.computeVertexNormals();
  }
  function shapeBack(...args){
   const pad=sew(f,...args);
   arch(pad,args[4]/2);
   arch(pad.parent.children.at(-1),args[4]/2);
   return pad;
  }
  shapeBack('Padded back',0,-15.26,27,w*2,9.8,30.7,k,4.71,-.12);
  const count=wide?3:1,dx=(2*w-11)/count;
  for(let i=0;i<count;i++){
   const u=(i-(count-1)*.5)*dx;
   sew(f,'Squab cushion',u,5,18.1,dx-.37,28.6,7.64,k,3.23,0,0,0,.72);
   if(wide){
    const back=sew(f,'Back cushion',u,-8.48,31.2,dx,9.6,23.82,k,4.31,-.2,0,0,.73);
    const pos=back.geometry.attributes.position;
    for(let j=0;j<pos.count;j++){
     const x=pos.getX(j)*P,y=pos.getY(j)*P,z=pos.getZ(j)*P;
     if(z<2)continue;
     const d=x-8.61*Math.round(x/8.61),h=y-1.3;
     const folds=Math.cos(5*Math.atan2(d,h))*.16;
     pos.setZ(j,(z-(.76+folds)*Math.exp(-(d*d+h*h)*.21))/P);
    }
    back.geometry.computeVertexNormals();
    for(let j=-1;j<=1;j++)ball('Tuft',...f.p(u+8.61*j,-3.82,33.5),1.19,1.22,1.19,'wine',a);
   }else shapeBack('Back cushion',u,-9.32,31.2,dx,9.6,23.82,k,4.31,-.2,0,0,.73);
  }
  const trim=Array.from({length:25},(_,i)=>{
   const q=(i-12)/12;
   return [q*(w-.91),-15.08+(wide?.64:2.2)*q*q,42.68+rise*(1-q*q)-4.89*q**16];
  });
  for(const s of [-1,1]){
   const p=[s*(w-1.01),-13.9,32.46];
   if(s<0)trim.unshift(p);else trim.push(p);
  }
  tube(f,'Crest rail',trim,1.22,'walnut',62);
  tube(f,'Crest inlay',trim.map(([x,z,h])=>[x,z+1.05,h+.51]),.15,'gilt',62);
  tube(f,'Skirt piping',[[-w+.72,18.41,11.6],[-w*.86,19.13,11.4],[0,19.49,11.24],[w*.86,19.13,11.4],[w-.72,18.41,11.6]],.18,wide?'garnet':'oat',40);
  if(wide)for(const s of [-1,1])sew(f,'Down pillow',s*36,1,30.82,18.94,7.87,19.91,s<0?'floral':'rose',3.44,-.26,-s*.15,.27*s,1.68);
 }
 bergere(...settee,true);for(const p of pair)bergere(...p);
 const t=frame(354,368,-.18);
 for(const i of [-1,1])for(const j of [-1,1]){
  t.r('Gallery table leg',i*17,j*10,1.27,i*17,j*10,20,.63,'bronze');
  t.c('Shoe',i*17,j*10,1.07,1.05,.9,'gilt');
  for(const h of [4.78,7.6,18.34])t.c('Leg collar',i*17,j*10,h,.87,.76,'gilt',.78);
 }
 for(const [h,m] of [[6.3,'walnut'],[20.2,'marble']]){
  t.c('Oval table',0,0,h,25.6,1.33,m).scale.z*=.65;
  for(const dh of [-.62,.63])rim(t,'Ormolu moulding',0,0,h+dh,25.6,.31,'gilt').scale.y*=.65;
 }
 for(const [h,turn,k] of [[21.54,.11,'hardcover'],[22.86,-.04,'wine']]){
  t.b('Binding',-9,1,h,14.9,9.33,1.28,k,.18,turn);
  t.b('Deckle edge',-9,1.15,h,14.38,9.29,.88,'paper',.09,turn);
  const cover=frame(...t.p(-9,1,h).slice(0,2),t.a+turn);
  for(const s of [-1,1]){
   cover.b('Foil border',0,s*3.72,h+.643,12.94,.08,.026,'gilt');
   cover.b('Foil border',s*6.42,0,h+.643,.08,7.47,.026,'gilt');
  }
  for(const [dy,len] of [[-1.62,5.91],[-.92,3.01],[2.02,2.41]])cover.b('Gilded rule',0,dy,h+.651,len,.18,.036,'gilt');
  cover.c('Foil stamp',0,.71,h+.647,.61,.035,'gilt');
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
