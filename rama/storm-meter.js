import * as T from './vendor/three.module.min.js';
import {limb,tailor} from './climber.js?v=18';
const V=(...a)=>new T.Vector3(...a);
const {sin,cos,PI}=Math,{smoothstep:E}=T.MathUtils;

// The instrument sits on a transverse grip. Dial artwork is rasterised
// once onto the enamel, the needle and bezel are separate geometry.
function instrument(parent){
  const casework=new T.Group();
  casework.name='Oxygen analyser · first terrace';
  parent.add(casework);
  const steel=new T.MeshStandardMaterial({color:0x869492,metalness:.58,roughness:.35});
  const brass=new T.MeshStandardMaterial({color:0xb78a47,metalness:.48,roughness:.4});
  const rubber=new T.MeshStandardMaterial({color:0x171d20,roughness:.68});
  const red=new T.MeshStandardMaterial({color:0xe24a21,emissive:0x591001});
  function part(shape,material,x,y,z,group=casework){
    const mesh=new T.Mesh(shape,material);
    mesh.position.set(x,y,z);group.add(mesh);return mesh;
  }
  const box=(m,w,h,d,x,y,z)=>part(new T.BoxGeometry(w,h,d),m,x,y,z);
  const disc=(m,r,d,x,y,z)=>part(new T.CylinderGeometry(r,r,d,64).rotateX(PI/2),m,x,y,z);
  disc(rubber,.095,.055,0,0,0);
  disc(steel,.091,.047,0,0,.013);
  disc(rubber,.085,.011,0,0,.034);
  part(new T.TorusGeometry(.079,.0035,10,80),brass,0,0,.04);
  for(let j=0;j<8;j++){
    const a=j*PI/4;
    disc(steel,.002,.003,sin(a)*.088,cos(a)*.088,.0375);
  }
  for(const sign of [-1,1]){
    box(steel,.033,.123,.052,sign*.083,-.058,-.006);
    box(brass,.013,.044,.041,sign*.098,-.096,-.006);
    box(rubber,.122,.034,.029,sign*.157,-.096,-.006);
    box(steel,.006,.041,.038,sign*.219,-.096,-.006);
  }
  box(rubber,.028,.033,.038,0,.099,0);
  for(let j=0;j<5;j++)box(brass,.031,.002,.041,0,.089+j*.005,0);
  const dial=document.createElement('canvas');dial.width=dial.height=512;
  const c=dial.getContext('2d');
  c.translate(256,256);
  c.fillStyle='#e6e2ca';c.fillRect(-256,-256,512,512);
  c.strokeStyle=c.fillStyle='#20282d';
  c.textAlign='center';c.textBaseline='middle';
  c.font='600 30px sans-serif';
  for(let i=0;i<=50;i++){
    const a=(i/25-1)*2.21;
    const x=sin(a),y=-cos(a),major=i%5===0;
    c.lineWidth=major?6:2;
    c.beginPath();c.moveTo(227*x,227*y);c.lineTo((major?191:208)*x,(major?191:208)*y);c.stroke();
    if(major)c.fillText(i*2,162*x,162*y);
  }
  c.font='bold 46px sans-serif';c.fillText('O₂',0,94);
  c.font='500 28px sans-serif';c.fillText('VOL  %',0,146);
  const map=new T.CanvasTexture(dial);map.colorSpace=T.SRGBColorSpace;
  const label=new T.MeshBasicMaterial({map,color:0xd2cec1});
  part(new T.CircleGeometry(.076,72),label,0,0,.0401);
  const stem=new T.Group();casework.add(stem);
  part(new T.BoxGeometry(.0035,.078,.0015),red,0,.027,.042,stem);
  disc(rubber,.009,.004,0,0,.044);disc(brass,.004,.002,0,0,.047);
  return {casework,stem};
}

// Use an independent, deck-aligned frame so the view is free to turn
// away. Both hands follow the handle even during a seek or slow replay.
export function analyser(scene){
  let suit,meter;
  return p=>{
    if(!p?.meter){
      if(suit)suit.mesh.visible=false;
      return;
    }
    if(!suit){
      suit=tailor(scene);meter=instrument(suit.mesh);
      const color=suit.mesh.geometry.attributes.color,blue=new T.Color(0x5992ae);
      for(let i=0;i<color.count;i++){
        if(color.getX(i)>.75&&color.getY(i)<.13)color.setXYZ(i,blue.r,blue.g,blue.b);
      }
      suit.mesh.name='Calvert · instrument grip';
      for(const b of suit.bones)b.scale.setScalar(0);
    }
    const {mesh,bones,sides}=suit;
    const {casework,stem}=meter,t=p.stormTime,up=p.meter;
    mesh.visible=true;
    mesh.position.copy(p.eye);
    casework.position.set(.316+.141*up,-.762+.564*up,-.024);
    casework.rotation.set(0,-PI/2,0);
    casework.rotateX(-.51+.18*up);
    const test=E(t,106,109)-E(t,110,111)+E(t,111.6,114.2);
    const overshoot=p.still?0:.075*Math.sin(Math.max(0,t-114)*6)*Math.exp(-Math.max(0,t-114)*2.5);
    stem.rotation.z=2.21-2.34*test+overshoot;
    for(const side of sides){
      const {s,arm,sleeve,elbow,grip}=side;
      const point=V(s*.16,-.092,-.006).applyQuaternion(casework.quaternion).add(casework.position);
      for(const b of [grip.hand,grip.fingers]){
        b.scale.setScalar(1);b.position.copy(point);b.rotation.z=-.29*(1-up);
      }
      const wrist=V(-.145,.05,0).applyQuaternion(grip.hand.quaternion).add(point);
      for(const b of [arm,sleeve,elbow])b.scale.setScalar(1);
      limb(V(-.088,-.251,.226*s),wrist,V(-.31,-1,.61*s),.339,arm,sleeve,elbow);
    }
    for(const b of bones)b.updateMatrixWorld();
  };
}
