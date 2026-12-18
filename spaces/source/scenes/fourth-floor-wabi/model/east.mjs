import {softGoods} from '../../fourth-floor-milano/model/upholstery.mjs';
import {teaThings,alcove} from './east-craft.mjs';
import {readingDetails,tuftSeat} from './east-details.mjs';

// North of z=422 the hall stays open all the way from the kitchen to suite 5.
// Thin mats, the flush strip of boards and the four zabuton are walkable.
export const eastBlocks=[
 [636.9,516,17.2,128],[672,453,35,34,-.81],[708,447,19,19],
 [646,433,14,14],[863.2,507,30.6,142],[750,553,73.5,39],
 [661.4,669,57,2.1],[832.6,669,57,2.1],[857,635,14.5,14.5]
];
export const eastCameras={
 east:[[687,371,1.52],[777,552,0.98],18.4],
 tea:[[660,504,1.08],[780,570,.86],20.3],
 detailtea:[[790,511,1.21],[748,554,.415],43],
 listening:[[846,415,1.5],[702,539,0.95],18.4],
 studio:[[755,421,1.32],[660,475,.86],23]
};
export const eastLamps=[
 ['茶室和纸吊灯','Tea · Paper lantern',750,553,1.78,.58,2.55],
 ['壁龛灯','Alcove',851,509,2.14,.25,1.7],
 ['书椅旁的立灯','Reading · Floor lamp',646,433,1.13,.29,1.85],
 ['缘侧行灯','Window · Lantern',857,635,.38,.135,1.46]
];
const {cos,sin,PI}=Math;

export function east(api){
 const {THREE:T,mesh,box,group,P,cyl,rod}=api;
 const {soft}=softGoods(api);
 group('EastLounge');
 // A floating cabinet, with a staggered open shelf and a sliding lower front.
 box('Shadow back',629.55,516,34,1.6,127,61,'woodDark',.1);
 for(const z of [453.2,578.8])box('Bookcase cheek',636.9,z,34,17.2,1.4,61,'woodPanel',.11);
 for(const [y,z,d] of [[4,516,125],[25,516,125],[43,490,73],[64.2,516,127]]){
  box('Cedar shelf',636.9,z,y,17.2,d,1.36,'woodTop',.15);
 }
 for(const [z,y,h] of [[493,34,17.4],[526.05,44.6,37.85],[554,44.7,37.7]]){
   box('Shelf return',636,z,y,14.9,1.17,h,'wood',.09);
 }
 for(let i=0;i<3;i++){
   const z=474.7+41.36*i,x=644.35+i%2;
   box('Sliding cupboard',x,z,14.5,.84,42.18,19.54,'woodPanel',.12);
   box('Inset brass pull',x+.46,z-16.7,15,.18,.66,5.3,'sumi',.08);
 }
 const covers=['book','oat','woodDark','taupe','slate','cream','linen','sage'];
 for(const [z,y,n] of [[458,25.7,9],[500,25.7,5],[480,43.7,6],[531,25.7,8],[561,25.7,5]]){
   for(let j=0,pos=z;j<n;j++){
     const width=1.15+.36*(j%4),height=10+(7*j+z)%6;
     const key=covers[(j+z)%covers.length];
     box('Clothbound book',638.5,pos+width/2,y+height/2,9,width,height,key,.075);
     box('Spine label',643.03,pos+width/2,y+height*.72,.1,.53*width,2.4,key==='cream'?'taupe':'book',.033);
     pos+=width+.14;
   }
 }
 // Turned bowl recessed between the books.
 const bowl=[[0,0],[3,0],[3,.7],[4.6,1],[6.6,2.6],[7.3,4.2],[7.1,4.4],[6.7,4],[5.3,2.5],[2.8,1.4],[0,1.3]];
 mesh('Smoke-fired bowl',new T.LatheGeometry(bowl.map(([x,y])=>new T.Vector2(x/P,y/P)),48),'sumi',637,510,43.68);
 const a=-.81,p=(u,v,h)=>[672+u*cos(a)-v*sin(a),453+u*sin(a)+v*cos(a),h];
 for(const side of [-1,1]){
   for(const t of [-1,1])rod('Splayed raked leg',p(side*15.9,t*14,.44),p(side*15,t*10,28.5),1.08,'woodDark');
   box('Rounded arm',...p(side*15,-1.5,29.46),3.8,30,1.85,'woodTop',.91,a);
   rod('Reclined post',p(side*13,-10,14.8),p(side*13,-18.3,38.1),.96,'woodDark');
 }
 box('Slung seat base',...p(0,.7,16.3),31,26.9,2.49,'woodDark',.71,a);
 box('Shoulder cross rail',...p(0,-18,37.55),29,2.2,4,'woodTop',.53,a);
 soft({p},a,'Flax reading seat',0,1.35,19.36,28,25.2,4.2,'linen',1.9,0,0,0,.58);
 soft({p},a,'Weighted linen back',0,-11.9,30.6,27.7,5.1,22,'fabric',2.31,-.30,0,0,.84);
 cyl('Round elm table',708,447,22.56,9.5,1.26,'woodTop');
 cyl('Turned side table',708,447,11.5,6.5,22, 'wood',3.18);
 readingDetails(api);
 group('TeaRoom');
 // Six 1:2 mats. Running joints avoid four mat corners coming together.
 const layout=[[0,0,1,2],[1,0,2,1],[3,0,1,2],[1,1,2,1],[0,2,2,1],[2,2,2,1]];
 for(const [i,j,w,d] of layout){
   const x=662+(i+w/2)*44,z=487+(j+d/2)*44,turned=d>w;
   box('Igusa mat',x,z,.37,87.94,43.94,.74,'tatami',.12,turned?PI/2:0);
   for(const s of [-1,1]){
     box('Woven heri',x+(turned?21.39*s:0),z+(turned?0:21.39*s),.755,87.9,1.08,.075,'olive',.03,turned?PI/2:0);
     box('Heri selvedge',x+(turned?21.08*s:0),z+(turned?0:21.08*s),.799,87.81,.091,.018,'straw',0,turned?PI/2:0);
   }
 }
 for(const s of [-1,1]){
   box('Mat perimeter',750+88.76*s,553,.35,1.46,135,.69,'woodDark',.22);
   box('Mat perimeter',750,553+66.76*s,.35,176,1.46,.69,'woodDark',.22);
 }
 // Individual engawa planks run along the window. The opening lights swing out.
 for(let j=0;j<7;j++)box('Engawa board',750,624.17+j*7.24,.24,237.54,7.16,.48,'woodTop',.078);
 for(const x of [661.4,832.6]){
   box('Shoji paper',x,669.62,60.2,55.4,.29,116,'shoji');
   for(const s of [-1,1]){
    box('Shoji stile',x+s*27.7,669,60,1.44,2.04,118.8,'cedar',.08);
    box('Shoji rail',x,669,60+58.41*s,54.4,2.04,1.98,'cedar',.07);
   }
   for(let j=-2;j<=2;j++)box('Shoji mullion',x+9.11*j,669,60.2,.45,1.22,115.8,'cedar');
   for(let j=-4;j<=4;j++)box('Shoji transom',x,668.68,60.2+j*11.5,54.76,.56,.5,'cedar');
   box('Shoji kick',x,668.4,5.27,54.6,.6,6.43,'cedar');
 }
 box('Window track',747,669,120.2,230,2.5,2.12,'woodDark',.07);
 for(const s of [-1,1]){
   box('Track post',747+s*114,669,60,2.2,2.2,120,'woodDark',.1);
 }
 for(const s of [-1,1])for(const t of [-1,1]){
   const x=750+18.2*s,z=553+t*35.5,ang=(s+t)*.036;
   const at=(u,v,y)=>[x+u*cos(ang)-v*sin(ang),z+u*sin(ang)+v*cos(ang),y];
   const seat=soft({p:at},ang,'Zabuton',0,0,2.36,26.9,25.8,2.68,s*t<0?'taupe':'olive',1.19,0,0,0,.55);
   tuftSeat(api,seat,at);
   for(const i of [-1,1])for(const j of [-1,1])
     rod('Corner tassel',at(i*12.35,j*11.94,2.24),at(i*13.55,j*13.25,.99),.16,'cushion');
 }
 // Slab with wedged through-tenons; clear span leaves both long sides free.
 for(const s of [-1,1]){
  const x=750+28*s;
  box('Trestle foot',x,553,1.78,3.6,32,2.18,'woodDark',.4);
  box('Trestle upright',x,553,8.65,2.88,24,12.16,'woodPanel',.26);
  box('Trestle head',x,553,14.98,4.1,32,1.96,'woodTop',.28);
  box('Tenon wedge',x+2.5*s,553,8.87,1.12,1.4,6,'sumi',.09);
 }
 box('Stretcher',750,553,8.1,65,3.15,3.51,'woodTop',.18);
 const slab=box('Hewn tea table',750,553,17.21,73.4,38.8,2.59,'woodDark',.53);
 const g=slab.geometry=slab.geometry.clone(),v=g.attributes.position;
 for(let j=0;j<v.count;j++){
   const u=v.getX(j)*P,s=v.getZ(j)*P;
   v.setZ(j,(s+Math.pow(Math.abs(s/19.4),3)*(.37*cos(u*.15)+.44*sin(u*.37+s*.31)))/P);
 }
 g.computeVertexNormals();
 teaThings(api);
 alcove(api);
 lanterns(api);
}

function lanterns({THREE:T,P,mesh,box,cyl,rod,group}){
 // The paper diffuser, rib profile and hoops share the same meridian.
 function paper(x,z,h,r,t,rows){
   const pts=[],steps=rows*3,ring=y=>r*Math.pow(Math.max(.001,1-y*y),.41);
   for(let i=0;i<=steps;i++){
     const y=1.96*i/steps-.98;
     pts.push(new T.Vector2((ring(y)-.11*cos(i*PI*2/3))/P,y*t/P));
   }
   const body=mesh('Pleated mulberry paper',new T.LatheGeometry(pts,48),'light',x,z,h);
   for(let i=1;i<rows;i+=2){
     const y=1.96*i/rows-.98;
     mesh('Fine bamboo hoop',new T.TorusGeometry((ring(y)+.026)/P,.047/P,5,44),'wood',x,z,h+y*t).rotation.x=PI/2;
   }
   for(const s of [-1,1])cyl('Lacquered neck',x,z,h+s*t*.98,ring(.98)+.15,.51,'sumi');
   return body;
 }
 group('HighLights');
 cyl('Ceiling mount',750,553,135.3,2.5,2.49,'sumi');
 rod('Cotton flex',[750,553,136],[750,553,98],.14,'sumi');
 paper(750,553,86.84,18.36,12.72,23);
 group('EastLounge');
 cyl('Lamp foot',646,433,.76,6.7,1.52,'woodDark');
 cyl('Turned stem',646,433,22.61,.78,43,'sumi');
 paper(646,433,55.12,8.1,12.94,17);
 group('TeaRoom');
 for(const x of [851,863])for(const z of [629,641])
    box('Andon post',x,z,16.45,.79,.79,32.07,'woodDark',.07);
 box('Andon shade',857,635,18.52,11.83,11.83,26.2,'light',.22);
 for(const y of [5.2,31.85])box('Andon rail',857,635,y,13.3,13.3,1.21,'woodDark',.12);
}
