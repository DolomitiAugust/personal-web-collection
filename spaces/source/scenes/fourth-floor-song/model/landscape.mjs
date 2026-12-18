// Wall hanging. Build the ridges as layers of translucent ink with dry strokes.
import sharp from 'sharp';
import {fileURLToPath} from 'node:url';
let seed=73;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
let svg='<svg width="1536" height="536" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="mist" x2="0" y2="1"><stop stop-color="#ebdec1"/><stop offset="1" stop-color="#f6efd9"/></linearGradient></defs><rect width="1536" height="536" fill="url(#mist)"/>';
const path=(d,fill,opacity=1,stroke='none',width=1)=>{svg+='<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linecap="round" opacity="'+opacity+'"/>'};
const line=(x,y,X,Y,w,c='#2b3e33',a=.8)=>path('M'+x+' '+y+'L'+X+' '+Y,'none',a,c,w);
const ellipse=(x,y,r,h,c,a=1)=>{svg+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'" fill="'+c+'" opacity="'+a+'"/>'};
ellipse(981,128,38,38,'#b46a49',.85);
function hills(pts,base,ink,opacity){
 const points=[];
 for(let i=1;i<pts.length;i++){
  const [x,h]=pts[i-1],[u,b]=pts[i];
  for(let j=x;j<u;j+=2){
   const t=(j-x)/(u-x);
   const v=h+(b-h)*(1-Math.cos(t*Math.PI))*.5+Math.sin(j/8)*3+Math.sin(j/17)*4+random()*6;
   points.push([j,v]);
  }
 }
 const trail=points.map(p=>p.join(' ')).join('L');
 path('M'+trail+'V'+base+'H'+pts[0][0]+'Z',ink,opacity);
 path('M'+trail,'none',opacity*.33,'#445e53',1.4);
 for(const [x,y] of points)if(random()>.21){
  let h=(base-y)*(.04+.72*random());
  path('M'+x+' '+y+'q-4 '+h*.32+' -'+(random()*h*.6)+' '+h,'none',opacity*random()*.21,'#102f29',random()*6);
  if(random()>.79)ellipse(x,y,random()*4,random()*3,ink,opacity);
 }
}
hills([[0,199],[142,139],[199,155],[335,71],[370,89],[399,57],[517,164],[578,112],[666,188],[724,148],[880,246],[1060,275],[1205,183],[1310,227],[1540,104]],304,'#8b9a8b',.40);
hills([[0,120],[71,204],[145,179],[237,248],[346,205],[472,121],[542,203],[592,180],[680,266],[850,282],[920,311]],326,'#708e81',.54);
hills([[0,203],[81,253],[152,233],[276,307],[307,296],[468,320],[527,296],[675,348]],357,'#415f56',.72);
hills([[1030,317],[1170,272],[1275,293],[1387,228],[1474,242],[1540,197]],335,'#546e68',.62);
for(let i=0;i<215;i++){const y=282+random()*204,x=random()*1500;line(x,y,x+random()*185,y-1,random()*3,i%3?'#fff8df':'#759488',random()*.28)}
function pine(x,y,h){
 const k=h/110;
 line(x,y,x-6*k,y-h*.57,3*k);
 line(x-6*k,y-h*.57,x+4*k,y-h,2*k);
 for(let i=0;i<9;i++){
  const v=y-h*(.52+i*.059),s=(i%2?1:-1)*(.34-i*.029)*h;
  line(x,v,x+s,v-12*k,2*k);
  for(let j=0;j<22;j++)ellipse(x+s+random()*35*k-17*k,v-10*k-random()*10*k,k*random()*11,random()*5*k,'#223e34',.4+random()*.5);
 }
}
path('M0 404L89 392 134 369 261 391 389 397 474 411 0 428Z','#314e42');
for(let i=0;i<22;i++)pine(36+random()*338,394+random()*11,20+random()*67);
for(let i=0;i<4;i++)pine(49+i*38,406,100+random()*111);
path('M1536 369L1430 389 1300 405 1233 456 1036 487 958 536H1536Z','#32483c');
for(let i=0;i<19;i++)pine(1305+random()*230,423,56+random()*95);
pine(1350,468,239);pine(1450,430,282);
for(let i=0;i<38;i++)ellipse(1210+random()*332,495-random()*45,random()*54,random()*35,'#293930',.49);
path('M737 414 Q797 425 873 412 L853 427H754Z','#392e25');
line(806,419,806,319,2);path('M802 324Q752 351 761 397L802 405Z','#fcf6e5',.95,'#584638',1.3);
for(let i=0;i<6;i++){const x=707+random()*125,y=142+random()*49;path('M'+x+' '+y+'q7 0 9 5q2 -5 10 -6','none',.73,'#3d4541',2)}
path('M1459 42h29v32h-29Z','#a2422c',.93);
path('M1462 45h19v6h-13v7h15v10h-6v-5h-15v-11M1462 68h7','none',.93,'#f4e2bd',2.5);
const data=await sharp(Buffer.from(svg+'</svg>')).removeAlpha().raw().toBuffer();
for(let i=0;i<data.length;i+=3){
 const tint=11*(random()-.5)+2*Math.sin(i*.23);
 for(let c=0;c<3;c++)data[i+c]=Math.min(255,Math.max(0,data[i+c]+tint));
}
await sharp(data,{raw:{width:1536,height:536,channels:3}}).jpeg({quality:94}).toFile(fileURLToPath(new URL('landscape.jpg',import.meta.url)));
