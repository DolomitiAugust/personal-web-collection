// Small fittings are modelled in plan units. Thin wirework uses six-sided sections.
function fittings({THREE:T,P},f){
 const put=(n,g,k,u,v,h)=>{const o=f.m(n,g,k,u,v,h);o.scale.setScalar(1/P);return o};
 const wire=(n,points,r,k,steps=12)=>put(n,new T.TubeGeometry(new T.CatmullRomCurve3(
   points.map(([x,z,y])=>new T.Vector3(x,y,z))),steps,r,6),k,0,0,0);
 const ring=(n,x,z,h,r,t,k)=>put(n,new T.TorusGeometry(r,t,6,24),k,x,z,h);
 return {put,wire,ring};
}

export function hearth(api,f){
 const {put,wire,ring}=fittings(api,f),T=api.THREE;
 for(const x of [-13.1,13.1]){
   f.r('Rail socket',x,-13.36,74.4,x,-12.73,74.4,.93,'brass');
   f.r('Rail bracket',x,-13,74.4,x,-10.8,74.4,.33,'brass');
 }
 f.r('Utensil rail',-14.4,-10.8,74.4,14.4,-10.8,74.4,.35,'brass');
 for(const x of [-7.9,.8,8.4]){
   wire('S hook',[[x,-11.38,74.1],[x,-11.04,74.94],[x,-10.22,74.48],
     [x,-10.29,72.87],[x,-9.63,72.33],[x,-8.99,73.02]],.112,'brass');
   ring('Hanging eye',x,-9.68,71.77,.62,.125,'brass');
   f.c('Tool handle',x,-9.68,67.41,.43,7.59,x===.8?'woodDark':'woodTop',.52);
   f.c('Ferrule',x,-9.68,63.58,.5,.77,'brass');
   f.c('Tool shank',x,-9.68,61.15,.21,4.88,'steel');
 }
 // Mesh skimmer, forged ladle and a wooden rice paddle.
 ring('Skimmer rim',-7.9,-9.68,55.76,3.21,.18,'aluminium');
 for(let i=-5;i<=5;i++){
   const q=i*.56,t=Math.sqrt(3.21**2-q*q);
   f.r('Strainer weft',-7.9-t,-9.68,55.76+q,-7.9+t,-9.68,55.76+q,.046,'steel');
   f.r('Strainer warp',-7.9+q,-9.68,55.76-t,-7.9+q,-9.68,55.76+t,.046,'steel');
 }
 const profile=[[0,.15],[1,.29],[2.18,.97],[2.54,1.93],[2.42,1.94],[2.09,1.12],[.96,.41],[0,.29]];
 put('Ladle',new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),20),'steel',.8,-11.5,56.46).rotateX(Math.PI/2);
 ring('Turned lip',.8,-9.57,56.46,2.51,.085,'steel');
 const blade=new T.Shape();
 blade.moveTo(-.47,4);blade.bezierCurveTo(-.44,2,-2.21,1.2,-2.21,-.88);
 blade.bezierCurveTo(-2.21,-3.62,2.21,-3.62,2.21,-.88);
 blade.bezierCurveTo(2.21,1.2,.44,2,.47,4);blade.closePath();
 put('Rice paddle',new T.ExtrudeGeometry(blade,{depth:.23,curveSegments:6,bevelSegments:1,bevelSize:.09,bevelThickness:.09}),
   'woodTop',8.4,-9.83,55.76).rotateY(-.27);

 // Cucumber rounds on the board and a pair of small citrus fruits in the bowl.
 const body=f.c('Cucumber',26.96,-2.98,46.13,1.13,6.13,'leafDark',1.06);
 body.rotateX(Math.PI/2);
 f.c('Cut face',26.96,.105,46.13,.942,.056,'tatami').rotateX(Math.PI/2);
 for(let i=0;i<4;i++){
   const x=26.76+i*.86,z=1.45+i*.77,h=45.24+i*.215;
   for(const [r,t,k] of [[1.1,.42,'leafDark'],[.978,.438,'sage'],[.76,.452,'tatami']])
     f.c('Cucumber round',x,z,h,r,t,k).rotateZ(-.131);
   for(let j=0;j<3;j++){
     const a=j*2.094;
     f.b('Seed',x+.38*Math.sin(a),z+.38*Math.cos(a),h+.232-.05*Math.sin(a),.11,.24,.03,'linen',0,a);
   }
 }
 for(const [x,z,y,k] of [[18.54,-2.88,48.43,'honey'],[21.14,-1.15,48.74,'ochre']]){
   f.e('Yuzu',x,z,y,3.22,3.21,2.97,k);
   f.c('Stem',x,z,y+1.47,.125,.63,'olive');
   f.e('Yuzu leaf',x+.67,z,y+1.65,1.67,.76,.21,'leaf').rotateZ(.26);
 }
}

export function linenPress(api,f,wash){
 const {wire}=fittings(api,f);
 // Two maple hangers waiting on the drying rail above the laundry sink.
 for(const [x,a] of [[-13,.82],[-6,.74]]){
   const end=(t,y)=>[x+Math.cos(a)*t,10+Math.sin(a)*t,y];
   wire('Bent hook',[[x,10,94.58],[x,10,96.12],[x,9.01,97.8],[x,9.5,99.35],
     [x,10.62,99.17],[x,10.83,98.07]],.122,'brass');
   for(const s of [-1,1]){
     f.r('Maple hanger',...end(0,94.83),...end(s*9.8,91.32),.47,'woodTop');
     f.r('Bound hanger tip',...end(s*9.8,91.32),...end(s*9.98,90.47),.46,'woodTop');
   }
   f.r('Trouser rail',...end(-9.98,90.47),...end(9.98,90.47),.24,'woodTop');
 }
 // A fitted box with cane binding and a pull, leaving the upper shelf clear.
 f.b('Cane box',17.46,-7.55,86.19,13.45,9.22,7.1,'cedar',.42);
 for(let j=0;j<6;j++)f.b('Cane weft',17.46,-2.91,83.26+j*1.06,13.14,.22,.72,'straw');
 for(let j=0;j<10;j++)for(let i=0;i<3;i++){
   f.b('Cane warp',11.46+j*1.33,-2.75,83.27+2.12*i+(j%2)*1.06,.73,.21,.96,'woodTop');
 }
 f.b('Box lid',17.46,-7.55,90.16,13.91,9.49,1.02,'woodTop',.22);
 f.b('Tab',17.46,-2.59,89.23,2.05,.32,2.13,'woodDark',.12);
 f.r('Tab stud',17.46,-2.53,88.67,17.46,-2.34,88.67,.21,'brass');
 // Pressed laundry soap and a wooden brush on a slatted drip block.
 soapDish(wash,-3.25,-2,43.7);
 wash.b('Brush stock',-3.16,4.96,45.5,6.5,2.45,1.29,'woodTop',.46);
 for(let i=0;i<11;i++)wash.b('Natural bristles',-5.89+i*.55,4.96,44.28,.46,2.13,1.2,'oat');
 for(let j=0;j<3;j++){
   const h=44.98+j*2.56;
   f.b('Folded edge',11,6.12,h,13.45,.22,.86,j===2?'sage':'linen',.11);
   f.b('Piped hem',11,6.245,h+.13,13.32,.07,.11,j===2?'olive':'oat');
 }
}

export function soapDish(f,x,z,h){
 for(const s of [-1,1])f.b('Soap rest runner',x+s*2.66,z,h+.19,.53,4.85,.38,'woodDark');
 for(let j=-2;j<=2;j++)f.b('Hinoki slat',x,z+j*1.13,h+.59,7.52,.91,.44,'woodTop',.095);
 f.b('Bar soap',x,z,h+1.6,4.64,3.17,1.58,'cream',.62,.16);
 f.c('Soap stamp',x,z,h+2.391,.54,.017,'oat');
}

export function bathLinen(api,f){
 const {P,THREE:T}=api;
 for(const x of [-7.6,7.6]){
   f.r('Towel rosette',x,-.1,67.8,x,.51,67.8,.92,'brass');
   f.r('Towel arm',x,.42,67.8,x,3.46,67.8,.28,'brass');
 }
 f.r('Towel bar',-8.24,3.46,67.8,8.24,3.46,67.8,.36,'woodDark');
 // A continuous U-shaped cotton panel folds around the rail. Creases
 // develop gradually as the cloth falls free and narrow at each selvedge.
 const rows=[[-1,44.6],[-1,51],[-1,59],[-1,65],[-1,67.8],[-.7,68.2],
  [0,68.35],[.7,68.2],[1,67.8],[1,65],[1,60],[1,52],[1,48],
  [1,46.8],[1,46.55],[1,46.1],[1,45.75],[1,44.4],[1,43.84],[1,43.2],[1,42.91]];
 const cols=30,points=[],uv=[],weave=[[],[],[]];
 rows.forEach(([side,h],i)=>{
   const t=Math.max(0,(67.8-h)/25);
   for(let j=0;j<=cols;j++){
     const k=j/cols,x=11.75*(k-.5),fold=Math.sin(k*17+t*.91)*.39+Math.cos(k*35.3)*.12;
     const depth=3.46+side*(.57+t*(.6+fold));
     points.push((x+t*.32*Math.cos(k*4.9))/P,(h+t*(.57*Math.sin(k*8.5)+.18*fold))/P,depth/P);
     uv.push(x/18,(i<6?h:136.7-h)/18);
     if(!i||!j)continue;
     const a=i*(cols+1)+j,b=a-cols-1;
     const band=i===14||i===16?1:i===18?2:0;
     weave[band].push(b-1,a-1,a,b-1,a,b);
   }
 });
 const panel=new T.BufferGeometry();
 panel.setAttribute('position',new T.Float32BufferAttribute(points,3));
 panel.setIndex(weave.flat());
 panel.computeVertexNormals();
 const normals=Array.from(panel.attributes.normal.array);
 for(const [i,k] of ['linen','olive','oat'].entries()){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(points.concat(points),3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv.concat(uv),2));
   // Separate the reverse face so its normals do not cancel the weave.
   g.setAttribute('normal',new T.Float32BufferAttribute(normals.concat(normals.map(n=>-n)),3));
   g.setIndex(weave[i].concat(weave[i].map(j=>j+points.length/3).reverse()));
   f.m('Hanging cotton',g,k,0,0,0);
 }
}
