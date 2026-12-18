import {hardware} from '../../../src/bath-hardware.mjs';
const {PI,sin,cos}=Math;
function arch(api,f,u,v,width){
 const {THREE:T,P}=api;
 const base=57,top=82;
 function leaf(offset,key,r,depth){
  const w=r/P,q=base/P,s=top/P;
  const sh=new T.Shape();
  sh.moveTo(-w,q);sh.lineTo(w,q);sh.lineTo(w,s);
  sh.absarc(0,s,w,0,PI,false);sh.lineTo(-w,q);
  const g=new T.ExtrudeGeometry(sh,{depth:depth/P,bevelEnabled:false,curveSegments:18});
  g.clearGroups();api.mesh('Arched '+key,g,key,...f.at(u,v+offset,0),f.a);
 }
 const r=width/2;
 for(const h of [63,79])f.b('Hanging cleat',u,v-.65,h,width*.75,1.39,1.72,'walnut',.12);
 leaf(0,'bronze',r,.67);
 leaf(.64,'gilt',r-.44,.23);
 leaf(.84,'mirror',r-1.09,.14);
 f.b('Mirror sill',u,v+.92,57.65,width,1.85,1.37,'brass',.24);
}
function washstand(api,f,w,d){
 const paired=w>55,centres=paired?[-w*.25,w*.25]:[0];
 const {THREE:T,P}=api;
 const R=Math.min(w*.31,11),D=(d-6)*.45;
 // Elliptical holes continue through the marble. The lathed porcelain lip
 // folds back on itself, exposing a full glazed shell above the open legs.
 const plate=new T.Shape(),m=w/2/P,n=d/2/P;
 plate.moveTo(-m,-n);plate.lineTo(-m,n);plate.lineTo(m,n);plate.lineTo(m,-n);plate.closePath();
 for(const x of centres){
  const hole=new T.Path();
  hole.absellipse(x/P,-1.25/P,R/P,D/P,0,PI*2,false);
  plate.holes.push(hole);
  const bowl=f.lathe('Oval pedestal bowl',x,1.25,41.72,[[0,-7.79],[R*.36,-7.58],[R*.65,-6.6],[R*.84,-4.53],[R*.96,-1.4],[R-.11,.05],[R+.93,.09],[R+1.06,.38],[R+.86,.62],[R-.33,.65],[R-.72,.33],[R-.84,-1.44],[R*.71,-4.56],[R*.54,-6.1],[R*.25,-6.97],[0,-7.12]],'porcelain',36);
  bowl.scale.z=D/R;
  f.c('Pop-up drain',x,1.25,34.77,1.02,.33,'brass');
  f.tap(x,-d/2+2.86,41.74,.79);
  f.c('Trap tube',x,1.25,28.56,.78,11.99,'brass');
  f.c('Bottle trap',x,1.25,22.63,1.51,5.36,'gilt');
  f.r('Return pipe',x,1.25,23,x,-d/2,23,.68,'brass');
  hardware(api,f,'Bottle trap unions',({stem,face})=>{
   stem('bronze',x,1.25,33.36,1.01,.91,1.57);
   stem('brass',x,1.25,24.84,1.61,.44,1.44);
   stem('bronze',x,1.25,25.26,1.14,.82,.91);
   stem('bronze',x,1.25,19.83,1.14,.37,1.6);
   stem('brass',x,1.25,19.47,.69,.44);
   face('gilt',x,-d/2+1,23,1.47,.47,1.22);
   face('bronze',x,-d/2+1.44,23,.91,.74,.74);
  });
  arch(api,f,x,-d/2+1.18,Math.min(27,w/centres.length-4.2));
 }
 const slab=new T.ExtrudeGeometry(plate,{depth:1.73/P,bevelEnabled:false,curveSegments:18});
 slab.rotateX(-PI/2);slab.clearGroups();api.mesh('Pierced marble top',slab,'marble',...f.at(0,0,40),f.a);
 const back=-d/2;
 f.b('Glazed wainscot',0,back+.51,28.4,w,1,56.8,'metro');
 f.b('Tile cap',0,back+.89,56.25,w,1.49,1.08,'ivory',.22);
 f.b('Brass line',0,back+1.49,55.23,w,.23,.29,'brass');
 f.b('Front lip',0,d/2-.19,40.42,w-.16,.76,2.41,'marble',.31);
 for(const s of [-1,1]){
  const x=s*(w/2-2);
  for(const v of [back+2.44,-back-2.44]){
   f.c('Tube leg',x,v,21.3,.71,38,'brass');
   for(const h of [1.44,9,38.45])f.c('Turned sleeve',x,v,h,1.13,2.71,'gilt');
   f.c('Ferrule',x,v,3.71,.87,.63,'bronze');
  }
  f.r('Side rail',x,back+2.6,35.7,x,-back-2.6,35.7,.41,'brass');
 }
 f.b('Lower shelf',0,0,9,w-3,d-4,1.1,'marble',.22);
 f.r('Front rail',-w/2+2,-back-2.44,37.92,w/2-2,-back-2.44,37.92,.41,'brass');
 if(paired){
  f.lathe('Perfume flacon',0,-1.16,41.74,[[0,0],[1.47,0],[2.08,.8],[2.08,3.76],[1.5,4.25],[.8,4.91],[.8,5.55],[0,5.55]],'powder');
  f.c('Bottle stopper',0,-1.16,47.96,.96,1.39,'brass');
  f.b('Dish',0,4.68,42.14,7.41,5.45,.78,'porcelain',.36);
  f.e('Savon',0,4.62,43.61,5.32,3.9,2.22,'rose');
  for(const s of [-1,1])for(let i=0;i<3;i++){
   const h=10.79+2.47*i;
   f.b('Fresh towels',s*16,0,h,17.28-i*.38,12.9,2.46,i===1?'powder':'linen',.96);
   f.b('Selvedge',s*16,6.44,h,15.37,.12,.29,'ivory');
  }
 }
 f.r('Sconce arm',0,back,98,0,back+5,98,.5,'brass');
 f.r('Wall plate',0,back,98,0,back+.69,98,2.19,'bronze');
 f.c('Porcelain collar',0,back+5,99.06,1.42,2.28,'brass');
 f.e('Opal lamp',0,back+5,103.03,6.36,6.36,6.36,'light');
 f.c('Shade cup',0,back+5,100.22,1.42,.59,'gilt',2.07);
}
function wc(f,[x,z,a,edge,side=-1]){
 const gap=Math.abs(edge-(a===PI?z:x)),w=Math.min(9,gap-10.6);
 f.b('Cistern',0,-10.4-w/2,31,20.04,w,17.91,'porcelain',1.12);
 f.b('Pipe box',0,-(gap+10)/2,9.12,10,gap-10,17.8,'porcelain',.53);
 f.b('Cistern lid',0,-10.4-w/2,40.49,20.84,w+.82,1.52,'porcelain',.47);
 f.c('Flush button',0,-10.4-w/2,41.48,1.31,.63,'brass');
 f.b('Pedestal back',0,-8.65,12,14,6.72,23.36,'porcelain',.69);
 const china=f.lathe('Floor pan',0,2,0,[[0,0],[7.87,.21],[7.87,1.25],[6.92,3.18],[6.19,8.01],[7.23,11.29],[8.71,14.31],[9.05,18.04],[8.99,19.1],[0,19.1]],'porcelain');
 china.scale.z=1.4;
 f.e('Oak seat',0,2.07,19.89,18.35,25.29,2.57,'walnut');
 f.e('Lid',0,2.07,21.11,18.32,25.33,2.13,'porcelain');
 f.r('Hinge pin',-6.22,-9.77,20.94,6.22,-9.77,20.94,.52,'brass');
 f.r('Mount',side*12,-gap,27,side*12,-8.05,27,.34,'brass');
 f.r('Paper roll',side*12,-8.03,27,side*12,-2.5,27,2.51,'white');
}
function bath(api,frame,room){
 const {back,low,glass,mat,drain}=room;
 const [x,z,a,l,r,d]=back,w=r-l,u=(l+r)/2;
 const f=frame(x,z,a),H=low?62:108;
 wc(frame(...room.wc.slice(0,3)),room.wc);
 f.b('Dado',u,-d/2,H/2,w,d,H,'ivory');
 f.b('Glazed tiles',u,.64,H/2,w,1.33,H,'metro');
 f.b('Ceramic border',u,1.34,H-3.35,w,.19,.73,'powder');
 f.b('Dado cap',u,(-d+1.52)/2,H+.31,w,d+1.52,.7,'brass');
 f.b('Drain',...drain,.24,9.12,1.65,.15,'bronze');
 for(let j=-5;j<=5;j++)f.b('Drain slots',drain[0]+j*.74,drain[1],.35,.3,1.21,.08,'oxide');
 f.c('Downlight stem',0,19,129,.6,14.67,'brass');
 f.c('Bell collar',0,19,122.31,4.27,1.21,'brass');
 f.c('Shower diffuser',0,19,121.09,3.97,1.26,'light',4.08);
 f.c('Riser',0,10,120,.52,32,'brass');
 f.lathe('Rain bell',0,10,103.35,[[0,0],[6.87,0],[6.97,.77],[6.57,1.42],[4.84,1.63],[2.26,2.32],[1.34,3.8],[.52,3.8]],'brass',32);
 f.c('Rose',0,10,103.29,6.55,.14,'ivory');
 hardware(api,f,'Bell spray face',({rose,ring,stem})=>{
  rose('bronze',10,103.22,[[1.36,6],[3.43,14],[5.54,22]]);
  for(const r of [2.45,4.58,6.35])ring('gilt',0,10,103.207,r,.16,false);
  stem('gilt',0,10,107.02,.9,.61,.73);
  stem('bronze',0,10,135.63,.66,.77,1.71);
 });
 f.r('Tub filler',-5.75,3.62,48.9,5.75,3.62,48.9,.85,'brass');
 for(const j of [-1,1]){
  f.r('Valve seat',j*4.81,1.16,48.9,j*4.81,5.27,48.9,1.04,'brass');
  f.r('Knob',j*4.81,5.27,48.9,j*4.81,5.89,48.9,.79,'porcelain');
 }
 const s=l<-12?-1:1;
 f.curve('Handshower hose',[[0,3.6,48.79],[0,5,22],[s*4.28,5.5,17],[s*9.6,5,22],[s*9.6,4.1,48.82]],.21,'bronze',28);
 f.r('Bracket',s*9.6,1.16,51,s*9.6,4.1,51,.61,'brass');
 f.c('Shower handle',s*9.6,4.1,53.38,.61,10.1,'porcelain');
 f.front('Hand rose',s*9.6,4.1,58.28,[[0,-.62],[2,.46],[2.38,1.18],[0,1.18]],'gilt',18);
 hardware(api,f,'Porcelain crossheads',({face,hand,stem,plate})=>{
  hand('porcelain',s*9.6,5.28,58.28,2.19);
  stem('gilt',s*9.6,4.1,50.55,.79,.91);
  stem('brass',s*9.6,4.1,47.94,.41,.78,.68);
  face('gilt',s*9.6,1.28,51,1.19,.58,.87);
  stem('gilt',0,3.62,47.03,.48,1.28,.83);
  for(const j of [-1,1]){
   const x=j*4.81;
   face('gilt',x,1.29,48.9,1.83,.67,1.26);
   face('bronze',x,4.86,48.9,1.21,.36,1.1);
   for(const [w,t] of [[3.47,.39],[.39,3.47]])plate('brass',x,5.45,48.9,w,.37,t);
   face(j<0?'wine':'blue',x,5.86,48.9,.26,.09);
  }
 });
 for(const [x,z,j,k] of glass){
  const d=Math.hypot(j-x,k-z),g=frame(x,z,Math.atan2(k-z,j-x));
  g.b('Fixed glass',d/2,0,51,d,.39,100,'glass');
  for(const h of [1,81,101])g.b('Gallery rail',d/2,0,h,d,.85,1.16,'brass',.12);
  for(const u of [.43,d/2,d-.43])g.b('Stile',u,0,51,.86,.85,100,'brass',.12);
  for(let i=0;i<6;i++)g.b('Etched glass',d/2,.22,15+9.5*i,d,.08,8.5,'frost');
  hardware(api,g,'Medallion and ferrules',({face,plate})=>{
   for(const u of [.63,d/2,d-.63]){
    face('gilt',u,.4,81,1.11,.32,.85);
    face('bronze',u,.7,81,.63,.17,.46);
    plate('bronze',u,0,1.46,1.25,1.17,1.31);
   }
  });
 }
 const [mx,mz,mw,md]=mat;
 api.box('Washable mat',mx,mz,.42,mw,md,.5,'stripe',.21);
}
export function salons(api,frame,rooms,stands){
 for(const room of rooms){api.group(room.name);bath(api,frame,room)}
 stands.forEach(([x,z,w,d,a],i)=>{
  api.group(i===4?'Bath05':'ExternalBasins');
  washstand(api,frame(x,z,a),w,d);
 });
}
