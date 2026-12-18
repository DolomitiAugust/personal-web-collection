// Cast bronze, plum blossom relief and broken-key borders for the Song home.
export function craft({box,cyl,rod,ball,ring}){
  const {cos,sin,PI}=Math, signs=[-1,1];
  // Removable silk roundel facing the west room. The rear disc sits against
  // the measured corridor wall, clear of the two inward-opening doors.
  const x=371,z=23.5+3.824*48.775,y=72;
  for(const [r,back,front,m] of [[23,0,1.1,'woodDark'],[22.14,1.08,1.3,'bronze'],
    [21.64,1.26,1.39,'teal'],[19.1,1.37,1.52,'silk']]){
    rod('Silk roundel',[x,z+back,y],[x,z+front,y],r,m);
  }
  rod('Setting sun',[x+8,z+1.49,y+7],[x+8,z+1.57,y+7],4.05,'ochre');
  const relief=(u,v,d=1.68)=>[x+u,z+d,y+v];
  for(const branch of [
    [[-14,-12],[-7,-7],[-8,-3],[-1,1],[1,5],[-1,13]],
    [[-8,-3],[-12,1],[-13,8]],
    [[-7,-7],[1,-5],[6,0],[15,-1]],
    [[-1,1],[-6,6],[-6,12],[-4,16]],
    [[6,0],[9,-4],[14,-6]]
  ]){
    for(let j=1;j<branch.length;j++){
      rod('Winter plum branch',relief(...branch[j-1]),relief(...branch[j]),.69-.47*j/(branch.length-1),'woodDark');
    }
  }
  for(const [u,v,phase] of [[-9,-4,.8],[-4.4,4.8,1.6],[-.5,10,.6],[-13,6,1.25],[5.3,-.7,2],[12.3,-.6,1.55],[.8,-5.2,.4]]){
    for(let j=0;j<5;j++){
      const a=phase+j*2*PI/5;
      ball('Lacquer blossom',...relief(u+.97*cos(a),v+.97*sin(a),1.84),1.52,.64,1.61,phase>1?'clay':'#a44b3a');
    }
    ball('Gold pollen',...relief(u,v,2.11),.96,.51,.96,'brass');
  }
  for(const [u,v] of [[-1,13],[-4,16],[-13,8],[15,-1],[14,-6],[9,-4],[-12,1],[1,5]]){
    ball('Closed bud',...relief(u,v,1.77),1.04,.75,1.48,'clay');
  }

  // A small pierced bronze censer on the unused corner beside the Go bowl.
  // The flared foot and three feet meet a lacquer rest on the tabletop.
  const a=341,b=377.2;
  cyl('Lacquer rest',a,b,21.36,4.08,.4,'lacquer');
  ring('Gilt edge',a,b,21.58,3.91,.098,'brass');
  for(let i=0;i<3;i++){
    const u=a+1.78*cos(i*2*PI/3),v=b+1.78*sin(i*2*PI/3);
    cyl('Tripod foot',u,v,22.02,.44,.96,'bronze',.69);
  }
  cyl('Incense foot',a,b,22.57,2.22,.56,'bronze',2.83);
  ball('Censer belly',a,b,23.65,6.44,6.44,2.61,'bronze');
  ring('Body line',a,b,23.58,3.18,.105,'brass');
  cyl('Lid rebate',a,b,24.63,2.66,.46,'woodDark');
  ring('Incense lid bead',a,b,24.86,2.75,.23,'brass');
  ball('Openwork dome',a,b,24.82,5.57,5.57,2.01,'bronze');
  for(let i=0;i<12;i++){
    const t=i*PI/6;
    ball('Lid perforation',a+1.83*cos(t),b+1.83*sin(t),25.55,.88,.46,.23,'sumi',t);
  }
  cyl('Lotus finial seat',a,b,25.9,.71,.52,'brass',.43);
  ball('Jade finial',a,b,26.54,1.32,1.32,1.37,'celadon');
  for(const s of signs){
    const p=(u,h)=>[a+s*u,b,h];
    rod('Ear bracket',p(2.64,23.07),p(4.24,23.92),.23,'brass');
    rod('Lift ear',p(4.22,23.81),p(4.22,25.1),.23,'brass');
    rod('Return',p(4.22,25.03),p(3.27,25.03),.23,'brass');
  }
  // Pair the corner keys on the rug with the stringing of the board table.
  function fret(cx,cz,w,d,edge,h,material){
    for(const s of signs)for(const k of signs){
      const u=cx+s*(w*.5-edge),v=cz+k*(d*.5-edge);
      for(const [i,j,length,depth] of [[5,0,10,.64],[0,5,.64,10],[7,4,.62,8],
        [4,7,8,.62],[5.4,3.3,3.64,.65],[3.7,5.3,.65,4.45]]){
        box('Broken key border',u-s*i,v-k*j,h,length,depth,.083,material);
      }
    }
  }
  fret(353,360,132,149,4.44,.56,'darkRug');

  // Six lotus-rimmed rice bowls, a small dish of tea and two dishes of
  // pressed osmanthus cakes on the recessed stone centre.
  for(let i=0;i<6;i++){
    const angle=i*PI/3,dx=cos(angle),dz=sin(angle);
    const px=551+23.1*dx,pz=407+23.1*dz;
    ring('Celadon rim',px,pz,41.04,4.02,.113,'teal');
    ring('Rice bowl foot',px,pz,37.69,1.9,.117,'celadon');
    cyl('Amber tea',px+5.44*dz-4.74*dx,pz-5.44*dx-4.74*dz,38.24,1.58,.084,'broth');
    for(const offset of [6.6,7.32]){
      const p=v=>[px-offset*dz-v*dx,pz+offset*dx-v*dz,37.1+(v+5)*.1];
      rod('Lacquer end cap',p(-4.72),p(-3.91),.181,'brass');
    }
  }
  for(const k of signs){
    const u=551+k*8;
    cyl('Snack dish',u,407,37.44,3.47,.77,'celadon',4.05);
    ring('Turned lip',u,407,37.86,4.01,.18,'celadonRim');
    for(let i=0;i<3;i++){
      const x=u+1.81*cos(2*PI*i/3),z=407+1.81*sin(2*PI*i/3);
      box('Osmanthus cake',x,z,38.51,2.3,2.26,1.42,k===1?'oat':'cream',.37,.36+i*.67);
      for(const s of signs)ball('Petal',x+.33*s,z+.26*s,39.22,.49,.21,.1,'ochre',.58);
    }
  }

  // A low flatwoven carpet frames the long tea desk and its four chairs.
  // Only a few millimetres thick, it clears the high thresholds and desk shoes.
  const width=166,depth=132;
  box('Tea room flatweave',748,588,.066,width,depth,.132,'rug',.054);
  for(const s of signs)for(const offset of [1.3,3.3]){
    const thick=offset<2?.92:.38;
    box('Ink border',748+s*(width*.5-offset),588,.157,thick,depth-2*offset,.085,'teal');
    box('Ink border',748,588+s*(depth*.5-offset),.157,width-2*offset,thick,.085,'teal');
  }
  fret(748,588,width,depth,5,.16,'teal');
  for(const s of signs)for(const k of signs){
    const u=748+s*61,v=588+k*57;
    box('Silk lozenge',u,v,.16,3.52,3.52,.081,'darkRug',0,PI/4);
    box('Geometric inlay',u,v,.211,1.91,1.91,.052,'oat',0,PI/4);
  }
  // Twin brass collars, inlaid studs and recessed end beading on the
  // existing waisted table. The two aprons end at the trestles.
  for(const k of signs){
    const z=588+k*19.35;
    box('Apron beading',748,z+k*.66,33.76,97,.18,.32,'woodTop',.066);
    for(const s of signs){
      const u=748+s*50.5;
      box('Trestle collar',u,z,6.28,2.73,2.64,.66,'bronze',.15);
      box('Trestle collar',u,z,31.03,2.73,2.64,.53,'brass',.12);
      ball('Bronze peg',u,z+k*1.23,33.68,.92,.37,.92,'brass');
    }
  }

  // A dark foot runner projects just beyond the bed. The staggered side
  // strips repeat the cabinet silk and leave the suite door swing clear.
  box('Suite bedside weave',977,519,.104,45,137,.208,'darkRug',.099);
  for(const s of signs){
    for(const offset of [1.78,3.33]){
      box('Silk runner binding',977+s*(22.5-offset),519,.23,.44,137-offset*2,.076,'oat');
      box('Silk runner binding',977,519+s*(68.5-offset),.23,45-offset*2,.42,.076,'oat');
    }
  }
  fret(977,519,45,137,4.9,.228,'silk');
  // A slim set of bound poetry books sits on each open lower nightstand shelf.
  for(const s of signs){
    const z=519+s*62;
    for(let i=0;i<3;i++){
      const x=1059+sin(i),h=8.75+1.3*i,t=.05*(i-1);
      box('Stitched poems',x,z,h,10.8,14.4,1.29,i%2?'teal':'woodDark',.11,t);
      box('Paper signatures',x-.2,z,h,10.81,13.99,.91,'paper',.07,t);
    }
  }
  // The dressing mirror has a separate lacquer comb at its side.
  box('Comb spine',1066,126,37.47,1.86,11,.93,'woodDark',.37);
  for(let j=0;j<14;j++)
    box('Sandalwood tooth',1063.88,121.19+j*.739,37.31,3.11,.38,.53,'wood',.17);
}
