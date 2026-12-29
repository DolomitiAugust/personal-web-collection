import {limits} from './clearance.js?v=10';
import {eye,radius} from './collision.js?v=10';

// Kilometres. Facing +X, physical right is decreasing angle. The body
// frame rotates with the local surface, including while flying.
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
const {cos,sin,PI}=Math, tau=2*PI;
const wrap=a=>a-tau*Math.floor((a+PI)/tau);
const stepHeight=.00023, wallSkin=.000003, floorSkin=.0000001;
const minR=.008;

export function traveller(data,clearance) {
  const R=data.projection.referenceRadius;
  const island=data.island.x/R, deck=island+.006;
  const trench=PI+data.lights.relativeToStairsX/R, landing=data.landing.x/R;
  const city=id=>data.cities.find(c=>c.id===id);
  const town=(id,u,v,yaw,pitch,lift=0)=>{
    const c=city(id);
    return [c.z-20+v,(c.x+u)/R,yaw,pitch,lift];
  };
  const cast=clearance.cast;
  // x, angle, heading, pitch, altitude over ground or explicit orbital radius
  const locations={
    eye:[-23.96,trench,0,-.105,0,.135],
    lamps:[-24.4511,PI-.027,.20,-.104],
    icefield:[-3.94,island-7.90/R,-1.045,-.316,1.09],
    alpha:[-24.999,PI,0,.065],
    gallery:[-24.963,PI,0,.04],
    threshold:[-24.4607,PI,0,.058],
    shore:[-4.987,deck,-.035,.12],
    plain:[-17.45,PI+.14,.18,-.22,1.18],
    valley:[-16.484,trench+.05085/R,.25,-.16],
    floor:[-16.452,trench,0,.10],
    blue:[-4.96,landing-.121/R,-2.10,.16],
    steps:[-4.9992,landing+.00014,PI/2,-.59],
    raft:[-4.9992,landing-.08032/R,0,-.263],
    sea:[-2.7,island-.93,-1.42,.26,.008],
    cliffs:[4.96,island+.19,1.36,.23],
    plateau:[5.004,island-.32,PI-.16,-.23],
    quay:[-1.491,island,0,-.06],
    pier:[-1.5005,island+.003/R,-PI/2,.22],
    southquay:[1.495,island,0,.065],
    'new-york':[-.892,island+.041/R,-PI/2+.05,.157],
    plaza:[1.27,island+.82/R,-2.01,.19],
    paris:town('paris',0,-.0275,.02,.13),
    london:town('london',0,-.512,.01,.174),
    rome:town('rome',0,-.29,.185,.32),
    beijing:town('beijing',0,-.897,.024,.325),
    moscow:town('moscow',0,-.739,0,.21),
    tokyo:town('tokyo',0,-.592,.066,.269),
    'new-york-air':[-2.4,island+.165,.50,-.568,2.02],
    'paris-air':town('paris',.43,-.719,.51,-.717,.58),
    'london-air':town('london',.86,-1.16,.57,-.657,.982),
    'rome-air':town('rome',-.51,-1.16,-.375,-.871,1.38),
    'beijing-air':town('beijing',-.92,-1.31,-.475,-.793,1.29),
    'moscow-air':town('moscow',.81,-1.25,.57,-.687,1.05),
    'tokyo-air':town('tokyo',.88,-1.30,.624,-.566,.8),
    north:[-17.7,PI,PI,.51,4.15],
    stairs:[-24.4667,PI,PI,1.27],
    descent:[-23.13,PI,0,-.42,.012],
    south:[16.4,island,0,.605,2.65],
    horn:[23.2,PI+.8,PI+.2,.11,0,.72],
    discharge:[15.55,PI+.27,0,.28,0,2.75]
  };
  let x,a,r,yaw,pitch,walking,grounded,fallSpeed;
  function vertical(d,minUp=-1) {
    d=Math.min(d,r-minR);
    if(!d)return false;
    const contact=cast(x,a,r,0,0,d);
    if(contact.time===1){r-=d;return false;}
    if(contact.up<minUp)return null;
    r-=Math.sign(d)*Math.max(0,Math.abs(d)*contact.time-floorSkin);
    return true;
  }
  function go(id) {
    const [X,A,Y,P,lift=0,orbit]=locations[id]||locations.shore;
    x=X;a=wrap(A);yaw=Y;pitch=P;
    walking=grounded=!lift&&!orbit;fallSpeed=0;
    if(orbit){r=orbit;return;}
    // Settle the entire footprint, even when the centre falls in a seam.
    // A radial query here would find the roof, before it finds the floor.
    const inPassage=['alpha','gallery','threshold','lamps'].includes(id);
    const floor=inPassage ? .0607 : id==='stairs' ? 5/tau : clearance(x,a);
    r=floor-eye-(lift||.004);
    if(!lift)vertical(-.008);
  }
  function look(dx,dy) {
    yaw=wrap(yaw+dx);pitch=clamp(pitch+dy,-1.546,1.546);
  }
  function slide(dx,arc,canClimb) {
    let rise=0;
    for(let attempt=0;attempt<4;attempt++){
      dx=clamp(x+dx,limits[0],limits[1])-x;
      if(Math.abs(dx)+Math.abs(arc)<1e-10)break;
      const angle=arc/r;
      // Sweep the chord in the current frame, then rotate into the next.
      const dy=(r-rise)*sin(angle), dz=rise+(r-rise)*(1-cos(angle));
      const h=cast(x,a,r,dx,dy,dz);
      const impact=dx*h.x+dy*h.side+dz*h.up;
      const t=h.time===1?1:Math.max(0,h.time-wallSkin/Math.max(1e-12,-impact));
      const X=x+dx*t, A=wrap(a+Math.atan2(dy*t,r-dz*t)), D=Math.hypot(r-dz*t,dy*t);
      // The swept box is fixed during the chord. Verify its final rotated
      // pose before committing so a corner cannot turn into a thin wall.
      if(t>0 && dy!==0 && cast(X,A,D,0,0,0).time===0)break;
      x=X;a=A;r=D;
      if(h.time===1)break;
      dx*=1-t;arc*=1-t;rise*=1-t;
      if(canClimb && h.up>.62) {
        const push=Math.min(0,dx*h.x+arc*h.side+rise*h.up);
        dx-=push*h.x;arc-=push*h.side;rise-=push*h.up;
      } else {
        // Steep faces block the inward component, never becoming a ramp.
        const horizontal=h.x*h.x+h.side*h.side;
        if(horizontal<1e-10)break;
        const push=Math.min(0,dx*h.x+arc*h.side)/horizontal;
        dx-=push*h.x;arc-=push*h.side;rise=0;
      }
    }
  }
  function stride(dx,arc) {
    // Lift only on solid ground, check the ceiling first, then settle
    // through a downward cast. A rail taller than the step budget stays solid.
    const before=r,startX=x,startAngle=a;
    if(grounded)vertical(stepHeight);
    const lift=before-r;
    slide(dx,arc,grounded);
    if(lift>0){
      // In the off-axis passage a downward sweep can graze a vertical
      // wall. Repeating a step onto that wall would lift us every frame.
      const support=vertical(-lift-stepHeight,.55);
      if(support===null){
        x=startX;a=startAngle;r=before;
        slide(dx,arc,false);
      }else grounded=support;
    }
  }
  function move(forward,side,up,dt) {
    const dx=forward*cos(yaw)-side*sin(yaw);
    const arc=clamp(-forward*sin(yaw)-side*cos(yaw),-dt*r*.62,dt*r*.62);
    if(up!==0){walking=grounded=false;fallSpeed=0;}
    // Continuous casts handle thin faces at any speed. Chunks bound just
    // the change in gravity direction and the width of each tree query.
    const parts=Math.max(1,Math.ceil(Math.abs(dx)/.025),Math.ceil(Math.abs(arc)/(.0012*Math.max(minR,r-up))));
    for(let i=0;i<parts;i++){
      if(up>0)vertical(up/parts);
      if(dx||arc)stride(dx/parts,arc/parts);
      if(up<0)walking=grounded=vertical(up/parts);
    }
    // Leave the low-gravity lip in free flight until the visitor descends.
    if(!grounded&&x< -24.4&&r<.12)walking=false;
    if(walking&&!grounded){
      fallSpeed=Math.min(.065,fallSpeed+.007*dt);
      grounded=vertical(-fallSpeed*dt);
    }
    if(grounded)fallSpeed=0;
    return walking&&!grounded;
  }
  function project(camera) {
    const c=cos(a),s=sin(a),f=cos(yaw)*cos(pitch),right=sin(yaw)*cos(pitch),up=sin(pitch);
    camera.position.set(x,r*c,r*s);
    camera.up.set(0,-c,-s);
    camera.lookAt(x+f,r*c+right*s-c*up,r*s-right*c-s*up);
    // Keep the full near plane within the head, even on ultrawide screens.
    const slope=Math.tan(camera.fov*PI/360)/camera.zoom;
    const near=Math.min(.00015,(radius-wallSkin)/Math.sqrt(1+slope*slope*(1+camera.aspect**2)));
    if(camera.near!==near) {camera.near=near;camera.updateProjectionMatrix();}
  }
  go('shore');
  return {go,look,move,project};
}
