import * as T from './vendor/three.module.min.js';

// Pressure suit in the frame of the hardware, not the view. X points
// toward the ladder (or along the rail), Y up and Z to the wearer's right.
// All measurements below are metres. Colours match the crew at the shore.
const V=(...xyz)=>new T.Vector3(...xyz),Y=V(0,1,0);
const chalk=0xddd8c8,suit=0xc1beb2,fold=0x898982,rubber=0x1d2429,
  web=0x393e41,steel=0x859092,orange=0xe45b17;
const smooth=T.MathUtils.smoothstep;

// A single draw, articulated with rigid bones. Keep the skeleton in suit
// coordinates so a finger doesn't lose precision 24 km from world zero.
export function tailor(scene,detail){
  const xyz=[],colour=[],indices=[],joints=[],weights=[],bones=[],palette=new Map();
  function bone(){
    const part=new T.Bone();
    bones.push(part);
    return part;
  }
  function vertex(p,tint){
    if(!palette.has(tint))palette.set(tint,new T.Color(tint));
    const c=palette.get(tint);
    xyz.push(p.x,p.y,p.z);colour.push(c.r,c.g,c.b);
    joints.push(bones.length-1,0,0,0);weights.push(1,0,0,0);
  }
  function add(shape,c,x,y,z){
    const k=xyz.length/3;
    for(let i=0;i<shape.attributes.position.count;i++)
      vertex(V().fromBufferAttribute(shape.attributes.position,i).add(V(x,y,z)),c);
    for(const i of shape.index.array)indices.push(k+i);
    shape.dispose();
  }
  const box=(c,x,y,z,w,h,d)=>add(new T.BoxGeometry(w,h,d),c,x,y,z);
  const pad=(c,x,y,z,w,h,d)=>add(new T.SphereGeometry(1,14,10).scale(w,h,d),c,x,y,z);
  function rod(c,p,q,r){
    const a=V(...p),b=V(...q),m=a.clone().lerp(b,.5);
    add(new T.CylinderGeometry(r,r,a.distanceTo(b),12)
      .applyQuaternion(new T.Quaternion().setFromUnitVectors(Y,b.sub(a).normalize())),c,m.x,m.y,m.z);
  }
  // Raised fabric folds, pressure rings and rounded-square boot sections.
  function loft(rows,n=18,power=1,cloth=false){
    const curve=v=>Math.sign(v)*Math.abs(v)**power;
    let last;
    for(const [y,x,z,c,dx=0] of rows){
      const k=xyz.length/3;
      for(let j=0;j<n;j++){
        const a=j*Math.PI*2/n;
        const ripple=cloth?.024*Math.sin(a*2+y*7)+.012*Math.sin(a*3+y*13):0;
        vertex(V(dx+x*curve(Math.cos(a)),y+ripple,z*curve(Math.sin(a))),c);
        if(last!==undefined){
          const b=(j+1)%n;
          indices.push(last+j,k+j,k+b,last+j,k+b,last+b);
        }
      }
      last=k;
    }
  }
  function segment(r,fore=false){
    const part=bone();
    // A turned head can see the round shoulder seal from the back.
    if(detail&&r===.092)pad(fold,0,0,0,r*.91,.21,r*.91);
    const rows=[[0,.72,web],[.04,.79,rubber],[.063,.92,fold],[.09,.981,suit],
      [.113,.963,suit],[.134,.924,fold],[.16,.996,chalk],[.196,1.005,suit],
      [.28,.974,suit],[.298,.96,fold],[.32,1,chalk],[.39,.99,suit],[.443,.963,suit],
      [.483,.97,suit],[.54,.951,suit],[.563,.97,chalk],[.59,.941,fold],[.62,.97,suit],
      [.65,.93,fold],[.673,.974,suit],[.7,.94,fold],[.737,.99,suit],[.81,.96,suit],
      [.86,.91,fold],[.93,.92,suit],[1,.65,web]];
    loft(rows.filter(([t])=>!fore||t<.65).map(([y,w,c])=>[y,r*w,r*w,c]),22,1,true);
    if(fore)loft([[.59,.84,web],[.62,1.015,steel],[.625,1.036,fold],[.633,1.026,rubber],
      [.65,1,steel],[.674,1.027,steel],[.68,1.021,rubber],[.71,1.02,web],[.73,1.02,web],
      [.74,1.02,orange],[.78,1.02,orange],[.79,1.02,web],[.805,1.026,rubber],[.808,1.03,steel],[.821,1.022,steel],
      [.83,1,web],[.86,.86,rubber],[.88,.92,web],[.9,.81,rubber],
      [.92,.89,web],[.94,.78,rubber],[.96,.85,web],[.98,.72,rubber],[1.06,.65,web]]
      .map(([y,w,c])=>[y,r*w,r*w,c]));
    return part;
  }
  function boot(){
    const part=bone();
    loft([[0,.15,.078,rubber,.046],[.017,.16,.083,rubber,.046],
      [.022,.16,.083,steel,.046],[.034,.16,.083,rubber,.046],
      [.049,.157,.082,fold,.046],[.059,.149,.08,suit,.046],
      [.1,.14,.079,chalk,.039],[.114,.124,.077,suit,.029],
      [.14,.105,.078,fold],[.17,.098,.078,web],[.185,.095,.078,rubber],
      [.192,.101,.082,steel],[.214,.1,.082,orange],[.219,.1,.082,web],
      [.24,.083,.074,fold],[.243,0,0,fold]],18,.56);
    for(let i=0;i<6;i++)box(web,-.066+i*.047,.008,0,.025,.016,.157);
    for(let i=0;i<3;i++)box(fold,.128-i*.021,.106+i*.01,0,.014,.012,.088);
    box(web,.145,.088,0,.026,.023,.121);
    box(steel,.147,.098,0,.015,.007,.103);
    box(orange,.148,.102,0,.012,.003,.04);
    return part;
  }
  // The same insulated glove curls over a transverse bar or around the
  // outer edge of the rail. The fluted fingertips move as a hinged group.
  function glove(s,rail){
    if(!rail&&detail)return detail.glove(s,{bone,add,box,pad,rod});
    const hand=bone();
    pad(suit,-.102,.04,0,.074,.036,.06);
    pad(fold,-.142,.051,0,.043,.034,.048);
    pad(suit,-.092,.063,0,.05,.019,.053);
    box(fold,-.094,.078,0,.05,.007,.059);
    box(web,-.094,.082,0,.047,.004,.055);
    box(orange,-.097,.084,0,.012,.002,.044);
    for(let i=0;i<3;i++)box(steel,-.084,.085,(i-1)*.014,.008,.002,.01);
    for(let j=0;j<4;j++)pad(chalk,-.06,.058,(j-1.5)*.024,.02,.015,.012);
    const thumb=[[-.133,.042,-s*.034],[-.125,.028,-s*.055],
      rail?[-.077,.022,-s*.060]:[-.123,-.014,-s*.055]];
    for(let i=0;i<2;i++){
      rod(i?suit:fold,thumb[i],thumb[i+1],.019);
      pad(i?web:suit,...thumb[i],.021,.021,.021);
    }
    pad(web,...thumb[2],.017,.017,.017);
    const fingers=bone();
    for(let j=0;j<4;j++){
      const z=s*(j-1.5)*.027, tip=[.063,.069,.059,.046][j],r=.0137-j*.0005;
      const line=rail?
        [[-.113,.04,z],[-.048,.032,.93*z+s*.016],[-.01+.68*z*s,.022,.50*z+s*.041],
          [-.012+z*s,.004,s*.065],[-.012+z*s,-tip*.56,s*.072]]:
        [[-.074,.041,z],[-.031,.029,z],[.009,.016,z],[.019,-.023,z],[.016,-tip,z]];
      for(let i=0;i<4;i++){
        const a=line[i],b=line[i+1];
        pad(i===1?chalk:web,...a,r*1.01,r*1.01,r*1.01);
        rod(i===3?web:suit,a,b,r*.96);
        if(i===1||i===2){
          const p=V(...a).lerp(V(...b),.25),q=V(...a).lerp(V(...b),.8);
          rod(chalk,p.toArray(),q.toArray(),r);
        }
      }
      pad(rubber,...line[4],r,r,r);
    }
    return {hand,fingers};
  }
  const trunk=bone();
  loft([[0,.116,.154,fold],[.043,.148,.178,suit],[.11,.146,.183,rubber],
    [.142,.148,.181,web],[.153,.143,.186,steel],[.19,.137,.17,suit],
    [.27,.143,.179,chalk],[.46,.139,.206,suit],[.56,.11,.166,fold],
    [.595,.101,.12,rubber],[.601,0,0,web]],22,.79);
  box(web,.141,.339,0,.042,.126,.226);
  box(suit,.158,.34,0,.031,.109,.209);
  box(rubber,.176,.36,0,.006,.043,.18);
  box(orange,.176,.385,-.026,.01,.006,.081);
  box(steel,.149,.127,0,.027,.063,.09);
  const sides=[-1,1].map(s=>{
    const knee=bone();
    pad(web,0,0,0,.101,.113,.094);
    pad(fold,.066,0,0,.054,.106,.087);
    pad(chalk,.078,0,0,.049,.091,.077);
    const elbow=bone();
    pad(web,0,0,0,.079,.083,.078);
    return {s,knee,elbow,boot:boot(),thigh:segment(.109),shin:segment(.089),
      arm:segment(.092),sleeve:segment(.075,true),grip:glove(s,false),brake:glove(s,true)};
  });
  const fittings=detail?.hardware({bone,add,box,pad,rod});
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colour,3));
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));
  geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const mesh=new T.SkinnedMesh(geo,new T.MeshStandardMaterial({
    vertexColors:true,roughness:.79,metalness:.06
  }));
  mesh.bindMode=T.DetachedBindMode;
  mesh.bind(new T.Skeleton(bones),new T.Matrix4());
  mesh.name='Alpha descent · pressure suit';
  mesh.frustumCulled=false;
  mesh.scale.setScalar(.001);
  scene.add(mesh);
  return {mesh,trunk,sides,bones,fittings};
}

// Two-link IK. Bend the elbow out from the pack, and the knee toward
// the ladder. The anchors stay on the world geometry as the body moves.
export function limb(root,tip,pole,half,upper,lower,joint){
  const axis=tip.clone().sub(root).normalize();
  const turn=pole.addScaledVector(axis,-axis.dot(pole)).normalize();
  const bend=root.clone().lerp(tip,.5).addScaledVector(turn,
    Math.sqrt(Math.max(.0001,half*half-root.distanceToSquared(tip)*.25)));
  function link(part,a,b){
    part.position.copy(a);
    part.scale.y=a.distanceTo(b);
    part.quaternion.setFromUnitVectors(Y,b.clone().sub(a).normalize());
  }
  link(upper,root,bend);link(lower,bend,tip);
  joint.position.copy(bend);
}

// One hand stays as the other passes it. Count the rung underneath the
// eye, not animation frames. Reversing, seeking or braking preserves pose.
function reach(pose,s,feet){
  const lift=feet?1.372:.332;
  const turn=pose.rung+lift/pose.pitch+(s>0?1:0)+(feet?1:0);
  const d=turn-2*Math.floor((turn+1)/2);
  const span=Math.abs(d),u=feet?.40:.53;
  const y=(d-Math.sign(d)*2*smooth(span,u,2-u))*pose.pitch-lift;
  return {y,open:smooth(span,u-.19,u-.1),pull:smooth(span,u-.10,u+.13)};
}

function placeGlove(side,point,angle,open,rail){
  const glove=rail?side.brake:side.grip;
  const idle=rail?side.grip:side.brake;
  for(const part of [idle.hand,idle.fingers])part.scale.setScalar(0);
  for(const part of [glove.hand,glove.fingers]){
    part.scale.setScalar(1);
    part.position.copy(point);
    part.quaternion.copy(angle);
  }
  if(open>0){
    const hinge=V(-.074,.041,0);
    glove.fingers.rotateZ(open*.95);
    glove.fingers.position.add(hinge.clone().applyQuaternion(angle))
      .sub(hinge.applyQuaternion(glove.fingers.quaternion));
  }
  return V(-.145,.05,0).applyQuaternion(angle).add(point);
}

export function climb(side,pose,drift){
  const {s,elbow,arm,sleeve,boot,thigh,shin,knee}=side;
  // During time compression coast with outstretched hands instead of
  // flashing a separate stroke at every passing rung.
  const glide=smooth(Math.abs(pose.speed),1.8,3.2);
  const hand=reach(pose,s,false),foot=reach(pose,s,true);
  const open=Math.max(hand.open,smooth(glide,0,.16));
  const pull=Math.max(hand.pull,smooth(glide,.16,.48)),coast=smooth(glide,.43,1);
  const palm=V(.075-.205*pull,hand.y+.045+.035*open,s*(.132+.012*pull));
  palm.lerp(V(-.178,-.42,.725*s),coast);
  const angle=new T.Quaternion().setFromEuler(new T.Euler(-s*coast*1.27,0,-.11*pull*(1-coast)));
  const wrist=placeGlove(side,palm,angle,open,false);
  const shoulder=V(-.532,-.295+.13*wrist.y,s*.24+drift);
  limb(shoulder,wrist,V(-.32,-.35,s),.329,arm,sleeve,elbow);
  const hip=V(-.54,-.778,s*.114+drift);
  boot.position.set(-.122-.23*Math.max(foot.pull,smooth(glide,0,.42)),foot.y+.05+foot.open*.065,.158*s);
  boot.position.lerp(V(-.279,-1.581,.181*s),coast);
  // The first terrace extends underneath the last few rungs.
  boot.position.y=Math.max(boot.position.y,-pose.remaining-1.67);
  boot.rotation.set(0,0,0);
  knee.rotation.z=0;
  const ankle=boot.position.clone().add(V(0,.165,0));
  limb(hip,ankle,V(.52,.1,s*.92),.433,thigh,shin,knee);
}

function slide(side,brake){
  const {s,elbow,arm,sleeve,boot,thigh,shin,knee}=side;
  // Close the last centimetres between the fingers and the polished
  // edges as the rider squeezes the rail. Keep both boots clear of it.
  const grip=V(.479+.043*brake+s*.014,.009-.004*brake,s*(.094-.016*brake));
  const wrist=placeGlove(side,grip,new T.Quaternion(),0,true);
  const shoulder=V(-.088+.047*brake,.542-.028*brake,.232*s);
  limb(shoulder,wrist,V(-.11,-.3,s),.339,arm,sleeve,elbow);
  const hip=V(-.128,.146,.135*s);
  boot.position.set(.487+.082*brake+s*.021,-.415+.108*brake-s*.018,.323*s);
  boot.rotation.set(0,-s*.19,.66+.18*brake);
  const ankle=V(0,.175,0).applyQuaternion(boot.quaternion).add(boot.position);
  limb(hip,ankle,V(.08,.48,s),.429,thigh,shin,knee);
  knee.rotation.z=-.32;
}

// Swing one boot across two treads while the other holds its position.
// The sole follows the local pitch of the stair, easing onto the plain.
function walk(side,pose){
  const {s,elbow,arm,sleeve,boot,thigh,shin,knee}=side;
  const cycle=(pose.stride/.72+(s>0?1:0)+.5);
  const phase=cycle-2*Math.floor(cycle/2), swing=Math.max(0,phase-1);
  const dx=(.36-.72*phase+1.44*smooth(swing,0,1))*pose.gait;
  const lift=.128*Math.sin(Math.PI*swing)**2*pose.gait;
  const angle=pose.grade||0;
  boot.position.set(dx*Math.cos(angle),dx*Math.sin(angle)+.014+lift,s*.121);
  boot.rotation.set(0,0,angle);
  const ankle=V(0,.17,0).applyQuaternion(boot.quaternion).add(boot.position);
  limb(V(-.105,.923,s*.108),ankle,V(1,0,.12*s),.434,thigh,shin,knee);
  knee.rotation.z=0;
  const hand=V(.095-.46*dx,.706,s*.33);
  const wrist=placeGlove(side,hand,new T.Quaternion().setFromAxisAngle(V(0,0,1),-1.24),.53,false);
  limb(V(-.104,1.372,s*.218),wrist,V(-1,0,.55*s),.328,arm,sleeve,elbow);
}

export function climber(scene){
  let suit;
  const basis=new T.Matrix4();
  return pose=>{
    if(!pose||pose.kind==='walk'&&pose.stride==null){
      if(suit)suit.mesh.visible=false;
      return;
    }
    suit??=tailor(scene);
    const {mesh,trunk,sides,bones}=suit;
    mesh.visible=true;
    mesh.position.copy(pose.origin);
    mesh.quaternion.setFromRotationMatrix(basis.makeBasis(pose.forward,pose.up,pose.right));
    if(pose.kind==='ladder'){
      const drift=pose.eye.clone().sub(pose.origin).dot(pose.right)*1000;
      trunk.position.set(-.575,-.869,drift);
      trunk.rotation.z=0;
      for(const side of sides)climb(side,pose,drift);
    }else if(pose.kind==='walk'){
      trunk.position.set(-.158,.863,0);
      trunk.rotation.z=0;
      for(const side of sides)walk(side,pose);
    }else{
      trunk.position.set(-.13,.043,0);
      trunk.rotation.z=-.09-pose.brake*.1;
      for(const side of sides)slide(side,pose.brake);
    }
    for(const bone of bones)bone.updateMatrixWorld();
  };
}
