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

// The 100 m axial hatch and three low rounded locks are the only structures
// above the north face. The south end is entirely unoccupied.
function access(group) {
  const trim = new THREE.MeshStandardMaterial({color:0x6e6658, metalness:.45, roughness:.5});
  const plate = new THREE.MeshStandardMaterial({color:0xb8b1a0, metalness:.24, roughness:.57});
  const gap = new THREE.MeshStandardMaterial({color:0x242727, roughness:.83});
  const pin = new THREE.MeshBasicMaterial({color:0xffd9a3});
  function turret(y,z) {
    return (x,r0,r1,h,mat) => {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1,r0,h,48),mat);
      mesh.rotation.z = Math.PI/2;
      mesh.position.set(-25 - x - h/2,y,z);
      group.add(mesh);
    };
  }
  const hatch = turret(0,0);
  hatch(-.002,.055,.055,.003,gap);
  hatch(.001,.05,.05,.0018,trim);
  hatch(.0028,.048,.047,.001,plate);
  for (let i=0; i<3; ++i) {
    const a = (i*2+1)*Math.PI/3;
    const lock = turret(.116 * Math.cos(a), .116 * Math.sin(a));
    lock(-.002,.041,.039,.005,gap);
    lock(.003,.039,.037,.006,trim);
    lock(.009,.037,.037,.018,plate);
    lock(.027,.037,.033,.004,trim);
    lock(.031,.033,.031,.001,plate);
    lock(.032,.009,.009,.0008,trim);
    lock(.0328,.008,.008,.0007,gap);
    lock(.0335,.001,.001,.001,pin);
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
