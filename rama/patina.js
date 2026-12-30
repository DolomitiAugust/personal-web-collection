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
  sealed:    [1024, .00,.58,.000],
  paving:    [3072, .00,.75,.000],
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

  // Preserve the large field pattern at altitude without making every
  // patch of plain read as a separate tile. Beyond three km the fine
  // machined finish is subpixel, even in the field glass.
  float viewRange=length(vViewPosition);
  if(finishSettings.w==0.&&finishSettings.x>52.){
    float distant=smoothstep(1.5,10.,viewRange);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.198,.201,.19),.32*distant);
  }
  if(viewRange<3.1){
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

  // A broad satin lobe plus fine parallel tooling. Trace a single
  // reflection ray onto the cylinder carrying the six valley lights;
  // brightness follows the existing power slider, even on a cold start.
  if(metalnessFactor>.15&&viewRange<.30){
    float close=1.-smoothstep(.004,.30,viewRange);
    vec4 brushed=texture2D(finishTile,uv*vec2(1.7,19.));
    float grainLine=brushed.a-.5;
    roughnessFactor=clamp(roughnessFactor+close*(.27*grainLine-.045),.23,.95);
    vec3 toEye=normalize(vViewPosition);
    vec3 dir=reflect(-toEye,normal)*mat3(viewMatrix);
    // Fine drops collect on the rails as the cloud wraps the bowl.
    // Project in metres and integrate to a thin film beyond arm's reach.
    if(wetFilm>0.&&vFinishWorld.x < -20.){
      vec2 cell=uv/finishSettings.x*1.16e5;
      vec3 seed=fract(floor(cell).xyx*vec3(.1031,.1030,.0973));
      seed+=dot(seed,seed.yzx+33.33);
      vec3 rnd=fract((seed.xxy+seed.yzz)*seed.zyx);
      vec2 q=(fract(cell)-.22-.56*rnd.xy)/(.059+.164*rnd.z);
      float beads=(1.-smoothstep(.65,1.14,dot(q,q)))*(1.-smoothstep(.001,.005,viewRange));
      float film=wetFilm*close*clamp(.46+.65*wear+.37*grain+.59*beads,0.,1.);
      roughnessFactor=mix(roughnessFactor,.14,film);
      diffuseColor.rgb*=1.-.26*film;
      totalEmissiveRadiance+=finishSun*beads*film*exp(-10.*dot(q-.34,q-.34));
    }
    float aa=max(1.e-6,dot(dir.yz,dir.yz));
    float bb=dot(dir.yz,vFinishWorld.yz);
    float cc=dot(vFinishWorld.yz,vFinishWorld.yz)-64.;
    float ray=(-bb+sqrt(max(0.,bb*bb-aa*cc)))/aa;
    vec3 hit=vFinishWorld+ray*dir;
    float lobe=.06+.49*roughnessFactor*roughnessFactor;
    float align=1.+cos(3.*(atan(hit.z,hit.y)+.125));
    float reflection=exp(-align/(lobe*lobe))*(1.-smoothstep(4.,7.,abs(abs(hit.x)-11.5)));
    float rim=pow(1.-clamp(dot(normal,toEye),0.,1.),4.);
    float strength=(.024+.13*rim+reflection*(.11+.47*rim))*(.86+.74*grainLine);
    totalEmissiveRadiance+=finishSun*close*metalnessFactor*strength;
  }
  }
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
  float belt=.73+.37*cos(theta*3.+.4);
  float d=abs(s-belt);
  if(vFinishWorld.x<0.){
    vec2 corner=vec2(s-11.75,arc-24.382741);
    if(arc<12.2)d=1.;
    else if(corner.y<=0.){
      float t=3.141592654*(arc-12.2)/12.182741;
      float slope=.99281*sin(t);
      d=abs(s-4.8-3.85*(1.-cos(t)))*inversesqrt(1.+slope*slope);
    }else if(corner.x>0.)d=abs(length(corner)-.75);
    else d=length(vec2(min(s-7.,0.),arc-25.132741));
    // Continue to the provisional location of Rome. On the far plain,
    // run three spurs off the shore road without crossing the light wells.
    float t=clamp((arc-25.132741)/10.617259,0.,1.);
    d=min(d,length(vec2(arc-mix(25.132741,35.75,t),s-7.-1.4*t*t*(3.-2.*t))));
  }else{
    d=min(d,length(vec2(arc-11.75,s-clamp(s,belt,7.8))));
    d=min(d,length(vec2(arc-28.9,s-clamp(s,belt,5.5))));
    d=min(d,length(vec2(arc-36.8,s-clamp(s,belt,10.))));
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

// Three identical sets of concentric roads, joined by radial lanes.
// Distances are measured on the unrolled street plan (km). Antialias the
// bronze inlay separately so that it disappears before the street itself.
const paving=`
{
  float u=mod(atan(vFinishWorld.z,vFinishWorld.y),6.28318530718)*8.-islandOrigin;
  vec2 p=vec2(u-2.5*clamp(floor(u*.4+.5),-1.,1.),vFinishWorld.x);
  float r=length(p);
  float ring=min(abs(r-.892),min(abs(r-1.108),abs(r-.695)));
  float spoke=abs(sin(6.*atan(p.y,p.x)))*r/6.;
  float lane=min(ring,max(spoke,max(.649-r,r-1.108)));
  lane=min(lane,max(abs(u),1.108-abs(p.y)));
  float aa=max(.000018,.65*fwidth(lane));
  float band=1.-smoothstep(.014-aa,.014+aa,lane);
  float verge=1.-smoothstep(.025-aa,.025+aa,lane);
  float seam=1.-smoothstep(.00024-aa,.00024+aa,abs(lane-.0105));
  float glint=1.-smoothstep(.00009-aa,.00009+aa,abs(lane-.0108));
  float channel=1.-smoothstep(.0018-aa,.0018+aa,abs(lane-.016));
  float shade=smoothstep(.023,.035,abs(r-.892))*(1.-smoothstep(.14,.23,abs(r-.892)));
  vec3 tint=mix(vec3(.64,.69,.77),vec3(1.26,1.4,1.57),band*.77+verge*.23);
  tint*=1.-.51*shade-.35*channel;
  tint*=1.+(1.85*glint-.87*seam)*(1.-smoothstep(.0002,.001,aa));
  diffuseColor.rgb*=tint;
  roughnessFactor=clamp(roughnessFactor-.22*band-.14*seam,.26,.95);
}
`;

// In the cutaway there is no atmosphere pass. Bake a soft pool of light
// around each trench in the same world coordinates as its luminous floor.
export function atlasPlain(material,island=false){
  material.customProgramCacheKey=()=>island?'rama-atlas-paving':'rama-atlas-plain';
  material.onBeforeCompile=shader=>{
    const header='varying vec3 vFinishWorld;\n';
    shader.vertexShader=header+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vFinishWorld=position;');
    if(island){
      shader.uniforms.islandOrigin={value:material.userData.origin};
      shader.fragmentShader=header+'uniform float islandOrigin;\n'+shader.fragmentShader.replace(
        '#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+paving);
      return;
    }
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

export function createPatina(sun=new THREE.Vector3(),wet={value:0}) {
  const tile=makeTile();
  return function apply(material,type){
    const [count,joint,weather,relief]=settings[type]||settings.city;
    const profile=new THREE.Vector4(count/(16*Math.PI),joint,weather,relief);
    material.customProgramCacheKey=()=>type==='plain'?'rama-plain':type==='paving'?'rama-paving':'rama-patina-1';
    material.onBeforeCompile=shader=>{
      if(type==='paving'){
        shader.uniforms.islandOrigin={value:material.userData.origin};
        shader.fragmentShader='uniform float islandOrigin;\n'+shader.fragmentShader;
      }
      shader.uniforms.finishSun={value:sun};
      shader.uniforms.wetFilm=wet;
      shader.uniforms.finishTile={value:tile};
      shader.uniforms.finishSettings={value:profile};
      shader.vertexShader='varying vec3 vFinishWorld;\n'+shader.vertexShader
        .replace('#include <project_vertex>',
          '#include <project_vertex>\n vFinishWorld=(modelMatrix*vec4(transformed,1.)).xyz;');
      shader.fragmentShader='varying vec3 vFinishWorld;\nuniform vec3 finishSun; uniform float wetFilm;\nuniform vec4 finishSettings;\nuniform sampler2D finishTile;\n'+
        shader.fragmentShader.replace('#include <normal_fragment_maps>',
          '#include <normal_fragment_maps>\n'+finish+(type==='plain'?paths:type==='paving'?paving:''));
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
