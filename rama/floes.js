import * as T from './vendor/three.module.min.js';

// Chapter 17, shots 13–33. Metres in a developed patch of the cylinder.
// Its centre lies a quarter-turn from Alpha. X points south, Y runs
// round the sea, positive height points inwards to the rotation axis.
export const centre=new T.Vector3(-2,0,8.05);
const {PI,hypot,cos,sin}=Math;
function randomStream(seed){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
}
export function breakupUniforms(){
  return {springMix:{value:0},fixedLamp:{value:0},springBeam:{value:new T.Vector4(centre.x,centre.y,centre.z,-1)}};
}
function setTime(u,p){
  const beam=p?.beam??centre;
  u.springMix.value=p?(p.mix??1):0;
  u.fixedLamp.value=p&&!p.beam?1:0;
  u.springBeam.value.set(beam.x,beam.y,beam.z,p?p.time:-1);
}
export function updateBreakup(material,p){setTime(material.uniforms,p);}

// Same light cone, water level, propagation speed and ripple front on
// both the full cylinder and the three-dimensional patch in its focus.
const light=`
  uniform vec4 springBeam;
  uniform float springMix,fixedLamp;
  float beamAt(vec3 p) {
    vec3 origin=vec3(-24.45,-.059,0.);
    vec3 a=normalize(springBeam.xyz-origin),d=p-origin;
    vec3 delta=d-a*dot(a,d);
    float r2=dot(delta,delta)/(.016*.016*dot(d,d));
    // The general tour sees both stationary lamps. Norton sees only
    // the tracking cone, after almost 21 km of atmospheric attenuation.
    return (exp(-2.8*r2)+.17*exp(-.42*r2))*(1.-.47*fixedLamp);
  }
  float crestAt(float r,float t){
    float waveTime=max(0.,t-76.6);
    float front=r-119.-waveTime*(86.-min(waveTime,21.)*1.23);
    float peak=exp(-abs(front)*.062)+.61*exp(-abs(front+41.)*.083);
    return peak*smoothstep(76.,78.1,t)*(1.-smoothstep(91.,98.,t));
  }
`;

export const breakupShader=light+`
  vec3 melt(vec3 q,float km){
    vec2 pos=vec2(q.x+2.,8.05*atan(q.y,q.z))*1000.;
    float t=springBeam.w;
    float beam=beamAt(q);
    if(fixedLamp>0.){
      vec2 local=vec2(q.x,(fract(seaUV.y-island.x+.5)-.5)*island.y);
      vec2 a=(local-vec2(-3.61,.13))/vec2(1.18,.42);
      a.y+=a.x*.42;
      beam+=.49*exp(-1.1*dot(a,a));
    }
    vec2 uv=seaUV-.5;
    vec3 large=texture2D(slopes,uv*vec2(.98,5.)).rgb-.5;
    vec3 vein=texture2D(slopes,uv*vec2(16.4,83.)+.028*large.xy).rgb-.5;
    vec4 panel=texture2D(packMap,uv*vec2(.95,5.)+.018*large.xy+.002*vein.xy);
    vec4 shards=texture2D(packMap,uv*vec2(8.69,44.)+.047*large.xy+.009*vein.xy);
    float r=length(pos),trail=r+vein.z*78.+large.x*130.;
    float age=t-52.-abs(pos.y)*.00122-abs(pos.x)*.0013+large.y*3.+shards.y;
    float crack=smoothstep(0.,6.,age);
    float fine=texture2D(slopes,uv*vec2(223.,1128.)).z;
    float line=1.-smoothstep(0.,.075,shards.x);
    float gap=min(panel.x-.11*crack+.05*(panel.y-.5),shards.x-.09*crack);
    float lead=(1.-smoothstep(-.015,.015,gap))*crack;
    float wash=smoothstep(2.,14.,age)*(1.-smoothstep(26.,52.,age));
    float retreat=smoothstep(0.,24.,age);
    // Water exposed below the animated plates. Outside the optical
    // field, continue with a coarser fractured sheet around all 50 km.
    float inset=(1.-smoothstep(325.,600.,r))*smoothstep(53.,61.,t);
    float edge=smoothstep(-.022,.025,gap)*crack*(1.-smoothstep(.022,.061,gap));
    float white=crestAt(trail,t);
    vec3 chop=texture2D(slopes,uv*vec2(58.,294.)+vec2(-.036*t,.008*t)+.15*vein.xy).rgb-.5;
    vec3 tips=texture2D(slopes,uv*vec2(260.,1315.)+vec2(-.082*t,.013*t)+.2*chop.xy).rgb-.5;
    float splash=smoothstep(.05,.61,chop.z+tips.z*.8+vein.y*.47);
    vec3 water=vec3(.009,.082,.132)*(.77+chop.z+tips.x);
    water+=vec3(.16,.38,.54)*splash*splash;
    float waveRun=clamp((t-76.)*.067,0.,1.);
    float froth=exp(-.0012*r)*exp(-abs(t-77.)*.25)*smoothstep(71.,78.,t);
    float rush=.13*wash*line+.04*splash+froth*(1.-waveRun)+white*1.3;
    water+=vec3(.63,.87,1.)*rush*(.26+1.8*splash+chop.x);
    vec3 iceTint=vec3(.142,.259,.38)*(.86+large.y*.6+.38*vein.x+.23*fine+.12*panel.y);
    iceTint+=vec3(.09,.14,.18)*line*crack+vec3(.48,.71,.9)*(edge*.79+white)*(.39+fine);
    float opened=max(inset,lead);
    opened=max(opened,retreat*smoothstep(.3,.69,shards.y+large.z+vein.x));
    vec3 surf=mix(iceTint,water,opened);
    surf+=vec3(1.,1.38,1.55)*white*(.38+.87*splash+2.7*abs(vein.y));
    float lamp=1.-smoothstep(.005,.033,km);
    return surf*(vec3(.045,.096,.14)+beam*vec3(3.2,2.73,2.13)+lamp);
  }
`;

// Clip a Voronoi cell against the perpendicular bisector to a neighbour.
function trim(poly,nx,ny,d){
  const result=[];
  let a=poly.at(-1),da=a&&a[0]*nx+a[1]*ny-d;
  for(const b of poly){
    const db=b[0]*nx+b[1]*ny-d;
    if((da>0)!==(db>0)){
      const u=da/(da-db);
      result.push([a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1])]);
    }
    if(db<=0)result.push(b);
    a=b;da=db;
  }
  return result;
}

function pack(){
  const rand=randomStream(1719);
  const pos=[],attrs=[],skin=[],indices=[];
  // A fan of bevels around the fractured perimeter. Each solid has a
  // coarse broken sidewall extending below the free surface.
  function piece(poly,door=false){
    if(poly.length<3)return;
    const u=door?0:poly.reduce((s,p)=>s+p[0]/poly.length,0);
    const v=door?0:poly.reduce((s,p)=>s+p[1]/poly.length,0);
    const scale=door?1:.82+.18*rand(),seed=door?-1:rand();
    const thick=door?29:10+18*rand();
    const edge=[];
    for(let i=0;i<poly.length;i++){
      const [x,y]=poly[i],[a,b]=poly[(i+1)%poly.length];
      const length=hypot(a-x,b-y);
      const n=Math.ceil(length/(door?3.2:21));
      for(let j=0;j<n;j++){
        const s=j/n;
        let dx=(x+(a-x)*s-u),dy=(y+(b-y)*s-v);
        const r=hypot(dx,dy),splinter=rand();
        const corner=door&&Math.abs(dy)===125&&j===0;
        const notch=door?corner?1:1-(.15+splinter*5.7)/r:1-splinter*.065;
        dx*=notch;dy*=notch;
        edge.push([dx,dy,splinter,rand(),rand()]);
      }
    }
    function point(x,y,z,face,luma,spread=1){
      pos.push(x,y,z);
      attrs.push(u,v,seed,scale);
      skin.push(face,luma,spread);
    }
    const first=pos.length/3,N=edge.length;
    point(0,0,0,0,.83,0);
    for(let j=0;j<N;j++){
      const [x,y,a,b,c]=edge[j],r=hypot(x,y);
      const inset=door?1-(.6+b*2.)/r:.936;
      point(x*inset,y*inset,0,0,.83+.37*b);
      point(x,y,-.53-1.24*a,1,.7+b*.55);
      point(x*(1.+c*.011),y*(1.+c*.011),-thick*(.74+.2*b),2,.28+.43*c);
      point(x*.947,y*.947,-thick*(.96+.13*a),3,.26+.46*b);
      const k=first+1+4*j,m=first+1+4*((j+1)%N);
      indices.push(first,k,m);
      for(let t=0;t<3;t++)indices.push(k+t,m+t,k+t+1,m+t,m+t+1,k+t+1);
    }
  }
  const cells=[];
  for(let i=-10;i<=10;i++)for(let j=-9;j<=9;j++){
    const x=(i+rand()*.93-.46)*79,y=(j+rand()*.93-.46)*63;
    if(hypot(x*.73,y)<532)cells.push([x,y]);
  }
  for(const [x,y] of cells){
    const d=138;
    let polygon=[[x-d,y-d],[x+d,y-d],[x+d,y+d],[x-d,y+d]];
    for(const [a,b] of cells){
      const dx=a-x,dy=b-y;
      if(Math.abs(dx)>244||Math.abs(dy)>244||!dx&&!dy)continue;
      polygon=trim(polygon,dx,dy,(dx*(x+a)+dy*(y+b))*.5);
    }
    // Reserve the central ~240 × 250 m sheet for the lifting door.
    for(const [nx,ny,d] of [[1,0,121],[-1,0,121],[0,1,126],[0,-1,126]]){
      piece(trim(polygon,-nx,-ny,-d));
      polygon=trim(polygon,nx,ny,d);
    }
  }
  // At full extension the width across the torn edge is 250 m.
  piece([[-102,-111],[-53,-125],[-34,-111],[38,-125],[86,-119],
    [117,-97],[96,-49],[119,-13],[106,1],[110,47],[89,58],
    [81,114],[40,125],[2,122],[-22,112],[-52,119],[-98,91],[-118,64],
    [-111,12],[-119,-38]],true);
  const geo=new T.BufferGeometry();
  geo.setIndex(indices);
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('plate',new T.Float32BufferAttribute(attrs,4));
  geo.setAttribute('finish',new T.Float32BufferAttribute(skin,3));
  return geo;
}

// One periodic tile of trapped gas, planes of cloudy inclusions and
// splintering faults. UVs follow each piece even when it turns upright.
function crystal(){
  const rand=randomStream(1718),n=256,texels=new Uint8Array(n*n*4);
  for(let k=0;k<texels.length;k+=4){
    texels[k]=rand()*255;texels[k+1]=rand()*255;texels[k+2]=rand()*255;
  }
  for(let i=0;i<35;i++){
    let x=rand()*n,y=rand()*n,a=rand()*2*PI;
    const limit=rand()*140;
    for(let j=0;j<limit;j++){
      a+=.32*(rand()-.5);
      x+=cos(a);y+=sin(a);
      texels[((Math.floor(x)&255)+(Math.floor(y)&255)*n)*4+3]=(1-j/limit)*255;
    }
  }
  const tex=new T.DataTexture(texels,n,n);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
  tex.generateMipmaps=true;tex.needsUpdate=true;
  return tex;
}
const vertex=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  attribute vec4 plate;
  attribute vec3 finish;
  varying vec3 point,local;
  varying vec4 face;
  varying vec3 wave;
  ${light}
  vec3 wrapSea(vec3 p){
    float r=8.05-p.z*.001,a=p.y/8050.;
    return vec3(-2.+p.x*.001,r*sin(a),r*cos(a));
  }
  void main(){
    float t=springBeam.w;
    vec2 c=plate.xy;
    float r=length(c),s=plate.z;
    float opened=smoothstep(53.+r*.01,60.+r*.01,t);
    float pulse=crestAt(r,t);
    vec3 p=position;
    float gain=1.;
    if(s<0.){
      // Pivot at the north fracture until the remaining hinge fails.
      // A slight list leaves one luminous corner before submergence.
      float lift=smoothstep(60.5,72.,t),drop=smoothstep(72.,79.,t);
      float angle=1.425*lift+.2*drop,lean=-.031*lift+.39*drop;
      float radius=p.x+119.,h=p.z;
      p.x=radius*cos(angle)-h*sin(angle)-119.+93.*drop;
      p.z=radius*sin(angle)+h*cos(angle)+4.-287.*drop;
      p.y=cos(lean)*position.y;
      p.z+=sin(lean)*position.y;
      gain+=lift*.22;
    }else{
      // Heave, roll and damped binary impacts. The separating crests
      // shove each neighbour aside then the shortened lead closes.
      vec2 radial=c/max(r,1.);
      float phase=5.2*s+1.63*t;
      float age=t-76.4-(r-119.)/79.;
      float bounce=max(0.,sin(max(0.,age)*2.4))*exp(-max(0.,age)*.53);
      float pressure=max(0.,1.-abs(r-196.)/76.)*smoothstep(58.,63.,t);
      float motion=opened*(1.-.88*smoothstep(88.,104.,t));
      float roll=.1*motion*sin(phase)+.21*pulse+.29*pressure*sin(phase*.38);
      float spin=.23*motion*cos(.45*phase)+bounce*.14;
      p.xy=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*p.xy;
      p.xy*=mix(1.,plate.w*.948,opened)+.043*bounce;
      p.z-=dot(p.xy,radial)*roll;
      p.z+=3.2+motion*(2.2*sin(phase*.63)+2.*s)+5.*pulse+6.5*bounce;
      p.z-=12.*smoothstep(485.,647.,r);
      p.xy+=c+(4.*motion+12.*pressure+9.*bounce)*radial;
      gain=.57+.5*s;
    }
    p.z-=7.*(1.-smoothstep(51.+r*.012,58.+r*.012,t));
    p.xy=mat2(.866025,-.5,.5,.866025)*p.xy;
    p.z-=(s<0.?261.:23.)*(1.-springMix);
    point=wrapSea(p);
    local=position;
    face=vec4(finish.xy,s,gain);
    wave=vec3(opened,pulse,finish.z);
    vec4 mvPosition=viewMatrix*vec4(point,1.);
    gl_Position=projectionMatrix*mvPosition;
    #include <logdepthbuf_vertex>
  }
`;
const fragment=`
  #include <common>
  #include <logdepthbuf_pars_fragment>
  uniform sampler2D lattice;
  varying vec3 point,local;
  varying vec4 face;
  varying vec3 wave;
  ${light}
  void main(){
    #include <logdepthbuf_fragment>
    float t=springBeam.w;
    vec2 p=local.xy+face.z*160.+local.z*vec2(.13,.62);
    vec3 grain=texture2D(lattice,p/323.).rgb-.5;
    vec3 wet=texture2D(lattice,p/1703.+grain.xy*.003).rgb-.5;
    vec3 depth=texture2D(lattice,p/5278.+wet.xy*.003).rgb-.5;
    vec4 frost=texture2D(lattice,p/164.+.007*grain.xy);
    vec4 plane=texture2D(lattice,p/355.+.003*wet.xy);
    float d=clamp(.44+.44*depth.x+.31*wet.y+.17*grain.x+.12*frost.r,0.,1.);
    float edge=smoothstep(.81,1.01,face.x);
    vec3 normal=normalize(cross(dFdx(point),dFdy(point)));
    vec3 eye=normalize(cameraPosition-point);
    vec3 lamp=normalize(vec3(-24.45,-.059,0.)-point);
    normal=normalize(normal+grain*.083+wet*.055);
    float glint=pow(max(0.,dot(reflect(-lamp,normal),eye)),19.);
    float grazing=pow(1.-abs(dot(normal,eye)),3.);
    float rim=1.-smoothstep(0.,.009,abs(face.x-.95));
    float vein=frost.a+.92*plane.a;
    float beam=beamAt(point);
    vec3 colour=mix(vec3(.032,.088,.16),vec3(.34,.57,.72),d*d);
    colour+=vec3(.09,.16,.19)*vein;
    float lift=smoothstep(60.5,71.,t);
    float eclipse=smoothstep(-2.08,-1.96,point.x)*(1.-smoothstep(-1.89,-1.51,point.x))*
      (1.-smoothstep(.07,.131,abs(point.y-.061)))*
      smoothstep(62.,66.,t)*(1.-smoothstep(73.,78.,t));
    if(face.z<0.){
      // The spotlight shines through the body. Long, wavy laminae
      // dip into the dark core. Freshly exposed edges scatter white.
      float l=(p.x-.12*p.y+.00028*p.y*p.y)*.19+depth.x*.83+wet.y*.24;
      float layer=abs(sin(l+sin(l*.214)*2.97));
      float crack=max(0.,1.-8.4*layer);
      float brine=abs(max(p.x-2.*depth.z,0.))*.008;
      float border=112.*(1.-wave.z);
      float margin=1.-smoothstep(0.,12.,border+grain.y*4.+wet.x*6.);
      vec3 inner=mix(vec3(.003,.017,.033),vec3(.047,.29,.46),
        clamp(.12+d*.71+depth.z*.34+.21*brine,0.,1.));
      // Runoff stretches into fine rills on the draining wall.
      vec2 stream=vec2(p.x*.0011+.034*t,p.y*.016+grain.y*.002+wet.z*.005);
      float rill=texture2D(lattice,stream).r-.5;
      float run=max(0.,rill+.18*wet.x+.28*grain.z);
      inner+=vec3(.13,.22,.23)*(.16*layer+.4*crack+1.36*vein+run*run*3.);
      float strata=.56+.38*cos(.037*p.x-depth.y+.54*wet.y+.014*p.y);
      inner*=.16+strata+.19*brine;
      inner+=vec3(.51,.71,.83)*(margin*.52+pow(max(0.,d-.17),3.));
      inner*=.42+smoothstep(-123.,88.,local.x+local.y*.19)*.82;
      colour=mix(colour,inner,lift);
    }else{
      colour*=1.-.73*eclipse;
    }
    colour*=mix(1.,.4+.8*glint,edge);
    colour+=wave.x*vec3(.53,.68,.78)*(.21*edge+.24*glint+.38*grazing+.69*rim);
    colour+=vec3(.47,.76,.93)*wave.y*max(.01,.39+grain.x+wet.x);
    colour*=face.w*face.y*vec3(.046,.089,.16)+beam*face.w*face.y*vec3(3.04,2.65,2.35);
    gl_FragColor=vec4(colour,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function spray(uniforms){
  const rand=randomStream(1721),coords=[],birth=[];
  for(let i=0;i<5400;i++){
    const a=rand()*PI*2,r=112.+rand()*364,burst=i<1600;
    const t=burst?59.+rand()*15.:75.7+(r-110.)*.012+rand()*2.4;
    coords.push(burst?-119.+(rand()-.5)*22.:r*cos(a),burst?(rand()-.5)*250.:r*sin(a),0);
    birth.push(t,(burst?4.:9.)+rand()*(burst?8.:19.),a,rand());
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  geom.setAttribute('launch',new T.Float32BufferAttribute(birth,4));
  const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying float intensity;
      attribute vec4 launch;
      ${light}
      void main(){
        float age=springBeam.w-launch.x;
        vec3 p=position;
        float h=age*(launch.y-2.76*age)*springMix;
        p.xy+=vec2(cos(launch.z),sin(launch.z))*age*18.*launch.w;
        p.xy=mat2(.866025,-.5,.5,.866025)*p.xy;
        float a=p.y/8050.,r=8.05-max(h,0.)*.001;
        vec3 world=vec3(-2.+p.x*.001,r*sin(a),r*cos(a));
        float fade=smoothstep(0.,3.,h);
        intensity=fade*(.16+beamAt(world))*(.23+2.3*launch.w);
        vec4 mvPosition=viewMatrix*vec4(world,1.);
        gl_Position=projectionMatrix*mvPosition;
        gl_PointSize=clamp((.55+4.7*pow(1.-launch.w,3.))*projectionMatrix[1][1]/max(.1,-mvPosition.z),1.,19.);
        if(h<0.)gl_Position=vec4(2.,2.,2.,1.);
        #include <logdepthbuf_vertex>
      }
    `,
    fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      varying float intensity;
      void main(){
        #include <logdepthbuf_fragment>
        vec2 d=gl_PointCoord-.5;
        gl_FragColor=vec4(.7,.9,1.,intensity*exp(-18.*dot(d,d)));
      }`
  });
  return new T.Points(geom,mat);
}

// Three travelling crests. Their projected width grows around the curved
// sea so the bow of the front remains visible through the gaps in the
// solid floes. The main crest bears white, breaking spume at its lip.
function breakers(uniforms){
  const material=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec3 point;
      varying vec2 arc;
      varying float head;
      ${light}
      void main(){
        float t=springBeam.w-76.6;
        float a=uv.x*6.2831853,row=floor(uv.y*23.+.5);
        float q=mod(row,8.)/7.,train=floor(row/8.);
        float crest=sin(3.14159265*q);
        float crest2=crest*crest;
        float bore=t*(86.-min(t,21.)*1.23);
        float lift=1.-.23*train;
        float ripple=5.4*cos(12.*a+.8*t)+2.7*cos(33.*a-2.1*t)+3.1*sin(74.*a+1.28*t);
        float d=111.+bore-42.*train;
        float r=max(10.,d+(q-.5)*42.+ripple);
        float ampl=smoothstep(-.72,.71,t)*(1.-smoothstep(12.,20.,t));
        float surge=.91+.23*sin(32.*a-3.*t)+.22*sin(63.*a+3.21*t)+.18*cos(199.*a-3.4*t);
        float h=(21.*crest2*lift*surge)*ampl*springMix-1.1;
        float phi=r*cos(a)/8050.,radius=8.05-h*.001;
        point=vec3(-2.+r*sin(a)*.001,radius*sin(phi),radius*cos(phi));
        head=lift*ampl*crest2;
        arc=vec2(a*2.387324,q*.53+.01*t);
        vec4 mvPosition=viewMatrix*vec4(point,1.);
        gl_Position=projectionMatrix*mvPosition;
        #include <logdepthbuf_vertex>
      }
    `,
    fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform sampler2D lattice;
      varying vec3 point;
      varying vec2 arc;
      varying float head;
      ${light}
      void main(){
        #include <logdepthbuf_fragment>
        vec3 froth=texture2D(lattice,arc*.0666667).rgb;
        vec3 beads=texture2D(lattice,arc*.4+.003*froth.xy).rgb;
        float foam=clamp(.08+froth.r*.64+.51*beads.y,0.,1.);
        float light=.54+2.2*beamAt(point);
        vec3 colour=mix(vec3(.024,.21,.27),vec3(.82,.94,1.),foam);
        gl_FragColor=vec4(colour*light,min(1.,head*(.34+foam)*1.31));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
  material.forceSinglePass=true;
  const n=486,geometry=new T.PlaneGeometry(1,1,n,23);
  // Skip the two changeovers so a row of triangles never bridges
  // from the lip of one wave to the tail of the next.
  const index=geometry.index.array;
  for(let i=7;i<=15;i+=8)index.fill(0,6*n*i,6*n*(i+1));
  return new T.Mesh(geometry,material);
}

export function floes(scene){
  const group=new T.Group(),uniforms=breakupUniforms();
  group.name='Spring · breaking pack';group.visible=false;
  scene.add(group);
  let splash,surge;
  return p=>{
    group.visible=!!p&&(p.mix??1)>0&&p.time>=51&&p.time<116&&(!p.eye||p.eye.distanceTo(centre)>1.85);
    if(!p)return;
    if(!splash){
      uniforms.lattice={value:crystal()};
      const slabs=new T.Mesh(pack(),new T.ShaderMaterial({uniforms,vertexShader:vertex,
        fragmentShader:fragment,side:T.DoubleSide}));
      splash=spray(uniforms);
      surge=breakers(uniforms);
      slabs.frustumCulled=splash.frustumCulled=surge.frustumCulled=false;
      group.add(slabs,splash,surge);
    }
    if(!group.visible)return;
    surge.visible=p.time>=76&&p.time<97;
    splash.visible=p.time>=59&&p.time<92;
    setTime(uniforms,p);
    // Lower the detail into the simulated sheet before a free-roaming
    // camera gets close enough to meet a moving body.
    if(p.eye)uniforms.springMix.value*=T.MathUtils.smoothstep(p.eye.distanceTo(centre),1.85,2.55);
  };
}
