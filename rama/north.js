import * as T from './vendor/three.module.min.js';
import {gallery} from './north-gallery.js';
import {searchlights} from './searchlight.js?v=10';
import {finish} from './north-metal.js?v=13';

// All dimensions in this assembly are metres. The datum is the back of
// the Alpha bunker. It sits 58 m off axis, on the 180-degree meridian.
const pi=Math.PI, half=2.7;
const palette={
  dark:0x25282a,shell:0x797771,panel:0x53565a,brass:0xb88b58,alloy:0xb2b4b3,
  glass:0x19232b,light:0xffecc7,amber:0xffa152
};

// Boxes and annuli share a draw call per primitive type. The transforms
// are also consumed by the same collision index as the observation deck.
function parts(parent,shader){
  const batches=new Map();
  function put(id,primitive,tint,x,y,z,l,h,w,rx=0,ry=0,rz=0){
    if(!batches.has(id))batches.set(id,{primitive,items:[]});
    const light=tint==='light'||tint==='amber';
    const colour=new T.Color(palette[tint]).multiplyScalar(light?(tint==='light'?6:2.7):1);
    const matrix=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz));
    matrix.scale(new T.Vector3(l,h,w)).setPosition(x,y,z);
    batches.get(id).items.push([matrix,colour]);
  }
  function box(f,x,y,z,l,h,w,tilt=0,heading=0){
    put('Castings',()=>new T.BoxGeometry(),f,x,y,z,l,h,w,tilt,heading);
  }
  function ring(f,x,inner,outer,length,sides=48){
    put('Collars '+[inner,outer,sides],()=>{
      const path=new T.Shape();
      path.absarc(0,0,outer,0,2*pi,false);
      const hole=new T.Path();
      hole.absarc(0,0,inner,0,2*pi,true);
      path.holes.push(hole);
      const geometry=new T.ExtrudeGeometry(path,{depth:1,bevelEnabled:false,curveSegments:sides/2});
      geometry.translate(0,0,-.5);geometry.rotateY(pi/2);
      geometry.setIndex(Array.from({length:geometry.attributes.position.count},(_,i)=>i));
      return geometry;
    },f,x,0,0,length,1,1);
  }
  function barrel(f,x,y,z,r,h,angle=0){
    put('Cylinders '+angle,()=>new T.CylinderGeometry(1,1,1,angle?96:32,1,
      !!angle,1.5*pi+angle,2*(pi-angle)),f,x,y,z,r,h,r);
  }
  function build(){
    for(const [name,{primitive,items}] of batches){
      const mesh=new T.InstancedMesh(primitive(),shader,items.length);
      items.forEach(([mat,c],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,c);});
      mesh.name=parent.name+' · '+name;
      mesh.userData.rotor=!!parent.userData.rotor;
      parent.add(mesh);
    }
  }
  return {box,ring,barrel,build};
}

// A single slot in each drum, not a pair of opposite openings. A person
// travels on the guarded central strip. The drive follows their position
// in either direction, including reverse motion and scroll steps.
function drum(center,order,shader){
  const group=new T.Group();
  group.name='Drum '+order;
  group.position.x=center;group.userData.rotor=true;
  const {barrel,box,build}=parts(group,shader);
  const slot=.68;
  barrel('panel',0,0,0,2.51,5.4,slot);
  for(const side of [-1,1]){
    const az=pi*1.5+side*slot;
    box('brass',2.49*Math.sin(az),0,2.49*Math.cos(az),.078,5.4,.125,0,az);
    box('light',2.41*Math.sin(az),-.67,2.41*Math.cos(az),.043,3.18,.018,0,az);
    for(const y of [1.84,2.03,2.31,2.55]){
      barrel(y===2.03?'brass':'dark',0,y*side,0,2.465,.055,slot);
    }
    barrel('amber',0,1.941*side,0,2.43,.019,slot);
  }
  for(let i=-12;i<=12;i++){
    const a=i*.191;
    const segment=(f,y,height,width,r)=>box(f,r*Math.cos(a),y,r*Math.sin(a),.04,height,width,0,-a);
    segment('dark',0,3.63,.029,2.48);
    if(i%3===0){
      segment('alloy',-.05,3.08,.063,2.455);
      segment('brass',-.05,2.25,.026,2.423);
    }
  }
  // An inlaid triad on the back of the rotor is revealed at the entry.
  for(let i=0;i<3;i++){
    const a=i*pi*2/3;
    box('dark',2.39,-.55+.28*Math.cos(a),.28*Math.sin(a),.075,.49,.09,a);
    box('amber',2.34,-.55+.28*Math.cos(a),.28*Math.sin(a),.032,.31,.022,a);
  }
  build();
  return group;
}

function cell(parts,x,k){
  const {box,barrel}=parts;
  for(const s of [-1,1]){
    box('dark',x,0,3.18*s,6,5.75,.36);
    box('shell',x,2.86*s,0,6,.32,6.12);
    // Vertical staves make the protected aisle solid even during flight.
    for(let i=-6;i<=6;i++){
      const dx=i*.445;
      barrel('dark',x+dx,0,s*1.23,.046,5.4);
      barrel('alloy',x+dx,-.55,s*1.23,.051,2.03);
      barrel('brass',x+dx,.51,s*1.23,.057,.068);
    }
    for(const y of [-2.53,-1.69,1.07,2.24]){
      box('dark',x,y,s*1.21,6,.12,.22);
      box('brass',x,y+.072,s*1.2,6,.025,.225);
    }
    // The visible portal overlaps the wall when seen at a grazing angle.
    for(const sign of [-1,1]){
      const gate=x+2.872*sign;
      box('shell',gate,0,2.101*s,.25,5.4,1.82);
      box('dark',gate,0,1.17*s,.26,5.4,.14);
      box('alloy',gate,-.595,1.101*s,.269,3.96,.073);
      box('light',gate,-.54,1.058*s,.144,3.68,.014);
      if(s===1){
        box('panel',gate,2.05,0,.24,1.3,2.22);
        box('brass',gate,1.372,0,.26,.06,2.2);
      }
      box('panel',gate,1.3,1.03*s,.265,.48,.45,-s*pi/4);
    }
    box('dark',x,-2.697,s*.86,6,.018,.075);
    box('brass',x,-2.686,s*.86,6,.008,.017);
    for(let j=0;j<=k;j++)box('amber',x+(j-k/2)*.21,-2.682,s*.86,.105,.011,.039);
  }
  for(let i=-5;i<=5;i++)box('panel',x+i*.534,-2.702,0,.526,.02,1.53);
  box('light',x,2.673,0,.24,.04,1.42);
}

function threshold(parts){
  const {box,ring}=parts;
  box('dark',.023,0,0,.055,5.41,6.03);
  for(const side of [-1,1]){
    box('panel',.09,0,side*.77,.11,3.76,1.52);
    box('brass',.163,0,side*.047,.05,3.76,.078);
    box('shell',540,0,3.17*side,8,5.64,.34);
    box('shell',540,2.85*side,0,8,.3,6.44);
    box('brass',540,1.85,side*2.97,8,.24,.075);
    box('light',540,-1.73,side*2.96,8,.027,.048);
    box('dark',540,-1.85,side*2.895,8,.14,.206);
    box('panel',547.95,-2.425,side*2.98,8,.55,.16);
    box('brass',548,-1.69,side*2.98,8,.068,.16);
    box('amber',548,-1.74,side*2.98,8,.017,.10);
    for(let j=0;j<5;j++)box('panel',544+1.98*j,-2.18,side*2.98,.083,1.02,.11);
    box('brass',547.999,-2.692,side*1.07,8,.017,.033);
  }
  // A balcony projects past the final short tunnel. The entire assembly
  // is attached to the hub; the lower end is open to the central chamber.
  box('shell',548,-2.88,0,8,.36,6.12);
  for(let i=0;i<8;i++)box('panel',544.5+i,-2.70,0,.98,.02,5.75);
  ring('dark',506.9,4.32,5.58,7.6);
  ring('alloy',511.2,4.33,5.42,1.02);
  ring('brass',511.85,4.33,5.19,.32);
  ring('panel',512.4,4.33,5.15,.82);
  ring('amber',512.84,4.43,4.57,.07);
  ring('dark',513.52,4.34,4.82,1.29);
  ring('panel',524.75,4.55,4.68,21.2);
  for(const x of [518,524,530])ring('alloy',x,4.67,4.83,.35);
  ring('brass',535.67,4.32,4.67,.61);
  ring('dark',539.95,4.32,4.54,7.97);
  ring('alloy',544,4.30,4.65,.23);
  ring('light',544.15,4.37,4.42,.068);
}

export function approach(parent){
  const hub=new T.Group(),shader=finish();
  hub.name='Alpha passage';
  hub.position.set(-25,-.058,0);
  hub.scale.setScalar(.001);
  hub.userData.approach=true;
  parent.add(hub);
  const fixed=parts(hub,shader),rotors=[];
  gallery(fixed);
  for(const start of [0,518])for(let i=0;i<3;i++){
    const x=start+3+6*i;
    cell(fixed,x,i);
    const rotor=drum(x,rotors.length+1,shader);
    hub.add(rotor);rotors.push(rotor);
  }
  threshold(fixed);
  fixed.build();
  hub.userData.searchlights=searchlights(hub);
  hub.userData.align=x=>{
    for(const rotor of rotors){
      const offset=(x+25)*1000-rotor.position.x;
      rotor.rotation.y=pi*T.MathUtils.smoothstep(offset,-1,1);
    }
  };
  hub.userData.align(-25);
  return hub;
}
