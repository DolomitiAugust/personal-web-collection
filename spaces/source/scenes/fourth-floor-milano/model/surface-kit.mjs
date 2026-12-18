// Periodic lattice noise. The lattice wraps separately on each axis, even for
// negative coordinates, so long fibres can be bent across the tile boundary.
function field(seed) {
  const a=Float32Array.from({length:65536},()=>
    ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5);
  return (u,v,w,h=w)=>{
    const x=u*w,y=v*h,i=Math.floor(x),j=Math.floor(y);
    const s=x-i,t=y-j,f=s*s*(3-2*s),b=t*t*(3-2*t);
    const x0=(i%w+w)%w,y0=(j%h+h)%h,x1=(x0+1)%w,y1=(y0+1)%h;
    const at=(x,y)=>a[(x+257*y)&65535];
    return (at(x0,y0)*(1-f)+at(x1,y0)*f)*(1-b)+(at(x0,y1)*(1-f)+at(x1,y1)*f)*b;
  };
}

// Bake the same swatch into sRGB, a tangent-space normal and linear glTF G/B
// roughness and metalness. One sample per pixel keeps pores and highlights aligned.
export function makeSurface(add,g,{name,targets,size=384,seed=1,normal=0,roughness=0,color=true,sample}) {
  const materials=g.materials.filter(m=>targets.includes(m.name));
  if (!materials.length) return;
  const noise=field(seed),n=size;
  const rgb=color && new Uint8ClampedArray(n*n*3);
  const z=normal && new Float32Array(n*n);
  const mr=roughness && new Uint8ClampedArray(n*n*2);
  for (let y=0,k=0;y<n;y++) for (let x=0;x<n;x++,k++) {
    const [r,g,b,h,q,m=255]=sample(x/n,y/n,noise,x,y);
    if (!Number.isFinite((rgb?r+g+b:0)+(z?h:0)+(mr?q+m:0))) throw Error(name+' invalid sample at '+x+','+y);
    if (rgb) {rgb[k*3]=r;rgb[k*3+1]=g;rgb[k*3+2]=b}
    if (z) z[k]=h;
    if (mr) {mr[k*2]=q;mr[k*2+1]=m}
  }
  if (rgb) add(name,n,(x,y)=>{
    const i=(x+y*n)*3;
    return [rgb[i],rgb[i+1],rgb[i+2]];
  },targets);
  if (z) {
    const height=(x,y)=>z[(x+n)%n+((y+n)%n)*n];
    const index=add(name+' normal',n,(x,y)=>{
      const dx=height(x-1,y)-height(x+1,y),dy=height(x,y+1)-height(x,y-1);
      const k=127/Math.sqrt(1+dx*dx+dy*dy);
      return [128+k*dx,128+k*dy,128+k];
    },[]);
    for (const m of materials) m.normalTexture={index,scale:normal};
  }
  if (mr) {
    const index=add(name+' response',n,(x,y)=>{
      const i=(x+y*n)*2;
      return [255,mr[i],mr[i+1]];
    },[]);
    for (const m of materials) {
      const p=m.pbrMetallicRoughness;
      p.roughnessFactor=roughness;
      p.metallicRoughnessTexture={index};
    }
  }
}
