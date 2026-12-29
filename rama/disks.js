import * as THREE from './vendor/three.module.min.js';

const TAU = Math.PI * 2;
const STEPS = 192;
const landingRadius = .16;

// One piece of weathered alloy. Seams become visible at short range, while
// the surface reads as a nearly unbroken plane from approach distance.
function alloy(north) {
  const sheet = document.createElement('canvas');
  const side = north ? 2048 : 1024;
  sheet.width = sheet.height = side;
  const c = sheet.getContext('2d', {alpha:false});
  c.translate(side / 2, side / 2);
  c.scale(side / 20, side / 20);
  c.fillStyle = '#ada99e';
  c.fillRect(-10, -10, 20, 20);

  let seed = north ? 794 : 505;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function arc(r, width, ink, start = 0, length = TAU) {
    c.strokeStyle = ink;
    c.lineWidth = width;
    c.beginPath();
    c.arc(0, 0, r, start, start + length);
    c.stroke();
  }
  function radial(a, low, high, width, ink) {
    const y = Math.cos(a), z = Math.sin(a);
    c.lineWidth = width;
    c.strokeStyle = ink;
    c.beginPath();
    c.moveTo(low * y, low * z);
    c.lineTo(high * y, high * z);
    c.stroke();
  }

  // Offset joints interrupt the turning marks. Every third has the same
  // load paths but a different grain and tone.
  const bands = [0.06, 0.38, 1.04, 1.52, 2.48, 2.65, 3.49, 4.55, 5.62,
    6.07, 6.22, 7.54, 8.20, 8.76, 9.12, 9.52, 9.77, 10];
  c.globalAlpha = north ? 1 : 0.66;
  for (let k = 1; k < bands.length; k++) {
    const lo = bands[k - 1], hi = bands[k], mid = (hi + lo) / 2;
    const n = 3 * Math.ceil(mid * (k % 3 === 1 ? 0.8 : 1.5));
    const step = TAU / n, offset = k % 2 ? 0 : step / 3;
    for (let j = 0; j < n; j++) {
      const a = j * step + offset;
      const shade = random() > .5 ? 'rgba(23,38,47,.085)' : '#ffeed510';
      if (random() > .25) arc(mid, hi - lo, shade, a, step);
      radial(a, lo, hi, .007, '#30353696');
      radial(a, lo, lo + .12, .012, '#f0ead6a0');
      for (let m = 0; m < 6; m++) {
        arc(lo + random() * (hi - lo), .01 + random() * .05,
          random() > .45 ? '#f8e5ca19' : '#24333914', a, step * random());
      }
    }
    arc(hi, .008, '#48464780');
    arc(hi - .012, .007, '#ffe9b875');
  }
  for (let i = 0; i < 2500; ++i) {
    arc(.04 + random() * 9.94, .003 + random() * .018,
      random() > .5 ? '#fffbe40f' : '#19232812', random() * TAU, .03 + random() * .32);
  }
  // Inset assemblies sit in the rim joint, repeated at 120° intervals.
  for (let j = 0; j < 3; ++j) {
    const a = (j * 2 + 1) * Math.PI / 3;
    radial(a, .18, 9.52, .043, '#292e32aa');
    radial(a, .18, 9.52, .019, '#cfb690bf');
    for (const radius of [2.56, 6.16, 8.91, 9.65]) {
      for (const side of [-1, 1]) {
        const start = a + side * .023 - .016;
        arc(radius, .116, '#404449', start, .032);
        arc(radius - .005, .092, '#817969', start + .001, .03);
        for (let i = 0; i < 9; ++i) {
          radial(start + .004 + i * .003, radius - .045, radius + .036, .009, '#272b2c');
        }
      }
    }
  }
  if (north) {
    // The approach view resolves the centre at much higher density.
    // Keep this coarse layer uniform under the detailed landing surface.
    c.fillStyle='#908f89';
    c.beginPath();c.arc(0,0,.285,0,TAU);c.fill();
    arc(.287,.009,'#242624aa');
    for (const r of [1.04, 4.55, 8.20, 9.52]) {
      arc(r, .024, '#4c4c47');
      arc(r - .012, .01, '#e5d8bf');
    }
    for (let i=0; i<144; ++i) {
      const a = TAU * i / 144;
      arc(9.314, .079, '#333a3e', a, .034);
      arc(9.315, .044, '#958d7c', a+.0012, .032);
    }
  }
  const texture = new THREE.CanvasTexture(sheet);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// A single indexed mesh per end. In a section each point is
// [radius, distance from the equator, shade]. The paired rings share
// positions, not normals, so the bevels retain a clean highlight.
function disk(sign, profile) {
  const positions = [], normals = [], values = [], uv = [], indices = [];
  for (let i = 1; i < profile.length; ++i) {
    const [r0, x0] = profile[i-1], [r1, x1, level] = profile[i];
    const d = Math.hypot(x1 - x0, r1 - r0);
    const axial = sign * (r1 - r0) / d, radial = (x0 - x1) / d;
    const first = positions.length / 3;
    for (let j = 0; j < STEPS; ++j) {
      const a = j * TAU / STEPS;
      const u = Math.cos(a), v = Math.sin(a);
      for (let p=0; p<2; ++p) {
        const x = p ? x1 : x0, r = p ? r1 : r0;
        positions.push(sign * x, r * u, r * v);
        normals.push(axial, radial * u, radial * v);
        values.push(level, level, level);
        uv.push(.5 + r*u/20, .5 - r*v/20);
      }
      const a0 = first + j*2, b0 = first + ((j+1) % STEPS)*2;
      if (sign > 0) {
        indices.push(a0, a0+1, b0+1);
        if (r0 > 0) indices.push(a0, b0+1, b0);
      } else {
        indices.push(a0, b0+1, a0+1);
        if (r0 > 0) indices.push(a0, b0, b0+1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(values, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
    map: alloy(sign < 0), vertexColors: true, metalness: .24, roughness: .64
  }));
  mesh.name = sign < 0 ? 'North end plate' : 'South end plate';
  mesh.receiveShadow=sign<0;
  return mesh;
}

// Low cylindrical bunker at the edge of the axial disc (04-13, 04-16).
// Work in metres around local -X. Only the 10 m diameter is given.
// The split leaves and the operating wheel face away from the disc.
function bunker() {
  const positions=[], colors=[], indices=[], uv=[];
  const metal=0x92928d, light=0xbab9ae, rim=0x635f56, dark=0x242526;
  const tint=new THREE.Color();
  function vertex(p,c){
    tint.set(c).toArray(colors,colors.length);
    positions.push(...p);
    const [x,y,z]=p;
    if(x<= -4.15)uv.push(y/4,z/4);
    else uv.push(Math.atan2(z,y)*16/TAU,-x/2);
    return positions.length/3-1;
  }
  // Follow the wall between two [height, radius] sections. Each course
  // shares normals along its circumference and breaks them at the lip.
  const R=4.92;
  function band(a,b,c,lo=-.8,hi=TAU*R-.8,chord=false){
    // Match the edges of the door and handle in every full ring.
    const cuts=[lo,...[.8,.9,1.7].filter(t=>lo<t&&t<hi),hi];
    const arc=[lo];
    for(let n=1;n<cuts.length;n++){
      const start=cuts[n-1],len=cuts[n]-start,steps=Math.ceil(len*4);
      for(let i=1;i<=steps;i++)arc.push(start+len*i/steps);
    }
    let i,j;
    for(let k=0;k<arc.length;k++){
      const t=arc[k]/R;
      const at=([h,r])=>{
        if(chord&&(h===1.6||h===2.4))r*=Math.cos(.4/R)/Math.cos(t-1.3/R);
        return vertex([-h,r*Math.cos(t),r*Math.sin(t)],c);
      };
      const u=at(a),v=(b[1]||!k)?at(b):j;
      if(k){
        if(a[1])indices.push(i,j,u);
        if(b[1])indices.push(u,j,v);
      }
      i=u;j=v;
    }
  }
  const profile=[[0,5],[.13,5,dark],[.21,R,light],[.29,R,rim],
    [.31,4.86,dark],[.35,4.86,dark],[.37,R,rim],[.65,R,metal],
    [3.35,R],[3.57,R,metal],[3.6,4.85,dark],[3.64,4.85,dark],
    [3.68,R,light],[3.9,4.89,metal],[4.15,4.74,metal],
    [4.38,4.49,metal],[4.5,4.15,light],[4.5,0,metal]];
  for(let k=1;k<profile.length;k++){
    const p=profile[k];
    if(p[2])band(profile[k-1],p,p[2]);
  }
  const wall=(lo,hi,start=.65,end=3.35)=>band([start,R],[end,R],metal,lo,hi,true);
  wall(.8,.9);
  wall(1.7,TAU*R-.8);
  wall(.9,1.7,.65,1.6);
  wall(.9,1.7,2.4,3.35);
  // A recessed vestibule behind the two leaves. The pressure seal
  // at the back stays closed while the outer door opens.
  band([.32,4.69],[3.79,4.69],dark,.8,TAU*R-.8);
  band([.65,4.92],[.65,3.02],rim,-.8,.8);
  band([3.35,3.02],[3.35,4.92],rim,-.8,.8);
  band([.64,3.02],[3.36,3.02],0x100f0e,-.82,.82);
  for(const side of [-1,1]){
    const t=side*.8/R;
    for(const [inner,outer,c] of [[3.02,4.5,0x252322],[4.5,4.6,rim],[4.6,4.84,dark],[4.84,R,light]]){
      const start=positions.length/3;
      for(const h of [.65,3.35])for(const r of [inner,outer])
        vertex([-h,r*Math.cos(t),r*Math.sin(t)],c);
      for(const i of side>0?[0,2,1,2,3,1]:[1,2,0,1,3,2])indices.push(start+i);
    }
  }

  // The rimless six-spoke handle sits 0.5 m beside the door (05-12,
  // 05-29). Its six finger slots continue beyond the ends of the spokes.
  const a=1.30/R,face=R*Math.cos(.40/R),w=R*Math.sin(.40/R);
  function point(x,h,d){
    const r=face+d;
    return [-2-h,r*Math.cos(a)-x*Math.sin(a),r*Math.sin(a)+x*Math.cos(a)];
  }
  // Sweep one profile through all six lobes. Intersect each ray with
  // a hub, straight sides and a rounded tip. The housing, deep slots
  // and bevels meet along shared edges without an outer wheel rim.
  const N=6*48;
  function section(i){
    const t=i*TAU/N, u=Math.cos(t), v=Math.sin(t);
    const angle=t-TAU/6*Math.round(i*6/N);
    const c=Math.cos(angle), s=Math.abs(Math.sin(angle));
    function lobe(hub,tip,width){
      if(tip*s<width)return tip*c+Math.sqrt(width*width-(tip*s)**2);
      return Math.max(hub,width/s);
    }
    const slot=lobe(.093,.316,.043), spoke=lobe(.066,.26,.024);
    return [
      [0,0],
      [slot+.005,0,metal],[slot,-.005,light],[slot-.004,-.042,rim],
      [spoke,-.042,dark],[spoke,-.006,rim],[spoke-.004,-.002,light],
      [.061,-.002,0xc3c6c4],[.056,0,light],[0,0,0xaaa9a0]
    ].map(([r,d,color],j)=>{
      if(j)return [point(r*u,r*v,d),color];
      const scale=1/Math.max(Math.abs(u),Math.abs(v));
      return [point(scale*w*u,scale*.4*v,0)];
    });
  }
  let left=section(0);
  for(let k=1;k<=N;k++){
    const right=section(k);
    for(let j=1;j<left.length;j++){
      const color=left[j][1];
      const i=vertex(left[j-1][0],color), n=vertex(right[j-1][0],color);
      const m=vertex(left[j][0],color);
      indices.push(i,m,n);
      if(j<left.length-1)indices.push(n,m,vertex(right[j][0],color));
    }
    left=right;
  }
  function geometry(){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(indices.slice());g.computeVertexNormals();
    positions.length=colors.length=indices.length=uv.length=0;
    return g;
  }
  const body=geometry();
  const doors=[[-.77,-.018],[.018,.77]].map(([lo,hi])=>{
    band([.68,4.86],[.73,4.91],rim,lo,hi);
    band([.73,4.91],[3.27,4.91],0x83857f,lo,hi);
    band([3.27,4.91],[3.32,4.86],light,lo,hi);
    return geometry();
  });
  return {body,doors};
}

// Use one grain tile for the three locks and another for the landing disc.
// Machining follows concentric arcs on the lid and runs across the door.
function brushing(round){
  const size=512, data=new Uint8ClampedArray(size*size*4);
  let seed=1984;
  const rnd=()=>(seed=(1664525*seed+1013904223)>>>0)/4294967296-.5;
  const rows=Float32Array.from({length:size},rnd);
  for(let i=0;i<size*size;i++){
    const x=i%size,y=Math.floor(i/size);
    const r=round?Math.hypot(x-256,y-256):y;
    const wear=6*Math.sin(TAU*(x+3*y)/size)+3*Math.cos(TAU*(3*x-y)/size);
    const tone=211+rows[Math.floor(r)]*18+(rnd()+rnd())*30+wear;
    const groove=round&&(Math.abs(r-227)<1||Math.abs(r-220)<1||Math.abs(r-41)<1);
    const value=groove?tone*.47:tone;
    data[4*i]=data[4*i+1]=data[4*i+2]=value;
    data[4*i+3]=255;
  }
  const map=new THREE.DataTexture(new Uint8Array(data.buffer),size,size);
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;
  map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;
  return map;
}

function access(group) {
  const trim = new THREE.MeshStandardMaterial({color:0x6e6658, metalness:.45, roughness:.5});
  const lid=brushing(true);
  // Separate UVs resolve the landing zone at 62.5 cm/texel. The centre
  // and the rest of the plate meet along the same 192 radial divisions.
  const deck=new THREE.Mesh(new THREE.CircleGeometry(landingRadius,STEPS),
    new THREE.MeshStandardMaterial({color:0x939590,metalness:.24,roughness:.72,map:lid}));
  deck.name='North landing surface';
  deck.rotation.y=-Math.PI/2;
  deck.position.x=-25;
  deck.receiveShadow=true;
  group.add(deck);
  const plate = new THREE.MeshStandardMaterial({color:0xb8b1a0, metalness:.34, roughness:.65,
    map:lid,roughnessMap:lid,bumpMap:lid,bumpScale:.000055});
  const gap = new THREE.MeshStandardMaterial({color:0x242727, roughness:.83});
  function hatch(x,r0,r1,h,mat) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1,r0,h,96),mat);
    mesh.rotation.z = Math.PI/2;
    mesh.position.x=-25-x-h/2;
    mesh.name='Axial hatch';
    mesh.castShadow=mesh.receiveShadow=true;
    group.add(mesh);
  }
  hatch(-.002,.05,.05,.003,gap);
  hatch(.001,.05,.05,.0018,trim);
  hatch(.0028,.048,.047,.0012,plate);
  const {body,doors}=bunker();
  const wall=brushing(false);
  const grey=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.64,metalness:.32,
    map:wall,roughnessMap:wall,bumpMap:wall,bumpScale:.0000011});
  grey.side=THREE.DoubleSide;
  for (let i=0; i<3; ++i) {
    const a=(i*2+1)*Math.PI/3;
    const lock=new THREE.Mesh(body,grey);
    const leaves=doors.map((geometry,k)=>{
      const leaf=new THREE.Mesh(geometry,grey);
      leaf.name='Outer hatch '+(k+1);
      leaf.castShadow=leaf.receiveShadow=true;
      lock.add(leaf);
      return leaf;
    });
    if(i===1)lock.userData.open=value=>{
      // Slide both leaves around the drum inside the stationary skin.
      const recess=1-.13/4.91*THREE.MathUtils.smoothstep(value,0,.18);
      const sweep=THREE.MathUtils.smoothstep(value,.18,1)*.8/4.92;
      leaves.forEach((leaf,k)=>{
        leaf.scale.set(1,recess,recess);
        leaf.rotation.x=k?sweep:-sweep;
      });
    };
    lock.name='North lock '+(i+1);
    lock.castShadow=lock.receiveShadow=true;
    lock.rotation.x=a;
    lock.scale.setScalar(.001);
    lock.position.set(-25,.058*Math.cos(a),.058*Math.sin(a));
    group.add(lock);
  }
}

export function disks(group) {
  const rim = [
    [9.51,24.996,.89], [9.53,24.981,.38], [9.57,24.981,.17],
    [9.586,24.999,1.22], [9.681,24.999,.99], [9.731,24.986,.71],
    [9.768,24.964,.96], [9.86,24.86,1.13]
  ];
  group.add(disk(-1, [
    [landingRadius,25], [1.47,25,.99], [1.483,24.984,.42], [1.512,24.984,.15],
    [1.525,25,1.24], [3.45,25,1], [3.467,24.994,.66], [3.491,24.994,.46],
    [3.509,25,1.15], [5.56,25,.98], [5.585,24.977,.46], [5.639,24.977,.12],
    [5.669,24.995,.81], [5.75,24.995,.6], [5.768,25,1.29], [7.50,25,1.01],
    [7.54,24.987,.43], [7.55,25,1.14], [8.72,25,.95],
    [8.751,24.969,.35], [8.828,24.969,.093], [8.84,24.992,1.16],
    [9.08,24.992,.87], [9.115,24.981,.42], [9.143,24.981,.21],
    [9.16,24.996,1.23], ...rim
  ]));
  group.add(disk(1, [
    [0,25], [5.61,25,1], [5.627,24.982,.34], [5.648,24.982,.21],
    [5.67,25,1.12], [8.74,25,1], [8.77,24.971,.45], [8.8,24.971,.27],
    [8.815,24.996,1.1], ...rim
  ]));
  access(group);
}
