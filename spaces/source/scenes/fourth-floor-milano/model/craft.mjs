// Flat chisel marks, suspended planes and radiused profiles for Milano.
// x and z are plan coordinates. All heights are in the same drawing units.
export function craft({box,cyl,ball,rod,ring}) {
  const {PI,sin,cos,sqrt}=Math;
  const chalk='#e4d9c3', clay='#b9a68d', basalt='#5d554d', sand='#cbbb9e';

  // A cast relief fitted to the white return of the left lounge. Each rib
  // has a different depth. Side light reveals the fan even in monochrome.
  box('Relief cleat',275.39,368.6,79.5,1.02,33.5,41.5,'woodDark',.17);
  box('Cast gesso ground',276.17,368.6,79.5,.81,36.8,44.8,chalk,.25);
  for(let i=0;i<24;i++){
    const u=(i-11.5)*1.2;
    const crown=78.3+sqrt(14.5**2-u*u);
    const depth=1.05+.68*cos(.38*i);
    const low=64.83+4.5*sin(.13*i);
    box('Cast relief reed',276.52+depth/2,368.6+u,(low+crown)/2,
      depth,1.07,crown-low,i===18?'brass':i<7?sand:chalk,.24);
  }
  rod('Oxidised medallion',[276.43,377.5,69.9],[278.57,377.5,69.9],5.71,basalt);
  rod('Inset bronze sun',[278.56,377.5,69.9],[278.83,377.5,69.9],5.18,'brass');
  box('Bronze score',278.48,367.6,88.74,.28,27,.31,'brass',.085);
  for(const u of [-12,12])rod('Score standoff',[276.49,367.6+u,88.74],[278.46,367.6+u,88.74],.15,'brass');

  // Travertine table. A low, ribbed alabaster vessel sits to the left
  // of the books, out of the cantilever tray's footprint.
  const ax=355,az=383;
  cyl('Alabaster heel',ax,az,16.51,3.03,.66,'marble');
  cyl('Hewn alabaster',ax,az,20.12,3.19,6.64,'marble',3.59);
  cyl('Bronze candle liner',ax,az,23.48,3.46,.16,'brass');
  cyl('Beeswax',ax,az,23.57,3.17,.11,'cream');
  ring('Bullnose',ax,az,23.59,3.44,.19,'marble');
  for(let i=0;i<20;i++){
    const a=PI*i/10;
    rod('Carved candle flute',[ax+3.18*cos(a),az+3.18*sin(a),16.93],
      [ax+3.56*cos(a),az+3.56*sin(a),23.38],.23,i%4?chalk:sand);
  }
  for(const side of [-1,1]){
    rod('Cotton wick',[ax+.94*side,az,23.56],[ax+.84*side,az-.16,24.14],.079,'ink');
  }
  ring('Inlaid stone fillet',369,390,16.13,21.06,.13,'brass');
  ring('Spun tray bead',385,366,23.02,13.77,.119,'brass');
  ring('Pedestal fillet',369,390,2.13,15.52,.18,'brass');

  // A long-napped oval rug with two offset, hand-tufted arcs. The pile
  // rises less than two millimetres above the original weave.
  for(const [r,m] of [[29.25,'taupe'],[32,'linen'],[34.75,'taupe']]){
    for(let i=0;i<17;i++){
      const p=a=>[384+r*cos(a),389+r*sin(a),.58];
      const a=-.96+1.92*i/17;
      rod('Tufted contour',p(a),p(a+1.92/17+.002),.183,m);
    }
  }

  // A footed porcelain citrus bowl at the unoccupied end of the table.
  const bx=535.5,bz=443;
  cyl('Polished foot',bx,bz,38.38,3.64,.76,'oxide',3.19);
  cyl('Stoneware flare',bx,bz,39.7,3.21,1.88,'ceramic',7.36);
  ring('Bowl lip',bx,bz,40.71,7.21,.26,'ceramic');
  ring('Bowl bronze rim',bx,bz,40.88,7.27,.086,'brass');
  cyl('Glazed interior',bx,bz,40.69,6.97,.13,'taupe');
  for(let i=0;i<6;i++){
    const a=i*PI/3+.25, x=bx+4.28*cos(a),z=bz+4.28*sin(a),h=42.33+.15*sin(i);
    ball('Sorrento lemon',x,z,h,4.68,3.48,3.56,i%3?'#d7a444':'#dac06a',a+.13);
    ball('Lemon tip',x+2.29*cos(a+.13),z+2.29*sin(a+.13),h,.42,.42,.44,'#d7a444');
    if(i%2===0){
      rod('Citrus stem',[x,z,h+1.32],[x-.57,z+.18,h+2.1],.105,'woodDark');
      ball('Glossy leaf',x-.98,z+.67,h+2.08,2.42,1.04,.26,'olive',-.53);
    }
  }
  ball('Yellow citron',bx,bz,43.49,4.83,3.75,3.9,'#dac06a',.47);
  // Three tall fluted water glasses beside the banquette. Their lower
  // ring sits directly on the oval slab, away from the napkins.
  for(const [x,z] of [[528.8,387],[535.8,384],[542.8,388]]){
    cyl('Lead crystal foot',x,z,38.32,1.83,.64,'glass');
    cyl('Crystal tumbler',x,z,41.53,1.82,5.88,'glass',2.17);
    ring('Polished drinking edge',x,z,44.47,2.12,.092,'steel');
    ring('Ground heel',x,z,38.49,1.84,.088,'aluminium');
  }

  // A miniature rationalist villa on the studio table. The miniature has
  // recessed glazing, exposed piers, a planted terrace and floating stairs.
  const base=36.84;
  function piece(name,u,v,y,w,d,h,m=chalk,r=.04){
    box(name,757.2+u,459.2+v,base+y,w,d,h,m,r);
  }
  piece('Architectural maquette base',0,0,.41,19.4,13.1,.82,'woodDark',.16);
  piece('Topographic plinth',0,0,.93,18.92,12.64,.24,clay);
  piece('Reflecting pool',-.17,4,1.082,8.92,3.36,.068,'slate');
  piece('Paving',-1.72,-.96,1.37,13.77,6.52,.64);
  piece('Ground floor core',-.92,-1.21,3.09,6.08,5.24,2.88,basalt);
  piece('Strip window',2.19,-.73,3.41,.25,3.66,1.57,'screen');
  piece('End fin',-6.12,-1.84,3.11,.46,4.62,2.86);
  for(const u of [-5.16,4.35])for(const v of [-3.49,1.27]){
    piece('Pilotis',u,v,3.11,.26,.26,2.94);
  }
  piece('Cantilevered deck',.51,-.68,4.73,14.5,6.94,.45);
  piece('Roof pavilion',1.43,-1.11,6.04,7.9,4.18,2.23,'cream');
  piece('Recessed band glazing',5.41,-1.13,6.26,.16,3.75,1.21,'ink');
  piece('Terrace canopy',1.51,-1.15,7.29,9.03,5.05,.31);
  piece('Clerestory',.54,-2,7.78,2,1.18,.67,clay);
  for(let i=0;i<4;i++){
    piece('Entry stair',5.61+.56*i,-.98,1.33-.077*i,.58,2.64,.58-.151*i);
  }
  for(const [x,z,h] of [[-7.89,3.43,4.03],[-6.05,4.85,2.92],[6.53,4.31,3.15]]){
    cyl('Model tree',757.2+x,459.2+z,base+1.03+h*.43,.125,h*.86,'woodDark');
    ball('Hand cut cork tree',757.2+x,459.2+z,base+1+h,1.67,1.67,2.69,'olive');
  }
  // Walnut acoustic fins above the shelf, cut to a shallow sine profile.
  box('Absorption panel',628.69,505,93.5,1.48,82,23,basalt,.38);
  for(let i=0;i<32;i++){
    const h=14.45+5.75*cos(i*.29), d=1.58+.84*sin(i*.46);
    box('Studio diffuser',629.37+d*.5,466.25+2.5*i,93.5,d,1.81,h,i===14?'brass':'woodLight',.265);
  }

  // The suite keeps its asymmetric headboard. Two bronze spacers separate
  // three travertine panels, with a cut disc on the last panel.
  for(const [z,w,m] of [[474,37,'marble'],[504,21,chalk],[532,33,sand]]){
    box('Stone picture shadow',1088.44,z,88.21,.99,w-2,29.61,basalt,.25);
    box('Pietra leaf',1087.37,z,88.21,1.19,w,31,m,.33);
  }
  rod('Sun in relief',[1086.93,531.7,91.04],[1086.13,531.7,91.04],8.75,chalk);
  for(let i=0;i<14;i++){
    const h=84.26+2.34*sin(i*.43);
    box('Carved fold',1086.42,458.64+2.35*i,h,.96,1.67,2*(h-75.1),'marble',.31);
  }
  rod('Burnished bar',[1085.72,463.1,82.21],[1085.72,545.39,82.21],.34,'brass');
  for(const z of [465,543])rod('Bar socket',[1087.55,z,82.21],[1085.55,z,82.21],.72,'brass');

  // A slim tray and a matched set of drawing instruments on the writing desk.
  box('Drawing tray',375.6,48.1,37.85,15.41,6.43,.7,'woodDark',.28);
  box('Suede liner',375.6,48.1,38.21,14.81,5.8,.12,'taupe',.055);
  for(const j of [-1,0,1]){
    const z=48.2+j*1.23;
    rod('Pen shaft',[370.6,z,38.64],[378.4,z,38.64],.35,j?'oxide':'brass');
    rod('Barrel cap',[378.4,z,38.64],[380.22,z,38.64],.394,'brass');
    rod('Spring clip',[378.2,z,39.02],[379.91,z,39.02],.084,'chrome');
    rod('Nib',[369.81,z,38.64],[370.6,z,38.64],.13,'steel');
  }
  // Blind tuft seams stitched into the inset writing-room backrest.
  for(const i of [-2,-1,0,1,2]){
    box('Folded panel seam',268.75,116.9+12*i,39.49,.115,.216,19.79,'seam',.05);
    for(const h of [34.44,44.28]){
      ball('Covered button',268.79,116.9+12*i,h,.53,1.03,1.03,'taupe');
    }
  }
}
