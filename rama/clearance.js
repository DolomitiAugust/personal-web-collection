import {poleX,bowlDepth} from './poles.js?v=4';

export const limits=[-poleX+.02,poleX-.15];
const tau = Math.PI * 2;
// Each cell indexes candidates, not a sampled height. Narrow stairways,
// parapets and the actual gaps between buildings survive the coarse grid.
const columns = 384, rows = 400;
const row = x => Math.floor((x + 25) * 8);
const column = a => (Math.round(a * (columns/tau)) % columns + columns) % columns;
const faceStride = 1 << 20;

// The long primary horn is a ceiling when travelling on the south wall.
// Bound it in 5 m axial slices, including its ribs. On each clipped edge
// the Euclidean radius is bounded above by linear interpolation.
const tip = poleX-5, slices = 200;
function includeEdge(horn,p,i,j) {
  if (p[i]>p[j]) { const k=i; i=j; j=k; }
  const x0=(p[i]-tip)*slices, x1=(p[j]-tip)*slices;
  const r0=Math.hypot(p[i+1],p[i+2]), r1=Math.hypot(p[j+1],p[j+2]);
  for (let k=Math.floor(x0); k<=x1; k++) {
    const x=r1>r0 ? Math.min(k+1,x1) : Math.max(k,x0);
    const r=x1===x0 ? Math.max(r0,r1) : r0+(r1-r0)*(x-x0)/(x1-x0);
    if (r>horn[k]) horn[k]=r;
  }
}

// Regular geometry is already in the vessel's local space. Only the box
// instances use transforms, with their local Y normal to the cylinder.
function indexGeometry(groups) {
  const meshes=[], faces=[], positions=[];
  let capacity=0, boxCount=0, largest=0;
  for (const g of groups) g.traverse(m=>{
    if (!m.isMesh || m.name==='Light spill' || m.name==='Outer barrel') return;
    if (m.isInstancedMesh) boxCount+=m.count;
    else {
      capacity+=m.geometry.index.count/3;
      largest=Math.max(largest,m.geometry.attributes.position.count);
    }
    meshes.push(m);
  });

  // Two passes build a compact array of references. Existing position and
  // index buffers stay shared with the renderer, including the removable arc.
  const bounds=new Int16Array(4*(capacity+boxCount));
  const ids=new Int32Array(capacity+boxCount);
  const offsets=new Uint32Array(rows*columns+1);
  const boxes=new Float32Array(boxCount*6);
  const angles=new Uint16Array(largest), horn=new Float32Array(5*slices+1);
  let count=0, box=0;
  function insert(id,minX,maxX,lo,hi) {
    const a=row(minX), b=row(maxX);
    const k=count*4;
    ids[count++]=id;
    bounds[k]=a; bounds[k+1]=b; bounds[k+2]=lo; bounds[k+3]=hi;
    for (let i=a;i<=b;i++)
      for (let j=lo;j<=hi;j++) offsets[i*columns+(j<columns ? j : j-columns)]++;
  }
  for (const m of meshes) {
    if (m.isInstancedMesh) {
      const v=m.instanceMatrix.array;
      for (let j=0;j<16*m.count;j+=16) {
        const y=v[j+13], z=v[j+14], r=Math.sqrt(y*y+z*z);
        if (r>9) continue; // exterior joints on the removable arc
        const near=r-Math.hypot(v[j+5],v[j+6])/2;
        const half=Math.hypot(v[j+9],v[j+10])/2;
        const x0=v[j+12]-v[j]/2, x1=v[j+12]+v[j]/2;
        const a=Math.atan2(z,y), extent=Math.atan2(half,near);
        const lo=column(a-extent), hi=column(a+extent);
        boxes[box]=x0; boxes[box+1]=x1;
        boxes[box+2]=y/r; boxes[box+3]=z/r;
        boxes[box+4]=near; boxes[box+5]=half;
        insert(~box,x0,x1,lo,hi<lo ? hi+columns:hi);
        box+=6;
      }
      continue;
    }
    const p=m.geometry.attributes.position.array, f=m.geometry.index.array;
    const base=faces.length*faceStride;
    faces.push(f); positions.push(p);
    for (let i=0;i<p.length;i+=3) angles[i/3]=column(Math.atan2(p[i+2],p[i+1]));
    for (let k=0;k<f.length;k+=3) {
      const i=f[k]*3, j=f[k+1]*3, l=f[k+2]*3;
      const minX=Math.min(p[i],p[j],p[l]), maxX=Math.max(p[i],p[j],p[l]);
      if (minX>limits[1] || maxX<limits[0]) continue;
      if (minX>=tip-1.e-5 && p[i+1]**2+p[i+2]**2<1) {
        includeEdge(horn,p,i,j); includeEdge(horn,p,j,l); includeEdge(horn,p,l,i);
        continue;
      }
      if (minX===maxX) continue; // radial ray parallel to the face
      let a=angles[f[k]], b=angles[f[k+1]], c=angles[f[k+2]];
      // Unwrap the short span of any triangle crossing the 0° seam.
      if (Math.max(a,b,c)-Math.min(a,b,c)>columns/2) {
        if (a<columns/2) a+=columns;
        if (b<columns/2) b+=columns;
        if (c<columns/2) c+=columns;
      }
      insert(base+k,minX,maxX,Math.min(a,b,c),Math.max(a,b,c));
    }
  }
  let total=0;
  for (let i=0;i<offsets.length;i++) offsets[i]=(total+=offsets[i]);
  const refs=new Int32Array(total);
  for (let k=0;k<count;k++) {
    const q=k*4;
    for (let i=bounds[q];i<=bounds[q+1];i++)
      for (let j=bounds[q+2];j<=bounds[q+3];j++)
        refs[--offsets[i*columns+(j<columns ? j : j-columns)]]=ids[k];
  }
  return {offsets,refs,boxes,faces,positions,horn};
}

// Project the triangle onto (axial, tangential) coordinates. Barycentric
// weights at the origin give the exact radial depth of the intersection.
function hit(p,f,k,x,cos,sin) {
  const i=f[k]*3, j=f[k+1]*3, l=f[k+2]*3;
  const a=p[i]-x, b=p[j]-x, c=p[l]-x;
  if ((a>0 && b>0 && c>0) || (a<0 && b<0 && c<0)) return Infinity;
  const u=cos*p[i+2]-sin*p[i+1], v=cos*p[j+2]-sin*p[j+1], w=cos*p[l+2]-sin*p[l+1];
  const s=b*w-c*v, t=c*u-a*w, r=a*v-b*u;
  const d=s+t+r;
  if (Math.abs(d)<1e-14 || Math.min(s,t,r)<-1e-13 && Math.max(s,t,r)>1e-13) return Infinity;
  return (cos*(s*p[i+1]+t*p[j+1]+r*p[l+1])+sin*(s*p[i+2]+t*p[j+2]+r*p[l+2]))/d;
}

// Fallback for numerical gaps exactly on a shared edge.
function plain(data) {
  const north=data.projection.referenceRadius, sea=north+data.sea.northCliff;
  const south=sea-data.sea.southCliff, coast=data.sea.width/2;
  const lights=data.lights, start=coast+lights.shoreGap;
  const az=data.stairs.angles.map(a=>a*tau/360+lights.relativeToStairsX/north);
  return (x,a)=>{
    const d=Math.abs(x), r=x<0?north:south;
    if (d>20) return r*Math.sqrt(Math.max(0,1-((d-20)/bowlDepth)**2));
    if (d<coast) return sea;
    if (d<coast+.004) return r-.0003;
    if (d>=start && d<=start+lights.length) {
      for (const angle of az) {
        const diff=Math.abs(Math.atan2(Math.sin(a-angle),Math.cos(a-angle)));
        if (diff*r<lights.width/2) return r+lights.depth;
        if (diff*r<lights.width/2+.01) return r-.002;
      }
    }
    return r;
  };
}

export function makeClearance(data,vessel) {
  const groups=[vessel.getObjectByName('Interior'),vessel.getObjectByName('Removable arc')];
  const {offsets,refs,boxes,faces,positions,horn}=indexGeometry(groups);
  const ground=plain(data);
  function clearance(x,angle) {
    const cell=row(x)*columns+column(angle);
    const cos=Math.cos(angle), sin=Math.sin(angle);
    let best=Infinity;
    for (let i=offsets[cell],end=offsets[cell+1];i<end;i++) {
      const id=refs[i];
      if (id<0) {
        const k=~id;
        if (x<boxes[k] || x>boxes[k+1]) continue;
        const c=boxes[k+2], s=boxes[k+3], r=boxes[k+4]/(c*cos+s*sin);
        if (r<best && Math.abs(r*(c*sin-s*cos))<=boxes[k+5]) best=r;
      } else {
        const m=id>>>20;
        const r=hit(positions[m],faces[m],id-m*faceStride,x,cos,sin);
        if (r>0 && r<best) best=r;
      }
    }
    if (!Number.isFinite(best)) best=Math.min(best,ground(x,angle));
    return best;
  }
  clearance.minRadius=x=>horn[Math.floor((x-tip)*slices)] || 0;
  return clearance;
}
