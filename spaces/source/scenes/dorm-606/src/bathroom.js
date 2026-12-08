import { bathroomDoor } from './bath-door.js';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const left = -1.56, right = -.46, rear = 1.62, front = 3.72, height = 2.62;
const {start:doorStart, end:doorEnd} = bathroomDoor;
const doorTop = 2.025;
const wcX = -1.01, wcZ = 2.20;
const cube = new THREE.BoxGeometry(1,1,1);
const cyl = new THREE.CylinderGeometry(1,1,1,16);
const sphere = new THREE.SphereGeometry(1,18,12);
const yAxis = new THREE.Vector3(0,1,0);
const v = (x,y,z) => new THREE.Vector3(x,y,z);
const mat = (color,roughness=.66,metalness=0) => new THREE.MeshStandardMaterial({color,roughness,metalness});
const m = {
  wall:mat('#cac5b4'), joint:mat('#aba99f'), wallTile:mat('#e6e2d4',.37),
  floorJoint:mat('#777b77'), floorTile:mat('#acafaa',.57),
  base:mat('#3e4140'), porcelain:mat('#eeeee6',.25), inner:mat('#d7d9cf',.23),
  water:mat('#646b64',.20), chrome:mat('#aaafab',.23,.63), steel:mat('#767d78',.39,.46),
  white:mat('#e4e5dd',.44), lightGray:mat('#b5bab3'), black:mat('#393d3d',.54),
  occlusion:mat('#343937'), screen:mat('#a4aea6',.38), plastic:mat('#b7b2a0'),
  hook:mat('#f5f1db',.44), ochre:mat('#cfac5b'), bin:mat('#a3a8a5',.52),
  roof:mat('#d1d1c7',.65), vent:mat('#c8bea0',.68)
};
m.screen.transparent=true; m.screen.opacity=.91;

// Glazed wall tiles are nearly uniform; the bathroom floor has a visibly
// cloudier grey finish. Generate its subtle variation without a photo asset.
function ceramicGrain() {
  const n=96, pixels=new Uint8Array(n*n*4);
  let seed=0x7a97;
  const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
  const field=Array.from({length:10*10},random);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const u=x/n*10,v=y/n*10,i=Math.floor(u),j=Math.floor(v);
    const a=u-i,b=v-j,t=a*a*(3-2*a),s=b*b*(3-2*b);
    const sample=(dx,dy)=>field[((j+dy)%10)*10+(i+dx)%10];
    const cloud=THREE.MathUtils.lerp(THREE.MathUtils.lerp(sample(0,0),sample(1,0),t),
      THREE.MathUtils.lerp(sample(0,1),sample(1,1),t),s);
    const grey=Math.round(231+16*cloud+7*random()),k=4*(y*n+x);
    pixels.set([grey,grey,grey,255],k);
  }
  const tex=new THREE.DataTexture(pixels,n,n,THREE.RGBAFormat);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps=true;tex.needsUpdate=true;return tex;
}
m.floorTile.map=ceramicGrain();

function put(g,geometry,material,x,y,z) {
  const o=new THREE.Mesh(geometry,material);
  o.position.set(x,y,z); o.castShadow=true; o.receiveShadow=true; g.add(o);
  return o;
}
function box(g,material,x,y,z,w,h,d) {
  const o=put(g,cube,material,x,y,z); o.scale.set(w,h,d); return o;
}
function rounded(g,material,x,y,z,w,h,d,r) {
  return put(g,new RoundedBoxGeometry(w,h,d,3,r),material,x,y,z);
}
function oval(g,material,x,y,z,sx,sy,sz) {
  const o=put(g,sphere,material,x,y,z);o.scale.set(sx,sy,sz);return o;
}
function rod(g,material,a,b,r) {
  const p=v(...a),delta=v(...b).sub(p);
  const c=p.addScaledVector(delta,.5);
  const o=put(g,cyl,material,c.x,c.y,c.z);
  o.scale.set(r,delta.length(),r);o.quaternion.setFromUnitVectors(yAxis,delta.normalize());return o;
}
function hose(g,material,points,r) {
  const curve=new THREE.CatmullRomCurve3(points.map(a=>v(...a)));
  return put(g,new THREE.TubeGeometry(curve,36,r,8,false),material,0,0,0);
}
function boxes(g,material,list) {
  if(!list.length)return;
  const obj=new THREE.InstancedMesh(cube,material,list.length),pose=new THREE.Object3D();
  list.forEach(([x,y,z,w,h,d,tint],i)=>{
    pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.updateMatrix();obj.setMatrixAt(i,pose.matrix);
    if(tint!==undefined)obj.setColorAt(i,new THREE.Color().setScalar(tint));
  });
  obj.receiveShadow=true;obj.castShadow=true;g.add(obj);
}

// Return the rectangular pieces of a tile that lie outside the ceramic pan.
// The floor has a real aperture, so the modelled bowl can sit below grade.
function subtractPan(a,b,c,d) {
  const l=wcX-.236,r=wcX+.236,s=wcZ-.346,t=wcZ+.346;
  if(b<=l || a>=r || d<=s || c>=t) return [[a,b,c,d]];
  return [[a,Math.min(b,l),c,d],[Math.max(a,r),b,c,d],
    [Math.max(a,l),Math.min(b,r),c,Math.min(d,s)],
    [Math.max(a,l),Math.min(b,r),Math.max(c,t),d]].filter(([x,X,z,Z])=>X>x && Z>z);
}
function floor(g) {
  const pieces=(list,y,h,tint)=>list.map(([a,b,c,d])=>[(a+b)/2,y,(c+d)/2,b-a,h,d-c,tint]);
  boxes(g,m.floorJoint,pieces(subtractPan(left,right,rear,front),-.074,.105));
  const tiles=[],pitch=.365;
  for(let ix=0;left+ix*pitch<right;ix++) for(let iz=0;rear+iz*pitch<front;iz++) {
    const a=left+ix*pitch+.002,b=Math.min(right,left+(ix+1)*pitch)-.002;
    const c=rear+iz*pitch+.002,d=Math.min(front,rear+(iz+1)*pitch)-.002;
    if(b>a && d>c) tiles.push(...pieces(subtractPan(a,b,c,d),-.024,.014,.89+((7*ix+11*iz)%9)*.012));
  }
  boxes(g,m.floorTile,tiles);
}
function tileWall(g,axis) {
  const xWall=axis==='x';
  const a=xWall?rear:left, b=xWall?front:right;
  if(xWall) box(g,m.joint,left-.032,height/2,(a+b)/2,.064,height,b-a+.043);
  else box(g,m.joint,(a+b)/2,height/2,front+.032,b-a+.055,height,.064);
  const tiles=[];
  for(let k=0;a+k*.59<b;k++) for(let j=0;j*.42<height;j++) {
    const u=a+k*.59+.0012,U=Math.min(b,a+(k+1)*.59)-.0012;
    const h=j*.42+.0012,H=Math.min(height,(j+1)*.42)-.0012;
    const l=U-u,hi=H-h,mid=(U+u)/2,y=(H+h)/2,tint=.968+((3*k+j*5)%4)*.009;
    if(l>0 && hi>0)tiles.push(xWall?[left+.002,y,mid,.008,hi,l,tint]:[mid,y,front-.002,l,hi,.008,tint]);
  }
  boxes(g,m.wallTile,tiles);
  if(xWall)box(g,m.base,left+.009,.041,(a+b)/2,.018,.108,b-a);
  else box(g,m.base,(a+b)/2,.041,front-.009,b-a,.108,.018);
}
// Clerestory in the bathroom partition, directly beside the room's balcony door.
const louvre = {near:1.75, far:2.38, sill:1.52, head:1.97};
function balconyLouvre(g) {
  const unit=new THREE.Group();
  unit.name='Bathroom partition louvre beside balcony door';
  unit.position.set(right,(louvre.sill+louvre.head)/2,(louvre.near+louvre.far)/2);
  g.add(unit);
  const w=louvre.far-louvre.near,h=louvre.head-louvre.sill;
  const enamel=mat('#454c4e',.51,.28), inner=mat('#343b3d',.66);
  for(const z of [-1,1]) {
    box(unit,enamel,0,0,z*(w-.030)/2,.078,h,.030);
    box(unit,inner,-.002,0,z*(w-.067)/2,.036,h-.044,.009);
  }
  for(const y of [-1,1]) box(unit,enamel,0,y*(h-.028)/2,0,.078,.028,w);
  const sections=[],faces=[];
  const profile=[[-.029,.025],[-.022,.026],[.025,-.015],[.032,-.015],[.032,-.020],[.022,-.021],[-.029,.019]];
  for(let blade=0;blade<7;blade++){
    const y=-h/2+.051+blade*(h-.099)/6;
    const a=sections.length/3,n=profile.length;
    for(const end of [-1,1]) for(const [x,dy] of profile) sections.push(x,y+dy,end*(w-.064)/2);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      faces.push(a+i,a+j,a+i+n,a+j,a+j+n,a+i+n);
    }
  }
  const slats=new THREE.BufferGeometry();
  slats.setAttribute('position',new THREE.Float32BufferAttribute(sections,3));slats.setIndex(faces);slats.computeVertexNormals();
  enamel.side=THREE.DoubleSide;
  put(unit,slats,enamel,0,0,0).name='Angled bathroom vent blades';
}
function partitionWall(g) {
  const z=(doorStart+doorEnd)/2, y=2.35, radius=.084;
  const contour=new THREE.Shape();
  contour.moveTo(rear,0);contour.lineTo(doorStart,0);contour.lineTo(doorStart,doorTop);
  contour.lineTo(doorEnd,doorTop);contour.lineTo(doorEnd,0);contour.lineTo(front,0);
  contour.lineTo(front,height);contour.lineTo(rear,height);contour.closePath();
  const opening=new THREE.Path();opening.absarc(z,y,radius,0,2*Math.PI,true);contour.holes.push(opening);
  const ventCut=new THREE.Path();
  ventCut.moveTo(louvre.near,louvre.sill);ventCut.lineTo(louvre.near,louvre.head);
  ventCut.lineTo(louvre.far,louvre.head);ventCut.lineTo(louvre.far,louvre.sill);ventCut.closePath();
  contour.holes.push(ventCut);
  const geo=new THREE.ExtrudeGeometry(contour,{depth:.065,curveSegments:24,bevelEnabled:false});
  geo.applyMatrix4(new THREE.Matrix4().makeBasis(v(0,0,1),v(0,1,0),v(-1,0,0)));
  put(g,geo,m.wall,right+.031,0,0);
  balconyLouvre(g);
  for(const [start,end] of [[rear,doorStart],[doorEnd,front]]) {
    box(g,m.base,right-.039,.041,(start+end)/2,.014,.108,end-start);
  }
  for(const x of [right+.036,right-.039]){
    const o=put(g,new THREE.TorusGeometry(radius+.004,.008,7,32),m.white,x,y,z);o.rotation.y=Math.PI/2;
    for(let i=-2;i<=2;i++){
      const dy=i*.025,w=2*Math.sqrt(radius*radius-dy*dy);
      box(g,m.lightGray,x,y+dy,z,.017,.006,w).rotation.z=-.17;
    }
  }
  for(const z0 of [doorStart,doorEnd]) box(g,m.black,right,doorTop/2,z0,.085,doorTop,.031);
  box(g,m.black,right,doorTop,(doorStart+doorEnd)/2,.086,.037,doorEnd-doorStart+.034);
  box(g,m.steel,right,-.005,(doorStart+doorEnd)/2,.083,.018,doorEnd-doorStart);
  const leaf=new THREE.Group();
  // From the balcony, the right jamb carries the hinges. The leaf opens into the bathroom.
  leaf.name='Inward-opening bathroom door';
  leaf.position.set(bathroomDoor.hingeX,0,bathroomDoor.hingeZ);
  leaf.rotation.y=bathroomDoor.angle;
  g.add(leaf);
  const w=bathroomDoor.width,h=doorTop-.038,f=.041;
  for(const zz of [f/2,w-f/2]) box(leaf,m.black,0,h/2,zz,.035,h,f);
  for(const yy of [f/2,.658,h-f/2]) box(leaf,m.black,0,yy,w/2,.037,f,w);
  box(leaf,m.screen,0,(h+.66)/2,w/2,.013,h-.705,w-2*f);
  box(leaf,m.occlusion,0,.343,w/2,.012,.587,w-2*f);
  for(let i=0;i<12;i++) box(leaf,m.black,0,.083+.046*i,w/2,.026,.033,w-.077).rotation.z=-.33;
  for(const dir of [-1,1]) {
    box(leaf,m.black,dir*.024,.977,w-.076,.021,.103,.035);
    rod(leaf,m.black,[dir*.024,1,w-.075],[dir*.061,1,w-.075],.008);
    rod(leaf,m.black,[dir*.060,1,w-.075],[dir*.060,1,w-.170],.009);
  }
}

function toilet(g) {
  const n=72,p=[],idx=[];
  // Outer foot plate, lip, steep porcelain sides and offset drain.
  // Each row describes a rounded rectangle or ellipse in the XZ plane.
  const rings=[[.245,.362,-.018,0,.16],[.245,.362,-.002,0,.16],[.239,.355,.011,0,.17],
    [.151,.297,.014,0,.29],[.119,.278,.019,-.001,.62],[.111,.265,.009,-.005,.79],
    [.103,.245,-.024,-.012,.85],[.084,.190,-.061,-.037,.89],
    [.060,.102,-.092,-.082,.96],[.041,.047,-.111,-.116,1],[.032,.033,-.116,-.12,1]];
  for(let k=0;k<rings.length;k++) {
    const [rx,rz,y,off,exp]=rings[k];
    for(let i=0;i<n;i++) {
      const a=2*Math.PI*i/n,c=Math.cos(a),s=Math.sin(a);
      p.push(rx*Math.sign(c)*Math.abs(c)**exp,y,off+rz*Math.sign(s)*Math.abs(s)**exp);
      if(k+1<rings.length){const j=k*n+i,j1=k*n+(i+1)%n; idx.push(j,j+n,j1,j1,j+n,j1+n);}
    }
  }
  const bowl=new THREE.BufferGeometry();
  bowl.setAttribute('position',new THREE.Float32BufferAttribute(p,3));bowl.setIndex(idx);bowl.computeVertexNormals();
  put(g,bowl,m.porcelain,wcX,0,wcZ);
  rod(g,m.water,[wcX,-.124,wcZ-.12],[wcX,-.114,wcZ-.12],.036);
  const treads=[];
  for(const s of [-1,1]) for(let j=0;j<11;j++){
    treads.push([wcX+s*.174,.016,wcZ-.228+j*.045,.084,.006,.010]);
  }
  boxes(g,m.inner,treads);
  const tx=wcX+.04,tz=rear+.120;
  rounded(g,m.porcelain,tx,.661,tz,.39,.36,.158,.052);
  rounded(g,m.white,tx,.846,tz-.004,.391,.044,.161,.019);
  oval(g,m.chrome,tx+.090,.871,tz-.003,.017,.004,.012);
  rod(g,m.white,[tx,.49,tz],[tx,.015,tz],.022);
  const vx=tx-.273,vy=.263;
  rod(g,m.chrome,[vx,vy,rear],[vx,vy,rear+.066],.012);
  box(g,m.steel,vx,vy+.015,rear+.064,.056,.014,.019);
  hose(g,m.steel,[[vx,vy,rear+.059],[vx+.041,vy-.020,rear+.066],
    [tx-.119,.194,tz-.038],[tx-.089,.23,tz-.04],[tx-.090,.483,tz-.040]],.0065);
  // A plain liner and bin stand beside the cistern in the reference photo.
  const bx=left+.18,bz=rear+.23;
  const trash=new THREE.CylinderGeometry(.100,.081,.267,22,1,true);
  put(g,trash,m.bin,bx,.129,bz);
  const lip=put(g,new THREE.TorusGeometry(.096,.005,6,22),m.lightGray,bx,.264,bz);lip.rotation.x=Math.PI/2;
  oval(g,m.white,bx,.243,bz,.091,.010,.091);
}
function shower(g) {
  const x=-1.12, z=front-.073, y=.91;
  for(const d of [-.065,.065]){
    rod(g,m.chrome,[x+d,y,front-.005],[x+d,y,z],.022);
    rod(g,m.chrome,[x+d,y,front-.003],[x+d,y,front-.017],.031);
  }
  rod(g,m.chrome,[x-.086,y,z],[x+.092,y,z],.026);
  hose(g,m.chrome,[[x+.068,y+.017,z],[x+.092,y+.026,z-.018],[x+.127,y,z-.031],
    [x+.146,y-.061,z-.022]],.008);
  rod(g,m.chrome,[x,y,z],[x,y-.032,z-.054],.012);
  const a=[x-.115,1.748,front-.078],b=[x-.065,1.925,front-.166];
  rod(g,m.chrome,[a[0],a[1],front-.004],a,.016);
  rod(g,m.white,[x-.118,1.704,front-.06],b,.019);
  const face=[b[0]+.008,b[1]-.021,b[2]-.037];
  rod(g,m.white,b,face,.046);
  rod(g,m.lightGray,face,[face[0]+.001,face[1]-.003,face[2]-.004],.041);
  hose(g,m.steel,[[x-.122,1.70,front-.060],[x-.130,1.43,front-.083],
    [x-.11,1.07,front-.112],[x-.048,.59,front-.154],[x+.019,.51,front-.118],
    [x+.04,.625,front-.091],[x+.035,.875,z]],.006);
  const dx=left+.19,dz=front-.20;
  box(g,m.steel,dx,-.0135,dz,.109,.007,.109);
  for(let i=-3;i<=3;i++)box(g,m.occlusion,dx+i*.012,-.0087,dz,.005,.003,.077);
}
function accessories(g,wall) {
  const tz=rear+.070,y=1.64;
  for(const x of [left+.20,right-.17]) {
    rod(g,m.chrome,[x,y,rear],[x,y,tz],.014);
    rod(g,m.chrome,[x,y,rear+.002],[x,y,rear+.015],.028);
  }
  rod(g,m.chrome,[left+.19,y,tz],[right-.165,y,tz],.010);
  for(const [z,color] of [[2.72,m.hook],[2.55,m.hook],[2.38,m.ochre]]) {
    oval(wall,color,left+.013,1.73,z,.012,.035,.026);
    hose(wall,m.chrome,[[left+.017,1.72,z],[left+.033,1.708,z],[left+.046,1.720,z]],.0038);
  }
}
function roof(g) {
  const cx=(left+right)/2,cz=(rear+front)/2;
  box(g,m.roof,cx,height+.032,cz,right-left+.077,.064,front-rear+.07);
  const seams=[];
  for(let z=rear+.36; z<front;z+=.36)seams.push([cx,height-.003,z,right-left,.004,.004]);
  seams.push([cx,height-.003,cz,.004,.004,front-rear]);
  boxes(g,m.joint,seams);
  const x=cx+.050,z=2.43;
  box(g,m.vent,x,height-.022,z,.270,.043,.270);
  box(g,m.occlusion,x,height-.047,z,.217,.009,.217);
  const grilles=[];
  for(let i=0;i<6;i++){
    const w=.208-.028*i,f=.008;
    for(const s of [-1,1]){
      grilles.push([x+s*w/2,height-.054,z,f,.011,w+f]);
      grilles.push([x,height-.054,z+s*w/2,w,.011,f]);
    }
  }
  boxes(g,m.vent,grilles);
  box(g,m.vent,x,height-.055,z,.043,.012,.043);
}
export function makeBathroom(){
  const group=new THREE.Group(),partition=new THREE.Group(),outerWall=new THREE.Group();
  const frontWall=new THREE.Group(),ceiling=new THREE.Group();
  group.name='Bathroom';partition.name='Bathroom partition and ajar door';
  outerWall.name='Bathroom outside wall';frontWall.name='Bathroom shower-end wall';ceiling.name='Bathroom ceiling and extractor';
  group.add(partition,outerWall,frontWall,ceiling);
  floor(group);tileWall(outerWall,'x');tileWall(frontWall,'z');partitionWall(partition);roof(ceiling);
  box(group,m.base,(left+right)/2,.041,rear+.008,right-left,.108,.016);
  toilet(group);shower(group);accessories(group,outerWall);
  return {group,partition,outerWall,frontWall,ceiling};
}
