// A four-door refrigerator. Local +u is south on the plan and +v faces the kitchen.
export function fridge(api){
  const {THREE:T,group,box,rod,cyl,mesh,P}=api;
  group('Kitchen');
  const p=(u,v,h)=>[606-v,533+u,h];
  const b=(n,u,v,h,w,d,t,m,r=0,roll=0)=>{
    const part=box(n,...p(u,v,h),w,d,t,m,r,Math.PI/2);
    if(roll)part.rotateZ(roll);
    return part;
  };
  const stroke=(n,v,u,h,x,y,r,m)=>rod(n,p(u,v,h),p(x,v,y),r,m);
  const dot=(n,u,v,h,r,t,m)=>rod(n,p(u,v-t/2,h),p(u,v+t/2,h),r,m);
  const ring=(n,u,v,h,r,t,m)=>mesh(n,new T.TorusGeometry(r/P,t/P,6,32),m,...p(u,v,h),Math.PI/2);
  const brushed=new T.MeshStandardMaterial({name:'Champagne satin',color:0xc2baaa,metalness:.45,roughness:.39});
  const edge=new T.MeshStandardMaterial({name:'Satin nickel',color:0x99978f,metalness:.65,roughness:.33});
  const side=new T.MeshStandardMaterial({name:'Warm grey side',color:0xaba79d,metalness:.27,roughness:.5});
  // Tucked-in base and ventilation grille.
  for(const u of [-16.55,16.55])for(const v of [-12,10.86]){
    cyl('Levelling screw',...p(u,v,.97),.68,1.36,'steel');
    cyl('Neoprene pad',...p(u,v,.26),1.06,.52,'black');
  }
  b('Refrigerator footwell',0,-.48,1.96,37.8,26.9,2.67,'oxide',.34);
  b('Toe grille inset',0,13.03,2.08,34.5,.25,1.98,'recess',.11);
  for(let j=0;j<5;j++)b('Air inlet louvre',0,13.22,1.26+j*.394,34,.23,.128,'aluminium',.045);
  for(const u of [-16.6,-8.3,0,8.3,16.6])b('Grille separator',u,13.31,2,.19,.11,1.92,'oxide',.04);
  b('Insulated fridge shell',0,-1.85,49.82,39,27.6,93.76,side,.61);
  b('Hinge shroud',0,9.94,96.77,38.2,3.87,.91,edge,.32);
  b('Door shadow gap',0,12.13,49.95,38.72,.53,93.68,'recess',.17);
  b('Closed centre mullion',0,12.63,50,.46,.91,93.2,'oxide',.19);
  for(const sign of [-1,1]){
    const u=sign*9.772;
    for(const [bottom,top,isUpper] of [[3.04,39.66,false],[40.12,96.83,true]]){
      const height=top-bottom,y=(top+bottom)/2;
      b('Magnetic door gasket',u,12.52,y,18.99,.43,height-.44,'black',.14);
      b('Insulated door liner',u,13.21,y,19.21,1.08,height,'aluminium',.19);
      const dir=isUpper?1:-1,cut=isUpper?bottom:top;
      // A recessed finger channel, with return cheeks and a thin front overhang.
      b('Pull channel rear',u,13.82,cut+dir*1.23,19.16,.24,2.33,'recess',.08);
      b('Pull channel sill',u,14.63,cut+dir*.13,19.20,2.02,.235,edge,.09);
      for(const s of [-1,1])b('Pull channel cheek',u+s*9.39,14.66,cut+dir*1.21,.39,2.02,2.41,brushed,.13);
      b(isUpper?'French door skin':'Freezer door skin',u,14.72,y+dir*1.17,19.25,2.14,height-2.34,brushed,.29);
      b('Undercut rail',u,15.52,cut+dir*2.14,18.93,.52,.79,brushed,.16);
      b('Grip reveal',u,15.43,cut+dir*1.76,18.55,.34,.13,edge,.052);
      b('Vertical door trim',sign*.247,14.24,y+dir*1.26,.163,1.84,height-2.83,edge,.072);
    }
    b('Pivot cap',sign*17.38,13.2,96.93,3.19,3.14,.53,edge,.21);
  }
  // Flush smoked-glass display with seven-segment digits and touch icons.
  b('Control bezel',-5.6,15.796,68.8,6.96,.15,16.55,edge,.068);
  b('Temperature glass',-5.6,15.891,68.8,6.66,.1,16.23,'smoke',.04);
  const glyphs={4:'bcfg',1:'bc',8:'abcdefg'};
  function digit(u,h,value){
    const parts={a:[0,.99,1,.11],b:[.53,.49,.11,.89],c:[.53,-.49,.11,.89],
      d:[0,-.99,1,.11],e:[-.53,-.49,.11,.89],f:[-.53,.49,.11,.89],g:[0,0,1,.11]};
    for(const key of glyphs[value]){
      const [x,y,w,t]=parts[key];
      b('Segment',u+x,15.964,h+y,w,.045,t,'readout',.015);
    }
  }
  digit(-5.44,73.1,4);
  digit(-6.53,68.64,1);digit(-4.99,68.64,8);
  b('Minus segment',-7.32,15.964,68.64,.87,.045,.11,'readout');
  for(const h of [73.1,68.64])ring('Degree symbol',-3.74,15.969,h+.79,.22,.054,'readout');
  b('Capacitive strip',-5.6,15.962,65.91,4.98,.04,.08,'aluminium');
  for(const a of [0,Math.PI/3,-Math.PI/3]){
    const x=.81*Math.cos(a),y=.81*Math.sin(a);
    stroke('Chill icon',15.97,-6.96-x,63.47-y,-6.96+x,63.47+y,.052,'soap');
  }
  ring('Lock shackle',-4.36,15.964,63.89,.36,.075,'soap');
  b('Child lock icon',-4.36,15.989,63.29,1.09,.07,.82,'soap',.03);
  dot('Key aperture',-4.36,16.035,63.33,.103,.04,'oxide');
  // Paper list, a round brass-trimmed magnet, and an enamel landscape pin.
  const tilt=-.122;
  b('Paper shopping list',9.43,15.845,69.48,7.2,.083,9.45,'cream',.036,tilt);
  const onPaper=(x,y)=>[9.43+x*Math.cos(tilt)-y*Math.sin(tilt),69.48+x*Math.sin(tilt)+y*Math.cos(tilt)];
  function dash(x,y,x2,y2,m,r=.044){
    stroke('Pencil mark',15.916,...onPaper(x,y),...onPaper(x2,y2),r,m);
  }
  dash(-2.56,2.4,1.08,2.4,'pine',.105);
  for(let i=0;i<4;i++){
    const y=1.27-i*1.19;
    const [u,h]=onPaper(-2.39,y);
    ring('Check circle',u,15.928,h,.28,.045,'sage');
    if(i===0||i===2)dash(-2.59,y-.16,-2.02,y+.41,'pine',.068);
    dash(-1.59,y,-.26+i*.15,y+.03,'gray');
    dash(.48,y,2.37-(i%3)*.46,y-.03,'gray');
  }
  dot('Memo magnet rim',10.73,16.079,72.96,1.19,.39,'brass');
  dot('Jade enamel insert',10.73,16.302,72.96,1,.18,'pine');
  ring('Enamel inlay',10.73,16.404,72.96,.61,.055,'soap');
  b('Souvenir magnet',12.76,15.988,80.62,4.93,.43,3.96,'woodDark',.19,.06);
  b('Mountain enamel',12.76,16.222,80.62,4.42,.11,3.4,'soap',.05,.06);
  dot('Moon inlay',13.59,16.309,81.36,.54,.08,'cream');
  for(const [u,h,t] of [[11.95,79.96,.74],[13.18,79.87,-.75],[13.87,79.69,.72]])
    b('Mountain inlay',u,16.331,h,1.91,.067,.35,'pine',.03,t);
}
