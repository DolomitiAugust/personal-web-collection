import * as T from './vendor/three.module.min.js';
import {randomStream} from './surfaces.js?v=8';
import {atlasPlain} from './patina.js?v=31';

// A second, metre-scale layer keeps the near ground legible without
// replacing each of the kilometre-scale maps with an enormous texture.
function grain(){
  const size=768, random=randomStream(5204);
  const pixels=new Uint8Array(size*size);
  const tiles=Array.from({length:32},()=>random()*18);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=i%192, y=j%96;
    const speckle=(random()-.5)*35;
    let grey=193+tiles[Math.floor(j/96)*4+Math.floor(i/192)]+speckle;
    if(x<2||y<2)grey=62;
    else if(x===2||y===2)grey=255;
    else if((x===6||x===187)&&y>12&&y<24)grey=103;
    else if((x===5||x===186)&&y>12&&y<24)grey=241;
    pixels[j*size+i]=grey;
  }
  const t=new T.DataTexture(pixels,size,size,T.RedFormat);
  t.wrapT=t.wrapS=T.RepeatWrapping;
  t.anisotropy=4;
  t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;
  t.needsUpdate=true;
  return t;
}
export function detail(vessel){
  // Only the diagram uses this single-channel tile. Entering the walk
  // directly should build neither its pixels nor its mipmap chain.
  let plates;
  const types=new Map();
  vessel.traverse(m=>{
    if(!m.isMesh||m.isInstancedMesh||!m.material.isMeshStandardMaterial)return;
    if(m.name==='Cylindrical Sea')types.set(m.material,'water');
    else if(m.name.endsWith('plain'))types.set(m.material,'plain');
    else if(m.name==='Bowl cladding')types.set(m.material,'ground');
    else if(m.name==='new-york-paving')types.set(m.material,'paving');
    else if(m.userData.district)types.set(m.material,/^(paris|new-york)-/.test(m.name)?'satin':'alloy');
  });
  for(const [material,type] of types){
    if(type==='plain'||type==='paving'){atlasPlain(material,type==='paving');continue;}
    material.customProgramCacheKey=()=>type;
    material.onBeforeCompile=shader=>{
      shader.uniforms.detailSheet={value:type==='water'?material.map:(plates??=grain())};
      // All of these meshes share the ship's local coordinates.
      shader.vertexShader='varying vec3 hullPoint;\n'+shader.vertexShader
        .replace('#include <begin_vertex>','#include <begin_vertex>\n hullPoint=position;');
      const dye=type==='water'
        ? `vec2 ripple=vec2(p.x*.42,p.y*.09);
           float v=texture2D(detailSheet,ripple).g;
           float u=texture2D(detailSheet,vec2(ripple.x*2.9,ripple.y*3.8)).g;
           float value=.74+v*4.+u*1.75;`
        : `vec3 weights=abs(cross(dFdx(p),dFdy(p)));
           weights=weights*weights;
           weights/=max(1.e-18,weights.x+weights.y+weights.z);
           vec3 finish=vec3(texture2D(detailSheet,p.yz).r,texture2D(detailSheet,p.xz).r,texture2D(detailSheet,p.xy).r);
           float value=dot(finish,weights)*1.235;
           ${type==='satin'?'value=mix(1.,value,.25+.28*weights.z);':''}`;
      shader.fragmentShader='varying vec3 hullPoint;\nuniform sampler2D detailSheet;\n'+shader.fragmentShader
        .replace('#include <color_fragment>',`#include <color_fragment>
          float visibleDetail=1.-smoothstep(.12,.8,length(vViewPosition));
          if(visibleDetail>0.){
            vec3 p=vec3(hullPoint.x,atan(hullPoint.z,-hullPoint.y)*8.,8.-length(hullPoint.yz))*62.5;
            ${dye}
            diffuseColor.rgb*=mix(1.,value,visibleDetail);
          }`);
    };
  }
}
