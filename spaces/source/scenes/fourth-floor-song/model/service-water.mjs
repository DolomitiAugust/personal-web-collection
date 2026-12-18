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
function vanityCase(f,w,d,shade){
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
  f.r('Wall spout',u,back+.83,51.64,u,1.12,51.64,.57,'brass');
  f.r('Escutcheon',u,back+.92,51.64,u,back+1.26,51.64,1.52,'brass');
  f.c('Aerator',u,1.12,50.91,.61,1.71,'brass');
  f.c('Screen',u,1.12,49.97,.43,.21,'oxide');
  f.r('Valve',u+5,back+1,51.64,u+5,back+3.47,51.64,1.17,'brass');
  f.c('Mixer pin',u+5,back+3,53.48,.27,3.51,'brass');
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
  f.b('Soap tray',0,.32,42.38,8.61,12,.82,'woodTop',.37);
  f.clay('Lotion bottle',0,-2.5,42.79,[[0,0],[2.29,0],[2.35,5.47],[1.13,6.82],[1.13,7.41],[0,7.41]],shade);
  f.c('Pump',0,-2.5,50.96,.63,1.62,'brass');
  f.r('Pump lever',0,-2.5,51.76,0,.67,51.76,.29,'brass');
  f.e('Soap',0,3.65,43.54,5.49,3.75,1.83,'cream');
  for(const s of [-1,1]){
   const x=(shelf-3.72)*s;
   f.c('Rinsing glass',x,-2.19,44.42,1.59,4.94,shade,1.83);
   f.c('Glass interior',x,-2.19,46.91,1.59,.03,'slate');
   for(let j=0;j<2;j++)f.b('Fresh face towel',s*18+j,2.86,8+j*1.38,13,9.63,1.37,j?'linen':'sage',.64);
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
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)f.c('Nozzle',i*1.8,12+j*1.63,104.29,.16,.32,'steel');
 f.b('Mixing plate',0,1.74,49,12,.77,6.1,'oxide',.32);
 for(const i of [-3,3])f.r('Thermostat',i,2,49,i,4.38,49,1.41,'brass');
 const s=left<-12?-1:1;
 f.curve('Flexible hose',[[0,2.7,46],[0,5,26],[s*5,6,19],[s*9,5,23],[s*9,4,48]],.19,'steel');
 f.r('Socket',s*9,1.13,50,s*9,4,50,.84,'oxide');
 f.c('Handpiece',s*9,4,53.7,.82,12.2,'brass');
 f.b('Hand spray',s*9,4.89,57,.89,.43,4.66,'oxide',.13);
 const ledge=s===-1?right-5.51:left+5.51;
 f.b('Wall shelf',ledge,4.44,42,10.71,6.4,.89,'oxide',.22);
 for(const i of [-1,1]){
  f.c('Glazed dispenser',ledge+i*2.34,4.4,46.18,1.87,7.48,i<0?'celadon':'ceramic',1.64);
  f.c('Plunger',ledge+i*2.34,4.4,50.48,.46,1.25,'brass');
  f.b('Dispenser spout',ledge+i*2.34,5.23,51.1,.57,2.11,.38,'brass',.12);
 }
 for(const [x,z,u,v] of glass){
  const d=Math.hypot(u-x,v-z),g=frame(x,z,Math.atan2(v-z,u-x));
  g.b('Frameless screen',d*.5,0,51.26,d,.47,101.21,'glass');
  for(let i=0;i<7;i++)g.b('Fritted bands',d*.5,.26,35+i*4.62,d,.06,2.55,'frost');
  for(const h of [1.23,101.51])g.b('Bronze channel',d*.5,0,h,d,.73,.94,'brass');
  for(const h of [11,88])g.b('Glass clamp',1.25,0,h,2.5,1.42,2.17,'brass',.14);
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
  vanityCase(frame(x,z,a),w,d,i===4?'celadon':'teal');
 });
 const stool=frame(1078,361.5);
 for(let i=0;i<4;i++){
  const a=pi/2*i+pi/4;
  stool.r('Stool foot',6.2*Math.cos(a),6.2*Math.sin(a),.68,5*Math.cos(a),5*Math.sin(a),14,.61,'wood');
 }
 stool.c('Bath stool',0,0,14.11,6.94,1.14,'woodTop');
 stool.c('Cushion',0,0,14.98,6.22,.63,'teal');
}
