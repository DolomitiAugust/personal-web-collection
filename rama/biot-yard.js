import * as T from './vendor/three.module.min.js';

// The folded membrane and gold tubular spars belong to the air bicycle.
// A low annular mouth conceals the solid ground below the recovery port.
const {sin,cos,PI}=Math,V=(...a)=>new T.Vector3(...a);
const gold=0xdaa359,edge=0xffd48b,bronze=0x85582f,steel=0xa8aba6;
const iron=0x494845,slate=0x333a39,black=0x101517,oxide=0xab421e;
const X=-4.55,Z=3.15;
function batch(){
  const p=[],c=[],n=[],idx=[];
  function add(g,tint){
    const start=p.length/3,col=new T.Color(tint);
    const {position,normal,color}=g.attributes;
    p.push(...position.array);n.push(...normal.array);
    if(color)c.push(...color.array);
    else for(let i=0;i<position.count;i++)c.push(col.r,col.g,col.b);
    for(const i of g.index.array)idx.push(start+i);
    g.dispose();
  }
  function mesh(parent,name,options={}){
    const g=new T.BufferGeometry();
    for(const [k,a] of [['position',p],['color',c],['normal',n]])
      g.setAttribute(k,new T.Float32BufferAttribute(a,3));
    g.setIndex(idx);
    const m=new T.MeshStandardMaterial({roughness:.52,metalness:.37,vertexColors:true,
      side:T.DoubleSide,...options});
    m.forceSinglePass=true;
    const node=new T.Mesh(g,m);node.name=name;parent.add(node);return node;
  }
  function tube(r,points,tint,n=10){
    const path=new T.CatmullRomCurve3(points.map(p=>V(...p)));
    add(new T.TubeGeometry(path,points.length===2?1:points.length*4,r,n),tint);
  }
  return {add,mesh,tube};
}
function patch(u,v,draw){
  const g=new T.PlaneGeometry(1,1,u,v),p=g.attributes.position;
  const rgb=new T.BufferAttribute(new Float32Array(p.count*3),3);
  const color=new T.Color();
  for(let i=0;i<p.count;i++){
    const [x,y,z,c]=draw(i%(u+1)/u,Math.floor(i/(u+1))/v);
    p.setXYZ(i,x,y,z);color.set(c);rgb.setXYZ(i,color.r,color.g,color.b);
  }
  g.setAttribute('color',rgb);
  g.computeVertexNormals();
  return g;
}

function shaft(b){
  const profile=[
    [1.21,-.025,slate],[1.21,.043,iron],[1.19,.057,steel],
    [1.16,.068,slate],[1.13,.115,iron],[1.071,.191,steel],
    [1.061,.208,black],[1.054,.222,slate],[1.025,.243,steel],
    [.974,.246,iron],[.955,.229,black],[.946,.147,slate],
    [.929,.145,black],[.914,.088,black],[.91,.044,0x050708],[.001,.044,0x010102]
  ];
  b.add(patch(108,profile.length-1,(u,v)=>{
    const k=Math.round(v*(profile.length-1)),[r,y,c]=profile[k],t=u*PI*2;
    return [X+r*cos(t),y,Z+r*sin(t),c];
  }));
  for(let j=0;j<3;j++){
    const a=j*2*PI/3;
    // Inset overlapping spirals darken as they turn under the lip.
    b.add(patch(40,7,(u,v)=>{
      const t=a+2.93*u-.24*v;
      const r=1.008-.52*u-.215*v*(1-.38*u);
      const y=.248-.196*u+.014*sin(v*PI);
      const c=new T.Color(v===0||v===1?steel:v<.2?iron:0x79776b);
      c.multiplyScalar((1-u)**2);
      return [X+r*cos(t),y,Z+r*sin(t),c];
    }));
    for(let i=-1;i<=1;i++){
      const t=a+i*.095;
      const p=(r,y)=>[X+r*cos(t),y,Z+r*sin(t)];
      b.tube(.022,[p(1.18,.08),p(1.093,.192),p(1.035,.246),p(.975,.251)],i?iron:steel);
    }
    for(let i=0;i<7;i++){
      const t=a+.29+i*.25;
      b.add(new T.CylinderGeometry(.016,.023,.014,6).translate(X+1.014*cos(t),.247,Z+1.014*sin(t)),slate);
    }
  }
}

function wreck(b,film){
  const left=[[-.278,.111,1.4],[-.363,.074,1.653],[-.79,.051,2.28],
    [-1.376,.172,2.92],[-1.57,.132,3.348]];
  const right=[[.278,.111,1.4],[.36,.048,1.77],[.239,.263,2.34],
    [.087,.075,2.99],[-.02,.039,3.55]];
  for(const line of [left,right]){
    b.tube(.024,line,gold);
    b.tube(.017,line,iron);
    for(const j of [1,2,3]){
      const p=V(...line[j]),dir=V(...line[j+1]).sub(p).normalize();
      const at=t=>p.clone().addScaledVector(dir,t).toArray();
      b.tube(.031,[at(-.043),at(.046)],bronze);
      b.tube(.033,[at(-.031),at(-.019)],edge);
      b.tube(.033,[at(.013),at(.025)],steel);
    }
  }
  b.tube(.014,[left[1],[-.06,.212,1.853],right[1]],gold);
  b.tube(.01,[left[2],[-.33,.089,2.167],right[1]],steel);
  b.tube(.015,[left[2],[-.43,.122,2.31],right[2]],gold);
  b.tube(.009,[left[3],[-.69,.09,2.777],right[2]],bronze);
  b.tube(.018,[left[3],[-.77,.086,3.076],right[3]],gold);
  b.tube(.009,[left[4],[-.978,.133,3.328],[-.87,.242,3.244]],steel);
  b.tube(.006,[right[2],[.43,.102,2.744],[.288,.029,3.19],[.077,.015,3.346]],iron);
  b.tube(.005,[left[1],[-.305,.028,1.947],[-.633,.032,2.245],[-.648,.108,2.417]],bronze);
  const A=new T.CatmullRomCurve3(left.map(p=>V(...p))),B=new T.CatmullRomCurve3(right.map(p=>V(...p)));
  function fold(u,v){
    const t=.3+.69*v-.067*u*v;
    const p=A.getPoint(t).lerp(B.getPoint(t),u);
    p.y+=.027+.088*Math.abs(sin(15*u+2*v))*sin(PI*u)+.028*sin(32*v+18*u)*sin(PI*u);
    return p;
  }
  for(let i=0;i<3;i++){
    film.add(patch(12,23,(u,v)=>{
      const torn=v**4*(.061+.085*sin(24*u+i*2.5)+.092*sin(6*u));
      const q=fold((u+i)/3,Math.min(.998,v*(.946-.04*i)-torn));
      return [...q,u===0||u===1?0xffd488:0xbdced4];
    }));
    const seam=[];
    for(let k=0;k<11;k++)seam.push(fold(i/3,k*.08).toArray());
    b.tube(i?.005:.009,seam,i?edge:oxide,6);
  }
}

function contact(frame){
  // Soft radial contact, batched under both halves of the work site.
  const pos=[],color=[],idx=[];
  for(const [x,z,w,d,a] of [[X,Z,1.54,1.54,.82],[-.42,2.66,1.44,1.24,.39],
    [-.011,1.72,.57,.63,.28],[-1.13,3.07,.69,.53,.32],[-.36,1.65,.15,.16,.52],
    [.36,1.77,.17,.15,.6],[-.79,2.28,.17,.15,.59],[.087,2.99,.2,.18,.55],[-.02,3.51,.14,.13,.51]]){
    const first=pos.length/3;
    pos.push(x,.003,z);color.push(0,0,0,a);
    for(let i=0;i<48;i++){
      const t=PI*i/24;
      pos.push(x+w*cos(t),.003,z+d*sin(t));color.push(0,0,0,0);
      idx.push(first,first+1+(i+1)%48,first+1+i);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(color,4));g.setIndex(idx);
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}));
  mesh.name='Reclamation contact';frame.add(mesh);
}

export function yard(frame,solids){
  const b=batch(),film=batch(),spar=batch();
  shaft(b);wreck(b,film);contact(frame);
  b.mesh(frame,'Three ramps and broken wing');
  film.mesh(frame,'Creased membrane',{transparent:true,opacity:.41,depthWrite:false,roughness:.31,metalness:.2});
  const path=[[-.275,.134,1.434],[-.16,.11,1.4],[.13,.11,1.4],[.275,.098,1.428]];
  spar.tube(.035,path,gold);spar.tube(.029,path,bronze);
  solids.box(X,.123,Z,2.43,.313,2.43);
  solids.box(-.03,.137,1.76,.945,.288,.83);
  solids.box(-.371,.174,2.342,1.70,.359,1.075);
  solids.box(-.574,.161,3.16,2.08,.338,.916);
  return spar.mesh(frame,'Loose wing spar');
}
