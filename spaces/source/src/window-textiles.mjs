// In drawing coordinates. All pleats, bindings and stitch lines use the same
// hanging surface, so the trim follows the cloth down to the last fold.
const {PI,sin,cos,exp}=Math;
function surface({THREE:T,mesh,P},name,nx,ny,point,key,origin,angle=0){
 const pos=[],uv=[],idx=[];
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  const u=i/nx,v=j/ny,[x,z,h,s=u,t=v]=point(u,v);
  pos.push(x/P,h/P,z/P);uv.push(s,t);
  if(i&&j){const a=j*(nx+1)+i;idx.push(a-nx-2,a-1,a,a-nx-2,a,a-nx-1)}
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(idx);g.computeVertexNormals();
 const o=mesh(name,g,key,...origin,angle);
 if(key==='gilt'||key==='woodDark')o.material=o.material.clone();
 o.material.side=T.DoubleSide;
 return o;
}

export function hangCurtain(api,frame,angle,side,sign,width,span){
 const french=api.edition==='E',wave=api.edition==='B';
 // The east salon pole is mounted with its local axis facing outside.
 const face=french&&width>200?-1:side;
 const origin=frame.p(0,0,0),seed=origin[0]*.21+sign;
 const start=width/2+(french?2.5 : 3),heading=french?(width>200?126.2 : 127.49):126.72;
 const count=french?(width>200?10:6):Math.max(3,Math.round(span/(wave?4.35 : 3.8)));
 const nx=count*10,ny=french?32:19;
 function hang(u,t){
  const waist=french?exp(-(((t-.583)/.169)**2)):0;
  const top=exp(-t*17),hem=t**9;
  const open=french ? .855+.28*t-.54*waist:wave ? .77+.13*t:.69+.235*t;
  const pitch=2*PI*(count*u+(wave ? .024 : .073)*sin(7*u+seed+t*2.4)*(1-top)+
    .058*t*sin(4*u+seed+2*t)+.038*hem*sin(17*u+seed));
  // A pinched flax heading, a uniform wave track, or a gathered velvet side.
  const depth=(french?2.22 : wave?1.56 : 1.79)*(1-.59*waist);
  const pleat=sin(pitch)+.21*sin(2*pitch+.4)*(wave ? .2 : 1)+.15*cos(3*pitch)*top;
  const x=sign*(start-span*u*open-.46*t*sin(3*t+seed)+hem*.43*sin(u*7+seed));
  const z=side*(.33+1.74*(1-top)+depth*pleat*(1-.66*top)+
    (wave ? .24 : .59)*t*sin(seed+u*6+t*4)+.36*hem*cos(9*u+seed));
  const lift=.47*sin(pitch+.29)+.22*sin(16*u+seed)+.09*sin(3*pitch);
  const h=heading-(heading-(wave?1.62 : 1.04))*t+(wave ? .43 : 1)*hem*lift-
    .24*top*(1-cos(pitch))-.38*sin(t*PI)*sin(PI*u);
  return [x,z,h,u*span/17,t*4.2];
 }
 const sew=(name,cols,rows,fn,m='curtain')=>surface(api,name,cols,rows,fn,m,origin,angle);
 sew('Full linen curtain',nx,ny,hang);
 // Limit the facing to the last strip of the simulated cloth. Interpolate
 // the same vertices, rather than cutting through a differently sampled hem.
 function stitch(u,t,offset){
  const a=Math.min(ny-1,Math.floor(t*ny)),b=Math.min(nx-1,Math.floor(u*nx));
  const s=u*nx-b,v=t*ny-a;
  const p=hang(b/nx,a/ny),q=hang((b+1)/nx,a/ny),
        r=hang(b/nx,(a+1)/ny),l=hang((b+1)/nx,(a+1)/ny);
  const point=p.map((n,i)=>s>=v?n+(q[i]-n)*s+(l[i]-q[i])*v:n+(r[i]-n)*v+(l[i]-r[i])*s);
  point[1]+=face*offset;return point;
 }
 sew('Double turned curtain hem',nx,3,(u,v)=>stitch(u,.978+.022*v,.036+.113*sin(PI*v)));
 sew('Pinched heading',nx,2,(u,v)=>stitch(u,.002+.022*v,.036+.12*sin(PI*v)));
 sew('Folded leading selvedge',2,ny,(u,v)=>stitch(1-(1-u)*.34/span,v,.055+.09*sin(PI*u)),french?'gilt':'curtain');
 if(!french)return;
 // The cord and drop sit on the room side even on the east window.
 const at=(x,z,h)=>frame.p(sign*x,face*z,h);
 const tie=heading*(1-.583),gather=span*.33;
 const centre=start-.5*gather-.26*sin(seed+1.75);
 for(const rise of [-.28,.28]){
  for(let j=0;j<22;j++){
   const end=i=>at(centre+(.59*gather)*cos(2*PI*i/22),
      side/face*2+2.18*sin(2*PI*i/22),tie+rise+.62*cos(2*PI*i/22));
   api.rod('Twisted silk tieback',end(j),end(j+1),.21,'gilt');
  }
 }
 const x=centre-.48*gather,z=side/face*2+1.47;
 api.rod('Tieback loop',at(x,z,tie-.6),at(x-.55,z+.53,tie-5.3),.15,'gilt');
 api.ball('Turned tassel head',...at(x-.55,z+.53,tie-5.5),1.34,1.34,1.53,'gilt');
 api.cyl('Silk tassel',...at(x-.55,z+.53,tie-8.1),1.12,4.16,'gilt',.45);
}

// Raised Roman shades over the Song lounge and bedrooms. The silk pockets
// sag between suspension tapes. Leave all casement handles unobstructed.
export function silkShades(api){
 const {box,rod,group}=api;
 group('WindowsUpper');
 for(const [x,z,w,a] of [[149.5,40,74,0],[368,40,117,0],[984,40,73,0],[985,686,107,0],
   [374,546,192,Math.atan2(87,171)],[746,666,190,0]]){
  const face=z<100?1:-1,origin=[x,z,0];
  const anchor=(u,d,h)=>[x+u*cos(a)-face*d*sin(a),z+u*sin(a)+face*d*cos(a),h];
  box('Silk shade rail',...anchor(0,0,126),w+.8,1.08,1.22,'woodDark',.21,a);
  const bays=Math.ceil(w/46);
  for(let fold=0;fold<4;fold++){
   const pocket=(u,v)=>[(u-.5)*w,face*(.27+1.44*sin(PI*v*.63)+.17*fold),
     126-3.63*fold-5.14*v-(.41+fold*.11)*sin(PI*bays*u)**2,u*w/38,(v+fold)*.18];
   surface(api,'Silk shade pocket',bays*12,8,pocket,'shoji',origin,a);
   if(fold===3)surface(api,'Lacquer shade binding',bays*12,2,(u,v)=>{
    const q=pocket(u,.92+.08*v);q[1]+=.11*face;return q;
   },'woodDark',origin,a);
  }
  for(const s of [-1,1]){
   const u=s*(w/2-1);
   rod('Silk shade bracket',anchor(u,z===666?-7.8:-5.4,126.13),anchor(u,.28,126.13),.28,'bronze');
   rod('Woven silk pull',anchor(u,1.62,112),anchor(u,1.62,103),.082,'silk');
   api.cyl('Bronze pull stop',...anchor(u,1.62,102.53),.37,1.34,'bronze');
  }
 }
}
