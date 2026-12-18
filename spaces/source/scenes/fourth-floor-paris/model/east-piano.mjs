// Baby grand. u grows from bass to treble and v points towards the stool.
// The curved rim, soundboard, iron plate and lid use one shared perimeter.
const {sin}=Math;
export const pianoPose=[756,499,Math.PI-.23];
// A complete miniature spread, drawn once for the open score. Individual
// stems on this scale shimmer in motion, so the staff and notes share a UV.
export function scoreSVG(){
 const parts=['<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="696" viewBox="0 0 1024 696"><rect width="1024" height="696" fill="#faf3db"/><g fill="#362820">'];
 const line=(x,y,x1,y1,w=1)=>parts.push('<path d="M'+x+' '+y+'L'+x1+' '+y1+'" stroke="#362820" stroke-width="'+w+'"/>');
 const head=(x,y)=>parts.push('<ellipse cx="'+x+'" cy="'+y+'" rx="4.3" ry="3" transform="rotate(-18 '+x+' '+y+')"/>');
 for(const page of [0,1]){
  const left=page*512+34;
  // Decorative cartouche above the first grand staff.
  for(const k of [-1,1])line(left+222+k*8,33,left+222+k*69,33);
  parts.push('<path d="M'+(left+222)+' 28l5 5-5 5-5-5z"/>');
  for(let j=0;j<5;j++){
   const y=72+j*125;
   for(const offset of [0,59])for(let l=0;l<5;l++)line(left,y+offset+l*6,left+444,y+offset+l*6,.92);
   for(const dx of [0,28,166,305,444])line(left+dx,y,left+dx,y+83,1.5);
   parts.push('<path d="M'+(left+13)+' '+(y+21)+'q-6-8 2-8c10 0 10 12-1 12q-15-4 0-19q8-7 1-14q-4 2 0 21l3 18q-1 7-7 3m-4 34c0-10 16-10 12 0q-1 6-12 12" fill="none" stroke="#362820" stroke-width="2.4"/>');
   for(let m=0;m<3;m++){
    const start=left+40+139*m;
    for(let k=0;k<8;k++){
     const x=start+16*k,h=y+12+3*Math.round(3*sin((k+m)*.86+j+page*3));
     head(x,h);line(x+3,h,x+3,y-8,1.5);
     if(k%4===0)line(x+3,y-8,x+51,y-8,3.6);
     if(k%2===0){
      const t=y+74+3*((k+j+m*2)%5-2);
      head(x,t);head(x,t-9);line(x-3,t-9,x-3,t+13,1.5);
     }
    }
   }
  }
 }
 parts.push('</g></svg>');
 return Buffer.from(parts.join(''));
}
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
 for(const v of [-23,-8,7]){
  f.line('Hinge pin',[-35.98,v-1.95,48.35],[-35.98,v+1.95,48.35],.36,'brass');
  f.b('Lid hinge',-35.52,v,48.24,1.9,3.5,.18,'brass').rotateZ(.51);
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
 for(const s of [-1,1]){
  f.b('Cheek bead',s*33.88,25.64,41.82,1.48,15.96,.11,'walnut');
  for(const side of [-1,1])f.b('Cheek inlay',s*33.88+side*.93,25.64,41.83,.083,15.99,.109,'brass');
 }
 f.b('Back felt',0,23.38,37.45,63.94,1.23,.85,'wine',.11);
 // True A0-C8 compass, 52 naturals. The gaps after B and E carry no sharp.
 const step=1.217;
 for(let i=0;i<52;i++){
  const u=(i-25.5)*step;
  f.b('Natural',u,29.45,35.6,step-.045,11.33,1.94,'porcelain',.071);
  f.b('Key front lip',u,35.08,36.26,step-.047,.266,.497,'porcelain',.06);
  if(i<51&&![1,4].includes(i%7)){
   const notch=[.031,0,-.056,.056,0,-.072,.072][i%7]||0;
   const x=u+step*.5+notch;
   const key=f.b('Accidental',x,27.27,37.45,.668,6.98,1.88,'ebony',.148);
   // The top face is slightly narrower and the front edge slopes in.
   if(!key.geometry.userData.tapered){
    const geo=key.geometry,attr=geo.attributes.position;
    for(let j=0;j<attr.count;j++){
     const y=attr.getY(j)*P+.94;
     attr.setX(j,attr.getX(j)*(1-.065*y));
     if(attr.getZ(j)>0)attr.setZ(j,attr.getZ(j)-.15*y/P);
    }
    geo.computeVertexNormals();geo.userData.tapered=true;
   }
  }
 }
 f.b('Nameboard',0,21.4,40,65.1,3.69,8.65,'ebony',.29);
 f.b('Nameboard rule',0,23.27,39,64.8,.11,.127,'gilt');
 f.b('Maker plaque',0,23.32,41.13,6.14,.15,1.18,'bronze',.067);
 for(const s of [-1,1]){
  f.b('Inlaid fillet',s*16.66,23.28,41.62,25.9,.09,.067,'brass');
  f.tube('Lyre motif',[[0,23.42,40.64],[s*.61,23.42,40.94],[s*.54,23.42,41.54],[s*.83,23.42,41.72]],.069,'gilt');
  for(let k=s===1?0:1;k<3;k++)f.b('Lyre string',s*k*.151,23.42,41.23,.054,.06,.68,'gilt');
 }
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
 // The two paper leaves curl away from the bound centre. The UV spans
 // both sheets, with the fold kept in the blank gutter.
 const spread=new T.PlaneGeometry(24.13/P,16.32/P,28,4);
 const pos=spread.attributes.position;
 for(let i=0;i<pos.count;i++){
  const u=pos.getX(i)*P;
  pos.setZ(i,(.17+.69*Math.pow(sin(Math.abs(u)*Math.PI/12.08),.73))/P);
 }
 spread.computeVertexNormals();
 f.place('Piano score',spread,'score',0,20.31,53.65).rotateX(tilt);
 for(const s of [-1,1]){
  f.b('Music folio',s*6.07,19.99,53.65,12.05,.68,16.32,'paper',.12).rotateX(tilt);
  f.b('Folio binding',s*6.26,19.63,53.65,12.38,.16,16.86,'burgundy',.061).rotateX(tilt);
  f.b('Gilded easel edge',s*16.63,19.72,53.63,.13,.14,16.2,'brass').rotateX(tilt);
  for(const y of [46.4,60.87])f.b('Easel inlay',s*14.8,19.78-(y-53.65)*.105,y,3.74,.14,.12,'brass');
  f.line('Page keeper pivot',[s*12.8,23.08,45.71],[s*10.29,23.08,45.71],.18,'gilt');
  f.tube('Page keeper',[[s*11.6,23.08,45.74],[s*11.16,22.79,47.62],[s*10.9,22.04,48.43],[s*10.41,21.7,48.59]],.097,'gilt');
 }
 const bench=F(...f.p(0,53,0).slice(0,2),f.a);
 for(const s of [-1,1])for(const e of [-1,1]){
  bench.c('Leg',s*12,e*6,10.4,.85,20.1,'ebony',1.32);
  bench.c('Shoe',s*12,e*6,.93,.94,1.86,'brass');
 }
 bench.b('Piano bench',0,0,20.35,28,15.97,3.76,'ebony',.45);
 bench.b('Velvet seat cushion',0,0,23.29,28.57,16.39,3.65,'velvet',1.66);
 for(const s of [-1,1]){
  bench.b('Apron moulding',0,s*8,20.33,26.06,.18,.21,'walnut');
  bench.b('Bench piping',0,s*8.175,23.27,25.03,.21,.19,'wine');
  for(const side of [-1,1])bench.c('Leg collar',s*12,side*6,17.55,1.37,.43,'gilt');
 }
 for(const s of [-1,1])bench.line('Seat adjuster',[s*13.7,0,20.38],[s*15.1,0,20.38],1.21,'gilt');
 for(const u of [-9,-3,3,9])for(const v of [-3,3])bench.c('Button',u,v,25.11,.44,.1,'wine');
}
