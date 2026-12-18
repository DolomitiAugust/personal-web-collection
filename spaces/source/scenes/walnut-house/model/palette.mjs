import sharp from 'sharp';
import {readFileSync} from 'node:fs';
import {makeSurface} from '../../fourth-floor-milano/model/surface-kit.mjs';

// Read the same veneer that is embedded by textures.mjs. U runs down the
// board. Comparing across the grain isolates dark pores from colour changes.
const size=512;
const scan=await sharp(readFileSync(new URL('materials/black_walnut_veneer_02_diff_1k.jpg',import.meta.url)))
  .greyscale().resize(size,size).raw().toBuffer();
const tone=(x,y)=>scan[((y+size)%size)*size+(x+size)%size];
const clamp=x=>Math.min(1,Math.max(0,x));

export function walnutPalette(add,g){
  const wood={wood:.57,woodTop:.465,woodDark:.605,woodPanel:.63};
  const oil=add('Walnut · hand rubbed oil',size,(x,y)=>{
    const centre=(2*tone(x,y)+tone(x+1,y)+tone(x-1,y))/4;
    const cross=(tone(x,y-3)+tone(x,y+3)+tone(x,y-1)+tone(x,y+1))/4;
    const pore=clamp((cross-centre-1)/13);
    return [255,205+40*pore+.74*(130-centre),255];
  },[]);
  for(const m of g.materials)if(Object.hasOwn(wood,m.name)){
    m.pbrMetallicRoughness.metallicRoughnessTexture={index:oil};
    m.pbrMetallicRoughness.roughnessFactor=wood[m.name];
  }

  // Bead-blasted hardware has a directionless low sheen. Keep chrome clean.
  makeSurface(add,g,{name:'Glass bead satin',size:192,seed:735,
    targets:['aluminium','oxide','brass','Brushed bronze','Satin bronze','Aged brass','Satin nickel','Champagne satin'],
    normal:.31,roughness:.54,color:false,
    sample(u,v,noise){
      const bead=noise(u,v,147),tooth=noise(u,v,65),patina=noise(u,v,6);
      return [255,255,255,.52+.32*bead+.13*tooth,212+37*bead+31*tooth+21*patina,250+9*patina];
    }
  });

  // Follow the actual open-work reeds. Their three orientations, apertures
  // and colour changes already live in the mesh and its vertex colours.
  makeSurface(add,g,{name:'Reed fibres',size:256,seed:98,
    targets:['Woven natural cane','Honey cane spline','Cane binding'],normal:.53,roughness:.78,
    sample(u,v,noise){
      const grain=noise(u,v,155,21)+.61*noise(u+v,v,104,27)+.49*noise(u-v,v,122,32);
      const vein=noise(u,v,21,17),speck=clamp((noise(u,v,112)-.29)*7);
      const value=241+19*grain+15*vein-23*speck;
      return [value+3,value,value-3,.53+.22*grain-.16*speck,206+29*grain+21*vein+25*speck];
    }
  });

  // Stretched cellular islands meet at narrow creases. Their polished crowns
  // and unburnished valleys share the same dye, normal and roughness field.
  const cols=79,rows=97;
  let state=3987;
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const points=Array.from({length:cols*rows},()=>[.1+.8*random(),.1+.8*random()]);
  makeSurface(add,g,{name:'Pull-up saddle hide',size:512,seed:318,
    targets:['saddle','Leather binding','Saddle straps'],normal:.49,roughness:.64,
    sample(u,v,noise){
      const a=u*cols+.53*noise(u,v,15),b=v*rows+.61*noise(u,v,11);
      const ix=Math.floor(a),iy=Math.floor(b);
      let first=9,next=9;
      for(let y=iy-1;y<=iy+1;y++)for(let x=ix-1;x<=ix+1;x++){
        const [dx,dy]=points[(x+cols)%cols+cols*((y+rows)%rows)];
        const dist=(x+dx-a)**2+(y+dy-b)**2;
        if(dist<first){next=first;first=dist}else if(dist<next)next=dist;
      }
      const valley=Math.exp(-4.2*(next-first)),dye=noise(u,v,8,6),pore=noise(u,v,213);
      const value=244+13*dye-19*valley+9*pore;
      return [value+2,value,value-2,.75-.39*valley+.09*pore+.1*dye,176+63*valley-17*dye];
    }
  });
}
