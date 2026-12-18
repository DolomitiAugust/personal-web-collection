import {hardware} from '../../../src/bath-hardware.mjs';
const pi=Math.PI;
function mirror(f,u,v,W){
 // Twin recessed silvering panels used only over paired bowls.
 f.b('Mirror case',u,v,78,W+1.35,2.52,36,'woodDark',.38);
 f.b('Burnished inner frame',u,v+1.38,78,W+.36,.26,34.71,'brass',.12);
 f.b('Mirror',u,v+1.54,78,W,.12,34.25,'mirror',.05);
 for(const s of [-1,1]){
  f.b('Mirror stile',u+s*(W/2+1),v,78,.69,3.64,38.5,'woodTop',.19);
  f.b('Lintel',u,v,78+s*17.81,W+2.01,4.15,1.22,'woodTop',.16);
 }
}
function wallMixer(f,u,v){
 const h=51.64;
 for(const x of [u,u+5]){
  f.face('Escutcheon',x,v,h,[[1.76,-.15],[1.76,.13],[1.62,.28],[1.32,.28],[1.28,.22],[.39,.22]],'bronze',28);
 }
 f.r('Wall spout',u,v+.13,h,u,.58,h,.5,'brass');
 f.r('Spout cuff',u,v+.23,h,u,v+1.4,h,.76,'brass');
 f.curve('Swept outlet',[[u,.45,h],[u,.85,h-.1],[u,1.15,h-.41],[u,1.22,h-1.09]],.5,'brass');
 f.c('Aerator',u,1.22,h-1.28,.57,.67,'bronze');
 f.c('Screen',u,1.22,h-1.65,.43,.16,'oxide');
 f.face('Valve',u+5,v,h,[[1.18,.17],[1.18,1.3],[1.11,1.39],[1.11,1.51],[1.18,1.57],[1.18,2.56],[1.04,2.68],[0,2.68]],'brass',32);
 f.r('Valve seam',u+5,v+1.37,h,u+5,v+1.53,h,1.16,'bronze');
 f.c('Mixer pin',u+5,v+2.11,h+2.32,.19,2.53,'bronze');
}
function vanityCase(api,f,w,d,shade){
 const paired=w>60,back=-d/2,centres=paired?[-w*.242,w*.242]:[0];
 const W=Math.min(21,w-4.6),D=Math.min(14.25,d-4.85);
 f.inset(w,d,41.96,centres.map(x=>[x,.73]),W,D,7.57,'ceramic');
 f.b('Stone upstand',0,back+.53,70.66,w,1,57.35,'marble',.09);
 f.b('Task light cornice',0,back+2.9,99.41,w,5.75,1.45,'woodDark',.12);
 // Adjacent vanities are on opposite sides of one partition. Keep the
 // emitter within a single proximity-mapped lighting circuit.
 f.b('Overmirror diffuser',0,back+4.08,98.4,Math.min(w*.68,27),2.01,.64,'light',.25);
 const shelf=w*.5;
 f.b('Suspended cabinet',0,-1.19,21.93,w-.23,d-2.87,22.67,'woodDark',.21);
 f.b('Basin return',0,back+.8,36.8,w-1,1.3,7,'woodPanel');
 for(const side of [-1,1])f.b('Apron end',side*(shelf-.59),-.1,36.75,.92,d-.47,7.01,'woodPanel');
 for(const u of centres){
  const width=w/centres.length;
  mirror(f,u,back+2.11,Math.min(26,width-5));
  wallMixer(f,u,back+1.03);
  hardware(api,f,'Celadon valve insert',({face,stem,ring})=>{
   face('bronze',u+5,back+3.68,51.64,.87,.16,.78);
   face('celadon',u+5,back+3.82,51.64,.69,.14,.62);
   stem('brass',u,1.22,50.17,.61,.14);
   ring('steel',u,1.22,49.9,.38,.07,false);
   stem('celadon',u,.73,34.85,.6,.094,.52);
  });
 }
 const n=paired?4:2;
 for(let i=0;i<n;i++){
  const u=(w-.5)*((i+.5)/n-.5),v=d/2-1.13;
  f.panel(u,v,25.35,(w-.5)/n-.09,29.53);
  f.r('Pull rosette',u,v+.47,34.12,u,v+.89,34.12,1.21,'brass');
  f.curve('Drop handle',[[u-.64,v+1,34.35],[u-1,v+1,33],[u,v+1,31.71],[u+1,v+1,33],[u+.64,v+1,34.35]],.17,'brass');
 }
 f.b('Shadow shelf',0,-.58,6.71,w-1.55,d-1.68,1.17,'woodTop',.12);
 if(paired){
  f.b('Recessed soap tray',0,.32,42.27,8.61,12,.62,'bamboo',.28);
  for(const s of [-1,1]){
   f.b('Tray side',s*4.13,.32,42.65,.35,12,.58,'bamboo',.1);
   f.b('Tray end',0,.32+s*5.83,42.65,7.92,.34,.58,'bamboo',.1);
   f.b('Drip strip',0,3.65+s*.96,42.66,6.8,.23,.25,'bamboo',.1);
  }
  f.clay('Lotion bottle',0,-2.5,42.58,[[0,0],[1.85,0],[2.16,.33],[2.27,1.29],[2.29,4.58],[2.19,5.66],[1.93,6.16],[.94,6.73],[.93,7.42],[0,7.42]],shade);
  f.c('Pump collar',0,-2.5,49.96,1.02,.77,'bronze');
  f.c('Pump',0,-2.5,50.96,.47,1.62,'brass');
  f.b('Pump lever',0,-1.15,51.76,1.17,4,.56,'bronze',.23);
  f.c('Pump nozzle',0,.37,51.35,.31,.58,'brass');
  f.e('Soap',0,3.65,43.42,5.49,3.75,1.53,'cream');
  for(const s of [-1,1]){
   const x=(shelf-3.72)*s;
   f.clay('Glazed tumbler',x,-2.19,41.96,[[0,0],[1.32,0],[1.32,.18],[1.59,.32],[1.83,4.84],[1.75,4.96],[1.6,4.84],[1.36,.6],[0,.48]],shade);
   f.c('Foot ring',x,-2.19,42.17,1.37,.12,'bronze');
   for(let j=0;j<2;j++){
    const h=8+j*1.38;
    f.b('Fresh face towel',s*18+j,2.86,h,13,9.63,1.37,j?'linen':'sage',.64);
    for(const dx of [-1,1])f.b('Towel selvage',s*18+j+dx*5.16,7.67,h,.25,.04,.65,j?'sage':'linen');
   }
  }
 }
}
function closet(f,[x,z,a,edge,side=-1]){
 const gap=Math.abs(edge-(a===pi?z:x));
 f.b('Cistern box',2.5*side,-(gap+10.4)/2,23.3,24.7,gap-10.4,46.14,'marble',.19);
 f.b('Cistern ledge',2.5*side,-(gap+9.4)/2,46.84,24.7,gap-9.4,1.01,'woodTop',.13);
 f.b('Plate',0,-10.23,37,10,.41,5.74,'oxide',.15);
 for(const s of [-1,1])f.b('Dual flush',s*2.24,-9.97,37,4.22,.23,s>0?2.83:4.65,'brass',.1);
 f.b('Wall hung bowl',0,1.96,13.64,17.8,25.1,13.86,'ceramic',5.28);
 f.b('Back spigot',0,-8.67,13.64,16.17,3.7,11.41,'ceramic',.63);
 f.b('Seat seal',0,2.54,19.44,18.04,26.02,1.83,'gray',.81);
 f.b('Soft close lid',0,2.54,20.81,18.28,26.21,1.46,'enamel',.69);
 f.r('Paper hanger',side*12.47,-10.45,27,side*12.47,1,27,.29,'brass');
 f.r('Paper',side*12.47,-6.68,27,side*12.47,-.72,27,2.68,'white');
 f.b('Paper flap',side*15.07,-3.7,24.54,.08,5.83,4.54,'white');
}
function shower(api,frame,room){
 const {floor,back,low,wc,drain,glass,mat}=room;
 const [x,z,a,left,right,depth]=back,W=right-left,U=(left+right)/2;
 const f=frame(x,z,a);
 const H=low?64:123;
 closet(frame(...wc.slice(0,3)),wc);
 api.prism('Honed shower floor',floor.map(([u,v])=>[(u-24)*1000/api.P,(v-23.5)*1000/api.P]),.003,.013,'soap');
 f.b('Linear grate',...drain,.72,9.73,1.47,.13,'oxide');
 for(let i=-5;i<=5;i++)f.b('Strainer bars',drain[0]+i*.82,drain[1],.82,.32,1.37,.08,'steel');
 f.b('Service cavity',U,-depth*.5,H/2,W,depth,H,'gray');
 const n=low?3:5;
 for(let i=0;i<n;i++)f.b('Honed stone slab',U,.64,(i+.5)*H/n,W,1.36,H/n-.16,'marble',.07);
 f.b('Drip cap',U,(-depth+1.57)/2,H+.35,W,depth+1.57,.76,'sumi',.07);
 f.c('Recessed spotlight',0,18,128.25,4.86,16.35,'plaster');
 f.c('Light bezel',0,18,120,4.23,.85,'brass');
 f.c('Shower light',0,18,119.45,3.88,.46,'light');
 f.c('Drop pipe',0,12,121,.49,30.55,'oxide');
 f.b('Rain rose',0,12,105.29,13.73,12.84,1.02,'brass',.39);
 f.b('Spray face',0,12,104.62,13,12.01,.4,'oxide',.15);
 hardware(api,f,'Recessed rose',({jet,stem,plate})=>{
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)jet('steel',i*1.8,12+j*1.63,104.42,.17,.28);
  stem('brass',0,12,105.78,1.45,.76,.77);
  stem('bronze',0,12,106.5,.71,.43,.59);
  for(const i of [-1,1])plate('brass',drain[0],drain[1]+i*.72,.79,9.73,.13,.17);
 });
 f.b('Mixing plate',0,1.74,49,12,.77,6.1,'oxide',.32);
 for(const i of [-3,3]){
  f.face('Thermostat',i,2,49,[[1.73,0],[1.73,.34],[1.41,.48],[1.41,2.25],[1.3,2.38],[.02,2.38]],'brass',24);
  f.b('Valve marker',i,4.39,49.94,.16,.06,.65,'oxide');
 }
 const s=left<-12?-1:1;
 f.curve('Flexible hose',[[0,2.7,46],[0,5,26],[s*5,6,19],[s*9,5,23],[s*9,4,48]],.19,'steel');
 f.r('Socket',s*9,1.13,50,s*9,4,50,.84,'oxide');
 f.c('Handpiece',s*9,4,53.7,.82,12.2,'brass');
 f.b('Hand spray',s*9,4.89,57,.89,.43,4.66,'oxide',.13);
 hardware(api,f,'Hand spray and thermostats',({dot,stem,face,screw})=>{
  for(let j=-3;j<=3;j++)for(const i of [-1,1])dot('steel',s*9+i*.184,5.114,57+j*.57,.101);
  stem('bronze',s*9,4,49.36,1.04,1.3);
  stem('bronze',s*9,4,47.13,.47,.69,.81);
  face('brass',s*9,1.29,50,1.36,.43,1.02);
  stem('brass',0,2.7,45.24,.53,1.06,.73);
  face('bronze',0,2.07,46.37,.75,.72);
  for(const i of [-3,3]){
   face('celadon',i,4.36,49,.56,.14,.51);
   for(let j=-2;j<=2;j++)dot('brass',i+2.15*Math.sin(.41*j),2.14,49+2.15*Math.cos(.41*j),.115);
  }
  for(const i of [-1,1])for(const j of [-1,1])screw('brass',i*5.26,2.12,49+j*2.34,.185);
 });
 const ledge=s===-1?right-5.51:left+5.51;
 f.b('Wall shelf',ledge,4.44,42,10.71,6.4,.89,'oxide',.22);
 for(const i of [-1,1]){
  f.c('Glazed dispenser',ledge+i*2.34,4.4,46.18,1.87,7.48,i<0?'celadon':'ceramic',1.64);
  f.c('Plunger',ledge+i*2.34,4.4,50.48,.46,1.25,'brass');
  f.b('Dispenser spout',ledge+i*2.34,5.23,51.1,.57,2.11,.38,'brass',.12);
 }
 for(const [x,z,u,v] of glass){
  const d=Math.hypot(u-x,v-z),g=frame(x,z,Math.atan2(v-z,u-x));
  g.b('Screen edge',d-.09,0,51.26,.18,.51,100,'steel',.07);
  g.b('Frameless screen',d*.5,0,51.26,d,.47,101.21,'glass');
  for(let i=0;i<7;i++)g.b('Fritted bands',d*.5,.26,35+i*4.62,d,.06,2.55,'frost');
  for(const h of [1.23,101.51])g.b('Bronze channel',d*.5,0,h,d,.73,.94,'brass');
  for(const h of [11,88]){
   g.b('Glass clamp',1.25,0,h,2.5,1.42,2.17,'bronze',.14);
   g.r('Clamp bolt',1.38,-.79,h,1.38,.79,h,.3,'brass');
   hardware(api,g,'Clamp socket',({face,screw})=>{
    face('oxide',1.38,.78,h,.24,.08);
    screw('steel',1.38,.84,h,.17);
   });
  }
 }
 const [u,v,w,d]=mat;
 api.box('Hemp mat',u,v,.44,w,d,.54,'linen',.24);
 for(const s of [-1,1])api.box('Border',u+s*(w/2-1.41),v,.72,.62,d-.5,.04,'teal');
}
export function washrooms(api,frame,rooms,vanities){
 for(const room of rooms){
  api.group(room.name);
  shower(api,frame,room);
 }
 vanities.forEach(([x,z,w,d,a],i)=>{
  api.group(i===4?'Bath05':'ExternalBasins');
  vanityCase(api,frame(x,z,a),w,d,i===4?'celadon':'teal');
 });
 const stool=frame(1078,361.5);
 for(let i=0;i<4;i++){
  const a=pi/2*i+pi/4;
  stool.r('Stool foot',6.2*Math.cos(a),6.2*Math.sin(a),.68,5*Math.cos(a),5*Math.sin(a),14,.61,'wood');
 }
 stool.c('Bath stool',0,0,14.11,6.94,1.14,'woodTop');
 stool.c('Cushion',0,0,14.98,6.22,.63,'teal');
}
