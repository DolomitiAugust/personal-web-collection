import {bedding} from './sleep-fabric.mjs';
import {softGoods} from '../../fourth-floor-milano/model/upholstery.mjs';

// Each piece has a front direction: positive v faces the viewer.
export function chamber(api){
 const {THREE:T,mesh,P,box,ball,rod,cyl}=api;
 const {soft}=softGoods(api),{sin,cos,PI}=Math;
 const signs=[-1,1];
 function at(x,z,a=0){
  const p=(u,v,h)=>[x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a),h];
  return {p,a,
   b:(n,u,v,h,w,d,t,k,r=0,turn=0)=>box(n,...p(u,v,h),w,d,t,k,r,a+turn),
   r:(n,u,v,h,s,q,y,r,k)=>rod(n,p(u,v,h),p(s,q,y),r,k),
   c:(n,u,v,h,r,t,k,top=r)=>cyl(n,...p(u,v,h),r,t,k,top),
   e:(n,u,v,h,w,d,t,k,turn=0)=>ball(n,...p(u,v,h),w,d,t,k,a+turn),
   s:(n,u,v,h,w,d,t,k,r,tilt=0,turn=0,f=.6)=>soft({p},a,n,u,v,h,w,d,t,k,r,tilt,0,turn,f),
   arc:(n,pts,r,k)=>mesh(n,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([u,v,h])=>new T.Vector3(u/P,h/P,v/P))),28,r/P,r>=1?16:8),k,x,z,0,a)
  };
 }
 // Slip-tenon rails, out-curved end cleats and inset drawers.
 function table(f,w,d,H){
  for(const i of signs){
   for(const j of signs){
    const x=i*(w/2-3.6),v=j*(d/2-2.2);
    f.r('Raked leg',x+i,v+j*.45,0,x,v,H-1.7,1.11,'wood');
    f.r('Brass shoe',x+i,v+j*.45,.12,x+i,v+j*.45,1.14,1.16,'brass');
   }
   f.b('Cloud apron',0,i*(d/2-2.32),H-3.7,w-7,1.37,4.9,'wood',.22);
   for(const h of [6,8.53])f.b('Double stretcher',i*(w/2-2.8),0,h,1.53,d-3,1.14,'woodDark',.18);
   f.arc('Everted end',[[i*(w/2-2),-d/2+.7,H-.7],[i*w*.5,0,H-.31],[i*(w/2-2),d/2-.7,H-.7]],.75,'woodDark');
  }
  f.b('Worn chestnut top',0,0,H-.85,w,d,1.7,'woodTop',.29);
  f.b('Shallow drawer',0,d/2-1.61,H-3.93,w-10,.56,3.62,'woodPanel',.11);
  f.b('Drawer reveal',0,d/2-1.25,H-3.93,w-10.93,.29,2.93,'wood',.09);
  f.e('Bronze backplate',0,d/2-1.08,H-3.91,2.86,.46,2.13,'brass');
  f.r('Pivot',0,d/2-1,H-3.61,0,d/2-.34,H-3.61,.26,'woodDark');
  f.r('Bail crossbar',-.61,d/2-.43,H-3.76,.61,d/2-.43,H-3.76,.18,'brass');
  f.arc('Pendant pull',[[-.51,d/2-.43,H-3.76],[-1,d/2-.28,H-4.47],[0,d/2-.23,H-5.21],[1,d/2-.28,H-4.47],[.51,d/2-.43,H-3.76]],.15,'brass');
  if(H<30){
   f.b('Low shelf',0,0,7.54,w-6,d-4,1.12,'wood',.13);
   f.b('Shelf edging',0,d/2-2,7.94,w-6,.52,1.42,'woodTop',.16);
  }
 }
 function chair(f,k='sage',arms=false){
  for(const i of signs){
   for(const j of signs)f.r('Seat post',i*9,j*9,.07,i*8.5,j*8.5,20.6,.89,'wood');
   f.b('Stretcher',i*8.87,0,6,1.24,18,1.31,'wood');
   f.r('Continuous stile',i*8.45,-8.5,20,i*8,-10,41,1,'wood');
   f.e('Bow crest return',i*12,-8,42,2.56,2.56,2.56,'wood');
   if(arms){
    f.e('Arm return',i*9.7,10,31.72,2.26,2.26,2.26,'woodTop');
    f.r('Arm support',i*9.2,7,20,i*9.9,7,31,.82,'wood');
    f.arc('Arm rail',[[i*8.4,-9.4,33],[i*10,0,31.5],[i*9.7,10,31.72]],1.13,'woodTop');
   }
  }
  f.b('Front spindle',0,8.7,7,18,1.3,1.53,'wood');
  f.b('Seat',0,0,20,21.5,20,2.31,'wood',.47);
  f.s('Seat cushion',0,.57,22,18.45,16.26,1.78,k,.88,0,0,.33);
  f.arc('Bow top',[[-12,-8,42],[-8,-10,41],[0,-11,42.4],[8,-10,41],[12,-8,42]],1.28,'wood');
  f.arc('Back splat',[[0,-8,21],[0,-8.33,29],[0,-10.9,42]],1.16,'woodTop').scale.x=2.6;
 }
 function wardrobe(f,w,n=2){
  f.b('Footing',0,0,2.9,w-3,22,5.8,'woodDark');
  f.b('Carcase',0,-.95,58,w,24,105.1,'woodDark',.37);
  f.b('Hood',0,0,111,w+1,27.3,2,'woodTop',.31);
  for(let j=0;j<n;j++){
   const step=w/n,u=(j+.5)*step-w/2,catchX=u+(j%2?-1:1)*(step/2-2.13);
   f.b('Frame and panel',u,11.83,57.82,step-.32,1.51,103.8,'woodPanel',.15);
   f.b('Silk panel',u,12.69,62,step-3,.25,88,'fabric');
   for(const h of [17,107])f.b('Cabinet rail',u,12.84,h,step-.62,.56,2,'wood');
   f.e('Escutcheon',catchX,13,53,2.7,.45,4,'brass');
   f.r('Leaf drop',catchX,13.58,53,catchX,13.69,47.9,.34,'brass');
   f.e('Leaf tip',catchX,13.67,48,1.06,.69,1.68,'brass');
  }
 }
 // Lamp heights correspond to the centres of the silk prisms.
 function lamp(f,h,finish='celadon'){
  const points=[[0,0],[3.32,0],[3.8,.21],[3.82,.58],[3.51,.87],[2.39,.95],[2.28,1.43],[2.48,1.78],[2.99,2.22],[3.39,2.92],[3.51,3.87],[3.23,4.94],[2.61,5.67],[1.87,6.08],[1.22,6.6],[.91,7.12],[.9,8.24],[1.22,8.38],[1.22,8.62],[0,8.62]];
  const profile=points.map(([r,y])=>new T.Vector2(r/P,y/P));
  mesh('Pear-shaped glazed lamp',new T.LatheGeometry(profile,32),finish,...f.p(0,0,h),f.a);
  f.c('Beaded lamp foot',0,0,h+.29,3.88,.5,'brass');
  f.c('Lamp collar',0,0,h+8.64,1.31,.29,'brass');
  f.c('Lamp neck',0,0,h+9.48,.57,1.74,'brass');
  f.b('Silk lantern',0,0,h+15,10.8,10.8,10.4,'light',.8);
  for(const j of signs){
   f.b('Shade binding',0,0,h+15+j*4.12,10.93,10.93,.19,'wood',.08);
   f.b('Lamp rim',0,0,h+15+j*5.23,11.43,11.43,.77,'woodDark',.27);
   for(const i of signs)f.r('Silk edge',j*5.28,i*5.28,h+9.88,j*5.28,i*5.28,h+20,.25,'wood');
  }
  f.e('Cap',0,0,h+20.81,2.4,2.4,1.6,'brass');
 }
 function bed(f,w,k,main=false){
  const m=w/2,H=main?73:53;
  f.b('Recessed deck',0,0,11.26,w,96,4.62,'woodDark',.41);
  for(const i of signs){
   for(const j of signs)f.b('Corner post',i*(m-1.4),j*46,6.3,3.3,4.7,12.6,'wood',.3);
   f.b('Through rail',i*m,0,11.75,3,99,5.83,'wood',.35);
   f.b('End board',0,i*48,11.88,w,2.75,6,'wood',.26);
   f.b('Brass inlay',0,i*49.39,12.3,w-.4,.12,.29,'brass');
  }
  const width=main?w-10:w+1,span=main?53:0;
  if(main)for(const s of signs){
   for(const y of [8,35,60]){
    f.b('Screen hinge',s*40.2,-50.44,y,4.7,1.34,3.48,'brass',.19,s*.16);
    f.c('Hinge pin',s*40.2,-50.44,y,.94,4.1,'woodDark');
   }
  }
  for(const i of (main?[-1,0,1]:[0])){
   const W=i?24:width,u=i*span,h=i?H-9:H;
   // Splayed side wings stop before the bedside tables.
   const panel=at(...f.p(u,i?-46.3:-50.66,0).slice(0,2),i*.32+f.a);
   panel.b('Framed screen',0,0,h*.5,W,2.26,h,'woodDark',.3);
   panel.b('Silk ground',0,1.22,h*.5,W-2.85,.41,h-3.61,i?'teal':'oat',.15);
   panel.b('Framed crest',0,0,h+.25,W+1.2,3.11,1.34,'woodTop',.27);
   for(const j of signs){
    panel.b('Brass key',j*(W/2-2.52),1.54,h/2,.23,.22,h-5,'brass');
    for(const y of [3,h-3])panel.b('Key fret',j*(W/2-5.31),1.53,y,5.87,.21,.33,'brass');
   }
   for(const s of signs){
    panel.b('Silk edging',0,1.52,h/2+s*(h/2-1.93),W-2.78,.38,.51,'woodTop',.15);
    panel.b('Fine inner rail',s*(W/2-1.48),1.5,h/2,.47,.32,h-3.62,'woodTop',.15);
    if(i)for(const t of signs){
     panel.b('Lattice shoulder',s*6,1.82,h/2+22*t,8.28,.76,.78,'wood',.08);
     panel.b('Lattice key',s*8.56,1.82,h/2+25*t,.76,.78,6.53,'wood',.09);
    }
   }
   if(i){
    for(let j=0;j<5;j++)panel.b('Reeded wing',j*3-6,1.88,h*.5,.64,.72,h-5,'wood',.09);
   }else{
    for(const j of signs)panel.b('Twill cord',j*W*.36,1.6,h/2,.46,.29,h-4,k);
   }
  }
  f.s('Quilted mattress',0,0,18.15,w-1,95.2,9.48,'linen',2.1,0,0,.42);
  bedding(api,f,w,k,main);
 }
 return {at,table,bed,wardrobe,chair,lamp};
}
