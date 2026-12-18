const {sin,cos,PI}=Math;
export function brushwood(f,x,z,h,s){
 const p=(u,v,y)=>[x+u*s,z+v*s,h+y*s];
 f.turn('Longquan bottle',x,z,h,[[0,0],[3,0],[3,.9],[5.41,3.8],[5.72,6],[5.5,7],[3.7,9],[2.16,10],[1.52,12],[1.47,17],[2.56,18],[2.52,18.3],[1.33,17.6],[.93,17],[0,14]].map(a=>a.map(i=>i*s)),'celadon');
 const paths=[[[0,0,16.6],[.4,0,20],[3,.3,24],[8,1,26],[11,1,33],[13,.5,35]],
 [[3,.3,24],[4,.4,27],[1,1,32],[2,2,35]],
 [[8,1,26],[14,.5,26.5],[19,.3,30],[20,.5,33]],
 [[0,0,17],[-1,0,21],[-7,-1,26],[-9,0,25],[-13,1,26]]];
 for(const [j,path] of paths.entries()){
  f.curve('Cut branch',path.map(a=>p(...a)),(j===0?.24:.15)*s,'woodDark');
  for(const [i,[u,v,y]] of path.entries()){
   if(i<2)continue;
   const t=i%2?1:-1;
   f.e('Willow leaf',...p(u+t*1.23,v,y+.75),3.42*s,.92*s,1.53*s,i%2?'olive':'pine',t*.29).rotateZ(.51*t);
   f.e('Bud',...p(u,v,y+.5),.83*s,.82*s,1.3*s,'ochre');
  }
 }
}

export function guqin({P,THREE:T},f){
 // Soundboard built from transverse sections. Each centre is a little higher
 // than the edges. Strings run from the narrow tail to the bridge on the right.
 const stations=[[-30,2.65],[-29,2.65],[-27,2.06],[-25,2.49],[-22,3.16],[-17,3.38],[-15,2.77],[-13,2.71],[-11,3.72],[15,4.68],[18,5.07],[19,5.1],[22,4.18],[26,4.35],[27,4.89],[30,4.88]];
 const coords=[],idx=[];
 stations.forEach(([x,r],j)=>{
  const ring=[];
  for(let i=-6;i<=6;i++)ring.push([r*i/6,2.64-.68*(i/6)**2]);
  ring.push([r*.97,.05],[-r*.97,.05]);
  const N=ring.length;
  ring.forEach(([z,h],i)=>{
   coords.push(x/P,h/P,z/P);
   const a=j*N+i,b=j*N+(i+1)%N;
   if(j)idx.push(a-N,b-N,a, a,b-N,b);
   if((j===0||j===stations.length-1)&&i>0&&i<N-1){
    if(j)idx.push(j*N,b,a);else idx.push(j*N,a,b);
   }
  });
 });
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(coords,3));
 g.setIndex(idx);g.computeVertexNormals();
 f.place('Lacquered seven-string qin',g,'sumi',0,0,33.8);
 for(const x of [-26,26])f.b('Woven support',x,0,33.32,3.69,9.41,1.02,'teal',.43);
 f.b('String bridge',26,0,36.45,.73,8.41,.8,'wood',.14);
 f.b('Tail',-29,0,36.35,.62,5.1,.63,'woodDark',.12);
 for(let i=-3;i<=3;i++){
  f.line('Silk string',[-29,i*.49,36.73],[26,i*.79,36.93],.052,'book');
  f.line('Tie',[26,i*.79,36.93],[28,i*.79,36.25],.058,'book');
  f.c('Tuning knot',28,i*.79,36.47,.21,.27,'brass');
 }
 for(const fraction of [1/8,1/6,1/5,1/4,1/3,2/5,1/2,3/5,2/3,3/4,4/5,5/6,7/8]){
  const x=-29+55*fraction;
  const i=stations.findIndex(([u])=>u>x),[a,w]=stations[i-1],[b,d]=stations[i];
  const radius=w+(x-a)/(b-a)*(d-w);
  f.c('Inlaid harmonic',x,-radius*.81,36.04,fraction===.5?.29:.191,.112,fraction===.5?'brass':'white');
 }
 f.turn('Bronze incense cup',-33,-6,32.8,[[0,0],[1,0],[1,.5],[2,1],[2.25,1.83],[1.86,2],[0,1.74]],'brass');
 f.line('Incense',[-33,-6,34.6],[-33.45,-6,41.4],.077,'wood');
}

export function inkAndTea(api,F){
 const t=F(773,588,.05);
 t.b('Smoked tea tray',0,0,37.61,47,27,1,'woodDark',.42);
 for(const s of [-1,1]){
  t.b('Tray rim',0,s*13.1,38.29,46.92,.81,.94,'wood',.23);
  t.b('Tray rim',s*23.08,0,38.29,.82,25.78,.94,'wood',.22);
 }
 for(const [x,z] of [[0,5],[13,4]]){
  t.c('Lacquer saucer',x,z,38.43,5.25,.66,'sumi',5.79);
  t.turn('Jian ware',x,z,38.76,[[0,0],[1.43,0],[1.47,.58],[2.72,1.45],[3.71,3.15],[3.79,3.61],[3.83,3.81],[3.57,3.83],[3.46,3.11],[2.46,1.67],[1.3,.84],[0,.83]],'sumi');
  t.c('Whisked tea',x,z,41.52,3.13,.26,'olive',3.29);
  t.c('Foam',x,z,41.69,3.22,.098,'cream');
  for(let i=0;i<19;i++){
   const a=i*2.4,r=2.61+.34*sin(i*4.1);
   t.e('Tea bubble',x+r*cos(a),z+r*sin(a),41.74,.2,.21,.097,'oat');
  }
 }
 t.turn('Whisk rest',-13,4,38.11,[[0,0],[2.04,0],[2.08,1.25],[1.18,3.6],[1.24,5.48],[0,6]],'celadon');
 for(let j=0;j<28;j++){
  const a=j*PI/14;
  t.curve('Split bamboo tine',[[2.56,0],[2.84,2],[2.08,4.3],[1.06,6.6]].map(([r,h])=>[-13+r*cos(a),4+r*sin(a),h+38.26]),.083,'straw');
 }
 t.c('Bamboo grip',-13,4,47.33,1.14,5.12,'honey',.99);
 t.c('Thread',-13,4,45.02,1.26,.65,'sumi');
 t.turn('Ewer',-7,-6,38.11,[[0,0],[2.54,0],[2.77,.49],[4.41,3.9],[4.11,5.16],[2.57,7.01],[1.7,7.5],[1.7,9.41],[2,9.62],[0,9.63]],'celadon');
 t.c('Lid',-7,-6,47.99,2.08,.66,'celadon',1.33);
 t.c('Lid bead',-7,-6,48.42,.47,1.05,'brass');
 t.curve('Handle',[[-9,-6,46],[-13,-6,46.34],[-12.98,-6,43],[-10,-6,41.34]],.51,'celadon');
 t.curve('Long spout',[[-4,-6,41.35],[-1,-6,42.37],[1,-6,45.89],[3.24,-6,47.42]],.56,'celadon');
 t.c('Tea caddy',13,-6,41.42,3.75,6.62,'wood');
 t.c('Tea caddy lid',13,-6,45.37,3.86,1.3,'woodDark');
 t.c('Lid ring',13,-6,44.79,3.91,.23,'brass');
 const f=F(720,588,-.04);
 f.b('Felt ground',0,0,37.24,48,32,.22,'teal',.095);
 f.b('Xuan sheet',-4,0,37.39,29,23,.11,'paper');
 f.b('Bronze paperweight',-4,-9.3,37.81,15,1.44,.76,'brass',.13);
 f.b('Seal impression',6,8,37.47,1.75,1.75,.045,'clay');
 f.b('Seal stone',16,6,39.01,1.91,1.91,3.31,'clay',.21);
 for(let j=0;j<3;j++)f.line('Brush shaft',[12+j*2,-4,37.76],[12+j*2,11,37.76],.33,'wood');
 for(let j=0;j<3;j++)f.line('Brush tip',[12+j*2,11,37.76],[12+j*2,14,37.56],.29,'sumi');
 f.c('Inkstone',14,-9,37.95,4.5,1.19,'slate');
 f.c('Pooled ink',14,-9,38.55,3.61,.05,'sumi');
 for(let i=0;i<23;i++){
  const u=i*.85-14,v=5-7*Math.exp(-((u+6)**2)/7)-3*cos(u*.5);
  f.e('Ink wash',u,v,37.452,2.11,1.17+.36*cos(i),.024,i%3?'slate':'gray',sin(i*.51)*.54);
 }
}
