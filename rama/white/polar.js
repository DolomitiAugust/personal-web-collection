import * as T from '../vendor/three.module.min.js';

import {split as cut} from './body.js?v=7';

const tau = 2 * Math.PI, sector = tau / 192;
const levels = [5 / tau, 1.86, 3, 3.5, 4];
const setback = .003, deck = .010;

function group(parent, name) {
  const node = new T.Group();
  node.name = name;
  parent.add(node);
  return node;
}

function solid(points, triangles) {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  geometry.setIndex(triangles);
  geometry.computeVertexNormals();
  return geometry;
}

// Consecutive convex sections, ordered looking back along the sweep.
// Closed ends let each flight and each half of a terrace be edited alone.
function sweep(sections) {
  const n = sections[0].length, last = (sections.length - 1) * n;
  const faces = [];
  for (let i = 0; i < last; i++) {
    const j = i % n === n - 1 ? i + 1 - n : i + 1;
    faces.push(i, j, j+n, i, j+n, i+n);
  }
  for (let j = 1; j < n - 1; j++) {
    faces.push(0, j+1, j, last, last+j, last+j+1);
  }
  return solid(sections.flat(2), faces);
}

function landing(x, r, start) {
  const lip = x + setback + deck;
  const profile = [[x+setback,r], [lip,r], [lip,r+.002],
    [x-.002,r+.024], [x-.002,r+.001]];
  return sweep(Array.from({length:97}, (_, i) => {
    const a = start + i * sector;
    return profile.map(([s, y]) => [s, y*Math.cos(a), y*Math.sin(a)]);
  }));
}

function flight(pole, depth, R, k) {
  const last = k === levels.length;
  const lo = Math.asin((levels[k-1] ?? .064) / R);
  const hi = Math.asin((levels[k] ?? R) / R);
  const half = k ? .003 : .00075, heel = k ? .007 : .00175;
  // Follow the same 32 chords as the bowl, inserting the exact landings.
  const knots = [lo];
  for (let j = 1; j < 32; j++) {
    const u = j * Math.PI / 64;
    if (u > lo && u < hi) knots.push(u);
  }
  knots.push(hi);
  return sweep(knots.map(u => {
    const t = (u-lo) / (hi-lo);
    const x = -pole + depth * (1-Math.cos(u)), r = R*Math.sin(u);
    const run = x + (k ? setback+deck : .0032)*(1-t) + (last ? 0 : setback*t);
    const rise = last ? .0038*Math.min(1, 8*t, (Math.PI/2-u)/.035) : 0;
    // The stair centre is on a sector edge. At either side the actual
    // deck is slightly closer to the axis than the nominal ring radius.
    const y = r - rise - half*Math.tan(sector/2);
    const nx = R*Math.cos(u), nr = depth*Math.sin(u);
    const embed = .001/Math.hypot(nx, nr);
    const bx = x - embed*nx, by = r + embed*nr;
    return [[run,y,half], [run,y,-half], [bx,by,-heel], [bx,by,heel]];
  }));
}

// Turn the silhouette about local -X. The shoulder and flared foot are
// part of the same closed solid, with single vertices at the base and tip.
function horn(height, radius, n) {
  const profile = [[0,1.68], [.041,1.5], [.041,1.13], [.076,1],
    [.14,.77], [.17,.74], [.266,.5], [.28,.51], [.43,.347], [.77,.135], [.96,.046]];
  const points = [0,0,0], faces = [];
  const tip = 1 + n * profile.length;
  for (const [h, r] of profile) {
    const start = points.length / 3;
    for (let i = 0; i < n; i++) {
      const a = tau * i / n;
      points.push(-height*h, radius*r*Math.cos(a), radius*r*Math.sin(a));
      const b = start+i, c = start+(i+1)%n;
      if (start === 1) faces.push(0,b,c);
      else faces.push(b-n,b,c, b-n,c,c-n);
      if (start+n === tip) faces.push(b,tip,c);
    }
  }
  points.push(-height,0,0);
  return solid(points, faces);
}

export function polar(data, base, lid) {
  const {projection, sea, stairs} = data;
  const pole = projection.hullLength / 2 - .5;
  const depth = pole - projection.length / 2;
  const R = projection.referenceRadius;
  const north = [group(base,'North terraces - base'), group(lid,'North terraces - lid')];
  const south = [group(base,'South horns - base'), group(lid,'South horns - lid')];
  const half = a => a >= cut && a < cut + Math.PI ? 0 : 1;
  const white = new T.MeshStandardMaterial({color:0xe4e2dc, roughness:.88});
  const planar = white.clone();
  planar.flatShading = true;
  function add(parent, name, geometry, material = planar) {
    const mesh = new T.Mesh(geometry, material);
    mesh.name = name;
    parent.add(mesh);
    return mesh;
  }

  levels.forEach((r, i) => {
    const x = -pole + depth * (1-Math.cos(Math.asin(r/R)));
    add(north[0], 'Landing ' + (i+1) + ' - base', landing(x,r,cut));
    add(north[1], 'Landing ' + (i+1) + ' - lid', landing(x,r,cut+Math.PI));
  });
  stairs.angles.forEach((deg, i) => {
    const a = deg * tau / 360, name = stairs.ends[i][1];
    const stair = group(north[half(a)], name + ' stairway');
    stair.rotation.x = a;
    for (let k = 0; k <= levels.length; k++) {
      add(stair, name + (k ? ' flight ' + k : ' ladder'), flight(pole,depth,R,k));
    }
  });

  add(south[0], 'Great horn', horn(5,.53,64), white).position.x = pole;
  const r = 3.34, radius = R + sea.northCliff - sea.southCliff;
  const u = Math.asin(r / radius);
  const x = pole - depth * (1-Math.cos(u));
  const tilt = Math.atan2(depth*Math.sin(u), radius*Math.cos(u));
  for (let i = 0; i < 6; i++) {
    const a = (i+.5) * tau / 6;
    const satellite = add(south[half(a)], 'Satellite horn ' + (i+1), horn(2.35,.28,32), white);
    satellite.position.set(x,r*Math.cos(a),r*Math.sin(a));
    satellite.rotation.set(a,0,tilt);
  }
}
