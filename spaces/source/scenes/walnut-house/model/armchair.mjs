// Timber lounge chair. Station fields are x, depth, height, and two half-widths.
// The upholstery faces local +Z, including when the complete chair is rotated.
export function walnutLounge(api,f,a,cloth,soft){
  const {THREE:T,P,mesh}=api;
  const V=T.Vector3;
  // A continuous loft keeps the grain on the long axis of each shaped blank.
  function carve(name,stations,reference,exponent=.77,finish='wood'){
    const path=new T.CatmullRomCurve3(stations.map(([x,z,y])=>new V(x,y,z)),false,'centripetal');
    const count=(stations.length-1)*5, sides=20;
    const verts=[],indices=[],uv=[],tau=2*Math.PI;
    const signed=x=>Math.sign(x)*Math.pow(Math.abs(x),exponent);
    let length=0,prev;
    for(let i=0;i<=count;i++){
      const t=i/count,center=path.getPoint(t),dir=path.getTangent(t);
      if(prev)length+=prev.distanceTo(center);
      prev=center;
      const u=new V(...reference);
      u.addScaledVector(dir,-u.dot(dir)).normalize();
      const v=dir.clone().cross(u);
      const j=Math.min(stations.length-2,Math.floor(i/5)),s=i/5-j;
      const span=d=>stations[j][d]*(1-s)+stations[j+1][d]*s;
      for(let k=0;k<sides;k++){
        const theta=tau*k/sides,x=span(3)*signed(Math.cos(theta)),y=span(4)*signed(Math.sin(theta));
        const p=center.clone().addScaledVector(u,x).addScaledVector(v,y);
        verts.push(p.x/P,p.y/P,p.z/P);
        uv.push(.17+length/56,.31+name.length*.057+(x+y*.44)/45);
        if(i){
          const m=i*sides+k,n=i*sides+(k+1)%sides;
          indices.push(m-sides,n-sides,n,m-sides,n,m);
        }
      }
    }
    const end=count*sides;
    for(let j=1;j<sides-1;j++)indices.push(0,j+1,j,end,end+j,end+j+1);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(indices);g.computeVertexNormals();
    mesh(name,g,finish,...f.p(0,0,0),a);
  }
  const across=[0,1,0],long=[1,0,0];
  for(const s of [-1,1]){
    const side=(name,path,power)=>carve(name,path.map(([x,...rest])=>[s*x,...rest]),long,power);
    side('Splayed front stile',[
      [16.78,15.2,.54,.64,.65],[16.73,14.89,2.5,.74,.76],
      [16.08,12.75,12.1,1.09,1.16],[16.1,11.76,18.2,.92,.98],
      [16.36,10.82,24.55,.86,1.18],[16.39,10.49,27,1.31,2.1]
    ]);
    side('Rear fork',[
      [16.7,-17.42,.57,.62,.67],[16.65,-16.8,2.5,.72,.83],
      [15.85,-12.8,12.1,1.15,1.39],[15.59,-12.4,14.2,1.15,1.54],
      [15.4,-13.28,19.7,1.03,1.19],[15.4,-15.7,28.5,.99,1.16],
      [15.35,-17.6,34.7,.88,1.06],[15.31,-17.74,35.06,.67,.88]
    ]);
    side('Raked seat rail',[
      [15.76,-13,9.64,.77,1.21],[15.68,-10.7,9.85,.88,1.45],
      [15.65,1.2,11.21,.86,1.28],[15.99,12.8,12.48,.84,1.55]
    ],.58);
    side('Carved paddle arm',[
      [15.23,-16.95,28.9,.36,.52],[15.27,-16.19,28.87,1.12,1.14],
      [15.48,-12.7,28.47,1.48,1.26],[15.97,-6.5,27.71,1.47,.94],
      [16.58,2.4,27.23,1.73,.86],[16.72,8.4,27.31,2.03,.99],
      [16.64,11.5,27.57,2.03,1.16],[16.61,13.96,27.56,1.77,.93],
      [16.63,15.21,27.31,1.15,.69],[16.63,15.57,27.17,.32,.32]
    ],.75);
    for(const [x,z] of [[16.78,15.2],[16.7,-17.42]]){
      const p=f.p(s*x,z,0);
      const rug=(p[1]>=290&&p[1]<=442)||(p[0]>748&&p[1]>=433&&p[1]<=571);
      f.c('Inset foot pad',s*x,z,rug?.74:.37,.63,rug?.46:.64,'woodDark');
    }
    for(const [x,z,y] of [[16.08,12.75,12.1],[15.85,-12.8,12.1],[15.4,-15.7,28.5]]){
      f.r('Flush end-grain plug',s*(x+.65),z,y,s*(x+1.16),z,y,.225,'woodDark');
    }
  }
  carve('Curved front apron',[[-15.8,12.8,12.5,1.54,.77],[-9,13.42,12.84,1.33,.83],[0,13.72,12.95,1.25,.85],[9,13.42,12.84,1.33,.83],[15.8,12.8,12.5,1.54,.77]],across,.58);
  carve('Rear stretcher',[[-15.85,-12.7,10.1,1.34,.93],[0,-13.21,9.86,1.18,.8],[15.85,-12.7,10.1,1.34,.93]],across,.61);
  for(let j=-3;j<=3;j++){
    const z=j*3.76;
    const spar=f.b('Sprung slat',0,z,12.28+.097*z,31,2.72,.69,'woodDark',.31);
    spar.rotateX(-.097);
  }
  // Sculpted frame echoes the arc of the cushion. The back is open between its staves.
  for(const [z,h,r] of [[-13.24,18.26,1.48],[-17.43,33.7,1.96]]){
    carve('Bowed back rail',[[-15.63,z,h,r,.97],[-12,z-1.92,h-.13,r*.82,.84],
      [0,z-2.95,h-.36,r*.75,.83],[12,z-1.92,h-.13,r*.82,.84],[15.63,z,h,r,.97]],across,.68);
  }
  for(const x of [-10,-5,0,5,10]){
    const shift=.68*(x/10)**2;
    carve('Contoured back stave',[[x,-16.11+shift,18.1,.94,.44],
      [x,-17.5+shift,25.1,1.23,.43],[x,-20.4+shift,33.5,.94,.44]],long,.64);
  }
  soft(f,a,'Deep linen seat',0,1,16.16,29.52,29.5,5.95,cloth,2.55,-.097,0,0,.69);
  soft(f,a,'Reclined back cushion',0,-13.08,27.4,28.97,6.52,21.1,cloth,3.05,-.312,0,0,.91);
}
