// Chapter 33. A rotating survey sphere over a three-legged carriage.
// Local metres, +X towards the instrument. Rigid parts share geometry
// between visitors, while each set of three whiskers bends independently.
import * as T from './vendor/three.module.min.js';

const {cos,sin,PI,hypot,sqrt,max,min}=Math,turn=2*PI,third=turn/3;
const V=(...xyz)=>new T.Vector3(...xyz),up=V(0,1,0);
const soot=0x172222,slate=0x293839,olive=0x505649,bronze=0x855d38,
  gold=0xc39964,bone=0xc5bb9f,shale=0x887e61,pearl=0xf2e5c3;
let kit;

// Bake turned sockets, inset joints and shields into a single rigid link.
function shape(build){
  const pos=[],normals=[],rgb=[],idx=[],color=new T.Color();
  function add(g,tint,p=V(),axis=up){
    const start=pos.length/3,attr=g.attributes.position;
    const q=new T.Quaternion().setFromUnitVectors(up,axis);
    const v=V();
    for(let i=0;i<attr.count;i++){
      v.fromBufferAttribute(attr,i).applyQuaternion(q).add(p);
      color.set(typeof tint==='function'?tint(i):tint);
      pos.push(v.x,v.y,v.z);
      v.fromBufferAttribute(g.attributes.normal,i).normalize().applyQuaternion(q);
      normals.push(v.x,v.y,v.z);
      rgb.push(color.r,color.g,color.b);
    }
    for(const j of g.index.array)idx.push(j+start);
    g.dispose();
  }
  function lathe(rows,o=V(),axis=up,n=12){
    const profile=rows.map(([h,r])=>new T.Vector2(r,h));
    add(new T.LatheGeometry(profile,n),i=>rows[i%rows.length][2],o,axis);
  }
  function bead(o,r,tint,axis=up,height=r,n=10){
    add(new T.SphereGeometry(1,n,n>16?12:6).scale(r,height,r),tint,o,axis);
  }
  build(lathe,bead,add);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(idx);
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  return g;
}

function carapace(lathe,bead,add){
  bead(V(),.112,slate,up,.114,32);
  // The seam between neighbouring petals twists towards the crown.
  for(let i=0;i<3;i++){
    const a=third*i;
    for(const top of [true,false]){
      const surface=new T.PlaneGeometry(1,1,24,9);
      const p=surface.attributes.position,paint=[];
      for(let j=0;j<p.count;j++){
        const u=(j%25-12)/12,t=Math.floor(j/25)/9;
        const edge=Math.abs(u)===1||t===0||t===1;
        const b=top?.24+.5*Math.exp(-12*u*u):.065+.18*Math.exp(-12*u*u);
        const lat=(top?1:-1)*(b+(1.33-b)*t);
        const angle=a+(top?u:-u)*1.019+.19*t*t;
        const crease=Math.abs(u)>.73&&Math.abs(u)<.77;
        const r=edge?.115:crease?.116:.1195+.002*cos(u*PI);
        p.setXYZ(j,r*cos(lat)*cos(angle),r*sin(lat),r*cos(lat)*sin(angle));
        paint.push(edge?shale:crease?olive:top?(t>.84?shale:bone):(t>.76?slate:olive));
      }
      surface.computeVertexNormals();
      add(surface,j=>paint[j]);
    }
    const axis=V(cos(.275)*cos(a),sin(.275),cos(.275)*sin(a));
    // A recessed optical chamber, brass lips, dark annulus, iris and pupil.
    lathe([[.094,.055,soot],[.103,.053,slate],[.108,.049,olive],[.109,.048,gold],
      [.111,.046,bronze],[.111,.044,soot],[.117,.041,slate],[.119,.040,bronze],
      [.12,.039,gold],[.121,.037,shale],[.121,.035,soot],[.122,.03,slate],
      [.124,.0275,0x427976],[.127,.022,0x60b4ad],[.128,.020,0xbbdfcb],
      [.129,.017,0x68afa2],[.13,.015,0x092225],[.131,.001,0x061719]],V(),axis,28);
    const tangent=V(-sin(a),0,cos(a)),north=V().crossVectors(tangent,axis);
    for(let j=0;j<3;j++){
      const b=third*j+PI*.5;
      const p=axis.clone().multiplyScalar(.11).addScaledVector(tangent,.048*cos(b))
        .addScaledVector(north,.048*sin(b));
      bead(p,.0046,soot,axis,.0025);
      bead(p.addScaledVector(axis,.0016),.003,shale,axis,.002);
    }
    for(let j=0;j<3;j++){
      const b=j*third+.4;
      const p=axis.clone().multiplyScalar(.13).addScaledVector(north,.013*cos(b))
        .addScaledVector(tangent,.013*sin(b));
      bead(p,.0024,0xc9f3e7,axis,.0017,6);
      // Dark recessed slots on the lower jaw of each shell panel.
      const phi=a+(j-1)*.17;
      const gill=V(cos(phi)*.898,-.44,sin(phi)*.898).normalize();
      lathe([[.116,.008,soot],[.121,.007,shale],[.122,.005,bronze],
        [.122,.004,soot],[.121,.001,soot]],V(),gill,8);
    }
    const pin=V(cos(a+.79)*.79,.613,sin(a+.79)*.79).normalize();
    lathe([[.113,.014,soot],[.119,.013,bronze],[.121,.012,gold],
      [.126,.01,slate],[.128,.006,soot],[.128,0,soot]],V(),pin);
  }
  lathe([[.105,.035,soot],[.115,.032,bronze],[.116,.029,gold],
    [.119,.027,olive],[.121,.022,slate],[.122,.002,soot]],V(),up,24);
}

function parts(){
  const material=new T.MeshStandardMaterial({vertexColors:true,metalness:.26,roughness:.38});
  const shell=shape(carapace);
  const femur=shape((lathe,bead)=>{
    bead(V(),.032,slate);
    lathe([[0,.019,soot],[.018,.024,bronze],[.032,.027,gold],[.036,.027,shale],
      [.039,.024,soot],[.048,.022,olive],[.064,.023,bone],[.075,.023,pearl],
      [.132,.014,bone],[.138,.013,shale],[.14,.012,soot],[.171,.012,slate]]);
    bead(V(0,.172,0),.021,olive);
    lathe([[.162,.019,soot],[.167,.023,bronze],[.169,.024,gold],[.171,.023,slate],
      [.175,.023,soot],[.177,.024,bronze],[.181,.023,shale],[.184,.017,soot]]);
    for(const s of [-1,1]){
      lathe([[.043,.004,bronze],[.085,.0035,shale],[.13,.002,soot]],
        V(0,0,.029*s),V(0,.995,-s*.103).normalize(),6);
    }
  });
  const shin=shape((lathe)=>{
    lathe([[0,.016,slate],[.025,.015,soot],[.031,.015,gold],[.038,.015,bronze],
      [.041,.013,soot],[.047,.016,olive],[.061,.017,bone],[.067,.017,pearl],
      [.093,.014,bone],[.096,.014,shale],[.097,.014,soot],[.101,.014,soot],
      [.103,.015,bronze],[.108,.014,bone],[.141,.011,shale],[.147,.01,slate],[.19,.009,slate],
      [.194,.01,gold],[.203,.01,bronze],[.204,.009,soot],[.275,.005,slate],
      [.294,.006,soot]]);
    lathe([[.023,.003,bronze],[.107,.003,gold],[.174,.002,shale]],
      V(0,.005,.014),V(0,.999,-.044).normalize(),6);
  });
  const pad=shape((lathe)=>lathe([[0,.001,soot],[0,.018,soot],[.004,.019,slate],
    [.007,.016,bronze],[.009,.014,shale],[.011,.011,olive],[.016,.009,soot],[.019,.001,slate]]));
  return {material,shell,femur,shin,pad};
}

// Three continuously curved tactile organs. Rewrite one small vertex
// stream instead of allocating new curves and meshes for every sample.
function whiskers(root){
  const bands=24,n=6,count=3*(bands+1)*n;
  const points=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage);
  const normals=points.clone(),rgb=new T.BufferAttribute(new Float32Array(count*3),3);
  const color=new T.Color(),faces=[],geo=new T.BufferGeometry();
  for(let j=0;j<count;j++){
    const i=Math.floor(j/n)%(bands+1),k=j%n;
    color.set(i===bands?bone:i===bands-1?gold:i===bands-2?bronze:i%6===1?shale:slate);
    rgb.setXYZ(j,color.r,color.g,color.b);
    if(i<bands){
      const next=k===n-1?j-n+1:j+1;
      faces.push(j,next,j+n,next,next+n,j+n);
    }
  }
  geo.setAttribute('position',points);geo.setAttribute('normal',normals);
  geo.setAttribute('color',rgb);geo.setIndex(faces);
  geo.boundingSphere=new T.Sphere(V(0,.3,0),.58);
  const mesh=new T.Mesh(geo,kit.material);
  mesh.name='Tactile filaments';root.add(mesh);
  const a=V(),b=V(),c=V(),d=V(),radial=V(),side=V(),p=V(),axis=V(),u=V(),v=V(),dir=V();
  return (shell,time,inspect)=>{
    let j=0;
    for(let i=0;i<3;i++){
      const h=third*i+.79,w=time*2.3+i*4.7,branch=1-i;
      radial.set(cos(h)*.79,.613,sin(h)*.79).normalize().applyQuaternion(shell.quaternion);
      side.crossVectors(up,radial).normalize();
      a.copy(shell.position).addScaledVector(radial,.126);
      b.copy(a).addScaledVector(radial,.126).addScaledVector(up,.03+inspect*.05);
      c.copy(b).addScaledVector(radial,.087).addScaledVector(side,.058*sin(w*.7));
      c.y=.422+.044*cos(w);
      d.copy(c).addScaledVector(radial,.077+.031*sin(w*.6)).addScaledVector(side,.052*cos(w));
      d.y=.241+.09*sin(w);
      // Sweep over the knees and crown before reaching across the body.
      const span=hypot(d.x-shell.position.x,d.z-shell.position.z);
      const radialScale=(.382+.021*cos(.67*w))/span;
      d.x=shell.position.x+(d.x-shell.position.x)*radialScale;
      d.z=shell.position.z+(d.z-shell.position.z)*radialScale;
      c.lerp(p.set(.281,.49+.037*cos(w),branch*.116),inspect);
      d.lerp(p.set(.418+.008*cos(3*w),.32+.056*branch+.025*sin(w),branch*.062+.014*cos(w)),inspect);
      const lift=sqrt(sin(PI*inspect));
      d.y+=lift*(.538-d.y);
      c.y+=lift*(.532-c.y);
      u.copy(side);
      for(let k=0;k<=bands;k++,j+=n){
        const t=k/bands,s=1-t;
        p.copy(a).multiplyScalar(s*s*s).addScaledVector(b,3*s*s*t)
          .addScaledVector(c,3*t*t*s).addScaledVector(d,t*t*t);
        axis.copy(a).multiplyScalar(-s*s).addScaledVector(b,s*s-2*s*t)
          .addScaledVector(c,2*s*t-t*t).addScaledVector(d,t*t).normalize();
        v.crossVectors(axis,u).normalize();u.crossVectors(v,axis);
        const radius=k===bands?.00045:k===bands-1?.006:.0029+.0031*s*s;
        for(let l=0;l<n;l++){
          dir.copy(u).multiplyScalar(cos(l*turn/n)).addScaledVector(v,sin(l*turn/n));
          normals.setXYZ(j+l,dir.x,dir.y,dir.z);
          points.setXYZ(j+l,p.x+dir.x*radius,p.y+dir.y*radius,p.z+dir.z*radius);
        }
      }
    }
    points.needsUpdate=normals.needsUpdate=true;
  };
}

export function spider(){
  kit??=parts();
  const root=new T.Group();
  root.name='Inspector';
  function rigid(geo,name){
    const m=new T.Mesh(geo,kit.material);m.name=name;
    root.add(m);return m;
  }
  const shell=rigid(kit.shell,'Three eyes');
  const legs=[0,1,2].map(i=>({
    ray:V(cos(PI+i*third),0,sin(PI+i*third)),
    upper:rigid(kit.femur,'Femur'),lower:rigid(kit.shin,'Shin'),pad:rigid(kit.pad,'Pad')
  }));
  const feel=whiskers(root);
  const hip=V(),ankle=V(),knee=V(),direction=V(),bend=V();
  function link(mesh,p,q,length){
    direction.subVectors(q,p);
    mesh.position.copy(p);
    mesh.scale.y=direction.length()/length;
    mesh.quaternion.setFromUnitVectors(up,direction.normalize());
  }
  function pose(time=0,distance=0,speed=0,inspect=0,pivot=0,spin=0){
    inspect=min(1,max(0,inspect));
    const turning=Math.abs(spin)>0;
    const phase=turning?Math.abs(pivot)/.78:distance/.267;
    const moving=min(1,turning?Math.abs(spin)*1.5:Math.abs(speed)*6);
    const shift=sin(time*1.17)*(.93-.76*inspect)+.165*sin(time*2.74);
    shell.position.set(.023*inspect,.295-.016*inspect+.005*moving*cos(3*turn*phase),
      .004*moving*sin(turn*phase));
    shell.rotation.set(.037*cos(time),shift,-.09*inspect+.032*sin(2.1*time));
    for(let i=0;i<3;i++){
      const {ray,upper,lower,pad}=legs[i];
      hip.copy(shell.position).addScaledVector(ray,.092);
      hip.y-=.046;
      // At most one leg swings at once. In stance the longitudinal
      // displacement exactly cancels the translation of the carriage.
      const cycle=phase+i/3,t=cycle-Math.floor(cycle),s=max(0,3*t-2);
      const step=1/3-t+s*s*(3-2*s);
      pad.position.copy(ray).multiplyScalar(.313);
      if(turning)pad.position.applyAxisAngle(up,-Math.sign(spin)*.78*step*moving);
      else pad.position.x+=.267*step*moving;
      pad.position.y=.043*sin(PI*s)**2*moving;
      ankle.copy(pad.position);ankle.y+=.013;
      direction.subVectors(ankle,hip);
      const d=direction.length(),h=(d*d+.172**2-.294**2)/(2*d);
      direction.multiplyScalar(1/d);
      bend.copy(up).addScaledVector(direction,-direction.y).normalize();
      knee.copy(hip).addScaledVector(direction,h)
        .addScaledVector(bend,sqrt(max(0,.172**2-h*h)));
      link(upper,hip,knee,.172);
      link(lower,knee,ankle,.294);
    }
    feel(shell,time,inspect);
  }
  pose(0,0,0,0);
  return {root,pose};
}
