// Indigo, split bamboo and dark iron. Coordinates follow the measured room
// drawing; each ornament is anchored to an existing piece of furniture.
export function craft({box,cyl,ball,rod,ring}){
  const {PI,cos,sin,sqrt}=Math;
  const signs=[-1,1];

  // A short indigo hanging on the corridor wall behind the settee, between
  // two bedroom doors. An offset moon rises over shallow stitched ripples.
  const wall=23.5+3.824*48.775, x=357, z=wall+.99;
  for(const s of signs){
    rod('Wall peg',[x+s*28,wall,101],[x+s*28,z+.42,101],.48,'woodDark');
    ball('Pressed end cap',x+s*30,z,101,1.48,1.52,1.52,'woodDark');
  }
  rod('Bamboo suspension',[x-30,z,101],[x+30,z,101],.61,'cedar');
  for(let i=-2;i<=2;i++)box('Hanging loop',x+10*i,z+.16,99.6,2.8,1.19,4.35,'blue',.41);
  box('Indigo linen',x,z,72.05,49,.59,52.31,'blue',.21);
  ball('Undyed moon',x+5,z+.292,77,18.5,.25,18.5,'paper');
  for(const s of signs)box('Folded selvedge',x+s*24.08,z+.33,72.05,.57,.14,52.05,'slate',.05);
  for(let i=0;i<5;i++){
    const u=-7+i*3.71;
    box('Mist across the moon',x+u,z+.438,67.5+i*.82,15-i*1.68,.11,.34,i%2?'sage':'oat',.043);
  }
  for(let j=0;j<3;j++){
    const wave=t=>[x+t,z+.302,56+j*2.2+1.8*sin(.148*t+j*.4)+.49*cos(.32*t+.51*j)];
    for(let k=0;k<11;k++){
      const a=-22+4*k;
      rod('Sewn wave',wave(a),wave(a+4),.145,j===1?'straw':'oat');
    }
  }
  box('Hem',x,z+.32,47.7,48.48,.16,.69,'oat',.06);
  for(let i=-9;i<=9;i++)rod('Twisted tassel',[x+i*2.57,z,46.2],[x+i*2.57+.21*cos(i),z,42.71+.38*sin(i*7)],.21,i%3?'linen':'straw');

  // Settee end grain and the four visible butterfly keys set across the
  // waney edges. Keep clear of the fruit bowl, tea, book and silk ribbon.
  const turn=.31;
  const point=(u,v,h)=>[346+u*cos(turn)-v*sin(turn),390+u*sin(turn)+v*cos(turn),h];
  for(const [u,v] of [[-26,-9.7],[-24.1,9.2],[21,-9.6],[24,9.8]]){
    for(const s of signs)for(const k of signs)
      box('Butterfly key',...point(u+.72*k,v+s*.41,16.12),1.69,1.01,.061,'woodDark',.023,turn+.29*k*s);
  }
  for(const s of signs)for(const k of signs){
    const u=s*50.7,v=k*10.3+1;
    cyl('Armrest dowel',365+u*cos(turn)-v*sin(turn),327+u*sin(turn)+v*cos(turn),23.4,.41,.063,'woodDark');
  }
  // Japanese round lidded caddy. A spray of gold leaves crosses the lid.
  const [cx,cz]=point(-1.14,-8.07);
  cyl('Tea caddy foot',cx,cz,16.32,2.43,.44,'woodDark',2.77);
  cyl('Tea caddy',cx,cz,18.65,2.77,4.23,'sumi',3.13);
  cyl('Fitted lid',cx,cz,21.17,3.12,.88,'sumi',2.84);
  ring('Lacquer lip',cx,cz,20.73,3.106,.069,'straw');
  ring('Lower lip',cx,cz,16.61,2.76,.08,'clay');
  rod('Gold twig',[cx-1.66,cz+1.71,21.626],[cx+1.37,cz-1.95,21.626],.065,'straw');
  for(let i=0;i<5;i++){
    const s=i%2?1:-1;
    ball('Maki-e leaf',cx-1.2+.48*i+.36*s,cz+1.12-.58*i+.22*s,21.625,.96,.42,.08,'straw',s>0?.11:1.19);
  }

  // A cedar steamer on a small trivet. The top is a recessed lattice of
  // interleaving strips bounded by two concentric split bamboo hoops.
  const sx=545,sz=427;
  cyl('Round trivet',sx,sz,36.14,8.18,.69,'woodDark');
  cyl('Steamer shell',sx,sz,39.15,7.07,5.36,'cedar',7.21);
  for(const h of [36.91,39.23,41.54])ring('Steam band',sx,sz,h,7.22,.22,'woodPanel');
  cyl('Steamer rim',sx,sz,42.42,7.45,1.32,'woodTop');
  cyl('Basket shadow',sx,sz,43.08,6.92,.12,'woodDark');
  for(let j=-6;j<=6;j++){
    const u=j*.95, length=2*sqrt(6.73**2-u*u);
    box('Split bamboo warp',sx+u,sz,43.19,.78,length,.16,'straw',.056);
    box('Split bamboo weft',sx,sz+u,43.34,length,.65,.18,'woodLight',.056);
  }
  ring('Steamer binding',sx,sz,43.32,6.8,.49,'cedar');
  for(const s of signs)box('Loop upright',sx+s*2.01,sz,44.03,.61,1.17,1.59,'woodPanel',.25);
  box('Bentwood handle',sx,sz,44.83,4.46,1.17,.59,'woodPanel',.27);
  // Shallow bowl of edamame at the other end of the table.
  cyl('Bowl foot',sx,386,36.17,2.98,.73,'woodDark');
  cyl('Iron glaze',sx,386,37.7,3.11,2.41,'river',6.32);
  ring('Glazed return',sx,386,38.9,6.09,.26,'celadon');
  for(let i=0;i<10;i++){
    const a=i*2.4,r=sqrt(i)*1.3;
    ball('Soy pod',sx+r*cos(a),386+r*sin(a),39.11+.31*(1-i/10),3.93,1.15,.99,i%2?'olive':'leaf',a+1.42);
  }

  // The lower shoji rail is fixed. Twin half-diamonds interlock between
  // adjacent mullions, with a darker rail and a curved sill handle.
  for(const center of [661.4,832.6]){
    for(const y of [14.2,25.7])box('Kumiko lower rail',center,668.13,y,54.1,.67,.59,'woodPanel',.09);
    for(let i=0;i<6;i++){
      const u=center+(i-2.5)*9.11;
      for(const s of signs)for(const k of signs)
        rod('Kumiko lozenge',[u,668.12,19.95+5.76*s],[u+4.57*k,668.12,19.95],.267,'cedar');
    }
    const side=center<750?1:-1;
    box('Recessed grip',center+side*27.7,667.947,46.9,1.15,.28,7.19,'sumi',.13);
  }
  // Tea utensils. Gold powder decoration on the clay canister, with four
  // fine slip bands just below the turned cup rims.
  for(const [dx,dz,s] of [[-21,11,1.04],[22,12,1],[-21,-10,1.1],[22,-9,.98]]){
    ring('Cup slip line',750+dx,553+dz,18.665+2.46*s,2.224*s,.064,'woodDark');
  }
  for(let i=0;i<12;i++){
    const a=i*PI/6;
    ball('Caddy leaf',758.84+2.72*cos(a),550+2.72*sin(a),21.36+.45*cos(a*3),.15,.52,1.11,'straw',a);
  }
  ring('Tea lid',745,553,24.38,2.644,.063,'straw');
  // Split slats on the false front of the suite bedhead. The slats terminate
  // at the underside of the cap, leaving the plaster visible between them.
  for(let i=-3;i<=3;i++){
    const u=984.99+i*16.25;
    for(let j=-2;j<=2;j++)box('Bedhead split reed',u+j*2.66,470.96,31.5,.58,.6,8.4,'woodPanel',.086);
    for(const s of signs)box('Bedhead tenon',u+7.46*s,470.99,31.5,.91,.69,9.1,'woodDark',.11);
  }
  for(const h of [27.17,35.83])box('Bedhead batten',985,470.99,h,113.42,.94,.95,'cedar',.13);

  // A small lozenge clasp gives each chest a forged iron centre.
  for(const [u,y,step,n,z0,s] of [[229,4,26/3,3,303.2,1],[313,4,31/4,4,179.8,-1]]){
    for(let j=0;j<n;j++){
      const h=y+step*(j+.5);
      box('Iron plate',u,z0,h,3.6,.44,3.5,'sumi',.19);
      rod('Key barrel',[u,z0,h],[u,z0+s*.59,h],.93,'brass');
      box('Key slot',u,z0+s*.6,h-.23,.28,.08,1.04,'ink',.023);
    }
  }
}
