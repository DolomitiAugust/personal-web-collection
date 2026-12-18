import {shapePillow} from '../../fourth-floor-milano/model/bed-linen.mjs';
// Coordinates are (across, away from the wall, height), in plan units.
const {PI,sin,cos,abs,max,min,hypot,exp,sign}=Math;
export function drapery({THREE:T,P,mesh},f){
 function panel(name,key,nx,ny,point){
  const v=[],index=[],uv=[];
  for(let i=0;i<=ny;i++)for(let j=0;j<=nx;j++){
   const x=j/nx,t=i/ny,[a,b,c]=point(x,t),p=v.length/3;
   v.push(a/P,c/P,b/P);uv.push(x*2.42,3*t);
   if(i&&j)index.push(p-nx-2,p-nx-1,p,p-nx-2,p,p-1);
  }
  const g=new T.BufferGeometry();
  g.setIndex(index);g.setAttribute('position',new T.Float32BufferAttribute(v,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const piece=mesh(name,g,key,...f.p(0,0,0),f.a);
  piece.material.side=T.DoubleSide;
 }
 function cord(name,key,points,r,count=48){
  const curve=new T.CatmullRomCurve3(points.map(([x,z,h])=>new T.Vector3(x/P,h/P,z/P)));
  return mesh(name,new T.TubeGeometry(curve,count,r/P,7),key,...f.p(0,0,0),f.a);
 }
 function tieBack(s){
  function cloth(x,t){
   const fold=2*PI*(x*5+.08*sin(PI*t*4+x*6)),gather=exp(-((t-.65)**2)/.034);
   const a=s*(18+37*sin(t*PI*.81)+x*(22-15*gather)+4*t);
   return [a,-41.7+1.78*sin(fold)+1.08*cos(x*4)-3.5*t+3.8*x,121-119*t+.41*t**7*cos(x*9*PI)];
  }
  panel('Gathered linen tester','curtain',42,26,cloth);
  cord('Silk braid','powder',Array.from({length:27},(_,i)=>cloth(0,i/26)),.29,47);
  const [a,b,h]=cloth(.5,.65);
  f.c('Curtain tie',a,b,h,5.74,2.31,'gilt');
  for(const y of [-.86,.86])f.c('Braided tie rim',a,b,h+y,5.86,.28,'bronze');
  f.c('Silk tassel',a,b+5.1,h-5.1,1.08,4.76,'honey',.53);
  f.c('Knot',a,b+5.1,h-2.53,.84,1.06,'gilt',.5);
  f.r('Tassel cord',a,b+5.1,h,a,b+5.1,h-2,.28,'gilt');
 }
 function crown(){
  f.b('Tester',0,-47.7,122,81,17,3.62,'ivory',.78);
  f.b('Gilt lipping',0,-39.12,121.37,80,.4,.64,'gilt');
  tieBack(-1);tieBack(1);
  const festoon=(x,t)=>[(x-.5)*78,-39.7+1.28*cos(17*PI*x)+2*t,120.7-t*(4+12*sin(PI*x))];
  panel('Draped valance','curtain',56,9,festoon);
  cord('Scalloped cord','powder',Array.from({length:57},(_,i)=>festoon(i/56,1)),.31,92);
 }
 function bedding(w,key,accent,main){
  const half=w/2;
  function fold(d){
   const a=min(PI*.5,d/5.4);
   return [5.4*sin(a),5.4*(1-cos(a))+max(0,d-8.49)];
  }
  function sample(u,v,lift=0){
   const dx=max(0,abs(u)-half+3),dz=max(0,v-44);
   const [sx,hx]=fold(dx),[sz,hz]=fold(dz),k=min(1,(dx+dz)/8);
   const crease=sin(.34*u+.07*v+w+.65*sin(.24*v))+.38*cos(.85*u+.04*v);
   const seam=sin(v*.5+u*.062)+.56*sin(v*.33+u*.49);
   const sag=sin(u*.27+sin(v*.14+w))+.47*sin(.41*v+.13*u)+.41*cos(.72*u+.032*v);
   const corner=hypot(hx,hz),puff=.16*cos(2*PI*(u+v)/10)+.16*cos(2*PI*(u-v)/10);
   const bias=v-.31*u+6+.9*sin(.18*u+w);
   const gathered=(.98*exp(-((bias/2.72)**2))-.33*exp(-(((bias+3.17)/2.14)**2)))*exp(-((u/29)**2));
   return [u+sign(u)*(sx-dx+min(1,dx/8)*(.57*seam+lift)),v+sz-dz+min(1,dz/8)*(.51*sag+lift),
    26.21+gathered+lift*(1-.88*k)-corner+.46*sag+.29*seam+puff+.32*crease+.38*k*seam];
  }
  panel('Draped linen counterpane',key,52,53,(x,t)=>sample((2*x-1)*(half+16.1+.36*cos(t*23)),-32+93*t+.7*sin(PI*4*x)));
  // The folded cuff, its embroidered braid and the throw share the same drape.
  const cuff=(x,t)=>sample((2*x-1)*(half+9),-30+14*t+.8*cos(7*x+w),1.26+.64*sin(PI*t)
   +.92*exp(-(((t-.71-.046*sin(13*x+w))/.15)**2))+.32*exp(-(((t-.16)/.11)**2)));
  panel('Flax fold','linen',50,12,cuff);
  for(const row of [.79,.91])panel('Embroidered selvedge',accent,50,1,(x,t)=>{
   const [a,b,h]=cuff(x,row+.033*t);return [a,b,h+.12];
  });
  const foot=(x,t,raise=0)=>{
   const u=(2*x-1)*(half+17),v=19+t*32+2*sin(x*5+w)+.65*cos(x*11);
   const diamond=sin((u+v)*PI/9)**2*sin((u-v)*PI/9)**2;
   const relief=(main?.94:.56)*diamond;
   const lip=.78*exp(-(((t-.084-.021*cos(9*x+w))/.067)**2));
   const loft=relief+lip+.24*sin(16*t+x*12)+.66*exp(-(((t-.38-.13*sin(7*x))/.094)**2));
   return sample(u,v,1.28+loft+raise);
  };
  const cols=main?91:54,rows=main?32:23;
  panel('Jacquard throw',accent,cols,rows,foot);
  for(const i of [1,rows-2])panel('Woven hem','linen',cols,1,
    (x,t)=>foot(x,(i+t*.55)/rows,.19));
  for(const t of [0,1]){
   cord('Rolled binding',accent,Array.from({length:cols+1},(_,i)=>foot(i/cols,t)),.22,cols);
  }
  if(main)for(let j=0;j<48;j++){
   const x=.13+.74*j/47,[a,b,h]=foot(x,1);
   // Short, uneven bullion fringe follows the fold at the foot of the bed.
   const len=2.38+.37*sin(j*3.73);
   f.r('Fringe knot',a,b,h,a,b+.44,h-.43,.19,'ivory');
   f.r('Bullion fringe',a,b+.44,h-.43,a+.16*sin(j),b+.66,h-len,.14,'ivory');
  }
  const n=w>63?2:1;
  for(let i=0;i<n;i++){
   const x=(i-(n-1)/2)*w*.47;
   shapePillow(f.s('Linen pillow',x,-39,31,n===1?36:w*.463,10.3,17,'linen',4.42,-.34,.03,0,1.27),P,w+2*i,1.23);
   shapePillow(f.s('Piped cushion',x+(n===1?6:0),-28.8,31.04,n===1?23:w*.321,7.99,13.4,main?'floral':accent,3.58,-.29,0,.081*(i-.5),1.21),P,w-i,1.49);
  }
 }
 function tuft(w,top,finish,main){
  const pitch=main?9.08:10.9;
  const surface=(x,t)=>{
   const a=(x-.5)*w,h=18+t*(top(x)-18);
   const l=(a+h-42)*PI/(2*pitch),r=(a-h+42)*PI/(2*pitch);
   const p=sin(l)**2,q=sin(r)**2;
   // Diagonal seams sink into the batting towards the pulled buttons.
   const d=finish==='cane'?0:1.27+.85*p*q-.39*(exp(-p*9)+exp(-q*9))-.92*exp(-7*(p+q));
   return [a,-50.79+d,h];
  };
  panel('Padded crested headboard',finish,main?105:52,main?54:27,surface);
  if(finish!=='cane')for(let k=-4;k<=4;k++)for(let t=-1;t<=2;t++)if(!((t+k)%2)){
   const h=42+pitch*t,x=k*pitch;
   if(abs(x)<w/2-3&&h<top(.5+x/w)-3)f.r('Covered button',x,-51.51,h,x,-50.02,h,.62,main?'gilt':finish);
  }
  const outline=Array.from({length:37},(_,i)=>[(i/36-.5)*w,-50.08,top(i/36)]);
  cord('Carved crest','walnut',outline,1.52,70);
  cord('Gilt crest bead','gilt',outline.map(([a,b,h])=>[a,b+1.38,h+.19]),.27,70);
  cord('Inset welt',main?'ivory':'gilt',outline.map(([a,b,h])=>[a,b+(finish==='cane'?-.64:1.39),h-2.11]),.21,48);
  for(const s of [-1,1]){
   f.c('Head post',s*w/2,-50,top(s>0?1:0)/2,1.58,top(s>0?1:0),'walnut');
   f.q('Finial',s*w/2,-50,top(s>0?1:0)-.44,'gilt',[[0,0],[1.77,0],[1.77,.92],[.97,1.35],[1.26,2.5],[.74,3.21],[0,3.54]]);
  }
 }
 return {panel,cord,crown,bedding,tuft};
}
