import plan from '../model/plan.json' with {type:'json'};

// The shell is in millimetres. Movable furniture in the scene uses drawing
// pixels, with the drawing origin offset from the CAD origin.
const mm = 1000 / 48.775;
const X = x => (x - 24) * mm, Z = z => (z - 23.5) * mm;
const wallClearance = 145, furnitureClearance = 85;

// Each leaf carries a collision segment, updated in place with its mesh.
// Keep the references stable even when navigation is initialized before the model.
const doorEdges = [];
export function resetDoorEdges() { doorEdges.length = 0 }
export function doorEdge() {
  const edge = {radius: wallClearance + 21};
  doorEdges.push(edge);
  return (x,z,u,v) => {
    const {radius} = edge, dx = u-x, dz = v-z;
    Object.assign(edge, {x,z,dx,dz,length2:dx*dx+dz*dz,
      left:Math.min(x,u)-radius, right:Math.max(x,u)+radius,
      back:Math.min(z,v)-radius, front:Math.max(z,v)+radius});
  };
}

export function barriers(layout) {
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
  const { walls, footprint } = plan;
  polygon(footprint);
  for (const layer of ['exterior','interior','columns','core','tv']) {
    for (const rect of walls[layer]) box(...rect);
  }
  for (const {points} of [...walls.polygons, ...walls.windowPolygons]) polygon(points);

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
  const furniture = layout.blocks;
  for (const data of furniture) item(...data);
  return edges;
}

export function createNavigation(layout) {
  const edges = barriers(layout), count = edges.length;
  return function move(position, dx, dz) {
    const length = Math.hypot(dx,dz)*1000;
    if (!Number.isFinite(length) || !length) return;
    // Substeps are shorter than the smallest clearance, even after a frame
    // stall. Clip only the inward motion so oblique approaches slide along
    // walls, including the diagonal facade and opened door leaves.
    edges.length = count;
    edges.push(...doorEdges);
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
