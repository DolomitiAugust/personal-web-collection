import * as T from './vendor/three.module.min.js';
import {tailor,climb,limb} from './climber.js?v=18';

// Distances in metres in the ladder frame. The clip passes over the
// 97 × 78 mm crosspiece, from the near side. The load goes to the belt.
const V=(...args)=>new T.Vector3(...args);
const {PI,sin,cos,max,min}=Math,{smoothstep:ease,lerp}=T.MathUtils;
const chalk=0xede6d3,cloth=0xc4c0af,seam=0x868378,web=0x41454a,rubber=0x182028,
  steel=0x88969a,bright=0xd6dddc,brass=0xc29658,orange=0xf06821,signal=0xffbf53;

function glove(s,{bone,add,box,rod}){
  const pad=(t,x,y,z,w,h,d)=>add(new T.SphereGeometry(1,10,7).scale(w,h,d),t,x,y,z);
  const hand=bone();
  pad(seam,-.13,.046,0,.057,.04,.053);
  pad(cloth,-.099,.043,0,.067,.04,.06);
  pad(web,-.093,.024,0,.055,.018,.056);
  pad(chalk,-.094,.065,0,.049,.021,.051);
  // Sewn reinforcement, cuff cinch and captive slide buckle.
  box(seam,-.125,.081,0,.027,.008,.072);
  box(web,-.125,.085,0,.022,.0045,.069);
  box(steel,-.125,.088,0,.025,.004,.038);
  box(rubber,-.125,.09,0,.019,.003,.032);
  box(orange,-.125,.092,0,.014,.003,.028);
  for(let i=-1;i<=1;i++)box(brass,-.125+.004*i,.0938,0,.0013,.001,.022);
  for(const d of [-1,1]){
    for(let i=0;i<6;i++)box(chalk,-.125+d*.008,.0876,s*(.019+i*.0026),.001,.001,.0016);
    rod(seam,[-.137,.065,d*.042],[-.115,.049,d*.055],.004);
  }
  for(let i=0;i<4;i++){
    const z=s*(i-1.5)*.027;
    pad(seam,-.073,.067,z,.035,.014,.0143);
    pad(cloth,-.073,.069,z,.035,.014,.0135);
    for(let j=0;j<4;j++)pad(chalk,-.097+j*.009,.079,z,.004,.0056,.012);
  }
  const thumb=bone();
  pad(seam,0,0,0,.025,.024,.025);
  rod(cloth,[0,0,0],[.004,-.027,-s*.023],.021);
  pad(chalk,.004,-.026,-s*.023,.021,.021,.021);
  rod(web,[.004,-.027,-s*.023],[.009,-.06,-s*.022],.018);
  rod(cloth,[.004,-.027,-s*.023],[.008,-.05,-s*.022],.019);
  pad(rubber,.009,-.06,-s*.022,.018,.016,.017);
  for(let j=0;j<3;j++)pad(seam,-.011,-.019-j*.006,-s*.022,.006,.004,.016);
  // Four independently timed knuckle chains. The last two joints
  // wrap around the far edge, with ribbed pads on the contact face.
  const fingers=bone(),digits=[];
  for(let i=0;i<4;i++){
    const r=.0134-.00046*i;
    digits.push([.041,.044,.038,[.03,.036,.026,.017][i]].map((l,k)=>{
      const part=bone();
      pad(k===0?chalk:web,0,0,0,r*1.03,r*1.02,r);
      add(new T.CylinderGeometry(r*.92,r,l,12).rotateZ(-PI*.5),k===3?web:cloth,l*.5,0,0);
      pad(k===3?web:chalk,l*.47,r*.58,0,l*.51,r*.54,r*.85);
      pad(rubber,l*.53,-r*.74,0,l*.51,r*.34,r*.79);
      if(k===3)pad(rubber,l,0,0,r,r*.95,r*.95);
      else for(let j=0;j<3;j++)pad(j===1?seam:cloth,.002+j*.004,r*.9,0,.0025,.0038,r*.77);
      return {part,l};
    }));
  }
  return {hand,fingers,thumb,digits};
}

function curl(g,s,opening,order,holding){
  const h=g.hand,Q=h.quaternion;
  const q=new T.Quaternion(),axis=V(0,0,1);
  const point=(x,y,z)=>V(x,y,z).applyQuaternion(Q).add(h.position);
  const thumb=opening[0];
  g.thumb.position.copy(point(-.135,.046,-s*(.033+.009*thumb)));
  g.thumb.quaternion.copy(Q);
  g.thumb.rotateX(s*thumb*.73);g.thumb.rotateZ(-thumb*.42);
  for(let i=0;i<4;i++){
    const a=opening[i+1],z=s*(i-1.5)*.027;
    const p=point(-.068,.042,z);
    const orient=Q.clone().multiply(q.setFromAxisAngle(V(0,1,0),-s*(i-1.5)*.071*a));
    const tight=(1-a)*order;
    const closed=[-.38-.069*tight,-.215-.075*tight,-1.21-.22*tight,-1.31-.40*tight];
    const angles=[.65,.61,.46,.33],grip=[-.45,-.64,-1.76,-2.84];
    g.digits[i].forEach(({part,l},k)=>{
      const angle=lerp(lerp(closed[k],grip[k],holding),angles[k],a);
      part.position.copy(p);
      part.quaternion.copy(orient).multiply(q.setFromAxisAngle(axis,angle));
      p.add(V(l,0,0).applyQuaternion(part.quaternion));
    });
  }
}

function hardware({bone,add,box,pad,rod}){
  const tube=(c,r,path)=>add(new T.TubeGeometry(
    new T.CatmullRomCurve3(path.map(a=>V(...a))),48,r,14),c,0,0,0);
  const collar=(c,x,y,z,r,h)=>add(new T.CylinderGeometry(r,r,h,24),c,x,y,z);
  const ring=(c,x,y,z,r,d)=>add(new T.TorusGeometry(r,d,10,32),c,x,y,z);
  const belt=bone();
  box(web,-.427,-.736,.117,.039,.072,.099);
  box(steel,-.408,-.736,.117,.013,.065,.081);
  box(rubber,-.397,-.736,.117,.014,.045,.065);
  // Captive belt cradle supports the heavy connector until pickup.
  rod(web,[-.399,-.736,.126],[-.233,-.677,.132],.017);
  rod(brass,[-.246,-.69,.113],[-.246,-.69,.165],.009);
  rod(web,[-.246,-.69,.113],[-.246,-.647,.113],.008);
  tube(bright,.006,[[-.393,-.73,.095],[-.372,-.713,.095],[-.367,-.706,.117],[-.372,-.713,.139],[-.393,-.73,.139]]);
  for(const d of [-1,1])pad(brass,-.398,-.736,.117+d*.032,.005,.006,.006);
  const spine=bone();
  // The spine carries a sliding safety and a separate lower eye.
  tube(steel,.0125,[[.101,.057,0],[.095,.059,0],[.083,.062,0],[-.041,.062,0],
    [-.057,.048,0],[-.057,-.106,0],[-.047,-.131,0],[-.023,-.14,0],
    [.072,-.106,0],[.095,-.091,0],[.101,-.071,0]]);
  collar(bright,-.057,-.04,0,.014,.116);
  collar(rubber,-.057,-.04,0,.0146,.087);
  for(let i=0;i<15;i++)collar(i%4?web:seam,-.057,-.08+i*.0055,0,.0157,.0027);
  for(const y of [.018,-.099])collar(brass,-.057,y,0,.016,.009);
  ring(bright,-.039,-.161,0,.022,.008);
  ring(seam,-.039,-.161,0,.022,.004);
  rod(steel,[-.056,-.098,0],[-.094,-.091,.018],.013);
  rod(steel,[-.094,-.091,.018],[-.094,-.091,.132],.012);
  rod(web,[-.094,-.091,.023],[-.094,-.091,.127],.015);
  for(const z of [.018,.13])rod(brass,[-.094,-.091,z],[-.094,-.091,z+.006],.017);
  for(const y of [.057,-.073]){
    rod(steel,[.101,y,-.016],[.101,y,.016],.016);
    rod(brass,[.101,y,-.017],[.101,y,.017],.009);
    rod(web,[.101,y,-.018],[.101,y,.018],.005);
  }
  const gate=bone();
  collar(bright,0,.058,0,.0089,.117);
  collar(rubber,0,.051,0,.012,.066);
  collar(orange,0,.054,0,.0126,.053);
  for(let i=0;i<6;i++)collar(brass,0,.033+.008*i,0,.013,.003);
  const lock=bone();
  collar(steel,0,0,0,.019,.048);
  collar(orange,0,0,0,.0205,.04);
  collar(web,0,.012,0,.0208,.006);
  for(let i=0;i<24;i++){
    const a=2*PI*i/24;
    collar(i%3?orange:signal,.0203*cos(a),-.006,.0203*sin(a),.0016,.021);
  }
  return {belt,spine,gate,lock};
}

// Braided fall line. Transport each section of the braid along the
// changing curve. The dye pattern stays fixed to the same fibres.
function tether(parent){
  const n=80,m=16,indices=[],pts=[],tints=[];
  const warp=new T.Color(0xd8611e),weft=new T.Color(0xf5ad50),black=new T.Color(web);
  for(let i=0;i<=n;i++)for(let j=0;j<m;j++){
    const a=i*m+j,b=i*m+(j+1)%m;
    if(i<n)indices.push(a,b,a+m,b,b+m,a+m);
    const c=(i+j)%8<2?black:(i-j+16)%4===0?weft:warp;
    pts.push(0,0,0);tints.push(c.r,c.g,c.b);
  }
  const geo=new T.BufferGeometry();
  const pos=new T.Float32BufferAttribute(pts,3).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',pos);geo.setIndex(indices);
  geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.83}));
  mesh.frustumCulled=false;
  const curve=new T.CatmullRomCurve3(Array.from({length:8},()=>V()));
  const center=V(),axis=V(),normal=V(),binormal=V(),v=V();
  parent.add(mesh);
  return (end,drift,swing)=>{
    const [a,b,c,d,e,f,g,h]=curve.points;
    a.set(-.383,-.72,.123+drift);
    b.set(-.353,-.702,.118+drift);
    h.copy(end).add(V(-.039,-.178,0));
    g.copy(h).add(V(-.012,-.029,0));
    const slack=max(0,.58-b.distanceTo(g));
    c.copy(b).lerp(g,.25);d.copy(b).lerp(g,.55);
    e.copy(b).lerp(g,.76);f.copy(b).lerp(g,.94);
    c.y-=.073+.36*slack;d.y-=.116+.44*slack;e.y-=.124+.31*slack;f.y-=.066+.14*slack;
    d.z-=.026+swing;e.z-=.018+swing;
    normal.set(0,0,1);
    for(let i=0;i<=n;i++){
      curve.getPoint(i/n,center);curve.getTangent(i/n,axis);
      binormal.crossVectors(axis,normal).normalize();
      normal.crossVectors(binormal,axis);
      for(let j=0;j<m;j++){
        const theta=2*PI*j/m,r=.0065+.00032*cos((j-i)*PI*.5);
        v.copy(center).addScaledVector(normal,r*cos(theta)).addScaledVector(binormal,r*sin(theta));
        pos.setXYZ(i*m+j,v.x,v.y,v.z);
      }
    }
    pos.needsUpdate=true;
    geo.computeVertexNormals();
  };
}

// Fastening and unfastening follow the same trajectory in reverse.
// The hinge swings below the bar, then closes behind it. Only after
// the gate is home can the keeper turn and cover the red witness band.
function fasten(t,y,fittings,drift){
  const {belt,spine,lock,gate}=fittings;
  const u=t<=80?t:t<112?52+(112-t)*1.24:52-(t-112)*2.4;
  const e=(a,b)=>ease(u,a,b),lift=e(44,47.5),insert=e(47.5,50.55);
  const close=e(50.55,51.55),secure=e(51.42,52),open=e(44.5,47)*(1-close);
  const stow=1-lift;
  belt.position.z=drift;
  spine.position.set(-.181*(1-insert),lerp(-.557,y-.008*secure,lift),.142+drift*stow);
  gate.position.copy(spine.position).add(V(.101,-.073,0));
  gate.rotation.z=-open*PI*.5;
  lock.position.copy(spine.position).add(V(-.057,-.066+.041*secure,0));
  lock.rotation.y=4.16*secure;
  return u;
}

function poseArm(side,pose,bar,drift,spine,u){
  const {s,arm,sleeve,elbow,grip:g}=side,{time:t}=pose;
  const h=g.hand;
  // Recover the opening angle from the shared ladder gait. At rest
  // the four fingertips leave in sequence, little finger first.
  const base=T.MathUtils.clamp(g.fingers.quaternion.angleTo(h.quaternion)/.95,0,1);
  const opening=[base,base,base,base,base];
  const reach=ease(t,5,8)*(1-ease(t,119,120));
  const advance=ease(t,8,10.4)*(1-ease(t,118.2,119));
  const rest=ease(t,10.4,12)*(1-ease(t,117.6,118.2));
  const tight=ease(t,24,28)*(1-ease(t,113,117));
  let holding=0;
  if(reach>0){
    h.position.x=lerp(h.position.x,.075,advance);
    h.position.y=lerp(h.position.y,bar+.045+(s>0?.044*(1-rest):0),reach);
    h.position.z=lerp(h.position.z,s*.132,reach);
    h.quaternion.slerp(new T.Quaternion(),reach);
    for(let i=0;i<5;i++)opening[i]*=1-rest;
    const tremor=pose.still?0:sin(t*29+s)*.0013*(ease(t,23,26)-ease(t,29,33));
    h.position.y+=tremor;
    for(let i=0;i<5;i++)opening[i]+=.38*rest*(ease(t,15,21)-ease(t,24+i*.24,27+i*.24));
    if(s>0){
      const grip=ease(u,41.5,43.6)-ease(u,52.17,53.35);
      const retract=ease(u,37.9,39.9)-ease(u,54.22,55.45);
      const take=ease(u,39.8,42)-ease(u,53.25,54.23);
      const clear=ease(u,37.45,38.35)-ease(u,54.9,55.65);
      holding=grip;
      for(let i=0;i<5;i++){
        const delay=(4-i)*.49;
        const release=ease(u,35+delay,35.96+delay)-ease(u,55.26+delay*.45,56.08+delay*.45);
        opening[i]+=rest*release*(1-grip);
      }
      const back=ease(u,52.22,53.05);
      const palm=spine.position.clone().add(V(-.065-back*.104,-.066,.08+back*.092));
      const out=ease(u,38.2,39.9)*(.15+.031*retract);
      const sweep=V(.075-.258*retract,bar+.045+.034*clear+tremor,.132+out);
      h.position.lerp(sweep.lerp(palm,take),rest);
      const angle=new T.Euler(-.16*retract*(1-take),.25*retract*(1-take),-.66*retract+.65*take);
      h.quaternion.slerp(new T.Quaternion().setFromEuler(angle),rest);
    }
  }
  if(t>=142.8){
    const brace=s<0?ease(t,142.8,144.7):ease(t,145.1,145.48);
    const exit=ease(t,s<0?145:145.48,146.2);
    h.position.x-=.068*brace*exit+.235*exit;
    h.position.y+=.055*brace-.45*ease(t,145.9,146.6);
    for(let i=0;i<5;i++)opening[i]=max(opening[i],brace);
  }
  if(t>=157){
    // In free fall bring up an open palm to brace for the turn under
    // the balcony. Its lip stays out of reach throughout the arc.
    const ready=s>0?ease(t,158,162.3)-ease(t,165,168.2):0;
    h.position.set(-.24+.273*ready,-.605+.566*ready,s*(.375-.154*ready));
    h.rotation.set(-s*(.28+.47*ready),.34*ready,-1.21+1.74*ready);
    for(let i=0;i<5;i++)opening[i]=.44+.4*ready-.032*i;
  }
  curl(g,s,opening,tight,holding);
  const wrist=V(-.145,.05,0).applyQuaternion(h.quaternion).add(h.position);
  limb(V(-.532,-.295+.13*wrist.y,s*.24+drift),wrist,V(-.17,-.69,s*.92),.329,arm,sleeve,elbow);
}

export function dawnGear(scene,camera){
  let suit,line;
  const basis=new T.Matrix4();
  return p=>{
    const free=p&&p.time>=157&&p.time<=169;
    if(!p||p.time>146.65&&!free){
      if(suit)suit.mesh.visible=false;
      return;
    }
    if(!suit){
      suit=tailor(scene,{glove,hardware});
      line=tether(suit.mesh);
      suit.mesh.name='Alpha · belay and locking connector';
    }
    const {mesh,trunk,sides,bones,fittings}=suit;
    mesh.visible=true;
    mesh.position.copy(p.origin);
    if(free)mesh.position.copy(p.eye).addScaledVector(p.forward,.00046);
    else if(p.kind==='lip'){
      const off=p.eye.clone().sub(p.origin).addScaledVector(p.forward,.00046);
      mesh.position.addScaledVector(off,ease(p.time,145.56,146.4));
    }
    mesh.quaternion.setFromRotationMatrix(basis.makeBasis(p.forward,p.up,p.right));
    const t=p.time,bar=(p.index-Math.round(p.index))*p.pitch;
    const pose={...p,rung:p.index,remaining:p.distance,speed:free?4:p.kind==='lip'?0:p.speed};
    const drift=t>=120&&t<145?p.eye.clone().sub(p.origin).dot(p.right)*1000:0;
    trunk.position.set(-.575,-.869,drift);
    const u=fasten(t,bar,fittings,drift);
    for(const side of sides){
      climb(side,pose,drift);
      const plant=ease(t,1,5)*(1-ease(t,116,120));
      if(plant){
        const {s,boot,thigh,shin,knee}=side;
        boot.position.lerp(V(-.135,bar-(s>0?2:3)*p.pitch+.039,s*.168),plant);
        const ankle=boot.position.clone().add(V(0,.165,0));
        limb(V(-.54,-.778,s*.114),ankle,V(.52,.1,s*.92),.433,thigh,shin,knee);
      }
      poseArm(side,pose,bar,drift,fittings.spine,u);
    }
    for(const part of bones)part.updateMatrixWorld();
    line(fittings.spine.position,drift,p.still?0:.006*sin(t*1.85));
  };
}
