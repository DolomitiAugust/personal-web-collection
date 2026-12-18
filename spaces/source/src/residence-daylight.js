// The plan has no surveyed north or site coordinates. These directions show
// the changing incidence across the long façade, not a solar ephemeris.
const periods={
 morning:{from:[12,7.6,18],color:0xffdeb0,tint:0xffe8cd,strength:3.85,sky:.55,fill:.43,ambient:.96,window:0xfff4e4,gain:1.7},
 day:{from:[-5.3,13.5,17],color:0xfff3e4,tint:0xfff7ec,strength:3.8,sky:.64,fill:.48,ambient:1.06,window:0xedf5ff,gain:1.83},
 afternoon:{from:[-15,6.8,16],color:0xffbb7a,tint:0xffdfba,strength:4.2,sky:.46,fill:.38,ambient:.91,window:0xffdbb6,gain:1.82},
 evening:{from:[-9,16,14],color:0xabcaff,tint:0xffdec0,strength:0,sky:.066,fill:.052,ambient:.19,window:0x91baff,gain:.33}
};

// Diffusion at window treatments, reflected colour and ceiling return.
const interiorLight={
 A:{transmission:.96,softness:1.05,returnColor:0xffce97,ceiling:.47},
 B:{transmission:1.02,softness:1.27,returnColor:0xffe1b9,ceiling:.48},
 C:{transmission:.76,softness:1.85,returnColor:0xffcd90,ceiling:.57},
 D:{transmission:.89,softness:1.46,returnColor:0xffdab0,ceiling:.52},
 E:{transmission:.90,softness:1.16,returnColor:0xffbf84,ceiling:.51}
};

export function configureDaylight({THREE,edition,scene,root,lid,light,fill,bounce,diffuse,lamps}){
 const {transmission,softness,returnColor,ceiling}=interiorLight[edition];
 const field=lamps.pool.bind(root,lid);
 // A zero-thickness ceiling faces down into the room. It must intercept the
 // sun from the other side as well, including before the first orbit change.
 lid.material.shadowSide=THREE.DoubleSide;
 lid.receiveShadow=true;
 return (period,interior)=>{
  const sun=periods[period],night=period==='evening';
  const [dx,dy,dz]=sun.from;
  light.position.set(11+dx,dy,7+dz);
  light.color.setHex(sun.color);
  light.shadow.intensity=interior?.98:.75;
  light.shadow.radius=(period==='day'?2.2:1.5)*(interior?softness:1);
  scene.environmentIntensity=night&&!interior?.095:sun.sky;
  scene.backgroundIntensity=night?.085:period==='day'?1.59:1.36;
  light.intensity=interior?sun.strength*transmission:night?.15:sun.strength*.84;
  fill.color.setHex(night?0xaacbff:0xe2edff);
  fill.intensity=night&&!interior?.12:sun.fill;
  diffuse.color.setHex(night?0xbad2f9:0xfffefa);
  diffuse.intensity=night&&!interior?.36:sun.ambient;
  bounce.intensity=night?.395:ceiling;
  bounce.color.setHex(sun.tint);
  bounce.groundColor.setHex(night?returnColor:0xece2d4);
  field({interior,night,from:sun.from,skyColor:sun.window,windowGain:sun.gain*transmission,returnColor});
 };
}
