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

 // A pinched header opens into less regular folds. Gather the inner edge
 // toward the jamb so the handles and opening lights remain visible.
 for(const [j,o] of scene.getObjectByName('WindowsUpper').children
  .filter(o=>o.name==='Full linen curtain').entries()){
  const p=o.geometry.attributes.position,uv=o.geometry.attributes.uv;
  const side=Math.sign(p.getX(0)),edge=p.getX(0)*P,seed=j*3.78;
  const inward=j<6?1:-1;
  warp(o,(x,h,z,i)=>{
   const u=uv.getX(i)/1.7,t=uv.getY(i)/4.25;
   const loose=ramp(t,0,.62),hem=t**6;
   const folds=2*PI*(6.7*u+.048*sin(3*t+seed+5*u)+.064*sin(8*u));
   const lift=sin(3.6*t+seed+7*u);
   const width=.81+.033*cos(seed)+.032*loose*lift;
   const dx=.12*loose*sin(2*folds+seed)+.48*hem*sin(5*u+seed);
   const dz=(.33*lift+.16*sin(folds*1.8+seed+t*3)+.25*cos(11*u+seed))*loose;
   const wave=.37*sin(folds+.3*t)+.33*sin(13*u+seed)+.12*cos(folds*2);
   const y=127-125*t+hem*(wave-.94)-.18*(1-t)**8*abs(sin(folds));
   return [edge+(x-edge)*width+side*dx,y,z+inward*dz];
  });
  // A doubled-over bottom facing catches a narrow strip of side light.
  let cols=1;
  while(cols<p.count&&uv.getY(cols)===uv.getY(0))cols++;
  const pos=[],tex=[],idx=[];
  for(const rise of [0,.16,2.48,2.60])for(let i=0;i<cols;i++){
   const k=p.count-cols+i,n=pos.length/3;
   const depth=(rise===0||rise===2.6) ? .03 : .13;
   pos.push(p.getX(k),p.getY(k)+rise/P,p.getZ(k)+inward*depth/P);
   tex.push(uv.getX(k),4.25-rise/30);
   if(n>=cols&&i)idx.push(n-cols-1,n-1,n,n-cols-1,n,n-cols);
  }
  const hem=new T.BufferGeometry();
  hem.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  hem.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
  hem.setIndex(idx);hem.computeVertexNormals();
  const facing=new T.Mesh(hem,o.material);
  facing.name='Double turned curtain hem';
  facing.position.copy(o.position);facing.quaternion.copy(o.quaternion);
  o.parent.add(facing);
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
