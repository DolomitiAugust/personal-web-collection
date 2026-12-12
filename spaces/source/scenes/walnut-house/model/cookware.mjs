// Drawn in the same cabinet-local coordinates as the worktops.
export function cookware(api,main,sink,shelf) {
  const {THREE:T,P}=api, {sin,cos,PI}=Math;
  function turn(f,name,u,v,y,profile,finish){
    const points=profile.map(([r,h])=>new T.Vector2(r/P,h/P));
    return f.m(name,new T.LatheGeometry(points,52),finish,u,v,y);
  }
  function rim(f,name,u,v,h,r,gauge,m){
    const g=new T.TorusGeometry(r/P,gauge/P,8,52);
    g.rotateX(PI/2);
    f.m(name,g,m,u,v,h);
  }
  function sweep(f,name,u,v,h,path,r,m){
    const line=new T.CatmullRomCurve3(path.map(([x,z,y])=>new T.Vector3(x/P,y/P,z/P)));
    f.m(name,new T.TubeGeometry(line,32,r/P,10,false),m,u,v,h);
  }

  const x=-8,z=5.25,y=44.18;
  turn(main,'EnameledDutchOven',x,z,y,[[0,.04],[4.19,.04],[4.74,.17],[5.08,.55],[5.29,1.05],[5.52,5.9],[5.63,6.08],[5.59,6.21],[5.26,6.21],[5.11,1.23],[4.89,.81],[4.45,.61],[0,.61]],'pine');
  rim(main,'MachinedRim',x,z,y+6.21,5.45,.117,'steel');
  for(const s of [-1,1]){
    sweep(main,'CastGrip',x,z,y,[[5.06*s,-1.92,5.1],[6.28*s,-2,5.34],[7.33*s,-1.58,5.46],[7.55*s,0,5.52],[7.33*s,1.58,5.46],[6.28*s,2,5.34],[5.06*s,1.92,5.1]],.41,'pine');
  }
  turn(main,'CastLid',x,z,y,[[0,6],[5.28,6],[5.66,6.31],[5.68,6.51],[5.57,6.72],[5.06,6.83],[4.21,7.04],[2.66,7.32],[1.15,7.43],[0,7.46]],'pine');
  for(const [r,h] of [[4.71,6.93],[4.03,7.09],[3.33,7.21]])rim(main,'LidTurning',x,z,y+h,r,.066,'pine');
  turn(main,'BrassKnob',x,z,y,[[0,7.42],[.99,7.42],[1.03,7.56],[.65,7.64],[.53,7.98],[.7,8.28],[1.17,8.5],[1.2,8.73],[1.11,8.89],[0,8.97]],'brass');

  turn(main,'SautePan',6,-5.5,y,[[0,.03],[4.17,.03],[4.41,.16],[4.79,.54],[5.5,1.88],[5.86,2.27],[5.8,2.45],[5.6,2.41],[5.22,2.02],[4.51,.71],[4.07,.39],[0,.39]],'oxide');
  rim(main,'PanLip',6,-5.5,y+2.38,5.76,.094,'steel');
  const pan=(n,d,c,h,e,b,k,r,m)=>main.r(n,6+.36*d-.933*c,-5.5+.933*d+.36*c,y+h,6+.36*e-.933*b,-5.5+.933*e+.36*b,y+k,r,m);
  for(const side of [-1,1]){
    pan('ForkedHandle',5.17,.75*side,1.51,7.18,.14*side,2.79,.235,'steel');
    pan('Rivet',4.89,.75*side,1.51,5.43,.75*side,1.51,.276,'chrome');
  }
  pan('Ferrule',7,0,2.69,8.05,0,3.17,.48,'aluminium');
  pan('PanGrip',8,0,3.16,15.98,0,4.62,.56,'wood');
  pan('HandleCap',15.89,0,4.6,16.13,0,4.66,.565,'aluminium');

  turn(main,'UtensilJar',-21.6,-6,43.77,[[0,0],[2.29,0],[2.56,.28],[2.73,6.89],[2.67,7.17],[2.44,7.17],[2.26,.46],[0,.46]],'enamel');
  rim(main,'JarBlueLine',-21.6,-6,50.34,2.72,.07,'pine');
  main.r('WoodenSpoonStem',-21.6,-7,44.4,-19.39,-7.53,56.8,.29,'woodLight');
  main.e('BeechSpoon',-19.1,-7.6,58.3,2.55,.65,4.19,'woodLight');
  main.r('TurnerStem',-22.2,-5.1,44.22,-24.7,-4.78,56.38,.35,'wood');
  main.b('TurnerBlade',-25.08,-4.78,58.16,3.04,.48,4.41,'wood',.21).rotateZ(.195);
  main.r('SkimmerHandle',-21.62,-5.74,44.35,-20.55,-3.21,55.72,.20,'steel');
  // Concentric wire basket with radial ribs, in a nearly upright plane.
  for(const radius of [.52,.97,1.42,1.85,2.25]){
    main.m('SkimmerBasket',new T.TorusGeometry(radius/P,.065/P,6,30),'chrome',-20.55,-3.21+.16*radius,57.70);
  }
  for(let i=0;i<8;i++){
    main.r('BasketSpoke',-20.55,-3.21,57.7,-20.55+2.25*sin(i*PI/4),-2.85,57.7+2.25*cos(i*PI/4),.065,'chrome');
  }

  function bowl(v,h,finish){
    turn(sink,'StonewareBowl',-16,v,h,[[0,.04],[1.77,.04],[1.77,0],[2,0],[2.04,.27],[2.92,1.1],[3.44,1.96],[3.84,3.11],[3.94,3.55],[3.86,3.64],[3.7,3.61],[3.58,3.14],[3.28,2.21],[2.81,1.38],[2.09,.73],[1.63,.58],[0,.55]],'enamel');
    rim(sink,'HandPaintedRim',-16,v,h+3.56,3.87,.087,finish);
    rim(sink,'LowerStripe',-16,v,h+3.18,3.85,.047,finish);
  }
  bowl(-4.56,43.77,'pine');
  bowl(-4.56,45.09,'pine');
  bowl(5.12,43.77,'olive');
  // Leaf blades fold across a raised central vein, with a little curl at the tip.
  for(let j=0;j<13;j++){
    const theta=j*2.39996, a=cos(theta),b=sin(theta),reach=2.86+1.26*sin(3.09*j+.8);
    const pos=[],indices=[],uv=[];
    for(let i=0;i<=10;i++){
      const t=i/10, span=(.037+Math.sin(t*PI)**.76)*(1+.16*sin(j+19*t));
      for(let k=0;k<5;k++){
        const s=k*.5-1, radius=.12+reach*t**1.54, offset=s*span;
        const h=1+t*(4.6+1.58*sin(1.54*j))+.82*sin(PI*t)+.41*span*s*s+.24*s*sin(j+10*t);
        pos.push((radius*a-offset*b)/P,h/P,(radius*b+offset*a)/P);
        uv.push(t,k/4);
        if(i&&k){const p=i*5+k;indices.push(p-6,p-1,p,p-6,p,p-5);}
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
    const leaf=sink.m('RinsedBasil',g,['leaf','green','sage','olive'][j%4],-16,5.12,43.77);
    leaf.material=leaf.material.clone();leaf.material.side=T.DoubleSide;
  }

  for(const [u,base,r,h,finish] of [[-16,89.9,2.23,7.6,'enamel'],[15.23,89.9,2.04,5.5,'pine'],[15.34,69.9,2.31,9.63,'cream']]){
    shelf.c('TeaTin',u,1.65,base+h/2,r,h,finish);
    shelf.c('TinCap',u,1.65,base+h+.29,r+.07,.58,'wood');
    rim(shelf,'CapBead',u,1.65,base+h-.14,r,.074,'brass');
    shelf.b('TinLabel',u,1.65+r,base+h*.53,1.64,.08,2.02,'linen',.03);
    shelf.b('InkSeal',u,1.72+r,base+h*.58,.68,.04,.68,'pine');
  }
}
