// A flat ceiling. Each linear track is independently switched through the
// viewer's original ceiling circuits, with the light bar on its own circuit.
export function ceiling({group,box,cyl,P}){
 group('HighLights');
 const top=P*2.8;
 const tracks=[
  [141,93,0,100],[365,136,0,98],[180,344,1,75],[995,143,0,92],
  [970,535,1,116],[540,562,1,68],[410,252,0,120],[794,368,0,166],
  [345,365,1,148],[770,506,0,170]
 ];
 for(const [x,z,cross,width] of tracks){
  const angle=cross*Math.PI/2;
  const along=(u,v)=>cross?[x-v,z+u]:[x+u,z+v];
  function strip(name,u,v,d,w,depth,h,key){
   box(name,...along(u,v),top-d,w,depth,h,key,.028,angle);
  }
  // The narrow inner rail and its lips are modelled separately. A module
  // with a row of anti-glare cells and two short cylinder spots share a rail.
  strip('Magnetic rail',0,0,.23,width,1.91,.42,'ink');
  for(const sign of [-1,1]){
   strip('Track lip',0,.93*sign,.43,width,.13,.56,'oxide');
   strip('End stop',sign*(width*.5-.21),0,.52,.4,1.84,.47,'oxide');
  }
  strip('Opal blade socket',width*.165,0,.55,width*.33,1.6,.29,'oxide');
  strip('Linear diffuser',width*.165,0,.71,width*.33-.4,1.26,.12,'cove');
  for(let k=0;k<5;k++){
   const [u,v]=along(-width*.18+k*1.64,0);
   cyl('Louvre',u,v,top-.65,.76,.5,'oxide');
   cyl('Anti-glare cell',u,v,top-.93,.48,.08,'light');
  }
  for(const dx of [-width*.36,-width*.36+6.5]){
   const [u,v]=along(dx,0);
   cyl('Indexing joint',u,v,top-1,.55,1.2,'ink');
   cyl('Aluminium barrel',u,v,top-3.8,1.32,4.6,'oxide');
   cyl('Narrow bezel',u,v,top-6.1,1.34,.16,'ink');
   cyl('Warm lens',u,v,top-6.2,.86,.07,'light');
  }
 }
}
