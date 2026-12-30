import * as T from './vendor/three.module.min.js';

// One local tile, generated on first entry into the shore chapter.
// R: crystal flecks, G: refrozen flaws, B: trapped air, A: hammer scar.
// Positions are in texels here; only the first three fields are periodic.
function engrave(){
  const n=512,mask=n-1,bytes=new Uint8ClampedArray(n*n*4);
  let seed=1532;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  for(let i=0;i<bytes.length;i+=4)bytes[i]=255*(rnd()+rnd())*.5;
  function mark(x,y,c,level){
    const k=(((x&mask)+(y&mask)*n)<<2)+c;
    if(level>bytes[k])bytes[k]=level;
  }
  // Slowly turning brittle fractures with a few finer angled splays.
  function grow(x,y,angle,reach,width,channel,split){
    let drift=0;
    const speed=.68;
    for(let d=0;d<reach;d+=speed){
      const t=d/reach;
      if(d%9<speed)drift=drift*.68+(rnd()-.5)*.37;
      const a=angle+drift+(rnd()-.5)*.31;
      x+=speed*Math.cos(a);y+=speed*Math.sin(a);
      const r=width*(1.-t*.78)+.53;
      const k=(1-t*t)*(.68+.32*rnd());
      for(let j=Math.floor(y-r);j<=y+r;j++)for(let i=Math.floor(x-r);i<=x+r;i++){
        const d2=(x-i)**2+(y-j)**2;
        if(d2<r*r)mark(i,j,channel,255*k*(1-d2/(r*r)));
      }
      if(split&&t<.75&&rnd()<.019){
        grow(x,y,a+(.32+rnd()*.75)*(rnd()<.5?-1:1),(.3+.55*rnd())*(reach-d),width*.49,channel,false);
      }
    }
  }
  for(let i=0;i<22;i++)grow(n*rnd(),n*rnd(),rnd()*6.28,27+135*rnd(),.55+rnd(),1,true);
  for(let i=0;i<145;i++){
    const cx=n*rnd(),cy=n*rnd(),r=1.2+4*rnd()**3;
    for(let j=0;j<9;j++){
      const x=cx+(rnd()-.5)*5*j,y=cy+(rnd()-.5)*6*j;
      const size=r/(1+.45*j);
      for(let v=Math.floor(y-size);v<=y+size;v++)for(let u=Math.floor(x-size);u<=x+size;u++){
        const a=(u-x)/size,b=(v-y)/size,d=a*a+b*b;
        if(d<1)mark(u,v,2,255*(.24+.46*d+.3*Math.abs(b-.48*a)));
      }
    }
  }
  for(let i=0;i<11;i++)grow(256,256,6.283*(i+rnd()*.56)/11,72+166*rnd(),.84+1.66*rnd(),3,true);
  for(let i=0;i<37;i++)grow(256,256,rnd()*6.28,4+22*rnd(),2.56,3,false);
  const map=new T.DataTexture(new Uint8Array(bytes.buffer),n,n);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  return map;
}
export function frozenUniforms(){
  const vector=()=>({value:new T.Vector4()});
  return {iceBeam:vector(),iceStrike:vector(),iceBoots:{value:[new T.Vector4(),new T.Vector4()]},
    iceDirections:{value:[new T.Vector3(),new T.Vector3()]},iceTile:{value:null}};
}

export function updateIce(material,p,beam){
  const u=material.uniforms;
  if(!p){u.iceBeam.value.w=0;return;}
  u.iceTile.value??=engrave();
  const target=beam??p.beam??p.ground;
  u.iceBeam.value.set(target.x,target.y,target.z,1+(p.scatter??0));
  const hit=p.strike;
  if(hit)u.iceStrike.value.set(hit.x,hit.y,hit.z,p.fracture??-1);
  else u.iceStrike.value.w=-1;
  for(let i=0;i<2;i++){
    const foot=p.boots?.[i],v=u.iceBoots.value[i];
    if(!foot){v.w=0;continue;}
    const {x,y,z}=foot.point;
    v.set(x,y,z,1);
    u.iceDirections.value[i].copy(foot.dir??p.forward);
  }
}

export const frozenShader=`
  uniform vec4 iceBeam,iceStrike,iceBoots[2];
  uniform vec3 iceDirections[2];
  uniform sampler2D iceTile;

  // A short mirrored ray intersects the sole, heel and cuff. Evaluate
  // each in its own tangent frame, including a lifted or turning foot.
  vec3 onGlass(vec3 base,vec3 sole,vec3 tip,vec3 normal,vec3 eye,vec3 up,float grain) {
    vec3 q=(seaPoint-sole)*1000.;
    vec3 side=cross(tip,up);
    float height=max(-dot(up,q),0.);
    vec2 offset=vec2(dot(q,tip),dot(q,side));
    vec3 ray=reflect(-eye,normal);
    vec2 d=vec2(dot(ray,tip),dot(ray,side))/max(.12,dot(ray,up));
    vec2 foot=offset+d*(height+.06);
    vec2 ankle=offset+d*(height+.18);
    ankle.x+=.061;
    float toe=length(vec2(max(abs(foot.x)-.081,0.),foot.y));
    float blur=.005+.046*height;
    float boot=1.-smoothstep(.054-blur,.065+blur,toe);
    float cuff=1.-smoothstep(.066-blur,.082+blur,length(ankle));
    float lace=smoothstep(.5,.96,cos(foot.x*229.))*(1.-smoothstep(.0,.051,abs(foot.y)));
    float shade=dot(offset*vec2(4.6,8.),offset*vec2(4.6,8.));
    vec3 dark=base*(1.-.72*exp(-shade-8.*height));
    vec3 mirror=vec3(.013,.025,.042)+vec3(.044,.032,.016)*lace*boot;
    return mix(dark,mirror,.64*max(cuff,boot)*exp(-.55*height)*(.84+.16*grain));
  }
  vec3 glassSea(vec3 up,vec3 east,vec3 eye){
    float km=length(vViewPosition);
    float closeUp=1.-smoothstep(.003,.012,km);
    float facing=max(.0,dot(up,eye));
    float fresnel=pow(1.-min(facing,1.),4.);
    // All broad fields tile round the cylinder. Warped kilometre-scale
    // stains, blue sheets and finer creases stay fixed as the rig moves.
    vec2 uv=seaUV-vec2(.5);
    vec3 wash=texture2D(slopes,uv*vec2(1.42,7.)).rgb-.5;
    vec2 cloudUV=uv*vec2(10.5,53.)+.029*wash.xy;
    vec3 cloud=texture2D(slopes,cloudUV).rgb-.5;
    vec4 slab=texture2D(packMap,uv*vec2(2.37,12.)+wash.xy*.017+cloud.xy*.0055);
    vec3 facets=texture2D(slopes,uv*vec2(147.,743.)+cloud.xy*.028).rgb-.5;
    float fault=(1.-smoothstep(.005,.058,slab.r))*(.57+.31*slab.b+.39*cloud.z);
    float scatter=clamp(.46+.61*wash.z+.49*cloud.x+.29*facets.z+.13*(slab.g-.5),0.,1.);
    vec3 body=mix(vec3(.002,.009,.026),vec3(.02,.066,.116),scatter);
    body+=vec3(.005,.011,.016)*fault;
    vec2 ridges=facets.xy*.074+cloud.xy*.028;
    // The cliff observation (18x) resolves old stress lines and small
    // silver patches of hoarfrost. Fade them into the larger sheets.
    float silver=0.;
    if(km<.48){
      vec2 coastUV=uv*vec2(410.,2074.)+.041*facets.xy;
      vec3 scuff=texture2D(slopes,coastUV*vec2(1.74,.62)).rgb-.5;
      vec3 dust=texture2D(iceTile,coastUV+.007*scuff.xy).rgb;
      silver=(.56*dust.g+.33*dust.b+.175*scuff.x+.24*scuff.z+.18*(dust.r-.5))*
             (1.-smoothstep(.22,.48,km))*(1.-closeUp);
      body+=vec3(.034,.065,.091)*silver;
    }
    float grain=.0;
    float fissures=.0,socket=.0;
    if(km<.012){
      // Parallax uses the refracted ray at a 1.31 ice interface. Keep
      // camera-relative contact math in metres, textures in a fixed
      // frame at the bottom of the shore stair. This avoids swimming.
      vec2 refraction=vec2(eye.x,dot(east,eye))*inversesqrt(.7161+facing*facing);
      vec2 p=vec2(seaPoint.x+halfSea,dot(seaPoint.yz,vec2(.15774569,-.98747977)))*1000.;
      vec3 sub=texture2D(slopes,p*vec2(.057,.091)).rgb-.5;
      vec3 scale=texture2D(slopes,p*.82+.031*sub.xy).rgb-.5;
      vec4 top=texture2D(iceTile,p*1.92+.037*sub.xy);
      vec4 thin=texture2D(iceTile,(p-.023*refraction)*1.33+.008*scale.xy);
      vec4 deep=texture2D(iceTile,mat2(.86,-.51,.51,.86)*(p-.105*refraction)*.58-.005*scale.xy);
      vec3 trapped=texture2D(slopes,mat2(.51,.86,-.86,.51)*(p-.21*refraction)*vec2(.084,.269)).rgb-.5;
      float bubbles=(.55*thin.b+.25*deep.b)*closeUp*smoothstep(-.24,.16,sub.x);
      grain=top.r-.5;
      float rime=closeUp*(.24*top.g+.31*thin.g+.45*deep.g)*(.82+.74*sub.z);
      ridges+=closeUp*(.034*scale.xy+.025*sub.xy+.004*vec2(grain,thin.r-.5));
      float stria=clamp(.39+.64*sub.y+.56*trapped.x+.3*scale.z+.17*grain,0.,1.);
      vec3 bed=mix(vec3(.006,.022,.056),vec3(.106,.24,.34),stria*stria);
      body=mix(body,bed,closeUp);
      body+=closeUp*vec3(.009,.014,.019)*(grain+.4*trapped.g);
      body+=vec3(.108,.172,.21)*rime+vec3(.13,.195,.22)*bubbles;
      if(iceStrike.w>=.0){
        vec3 delta=(seaPoint-iceStrike.xyz)*1000.;
        vec2 hit=vec2(delta.x,dot(delta,east));
        float d=length(hit);
        vec4 scar=texture2D(iceTile,hit*1.28+.5);
        float front=.61*iceStrike.w-d;
        fissures=(scar.a+.71*exp(-d*123.))*smoothstep(-.003,.024,front)*(1.-smoothstep(.32,.39,d));
        fissures*=(1.+1.28*exp(-abs(front)*32.))*(.86+.38*grain+.42*scale.z);
        // A chipped, shadowed socket under the 24 x 21 mm sample
        // remains visible as the forceps lift it clear of the sheet.
        float edge=length(hit/vec2(.012,.0105))+.54*grain;
        socket=(1.-smoothstep(.62,1.12,edge))*smoothstep(.0,.036,iceStrike.w);
        socket*=.87+.12*clamp(hit.x/.011,-1.,1.);
      }
    }
    vec3 n=normalize(up+vec3(ridges.x,0.,0.)+ridges.y*east);
    vec3 ray=reflect(-eye,n);
    // Resolve the long gliding reflection of the axial searchlight,
    // including the sharp lower cutoff cast by the 50 m cliff.
    vec3 lamp=vec3(-24.45,-.059,0.);
    vec3 axis=normalize(iceBeam.xyz-lamp);
    vec3 path=seaPoint-lamp;
    float along=dot(path,axis);
    vec3 offset=path-axis*along;
    float cone=length(offset)/max(.001,.005*along);
    float pool=exp(-2.32*cone*cone);
    float coast=smoothstep(-4.87775,-4.87711,seaPoint.x);
    float study=iceBeam.w-1.;
    vec2 centre=vec2(-4.876,3.268);
    float bandDist=seaRadius*dot(seaPoint.yz/seaRadius,vec2(-sin(centre.y),cos(centre.y)));
    float spot=exp(-square((seaPoint.x-centre.x)/.259)-square(bandDist/.083));
    pool=max(pool,study*spot*step(seaPoint.y,0.))*coast;
    float alignment=max(.0,dot(ray,normalize(-path)));
    float glint=square(.0019/(1.0019-alignment));
    float frost=smoothstep(.16,.45,grain)*closeUp;
    vec3 gold=vec3(1.,.625,.246);
    vec3 amber=gold*(.19+.39*scatter+.081*fault+.048*facets.b+.39*silver);
    amber+=gold*(1.28*glint+.47*pow(alignment,22.)+.17*frost);
    float helmet=smoothstep(.53,.99,dot(eye,vec3(viewMatrix[0].z,viewMatrix[1].z,viewMatrix[2].z)));
    float torch=(.34+.79*helmet)/(1.+.041*square(km*1000.));
    vec3 colour=body*(.48+fresnel*.31+vec3(1.55,1.23,.91)*torch);
    // Distant ice catches the scattered spill at the opposite wall.
    // Vary the albedo across broad sheets, retaining a dark sky.
    colour+=smoothstep(2.,12.,km)*vec3(.022,.072,.15)*(.20+scatter+fault);
    colour+=pool*amber;
    colour+=vec3(.042,.1,.146)*fresnel*(.35+.65*scatter);
    colour+=vec3(.46,.59,.63)*fissures*(.76+torch*.6);
    colour+=vec3(.042,.054,.06)*frost*torch;
    colour=mix(colour,vec3(.008,.044,.081)*(.9+grain),socket);
    if(closeUp>0.){
      for(int i=0;i<2;i++)if(iceBoots[i].w>0.)
        colour=onGlass(colour,iceBoots[i].xyz,iceDirections[i],n,eye,up,grain);
    }
    return max(colour,vec3(.0001));
  }
`;
