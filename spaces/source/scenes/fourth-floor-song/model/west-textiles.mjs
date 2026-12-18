// A folded runner: from the seat along a quarter circle, then over the apron.
// A shared surface function keeps both stripes and fringe on the same fold.
export function runner({THREE:T,mesh,P},f){
 const {PI,sin,cos}=Math;
 function at(x,t){
  const a=x*7.1*PI+.6*t,edge=.45*cos(x*9.8)+.19*sin(x*13-.6);
  const side=-29+(x-.5)*21+t*1.62+.36*sin(t*8+x*2.9);
  const wave=.32*sin(a)+.17*cos(1.8*a+.52)+.14*cos(x*5.1);
  if(t<=.44)return [side,1+t*37,23.14+wave+1.04*Math.exp(-t*19)];
  const phi=PI*.5*Math.min(1,(t-.44)/.14);
  const drop=Math.max(0,(t-.58)/.42);
  return [side,17.28+sin(phi)*(3.39+wave)+drop*(.85+1.7*wave),
    19.75+cos(phi)*(3.39+wave)-drop*(14.38+edge-.99*x)];
 }
 function strip(name,t0,t1,n,mat){
  const v=[],uv=[],idx=[],w=42;
  for(let j=0;j<=n;j++)for(let i=0;i<=w;i++){
   const t=t0+(t1-t0)*j/n,x=i/w,[u,d,h]=at(x,t);
   v.push(u/P,h/P,d/P);uv.push(x,t*1.86);
   const p=i+j*(w+1);
   if(j&&i)idx.push(p-w-2,p-1,p,p-w-2,p,p-w-1);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();
  mesh(name,g,mat,...f.p(0,0,0),f.a).material.side=T.DoubleSide;
 }
 strip('Lozenge throw',0,.877,42,'damask');
 strip('Broad selvedge',.877,.911,2,'pine');
 strip('Linen hem',.911,.953,2,'linen');
 strip('Narrow selvedge',.953,.963,1,'pine');
 strip('Linen band',.963,1,2,'linen');
 for(let i=0;i<44;i++){
  const [u,d,h]=at(i/43,1);
  f.r('Fringe',u,d,h,u+.16*cos(i*2.7),d+.21*sin(i),h-1.46-.32*cos(i*4.31),.084,'linen');
 }
}

// A small original ink painting for the dining room. The texture on the silk
// and the turned rollers are kept separate so material response survives export.
export function scroll({mesh,P,THREE:T,ball},f){
 f.b('Hanging silk',0,.7,71,34,.3,66,'silk',.065);
 for(const sign of [-1,1]){
  f.r('Rosewood roller',-18,.71,71+33*sign,18,.71,71+33*sign,.62,'woodDark');
  f.r('Bronze knob',sign*18,.71,38,sign*19.61,.71,38,.76,'bronze');
  f.r('Loop',sign*14.8,.71,104,0,.25,110.2,.084,'woodPanel');
  f.b('Gold rule',0,.89,71+sign*24.37,30.08,.05,.24,'bronze');
 }
 ball('Hook',...f.p(0,.19,110.2),.8,.81,.8,'bronze');
 const plane=new T.PlaneGeometry(30/P,48/P);
 for(let i=0;i<4;i++)plane.attributes.uv.setY(i,1-plane.attributes.uv.getY(i));
 mesh('Bamboo in a breeze',plane,'bambooScroll',...f.p(0,.899,71),f.a);
}

export function ink(){
 const svg=['<svg xmlns="http://www.w3.org/2000/svg" width="600" height="960"><rect width="600" height="960" fill="#faf6e9"/>'];
 // A brush mark has a weighted shoulder and a tapered tip.
 function mark(x,y,dx,dy,w,opacity){
  const a=Math.atan2(dy,dx)*180/Math.PI,h=Math.hypot(dx,dy);
  svg.push(`<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0 Q${h*.26} ${-w*1.4} ${h} ${w*.3} Q${h*.46} ${-w*.3} 0 0Z" fill="#213733" opacity="${opacity}"/>`);
 }
 for(const [x,y,lean,w,opacity] of [[298,990,.17,9,.23],[106,980,.32,17,.81],[70,720,-.21,11,.42]]){
  let X=x,Y=y;
  for(let j=0;j<6;j++){
   const L=127+j*8+19*Math.cos(j*5),dx=L*lean+9*Math.sin(j*7);
   const width=w*(1-.087*j);
   svg.push(`<path d="M${X} ${Y} q${dx*.44} ${-L*.47} ${dx} ${-L+4} m${-.72*width} 0 l${1.45*width} -1" fill="none" stroke="#273a31" stroke-width="${width}" opacity="${opacity}"/>`);
   X+=dx;Y-=L;
   const s=j%2?-1:1;
   if(!j)continue;
   mark(X,Y,s*147,-61,6,opacity);
   for(let k=0;k<7;k++){
    const dir=k%2?-1:1;
    mark(X+s*(58+14*k),Y-32-k*5,s*(45+39*Math.cos(7*k+j)),dir*(60+36*Math.sin(3*k-j)),14+7*Math.cos(k*8),opacity*(.75+.23*Math.sin(k*5)));
   }
  }
 }
 svg.push('<g stroke="#9c4932" stroke-width="5" fill="none"><path d="M512 824h35v39h-35z M526 824v23h-14 M537 827v25h10 M526 862v-9"/></g></svg>');
 return Buffer.from(svg.join(''));
}
