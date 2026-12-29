// Ship coordinates are kilometres. +X runs from north to south, theta
// increases from +Y to +Z, and all velocities here are relative to Rama.
export const period=240;
export const omega=2*Math.PI/period;
export const gravity=r=>omega*omega*r; // km/s²
export const earthG=r=>gravity(r)*1000/9.80665;

// Convert the relative velocity into an inertial velocity, travel in a
// straight line, then express both vectors in the new rotating frame.
// This integrates centrifugal and Coriolis acceleration together, including
// at the axis, without a fictitious constant "down" or step-size drift.
export function coast(p,v,dt){
  const c=Math.cos(omega*dt),s=Math.sin(omega*dt);
  const vy=v.y-omega*p.z,vz=v.z+omega*p.y;
  const y=p.y+vy*dt,z=p.z+vz*dt;
  p.x+=v.x*dt;
  p.y=c*y+s*z;
  p.z=c*z-s*y;
  v.y=c*vy+s*vz+omega*p.z;
  v.z=c*vz-s*vy-omega*p.y;
}
