import {Vector3} from './vendor/three.module.min.js';

// Kilometres, in the same rotating frame as the north plate in disks.js.
// Alpha lies at π. Its handle is 1.3 m along a wall of radius 4.92 m,
// on a flat chord extending 40 cm to either side of the centre.
const {cos,sin,hypot,max}=Math;
const disc=new Vector3(-25,0,0);
const a=1.3/4.92, face=.00492*cos(.4/4.92);
const wheel=new Vector3(-25.002,-.058-face*cos(a),-face*sin(a));

export function approach(camera,focus,yaw=0,pitch=0){
  yaw=Math.max(-1,Math.min(1,yaw));
  pitch=Math.max(-.54,Math.min(.54,pitch));
  if(focus==='wheel'){
    // A 3 m orbit about the socket. At the lowest point of this arc,
    // 2 m − 3 m × sin(0.54) still leaves 46 cm above the end plate.
    const turn=a-yaw;
    camera.position.set(-sin(pitch),-cos(pitch)*cos(turn),-cos(pitch)*sin(turn))
      .multiplyScalar(.003).add(wheel);
    camera.up.set(-1,0,0);
    camera.lookAt(wheel);
  }else{
    // Ease back on a phone or a panoramic screen to keep all three locks
    // in the initial frame. Hold the same orbit when the lens zooms in.
    const aspect=camera.aspect;
    const range=max(.16,.037+max(.074*hypot(1,aspect),.079/aspect));
    yaw-=.24;
    pitch-=.54;
    camera.position.set(-cos(pitch)*cos(yaw),-sin(pitch),-cos(pitch)*sin(yaw))
      .multiplyScalar(range).add(disc);
    camera.up.set(0,-1,0);
    camera.lookAt(disc);
  }
}
