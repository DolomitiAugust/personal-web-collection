import {Box3,Matrix4,Vector3} from './vendor/three.module.min.js';

// All lengths are in kilometres. The extent above the eye also encloses the
// corners of the near clipping plane for every gaze direction.
// Sightline inside a 1.85 m pressure suit, measured from the soles.
export const eye=.00168, radius=.00032;
const halfHeight=(eye+radius)*.5, centre=eye-halfHeight;

// Capture the collision geometry independently of render LOD and clipping.
function collect(groups,accept){
  const ignore=new Set(['Light spill','Outer barrel','Hull interlocks','Perimeter joints','Peripheral marks']);
  for(const group of groups){
    group.updateWorldMatrix(true,true);
    group.traverse(m=>{
      // The rotating skins have permanent staves bounding the aisle.
      if(m.isMesh&&!m.userData.rotor&&!ignore.has(m.name))accept(m);
    });
  }
}

function bake(m,geometry,world){
  const attr=geometry.attributes.position,index=geometry.index.array,surface=m.name;
  if(!m.isInstancedMesh)return {p:attr.array,f:index,surface};
  const matrix=new Matrix4(),vertex=new Vector3();
  const p=new Float32Array(attr.count*m.count*3),f=new Uint32Array(index.length*m.count);
  for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,matrix);
    matrix.premultiply(world);
    for(let j=0;j<attr.count;j++)
      vertex.fromBufferAttribute(attr,j).applyMatrix4(matrix).toArray(p,(i*attr.count+j)*3);
    for(let j=0;j<index.length;j++)f[i*index.length+j]=i*attr.count+index[j];
  }
  // A moving copy of the raft replaces the cradle at its home berth.
  return {p,f,surface,berth:m.parent?.name==='Resolution'?m.parent:null};
}

// Moving expedition gear needs a single immutable snapshot on takeover.
export function spatialIndex(groups){
  const sources=[];
  collect(groups,m=>sources.push(bake(m,m.geometry,m.matrixWorld)));
  return tree(sources);
}

// For the permanent hull keep only broad bounds until a swept box meets
// them. Long strips are split by index range, keeping every original face.
// These are physical bounds, independent of what is visible on screen.
export function regionalIndex(groups,limit=240000){
  const regions=[],cache=new Set();
  let resident=0,stamp=0;
  function add(box,count,load){
    const {min,max}=box;
    regions.push({min,max,count,load,index:null,used:0});
  }
  const point=new Vector3();
  collect(groups,m=>{
    const g=m.geometry,indices=g.index.array;
    if(m.isInstancedMesh){
      // Snapshot the parent matrix before the cutaway can rotate. Bounds
      // include Float32 rounding of the baked kilometre coordinates.
      const world=m.matrixWorld.clone();
      m.computeBoundingBox();
      const box=m.boundingBox.clone().applyMatrix4(world).expandByScalar(.000004);
      add(box,m.count*indices.length/3,()=>bake(m,g,world));
      return;
    }
    const p=g.attributes.position.array,surface=m.name;
    for(let i=0;i<indices.length;i+=3*8192){
      const f=indices.subarray(i,i+3*8192),box=new Box3();
      for(let j=0;j<f.length;j++)box.expandByPoint(point.fromArray(p,3*f[j]));
      add(box,f.length/3,()=>({p,f,surface}));
    }
  });
  function each(x0,y0,z0,x1,y1,z1,visit){
    ++stamp;
    for(const r of regions){
      const {min,max}=r;
      if(min.x>x1||max.x<x0||min.y>y1||max.y<y0||min.z>z1||max.z<z0)continue;
      if(!r.index){
        r.index=tree([r.load()]);
        resident+=r.count;
      }else cache.delete(r);
      cache.add(r);
      r.used=stamp;
      r.index(x0,y0,z0,x1,y1,z1,visit);
    }
    // Never evict a region touched by this cast, even when a single
    // large query spans the entire vessel.
    if(resident>limit)for(const r of cache){
      if(resident<=limit||r.used===stamp)break;
      r.index=null;resident-=r.count;cache.delete(r);
    }
  }
  each.release=()=>{
    for(const r of cache)r.index=null;
    cache.clear();resident=0;
  };
  each.triangles=()=>resident;
  return each;
}

// A static AABB tree in vessel space. The index includes faces parallel to a
// radial ray: end walls, deck edges and building facades are solid too.
function tree(sources) {
  const n=sources.reduce((s,g)=>s+g.f.length/3,0);
  const order=new Uint32Array(n), bounds=new Float32Array(n*6);
  const ids=new Uint32Array(n);
  let count=0;
  sources.forEach(({p,f},m)=>{
    for(let k=0;k<f.length;k+=3) {
      const a=f[k]*3,b=f[k+1]*3,c=f[k+2]*3;
      for(let d=0;d<3;d++) {
        bounds[count*6+d]=Math.min(p[a+d],p[b+d],p[c+d]);
        bounds[count*6+d+3]=Math.max(p[a+d],p[b+d],p[c+d]);
      }
      ids[count]=(m<<20)|k;
      order[count]=count++;
    }
  });
  const levels=[];
  function split(lo,hi,depth) {
    const id=levels.length;
    const box=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];
    const centres=box.slice();
    for(let i=lo;i<hi;i++){
      const t=order[i]*6;
      for(let d=0;d<3;d++){
        const a=bounds[t+d],b=bounds[t+d+3];
        box[d]=Math.min(box[d],a);
        box[d+3]=Math.max(box[d+3],b);
        centres[d]=Math.min(centres[d],a+b);
        centres[d+3]=Math.max(centres[d+3],a+b);
      }
    }
    levels.push(box);
    // Rama's long paving strips span most of the island. Split on the
    // spread of their centres (doubled here), so that adjacent strips
    // are separated even when their longest sides run in parallel.
    // Always test the full conservative bounds above when traversing.
    if(hi-lo>12&&depth<28) {
      let d=0;
      if(centres[4]-centres[1]>centres[3]-centres[0])d=1;
      if(centres[5]-centres[2]>centres[d+3]-centres[d])d=2;
      const mid=(centres[d]+centres[d+3])*.5;
      let cut=lo;
      for(let j=lo;j<hi;j++){
        const key=order[j], p=6*key+d;
        if(bounds[p]+bounds[p+3]<mid){
          order[j]=order[cut];order[cut++]=key;
        }
      }
      if(cut===lo||cut===hi)cut=(lo+hi)>>>1;
      box[6]=split(lo,cut,depth+1);
      box[7]=split(cut,hi,depth+1);
    } else {
      box[6]=~lo;box[7]=hi;
    }
    return id;
  }
  split(0,n,0);
  for(let i=0;i<n;i++)order[i]=ids[order[i]];
  const nodes=new Float32Array(8*levels.length);
  for(let i=0;i<levels.length;i++)nodes.set(levels[i],i*8);
  return query(nodes,order,sources);
}

function query(nodes,order,sources) {
  const stack=new Int32Array(32);
  return function each(x0,y0,z0,x1,y1,z1,visit) {
    let size=1;stack[0]=0;
    while(size){
      const k=stack[--size]*8;
      if(nodes[k]>x1||nodes[k+3]<x0||nodes[k+1]>y1||nodes[k+4]<y0||
          nodes[k+2]>z1||nodes[k+5]<z0)continue;
      const a=nodes[k+6],b=nodes[k+7];
      if(a>=0){
        stack[size++]=a;stack[size++]=b;
      }else for(let j=~a;j<b;j++){
        const key=order[j],g=sources[key>>>20],k=key&0xfffff;
        if(g.berth&&!g.berth.visible)continue;
        visit(g.p,g.f[k]*3,g.f[k+1]*3,g.f[k+2]*3,g.surface);
      }
    }
  };
}

// Continuous separating-axis test against a gravity-aligned body box. Each
// axis gives the interval in time that the projections overlap. Intersect
// all 13 intervals, retaining the earliest hit over all nearby triangles.
export function sweeper(each) {
  let x,y,z,c,s,dx,dy,dz;
  let ax,ay,az,bx,by,bz,cx,cy,cz;
  let enter,exit,nx,ny,nz,result;

  function axis(u,v,w) {
    const a=ax*u+ay*v+az*w,b=bx*u+by*v+bz*w,d=cx*u+cy*v+cz*w;
    const distance=(Math.abs(u)+Math.abs(v))*radius+Math.abs(w)*halfHeight;
    if(distance<1e-19)return true;
    const min=Math.min(a,b,d)-distance,max=Math.max(a,b,d)+distance;
    const velocity=u*dx+v*dy+w*dz;
    if(Math.abs(velocity)<distance*1e-12)return min<0&&max>0;
    const start=(velocity>0?min:max)/velocity;
    const end=(velocity>0?max:min)/velocity;
    if(end<exit)exit=end;
    if(start>enter){
      enter=start;
      const sign=velocity>0?-1:1;
      nx=u*sign;ny=v*sign;nz=w*sign;
    }
    return enter<exit;
  }
  function edge(u,v,w) {
    return axis(0,w,-v)&&axis(-w,0,u)&&axis(v,-u,0);
  }
  function triangle(p,i,j,k,surface=''){
    ax=p[i]-x;bx=p[j]-x;cx=p[k]-x;
    ay=(p[i+2]-z)*c-(p[i+1]-y)*s;
    by=(p[j+2]-z)*c-(p[j+1]-y)*s;
    cy=(p[k+2]-z)*c-(p[k+1]-y)*s;
    az=-(p[i+1]-y)*c-(p[i+2]-z)*s;
    bz=-(p[j+1]-y)*c-(p[j+2]-z)*s;
    cz=-(p[k+1]-y)*c-(p[k+2]-z)*s;
    enter=-Infinity;exit=result.time;
    if(!axis(1,0,0)||!axis(0,1,0)||!axis(0,0,1))return;
    const u=bx-ax,v=by-ay,w=bz-az,l=cx-ax,m=cy-ay,n=cz-az;
    if(!axis(v*n-w*m,w*l-u*n,u*m-v*l))return;
    if(!edge(u,v,w)||!edge(l,m,n)||!edge(cx-bx,cy-by,cz-bz))return;
    if(dx===0&&dy===0&&dz===0){result.time=0;result.surface=surface;return;}
    if(enter< -1e-8||enter>=result.time)return;
    const len=Math.sqrt(nx*nx+ny*ny+nz*nz);
    result.time=Math.max(0,enter);
    result.surface=surface;
    result.x=nx/len;result.side=ny/len;result.up=nz/len;
  }
  // Local coordinates are longitudinal, increasing angle, and towards the axis.
  return function cast(X,angle,r,U,V,W) {
    c=Math.cos(angle);s=Math.sin(angle);
    x=X;y=(r+centre)*c;z=(r+centre)*s;
    dx=U;dy=V;dz=W;
    const endY=y-dy*s-dz*c,endZ=z+dy*c-dz*s;
    const hy=halfHeight*Math.abs(c)+radius*Math.abs(s);
    const hz=halfHeight*Math.abs(s)+radius*Math.abs(c);
    result={time:1,x:0,side:0,up:0,surface:''};
    each(Math.min(x,x+dx)-radius,Math.min(y,endY)-hy,Math.min(z,endZ)-hz,
         Math.max(x,x+dx)+radius,Math.max(y,endY)+hy,Math.max(z,endZ)+hz,triangle);
    return result;
  };
}
