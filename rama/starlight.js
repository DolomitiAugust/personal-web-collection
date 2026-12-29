import * as T from './vendor/three.module.min.js';
import {omega} from './mechanics.js?v=11';
import {randomStream} from './surfaces.js?v=8';

// Fixed directions at infinity. The visitor starts in an inertial frame
// and gradually matches Rama's spin as the northern disc comes into view.
export function stars(scene){
  const random=randomStream(231);
  const points=[],colours=[];
  for(let i=0;i<16400;i++){
    const z=2*random()-1,angle=2*Math.PI*random(),r=Math.sqrt(1-z*z);
    points.push(r*Math.cos(angle),r*Math.sin(angle),z);
    const energy=.025+.74*random()**6;
    const warm=random()<.19;
    colours.push(energy*(warm?1:.7),energy*.86,energy*(warm?.66:1));
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colours,3));
  const texture=document.createElement('canvas');
  texture.width=texture.height=32;
  const ctx=texture.getContext('2d'),glow=ctx.createRadialGradient(16,16,0,16,16,16);
  glow.addColorStop(0,'white');glow.addColorStop(.25,'#ffffff70');
  glow.addColorStop(.46,'#ffffff14');glow.addColorStop(1,'#ffffff00');
  ctx.fillStyle=glow;ctx.fillRect(0,0,32,32);
  const material=new T.PointsMaterial({vertexColors:true,size:4.3,sizeAttenuation:false,
    map:new T.CanvasTexture(texture),transparent:true,depthWrite:false,toneMapped:false});
  const sky=new T.Points(geometry,material);
  sky.scale.setScalar(380);
  scene.add(sky);
  return (camera,shot)=>{
    sky.visible=!!shot&&!shot.inside;
    if(!sky.visible)return;
    sky.position.copy(camera.position);
    sky.rotation.x=-omega*shot.at;
  };
}
