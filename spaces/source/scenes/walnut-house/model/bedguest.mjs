// Southwest guest room. Plan units and the bed-local axes match bedrooms.mjs.
export function guestWall({THREE:T,P}, {local}) {
  const {PI,sin,cos,hypot,max,abs}=Math;
  const f=local(206.9,365,PI/2);
  const geometry=()=>({points:[],uv:[],colors:[],indices:[]});
  function finish(g){
    const shape=new T.BufferGeometry();
    shape.setAttribute('position',new T.Float32BufferAttribute(g.points,3));
    if(g.colors.length)shape.setAttribute('color',new T.Float32BufferAttribute(g.colors,3));
    if(g.uv.length)shape.setAttribute('uv',new T.Float32BufferAttribute(g.uv,2));
    shape.setIndex(g.indices);
    shape.computeVertexNormals();
    return shape;
  }
  const tint=(name,opts={})=>new T.MeshStandardMaterial({name,roughness:.72,...opts});
  const quad=(g,a,b,c,d)=>g.indices.push(a,b,c,c,b,d);

  // Sweep the moulding, spline and strips on the same bowed surface. The
  // central crown rises above the rounded ends, leaving both shoulders low.
  const centre=39.5, halfX=30, halfH=10.6, opening=5.35;
  function bent(g,x,y,z,colour){
    const height=centre+y+(1-(x/38)**2)*(y+16)*.107;
    const depth=-51.1+.52*(x/38)**2+z;
    g.points.push(x/P,height/P,depth/P);
    if(colour)g.colors.push(colour.r,colour.g,colour.b);
    else g.uv.push(x/67,(y+z*.64)/44);
  }
  function rail(profile){
    const g=geometry(),n=profile.length;
    const section=(x,y,dx,dy)=>{
      for(const [r,z] of profile)bent(g,x+r*dx,y+r*dy,z);
    };
    for(let k=0;k<4;k++){
      const sx=k===0||k===3?1:-1, sy=k<2?1:-1;
      for(let j=0;j<=10;j++){
        const a=(k+j/10)*PI/2;
        section(sx*halfX,sy*halfH,cos(a),sin(a));
      }
      if(k%2===0)for(let j=1;j<26;j++)section(sx*halfX*(1-j/13),sy*halfH,0,sy);
    }
    const count=g.points.length/3;
    for(let i=0;i<count;i+=n)for(let j=0;j<n;j++){
      const a=i+j, b=i+(j+1)%n;
      quad(g,a,(a+n)%count,b,(b+n)%count);
    }
    return finish(g);
  }
  const surround=rail([[8.12,-.84],[8.12,.91],[8.04,1.16],[7.81,1.32],[7.49,1.4],
    [6.09,1.38],[5.69,1.29],[5.44,1.11],[opening,.8],[opening,-.85],[5.58,-1.12],[7.82,-1.12]]);
  f.m('Arched walnut bedhead',surround,'wood');
  f.m('Inset reed spline',rail([[5.5,.17],[5.5,.47],[5.26,.59],[5.09,.43],[5.09,.12]]),
    tint('Cane binding',{color:0xa77d53}));
  for(const s of [-1,1]){
    f.b('Bedhead upright',s*32,-50.74,16.42,3.36,2.41,17.12,'wood',.53);
    f.b('Rail bed bolt cap',s*32,-49.53,17.4,1.37,.14,1.37,'woodDark',.065);
  }
  f.b('Recessed stretcher',0,-50.87,17.2,62.5,2.34,9.42,'woodDark',.49);

  // Six-way cane. Paired warp and weft pass alternately above and below
  // each other. Two diagonal runs enclose open octagons between the pairs.
  // A triangular section gives the flat split reeds a thin dark underside.
  const cane=geometry(), pitch=1.59;
  const inside=(x,y)=>hypot(max(0,abs(x)-halfX),max(0,abs(y)-halfH))<opening+.14;
  function reed(dx,dy,offset,lift,step,width,colour){
    const x=-dy*offset,y=dx*offset;
    const enclosed=t=>inside(x+dx*t,y+dy*t);
    let lo=-41,hi=41;
    while(lo<hi&&!enclosed(lo))lo+=.12;
    while(hi>lo&&!enclosed(hi))hi-=.12;
    if(hi-lo<.23)return;
    const path=[lo];
    for(let t=Math.ceil((lo+.02)/step)*step;t<hi-.02;t+=step)path.push(t);
    path.push(hi);
    for(let i=0;i<path.length;i++){
      const t=path[i],z=lift(t),base=cane.points.length/3;
      for(const [w,d] of [[-width,.031],[width,.031],[0,-.047]]){
        bent(cane,x+dx*t-dy*w,y+dy*t+dx*w,z+d,colour);
      }
      if(i)for(let j=0;j<3;j++){
        const a=base+j,b=base+(j+1)%3;
        quad(cane,a-3,a,b-3,b);
      }
    }
  }
  for(let i=-25;i<=25;i++){
    for(const s of [-1,1]){
      const offset=i*pitch+s*.219;
      const tint=new T.Color(s>0?0xc6a06e:0xd2b482).multiplyScalar(.95+.073*sin(i*2.15+s));
      const wave=t=>.132*cos(PI*(t/pitch+i));
      if(abs(offset)<16.1)reed(1,0,offset,wave,pitch,.102,tint);
      reed(0,1,-offset,t=>-wave(t),pitch,.104,tint);
      const n=Math.SQRT1_2;
      reed(n,n*s,(i+.5)*pitch*n,()=>s*.224,5.4,.112,
        new T.Color(s>0?0xd9b789:0xbd9567).multiplyScalar(.96+.06*sin(i*4)));
    }
  }
  f.m('Open octagonal rattan',finish(cane),tint('Split cane',{vertexColors:true}));

  // Two turned walnut lamps, with a lined pleated shade open at both ends.
  const turned=(profile,segments=36)=>new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r/P,h/P)),segments);
  const base=turned([[0,26],[3.36,26],[3.61,26.18],[3.65,26.52],[3.45,26.87],
    [2.13,27.09],[1.54,27.45],[1.51,27.81],[1.77,28.27],[2.13,29.1],
    [2.26,30.15],[2.08,31.21],[1.55,32.19],[1.08,33.24],[.95,34.48],[.84,34.72],[0,34.72]]);
  const folds=geometry(), pleats=44;
  for(let j=0;j<=pleats*2;j++){
    const theta=j*PI/pleats;
    for(const [r,h] of [[6.21,37.62],[5.72,40.16],[4.82,46.16]]){
      const radius=r-.53*(j%2);
      folds.points.push(cos(theta)*radius/P,h/P,sin(theta)*radius/P);
      folds.uv.push(j/pleats,(h-37.62)/28);
    }
    const n=j*3;
    if(j)for(let k=n;k<=n+1;k++)quad(folds,k-3,k-2,k,k+1);
  }
  const shade=finish(folds);
  const paper=tint('Warm flax pleats',{color:0xf6dfb8,emissive:0xffd99c,emissiveIntensity:.36,side:T.DoubleSide,flatShading:true});
  const edge=tint('Tea stained cotton trim',{color:0xc1a17a});
  const top=new T.TorusGeometry(4.57/P,.13/P,6,56).rotateX(PI/2);
  const bottom=new T.TorusGeometry(5.98/P,.14/P,6,56).rotateX(PI/2);
  for(const [x,z] of [[250.55,315.65],[239.7,411.45]]){
    const lamp=local(x,z,PI/2);
    lamp.m('Turned lamp foot',base,'wood');
    lamp.c('Brass foot ring',0,0,26.24,3.65,.18,'brass');
    lamp.c('Lamp ferrule',0,0,34.83,.92,.57,'brass');
    lamp.c('Lamp stem',0,0,37.18,.41,4.36,'brass');
    lamp.c('Lamp holder',0,0,39.54,.85,1.05,'oxide');
    lamp.e('Opal lamp bulb',0,0,41.7,3.22,3.22,4.71,'light');
    lamp.m('Pleated lamp shade',shade,paper);
    lamp.m('Shade top piping',top,edge,0,0,46.2);
    lamp.m('Shade bottom piping',bottom,edge,0,0,37.65);
    for(let i=0;i<3;i++){
      const a=i*2*PI/3;
      lamp.r('Lamp harp',0,0,39.12,5.92*cos(a),5.92*sin(a),37.64,.067,'brass');
    }
    // At the window end the wall stops short of the table. Run the cord
    // back to the last solid section, beneath the end of the headboard.
    const socket=x-259.3, u=x>246?1:-13;
    lamp.b('Rear outlet',u,socket-.14,10.7,2.93,.46,3.8,'cream',.18);
    lamp.b('Lamp plug',u,socket+.26,10.6,1.56,1.15,1.51,'oxide',.17);
    const plug=[[0,-2.5,26.38],[.48,-4.8,26.14],[.51,-5.99,25.92],
      [.11,-6.42,24.15],[.13,-6.54,20],[u*.48,socket*.82,9.51],[u,socket+.6,10.57]];
    const wire=new T.CatmullRomCurve3(plug.map(([u,v,h])=>new T.Vector3(u/P,h/P,v/P)));
    lamp.m('Twisted lamp flex',new T.TubeGeometry(wire,26,.087/P,5),'oxide');
  }

  // Botanical diptych: branching olive and fan-shaped ginkgo leaves, drawn
  // directly on the paper. The veins and stems share a single ink mesh.
  const inks=tint('Botanical inks',{vertexColors:true,side:T.DoubleSide,roughness:.91});
  const biscuit=tint('Uncoated herbarium paper',{color:0xf0e9d6,roughness:.94});
  function print(centreX,fan){
    const frame=local(259.2,365+centreX,PI/2);
    frame.b('Herbarium backing',0,0,86.5,22.5,1.23,30.5,'woodDark',.18);
    frame.b('Linen mat board',0,.66,86.5,21.48,.22,29.48,'cream',.09);
    frame.b('Cotton rag paper',0,.82,86.5,17.8,.13,25.73,biscuit,.048);
    for(const s of [-1,1]){
      frame.b('Picture stile',s*10.98,.78,86.5,.57,.58,30.4,'wood',.08);
      frame.b('Picture rail',0,.78,86.5+s*14.95,21.46,.58,.57,'wood',.08);
    }
    const design=geometry();
    function stroke(centre,n,colour,plane=.917){
      const tint=new T.Color(colour);
      for(let j=0;j<=n;j++){
        const k=design.points.length/3;
        for(const sign of [-1,1]){
          const [x,y]=centre(j/n,sign);
          design.points.push(x/P,y/P,plane/P);
          design.colors.push(tint.r,tint.g,tint.b);
        }
        if(j)quad(design,k-2,k,k-1,k+1);
      }
    }
    const line=(curve,w,ink,z=.934,steps=12)=>stroke((t,s)=>{
      const [x,y]=curve(t),[a,b]=curve(t+.001),scale=w*(1-.54*t)*s/hypot(x-a,y-b);
      return [x+(y-b)*scale,y+(a-x)*scale];
    },steps,ink,z);
    if(!fan){
      const stem=t=>[-2.8+5.19*t+.94*sin(t*4.72),-10+17.65*t];
      line(stem,.125,0x615536);
      for(let i=0;i<10;i++){
        const s=i%2?1:-1,t=.19+i*.085;
        const [x,y]=stem(t),length=5.32+.76*sin(i*3.7)-t*t*.76;
        const a=s*(1.22-.41*t+.19*cos(i*3.1)),dx=sin(a),dy=cos(a);
        const mid=q=>[x+dx*q*length+s*.4*sin(4*q),y+dy*length*q+.36*sin(PI*q)];
        const leaf=(q,k)=>{
          const [mx,my]=mid(q),w=k*(.73+.23*sin(i*.8))*sin(PI*q);
          return [mx+w*dy,my-w*dx];
        };
        stroke(leaf,13,[0x6c774d,0x455337,0x7f8049,0x41523e][i%4],.908+i*.002);
        line(mid,.049,0xb2a36b,.942);
        for(const side of [-1,1])for(let j=0;j<3;j++){
          const t=.22+j*.16;
          line(q=>leaf(t+.179*q,q*side*.88),.021,0xab9e6f,.939,3);
        }
      }
    }else{
      for(const [i,[x,y,r,a,colour]] of [[-2.1,2.76,6.92,-.32,0x777b49],[2.1,-3.3,6.7,.75,0xb08b46],[-2.3,-5,4.25,-.87,0x495d48]].entries()){
        const root=t=>[x*t+.68*sin(t*PI)+.18*i*(1-t),-10+(y+10)*t];
        line(root,.086,0x6d663d,.909);
        const blade=(t,s)=>{
          const phi=a+s*1.08;
          const edge=1-.16*s*s-.21*Math.exp(-190*s*s)+.031*sin(23*s)+.018*sin(47*s);
          return [x+sin(phi)*r*t*edge,y+cos(phi)*r*t*edge];
        };
        stroke((t,k)=>blade(k<0?.001:1,2*t-1),58,colour,.913+i*.012);
        for(let j=-11;j<=11;j++)line(t=>blade(.04+.93*t,j/11.4),.024,0xd2bf8f,.92+i*.012,3);
      }
    }
    line(t=>[-2.7+5.4*t,-11.24],.029,0x8c7e5d);
    frame.m(fan?'Ginkgo study':'Olive branch study',finish(design),inks,0,0,86.5);
  }
  print(-13.15,false);
  print(13.15,true);
}
