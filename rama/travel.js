import {Vector3} from './vendor/three.module.min.js';
import {cascadeView,cascadePortrait} from './cascade.js?v=19';
import {coast} from './mechanics.js?v=11';
import {limits} from './clearance.js?v=27';
import {eye,radius} from './collision.js?v=27';

// Kilometres. Facing +X, physical right is decreasing angle. The body
// frame rotates with the local surface, including while flying.
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
const {cos,sin,PI}=Math, tau=2*PI;
const wrap=a=>a-tau*Math.floor((a+PI)/tau);
const stepHeight=.00023, wallSkin=.000003, floorSkin=.0000001;
const minR=.008;

export function traveller(data,clearance,start='shore') {
  const R=data.projection.referenceRadius;
  const island=data.island.x/R, deck=island+.006;
  const trench=PI+data.lights.relativeToStairsX/R, landing=data.landing.x/R;
  const city=id=>data.cities.find(c=>c.id===id);
  const town=(id,u,v,yaw,pitch,lift=0)=>{
    const c=city(id);
    return [c.z-20+v,(c.x+u)/R,yaw,pitch,lift];
  };
  // Look up from the open lane about 35 m before the first crossing.
  const crossing=PI/12-.039;
  // Hover outside the nearest nickel shoulder, clear of its flared lip.
  const collar=PI/12-.0232;
  // Look along the lower wall from arm's length, with a clear lane
  // to one side. Keep the entire suit outside the chord of the drum.
  const wall=.108;
  const cast=clearance.cast;
  // x, angle, heading, pitch, altitude over ground or explicit orbital radius
  const locations={
    crab:[5.03965,2.98-.00288/7.55,-2.724,-.237],
    spider:[-19.95853,PI-.00063/R,-1.568,-.675],
    starfish:[-4.9945,landing-.08032/R,0,-.316],
    leap:[-24.469,PI+.019,.28,-.17],
    waterfall:cascadeView,
    eye:[-23.96,trench,0,-.105,0,.135],
    lamps:[-24.4511,PI-.027,.20,-.104],
    icefield:[-3.94,PI/2+.315,.918,-.196,1.09],
    alpha:[-24.999,PI,0,.065],
    gallery:[-24.963,PI,0,.04],
    threshold:[-24.4607,PI,0,.058],
    shore:[-4.987,deck,-.035,.115],
    plain:[-17.45,PI+.14,.18,-.22,1.18],
    valley:[-16.484,trench+.05085/R,.25,-.16],
    floor:[-16.452,trench,0,.10],
    blue:[-4.96,landing-.121/R,-2.10,.16],
    steps:[-4.9992,landing+.00014,PI/2,-.59],
    waterline:[-4.99345,landing-.08412/R,-2.25,-.292],
    raft:[-4.9992,landing-.08032/R,0,-.263],
    sea:[-2.7,island-.93,-1.42,.26,.008],
    cliffs:[4.96,island+.19,1.36,.23],
    plateau:[5.004,island-.32,PI-.16,-.23],
    quay:[-1.491,island,0,-.06],
    pier:[-1.5005,island+.003/R,-PI/2,.22],
    southquay:[1.495,island,0,.065],
    'new-york':[-.892,island+.041/R,-PI/2+.095,.156],
    ringwall:[-.86146*cos(wall),island+.86146*sin(wall)/R,-PI/2+wall+.27,.12],
    pipes:[-.896*cos(crossing),island+.896*sin(crossing)/R,-PI/2+.265,.985],
    collar:[-.872*cos(collar),island+.872*sin(collar)/R,-.69,-.42,.05855],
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
    foot:[-19.968,PI,PI,.72],
    descent:[-23.13,PI,0,-.42,.012],
    south:[16.4,island,0,.605,2.65],
    horn:[23.2,PI+.8,PI+.2,.11,0,.72],
    discharge:[15.55,PI+.27,0,.28,0,2.75]
  };
  let x,a,r,yaw,pitch,walking,grounded;
  const velocity=new Vector3(),point=new Vector3();
  let tossed=false,surface='',landingSpeed=0;
  function vertical(d,minUp=-1) {
    d=Math.min(d,r-minR);
    if(!d)return false;
    const contact=cast(x,a,r,0,0,d);
    if(contact.time===1){r-=d;return false;}
    if(contact.up<minUp)return null;
    if(d<0)surface=contact.surface??'';
    r-=Math.sign(d)*Math.max(0,Math.abs(d)*contact.time-floorSkin);
    return true;
  }
  function go(id,aspect=1,lookDown=false) {
    const [X,A,Y,P,lift=0,orbit]=id==='waterfall'&&aspect<.91?cascadePortrait:locations[id]||locations.shore;
    x=X;a=wrap(A);yaw=Y;pitch=P;
    // Frame the suit above the touch controls. On wide displays reserve
    // room for the boots as the vertical field narrows. Only turn the head.
    if(aspect<.65){
      if(id==='crab'){x+=.0034;a-=.00046/7.55;look(-.15,.099);}
      if(id==='spider'){a-=.00027/R;look(-.04,.049);}
      if(id==='starfish'){x-=.00224;pitch=-.28;}
      if(id==='floor')look(-.055,0);
      if(id==='paris')look(-.122,0);
      if(id==='london')look(.077,.083);
      if(id==='shore')look(.195,.05);
      if(id==='new-york')look(-.022,-.066);
      if(id==='ringwall')look(-.14,0);
      if(id==='pipes')look(-.275,0);
    }else if(id==='shore'||id==='new-york'){
      const feet=Math.atan(eye/(id==='shore'?.0085:.0118));
      pitch=Math.min(P,Math.atan(.645/Math.hypot(1,aspect))-feet);
    }
    if(lookDown)pitch=-1.426;
    walking=grounded=!lift&&!orbit;tossed=false;
    surface='';landingSpeed=0;
    if(orbit){r=orbit;return;}
    // Settle the entire footprint, even when the centre falls in a seam.
    // A radial query here would find the roof, before it finds the floor.
    const inPassage=['alpha','gallery','threshold','lamps'].includes(id);
    const floor=inPassage ? .0607 : id==='stairs'||id==='leap' ? 5/tau : clearance(x,a);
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
  // Launch with a fixed impulse, not a fixed height. Preserve the
  // walker's tangential velocity and let the hull rotate underneath.
  function launch(dx,arc,speed){
    const scale=Math.min(1,.005/Math.max(.00001,Math.hypot(dx,arc)));
    velocity.set(dx*scale,-speed*cos(a)-arc*scale*sin(a),-speed*sin(a)+arc*scale*cos(a));
    grounded=false;tossed=true;landingSpeed=0;
  }
  function jump(forward=0,side=0){
    if(!grounded)return false;
    launch(forward*cos(yaw)-side*sin(yaw),-forward*sin(yaw)-side*cos(yaw),.00235);
    return true;
  }
  function ballistic(dt){
    // Integrate once per substep. After a glancing impact, sweep the
    // remaining time with the in-plane velocity instead of sticking to
    // the wall while the next impulse drives the body back into it.
    point.set(x,r*cos(a),r*sin(a));
    const before=(velocity.y*point.y+velocity.z*point.z)/r;
    coast(point,velocity,dt);
    for(let attempt=0;attempt<4;attempt++){
      const c=cos(a),s=sin(a);
      const dx=point.x-x,arc=point.z*c-point.y*s,dr=r-point.y*c-point.z*s;
      const h=cast(x,a,r,dx,arc,dr);
      const t=h.time===1?1:Math.max(0,h.time-floorSkin/Math.max(1e-9,Math.hypot(dx,arc,dr)));
      const X=clamp(x+t*dx,limits[0],limits[1]);
      const A=wrap(a+Math.atan2(t*arc,r-t*dr)),D=Math.hypot(t*arc,r-t*dr);
      if(cast(X,A,D,0,0,0).time===0){
        // A rotating corner may graze a wall just past the chord.
        if(dr<0&&vertical(-.000003,.55)===true){
          grounded=true;
          landingSpeed=1000*Math.max(0,velocity.y*c+velocity.z*s);
        }
        velocity.set(0,0,0);
        break;
      }
      x=X;a=A;r=D;
      if(h.time===1)break;
      // Interpolate to the instant of touchdown, not the end of the
      // substep. After an earlier glancing hit use the projected speed.
      if(h.up>.55&&dr<0){
        surface=h.surface??'';
        const after=velocity.y*cos(a)+velocity.z*sin(a);
        landingSpeed=1000*Math.max(0,attempt?after:before+(after-before)*h.time);
        grounded=true;
      }
      const normalX=h.x,ny=-s*h.side-c*h.up,nz=c*h.side-s*h.up;
      const inward=Math.min(0,velocity.x*normalX+velocity.y*ny+velocity.z*nz);
      velocity.x-=inward*normalX;velocity.y-=inward*ny;velocity.z-=inward*nz;
      if(grounded)break;
      dt*=1-h.time;
      point.set(x,r*cos(a),r*sin(a)).addScaledVector(velocity,dt);
      // Restore a small gap along the normal during the next *swept*
      // segment. Tangential motion rotates the corners nearer the wall.
      point.x+=normalX*wallSkin;point.y+=ny*wallSkin;point.z+=nz*wallSkin;
    }
    if(grounded)tossed=false;
  }
  function move(forward,side,up,dt) {
    const wasGrounded=grounded;
    landingSpeed=0;
    const dx=forward*cos(yaw)-side*sin(yaw);
    const arc=clamp(-forward*sin(yaw)-side*cos(yaw),-dt*r*.62,dt*r*.62);
    if(up!==0){walking=grounded=tossed=false;}
    if(tossed){
      const parts=Math.max(1,Math.ceil(dt*90));
      for(let i=0;i<parts&&tossed;i++)ballistic(dt/parts);
      return tossed;
    }
    // Continuous casts handle thin faces at any speed. Chunks bound just
    // the change in gravity direction and the width of each tree query.
    const parts=Math.max(1,Math.ceil(Math.abs(dx)/.025),Math.ceil(Math.abs(arc)/(.0012*Math.max(minR,r-up))));
    for(let i=0;i<parts;i++){
      if(up>0)vertical(up/parts);
      if(dx||arc)stride(dx/parts,arc/parts);
      if(up<0)walking=grounded=vertical(up/parts);
    }
    if(up<0&&!wasGrounded&&grounded&&dt>0)landingSpeed=-1000*up/dt;
    // Leave the low-gravity lip in free flight until the visitor descends.
    if(!grounded&&x< -24.4&&r<.12)walking=false;
    if(walking&&!grounded)launch(dx/Math.max(.001,dt),arc/Math.max(.001,dt),0);
    return tossed;
  }
  // Guided passage and manual travel use the same swept footprint.
  // Looking to the side must not steer the guide off the central aisle.
  function follow(metres,heading,elevation){
    yaw=0;
    move(-25+metres/1000-x,0,0,0);
    yaw=heading;
    pitch=elevation;
  }
  // Releasing the rail changes a seated footprint into the taller
  // standing one. If necessary stand up on the rail before handing over
  // control. The same collision mesh also guards a seek mid-transfer.
  function dismount(camera){
    surface='';landingSpeed=0;
    const pos=camera.position,dir=camera.getWorldDirection(new Vector3());
    x=pos.x;a=Math.atan2(pos.z,pos.y);r=Math.hypot(pos.y,pos.z);
    const c=cos(a),s=sin(a);
    yaw=Math.atan2(dir.y*s-dir.z*c,dir.x);
    pitch=clamp(Math.asin(clamp(-dir.y*c-dir.z*s,-1,1)),-1.546,1.546);
    walking=grounded=tossed=false;
    if(cast(x,a,r,0,0,0).time===0){
      r-=.002;
      if(cast(x,a,r,0,0,0).time===0)return false;
      const support=vertical(-.002,.55);
      // On a 60° bank, hover just above contact. It cannot support
      // walking, but it should not force the entire 2 m search lift.
      if(support===null)vertical(-.002);
      grounded=support===true;
    }else grounded=vertical(-.00004,.55)===true;
    walking=grounded;
    return cast(x,a,r,0,0,0).time!==0;
  }
  function project(camera,margin=0) {
    const c=cos(a),s=sin(a),f=cos(yaw)*cos(pitch),right=sin(yaw)*cos(pitch),up=sin(pitch);
    camera.position.set(x,r*c,r*s);
    camera.up.set(0,-c,-s);
    camera.lookAt(x+f,r*c+right*s-c*up,r*s-right*c-s*up);
    // Reserve the caller's eye displacement inside the swept body,
    // including the corners of the near plane on ultrawide screens.
    const slope=Math.tan(camera.fov*PI/360)/camera.zoom;
    const near=Math.min(.00015,(radius-wallSkin-margin)/Math.sqrt(1+slope*slope*(1+camera.aspect**2)));
    if(camera.near!==near) {camera.near=near;camera.updateProjectionMatrix();}
  }
  if(start)go(start);
  return {go,look,move,project,jump,follow,dismount,
    get grounded(){return grounded;},get ballistic(){return tossed;},
    get heading(){return yaw;},get surface(){return grounded?surface:'';},
    get impact(){return landingSpeed;}
  };
}
