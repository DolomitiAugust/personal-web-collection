import * as T from './vendor/three.module.min.js';

// The global light map spans kilometres. Project the two land creatures
// onto their small, flat work sites in metres. R holds the soft silhouette
// and G the much shorter contact shadows under the feet and belly.
const {min,max,floor,sqrt,hypot}=Math;
const V=()=>new T.Vector3();
export function shade(root,kind){
  const crab=kind==='crab',size=crab?144:88;
  const height=crab?1.2:.49,width=crab?3.2:1.055;
  const data=new Uint8Array(size*size*2);
  const texture=new T.DataTexture(data,size,size,T.RGFormat);
  texture.minFilter=texture.magFilter=T.LinearFilter;
  const strength={value:0};
  const material=new T.ShaderMaterial({
    uniforms:{shadeMap:{value:texture},strength},
    transparent:true,depthWrite:false,
    vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec2 coord;
      void main(){
        coord=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      #include <logdepthbuf_pars_fragment>
      varying vec2 coord;
      uniform sampler2D shadeMap;
      uniform float strength;
      void main(){
        vec2 layer=texture2D(shadeMap,coord).rg;
        float a=mix(strength*layer.r,1.,.53*layer.g);
        if(a<.003)discard;
        gl_FragColor=vec4(0.,0.,0.,a);
        #include <logdepthbuf_fragment>
      }`
  });
  const plane=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),material);
  plane.name='Biot shadow';
  const inverse=new T.Quaternion(),sunward=V();
  const segments=[],origin=V();
  let spar,loaded=false;
  function line(part,from,to,radius,contact=0){
    segments.push({part,from,to,radius,contact,a:V(),b:V(),prior:V(),last:V()});
  }
  for(const part of root.children){
    switch(part.name){
      case 'Carapace':
        line(part,-.04,.105,.598,.46);
        line(part,.1,.252,.439);
        line(part,.24,.345,.29);
        break;
      case 'Three eyes':line(part,-.053,.052,.137,.4);break;
      case 'Femur':line(part,0,.172,.019);break;
      case 'Shin':line(part,0,.294,.015);break;
      case 'Pad':line(part,0,.012,.025,1);break;
      case 'Shear':line(part,0,.345,.054);break;
      case 'Recovered spar':spar=part;break;
      case 'Coxa':line(part,0,part.userData.length,.087);break;
      case 'Tibia':{
        line(part,0,.32,.072);
        line(part,.32,part.userData.length,.042,part.userData.contact?1:0);
        break;
      }
    }
  }
  root.add(plane);
  let density,sx,sz;
  function stroke(a,b,radius,soft,channel=0,weight=1){
    const x=(a.x+(channel?0:sx*a.y)-plane.position.x)*density+size*.5;
    const z=(plane.position.z-a.z-(channel?0:sz*a.y))*density+size*.5;
    const dx=(b.x-a.x+sx*(b.y-a.y))*density;
    const dz=(a.z-b.z+sz*(a.y-b.y))*density;
    const inv=1/max(.0001,dx*dx+dz*dz);
    const feather=.75+soft*density,outer=radius*density+feather;
    const i0=max(0,floor(x+min(0,dx)-outer)),i1=min(size,x+max(0,dx)+outer);
    const j0=max(0,floor(z+min(0,dz)-outer)),j1=min(size,z+max(0,dz)+outer);
    for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){
      const k=2*(j*size+i)+channel;
      if(data[k]===255)continue;
      const u=i+.5-x,v=j+.5-z,t=min(1,max(0,(u*dx+v*dz)*inv));
      const p=u-t*dx,q=v-t*dz,d=p*p+q*q;
      if(d>outer*outer)continue;
      const h=min(1,(outer-sqrt(d))/(2*feather));
      data[k]=max(data[k],255*weight*h*h*(3-2*h));
    }
  }
  let first=true;
  return function update(sun,state){
    root.getWorldQuaternion(inverse);
    sunward.subVectors(sun.position,sun.target.position).normalize().applyQuaternion(inverse.invert());
    const gain=T.MathUtils.smoothstep(sunward.y,.105,.36);
    strength.value=.57*(state.power??1)*gain*(1-.64*(state.cloud??0));
    const k=-1/max(.31,sunward.y);
    const dx=k*sunward.x,dz=k*sunward.z;
    let refresh=first||Math.abs(dx-sx)+Math.abs(dz-sz)>.004||loaded!==!!spar?.visible;
    const threshold=crab?.000012:.000002;
    for(const seg of segments){
      const {part,a,b,prior,last}=seg;
      part.updateMatrix();
      a.set(0,seg.from,0).applyMatrix4(part.matrix);
      b.set(0,seg.to,0).applyMatrix4(part.matrix);
      if(!refresh&&(a.distanceToSquared(prior)>threshold||b.distanceToSquared(last)>threshold))refresh=true;
    }
    if(!refresh)return;
    first=false;sx=dx;sz=dz;
    const extent=width+height*hypot(sx,sz);
    plane.position.set(.5*height*sx,.004,.5*height*sz);
    plane.scale.set(extent,1,extent);
    density=size/extent;
    data.fill(0);
    loaded=!!spar?.visible;
    if(loaded){
      origin.copy(spar.position);origin.z-=.27;
      sunward.copy(spar.position);sunward.z+=.27;
      stroke(origin,sunward,.035,.07*origin.y);
    }
    for(const seg of segments){
      const {a,b,radius,contact}=seg;
      seg.prior.copy(a);seg.last.copy(b);
      stroke(a,b,radius,.035*(a.y+b.y));
      if(contact===1){
        const w=1-T.MathUtils.smoothstep(b.y,crab?.036:.012,crab?.183:.059);
        stroke(b,b,radius*1.48,radius*1.43,1,w);
      }else if(contact){
        origin.lerpVectors(a,b,.5);
        stroke(origin,origin,radius*.86,radius*.87,1,contact);
      }
    }
    texture.needsUpdate=true;
  };
}
