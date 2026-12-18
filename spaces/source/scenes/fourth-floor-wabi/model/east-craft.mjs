const {PI,sin,cos}=Math;

// Profile rings are not perfectly concentric. Keeping the rim and the
// interior separate from the tea surface makes the seated view legible.
function earthenware({THREE:T,mesh,P}){
 return (name,x,z,y,key,rings,scale=1)=>{
   const pts=rings.map(([radius,h])=>new T.Vector2(radius*scale/P,h*scale/P));
   const g=new T.LatheGeometry(pts,36),p=g.attributes.position;
   for(let i=0;i<p.count;i++){
     const u=p.getX(i),v=p.getZ(i),a=Math.atan2(u,v),h=p.getY(i)*P;
     const ripple=1+.009*cos(3*a+.15*h)+.004*sin(5*a-.18*h)+.005*cos(7.45*h);
     p.setXYZ(i,u*ripple,(h+.033*Math.min(1,h)*sin(a*3.0))/P,v*ripple);
   }
   g.computeVertexNormals();
   return mesh(name,g,key,x,z,y);
 };
}
export function teaThings(api){
 const {THREE:T,P,mesh,box,cyl,rod}=api,pot=earthenware(api),top=18.505;
 const x=749,z=553;
 const seat=top+.55;
 box('Lacquer tray',x,z,top+.266,32.7,20.8,.568,'woodPanel',.233);
 for(const s of [-1,1]){
    box('Folded tea tray lip',x,z+s*10.22,top+.87,32.62,.35,.88,'wood',.11);
    box('Folded tea tray lip',x+s*16.19,z,top+.87,.32,20.44,.88,'wood',.11);
 }
 const kx=x-4,kz=z;
 pot('Kyusu',kx,kz,seat,'sumi',[[0,.15],[2.62,.15],[2.74,0],[2.95,0],[3.08,.37],[3.89,.92],[4.38,1.76],[4.53,2.53],[4.42,3.46],[4.04,4.13],[3.23,4.71],[2.78,4.86],[2.8,5.21],[2.63,5.22],[2.51,4.9],[0,4.75]]);
 pot('Lid',kx,kz,seat+5,'sumi',[[0,0],[2.57,0],[2.64,.27],[2.51,.44],[1.97,.59],[.48,.73],[.46,.98],[.77,1.15],[.79,1.37],[.56,1.55],[0,1.58]]);
 const part=(n,x,z,y,dir,key,points)=>{
   const o=pot(n,x,z,y,key,points);
   o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...dir).normalize());
   return o;
 };
 part('Kyusu side handle',kx-3.7,kz+.86,seat+2.49,[-1,.27,.19],'sumi',[[1.19,0],[.78,1.41],[.94,3.44],[1.16,5.18],[1.13,5.32],[.78,5.33],[.67,5.23],[.63,4],[0,3.85]]);
 part('Pouring lip',kx+.71,kz+3.31,seat+2.21,[.25,1,.95],'sumi',[[1.25,0],[1.06,1.81],[.72,3.59],[.79,4.23],[.56,4.28],[.49,4.0],[.51,2.8],[0,2.72]]);
 const caddy=x+9.84;
 pot('Tea caddy',caddy,z-3,seat,'clay',[[0,0],[2.18,0],[2.54,.24],[2.71,1.4],[2.74,3.79],[2.65,4.2],[0,4.2]]);
 cyl('Caddy slip',caddy,z-3,seat+4.22,2.6,.09,'sumi');
 pot('Tea caddy lid',caddy,z-3,seat+4.26,'clay',[[2.65,0],[2.47,.83],[2.08,1.15],[1.21,1.31],[0,1.32]]);
 rod('Bamboo spoon stem',[x+3,z-7,seat+.14],[x+3,z+4.9,seat+.14],.115,'woodLight');
 const spoon=mesh('Curved bamboo scoop',new T.SphereGeometry(1,16,10),'cedar',x+3,z+5.21,seat+.29);
 spoon.scale.set(.4/P,.095/P,1.32/P);spoon.rotation.x=-.24;
 const bowl=[[0,.24],[.95,.22],[1.08,0],[1.35,0],[1.39,.38],[1.69,.66],[2.02,1.14],[2.14,1.89],[2.25,2.71],[2.14,2.78],[2.05,2.61],[1.87,1.52],[1.54,1.07],[1.1,.72],[0,.64]];
 for(const [dx,dz,m,s] of [[-21,11,'ceramic',1.04],[22,12,'clay',1],[-21,-10,'celadon',1.1],[22,-9,'paper',.98]]){
   const u=750+dx,v=553+dz;
   cyl('Woven coaster',u,v,top+.082,3.66,.17,'straw');
   pot('Stoneware tea cup',u,v,top+.16,m,bowl,s);
   cyl('Sencha',u,v,top+.16+1.85*s,1.91*s,.11,'caramel',1.95*s);
 }
 pot('Small wagashi dish',x+10,z+5,seat,'ceramic',[[0,0],[2.21,0],[3.58,.66],[3.66,.83],[3.38,.78],[2.1,.34],[0,.28]]);
 api.ball('Sweet',x+10,z+5,seat+1.27,3.74,3.8,2.14,'oat');
 api.ball('Sweet centre',x+10,z+5,seat+2.31,.58,.58,.29,'ochre');
}

export function alcove(api){
 const {THREE:T,P,box,mesh,cyl,rod,ball}=api,pot=earthenware(api);
 // The alcove stands clear of the door to the suite and the southern column.
 box('Raised toko plinth',864,507,3,28.5,141.94,6,'woodDark',.3);
 box('Toko board',863.36,507,6.63,29.86,142,1.41,'woodTop',.18);
 box('Alcove clay',876.25,507,70,4.67,142,130,'earth',.1);
 for(const z of [437.6,576.4])box('Reveal',864.14,z,67,28.83,3.13,134,'plaster',.19);
 // A single lightly wandering round post contrasts with the square returns.
 const points=[[850,576,0],[850.45,576.1,23],[850.32,576.27,63],[849.7,576.6,95],[850.11,576.45,136.2]];
 const path=new T.CatmullRomCurve3(points.map(([x,z,h])=>new T.Vector3((x-850)/P,h/P,(z-576)/P)));
 mesh('Round alcove post',new T.TubeGeometry(path,16,1.91/P,20),'woodDark',850,576,0);
 box('Low plaster header',851,507,122.2,4.15,140,28.4,'plaster',.2);
 box('Header underside',852,507,108,6,139.6,1.25,'woodDark',.08);
 box('Recessed washing lamp',855.4,509,106.9,.57,57.84,.59,'light',.06);
 // A narrow silk mount, hanging wire and a rolled paper foot.
 const z=489;
 box('Scroll mount',873.08,z,60.32,.47,29.1,69.26,'olive',.046);
 box('Ivory paper',872.79,z,60.94,.16,25.23,51.66,'paper');
 for(const h of [25.67,94.94]){
  rod('Scroll roller',[872.91,z-15.6,h],[872.91,z+15.6,h],.53,'woodDark');
  for(const s of [-1,1])rod('Porcelain finial',[872.91,z+15.56*s,h],[872.91,z+16.49*s,h],.55,'cream');
 }
 for(const s of [-1,1])rod('Braided cord',[873.47,z,100],[873.13,z+s*10,95],.068,'woodDark');
 // Cut silhouettes lie in shallow layers. Their irregular edges follow the
 // folds of the mountains and leave a clear band of paper for the mist.
 function inkLayer(x,tint,points){
   const shape=new T.Shape(points.map(([u,y])=>new T.Vector2(u/P,y/P)));
   mesh('Ink wash',new T.ShapeGeometry(shape),tint,x,z,0,PI/2);
 }
 function ridge(x,m,knots,base){
   const q=[[-12.54,base]];
   for(let i=1;i<knots.length;i++){
      const [u,a]=knots[i-1],[v,b]=knots[i];
      for(let j=0;j<10;j++)q.push([u+(v-u)*j*.1,a+(b-a)*j*.1+.12*sin(7*i+j*1.45)+.05*cos(18*j+i)]);
   }
   inkLayer(x,m,[...q,knots.at(-1),[12.54,base]]);
 }
 ridge(872.63,'oat',[[-12.54,62],[-10,63],[-5,67],[-3,66],[-1,65],[5,59],[9,58],[12.54,55]],52);
 ridge(872.55,'sage',[[-12.54,56],[-6,55],[3,60],[5,63],[10,65],[12.54,67]],51);
 ridge(872.47,'pine',[[-12.54,57],[-9,56],[-6,55],[-2,55],[1,52],[5,50],[12.54,49]],48.5);
 ball('Cinnabar sun',872.62,z+4,71,.147,4.73,4.73,'clay');
 box('Seal',872.58,z-9.54,39.7,.14,1.24,1.51,'clay');
 // A single pinched vase carrying three sprays of leaves.
 pot('Thrown vase',860.7,539,7.34,'sumi',[[0,.32],[4,.3],[4.16,0],[4.85,0],[5,.67],[6.4,2.52],[7.15,5.7],[6.77,8.23],[4.49,10.56],[2.09,11.66],[1.69,13.04],[1.71,17.67],[2.01,18.04],[1.97,18.43],[1.38,18.49],[1.28,18.17],[1.27,14.2],[0,10]]);
 function spray(coords,r0){
   for(let j=1;j<coords.length;j++)rod('Willow branch',coords[j-1],coords[j],r0*(1-.78*j/coords.length),'woodDark');
   for(let j=2;j<coords.length;j++){
     const [x,z,h]=coords[j];
     for(let i=0;i<3;i++){
       const a=2.17*i+1.12*j+.45*z,w=2.1+.51*cos(i+h);
       const tip=[x+w*cos(a),z+w*sin(a),h+2.6*cos(.52*h+i)];
       rod('Leaf stem',[x,z,h],tip,.061,'woodDark');
       const leaf=ball('Willow leaf',...tip,3.98,1.11,.21,['olive','leafDark','sage'][(i+j)%3],a);
       leaf.rotateZ(.33+.66*sin(h+i));leaf.rotateX(.41*cos(h+i));
     }
   }
 }
 spray([[860,539,23],[860,539,28],[859,535,34],[859,530,40],[858,531,44],[855,527,50],[856,521,53],[854,517,59],[855,511,62]],.32);
 spray([[859,530,40],[861,529,46],[864,526,50],[865,526,57],[865,521,60],[867,524,65]],.16);
 spray([[860.6,539.3,24],[861,540,31],[860,547,35],[863,553,37],[861,558,44],[862,563,45]],.26);
 spray([[860,547,35],[857,548,40],[856,546,44],[854,547,48]],.13);
}
