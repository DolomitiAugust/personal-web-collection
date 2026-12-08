import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { addSurfaceGrain } from './room.js';
import { addBalconyLaundry } from './balcony-laundry.js';

const x0 = -0.46, x1 = 1.56, z0 = 1.62, z1 = 3.72, height = 2.68;
const vanityTop=.865, splashHeight=.240;
const cube = new THREE.BoxGeometry(1, 1, 1);
const v = (x,y,z) => new THREE.Vector3(x,y,z);
const up = v(0,1,0);
const surface = (color, roughness=0.75, metalness=0) => new THREE.MeshStandardMaterial({color, roughness, metalness});
const m = {
  plaster:surface('#968c7e'), soffit:surface('#d9d7cc'), concrete:surface('#8c8e88'),
  tile:[surface('#c7c8c4',0.55),surface('#cdceca',0.54),surface('#c9ccca',0.53)],
  mortar:surface('#818381'), trim:surface('#aeb3ae'), granite:surface('#e9ebea',0.25),
  ceramic:surface('#f4f1e6',0.19), drain:surface('#a8afaf',0.27,0.64), chrome:surface('#c1c6c3',0.27,0.64),
  cavity:surface('#333936',0.74), gasket:surface('#575852',0.81),
  rail:surface('#424644',0.50,0.48), slat:surface('#967c63'),
  warm:surface('#e5d69f'), cotton:surface('#ddd9c7'), greyTowel:surface('#b4b3ac'),
  dark:surface('#494954'), green:surface('#cadbb9',.36), indigo:surface('#515f8d'),
  ice:surface('#67adbc',.44), basinInside:surface('#f1eee0',.18),
  charcoal:surface('#222426',.21), creamCup:surface('#c5bba9',.45),
  bristles:surface('#81ccc2',.7), cobalt:surface('#354781',.34),
  glass: new THREE.MeshStandardMaterial({color:'#6d7d8a',metalness:.09,roughness:.23,transparent:true,opacity:.72}),
  pink:surface('#b8888c',.49),
  wireBlue:surface('#54889d',.46,.15), enamel:surface('#e8e6dd',.47),
  capGreen:new THREE.MeshStandardMaterial({color:'#afd5ad',roughness:.18,transparent:true,opacity:.56,depthWrite:false}), tubeBlue:surface('#99aaba',.52),
};
m.basinInside.vertexColors=true;
addSurfaceGrain(m.plaster,'plaster',7,5,.26);
addSurfaceGrain(m.granite,'granite',3.5,3.5,.24);
addSurfaceGrain(m.chrome,'brushed',1.5,2,.20);
for(const tile of m.tile) addSurfaceGrain(tile,'outdoorTile',1,1,.23);
for(const cloth of [m.greyTowel,m.cotton,m.dark,m.warm]) {
  addSurfaceGrain(cloth,'woven',3,7,.32); cloth.side=THREE.DoubleSide;
}
function mesh(p,geo,mat,x=0,y=0,z=0) {
  const o=new THREE.Mesh(geo,mat);
  o.position.set(x,y,z); o.receiveShadow=true; o.castShadow=true; p.add(o); return o;
}
function box(p,mat,x,y,z,w,h,d) {
  if(mat===m.granite) {
    // Keep the flecks the same physical size on the shallow apron and the long splashback.
    const geo=new THREE.BoxGeometry(w,h,d), uv=geo.attributes.uv;
    const pos=geo.attributes.position, normal=geo.attributes.normal;
    for(let i=0;i<uv.count;i++){
      const a=Math.abs(normal.getX(i))>.8?pos.getZ(i)+z:pos.getX(i)+x;
      const b=Math.abs(normal.getY(i))>.8?pos.getZ(i)+z:pos.getY(i)+y;
      uv.setXY(i,a,b);
    }
    return mesh(p,geo,mat,x,y,z);
  }
  const o=mesh(p,cube,mat,x,y,z); o.scale.set(w,h,d); return o;
}
function rod(p,mat,a,b,r,steps=9) {
  const d=v(...b).sub(v(...a)), center=v(...a).addScaledVector(d,0.5);
  const o=mesh(p,new THREE.CylinderGeometry(r,r,d.length(),steps),mat);
  o.position.copy(center); o.quaternion.setFromUnitVectors(up,d.normalize());
  return o;
}
function turn(p,mat,x,y,z,profile,sx=1,sz=1,segments=36) {
  const geo=new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),segments);
  const o=mesh(p,geo,mat,x,y,z); o.scale.set(sx,1,sz); return o;
}
function curvedTube(p,mat,coords,r,segments=14) {
  const path=new THREE.CatmullRomCurve3(coords.map(c=>v(...c)));
  return mesh(p,new THREE.TubeGeometry(path,segments,r,7,false),mat);
}

function rounded(p,mat,x,y,z,w,h,d,r) {
  return mesh(p,new RoundedBoxGeometry(w,h,d,2,r),mat,x,y,z);
}
function labeled(p,name,x=0,y=0,z=0) {
  const group=new THREE.Group(); group.name=name; group.position.set(x,y,z); p.add(group); return group;
}

function shell(p,wall,ceiling) {
  const w=x1-x0,d=z1-z0,xc=(x0+x1)/2,zc=(z0+z1)/2;
  box(p,m.mortar,xc,-0.076,zc,w+0.045,0.102,d);
  const pitch=0.49;
  for(let i=0; i<Math.ceil(w/pitch); i++) for(let j=0; j<Math.ceil(d/pitch); j++) {
    const left=x0+i*pitch, right=Math.min(left+pitch,x1);
    const near=z0+j*pitch, far=Math.min(near+pitch,z1);
    box(p,m.tile[(i*5+j*7)%3],(left+right)/2,-0.022,(near+far)/2,right-left-0.003,0.016,far-near-0.003);
  }
  box(wall,m.plaster,x1+0.031,height/2,zc,0.062,height,d);
  box(wall,m.concrete,x1-0.007,0.035,zc,0.014,0.092,d);
  box(ceiling,m.soffit,xc,height+0.033,zc,w+0.07,0.066,d+0.025);
  box(ceiling,m.plaster,xc,height-0.085,z1-0.09,w,0.17,0.20);
  const mirrorWidth=1.69, mirrorBottom=vanityTop+splashHeight-.002, mirrorTop=1.9105;
  const mirrorHeight=mirrorTop-mirrorBottom, mirrorY=(mirrorTop+mirrorBottom)/2;
  box(wall,m.gasket,x1-0.006,mirrorY,2.71,0.012,mirrorHeight+0.009,mirrorWidth+0.009);
  // The reflection uses only the reconstructed scene. Reduced resolution keeps
  // this single planar pass affordable on phones.
  const mirror=new Reflector(new THREE.PlaneGeometry(mirrorWidth,mirrorHeight),{
    color:0xd7dbd6,textureWidth:512,textureHeight:384,clipBias:0.002,multisample:0,
  });
  // The page supplies the normal canvas backdrop. A mirror target needs its
  // own daylight colour where rays leave the model through the outer railing.
  const daylight = new THREE.Color(0xc9d8d9);
  const reflect = mirror.onBeforeRender;
  mirror.onBeforeRender = function(renderer, scene, ...args) {
    const background = scene.background;
    scene.background = background || daylight;
    try { reflect.call(this, renderer, scene, ...args); }
    finally { scene.background = background; }
  };
  mirror.name='Mirror'; mirror.rotation.y=-Math.PI/2;
  mirror.position.set(x1-0.016,mirrorY,2.71); wall.add(mirror);
  mirrorSpatter(wall,mirrorBottom,mirrorTop);
  for(const z of [2.71-mirrorWidth/2,2.71+mirrorWidth/2]) {
    box(wall,m.trim,x1-.013,mirrorY,z,.006,mirrorHeight,.003);
  }
  for(const y of [mirrorBottom+.065,mirrorTop-.065]) for(const z of [1.91,3.51]){
    rod(wall,m.gasket,[x1-.017,y,z],[x1-.022,y,z],.009,18);
    rod(wall,m.drain,[x1-.022,y,z],[x1-.024,y,z],.006,18);
  }
}

function ceramicBowl(p, x, y, z) {
  const sx=.142, sz=.211, drainRadius=.12;
  turn(p,m.ceramic,x,y,z,[[.12,-.153],[.34,-.149],[.65,-.122],[.91,-.065],[1.028,-.002],
    [1.047,.005],[1.052,.010],[1.043,.015],[1.012,.018],[.985,.015]],
  sx,sz,72);
  // The glazed inner wall has two openings: the drain and the overflow beneath the tap.
  const positions=[],uv=[],colors=[],indices=[];
  function vertex(a,r) {
    const height=-.137+.152*Math.pow(r/.985,2.1);
    positions.push(sx*r*Math.cos(a),height,sz*r*Math.sin(a));
    uv.push(a/(Math.PI*2)+.5,r);
    // The photo shows a warm deposit on the outer side and a fine tide line under the rim.
    const outerSide=Math.pow(Math.max(0,.5+.5*Math.cos(a-1.9)),3);
    const fleck=.68+.32*Math.sin(a*51+r*71)*Math.cos(r*44-a*38);
    const deposit=outerSide*Math.exp(-Math.pow((r-.69)/.32,2))*fleck;
    const rim=.52*Math.exp(-Math.pow((r-.91)/.055,2))*(.5+.5*Math.cos(a+1.6));
    const shade=.82+.18*r*r;
    colors.push(shade*(1-.018*deposit-.075*rim),shade*(1-.19*deposit-.13*rim),shade*(1-.41*deposit-.30*rim));
    return positions.length/3-1;
  }
  const angleSpan=.072, lo=.787, hi=.875;
  const angles=[-Math.PI,-angleSpan,angleSpan,Math.PI];
  const radii=[drainRadius,lo,hi,.985];
  for(let ia=0;ia<3;ia++) for(let ir=0;ir<3;ir++) {
    if(ia===1&&ir===1) continue;
    const na=ia===1?8:60, nr=ir===0?25:(ir===1?7:9);
    const start=positions.length/3;
    for(let j=0;j<=nr;j++) for(let i=0;i<=na;i++) {
      vertex(THREE.MathUtils.lerp(angles[ia],angles[ia+1],i/na),THREE.MathUtils.lerp(radii[ir],radii[ir+1],j/nr));
      if(i<na&&j<nr) {
        const a=start+j*(na+1)+i,b=a+1,c=a+na+1;
        indices.push(a,b,c,b,c+1,c);
      }
    }
  }
  const center=(lo+hi)/2, half=(hi-lo)/2, ring=[];
  for(let i=0;i<40;i++) {
    const theta=Math.PI*2*i/40, ca=Math.cos(theta), sn=Math.sin(theta);
    const scale=1/Math.max(Math.abs(ca),Math.abs(sn));
    const outer=vertex(angleSpan*ca*scale,center+half*sn*scale);
    const inner=vertex(angleSpan*.84*ca,center+half*.65*sn);
    ring.push([outer,inner]);
  }
  for(let i=0;i<ring.length;i++) {
    const [a,b]=ring[i], [c,d]=ring[(i+1)%ring.length];
    indices.push(a,c,b,b,c,d);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); geo.setIndex(indices); geo.computeVertexNormals();
  mesh(p,geo,m.basinInside,x,y,z).name='Undermount oval washbasin';
  const overflow=mesh(p,new THREE.SphereGeometry(1,16,9),m.cavity,x+sx*center+.006,y-.031,z);
  overflow.scale.set(.0055,.014,.021);
  turn(p,m.drain,x,y-.136,z,[[.014,0],[.025,.002],[.027,.004],[.024,.005],[.015,.005]],1,1,36).name='Recessed basin waste';
  turn(p,m.cavity,x,y-.135,z,[[.015,0],[0,0]],1,1,24);
  for (const offset of [-.006,.006]) {
    rod(p,m.drain,[x-.012,y-.132,z+offset],[x+.012,y-.132,z+offset],.0014,6);
  }
}

function mixer(p,x,y,z) {
  const tap=labeled(p,'Single-lever basin mixer',x,y,z);
  turn(tap,m.chrome,0,0,0,[[.026,0],[.027,.004],[.026,.008],[.019,.012],[.018,.115],[.016,.122],[0,.122]],1,1,32);
  const spout=rounded(tap,m.chrome,-.049,.094,0,.115,.024,.037,.006);
  spout.rotation.z=.095;
  rod(tap,m.gasket,[-.097,.083,0],[-.097,.077,0],.010,16);
  rod(tap,m.drain,[-.097,.077,0],[-.097,.075,0],.0075,16);
  rod(tap,m.chrome,[0,.116,0],[0,.128,0],.012,22);
  rounded(tap,m.chrome,-.018,.130,0,.067,.009,.024,.004).rotation.z=.066;
}

function mintBottle(p,x,y,z) {
  const group=labeled(p,'Slim mint bottle with rounded cap',x,y,z);
  const body=turn(group,m.green,0,0,0,[[0,0],[.022,0],[.028,.002],[.033,.006],[.036,.012],
    [.037,.021],[.0375,.035],[.037,.066],[.036,.097],[.0355,.131],[.037,.158],
    [.0388,.178],[.039,.189],[.0384,.199],[.0364,.209],[.0331,.218],[.0285,.227],
    [.024,.234],[.021,.24],[.020,.245],[.020,.249],[.018,.251],[0,.251]],.90,1.03,40);
  // A shallow twist follows the moulded flank from the foot to the shoulder.
  const pos=body.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
    const h=pos.getY(i)/.251, a=Math.atan2(pos.getX(i),pos.getZ(i));
    const ripple=Math.pow(Math.sin(Math.PI*h),2)*Math.cos(a*2+h*4.1);
    pos.setX(i,pos.getX(i)*(1+.055*ripple));
    pos.setZ(i,pos.getZ(i)*(1-.038*ripple));
  }
  body.geometry.computeVertexNormals();
  turn(group,m.green,0,.247,0,[[.018,0],[.020,.001],[.020,.005],[.018,.007],
    [.012,.008],[.012,.015],[.010,.018],[0,.018]],1,1,32);
  const cap=turn(group,m.capGreen,0,.252,0,[[.019,0],[.0205,.002],[.021,.008],
    [.0208,.015],[.019,.023],[.016,.029],[.011,.0335],[.006,.036],[0,.037]],1,1,44);
  cap.name='Translucent pale green dome cap';
}

function squeezeTube(p,x,y,z,body,band,h) {
  turn(p,m.enamel,x,y,z,[[.014,0],[.014,.012],[.013,.017]],1,1,20);
  turn(p,body,x,y,z,[[.012,.013],[.017,.021],[.021,h*.5],[.024,h-.006],[.024,h-.002],[0,h]],.57,1,26);
  rounded(p,band,x-.0115,y+h*.48,z,.002,.027,.023,.0008);
  box(p,body,x,y+h,z,.013,.003,.049);
}

function wipingCloth(p,x,y,z) {
  const positions=[],uv=[],indices=[],cols=21,rows=10;
  for(let row=0; row<=rows; row++) for(let col=0; col<=cols; col++){
    const u=col/cols,t=row/rows;
    const fold=Math.sin(u*15+t*2.8);
    positions.push((u-.5)*.128+.012*Math.sin(t*5),.006+.012*(1+fold)*Math.sin(Math.PI*t)+.003*t,(t-.5)*.068+.011*Math.sin(u*8));
    uv.push(u,t);
    if(col<cols && row<rows){const i=row*(cols+1)+col; indices.push(i,i+cols+1,i+1,i+1,i+cols+1,i+cols+2);}
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3)); geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(indices); geo.computeVertexNormals();
  mesh(p,geo,m.cotton,x,y,z).name='Counter wiping cloth';
}

function seededNoise(seed) {
  return () => {seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
}

// Combine the individual drops into one drawable surface. Alpha at the different
// radii distinguishes a dry mineral edge from a damp patch on the polished stone.
function splashMarks(parent,name,material,spots,rings,project,uvAt) {
  const pos=[], uv=[], color=[], indices=[], slices=14;
  for(const [cx,cy,rx,ry,phase,intensity] of spots) {
    const first=pos.length/3;
    for(const [radius,opacity] of rings) {
      for(let k=0;k<slices;k++) {
        const a=k*Math.PI*2/slices, jitter=1+.13*Math.sin(3*a+phase)+.12*Math.sin(5*a-phase*.5);
        const x=cx+Math.cos(a)*rx*radius*jitter, y=cy+Math.sin(a)*ry*radius*jitter;
        pos.push(...project(x,y)); uv.push(...uvAt(x,y));
        color.push(1,1,1,opacity*intensity*(.86+.14*Math.cos(a+phase)));
      }
    }
    for(let row=0;row<rings.length-1;row++) for(let k=0;k<slices;k++){
      const a=first+row*slices+k,b=first+row*slices+(k+1)%slices;
      indices.push(a,b,a+slices,b,b+slices,a+slices);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(color,4));
  geo.setIndex(indices); geo.computeVertexNormals();
  const marks=mesh(parent,geo,material); marks.name=name; marks.castShadow=false; marks.receiveShadow=false;
  marks.renderOrder=2; return marks;
}

function mirrorSpatter(wall,bottom,top) {
  const random=seededNoise(1741), spots=[];
  for(let i=0;i<330;i++) {
    const z=1.9+1.64*Math.pow(random(),.55), y=bottom+.012+(top-bottom-.04)*Math.pow(random(),1.5);
    const r=.0009+.0031*Math.pow(random(),3);
    spots.push([z,y,r,r*(1+random()*.65),random()*7,.42+.56*random()]);
  }
  const residue=new THREE.MeshBasicMaterial({color:0xe2e1d7,transparent:true,depthWrite:false,vertexColors:true,side:THREE.DoubleSide});
  splashMarks(wall,'Dried spray on balcony mirror',residue,spots,[[.001,.05],[.61,.045],[.79,.23],[1,0]],
    (z,y)=>[x1-.0176,y,z],(z,y)=>[z,y]);
}

function counterMoisture(p,top,basinX,basinZ,cx,cz) {
  const random=seededNoise(6117),spots=[];
  for(let i=0;i<230;i++){
    const x=1.025+random()*.48, z=2.70+random()*.83;
    const r=.002+.021*Math.pow(random(),3),rx=r*(.65+random()*.8),rz=r*(1+random()*.6);
    const outside=Math.pow((x-basinX)/(.137+1.3*rx),2)+Math.pow((z-basinZ)/(.202+1.3*rz),2);
    if(outside<1 || x-rx*1.25<1.014 || x+rx*1.25>1.518)continue;
    spots.push([x,z,rx,rz,random()*9,.55+random()*.44]);
  }
  // Small pools collect just outside the oval cutout, especially towards the cups.
  for(let i=0;i<110;i++){
    const a=random()*Math.PI*2;
    if(Math.sin(a)>.2&&random()<.58)continue;
    const offset=.005+.021*random();
    const x=basinX+(.137+offset)*Math.cos(a), z=basinZ+(.202+offset)*Math.sin(a);
    const r=.002+.005*random(); spots.push([x,z,r,r*1.4,random()*8,.75]);
  }
  const wet=m.granite.clone(); wet.name='Wet polished black stone';
  wet.color.set('#6f7475');wet.roughness=.075;wet.vertexColors=true;wet.transparent=true;
  wet.depthWrite=false;wet.side=THREE.DoubleSide;
  splashMarks(p,'Wet stone around the tap and cups',wet,spots,[[.001,.86],[.58,.83],[.86,.62],[1,0]],
    (x,z)=>[x,top+.00055,z],(x,z)=>[z-cz,x-cx]);
}

function flexibleDrain(p,x,y,z) {
  const pipe=labeled(p,'Corrugated silver hose to floor');
  const floorX=1.343, floorZ=z+.211;
  const path=new THREE.CatmullRomCurve3([v(x,y,z),v(x+.001,y-.081,z),v(x+.008,.39,z+.046),
    v(x+.045,.184,z+.131),v(floorX,.073,floorZ-.011),v(floorX,.028,floorZ)]);
  const length=path.getLength(), ridges=Math.round(length/.009), steps=ridges*4, sides=14;
  const frames=path.computeFrenetFrames(steps,false), pos=[],uv=[],indices=[];
  for(let i=0;i<=steps;i++){
    const t=i/steps,c=path.getPointAt(t),r=.0168+.0024*Math.cos(t*Math.PI*2*ridges);
    for(let k=0;k<=sides;k++){
      const a=k*Math.PI*2/sides;
      const pt=c.clone().addScaledVector(frames.normals[i],r*Math.cos(a)).addScaledVector(frames.binormals[i],r*Math.sin(a));
      pos.push(pt.x,pt.y,pt.z);uv.push(k/sides,t);
      if(i<steps&&k<sides){const j=i*(sides+1)+k;indices.push(j,j+1,j+sides+1,j+1,j+sides+2,j+sides+1);}
    }
  }
  const geo=new THREE.BufferGeometry();geo.setIndex(indices);
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  mesh(pipe,geo,m.drain);
  turn(pipe,m.ceramic,floorX,-.014,floorZ,[[.037,0],[.037,.012],[.033,.017],[.030,.018]],1,1,32);
  turn(pipe,m.chrome,floorX,.003,floorZ,[[.030,0],[.030,.010],[.025,.014],[.024,.030],[.021,.031]],1,1,32);
  turn(pipe,m.enamel,x,y-.037,z,[[.022,0],[.025,.005],[.025,.026],[.021,.035]],1,1,28);
}

function perforatedInfuser(p,x,y,z) {
  const basket=labeled(p,'Perforated steel tea infuser in screw lid',x,y,z);
  turn(basket,m.charcoal,0,0,0,[[0,0],[.035,0],[.037,.004],[.037,.017],[.034,.020],[.031,.020],[.030,.007],[0,.007]],1,1,36);
  const bottom=.013,h=.046, segments=21,bands=7,positions=[],uv=[],indices=[];
  function point(a,t){
    const radius=.0275-.006*t+.0018*Math.sin(Math.PI*t);
    positions.push(radius*Math.cos(a),bottom+t*h,radius*Math.sin(a));
    uv.push(a/(Math.PI*2),t);
  }
  // Annuli in angle/height space leave real openings through the steel basket.
  for(let j=0;j<bands;j++) for(let i=0;i<segments;i++){
    const start=positions.length/3;
    for(const edge of [true,false])for(let k=0;k<8;k++) {
      const a=k*Math.PI/4,c=Math.cos(a),d=Math.sin(a);
      const r=edge ? .50/Math.max(Math.abs(c),Math.abs(d)) : .266;
      point((i+.5+c*r)*Math.PI*2/segments,(j+.5+d*r)/bands);
    }
    for(let k=0;k<8;k++){
      const a=start+k,b=start+(k+1)%8;
      indices.push(a,a+8,b,b,a+8,b+8);
    }
  }
  const geo=new THREE.BufferGeometry();geo.setIndex(indices);
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  const steel=m.drain.clone();steel.side=THREE.DoubleSide;steel.name='Perforated brushed steel';mesh(basket,geo,steel);
  turn(basket,m.drain,0,bottom+h,0,[[.0216,0],[.021,.002],[.015,.003],[0,.003]],1,1,28);
}

function electricBrush(p,x,y,z,lying) {
  const brush=labeled(p,lying?'White toothbrush laid across smoky cup':'Upright mint-tipped toothbrush',x,y,z);
  turn(brush,m.enamel,0,0,0,[[0,0],[.009,0],[.011,.004],[.0108,.067],[.0096,.097],
    [.005,.114],[.0035,.125],[.0028,.16],[.0028,.168],[0,.17]],1,1,22);
  rounded(brush,m.enamel,0,.165,0,.0075,.019,.0055,.0024);
  for(let i=0;i<6;i++){
    const tint=i===0||i===3?m.tubeBlue:m.bristles;
    rounded(brush,tint,-.0034,.158+i*.0027,0,.0045,.0024,.006,.0009);
  }
  if(lying) brush.rotation.x=-1.46;
  else {brush.rotation.z=-.074;brush.rotation.x=-.047;}
}

function cobaltBottle(p,x,top,z) {
  const bottle=labeled(p,'Waisted cobalt toiletry bottle',x,top,z);
  turn(bottle,m.cobalt,0,0,0,[[0,0],[.034,0],[.036,.005],[.037,.016],[.032,.102],
    [.023,.156],[.022,.216],[.024,.221],[0,.222]],.84,1,32);
  turn(bottle,m.cobalt,0,.222,0,[[.024,0],[.025,.003],[.025,.014],[.023,.022],[0,.023]],.84,1,32);
  rounded(bottle,m.indigo,-.002,.245,.003,.030,.004,.031,.0017);
  for(let row=0;row<6;row++){
    const w=row===0?.017:(row>3?.009:.013);
    box(bottle,m.ice,-.024,.052+.0073*row,0,.001,.0012,w);
  }
}

function vanityItems(p,top) {
  const travel=labeled(p,'Black open travel mug',1.215,top,2.265);
  turn(travel,m.charcoal,0,0,0,[[0,0],[.029,0],[.034,.005],[.035,.127],[.032,.132],
    [.032,.149],[.030,.150],[.028,.147],[.029,.028],[0,.024]],1,1,32);
  for(const y of [.135,.141])turn(travel,m.charcoal,0,y,0,[[.032,0],[.034,.001],[.034,.003],[.032,.004]],1,1,28);
  curvedTube(travel,m.charcoal,[[0,.112,.032],[0,.105,.047],[0,.077,.052],[0,.035,.045],[0,.034,.032]],.004,20);
  perforatedInfuser(p,1.128,top,2.262);
  const roll=labeled(p,'Dark cylindrical item beside red bag',1.057,top+.017,2.366);
  const darkItem=turn(roll,m.charcoal,0,0,0,[[0,-.064],[.014,-.064],[.017,-.057],[.017,.052],[.014,.061],[.011,.062],[0,.062]],1,1,22);
  darkItem.rotation.x=Math.PI/2;roll.rotation.y=-.16;

  const cup=labeled(p,'Beige handled toothbrush cup',1.437,top,2.478);
  turn(cup,m.creamCup,0,0,0,[[0,0],[.026,0],[.029,.003],[.034,.099],[.033,.103],[.030,.103],[.027,.009],[0,.009]],1,1,28);
  curvedTube(cup,m.creamCup,[[-.023,.079,-.017],[-.041,.077,-.029],[-.042,.039,-.03],[-.034,.021,-.023],[-.02,.024,-.016]],.004,21);
  electricBrush(cup,0,.01,0,false);

  mintBottle(p,1.435,top,2.586);
  squeezeTube(p,1.251,top,2.598,m.enamel,m.ice,.143);
  squeezeTube(p,1.45,top,2.71,m.pink,m.enamel,.131);
  squeezeTube(p,1.317,top,2.765,m.enamel,m.tubeBlue,.139);
  const razor=labeled(p,'White and aquamarine Y-shaped razor',1.263,top+.005,2.683);
  rounded(razor,m.enamel,-.017,.002,0,.057,.009,.018,.004);
  for(const side of [-1,1]) curvedTube(razor,m.ice,[[.003,.003,0],[.016,.005,side*.011],[.030,.008,side*.017]],.003,10);
  rounded(razor,m.ice,.032,.009,0,.012,.008,.042,.0035);
  box(razor,m.drain,.035,.013,0,.005,.001,.033);
  const glass=labeled(p,'Smoky blue rinsing cup',1.403,top,2.85);
  turn(glass,m.glass,0,0,0,[[0,0],[.024,0],[.028,.003],[.034,.089],[.034,.093],[.031,.093],
    [.031,.088],[.025,.009],[0,.009]],1,1,28);
  electricBrush(p,1.403,top+.094,2.936,true);
  cobaltBottle(p,1.454,top,2.958);
  wipingCloth(p,1.471,top,2.525);
}

function washstand(p) {
  const cx=1.283, cz=2.745, top=vanityTop, basinX=1.265, basinZ=3.115;
  const slabShape=new THREE.Shape();
  slabShape.moveTo(-0.842,-0.271); slabShape.lineTo(0.842,-0.271);
  slabShape.lineTo(0.842,0.271); slabShape.lineTo(-0.842,0.271); slabShape.closePath();
  const hole=new THREE.Path();
  hole.absellipse(basinZ-cz,basinX-cx,0.202,0.137,0,Math.PI*2,true,0);
  slabShape.holes.push(hole);
  const geo=new THREE.ExtrudeGeometry(slabShape,{depth:0.036,bevelEnabled:false,curveSegments:26});
  geo.applyMatrix4(new THREE.Matrix4().makeBasis(v(0,0,1),v(1,0,0),v(0,1,0)));
  mesh(p,geo,m.granite,cx,top-0.036,cz);
  box(p,m.granite,1.029,top-0.089,cz,0.029,0.167,1.681);
  box(p,m.granite,1.539,top+(splashHeight-.006)/2,cz,.024,splashHeight+.006,1.682).name='Black stone backsplash';
  for(const z of [cz-0.824,cz+0.824]){
    box(p,m.granite,cx,top-0.087,z,0.535,0.167,0.031);
    rod(p,m.chrome,[1.47,top-0.075,z],[1.50,top-0.28,z],0.010);
  }
  const bowlSeat=top-.044;
  ceramicBowl(p,basinX,bowlSeat,basinZ);
  mixer(p,1.468,top,basinZ);
  flexibleDrain(p,basinX,bowlSeat-.14,basinZ);
  counterMoisture(p,top,basinX,basinZ,cx,cz);
  vanityItems(p,top);
  addBalconyLaundry(p);
}

function textile(p,mat,cx,top,cz,width,length,folds,phase=0) {
  const pos=[],uv=[],idx=[];
  const cols=40,rows=14,sideVerts=(cols+1)*(rows+1);
  // Two faces drape over the hanger. Soft ridges and a scalloped hem break
  // the silhouette without textures or external images.
  for(let side=0;side<2;side++) {
    for(let j=0;j<=rows;j++) for(let i=0;i<=cols;i++) {
      const u=i/cols, t=j/rows, a=u*folds*2*Math.PI+phase;
      const y=top-t*(length-(side?0.06:0))+0.024*Math.cos(2*Math.PI*u)*t+0.009*Math.sin(a)*t;
      const x=cx+(u-0.5)*width*(0.83+0.17*t)+0.010*Math.sin(t*3+phase);
      const z=cz+0.014*Math.sin(a+.22*Math.sin(t*6+u*2))*(0.55+t)+0.012*(side?1:-1)+t*0.013;
      pos.push(x,y,z);
      uv.push(u,1-t);
      if(i<cols&&j<rows){
        const a0=side*sideVerts+j*(cols+1)+i,b=a0+1,c=a0+cols+1;
        if(side) idx.push(a0,c,b,b,c,c+1); else idx.push(a0,b,c,b,c+1,c);
      }
    }
  }
  for(let i=0;i<cols;i++) idx.push(i,i+sideVerts,i+1,i+1,i+sideVerts,i+sideVerts+1);
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); geo.setIndex(idx); geo.computeVertexNormals();
  return mesh(p,geo,mat);
}
function clothSheet(p,name,material,cols,rows,point) {
  const pos=[],uv=[],tint=[],indices=[];
  for(let row=0;row<=rows;row++) for(let col=0;col<=cols;col++){
    const u=col/cols, t=row/rows;
    const [x,y,z,shade=1]=point(u,t,row);
    pos.push(x,y,z); uv.push(u,1-t); tint.push(shade,shade,shade);
    if(col<cols && row<rows){
      const a=row*(cols+1)+col, b=a+1, c=a+cols+1;
      indices.push(a,b,c,b,c+1,c);
    }
  }
  const geo=new THREE.BufferGeometry(); geo.setIndex(indices);
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(tint,3)); geo.computeVertexNormals();
  const clothMat=material.clone(); clothMat.vertexColors=true;
  return Object.assign(mesh(p,geo,clothMat),{name});
}

function suspendedTowel(p,x,z,width,length,material,wire,phase,name) {
  const hanger=labeled(p,name,x,0,z);
  const y=2.155;
  // The hook wraps across the pole; the triangular shoulders span its length.
  curvedTube(hanger,wire,[[0,2.332,-.023],[0,2.354,-.016],[0,2.36,.002],
    [0,2.349,.018],[0,2.327,.017],[0,2.309,.004],[0,2.278,0]],.0025,20);
  const edge=width/2+.013;
  curvedTube(hanger,wire,[[0,2.279,0],[-.026,2.256,0],[-edge+.026,y+.032,0],[-edge,y+.015,0],
    [-edge+.007,y+.001,0],[-edge+.033,y,0]],.0028,23);
  curvedTube(hanger,wire,[[0,2.279,0],[.026,2.256,0],[edge-.026,y+.032,0],[edge,y+.015,0],
    [edge-.007,y+.001,0],[edge-.033,y,0]],.0028,23);
  rod(hanger,wire,[-edge+.032,y,0],[edge-.032,y,0],.0028,7);
  const panel=36, crown=8, ribbed=material===m.cotton;
  clothSheet(hanger,'Folded towel with woven end bands',material,36,2*panel+crown,(u,t,row)=>{
    let drop,radiusOffset,shoulder=0;
    const rear=row>panel+crown;
    if(row<panel) {drop=1-row/panel; radiusOffset=-.005;}
    else if(rear) {drop=(row-panel-crown)/panel; radiusOffset=.005;}
    else {
      const theta=Math.PI*(row-panel)/crown;
      drop=0; radiusOffset=-.005*Math.cos(theta); shoulder=.005*Math.sin(theta);
    }
    const a=u*Math.PI*2*3.3+phase, fraction=drop*(rear?1:.89);
    const sway=.011*Math.sin(a+drop*.6)*drop+.004*Math.sin(u*24+phase)*drop;
    const px=(u-.5)*width*(1+.032*drop)+.006*Math.sin(drop*2+phase)*drop;
    const py=y+shoulder-length*fraction+(.012*Math.sin(u*5+phase)+.008*Math.sin(a))*drop;
    const pz=radiusOffset*(1+2*drop)+sway+.004*Math.sin(a)*drop;
    const border=ribbed ? (drop>.95 ? .91 : 1) : ((drop>.80&&drop<.85)||(drop>.89&&drop<.94) ? .81 : 1);
    const rib=1-.046*(.5+.5*Math.cos(u*18*Math.PI));
    return [px,py,pz,border*(ribbed?rib:1)];
  });
}

function curtainHardware(p) {
  const rail=labeled(p,'Ceiling suspended drying rail');
  const rackZ=3.265, rackY=2.34;
  rod(rail,m.chrome,[x0+.102,rackY,rackZ],[x1-.087,rackY,rackZ],.013,24);
  for(const x of [x0+.31,x1-.33]) {
    turn(rail,m.chrome,x,height-.017,rackZ,[[.010,0],[.026,.006],[.032,.010],[.032,.017]],1,1,24);
    rod(rail,m.chrome,[x,rackY+.005,rackZ],[x,height-.016,rackZ],.008,14);
    rod(rail,m.drain,[x-.013,rackY,rackZ],[x+.013,rackY,rackZ],.015,20);
  }
  suspendedTowel(rail,.604,rackZ,.354,.813,m.cotton,m.wireBlue,.58,'Blue hanger and ribbed ivory towel');
  suspendedTowel(rail,.194,rackZ,.392,.897,m.greyTowel,m.enamel,1.82,'White hanger and grey bath towel');

  const track=labeled(p,'Slotted aluminium curtain track'), trackZ=3.585;
  const trackX=(x0+x1)/2, span=x1-x0-.10;
  box(track,m.trim,trackX,2.503,trackZ,span,.014,.027);
  for(const dz of [-.0115,.0115]){
    box(track,m.trim,trackX,2.491,trackZ+dz,span,.015,.004);
    box(track,m.chrome,trackX,2.485,trackZ+dz*.78,span,.003,.008);
  }
  for(const end of [-1,1]) box(track,m.enamel,trackX+end*(span/2-.006),2.495,trackZ,.012,.026,.031);
  const center=1.195, width=.41, top=2.432, pleats=8;
  for(let i=0;i<=pleats;i++) {
    const x=center+width*(i/pleats-.5);
    box(track,m.enamel,x,2.484,trackZ,.015,.011,.008);
    curvedTube(track,m.enamel,[[x,2.484,trackZ],[x,2.463,trackZ],
      [x,2.435,trackZ-.006],[x+.01,2.427,trackZ-.006],[x+.012,2.444,trackZ-.008]],.0027,12);
  }
  clothSheet(track,'Gathered cream curtain',m.warm,72,25,(u,t)=>{
    const phase=u*Math.PI*2*pleats;
    const x=center+(u-.5)*width*(1+.20*t)+.013*t;
    const y=top-2.17*t-.008*(1-Math.cos(phase))*(1-t)+.014*Math.sin(phase*.5)*t;
    const z=trackZ-.006-.023*(1-Math.cos(phase+.19*t*Math.sin(u*8)))-.015*t;
    const shade=t>.955 ? .91 : 1;
    return [x,y,z,shade];
  });
}

function outdoors(p) {
  const xc=(x0+x1)/2, width=x1-x0;
  box(p,m.concrete,xc,0.060,z1-0.065,width+0.015,0.164,0.145);
  box(p,m.trim,xc,0.150,z1-0.065,width+0.028,0.023,0.158);
  for(const y of [0.20,1.17]) rod(p,m.rail,[x0+0.015,y,z1-0.061],[x1-0.020,y,z1-0.061],y>1?0.017:0.008);
  for(let i=0;i<=16;i++) {
    const x=x0+0.026+(width-0.052)*i/16;
    rod(p,m.rail,[x,0.161,z1-0.061],[x,1.17,z1-0.061],(i===0||i===16)?0.012:0.0065,7);
  }
  // Partial vertical sun screen at the washstand end of the outer opening.
  for(let i=0;i<6;i++) box(p,m.slat,0.955+0.112*i,1.304,z1-0.033,0.035,2.284,0.047);
  curtainHardware(p);
  textile(p,m.dark,0.18,1.17,z1-0.068,0.105,0.34,2,0.41);
  textile(p,m.greyTowel,-0.30,1.17,z1-0.068,0.15,0.25,2,1.14);
}

export function makeBalcony() {
  const group=new THREE.Group(), sinkWall=new THREE.Group(), ceiling=new THREE.Group();
  group.name='Balcony'; sinkWall.name='Sink wall and mirror'; ceiling.name='Balcony roof';
  group.add(sinkWall,ceiling);
  shell(group,sinkWall,ceiling); washstand(group); outdoors(group);
  return {group,sinkWall,ceiling};
}
