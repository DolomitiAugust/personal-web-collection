// Brushwork laid on the actual paper / silk planes. A separate coordinate
// system lets a painting sit on the desk or stand up inside the bed screen.
export function studio(api){
 const {THREE:T,P,mesh}=api;
 const {sin,cos,PI}=Math;
 function painting(f,u,v,h,scale,standing){
  const p=(x,y,l)=>standing?f.p(u+x*scale,v+l*scale,h+y*scale):f.p(u+x*scale,v-y*scale,h+l*scale);
  function shape(n,s,k,l){
   const g=new T.ShapeGeometry(s,7);g.scale(scale/P,scale/P,scale/P);
   const o=mesh(n,g,k,...p(0,0,l),f.a);
   if(!standing)o.rotateX(-PI/2);
   return o;
  }
  function leaf(x,y,q,r,w,key,l,arch=.16){
   const s=new T.Shape(),a=Math.atan2(r-y,q-x),u=sin(a)*w,v=cos(a)*w;
   s.moveTo(x,y);s.quadraticCurveTo((x+q)/2-u*(1+arch),(y+r)/2+v*(1+arch),q,r);
   s.quadraticCurveTo(x+(q-x)*.61+u*(1-arch),y+(r-y)*.61-v*(1-arch),x,y);
   shape('Brush leaf',s,key,l);
  }
  function orb(x,y,w,k,l){
   const s=new T.Shape();s.absarc(x,y,w,0,2*PI,false);shape('Painted dot',s,k,l);
  }
  function line(x,y,u,v,w,key,l){
   const s=new T.Shape(),a=Math.atan2(v-y,u-x),dx=sin(a)*w,dz=cos(a)*w;
   s.moveTo(x+dx,y-dz);s.lineTo(x-dx,y+dz);s.lineTo(u-dx*.7,v+dz*.7);s.lineTo(u+dx*.7,v-dz*.7);s.closePath();
   shape('Silk stroke',s,key,l);
  }
  orb(-7,3.9,2.3,'taupe',.035);
  for(const [x,y,q,r] of [[-11,-6,-6,-3],[-6,-3,2,-1.3],[2,-1.3,7,2],[7,2,10,5],[1,-1.6,-3,3],[-5,-2.7,-7,1]]){
   line(x,y,q,r,.135,'pine',.066);
   line(q-.27,r+.16,q+.27,r-.16,.081,'pine',.085);
  }
  for(const [x,y,sign] of [[-7,1,-1],[-3,3,-1],[7,2,1],[10,5,1],[2,-1.3,1],[-6,-3,-1]]){
   for(let i=0;i<4;i++){
    const dx=(i<3?1:-1)*sign*(1.57+cos(i*9)+.5),dy=1.34-i*1.04;
    line(x,y,x+dx*.45,y+dy*.37,.059,'leafDark',.089);
    leaf(x+dx*.35,y+dy*.3,x+dx,y+dy,.51,['sage','teal','pine','leafDark'][i],.11+i*.021,.65);
   }
  }
  // A small kingfisher perches toward the open part of the composition.
  line(-1.2,-2,-1.2,-.98,.082,'ochre',.158);line(-.71,-1.92,-.42,-1,.084,'ochre',.163);
  leaf(-1.1,-1.22,3.21,1.5,.67,'pine',.17);
  leaf(-2.63,.84,.42,-1.23,1.75,'straw',.185,.06);
  leaf(-2.24,.9,.76,-1.54,1.38,'teal',.21,.67);
  leaf(-1.55,.55,1.29,-1.56,.71,'pine',.23,.6);
  orb(-2.1,.83,1.03,'teal',.24);
  orb(-2.55,.87,.23,'sumi',.27);orb(-2.6,.93,.071,'white',.28);
  leaf(-2.94,1.04,-5.17,.28,.34,'sumi',.26);
  orb(-2.24,.42,.28,'cream',.268);
  const stamp=new T.Shape();stamp.moveTo(10,-4);stamp.lineTo(11.3,-4);stamp.lineTo(11.3,-5.3);stamp.lineTo(10,-5.3);stamp.closePath();
  shape('Seal imprint',stamp,'clay',.19);
 }
 function pigments(f,h){
  f.b('Ink felt',-2,.3,h+.11,49,26,.22,'pine',.09);
  f.b('Scroll brocade',-2,.3,h+.27,43.6,21.8,.18,'oat',.06);
  f.b('Painting paper',-2,.3,h+.42,34.4,19.77,.13,'paper');
  painting(f,-2,.3,h+.49,1.24,false);
  for(const i of [-1,1]){
   f.r('Axis',-2+i*21.8,-12,h+1.58,-2+i*21.8,12.5,h+1.58,.57,'woodDark');
   f.r('Mounted scroll',-2+i*21.8,-10.7,h+1.58,-2+i*21.8,11.27,h+1.58,1.24,'book');
   for(const j of [-1,1])f.r('Ivory axle',-2+i*21.8,12.47*j+.25,h+1.58,-2+i*21.8,13.4*j+.25,h+1.58,.79,'celadon');
  }
  for(const [i,k] of ['pine','teal','clay','sumi'].entries()){
   const u=-34-i%2*5.9,v=-3.47+Math.floor(i/2)*6.1;
   f.c('Colour dish',u,v,h+.59,1.53,1.17,'ceramic',2.79);f.c('Tint',u,v,h+1.23,2.33,.12,k);
  }
  f.b('Inkstone',33,7,h+.72,8,9,1.44,'sumi',.66);
  f.e('Ink pool',33,8,h+1.41,6.6,5.1,.26,'black');
  for(const i of [-1,1]){
   f.b('Inkstone rail',33+3.27*i,7,h+1.55,.44,7.43,.38,'slate',.17);
   f.b('Inkstone rail',33,7+3.64*i,h+1.55,6.66,.47,.38,'slate',.17);
  }
  for(let i=0;i<4;i++)f.b('Grinding ridge',33,4.26+i*.32,h+1.45,4.65,.14,.12,'black',.05);
  f.c('Ru brush washer',35,-6,h+1.88,3.81,3.76,'celadon',5.16);
  f.c('Pool in brush washer',35,-6,h+3.81,4.76,.16,'sage');
  const lip=new T.TorusGeometry(5.04/P,.24/P,8,48);
  mesh('Rolled porcelain lip',lip,'celadon',...f.p(35,-6,h+3.79)).rotateX(-PI/2);
  for(const i of [0,1]){
   const x=24+i*2.7;
   f.e('Rest',x,-3,h+1.02,3.25,1.94,2.01,'celadon');
   f.r('Bamboo brush',x,9,h+.35,x,-6.2,h+2.83,.34,i?'woodTop':'woodDark');
   f.r('Binding',x,-5,h+2.67,x,-7,h+3,.45,'sumi');
   for(const z of [-5.15,-6.73])f.r('Brush ferrule',x,z,h+1.85-z*.164,x,z-.21,h+1.88-z*.164,.477,'brass');
   f.c('Tapered bristles',x,-8.82,h+3.29,.47,3.67,i?'linen':'pine',.043).rotateX(-1.411);
  }
 }
 function books(f,u,v,h,n,k='teal'){
  for(let j=0;j<n;j++){
   const level=h+j*1.77;
   f.b('Text block',u,v,level+.88,12,16,1.6,'book',.13);
   f.b('Thread binding',u+5.7,v,level+.91,1.16,16.35,1.69,k,.12);
   f.b('Cloth cover',u,v,level+1.68,12.5,16.3,.17,k);
  }
  f.b('Title slip',u-3.76,v-2.39,h+n*1.77+.04,1.8,7.96,.08,'paper');
  for(let j=0;j<5;j++){
   f.b('Sewing',u+5.73,v-6+3*j,h+n*1.77+.07,1.23,.13,.14,'oat',.05);
   f.b('Label',u-3.76,v-4.66+1.07*j,h+n*1.77+.12,.72,.9,.08,'pine');
  }
 }
 return {painting,pigments,books};
}
