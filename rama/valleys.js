import {profile} from './bank.js?v=15';
import * as T from './vendor/three.module.min.js';

// A single tile packs two scales of clouds underneath the diffuser, plus
// fine surface grain. The channels are independent and tile continuously.
function mineral(){
  const n=256, bytes=new Uint8ClampedArray(n*n*4);
  let seed=1718;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  const values=new Float32Array(n*n);
  for(let c=0;c<3;c++){
    values.fill(128);
    for(let grid=4;grid<=n;grid*=2){
      const f=Float32Array.from({length:grid*grid},()=>random()-.5);
      const gain=92*Math.pow(4/grid,.32);
      for(let y=0;y<n;y++){
        const v=y*grid/n,j=Math.floor(v),a=j*grid,b=(j+1)%grid*grid;
        const t=(v-j)**2*(3-2*(v-j));
        for(let x=0;x<n;x++){
          const u=x*grid/n,i=Math.floor(u),k=(i+1)%grid;
          const s=(u-i)**2*(3-2*(u-i));
          values[y*n+x]+=gain*((1-t)*(f[a+i]*(1-s)+f[a+k]*s)+t*(f[b+i]*(1-s)+f[b+k]*s));
        }
      }
    }
    for(let i=0;i<n*n;i++){
      bytes[4*i+c]=values[i];
      bytes[4*i+3]=random()*255;
    }
  }
  const tex=new T.DataTexture(new Uint8Array(bytes.buffer),n,n);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.generateMipmaps=true;
  tex.minFilter=T.LinearMipmapLinearFilter;
  tex.magFilter=T.LinearFilter;
  tex.anisotropy=4;
  tex.needsUpdate=true;
  return tex;
}

const vertexShader=`
  #include <common>
  #include <logdepthbuf_pars_vertex>
  attribute vec3 section;
  centroid varying vec3 p, eyeRay, face;
  void main(){
    p=section;
    face=normal;
    eyeRay=cameraPosition-position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    #include <logdepthbuf_vertex>
  }`;

const fragmentShader=`
  #include <common>
  #include <logdepthbuf_pars_fragment>
  centroid varying vec3 p, eyeRay, face;
  uniform sampler2D grain;
  uniform float power,blue;
  uniform vec3 bounds,keyDir;
  uniform vec2 observer,radial;
  #ifndef DIFFUSER
  // Diffuse view factor of the long luminous floor. At each wall
  // integrate cosines over the visible width in section. Clip out the
  // strip behind the local horizon as the 60 degree bank rounds over.
  float floorLight(vec3 n,float height){
    float h=max(.018,height);
    vec2 reach=abs(p.y)+vec2(-bounds.y,bounds.y);
    if(abs(n.x)>.9){
      // Looking down the long dimension from a square end.
      return (atan(reach.y,h)-atan(reach.x,h))*(.5/PI);
    }
    float c=clamp(-dot(n.yz,radial),0.,1.);
    float s=sqrt(1.-c*c);
    vec2 q=max(reach,vec2(h*c/max(.001,s)));
    vec2 edges=(s*h+c*q)*inversesqrt(h*h+q*q);
    float end=bounds.x-abs(p.x);
    return max(0.,edges.x-edges.y)*(.25+.25*end*inversesqrt(end*end+h*h));
  }
  #endif
  void main(){
    #include <logdepthbuf_fragment>
    float rangeKm=length(eyeRay);
    vec3 eye=normalize(eyeRay);
    vec3 n=normalize(face);
    float f=pow(1.-clamp(dot(n,eye),0.,1.),4.);
    float above=max(0.,bounds.z-p.z);
    float farView=smoothstep(.12,2.6,rangeKm);
    vec3 ice=vec3(.63,.87,1.);
    #ifdef DIFFUSER
      // The apparently icy floor scatters light at several depths.
      // Parallax through the cloudy material never reveals an open void.
      vec2 shift=vec2(eye.x, dot(eye.yz,vec2(n.z,-n.y)));
      vec4 upper=texture2D(grain,p.xy*.84);
      vec3 mid=texture2D(grain,(p.xy-.34*shift)*.106).rgb;
      vec3 deep=texture2D(grain,(p.xy-1.2*shift)*.039).rgb;
      float edge=max(0.,min(bounds.x-abs(p.x),bounds.y-abs(p.y)));
      float milk=.48*mid.g+.29*deep.r+.18*upper.b+.05*upper.a;
      float subsurface=.49+.97*milk+.27*(deep.b-.5);
      float foot=.55+.45*smoothstep(.0,5.,edge);
      float flux=foot*subsurface*mix(.82,14.,farView);
      vec3 colour=mix(ice,vec3(.87,.94,1.),milk)*flux;
      colour*=1.-.57*f*(1.-farView);
      // Contact with the diffuser obscures the light leaking from below.
      vec2 feet=p.xy-observer;
      feet=mat2(.974,.228,-.228,.974)*feet;
      vec2 sole=(feet-vec2(.038+sign(-feet.y)*.071,sign(feet.y)*.164))*vec2(5.8,10.);
      colour*=1.-.65*exp(-dot(sole,sole))-.20*exp(-dot(feet,feet)*4.);
      colour+=ice*(.55*exp(-abs(edge-.54)*3.5)+.09*exp(-edge*.21));
    #else
      // Smooth banks carry blue bounce from below, a thin sun catch
      // on the rounded lip and only a little satin machining grain.
      vec2 uv=vec2(abs(n.x)>.95?p.y:p.x,p.z);
      vec4 fine=texture2D(grain,uv*1.74);
      vec4 wash=texture2D(grain,uv*vec2(.014,.05));
      float brushed=texture2D(grain,uv*vec2(.25,4.)).g;
      float rough=.63+.41*wash.g+.22*fine.r+.09*fine.a+.09*brushed;
      vec3 sun=keyDir;
      float uplight=floorLight(n,above);
      float warm=max(.0,dot(sun,n));
      float glint=pow(max(0.,dot(reflect(-eye,n),sun)),42.);
      vec3 colour=vec3(.015,.021,.024)+vec3(.096,.071,.049)*warm*smoothstep(.0,.85,1.-above/bounds.z);
      colour+=ice*(1.28*uplight+.03*f+.29*exp(-above*1.7));
      colour+=vec3(1.,.79,.47)*(glint*.38+exp(-max(.0,p.z)*15.)*.11);
      colour*=rough*(.82+.18*smoothstep(.0,5.,bounds.x-abs(p.x)));
      colour+=ice*farView*(.26+1.28*uplight);
    #endif
    // Before dawn the diffuser is opaque milk glass. In the
    // search party's lamp its mineral details are still visible.
    float cone=smoothstep(.02,.91,1.-length(eyeRay-rangeKm*vec3(viewMatrix[0].z,viewMatrix[1].z,viewMatrix[2].z))/max(rangeKm,.000001));
    float light=1./(1.+rangeKm*rangeKm*5600.);
    #ifdef DIFFUSER
      vec3 asleep=vec3(.016,.022,.029)+light*(.17+.59*cone)*vec3(1.,.79,.52);
      asleep*=subsurface*(1.-.31*f);
    #else
      vec3 asleep=rough*(vec3(.004,.007,.010)+light*(.035+.24*cone)*vec3(1.,.73,.45));
    #endif
    colour=mix(asleep,colour*mix(vec3(1.),vec3(.54,1.06,1.85),blue),power);
    gl_FragColor=vec4(colour,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

let grain;

// The opening has square ends and smooth 60° banks (13-10 to 13-16).
// Section distances are measured along the plain. Depth increases radially.
// Exact fillets keep the 100 m mouth flush without guards or raised steps.
export function trenches(parent,r,x,a,{length,width,depth},observer){
  const half=width/2;
  const section=profile(width*1000,depth*1000);
  const {slope,top,toe,distance,bank}=section,foot=section.foot*.001;
  const left=[];
  for(const upper of [true,false])for(let i=0;i<=6;i++){
    const [y,h,t]=bank(upper?top*slope*i/6:distance-toe*slope*(1-i/6));
    left.push([y*.001-half,h*.001,t]);
  }
  const right=left.map(([y,h,t])=>[-y,h,-t]).reverse();
  const base=Array.from({length:13},(_,i)=>[foot*(i/6-1),depth,0]);
  const bounds=new T.Vector3(length*500,foot*1000,depth*1000);
  const positions=[],normals=[],coords=[],faces=[];
  function vertex(u,[y,h,t],end=0){
    const b=a+y/r;
    positions.push(x+u,(r+h)*Math.cos(b),(r+h)*Math.sin(b));
    coords.push(u*1000,y*1000,h*1000);
    if(end)normals.push(-end,0,0);
    else normals.push(0,-Math.cos(b-t),-Math.sin(b-t));
    return positions.length/3-1;
  }
  function strip(profile){
    const span=profile.length;
    for(let i=0;i<=50;i++){
      const u=length*(i/50-.5);
      for(let j=0;j<span;j++){
        const k=vertex(u,profile[j]);
        if(i&&j)faces.push(k-span-1,k-1,k,k-span-1,k,k-span);
      }
    }
  }
  const power={value:1},blue={value:0},keyDir={value:new T.Vector3(21,14,-14).normalize()};
  function emit(name,defines={}){
    const geo=new T.BufferGeometry();
    for(const [attr,data] of [['position',positions],['normal',normals],['section',coords]])
      geo.setAttribute(attr,new T.Float32BufferAttribute(data,3));
    geo.setIndex(faces.slice());
    const mat=new T.ShaderMaterial({vertexShader,fragmentShader,defines,side:T.DoubleSide,
      uniforms:{power,blue,keyDir,bounds:{value:bounds},radial:{value:new T.Vector2(Math.cos(a),Math.sin(a))},
        observer:{value:observer??new T.Vector2(10000,0)},grain:{value:grain??=mineral()}}});
    const mesh=new T.Mesh(geo,mat);
    mesh.name=name;
    parent.add(mesh);
    positions.length=normals.length=coords.length=faces.length=0;
  }
  strip(left);
  strip(right);
  const contour=[...left,...base.slice(1,-1),...right];
  // Use the same angular knots as the deck at both end walls.
  const step=2*Math.PI/1536;
  for(let i=Math.ceil((a+half/r)/step)-1;i*step>a-half/r;i--)
    contour.push([(i*step-a)*r,0,0]);
  for(const sign of [-1,1]){
    const u=sign*length/2, center=vertex(u,[0,depth/2,0],sign);
    const edge=contour.map(p=>vertex(u,p,sign));
    for(let i=0;i<edge.length;i++){
      const j=(i+1)%edge.length;
      if(sign>0)faces.push(center,edge[j],edge[i]);
      else faces.push(center,edge[i],edge[j]);
    }
  }
  emit('Valley banks');
  strip(base);
  emit('Linear sun',{DIFFUSER:1});

  // A thin atmospheric bloom, visible only at a distance. The close
  // camera sees the real opening and the post-processed luminous floor.
  const halo=new T.Mesh(new T.PlaneGeometry(length,.94),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{power,blue},
    vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec2 vUv;
      varying vec3 ray;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        ray=mv.xyz;
        vUv=uv;
        gl_Position=projectionMatrix*mv;
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      varying vec2 vUv;
      varying vec3 ray;
      uniform float power,blue;
      void main(){
        #include <logdepthbuf_fragment>
        float k=exp(-12.*abs(vUv.y-.5));
        k*=smoothstep(.0,.026,min(vUv.x,1.-vUv.x))*smoothstep(.25,2.,length(ray));
        gl_FragColor=vec4(mix(vec3(.48,.73,1.),vec3(.18,.61,1.),blue),power*(.25+.36*blue)*k);
      }`
  }));
  halo.name='Light spill';
  halo.material.forceSinglePass=true;
  halo.position.set(x,(r-.034)*Math.cos(a),(r-.034)*Math.sin(a));
  halo.rotation.x=a+Math.PI/2;
  parent.add(halo);
}
