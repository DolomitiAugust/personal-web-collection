import * as T from './vendor/three.module.min.js';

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
    buffer[i*4+3]=255;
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

const vertexShader=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  varying vec3 vViewPosition;
  varying vec3 seaPoint;
  varying vec2 seaUV;
  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position,1.);
    vViewPosition = -mvPosition.xyz;
    seaPoint = (modelMatrix * vec4(position,1.)).xyz;
    seaUV = uv;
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
  uniform sampler2D slopes;
  uniform float seaRadius;
  uniform vec4 island;
  uniform vec2 firstLight;
  uniform float halfSea;
  uniform vec2 cliffs;
  uniform float seconds;

  // Integer circumferential frequencies wrap without a seam at the lid.
  // Each band has a different propagation direction and physical wavelength.
  vec3 band(vec2 uv0,vec2 along,vec2 across, float rate) {
    vec3 w=texture2D(slopes,uv0.x*along+uv0.y*across-vec2(seconds*rate,0.)).rgb-.50196;
    return vec3(dot(w.xy,normalize(along)),dot(w.xy,normalize(across)),w.z);
  }
  float square(float x) { return x*x; }
  void main() {
    #include <logdepthbuf_fragment>
    vec3 eye=normalize(cameraPosition-seaPoint);
    vec3 up=vec3(0.,-normalize(seaPoint.yz));
    vec3 east=vec3(0.,up.z,-up.y);
    vec3 lightDir=normalize(vec3(21.,14.,-14.));
    vec2 q=seaUV-vec2(.5);
    vec3 swell=band(q,vec2(6.15,-2.2),vec2(11.,31.),.0019);
    vec3 chop=band(q,vec2(23.4,9.5),vec2(-48.,118.),.0042);
    vec3 ripple=band(q,vec2(107.,-67.),vec2(339.,541.),.009);
    vec3 fine=band(q,vec2(760.,173.),vec2(-875.,3845.),.024);
    vec3 capillary=band(q,vec2(13700.,-3500.),vec2(17703.,69294.),.081);
    vec2 slope=swell.xy*.085+chop.xy*.11+ripple.xy*.15+fine.xy*.18+capillary.xy*.14;
    // Average the unresolved glints at grazing incidence. The close
    // ripples still perturb both the skyline and the specular lobe.
    float flattening=1.-smoothstep(.015,.20,dot(up,eye));
    slope*=1.-.31*flattening;
    vec3 n=normalize(up+vec3(slope.x,0.,0.)+east*slope.y);
    vec3 reflection=reflect(-eye,n);
    float elevation=dot(reflection,up);
    float tangent=dot(reflection,east);
    float grazing=1.-saturate(dot(up,eye));
    float facing=saturate(dot(n,eye));
    float sun=saturate(dot(lightDir,up)*.78+.22);

    // A reflected ray meets the inside of the same cylinder. Resolve the
    // longitudinal lamps there, using their 120 degree rotational symmetry.
    float travel=2.*seaRadius*max(0.,elevation)/max(.0001,1.-square(reflection.x));
    vec2 hit=normalize(seaPoint.yz+travel*reflection.yz);
    float xHit=abs(seaPoint.x+travel*reflection.x);
    float cosine=dot(hit,firstLight);
    float lamps=1.-smoothstep(.0003,.049,1.-cosine*(4.*cosine*cosine-3.));
    lamps*=smoothstep(5.6,7.5,xHit)*(1.-smoothstep(15.5,17.6,xHit));

    // Only a few metres of the illuminated surface contribute to the body
    // colour. At low incidence the reflected wall and sky dominate.
    float illumination=.42+.58*sun+.27*swell.z+.15*chop.z;
    vec3 body=vec3(.037,.135,.081)*illumination;
    float sunlight=saturate(dot(reflection,lightDir));
    vec3 environment=mix(vec3(.028,.060,.059),vec3(.149,.192,.18),square(sunlight));
    environment+=vec3(.35,.46,.51)*lamps;
    environment+=vec3(.06,.086,.095)*(1.-smoothstep(.0,.30,abs(elevation-.15)));
    // Silvery rim of the far bowl, broken up by wind ripples.
    float haze=1.-smoothstep(.0,.149,abs(elevation-.272));
    environment+=vec3(.39,.345,.265)*haze*sunlight;
    environment*=.54+.46*sun;

    // The tall south cliff masks the sky for a much larger fan of rays.
    float tWall=(halfSea-sign(reflection.x)*seaPoint.x)/max(.00001,abs(reflection.x));
    float wallAltitude=seaRadius-length(seaPoint.yz+tWall*reflection.yz);
    float rim=reflection.x<0.?cliffs.x:cliffs.y;
    float wall=smoothstep(-.02,.02,wallAltitude)*(1.-smoothstep(rim-.025,rim+.025,wallAltitude));
    vec3 face=reflection.x<0.?vec3(.19,.24,.26):vec3(.014,.02,.023);
    environment=mix(environment,face,wall*exp(-.22*tWall));

    // Project the New York breakwater, three ring complexes and tall
    // central stacks into the broken reflections. Island coordinates use
    // the same reference arc lengths as the settlement mesh.
    float along=fract(seaUV.y-island.x+.5)-.5;
    vec2 local=vec2(seaPoint.x,along*island.y);
    float bank=(length(local/island.zw)-1.)*island.z;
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
    float fresnel=.025+.57*pow(1.-max(.0,.74*facing+.26*(1.-grazing)),4.);
    vec3 colour=mix(body,environment,fresnel);

    // Broad reflected light plus a narrow, much hotter glint. At a
    // distance texture filtering removes subpixel capillary waves.
    float specular=3.8*square(.0027/(1.0027-sunlight))+.27*square(.035/(1.035-sunlight));
    colour+=vec3(1.,.90,.76)*specular*sun*(1.-shadow);
    float edge=1.-smoothstep(0.,.12,shore);
    colour*=1.-.32*edge;
    // Wind-whipped white tips and a thin broken wash, not a surf beach.
    float crest=.75*chop.z+ripple.z+.75*fine.z+.45*capillary.z;
    float wash=1.-smoothstep(.0001,.0032+.002*chop.z,shore);
    float foam=wash*smoothstep(.06,.54,crest)+smoothstep(.55,.81,crest);
    colour+=vec3(.37,.43,.38)*foam;
    gl_FragColor=vec4(colour,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function ocean(model) {
  const R=model.projection.referenceRadius;
  const a=model.stairs.angles[0]*Math.PI/180+model.lights.relativeToStairsX/R;
  return new T.ShaderMaterial({
    name:'Cylindrical Sea · water',
    side:T.DoubleSide, vertexShader, fragmentShader,
    uniforms:{
      slopes:{value:spectrum()}, seaRadius:{value:R+model.sea.northCliff},
      firstLight:{value:new T.Vector2(Math.cos(a),Math.sin(a))},
      island:{value:new T.Vector4(model.island.x/(2*Math.PI*R),2*Math.PI*R,
        model.island.width/2,model.island.length/2)},
      halfSea:{value:model.sea.width/2},seconds:{value:0},
      cliffs:{value:new T.Vector2(model.sea.northCliff,model.sea.southCliff)}
    }
  });
}
