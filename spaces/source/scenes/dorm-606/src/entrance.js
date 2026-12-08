import * as THREE from 'three';

// Coordinates follow the room. A person facing the entrance from the corridor sees +X on the left.
const paint = (name, color, roughness, metalness = 0) =>
  new THREE.MeshStandardMaterial({name, color, roughness, metalness});

function plaqueFace() {
  const face = paint('Corridor enamel room plate', 0xffffff, .53);
  if (typeof document === 'undefined') { face.color.setHex(0x313938); return face; }
  const panel = document.createElement('canvas');
  panel.width = panel.height = 256;
  const c = panel.getContext('2d');
  c.fillStyle = '#303638'; c.fillRect(0,0,256,256);
  c.fillStyle = '#f1efe4'; c.font = '500 117px Arial, sans-serif'; c.textAlign='center';
  c.fillText('606',128,166);
  c.lineWidth=5; c.strokeStyle='#95ad47'; c.fillStyle='#95ad47';
  c.beginPath();
  for(let i=0;i<6;i++) {
    const angle=(i+.5)*Math.PI/3;
    const x=68+32*Math.cos(angle), y=202+32*Math.sin(angle);
    if(i===0) c.moveTo(x,y); else c.lineTo(x,y);
  }
  c.closePath(); c.stroke();
  c.fillRect(98,203,108,15);
  for (let i=0;i<3;i++) { c.beginPath(); c.arc(55+i*12,197,4,0,Math.PI*2); c.fill(); }
  c.fillRect(54,205,27,7);
  face.map = new THREE.CanvasTexture(panel);
  face.map.name = 'Drawn corridor plate'; face.map.colorSpace=THREE.SRGBColorSpace;
  return face;
}

export function makeEntranceFace(backWall, box, mat, back, width, height, door, window) {
  const group = new THREE.Group(); group.name='Recessed corridor entrance'; backWall.add(group);
  const wall = mat.plaster, front = back-.36, rear = back-.075, half=width/2+.055;
  const frame = paint('Grey enamel corridor frame',0x9ca5a0,.48,.16);
  const reveal = paint('Corridor reveal paint',0xb3bbb1,.74);
  const tile = paint('Corridor charcoal floor tile',0x625f58,.56);
  const casing = paint('Dark aluminium corridor sash',0x303737,.44,.45);
  const gasket = paint('Corridor glazing gasket',0x232a29,.86);
  const pane = paint('Smoked corridor glazing',0x414947,.20,.28);
  const jamb = (material,l,r,b,t,near,far,name) => {
    const piece=box(group,material,r-l,t-b,far-near,(l+r)/2,(t+b)/2,(near+far)/2);
    if(name) piece.name=name;
    return piece;
  };
  const {left, right, top} = door, {x0,x1,y0,y1}=window;
  for(const [l,r,b,t] of [[-half,x0,0,height],[x0,x1,0,y0],[x0,x1,y1,height],
    [x1,left,0,height],[left,right,top,height],[right,half,0,height]]) {
    jamb(wall,l,r,b,t,front,rear);
  }

  // Painted returns extend to the back-set leaf. The casing lies flush against the corridor face.
  for(const xx of [left,right]) {
    jamb(reveal,xx-.006,xx+.006,0,top,front,rear);
    jamb(frame,xx-.031,xx+.031,0,top,front-.015,front+.010);
  }
  jamb(reveal,left,right,top-.008,top+.008,front,rear);
  jamb(frame,left-.031,right+.031,top-.018,top+.048,front-.015,front+.010);
  jamb(tile,left,right,-.018,.001,front-.018,back-.031,'Inset stone threshold');
  jamb(mat.steel,left,right,-.006,.002,front-.022,front-.017);
  // Model the photographed edge of the common corridor; the rest of the corridor is outside the survey.
  for(let i=0;i<6;i++) {
    const l=-half+i*2*half/6, r=l+2*half/6;
    jamb(tile,l+.0015,r-.0015,-.05,-.007,front-.46,front);
  }
  for(const [l,r] of [[-half,left-.031],[right+.031,half]]) {
    jamb(tile,l,r,0,.073,front-.009,front);
  }
  // Four sloped reveals lead from the plaster edge to the recessed black sash.
  const gap=.055, inset=.095;
  const pts=(l,r,b,t,z)=>[[l,b,z],[r,b,z],[r,t,z],[l,t,z]];
  const outer=pts(x0,x1,y0,y1,front-.0006);
  const inner=pts(x0+gap,x1-gap,y0+gap,y1-gap,front+inset);
  const positions=[], ix=[];
  for(let i=0;i<4;i++) {
    const j=(i+1)%4, a=positions.length/3;
    positions.push(...outer[i],...inner[i],...outer[j],...inner[j]);
    ix.push(a,a+1,a+2,a+2,a+1,a+3);
  }
  const geom=new THREE.BufferGeometry();
  geom.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geom.setIndex(ix);geom.computeVertexNormals();
  const edgePaint=reveal.clone();edgePaint.side=THREE.DoubleSide;
  const jambs=new THREE.Mesh(geom,edgePaint); group.add(jambs);
  const l=x0+gap, r=x1-gap, b=y0+gap, t=y1-gap;
  const depth=front+inset, rail=.036;
  function sash(border, z, thick, inset, material) {
    for(const [a,e,f,h] of [[l+inset,l+inset+border,b+inset,t-inset],[r-inset-border,r-inset,b+inset,t-inset],
      [l+inset+border,r-inset-border,b+inset,b+inset+border],[l+inset+border,r-inset-border,t-inset-border,t-inset]]) {
      jamb(material,a,e,f,h,z,z+thick);
    }
  }
  sash(rail,depth,.033,0,casing);
  sash(.015,depth+.014,.023,rail,casing);
  sash(.008,depth+.025,.012,rail+.015,gasket);
  const margin=rail+.021;
  jamb(pane,l+margin,r-margin,b+margin,t-margin,depth+.032,depth+.041,'Dark horizontal corridor window');
  // Inside return around the same opening and the inner perimeter of the fixed light.
  for(const xx of [x0,x1]) jamb(reveal,xx-.005,xx+.005,y0,y1,depth+.032,back-.001);
  for(const yy of [y0,y1]) jamb(reveal,x0,x1,yy-.005,yy+.005,depth+.032,back-.001);
  const trim=.035;
  for(const [a,e,f,h] of [[x0,x0+trim,y0,y1],[x1-trim,x1,y0,y1],[x0+trim,x1-trim,y0,y0+trim],[x0+trim,x1-trim,y1-trim,y1]]) {
    jamb(casing,a,e,f,h,rear,back+.005);
  }
  const px=left-.112, py=y0-.080, pz=front-.013;
  jamb(casing,px-.076,px+.076,py-.078,py+.078,pz,front);
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(.147,.150),plaqueFace());
  sign.name='Room plate below corridor window';sign.position.set(px,py,pz-.0008);sign.rotation.y=Math.PI;group.add(sign);

  // Seen from outside the lever is at the right edge of the door and curves back toward the leaf.
  const leverX=door.x-door.width/2+.066, leverY=.981, leafZ=back-.0405;
  const foot=new THREE.Mesh(new THREE.CylinderGeometry(.021,.021,.006,24),mat.steel);
  foot.rotation.x=Math.PI/2;foot.position.set(leverX,leverY,leafZ-.003);group.add(foot);
  const bend=new THREE.CatmullRomCurve3([[0,0,-.002],[0,0,-.028],[.010,-.001,-.044],
    [.044,-.003,-.048],[.080,0,-.044],[.094,.004,-.035]].map(v=>new THREE.Vector3(...v)));
  const handle=new THREE.Mesh(new THREE.TubeGeometry(bend,20,.007,10,false),mat.steel);
  handle.position.set(leverX,leverY,leafZ);handle.name='Curved corridor door lever';group.add(handle);
}
