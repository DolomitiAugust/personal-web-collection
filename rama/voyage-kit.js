// 22-70…75. The survey meter precedes the observer over the parapet.
// The camera has an open optical finder. Light from the island passes
// between its masks, keeping the image registered even during a pan.
import * as T from './vendor/three.module.min.js';
import {receiverArm} from './survey-kit.js?v=17';

const V=(...a)=>new T.Vector3(...a);
const {PI,sin,cos,min,max}=Math,{smoothstep:ease,lerp}=T.MathUtils;
const ink=0x141e23,rubber=0x262e31,blue=0x3c555f,slate=0x556d77,steel=0xa9b6b8,
  gold=0xc9924e,warm=0xe9dcc0,amber=0xf59532,red=0xe64a27;
const hide=0x926c46,tan=0xcb9e68,welt=0xd8c398,leather=0x493e36;
const group=(parent,name)=>{
  const node=new T.Group();
  node.name=name;parent.add(node);return node;
};

// Millimetres. +X forward, +Y up, +Z right. The controls, enamelled
// panels, hardware and seams of each rigid part share one draw.
function solid(parent,build,soft=false){
  const positions=[],normals=[],colors=[],indices=[],color=new T.Color();
  function add(c,x,y,z,geo){
    const {position:p,normal:n}=geo.attributes,first=positions.length/3;
    color.set(c);
    for(let i=0;i<p.count;i++){
      positions.push((p.getX(i)+x)*.001,(p.getY(i)+y)*.001,(p.getZ(i)+z)*.001);
      normals.push(n.getX(i),n.getY(i),n.getZ(i));
      colors.push(color.r,color.g,color.b);
    }
    if(geo.index)for(const i of geo.index.array)indices.push(first+i);
    else for(let i=0;i<p.count;i++)indices.push(first+i);
    geo.dispose();
  }
  const box=(c,x,y,z,d,h,w)=>add(c,x,y,z,new T.BoxGeometry(d,h,w));
  const pad=(c,x,y,z,d,h,w)=>add(c,x,y,z,new T.SphereGeometry(1,12,8).scale(d,h,w));
  function cylinder(c,x,y,z,r,h,face=false){
    const geo=new T.CylinderGeometry(r,r,h,r>10?22:12);
    if(face)geo.rotateZ(PI/2);
    add(c,x,y,z,geo);
  }
  function casing(c,x,y,z,d,h,w,r){
    const s=new T.Shape(),a=w*.5-1,b=h*.5-1;
    s.moveTo(-a+r,-b).lineTo(a-r,-b).quadraticCurveTo(a,-b,a,-b+r)
      .lineTo(a,b-r).quadraticCurveTo(a,b,a-r,b).lineTo(-a+r,b)
      .quadraticCurveTo(-a,b,-a,b-r).lineTo(-a,-b+r).quadraticCurveTo(-a,-b,-a+r,-b);
    add(c,x,y,z,new T.ExtrudeGeometry(s,{depth:d-2,bevelThickness:1,bevelSize:1,
      bevelSegments:1,curveSegments:4}).translate(0,0,1-d*.5).rotateY(-PI/2));
  }
  build({add,box,pad,cylinder,casing});
  const geo=new T.BufferGeometry();
  for(const [k,v] of [['position',positions],['normal',normals],['color',colors]])
    geo.setAttribute(k,new T.Float32BufferAttribute(v,3));
  geo.setIndex(indices);
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({
    vertexColors:true,roughness:soft?.71:.46,metalness:soft?.03:.35
  }));
  parent.add(mesh);return mesh;
}

function handle({cylinder},y,z){
  cylinder(rubber,0,y,z,16,142);
  for(const k of [-1,1]){
    cylinder(steel,0,y+65*k,z,19,7);
    cylinder(ink,0,y+60*k,z,20,4);
    cylinder(gold,0,y+57*k,z,18,2);
  }
}

// A relative reading. The chapter gives no dose rate. Leave the pointer
// near the foot of the green scale on both sides of the wall.
function enamel(){
  const board=document.createElement('canvas');
  board.width=600;board.height=320;
  const c=board.getContext('2d');
  const ivory=c.createLinearGradient(0,0,0,320);
  ivory.addColorStop(0,'#a9a899');ivory.addColorStop(.12,'#ece9d9');ivory.addColorStop(1,'#d2c7ad');
  c.fillStyle=ivory;c.fillRect(0,0,600,320);
  c.translate(300,285);
  const arc=.99;
  const sweep=(a,b,r,w,ink)=>{
    c.lineWidth=w;c.strokeStyle=ink;c.beginPath();c.arc(0,0,r,a-PI/2,b-PI/2);c.stroke();
  };
  sweep(-arc,-.22,244,20,'#3f8a75');
  sweep(-.22,.51,244,20,'#edb34d');
  sweep(.51,arc,244,20,'#b74126');
  c.fillStyle='#11222a';c.font='bold 30px sans-serif';c.textAlign='center';
  for(let i=0;i<=40;i++){
    const angle=arc*(i/20-1),major=i%4===0;
    c.save();c.rotate(angle);c.fillRect(-2,-232,major?6:3,major?26:14);
    if(i%8===0)c.fillText(i/4,0,-177);
    c.restore();
  }
  c.save();c.translate(0,-94);
  for(let k=0;k<3;k++)sweep(2*PI*k/3-.51,2*PI*k/3+.51,27,25,'#293438');
  c.beginPath();c.arc(0,0,8,0,PI*2);c.fill();c.restore();
  c.fillText('γ',-207,-29);c.fillText('×1',207,-29);
  const tex=new T.CanvasTexture(board);tex.colorSpace=T.SRGBColorSpace;
  return tex;
}
function counter(parent){
  const grip=group(parent,'Norton · radiation monitor');
  solid(grip,parts=>{
    const {cylinder,casing,box}=parts;
    handle(parts,0,0);
    cylinder(steel,0,72,0,23,10);
    casing(blue,0,130,0,60,112,154,13);
    casing(slate,-29,130,0,8,107,149,12);
    casing(ink,-34,140,0,6,76,126,6);
    for(const s of [-1,1]){
      for(const y of [91,174])cylinder(steel,-34,y,s*67,3.6,3,true);
      casing(rubber,0,130,s*75,64,92,9,3);
      cylinder(ink,0,188,s*51,11,12);
      cylinder(steel,0,196,s*51,10,5);
    }
    // Perforated probe head and two knurled range switches.
    cylinder(ink,0,188,0,20,8);
    cylinder(gold,0,199,0,17,17);
    for(let i=0;i<4;i++)cylinder(steel,0,195+i*4,0,18,2);
    cylinder(rubber,0,211,0,15,6);
    box(gold,-34,88,0,4,10,38);
    for(let i=0;i<7;i++)box(ink,-36.5,88,4*(i-3),2,6,1.7);
    for(const s of [-1,1]){
      cylinder(ink,-35,88,s*44,10,6,true);
      cylinder(s>0?amber:steel,-39,88,s*44,7,6,true);
      box(ink,-42.4,91,s*44,.9,6,2);
    }
  });
  const plate=new T.Mesh(new T.PlaneGeometry(.117,.0624),new T.MeshBasicMaterial({map:enamel(),color:0xeae8d9}));
  plate.rotation.y=-PI/2;
  plate.position.set(-.0373,.140,0);grip.add(plate);
  const needle=group(grip,'Survey needle');
  needle.position.set(-.039,.1156,0);
  solid(needle,({box,cylinder})=>{
    box(red,0,20,0,1.7,48,2);
    cylinder(ink,-1,0,0,4,2,true);
    cylinder(gold,-2.5,0,0,1.8,2,true);
  });
  return {grip,needle};
}

function cine(parent){
  const body=group(parent,'Norton · optical finder');
  solid(body,parts=>{
    const {box,casing,cylinder}=parts;
    // A wide, unobstructed field between the four blackened baffles.
    // The narrow ivory marks live on the inside rim of the finder.
    for(const s of [-1,1]){
      handle(parts,-80,s*190);
      casing(blue,0,-10,s*164,44,17,89,6);
      box(rubber,0,0,s*124,29,154,14);
      box(rubber,0,s*72,0,29,10,234);
      box(gold,-15,0,s*122,2,144,1.4);
      box(gold,-15,s*71,0,2,1.4,244);
      for(const side of [-1,1]){
        box(warm,-15,s*66,side*109,1.7,1.7,17);
        box(warm,-15,s*59,side*116,1.7,14,1.7);
      }
      box(steel,-15,0,s*114,2,1.9,10);
      box(steel,-15,s*64,0,2,9,1.9);
      casing(blue,0,0,s*136,42,158,16,5);
      for(const y of [-50,45,63])cylinder(steel,-22,y,s*136,3.4,3,true);
    }
    casing(slate,0,-95,0,96,38,288,8);
    casing(ink,-47,-95,0,6,27,229,4);
    for(let i=0;i<24;i++)box(i%4?steel:warm,-51,-93,-58+i*5,1.6,i%4?6:13,1.6);
    box(amber,-52,-101,2,1.8,9,3);
    for(const s of [-1,1]){
      cylinder(steel,-52,-95,s*88,11,6,true);
      cylinder(ink,-56,-95,s*88,8,5,true);
      box(gold,-59,-92,s*88,2,9,2);
      cylinder(ink,0,82,s*119,13,10);
      cylinder(gold,0,87,s*119,13,2);
      cylinder(steel,0,90,s*119,12,4);
    }
    cylinder(ink,-52,-95,127,8,7,true);
    cylinder(red,-56,-95,127,5,4,true);
  });
  return body;
}

// Back of the same leather gauntlet, now open. Curl the distal joints
// toward the launch a little later than the wrist as it changes direction.
function signal(parent){
  const wrist=group(parent,'Come aboard');
  solid(wrist,({cylinder,pad,box})=>{
    cylinder(leather,0,8,0,38,23);
    cylinder(tan,0,17,0,38.5,4);
    pad(hide,0,53,0,25,55,48);
    pad(tan,-11,64,0,16,38,45);
    box(leather,-23,40,0,8,15,62);
    box(steel,-28,40,-14,3,17,22);
    box(hide,-30,40,-14,2,11,14);
    for(let i=0;i<4;i++)pad(welt,-26,71,(i-1.5)*19,1.3,20,1.2);
    pad(hide,6,51,-36,18,29,23);
    pad(tan,7,63,-53,16,21,19);
    pad(hide,10,73,-67,15,20,16);
    pad(leather,14,84,-77,13,15,13);
  },true);
  const digits=[89,99,90,72].map((len,i)=>{
    const base=group(wrist,'Knuckle');
    base.position.set(0,.088,(i-1.5)*.022);
    base.rotation.x=(i-1.45)*.118;
    const r=11.9-i*.51,l=len*.53;
    solid(base,({cylinder,pad})=>{
      pad(tan,0,0,0,r,r*1.24,r);
      cylinder(hide,0,l*.5,0,r,l);
      pad(tan,-r*.65,l*.45,0,r*.47,l*.47,r*.77);
      for(let j=0;j<3;j++)cylinder(leather,0,l-j*4,0,r+1,1.9);
    },true);
    const tip=group(base,'Fingertip');
    tip.position.y=l*.001;
    solid(tip,({cylinder,pad})=>{
      pad(leather,0,0,0,r,r,r);
      cylinder(hide,0,(len-l)*.43,0,r*.96,(len-l)*.86);
      pad(tan,-2,(len-l)*.52,0,r*.92,r*1.4,r*.96);
      pad(leather,0,len-l-4,0,r,r*1.14,r);
    },true);
    return {base,tip};
  });
  return {wrist,digits};
}

// Mirror the existing expedition grip, its stitched sleeve and its
// two-link elbow solution, about the wearer's centre plane.
function arm(parent,right){
  const side=group(parent,right?'Starboard sleeve':'Port sleeve');
  if(right)side.scale.z=-1;
  const move=receiverArm(side),fist=side.getObjectByName('Receiver grip');
  const pose=new T.Object3D();
  return (node,offset,open=false)=>{
    side.visible=!!node;
    if(!node)return;
    pose.position.copy(offset).applyQuaternion(node.quaternion).add(node.position);
    pose.quaternion.copy(node.quaternion);
    if(right){
      pose.position.z*=-1;
      pose.quaternion.x*=-1;pose.quaternion.y*=-1;
    }
    move(pose);fist.visible=!open;
  };
}
export function voyageKit(scene,camera){
  const frame=group(scene,'New York · first survey');
  frame.scale.setScalar(.001);frame.visible=false;
  let left,right,meter,finder,hand;
  return p=>{
    const up=p?.meter||0,k=p?.cameraLift||0,w=p?.wave||0;
    frame.visible=up>0||k>0||(w>0&&w<1);
    if(!frame.visible)return;
    frame.position.copy(camera.position);
    frame.quaternion.copy(camera.quaternion);frame.rotateY(PI/2);
    const half=Math.tan(camera.fov*PI/360)/camera.zoom;
    const compact=1-ease(half*camera.aspect,.33,.79);
    const t=p.still?0:p.t;
    if(meter)meter.grip.visible=false;
    if(finder)finder.visible=false;
    if(hand)hand.wrist.visible=false;
    if(up>0){
      meter??=counter(frame);
      const {grip,needle}=meter;
      const read=min(1,up/.56),lift=max(0,(up-.56)/.44);
      grip.visible=true;
      grip.rotation.set(.032+.015*sin(t*1.9),.112-.046*lift,-.55+.36*read+.36*lift);
      const face=V(.245+.154*read+.071*lift,-.56+.487*read+.172*lift+.002*cos(t*2.7),
        -.128+.07*read-.017*lift+.022*compact);
      grip.position.copy(face).sub(V(0,.14,0).applyQuaternion(grip.quaternion));
      needle.rotation.x=-.748+.031*sin(t*3.3)+.009*cos(t*6.5);
      left??=arm(frame,false);left(grip,V());right?.(null);
    }else if(k>0){
      finder??=cine(frame);finder.visible=true;
      finder.position.set(.177+(.118+.156*compact)*k,-.498*(1-k)-.0017*cos(t*1.61),.09*(1-k));
      finder.rotation.set(.17*(1-k)+.002*sin(t*2.17),-.13*(1-k),-.23*(1-k));
      left??=arm(frame,false);right??=arm(frame,true);
      left(finder,V(0,-.08,-.19));right(finder,V(0,-.08,.19));
    }else{
      hand??=signal(frame);
      const {wrist,digits}=hand;
      const raise=ease(w,0,.245)-ease(w,.73,1);
      const beat=PI*4*ease(w,.14,.86);
      const sweep=sin(beat)*raise;
      wrist.visible=true;
      wrist.position.set(.30+.128*raise+.034*sweep,
        -.53+.507*raise+.014*raise*cos(beat),
        lerp(.206,.071,compact)+lerp(.058,.023,compact)*sweep);
      wrist.rotation.set(.33*sweep-.19*(1-raise),.28*cos(beat),-.16-.28*(1-raise));
      digits.forEach(({base,tip},i)=>{
        const curl=.5-.5*cos(beat-.106*i);
        base.rotation.z=-.04-.13*curl;
        tip.rotation.z=-.16-.32*curl;
      });
      // The sleeve solver expects the grip axis, 90 mm past the wrist.
      right??=arm(frame,true);right(wrist,V(.09,.013,-.032),true);left?.(null);
    }
  };
}
