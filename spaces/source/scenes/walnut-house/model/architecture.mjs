import {wallFoot} from '../../../src/architectural-trim.mjs';
import {fitDoors} from '../../../src/door-hardware.mjs';
import {saucerPendant} from './vintage.mjs';
import {ceiling} from './lighting.mjs';
import {casements} from './windows.mjs';
// Millimetre shell and openings, sourced from the fourth-floor drawing.
export function architecture(api){
 const {THREE,plan,group,box,prism,rod,ball,cyl,P}=api;
 const {footprint,doors,windows,walls}=plan;
 const X=v=>24+v*P/1000,Z=v=>23.5+v*P/1000;
 const pi=Math.PI, low=.93, ceil=2.8, split=.93, rail=2.12;
 group('Floor');
 prism('Slab',footprint,-.158,-.012,'foundation');
 const t=prism('Porcelain',footprint,-.012,0,'tiles');
 const a=t.geometry.attributes, v=a.position;
 for(let i=0;i<v.count;i++)a.uv.setXY(i,v.getX(i)/4.5,v.getZ(i)/4.5);
 const damp=[
 [[240,5484],[1740,5484],[1740,8037],[240,7264]],
 [[9351,249],[10642,249],[10642,3708],[9351,3708]],
 [[10782,249],[12012,249],[12012,2842],[10782,2842]],
 [[19972,4534],[21832,4534],[21832,5929],[21547,5929],[21547,6114],[19972,6114]],
 [[19152,6234],[21547,6234],[21547,6419],[21832,6419],[21832,7914],[19152,7914]]];
 for(const p of damp){const m=prism('Wet room porcelain',p,0,.003,'wetTiles'),a=m.geometry.attributes;
 for(let i=0;i<a.position.count;i++)a.uv.setXY(i,a.position.getX(i)/1.8,a.position.getZ(i)/1.8);}
 function inside(x,z){
   let yes=false;
   for(let i=0,j=footprint.length-1;i<footprint.length;j=i++){
    const [a,b]=footprint[i],[u,v]=footprint[j];
    if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)yes=!yes;
   }
   return yes;
 }
 const skirting=wallFoot(api,inside,damp);
 function wall(n,p){skirting(p);group('WallsLow');prism(n,p,0,low,'wall');group('WallsUpper');prism(n,p,low,ceil,'wall');}
 for(const key of ['exterior','interior','tv','core','columns'])for(const [x,z,x1,z1] of walls[key])wall(key,[[x,z],[x1,z],[x1,z1],[x,z1]]);
 for(const {group:k,points} of walls.polygons)wall(k,points);
 for(const w of windows){
   if(w.infilled)continue;
   const [x,z,xx,zz]=w.centerline,ang=Math.atan2(zz-z,xx-x),c=Math.cos(ang),s=Math.sin(ang);
   const points=walls.windowPolygons.find(v=>v.id===w.id).points;
   const wet=/bath|suite/.test(w.id),bay=w.id.startsWith('bay'),sill=wet?1.35:bay?.53:.9,top=2.39;
   const len=Math.hypot(xx-x,zz-z)/1000;
   // The drawing's centre lines are not consistently oriented. Sample the
   // floor slab on both sides, beyond the exterior wall and its reveal.
   const mx=(x+xx)/2,mz=(z+zz)/2;
   const plus=inside(mx-300*s,mz+300*c),minus=inside(mx+300*s,mz-300*c);
   if(plus===minus)throw Error('Ambiguous window normal: '+w.id);
   const out=plus?-1:1;
   const point=(u,h,v)=>[X(mx)+P*(u*c-v*s*out),Z(mz)+P*(u*s+v*c*out),h*P];
   const b=(name,offset,h,width,d,height,m,side=0,r=0)=>box(name,...point(offset,h,side),width*P,d*P,height*P,m,r*P,ang);
   skirting(points);group('WallsLow');prism('Parapet',points,0,Math.min(sill,low),'wall');
   group('WallsUpper');if(sill>low)prism('Privacy parapet',points,low,sill,'wall');
   prism('Window head',points,top,ceil,'wall');
   group(wet?'WindowsUpper':'WindowsLow');
   prism('Sill',points,sill,sill+.021,'trim');
   casements(api,w,len,sill,top,wet,out,point,b);
 }
 fitDoors(api);
 // The exposed cornice and pendants can be toggled with the upper envelope.
 ceiling(api);
 saucerPendant(api,544,420);
 for(const [x,z,h,r] of [[778,631,90,8]]){
   cyl('Canopy',x,z,135,3.8,2,'ink');rod('Textile cord',[x,z,h+r],[x,z,135],.17,'ink');
   cyl('Pendant fitting',x,z,h+r,1.8,3,'brass');ball('Opal pendant',x,z,h,2*r,2*r,2*r,'light');
 }
}
