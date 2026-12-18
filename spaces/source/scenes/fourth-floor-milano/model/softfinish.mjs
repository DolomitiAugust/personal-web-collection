export const clothLabel = /cushion|pillow|linen(?! label)|welt|seam|throw(?!n)|knit|rug|fringe|hem|headboard|duvet|seat|upholstery|piping|lumbar|cotton|towel|dobby|selvedge|strap|lining|knotted edge|inlaid stripe|woven transverse|envelopingback|wovenbasket/i;
export const milanoClothLabel = new RegExp(clothLabel.source+'|backrest|bolster|upholstered|woven border|mattress|whipstitched|sewn olive|cast pleat|wool perimeter|suede pad|drum stool|curving uphol','i');
// The same palette is used on upholstery, books, glazed ceramics and plants.
// Separate the GLTF bindings only. Reused position/index buffers stay shared.
export function isolateCloth(g,milano=false) {
  const shared = new Set(['linen','oat','olive','pine','sage','taupe','fabric']);
  if(milano)for(const name of ['cushion','slate','honey'])shared.add(name);
  const fabric = milano?milanoClothLabel:clothLabel;
  const solids = new Map(), clothMeshes = new Set(), clothMaterials = new Set();
  const hardNodes=[];
  for (const node of g.nodes) {
    if (node.mesh == null) continue;
    const source = g.meshes[node.mesh];
    if (!source.primitives.some(p=>shared.has(g.materials[p.material]?.name))) continue;
    if (fabric.test(node.name)) {
      clothMeshes.add(node.mesh);
      for (const p of source.primitives) clothMaterials.add(p.material);
    } else hardNodes.push(node);
  }
  const variants=new Map();
  for (const node of hardNodes) {
    const id=node.mesh;
    if (!variants.has(id)) {
      const source=g.meshes[id];
      const primitives=source.primitives.map(p=>{
        const k=p.material,m=g.materials[k];
        if (!m) return p;
        if (!solids.has(k) && shared.has(m.name)) {
          const solid={...m,name:m.name+'-solid',pbrMetallicRoughness:{...m.pbrMetallicRoughness}};
          delete solid.normalTexture;
          if (clothMaterials.has(k)) solids.set(k,g.materials.push(solid)-1);
          else {g.materials[k]=solid; solids.set(k,k);}
        }
        return {...p,material:solids.get(k)??k};
      });
      if (clothMeshes.has(id)) variants.set(id,g.meshes.push({...source,primitives})-1);
      else {source.primitives=primitives; variants.set(id,id);}
    }
    node.mesh=variants.get(id);
  }
}

export function softFinish(add,g,milano=false) {
  isolateCloth(g,milano);
  let seed=32491;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648)-1;
  // Periodic fields stretch along individual yarns, with longer warp slubs.
  function field(w,h,size) {
    const values=Float32Array.from({length:w*h},random);
    return (x,y)=>{
      const u=x*w/size,v=y*h/size,i=Math.floor(u),j=Math.floor(v);
      const a=u-i,b=v-j,k=(i+1)%w,l=(j+1)%h;
      const p=values[i+w*j]*(1-a)+values[k+w*j]*a;
      const q=values[i+w*l]*(1-a)+values[k+w*l]*a;
      return p*(1-b)+q*b;
    };
  }
  function linen(name,size,materials,light) {
    const warp=field(size/2,18,size),weft=field(24,size/2,size);
    const yarn=field(size/8,size/8,size),mottle=field(17,15,size);
    const tension=field(23,17,size);
    add(name,size,(x,y)=>{
      const twist=tension(x,y),a=warp(x,y),b=weft(x,y);
      const slub=Math.min(0,a+.43)**2+Math.min(0,b+.43)**2;
      const cross=Math.sin(Math.PI*(x+y+twist)/2);
      const thread=light?9*a+3*b:7*a+7*b;
      const value=thread+5*yarn(x,y)+2.8*mottle(x,y)-37*slub+3*cross+6*random();
      return 241+(light ? .59 : 1)*value;
    },materials);
  }
  linen('Oatmeal slub linen',512,milano?['linen','oat','olive','pine','sage']:['sofa','linen','oat','olive','pine','sage','taupe','fabric'],false);
  linen('Flax voile',320,['curtain'],true);

  // Half-metre swatch of short wool pile. The shallow rib changes direction
  // every 3 cm. Irregular tufts break up the repeat at oblique viewing angles.
  const size=512, wool=['rug','darkRug'], height=new Float32Array(size*size);
  const nap=field(41,163,size),pile=field(176,157,size),dye=field(14,10,size);
  const drift=field(33,27,size);
  add('Wool melange',size,(x,y)=>{
    const q=x%64, rib=Math.abs(q-32);
    const twill=Math.cos(Math.PI*(y+.72*rib+1.4*drift(x,y))/4);
    const tuft=pile(x,y), fuzz=random(), fiber=nap(x,y);
    height[x+y*size]=.24*twill+.56*tuft+.38*fiber+.16*fuzz;
    return 240+3.2*twill+10.2*tuft+6.2*fiber+6.8*fuzz+3*dye(x,y);
  },wool);
  const h=(x,y)=>height[(x&511)+size*(y&511)];
  const index=add('Sheared wool nap',size,(x,y)=>{
    const dx=Math.round(11*(h(x-1,y)-h(x+1,y)))*2;
    const dy=Math.round(11*(h(x,y+1)-h(x,y-1)))*2;
    return [128+dx,128+dy,128+Math.sqrt(127**2-dx*dx-dy*dy)];
  },[]);
  for (const m of g.materials) if (wool.includes(m.name)) m.normalTexture={index,scale:.85};
}
