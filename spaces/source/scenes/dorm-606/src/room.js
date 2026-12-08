import { makeEntranceFace } from './entrance.js';
import * as THREE from 'three';

const WIDTH = 3.12;
const HEIGHT = 2.85;
const BACK = -2.82;
const FRONT = 1.62;
const DEPTH = FRONT - BACK;
const CENTER = (FRONT + BACK) / 2;
const unitBox = new THREE.BoxGeometry(1, 1, 1);
const uprightCylinder = new THREE.CylinderGeometry(1, 1, 1, 20);

function finish(color, roughness = 0.78, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

// The small, tileable material samples are generated locally. Canvas sources
// let the same color and normal maps travel inside the exported GLB.
const samples = new Map();
function speck(x, y, salt = 0) {
  let a = Math.imul(x + 73, 374761393) ^ Math.imul(y + 29, 668265263) ^ salt;
  a = Math.imul(a ^ (a >>> 13), 1274126177);
  return ((a ^ (a >>> 16)) >>> 0) / 4294967296;
}
function cloudy(x, y, cells, seed) {
  const ix = Math.floor(x * cells), iy = Math.floor(y * cells);
  let dx = x * cells - ix, dy = y * cells - iy;
  dx = dx * dx * (3 - 2 * dx); dy = dy * dy * (3 - 2 * dy);
  const cell = (a,b) => speck(a % cells,b % cells,seed);
  const a = THREE.MathUtils.lerp(cell(ix,iy),cell(ix+1,iy),dx);
  const b = THREE.MathUtils.lerp(cell(ix,iy+1),cell(ix+1,iy+1),dx);
  return THREE.MathUtils.lerp(a,b,dy);
}
function surfaceSample(kind) {
  if (samples.has(kind)) return samples.get(kind);
  const n = kind === 'granite' ? 256 : 128, count = n * n;
  const albedo = new Uint8ClampedArray(count * 4), normals = new Uint8ClampedArray(count * 4);
  const relief = new Float32Array(count);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n, v = y / n, i = y * n + x;
    const p = speck(x,y,19), broad = cloudy(u,v,4,83), fine = cloudy(u,v,16,41);
    let c, h;
    if (kind === 'granite') {
      const fleck = cloudy(u,v,74,103), chip = Math.max(0, (fleck - 0.62) * 2.3);
      c = 37 + broad * 17 + fine * 13 + 72 * chip + 44 * Math.max(0,p - 0.8) + (p - .5)*16;
      h = chip * 0.33 + p * 0.07;
    } else if (kind === 'woven' || kind === 'brocade') {
      const warp = Math.cos(x * Math.PI / 2), weft = Math.cos(y * Math.PI / 2);
      const over = (Math.floor(x/2) + Math.floor(y/2)) % 2;
      h = (over ? warp + 0.42 * weft : weft + 0.42 * warp) * 0.27 + p * 0.11;
      c = 229 + h * 29 + (broad - 0.5) * 14 + (p - 0.5) * 7;
      if(kind==='brocade'){
        const phase = Math.PI*2, vx = Math.sin(phase*u+.95*Math.sin(phase*v));
        const vine = Math.exp(-100*(vx-.28*Math.cos(phase*2*v))**2);
        const petals = Math.exp(-18*(Math.sin(phase*u+.85*Math.sin(phase*v))**2+
          .45*Math.cos(phase*2*v+.6*Math.sin(phase*u))**2));
        const motif = vine*.52+petals;
        c += motif*19-2.5; h+=motif*.14;
      }
    } else if (kind === 'brushed') {
      h = (speck(0,y,90) - .5) * .24 + p * .08;
      c = 236 + h * 65 + (p - .5) * 6;
    } else if (kind === 'plaster') {
      h = 0.25 * fine + 0.32 * p + 0.09 * broad;
      c = 247 + (broad - .5) * 8 + (fine - .5) * 4 + (p - .5) * 8;
    } else {
      const worn = kind === 'outdoorTile';
      h = p * (worn ? .17 : .08) + fine * .2;
      c = (worn ? 231 : 246) + (broad - .5) * (worn ? 30 : 9) +
        (fine - .5) * (worn ? 17 : 7) + (p - .5) * (worn ? 12 : 5);
    }
    albedo.set([c,c,c,255],i*4); relief[i] = h;
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y*n+x, dx = relief[y*n+(x+1)%n] - relief[y*n+(x+n-1)%n];
    const dy = relief[((y+1)%n)*n+x] - relief[((y+n-1)%n)*n+x];
    const inv = 1 / Math.hypot(dx,dy,1);
    normals.set([127.5-127.5*dx*inv,127.5+127.5*dy*inv,127.5+127.5*inv,255],i*4);
  }
  const map = (pixels, color) => {
    let texture;
    if (typeof document !== 'undefined') {
      const canvas = document.createElement('canvas'); canvas.width = canvas.height = n;
      canvas.getContext('2d').putImageData(new ImageData(pixels,n,n),0,0);
      texture = new THREE.CanvasTexture(canvas);
    } else {
      texture = new THREE.DataTexture(new Uint8Array(pixels.buffer),n,n);
      texture.generateMipmaps = true;
    }
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.minFilter = THREE.LinearMipmapLinearFilter; texture.magFilter = THREE.LinearFilter;
    texture.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    texture.name = kind + (color ? ' albedo' : ' normal'); texture.needsUpdate = true;
    return texture;
  };
  const pair = [map(albedo,true),map(normals,false)]; samples.set(kind,pair); return pair;
}
export function addSurfaceGrain(material, kind, repeatX, repeatY, strength) {
  const [albedo,normal] = surfaceSample(kind);
  material.map = albedo.clone(); material.normalMap = normal.clone();
  for (const tex of [material.map,material.normalMap]) {
    tex.repeat.set(repeatX,repeatY); tex.needsUpdate = true;
  }
  material.normalScale.set(strength,strength);
  return material;
}

const mat = {
  plaster: finish(0xe9e7e0),
  ceiling: finish(0xe3e1dc),
  grout: finish(0x99998c),
  stone: finish(0xbdbcb1),
  tile: finish(0xffffff, 0.32),
  frame: finish(0x87908c, 0.55, 0.16),
  door: finish(0x9fa9a8, 0.58, 0.05),
  shadow: finish(0x4e5755),
  steel: finish(0x969b97, 0.36, 0.55),
  enamel: finish(0xe5e2c8, 0.6, 0.12),
  ivory: finish(0xd7d6ca),
  conduit: finish(0xc7c6ba),
  blade: finish(0xb4b69d, 0.54, 0.12),
  darkAluminum: finish(0x313735, 0.45, 0.42),
  glass: new THREE.MeshStandardMaterial({
    color: 0xb0ced3, transparent: true, opacity: 0.13, roughness: 0.16,
    metalness: 0.12, depthWrite: false,
  }),
  acCover: finish(0xe4e4dc, 0.43),
  acSlat: finish(0xb7bab0, 0.53),
  wrapped: finish(0xb7ab82, 0.74),
  binding: finish(0xc9bd96, 0.66),
  vent: finish(0x525951),
  curtain: new THREE.MeshStandardMaterial({
    color: 0xd7d3bd, roughness: 0.88, metalness: 0.0,
    side: THREE.DoubleSide, vertexColors: true,
  }),
  diffuser: new THREE.MeshStandardMaterial({
    color: 0xf5f4e9, roughness: 0.35, emissive: 0xfffce8, emissiveIntensity: 0.55,
  }),
};
addSurfaceGrain(mat.plaster, 'plaster', 9, 6, .21);
addSurfaceGrain(mat.tile, 'porcelain', 1, 1, .11);
addSurfaceGrain(mat.steel, 'brushed', 1.5, 2, .17);
addSurfaceGrain(mat.curtain, 'woven', 5, 12, .15);

function box(parent, material, width, height, depth, x, y, z) {
  const mesh = new THREE.Mesh(unitBox, material);
  mesh.scale.set(width, height, depth);
  mesh.position.set(x, y, z);
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function cylinder(parent, material, radius, height, x, y, z) {
  const mesh = new THREE.Mesh(uprightCylinder, material);
  mesh.scale.set(radius, height, radius);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function wallPlate(parent, x, y, z, facing, socket) {
  const plate = new THREE.Group();
  plate.position.set(x,y,z); plate.rotation.y = facing; parent.add(plate);
  box(plate,mat.acSlat,.088,.088,.011,0,0,0);
  box(plate,mat.ivory,.084,.084,.009,0,0,.008);
  if (socket) {
    for (const [px,py,angle] of [[0,.005,0],[-.013,-.01,-.48],[.013,-.01,.48],[-.011,.024,0],[.011,.024,0]]) {
      const slot = box(plate,mat.shadow,.004,.014,.0015,px,py,.0134);
      slot.rotation.z=angle;
    }
  } else {
    box(plate,mat.acSlat,.063,.052,.003,0,0,.014);
    const rocker=box(plate,mat.acCover,.058,.047,.006,0,0,.017);
    rocker.rotation.x=-.10;
  }
}

function makeFloor(parent) {
  // The mortar slab is visible along the cut edge and in the narrow tile joints.
  box(parent, mat.grout, WIDTH + 0.1, 0.09, DEPTH + 0.05, 0, -0.062, CENTER - 0.025);
  const tiles = [];
  const pitch = 0.6;
  const gap = 0.003;
  for (let ix = -3; ix < 3; ix++) {
    const x0 = Math.max(-WIDTH / 2, ix * pitch - 0.07);
    const x1 = Math.min(WIDTH / 2, (ix + 1) * pitch - 0.07);
    for (let iz = Math.floor((BACK - 0.04) / pitch); iz < Math.ceil((FRONT - 0.04) / pitch); iz++) {
      const z0 = Math.max(BACK, iz * pitch + 0.04);
      const z1 = Math.min(FRONT, (iz + 1) * pitch + 0.04);
      tiles.push([x0, x1, z0, z1]);
    }
  }
  const floor = new THREE.InstancedMesh(unitBox, mat.tile, tiles.length);
  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  tiles.forEach(([x0, x1, z0, z1], index) => {
    dummy.scale.set(x1 - x0 - gap, 0.018, z1 - z0 - gap);
    dummy.position.set((x0 + x1) / 2, -0.009, (z0 + z1) / 2);
    dummy.updateMatrix();
    floor.setMatrixAt(index, dummy.matrix);
    tint.setHex(0xe1dfd3).multiplyScalar(0.985 + ((index * 7) % 9) * 0.003);
    floor.setColorAt(index, tint);
  });
  floor.receiveShadow = true;
  parent.add(floor);
}

function makeDoor(backWall) {
  const x = 0.81;
  const w = 0.87;
  const h = 2.08;
  const post = 0.047;
  // Split the rear wall around the door, so the opening and the jamb have depth.
  const left = x - w / 2 - post;
  const right = x + w / 2 + post;
  const middle = (a, b) => (a + b) / 2;
  const window = {x0:-.94, x1:.21, y0:1.62, y1:2.13};
  const half=WIDTH/2+.055;
  for(const [lo,hi,b,t] of [[-half,window.x0,0,HEIGHT],[window.x0,window.x1,0,window.y0],
    [window.x0,window.x1,window.y1,HEIGHT],[window.x1,left,0,HEIGHT],[right,half,0,HEIGHT]]) {
    box(backWall,mat.plaster,hi-lo,t-b,.075,middle(lo,hi),middle(b,t),BACK-.0375);
  }
  for (const [lo, hi] of [[-half, left], [right, half]]) {
    box(backWall, mat.stone, hi - lo, 0.065, 0.018, middle(lo, hi), 0.0325, BACK + 0.009);
  }
  box(backWall, mat.plaster, right - left, HEIGHT - h - post, 0.075,
    x, middle(HEIGHT, h + post), BACK - 0.0375);
  for (const side of [-1, 1]) {
    box(backWall, mat.frame, post, h, 0.083, x + side * (w + post) / 2, h / 2, BACK - 0.018);
  }
  box(backWall, mat.frame, w + 2 * post, post, 0.083, x, h + post / 2, BACK - 0.018);
  for (const side of [-1,1]) {
    box(backWall,mat.shadow,.009,h,.022,x+side*(w-.009)/2,h/2,BACK-.043);
  }
  box(backWall,mat.shadow,w,.010,.022,x,h-.005,BACK-.043);
  box(backWall, mat.door, w - 0.012, h - 0.016, 0.033, x, h / 2 - 0.002, BACK - 0.024);
  box(backWall, mat.steel, 0.032, 0.122, 0.009, left + 0.111, 0.961, BACK - 0.003);
  box(backWall, mat.steel, 0.016, 0.019, 0.042, left + 0.111, 0.981, BACK + 0.021);
  box(backWall, mat.steel, 0.083, 0.015, 0.017, left + 0.145, 0.981, BACK + 0.04);
  for (const y of [0.27, 1.02, 1.78]) {
    cylinder(backWall, mat.steel, 0.006, 0.075, x + w / 2 - 0.003, y, BACK + 0.007);
  }

  makeEntranceFace(backWall,box,mat,BACK,WIDTH,HEIGHT,{left,right,top:h+post,x,width:w},window);

  // Surface-mounted conduit and the two small electrical fittings above the rack and door.
  box(backWall, mat.conduit, 0.014, 0.49, 0.017, -0.27, HEIGHT - 0.245, BACK + 0.009);
  box(backWall, mat.ivory, 0.103, 0.102, 0.038, -0.27, HEIGHT - 0.49, BACK + 0.02);
  box(backWall, mat.ivory, 0.068, 0.108, 0.026, 0.35, HEIGHT - 0.51, BACK + 0.015);
  box(backWall, mat.shadow, 0.021, 0.009, 0.003, 0.35, HEIGHT - 0.515, BACK + 0.029);
  wallPlate(backWall,0.34,1.115,BACK+.006,0,false);
}

function makeAirConditioner(wall) {
  const unit = new THREE.Group();
  unit.position.set(0.035, 2.46, FRONT - 0.106);
  wall.add(unit);
  // A shallow bevel rounds the moulded housing, including the two end caps.
  const outline = new THREE.Shape();
  outline.moveTo(-0.405, -0.119);
  outline.lineTo(0.405, -0.119);
  outline.quadraticCurveTo(0.428, -0.119, 0.428, -0.095);
  outline.lineTo(0.428, 0.094);
  outline.quadraticCurveTo(0.428, 0.12, 0.401, 0.12);
  outline.lineTo(-0.401, 0.12);
  outline.quadraticCurveTo(-0.428, 0.12, -0.428, 0.094);
  outline.lineTo(-0.428, -0.095);
  outline.quadraticCurveTo(-0.428, -0.119, -0.405, -0.119);
  const shellGeo = new THREE.ExtrudeGeometry(outline, {
    depth: 0.15, bevelEnabled: true, bevelThickness: 0.017,
    bevelSize: 0.016, bevelSegments: 3, curveSegments: 5,
  });
  shellGeo.translate(0, 0, -0.075);
  const housing = new THREE.Mesh(shellGeo, mat.acCover);
  housing.receiveShadow = true;
  unit.add(housing);
  box(unit, mat.vent, 0.726, 0.038, 0.013, 0, -0.091, -0.092);
  const vane = box(unit, mat.acSlat, 0.711, 0.012, 0.035, 0, -0.103, -0.098);
  vane.rotation.x = -0.28;
  box(unit,mat.ivory,.728,.05,.009,0,-.050,-.094);
  box(unit,mat.acSlat,.718,.006,.005,0,-.077,-.098);
  const slats = new THREE.InstancedMesh(unitBox,mat.acSlat,15);
  const blade = new THREE.Object3D();
  for (let i=0;i<15;i++) {
    blade.position.set(-.318+.0455*i,-.087,-.102);
    blade.scale.set(.004,.017,.015); blade.rotation.y=.32; blade.updateMatrix();
    slats.setMatrixAt(i,blade.matrix);
  }
  unit.add(slats);
  box(unit,mat.ivory,.04,.006,.002,-.005,.012,-.094);

  const line = (points, radius, material) => {
    const path = new THREE.CatmullRomCurve3(points.map(([x,y,z]) =>
      new THREE.Vector3(x, y, FRONT + z)));
    wall.add(new THREE.Mesh(new THREE.TubeGeometry(path, 32, radius, 12, false), material));
    return path;
  };
  const pipe = line([[-0.365, 2.38, -0.072], [-0.54, 2.365, -0.064], [-0.73, 2.32, -0.06],
    [-0.92, 2.265, -0.052], [-1.02, 2.236, -0.042], [-1.066, 2.225, 0.011]], 0.031, mat.wrapped);
  const sleeve = cylinder(wall, mat.acCover, .063, .013, -1.062,2.225, FRONT-.005);
  sleeve.rotation.x=Math.PI/2;
  const tape = new THREE.InstancedMesh(new THREE.TorusGeometry(.0312,.0016,5,18),mat.binding,24);
  const collar = new THREE.Object3D(), normal = new THREE.Vector3(0,0,1);
  for (let i=0; i<tape.count; i++) {
    const t=(i+.5)/tape.count;
    collar.position.copy(pipe.getPointAt(t));
    collar.quaternion.setFromUnitVectors(normal,pipe.getTangentAt(t));
    collar.rotateY(.12); collar.updateMatrix(); tape.setMatrixAt(i,collar.matrix);
  }
  wall.add(tape);
  wallPlate(wall,-.526,2.091,FRONT-.006,Math.PI,true);
  line([[-.373,2.39,-.097],[-.484,2.352,-.10],[-.481,2.11,-.10],
    [-.466,1.875,-.087],[-.422,1.628,-.075],[-.509,1.588,-.068],[-.596,1.727,-.063],
    [-.548,1.956,-.061],[-.526,2.085,-.049]],.0058,mat.conduit);
  wallPlate(wall,-.61,1.095,FRONT-.006,Math.PI,false);
}

function makeWindowCurtain(wall, height, windowRight) {
  const trackStart = -.44, trackEnd = windowRight;
  box(wall, mat.ivory, trackEnd - trackStart, .018, .023,
    (trackStart + trackEnd) / 2, height + .026, FRONT - .060);

  // One piece of cloth travels along the track. Its open and closed shapes
  // have the same seams and folds, so the doorway can be cleared continuously.
  function curtainPoint(u, v, closed, fixed) {
    const spread = fixed ? windowRight - .493
      : THREE.MathUtils.lerp(.135 + .057 * v, .863 + .022 * v, closed);
    const right = fixed ? windowRight - .009 : THREE.MathUtils.lerp(.640, .447, closed);
    const waves = fixed ? 4.8 : 5.25;
    const phase = Math.PI * 2 * (u * waves + .11 * Math.sin(3.4 * v + 3 * u) + .055 * Math.sin(9 * u - 1.2 * v));
    const fold = Math.cos(phase);
    const x = right - spread * (1 - u);
    const sag = .5 - .5 * Math.cos(2 * Math.PI * (2.6 * u + .08 * Math.sin(6 * u)));
    const head = height + .004 - (fixed ? .041 : .086) * sag;
    const hem = .092 + .010 * Math.sin(10.4 * u + .5) + .004 * fold;
    const y = THREE.MathUtils.lerp(head, hem, v);
    const depth = fixed ? .019 : THREE.MathUtils.lerp(.020, .036, closed);
    const z = FRONT - (fixed ? .062 : .130) - depth * (1 + .22 * v) * fold
      - .008 * Math.sin(5.1 * v + 2.3 * u);
    return [x, y, z];
  }
  function panel(fixed) {
    const columns = 96, rows = 23;
    const positions = [], spreadPositions = [], colors = [], uv = [], indices = [];
    for (let j = 0; j <= rows; ++j) {
      const v = j / rows;
      for (let i = 0; i <= columns; ++i) {
        const u = i / columns;
        positions.push(...curtainPoint(u, v, 0, fixed));
        if (!fixed) spreadPositions.push(...curtainPoint(u, v, 1, false));
        uv.push(u, 1-v);
        const sideSeam = !fixed && u < .046;
        const hemBand = THREE.MathUtils.smoothstep(v, .945, .977);
        const shade = (.91 + .055 * Math.cos(Math.PI * 2 * u * (fixed ? 4.8 : 5.25)))
          * (1 - .32 * hemBand) * (sideSeam ? .83 : 1);
        colors.push(shade, shade, shade);
        if (j < rows && i < columns) {
          const a = j * (columns + 1) + i;
          indices.push(a,a+columns+1,a+1,a+1,a+columns+1,a+columns+2);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    if (!fixed) {
      const spread = new THREE.BufferGeometry();
      spread.setIndex(indices);
      spread.setAttribute('position', new THREE.Float32BufferAttribute(spreadPositions, 3));
      spread.computeVertexNormals();
      geo.morphAttributes.position = [spread.attributes.position];
      geo.morphAttributes.normal = [spread.attributes.normal];
    }
    const cloth = new THREE.Mesh(geo, mat.curtain);
    cloth.name = fixed ? 'Pale curtain behind the fixed window' : 'Balcony door curtain';
    cloth.receiveShadow = true;
    wall.add(cloth);
  }
  panel(false);
  panel(true);
}

function makeFixedBalconyWindow(wall, left, right, height, frame, rubber) {
  const screen = new THREE.Group();
  screen.name = 'Fixed balcony screen window';
  wall.add(screen);
  const cx = (left + right) / 2, width = right - left, jamb = .036;
  const outerZ = FRONT + .048;
  for (const x of [left + jamb/2, right - jamb/2]) {
    box(screen,frame,jamb,height,.063,x,height/2,outerZ);
  }
  const clear = width - 2 * jamb;
  const lowerRail = .73, upperRail = 1.54;
  for (const [y,h] of [[.034,.068],[lowerRail,.068],[upperRail,.029],[height-.025,.050]]) {
    box(screen,frame,clear,h,.058,cx,y,outerZ);
  }
  const grain = new Uint8Array(64*64*4);
  for (let y = 0; y < 64; ++y) for (let x = 0; x < 64; ++x) {
    const offset = 4*(y*64+x), column=x%8, row=y%8;
    const vertical = column < 2, horizontal = row < 2;
    const tint = vertical ? 185 : 161;
    grain.set([tint,tint,tint,vertical && horizontal ? 245 : vertical || horizontal ? 207 : 0],offset);
  }
  const weave = new THREE.DataTexture(grain,64,64);
  weave.name = 'Woven insect-screen wires';
  weave.colorSpace = THREE.SRGBColorSpace;
  weave.wrapS = weave.wrapT = THREE.RepeatWrapping;
  weave.generateMipmaps = true;
  weave.minFilter = THREE.LinearMipmapLinearFilter;
  weave.magFilter = THREE.LinearFilter;
  weave.needsUpdate = true;
  const wire = new THREE.MeshStandardMaterial({color:0x676a64,map:weave,transparent:true,
    opacity:.82,depthWrite:false,roughness:.95,side:THREE.DoubleSide});
  wire.name = 'Balcony insect screen';
  for (const [bottom,top,label] of [[.068,lowerRail-.034,'Lower fixed balcony pane'],
    [lowerRail+.034,upperRail-.0145,'Central balcony flyscreen'],[upperRail+.0145,height-.050,'Upper balcony flyscreen']]) {
    const h = top-bottom, cy=(bottom+top)/2;
    const glass = box(screen,mat.glass,clear,h,.005,cx,cy,outerZ-.014);
    glass.receiveShadow = false;
    glass.name = label;
    for (const sx of [-1,1]) {
      box(screen,rubber,.009,h,.013,cx+sx*(clear-.009)/2,cy,outerZ+.011);
    }
    for (const sy of [-1,1]) {
      box(screen,rubber,clear-.018,.009,.013,cx,cy+sy*(h-.009)/2,outerZ+.011);
    }
    if (bottom < lowerRail) continue;
    const geometry = new THREE.PlaneGeometry(clear-.013,h-.013);
    const uv = geometry.attributes.uv;
    for (let i=0; i<uv.count; ++i) uv.setXY(i,uv.getX(i)*clear*22,uv.getY(i)*h*22);
    const mesh = new THREE.Mesh(geometry,wire);
    mesh.name = label+' mesh'; mesh.position.set(cx,cy,outerZ+.012);
    screen.add(mesh);
  }
}

function makeBalconyDoor(frontWall) {
  const w=.88, h=2.13, post=.042;
  const outside = WIDTH/2+.055, opening=w/2+post;
  const windowRight=opening+.724;
  const frame=finish(0x535955,.49,.34),rubber=finish(0x262b28,.76);
  const black=finish(0x272a28,.44,.36),pin=finish(0x686c66,.35,.48);
  for (const [lo,hi] of [[-outside,-opening],[windowRight,outside]]) {
    box(frontWall,mat.plaster,hi-lo,HEIGHT,.068,(lo+hi)/2,HEIGHT/2,FRONT+.034);
    box(frontWall,mat.stone,hi-lo,.065,.018,(lo+hi)/2,.0325,FRONT-.009);
  }
  const span = windowRight + opening, cx = (windowRight - opening)/2;
  box(frontWall,mat.plaster,span,HEIGHT-h-post,.068,cx,(HEIGHT+h+post)/2,FRONT+.034);
  box(frontWall,frame,span,post,.075,cx,h+post/2,FRONT+.031);
  for (const side of [-1,1]) {
    box(frontWall,frame,post,h,.071,side*(w+post)/2,h/2,FRONT+.028);
  }
  box(frontWall,frame,w,.021,.093,0,.0105,FRONT+.026);

  const leaf = new THREE.Group();
  leaf.name = 'Outward-open glass balcony door';
  leaf.position.set(-w/2+.003,.022,FRONT+.052);
  leaf.rotation.y = -Math.PI*.34;
  frontWall.add(leaf);
  const width=w-.011,height=h-.029,stile=.069;
  for (const x of [stile/2,width-stile/2]) {
    box(leaf,frame,stile,height,.039,x,height/2,0);
  }
  for (const [y,rail] of [[.047,.094],[height-.033,.066]]) {
    box(leaf,frame,width-2*stile,rail,.039,width/2,y,0);
  }
  const clearW=width-2*stile,clearH=height-.160,cy=.094+clearH/2;
  for (const x of [stile+.005,width-stile-.005]) {
    box(leaf,rubber,.010,clearH,.020,x,cy,0);
  }
  for (const y of [.099,height-.071]) {
    box(leaf,rubber,clearW-.020,.010,.020,width/2,y,0);
  }
  const pane=box(leaf,mat.glass,clearW-.016,clearH-.016,.006,width/2,cy,0);
  pane.name = 'Full-height balcony door glass';
  pane.receiveShadow=false;

  for (const y of [.20,1.04,1.90]) {
    const axis = -.004;
    for (const [dy,length] of [[-.026,.045],[.021,.041]]) {
      cylinder(leaf,black,.009,length,axis,y+dy,.023);
    }
    for (const dy of [-.049,.045]) cylinder(leaf,pin,.0095,.004,axis,y+dy,.023);
    box(leaf,frame,.033,.045,.006,.013,y+.020,.020);
  }
  const latchX=width-.037;
  for (const side of [-1,1]) {
    box(leaf,black,.030,.119,.011,latchX,.841,side*.025);
    for (const y of [.796,.888]) {
      const screw=cylinder(leaf,pin,.0033,.002,latchX,y,side*.032);
      screw.rotation.x=Math.PI/2;
    }
    const axis = cylinder(leaf,black,.015,.034,latchX,.855,side*.045);
    axis.rotation.x = Math.PI/2;
    const points=[[latchX,.855,.046],[latchX-.003,.855,.061],[latchX-.019,.857,.070],
      [latchX-.077,.864,.068],[latchX-.097,.863,.060]];
    const curve=new THREE.CatmullRomCurve3(points.map(([x,y,z])=>new THREE.Vector3(x,y,z*side)));
    const handle=new THREE.Mesh(new THREE.TubeGeometry(curve,18,.0085,9),black);
    handle.name = side===1?'Exterior black balcony lever':'Interior black balcony lever';
    leaf.add(handle);
  }
  makeFixedBalconyWindow(frontWall,opening,windowRight,h,frame,rubber);
  makeWindowCurtain(frontWall,h,windowRight);
  makeAirConditioner(frontWall);
}

function makeFan(ceiling) {
  const motor = new THREE.Group();
  motor.position.set(0.045, HEIGHT, CENTER + 0.15);
  ceiling.add(motor);
  cylinder(motor, mat.enamel, 0.083, 0.051, 0, -0.026, 0);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.071, 0.045, 0.18, 24), mat.enamel);
  neck.position.y = -0.139;
  motor.add(neck);
  cylinder(motor, mat.enamel, 0.051, 0.09, 0, -0.245, 0);
  const wire = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.057, -0.083, 0),
    new THREE.Vector3(-0.105, -0.135, 0.014),
    new THREE.Vector3(-0.088, -0.222, 0.03),
    new THREE.Vector3(-0.046, -0.215, 0.024),
  ]);
  motor.add(new THREE.Mesh(new THREE.TubeGeometry(wire, 14, 0.003, 5, false), mat.ivory));

  const head = new THREE.Group();
  head.position.set(0, -0.315, 0.006);
  head.rotation.z = -0.11;
  motor.add(head);
  cylinder(head, mat.enamel, 0.045, 0.09, 0, 0.008, 0);
  const blade = new THREE.Shape();
  blade.moveTo(0.022, -0.011);
  blade.quadraticCurveTo(0.115, -0.034, 0.195, -0.013);
  blade.quadraticCurveTo(0.222, 0.025, 0.179, 0.065);
  blade.quadraticCurveTo(0.113, 0.078, 0.038, 0.018);
  blade.closePath();
  const bladeGeo = new THREE.ShapeGeometry(blade, 8);
  bladeGeo.rotateX(-Math.PI / 2);
  mat.blade.side = THREE.DoubleSide;
  const rotor = new THREE.InstancedMesh(bladeGeo, mat.blade, 3);
  const transform = new THREE.Object3D();
  for (let i = 0; i < 3; i++) {
    transform.rotation.set(0, (i * Math.PI * 2) / 3, 0.045);
    transform.updateMatrix();
    rotor.setMatrixAt(i, transform.matrix);
  }
  head.add(rotor);

  // The protective cage is drawn in one batch, including its upper and lower wire faces.
  const segments = [];
  const point = (r, y, a) => [r * Math.cos(a), y, r * Math.sin(a)];
  const span = (a, b) => segments.push(...a, ...b);
  function ring(radius, height) {
    for (let i = 0; i < 72; i++) {
      span(point(radius, height, 2 * Math.PI * i / 72), point(radius, height, 2 * Math.PI * (i + 1) / 72));
    }
  }
  for (const sign of [-1, 1]) {
    ring(0.231, sign * 0.017);
    ring(0.208, sign * 0.032);
    ring(0.132, sign * 0.047);
    for (let i = 0; i < 36; i++) {
      const angle = i * 2 * Math.PI / 36;
      const outer = point(0.231, sign * 0.017, angle);
      const corner = point(0.208, sign * 0.032, angle);
      span(outer, corner);
      span(corner, point(0.041, sign * 0.058, angle + 0.07));
      if (sign === 1) span(outer, point(0.231, -0.017, angle));
    }
  }
  const cage = new THREE.BufferGeometry();
  cage.setAttribute('position', new THREE.Float32BufferAttribute(segments, 3));
  head.add(new THREE.LineSegments(cage, new THREE.LineBasicMaterial({ color: 0xa5a697 })));
  cylinder(head, mat.enamel, 0.044, 0.014, 0, -0.059, 0);
}

export function makeRoom() {
  const group = new THREE.Group();
  const leftWall = new THREE.Group();
  const rightWall = new THREE.Group();
  const backWall = new THREE.Group();
  const frontWall = new THREE.Group();
  const ceiling = new THREE.Group();
  group.add(leftWall, rightWall, backWall, frontWall, ceiling);
  group.name = 'Room shell';
  leftWall.name = 'Left wall';
  rightWall.name = 'Right wall';
  backWall.name = 'Door wall';
  frontWall.name = 'Balcony door wall and air conditioner';
  ceiling.name = 'Ceiling and fixtures';
  makeFloor(group);
  for (const [wall, side] of [[leftWall, -1], [rightWall, 1]]) {
    box(wall, mat.plaster, 0.055, HEIGHT, DEPTH, side * (WIDTH / 2 + 0.0275), HEIGHT / 2, CENTER);
    box(wall, mat.stone, 0.018, 0.065, DEPTH, side * (WIDTH / 2 - 0.009), 0.0325, CENTER);
  }
  makeDoor(backWall);
  wallPlate(leftWall,-WIDTH/2+.006,.94,-1.92,Math.PI/2,true);
  wallPlate(rightWall,WIDTH/2-.006,.95,-1.88,-Math.PI/2,true);
  makeBalconyDoor(frontWall);
  box(ceiling, mat.ceiling, WIDTH + 0.11, 0.065, DEPTH, 0, HEIGHT + 0.0325, CENTER);
  box(ceiling, mat.conduit, 0.016, 0.015, DEPTH, -0.27, HEIGHT - 0.008, CENTER);
  for (const z of [CENTER - 1.09, CENTER + 1.10]) {
    box(ceiling, mat.ivory, 0.081, 0.036, 0.91, 0.02, HEIGHT - 0.018, z);
    const light = cylinder(ceiling, mat.diffuser, 0.018, 0.865, 0.02, HEIGHT - 0.045, z);
    light.rotation.x = Math.PI / 2;
  }
  makeFan(ceiling);
  return { group, leftWall, rightWall, backWall, frontWall, ceiling };
}
