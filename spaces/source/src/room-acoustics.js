// Positions are in world metres. Only the floor plan uses millimetres.
export function soundPaths(plan, doors, blocked) {
  // Share wall intersections with daylight. Add the changing transmission
  // through doorways, which the static light field deliberately leaves open.
  const edges = plan.doors.map(({span},i)=>{
    const [x,z,u,v]=span.map(n=>n/1000);
    return {x,z,dx:u-x,dz:v-z,door:doors[i]};
  });

  return function transmission(from,to,source) {
    let level = blocked(from.x,from.z,to.x,to.z) ? .27 : 1;
    const dx = to.x-from.x, dz = to.z-from.z;
    for (const edge of edges) {
      if (source && edge.door===source) continue;
      const den = dx*edge.dz - dz*edge.dx;
      if (!den) continue;
      const x = edge.x-from.x, z = edge.z-from.z;
      const t = (x*edge.dz-z*edge.dx)/den;
      if (t<=0 || t>=1) continue;
      const s = (x*dz-z*dx)/den;
      if (s<0 || s>1) continue;
      level *= .4+.6*edge.door.aperture;
      if (level<.08) return .08;
    }
    return level;
  };
}

export function bearing(eye,point) {
  const dx = point.x-eye.position.x, dz = point.z-eye.position.z;
  const yaw = eye.rotation.y;
  return (dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(.6,Math.hypot(dx,dz));
}

// Blend all the audible openings instead of snapping between the two nearest
// sashes. Glazing passes low frequencies even when completely closed.
export function outside(eye,windows,transmission) {
  let total=0, pan=0, clear=0;
  for (const item of windows) {
    const {point,aperture} = item;
    const d = Math.hypot(point.x-eye.position.x,point.z-eye.position.z);
    const through = transmission(eye.position,point);
    const audible = through*(.19+.81*aperture)/(1+.17*d*d);
    const weight = audible*audible;
    total+=weight;
    pan+=bearing(eye,point)*weight;
    clear+=aperture*through*weight;
  }
  return {level:Math.min(1,Math.sqrt(total)), pan:total ? .8*pan/total : 0,
    cutoff:700+(total?4900*clear/total:0)};
}

// Integrate distance after collision resolution. Never generate a step for
// a camera preset, a turn in place, or a frame blocked against a wall.
export function stride() {
  let x,z,at,travel,last,side=1;
  function reset(p) {x=p.x;z=p.z;at=last=-Infinity;travel=0}
  function sample(p,now,moved) {
    const distance=Math.hypot(p.x-x,p.z-z);
    x=p.x;z=p.z;
    if (!moved || !distance || distance>.38) return;
    const starting=now-at>320;
    const speed=distance/Math.max(.008,Math.min(.15,(now-at)/1000));
    at=now;
    if (starting) travel=0;
    travel+=distance;
    const strideLength=last<now-840 ? .16 : .48+.09*Math.min(2.3,speed);
    if (travel<strideLength || now-last<215) return;
    travel-=strideLength;
    last=now;
    side=-side;
    return {side,speed};
  }
  return {reset,sample};
}

// Observe the actual animation, including a door forced back mid-swing.
// A whole-house action may move 20 sashes together. Voice only the closest.
export function openingSounds(doors,windows) {
  const tracks=[...doors,...windows].map((item,i)=>({
    item,kind:i>=doors.length?'window':item.sliding?'slider':'door'
  }));
  function reset() {
    for (const t of tracks) {t.last=t.item.aperture;t.direction=0}
  }
  reset();
  function update(position,emit) {
    let nearest=Infinity, sash;
    for (const t of tracks) {
      const {item,kind,last}=t, a=item.aperture;
      if (last===a) continue;
      const direction=Math.sign(a-last);
      const end=a===0||a===1;
      const start=direction!==t.direction;
      t.last=a;t.direction=end?0:direction;
      if (!end&&!start) continue;
      const phase=end?(a?'open':'closed'):(direction>0?'opening':'closing');
      if (kind==='window') {
        const d=Math.hypot(item.point.x-position.x,item.point.z-position.z);
        if (d<nearest) {nearest=d;sash={item,phase}}
      } else emit(item,kind,phase);
    }
    if (sash) emit(sash.item,'window',sash.phase);
  }
  return {reset,update};
}
