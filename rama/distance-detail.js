import {BufferGeometry,BufferAttribute,Vector2} from './vendor/three.module.min.js';

// World-space vertices in the city batches coincide along strip boundaries.
// Snap them to the *same* grid in every batch. Duplicated corners keep their
// own normals and colours. The maximum displacement is 2.6 m, less than
// 0.6 screen pixels even at the inner edge of the transition band.
const cell=.003;
export function skyline(source){
  const pos=source.attributes.position.array,indices=source.index.array;
  const snapped=new Float32Array(pos.length);
  const id=new Float64Array(pos.length/3);
  for(let i=0;i<pos.length;i+=3){
    const x=Math.round(pos[i]/cell),y=Math.round(pos[i+1]/cell),z=Math.round(pos[i+2]/cell);
    snapped[i]=x*cell;snapped[i+1]=y*cell;snapped[i+2]=z*cell;
    id[i/3]=(x*32768+y)*32768+z;
  }
  const kept=new indices.constructor(indices.length);
  let n=0;
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i],b=indices[i+1],c=indices[i+2];
    if(id[a]===id[b]||id[a]===id[c]||id[b]===id[c])continue;
    kept[n++]=a;kept[n++]=b;kept[n++]=c;
  }
  if(!n||n>indices.length*.85)return source;
  const small=new BufferGeometry();
  small.attributes={...source.attributes,position:new BufferAttribute(snapped,3)};
  small.setIndex(new BufferAttribute(kept.slice(0,n),1));
  small.computeBoundingSphere();
  return small;
}

export function distanceDetail(renderer,vessel){
  const batches=[],size=new Vector2();
  vessel.traverse(mesh=>{
    if(!mesh.userData.district||mesh.geometry.index.count<900||
       !/-(metal|stone)$/.test(mesh.name))return;
    const fine=mesh.geometry;
    if(!fine.boundingSphere)fine.computeBoundingSphere();
    batches.push({mesh,fine,sphere:fine.boundingSphere,far:false});
  });
  // During inspection use the actual render resolution, including
  // changes of field of view, display density and binocular zoom.
  return (camera,draw)=>{
    const perKm=2/(renderer.getDrawingBufferSize(size).y*camera.projectionMatrix.elements[5]);
    try{
      for(const b of batches){
        const px=perKm*(b.sphere.center.distanceTo(camera.position)-b.sphere.radius);
        b.far=px>(b.far?.0046:.0056);
        if(b.far&&b.mesh.parent.visible){
          b.small??=skyline(b.fine);
          b.mesh.geometry=b.small;
        }
      }
      draw();
    }finally{
      // Passage, shadows on later visits and collision queries always
      // start with the original geometry, even after a context loss.
      for(const b of batches)b.mesh.geometry=b.fine;
    }
  };
}
