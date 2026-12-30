import {islandCrew} from './street.js?v=28';
import {bootContact,skinPoint,deckFinish,shellFinish,socketFinish,turnPoint,turnFinish} from './island-finish.js?v=31';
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

// Paris has sealed grey blocks with a satin skin. On the other
// settlements distinguish the warm alloy and nickel batches of the
// pipework and vessels from their darker, mineral supports.
const townSkin=`
    float satin=1.-finishSettings.y;
    float alloy=smoothstep(.3,.53,metalnessFactor);
    float height=max(0.,1000.*((vFinishWorld.x<0.?8.:7.55)-radialDistance)-1.25*satin);
    float side=1.-smoothstep(.27,.96,abs(localNormal.z));
    float foot=side*exp2(-height*mix(.16,1.24,satin));
    float resolved=1.-smoothstep(.012,.070,max(length(dx),length(dy)));
    float stroke=(brushed.b-.52)*axisWeight*resolved;
    float polish=((wash.b-.52)*.67+(scuff.b-.52)*.76+stroke)*axisWeight;
    float glaze=close*(.28+alloy*.54+satin*.37);
    diffuseColor.rgb*=1.+glaze*(polish*vec3(.42,.37,.29)-.39*foot);
    roughnessFactor=clamp(roughnessFactor-glaze*(.16+.88*polish-.19*foot),.23,.95);
    metalnessFactor+=glaze*alloy*(.15+.42*stroke);

    // The horizon in a curved street follows local gravity. The
    // broad satin reflection breaks into narrower streaks on metal.
    float lift=-dot(dir.yz,vFinishWorld.yz)/radialDistance;
    float edge=1.-saturate(dot(normal,toEye));
    float warm=alloy*smoothstep(.018,.15,diffuseColor.r-diffuseColor.b);
    vec3 sky=mix(vec3(.18,.155,.125),vec3(.58,.89,1.42),smoothstep(-.38,.36,lift));
    vec3 tint=mix(vec3(1.),vec3(1.22,.81,.43),warm);
    float gloss=1.-roughnessFactor;
    float band=exp2(-mix(9.,58.,alloy)*lift*lift);
    totalEmissiveRadiance+=finishSun*glaze*tint*(1.-.66*foot)*gloss*
      (sky*(.054+.23*edge*edge)+band*vec3(.118,.137,.157)*(.33+.67*side));
`;

const finish=city=>`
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
    // Turn the drawn grain around the tanks. The long wash places
    // the polish independently of the seams of the shared data tile.
    vec4 brushed=texture2D(finishTile,${city?
      '(metalnessFactor>.4?uv.yx*vec2(9.4,.56):uv*vec2(1.33,5.7))+.19*wash.b':
      'uv*vec2(1.7,19.)'});
    float grainLine=brushed.a-.5;
    roughnessFactor=clamp(roughnessFactor+close*(.27*grainLine-.045),.23,.95);
    vec3 toEye=normalize(vViewPosition);
    vec3 dir=reflect(-toEye,normal)*mat3(viewMatrix);
    ${city?townSkin:''}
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

// The road plan is common to both the diagram and the walk. Floor contact
// follows the actual gaps in the two outer drum walls. At each fourth spoke
// the opening widens where the three sectors of a complex meet.
const paving=`
float footingLight;
{
  float u=mod(atan(vFinishWorld.z,vFinishWorld.y),6.28318530718)*8.-islandOrigin;
  vec2 p=vec2(u-2.5*clamp(floor(u*.4+.5),-1.,1.),vFinishWorld.x);
  float r=length(p);
  float ring=min(abs(r-.892),min(abs(r-1.108),abs(r-.695)));
  float a=atan(p.y,p.x)+1.570796327;
  float spoke=abs(sin(6.*a))*r/6.;
  float lane=min(ring,max(spoke,max(.649-r,r-1.108)));
  lane=min(lane,max(abs(u),1.108-abs(p.y)));
  float aa=max(.000018,.65*fwidth(lane));
  float band=1.-smoothstep(.010-aa,.021+aa,lane);
  float verge=1.-smoothstep(.024-aa,.032+aa,lane);
  float edge=abs(lane-.013);
  float satin=1.-smoothstep(.00014-aa,.00068+aa,edge);
  float neck=abs(sin(1.5*a))*r/1.5;
  float outer=max(abs(r-.9915)-.0705,max(.038*r-neck,.012*r-spoke));
  float inner=max(abs(r-.7965)-.0645,max(.065*r-neck,.016*r-spoke));
  float core=min(r-.271,max(abs(r-.3265)-.0395,.125*r-neck));
  float gap=min(min(outer,inner),core);
  // Satellite towers. Fold into the nearest of the nine local sectors.
  float beta=abs(mod(a,2.0943951)-1.04719755);
  float wing=step(.2735,beta);
  float d=beta-wing*.547;
  float tower=length(vec2(cos(d)*r-.548,sin(d)*r))-mix(.124,.081,wing)*1.08;
  // Ground the barrel vaults in the same coordinate system. Their
  // end walls sit immediately against the open landing apron.
  vec2 vault=abs(abs(vec2(u,p.y))-vec2(1.245,1.08))-vec2(.2305,.065);
  float bay=length(max(vault,vec2(0.)));
  float cluster=abs(p.y)-.24*min(1.,floor(abs(p.y)/.24+.5));
  vec2 tip=abs(vec2(abs(u)-4.039,cluster))-vec2(.3125,.087);
  bay=min(bay,length(max(tip,vec2(0.))));
  // The twelve flattened tanks flank the centre city. Project
  // distance back from the circular profile to its elliptical base.
  float station=clamp(floor((abs(p.y)-.41)/.213+.5),0.,2.);
  vec2 tank=vec2(abs(u)-1.25,(abs(p.y)-.41-.213*station)/.68);
  float tankGap=(length(tank)-(.106+.022*station))*
    length(tank)/max(.0001,length(tank/vec2(1.,.68)));
  gap=max(0.,min(min(gap,tower),min(tankGap,bay)));
  // The walk uses a 3.8 km shadow frustum. Within its first texel
  // remove light leaking through the base of a tower by the true plan.
  footingLight=.015+.985*smoothstep(.0018,.0056,gap);
  // Allow for the 10 cm sag of a ring chord. Keep a soft penumbra
  // inside the coarser directional shadow, with a tight contact core.
  float coreWidth=.00036+.68*aa;
  float toe=.47*exp(-gap/coreWidth)*(1.-smoothstep(.0006,.006,aa));
  float contact=.45*exp(-gap/.0025)+.25*exp(-gap/.018)+.14*exp(-gap/.092);
  contact+=toe*(1.-contact);
  vec3 tint=mix(vec3(.454,.64,.95),vec3(.815,1.095,1.47),band*.74+verge*.26);
  diffuseColor.rgb*=tint*(1.-contact)*(1.+.23*satin);
  totalEmissiveRadiance*=1.-contact;
  roughnessFactor=clamp(roughnessFactor-.18*band-.16*satin,.26,.95);
}
`;

// A long strip of sunlit paving reflects into the ring street. Integrate
// the projected solid angle between its two edges. The wall sees the
// difference of their cosines, a pipe underside the difference of sines.
const ringBounce=`
#if NUM_DIR_LIGHTS > 0
  vec2 outward=vec2(vSkin.x,offset*1000.);
  float ring=length(outward);
  float warm=max(0.,finishSun.r-.38*finishSun.b)*(1.-.85*wetFilm);
  if(warm>0.&&ring>844.&&ring<940.&&h>0.&&h<142.){
    outward/=ring;
    vec3 key=directionalLights[0].direction*mat3(viewMatrix);
    float altitude=-dot(key.yz,radial);
    vec2 east=vec2(-radial.y,radial.x);
    float slope=dot(vec2(key.x,dot(key.yz,east)),outward)/max(.01,altitude);
    // Recess the reflecting strip 2 m from each wall. Project the
    // inner and outer parapets onto the street along the key light.
    vec2 lit=vec2(863.,919.)-vec2(125.*min(slope,0.),88.*max(slope,0.));
    if(altitude>0.&&lit.y>lit.x){
      vec2 dx=lit-ring;
      vec2 inv=inversesqrt(dx*dx+h*h);
      float acrossLane=dot(vec2(local.x,-local.y),outward);
      float side=max(0.,acrossLane*h*(inv.x-inv.y))*(1.-conduit);
      float under=conduit*max(0.,-local.z)*(dx.y*inv.y-dx.x*inv.x);
      float edge=smoothstep(844.,859.,ring)*(1.-smoothstep(925.,940.,ring));
      pavingBounce=.5*warm*altitude*edge*(side+under)*fade;
    }
  }
#endif
`;

// 23-05, 23-35, 23-36, 23-49. The same solid skin has to hold up
// from the dyke and from a few centimetres away. Project only the two
// continuous channels of the shared tile. R and G contain plate joints.
// Use a local tangent frame in metres so grain follows the bend of Rama.
const foundry=(deck,turned)=>`
float dyke,seaView,pavingBounce=0.;
{
  float range=length(vViewPosition);
  float radius=length(vFinishWorld.yz);
  vec2 radial=vFinishWorld.yz/radius;
  vec3 nw=normal*mat3(viewMatrix);
  vec3 local=vec3(nw.x,dot(nw.yz,vec2(radial.y,-radial.x)),-dot(nw.yz,radial));
  float h=vSkin.z;
  // Distance to the ellipse (semi-axes 5 and 1.5 km) along its normal.
  // The dyke sees water down to its foot. Inside it, the crest occludes
  // the first 20 m of every wall and the inner arcs never see the sea.
  float meridian=vSkin.y*.001;
  float u=25.13274123-islandOrigin-meridian;
  vec2 axis=vec2(vFinishWorld.x,u*.09);
  float scale=inversesqrt(max(dot(axis,axis),1.e-5));
  float setback=max(0.,2.25-dot(axis,vec2(vFinishWorld.x,u)))*.5*scale;
  float facing=max(0.,dot(axis,vec2(local.x,-local.y))*scale);
  dyke=1.-smoothstep(.003,.010,setback);
  float offset=u-2.5*clamp(floor(u*.4+.5),-1.,1.);
  float outer=smoothstep(.86,1.12,vFinishWorld.x*vFinishWorld.x+offset*offset);
  seaView=facing*max(dyke,.47*outer*smoothstep(20.,75.,h)*(1.-smoothstep(.16,.67,setback)));
  float wall=clamp(1.-abs(local.z),0.,1.);
  float ground=abs(h+67.*dyke);
  float foot=wall*exp(-ground/13.);
  float contact=wall*exp(-ground/.61);
  float cavity=1.-.24*foot-.43*contact;
  cavity*=1.-.24*wall*exp(-ground/.19);
  if(range<3.1){
    // The folded shell has no panel grid or door outlines. Vary the
    // polish across a whole tower, then reveal fine directional grain.
    vec3 p=vSkin;
    vec3 w=local*local;
    w*=w;w/=max(.00001,w.x+w.y+w.z);
    vec2 q=p.xy;
    vec2 across=vec2(dot(q,vec2(.819,.574)),dot(q,vec2(-.574,.819)));
    float wash=texture2D(finishTile,p.yz/vec2(138.,342.)).b*w.x+
               texture2D(finishTile,p.xz/vec2(153.,355.)).b*w.y+
               texture2D(finishTile,across/vec2(81.,92.)).b*w.z;
    float bloom=texture2D(finishTile,p.yz/vec2(24.,41.)+.41).b*w.x+
                texture2D(finishTile,p.xz/vec2(21.,39.)+.85).b*w.y+
                texture2D(finishTile,q/vec2(32.,28.)+.15).b*w.z;
    float fade=1.-smoothstep(.94,3.,range);
    float cloud=(wash-.517)*.69+(bloom-.517)*.58;
    ${deck?'':socketFinish+ringBounce}
    ${turned?'vec3 polish=vec3(0.);':''}
    float micro=0., fleck=0.;
    if(range<.105){
      // Fade out near a projection transition rather than laying a
      // sharp join along the diagonals of a curved elevation.
      float dominant=max(max(w.x,w.y),w.z);
      vec2 uv=w.z==dominant?across:(w.x>w.y?p.yz:p.xz);
      float weight=(1.-smoothstep(.028,.102,range))*smoothstep(.49,.87,dominant);
      vec2 coat=texture2D(finishTile,uv/vec2(2.71,4.53)+.31).ba;
      vec2 brush=texture2D(finishTile,uv/vec2(2.13,.247)+.58).ba;
      vec2 pores=texture2D(finishTile,uv/vec2(.434,.576)).ba;
      fleck=((pores.y-.5)*.86+(brush.y-.5)*.81+(coat.y-.5)*.42)*weight;
      micro=((coat.x-.52)*.66+(pores.x-.52)*.39+(brush.x-.52)*.35)*weight;
      ${deck?deckFinish:turned?turnFinish:shellFinish}
      vec3 dx=-dFdx(vViewPosition)*1000.,dy=-dFdy(vViewPosition)*1000.;
      vec3 ex=cross(dy,normal),ey=cross(normal,dx);
      float area=dot(dx,ex);
      float relief=(fleck*.00036+micro*.00065);
      vec3 slope=(dFdx(relief)*ex+dFdy(relief)*ey)*sign(area)/max(abs(area),1.e-11);
      normal=normalize(normal-slope*inversesqrt(1.+36.*dot(slope,slope)));
    }
    float stain=cloud*.79+micro+fleck*.64;
    diffuseColor.rgb*=max(.4,1.+fade*stain);
    float wallMetal=wall*(1.-step(.3,metalnessFactor));
    metalnessFactor+=.08*wallMetal*fade;
    roughnessFactor=clamp(roughnessFactor+fade*(fleck*.65-.41*micro-.24*cloud-.19*wallMetal),.23,.94);
    // Warm light from the deck under a broad cool sky. At grazing
    // angles a long reflection of the axial source slides across a
    // sealed wall, even on the side in shade.
    vec3 eye=normalize(vViewPosition);
    vec3 ray=reflect(-eye,normal)*mat3(viewMatrix);
    float vertical=-dot(ray.yz,radial);
    float fresnel=pow(1.-clamp(dot(normal,eye),0.,1.),3.);
    float flare=exp(-14.*vertical*vertical);
    float gloss=1.-roughnessFactor;
    vec3 sky=mix(vec3(1.,.715,.496),vec3(.51,.827,1.4),smoothstep(-.24,.20,vertical));
    vec3 light=sky*(.009+.038*gloss+.068*fresnel)*(.65+.35*wall);
    light+=vec3(1.,.951,.84)*flare*gloss*(.016+.124*fresnel);
    ${deck?'':`
    // Mirror the bright axial trough and the warmer street in metal.
    float ribbon=exp(-115.*(vertical-.23)*(vertical-.23));
    light+=conduit*gloss*(vec3(.024,.051,.092)*flare+
      vec3(.185,.30,.42)*ribbon+mix(vec3(.031,.042,.06),vec3(.085,.042,.016),bronze)*max(0.,-vertical));
    `}
    ${turned?'light+=polish*gloss*(.044+.078*flare+.16*ribbon+.055*fresnel);':''}
    light+=foot*vec3(.024,.019,.012);
    totalEmissiveRadiance+=light*finishSun*cavity*fade*max(.32,1.+.73*stain);
  }
  diffuseColor.rgb*=cavity;
}
`;

// Estimate sky visibility in the local gravity frame. The three urban
// ground radii are different. Darken the base of a tall wall gradually
// over a street width and keep the cool sky fill off downward faces.
function districtLight(island){
  const ground=island?'7.983+.067*dyke':'(vFinishWorld.x<0.?8.:7.55)';
  return `
  {
    vec3 n=normal*mat3(viewMatrix);
    float r=length(vFinishWorld.yz);
    float up=-dot(n.yz,vFinishWorld.yz)/r;
    float height=max(0.,${ground}-r);
    float sky=height/(height+.084);
    float daylight=saturate(1.266*finishSun.g);
    float wall=daylight*(1.-smoothstep(.32,.94,up));
    float lower=wall*(1.-sky);
    float shade=1.-smoothstep(.018,.21,dot(reflectedLight.directDiffuse,vec3(.21,.72,.07)));
    reflectedLight.directDiffuse*=1.-lower*(.26+.11*shade);
    reflectedLight.indirectDiffuse*=1.-lower*vec3(.46,.36,.24);
    float fill=wall*shade*saturate(.63+.7*up)*(.25+.75*sky);
    reflectedLight.indirectDiffuse+=material.diffuseColor*vec3(.016,.048,.093)*fill;
    ${island?`
    vec3 bounce=vec3(.29,.165,.068)*pavingBounce*(.42+.58*shade);
    reflectedLight.indirectDiffuse+=material.diffuseColor*bounce;
    reflectedLight.indirectSpecular+=material.specularColorBlended*bounce*(1.-roughnessFactor);
    float water=daylight*openSea*seaView*(1.-smoothstep(.006,.245,height));
    reflectedLight.indirectDiffuse+=material.diffuseColor*vec3(.031,.21,.135)*water;
    reflectedLight.indirectSpecular+=vec3(.004,.018,.015)*water*(1.-roughnessFactor);
    `:''}
  }`;
}

const shoreLight=`
{
  float height=max(0.,8.05-length(vFinishWorld.yz));
  vec3 n=normal*mat3(viewMatrix);
  float water=openSea*saturate(1.266*finishSun.g)*saturate(.33+.67*n.x);
  water*=1.-smoothstep(.001,.051,height);
  reflectedLight.indirectDiffuse+=material.diffuseColor*vec3(.026,.17,.113)*water;
}`;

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

// At ground level a single shadow texel can cover much of the screen.
// Keep the five PCF taps steady across that whole patch. The pinned Three
// chunk retains its usual noise everywhere outside the walk.
const streetShadows=THREE.ShaderChunk.shadowmap_pars_fragment.replace(
  'interleavedGradientNoise( gl_FragCoord.xy )','(streetWalk?.31:$&)');

export function createPatina(sun=new THREE.Vector3(),wet={value:0},seaTint={value:0},onFoot={value:false},condensate={value:0},airSeconds={value:0}) {
  const tile=makeTile();
  return function apply(material,type){
    const island=material.userData.origin!==undefined;
    const turned=material.userData.turned;
    const [count,joint,weather,relief]=type==='shore'?settings.machinery:settings[type]||settings.city;
    const city=type==='city'||type==='paris'||type==='sealed';
    const profile=new THREE.Vector4(count/(16*Math.PI),joint,weather,relief);
    material.customProgramCacheKey=()=>type==='plain'?'rama-plain':type==='paving'?'rama-paving':
      turned?'rama-conduits':island?'rama-foundry':city?'rama-city':type==='shore'?'rama-shore':'rama-patina-1';
    material.onBeforeCompile=shader=>{
      if(island){
        const uv='varying vec3 vSkin;\n'+(turned?'varying vec3 vTurn;\n':'');
        shader.vertexShader=uv+(turned?'attribute float aConduit;\n':'')+shader.vertexShader;
        shader.uniforms.islandOrigin={value:material.userData.origin};
        shader.uniforms.streetWalk=onFoot;
        if(type!=='paving'){
          shader.uniforms.condensate=condensate;
          shader.uniforms.airSeconds=airSeconds;
          shader.fragmentShader='uniform float condensate,airSeconds;\n'+shader.fragmentShader;
        }
        shader.fragmentShader=uv+'uniform float islandOrigin;uniform bool streetWalk;\n'+
          shader.fragmentShader.replace('#include <shadowmap_pars_fragment>',streetShadows);
      }
      if(type==='paving'){
        const poses=islandCrew.map(([u,x,yaw])=>{
          const a=(u+material.userData.origin)/8;
          return new THREE.Vector4(x,Math.sin(a),-Math.cos(a),yaw);
        });
        shader.uniforms.crewStance={value:poses};
        shader.fragmentShader=`uniform vec4 crewStance[${poses.length}];\n`+shader.fragmentShader.replace(
          '#include <lights_fragment_end>',`#include <lights_fragment_end>
          reflectedLight.directDiffuse*=footingLight;
          reflectedLight.directSpecular*=footingLight;`);
      }
      if(city||type==='shore'){
        shader.uniforms.openSea=seaTint;
        shader.fragmentShader='uniform float openSea;\n'+shader.fragmentShader.replace(
          '#include <lights_fragment_end>','#include <lights_fragment_end>\n'+
          (city?districtLight(island):shoreLight));
      }
      shader.uniforms.finishSun={value:sun};
      shader.uniforms.wetFilm=wet;
      shader.uniforms.finishTile={value:tile};
      shader.uniforms.finishSettings={value:profile};
      shader.vertexShader='varying vec3 vFinishWorld;\n'+shader.vertexShader
        .replace('#include <project_vertex>',
          '#include <project_vertex>\n vFinishWorld=(modelMatrix*vec4(transformed,1.)).xyz;'+(island?skinPoint:'')+(turned?turnPoint:''));
      shader.fragmentShader='varying vec3 vFinishWorld;\nuniform vec3 finishSun; uniform float wetFilm;\nuniform vec4 finishSettings;\nuniform sampler2D finishTile;\n'+
        shader.fragmentShader.replace('#include <normal_fragment_maps>',
          '#include <normal_fragment_maps>\n'+(island?foundry(type==='paving',turned):finish(city))+(type==='plain'?paths:type==='paving'?paving+bootContact:''));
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
