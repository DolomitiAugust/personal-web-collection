// Small parts stay in the tray coordinate frame. The lathe profiles include the
// insides of the vessels, unglazed feet, rolled edges and a hollow ewer lip.
const {sin,cos,PI}=Math;
const top=38.11;

function bowl({THREE:T,P},t,x,z,variant){
 const b=top+.55;
 t.turn('Lacquered cup stand',x,z,top,[[0,0],[2.86,0],[2.89,.17],[3.09,.27],[4.5,.41],[5.15,.64],[5.38,.88],[5.4,1],[5.28,1.02],[4.96,.85],[4.53,.74],[3.33,.58],[2.38,.59],[2.23,.85],[2,.9],[1.87,.55],[0,.55]],'lacquer');
 t.turn('Fine gilt rim',x,z,top,[[5.395,.93],[5.407,1],[5.32,1.05],[5.24,.996]],'brass');
 t.turn('Unglazed ring foot',x,z,b,[[0,.15],[.91,.15],[1.03,0],[1.37,0],[1.39,.38],[1.61,.56],[0,.56]],'woodDark');
 t.turn('Hare fur tea bowl',x,z,b,[[0,.42],[1.45,.42],[1.88,.65],[2.41,1.04],[2.88,1.5],[3.33,2.15],[3.64,2.91],[3.72,3.43],[3.67,3.63],[3.77,3.9],[3.76,3.97],[3.62,3.97],[3.51,3.66],[3.47,3.22],[3.18,2.41],[2.73,1.78],[1.85,1.08],[1.24,.93],[0,.91]],'jian',52);
 t.turn('Fired edge',x,z,b,[[3.76,3.885],[3.79,3.98],[3.725,4.034],[3.64,4.015],[3.589,3.9]],'bronze');
 // Raised meniscus and fine flecks in a spiral, biased towards the rim.
 const height=b+(variant?2.98:3.21),r=variant?3.45:3.52;
 const surface=new T.LatheGeometry([[0,-.12],[r-.08,-.12],[r,.108],[r-.09,.04],[r-.2,0],[r*.6,.008],[0,.025]].map(([u,h])=>new T.Vector2(u/P,h/P)),48);
 const pos=surface.attributes.position;
 for(let i=0;i<pos.count;i++)surface.attributes.uv.setXY(i,.5+pos.getX(i)*P/(2*r),.5+pos.getZ(i)*P/(2*r));
 t.place('Tea foam',surface,'matcha',x,z,height);
 const xyz=[],norm=[],uv=[],idx=[];
 for(let j=0;j<116;j++){
  const p=j*2.39996+variant,rad=(r-.19)*Math.pow((j+.5)/116,.24);
  const a=cos(p)*rad,b=sin(p)*rad,size=.022+.074*(.5+.5*cos(3.5*j))**3;
  const base=xyz.length/3;
  for(let k=0;k<=6;k++){
   const u=cos(k*PI/3),v=sin(k*PI/3),s=k===6?0:1;
   xyz.push((a+s*size*u)/P,(s?-.005:size*.41+.023)/P,(b+s*size*v)/P);
   norm.push(.56*s*u,1-.17*s,.56*s*v);uv.push((a+4)/8,(b+4)/8);
   if(k<6)idx.push(base+6,base+(k+1)%6,base+k);
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);
 t.place('Microfoam',geo,'cream',x,z,height);
}

function whisk({THREE:T,P},t){
 const u=-12,z=5;
 t.turn('Porcelain whisk rest',u,z,top,[[0,0],[2.22,0],[2.22,.31],[1.91,.47],[1.68,1.17],[1.32,3],[.98,4],[.83,6.53],[0,6.55]],'celadon');
 for(const [n,inner] of [[52,false],[22,true]]){
  for(let j=0;j<n;j++){
   const a=2*PI*j/n,tilt=.12*sin(j*15.7+1);
   const profile=inner?[[1.49,1.7],[1.83,2.43],[1.42,4],[.88,6.67]]:
    [[2.44,.11],[2.75,.39],[2.88,1.57],[2.55,3.06],[1.57,5.25],[1.01,6.68]];
   const path=profile.map(([r,h])=>new T.Vector3(r*cos(a+tilt*h/7)/P,h/P,r*sin(a+tilt*h/7)/P));
   const tube=new T.TubeGeometry(new T.CatmullRomCurve3(path),11,(inner?.046:.062)/P,5);
   t.place('Split bamboo tine',tube,j%3?'bamboo':'straw',u,z,top);
  }
 }
 t.turn('Open bamboo grip',u,z,top,[[0,6.49],[1,6.49],[1.04,7.42],[1.02,8.3],[1.14,8.45],[1.01,8.68],[.98,11.71],[.9,11.81],[.71,11.78],[.67,10.3],[0,10]],'bamboo');
 t.c('Hollow stem',u,z,top+10.31,.675,.035,'woodDark');
 for(let i=0;i<5;i++)t.c('Thread winding',u,z,top+6.61+i*.105,1.139+.036*sin(i*2),.107,'sumi');
}

function ewer({P,THREE:T},t){
 const x=-6.7,z=-6;
 t.turn('Celadon ewer',x,z,top,[[0,.17],[1.92,.17],[2.03,0],[2.36,0],[2.46,.35],[2.52,.62],[3.02,.95],[3.68,1.61],[4.09,2.4],[4.4,3.2],[4.46,4],[4.28,4.9],[3.94,5.53],[3.39,6.25],[2.61,6.95],[2.1,7.28],[1.87,7.72],[1.81,8.16],[1.99,8.79],[2.27,9.03],[2.25,9.22],[2.01,9.27],[1.8,9.1],[0,8.79]],'celadon',52);
 t.turn('Domed lid',x,z,top,[[0,9.12],[1.99,9.15],[2.12,9.31],[2.03,9.44],[1.71,9.53],[1.26,9.81],[.74,9.99],[0,10.1]],'celadon',40);
 t.turn('Lid finial',x,z,top,[[0,10],[.39,10],[.29,10.27],[.46,10.56],[.47,10.73],[.25,10.89],[0,10.95]],'bronze');
 t.c('Steam vent',x-.86,z,top+9.95,.099,.06,'woodDark');
 t.curve('Loop handle',[[-1.71,7.91],[-3.1,8.21],[-5.18,8.75],[-6.23,8.26],[-6.49,7.1],[-6,5.26],[-4.84,3.95],[-4.12,3.5]].map(([u,h])=>[x+u,z,h+top]),.45,'celadon');
 // Sweep a tapered section up the spout then turn back into the mouth.
 const curve=new T.CatmullRomCurve3([[3.46,3.13],[5,3.94],[6.24,5.07],[7.36,7.34],[8.7,9.07],[9.55,9.42]].map(([x,y])=>new T.Vector3(x,y,0)));
 const path=Array.from({length:23},(_,i)=>[i/22,.45+.74*(1-i/22)**2]);
 path.push([1.004,.472],[1.01,.431],[1.01,.35],[1.004,.32],[.985,.32],[.92,.32],[.83,.32],[.74,.31]);
 const xyz=[],idx=[],uv=[];
 for(const [i,[s,r]] of path.entries()){
  const end=curve.getPointAt(Math.min(s,1)),dir=curve.getTangentAt(Math.min(s,1));
  if(s>1)end.addScaledVector(dir,(s-1)*10);
  for(let j=0;j<=18;j++){
   const angle=2*PI*j/18,offset=r*cos(angle);
   xyz.push((end.x-dir.y*offset)/P,(end.y+dir.x*offset)/P,r*sin(angle)/P);
   uv.push(j/18,i/path.length);
   const a=i*19+j;
   if(j&&i)idx.push(a-20,a-19,a-1,a-19,a,a-1);
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 t.place('Swan neck spout',g,'celadon',x,z,top);
}

export function teaTray(api,t){
 t.b('Chestnut tray',0,0,37.60,47,27,.98,'woodDark',.42);
 t.b('Lacquer ground',0,0,38.065,45.65,25.64,.09,'lacquer',.04);
 for(const s of [-1,1]){
  t.b('Tray rim',0,s*13.03,38.29,46.92,.93,1.18,'wood',.29);
  t.b('Tray rim',s*23.01,0,38.29,.96,25.62,1.18,'wood',.29);
  t.b('Inlaid end',s*22.18,0,38.12,.095,24.69,.04,'brass');
  t.b('Inlaid edge',0,s*12.32,38.12,44.38,.095,.04,'brass');
 }
 bowl(api,t,-1,5,0);bowl(api,t,11.6,5.8,1);
 ewer(api,t);whisk(api,t);
 const x=16,z=-4.8;
 t.turn('Bamboo tea caddy',x,z,top,[[0,0],[2.88,0],[3.26,.19],[3.39,.42],[3.42,4.3],[3.34,4.49],[3.04,4.53],[0,4.53]],'bamboo',48);
 t.turn('Caddy fitted lid',x,z,top,[[0,4.43],[3.46,4.49],[3.58,4.85],[3.56,5.51],[3.4,5.78],[3.18,5.95],[2.72,6.11],[0,6.16]],'lacquer',48);
 t.c('Caddy band',x,z,top+4.51,3.49,.12,'brass');
 t.c('Caddy stud',x,z,top+6.34,.64,.5,'bronze',.83);
 for(let j=0;j<3;j++){
  const y=top+.24+j*.47;
  t.b('Folded tea cloth',-18.32,-1.2,y,5.51,18.2,.49,j===1?'oat':'linen',.22);
  if(j===2)for(const s of [-1,1])for(const k of [0,1])t.b('Dyed border',-18.32,-1.2+s*(7.62+k*.51),y+.231,5.41,.19,.053,'teal',.022);
 }
 t.e('Bamboo end',2,-10,38.285,.36,.36,.36,'bamboo');
 t.curve('Tea scoop',[[2,-10,38.285],[8,-10,38.285],[11,-10,38.4],[13,-10,38.74],[14,-10,39.15]],.18,'bamboo');
 t.e('Tea scoop bowl',14.33,-10,39.34,2.46,1.28,.27,'bamboo').rotateZ(.45);
}
