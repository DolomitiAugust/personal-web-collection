import sharp from 'sharp';

// Secondary lobes are deliberately limited to pieces where their response to
// grazing light differs from the substrate. A reader without the optional
// glTF extensions still gets the complete metallic/roughness material.
const layers={
  A: {
    coat:[[/^(woodTop|woodPanel|wood|woodDark)$/, .19,.32],[/^saddle$/, .12,.36]],
    nap:[[/^(sofa|oat|linen)$/, .075,.78]]
  },
  B: {
    coat:[[/^(woodTop|woodPanel)$/, .09,.39]],
    nap:[[/^(sofa|oat|linen|taupe|Soot wool|cushion)$/, .19,.69]]
  },
  C: {
    coat:[[/^(celadon|ceramic)$/, .29,.29]],
    nap:[[/^(linen|sofa|oat|taupe)$/, .085,.85]]
  },
  D: {
    coat:[[/^(celadon|jian|celadonRim)$/, .52,.15],[/^lacquer$/, .37,.19],[/^wood(Top|Panel|Dark)?$/, .16,.37]],
    nap:[[/^(silk|damask|sofa)$/, .16,.45]]
  },
  E: {
    coat:[[/^(marble|ebony)$/, .26,.19],[/^(porcelain|metro|powder-glaze)$/, .37,.16],[/^(walnut|woodTop)$/, .22,.26]],
    nap:[[/^(velvet|wine|rose|powder)$/, .29,.51],[/^(floral|stripe)$/, .11,.65]]
  }
};
function reflectance(g,edition) {
  const used=new Set(g.extensionsUsed);
  for (const m of g.materials) {
    const add=(key,value)=>{
      used.add(key);
      (m.extensions??={})[key]=value;
    };
    for (const [match,strength,blur] of layers[edition].coat) if(match.test(m.name)) {
      add('KHR_materials_clearcoat',{clearcoatFactor:strength,clearcoatRoughnessFactor:blur});
    }
    for (const [match,strength,blur] of layers[edition].nap) if(match.test(m.name)) {
      const color=m.pbrMetallicRoughness.baseColorFactor??[1,1,1];
      // Lighter pile tips with some of the underlying dye left in the highlight.
      const tint=color.slice(0,3).map(c=>+((.22+.78*Math.sqrt(c))*strength).toFixed(4));
      add('KHR_materials_sheen',{sheenColorFactor:tint,sheenRoughnessFactor:blur});
    }
  }
  g.extensionsUsed=[...used];
}

// The builders append images after the geometry. Remove superseded maps
// and renumber only texture references, leaving all accessors unchanged.
// Web encoding reads the original pixels and does its own sizing once.
export async function finishResidence(input,edition,web=false) {
  const bin=await input,offset=28+bin.readUInt32LE(12);
  const g=JSON.parse(bin.toString('utf8',20,offset-8));
  reflectance(g,edition);
  const refs=new Set();
  for(const m of g.materials) for(const prop of [m,m.pbrMetallicRoughness])
    for(const [key,ref] of Object.entries(prop)) if(key.endsWith('Texture')) refs.add(ref);
  const first=g.bufferViews.length-g.images.length;
  if(g.images.some((im,i)=>im.bufferView!==first+i))throw Error('Expected trailing texture views');
  let size=g.bufferViews[first].byteOffset;
  const views=g.bufferViews.splice(first),images=g.images.splice(0),textures=g.textures.splice(0);
  const parts=[bin.subarray(offset,offset+size)],ids=new Map();
  for(const ref of refs) {
    const from=ref.index;
    if(!ids.has(from)) {
      const tex=textures[from],image=images[tex.source],view=views[image.bufferView-first];
      const p=offset+view.byteOffset;
      let bytes=bin.subarray(p,p+view.byteLength);
      if(!web && image.mimeType==='image/png') {
        const jpeg=await sharp(bytes).jpeg({quality:97,chromaSubsampling:'4:4:4'}).toBuffer();
        if(jpeg.length<bytes.length) {bytes=jpeg;image.mimeType='image/jpeg'}
      }
      ids.set(from,g.textures.length);
      g.textures.push({...tex,source:g.images.length});
      g.images.push({...image,bufferView:g.bufferViews.length});
      g.bufferViews.push({buffer:0,byteOffset:size,byteLength:bytes.length});
      const pad=(-bytes.length)&3;
      parts.push(bytes,Buffer.alloc(pad));
      size+=bytes.length+pad;
    }
    ref.index=ids.get(from);
  }
  g.buffers[0].byteLength=size;
  const meta=Buffer.from(JSON.stringify(g)),len=(meta.length+3)&~3;
  const header=Buffer.alloc(28+len,32);
  bin.copy(header,0,0,20);
  header.writeUInt32LE(header.length+size,8);
  header.writeUInt32LE(len,12);
  meta.copy(header,20);
  header.writeUInt32LE(size,20+len);
  header.write('BIN\0',24+len);
  return Buffer.concat([header,...parts]);
}
