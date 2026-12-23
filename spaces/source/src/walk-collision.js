// Collision positions are in CAD millimetres. The camera and its requested
// displacement are in metres. Furniture is specified in drawing pixels.
const mm = 1000 / 48.775;
const X = x => (x - 24) * mm, Z = z => (z - 23.5) * mm;
const wallClearance = 145, furnitureClearance = 85;

function segment(x, z, u, v, radius, furniture) {
  const dx = u-x, dz = v-z;
  return {x, z, dx, dz, length2:dx*dx+dz*dz, radius, furniture,
    left:Math.min(x,u)-radius, right:Math.max(x,u)+radius,
    back:Math.min(z,v)-radius, front:Math.max(z,v)+radius};
}

export function floorBarriers(plan, furniture, contour) {
  const edges = [];
  function polygon(points, inside) {
    const radius = inside ? furnitureClearance : wallClearance;
    points.forEach(([x,z], i) => {
      const edge = segment(x,z,...points[(i+1)%points.length],radius,inside);
      if (edge.length2) edges.push(edge);
    });
  }
  const {walls, footprint} = plan;
  polygon(footprint);
  for (const layer of ['exterior','interior','columns','core','tv']) {
    for (const [x,z,u,v] of walls[layer]) polygon([[x,z],[u,z],[u,v],[x,v]]);
  }
  for (const {points} of [...walls.polygons, ...walls.windowPolygons]) polygon(points);
  contour?.({polygon, X, Z, mm});
  for (const [x,z,w,d,a=0] of furniture) {
    const cx = X(x), cz = Z(z), hw = w*mm/2, hd = d*mm/2;
    const c = Math.cos(a), s = Math.sin(a);
    const corners = [[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]];
    const inside = (x,z) => Math.abs((x-cx)*c+(z-cz)*s) < hw &&
      Math.abs((z-cz)*c-(x-cx)*s) < hd;
    polygon(corners.map(([u,v]) => [cx+u*c-v*s,cz+u*s+v*c]), inside);
  }
  return edges;
}

// Project the requested step onto the intersection of contact half-planes.
// If a new edge excludes the closest feasible velocity, the new optimum lies
// on its tangent. Intersect that line with every previous contact. This avoids
// order-dependent retries and dropping an entire frame in an angled corner.
function slide(contacts, count, dx, dz, step) {
  let vx = dx, vz = dz;
  for (let i=0; i<count; i++) {
    const {nx,nz,limit} = contacts[i];
    if (vx*nx + vz*nz >= limit - 1e-9) continue;
    // A point on this line is limit * normal + t * (-nz, nx).
    let low = -Infinity, high = Infinity;
    for (let j=0; j<i; j++) {
      const p = contacts[j];
      const slope = nx*p.nz - nz*p.nx;
      if (Math.abs(slope) < 1e-12) continue;
      const bound = (p.limit - limit*(nx*p.nx + nz*p.nz)) / slope;
      if (slope > 0) low = Math.max(low,bound);
      else high = Math.min(high,bound);
    }
    const t = Math.max(low,Math.min(high,nx*dz - nz*dx));
    vx = limit*nx - t*nz;
    vz = limit*nz + t*nx;
  }
  step.x = vx;
  step.z = vz;
}

function mover(edges, doors) {
  const nearby = [], contacts = [], step = {};
  function collect(list, x, z, reach) {
    for (const e of list) {
      if (!e.length2 || x < e.left-reach || x > e.right+reach ||
          z < e.back-reach || z > e.front+reach) continue;
      nearby.push(e);
    }
  }
  return function move(position, dx, dz) {
    const length = Math.hypot(dx,dz)*1000;
    if (!Number.isFinite(length) || !length) return;
    let x = position.x*1000, z = position.z*1000;
    // A projected step never lengthens the request. Filter the full plan once,
    // then follow only reachable edges with fine steps around rounded ends.
    nearby.length = 0;
    collect(edges,x,z,length);
    collect(doors,x,z,length);
    const n = nearby.length ? Math.ceil(length/2) : 1;
    const sx = dx*1000/n, sz = dz*1000/n, stride = length/n;
    for (let i=0; i<n; i++) {
      let count = 0;
      for (const e of nearby) {
        const a = x-e.x, b = z-e.z;
        const t = Math.max(0,Math.min(1,(a*e.dx+b*e.dz)/e.length2));
        const nx = a-e.dx*t, nz = b-e.dz*t;
        const d2 = nx*nx+nz*nz;
        if (d2 > (e.radius+stride)**2 || d2 < 1e-16) continue;
        // Close-up presets may start over a seat. Let them step out, then
        // restore the boundary. Never snap a camera out of a clearance zone.
        if (e.furniture?.(x,z)) continue;
        const d = Math.sqrt(d2);
        const contact = contacts[count] ??= {};
        contact.nx = nx/d;
        contact.nz = nz/d;
        contact.limit = Math.min(0,e.radius-d);
        count++;
      }
      slide(contacts,count,sx,sz,step);
      x += step.x; z += step.z;
      if (Math.abs(step.x)+Math.abs(step.z) < 1e-9) break;
    }
    position.x = x/1000;
    position.z = z/1000;
  };
}

// Keep each viewer's door leaves independent. Navigation may be created
// before makeDoors registers the current panels or while the model reloads.
export function navigation(barriers) {
  const doors = [];
  function doorEdge(radius=wallClearance+21) {
    const edge = {};
    doors.push(edge);
    return (x,z,u,v) => Object.assign(edge,segment(x,z,u,v,radius));
  }
  return {
    doorEdge, furnitureEdge:()=>doorEdge(furnitureClearance),
    resetDoorEdges() { doors.length = 0 },
    createNavigation(layout) { return mover(barriers(layout),doors) }
  };
}
