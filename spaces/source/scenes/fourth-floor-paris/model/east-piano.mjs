// Baby grand. u grows from bass to treble and v points towards the stool.
// The curved rim, soundboard, iron plate and lid use one shared perimeter.
export const pianoPose=[756,499,Math.PI-.23];
export function piano(api,F){
 const {THREE:T,P}=api;
 const f=F(...pianoPose);
 const edge=new T.SplineCurve([[-35.8,17],[-35.8,-22],[-35.2,-31],[-32,-36],[-25,-39.7],[-15,-40.9],[-5,-39.4],[1,-35.9],[5.5,-30],[8.9,-21],[14,-14],[24,-9],[32,-4],[35.5,2],[35.8,17]].map(([u,v])=>new T.Vector2(u,v))).getPoints(72);
 function shell(label,h,t,mat,inset=0,hollow=false,lid=false){
  const x=lid?-35.8:0;
  const outline=(k)=>edge.map(p=>new T.Vector2((p.x*(1-k/36)-x)/P,-(p.y*(1-k/34)-k*.25)/P));
  const shape=new T.Shape(outline(inset));
  if(hollow)shape.holes.push(new T.Path(outline(1.63)));
  const g=new T.ExtrudeGeometry(shape,{depth:t/P,bevelEnabled:true,bevelSize:.09/P,bevelThickness:.09/P,bevelSegments:2});
  g.rotateX(-Math.PI/2);g.clearGroups();
  const obj=f.place(label,g,mat,x,0,h);
  if(lid)obj.rotateZ(.51);
 }
 shell('Laminated bent rim',31,17,'ebony',0,true);
 shell('Spruce belly',31.2,3.85,'woodTop',1.43);
 shell('Cast plate',35.2,.8,'brass',1.91);
 shell('Varnished soundboard',36.1,.31,'woodLight',3.93);
 shell('Inner rim band',45.2,.29,'gilt',-.051,true);
 shell('Grand lid',48.32,1.31,'ebony',-.28,false,true);
 for(const v of [-24,1,15]){
  f.line('Hinge pin',[-35.98,v-1.95,48.35],[-35.98,v+1.95,48.35],.36,'brass');
  f.b('Hinge leaf',-35.91,v,47.49,.24,3.76,1.36,'gilt',.09);
 }
 f.b('Closed fall rail',0,17.25,41.6,68.66,1.55,11.66,'ebony',.39);
 f.line('Stick',[32.38,5,39.9],[12,5,75.24],.72,'ebony');
 f.line('Stick toe',[32.38,5,40.1],[31.23,5,42],.88,'gilt');
 f.b('Prop block',32.59,5,38.33,3.83,3.45,3.24,'ebony',.32);
 for(const [u,v] of [[-31,24],[31,24],[-18,-34]]){
  f.b('Leg block',u,v,30.4,6.5,6.5,3.31,'ebony',.46);
  f.c('Tapered leg',u,v,16.85,1.59,24.67,'ebony',2.58);
  f.c('Leg fillet',u,v,27.81,2.66,.51,'brass');
  f.c('Ferrule',u,v,4.17,1.79,2.12,'brass',1.78);
  f.line('Caster axle',[u-1.59,v,1.67],[u+1.59,v,1.67],.53,'gilt');
  for(const s of [-1,1]){
   f.line('Caster',[u+s*.23,v,1.68],[u+s*1.18,v,1.68],1.54,'brass');
   f.b('Fork',u+s*1.28,v,2.67,.41,1.54,2.15,'gilt',.13);
  }
 }
 // The short treble wires end at the curved bridge.
 for(let i=0;i<46;i++){
  const u=-29+i*1.265;
  const tail=edge.find(p=>p.x>=u);
  const h=38.03+i*.026;
  f.line('String course',[u,13.6,h],[u-1.15,tail.y+6,h],i<9?.092:.06,i<9?'bronze':'gilt');
  f.c('Tuning pin',u,13.64,h-1,.166,2.41,'steel');
 }
 for(const [u,v] of [[-29,-33],[-11,-35],[4,-18],[19,-6],[30,1]])f.line('Cast rib',[u,14,40.02],[u,v,40.42],.6,'brass');
 f.b('Bass bridge',-16.75,-29.3,38,24,1.12,3.21,'walnut',.21);
 f.b('Damper rail',0,10.22,40,65.55,1.21,1.12,'wine',.21);
 for(let i=0;i<32;i++)f.b('Damper',-30.58+i*1.97,9.92,40.83,1.76,2.42,1.24,'ebony',.17);
 f.b('Key bed',0,25.73,32.02,71.72,18.96,3.79,'ebony',.39);
 f.b('Front nosing',0,35.18,32.84,71.64,.28,.21,'brass',.09);
 for(const s of [-1,1])f.b('Rounded cheek',s*33.84,25.63,37.66,3.94,18.89,8.32,'ebony',1.07);
 f.b('Back felt',0,23.38,37.45,63.94,1.23,.85,'wine',.11);
 // True A0-C8 compass, 52 naturals. The gaps after B and E carry no sharp.
 const step=1.217;
 for(let i=0;i<52;i++){
  const u=(i-25.5)*step;
  f.b('Natural',u,29.45,35.6,step-.045,11.33,1.94,'porcelain',.071);
  if(i<51&&![1,4].includes(i%7))f.b('Accidental',u+step*.5,27.27,37.45,.668,6.98,1.88,'ebony',.106);
 }
 f.b('Nameboard',0,21.4,40,65.1,3.69,8.65,'ebony',.29);
 f.b('Nameboard rule',0,23.27,39,64.8,.11,.127,'gilt');
 f.b('Maker plaque',0,23.32,41.13,6.14,.15,1.18,'gilt',.067);
 for(const s of [-1,1]){
  f.b('Pedal lyre stile',s*5.1,17.6,17.27,1.38,2.08,26.4,'ebony',.23);
  f.line('Lyre brace',[s*4.46,17.49,6.28],[s*6,1,31.41],.34,'brass');
 }
 f.b('Lyre foot',0,18.1,4.97,12.86,4.14,4.44,'ebony',.59);
 for(const u of [-3,0,3]){
  f.c('Lyre rod',u,18,18.67,.25,24.54,'brass');
  f.line('Pedal lever',[u,19.3,4.66],[u,27,3.1],.43,'brass');
  f.e('Pedal',u,26.1,3.06,1.64,4.28,.79,'gilt');
 }
 f.b('Balance rail',0,29,34.17,64,11.6,.99,'ebony');
 f.b('Hinged music rest',0,20,44.92,37.12,5.86,1.36,'ebony',.36);
 f.b('Brass score ledge',0,22.75,45.61,36.2,.62,1.3,'brass',.21);
 const tilt=-.105;
 f.b('Easel',0,19.19,53.65,35.07,1,17.81,'ebony',.39).rotateX(tilt);
 const page=(name,u,h,w,t,m,d=.065)=>f.b(name,u,20.37-(h-53.65)*.105,h,w,d,t,m).rotateX(tilt);
 for(const s of [-1,1]){
  f.b('Music folio',s*6.07,19.99,53.65,12.05,.68,16.32,'paper',.12).rotateX(tilt);
  for(let j=0;j<4;j++){
   const y=59.12-j*3.53;
   for(let k=0;k<5;k++)page('Stave',s*6.07,y-k*.229,10.4,.044,'ink');
   for(const i of [0,5,10])page('Barline',s*6.07+i-5,y-.45,.058,.96,'ink');
   for(let k=0;k<9;k++){
    const x=s*6.07-.08+(k-4)*1.064,h=y-.47+.129*Math.round(3*Math.sin(k*1.09+j+.72*s));
    page('Notehead',x,h,.35,.235,'sumi',.086);
    page('Stem',x+.124,h+.434,.085,.86,'sumi',.079);
   }
  }
 }
 const bench=F(...f.p(0,53,0).slice(0,2),f.a);
 for(const s of [-1,1])for(const e of [-1,1]){
  bench.c('Leg',s*12,e*6,10.4,.85,20.1,'ebony',1.32);
  bench.c('Shoe',s*12,e*6,.93,.94,1.86,'brass');
 }
 bench.b('Piano bench',0,0,20.35,28,15.97,3.76,'ebony',.45);
 bench.b('Velvet seat cushion',0,0,23.29,28.57,16.39,3.65,'velvet',1.66);
 for(const s of [-1,1])bench.line('Seat adjuster',[s*13.7,0,20.38],[s*15.1,0,20.38],1.21,'gilt');
 for(const u of [-9,-3,3,9])for(const v of [-3,3])bench.c('Button',u,v,25.11,.44,.1,'wine');
}
