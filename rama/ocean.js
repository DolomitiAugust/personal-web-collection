import {waterOptics} from './water-optics.js?v=25';
import {profile} from './bank.js?v=15';
import {swellShader} from './swell.js?v=25';
import {wakeShader,wakeUniforms} from './wake.js?v=25';
export {updateVoyage} from './wake.js?v=25';
import {breakupShader,breakupUniforms} from './floes.js?v=17';
export {updateBreakup} from './floes.js?v=17';
import * as T from './vendor/three.module.min.js';
import {frozenShader,frozenUniforms} from './frozen.js?v=16';
export {updateIce} from './frozen.js?v=16';

// A periodic directional wave spectrum. Store both analytical derivatives
// and the crest height, so one texture lookup per scale supplies a normal.
function spectrum() {
  const n=256, mask=n-1, size=n*n;
  const dx=new Float32Array(size), dy=new Float32Array(size), h=new Float32Array(size);
  const wave=Float32Array.from({length:n},(_,k)=>Math.sin(k*2*Math.PI/n));
  let seed=20111;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  for (let i=0;i<56;i++) {
    const a=(random()+random()-1)*1.48, k=5+random()**1.6*36;
    const x=Math.round(k*Math.cos(a)), y=Math.round(k*Math.sin(a));
    const phase=Math.floor(n*random()), strength=.12+.13*random();
    const fx=strength*x/k, fy=strength*y/k, fh=strength*11/k;
    for (let v=0,j=0;v<n;v++) {
      let p=phase+v*y;
      for (let u=0;u<n;u++,p+=x,j++) {
        const c=wave[(p+n/4)&mask];
        dx[j]+=fx*c; dy[j]+=fy*c;
        h[j]+=fh*wave[p&mask];
      }
    }
  }
  const buffer=new Uint8ClampedArray(size*4);
  for (let i=0;i<size;i++) {
    buffer[i*4]=128+dx[i]*40;
    buffer[i*4+1]=128+dy[i]*46;
    buffer[i*4+2]=128+h[i]*35;
    // Reuse the spare channel for sub-metre bubbles and foam erosion.
    buffer[i*4+3]=random()*255;
  }
  const texture=new T.DataTexture(new Uint8Array(buffer.buffer),n,n);
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.generateMipmaps=true;
  texture.anisotropy=4;
  texture.minFilter=T.LinearMipmapLinearFilter;
  texture.magFilter=T.LinearFilter;
  texture.needsUpdate=true;
  return texture;
}

// A periodic field of fracture planes. Store distance to a nearby fracture,
// thickness of the parent slab and the bearing of its edge. Both sides of a
// lead retreat from the same fault as the pack breaks up (17-18 to 17-26).
function packIce() {
  const size=512, cells=12;
  let state=17726;
  const random=()=>((state=Math.imul(1664525,state)+1013904223)>>>0)/4294967296;
  const seeds=Array.from({length:cells*cells},()=>[random(),random(),random()]);
  const data=new Uint8ClampedArray(size*size*4);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=(i+.5)*cells/size,y=(j+.5)*cells/size;
    const col=Math.floor(x),row=Math.floor(y);
    let first=9,second=9,px,py,qx,qy,height;
    for(let b=row-1;b<=row+1;b++)for(let a=col-1;a<=col+1;a++){
      const seed=seeds[(a+cells)%cells+cells*((b+cells)%cells)];
      const u=a+.035+.93*seed[0]-x,v=b+.035+.93*seed[1]-y;
      const d=u*u+v*v;
      if(d<first){
        second=first;qx=px;qy=py;
        first=d;px=u;py=v;height=seed[2];
      }else if(d<second){second=d;qx=u;qy=v;}
    }
    const k=4*(i+size*j),dx=qx-px,dy=qy-py;
    const scale=1/Math.sqrt(dx*dx+dy*dy);
    data[k]=255*(second-first)*scale;
    data[k+1]=255*height;
    data[k+2]=127.5*(1+dx*scale);
    data[k+3]=127.5*(1+dy*scale);
  }
  const map=new T.DataTexture(new Uint8Array(data.buffer),size,size);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.anisotropy=4;
  map.needsUpdate=true;
  return map;
}

const vertexShader=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vViewPosition;
  varying vec3 seaPoint;
  varying vec2 seaUV;
  varying vec4 wave;
  uniform vec4 chartOrigin,island;
  uniform float seaRadius,halfSea,swellPower,swellTime;
  ${swellShader}
  void main() {
    vec3 pos=position;
    seaUV=uv;
    wave=vec4(0.);
    if(swellPower>0.){
      // The fine grid travels with the eye. Wave phase stays in Rama's
      // frame, in metres measured at the water radius, not the chart.
      pos.x=clamp(chartOrigin.x+position.x,-halfSea,halfSea);
      pos.yz=mat2(chartOrigin.zw,vec2(-chartOrigin.w,chartOrigin.z))*position.yz;
      seaUV=vec2(.5+.5*pos.x/halfSea,chartOrigin.y+uv.y);
      float dist=length(cameraPosition-pos)*1000.;
      if(dist<78.){
        float s=(fract(seaUV.y-island.x+.5)-.5)*seaRadius*2000.*PI;
        wave=sampleSwell(vec2(pos.x*1000.,s),swellTime,swellPower);
        wave*=1.-smoothstep(26.,78.,dist);
        pos.yz*=1.-wave.x*.001/seaRadius;
      }
    }
    vec4 mvPosition = modelViewMatrix * vec4(pos,1.);
    vViewPosition = -mvPosition.xyz;
    seaPoint = (modelMatrix * vec4(pos,1.)).xyz;
    gl_Position = projectionMatrix * mvPosition;
    #include <logdepthbuf_vertex>
  }
`;

const fragmentShader=`
  #include <common>
  #include <logdepthbuf_pars_fragment>
  varying vec3 vViewPosition;
  varying vec3 seaPoint;
  varying vec2 seaUV;
  varying vec4 wave;
  uniform sampler2D slopes,packMap;
  uniform float ice,power,blue,cloud,waveSpan,viewHeight;
  uniform vec4 signal;
  uniform float seaRadius;
  uniform vec4 island;
  uniform vec2 firstLight;
  uniform vec3 keyDir;
  uniform vec4 trough;
  uniform float floorWidth;
  uniform float halfSea;
  uniform vec2 cliffs;
  ${wakeShader}
  ${waterOptics}

  // Integer circumferential frequencies wrap without a seam at the lid.
  // Each band has a different propagation direction and physical wavelength.
  vec3 band(vec2 uv0,vec2 along,vec2 across, float rate) {
    vec3 w=texture2D(slopes,uv0.x*along+uv0.y*across-vec2(swellTime*rate,0.)).rgb-.50196;
    return vec3(dot(w.xy,normalize(along)),dot(w.xy,normalize(across)),w.z);
  }
  float square(float x) { return x*x; }
  // The expedition's searchlights catch the breaking ice before dawn.
  // Distances in the tangent plane are km. Keep the footprints fixed on
  // the surface as the visitor looks up at the far side of the cylinder.
  // Second lamp above the ice door. As in searchlight.js, the chart
  // uses radius 8 km and measures circumferentially from New York.
  const vec2 breach=vec2(-2.,4.*PI-26.4);
  float searchlight(vec2 p) {
    vec2 a=(p-vec2(-3.61,.13))/vec2(1.18,.42);
    vec2 b=(p-breach)/vec2(1.09,.52);
    a.y+=a.x*.42;
    b.y-=b.x*.55;
    float r=min(dot(a,a),dot(b,b));
    return .58*exp(-.88*r)+.42*(1.-smoothstep(.38,1.24,r));
  }

  vec3 pack(vec3 water,vec2 q,vec2 local,float shore,float facing,float shadow,float specular,float lamps) {
    // Two interlocking scales of floes and two finer scales of clear,
    // refrozen cracks. Whole numbers of periods along the circumference.
    vec2 warp=texture2D(slopes,q*vec2(1.4,7.)).xy-.5;
    vec2 shear=texture2D(slopes,q*vec2(6.4,32.)).xy-.5;
    vec2 chips=texture2D(slopes,q*vec2(55.,278.)).xy-.5;
    vec2 uv=q*vec2(1.61,8.)+warp*.014+shear*.0028;
    vec4 slab=texture2D(packMap,vec2(uv.x-uv.y*.75,uv.y+uv.x*.75));
    vec4 flake=texture2D(packMap,q*vec2(10.3,52.)+warp*.05+shear*.017+chips*.004);
    vec4 frost=texture2D(packMap,vec2(q.x*93.+q.y*197.,q.y*470.-q.x*39.)+chips*.018);
    vec4 veins=texture2D(packMap,q*vec2(1390.,7032.));
    // The sheet fails beneath a searchlight. A broken ring of foam
    // spreads from the opening (17-21), before the lamps come on.
    float retreat=1.-ice;
    vec2 vent=local-breach;
    float r=length(vent*vec2(1.06,.93))+.31*warp.x+.13*shear.y+.045*chips.y;
    float front=r-retreat*1.28;
    float surge=smoothstep(.18,.55,ice)*(1.-smoothstep(.68,.98,ice));
    float froth=1.-smoothstep(.008,.134,abs(front+.043+.024*shear.x));
    float wake=1.-smoothstep(.002,.037,abs(front+.129+.08*warp.y));
    float tip=1.-smoothstep(.04,.13,frost.r);
    float wash=smoothstep(-.36,.56,1.35*chips.x+.78*shear.y+frost.g-.37);
    // Open leads expose dark blue water, with brighter windward crests.
    water*=mix(vec3(1.),vec3(.34,.39,1.68)*(.9+chips.x),surge);
    water+=vec3(.59,.91,1.47)*(froth+.62*wake)*(wash+.28*tip)*surge;
    // A few bright remnants linger along the island after daybreak.
    float lead=.019+retreat*.24+max(0.,.5-ice)*(.84+1.28*smoothstep(.05,.85,shore));
    lead+=surge*((1.-smoothstep(-.18,.01,front))*1.02+warp.x*.27+shear.y*.09);
    lead+=retreat*(.37*(.5-slab.g)+.21*(.5-flake.g)+.105*shear.x+.065*chips.y);
    float d=min(slab.r-lead,.27*flake.r+.172*(slab.g-.37)+.035*ice-.053*retreat);
    float w=clamp(fwidth(d)*.67,.005,.069);
    float cover=mix(smoothstep(-w,w,d),1.,smoothstep(.71,1.,ice))*smoothstep(0.,.075,ice);
    float rim=(1.-smoothstep(.0,.03+w,abs(d-.004)))*smoothstep(0.,.075,ice);
    float fractures=tip*.38+
                    (1.-smoothstep(.01,.064,veins.r))*.33;
    float thickness=.59+.58*slab.g+.23*(flake.g-.5)+.18*(frost.g-.5);
    float bloom=clamp(.36+warp.y*.85+.6*shear.x+.58*chips.x,0.,1.);
    vec3 sheet=mix(vec3(.092,.31,.48),vec3(.57,.79,.89),bloom);
    sheet*=thickness*(1.-fractures)*(.82+.14*veins.g+.25*(1.-facing));
    sheet+=vec3(.69,.89,.96)*(rim*(.5+.28*(slab.b-slab.a))+.22*fractures*frost.g);
    sheet*=1.-shadow*.27-.52*rim*smoothstep(.68,1.,ice);
    sheet+=vec3(.58,.81,1.)*(.15*specular*power+.17*lamps)*(1.-shadow);
    water+=vec3(.46,.64,.72)*rim*retreat*(.42+chips.x);
    return mix(water,sheet,cover);
  }

  ${frozenShader}
  ${breakupShader}
  void main() {
    #include <logdepthbuf_fragment>
    vec3 eye=normalize(cameraPosition-seaPoint);
    vec3 up=vec3(0.,-normalize(seaPoint.yz));
    vec3 east=vec3(0.,up.z,-up.y);
    if(springMix>=1.){
      gl_FragColor=vec4(melt(seaPoint,length(vViewPosition)),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      return;
    }
    if(iceBeam.w>0.){
      gl_FragColor=vec4(glassSea(up,east,eye),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      return;
    }
    vec3 lightDir=keyDir;
    vec2 q=seaUV-vec2(.5);
    vec3 swell=band(q,vec2(6.15,-2.2),vec2(11.,31.),.0019);
    vec3 chop=band(q,vec2(23.4,9.5),vec2(-48.,118.),.0042);
    vec3 ripple=band(q,vec2(107.,-67.),vec2(339.,541.),.009);
    // The longest component spans about 1/5 of a tile. Stop sampling
    // after even that wavelength fits in a pixel at the nearest water.
    // Use a uniform branch so the texture derivatives stay well defined.
    float footprint=waveSpan/viewHeight;
    vec3 fine=vec3(0.),capillary=vec3(0.);
    if(footprint<2.6)fine=band(q,vec2(760.,173.),vec2(-875.,3845.),.024)
                             *(1.-smoothstep(1.6,2.6,footprint));
    if(footprint<.15)capillary=band(q,vec2(13700.,-3500.),vec2(17703.,69294.),.081)
                                 *(1.-smoothstep(.09,.15,footprint));
    vec2 slope=swell.xy*.085+chop.xy*.11+ripple.xy*.15+fine.xy*.18+capillary.xy*.14;
    // Average the unresolved glints at grazing incidence. The close
    // ripples still perturb both the skyline and the specular lobe.
    float flattening=1.-smoothstep(.015,.20,dot(up,eye));
    float breakup=4.*ice*(1.-ice);
    slope*=(1.-.31*flattening)*(1.+breakup*.82);
    // At forty-eight hours the sea is green (21-56). A long swell
    // changes the reflection even when the wind ripples are subpixel.
    // The y coefficients complete whole cycles around the 50 km ring.
    vec3 current=vec3(0.);
    bool voyage=raftCentre.w>=0.;
    if(cloud>0.||voyage){
      current=band(q,vec2(.34,-.21),vec2(1.,2.),.00024);
      slope+=cloud*(.041*current.xy+.034*chop.xy+.019*fine.xy);
    }
    vec4 wake=vec4(0.);
    vec2 hull=vec2(0.);
    float nearRaft=0.;
    float rippleLight=0.;
    if(voyage){
      // Calm after the storm. Only capillary waves and the nearest
      // facets pick up the individual reflections at seated eye level.
      slope=.83*slope+current.xy*.028+fine.xy*.036;
      vec3 wavelet=band(q,vec2(2760.,-1810.),vec2(9151.,13959.),.074);
      slope+=.14*wavelet.xy;
      rippleLight=dot(vec3(.62,.35,.41),vec3(wavelet.z,capillary.z,fine.z));
      vec3 offset=(seaPoint-raftCentre.xyz)*1000.;
      hull=aboard(vec2(offset.x,dot(offset.yz,vec2(raftCentre.z,-raftCentre.y))/seaRadius));
      float pixel=max(length(dFdx(hull)),length(dFdy(hull)));
      nearRaft=1.-smoothstep(32.,38.,length(offset));
      if(nearRaft>0.){
        wake=bowAndWake(hull,pixel,aboard(vec2(lightDir.x,-dot(lightDir,east))))*nearRaft;
        slope+=wake.xy;
      }
    }
    float rangeKm=length(vViewPosition);
    float nearWater=(1.-smoothstep(.030,.075,rangeKm))*min(swellPower,1.);
    // Diffracted wavelets at the two walls and the moored float frame.
    // Circumferential frequencies are integral even across the lid.
    vec3 fleck=vec3(0.);
    if(swellPower>0.){
      fleck=band(q,vec2(4100.,1720.),vec2(-8700.,20737.),.113);
      float wallNear=1.-smoothstep(.0,.017,halfSea-abs(seaPoint.x));
      slope+=nearWater*(.053+.121*wallNear)*fleck.xy;
    }
    float rimFoam=0.;
    if(!voyage&&atSteps&&nearWater>0.){
      vec3 h=intoDrums*((seaPoint-drumOrigin)*1000.);
      vec2 rim=abs(h.xz)-vec2(1.41,.87);
      float dst=length(max(rim,vec2(0.)));
      if(dst<1.){
        float lip=sin(42.*dst-4.4*swellTime+fleck.x)*exp(-6.*dst);
        slope+=nearWater*.028*lip*sign(h.xz)*vec2(1.,-1.)*smoothstep(vec2(-.11),vec2(.06),rim);
        rimFoam=exp(-14.*dst)*smoothstep(-.25,.36,fleck.z+fine.x+.21*lip);
      }
    }
    // Differentiate the displaced surface in the local tangent plane.
    slope-=wave.yz;
    vec3 n=normalize(up+vec3(slope.x,0.,0.)+east*slope.y);
    vec3 reflection=reflect(-eye,n);
    float elevation=dot(reflection,up);
    float tangent=dot(reflection,east);
    float facing=saturate(dot(n,eye));
    float sun=saturate(dot(lightDir,up)*.78+.22);

    // A lamp is only visible above the nearer coast. The 500 m south
    // cliff masks a much larger fan of reflected rays than the north.
    float tWall=(halfSea-sign(reflection.x)*seaPoint.x)/max(.00001,abs(reflection.x));
    float wallAltitude=seaRadius-length(seaPoint.yz+tWall*reflection.yz);
    float rim=reflection.x<0.?cliffs.x:cliffs.y;
    float blur=.00018+.009*min(tWall,1.);
    float clearWall=smoothstep(rim-blur,rim+blur,wallAltitude);

    // Intersect the plain beyond the coast. Fold its three meridians
    // into a signed offset in km. sin(3a)/3 is linear across the mouth.
    float beam2=max(.00001,dot(reflection.yz,reflection.yz));
    float radial=length(seaPoint.yz);
    float deck=seaRadius-rim;
    float rd=radial*elevation;
    float chord=rd*rd-beam2*(radial-deck)*(radial+deck);
    float root=sqrt(max(0.,chord));
    float travel=max(0.,rd+root)/beam2;
    vec2 hit=normalize(seaPoint.yz+travel*reflection.yz);
    float xHit=abs(seaPoint.x+travel*reflection.x);
    float cosine=dot(hit,firstLight);
    float triple=cosine*(4.*cosine*cosine-3.);
    float sine=dot(hit,vec2(-firstLight.y,firstLight.x));
    float offset=deck*sine*(4.*cosine*cosine-1.)/3.;
    float endGap=min(xHit-trough.x,trough.y-xHit);
    float passage=clearWall*step(0.,triple)*step(0.,chord)*smoothstep(-.16,.16,endGap);

    // A ray through the opening can still terminate on a bank or the
    // square end. Intersect the deeper diffuser and clip its projected
    // interval against the lip before filtering, preserving thin glints.
    float dr2=trough.w*(2.*deck+trough.w);
    float depthRay=dr2/(sqrt(root*root+beam2*dr2)+root);
    float shift=depthRay*dot(reflection.yz,vec2(-hit.y,hit.x))*deck/(deck+trough.w);
    float lo=max(-trough.z,-floorWidth-shift);
    float hi=min( trough.z, floorWidth-shift);
    float pen=.009+.0009*min(25.,travel)+min(.7,.5*fwidth(offset));
    float core=max(0.,smoothstep(lo-pen,lo+pen,offset)-smoothstep(hi-pen,hi+pen,offset));
    core*=smoothstep(-.08,.08,trough.y-xHit-depthRay*abs(reflection.x));
    float lip=smoothstep(-trough.z-pen,-trough.z+pen,offset)-smoothstep(trough.z-pen,trough.z+pen,offset);
    float spill=1.-smoothstep(.055,.59,abs(offset));
    // The path back to the eye receives its own atmospheric attenuation.
    // Here account only for the incoming leg between lamp and wave.
    passage/=1.+travel*(.021+.027*cloud);
    float lamps=(2.5*core+1.2*lip+.63*spill)*passage;

    // Only a few metres of the illuminated surface contribute to the body
    // colour. At low incidence the reflected wall and sky dominate.
    float illumination=.42+.58*sun+.27*swell.z+.15*chop.z;
    vec3 body=mix(vec3(.037,.135,.081),vec3(.017,.139,.31),blue*power)*illumination;
    float sunlight=saturate(dot(reflection,lightDir));
    vec3 environment=mix(vec3(.028,.060,.059),vec3(.149,.192,.18),square(sunlight));
    environment+=mix(vec3(.35,.46,.51),vec3(.32,.78,1.35),blue)*lamps*power;
    environment+=vec3(.06,.086,.095)*(1.-smoothstep(.0,.30,abs(elevation-.15)));
    // Silvery rim of the far bowl, broken up by wind ripples.
    float haze=1.-smoothstep(.0,.149,abs(elevation-.272));
    environment+=vec3(.39,.345,.265)*haze*sunlight;
    environment*=.54+.46*sun;

    if(cloud>0.){
      // The air scatters warm light onto the immersed particles while
      // shaded troughs retain the dark tint of deeper water.
      float tide=clamp(.52+.98*current.z+.37*swell.z+.19*chop.z,0.,1.);
      vec3 green=mix(vec3(.023,.105,.049),vec3(.116,.275,.041),tide);
      body=mix(body,green*(.32+.84*illumination),cloud);
      // Intercept the cloud tube with the reflected ray. At incidence
      // below the tangent to the tube the far bank remains in view.
      float beam=dot(reflection.yz,reflection.yz);
      float tNear=max(0.,elevation)*seaRadius/max(beam,.0001);
      vec2 nearPoint=seaPoint.yz+tNear*reflection.yz;
      float cover=1.-smoothstep(2.75,3.82,length(nearPoint)+.36*current.x);
      float at=tNear-sqrt(max(0.,(3.35*3.35-dot(nearPoint,nearPoint))/max(beam,.0001)));
      cover*=1.-smoothstep(20.,24.,abs(seaPoint.x+at*reflection.x));
      vec3 cloudTint=mix(vec3(.147,.18,.219),vec3(.69,.655,.54),
                         saturate(.23+.48*sunlight+.47*current.y+.35*swell.y));
      environment=mix(environment,cloudTint,cloud*cover);
    }

    if(voyage){
      // Viewed straight up from the raft, the opposite strip of sea
      // has its own local vertical. Diffuse fill from all six valleys
      // keeps its green distinct from the adjacent gold-blue plains.
      float scatter=saturate(.51+1.24*current.z+.54*swell.z+.23*chop.z);
      float sector=-dot(up.yz,firstLight);
      float skylight=.5+.5*sector*(4.*sector*sector-3.);
      vec3 green=mix(vec3(.018,.109,.056),vec3(.099,.27,.061),scatter);
      body=green*(.68+.30*sun+.16*skylight+.34*swell.z+.24*chop.z);
      body*=(1.+.85*rippleLight)*(1.-.17*nearRaft);
      environment*=vec3(.72,.94,.94);
      environment+=vec3(.040,.081,.076)*(.35+.65*skylight);
      // Silver scatter just outside the mirror image of a light well.
      float glint=pow(max(0.,triple),24.);
      environment+=vec3(.59,.506,.317)*glint*passage;
    }

    float wall=smoothstep(-blur,0.,wallAltitude+.00016)*(1.-clearWall);
    vec3 face=reflection.x<0.?vec3(.19,.24,.26):vec3(.014,.02,.023);
    environment=mix(environment,face,wall*exp(-.22*tWall));

    // Project the New York breakwater, three ring complexes and tall
    // central stacks into the broken reflections. Island coordinates use
    // the same reference arc lengths as the settlement mesh.
    float along=fract(seaUV.y-island.x+.5)-.5;
    vec2 local=vec2(seaPoint.x,along*island.y);
    vec2 gradient=local/(island.zw*island.zw);
    float bank=(dot(local,gradient)-1.)/(2.*max(.0001,length(gradient)));
    vec2 normal2=gradient/max(.0001,length(gradient));
    float shore=min(halfSea-abs(local.x),max(0.,bank));
    float t=-local.x/(abs(reflection.x)<.0001 ? .0001 : reflection.x);
    float side=t*tangent;
    float y=local.y+side;
    float delta=abs(y-2.5*clamp(floor(y*.4+.5),-1.,1.));
    float roof=.225+.135*(1.-smoothstep(.3,.6,delta))+.21*(1.-smoothstep(.11,.17,delta));
    float skyline=t*elevation-square(side)*.5/seaRadius;
    float towers=(1.-smoothstep(roof-.04,roof+.04,skyline))*(1.-smoothstep(1.,1.18,delta));
    float dyke=(1.-smoothstep(.04,.14,skyline))*(1.-smoothstep(island.w-.7,island.w+.2,abs(y)));
    float shadow=max(towers,dyke)*step(0.,t)*smoothstep(-.06,.03,skyline);
    environment*=1.-.68*shadow;
    environment+=vec3(.095,.068,.037)*shadow*(1.-smoothstep(.0,.021,abs(skyline-.085)));
    // Intersect a reflected ray with the curved dyke. Use the angle
    // coordinate of the actual deck rather than the far tower plane.
    vec2 chartRay=vec2(reflection.x,tangent*island.y/(2.*PI*seaRadius));
    float av=dot(chartRay/island.zw,chartRay/island.zw);
    float bv=dot(chartRay,gradient);
    float det=bv*bv-av*(dot(local,gradient)-1.);
    if(det>0.&&bv<0.){
      float d=(dot(local,gradient)-1.)/(sqrt(det)-bv);
      float height=seaRadius-length(seaPoint.yz+d*reflection.yz);
      float w=.0005+.008*clamp(d,0.,1.);
      float glint=1./(1.+2.7*max(0.,d));
      float mask=step(0.,d)*smoothstep(-w-.0003,-.0003,height)
                *(1.-smoothstep(.087-w,.087+w,height))*exp(-.14*d);
      vec3 rock=mix(vec3(.016,.027,.034),vec3(.047,.064,.068),smoothstep(.002,.026,height));
      rock+=glint*vec3(.47,.30,.14)*(1.-smoothstep(.0006,.0021+w,abs(height-.0115)));
      rock+=glint*vec3(.60,.42,.25)*(1.-smoothstep(.0005,.0018+w,abs(height-.086)));
      environment=mix(environment,rock,mask);
      shadow=max(shadow,mask);
    }
    // Schlick reflectance for water, n=1.333. Attenuate unresolved
    // grazing rays that would be blocked by the next wave.
    float F=.02037+.97963*pow(1.-facing,5.);
    float fresnel=F*(.72+.28*smoothstep(-.02,.15,elevation));
    if(nearWater>0.){
      vec3 bent=refract(-eye,n,1./1.333);
      vec2 metres=local*1000.;
      vec3 ray=vec3(bent.x,dot(bent,east)*island.y/(2.*PI*seaRadius),dot(bent,up));
      // Green suspended matter occupies a shallow layer. Refracting this
      // sample makes the pattern slide under, not with, the ripple crests.
      vec2 sampleUV=vec2(metres.x*.052,seaUV.y*2614.)+ray.xy*(.03328/max(.15,-ray.z));
      vec3 grains=texture2D(slopes,sampleUV+vec2(.013,-.006)*swellTime).rgb-.5;
      float caustic=smoothstep(.18,.52,grains.b+.58*grains.x-.23*grains.g);
      float focus=dot(wave.yz,vec2(9.6,-5.2));
      body*=1.+nearWater*clamp(.32*grains.b+.22*caustic+.37*focus+1.28*wave.x,-.46,.51);
      if(shore<.006||length(metres+vec2(1506.,0.))<18.)
        body=mix(body,submerged(body,metres,ray,wave.x,bank*1000.,normal2),nearWater);
      if(abs(metres.x+1506.)<36.&&abs(metres.y)<44.){
        float pier=enterBox(metres+vec2(1506.,0.),chartRay,vec2(6.5,11.5));
        float z=wave.x+elevation*pier;
        float rimLight=smoothstep(1.36,1.46,z)*(1.-smoothstep(1.79,1.9,z));
        vec3 metal=vec3(.032,.048,.052)+vec3(.20,.136,.065)*rimLight;
        float shade=nearWater*(1.-smoothstep(1.93,2.07,z))*(1.-smoothstep(12.,24.,pier));
        environment=mix(environment,metal,shade);
        shadow=max(shadow,shade);
      }
      if(voyage||atSteps){
        vec3 drum=intoDrums*((seaPoint-drumOrigin)*1000.);
        if(dot(drum,drum)<81.){
          environment=mix(environment,drums(environment,drum,intoDrums*reflection,false),nearWater*smoothstep(0.,.07,elevation));
          body=mix(body,drums(body,drum,intoDrums*bent,true),nearWater);
          if(!voyage){
            vec2 edge=abs(drum.xz)-vec2(1.42,.876);
            body*=1.-.55*(1.-smoothstep(-.09,.32,max(edge.x,edge.y)));
          }
        }
      }
    }
    vec3 colour=mix(body,environment,fresnel);

    // Broad reflected light plus a narrow, much hotter glint. At a
    // distance texture filtering removes subpixel capillary waves.
    float specular=3.8*square(.0027/(1.0027-sunlight))+.27*square(.035/(1.035-sunlight));
    specular=mix(specular,.28*specular+.19*square(.092/(1.092-sunlight)),cloud);
    colour+=vec3(1.,.90,.76)*specular*sun*(1.-shadow)*power;
    float edge=1.-smoothstep(0.,.12,shore);
    colour*=1.-.32*edge;
    // Wind-whipped white tips and a thin broken wash, not a surf beach.
    float crest=.75*chop.z+ripple.z+.75*fine.z+.45*capillary.z;
    float wash=1.-smoothstep(.0001,.0032+.002*chop.z,shore);
    float foam=wash*smoothstep(.06,.54,crest)+smoothstep(.55,.81,crest);
    if(nearWater>0.){
      // A narrow broken line clings to the wall. Farther out the froth
      // separates into filaments on the returning swell and dissipates.
      float lip=shore*1000.;
      vec2 pier=abs(local*1000.+vec2(1506.,0.))-vec2(6.5,11.5);
      float pierEdge=length(max(vec2(0.),pier));
      lip=min(lip,pierEdge);
      float burst=max(wave.w,(1.-smoothstep(.0,1.22,pierEdge))*saturate(.39+6.*wave.x));
      // Two advected scales in the spare spectrum channel. Keep the
      // return current patchy, especially over the submerged stair.
      float sheet=0.;
      if(lip<5.){
        vec2 flow=vec2(local.x*21.,seaUV.y*1056.)+vec2(-.004,.002)*swellTime;
        float swirl=texture2D(slopes,flow+.003*ripple.xy).a-.5;
        float dapple=texture2D(slopes,flow*7.+.013*fine.xy).a-.5;
        float veins=fine.z+.77*fleck.z+.75*ripple.x+.97*swirl+.74*dapple;
        float bubbles=smoothstep(-.18,.38,veins+.29*burst-.19);
        float fringe=1.-smoothstep(.013,.12+.24*burst,lip+.19*veins);
        float comb=1.-smoothstep(.02,.23,abs(lip-.15-.75*burst-.54*ripple.y-.39*swirl));
        sheet=fringe*(.10+.57*bubbles)+burst*(.15+.54*comb)*bubbles;
      }
      foam=mix(foam,min(1.,sheet+.20*rimFoam+.64*smoothstep(.62,.83,crest)),nearWater);
    }
    // Broken combs on exposed wave tops, with smoother water in the
    // lee of the ring complexes. Keep the frozen phases independent.
    foam+=cloud*(1.-shadow)*smoothstep(.31,.65,crest+.23*current.z)*.53;
    colour+=vec3(.37,.43,.38)*(foam+breakup*smoothstep(.32,.86,crest));
    if(voyage){
      colour*=1.-wake.w;
      float sparkle=smoothstep(.24,.53,rippleLight+.25*slope.y);
      colour+=vec3(.29,.355,.356)*sparkle*(1.-wake.w);
      float spray=clamp(.84+.50*capillary.z+.33*fine.z,.46,1.17);
      colour=mix(colour,vec3(.905,.984,.906)*spray,wake.z);
    }
    if(ice>0.)colour=pack(colour,q,local,bank,facing,shadow,specular,lamps*power);
    if(signal.w>=0.){
      // There are no searchlights yet. The axial source strikes the
      // unbroken ice at a grazing angle, a dim band beyond the plain.
      vec3 toLight=signal.xyz-seaPoint;
      float d=length(toLight);
      float lit=max(0.,dot(up,toLight)/d)*signal.w*98./(1.+d*d);
      colour*=vec3(.002,.004,.006)+vec3(.54,.74,.88)*lit;
    }else if(power<1.){
      vec3 beam=vec3(1.52,.76,.26)*searchlight(local);
      vec3 dark=(vec3(.019,.035,.068)+beam)*(colour+.087*foam*(1.-ice));
      colour=mix(dark,colour,power);
    }
    colour*=mix(vec3(1.),vec3(.69,.96,1.24),blue*power);
    if(springMix>0.)colour=mix(colour,melt(seaPoint,length(vViewPosition)),springMix);
    gl_FragColor=vec4(colour,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function ocean(model) {
  const R=model.projection.referenceRadius;
  const a=model.stairs.angles[0]*Math.PI/180+model.lights.relativeToStairsX/R;
  const {length,width,depth,shoreGap}=model.lights;
  const lip=model.sea.width/2+shoreGap;
  const material=new T.ShaderMaterial({
    name:'Cylindrical Sea · water',
    side:T.DoubleSide, vertexShader, fragmentShader,
    uniforms:{
      ...frozenUniforms(), ...breakupUniforms(), ...wakeUniforms,
      chartOrigin:{value:new T.Vector4()},swellTime:{value:0},swellPower:{value:0},atSteps:{value:false},
      slopes:{value:spectrum()}, packMap:{value:null},
      waveSpan:{value:0},viewHeight:{value:1},
      ice:{value:0},cloud:{value:0},power:{value:1},blue:{value:0},signal:{value:new T.Vector4(0,0,0,-1)},
      seaRadius:{value:R+model.sea.northCliff},
      firstLight:{value:new T.Vector2(Math.cos(a),Math.sin(a))},
      keyDir:{value:new T.Vector3(21,14,-14).normalize()},
      trough:{value:new T.Vector4(lip,lip+length,width/2,depth)},
      floorWidth:{value:profile(width*1000,depth*1000).foot*.001},
      island:{value:new T.Vector4(model.island.x/(2*Math.PI*R),2*Math.PI*R,
        model.island.width/2,model.island.length/2)},
      halfSea:{value:model.sea.width/2},
      cliffs:{value:new T.Vector2(model.sea.northCliff,model.sea.southCliff)}
    }
  });
  const viewport=new T.Vector4(),u=material.uniforms;
  u.iceBeam.value.w=0; // Vector4 defaults to w=1. Only updateIce enables this beam.
  material.onBeforeRender=renderer=>{
    if(u.waveSpan.value>0)u.viewHeight.value=Math.max(1,renderer.getCurrentViewport(viewport).w);
    // Open-water visits don't need the 512² fracture field.
    if(u.ice.value>0||u.iceBeam.value.w>0||u.springMix.value>0)u.packMap.value??=packIce();
  };
  return material;
}
