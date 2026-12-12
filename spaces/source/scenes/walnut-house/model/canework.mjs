// One bowed walnut frame and a true open, three-direction cane lattice.
// All six chairs use the same indexed geometry. The front is local -Z.
export function caneBack({THREE:T,P}) {
  const {PI,sin,cos,abs,hypot,max,min}=Math;
  const walnut=panel(),cane=panel(),bead=panel();
  function panel(){return {xyz:[],indices:[],uv:[],color:[]};}
  function vertex(g,u,v,d,tint=null) {
    // The crest inclines away from the seat. Both wood and cane follow this surface.
    const a=u/17.9,r=17.9+d+v*.086;
    g.xyz.push(r*sin(a)/P,(34.39+v-.0032*u*u)/P,(12.41+r*cos(a)-17.9)/P);
    g.uv.push((u+18)/49,(v+d*.62+20)/52);
    if(tint)g.color.push(tint.r,tint.g,tint.b);
  }
  function geo(g) {
    const shape=new T.BufferGeometry();
    shape.setAttribute('position',new T.Float32BufferAttribute(g.xyz,3));
    shape.setAttribute('uv',new T.Float32BufferAttribute(g.uv,2));
    if(g.color.length)shape.setAttribute('color',new T.Float32BufferAttribute(g.color,3));
    shape.setIndex(g.indices);shape.computeVertexNormals();return shape;
  }
  // Nested rounded rectangular rails share their corner centres; the section is
  // rounded at both arrises and eased at the narrow cane-retaining groove.
  const U=9.44,V=2.51,inner=2.00;
  function ring(g,profile){
    const steps=profile.length;
    function section(x,y,nx,ny){
      for(const [radius,d] of profile)vertex(g,x+radius*nx,y+radius*ny,d);
    }
    for(let quadrant=0;quadrant<4;quadrant++) {
      const sx=quadrant===0||quadrant===3?1:-1,sy=quadrant<2?1:-1;
      for(let i=0;i<=11;i++) {
        const theta=(quadrant+i/11)*PI/2;
        section(sx*U,sy*V,cos(theta),sin(theta));
      }
      const top=quadrant%2===0,n=top?35:5;
      for(let i=1;i<n;i++){
        const f=1-2*i/n;
        section(sx*U*(top?f:1),sy*V*(top?1:f),top?0:sx,top?sy:0);
      }
    }
    const count=g.xyz.length/3;
    for(let i=0;i<count;i+=steps)for(let j=0;j<steps;j++){
      const a=i+j,b=i+(j+1)%steps,c=(a+steps)%count,d=(b+steps)%count;
      g.indices.push(a,c,b,b,c,d);
    }
  }
  ring(walnut,[[3.64,-.39],[3.64,.39],[3.55,.59],[3.36,.68],[2.28,.68],
    [2.10,.59],[inner,.4],[inner,-.4],[2.10,-.59],[2.28,-.68],[3.36,-.68],[3.55,-.59]]);
  ring(bead,[[2.09,-.21],[2.09,.21],[1.99,.29],[1.89,.25],[1.86,.16],[1.86,-.16],[1.89,-.25],[1.99,-.29]]);
  const edge=(x,y)=>hypot(max(abs(x)-U,0),max(abs(y)-V,0))-2.06;
  // Intersect each reed with the inside rebate in flat material coordinates.
  // The end of each strip extends into the seat of the surrounding spline.
  const pitch=.767;
  for(let axis=0;axis<3;axis++){
    const theta=axis*PI/3,dx=cos(theta),dy=sin(theta);
    for(let row=-17;row<=16;row++){
      const pair=axis===0?[-.094,.094]:[-.075,.075];
      for(const bias of pair){
        const offset=(row+.5)*pitch+bias,ox=-offset*dy,oy=offset*dx;
        const inside=t=>edge(ox+t*dx,oy+t*dy)<0;
        let a=-14,b=14;
        while(a<b&&!inside(a))a+=.08;
        if(a>=b)continue;
        while(b>a&&!inside(b))b-=.08;
        if(b-a<.03)continue;
        a-=.04;b+=.04;
        const n=Math.ceil((b-a)/.86);
        const width=axis===0?.061:.052;
        const tint=new T.Color(['#cba576','#c39b69','#d7b37d'][axis]);
        tint.multiplyScalar(.94+.075*sin(8.7*row+axis+bias*14));
        const start=cane.xyz.length/3;
        for(let j=0;j<=n;j++){
          const t=a+(b-a)*j/n;
          const depth=(axis-1)*.046+.021*sin(t*3.55+row*PI+axis*2);
          for(const k of [-width,width])vertex(cane,ox+t*dx-k*dy,oy+t*dy+k*dx,depth,tint);
          if(j){const a0=start+2*j-2;cane.indices.push(a0,a0+2,a0+1,a0+1,a0+2,a0+3);}
        }
      }
    }
  }
  const straw=new T.MeshStandardMaterial({name:'Woven natural cane',vertexColors:true,side:T.DoubleSide,roughness:.69});
  const spline=new T.MeshStandardMaterial({name:'Honey cane spline',color:0xac8452,roughness:.62});
  return [
    ['SteamBentWalnutFrame',geo(walnut),'wood'],
    ['CaneRetainingSpline',geo(bead),spline],
    ['HexagonalOpenWeave',geo(cane),straw],
  ];
}
