import plan from '../model/plan.json';

// The shell is in millimetres. Movable furniture in the scene uses drawing
// pixels, with the drawing origin offset from the CAD origin.
const mm = 1000 / 48.775;
const X = x => (x - 24) * mm, Z = z => (z - 23.5) * mm;
const wallClearance = 145, furnitureClearance = 85;

function barriers() {
  const edges = [];
  function segment(x, z, u, v, radius, furniture) {
    const dx = u - x, dz = v - z, length2 = dx*dx + dz*dz;
    if (!length2) return;
    edges.push({ x, z, dx, dz, length2, radius, furniture,
      left: Math.min(x,u) - radius, right: Math.max(x,u) + radius,
      back: Math.min(z,v) - radius, front: Math.max(z,v) + radius });
  }
  function polygon(points, radius = wallClearance, furniture) {
    points.forEach(([x,z], i) => segment(x, z, ...points[(i+1)%points.length], radius, furniture));
  }
  function box(x, z, u, v) {
    polygon([[x,z],[u,z],[u,v],[x,v]]);
  }
  const { walls, doors, footprint } = plan;
  polygon(footprint);
  for (const layer of ['exterior','interior','columns','core','tv']) {
    for (const rect of walls[layer]) box(...rect);
  }
  for (const {points} of [...walls.polygons, ...walls.windowPolygons]) polygon(points);

  // Match the stationary door leaves in architecture.mjs, including the
  // overlapping panels on the right half of the kitchen doorway.
  for (const door of doors) {
    const [x,z,u,v] = door.span, [l,t,r,b] = door.swingExtents;
    const along = door.axis === 'x', width = door.opening;
    if (door.kind === 'sliding') {
      const start = (x + u) / 2 - .0255 * width;
      segment(start,z,u,v,wallClearance + 45);
      continue;
    }
    const side = along ? (b-z > z-t ? 1 : -1) : (r-x > x-l ? 1 : -1);
    const angle = (door.kind === 'double' ? 66 : width < 800 ? 72 : 77) * Math.PI/180;
    door.hinges.forEach(([hx,hz], i) => {
      const length = door.swingRadii[i] - 14;
      const dir = (along ? hx < (x+u)/2 : hz < (z+v)/2) ? 1 : -1;
      const a = length * dir * Math.cos(angle), d = length * side * Math.sin(angle);
      segment(hx,hz,hx+(along?a:d),hz+(along?d:a),wallClearance+21);
    });
  }

  // Keep the floor footprints separate from the shell. A few detail shots
  // start over seating, so it must be possible to step out of that seat.
  function item(x,z,w,d,a = 0) {
    const cx = X(x), cz = Z(z), hw = w*mm/2, hd = d*mm/2;
    const c = Math.cos(a), s = Math.sin(a);
    const corners = [[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]];
    const inside = (x,z) => Math.abs((x-cx)*c+(z-cz)*s) < hw &&
      Math.abs((z-cz)*c-(x-cx)*s) < hd;
    polygon(corners.map(([u,v]) => [cx+u*c-v*s,cz+u*s+v*c]), furnitureClearance, inside);
  }
  const furniture = [
    // Kitchen, service bay, dining table, pulled-in chairs and sideboards.
    [504,560,28,68], [503,599,25,14], [551,626,89,28,Math.atan2(38,70)], [606,533,31,42],
    [596,578,17,40], [463,562,30,54], [548,321,116,32], [813.5,305.4,127,17],
    [544,420,37,68], [544,372.5,21,21], [544,467.5,21,21],
    [509.5,402.2,21,21], [509.5,437.8,21,21], [578.5,402.2,21,21], [578.5,437.8,21,21],
    // Family room, music room, library and tea corner.
    [297.85,348.6,49,95.2], [313.75,421.7,80.5,50.5], [359,347,36,57],
    [464.35,396,21,107], [639.5,523,23,164], [771,466,33,35,1.21],
    [773,544,35,36,1.946], [764.4,505,21,21], [780,630.5,35.5,77.5],
    [737,608,22,22], [737,644,22,22], [815.5,630.5,22,22],
    [863,641.5,26,65], [642,641.5,27,63],
    // Beds, tall wardrobes, desks and bay-window reading chair.
    [206.9,365,99,73], [231.1,293,60.5,26], [210.6,434.2,25,26,.18],
    [121.2,151.2,74,100], [242.2,94,27,114], [60,199,43,16.5],
    [316.9,116.9,99,74], [321.5,190.5,114.5,26], [460,69.5,23,62],
    [1036.5,124.5,99,87], [1016,226,144,25], [899,74,23,62],
    [1036.5,521.1,99,87], [899.7,534.3,24.2,102.5], [899.7,643.2,24.2,61],
    [1005,638.5,28,28,-.6],
    // Side tables and desk chairs.
    [245.9,318.75,20,20], [235.7,411.25,20,20], [243.2,440.2,19,19],
    [167.95,190.7,20,20], [62.5,177.5,20,20], [277.9,70.15,20,20],
    [277.9,163.65,20,20], [436.5,77.5,20,20], [927,81,20,20],
    [1075.5,71,20,20], [1075.5,178,20,20], [1075.5,467.85,20,20],
    [1075.5,574.35,20,20], [1031,614.6,19,19],
    // Vanities, toilets and the fixed shower screens.
    [991,340,64,22], [73,224,69,23], [533,174,18,25], [600,197,17,23],
    [975,309,41,22], [57,337,30,18], [522,117,30,18], [590,117,30,18],
    [1026,299,18,30], [1067,392,30,18], [72,370.5,1.5,33],
    [503.5,81,41,1.5], [575.5,79,33,1.5], [1040.5,285.5,1.5,45], [1041,350.5,1.5,27]
  ];
  for (const data of furniture) item(...data);
  return edges;
}

export function createNavigation() {
  const edges = barriers();
  return function move(position, dx, dz) {
    const length = Math.hypot(dx,dz)*1000;
    if (!Number.isFinite(length) || !length) return;
    // Substeps are shorter than the smallest clearance, even after a frame
    // stall. Clip only the inward motion so oblique approaches slide along
    // walls, including the diagonal facade and opened door leaves.
    const steps = Math.ceil(length/40), step = length/steps;
    let x = position.x*1000, z = position.z*1000;
    for (let i = 0; i < steps; i++) {
      let vx = dx*1000/steps, vz = dz*1000/steps;
      for (let pass = 0; pass < 6; pass++) {
        let changed = false;
        for (const e of edges) {
          if (x < e.left-step || x > e.right+step || z < e.back-step || z > e.front+step) continue;
          if (e.furniture?.(x,z)) continue;
          const a = x-e.x, b = z-e.z;
          const t = Math.max(0, Math.min(1, (a*e.dx+b*e.dz)/e.length2));
          const nx = a - e.dx*t, nz = b - e.dz*t, d = Math.hypot(nx,nz);
          if (d > e.radius + step || d < 1e-8) continue;
          // Allow a preset closer than the normal clearance to back out.
          const limit = Math.min(0, e.radius - d);
          const push = limit - (vx*nx + vz*nz)/d;
          if (push <= 1e-7) continue;
          vx += push * nx/d;
          vz += push * nz/d;
          changed = true;
        }
        if (!changed) break;
        if (pass === 5) vx = vz = 0;
      }
      x += vx; z += vz;
      if (!vx && !vz) break;
    }
    position.x = x/1000;
    position.z = z/1000;
  };
}
