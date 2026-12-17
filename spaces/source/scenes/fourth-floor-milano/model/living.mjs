import {greenery} from './botanical.mjs';
import {softGoods} from './upholstery.mjs';
import {sectional,coffeeBase,mediaWall} from './family.mjs';
import {library} from './library.mjs';
import {sculptureChair} from './armchair.mjs';
import {readerTable} from './readertable.mjs';
export function living(api){
 const {THREE,group,box,ball,rod,cyl,P,mesh}=api;
 const {soft,curtain}=softGoods(api);
 const pi=Math.PI,cos=Math.cos,sin=Math.sin;
 function frame(x,z,a=0){
   const p=(u,v,h)=>[x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a),h];
   return {p,b:(n,u,v,h,w,d,t,k,r=0,b=0)=>box(n,...p(u,v,h),w,d,t,k,r,a+b),c:(n,u,v,h,r,t,k,rt=r)=>cyl(n,...p(u,v,h),r,t,k,rt),
   e:(n,u,v,h,w,d,t,k,b=0)=>ball(n,...p(u,v,h),w,d,t,k,a+b),
   r:(n,u,v,h,uu,vv,hh,r,k)=>rod(n,p(u,v,h),p(uu,vv,hh),r,k)};
 }

 function ovalRug(x,z,w,d,angle){
   // Project the weave along the flat face of this ellipse, independently
   // of its stretched circumference, and finish with a thin tonal border.
   const g=new THREE.CylinderGeometry(1,1,.65/P,108);
   const {uv,position:p}=g.attributes;
   for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)*w/52,p.getZ(i)*d/52);
   const pile=mesh('Hand tufted oval',g,'rug',x,z,.36,angle);
   pile.scale.set(w/(2*P),1,d/(2*P));
   for(const [inset,m,r] of [[.3,'taupe',.18],[4.5,'oat',.26]]){
     const pts=Array.from({length:100},(_,j)=>new THREE.Vector3(
       (w/2-inset)*cos(2*pi*j/100)/P,0,(d/2-inset)*sin(2*pi*j/100)/P));
     mesh('Wool perimeter',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),110,r/P,6,true),
       m,x,z,.655,angle);
   }
 }
 function lighting(){
   // A floor-to-ceiling masonry return hides a vertical wall washer.
   const wall=frame(266.25,340,-pi/2);
   // Continuous backing, recessed plinth and two flush returns. The narrow
   // reeded area is carved into the stone mesh rather than painted on it.
   wall.b('Mineral backing',0,2.36,67,118.5,6.08,134,'woodDark',.14);
   for(const [u,w] of [[-33.06,51.68],[29.96,58.11]]){
     wall.b('Full-height plaster return',u,6.82,67.86,w,3.71,133.26,'plaster',.15);
   }
   const n=22,lo=.94,hi=lo+n*1.29;
   const cut=new THREE.Shape();
   cut.moveTo(-lo/P,8.58/P);
   for(let j=0;j<=n*12;j++){
     const u=lo+(hi-lo)*j/(n*12);
     const h=9.13+.49*Math.pow(Math.cos(j*pi/12),2);
     cut.lineTo(-u/P,h/P);
   }
   cut.lineTo(-hi/P,8.58/P);cut.closePath();
   const relief=new THREE.ExtrudeGeometry(cut,{depth:133.18/P,bevelEnabled:false});
   relief.clearGroups();relief.rotateX(-pi/2);
   const {uv,position:pos}=relief.attributes;
   for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i),pos.getY(i));
   mesh('Reeded travertine',relief,'marble',266.25,340,1.27,pi/2);
   wall.b('Bronze light well',-3.14,5.67,67,8.14,.59,133.89,'brass',.09);
   wall.b('Grazing reflector',-5.63,6.92,70.42,2.66,1.95,109,'marble',.51);
   wall.b('Opal reveal',-3,6.75,76,1.12,.77,90,'light',.35);
   wall.b('Vertical edge',-2.22,7.12,76,.47,.47,90.44,'ink',.16);
   wall.b('Integral ledge',-3,7.81,11.52,8.11,10.14,1.62,'marble',.29);
   // Curved arm anchored on an elliptical counterweight, with a tilted
   // joint and a shallow spun reflector above the window-facing end.
   const base=frame(291,466,.49);
   base.b('Stone counterweight',0,0,4.26,10.4,14.7,8.52,'marble',1.25);
   base.b('Cable slot',0,0,8.52,4.4,1.85,.21,'oxide',.08);
   const points=[[291,466,8.5],[291,466,54],[292.4,465.3,78],[301,460,90],
     [316,450.6,94],[330,442.1,90.65],[335,439,85.09]];
   const spline=new THREE.CatmullRomCurve3(points.map(([x,z,h])=>new THREE.Vector3(
     (x-291)/P,h/P,(z-466)/P)));
   mesh('Arched lamp stem',new THREE.TubeGeometry(spline,58,.512/P,8),'ink',291,466,0);
   cyl('Pivot',335,439,84.93,1.19,2.5,'brass');
   const cap=[[0,84.53],[2.9,84.13],[5.65,83.35],[8.23,82.07],[9.82,80.45],
     [10.03,79.86],[9.92,79.73],[9.14,79.71],[4.31,80.62],[0,80.75]];
   mesh('Spun canopy',new THREE.LatheGeometry(cap.map(([r,h])=>new THREE.Vector2(r/P,h/P)),64),
     'ink',335,439,0);
   ball('Opal lens',335,439,79.51,18.36,18.36,2.71,'light');
 }
 group('WestLounge');
 ovalRug(368,389,152,184,-.157);
 sectional(api,frame,soft);
 coffeeBase(api);
 sculptureChair(api,frame,soft,395,450,2.68);
 lighting();
 mediaWall(api,frame);
 greenery(api,355,509,0,.97);
 group('EastLounge');
 library(api);
 readerTable(api,frame,soft);
 greenery(api,853,558,0,1.15);
 // High rail and softly rippled curtains, set inside the actual window reveals.
 group('WindowsUpper');
 for(const [x,z,xx,zz,side] of [[113,40,186,40,1],[310,40,426,40,1],[949,40,1020,40,1],[650,669,844,669,-1],[286,498,419,566,-1],[157,433,219,465,-1],[40,89,40,161,-1],[933,687,1042,687,-1]]){
  const angle=Math.atan2(zz-z,xx-x),w=Math.hypot(xx-x,zz-z),f=frame((x+xx)/2,(z+zz)/2,angle);
  f.r('Track',-w/2-3,0,127,w/2+3,0,127,.66,'ink');
  for(const s of [-1,1]){
   curtain(f,angle,side,s,w,x===286&&s===1?11.5:Math.min(26,w*.28));
  }
 }
}
