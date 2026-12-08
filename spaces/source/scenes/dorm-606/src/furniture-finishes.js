import * as THREE from 'three';

function surfaceMap(wood) {
  const w=wood?256:128,h=wood?512:256,pixels=new Uint8Array(w*h*4);
  let seed=11293;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
    const u=x/w, v=y/h, tau=2*Math.PI;
    let shade;
    if (wood) {
      // Long grain wanders around a figured patch in the veneer. All waves tile.
      const quarter = Math.cos(tau*(u-.22)) * .5 + .5;
      const bend = .043 * Math.sin(tau*v) + .016 * Math.sin(tau*(2*v+u));
      const grain = u + bend*quarter + .0035*Math.sin(tau*(3*u+v));
      const growth = tau*(15*grain + .20*Math.sin(tau*(2*grain-v)));
      const latewood = Math.pow(.5+.5*Math.cos(growth), 8);
      const curl = Math.cos(tau*(2*u-v)) * Math.sin(tau*(u+v));
      const pore = rand();
      shade = 239 + 5.3*curl + 4.7*Math.sin(tau*grain*3) - 13*latewood
        + 2.4*Math.sin(tau*(73*grain+v)) + (pore-.5)*5 - (pore>.985 ? 10 : 0);
    } else {
      shade = 243+5*Math.cos(tau*x/4)*Math.cos(tau*y/4)+6*(rand()-.5);
    }
    const k=(x+w*y)*4;
    pixels[k]=Math.round(shade); pixels[k+1]=Math.round(shade-(wood?1.5:0));
    pixels[k+2]=Math.round(shade-(wood?4:0)); pixels[k+3]=255;
  }
  const t=new THREE.DataTexture(pixels,w,h,THREE.RGBAFormat);
  t.name=wood?'Maple veneer':'Woven textile';
  t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.magFilter=THREE.LinearFilter; t.minFilter=THREE.LinearMipmapLinearFilter;
  t.generateMipmaps=true; t.needsUpdate=true; return t;
}
export const woodMap=surfaceMap(true), clothMap=surfaceMap(false);
