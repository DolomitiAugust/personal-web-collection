import {Vector3} from './vendor/three.module.min.js';

// A rectilinear lens for a single flat display. Keep the diagonal at
// most 90 degrees and crop vertically on very tall screens. The camera
// never scales the model or stretches one axis to fill the viewport.
const {PI,sin,cos,atan,hypot,min,max}=Math;
export function fieldOfView(aspect){
  return min(74,360/PI*atan(1/hypot(1,aspect)));
}
export function radiansPerPixel(camera,height){
  return 2*Math.tan(camera.fov*PI/360)/height;
}

const target=new Vector3();
export function axialView(camera,yaw,pitch,meridian){
  // Gravity vanishes on the axis. Use Alpha's light valley as the
  // reference for down. Rebuilding yaw and pitch prevents roll drift.
  camera.position.set(-23.96,0,0);
  camera.up.set(0,-cos(meridian),-sin(meridian));
  const side=sin(yaw)*cos(pitch);
  target.set(cos(yaw)*cos(pitch),side*sin(meridian),-side*cos(meridian))
    .addScaledVector(camera.up,sin(pitch)).add(camera.position);
  camera.lookAt(target);
}

export function islandView(camera,data,heading,elevation,range){
  const R=data.projection.referenceRadius;
  const a=data.island.x/R;
  // Orbit along a parallel to the inner wall. Keep the observer above
  // the cliffs even at the lowest elevation, below the axis at the highest.
  const offset=range*cos(elevation),theta=a-offset*sin(heading)/R;
  const radial=R-6.65*sin(elevation);
  const x=data.island.z-data.projection.length*.5;
  camera.position.set(x-offset*cos(heading),radial*cos(theta),radial*sin(theta));
  camera.up.set(0,-cos(theta),-sin(theta));
  target.set(x,(R-.24)*cos(a),(R-.24)*sin(a));
  camera.lookAt(target);
}
export function islandOrbit(aspect){
  // A tall screen looks lengthwise from above the sea. The visitor
  // remains upright, instead of rotating the horizon to fit the island.
  if(aspect<.88)return [PI/2,.52,14.4];
  // A panoramic display has little vertical space for the rising ends.
  const heading=.215*min(1,max(0,3.3-aspect));
  const range=8+max(0,1.95-aspect)*2.3+max(0,aspect-3.1)*1.5;
  // Lower the approach so the sea and the rising wall remain in view behind the crowns.
  return [heading,.53,min(14.4,range)];
}
