import {workshop} from '../../fourth-floor-wabi/model/woodwork.mjs';
import {drapery} from './sleep-drapery.mjs';
const {PI,sin,cos}=Math, signs=[-1,1];
export function furniture(api){
 const {THREE:T,P,mesh,ball}=api,{frame}=workshop(api);
 function cartouche(f,u,v,h,w,t,key='gilt',r=.65,fill){
  const hoop=mesh('Chased oval',new T.TorusGeometry(w*.5/P,r/P,6,40),key,...f.p(u,v,h),f.a);
  hoop.scale.y=t/w;
  if(fill){
   const inset=mesh('Medallion',new T.CircleGeometry(w*.5/P,42),fill,...f.p(u,v,h),f.a);
   inset.scale.y=t/w;inset.material.side=T.DoubleSide;
  }
 }
 function fillet(f,u,v,h,w,t,key='gilt',k=.28){
  for(const s of signs){
   f.b('Fillet',u+s*w/2,v,h,k,.36,t+k,key);
   f.b('Fillet',u,v,h+s*t/2,w,.36,k,key);
  }
 }
 function panelling(f,v,w,t=107){
  fillet(f,0,v,65,w,t,'ivory',1.58);
  fillet(f,0,v+.32,65,w-4,t-4,'gilt',.31);
  for(const x of signs)for(const y of signs){
   f.r('Rosette',x*(w/2-2),v,y*(t/2-2)+65,x*(w/2-2),v+.61,y*(t/2-2)+65,.91,'gilt');
  }
 }
 function leg(f,u,v,h,k){
  f.c('Louis XVI leg',u,v,h/2,.89,h,k,1.48);
  f.c('Sabot',u,v,.83,.89,1.66,'gilt',1.06);
  f.c('Turned collar',u,v,h-2.2,1.58,.65,'gilt');
  f.c('Turned collar',u,v,h-4.2,1.44,.46,'gilt');
 }
 function coffer(f,w,n,k){
  f.b('Armoire body',0,0,56,w,25,101,k,.38);
  for(const i of signs)for(const j of signs)f.c('Bun foot',i*(w/2-3.67),10*j,3,2.05,6,'walnut',2.47);
  for(const [t,extra,h,key] of [[7,2,2.55,k],[9,1,.38,'gilt'],[106,1,2,k],[107.6,2,1.24,'gilt'],[109,3,2.1,k]])f.b('Crown',0,0,t,w+extra,25+extra,h,key,.23);
  const panel=w/n;
  for(let j=0;j<n;j++){
   const x=panel*(j+.5)-w/2;
   f.b('Door',x,13,57,panel-.48,1.68,94,k,.29);
   for(const [h,t] of [[73,55],[28,23]]){
    fillet(f,x,13.99,h,panel-6,t,k==='ivory'?'trim':'woodTop',.88);
    fillet(f,x,14.07,h,panel-8,t-2,'gilt',.31);
   }
   const u=x+(j%2?-1:1)*(panel/2-3.3);
   f.b('Escutcheon',u,14.27,51,1.58,.64,5.09,'gilt',.26);
   f.r('Round pull',u,14,51,u,15.96,51,.69,'gilt');
  }
 }
 function mattress(f,w,kind,key){
  const main=kind==='suite',timber=kind==='guest'||kind==='writer'?'walnut':'ivory';
  for(const i of signs)for(const j of signs)leg(f,i*(w/2-3),j*44,11,timber);
  f.b('Bedstead',0,-.5,12,w+1.6,98,6.3,timber,1.08);
  f.b('Mattress',0,.25,19.28,w,96.5,8.72,'linen',2.31);
  f.b('Lined bed rug',0,23,.22,w+32,102,.42,'rug',.14);
  for(const s of signs)f.b('Rug selvedge',s*(w/2+13),23,.45,.76,102,.084,'darkRug');
  f.b('Rug border',0,71,.45,w+26,.8,.084,'darkRug');
  const {tuft,crown,bedding}=drapery(api,f);
  const profile={
   suite:x=>51+19*sin(PI*x)**3+4*sin(PI*x),
   guest:x=>45+13*sin(PI*x),
   flowers:x=>46+9*sin(PI*x)**2+4*sin(3*PI*x)**2,
   writer:x=>52+2.66*sin(PI*x),
   rose:x=>47+13*sin(PI*x)**5+4*sin(3*PI*x)**2
  };
  tuft(w+1.5,profile[kind],kind==='guest'?'cane':main?'powder':kind==='flowers'?'floral':key,main);
  bedding(w,kind==='writer'?'stripe':'linen',key,main);
  if(main)crown();
  if(kind==='guest'){
   f.b('Woven foot',0,52,20,w,1.5,18,'cane');
   fillet(f,0,52.85,20,w,18,'walnut',1.7);
   for(const i of signs)f.c('Foot post',i*w/2,52,16,1.54,32,'walnut');
  }
 }
 function table(f,w,d,h,k='walnut'){
  for(const a of signs)for(const b of signs)leg(f,a*(w/2-2.65),b*(d/2-2.48),h-5,k);
  f.b('Apron',0,0,h-4,w-2,d-1.76,5.9,k,.56);
  f.b('Gilt lip',0,0,h-1.61,w-.27,d-.27,.39,'gilt');
  f.b('Table top',0,0,h-.78,w,d,1.56,k==='ivory'?'marble':k,.47);
  const n=w>40?3:1;
  for(let i=0;i<n;i++){
   const width=(w-4)/n,u=width*(i+.5-n/2);
   f.b('Drawer face',u,d/2-.52,h-4.23,width-.42,1,4.47,k,.17);
   fillet(f,u,d/2,h-4.23,width-1.59,3.35,'gilt',.17);
   f.r('Pull',u,d/2,h-4.24,u,d/2+1.12,h-4.24,.58,'gilt');
  }
 }
 function lamp(f,u,v,h,key='porcelain'){
  f.c('Gilded foot',u,v,h+.42,4.59,.83,'gilt',4.16);
  f.q('Baluster',u,v,h+.81,key,[[0,0],[2.82,0],[2.3,1],[2.03,1.78],[3.92,4.7],[3.84,5.81],[1.2,8.7],[.99,10.2],[0,10.2]]);
  f.c('Socket',u,v,h+12,.8,3,'gilt');
  f.c('Pleated shade',u,v,h+16.5,6.95,9.27,'light',4.76);
  for(const s of signs)f.c('Silk binding',u,v,h+16.5+s*4.55,s>0?4.83:7.09,.28,'gilt');
  for(let i=0;i<14;i++){
   const a=i*PI/7;
   f.r('Pleat',u+6.95*cos(a),v+6.95*sin(a),h+12,u+4.77*cos(a),v+4.77*sin(a),h+21,.074,'ivory');
  }
  f.c('Lamp finial',u,v,h+21.52,.57,1.04,'gilt');
 }
 function stool(f,k,back=true){
  for(const i of signs)for(const j of signs)leg(f,i*7.92,j*7.4,19,'walnut');
  f.b('Seat rail',0,0,19.42,20.3,19,2.3,'walnut',.65);
  f.b('Tufted seat',0,0,21.38,19.9,18.87,2.68,k,1.22);
  if(back){
   for(const i of signs)f.r('Stile',i*8.2,-7.4,19,i*6.35,-10,33,.81,'walnut');
   cartouche(f,0,-10,35.39,18.72,21.55,'walnut',1.03,'cane');
   cartouche(f,0,-9.54,35.39,16.96,19.42,'gilt',.21);
  }
 }
 function books(f,u,v,h,n){
  for(let j=0;j<n;j++){
   const a=.039*j,d=h+j*1.81;
   f.b('Morocco binding',u,v,d+.92,13,9,1.81,['wine','powder','olive'][j%3],.11,a);
   f.b('Gilt paper edges',u,v+.41,d+.92,12.76,8.51,1.37,'book',.07,a);
  }
 }
 function chaise(f){
  for(const s of signs)for(const t of signs)leg(f,s*37,t*12.51,14,'walnut');
  f.b('Recamier rail',0,0,14.31,86,32.69,5.1,'walnut',1.42);
  f.b('Gold apron',0,16.29,15,84,.33,.6,'gilt');
  f.s('Velour cushion',0,0,19.13,81,31.42,6.33,'powder',3,0,0,0,.54);
  const {cord}=drapery(api,f);
  for(const i of signs){
   const top=i>0?37.1:29.41;
   const curve=[[37*i,15.56,14],[42*i,15.56,18],[45*i,15.56,top-3],[48*i,15.56,top],[50*i,15.56,top-3],[48*i,15.56,top-4]];
   for(const j of signs)cord('Raked end','walnut',curve.map(([a,v,h])=>[a,v*j,h]),1.4,29);
   f.r('Rolled end',i*48,-15.48,top-2.45,i*48,15.48,top-2.45,3.18,'powder');
   f.b('Upholstered sweep',i*43,0,(top+14)/2,4.91,30,top-15,'powder',2.44).rotateZ(-.27*i);
   f.r('End button',i*48,15.46,top-2.5,i*48,16.92,top-2.5,.83,'gilt');
  }
  f.s('Head pillow',31,-2.1,26.72,18.3,22,7.27,'floral',3.55,0,.24,0,1.23);
 }
 return {frame,coffer,mattress,table,lamp,stool,books,fillet,cartouche,panelling,chaise};
}
