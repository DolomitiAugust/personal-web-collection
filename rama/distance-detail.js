import {BufferGeometry,BufferAttribute,Vector2,Matrix4,Frustum,Sphere} from './vendor/three.module.min.js';

// Snap adjoining strips to one grid, keeping separate normals and colours
// for their sharp corners. A 3 m grid moves a vertex at most 2.6 m, under
// 0.6 pixels at the inner edge of the transition. Suit coordinates are metres.
export function skyline(source,cell=.003){
  const pos=source.attributes.position.array,indices=source.index.array;
  const id=new Float64Array(pos.length/3),snapped=new Float32Array(pos.length);
  const grid=v=>Math.floor(v/cell+.5);
  for(let i=0;i<pos.length;i+=3){
    const x=grid(pos[i]),y=grid(pos[i+1]),z=grid(pos[i+2]);
    snapped[i]=x*cell;snapped[i+1]=y*cell;snapped[i+2]=z*cell;
    id[i/3]=(x*32768+y)*32768+z;
  }
  const kept=new indices.constructor(indices.length);
  const remap=new Int32Array(id.length).fill(-1);
  let n=0,vertices=0;
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i],b=indices[i+1],c=indices[i+2];
    if(id[a]===id[b]||id[a]===id[c]||id[b]===id[c])continue;
    for(let j=i;j<i+3;j++){
      const k=indices[j];
      if(remap[k]<0)remap[k]=vertices++;
      kept[n++]=remap[k];
    }
  }
  if(!n)return source;
  // Upload only referenced vertices. These buffers are owned entirely by
  // this distant mesh, so eviction never frees a nearby mesh's attributes.
  const normal=source.attributes.normal.array,color=source.attributes.color.array;
  const xyz=new Float32Array(3*vertices),normals=new Int8Array(xyz.length),rgb=new Uint8Array(xyz.length);
  const turn=source.attributes.aConduit?.array,arc=turn&&new Uint16Array(vertices);
  for(let i=0;i<remap.length;i++){
    if(remap[i]<0)continue;
    if(arc)arc[remap[i]]=turn[i];
    for(let j=0;j<3;j++){
      const from=3*i+j,to=3*remap[i]+j;
      xyz[to]=snapped[from];
      normals[to]=Math.floor(normal[from]*127+.5);
      rgb[to]=color[from]*255+.5;
    }
  }
  const small=new BufferGeometry();
  small.setAttribute('position',new BufferAttribute(xyz,3));
  small.setAttribute('normal',new BufferAttribute(normals,3,true));
  small.setAttribute('color',new BufferAttribute(rgb,3,true));
  if(arc)small.setAttribute('aConduit',new BufferAttribute(arc,1));
  const Index=vertices<65535?Uint16Array:Uint32Array;
  small.setIndex(new BufferAttribute(new Index(kept.subarray(0,n)),1));
  if(!source.boundingSphere)source.computeBoundingSphere();
  small.boundingSphere=source.boundingSphere.clone();
  small.boundingSphere.radius+=cell*.87;
  return small;
}

function shown(mesh){
  for(let o=mesh;o;o=o.parent)if(!o.visible)return false;
  return true;
}

export function distanceDetail(renderer,vessel,sun){
  const batches=[],cache=new Map(),size=new Vector2();
  const view=new Frustum(),matrix=new Matrix4(),sphere=new Sphere();
  let frame=0;
  vessel.traverse(mesh=>{
    const suit=mesh.name==='Survey suit',shore=mesh.name==='North shore descent';
    if(!suit&&!shore&&!mesh.userData.district&&mesh.name!=='Three stairways and five terraces')return;
    const fine=mesh.geometry;
    if(fine.index.count<900||!fine.attributes.normal||!fine.attributes.color)return;
    if(!fine.boundingSphere)fine.computeBoundingSphere();
    if(mesh.isInstancedMesh&&!mesh.boundingSphere)mesh.computeBoundingSphere();
    // The five figures share just two suits. The same originals also dress
    // expedition actors outside the vessel, who control their own lifetime.
    if(!cache.has(fine))cache.set(fine,{fine,suit,cell:suit?.09:shore?.0005:.003});
    batches.push({mesh,entry:cache.get(fine),bounds:mesh.boundingSphere||fine.boundingSphere,far:false});
  });

  function release(before=Infinity){
    for(const e of cache.values()){
      if(e.small&&e.small!==e.fine&&e.lastSmall<=before){
        e.small.dispose();
        e.small=null;
      }
      // Three releases GPU buffers only. Keep full CPU triangles for
      // collision queries and another upload on the next close approach.
      if(!e.suit&&e.lastFine&&e.lastFine<=before){
        e.fine.dispose();
        e.lastFine=0;
      }
    }
  }

  function drawDetail(camera,draw){
    frame++;
    camera.updateWorldMatrix(true,false);
    view.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    const map=renderer.shadowMap;
    let shadow;
    if(sun?.castShadow&&map?.enabled&&(map.autoUpdate||map.needsUpdate)){
      sun.updateWorldMatrix(true,false);
      sun.target.updateWorldMatrix(true,false);
      sun.shadow.updateMatrices(sun);
      shadow=sun.shadow.getFrustum();
    }
    // Use the actual drawing buffer, field of view and binocular zoom.
    const perKm=2/(renderer.getDrawingBufferSize(size).y*camera.projectionMatrix.elements[5]);
    try{
      for(const b of batches){
        const {mesh,entry:e}=b;
        if(!shown(mesh))continue;
        mesh.updateWorldMatrix(true,false);
        sphere.copy(b.bounds).applyMatrix4(mesh.matrixWorld);
        if(!view.intersectsSphere(sphere)&&!(mesh.castShadow&&shadow?.intersectsSphere(sphere)))continue;
        const px=perKm*(sphere.center.distanceTo(camera.position)-sphere.radius);
        const cell=e.cell*mesh.matrixWorld.getMaxScaleOnAxis();
        b.far=px>cell*(b.far?4.6:5.6)/3;
        if(b.far){
          e.small??=skyline(e.fine,e.cell);
          mesh.geometry=e.small;
          e.lastSmall=frame;
        }
        if(mesh.geometry===e.fine)e.lastFine=frame;
      }
      draw();
    }finally{
      // Queries outside the draw always see original geometry. Keep a short
      // history across camera turns and zooms without scheduling idle frames.
      for(const b of batches)b.mesh.geometry=b.entry.fine;
      release(frame-90);
    }
  }
  drawDetail.release=release;
  return drawDetail;
}
