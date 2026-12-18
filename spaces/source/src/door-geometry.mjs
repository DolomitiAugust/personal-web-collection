// Millimetres in the CAD plane. Model, hit targets, collision edges and the
// room map share the same pivot and the same fully open reference geometry.
export function panels(door){
 const [x,z,u,v]=door.span,[l,t,r,b]=door.swingExtents;
 const along=door.axis==='x', width=door.opening;
 if(door.kind==='sliding'){
  // Two 7 mm receivers, 2 mm side reveals and one stile of overlap.
  // Stagger the parked leaves just enough to reach both outside pulls.
  const jamb=7+2, overlap=34, stagger=32;
  const len=(width-2*jamb+overlap)/2, centre=(width-2*jamb-len)/2;
  return [1,0].map(i=>({
   slider:true,len,dx:i?2*centre-stagger:0,
   x:(x+u)/2+centre-i*stagger-len/2,z:z+(i-.5)*49,
   start:0,angle:0
  }));
 }
 const side=along?(b-z>z-t?1:-1):(r-x>x-l?1:-1);
 return door.hinges.map(([hx,hz],i)=>{
  const dir=(along?hx<(x+u)/2:hz<(z+v)/2)?1:-1;
  const theta=(door.kind==='double'?66:width<800?72:77)*Math.PI/180;
  const closed=along?Math.atan2(0,dir):Math.atan2(dir,0);
  const angle=(along?1:-1)*side*dir*theta;
  // The CAD swing already excludes the lining. Allow only the meeting
  // clearance here. The finished edge ends another 0.6 mm short of len.
  const len=door.swingRadii[i]-(door.kind==='double'?1.5:2);
  return {x:hx,z:hz,len,dx:0,start:closed+angle,angle};
 });
}

export function pose(panel,closed){
 const a=panel.start-panel.angle*closed;
 return {x:panel.x-panel.dx*closed,z:panel.z,c:Math.cos(a),s:Math.sin(a)};
}
