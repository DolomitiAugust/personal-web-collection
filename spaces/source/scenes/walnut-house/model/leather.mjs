// Paired listening chair and ottoman. A continuous moulded seat and two
// independently sprung back plates are supported by the same swivel spine.
export function leatherLounge(api,f,a,soft){
  const {THREE:T,mesh,P}=api;
  const {sin,cos,PI,exp,abs,pow,max,min}=Math;
  const V=T.Vector3;
  const hide=new T.MeshStandardMaterial({name:'saddle',color:0x6f422c,roughness:.49});
  const piping=new T.MeshStandardMaterial({name:'Leather binding',color:0x603a24,roughness:.48});
  const thread=new T.MeshStandardMaterial({name:'Saddle thread',color:0xb88d63,roughness:.82});
  const put=(name,g,m)=>mesh(name,g,m,...f.p(0,0,0),a);
  const vec=(x,v,h)=>new V(x/P,h/P,v/P);
  const tube=(name,pts,r,m,n=30,closed=false)=>put(name,new T.TubeGeometry(
    new T.CatmullRomCurve3(pts,closed,'centripetal'),n,r/P,6,closed),m);

  function foot(v,spread,top,compact){
    const count=compact?4:5;
    for(let j=0;j<count;j++){
      const theta=j*2*PI/count+PI*.25;
      const X=cos(theta),Z=sin(theta);
      const x=spread*X,z=v+spread*Z;
      f.c('Floor glide',x,z,.96,.88,.45,'black');
      f.c('Foot ferrule',x,z,1.41,.78,.55,'brass',.69);
      const pos=[],uv=[],idx=[];
      const stations=[[0,5.27,1.64,1.08],[.32,4.81,1.49,.94],[.79,2.79,1.02,.78],
        [.96,2.25,.95,.71],[1.035,2.22,.71,.61],[1.064,2.22,.21,.19]];
      for(const [i,[t,h,w,d]] of stations.entries()){
        for(let k=0;k<16;k++){
          const phase=k*PI/8,off=w*sin(phase);
          pos.push(...vec(t*x-Z*off,v+t*spread*Z+X*off,h+d*cos(phase)).toArray());
          uv.push(t,k/16);
          if(i){
            const l=i*16+k,r=i*16+(k+1)%16;
            idx.push(l-16,r-16,r,l-16,r,l);
          }
        }
      }
      for(let i=1;i<15;i++)idx.push(80,80+i,81+i);
      surface('Cast star base',pos,uv,idx,'oxide');
    }
    f.c('Swivel hub',0,v,5.65,2.53,2.65,'ink',2.06);
    f.c('Brass thrust bearing',0,v,7.03,1.96,.36,'brass');
    f.c('Bearing neck',0,v,(7.18+top)/2,1.63,top-7.18,'oxide',1.44);
    f.c('Saddle suspension',0,v,top-.39,2.39,1.07,'woodDark',5.71);
  }
  function surface(name,pos,uv,idx,material){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();
    return put(name,g,material);
  }

  // Local panel coordinates have a normal of +Y. On the back plates the
  // longitudinal coordinate grows downwards. Warp the shell and hide together.
  function pad(label,v,h,w,d,thick,angle,bow,buttons){
    const hx=w/2,hz=d/2;
    const transform=(x,z,y)=>{
      const rise=bow*pow(x/hx,2)+.27*pow(z/hz,2);
      return vec(x,v+z*cos(angle)+(y+rise)*sin(angle),h-z*sin(angle)+(y+rise)*cos(angle));
    };
    // Rounded corners with almost straight fore edges.
    function plan(i,j,over=0){
      const xx=(hx+over)*i,zz=(hz+over)*j,rad=min(4.9,hz*.57);
      const du=max(0,abs(xx)-(hx+over-rad)),dv=max(0,abs(zz)-(hz+over-rad));
      const k=1-rad/max(rad,Math.hypot(du,dv));
      return [xx-Math.sign(i)*du*k,zz-Math.sign(j)*dv*k];
    }
    const loft=(x,z)=>{
      const i=x/hx,j=z/hz,margin=min(hx-abs(x),hz-abs(z));
      const p=max(0,1-i*i)*max(0,1-j*j);
      const tension=.065*(sin(2.71*x+.51*z)+sin(1.87*z+.38*x))*exp(-.34*margin);
      let height=thick+.63*p+.54*Math.sqrt(p)+tension;
      for(const [bx,bz] of buttons){
        const dx=x-bx,dz=z-bz,r=dx*dx+dz*dz;
        const diagonal=min(abs(dx+.87*dz),abs(dx-1.13*dz));
        height-=.91*exp(-r/2.34)+.38*exp(-r/12.5-diagonal*diagonal/.20);
      }
      return height;
    };
    // Rounded cuboid with a dense top surface for the shallow pull dimples.
    function skin(shell){
      const nx=shell?24:60,nz=shell?16:36;
      const pos=[],uv=[],idx=[],edges=[];
      function vertex(i,j,over,y){
        const [x,z]=plan(i,j,over);
        const value=typeof y==='function'?y(x,z):y;
        pos.push(...transform(x,z,value).toArray());uv.push(.54+x/33,.42+(z+value*.38)/33);
        return pos.length/3-1;
      }
      function grid(y,over,face){
        const offset=pos.length/3;
        for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
          const n=vertex(2*i/nx-1,2*j/nz-1,over,y);
          if(i&&j){
            const l=n-nx-2,m=n-nx-1;
            if(face)idx.push(l,n-1,n,l,n,m);
            else idx.push(l,n,n-1,l,m,n);
          }
        }
        return offset;
      }
      const upper=grid(shell?.01:loft,shell?.43:-1.58,true);
      const lower=grid(shell?-1.22:-.023,shell?.39:-1.34,false);
      for(let j=0;j<nz;j++)edges.push([0,j]);
      for(let i=0;i<nx;i++)edges.push([i,nz]);
      for(let j=nz;j>0;j--)edges.push([nx,j]);
      for(let i=nx;i>0;i--)edges.push([i,0]);
      const ring=offset=>edges.map(([i,j])=>offset+j*(nx+1)+i);
      let last=ring(upper);
      function connect(next){
        for(let i=0;i<edges.length;i++){
          const j=(i+1)%edges.length;
          idx.push(last[i],next[i],next[j],last[i],next[j],last[j]);
        }
        last=next;
      }
      const levels=shell?[[.65,-.13],[.75,-.53],[.72,-.89],[.58,-1.13]]:
        [[-.92,(x,z)=>loft(x,z)-.28],[-.38,thick-.71],[-.09,thick-1.22],
          [.02,thick*.57],[.03,thick*.4],[-.08,.86],[-.42,.34],[-.87,.072]];
      for(const [over,y] of levels)connect(edges.map(([i,j])=>vertex(2*i/nx-1,2*j/nz-1,over,y)));
      connect(ring(lower));
      surface(label+(shell?' bent walnut shell':' saddle hide'),pos,uv,idx,shell?'wood':hide);
    }
    skin(true);skin(false);
    function outline(offset,y){
      const pts=[];
      for(let j=0;j<4;j++)for(let i=0;i<24;i++){
        const t=i/12-1;
        const [x,z]=plan(...[[-1,t],[t,1],[1,-t],[-t,-1]][j],offset);
        pts.push(transform(x,z,y));
      }
      return pts;
    }
    tube('Hand finished leather welt',outline(.02,thick*.47),.129,piping,156,true);
    tube('Topstitch',outline(.035,thick*.47+.225),.037,thread,140,true);
    tube('Veneer edge',outline(.74,-.77),.056,'woodDark',144,true);
    for(const [x,z] of buttons){
      const y=loft(x,z)+.25,center=transform(x,z,y);
      const g=new T.SphereGeometry(.486/P,16,10);
      g.scale(1,.53,1);g.rotateX(angle);g.translate(...center.toArray());
      put('Leather pull button',g,hide);
    }
  }

  foot(.5,17.76,10.69,false);
  pad('Listening seat',.66,11.85,33.65,32.2,5.83,-.135,1.61,[[-6.65,1],[6.65,1]]);
  pad('Lumbar',-16.78,24.96,33.44,17.95,5.1,1.176,2.18,[[-6.8,0],[6.8,0]]);
  pad('Headrest',-22.04,39.13,31.68,11.68,4.96,1.301,1.92,[[-6.55,.03],[6.55,.03]]);
  for(const sign of [-1,1]){
    const x=sign*10.41;
    // A pair of walnut risers behind the two plates, with visible bronze fixings.
    tube('Spine of laminated walnut',[
      vec(x,-8.53,12.6),vec(x,-14.22,11.48),vec(x,-15.48,13.43),
      vec(x,-16.24,20.3),vec(x,-20.4,30.24),vec(x,-22.32,37.39),
      vec(x,-23.36,40.58)],.81,'woodDark',46);
    for(const [v,h] of [[-17.61,23.4],[-22.9,39.21]]){
      f.r('Spine ferrule',x,v-.9,h,x,v+1.98,h,.57,'brass');
    }
    const u=sign*17.76;
    tube('Curved outer rail',[
      vec(sign*12.02,-12.95,27.78),vec(sign*16.23,-11.64,27.23),
      vec(u,-7.7,26.94),vec(u,4.91,25.65),vec(u,8.67,24.82),
      vec(u,9.23,23.14),vec(sign*17.32,8.09,20.03),
      vec(sign*16.67,6.18,14.05),vec(sign*14.75,5.9,12.94)],1.019,'wood',52);
    f.r('Arm support',sign*15.51,-9.49,12.23,u,-7.56,26.98,.77,'woodDark');
    const arm=f.b('Walnut palm rest',u,-.11,26.36,5.21,21.51,1.67,'wood',.77);
    arm.rotateX(.103);
    soft(f,a,'Leather elbow pad',u,-.25,28.32,5.47,21.49,2.72,hide,1.25,.103,0,0,.32);
  }
  foot(40,12.25,9.22,true);
  pad('Footrest',40,10.35,28.93,21.95,5.14,.038,.66,[[-5.66,0],[5.66,0]]);
}
