import * as T from './vendor/three.module.min.js';
import {surveyor} from './crew.js?v=9';
import {randomStream} from './surfaces.js';

// The roughness/metalness sheet has two free channels. Use those for a
// single three-metre patch in the suit frame, independent of plate seams.
// R holds contact shade, A the scuffs from the last few steps.
function bootMarks(finish,n){
  const random=randomStream(351),scale=n/3;
  function stamp(x,z,angle,wear){
    const c=Math.cos(angle),s=Math.sin(angle);
    const u=(x+2.5)*scale,v=(z+1.5)*scale,r=.27*scale;
    for(let j=Math.floor(v-r);j<=v+r;j++)for(let i=Math.floor(u-r);i<=u+r;i++){
      const a=(i+.5-u)/scale,b=(j+.5-v)/scale;
      const along=c*a+s*b,across=c*b-s*a;
      const d=Math.hypot(Math.max(0,Math.abs(along)-.106),Math.max(0,Math.abs(across)-.034));
      const k=4*(i+j*n);
      if(!wear){
        finish[k]=Math.min(finish[k],255*(.44+.56*T.MathUtils.smoothstep(d,.036,.143)));
      }else if(d<.046){
        // Five 30 mm tread bars on 61 mm centres, matching crew.js.
        const bar=(along+.128)/.061;
        if(Math.abs(bar-Math.round(bar))<.246)finish[k+3]=255*wear*random();
      }
    }
  }
  for(const side of [-1,1])stamp(.038+side*.071,side*.164,0,0);
  stamp(-.49,.119,.09,.97);
  stamp(-1.12,-.1,-.07,.65);
  stamp(-1.81,.116,.11,.4);
}

// A three-metre sheet of rolled steel. Roughness, oxide and punched recesses
// share the same seed, so highlights follow the scuffs in the surface.
function rolledSteel() {
  const n=384, rnd=randomStream(631);
  const height=new Float32Array(n*n), tint=new Uint8ClampedArray(n*n*4);
  const finish=new Uint8ClampedArray(n*n*4), normal=new Uint8ClampedArray(n*n*4);
  const grain=Float32Array.from({length:n},rnd);
  function cloud(step) {
    const h=n/step+1, a=Float32Array.from({length:h*h},rnd);
    return (x,y)=>{
      x/=step;y/=step;
      const i=(x|0)+h*(y|0), s=x%1,t=y%1;
      return (a[i]*(1-s)+a[i+1]*s)*(1-t)+(a[i+h]*(1-s)+a[i+h+1]*s)*t-.5;
    };
  }
  const broad=cloud(48),mottling=cloud(12),oxide=cloud(4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++) {
    const p=x+n*y, i=p*4;
    const u=Math.min(x,n-1-x),v=Math.min(y,n-1-y),d=Math.min(u,v);
    const variation=broad(x,y)*.8+mottling(x,y)*.43+oxide(x,y)*.2;
    const grainLine=(grain[x]-.5)*.31+(rnd()-.5)*.53;
    const worn=Math.max(0,1-d/15);
    const pocket=Math.max(Math.abs(u-14)-4,0)**2+(v-13)**2;
    const inset=pocket<12,lip=pocket>=12&&pocket<23;
    const scratch=d===5||d===8||lip;
    const grit=Math.max(0,worn+variation*.7);
    const grey=180+variation*70+grainLine*88-grit*95+(scratch?45:0);
    const value=inset?44:d===0?81:d===1?230:grey;
    tint[i]=value+grit*21;tint[i+1]=value+grit*11;tint[i+2]=value;tint[i+3]=255;
    finish[i]=255;
    finish[i+1]=169+variation*59+grainLine*105+grit*65-(scratch?58:0);
    finish[i+2]=145-variation*61-grit*90+(scratch?70:0);
    height[p]=variation*.09+grainLine*.058+(d===5?-.17:0)+(inset?-.48:lip?.21:0);
  }
  // Hairline scratches use independent lengths and angles across the rolling grain.
  for(let i=0;i<640;i++){
    const x=rnd()*n,y=rnd()*n,slope=rnd()-.5,length=rnd()**3*43;
    for(let t=0;t<length;t++) {
      const k=((x+slope*t+n)|0)%n+n*(((y+t)|0)%n);
      height[k]-=.046;
      finish[k*4+1]-=34;
      for(let j=0;j<3;j++)tint[k*4+j]+=19;
    }
  }
  for(let j=0;j<n*n;j++) {
    const dx=(height[j-1]||0)-(height[j+1]||0);
    const dy=(height[j-n]||0)-(height[j+n]||0);
    const k=127/Math.sqrt(1+dx*dx+dy*dy);
    normal.set([128+k*dx,128+k*dy,128+k,255],j*4);
  }
  function texture(bytes) {
    const map=new T.DataTexture(new Uint8Array(bytes.buffer),n,n);
    map.magFilter=T.LinearFilter;
    map.minFilter=T.LinearMipmapLinearFilter;
    map.generateMipmaps=true;
    map.anisotropy=4;
    map.needsUpdate=true;
    return map;
  }
  bootMarks(finish,n);
  const packed=texture(finish);
  return {map:texture(tint),normalMap:texture(normal),metalnessMap:packed,roughnessMap:packed};
}

// Project the box silhouettes onto the steel once. This avoids rendering a
// second shadow map at centimetre precision for a single thirty-metre deck.
function projectedShade(parts,tilt,visitor) {
  const density=32, canvas=document.createElement('canvas');
  canvas.width=density*36;canvas.height=density*30;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.scale(density,density);ctx.translate(24,15);
  // Rotate the global key light into the local deck frame.
  const light=new T.Vector3(21,14,-14).applyAxisAngle(new T.Vector3(1,0,0),-tilt);
  const dx=-light.x/light.y, dz=-light.z/light.y;
  for(const [,x,y,z,l,h,w] of parts) {
    if(y+h/2<=0)continue;
    const b=Math.max(0,y-h/2),t=y+h/2;
    if(b<.035) {
      ctx.fillStyle='rgba(0,0,0,.33)';
      const falloff=t>.08?.11:.036;
      ctx.fillRect(x-l/2-falloff,z-w/2-falloff,l+2*falloff,w+2*falloff);
    }
    ctx.fillStyle='#080808';
    ctx.beginPath();
    ctx.moveTo(x-l/2+dx*b,z-w/2+dz*b);
    ctx.lineTo(x+l/2+dx*b,z-w/2+dz*b);
    ctx.lineTo(x+l/2+dx*b,z+w/2+dz*b);
    ctx.lineTo(x+l/2+dx*t,z+w/2+dz*t);
    ctx.lineTo(x-l/2+dx*t,z+w/2+dz*t);
    ctx.lineTo(x-l/2+dx*t,z-w/2+dz*t);
    ctx.fill();
  }
  const {index,attributes}=visitor.children[0].geometry;
  const v=new T.Vector3();
  ctx.fillStyle='#080808';
  for(let i=0;i<index.count;i+=3){
    ctx.beginPath();
    for(let j=i;j<i+3;j++){
      v.fromBufferAttribute(attributes.position,index.getX(j)).applyMatrix4(visitor.matrix);
      ctx.lineTo(v.x+dx*v.y,v.z+dz*v.y);
    }
    ctx.fill();
  }
  const penumbra=document.createElement('canvas');
  penumbra.width=canvas.width;penumbra.height=canvas.height;
  const blur=penumbra.getContext('2d');
  blur.filter='blur(1.45px)';blur.drawImage(canvas,0,0);
  blur.filter='none';blur.globalAlpha=.32;blur.drawImage(canvas,0,0);
  const texture=new T.CanvasTexture(penumbra);
  texture.flipY=false;
  texture.anisotropy=4;
  return texture;
}

function deckSurface(parts,tilt,visitor) {
  const material=new T.MeshStandardMaterial({...rolledSteel(),metalness:.84,roughness:.87});
  visitor.updateMatrix();
  const atlas=projectedShade(parts,tilt,visitor);
  const toSuit=visitor.matrix.clone().invert();
  material.onBeforeCompile=shader=>{
    shader.uniforms.deckShade={value:atlas};
    shader.uniforms.toSuit={value:toSuit};
    shader.vertexShader='varying vec4 deckCoord;uniform mat4 toSuit;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      `#include <begin_vertex>
       vec4 deckPoint=instanceMatrix*vec4(position,1.);
       deckCoord.xy=(deckPoint.xz+vec2(24.,15.))/vec2(36.,30.);
       deckCoord.zw=((toSuit*deckPoint).xz+vec2(2.5,1.5))/3.;`);
    shader.fragmentShader='varying vec4 deckCoord;uniform sampler2D deckShade;\n'+shader.fragmentShader
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        vec2 marks=texture2D(roughnessMap,deckCoord.zw).ra;
        diffuseColor.rgb*=marks.x*(1.-.38*marks.y);
        roughnessFactor=mix(roughnessFactor,.91,marks.y);`)
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
        float coverage=texture2D(deckShade,deckCoord.xy).r;
        vec3 shade=mix(vec3(.145,.182,.228),vec3(1.),coverage);
        reflectedLight.directDiffuse*=shade;
        reflectedLight.directSpecular*=shade*marks.x;
        reflectedLight.indirectDiffuse*=.7+.3*coverage;`);
  };
  return material;
}

// One chamfered die for each instance. Scale only the straight portions,
// keeping both the short and long edges of a panel evenly bevelled.
function plateGeometry(){
  const g=new T.BoxGeometry(1,1,1,3,3,3);
  const p=g.attributes.position, n=g.attributes.normal, uv=g.attributes.uv;
  const dim=[2.976,.08,2.976];
  for(let j=0;j<p.count;j++) {
    const coords=[p.getX(j),p.getY(j),p.getZ(j)];
    const v=new T.Vector3(...coords.map(c=>Math.abs(c)>.4?Math.sign(c):0)).normalize();
    const pt=coords.map((c,i)=>Math.sign(c)*(.5-.016/dim[i])+v.getComponent(i)*.016/dim[i]);
    p.setXYZ(j,...pt);
    n.setXYZ(j,...v.toArray().map((k,i)=>k*dim[i]));
    uv.setXY(j,pt[0]+.5,.5-pt[2]);
  }
  return g;
}

// Two ribbed rubber pads in the cap between each pair of posts. The same
// bay coordinate wraps across the cap and its lip, including at the corners.
function handrails(die,steel,count,pads){
  const bays=new T.InstancedBufferAttribute(new Float32Array(count*2),2);
  for(const [i,x,z] of pads)bays.setXY(i,x,z);
  die.setAttribute('bays',bays);
  steel.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec2 bays;varying float bay;\n'+shader.vertexShader
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        bay=dot(position.xz+.5,bays);`);
    shader.fragmentShader='varying float bay;\n'+shader.fragmentShader
      .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
        float pixel=fwidth(bay);
        if(bay>0.&&pixel<.08){
          float d=abs(abs(fract(bay)-.5)-.09);
          float aa=clamp(.5*pixel,.0003,.012);
          float fade=1.-smoothstep(.015,.08,pixel);
          float pad=fade*(1.-smoothstep(.032-aa,.032+aa,d));
          float rim=fade*(1.-smoothstep(.038-aa,.038+aa,d))-pad;
          // Fade the eight ribs before their pitch drops below two pixels.
          float ribs=cos(250.*PI*d)*(1.-smoothstep(.001,.004,pixel));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.31,.227,.126),rim);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.016,.021,.022)*(1.+.22*ribs),pad);
          roughnessFactor=mix(roughnessFactor,.86,pad);
          metalnessFactor*=1.-pad;
        }`);
  };
}

export function lookout(data) {
  const group=new T.Group();
  const a=data.island.x/data.projection.referenceRadius+.006;
  group.name='North shore observation deck';
  group.position.set(-4.987,8*Math.cos(a),8*Math.sin(a));
  group.rotation.x=a-Math.PI;
  group.scale.setScalar(.001);

  const shadow=0x20282d, graphite=0x3f484b, metal=0x62696a, pale=0x989e98;
  const brass=0x90704c, edge=0xb29c73, amber=0xff9a41, lit=0xffda8d;
  const hull=[], lamps=[], sheets=[], pads=[];
  const box=(color,x,y,z,l,h,w,tilt=0)=>{
    const batch=color===amber||color===lit?lamps:hull;
    batch.push([color,x,y,z,l,h,w,tilt]);
  };
  // Flush tread plates. Origin and footprint are shared with travel.js.
  box(0x11171b,-6,-.46,0,36,.82,30);
  const plates=[0x485054,0x495154,0x4d5456,0x505759,0x454d52];
  for(let i=0;i<12;i++)for(let j=0;j<10;j++) {
    const x=i*3-22.5, z=j*3-13.5;
    sheets.push([plates[(i*3+j*7+i*j)%5],x,-.04,z,2.976,.08,2.976,0]);
  }
  for(const side of [-1,1]){
    for(const z of [2.31,6.14,12.08]){
      box(shadow,-6,.005,z*side,35.97,.01,.162);
      box(z<3?brass:metal,-6,.01,z*side,35.93,.01,.035);
      box(metal,-6,.012,(z-.061)*side,35.89,.012,.014);
    }
    for(let j=0;j<12;j++) {
      const x=j*3-22.5;
      box(graphite,x,.014,side*2.31,.405,.026,.205);
      box(shadow,x,.031,side*2.31,.31,.009,.099);
      box(j%3===2?amber:metal,x,.036,side*2.31,.185,.008,.022);
      for(let k=0;k<3;k++)box(k===0?brass:graphite,x-.088+.088*k,.004,side*2.49,.028,.008,.105);
    }
    box(graphite,-6,-.48,side*14.99,36,.95,.19);
    box(brass,-6,-.32,side*15.09,35.8,.12,.04);
    for(const lateral of [5.5,13.5]) {
      box(graphite,-1,-1.19,lateral*side,25.7,.72,.78);
      box(graphite,-3,-6.7,lateral*side,23.6,.85,.9,.48);
      box(brass,-3,-6.84,lateral*side,23.6,.18,.93,.48);
    }
    const rail=(x,z,span,cross)=>{
      const beam=(c,y,d,h,w)=>box(c,x,y,z,cross?w:d,h,cross?d:w);
      beam(graphite,.058,span,.116,.237);
      beam(metal,.405,span,.032,.043);
      beam(shadow,.943,span,.094,.143);
      const count=Math.ceil(span/2.68);
      // 14–16 cm per palm, 40–46 cm apart.
      for(const [c,y,h,w] of [[metal,1.002,.051,.135],[edge,1.029,.011,.101]]){
        pads.push([hull.length,cross?0:count,cross?count:0]);
        beam(c,y,span,h,w);
      }
      for(let j=1;j<=count;j++) {
        const u=(j/count-.5)*span;
        const px=x+(cross?0:u), pz=z+(cross?side*u:0);
        box(shadow,px,.106,pz,.334,.169,.266);
        box(metal,px,.189,pz,.232,.024,.18);
        box(graphite,px,.544,pz,.102,.718,.097);
        box(metal,px-.045,.51,pz,.031,.633,.062);
        box(brass,px,.841,pz,.116,.034,.11);
        box(shadow,px,.887,pz,.146,.073,.135);
      }
    };
    rail(11.58,side*9.22,11.16,true);
    rail(-6.1,side*14.8,35.36,false);
    // Layered castings around two narrow slits of amber glass.
    for(const z of [3.79,12.55]){
      const u=side*z;
      box(shadow,11.58,.052,u,.762,.104,.624);
      box(graphite,11.58,.163,u,.647,.124,.51);
      box(metal,11.58,.239,u,.6,.031,.445);
      box(shadow,11.58,.648,u,.444,.802,.339);
      box(graphite,11.339,.501,u,.09,.493,.281,-.142);
      for(const d of [-1,1]){
        box(metal,11.314,.495,u+d*.132,.083,.506,.025,-.142);
        box(brass,11.333,.712,u+d*.132,.047,.045,.031);
        box(shadow,11.258,.162,u+d*.151,.037,.071,.071);
      }
      box(graphite,11.58,.81,u,.49,.115,.379);
      box(amber,11.58,.882,u,.479,.02,.353);
      box(graphite,11.58,.921,u,.497,.051,.376);
      box(lit,11.58,.967,u,.478,.057,.354);
      box(edge,11.58,.934,u,.499,.009,.36);
      box(brass,11.58,1.007,u,.512,.03,.377);
      box(graphite,11.58,1.057,u,.529,.075,.398);
      box(metal,11.58,1.1,u,.487,.012,.35);
    }
  }
  box(brass,11.93,.012,0,.074,.029,30);
  box(graphite,12,-.45,0,.05,.88,30);
  const die=new T.BoxGeometry();
  // The lookout is in metres. Cast the visitor's silhouette into the
  // same static deck atlas as the railings, including the boot contacts.
  const visitor=surveyor(group,0,0,Math.PI,-.27);
  visitor.scale.setScalar(1);
  visitor.position.set(8.6,0,2.86);
  const surface=deckSurface(hull,group.rotation.x,visitor);
  const steel=new T.MeshStandardMaterial({
    metalness:.39,roughness:.87,map:surface.map,
    roughnessMap:surface.roughnessMap,emissive:0x080909
  });
  handrails(die,steel,hull.length,pads);
  for(const [items,material,geometry,name] of [
    [sheets,surface,plateGeometry(),'Rolled steel'],
    [hull,steel,die,'Deck and rails'],
    [lamps,new T.MeshBasicMaterial({toneMapped:false}),die,'Guide lamps']
  ]) {
    const mesh=new T.InstancedMesh(geometry,material,items.length);
    const frame=new T.Object3D();
    items.forEach(([color,x,y,z,l,h,w,t],i)=>{
      frame.position.set(x,y,z);frame.scale.set(l,h,w);
      const quarter=items===sheets?(i*13+Math.floor(i*i/17))%4:0;
      frame.rotation.set(0,quarter*Math.PI/2,t);
      frame.updateMatrix();mesh.setMatrixAt(i,frame.matrix);
      mesh.setColorAt(i,new T.Color(color));
    });
    mesh.name=name;
    group.add(mesh);
  }
  return group;
}
