const pi=Math.PI;
function pull(f,x,v,y,w){
 for(const s of [-1,1])f.r('Pull foot',x+s*w/2,v,y,x+s*w/2,v+1.14,y,.23,'brass');
 f.r('Dowel pull',x-w/2-.49,v+1.14,y,x+w/2+.49,v+1.14,y,.26,'brass');
}
function mixer(f,x,v,h){
 f.c('Mixer foot',x,v,h+.41,1.01,.82,'steel');
 f.curve('Swan neck',[[x,v,h+.82],[x,v,h+12],[x,v+1.4,h+15.3],[x,v+6,h+16.3],[x,v+8,h+14],[x,v+8,h+12]],.49,'steel');
 f.r('Flow control',x,v,h+5,x+2.1,v,h+5,.76,'brass');
 f.c('Lever',x+2.1,v,h+7,.24,4,'brass');
 f.c('Aerator',x,v+8,h+11,.58,2,'oxide');
}
function teaTin(f,x,v,h,k){
 f.c('Spice caddy',x,v,h+3.41,2.33,6.82,k);
 f.c('Caddy collar',x,v,h+6.86,2.43,.34,'brass');
 f.c('Fitted lid',x,v,h+7.47,2.39,.92,'woodTop',2.33);
 f.c('Finial',x,v,h+8.22,.72,.72,'brass');
}
function hob(api,frame){
 const f=frame(606.8,540.8,pi/2);
 f.b('Recessed toe',0,-1,2.4,69,24,4.8,'sumi');
 f.b('Galley carcass',0,-.87,23.26,70.6,28,37.12,'woodDark');
 f.b('Bluestone apron',0,0,42.67,70.8,30,1.7,'marble',.16);
 for(const x of [-24,0,24])for(const y of [10.7,23.1,35.5]){
  f.panel(x,13.56,y,x===0?25.1:22.52,12.32);pull(f,x,14, y+2.7,8);
 }
 f.b('Stone backsplash',0,-14.44,65,70.75,1.1,43,'marble',.08);
 f.b('Enclosed hood',0,-5.13,107.2,70.75,19.67,43.4,'woodDark');
 for(const x of [-26.4,-8.8,8.8,26.4]){
  f.panel(x,5,107.25,17.55,43);
  f.b('Brass tab',x,5.56,87.41,5,.82,.32,'brass',.06);
 }
 f.b('Extractor',0,-2,85.01,38,23.2,1.18,'oxide',.29);
 for(let j=0;j<11;j++)f.b('Filter louvre',0,-11+j*1.31,84.34,31,.59,.15,'steel');
 f.b('Work lamp',0,6.76,84.16,26,1.34,.44,'light',.18);
 f.b('Brushed valance',0,9.76,85.1,38.01,.78,1.82,'brass',.14);
 f.b('Black induction glass',0,0,43.84,34,23,.63,'smoke',.24);
 for(const x of [-8,8]){
  f.c('Induction border',x,0,44.18,6.51,.04,'aluminium');
  f.c('Induction zone',x,0,44.21,6.41,.03,'sumi');
 }
 for(let j=0;j<8;j++)f.b('Touch strip',j*1.38-4.8,9.52,44.17,.72,.19,.04,j===3?'readout':'gray');
 f.clay('Iron wok',8,0,44.24,[[0,0],[3,0],[4.8,.75],[6.3,2.3],[7.35,4.45],[7.08,4.45],[6,2.36],[4.5,1],[3,.33],[0,.33]],'oxide');
 f.r('Tang',14.94,0,48.4,17.85,0,49.1,.51,'steel');
 f.r('Wooden grip',17.85,0,49.1,25,0,51.1,.82,'woodTop');
 for(let j=0;j<2;j++){
  f.b('Porcelain shelf',-26,-9,60+12*j,17,9.38,1,'woodTop',.12);
  for(let i=-1;i<=1;i++)teaTin(f,-26+i*5.42,-9,60.5+12*j,['ceramic','celadon','pine'][i+1]);
 }
 f.clay('Utensil cylinder',28,-7,43.52,[[0,0],[3.51,0],[3.51,8.77],[3.12,8.77],[3.12,.6],[0,.6]],'celadon');
 for(let i=-1;i<=1;i++){
  f.r('Spatula shaft',28+i,-7,44.5,28+3*i,-6+i,58+i,.25,'woodTop');
  f.e('Ladle',28+3*i,-6+i,58+i,2,.86,3.53,'woodTop');
 }
}
function bank(api,frame){
 const f=frame(505,540,-pi/2);
 f.b('Full height case',0,-.82,66,69,29,126,'woodDark');
 f.b('Recessed kick',0,-1,1.51,66,26,3,'sumi');
 for(const x of [-16.52,16.52]){
  f.panel(x,14.29,112,32.92,33.73);
  f.b('Integrated air slot',x,14.27,93.41,32.66,1.07,3.15,'sumi');
  for(let i=-1;i<=1;i++)f.b('Vent grille',x,14.92,93.36+i*.95,32.33,.35,.18,'brass');
 }
 for(const x of [-33.8,33.8])f.b('Full height cheek',x,14.31,66,1.2,1.6,126,'woodTop',.11);
 for(const s of [-1,1]){
  const x=16.52+s*8.18;
  f.panel(x,14.38,64.08,16.25,54.94);
  f.r('Cold door pull',16.52+s*2.1,15.95,47,16.52+s*2.1,15.95,69,.35,'brass');
  for(const y of [47,69])f.r('Cold bracket',16.52+s*2.1,14.7,y,16.52+s*2.1,15.92,y,.28,'brass');
 }
 for(const y of [11.49,28.11]){
  f.panel(16.52,14.38,y,32.88,16.33);pull(f,16.52,14.87,y+4.86,18);
 }
 for(const y of [12.6,31.67,82.2]){
  f.panel(-16.52,14.38,y,32.88,18.94);pull(f,-16.52,14.87,y+5,9);
 }
 f.b('Steam oven surround',-16.52,14.1,57,32,1.66,30.5,'oxide',.21);
 f.b('Oven glass',-16.52,15.04,54,28.9,.29,20.6,'smoke',.12);
 f.b('Oven fascia',-16.52,15.07,68.31,31,.34,6.6,'sumi');
 for(const x of [-27,-6])f.r('Dial',x,15,68.33,x,16.25,68.33,1.69,'steel');
 pull(f,-16.52,15.24,62.9,25);
 for(let i=0;i<4;i++)f.b('Oven digits',-19+i*1.6,15.32,68.4,.73,.17,1.36,'readout');
 const p=frame(504.4,583.9,-pi/2);
 p.b('Tea cabinet back',0,-14.36,86,18.74,.93,85,'woodPanel');
 p.b('Tea station',0,-.9,21,18.74,27.9,42,'woodDark');
 p.panel(0,13.66,22,18.74,38.5);
 p.b('Tea counter',0,0,42.65,18.74,29.92,1.7,'marble',.11);
 for(const y of [77,92,107,128])p.b('Open shelves',0,-7,y,18.74,15.66,1.32,'woodTop',.15);
 for(const s of [-1,1]){
  p.b('Niche side',8.98*s,-7,86,.79,15.72,85,'wood');
  teaTin(p,s*3.9,-8,77.66,s<0?'ceramic':'teal');
 }
 p.b('Prep light',0,.14,76.1,15,.84,.53,'light');
 for(const y of [92.66,107.66])p.clay('Serving bowl',0,-7.2,y,[[0,0],[2.3,0],[2.3,.77],[5.46,2],[6.2,4.6],[5.9,4.6],[5,2.47],[2,1.1],[0,1.1]],'ceramic');
}
function rinse(api,frame,slope){
 const f=frame(551,626,pi+slope);
 // Intersect the mitre with the back of the tea counter. An overshoot here
 // makes a self-crossing polygon and leaves a triangular hole in the stone.
 const [u,v]=f.at(44.5,14.4),joinZ=593.27;
 const points=[[489.6,joinZ],[u-(joinZ-v)*Math.tan(slope),joinZ],f.at(44.5,-14.4),[489.6,610.6]];
 const poly=points.map(([x,z])=>[(x-24)*1000/api.P,(z-23.5)*1000/api.P]);
 api.prism('Splayed cabinet',poly,0,41.8/api.P,'woodPanel');
 api.prism('Mitred stone',poly,41.8/api.P,43.5/api.P,'marble');
 f.inset(89,28.8,43.5,[[0,1]],32,17,9,'steel');
 f.b('Sink back',0,-13.12,21,88,1.4,41.98,'woodDark');
 f.b('Sink bottom',0,-.57,18,88,26.27,28,'woodDark');
 for(let i=-2;i<=2;i++){
  f.panel(i*17.62,13.23,22.9,17.59,37.52);pull(f,i*17.62,13.78,37.36,7);
 }
 mixer(f,0,-10.11,43.5);
 for(let j=0;j<7;j++)f.b('Runoff groove',19+j*1.07,1,43.52,.23,16,.038,'slate');
 f.b('Chopping board',-28,1,44.08,19,18,1.14,'woodTop',.55);
 for(const j of [-1,1])f.b('End-grain cap',-28+8.61*j,1,44.65,.34,17,.04,'woodDark');
 f.clay('Fruit plate',-28,1,44.65,[[0,0],[2.7,0],[3,.53],[6.8,1.7],[6.83,2],[2.93,.91],[0,.72]],'cream');
 for(const [u,v] of [[-30,-.6],[-26,-.6],[-28,3.1]]){
  f.e('Persimmon',u,v,47.14,3.92,3.93,3.44,'ochre');
  for(const s of [-1,1])f.e('Sepal',u+.36*s,v,48.81,1,.71,.31,'leaf');
 }
}
function laundry(api,frame){
 api.group('Laundry');
 const f=frame(462,559,pi/2);
 f.b('Laundry case',0,-1.06,58.56,31,28.8,117.12,'woodDark');
 for(const s of [-1,1])f.b('Appliance trim',s*15.18,14,58.56,.64,2.73,117.12,'woodTop');
 f.panel(0,14.01,101.55,29.83,30.76);
 for(const h of [1,43.4]){
  f.b('Machine front',0,13.83,h+20.7,29.43,1.4,41.2,'enamel',.52);
  f.r('Drum seal',0,14.56,h+18,0,15.4,h+18,11.84,'oxide');
  f.r('Machined rim',0,15.38,h+18,0,15.84,h+18,11.26,'steel');
  f.e('Tinted portal',0,15.78,h+18,20.27,2.72,20.27,'smoke');
  f.b('Console',0,14.7,h+37,28,.54,6.6,'ceramic',.18);
  f.r('Selector',0,15,h+37,0,15.8,h+37,2.23,'steel');
  f.b('Display',8,15,h+37,9,.37,4.1,'sumi');
  f.b('Display line',8,15.23,h+37,4,.17,.58,'readout');
  f.b('Drawer notch',-8,15.01,h+36,7,.33,.62,'oxide');
 }
 const p=frame(470.5,584.46,pi/2);
 p.b('Wash unit',0,-1,16.8,19.56,20.86,32.64,'woodDark');
 p.panel(0,10.32,22,19.56,39);pull(p,0,10.88,36,10);
 p.inset(19.56,23.4,43.5,[[0,1.48]],15,14,8.2,'ceramic');
 mixer(p,0,-8.98,43.5);
 p.b('Soapstone apron',0,-11,80.3,19.56,1.1,73.6,'marble');
 p.b('Linen cupboard',0,-4.91,97.66,19.56,12.23,38.94,'woodDark');
 p.panel(0,1.61,104.1,19.56,25.4);
 p.b('Towel recess',0,1.61,85,19.56,1.35,12.5,'wood');
 p.b('Shelf light',0,-1,77.83,16,1.2,.76,'light');
 for(let j=0;j<3;j++)p.b('Folded linen',0,5,80.61+2.95*j,16-j*.44,8,2.96,j===1?'teal':'linen',1);
 p.b('Fold down shelf',0,5,78.57,19.56,9.8,1.16,'woodTop');
}
export function workrooms(api,frame,slope){
 api.group('Kitchen');
 bank(api,frame);hob(api,frame);rinse(api,frame,slope);
 laundry(api,frame);
}
