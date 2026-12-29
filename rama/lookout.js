import * as T from './vendor/three.module.min.js';

// One small linear texture for the hairline finish on every metal plate.
function brushing() {
  const n=256, bytes=new Uint8Array(n*n*4);
  let seed=631;
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  for(let j=0;j<n;j++) {
    const grain=noise()*23;
    for(let i=0;i<n;i++) {
      const d=Math.min(i,j,n-1-i,n-1-j);
      const wear=d<2?-.17:d===2?.14:d===6?-.11:0;
      const v=Math.min(255,159+noise()*63+grain+wear*255);
      const k=4*(i+j*n);
      bytes[k]=bytes[k+1]=bytes[k+2]=v;
      bytes[k+3]=255;
    }
  }
  const map=new T.DataTexture(bytes,n,n);
  map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.anisotropy=4;
  map.needsUpdate=true;
  return map;
}

// A first-person scale reference at the north quay. Draw in metres with
// +X towards New York and +Y towards the axis, then place in the km scene.
export function lookout(data) {
  const group = new T.Group();
  const a=data.island.x/data.projection.referenceRadius+.006;
  group.name='North shore observation deck';
  group.position.set(-4.987,8*Math.cos(a),8*Math.sin(a));
  group.rotation.x=a-Math.PI;
  group.scale.setScalar(.001);

  const shadow=0x1d2529, graphite=0x364249, metal=0x778284, pale=0xa8b3af;
  const brass=0x9e8059, edge=0xdbba80, amber=0xffad53, lit=0xffdc8d;
  const hull=[], lamps=[];
  const box=(color,x,y,z,l,h,w,tilt=0)=>{
    const batch=color===amber||color===lit?lamps:hull;
    batch.push([color,x,y,z,l,h,w,tilt]);
  };
  // Inset joints and lightly varied plates. Deck extends 12 m ahead,
  // 24 m behind and 15 m either side. All top faces meet at height zero.
  box(shadow,-6,-.46,0,36,.82,30);
  const plates=[0x5b6669,0x5a6669,0x596366,0x5e6969];
  for(let i=0;i<12;i++) for(let j=0;j<10;j++){
    const x=i*3-22.5, z=j*3-13.5;
    box(plates[(i*3+j*7+(i*j)%3)%4],x,-.04,z,2.971,.08,2.97);
    box(metal,x+1.458,.002,z,.018,.004,2.9);
    if(j===4||j===5) {
      for(const d of [-1,1]) box(graphite,x-1.31,.003,z+d*1.31,.17,.006,.062);
    }
  }
  for(const side of [-1,1]){
    // Paired inlaid seams establish perspective without filling the view.
    for(const z of [2.31,6.14,12.08]){
      box(shadow,-6,.005,z*side,35.97,.01,.18);
      box(brass,-6,.013,z*side,35.93,.01,.052);
      box(pale,-6,.012,(z-.09)*side,35.89,.012,.014);
    }
    for(let j=0;j<12;j++) {
      const x=j*3-22.5;
      box(graphite,x,.014,side*2.31,.44,.026,.205);
      box(j%3===2?amber:metal,x,.031,side*2.31,.22,.008,.041);
      for(let k=0;k<3;k++) box(brass,x-.16+.16*k,.006,side*2.55,.055,.012,.124);
    }
    // Recessed fascia and swept cantilever braces below the platform.
    box(graphite,-6,-.48,side*14.99,36,.95,.19);
    box(brass,-6,-.32,side*15.09,35.8,.12,.04);
    for(const lateral of [5.5,13.5]) {
      box(graphite,-1,-1.19,lateral*side,25.7,.72,.78);
      box(graphite,-3,-6.7,lateral*side,23.6,.85,.9,.48);
      box(brass,-3,-6.84,lateral*side,23.6,.18,.93,.48);
    }
    // The two low railings leave a 7.2 m gap in front of the observer.
    const rail=(x,z,span,cross)=>{
      const beam=(c,y,d,h,w)=>box(c,x,y,z,cross?w:d,h,cross?d:w);
      beam(graphite,.064,span,.128,.27);
      beam(metal,.405,span,.041,.06);
      beam(shadow,.931,span,.104,.138);
      beam(brass,.984,span,.072,.123);
      beam(edge,1.027,span,.017,.092);
      const count=Math.ceil(span/2.68);
      for(let j=1;j<=count;j++) {
        const u=(j/count-.5)*span;
        const px=x+(cross?0:u), pz=z+(cross?side*u:0);
        box(shadow,px,.138,pz,.263,.207,.253);
        box(metal,px,.545,pz,.112,.786,.112);
        box(brass,px,.807,pz,.131,.11,.136);
      }
    };
    rail(11.58,side*9.22,11.16,true);
    rail(-6.1,side*14.8,35.36,false);
    // Armoured end caps, with a thin reveal between two warm ceramic bands.
    for(const z of [3.79,12.55]){
      const u=side*z;
      box(graphite,11.58,.13,u,.71,.26,.56);
      box(brass,11.58,.268,u,.562,.048,.407);
      box(shadow,11.58,.674,u,.475,.785,.342);
      box(metal,11.34,.543,u,.079,.463,.273,-.084);
      box(amber,11.58,.888,u,.484,.037,.35);
      box(lit,11.58,.99,u,.477,.079,.35);
      box(brass,11.58,1.075,u,.523,.084,.38);
      box(pale,11.58,1.125,u,.367,.018,.29);
    }
  }
  box(brass,11.93,.016,0,.11,.04,30);
  box(graphite,12,-.45,0,.05,.88,30);
  for(const [items,material,name] of [
    [hull,new T.MeshStandardMaterial({map:brushing(),metalness:.32,roughness:.6,emissive:0x0a1012}),'Deck and rails'],
    [lamps,new T.MeshBasicMaterial({toneMapped:false}),'Guide lamps']
  ]) {
    const mesh=new T.InstancedMesh(new T.BoxGeometry(),material,items.length);
    const frame=new T.Object3D();
    items.forEach(([color,x,y,z,l,h,w,t],i)=>{
      frame.position.set(x,y,z);
      frame.scale.set(l,h,w);
      frame.rotation.z=t;
      frame.updateMatrix();
      mesh.setMatrixAt(i,frame.matrix);
      mesh.setColorAt(i,new T.Color(color));
    });
    mesh.name=name;
    group.add(mesh);
  }
  return group;
}
