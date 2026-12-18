// Paper, ink and small utensils. Dimensions use the same drawing units as sleep.mjs.
export function personalDetails(api,{local}){
  const {THREE:T,P,box,cyl,rod,mesh,group}=api;
  const {PI,sin,cos}=Math;

  // A miniature woodcut built up in shallow colour planes. A second impression
  // hangs on the guest wall, with a wider crop and a dark cedar surround.
  function print(x,z,h,w,d,a,tilt,framed){
    const f=local(x,z,a), face=(u,v,y)=>f.p(u,v*cos(tilt)+y*sin(tilt),y*cos(tilt)-v*sin(tilt)+h);
    const board=(n,u,v,y,width,depth,height,key)=>{
      box(n,...face(u,v,y),width,depth,height,key,0,a).rotateX(tilt);
    };
    board('Woodblock mount',0,0,0,w,.68,d,'woodDark');
    board('Paper margin',0,.36,0,w-.62,.1,d-.62,'paper');
    if(framed){
      for(const s of [-1,1]){
        board('Mitred frame',0,.45,s*(d-.54)/2,w,.6,.54,'sumi');
        board('Mitred frame',s*(w-.54)/2,.45,0,.54,.6,d-1.08,'sumi');
      }
    }
    const iw=w*.82,ih=d*.79;
    const disc=new T.CircleGeometry(ih*.124/P,48);
    mesh('Clay moon',disc,'clay',...face(iw*.204,.453,ih*.186),a).rotateX(tilt);
    function ridge(level,key,phase){
      const shape=new T.Shape();
      shape.moveTo(-iw*.5/P,-ih*.5/P);
      for(let i=0;i<=48;i++){
        const t=i/48;
        const y=ih*(.087*cos(7*t+phase)+.051*sin(19*t+phase)+.015*cos(91*t+phase)+.005*sin(129*t)-level);
        shape.lineTo((t-.5)*iw/P,y/P);
      }
      shape.lineTo(iw*.5/P,-ih*.5/P);shape.closePath();
      mesh('Hills in mist',new T.ShapeGeometry(shape),key,...face(0,.49+level*.31,0),a).rotateX(tilt);
    }
    ridge(.012,'oat',3.8);ridge(.154,'sage',.9);ridge(.281,'pine',-2);
    board('Seal',-iw*.398,.634,-ih*.354,ih*.072,.03,ih*.072,'clay');
  }
  function openBook(x,z,h,a,cover){
    const f=local(x,z,a);
    f.b('Linen binding',0,0,h+.12,19.35,13.56,.24,cover,0);
    for(const s of [-1,1]){
      f.b('Deckle edge',s*4.72,0,h+.51,9.32,13.16,.56,'cream',0);
      // Uncurl each page from the central thread and taper at its outer edge.
      const verts=[],uv=[],indices=[];
      const arch=t=>.78+.58*sin(PI*Math.pow(t,.67));
      for(let j=0;j<=16;j++){
        const t=j/16;
        for(const k of [-1,1]){
          verts.push(s*9.39*t/P,arch(t)/P,6.56*k/P);uv.push(t,(k+1)/2);
        }
        const i=j*2;
        if(j)indices.push(...(s<0?[i-2,i,i-1,i-1,i,i+1]:[i-2,i-1,i,i-1,i+1,i]));
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
      mesh('Curled page',g,'paper',x,z,h,a);
      for(let j=0;j<9;j++){
        const t=.14+.082*j,d=(j===8?4.8:9)+sin(j*5+s)*.9;
        const y=h+arch(t)+.043;
        f.b('Vertical type',s*t*9.39,d*.5-4.92,y,.13,d,.047,'gray',0);
      }
    }
    f.b('Silk bookmark',1.42,4.28,h+1.33,.53,8.55,.07,'clay',0);
  }
  group('Bedroom01');
  print(115.23,357,56,47,33,-PI/2,0,true);
  // Pair of woven guest slippers on a wood tray beside the futon.
  const tray=local(197,387,.11);
  tray.b('Slipper tray',0,0,1.43,16.6,17,.42,'woodPanel',.16);
  for(const s of [-1,1]){
    tray.b('Rush slipper sole',s*3.78,0,2.04,5.4,12.67,.88,'tatami',.4,s*.045);
    const upper=new T.CylinderGeometry(2.56/P,2.76/P,5.57/P,16,1,true,-PI/2,PI);
    mesh('Slipper vamp',upper,'olive',...tray.p(s*3.69,-2.68,2.24),tray.a+s*.045).rotateX(-PI/2);
    const toe=new T.CircleGeometry(2.56/P,16,0,PI);
    mesh('Slipper toe',toe,'olive',...tray.p(s*3.55,-5.43,2.24),tray.a+s*.045).rotateY(PI);
  }
  group('Bedroom02');
  const easel=local(117.25,48);
  for(const s of [-1,1]){
    easel.r('Easel upright',s*6,3,36.3,s*4,-2,67,.57,'wood');
    easel.r('Folding leg',s*6,-6.6,36.35,s*4,-.3,57,.49,'woodPanel');
  }
  easel.b('Easel stop',0,3.22,39.83,17.4,2.72,1.07,'woodTop');
  print(117.25,49.62,52.45,17.28,24.36,0,-.17,false);
  // The dry trailing end opens into individual brush fibres rather than dots.
  for(let i=0;i<5;i++){
    const verts=[],uv=[],idx=[];
    for(let j=0;j<=73;j++){
      const v=j/73,t=.81+v*5.92;
      const width=(1.08+.24*cos(2*t)+.11*sin(7*t))*Math.pow(1-v,.62);
      const radius=6.22+.21*sin(3*t)+.09*cos(5*t)+(i-2)*(.09+.16*v);
      for(const s of [-1,1]){
        const r=radius+s*width*(i===2?1:.18)+.03*cos(13*t+s+i);
        verts.push(r*cos(t)/P,0,r*sin(t)/P);uv.push(v,.5+s*.5);
      }
      const k=j*2;
      if(j)idx.push(k-2,k,k-1,k,k+1,k-1);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    mesh('Dry ink stroke',g,i%2?'ink':'sumi',143,52,36.616+.007*i);
  }
  // A loaded writing brush rests across a notched support.
  box('Porcelain brush rest',163.5,51,37,4.3,1.94,1.56,'celadon',.52);
  rod('Brush shank',[163,62,37.03],[163.82,45,38.83],.38,'cedar');
  rod('Ferrule',[163.73,46.8,38.64],[163.82,45,38.83],.46,'sumi');
  cyl('Ink tip',163.88,43.53,38.96,.49,3.04,'ink',.045).rotateX(-1.46);
  group('Bedroom03');
  openBook(315,74,36.2,.08,'olive');
  const desk=local(289,62.3);
  for(let j=0;j<6;j++){
    const height=11.4+1.48*sin(2*j);
    desk.b('Stitched folio',j*1.78,0,36.22+height*.5,1.65,5.57,height,['sage','fabric','pine'][j%3],0);
    desk.b('Title label',j*1.78,2.82,42.8,.83,.11,4.07,'paper',0);
  }
  for(const x of [-1.23,10.17])desk.b('Bookend',x,0,41.06,.59,5.62,9.69,'woodDark',0);
  cyl('Ink bottle',332,66,38.03,1.92,3.66,'sumi');
  cyl('Cork stopper',332,66,40.25,1.22,.8,'wood');
  group('Bedroom04');
  const comb=local(928.5,54,.13);
  comb.b('Comb tray',0,0,36.51,16,8,.62,'woodDark',.23);
  comb.b('Lacquer inset',0,0,36.86,14.66,6.66,.1,'clay',0);
  comb.b('Boxwood comb spine',0,-1.5,37.17,11,1.6,.61,'woodTop',.26);
  for(let i=0;i<20;i++)
    comb.b('Tapered comb tooth',-5+i*.53,.56,37.12,.29,2.62,.35,'woodTop',0);
  group('Bedroom05');
  openBook(985,664,1.24,3.37,'sumi');
  cyl('Green tea',1020,650,16.53,2.68,.09,'olive');
  // Small tuft at the centre of the seated cushion.
  for(const a of [.79,-.79])box('Cushion tuft',985,640,6.89,1.3,.19,.1,'cushion',0,a);
}
