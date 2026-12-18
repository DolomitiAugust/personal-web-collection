// Millimetres in the original plan frame. Keep sloping walls and bay
// returns as drawn; their bounding boxes would shorten the measured span.
function polygon(shape) {
  if (shape.points) return shape.points;
  const [x,z,u,v] = shape;
  return [[x,z],[u,z],[u,v],[x,v]];
}

function edges(points) {
  return points.map(([x,z],i) => [x,z,...points[(i+1)%points.length]]);
}

// Half-open intervals count a shared vertex exactly once. Compare against
// each solid separately because wall ends and columns can overlap.
function cuts(loop, y, vertical) {
  const hits = [];
  for (const [x,z,u,v] of loop) {
    const [a,b,c,d] = vertical ? [z,x,v,u] : [x,z,u,v];
    if ((b>y)!==(d>y)) hits.push(a + (y-b)*(c-a)/(d-b));
  }
  return hits;
}
const inside = (xs,x) => xs.filter(u=>u>x).length%2===1;

export function planSpans(plan) {
  const outer = edges(plan.footprint);
  const walls = Object.values(plan.walls).flat().map(shape=>edges(polygon(shape)));
  // End a section at a threshold even if its leaf is swung open.
  const doors = plan.doors.map(d=>d.span);
  return (x,z) => {
    const xs = cuts(outer,z,false), zs = cuts(outer,x,true);
    if (!inside(xs,x)) return null;
    for (const wall of walls) {
      const hits = cuts(wall,z,false);
      if (inside(hits,x)) return null;
      xs.push(...hits);
      zs.push(...cuts(wall,x,true));
    }
    xs.push(...cuts(doors,z,false));
    zs.push(...cuts(doors,x,true));
    const left=Math.max(...xs.filter(a=>a<=x)), right=Math.min(...xs.filter(a=>a>=x));
    const top=Math.max(...zs.filter(a=>a<=z)), bottom=Math.min(...zs.filter(a=>a>=z));
    if (Math.min(x-left,right-x,z-top,bottom-z)<.01) return null;
    return [[left,z,right,z],[x,top,x,bottom]];
  };
}

export const spanLength = ([x,z,u,v]) => Math.hypot(u-x,v-z);
