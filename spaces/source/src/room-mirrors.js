// Render a clipped view from behind a real mirror. Only one small target
// is allocated, and only after the visitor stops in front of the glass.
export function roomMirrors(T, root, scene, renderer, eye) {
  const mirrors = [], frustum = new T.Frustum(), projection = new T.Matrix4();
  const camera = new T.PerspectiveCamera(), up = new T.Vector3(0,1,0);
  const right = new T.Vector3(), forward = new T.Vector3(), delta = new T.Vector3();
  let target, finish, active;
  root.traverse(mesh => {
    if (!mesh.isMesh || mesh.material.name !== 'mirror') return;
    const box = new T.Box3().setFromObject(mesh,true);
    const size = box.getSize(new T.Vector3());
    const width = Math.max(size.x,size.z);
    // Exclude merged groups of mirrors on several walls and small hardware.
    if (Math.min(size.x,size.z) > .06 || width < .32 || width > 1.7 || size.y < .35) return;
    mirrors.push({mesh,box,width,height:size.y,axis:size.x<size.z?'x':'z',
      centre:box.getCenter(new T.Vector3()),base:mesh.material,original:mesh.geometry});
  });
  function reset() {
    if (!active) return false;
    active.mesh.material = active.base;
    active.mesh.geometry = active.original;
    active = null;
    return true;
  }
  function refresh(inside,quality) {
    const changed = reset();
    if (!inside || quality === 'smooth' || !mirrors.length) return changed;
    eye.updateMatrixWorld();
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse));
    let best = .012, selected;
    for (const item of mirrors) {
      if (!item.mesh.visible || !frustum.intersectsBox(item.box)) continue;
      delta.subVectors(eye.position,item.centre);
      const dist = delta.length(), depth = Math.abs(delta[item.axis]);
      if (dist > 6.8 || depth < .12 || depth < dist*.14) continue;
      const area = item.width * item.height * depth / (dist*dist*dist);
      if (area > best) { best = area; selected = item; }
    }
    if (!selected) return changed;
    const {mesh,axis,width,height,centre,original} = selected;
    const sign = Math.sign(eye.position[axis]-centre[axis]);
    forward.set(0,0,0)[axis] = sign;
    right.crossVectors(forward,up);
    // The image plane is the mirror itself. The asymmetric frustum clips
    // everything behind it, even for an oblique view from the doorway.
    const gap = Math.abs(eye.position[axis]-centre[axis]);
    camera.position.copy(eye.position).addScaledVector(forward,-2*gap);
    camera.lookAt(delta.copy(camera.position).add(forward));
    camera.updateMatrixWorld();
    delta.subVectors(centre,camera.position);
    const x = delta.dot(right), y = delta.y;
    camera.near = gap;
    camera.far = 100;
    camera.projectionMatrix.makePerspective(x-width/2,x+width/2,y+height/2,y-height/2,gap,100);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    if (!target) {
      target = new T.WebGLRenderTarget(1,1,{
        type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType
      });
      finish = new T.MeshBasicMaterial({map:target.texture,color:0xf3efe8,side:T.DoubleSide});
    }
    const scale = (quality==='detail'?640:384)/Math.max(width,height);
    target.setSize(Math.round(width*scale),Math.round(height*scale));
    if (selected.side !== sign) {
      selected.surface?.dispose();
      selected.surface = original.clone();
      selected.side = sign;
      const p = original.attributes.position, uv = new Float32Array(p.count*2);
      for (let i=0; i<p.count; i++) {
        delta.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld).sub(centre);
        uv[2*i] = .5+delta.dot(right)/width;
        uv[2*i+1] = .5+delta.y/height;
      }
      selected.surface.setAttribute('uv',new T.BufferAttribute(uv,2));
    }
    const before = renderer.getRenderTarget();
    mesh.visible = false;
    try {
      renderer.setRenderTarget(target);
      renderer.render(scene,camera);
    } finally {
      mesh.visible = true;
      renderer.setRenderTarget(before);
    }
    active = selected;
    mesh.geometry = selected.surface;
    mesh.material = finish;
    return true;
  }
  return {refresh,reset};
}
