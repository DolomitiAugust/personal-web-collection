// 23-01, 02, 27, 40 and 54. Peter and Boris keep the kit they wore
// on Resolution. All pose arithmetic is in metres in a tangent frame.
// X points along the walk, +Z to the right, +Y towards Rama's axis.
import * as T from './vendor/three.module.min.js';
import {shoreUniform} from './voyage-crew.js?v=21';

const {PI,cos,sin,min,max,sqrt,floor,round,abs}=Math;
const {clamp,smoothstep:ease}=T.MathUtils;
const V=(...p)=>new T.Vector3(...p),down=V(0,-1,0),X=V(1,0,0);
const invert=new T.Quaternion().setFromAxisAngle(X,PI);
const web=0x1b2a35,ochre=0xc37e1a,tape=0xdedbc3,steel=0xabb1ac;

// The camera now follows them from behind. The inset strips sit above
// the stitched panel, with the lifting loop attached to both straps.
function back({pad,bar}){
  for(const s of [-1,1]){
    pad(ochre,-.206,.32,.075*s,.003,.05,.022);
    pad(tape,-.21,.32,.075*s,.002,.046,.017);
    pad(web,-.194,.417,.047*s,.011,.038,.014);
    bar(web,[-.197,.426,.047*s],[-.204,.462,.032*s],.009);
    for(let i=0;i<5;i++)pad(0xe1a52e,-.206,.28+.018*i,.107*s,.002,.005,.002);
  }
  bar(web,[-.204,.462,-.033],[-.204,.462,.033],.009);
  pad(steel,-.217,.235,.008,.006,.019,.037);
  pad(web,-.223,.235,.008,.003,.011,.025);
}

function limbs(rig,s){
  const leg=rig.leg(),{pad}=rig.kit;
  // Heel and forefoot keep a gap at the instep. Lowest sole at -94 mm.
  for(const x of [-.065,-.038,.023,.052,.081,.11,.139,.159])
    pad(0x111719,x,-.09,0,.009,.004,.047);
  const arm=rig.arm(s);
  return {s,...leg,...arm,hip:V(),knee:V(),shoulder:V(),elbow:V(),wrist:V()};
}

// Both boot shadows and a diffuse body shadow share one draw. The
// anchors follow planted soles, not hips. Suppress the broad shadow
// on flights where it would cross a riser or float above a tread.
function contact(frame){
  const geom=new T.BufferGeometry(),positions=[],colour=[],faces=[];
  const n=20,alpha=[];
  for(let j=0;j<3;j++){
    for(let i=0;i<=4;i++){
      const k=positions.length/3;
      for(let v=0;v<n;v++){
        const a=v*2*PI/n,r=i/4;
        positions.push(r*cos(a),0,r*sin(a));
        colour.push(.012,.014,.013,0);
        alpha.push((1-r*r)**3);
        if(i<4){
          const b=k+v,c=k+(v+1)%n;
          faces.push(b,c,b+n,c,c+n,b+n);
        }
      }
    }
  }
  const points=new T.Float32BufferAttribute(positions,3);
  const tint=new T.Float32BufferAttribute(colour,4);
  geom.setAttribute('position',points);
  geom.setAttribute('color',tint);
  geom.setIndex(faces);
  geom.boundingSphere=new T.Sphere(V(),.97);
  const mesh=new T.Mesh(geom,new T.MeshBasicMaterial({
    vertexColors:true,transparent:true,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
  }));
  mesh.name='Soles';frame.add(mesh);
  return (pair,stair,ramp)=>{
    for(let i=0;i<3;i++){
      const body=i===2,part=pair[i];
      const x=body?.02:part.sole+.042,y=body?0:part.ground;
      const z=body?0:part.boot.position.z;
      const opacity=body?.33*(1-stair):.76*part.load;
      for(let j=i*5*n;j<(i+1)*5*n;j++){
        const u=x+(body?.61:.24)*positions[3*j];
        points.setXYZ(j,u,(ramp?ramp(u):y)+.002,
          z+(body?.41:.128)*positions[3*j+2]);
        tint.setW(j,alpha[j]*opacity);
      }
    }
    points.needsUpdate=tint.needsUpdate=true;
  };
}

// For a complete stride the stance foot moves back exactly one metre
// per metre of travel, except for the axial roll about heel or toe.
// On stairs a foot advances two treads. The boot clears the upper edge
// of each riser before crossing it, in reverse order on the way down.
function plant(part,cycle,gait,flight,stairs,ramp){
  const {s,boot}=part;
  const side=s<0?1:0;
  const phase=cycle-side/2,whole=floor(phase),u=phase-whole;
  const step=stairs?.run??.64;
  const swing=ease(u,.575,1);
  const x=(.25-u+swing)*2*step;
  const pitch=gait*((.18-.1*flight)*(1-ease(u,0,.10)+ease(u,.89,1))-
    (.55-.21*flight)*(ease(u,.41,.68)-ease(u,.68,.927)));
  const pivot=pitch>0?-.089:.173;
  const roll=pivot*(1-cos(pitch))-.094*sin(pitch);
  const arc=gait*sin(PI*clamp((u-.575)/.425,0,1))**2;
  let ground=0;
  if(stairs&&flight){
    const {rise,count,run}=stairs,up=rise>0;
    const k=whole*2+side+(up?1:0);
    const h=i=>clamp(k+i,0,count);
    const first=up?ease(u,.54,.69):ease(u,.745,.875);
    const second=up?ease(u,.68,.818):ease(u,.887,1);
    ground=rise*(h(0)+(h(1)-h(0))*first+(h(2)-h(1))*second-
      clamp(stairs.u/run,0,count));
  }
  const yaw=ramp?0:s*(.115-.066*gait);
  part.sole=x*gait-.042*s*(1-gait);
  if(ramp){
    // The blue return lane is inclined continuously between landings.
    // Fit the sole to its chord and clear the break in slope at a lip.
    const heel=part.sole-.089,toe=part.sole+.173;
    const slope=Math.atan2(ramp(toe)-ramp(heel),toe-heel);
    const angle=slope+pitch;
    const pos=part.sole+pivot*(cos(slope)-cos(angle))-.094*sin(angle);
    let floor=-Infinity;
    for(let i=0;i<=16;i++){
      const d=-.089+.262*i/16;
      floor=max(floor,ramp(pos+d*cos(angle)+.094*sin(angle))-d*sin(angle));
    }
    boot.rotation.set(0,0,angle);
    boot.position.set(pos,floor+.094*cos(angle)+.002+.057*arc,s*(.1+.019*arc));
    part.ground=floor;
    part.load=1-.92*arc;
    return;
  }
  part.ground=ground;
  part.load=(1-.92*arc)*(1-flight*(ease(u,.5,.575)-ease(u,.951,1)));
  boot.position.set(part.sole+roll*cos(yaw),
    ground+.094*cos(pitch)-pivot*sin(pitch)+arc*(.057+.047*flight),
    s*(.122-.022*gait+.019*arc)+roll*sin(yaw));
  boot.rotation.set(0,-yaw,pitch,'YXZ');
}

// Point the local Y of a joint down the limb. Rotate from -Y to avoid
// the singularity at a vertical leg; the cargo pockets stay outboard.
function bone(b,a,end,length){
  const axis=b.position.copy(end).sub(a);
  b.scale.y=axis.length()/length;
  b.quaternion.setFromUnitVectors(down,axis.normalize()).multiply(invert);
  b.position.copy(a);
}
function bendLeg({hip,knee,boot,thigh,shin,s},upper,lower){
  const ankle=boot.position;
  const axis=knee.copy(ankle).sub(hip);
  const distance=axis.length();
  axis.normalize();
  const along=(distance*distance+upper*upper-lower*lower)/(2*distance);
  const normal=V(1,0,.042*s);
  normal.addScaledVector(axis,-normal.dot(axis)).normalize();
  knee.multiplyScalar(along).add(hip).addScaledVector(normal,
    sqrt(max(0,upper*upper-along*along)));
  bone(thigh,hip,knee,.435);thigh.rotateY(s*PI/2);
  bone(shin,knee,ankle,.375);
}

function swingArm(part,trunk,motion,swing,climb,phase){
  const {s,arm,fore,palm,shoulder,elbow,wrist}=part;
  shoulder.set(.008,.417,s*.22).applyQuaternion(trunk.quaternion).add(trunk.position);
  // The wrist lags the elbow, fingers relaxed with thumbs in front.
  const back=-.145-swing*s*.34+.019*motion*sin(phase);
  const forward=back+.38+.068*motion+.084*climb+.081*s*motion*sin(phase);
  elbow.set(.299*sin(back),-.299*cos(back),s*(.048+.024*climb))
    .applyQuaternion(trunk.quaternion).add(shoulder);
  wrist.set(.266*sin(forward),-.266*cos(forward),-s*.014)
    .applyQuaternion(trunk.quaternion).add(elbow);
  bone(arm,shoulder,elbow,.304);
  bone(fore,elbow,wrist,.267);
  palm.rotation.set(s*1.34,-s*.09,forward-PI/2-.085,'ZYX');
  palm.quaternion.premultiply(trunk.quaternion);
  palm.position.set(.054,-.014,0).applyQuaternion(palm.quaternion).add(wrist);
}

function walker(parent,index){
  const name=index?'Boris':'Peter',rig=shoreUniform(name,back);
  const {kit,trunk,lap,face:{head,eyes}}=rig;
  const pair=[limbs(rig,-1),limbs(rig,1)];
  const frame=kit.mesh(),shade=contact(frame);
  frame.name='New York · '+name;
  frame.boundingSphere=new T.Sphere(V(0,.89,0),1.18);
  frame.scale.setScalar(.001);
  parent.add(frame);

  const upper=index?.466:.452,lower=index?.422:.409;
  return (mate,t)=>{
    frame.visible=!!mate;
    if(!mate)return;
    const {foot,yaw,stride,gait,look=0,tilt=0,still,stair}=mate;
    frame.position.copy(foot);
    frame.rotation.set(Math.atan2(foot.z,foot.y)-PI,-yaw,0,'XYZ');
    const clock=still?0:t*(index?1.04:.97)+index*2.15;
    const flight=stair?ease(min(stair.u,stair.count*stair.run-stair.u),-.8,-.53):0;
    // Ease into the required foot phase on each landing. All phase
    // calculations are absolute, so a backward seek restores the pose.
    let cycle=stride/1.28;
    if(flight){
      const target=stair.u/(2*stair.run);
      const delta=target-cycle;
      cycle=target-(delta-round(delta))*(1-flight);
    }
    const walk=max(flight,clamp(gait,0,1));
    const a=2*PI*cycle,swing=walk*cos(a-.17),step=walk*sin(a);
    const ramp=mate.ramp;
    for(const leg of pair)plant(leg,cycle,walk,flight,stair,ramp);
    shade(pair,flight,ramp);

    // Shift weight to the supporting foot, slightly flex the loaded
    // knee and lower the pelvis before the next descending heel lands.
    const sway=.026*step+.009*(1-walk)*sin(.81*clock);
    lap.rotation.set(.035*step,.099*swing,0);
    let height=.083+upper+lower-walk*(.054-.022*(1-cos(2*a)))-.018*flight;
    for(const leg of pair){
      const {hip,boot,s}=leg;
      hip.set(0,0,s*.095).applyQuaternion(lap.quaternion);
      hip.z+=sway;
      const reach=sqrt(max(0,(upper+lower-.003)**2-
        (hip.x-boot.position.x)**2-(hip.z-boot.position.z)**2));
      const limit=boot.position.y-hip.y+reach;
      height=min(height,limit)-max(0,.046-abs(height-limit))**2/.184;
    }
    lap.position.set(0,height,sway);
    for(const leg of pair){
      leg.hip.y+=height;
      bendLeg(leg,upper,lower);
    }

    const turn=clamp(look,-1.57,1.57),pitch=clamp(tilt,-.66,1.12);
    trunk.position.set(0,height+.004*sin(1.4*clock),sway);
    trunk.rotation.set(-.035*step+.006*sin(clock),-.26*turn-.103*swing,
      -.031-.049*walk-.065*flight+.128*pitch+.008*sin(clock*1.37),'YXZ');
    head.position.set(.06,.572,0).applyQuaternion(trunk.quaternion).add(trunk.position);
    head.rotation.set(.019*sin(.9*clock)-.012*step,-turn+.05*sin(.62*clock),
      -.034+pitch+.019*sin(.84*clock)+.016*swing,'YXZ');
    eyes.position.set(0,.082,0).applyQuaternion(head.quaternion).add(head.position);
    eyes.quaternion.copy(head.quaternion);
    const blink=clock%4.56;
    eyes.scale.y=1-.955*(ease(blink,2.35,2.43)-ease(blink,2.43,2.54));
    for(const arm of pair)swingArm(arm,trunk,walk,swing,flight,a);
    for(const joint of kit.joints)joint.updateMatrixWorld();
  };
}

export function cityCrew(scene){
  const party=new T.Group();
  party.name='New York · landing party';
  party.visible=false;scene.add(party);
  const walkers=[walker(party,0),walker(party,1)];
  return p=>{
    party.visible=!!p?.companions?.length;
    if(party.visible)walkers.forEach((update,i)=>update(p.companions[i],p.t??0));
  };
}
