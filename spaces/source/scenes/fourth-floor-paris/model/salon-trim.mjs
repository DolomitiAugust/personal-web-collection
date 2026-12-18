import {workshop} from '../../fourth-floor-wabi/model/woodwork.mjs';
const {PI,sin,cos}=Math;
export function atelier(api){
 const {group,mesh,ball,THREE:T,P}=api;
 const {frame}=workshop(api);
 function tube(f,name,pts,r,m,steps=22,loop=false){
  const path=new T.CatmullRomCurve3(pts.map(([u,v,h])=>new T.Vector3(u/P,h/P,v/P)),loop);
  return mesh(name,new T.TubeGeometry(path,steps,r/P,8,loop),m,...f.p(0,0,0),f.a);
 }
 function rim(f,name,x,z,h,r,t,m,wall=false){
  const obj=mesh(name,new T.TorusGeometry(r/P,t/P,8,56),m,...f.p(x,z,h),f.a);
  if(!wall)obj.rotateX(PI/2);return obj;
 }
 function panel(f,u,d,h,w,t,key='ivory',r=.77){
  for(const side of [-1,1]){
   f.b('Mitred architrave',u,d,h+t*.5*side,w+r,r,r,key,.13);
   f.b('Vertical bead',u+w*.5*side,d,h,r,r,t,key,.13);
  }
 }
 function dado(f,w,n,top=true){
  group('WallsLow');
  f.b('Skirting',0,.62,3.64,w,1.12,7.28,'ivory',.14);
  f.b('Ovolo',0,1,7.25,w,1,1.16,'cream',.23);
  for(const [h,d,t] of [[40.4,1.12,1.15],[41.61,1.62,1.41],[42.66,2,.71]])
   f.b('Dado cap',0,d*.5,h,w,d,t,'ivory',.13);
  for(let j=0;j<n;j++){
   const u=w*((j+.5)/n-.5);
   panel(f,u,.51,24,w/n-4.8,24.3);
   panel(f,u,.34,24,w/n-7.2,21.8,'wallEdge',.37);
  }
  group('WallsUpper');
  for(const [h,d,t] of [[134.97,5.51,3],[132.5,3.6,2],[131.13,2.24,.86],[129.97,1.21,.64]])
   f.b('Plaster cornice',0,d*.5,h,w,d,t,'ivory',.23);
  if(top)for(let j=0;j<n;j++)panel(f,w*((j+.5)/n-.5),.52,86.5,w/n-4.8,76);
 }
 function chandelier(x,z,h,r,count){
  group('HighLights');
  const f=frame(x,z);
  f.c('Ceiling rose',0,0,136,18,.92,'ivory');
  for(const i of [17.1,15.4,10.6,6.4])rim(f,'Rose moulding',0,0,135.4,i,.52,'cream');
  f.q('Canopy',0,0,131,'gilt',[[0,0],[1.6,0],[2,1],[2.2,2.3],[4.2,3.6],[5.21,3.8],[5.21,4.48],[0,4.48]]);
  f.r('Drop',0,0,h,0,0,131,.36,'bronze');
  for(let y=h+7;y<130;y+=2.25)rim(f,'Chain link',0,0,y,1.17,.19,'gilt',true).rotateY(y%4.5<2.25?0:PI/2);
  f.q('Turned brass hub',0,0,h,'gilt',[[0,-10],[1,-8.7],[1,-7.9],[2.1,-7],[3.1,-6.4],[4,-4],[4.2,-3.8],[3.6,-2.3],[1.4,-1],[1.15,4],[2.91,6],[2.7,7],[.36,7.6]]);
  ball('Opaline centre',x,z,h,6.28,6.28,8,'light');
  for(let i=0;i<count;i++){
   const a=(i+.31)*2*PI/count,c=cos(a),s=sin(a);
   tube(f,'Swan arm',[[2,-4],[6,-2],[.6*r,-5.75],[.95*r,-4.79],[r,-1]].map(([l,t])=>[l*c,l*s,h+t]),.405,'gilt');
   const u=r*c,v=r*s;
   f.q('Drip pan',u,v,h-1,'gilt',[[0,-.84],[1.34,-.34],[2.58,.13],[2.74,.32],[2.61,.57],[1,.51],[.91,1.83],[0,1.83]]);
   f.c('Wax sleeve',u,v,h+3,.69,4.54,'wax');
   ball('Candle',x+u,z+v,h+6.55,1.92,1.92,3.54,'light');
   const p=.72*r;
   f.c('Pendant wire',c*p,s*p,h-7.3,.077,3.21,'gilt');
   f.q('Cut glass drop',c*p,s*p,h-11.76,'glass',[[0,0],[.91,.77],[.91,1.18],[.28,2.97],[0,3.1]]);
  }
 }
 return {frame,tube,panel,rim,dado,chandelier};
}
export function fireplace(api){
 const {frame,tube,panel,rim,dado}=atelier(api);
 const {mesh,group,ball,THREE:T,P}=api;
 const f=frame(265.57,340.35,-PI/2);
 dado(f,122.9,3,false);
 group('WestLounge');
 for(const sign of [-1,1])panel(f,sign*48.7,.65,86.6,20.24,76.6);
 f.b('Chimney breast',0,2,68,73,4,136,'wall',.32);
 f.b('Hearth slab',0,12,1,84,24,1.99,'marble',.48);
 f.b('Cast fireback',0,5.2,22,57,2.65,41,'cast',.4);
 panel(f,0,6.64,22,47.3,36.8,'bronze',.75);
 for(let j=-8;j<=8;j++)f.b('Fireback rib',j*2.61,6.57,20.4,.42,.52,32,'ink',.19);
 for(const s of [-1,1]){
  const u=s*30.6;
  f.b('Carved jamb',u,10,24,11.1,12.6,43.2,'marble',.44);
  for(const [h,w,t] of [[5.1,13,6],[9,12.4,1.7],[39,11.92,1.58],[41.4,12.2,2.34],[44,13.2,3.3]])
   f.b('Jamb return',u,10,h,w,13.95,t,'marble',.31);
  for(let j=-2;j<=2;j++)f.b('Flute',u+j*1.79,16.45,24.12,.80,.57,26.2,'cream',.27);
  f.b('Slip',s*24.45,11.8,22,1.3,4.1,40.2,'cast',.23);
  for(const d of [-1,1]){
   const arc=Array.from({length:19},(_,j)=>[u+2.99*cos(PI*j/18),17.05,44.48+d*1.76*sin(PI*j/18)]);
   tube(f,'Ribbed cartouche',arc,.24,'cream',18);
  }
  for(let j=-1;j<=1;j++)ball('Stone leaf',...f.p(u+j*1.14,17.13,44.36),1.22,.52,2.44,'marble',f.a).rotateZ(-j*.63);
  const x=18.24*s;
  f.q('Andiron',x,17,2,'bronze',[[0,0],[1.83,0],[1.57,1],[.64,1.52],[.33,6],[1.21,6.32],[1.14,7.4],[.56,7.6],[0,8.6]]);
 }
 for(let j=0;j<8;j++){
  const x=j*4.41-15.43,h=5.4+3.35*sin(j*3.25+1.6)+j*.59;
  f.c('Pillar candle',x,11+1.3*cos(j),2+h/2,1.83,h,'wax');
  f.c('Wick',x,11+1.3*cos(j),2.1+h,.08,.57,'ink');
 }
 for(const h of [4.27,6.5])f.r('Fender rail',-18.3,17,h,18.3,17,h,.33,'bronze');
 f.b('Carved lintel',0,10,44.87,74,13,9.1,'marble',.37);
 for(const h of [46.93,49.13])f.b('Fillet',0,10,h,74.45,13,1.35,'marble',.16);
 panel(f,0,16.53,44.8,47.3,5.67,'cream',.68);
 f.b('Mantel edge',0,10,50.16,77,14,1.65,'cream',.48);
 f.b('Stone shelf',0,10,52.02,80,16,2.48,'marble',.43);
 // Arched trumeau with two raised gilt profiles and a leaf crest.
 const path=r=>[[-r,5,57],[-r,5,87],...Array.from({length:31},(_,i)=>[-r*cos(i*PI/30),5,89+r*sin(i*PI/30)]),[r,5,87],[r,5,57],[-r,5,57]];
 const shape=new T.Shape(path(24).map(([x,,y])=>new T.Vector2(x/P,y/P)));
 mesh('Arched glass',new T.ShapeGeometry(shape),'mirror',...f.p(0,4.93,0),f.a);
 for(const [r,w,k] of [[24,.48,'bronze'],[25.3,1.09,'gilt'],[26.7,.31,'bronze']]){
  const pts=path(r);pts[0][2]=pts.at(-1)[2]=pts.at(-2)[2]=81-r;
  for(let i=1;i<pts.length;i++)f.r('Water gilt arch',...pts[i-1],...pts[i],w,k);
 }
 for(const s of [-1,1]){
  const sweep=[[8,5.46,115.38],[14,5.5,114],[17.9,5.39,111.1],[20.2,5.3,109.7],[21.5,5.3,110.8],[20.4,5.3,111.65]];
  tube(f,'Crest scroll',sweep.map(([x,z,y])=>[x*s,z,y]),.48,'gilt');
  for(let i=0;i<6;i++){
   const a=i*.09+.35;
   ball('Laurel',...f.p(s*27.72*sin(a),5.55,89+27.72*cos(a)),3,.84,1.18,'gilt',f.a).rotateZ(-s*(a-.33));
  }
 }
 for(let j=-5;j<=5;j++){
  const a=j*.23;
  ball('Acanthus leaf',...f.p(6.5*sin(a),5.2,113.61+4*cos(a)),2.3,1.37,j===0?9:7,'gilt',f.a).rotateZ(-a);
 }
 for(const s of [-1,1]){
  const x=46.8*s;
  f.r('Escutcheon',x,.42,79,x,1.3,79,2.5,'gilt');
  tube(f,'Scroll branch',[[x,1,79],[x,5,76.1],[x,9,77.5],[x,9,82]],.44,'bronze');
  f.c('Socket',x,9,82.51,1,1.8,'gilt');
  f.c('Silk wall light',x,9,87,5.1,8.7,'light',3.24);
  for(const z of [-1,1])rim(f,'Silk shade binding',x,9,87+4.34*z,z>0?3.3:5.16,.14,'gilt');
 }
 // Mechanical mantel clock. The dial, chapter ring and hands share an axis.
 f.b('Clock plinth',0,11,54.15,15,6.2,1.78,'cast',.33);
 f.b('Plinth moulding',0,11,55.08,14.8,6.12,.34,'gilt',.11);
 f.r('Clock case',0,8.8,61.29,0,13.5,61.29,6.1,'bronze');
 f.r('Dial',0,13.49,61.29,0,13.7,61.29,5.31,'porcelain');
 rim(f,'Bezel',0,13.79,61.29,5.46,.33,'gilt',true);
 const dial=new T.CircleGeometry(5.31/P,80);
 const uv=dial.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i));
 mesh('Enamel chapter ring',dial,'clockface',...f.p(0,13.73,61.29),f.a);
 for(const [z,r,w,finish] of [[8.93,6.11,.13,'gilt'],[12.95,6.12,.17,'gilt'],[13.43,5.98,.14,'bronze'],[13.86,5.18,.08,'bronze']])
  rim(f,'Case bands',0,z,61.29,r,w,finish,true);
 f.b('Plinth lower edge',0,11,53.52,15.31,6.31,.31,'bronze',.1);
 f.b('Plinth key line',0,14.1,54.21,13.96,.13,.16,'gilt',.04);
 for(const x of [-5.63,5.63])f.q('Ornamental scroll foot',x,11,55.24,'gilt',[[0,0],[1.24,0],[1.18,.35],[.66,.57],[.71,.78],[1.07,1.05],[.94,1.48],[.65,1.83],[.28,2.1],[0,2.21]]);
 // Open Breguet eyes and tapered ends sit above the dial.
 for(const [dx,dy,length,r] of [[-2.48,1.78,3.42,.12],[3.75,2.05,4.71,.084]]){
  const m=Math.hypot(dx,dy),x=dx/m,y=dy/m,z=dx<0?13.96:14.12;
  const e=length*.77;
  f.r('Blued steel',-.4*x,z,61.29-.4*y,(e-.24)*x,z,61.29+(e-.24)*y,r,'ink');
  rim(f,'Hand eye',x*e,z,61.29+y*e,.31,.077,'ink',true);
  f.r('Pointer',(e+.24)*x,z,61.29+(e+.24)*y,length*x,z,61.29+length*y,.069,'ink');
 }
 f.r('Hour pin',0,13.89,61.29,0,14.33,61.29,.25,'gilt');
 for(const x of [-1.81,1.81]){
  f.r('Winding socket',x,13.75,59.11,x,13.82,59.11,.21,'cast');
  rim(f,'Winding collar',x,13.84,59.11,.24,.065,'gilt',true);
  f.b('Winding square',x,13.85,59.11,.19,.12,.19,'brass');
 }
 for(const x of [-26,26])f.q('Garniture',x,11,53.26,'gilt',[[0,0],[3.3,0],[3.13,.6],[1.81,1.25],[.59,6.1],[1.3,7],[1.1,8.12],[.63,8.8],[.57,10.3],[2.25,11],[2.3,11.4],[1.16,11.69],[0,11.69]]);
 for(const x of [-26,26])f.c('Ivory taper',x,11,68.56,.73,7.49,'wax');
}
