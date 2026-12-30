import * as T from './vendor/three.module.min.js';
import {placeDrums} from './wake.js?v=25';
import {seaSpray} from './spray.js?v=25';

const tau=2*Math.PI;

// A single closed cylinder for the waterline view. The central rows use
// quarter-metre intervals under the boat and coarsen away from it. Two
// fans join them to the far side without a skirt or a second water surface.
// Positions are offsets in a chart rotated to the eye in the vertex shader.
export function waveGrid(radius,width){
  const geo=new T.BufferGeometry(),pos=[],uv=[],indices=[];
  const stops=[];
  for(let i=1;i<=32;i++)stops.push(i*.25);
  for(let i=1;i<=32;i++)stops.push(8+i*(.25+.013*i));
  for(let i=1;i<=22;i++)stops.push(29.312+i*(1.1+.055*i));
  const axis=[...stops.map(t=>-t).reverse(),0,...stops].map(t=>t*.001);
  const xs=[-width,...axis,width],n=xs.length;
  function vertex(x,s){
    const angle=s/radius;
    pos.push(x,radius*Math.cos(angle),radius*Math.sin(angle));
    uv.push(0,angle/tau);
  }
  for(const s of axis){
    for(const x of xs){
      const k=pos.length/3;
      vertex(x,s);
      if(k>=n&&x!==-width)indices.push(k-n-1,k-n,k,k-n-1,k,k-1);
    }
  }
  const last=pos.length/3-n,limit=axis.at(-1),span=radius*tau-2*limit;
  const steps=Math.ceil(span/(radius*tau/1536));
  let left=last,right=last+n-1;
  for(let j=1;j<steps;j++){
    const s=limit+span*j/steps,k=pos.length/3;
    vertex(-width,s);vertex(width,s);
    if(j===1){
      for(let i=left;i<right;i++)indices.push(i,i+1,k);
    }else indices.push(left,right,k);
    indices.push(right,k+1,k);
    left=k;right=k+1;
  }
  // Separate uv at the join. Copy the positions exactly to close the seam.
  const end=pos.length/3;
  for(let i=0;i<n;i++){
    pos.push(pos[3*i],pos[3*i+1],pos[3*i+2]);
    uv.push(0,uv[2*i+1]+1);
    if(i)indices.push(left,end+i,end+i-1);
  }
  indices.push(left,right,end+n-1);
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);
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
  let grid;
  return {
    render(camera,state,draw){
      const mesh=belts[0],u=mesh.material.uniforms;
      const {x,y,z}=camera.position;
      const distance=Math.hypot(Math.max(0,Math.abs(x)-half),r-Math.hypot(y,z));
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
      grid??=waveGrid(r,2*half);
      const a=T.MathUtils.euclideanModulo(Math.atan2(z,y),tau);
      u.chartOrigin.value.set(T.MathUtils.clamp(x,-half,half),a/tau,Math.cos(a),Math.sin(a));
      const other=belts[1],old=mesh.geometry,visible=other.visible;
      mesh.geometry=grid;
      other.visible=false;
      try{return draw();}
      finally{mesh.geometry=old;other.visible=visible;}
    },
    release(){
      grid?.dispose();
      grid=undefined;
      runup.set(0,0);
      spray.dispose();
    }
  };
}
