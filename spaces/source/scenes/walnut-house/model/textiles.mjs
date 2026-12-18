// Alter the sewn pieces before export. Drawing units here match family.mjs.
// Seams and their panels go through the same continuous displacement field.
export function textiles({THREE:T,scene,P,mesh,group,rod}){
 const {sin,cos,exp,abs,min,max,PI}=Math;
 const bell=x=>exp(-x*x);
 const ramp=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);
 const west=scene.getObjectByName('WestLounge');

 function warp(o,offset){
  const g=o.geometry,p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const [x,h,z]=offset(P*p.getX(i),P*p.getY(i),P*p.getZ(i),i);
   p.setXYZ(i,x/P,h/P,z/P);
  }
  g.computeVertexNormals();
  g.computeBoundingBox();g.computeBoundingSphere();
 }

 // Cushion depressions are strongest beneath the hips and tail off towards
 // the welt. The wide chaise has a smaller compression at knee height.
 for(const o of west.children){
  const chaise=o.name==='Full length chaise';
  const seat=o.name==='Deep seat'||chaise;
  const back=o.name==='Down-filled back';
  if(!seat&&!back)continue;
  const k=(o.position.z*P+23.5-374)/41.36;
  warp(o,(x,h,z)=>{
   if(back){
    const tension=bell((x+2*k)/11)*bell((h+2)/6);
    const pleat=bell((x+3*k-.23*h+.23*sin(h*.62))/1.43)*bell((h+6)/4);
    return [x,h,z-ramp(z,1,5)*(.65*tension+.35*pleat)];
   }
   const v=z+(chaise?15.72:0);
   const seatDip=bell((x+2.8*cos(k*3))/10.8)*bell((v-1.3)/9.4);
   const edge=bell((abs(x)-14.1)/5);
   const crease=.24*edge*sin(.8*v+.43*x+1.8*k)*bell((v-2)/13);
   const low=chaise ? .47*bell((v-23)/9)*bell((x+1.2)/10) : 0;
   return [x,h+ramp(h,1.3,3.7)*(crease-(1.28-.36*k)*seatDip-low),z];
  });
 }
 // Move the existing blanket from behind the coffee table to the chaise.
 // Stretch only the supported section, retaining the original fold around
 // the front roll and its separate edging, tassels and selvedges.
 const support=west.children.find(o=>o.name==='Full length chaise');
 support.updateWorldMatrix(true,false);
 const down=new T.Raycaster();
 down.ray.direction.set(0,-1,0);
 for(const o of west.children){
  if(!/^(Oatmeal ribbed throw|Olive selvedge|Natural selvedge|Hand knotted edge|Whipstitched edge|Rolled hem|Twisted fringe)$/.test(o.name))continue;
  warp(o,(x,h,z)=>{
   const along=max(0,21.61-x),contact=min(1,along/7);
   const outward=x+31.48-1.84*along;
   const cross=z*1.28+39.2-.21*along+.67*sin(.28*x);
   const fall=1-ramp(h,15,20.6);
   const fold=.43*contact*bell((z-4.2+.29*along)/2.8);
   let height=h-.33+.2*contact+fold+.38*fall;
   if(outward<55.6&&h>18){
    down.ray.origin.set(o.position.x+outward/P,2,o.position.z+cross/P);
    const surface=down.intersectObject(support,false)[0];
    if(surface){
     const base=20.80+.93*contact;
     const drape=surface.point.y*P+.13+max(0,height-base)*.83;
     height=T.MathUtils.lerp(drape,height,ramp(outward,53,55.6));
    }
   }
   return [outward+.46*fall,height,cross];
  });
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

 // A ribbon protrudes from the open volume on the reading table. Keep the
 // pencil in the narrow clear sector between the book and the raised rim.
 group('EastLounge');
 const a=1.43,book=a-.19;
 const local=(u,v,h)=>[764.4+u*cos(a)-v*sin(a),505+u*sin(a)+v*cos(a),h];
 const [bx,bz]=local(-3.22,1.56,0);
 const verts=[],uv=[],indices=[];
 for(let i=0;i<=14;i++)for(const side of [-1,1]){
  const t=i/14,v=4.12+3.48*t+.13*side*t**12;
  verts.push((-.41*t+.11*sin(6*t)+side*.147)/P,(24.14-.26*ramp(t,0,.43)+.046*sin(PI*t))/P,v/P);
  uv.push((side+1)/2,t);
  const n=2*i;
  if(i&&side===1)indices.push(n-2,n,n-1,n-1,n,n+1);
 }
 const ribbon=new T.BufferGeometry();
 ribbon.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 ribbon.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 ribbon.setIndex(indices);ribbon.computeVertexNormals();
 mesh('Linen ribbon bookmark',ribbon,'olive',bx,bz,0,book);
 const line=u=>local(u,-5.11+.092*u,23.978);
 rod('Walnut pencil',line(-6.86),line(.46),.178,'wood');
 rod('Cedar point',line(.46),line(.91),.111,'woodLight');
 rod('Graphite nib',line(.91),line(1.11),.049,'ink');
 rod('End cap',line(-7.24),line(-6.86),.185,'brass');
}
