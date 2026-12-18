const {PI,sin,cos,abs,exp}=Math;

// Deform the original indexed mesh so the underside and all four edges
// meet the shaped top. All of the dimensions below are in plan units.
function shape(g,fn){
 const p=g.attributes.position;
 for(let i=0;i<p.count;i++)p.setXYZ(i,...fn(p.getX(i),p.getY(i),p.getZ(i)));
 g.computeVertexNormals();
 return g;
}
export function trayDetails({THREE:T,mesh,box,rod,cyl,P},x,z,base){
 // A folded hemp chakin lies clear of the teapot's belly and side handle.
 for(let i=0;i<3;i++){
   const fold=shape(new T.BoxGeometry(2,2,2,14,1,5),(u,v,w)=>[
     (6.22*u+.09*sin(4*w+u*5+i))/P,
     (.135*v+.08*sin(7*u+2*w)+.041*cos(w*6-u*2)+.075*(u**6+w**6))/P,
     (2.15*w+.06*sin(5*u+2*w+i))/P
   ]);
   mesh('Folded chakin',fold,i===1?'oat':'linen',x-8.73+i*.08,z-7.21+.12*i,base+.175+.259*i);
 }
 for(const u of [-5.47,-5.21,5.21,5.47]){
   const ribbon=shape(new T.BoxGeometry(.11,.035,2,1,1,5),(r,v,w)=>[
     (u+r)/P,(v+.137+.08*sin(7*u/6.22+2*w)+.041*cos(w*6-u*2/6.22)+.075*((u/6.22)**6+w**6))/P,
     (2.13*w+.06*sin(5*u/6.22+2*w+2))/P
   ]);
   mesh('Woven border',ribbon,'teal',x-8.57,z-6.97,base+.703);
 }
 // Split bamboo, hollow across its width, steam-bent upwards at the tip.
 const spoon=shape(new T.BoxGeometry(2,2,2,5,1,22),(u,v,w)=>{
   const lip=Math.max(0,(w-.47)/.53);
   return [
    (u*(.204+.229*exp(-22*(w-.82)**2)))/P,
    (.065*v+.037+.126*(w+.59)**2+.76*lip**3+(.052+.115*lip)*u*u)/P,
    (w*6.97-.31*lip**5*u*u)/P
   ];
 });
 mesh('Bent bamboo spoon',spoon,'woodLight',x+2.94,z-.07,base+.038,-.039);
 rod('Bamboo node',[x+2.68,z-.13,base+.21],[x+3.15,z-.13,base+.21],.063,'honey');
 cyl('Kyusu vent',x-2.95,z-1.36,base+5.64,.127,.065,'recess');
 cyl('Caddy string inlay',x+9.84,z-3,base+3.75,2.767,.082,'brass');
 // Pinched nerikiri blossom. Carve the grooves into one closed volume.
 const blossom=shape(new T.SphereGeometry(1,50,16),(u,v,w)=>{
   const a=Math.atan2(w,u),r=Math.hypot(u,w);
   const pinch=(.5+.5*cos(5*a+.48))**5;
   const f=1.94-.25*pinch*r;
   return [u*f/P,(1.1*v-.22*Math.max(v,0)*(pinch*r+exp(-r*r*15)))/P,w*f/P];
 });
 mesh('Five-petal wagashi',blossom,'oat',x+10,z+5,base+1.32);
 for(let i=0;i<=6;i++){
   const a=i*PI/3,r=i===6?0:.26;
   cyl('Sugar stamens',x+10+r*cos(a),z+5+r*sin(a),base+2.265,.112,.21,'ochre',.077);
 }
}

// A central three-way stitch compresses the zabuton stuffing.
export function tuftSeat({P,rod},seat,at){
 shape(seat.geometry,(x,y,z)=>{
   const r=P*Math.hypot(x,z),a=Math.atan2(x,z);
   return [x,y-(y>0?.81*exp(-.25*r*r)+.099*cos(3*a)*Math.min(1,r)*exp(-.077*r*r):0)/P,z];
 });
 for(let i=0;i<3;i++){
   const a=i*2*PI/3+.2;
   rod('Zabuton binding stitch',at(0,0,3.75),at(1.07*sin(a),1.07*cos(a),3.92),.084,'oat');
 }
}

export function readingDetails(api){
 const {THREE:T,mesh,box,P}=api;
 const angle=1.07;
 const pos=(u,v,y)=>[708+u*cos(angle)-v*sin(angle),447+u*sin(angle)+v*cos(angle),y];
 // The pages spring out of a stitched gutter and settle at the fore edge.
 const arch=x=>.54*(1-exp(-1.64*abs(x)))*exp(-.28*abs(x));
 box('Cloth binding',...pos(0,0,23.286),13.78,10.35,.205,'pine',.09,angle);
 for(const s of [-1,1]){
   for(const [base,h,m] of [[23.39,.415,'book'],[23.81,.089,'paper']]){
     const page=shape(new T.BoxGeometry(2,2,2,16,1,1),(u,v,w)=>{
       const x=s*3.36+3.27*u;
       return [x/P,(.5*(v+1)*h+arch(x)*(base>23.8?1:.5*(v+1)))/P,4.99*w/P];
     });
     mesh('Curled paper block',page,m,...pos(0,0,base),angle);
   }
   for(let j=0;j<9;j++){
     const x=s*(.96+.59*j);
     for(let k=0;k<3;k++){
       const length=k===2?1.1+.87*sin(.42*j+1.08*s)**2:2.25;
       box('Vertical typesetting',...pos(x,-3.79+k*2.57+length*.5,23.919+arch(x)),.085,length,.027,'seam',0,angle);
     }
   }
 }
 const ribbon=shape(new T.BoxGeometry(.31,.053,2,1,1,24),(u,v,w)=>{
   const d=.68+5.55*w,edge=Math.max(0,d-4.84);
   return [(u-.12-.09*sin(.34*d))/P,(v-.67*Math.min(1,edge*1.69))/P,d/P];
 });
 mesh('Silk marker',ribbon,'ochre',...pos(0,0,24.061),angle);
 // Oval split-cane basket in the open space above the sliding front.
 const x=637.85,z=466,base=43.69;
 const wall=[[0,0],[4.83,0],[5.09,.3],[5.74,8.28],[5.23,8.28],[4.46,.44],[0,.44]];
 const body=new T.LatheGeometry(wall.map(([r,y])=>new T.Vector2(r/P,y/P)),32);
 mesh('Split cane basket',body,'woodPanel',x,z,base).scale.z=1.6;
 for(let j=0;j<12;j++){
   const rim=j===11;
   const hoop=shape(new T.TorusGeometry(5.15+.058*j,rim?.32:.19,4,48),(u,v,w)=>{
     const weave=.086*cos(12*Math.atan2(v,u)+j*PI);
     return [(u+u*weave/5)/P,(v+v*weave/5)*1.6/P,w/P];
   });
   mesh('Woven willow',hoop,rim?'woodTop':'wood',x,z,base+.48+.704*j).rotation.x=PI/2;
 }
 for(let i=0;i<24;i++){
   const a=i*PI/12;
   const stump=box('Basket warp',x+5.51*cos(a),z+8.82*sin(a),base+4.28,.37,.31,7.72,'straw',0,a);
   stump.rotateZ(-.082*Math.hypot(cos(a),1.6*sin(a)));
 }
 const handle=shape(new T.TorusGeometry(5.62,.292,6,28,PI),(u,v,w)=>[u/P,v/P,w/P]);
 mesh('Basket handle',handle,'woodTop',x,z,base+8.29);
}
