// Inserted before the shared surface-gradient calculation. Only the
// continuous B and A channels are used on New York's unbroken streets.
export const deckFinish=`
{
  // Along the rings the satin grain follows the nearest drum. Lose it
  // before the meridian switches to the next complex, 1250 m away.
  float drum=length(vec2(q.x,offset*1000.));
  float ringWeight=1.-smoothstep(1110.,1240.,drum);
  vec2 flow=vec2(drum+.024*sin(across.y*1.27+across.x*.64),across.x);
  float drawn=texture2D(finishTile,flow/vec2(1.83,12.7)).b-.52;
  float silk=drawn*ringWeight*(1.-smoothstep(.018,.064,range));
  // At standing height the large wash is almost flat and the pores
  // quickly disappear. The same tile at 14 x 27 mm per texel carries
  // a softer, roughly stride-sized variation in the polish underneath.
  vec2 glaze=texture2D(finishTile,(across+vec2(.12*cloud,.07*bloom))/vec2(7.13,13.79)).ba;
  float lustre=(glaze.x-.52)*weight;
  micro+=.52*lustre;
  fleck+=.39*(glaze.y-.5)*(1.-smoothstep(.009,.037,range));

  // A pass of the polishing head leaves two fine shoulders. Vary the
  // pitch and break up the run with the coat so no complete lines form.
  // Measure the pixel across the sweep BEFORE wrapping the phase. The
  // two lobes cancel as they merge, even when looking along the grain.
  float sweep=flow.x+.019*sin(17.1*drum);
  float footprint=fwidth(sweep);
  float width=sqrt(.007*.007+.64*footprint*footprint);
  float t=clamp((fract(sweep/.197)-.5)*.197/width,-1.,1.);
  float edge=1.-t*t;
  float cut=3.5*t*edge*edge*(.007/width)*(1.-smoothstep(.012,.036,footprint));
  cut*=ringWeight*smoothstep(.48,.64,coat.x+.41*lustre)*(1.-smoothstep(.005,.022,range));
  diffuseColor.rgb*=1.+.16*cut;
  roughnessFactor-=.14*cut+.42*lustre;

  // A few bright inclusions and shallow pits at 5–9 mm. Filter the
  // parent field first, then suppress the tails at oblique footprints.
  float pixel=1000.*max(length(dFdx(vViewPosition)),length(dFdy(vViewPosition)));
  float crisp=(1.-smoothstep(.005,.024,pixel))*(1.-smoothstep(.007,.016,range));
  vec2 drift=.019*(coat.xy-.5)+.003*(pores.xy-.5);
  float grit=texture2D(finishTile,(across+drift)/vec2(4.26,3.17)+.37).a;
  grit=mix(grit,brush.y,.32);
  float chip=smoothstep(.565,.68,grit)*crisp;
  float pit=(1.-smoothstep(.33,.41,grit))*crisp;
  // A polished facet reflects more strongly along a grazing sightline.
  // Feed the same relief to the lighting normal, with no displacement.
  float grazing=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
  // Thin vitreous layers run through the casting below the polish.
  // Bend both scales with the existing wash. Estimate each footprint
  // before wrapping, so even a grazing view loses the fine layers first.
  float fold=dot(across,vec2(.77,-.47))+.34*cloud+.036*lustre+
    .28*sin(.63*across.x+1.15*across.y+1.84*wash);
  vec2 phase=fold*vec2(9.17,38.64)+vec2(4.5*cloud,10.*bloom);
  vec2 strata=sin(phase)*(1.-smoothstep(vec2(.72),vec2(2.64),fwidth(phase)));
  float glass=weight*(1.-smoothstep(.017,.038,range))*
    smoothstep(.31,.66,glaze.x+.56*cloud+.27*drawn*ringWeight);
  float vein=glass*(.68*strata.x+.46*strata.y);
  roughnessFactor-=(.087+.091*grazing)*vein;
  diffuseColor.rgb*=1.+vec3(.029,.052,.086)*vein;
  micro+=.045*vein;
  micro+=silk*.67+.19*chip-.23*pit;
  roughnessFactor-=.046*grazing*weight+.64*silk+.057*chip;
  diffuseColor.rgb*=1.+vec3(.02,.065,.14)*chip;
}
`;

// On the island the deck is eight kilometres from the axis. Unroll
// once at each vertex, before interpolation, to resolve a millimetre
// of relief at a glove without subtracting two large fragment depths.
export const skinPoint=`
  vSkin=1000.*vec3(vFinishWorld.x,8.*atan(vFinishWorld.z,-vFinishWorld.y),
                   7.983-length(vFinishWorld.yz));`;

// Three pipes spaced .009 radians apart enter both sides of each
// aperture. Use the same arc as the swept collars in settlements.js.
// Shadow the wall behind the return without cutting holes in the drum.
export const socketFinish=`
float span=0., conduit=0., bronze=0.;
if(range<.65&&h>30.&&h<83.){
  vec2 plan=vec2(-q.x,offset*1000.);
  span=length(plan);
  if(span>834.&&span<948.){
    float phi=mod(atan(plan.y,plan.x),.523598776)-.261799388;
    float lane=clamp(floor(phi/.009+.5),-1.,1.);
    float side=(phi-lane*.009)*span;
    float rim=max(0.,length(vec2(side,h-52.95))-3.7);
    float fadeIn=1.-smoothstep(.18,.62,range);
    if(metalnessFactor>.4&&abs(side)<4.5&&h<62.&&h>46.){
      conduit=fadeIn;
      bronze=1.-abs(lane);
      float endGap=max(0.,min(span-859.,923.-span));
      cavity*=1.-fadeIn*.64*exp(-endGap*.47);
      // The flared shoulder has a longer polished return.
      roughnessFactor-=fadeIn*(.084+.085*exp(-endGap*.22));
    }else{
      float shade=.63*exp(-rim*1.6)+.28*exp(-rim*.23);
      cavity*=1.-fadeIn*shade;
    }
  }
}`;

// Decode before interpolation. The unit circle crosses the shared
// vertex at noon continuously, including the curved wall returns.
export const turnPoint=`
  float angle=mod(aConduit,16.)*.523598776;
  vTurn=vec3(floor(aConduit/16.)/64.-2.,cos(angle),sin(angle));`;

// A drop follows the surface downhill, not screen Y. On the tubes use
// arc length down either side of the crown. On a wall, use the unrolled
// meridian and height. Wet trails remain visible after beads go subpixel.
const dew=turned=>`
    if(condensate>0.&&range<.036){
      ${turned?`
      // Offset the catchments on each pipe and on opposite flanks.
      float sector=atan(offset,-.001*q.x)*1.90985932;
      float lane=floor((fract(sector)-.5)*58.17764+.5);
      float id=36.*floor(u*.4+.5)+3.*floor(sector)+lane;
      vec2 run=vec2(s,21.36*abs(turn))+vec2(.41,.73)*(2.*id+step(0.,turn));
      float wet=condensate*smoothstep(.035,.36,abs(circle.y));
      float pixel=1000.*max(length(dFdx(vViewPosition)),length(dFdy(vViewPosition)));
      `:`
      vec2 run=vec2(uv.x,-h);
      float wet=condensate*ceramic*weight;
      `}
      wet*=1.-smoothstep(.009,.036,range);
      // Stagger both ends of every run. Grow slowly until the drops
      // coalesce, then accelerate. Fade at both ends before recycling.
      vec2 cell=run*vec2(2.73,.61);
      cell.y+=fract(.618034*floor(cell.x));
      vec3 hash=fract(floor(cell).xyx*vec3(.1031,.11369,.13787));
      hash+=dot(hash,hash.yxz+30.61);
      vec3 seed=fract((hash.xxy+hash.yzz)*hash.zyx);
      float age=fract(seed.y+airSeconds*(.079+.11*seed.z));
      float pulse=smoothstep(.0,.14,age)*(1.-smoothstep(.74,.998,age));
      float y=fract(cell.y);
      float depth=y-(.12+.78*age*age);
      float x=(fract(cell.x)-.5)*.366+.188*(seed.x-.5)+
              .009*sin(16.*y+seed.z*15.)+.0022*sin(65.*y+seed.x*30.);
      float tail=smoothstep(.035,.19,y)*(1.-smoothstep(-.021,.007,depth));
      float band=(1.-smoothstep(.002,.028+pixel,abs(x)))*(1.-smoothstep(.014,.073,pixel));
      // A widening pixel covers a smaller fraction of the wet line.
      float film=tail*band*pulse*(.26+.74*seed.y)/sqrt(1.+4700.*pixel*pixel);
      vec2 cap=vec2(x,1.64*depth);
      float head=1.-smoothstep(.003,.013+pixel,length(cap));
      head*=pulse*(1.-smoothstep(.007,.028,pixel));

      // Millimetre beads feed the leading edge. Leave a cleared path
      // behind the larger drop. Filter the glint before the meniscus.
      float bead=0.,shine=0.;
      if(pixel<.008){
        vec2 fine=run*24.;
        vec3 grain=fract(floor(fine).xyx*vec3(.1051,.1239,.0973));
        grain+=dot(grain,grain.zxy+31.17);
        vec3 spot=fract((grain.xxy+grain.yzz)*grain.zyx);
        vec2 gap=(fract(fine)-.5+.55*(spot.xy-.5))/24.;
        float swell=.87+.13*sin(.74*airSeconds+6.28*spot.x);
        float radius=(.0011+.0033*spot.z*spot.z)*swell;
        float size=radius+.48*pixel;
        vec2 pin=gap/size;
        float sharp=1.-smoothstep(.48,1.8,pixel/radius);
        bead=sharp*(1.-smoothstep(.47,1.,dot(pin,pin)))*(1.-film);
        shine=bead*sharp*exp(-17.*dot(pin+vec2(.22,.39),pin+vec2(.22,.39)));
      }
      float drop=wet*(head+bead*(1.-head));
      float trail=wet*film;
      roughnessFactor-=.068*wet+.17*trail+.24*drop;
      diffuseColor.rgb*=1.-.077*wet-.28*trail-.31*drop;
      micro+=.22*drop;
      vec2 spark=cap+vec2(.002,.003);
      float lobe=1.+12000.*pixel*pixel;
      float glint=exp(-64000.*dot(spark,spark)/lobe)/lobe;
      totalEmissiveRadiance+=finishSun*cavity*vec3(.67,.89,1.09)*wet*
        (.48*shine+head*(.054+.69*glint));
      // The wet channel transmits less of the broad sky reflection.
      // Retain the sharp catchlight above the darker meniscus.
      cavity*=1.-.24*trail-.35*drop;
    }`;

// Draw the alloy out along the sweep. Both frequencies close after
// one turn. Differentiate the circle instead of the wrapped angle so
// the mip level stays the same on both sides of the atan cut.
export const turnFinish=`
{
  vec3 tx=dFdx(vTurn),ty=dFdy(vTurn);
  if(vTurn.x>-1.8){
    float s=vTurn.x;
    vec2 circle=vTurn.yz;
    float turn=atan(circle.y,circle.x)*.159154943;
    vec2 tangent=.159154943*vec2(-circle.y,circle.x)/max(.5,dot(circle,circle));
    vec2 du=vec2(tx.x,dot(tx.yz,tangent)),dv=vec2(ty.x,dot(ty.yz,tangent));
    float twist=6.2831853*(3.*turn+.014*s);
    float phase=turn+.002*sin(twist);
    du.y+=.01257*cos(twist)*(3.*du.y+.014*du.x);
    dv.y+=.01257*cos(twist)*(3.*dv.y+.014*dv.x);
    // The long axis of the grain in the shared tile is Y.
    vec2 flow=vec2(phase,s),broad=vec2(5.,.082),fine=vec2(23.,.28);
    vec2 draw=textureGrad(finishTile,flow*broad,du.yx*broad,dv.yx*broad).ba;
    vec2 thread=textureGrad(finishTile,flow*fine,du.yx*fine,dv.yx*fine).ba;
    float close=1.-smoothstep(.028,.102,range);
    float grain=(draw.x-.517)*.64+(thread.x-.517)*.52;
    micro=close*grain;
    fleck=close*((draw.y-.5)*.62+(thread.y-.5)*.47);

    // Deep oxide at the throat, burnished crests either side. Widen
    // the narrowest returns by a pixel and lose them in the distance.
    float edge=min(s,60.-s);
    float px=abs(tx.x)+abs(ty.x);
    float lip=close*(1.-smoothstep(.05,.38,px));
    float crest=lip*((1.-smoothstep(.018,.102+px,abs(edge-1.12)))+
                 .78*(1.-smoothstep(.03,.14+px,abs(edge-4.53))));
    float throat=lip*(1.-smoothstep(.052,.38+px,abs(edge-3.82)));
    float grazing=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
    float wave=.5+.5*sin(6.2831853*(phase*6.+.019*s)+3.6*grazing+.64*draw.x);
    vec3 tint=mix(vec3(.46,.81,1.18),vec3(1.19,.76,.32),bronze);
    float temper=close*(wave-.5);
    diffuseColor.rgb*=1.+.42*crest+temper*.74*(tint-.75);
    cavity*=1.-.61*throat;
    roughnessFactor+=.18*throat-.11*crest-.082*temper;
    metalnessFactor+=.19*close;
    polish=close*(.38+.79*wave+2.1*crest-.29*throat+.97*grain)*tint;
    ${dew(true)}
  }
}`;

// Ceramic walls remain uninterrupted. The folds catch a sheen with
// streaks at two scales, slanting very slightly with the cooling flow.
export const shellFinish=`
{
  float pixel=1000.*max(length(dFdx(vViewPosition)),length(dFdy(vViewPosition)));
  float close=weight*(1.-smoothstep(.006,.042,pixel));
  vec2 drawn=uv+vec2(.026*coat.x+.03*bloom,.023*coat.x);
  // Vary the grain direction inside the ceramic to keep the two
  // lattices from reading as the warp and weft of a woven fabric.
  vec2 mottled=mat2(.842,.54,-.54,.842)*drawn+.008*(brush.xy-.5);
  vec2 satin=texture2D(finishTile,drawn/vec2(1.74,.63)).ba;
  vec2 frost=texture2D(finishTile,mottled/vec2(.392,1.13)+.47).ba;
  float veil=(satin.x-.52)*.64+(frost.x-.52)*.72;
  float silk=(satin.y-.5)*.51+(frost.y-.5)*.71;
  // Long, faint ridges show under oblique light. Feather the fines
  // before they reach a screen pixel, including while looking up.
  float stria=weight*(1.-smoothstep(.026,.16,pixel))*veil;
  float brushLine=(brush.x-.52)*.72+silk;
  micro+=.53*stria+close*.38*brushLine;
  fleck=.77*fleck+close*(.26*silk+.29*(pores.x-.52));
  roughnessFactor-=.39*stria+close*.36*brushLine;
  diffuseColor.rgb*=1.+stria*vec3(.23,.18,.12);

  // Cooling fronts in one continuous casting. Use chart coordinates so
  // the broad flow runs around a curved corner without a projection seam.
  float ceramic=wall*(1.-step(.3,metalnessFactor))*(1.-smoothstep(.051,.102,range));
  float fold=sin(.42*h+.055*across.x)+.61*sin(.79*h-.044*across.y)+
             .34*sin(.133*h+.092*across.y)+.91*cloud;
  float width=fwidth(fold);
  float body=ceramic*(1.-smoothstep(.29,.86,width));
  float temper=body*(smoothstep(-.74,.63,fold)-.5);
  float front=body*(1.-smoothstep(.025,.19+width,abs(fold)))*
              (1.-smoothstep(.11,.39,width));
  // At arm's length, grains in the glassy layer resolve into fine
  // translucent streaks. They catch more skylight at a raking angle.
  float grazing=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
  float glaze=(satin.x-.52)+.63*(coat.x-.52)-.53*(frost.x-.52);
  float grain=ceramic*close*(smoothstep(.057,.175,glaze)-.14);
  roughnessFactor-=(.10*temper+.083*front+.135*grain)*(.67+.73*grazing);
  diffuseColor.rgb*=1.+vec3(.075,.047,.024)*temper+
                    vec3(.018,.035,.054)*front+vec3(.041,.056,.067)*grain;
  micro+=.034*grain;
  ${dew(false)}
}`;

// The directional shadow covers a whole 3.8 km district. Resolve just
// the few centimetres at each sole in the wearer's local tangent plane.
// The shadowed area stays fixed in metres at any viewing angle.
export const bootContact=`
{
  float pixel=1000.*max(length(dFdx(vViewPosition)),length(dFdy(vViewPosition)));
  if(streetWalk&&pixel<.38&&length(vViewPosition)<.12){
    for(int i=0;i<crewStance.length();i++){
      vec4 pose=crewStance[i];
      vec2 d=1000.*vec2(vFinishWorld.x-pose.x,dot(vFinishWorld.yz,pose.yz));
      float d2=dot(d,d);
      if(d2<1.){
        vec2 f=vec2(cos(pose.w),sin(pose.w));
        vec2 foot=vec2(dot(f,d)-.038,dot(vec2(-f.y,f.x),d));
        vec2 stride=vec2(.071,.164);
        vec2 sole=abs(foot-(foot.y<0.?-stride:stride));
        float dist=length(max(sole-vec2(.106,.034),vec2(0.)));
        float edge=1.-smoothstep(.034,.147+pixel*.4,dist);
        float soft=(1.-smoothstep(.04,.95,d2))*.32;
        float shade=(soft+.46*edge)*(1.-smoothstep(.042,.38,pixel));
        footingLight*=1.-shade;
        diffuseColor.rgb*=1.-shade;
        totalEmissiveRadiance*=1.-shade;
      }
    }
  }
}
`;
