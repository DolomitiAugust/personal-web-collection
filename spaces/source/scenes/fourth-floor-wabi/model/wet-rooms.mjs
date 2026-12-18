import {hardware} from '../../../src/bath-hardware.mjs';
import {bathLinen,soapDish} from './service-objects.mjs';
const pi=Math.PI;
export const basins=[
 [73,221.52,69,23,0],[534.08,174,25,18,pi/2],[601.35,197,23,17,pi/2],
 [972.2,310.71,39.6,22,pi],[991,338.6,64,22,0]
];
export const stool=[1077,366,16,11];

// Above-counter stoneware basins. The lip has a slight hand-thrown wobble.
// The central pipe and wall tap keep the old plumbing centre lines.
function washstand(api,l,w,d,shade,P){
 const r=Math.min(9.6,d*.409),small=w<31, v=1,b=-d/2, wide=w>48;
 l.b('Shadow undercase',0,-.75,20.2,w-1,d-2.2,26.9,'woodDark',.18);
 l.b('Oiled timber slab',0,0,34.89,w,d,2.58,'woodTop',.29);
 const leaves=wide?3:2,step=(w-1.4)/leaves;
 for(let i=0;i<leaves;i++){
   const x=step*(i-(leaves-1)/2),z=d/2-.96+(i%2)*.63;
   l.b('Inset reed panel',x,z,20.19,step-.15,.76,26.3,'woodPanel',.09);
   for(const s of [-1,1])l.b('Rail',x,z+.48,20.19+s*12.41,step-.17,.39,1.25,'wood',.07);
   const count=Math.floor(step/1.44);
   for(let j=1;j<count;j++)l.b('Vertical cedar batten',x-step/2+j*step/count,z+.47,20.19,.57,.38,23.57,'cedar',.07);
   l.b('Finger recess',x-step*.31,z+.73,23.51,.97,.22,5.45,'sumi',.1);
 }
 const bowl=l.turn('Thrown basin',0,v,36.18,[[0,0],[r*.50,0],[r*.54,.72],[r*.8,2.71],[r*.95,4.93],[r,6.53],[r*.99,6.71],[r-.52,6.61],[r-.8,4.96],[r*.7,2.8],[r*.42,1.34],[1.28,.95],[0,.95]],shade);
 const geo=bowl.geometry, pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++){
   const a=Math.atan2(pos.getX(i),pos.getZ(i)),k=pos.getY(i)/6.71;
   pos.setY(i,pos.getY(i)+k*(.09*Math.sin(4*a)+.13*Math.cos(3*a)));
 }
 geo.computeVertexNormals();
 l.c('Bronze pop-up',0,v,37.29,1.17,.27,'brass');
 l.b('Earthen splash panel',0,b+.28,48.82,w,.81,25.14,'earth',.16);
 l.r('Aged brass tap',0,b+.58,50.9,0,.2,50.9,.56,'brass');
 l.r('Tap escutcheon',0,b+.58,50.9,0,b+1.12,50.9,1.35,'brass');
 l.c('Mixer aerator',0,.17,50.18,.5,1.65,'oxide');
 l.r('Valve',5.3,b+.54,50.91,5.3,b+2.63,50.91,1.03,'brass');
 l.r('Tap paddle',5.3,b+2.38,50.91,5.3,b+2.38,53.72,.29,'woodDark');
 hardware(api,l,'Patinated mixer',({stem,face,ring})=>{
  face('oxide',5.3,b+.66,50.91,1.61,.31,1.4);
  face('woodDark',5.3,b+2.61,50.91,.79,.1,.64);
  face('brass',5.3,b+2.7,50.91,.33,.12);
  face('oxide',0,b+1.11,50.9,.81,.26,.7);
  stem('brass',0,.17,49.43,.593,.58,.54);
  ring('steel',0,.17,49.34,.45,.12,false);
  stem('oxide',0,v,37.4,.88,.07,.82);
 });
 const R=wide?18.6:w*.316, x=-w*.109;
 l.r('Round mirror frame',x,b,80.1,x,b+1.43,80.1,R+.64,'woodDark');
 l.r('Reflector',x,b+1.44,80.1,x,b+1.53,80.1,R,'mirror');
 const u=w*.31;
 l.b('Sconce mounting',u,b+1,79.63,small?4:6.1,2,14.5,'woodDark',.27);
 l.c('Opal cylinder',u,b+3,79.63,small?1.64:2.36,13.98,'light');
 for(const s of [-1,1])l.c('Burnished end',u,b+3,79.63+7.24*s,small?1.71:2.47,.64,'brass');
 if(wide){
   l.b('Hand towel tray',-w*.31,.8,36.63,14.5,12,.9,'woodDark',.41);
   for(let i=0;i<2;i++){
     l.r('Rolled cotton',-w*.31+i*5.88-2.94,-4,39.88,-w*.31+i*5.88-2.94,5.66,39.88,2.82,'linen');
     l.r('Towel wrap',-w*.31+i*5.88-2.94,-.2,39.88,-w*.31+i*5.88-2.94,1.5,39.88,2.88,'oat');
     l.tube('Rolled selvedge',Array.from({length:22},(_,j)=>{
       const a=j*.62,r=.37+j*.109;
       return [-w*.31+i*5.88-2.94+r*Math.cos(a),5.669,39.88+r*Math.sin(a)];
     }),.061,'oat');
   }
   l.turn('Birch twig vase',w*.335,-3.4,36.18,[[0,0],[2.27,0],[3.4,3.5],[3.11,5.69],[1.38,8.71],[1.38,9.61],[1.09,9.61],[1,8.6]],'clay');
   for(let i=0;i<3;i++){
     const x=w*.335,du=(i-1)*5.24,hh=56+i*3;
     l.r('Twig',x,-3.4,44,x+du,-3.1,hh,.109,'woodDark');
     for(let j=0;j<4;j++){
       const s=j%2?1:-1;
       l.e('Leaf',x+du*(.65+j*.105)+s*1.23,-3.18,44+(hh-44)*(.65+j*.105)+.61,3,.97,.65,'olive').rotateZ(.41*s);
     }
   }
   soapDish(l,w*.302,4.55,36.18);
 }
}

function washlet(f){
 f.b('Recessed water tank',0,-11.4,22.52,18.45,6.4,44.87,'earth',.38);
 f.b('Flush face',0,-8.18,36.5,9.46,.64,4.61,'steel',.22);
 for(const s of [-1,1])f.r('Dual push',s*2,-7.91,36.5,s*2,-7.66,36.5,s===1?1.15:1.56,'brass');
 f.b('Bidet base',0,.64,9.9,14.1,20.9,18.9,'ceramic',3.31);
 f.e('Porcelain washlet',0,3.93,14.5,18.11,23.73,12.67,'ceramic');
 f.e('Seat gasket',0,4,19.23,18.13,23.87,1.92,'gray');
 f.e('Washlet lid',0,4,20.12,18.67,24.09,2.3,'enamel');
 f.b('Controller',0,-5,20.73,15,6.62,2.1,'ceramic',.65);
 for(let i=0;i<3;i++)f.c('Mode key',-5.6,-4.4-i,21.82,.29,.18,i===1?'olive':'steel');
}

function shower(api,frame,{wc,back,drain,glass,floor,low,mat}){
 const [x,z,a,left,right,depth]=back,mid=(left+right)/2,width=right-left;
 const f=frame(x,z,a),wcFrame=frame(...wc.slice(0,3));
 washlet(wcFrame);
 const gap=Math.abs(wc[3]-(wc[2]===pi?wc[1]:wc[0])),side=wc[4]??-1;
 wcFrame.b('Service wall',side*2.5,-(gap+14.59)/2,22.44,24.8,gap-14.59,44.88,'earth',.08);
 wcFrame.b('Cedar sill',side*2.5,-(gap+8.1)/2,45.42,24.8,gap-8.1,1.08,'woodTop',.11);
 wcFrame.r('Paper mount',side*12.4,-14.7,27.1,side*12.4,2.5,27.1,.34,'oxide');
 wcFrame.r('Paper roll',side*12.4,-4.4,27.1,side*12.4,1.68,27.1,2.36,'cream');
 const h=low?65.04:129;
 f.b('Clay lined recess',mid,-depth/2+.21,h/2,width,depth+.47,h,'earth',.08);
 for(let i=0;i<7;i++)
   f.b('Long ceramic tiles',left+(i+.5)*width/7,.80,h/2,width/7-.13,.72,h-.15,i%3?'celadon':'trim',.06);
 f.b('Capped upstand',mid,-depth/2+.69,h+.24,width,depth+1.45,.48,'sumi',.08);
 api.prism('Charcoal stone base',floor.map(([u,v])=>[(u-24)*1000/api.P,(v-23.5)*1000/api.P]),.003,.0148,'slate');
 f.b('Drain',...drain,.78,9.7,1.92,.09,'steel',.04);
 f.b('Drain joint',...drain,.837,8.69,.48,.026,'ink');
 f.c('Shower stem',0,16.5,120,.55,32.7,'brass');
 f.c('Illuminated trim',0,16.5,103.64,6.87,.33,'light');
 f.c('Shower head',0,16.5,103.17,6.61,.79,'brass');
 f.c('Shower face',0,16.5,102.77,6.1,.15,'steel');
 hardware(api,f,'Spun brass rose',({rose,ring,stem,plate})=>{
  rose('oxide',16.5,102.695,[[1.92,8],[3.36,14],[5.28,22]]);
  ring('brass',0,16.5,102.682,4.39,.139,false);
  stem('brass',0,16.5,135.38,.78,.96,1.55);
  for(let i=-3;i<=3;i++)plate('steel',drain[0]+1.16*i,drain[1],.858,.22,.57,.034);
 });
 f.r('Mixer',0,1,43,0,3.7,43,2.59,'brass');
 f.r('Bath lever',0,3.92,43,4.7,3.92,43,.47,'woodDark');
 f.tube('Hand shower hose',[[0,3.4,41],[0,5,24],[6,5,19],[9,4.6,29],[7,4,51]],.21,'oxide');
 f.r('Socket',7,.84,53,7,4.1,53,.84,'brass');
 f.c('Hand shower',7,4,55.62,.6,10.15,'brass');
 f.r('Hand nozzle',7,3.33,61.16,7,5,61.16,1.81,'brass');
 hardware(api,f,'Cedar mixer knob',({hand,face,stem})=>{
  hand('steel',7,5,61.16,1.61);
  face('oxide',7,1.14,53,1.35,.36,1.09);
  stem('brass',7,4,50.36,.76,.84,.64);
  face('oxide',0,1.13,43,3.19,.52,2.96);
  face('woodDark',0,3.66,43,1.66,.69,1.42);
  face('brass',0,4.33,43,.63,.19,.44);
  stem('brass',0,3.4,39.57,.5,1.43,.79);
 });
 const s=left> -13?right-6.48:left+6.48;
 f.b('Shampoo shelf',s,4.2,49.3,12.76,6.68,1.28,'woodTop',.23);
 for(const sign of [-1,1]){
   f.c('Pottery soap bottle',s+sign*2.33,4.44,53.33,1.77,6.8,sign>0?'clay':'ceramic',1.26);
   f.c('Pump head',s+sign*2.33,4.44,57.22,.47,1.01,'brass');
   f.b('Spout',s+sign*2.33,4.84,57.72,.47,1.35,.31,'brass',.12);
 }
 for(const [x,z,u,v] of glass){
   const len=Math.hypot(u-x,v-z),panel=frame(x,z,Math.atan2(v-z,u-x));
   for(const [lo,hi,k] of [[.74,21,'glass'],[21,72,'frost'],[72,102,'glass']])
     panel.b('Graduated privacy glass',len/2,0,(lo+hi)/2,len,.47,hi-lo,k);
   for(const y of [1.02,21,72,101.84])panel.b('Screen trim',len/2,0,y,len,.63,.52,'brass',.05);
   for(const t of [.34,len-.34])panel.b('Screen stile',t,0,51.53,.66,.64,101.61,'brass',.04);
   hardware(api,panel,'Screen corner shoes',({clamp})=>{
     for(const u of [1.34,len-1.34])for(const h of [21,72])clamp('brass',u,h,.66);
   });
 }
 const [u,v,w,d]=mat;
 api.box('Bath linen',u,v,.52,w,d,.73,'oat',.31);
}

export function wetAreas(api,frame,rooms){
 for(const room of rooms){
   api.group(room.name);
   shower(api,frame,room);
 }
 basins.forEach(([x,z,w,d,a],i)=>{
   api.group(i===4?'Bath05':'ExternalBasins');
   washstand(api,frame(x,z,a),w,d,['cream','celadon','clay','soap','sumi'][i],api.P);
 });
 bathLinen(api,frame(1033.59,327.65));
 const f=frame(...stool.slice(0,2));
 for(const s of [-1,1]){
   f.b('Bath seat leg',s*5.92,0,6,1.14,9.53,10.56,'woodTop',.14);
   f.b('Bath seat half',0,s*2.91,11.92,16,5.36,1.41,'cedar',.32);
   for(const x of [-5.92,5.92])f.c('Dowel',x,s*2.91,12.62,.27,.03,'woodDark');
 }
 f.b('Seat stretcher',0,0,5.61,11,1.17,2,'woodDark',.09);
}
