// Paris • bronze guilloché, cut-glass chains and a Savonnerie piano carpet.
// All heights, including the relief, are expressed in the drawing grid.
export function craft({box,rod,cyl,ring,ball}){
 const {PI,cos,sin}=Math;
 for(const [x,z,h,r,n] of [[355,367,105.35,18.3,6],[555,409,93.16,14.6,5]]){
   const arm=i=>[x+r*cos((i+.31)*2*PI/n),z+r*sin((i+.31)*2*PI/n)];
   for(let i=0;i<n;i++){
     const [a,b]=arm(i),[c,d]=arm(i+1);
     let p=[a,b,h-.91];
     for(let j=1;j<=6;j++){
       const u=j/6,q=[a+(c-a)*u,b+(d-b)*u,h-.91-5.68*4*u*(1-u)];
       rod('Festoon link',p,q,.112,'gilt');
       if(j%2)ball('Opaline pearl',...q,.89,.89,1.23,'porcelain');
       if(j===3){
         rod('Prism neck',q,[q[0],q[1],q[2]-1.7],.094,'brass');
         cyl('Lozenge',q[0],q[1],q[2]-2.59,.15,2.1,'powder',.84);
         cyl('Lozenge bevel',q[0],q[1],q[2]-1.16,.84,.77,'porcelain',.18);
       }
       p=q;
     }
   }
 }
 // A cast leaf-and-berry garland on the breast of the marble mantel.
 for(const s of [-1,1]){
   for(let i=0;i<7;i++){
     const y=44.86+.64*cos(i*.94),z=340.35+s*(3.61+2.8*i);
     ball('Chased laurel',282.34,z,y,.79,3.1,1.02,'gilt').rotateX(s*(i%2?.59:-.59));
     ball('Bud',282.46,z+s*1.13,44.81,.75,.81,.81,'bronze');
   }
   const z=340.35+s*15.5;
   cyl('Porcelain urn foot',276,z,53.64,2.55,.74,'gilt',1.74);
   cyl('Porcelain stem',276,z,54.69,1.17,1.38,'powder',1.03);
   ball('Sèvres potiche',276,z,57.58,5.62,5.62,6.12,'powder');
   ring('Enamel band',276,z,57.61,2.79,.18,'gilt');
   cyl('Reeded lid',276,z,60.03,2.34,.72,'gilt',1.88);
   ball('Glazed cover',276,z,60.59,3.9,3.9,1.17,'porcelain');
   ball('Urn finial',276,z,61.52,.89,.89,1.19,'gilt');
   for(let j=-1;j<=1;j+=2){
     ring('Urn ear',276,z+j*2.62,58.7,1.15,.21,'gilt').rotateZ(PI/2);
   }
   // Low taper holders, clear of both the stemware and floral centrepiece.
   const v=409+s*15.6;
   cyl('Candlestick foot',555,v,37.44,2.96,.88,'bronze',2.72);
   ring('Foot flute',555,v,37.69,2.76,.18,'gilt');
   cyl('Bronze taper stem',555,v,42.37,.83,9.12,'gilt',.41);
   ball('Turned knop',555,v,44.15,2.57,2.57,2.94,'gilt');
   cyl('Drip catch',555,v,46.93,1.53,.73,'bronze',2.53);
   cyl('Gilt cup',555,v,48.04,1.11,1.66,'gilt',1.42);
   cyl('Dinner taper',555,v,55.47,.79,13.24,'wax',.63);
   cyl('Cotton wick',555,v,62.25,.09,.52,'ink');
 }
 rod('Cartouche bezel',[281.87,340.35,44.87],[282.88,340.35,44.87],2.3,'gilt');
 ball('Porphyry inset',282.97,340.35,44.87,.71,3.4,3.4,'wine');
 // A low-pile medallion woven in concentric bands beneath the grand.
 const dark='#525e62',cream='#cfb496',blue='#667477',maroon='#7b4147';
 const x=756,z=493;
 cyl('Piano carpet',x,z,.135,60,.27,dark);
 for(const [r,t,k] of [[59,.34,cream],[57.9,.16,cream],[51.24,.29,cream],[50.01,.18,cream],
   [39.2,.28,maroon],[38.32,.17,cream],[21,.41,cream]]){
   ring('Carpet binding',x,z,.284,r,t,k).scale.y=.15;
 }
 for(let j=0;j<32;j++){
   const a=j*PI/16,c=cos(a),s=sin(a);
   const ornament=(r,angle,w,d,k)=>ball('Woven palmette',x+c*r,z+s*r,.31,w,d,.079,k,a+angle);
   ornament(54.36,.39,5.87,2.46,blue);
   ornament(54.38,-.49,3.87,1.72,j%2?cream:maroon).position.y+=.0008;
   if(j%2===0){
     ornament(44.65,0,7.2,4.62,blue);
     ornament(44.66,0,4.8,2.2,cream).position.y+=.0006;
   }
 }
 // Pearl string and an enamel case on the marble bedside stand.
 for(const sign of [-1,1]){
   const x=1049.8,z=519+sign*63;
   cyl('Watch box',x,z,27.11,2.83,2.22,'walnut');
   ring('Box bezel',x,z,28.2,2.73,.15,'gilt');
   cyl('Box lid',x,z,28.35,2.54,.29,'powder');
   ball('Cameo knob',x,z,28.79,.76,.76,.73,'gilt');
   for(let i=0;i<24;i++){
     const a=i*PI/12;
     ball('Freshwater bead',1057.6+3.28*cos(a),z+7.25+1.45*sin(a),26.32,.63,.63,.63,i%6?'porcelain':'gilt');
   }
 }
}
