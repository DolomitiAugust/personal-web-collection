import * as THREE from './vendor/three.module.min.js';

// A periodic data tile: R = base reflectance, G = relief, B = runoff,
// A = fine grain. All four channels are linear, including the alpha channel.
function makeTile() {
  const n=512, mask=n-1, data=new Uint8ClampedArray(n*n*4);
  let seed=298617;
  const rnd=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const at=(x,y)=>4*((y&mask)*n+(x&mask));
  const stain=new Float32Array(n*n);
  // Interpolate a few sparse periodic lattices just once on the CPU.
  function wash(width,height,amount){
    const cols=n/width, rows=n/height;
    const f=Float32Array.from({length:cols*rows},()=>rnd()-.5);
    for(let y=0;y<n;y++){
      const j=Math.floor(y/height), top=j*cols, bot=((j+1)%rows)*cols;
      const t=(y%height)/height, v=t*t*(3-2*t);
      for(let x=0;x<n;x++){
        const i=Math.floor(x/width), k=(i+1)%cols;
        const s=(x%width)/width, u=s*s*(3-2*s);
        const a=f[top+i]*(1-u)+f[top+k]*u, b=f[bot+i]*(1-u)+f[bot+k]*u;
        stain[y*n+x]+=(a*(1-v)+b*v)*amount;
      }
    }
  }
  wash(64,64,66);wash(16,16,42);wash(4,64,42);wash(1,16,25);

  // The plates run in staggered courses. Avoid a repeating square floor grid.
  for (let row=0;row<5;row++){
    const low=[0,87,219,296,416][row], high=[87,219,296,416,512][row];
    const start=Math.floor(rnd()*n);
    for(let k=0;k<n;){
      let w=64+Math.floor(rnd()*125);
      if(n-k-w<56)w=n-k;
      const tone=(rnd()-.5)*25, lip=rnd()<.24?1:0;
      for(let y=low;y<high;y++){
        const brush=(rnd()-.5)*17;
        for(let x=0;x<w;x++){
          const id=at(start+k+x,y);
          const u=x===0||y===low, d=Math.min(x,w-x,y-low,high-y);
          let pigment=174+tone, height=128;
          if(u) {pigment=51; height=30;}
          else if(d===1){pigment=116; height=92;}
          else if(d===2){pigment=204; height=141;}
          else if(lip && x===6) {pigment=116; height=101;}
          const grain=(rnd()+rnd()-1);
          data[id]=pigment+grain*15;
          data[id+1]=height+grain*7;
          data[id+2]=133+stain[id/4]+grain*13;
          data[id+3]=128+grain*69+brush;
        }
      }
      k+=w;
    }
    // Narrow tracks below drip edges fade out at different heights.
    for(let j=0;j<32;j++){
      const x=Math.floor(rnd()*n), length=5+Math.floor(rnd()**2*81);
      for(let y=0;y<length;y++){
        const q=(1-y/length)*(34+rnd()*64);
        data[at(x,high-y)+2]-=q;
        data[at(x+1,high-y)+2]-=q*.36;
      }
    }
  }
  for(let j=0;j<220;j++){
    const x=Math.floor(rnd()*n), y=Math.floor(rnd()*n);
    const slope=rnd()-.5, size=Math.floor(1+rnd()**2*25);
    for(let i=0;i<size;i++){
      const id=at(x+i,y+Math.round(i*slope));
      data[id+3]-=52;data[id+1]-=9;
      data[at(x+i,y+Math.round(i*slope)+1)+3]+=24;
    }
  }
  const t=new THREE.DataTexture(new Uint8Array(data.buffer),n,n);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.generateMipmaps=true;
  t.minFilter=THREE.LinearMipmapLinearFilter;
  t.magFilter=THREE.LinearFilter;
  t.anisotropy=2;
  t.needsUpdate=true;
  return t;
}

// Tile repeats around 16π km, joint contrast, weathering, relief in metres.
// Paris has a satin finish without visible construction joints.
const settings={
  city:      [1536,1.00,.93,.033],
  plain:     [3072, .00,.65,.000],
  paris:     [1536, .00,.38,.000],
  bowl:      [ 768, .65,.71,.032],
  machinery: [4096, .95,.83,.014]
};

const finish=`
{
  vec3 localPoint=vFinishWorld;
  vec3 localNormal=normal*mat3(viewMatrix);
  float radialDistance=length(localPoint.yz);
  // On the cylinder, "down" points away from the spindle, including on
  // vertical tower faces far from the bottom of the current view.
  if(radialDistance>5.0){
    vec2 axis=localPoint.yz/radialDistance;
    vec2 tangent=vec2(axis.y,-axis.x);
    localNormal=vec3(localNormal.x,dot(localNormal.yz,tangent),-dot(localNormal.yz,axis));
    localPoint=vec3(localPoint.x,8.*atan(axis.y,-axis.x),8.-radialDistance);
  }

  vec3 p=localPoint*finishSettings.x;
  vec3 w=localNormal*localNormal;
  w*=w;
  w*=w;
  w/=max(1.e-5,w.x+w.y+w.z);
  vec4 base=texture2D(finishTile,p.yz)*w.x+
            texture2D(finishTile,p.xz)*w.y+
            texture2D(finishTile,p.xy)*w.z;
  // Two octave offsets break up repetitions without another pair of
  // triplanar projections. Only the non-panel channels are reused.
  vec2 uv=w.z>max(w.x,w.y)?p.xy:(w.y>w.x?p.xz:p.yz);
  vec4 scuff=texture2D(finishTile,uv*6.625+vec2(.213,.741));
  vec4 wash=texture2D(finishTile,uv*.2734375+vec2(.41,.19));
  // Larger courses and run-off stains remain visible across an avenue.
  float axisWeight=smoothstep(.50,.83,max(w.x,max(w.y,w.z)));
  float scale=1.-smoothstep(.75,3.,length(vViewPosition));
  vec4 course=texture2D(finishTile,uv*.125+vec2(.23,.43));
  float large=(course.r-.667)*finishSettings.y+(course.b-.52)*.83*finishSettings.z;
  diffuseColor.rgb*=max(.36,1.+large*scale*axisWeight);
  float focus=1.-smoothstep(.015,.24,length(vViewPosition));
  float wear=((base.b-.51)*.81+(wash.b-.51)*1.22*axisWeight)*(.46+.54*focus);
  float grain=(scuff.a-.5)*.66*axisWeight+(base.a-.5)*.25;
  float nearWeight=1.-smoothstep(.10,1.35,length(vViewPosition));
  float patina=(base.r-.672)*finishSettings.y+
               (wear*1.25+grain)*finishSettings.z;
  diffuseColor.rgb*=max(.19,1.+patina*nearWeight);
  totalEmissiveRadiance*=max(.3,1.+patina*.72*nearWeight);
  roughnessFactor=clamp(roughnessFactor+
    nearWeight*((grain*.83-wear*.51)*finishSettings.z-
    (base.r-.672)*finishSettings.y*.28),.08,1.);

  // Screen-space surface gradient. Match physical units to the relief map
  // and bound the slope on silhouettes and tiny projected triangles.
  vec3 dx=-dFdx(vViewPosition)*1000., dy=-dFdy(vViewPosition)*1000.;
  float h=(base.g-.5)*finishSettings.w+grain*.00086*finishSettings.z;
  vec3 a=cross(dy,normal), b=cross(normal,dx);
  float area=dot(dx,a);
  vec3 slope=(dFdx(h)*a+dFdy(h)*b)*sign(area)/max(abs(area),1.e-9);
  normal=normalize(normal-nearWeight*slope*inversesqrt(1.+8.*dot(slope,slope)));
}
`;

// Chapter 9 shows a road and two fine traces between towns. Plot a
// conjectural alignment from Paris round the head of the light valley to
// London. Distances are in km on the unwrapped cylinder. The southern
// plain carries a separate pale curve. All are flush with the surface.
const paths=`
{
  float s=abs(vFinishWorld.x)-5.;
  float theta=atan(vFinishWorld.z,vFinishWorld.y);
  float arc=mod(theta,6.28318530718)*8.;
  float d=abs(s-.73-.37*cos(theta*3.+.4));
  if(vFinishWorld.x<0.){
    vec2 corner=vec2(s-11.75,arc-24.382741);
    if(arc<12.2)d=1.;
    else if(corner.y<=0.){
      float t=3.141592654*(arc-12.2)/12.182741;
      float slope=.99281*sin(t);
      d=abs(s-4.8-3.85*(1.-cos(t)))*inversesqrt(1.+slope*slope);
    }else if(corner.x>0.)d=abs(length(corner)-.75);
    else d=length(vec2(min(s-7.,0.),arc-25.132741));
  }
  float aa=max(.0001,.6*fwidth(d));
  float path=1.-smoothstep(.015-aa,.015+aa,d);
  float tracks=1.-smoothstep(.00024-aa,.00024+aa,abs(d-.0035));
  tracks*=1.-smoothstep(.0004,.002,aa);
  float fade=min(1.,.023/aa);
  vec3 stone=vec3(.57,.55,.48)*(1.-.88*tracks*step(vFinishWorld.x,0.));
  diffuseColor.rgb=mix(diffuseColor.rgb,stone,path*fade*.82);
  roughnessFactor=mix(roughnessFactor,.56,path*fade);
}
`;

// In the cutaway there is no atmosphere pass. Bake a soft pool of light
// around each trench in the same world coordinates as its luminous floor.
export function atlasPlain(material){
  material.customProgramCacheKey=()=>'rama-atlas-plain';
  material.onBeforeCompile=shader=>{
    const header='varying vec3 vFinishWorld;\n';
    shader.vertexShader=header+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vFinishWorld=position;');
    shader.fragmentShader=header+shader.fragmentShader.replace('#include <normal_fragment_maps>',
      '#include <normal_fragment_maps>\n'+paths+`
      {
        float a=atan(vFinishWorld.z,vFinishWorld.y);
        float lateral=(mod(a+.125,2.0943951)-1.04719755)*length(vFinishWorld.yz);
        float d=length(vec2(max(0.,abs(abs(vFinishWorld.x)-11.5)-5.),lateral));
        float spill=1./(1.+d*d*3.);
        float rim=1.-smoothstep(17.,20.,abs(vFinishWorld.x));
        diffuseColor.rgb*=vec3(.35,.385,.42)*(.58+.42*rim)+spill*.56;
        totalEmissiveRadiance=totalEmissiveRadiance*.42+vec3(.15,.22,.25)*spill;
      }`);
  };
}

export function createPatina() {
  const tile=makeTile();
  return function apply(material,type){
    const [count,joint,weather,relief]=settings[type]||settings.city;
    const profile=new THREE.Vector4(count/(16*Math.PI),joint,weather,relief);
    material.customProgramCacheKey=()=>type==='plain'?'rama-plain':'rama-patina-1';
    material.onBeforeCompile=shader=>{
      shader.uniforms.finishTile={value:tile};
      shader.uniforms.finishSettings={value:profile};
      shader.vertexShader='varying vec3 vFinishWorld;\n'+shader.vertexShader
        .replace('#include <project_vertex>',
          '#include <project_vertex>\n vFinishWorld=(modelMatrix*vec4(transformed,1.)).xyz;');
      shader.fragmentShader='varying vec3 vFinishWorld;\nuniform vec4 finishSettings;\nuniform sampler2D finishTile;\n'+
        shader.fragmentShader.replace('#include <normal_fragment_maps>',
          '#include <normal_fragment_maps>\n'+finish+(type==='plain'?paths:''));
    };
    material.needsUpdate=true;
  };
}

// The light strips on the tanks are up to fifteen metres tall. Resolve
// the louvres close to the eye and integrate them into a line at distance.
export function diffuser(material,station){
  material.color.setRGB(...(station?[.66,.46,.41]:[.68,.45,.26]));
  material.customProgramCacheKey=()=>'rama-diffuser';
  material.onBeforeCompile=shader=>{
    const header='varying vec3 lampPoint;\n';
    shader.vertexShader=header+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n lampPoint=position;');
    shader.fragmentShader=header+`
      float grille(float q,float spacing) {
        float w=max(.002,fwidth(q)*.5);
        float bar=smoothstep(spacing-w,spacing+w,abs(fract(q)-.5));
        return mix(bar,1.-2.*spacing,smoothstep(.12,.45,w));
      }
    `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float height=(8.-length(lampPoint.yz))*1000.;
      float arc=8000.*atan(lampPoint.z,-lampPoint.y);
      float ribs=grille(arc/11.,.067)*grille(lampPoint.x*88.,.045);
      float panel=grille(height/2.4,.155);
      float slots=grille(height*2.5,.095);
      diffuseColor.rgb*=.04+1.55*ribs*panel*slots;
    `);
  };
}
