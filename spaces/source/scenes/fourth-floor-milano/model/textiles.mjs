// Alter the sewn pieces before export. Drawing units here match family.mjs.
// Seams and their panels go through the same continuous displacement field.
export function textiles({THREE:T,scene,P}){
 const {sin,cos,exp,abs,PI}=Math;
 const bell=x=>exp(-x*x);
 const ramp=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);

 function warp(o,offset){
  const g=o.geometry,p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const [x,h,z]=offset(P*p.getX(i),P*p.getY(i),P*p.getZ(i),i);
   p.setXYZ(i,x/P,h/P,z/P);
  }
  g.computeVertexNormals();
  g.computeBoundingBox();g.computeBoundingSphere();
 }

 // Alternate the side from which each quilt was pulled. Slope the upper
 // and lower shell together, including the rolled hem and foot runner.
 for(let room=1;room<=5;room++){
  const bed=scene.getObjectByName('Bedroom0'+room);
  for(const o of bed.children){
   if(!/_(IvoryDownDuvet|DuvetFineRolledHem|LooseLinenThrow|LinenThrowTurnedHem|LinenThrowInsetStitch|Woven border)_/.test(o.name))continue;
   warp(o,(x,h,z)=>{
    const u=room%2?x:-x;
    const ridge=z+.36*u-4.3*sin(room*2.74)+1.18*sin(.19*u+room);
    const tug=bell((u-21)/15.7)*(1.07*bell(ridge/2.7)-.47*bell((ridge-3.5)/1.95));
    const crease=bell((u+24)/16)*(.74*bell((z-.43*u-7+room)/1.88)-.29*bell((z-.43*u-10+room)/1.6));
    const loft=.38*bell((u-2)/14)*bell((z-2)/10);
    const edge=ramp(abs(x),28,39)*(.42*sin(z*.32+room)+.29*sin(z*.62+.5*room));
    return [x+edge*(1-ramp(h,20,28)),h+tug+crease+loft,z];
   });
  }
 }

}
