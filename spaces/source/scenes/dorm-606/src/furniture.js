import * as THREE from 'three';
import { woodMap, clothMap } from './furniture-finishes.js';
import { furnishRightDesk } from './right-desk-detail.js';
import { addLeftDeskDetails, addLeftTaskChair } from './left-desk-detail.js';

const palette = {
  drawer: '#cab597', maple: '#c8ad84', side: '#bda380', grain: '#baa17e', edge: '#d7c29e',
  recess: '#a58d70', board: '#cdbc99', charcoal: '#292a2b', graphite: '#414244',
  silver: '#979b96', black: '#252526', denim: '#3e4b60', blue: '#788ca6',
  clay: '#936c5c', plum: '#664152', plumEdge: '#4c3241', ink: '#282630',
  olive: '#747565', white: '#dddccf', linen: '#c5c2ac', pale: '#aebac5',
  moss: '#789632', warm: '#ffdc98', glass: '#9aaba3', screen: '#25292a',
};
const vector = (x,y,z) => new THREE.Vector3(x,y,z);
const unitBox = new THREE.BoxGeometry(1,1,1);
const up = vector(0,1,0);
const fabrics = { iron:'#25272a', ink:'#303138', faded:'#62616c', cotton:'#d4d1c3', grey:'#b2b3ae', beige:'#aaa18a', navy:'#404759', straw:'#be9b69' };
const boards=new Set(['maple','side','edge','recess','board','drawer']);
const clothColors=new Set([...Object.keys(fabrics),'plum','plumEdge','denim','pale','linen','ochre','rose','tweed']);
Object.assign(palette,{ochre:'#e3b547',rose:'#c6937e',tweed:'#94999a',paper:'#efebd9',binding:'#93674d',sole:'#b5ac96'});

function material(color) {
  const mat=new THREE.MeshStandardMaterial({
    color: palette[color] || fabrics[color] || color,
    roughness: color === 'silver' ? 0.42 : 0.84,
    metalness: color === 'silver' ? 0.4 : 0.03,
    ...(color === 'warm' ? {emissive: 0xffb553, emissiveIntensity: 0.78} : {}),
    ...(boards.has(color)?{map:woodMap,roughness:0.61}:clothColors.has(color)?{map:clothMap,roughness:0.96}:{}),
  });
  mat.name=color; return mat;
}
const materials = new Map();
function mesh(parent, geometry, color, x=0, y=0, z=0) {
  if (!materials.has(color)) materials.set(color, material(color));
  const part = new THREE.Mesh(geometry,materials.get(color));
  part.position.set(x,y,z);
  parent.add(part);
  return part;
}
function group(parent, x,y,z, yaw=0) {
  const node = new THREE.Group();
  node.position.set(x,y,z);
  node.rotation.y = yaw;
  parent.add(node);
  return node;
}
function box(p,x,y,z,w,h,d,c) {
  const obj = mesh(p,unitBox,c,x,y,z);
  obj.scale.set(w,h,d);
  return obj;
}
function rod(p,a,b,r,c,segments=7) {
  const delta = vector(...b).sub(vector(...a));
  const m = mesh(p,new THREE.CylinderGeometry(r,r,delta.length(),segments),c);
  m.position.copy(vector(...a)).addScaledVector(delta,0.5);
  m.quaternion.setFromUnitVectors(up,delta.normalize());
  return m;
}
function can(p,x,y,z,r,h,c) {
  return mesh(p,new THREE.CylinderGeometry(r,r*0.96,h,12),c,x,y,z);
}
function cable(p,points,r,c,steps=14) {
  const curve=new THREE.CatmullRomCurve3(points.map(point=>vector(...point)));
  return mesh(p,new THREE.TubeGeometry(curve,steps,r,5,false),c);
}
function oval(p,x,y,z,rx,ry,rz,c) {
  const part=mesh(p,new THREE.SphereGeometry(1,16,10),c,x,y,z);
  part.scale.set(rx,ry,rz); return part;
}
function roundBlock(p,x,y,z,w,h,d,r,c) {
  const shape = new THREE.Shape();
  const left=-w/2, base=-h/2, right=w/2, top=h/2;
  shape.moveTo(left+r,base); shape.lineTo(right-r,base);
  shape.quadraticCurveTo(right,base,right,base+r); shape.lineTo(right,top-r);
  shape.quadraticCurveTo(right,top,right-r,top); shape.lineTo(left+r,top);
  shape.quadraticCurveTo(left,top,left,top-r); shape.lineTo(left,base+r);
  shape.quadraticCurveTo(left,base,left+r,base);
  const bevel = Math.min(0.012,r*0.22,d*0.15);
  const geo = new THREE.ExtrudeGeometry(shape,{depth:d-2*bevel,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:3});
  geo.translate(0,0,-d/2+bevel);
  return mesh(p,geo,c,x,y,z);
}

// A narrow wooden side with the curved front profile of the original desks.
function deskSide(p,x) {
  const shape=new THREE.Shape();
  shape.moveTo(-0.315,0.02); shape.lineTo(0.29,0.02);
  shape.lineTo(0.29,0.82); shape.quadraticCurveTo(0.29,1.12,0.04,1.39);
  shape.lineTo(0.04,2.10); shape.lineTo(-0.315,2.10); shape.closePath();
  const part=new THREE.ExtrudeGeometry(shape,{depth:0.024,bevelEnabled:true,bevelSize:0.0015,bevelThickness:0.0015,bevelSegments:2,curveSegments:9});
  part.rotateY(-Math.PI/2); mesh(p,part,'side',x+0.0135);
}
const pullFinish=new THREE.MeshStandardMaterial({name:'Brushed cabinet pulls',
  color:0xb8bcb9,metalness:.67,roughness:.32});
function woodDoor(p,x,y,z,w,h,hinge) {
  const door = group(p,x,y,z,hinge);
  const dir = x < 0 ? 1 : -1;
  roundBlock(door,dir*w/2,0,0,w,h,0.022,0.005,'maple');
  for(const hy of [-h*.31,h*.31]) {
    box(door,dir*.032,hy,-.014,.048,.025,.009,'silver');
    rod(door,[dir*.012,hy-.018,-.021],[dir*.012,hy+.018,-.021],.006,'silver');
  }
  const hx=dir*(w-0.047);
  const center=-h*.32;
  const rail=new THREE.CatmullRomCurve3([[-.055,.010],[-.054,.022],[-.047,.034],
    [-.033,.038],[.032,.038],[.047,.035],[.054,.025],[.055,.010]]
    .map(([dy,dz])=>new THREE.Vector3(0,dy,dz)));
  const grip=new THREE.Mesh(new THREE.TubeGeometry(rail,24,.0067,10,false),pullFinish);
  grip.position.set(hx,center,0);grip.scale.x=1.28;door.add(grip);
  return door;
}
function bottle(p,x,y,z,r,h,c,cap='silver'){
  const profile=[[0,0],[r*.90,0],[r,.012],[r,h*.70],[r*.88,h*.78],[r*.48,h*.84],[r*.47,h*.92],[0,h*.92]];
  mesh(p,new THREE.LatheGeometry(profile.map(([a,b])=>new THREE.Vector2(a,b)),16),c,x,y,z);
  can(p,x,y+h*.96,z,r*.52,h*.10,cap);
}
function book(p,x,y,z,w,h,d,cover,lean=0){
  const b=group(p,x,y,z);
  b.rotation.z=lean;
  box(b,0,h/2,0,w-.004,h-.005,d-.009,'paper');
  for(const s of [-1,1]) box(b,s*w/2,h/2,0,.003,h,d,cover);
  roundBlock(b,0,h/2,d/2,w,h,.006,.002,cover);
  for (const yy of [.21,.76,.80]) box(b,0,h*yy,d/2+.004,w*.60,.0014,.001,'linen');
}
function luggage(p,left) {
  const bag = group(p,left?0.015:0,2.12,-0.10,left?-0.04:0.045);
  const w=left?0.85:0.82, h=left?0.285:0.38, d=0.38;
  const c=left?'charcoal':'pale', trim=left?'black':'graphite';
  roundBlock(bag,0,0.016+h/2,0,w,h,d,0.045,c);
  for(let k=0;k<10;k++) {
    const x=-w*.41+k*w*.091;
    roundBlock(bag,x,.020+h*.35,d/2+.004,.012,h*.48,.009,.005,c);
    roundBlock(bag,x,.020+h*.80,d/2+.004,.012,h*.29,.009,.005,c);
    box(bag,x,h+.023,0,.012,.007,d*.77,c);
  }
  box(bag,0,0.016+h*0.58,d/2+0.009,w-0.015,0.023,0.013,trim);
  for(const xx of [-w/2,w/2]) {
    box(bag,xx,0.016+h*0.58,0,0.016,0.023,d,trim);
    for(const zz of [-0.12,0.12]) can(bag,xx*0.85,0.012,zz,0.028,0.028,'black');
  }
  roundBlock(bag,0,0.016+h*0.43,d/2+0.015,0.16,0.023,0.014,0.006,trim);
  for(const x of [-.22,.22]) {
    box(bag,x,.016+h*.57,d/2+.022,.025,.035,.009,'silver');
    box(bag,x,.016+h*.56,d/2+.028,.014,.015,.005,trim);
  }
  for(const x of [-.091,.091]) rod(bag,[x,h+.022,-.09],[x,h+.039,-.09],.006,'silver');
  rod(bag,[-.091,h+.039,-.09],[.091,h+.039,-.09],.0085,trim);
  if (!left) {
    const duffel=group(bag,-0.012,h+0.09,0,-0.065);
    roundBlock(duffel,0,0,0,0.88,0.115,0.38,0.05,'plum');
    for (const xx of [-0.21,0.21]) {
      box(duffel,xx,0.068,0,0.025,0.009,0.36,'plumEdge');
      cable(duffel,[[xx,.06,.18],[xx*.94,-.045,.214],[xx*.8,-.162,.228],[xx*.66,-.21,.215]],.011,'plumEdge');
    }
    rod(duffel,[-0.139,-0.21,0.215],[0.139,-0.21,0.215],0.011,'plumEdge');
    cable(duffel,[[-.37,.041,.180],[-.20,.050,.204],[0,.044,.204],[.19,.057,.202],[.376,.022,.181]],.003,'plumEdge');
    for(const sign of [-1,1]) oval(duffel,sign*.37,.012,-.025,.078,.057,.14,'plum');
  }
}
const deskKit = { group,box,rod,can,cable,oval,roundBlock,woodDoor,bottle,book,
  mesh,foldedCloth,clothVolume,garment };

// The cabinet backs extend behind the knee space. The broad contact shadows
// from the side panels and shelves soften as they reach the centre of a bay.
function cabinetBack(p, left) {
  const bottom=.037, top=2.10, height=top-bottom, width=.91;
  box(p,0,(bottom+top)/2,-.296,width,height,.024,'recess');
  const panel=new THREE.PlaneGeometry(width,height,28,84);
  const positions=panel.getAttribute('position'), uv=panel.getAttribute('uv'), colors=[];
  const shelves=left ? [.765,1.40,2.10] : [.765,1.12,1.40,2.10];
  for (let i=0;i<positions.count;i++) {
    const x=positions.getX(i), y=positions.getY(i)+height/2+bottom;
    const sideDistance=Math.max(0,width/2-Math.abs(x));
    const overhead=shelves.find(level=>level>=y) ?? top;
    const below=Math.max(bottom,...shelves.filter(level=>level<y));
    const edge=.18*Math.exp(-sideDistance/.065);
    const lip=.36*Math.exp(-(overhead-y)/.10);
    const foot=.10*Math.exp(-(y-below)/.037);
    const shade=(y<.765?.71:1)*(1-edge)*(1-lip)*(1-foot);
    colors.push(shade,shade,shade);
    uv.setXY(i,(x+width/2)*1.15,y*.69);
  }
  panel.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  const finish=new THREE.MeshStandardMaterial({
    name:'Maple cabinet back',map:woodMap,color:0xb8a080,roughness:.75,vertexColors:true
  });
  const back=new THREE.Mesh(panel,finish);
  back.position.set(0,(bottom+top)/2,-.283);
  p.add(back);
}

function studyUnit(scene,left) {
  const p = group(scene,left?-1.074:1.237,0,left?-2.495:-1.413,left?0:-Math.PI/2);
  deskSide(p,-0.465); deskSide(p,0.465);
  cabinetBack(p,left);
  roundBlock(p,0,0.765,0,0.92,0.04,0.57,0.012,'maple');
  box(p,0,0.689,0.236,0.915,0.125,0.053,'drawer');
  box(p,0,0.766,0.292,0.91,0.033,0.014,'edge');
  for(const y of (left?[1.40,2.10]:[1.12,1.40,2.10])) {
    box(p,0,y,-0.13,0.923,0.025,0.345,'maple');
    box(p,0,y,0.044,0.925,0.026,0.007,'edge');
  }
  if(left) {
    addLeftDeskDetails(p,deskKit);
    addLeftTaskChair(scene,deskKit);
  } else {
    woodDoor(p,-0.456,1.747,0.052,0.449,0.67,0);
    woodDoor(p,0.456,1.747,0.052,0.449,0.67,0);
    furnishRightDesk(p,scene,deskKit);
  }
  luggage(p,left);
}

// Each ring is [height, centerX, halfWidth, halfDepth, centerZ]. Shifting ring
// centers lets sleeves bend at the elbow and separates the two trouser legs.
function clothVolume(p,levels,color,variation=0,hemScale=1) {
  const pos=[],indices=[],uv=[];
  const stride=24, height=Math.abs(levels.at(-1)[0]-levels[0][0]);
  levels.forEach(([y,cx,w,d,cz],j)=>{
    const fraction=j/(levels.length-1);
    for(let i=0;i<stride;i++){
      const a=2*Math.PI*i/stride, cs=Math.cos(a), sn=Math.sin(a);
      const pleat=.27*Math.sin(cs*12+variation+fraction*.9)+.13*Math.cos(a*3-variation);
      const hem=j===levels.length-1 ? hemScale*Math.min(.021,height*.035)*Math.sin(3*a+variation) : 0;
      pos.push(cx+cs*w*(1+.035*Math.sin(variation+2*a)),y+hem,cz+sn*d*(1+pleat)+Math.min(d*.27,.006)*Math.sin(14*cs+variation+fraction));
      uv.push(i/stride*2,fraction*height*2.4);
      if(j>0){
        const a0=(j-1)*stride+i,b0=(j-1)*stride+(i+1)%stride,a1=j*stride+i,b1=j*stride+(i+1)%stride;
        indices.push(a0,b0,a1,b0,b1,a1);
      }
    }
  });
  const last=(levels.length-1)*stride;
  for(let i=1;i<stride-1;i++) indices.push(0,i+1,i,last,last+i,last+i+1);
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(indices); geo.computeVertexNormals(); mesh(p,geo,color);
}
function foldedCloth(parent,x,y,z,w,h,yaw,c,phase) {
  const p=group(parent,x,y,z,yaw), pinched=c==='tweed'||c==='ochre';
  const widths=pinched?[.12,.32,.45,.50,.52]:[.46,.48,.50,.51,.46];
  const levels=[0,.10,.37,.71,1].map((t,i)=>[-t*h,.022*Math.sin(t*2+phase),w*widths[i],.017+.015*t,.017*t*Math.sin(phase)]);
  clothVolume(p,levels,c,phase);
  if(c==='tweed'||c==='rose') {
    for(const s of [-1,1]) {
      const points=levels.map(([yy,xx,ww,dd,zz])=>[xx+s*ww*.76,yy,zz+dd*.78]);
      cable(p,points,.0018,c==='tweed'?'white':'linen',14);
    }
  }
}
function garment(p,c,h,kind,phase) {
  if(kind==='trousers'){
    clothVolume(p,[[0,0,.126,.041,0],[-.08*h,.004,.136,.049,0],[-.16*h,0,.139,.048,.006],[-.235*h,.002,.131,.043,.005]],c,phase,0);
    for(const s of [-1,1]) {
      const drift=s*.016*Math.sin(phase+1);
      clothVolume(p,[[-.205*h,s*.063,.062,.026,0],[-.42*h,s*.071,.063,.036,.005],[-.66*h,s*.066+drift,.056,.031,-.011],[-.83*h,s*.073+drift,.054,.025,.014],[-h,s*.083+drift,.048,.022,.003]],c,phase+s*1.2);
    }
    return;
  }
  if(kind==='towel'){foldedCloth(p,0,0,0,.293,h,0,c,phase);return;}
  const tee=kind==='tee', shoulder=tee?.149:.154;
  const body=[[0,0,.047,.024,0],[-.047*h,.002,shoulder*.78,.035,0],[-.12*h,0,shoulder,.05,.003],[-.32*h,-.004,.148,.057,0],[-.53*h,.003,.131,.045,-.004],[-.77*h,.008,.136,.053,.006],[-h,.010,.144,.047,.012]];
  clothVolume(p,body,c,phase);
  for(const s of [-1,1]) {
    const len=h*(tee?.37:.84), lean=tee?.065:.015;
    clothVolume(p,[[-.065*h,s*(shoulder-.029),.042,.035,.006],[-.16*h,s*shoulder,.052,.041,.006],[-len*.68,s*(shoulder+.024),.045,.042,.016],[-len*.84,s*(shoulder+lean),.033,.035,.035],[-len,s*(shoulder+lean-.009),tee?.039:.028,.027,.045]],c,phase+.9*s);
  }
  const band=c==='cotton'?'linen':c==='iron'?'graphite':c;
  cable(p,[[-.060,-.019,.026],[-.039,-.044,.038],[0,-.060,.039],[.041,-.044,.038],[.058,-.019,.027]],.005,band);
  if(!tee) {
    cable(p,[[.001,-.060,.040],[.002,-.17*h,.059],[-.004,-.50*h,.054],[.012,-.76*h,.061],[.015,-.99*h,.058]],.0025,band);
    for(const s of [-1,1]) {
      cable(p,[[s*.102,-h*.63,.043],[s*.087,-h*.70,.057],[s*.083,-h*.76,.062]],.0031,band);
    }
  }
}
function laundry(scene) {
  const rack=group(scene,-0.101,0,-2.51);
  const r=0.013;
  const half=.488;
  for(const x of [-half,half]) {
    rod(rack,[x,0.04,0],[x,2.00,0],r+0.004,'charcoal');
    rod(rack,[x,0.055,-0.18],[x,0.055,0.18],r,'charcoal');
    for (const z of [-0.15,0.15]) can(rack,x,0.026,z,0.025,0.04,'black');
    can(rack,x,2.008,0,0.025,0.031,'graphite');
  }
  for(const h of [1.944,0.995]) rod(rack,[-half,h,0],[half,h,0],r,'graphite',10);
  rod(rack,[-half,0.105,0],[half,0.105,0],r*0.85,'charcoal');
  const rows = [
    [['iron',0.87],['ink',0.67],['cotton',0.58],['iron',0.75],['navy',0.70],['straw',0.49],['grey',0.58]],
    [['iron',0.81],['olive',0.72],['beige',0.76],['ink',0.70],['cotton',0.65],['pale',0.60],['navy',0.71]]
  ];
  rows.forEach((items,j)=>{
    const rail=j===0?1.944:0.995;
    items.forEach(([c,h],i)=>{
      const x=-0.392+i*0.129, z=(i%3-1)*0.036;
      const yaw=0.82+Math.sin(i*3.42+j)*0.23;
      const hanger=group(rack,x,rail,z,yaw);
      rod(hanger,[0,0.017,-0.018],[0,-0.062,0.004],0.004,'silver',5);
      for(const sign of [-1,1]) rod(hanger,[0,-0.059,0.004],[sign*0.151,-0.12,0.004],0.0045,i%2?'graphite':'silver',5);
      const clothes=group(rack,x,rail-.077,z,yaw);
      clothes.rotation.z=.06*Math.sin(i*5+j);
      const style=(j?['trousers','trousers','trousers','coat','tee','tee','coat']:['coat','tee','tee','coat','coat','towel','towel'])[i];
      garment(clothes,c,h,style,i+j);
    });
  });
  const tote=group(scene,-0.55,0,-2.10,-0.29);
  clothVolume(tote,[[.344,.010,.117,.048,0],[.315,.012,.137,.057,.003],[.224,.002,.157,.076,.009],[.127,-.008,.151,.075,0],[.035,-.003,.126,.060,.007]],'moss',.6,.23);
  for(const zz of [-.036,.040]) {
    cable(tote,[[-.078,.333,zz],[-.073,.402,zz],[-.038,.452,zz],[.014,.461,zz],[.064,.418,zz],[.077,.340,zz]],.0067,'olive',18);
  }
}

// Bake the static geometry into one draw call per material. Ordinary meshes
// can also be exported directly to STL without instancing-specific handling.
function batch(source,name) {
  source.updateMatrixWorld(true);
  const groups=new Map();
  const lights=[];
  source.traverse(obj=>{
    if(obj.isLight) {
      const light=obj.clone();
      obj.getWorldPosition(light.position); lights.push(light); return;
    }
    if(!obj.isMesh) return;
    const geo=obj.geometry.clone();
    geo.applyMatrix4(obj.matrixWorld);
    if(!groups.has(obj.material)) groups.set(obj.material,{p:[],n:[],uv:[],indices:[],colors:[]});
    const bucket=groups.get(obj.material);
    if (obj.material.vertexColors) {
      const color=geo.getAttribute('color');
      for(let i=0;i<color.count;i++) bucket.colors.push(color.getX(i),color.getY(i),color.getZ(i));
    }
    const start=bucket.p.length/3, index=geo.getIndex();
    const count=index ? index.count : geo.getAttribute('position').count;
    for(let i=0;i<count;i++) bucket.indices.push(start+(index?index.getX(i):i));
    for(const [key,attr] of [['p','position'],['n','normal']]) {
      const data=geo.getAttribute(attr).array;
      for(let k=0;k<data.length;k++) bucket[key].push(data[k]);
    }
    const pos=geo.getAttribute('position'), normal=geo.getAttribute('normal'), uv=geo.getAttribute('uv');
    for(let i=0;i<pos.count;i++) {
      if(boards.has(obj.material.name)||!uv) {
        const nx=Math.abs(normal.getX(i)),ny=Math.abs(normal.getY(i)),nz=Math.abs(normal.getZ(i));
        const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
        if(ny>nx&&ny>nz) bucket.uv.push(x*1.24,z*.86);
        else if (obj.material.name==='drawer') bucket.uv.push(y*1.84,(nx>nz?z:x)*.78);
        else bucket.uv.push((nx>nz?z:x)*1.84,y*.78);
      } else bucket.uv.push(uv.getX(i),uv.getY(i));
    }
    geo.dispose();
  });
  const result=new THREE.Group(); result.name=name;
  for(const [mat,{p,n,uv,indices,colors}] of groups) {
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    geometry.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    if (colors.length) geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geometry.setIndex(indices);
    geometry.computeBoundingSphere();
    const obj=new THREE.Mesh(geometry,mat); obj.castShadow=true; obj.receiveShadow=true;
    result.add(obj);
  }
  for(const light of lights) result.add(light);
  return result;
}

export function makeFurniture() {
  const left=new THREE.Group(), right=new THREE.Group(), rack=new THREE.Group();
  studyUnit(left,true); studyUnit(right,false); laundry(rack);
  const result=new THREE.Group(); result.name='Study desks and laundry';
  result.add(batch(left,'Open desk at the rear wall'),batch(right,'Desk beside the blue bed'),batch(rack,'Clothes rack'));
  return result;
}
