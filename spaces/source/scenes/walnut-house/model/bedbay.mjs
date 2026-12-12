// The east wall ends at the return of the structural pier, just beyond the south bedside table.
export function bayWall({THREE:T,P,mat,group},{local}) {
  const {PI,cos,sin}=Math;
  const face=1088.856, f=local(face,521.1,PI/2);
  const left=-105.57,right=65.03,mid=(left+right)/2;
  f.b('Walnut reveal backing',mid,.51,33.13,right-left,.99,59.55,'woodDark');
  f.b('Recessed walnut toe',mid,.94,1.72,right-left,.63,3.36,'woodDark',.05);
  const joints=[left,-85.1,-64.6,-43.4,-21.7,0,21.7,43.4,right];
  for(let i=1;i<joints.length;i++){
    const a=joints[i-1],b=joints[i];
    const panel=f.b('Matched walnut veneer',(a+b)/2,1.26,33.13,b-a-.17,.59,59.06,'woodPanel',.08);
    // Consecutive leaves are opened like a book, with a continuous vertical grain.
    const g=panel.geometry=panel.geometry.clone(),{position:p,uv}=g.attributes;
    for(let k=0;k<p.count;k++){
      const x=(p.getX(k)*P+(b-a)*.5)/79;
      uv.setXY(k,.08+p.getY(k)*P/79,(i%2?x:.27-x)+Math.floor((i-1)/2)*.27);
    }
  }
  f.b('Shadow line below cap',mid,1.18,62.81,right-left,.49,.32,'woodDark');
  f.b('Eased walnut capping',mid,1.12,63.47,right-left,2.21,1.01,'woodTop',.16);

  // A low pair of padded backrests follows one continuous shallow crown.
  // Each section rolls back to the wall at its edges. Keep the bottom clear of the mattress.
  const textile=mat('oat').clone();
  textile.color.set(0xc8bba6);
  textile.name='oat';
  textile.roughness=.93;
  for(const side of [-1,1]){
    const shape=new T.Shape();
    const w=22.05,h=12.35,round=2.85;
    shape.moveTo(-w+round,-h);
    shape.lineTo(w-round,-h);
    shape.quadraticCurveTo(w,-h,w,-h+round);
    shape.lineTo(w,h-round);
    shape.quadraticCurveTo(w,h,w-round,h);
    shape.lineTo(-w+round,h);
    shape.quadraticCurveTo(-w,h,-w,h-round);
    shape.lineTo(-w,-h+round);
    shape.quadraticCurveTo(-w,-h,-w+round,-h);
    const g=new T.ExtrudeGeometry(shape,{depth:1.59,bevelSegments:5,steps:1,
      bevelSize:.94,bevelThickness:.96,curveSegments:7});
    const u=side*23.07;
    // Ease the headboard down at its outer shoulders, with a slight rake for sitting up.
    const crown=(x,y)=>y-1.78*((x+u)/46)**2*((y+13.3)/26.6);
    const front=(y,z)=>z-.014*y;
    const {position:p,uv}=g.attributes;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      uv.setXY(i,(x+u+z*.45)/32,(y+z*.45)/32);
      p.setXYZ(i,x/P,crown(x,y)/P,front(y,z)/P);
    }
    g.clearGroups();g.computeVertexNormals();
    f.m('Crowned upholstered backrest',g,textile,u,2.69,39.92);
    const outline=shape.getSpacedPoints(128).slice(0,-1).map(({x,y})=>
      new T.Vector3(x/P,crown(x,y)/P,front(y,2.54)/P));
    const seam=new T.CatmullRomCurve3(outline,true);
    f.m('Linen piped border',new T.TubeGeometry(seam,192,.091/P,6,true),'fabric',u,2.69,39.92);
  }

  const bronze=mat('brass').clone();
  bronze.color.set(0x96734e);
  bronze.roughness=.43;
  bronze.name='Aged brass';
  for(const side of [-1,1]){
    const u=53.25*side,h=36.63;
    f.b('Bronze bedside plate',u,1.73,h,7.35,.39,4.18,bronze,.13);
    f.b('Dimming control inset',u,1.97,h,6.96,.13,3.79,'oxide',.061);
    const dial=u-1.7*side;
    f.r('Dimmer knurled rim',dial,2.01,h,dial,2.71,h,1.28,bronze);
    f.r('Rotary dimmer',dial,2.69,h,dial,2.79,h,1.14,'ink');
    f.r('Indicator inlay',dial-.25,2.81,h+.65,dial-.39,2.81,h+1.02,.056,'cream');
    for(const offset of [.59,2.12]){
      const key=u+side*offset;
      f.b('Split lighting rocker',key,2.15,h,1.41,.32,3.03,'aluminium',.085).rotateX(-.061);
      f.b('Switch locator',key,2.37,h-1.01,.48,.04,.083,'brass');
    }
  }

  // Hide the pendants and the high relief with the upper walls in the cutaway view.
  group('HighLights');
  const lampV=face-1073.8;
  const opal=mat('enamel').clone();
  opal.name='Milk glass';
  opal.color.set(0xffebca);
  opal.emissive.set(0xffce88);
  opal.emissiveIntensity=.37;
  opal.roughness=.36;
  const shade=new T.LatheGeometry([[0,52.5],[3.19,52.5],[3.58,52.57],[3.83,52.87],[3.92,53.66],
    [3.93,54.33],[3.9,63.72],[3.76,64.38],[3.45,64.76],[3.14,64.84],[0,64.84]]
    .map(([r,y])=>new T.Vector2(r/P,y/P)),160);
  const rib=shade.attributes.position;
  for(let j=0;j<rib.count;j++){
    const x=rib.getX(j),z=rib.getZ(j),a=Math.atan2(x,z);
    const relief=Math.max(0,Math.min(1,(Math.hypot(x,z)*P-3.2)/.71))*.091*cos(40*a)/P;
    rib.setX(j,x+relief*sin(a));
    rib.setZ(j,z+relief*cos(a));
  }
  shade.computeVertexNormals();
  for(const u of [-53.25,53.25]){
    const spun=(name,finish,profile)=>{
      const g=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r/P,h/P)),32);
      f.m(name,g,finish,u,lampV,0);
    };
    const top=2.8*P;
    f.c('Ceiling rose',u,lampV,top-.65,2.38,1.3,'ink',2.47);
    f.c('Canopy collar',u,lampV,top-1.68,.53,.78,bronze);
    f.r('Braided suspension',u,lampV,70.35,u,lampV,top-2,.149,'ink');
    spun('Brushed brass stem',bronze,[[0,65.23],[.75,65.23],[.72,66.04],[.46,66.47],
      [.46,70.68],[.4,70.81],[0,70.81]]);
    spun('Walnut pendant crown','wood',[[0,64.76],[3.58,64.76],[3.72,64.94],[3.67,65.31],
      [3.52,65.45],[1.26,65.99],[.58,66.03],[0,66.03]]);
    f.m('Reeded opal lantern',shade,opal,u,lampV,0);
    spun('Bronze shade lip',bronze,[[3.42,52.55],[3.52,52.5],[3.76,52.64],
      [3.86,52.86],[3.84,53.03],[3.75,53.05]]);
  }

  // A low, wide plaster relief. Independent shallow layers cast the lines between the hills.
  const cy=87.2;
  f.b('Relief shadow mount',0,.42,cy,69.8,.8,20.7,'woodDark',.12);
  f.b('Unbleached ground',0,1.26,cy,73.6,1.01,23.7,'cream',.13);
  for(const s of [-1,1]){
    f.b('Walnut float frame',0,1.34,cy+s*12.17,74.86,1.87,.53,'woodTop',.085);
    f.b('Walnut frame end',s*37.16,1.34,cy,.53,1.87,23.8,'woodPanel',.085);
  }
  function pigment(hex){
    return new T.MeshStandardMaterial({name:'Toned plaster',color:hex,roughness:.91});
  }
  f.r('Chalk sun',15.87,1.76,cy+4.87,15.87,1.88,cy+4.87,3.56,pigment(0xd5b78d));
  function ridge(name,start,segments,depth,tone){
    const path=new T.Shape();
    path.moveTo(-36.71,-11.73);
    path.lineTo(-36.71,start);
    for(const segment of segments)path.bezierCurveTo(...segment);
    path.lineTo(36.71,-11.73);
    path.closePath();
    const g=new T.ExtrudeGeometry(path,{depth:.145,bevelThickness:.043,
      bevelSize:.04,bevelSegments:1,curveSegments:10});
    g.scale(1/P,1/P,1/P);
    g.clearGroups();
    f.m(name,g,pigment(tone),0,depth,cy);
  }
  ridge('Distant ridge',1.52,[
    [-32,1.81,-28,4.74,-25,4.53],[-20,4.29,-20,7.36,-15,6.48],
    [-9,5.46,-7,3.66,-3,3.03],[4,1.92,4,.52,13,1.11],
    [25,1.91,27,3.54,36.71,3.78]
  ],1.9,0xd5d2c4);
  ridge('Mist over the valley',-1.03,[
    [-28,-1.4,-23,1.21,-17,1.04],[-12,.94,-7,-1.31,2,-1.37],
    [14,-1.44,20,3.4,25,3.61],[29,3.78,31,5.16,36.71,5.04]
  ],2.055,0xb5bbb0);
  ridge('Limestone shelf',-2.41,[
    [-25,-.88,-18,-4.73,-7,-4.49],[6,-4.21,10,-1.4,21,-1.96],
    [29,-2.36,30,-.82,36.71,-.43]
  ],2.21,0xddd2bd);
  ridge('Shoreline',-3.92,[
    [-31,-3.26,-25,-2.44,-20,-2.79],[-9,-3.58,-7,-7.83,7,-7.29],
    [22,-6.71,26,-4.73,36.71,-5.43]
  ],2.365,0x959f92);
  group('Bedroom05');
}
