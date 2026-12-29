import * as THREE from './vendor/three.module.min.js';

const TAU = Math.PI * 2;
const STEPS = 192;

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
    arc(.136, .104, '#292a2c75');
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
  return mesh;
}

// Low cylindrical bunker at the edge of the axial disc (04-13, 04-16).
// Work in metres around local -X. Only the 10 m diameter is given.
// The split leaves and the operating wheel face away from the disc.
function bunker() {
  const positions=[], colors=[], indices=[];
  const metal=0x92928d, light=0xbab9ae, rim=0x635f56, dark=0x242526;
  function vertex(p,c){
    colors.push(...new THREE.Color(c).toArray());
    positions.push(...p);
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
  // Paired curved shells, shown almost closed. A recessed surface behind
  // them remains visible through the two seams and around the perimeter.
  band([.60,4.84],[3.40,4.84],dark,-.84,.84);
  for(const [lo,hi] of [[-.77,-.018],[.018,.77]]){
    band([.68,4.86],[.73,4.91],rim,lo,hi);
    band([.73,4.91],[3.27,4.91],0x83857f,lo,hi);
    band([3.27,4.91],[3.32,4.86],light,lo,hi);
  }

  // The rimless six-spoke handle sits 0.5 m beside the door (05-12,
  // 05-29). Its six finger slots continue beyond the ends of the spokes.
  const a=1.30/R,face=R*Math.cos(.40/R),w=R*Math.sin(.40/R);
  function point(x,h,d){
    const r=face+d;
    return [-2-h,r*Math.cos(a)-x*Math.sin(a),r*Math.sin(a)+x*Math.cos(a)];
  }
  function patch(pts,c){
    const [i,j,k,l]=pts.map(p=>vertex(p,c));
    indices.push(i,j,k,i,k,l);
  }
  // Back the socket seam so oblique views cannot see through the wall.
  patch([point(-.44,-.44,-.06),point(-.44,.44,-.06),
    point(.44,.44,-.06),point(.44,-.44,-.06)],metal);
  for(let k=0;k<6;k++){
    const t=k*TAU/6;
    const p=(u,v,d)=>point(u*Math.cos(t)-v*Math.sin(t),u*Math.sin(t)+v*Math.cos(t),d);
    const strip=(u0,u1,v0,v1,d,c)=>patch([p(u0,v0,d),p(u0,v1,d),p(u1,v1,d),p(u1,v0,d)],c);
    strip(.055,.357,-.047,.047,-.042,dark);
    strip(.055,.284,-.023,.023,-.004,light);
    for(const v of [-.024,.024]){
      const s=Math.sign(v);
      patch([p(.056,v,-.004),p(.056,v+s*.013,-.04),p(.285,v+s*.013,-.04),p(.285,v,-.004)],rim);
    }
  }
  // A shallow dished escutcheon. The outer square follows the ends
  // of the chord in the wall and transitions to a round socket.
  for(let k=0;k<48;k++){
    function ring(i,level){
      const t=i*TAU/48,u=Math.cos(t),v=Math.sin(t);
      if(level===5){
        const q=1/Math.max(Math.abs(u),Math.abs(v));
        return point(w*u*q,.4*v*q,0);
      }
      const [r,d]=[[0,-.003],[.068,-.003],[.08,-.044],[.367,-.044],[.38,0]][level];
      return point(u*r,v*r,d);
    }
    const hub=[ring(k,0),ring(k+1,1),ring(k,1)].map(p=>vertex(p,rim));
    indices.push(...hub);
    for(let j=1;j<5;j++)
      patch([ring(k,j),ring(k+1,j),ring(k+1,j+1),ring(k,j+1)],[0,light,rim,light,metal][j]);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();
  return g;
}

function access(group) {
  const trim = new THREE.MeshStandardMaterial({color:0x6e6658, metalness:.45, roughness:.5});
  const plate = new THREE.MeshStandardMaterial({color:0xb8b1a0, metalness:.24, roughness:.57});
  const gap = new THREE.MeshStandardMaterial({color:0x242727, roughness:.83});
  function hatch(x,r0,r1,h,mat) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1,r0,h,96),mat);
    mesh.rotation.z = Math.PI/2;
    mesh.position.x=-25-x-h/2;
    mesh.name='Axial hatch';
    group.add(mesh);
  }
  hatch(-.002,.05,.05,.003,gap);
  hatch(.001,.05,.05,.0018,trim);
  hatch(.0028,.048,.047,.0012,plate);
  const geometry=bunker();
  const grey=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.58,metalness:.31});
  for (let i=0; i<3; ++i) {
    const a=(i*2+1)*Math.PI/3;
    const lock=new THREE.Mesh(geometry,grey);
    lock.name='North lock '+(i+1);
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
    [0,25], [1.47,25,.99], [1.483,24.984,.42], [1.512,24.984,.15],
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
