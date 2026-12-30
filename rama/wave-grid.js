import * as T from './vendor/three.module.min.js';
import {placeDrums} from './wake.js?v=25';
import {seaSpray} from './spray.js?v=25';

const tau=2*Math.PI;

// A single closed cylinder for the waterline view. The central rows use
// quarter-metre intervals under the boat and coarsen away from it. Two
// fans join them to the far side without a skirt or a second water surface.
// Positions are offsets in a chart rotated to the eye in the vertex shader.
export function waveGrid(radius,width,compact=false){
  const stops=[];
  for(let i=1;i<=32;i++)stops.push(i*.25);
  for(let i=1;i<=32;i++)stops.push(8+i*(.25+.013*i));
  for(let i=1;i<=22;i++)stops.push(29.312+i*(1.1+.055*i));
  // Both meshes sample the same waves under the drums. Thin only the
  // outlying rows, keeping the last row and the entire far cylinder.
  const rows=compact?stops.filter((t,i)=>t<=4||i%2===1):stops;
  const axis=[...rows.map(t=>-t).reverse(),0,...rows].map(t=>t*.001);
  const xs=[-width,...axis,width],n=xs.length;
  const limit=axis.at(-1),span=radius*tau-2*limit;
  const steps=Math.ceil(span/(radius*tau/1536));
  // Allocate each buffer once. The two fans use n triangles each, and
  // the join repeats the first row with a separate texture coordinate.
  const count=n*(axis.length+1)+2*(steps-1);
  const triangles=2*(n-1)*(axis.length-1)+2*n+2*(steps-2);
  const pos=new Float32Array(count*3),uv=new Float32Array(count*2);
  const indices=new Uint16Array(triangles*3);
  let next=0,cursor=0;
  function triangle(a,b,c){
    indices[cursor++]=a;indices[cursor++]=b;indices[cursor++]=c;
  }
  function row(s,columns){
    const angle=s/radius,y=radius*Math.cos(angle),z=radius*Math.sin(angle);
    for(const x of columns){
      const k=next++;
      pos[k*3]=x;pos[k*3+1]=y;pos[k*3+2]=z;
      uv[k*2+1]=angle/tau;
    }
  }
  for(const s of axis){
    const first=next;
    row(s,xs);
    if(first)for(let k=first+1;k<next;k++){
      triangle(k-n-1,k-n,k);triangle(k-n-1,k,k-1);
    }
  }
  const ends=[-width,width];
  let left=next-n,right=next-1;
  for(let j=1;j<steps;j++){
    const k=next;
    row(limit+span*j/steps,ends);
    if(j===1){
      for(let i=left;i<right;i++)triangle(i,i+1,k);
    }else triangle(left,right,k);
    triangle(right,k+1,k);
    left=k;right=k+1;
  }
  // Separate uv at the join. Copy the positions exactly to close the seam.
  const end=next;
  pos.copyWithin(3*end,0,3*n);
  for(let i=0;i<n;i++){
    uv[2*(end+i)+1]=1-limit/(radius*tau);
    if(i)triangle(left,end+i,end+i-1);
  }
  triangle(left,right,end+n-1);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.BufferAttribute(uv,2));
  geo.setIndex(new T.BufferAttribute(indices,1));
  return geo;
}

// Keep the chart, collision index and solid ice on the original belts.
// Swap only while drawing, never while building the visitor's obstacles.
export function waterline(vessel,model,belts){
  const R=model.projection.referenceRadius,r=R+model.sea.northCliff;
  const half=model.sea.width/2;
  const spray=seaSpray(vessel,model);
  const runup=new T.Vector2();
  for(const mesh of vessel.getObjectsByProperty('name','Seawall'))
    mesh.material.uniforms.runup.value=runup;
  const boat=vessel.getObjectByName('Resolution');
  const grids=[];
  let compact=false;
  return {
    render(camera,state,draw){
      const mesh=belts[0],u=mesh.material.uniforms;
      const {x,y,z}=camera.position;
      const distance=Math.hypot(Math.max(0,Math.abs(x)-half),r-Math.hypot(y,z));
      compact=(state.quality??1)<(compact?.97:.9);
      // Vertical field at the nearest water, in metres. Zero requests
      // all spectral bands even at the far side of the cylinder.
      u.waveSpan.value=compact?2000*distance/camera.projectionMatrix.elements[5]:0;
      const strength=(1-T.MathUtils.smoothstep(distance,.065,.115))*
        (1-T.MathUtils.smoothstep(state.ice,0,.075))*(1+.65*state.cloud);
      const clock=u.raftCentre.value.w<0?state.seconds:u.raftHeading.value.z;
      runup.set(clock,strength);
      u.swellTime.value=clock;
      u.swellPower.value=strength;
      u.atSteps.value=boat.visible;
      if(boat.visible&&u.raftCentre.value.w<0)placeDrums(boat.position,boat.quaternion);
      spray.update(camera,clock,strength,state);
      if(!strength)return draw();
      const grid=grids[Number(compact)]??=waveGrid(r,2*half,compact);
      const a=T.MathUtils.euclideanModulo(Math.atan2(z,y),tau);
      u.chartOrigin.value.set(T.MathUtils.clamp(x,-half,half),a/tau,Math.cos(a),Math.sin(a));
      const other=belts[1],old=mesh.geometry,visible=other.visible;
      mesh.geometry=grid;
      other.visible=false;
      try{return draw();}
      finally{mesh.geometry=old;other.visible=visible;}
    },
    release(){
      for(const grid of grids)grid?.dispose();
      grids.length=0;
      compact=false;
      runup.set(0,0);
      spray.dispose();
    }
  };
}
