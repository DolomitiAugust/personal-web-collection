import {teaTray} from './east-tea.mjs';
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
 const coords=[],idx=[],uv=[];
 stations.forEach(([x,r],j)=>{
  const ring=[];
  for(let i=-6;i<=6;i++)ring.push([r*i/6,2.64-.68*(i/6)**2]);
  ring.push([r*.97,.05],[-r*.97,.05]);
  const N=ring.length;
  ring.forEach(([z,h],i)=>{
   coords.push(x/P,h/P,z/P);uv.push((x+30)/60,(z+5.1)/10.2);
   const a=j*N+i,b=j*N+(i+1)%N;
   if(j)idx.push(a-N,b-N,a, a,b-N,b);
   if((j===0||j===stations.length-1)&&i>0&&i<N-1){
    if(j)idx.push(j*N,b,a);else idx.push(j*N,a,b);
   }
  });
 });
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(coords,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(idx);g.computeVertexNormals();
 f.place('Lacquered seven-string qin',g,'lacquer',0,0,33.8);
 for(const x of [-26,26])f.b('Woven support',x,0,33.32,3.69,9.41,1.09,'teal',.43);
 f.b('String bridge',26,0,36.45,.73,8.41,.8,'wood',.14);
 f.b('Tail',-29,0,36.35,.62,5.1,.63,'woodDark',.12);
 for(let i=-3;i<=3;i++){
  f.line('Silk string',[-29,i*.49,36.68],[26,i*.79,36.87],.052,'book');
  f.line('Tie',[26,i*.79,36.87],[28,i*.79,36.51],.058,'book');
  f.line('Tail binding',[-29,i*.49,36.68],[-30.05,i*.49,36.21],.057,'book');
  f.line('Tail return',[-30.05,i*.49,36.21],[-30.05,i*.49,33.99],.057,'book');
  f.c('Tuning knot',28,i*.79,36.34,.18,.57,'bronze');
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
 teaTray(api,t);
 const f=F(720,588,-.04);
 f.b('Felt ground',0,0,37.24,48,32,.22,'teal',.095);
 f.b('Xuan sheet',-4,0,37.39,29,23,.11,'paper');
 f.b('Bronze paperweight',-4,-9.3,37.81,15,1.44,.76,'brass',.13);
 f.b('Seal impression',6,8,37.47,1.75,1.75,.045,'clay');
 for(const u of [-.53,0,.53])f.b('Seal script',6+u,8,37.495,.11,1.31,.012,'paper');
 f.b('Seal stone',20,5,39.01,1.91,1.91,3.31,'clay',.21);
 f.b('Seal band',20,5,38.06,1.94,1.94,.14,'brass',.03);
 f.e('Carved seal knob',20,5,40.85,1.43,1.18,1.06,'clay');
 f.b('Brush pillow',14,9,37.74,7.1,1.5,.81,'celadon',.26);
 for(const u of [11,13,15,17])f.e('Brush rest peak',u,9,38.09,1.29,1.43,1.37,'celadon');
 for(const u of [12,14,16]){
  f.line('Brush shaft',[u,-4,37.65],[u,10.96,38.60],.31,u===14?'lacquer':'bamboo');
  f.line('Brush ferrule',[u,10.13,38.545],[u,11.24,38.62],.354,'bronze');
  f.e('Brush hair',u,12,38.66,.64,2.09,.61,'oat').rotateX(-.063);
  f.e('Ink tip',u,12.97,38.71,.43,1.52,.42,'sumi').rotateX(-.063);
 }
 f.turn('Inkstone',15,-9.8,37.35,[[0,0],[4.2,0],[4.51,.18],[4.42,1.11],[4.16,1.28],[3.74,1.22],[3.41,.8],[0,.58]],'slate');
 f.c('Pooled ink',15,-9.8,38.13,3.46,.19,'lacquer');
 // Two bamboo sprays. Each segment thins towards the tip.
 for(const stalk of [[[-13,9],[-10,3],[-8,-2],[-5,-7]],[[-11,9],[-7,5],[-3,2],[3,-4]]]){
  for(let i=1;i<stalk.length;i++){
   const [x,z]=stalk[i-1],[u,v]=stalk[i];
   f.e('Ink stalk',(x+u)/2,(z+v)/2,37.456,Math.hypot(u-x,v-z)+.26,.59-.106*i,.032,'slate',Math.atan2(v-z,u-x));
   f.e('Ink joint',u,v,37.466,.86-.114*i,.28,.041,'sumi',.32);
  }
 }
 for(const [u,v,dir] of [[-10,3,-1],[-8,-2,-1],[-8,-2,1],[-3,2,1],[3,-4,1],[-7,5,1]]){
  for(const [i,ang] of [-.42,.08,.64,1.07].entries()){
   const r=1.22+.8*Math.sin(i);
   f.e('Ink leaf',u+dir*r*Math.cos(ang),v+r*Math.sin(ang),37.464+i*.002,r*2+.38,.61+.14*(i%2),.032,i===2?'slate':'sumi',dir*ang);
  }
 }

}
