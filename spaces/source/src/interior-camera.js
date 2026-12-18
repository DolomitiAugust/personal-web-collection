// A selected photograph can be a low seat or a close-up. Only leave it
// after an actual step, and never turn the visitor back towards its target.
export function interiorCamera(eye, reducedMotion) {
  const maxHalfSpan = Math.tan(48 * Math.PI / 180);
  const standingPitch = -6 * Math.PI / 180;
  let lens = 18, progress = 1, blend = 1, height, pitch;
  let manualPitch = false, manualZoom = false;

  function resize(aspect) {
    // Half-spans on a plane 1 m away. Retain the photograph's framing at
    // 3:2, but cap both axes at 96° on very wide and very tall displays.
    const limit = maxHalfSpan / Math.max(1, aspect);
    const shot = Math.min(limit, 18 / (lens * Math.max(.85, Math.min(aspect, 1.55))));
    const standing = Math.min(limit, 1 / Math.max(.85, aspect));
    eye.aspect = aspect;
    eye.fov = 360 / Math.PI * Math.atan(shot + (standing - shot) * blend);
    eye.updateProjectionMatrix();
  }

  function preset(mm) {
    lens = mm;
    eye.zoom = 1;
    progress = blend = 0;
    manualPitch = manualZoom = false;
  }

  function advance(dt, moved) {
    if (progress === 1 || (!progress && !moved)) return;
    if (!progress) {
      height = eye.position.y;
      pitch = eye.rotation.x;
    }
    progress = reducedMotion.matches ? 1 : Math.min(1, progress + dt / .44);
    const k = progress * progress * (3 - 2 * progress);
    eye.position.y = height + (1.54 - height) * k;
    if (!manualPitch) eye.rotation.x = pitch + (standingPitch - pitch) * k;
    if (!manualZoom) {
      blend = k;
      resize(eye.aspect);
    }
  }

  return {
    resize, preset, advance,
    keepPitch() { manualPitch = true },
    keepZoom() { manualZoom = true },
    get changing() { return progress > 0 && progress < 1 }
  };
}
