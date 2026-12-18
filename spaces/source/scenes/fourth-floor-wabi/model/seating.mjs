import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';

// The casing and its cord share the same cloth surface, including the corners.
// Plan units stay local to the chair until the final placement.
export function tailor({THREE:T,mesh,P},style){
 const {abs,sin,cos,exp,max,min,sign}=Math;
 const flax=style==='wabi',silk=style==='song';
 return function sew(f,name,u,v,h,w,d,t,mat,radius,tilt=0,roll=0,turn=0,fill=1){
  const up=t>d,loose=fill>1.1,thin=min(t,d)<3.5;
  const A=w/2,B=(up?t:d)/2,C=(up?d:t)/2,r=min(radius,.97*A,.97*B,.98*C);
  const phase=u*.23+v*.11+h*.63;
  const silkTuft=silk&&loose;
  const nx=thin?18:w>48?34:loose||up?30:24, ny=thin?16:loose?26:20;
  const shell=new T.BoxGeometry(2,2,2,nx,up?ny:8,up?8:ny);
  shell.clearGroups();
  shell.deleteAttribute('normal');
  shell.deleteAttribute('uv');
  const g=mergeVertices(shell,1e-5),p=g.attributes.position;
  const uv=new T.BufferAttribute(new Float32Array(p.count*2),2);
  g.setAttribute('uv',uv);
  // Tighten the grid at the turned edges without over-subdividing the middle.
  const remap=x=>x*(1.36-.36*x*x);
  function cloth(i,j,k){
   const a=remap(i),b=remap(j),c=remap(k);
   let x=a*A,y=b*B,z=c*C;
   const dx=sign(x)*max(0,abs(x)-A+r),dy=sign(y)*max(0,abs(y)-B+r),dz=sign(z)*max(0,abs(z)-C+r);
   const q=r/Math.hypot(dx,dy,dz)-1;
   x+=q*dx;y+=q*dy;z+=q*dz;
   const span=(1-a*a)*(1-b*b),edge=1-max(abs(a),abs(b));
   const creases=sin(19*a+phase+4*b)*exp(-6*(1-abs(b)))+cos(21*b+2*phase-4*a)*exp(-6*(1-abs(a)));
   const loft=fill*(.11+1.34*span)+(loose?.59*span:0);
   const fold=(loose?.31:thin?.055:flax?.17:.115)*creases;
   const lip=.13*min(fill,1)*exp(-120*(edge-.13)**2);
   z+=c*(loft+fold-lip)*(up||c>0?1:.18);
   if(loose){
    x+=.19*sin(phase+4*b)-a*.57*(1-b*b);
    y+=.46*b*(a*a-.49)+.13*cos(6*a+phase);
    z-=c*max(0,b)*.58*exp(-9*a*a);
   }else if(flax){
    y+=.07*b*sin(phase+7*a);
    if(up)z+=.33*a*a-.18;
   }
   if(silkTuft&&c>0){
    const rr=x*x+y*y;
    z-=c*exp(-.23*rr)*(1.38+.22*sin(6*Math.atan2(x,y))*min(1,rr));
   }
   return new T.Vector3(x/P,(up?y:z)/P,(up?z:y)/P);
  }
  for(let i=0;i<p.count;i++){
   const pt=cloth(p.getX(i),up?p.getY(i):p.getZ(i),up?p.getZ(i):p.getY(i));
   p.setXYZ(i,pt.x,pt.y,pt.z);
   const b=up?pt.y:pt.z,c=up?pt.z:pt.y;
   uv.setXY(i,(pt.x+c*.24)*P/29,(b+c*.23)*P/29);
  }
  g.computeVertexNormals();
  const add=(n,g,m)=>mesh(n,g,m,...f.p(u,v,h),f.a+turn);
  const pad=add(name,g,mat);
  pad.rotateZ(roll);pad.rotateX(tilt);
  if(silkTuft){
   const pin=new T.SphereGeometry(1,14,8).scale(.55/P,.55/P,.25/P);
   const q=cloth(0,0,1);
   pin.translate(q.x,q.y,q.z+.09/P);
   add('Silk button',pin,'oat').quaternion.copy(pad.quaternion);
  }
  const cord=flax?(loose?'linen':mat):silk?(loose?'oat':'sage'):mat==='oat'?'gilt':mat==='stripe'?'wine':loose?'oat':mat;
  const points=[];
  for(let i=0;i<nx;i++)points.push(cloth(2*i/nx-1,-1,0));
  for(let j=0;j<ny;j++)points.push(cloth(1,2*j/ny-1,0));
  for(let i=0;i<nx;i++)points.push(cloth(1-2*i/nx,1,0));
  for(let j=0;j<ny;j++)points.push(cloth(-1,1-2*j/ny,0));
  const spline=new T.CatmullRomCurve3(points,true);
  const seam=new T.TubeGeometry(spline,thin?76:108,(thin?.092:flax?.114:silk?.125:.16)/P,6,true);
  add('Welt seam',seam,cord).quaternion.copy(pad.quaternion);
  return pad;
 };
}
