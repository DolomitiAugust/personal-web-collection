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

// Ceramic walls remain uninterrupted. The folds catch a sheen with
// streaks at two scales, slanting very slightly with the cooling flow.
// The same finish on the nickel skin is drawn along the pipe axis.
export const shellFinish=`
{
  float pixel=1000.*max(length(dFdx(vViewPosition)),length(dFdy(vViewPosition)));
  float close=weight*(1.-smoothstep(.006,.042,pixel));
  vec2 surface=uv;
  if(conduit>0.)surface=vec2(span,uv.y+dot(q,vec2(.4,.7)));
  vec2 drawn=surface+vec2(.026*coat.x+.03*bloom,.023*coat.x);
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
}`;
