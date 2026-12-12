// Local +v is the reading direction. Units match the furniture layout.
// At (287,460,PI) the bulb centre is (287,453.5), 1.456 m above the floor.
export function floorLamp(api, x, z, a=0) {
  const {THREE:T,P,mesh,rod,mat}=api;
  const {sin,cos,PI}=Math, reach=6.5;
  const point=(u,v,h)=>[x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a),h];
  const put=(n,g,m,u,v,h)=>mesh('Reading lamp · '+n,g,m,...point(u,v,h),a);
  function spun(n,m,profile,u=0,v=0) {
    const g=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r/P,h/P)),48);
    return put(n,g,m,u,v,0);
  }
  function wire(n,m,r,path) {
    const curve=new T.CatmullRomCurve3(path.map(([u,v,h])=>new T.Vector3(u/P,h/P,v/P)));
    put(n,new T.TubeGeometry(curve,32,r/P,10),m,0,0,0);
  }
  function ring(n,m,r,t,h) {
    const g=new T.TorusGeometry(r/P,t/P,8,96);
    g.rotateX(PI/2);
    put(n,g,m,0,reach,h);
  }
  const brass=mat('brass').clone();
  brass.name='Satin bronze';
  brass.color.set('#af8d59');
  brass.roughness=.38;
  brass.metalness=.78;
  // Rolled steel foot, contrasting chamfer and a slim two-stage column.
  spun('Felt pad','ink',[[0,.015],[6.14,.015],[6.3,.09],[6.33,.24],[0,.27]]);
  spun('Weighted foot','oxide',[[0,.20],[6.75,.2],[7.01,.28],[7.09,.43],[7.1,.81],
    [7.02,.93],[6.84,1.04],[6.57,1.09],[1.73,1.36],[1.29,1.48],[0,1.48]]);
  spun('Brushed foot edge',brass,[[7.09,.39],[7.124,.4],[7.124,.55],[7.09,.57]]);
  spun('Lower ferrule',brass,[[1.44,1.34],[1.39,1.63],[1.08,1.76],[.99,2.04],
    [.99,3.1],[.89,3.2],[.48,3.2]]);
  spun('Ebonised post','ink',[[.67,3.08],[.66,3.47],[.54,49.36],[.44,49.61]]);
  spun('Sleeve',brass,[[.63,47.84],[.73,47.96],[.73,49.94],[.6,50.09],[.38,50.12]]);
  spun('Black compression ring','ink',[[.72,48.36],[.747,48.4],[.747,48.64],[.72,48.67]]);
  // The bent swan neck keeps the switch near the edge of the seat.
  wire('Gooseneck',brass,.386,[[0,0,49.86],[0,0,53.1],[0,.43,54.63],[0,1.44,55.87],
    [0,5.02,58.82],[0,6.12,60.24],[0,reach,61.8],[0,reach,64.32]]);
  rod('Reading lamp · tension pin',point(.57,0,49.42),point(1.61,0,49.42),.19,'ink');
  rod('Reading lamp · knurled screw',point(1.07,0,49.42),point(1.56,0,49.42),.51,brass);
  wire('Cloth lead','ink',.096,[[5.94,-1.29,.51],[7.18,-1.51,.45],[8.14,-1.76,.19],
    [8.85,-2.14,.119],[11.86,-3.65,.101],[15.34,-3.01,.11],[18.61,1.4,.12],
    [19.39,1.92,.145],[19.84,2.07,.31]]);
  spun('Lower socket','ink',[[.41,62.88],[.82,63.1],[.89,63.46],[.89,65.36],[1.22,65.69],
    [1.25,67.18],[1.03,67.29],[.62,67.3]],0,reach);
  spun('Socket collar',brass,[[.91,64.34],[1.31,64.46],[1.31,64.81],[1.21,64.97],
    [1.11,65.65],[.88,65.66]],0,reach);
  spun('Twist collar',brass,[[1.25,66.89],[1.3,66.96],[1.29,67.29],[1.11,67.37],[.57,67.37]],0,reach);
  spun('Warm opal bulb','light',[[.7,67.22],[.79,67.53],[.86,68.22],[1.14,68.93],
    [1.61,69.47],[1.94,70.06],[2.08,70.64],[2.11,71],[2.04,71.56],[1.84,72.06],
    [1.5,72.51],[1.14,72.81],[.59,73.04],[0,73.13]],0,reach);
  // Three narrow brass spokes sit just inside the folded hem.
  for(let k=0;k<3;k++){
    const t=k*2*PI/3+.35;
    rod('Reading lamp · canopy wire',point(1.04*cos(t),reach+1.04*sin(t),65.03),
        point(10.73*cos(t),reach+10.73*sin(t),64.59),.069,brass);
  }
  // Soft knife pleats. The edge stays circular where binding tape grips the hoop.
  const folds=68, n=folds*4;
  const rows=[[64.31,10.82,.01],[64.66,10.75,.13],[65.38,10.52,.232],
    [67.57,9.88,.254],[70.88,8.92,.25],[73.41,8.17,.229],[76.45,7.26,.19],
    [77.05,7.09,.113],[77.38,7.04,.02]];
  const positions=[],uv=[],indices=[];
  for(let j=0;j<rows.length;j++){
    const [h,r,fold]=rows[j];
    for(let i=0;i<=n;i++){
      const theta=2*PI*i/n;
      const rho=r+fold*cos(PI*i/2);
      positions.push(rho*sin(theta)/P,(h-71)/P,rho*cos(theta)/P);
      uv.push(2*i/n,(h-64.31)/30);
      if(i&&j){
        const b=j*(n+1)+i;
        indices.push(b-n-2,b-n-1,b,b-n-2,b,b-1);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices); g.computeVertexNormals();
  const linen=mat('linen').clone();
  linen.side=T.DoubleSide;
  linen.color.set('#e6dac2');
  linen.emissive.set('#ffce85');
  linen.emissiveIntensity=.32;
  linen.roughness=.88;
  put('Pleated linen',g,linen,0,reach,71);
  ring('Bottom hem','oat',10.81,.151,64.34);
  ring('Bottom frame',brass,10.62,.075,64.58);
  ring('Top hem','oat',7.05,.143,77.39);
  ring('Top frame',brass,6.94,.078,77.19);
  wire('Pull chain',brass,.055,[[.84,reach,65.94],[1.61,reach,65.15],
    [1.72,reach,63.69],[1.73,reach,57.53]]);
  spun('Pull knob','wood',[[0,55.24],[.36,55.35],[.47,55.56],[.48,56.05],
    [.36,56.67],[.26,57.38],[.14,57.51],[0,57.61]],1.73,reach);
  spun('Pull tip',brass,[[.27,57.15],[.29,57.47],[.19,57.63],[.04,57.66]],1.73,reach);
}
