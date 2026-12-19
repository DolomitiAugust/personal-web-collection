// A photograph can be taken from a low seat or a close-up. Preserve that
// composition until the visitor actually takes a step or adjusts eye level.
export function interiorCamera(eye, reducedMotion, standingHeight=1.54) {
  const maxHalfSpan = Math.tan(48 * Math.PI / 180);
  const standingPitch = -6 * Math.PI / 180;
  let lens = 18, progress = 1, duration, pitch, rise;
  let manualPitch = false;
  const smooth = t => t*t*(3-2*t);

  function resize(aspect) {
    // Retain the photograph's framing at 3:2, but cap both axes at 96°.
    const limit = maxHalfSpan / Math.max(1, aspect);
    const shot = Math.min(limit, 18 / (lens * Math.max(.85, Math.min(aspect, 1.55))));
    const standing = Math.min(limit, 1 / Math.max(.85, aspect));
    eye.aspect = aspect;
    // The visitor's zoom multiplier stays independent of the base lens.
    eye.fov = 360 / Math.PI * Math.atan(shot + (standing - shot) * smooth(progress));
    eye.updateProjectionMatrix();
  }

  function preset(mm) {
    lens = mm;
    eye.zoom = 1;
    progress = 0;
    manualPitch = false;
    rise = null;
  }

  function setHeight(metres) {
    standingHeight = metres;
    const from = eye.position.y;
    const distance = Math.abs(from - metres);
    rise = distance > .001 ? {from, t:0, seconds:Math.max(.35, distance * .84)} : null;
    if (!rise) eye.position.y = metres;
  }

  function advance(dt, moved) {
    if (!progress && moved) {
      pitch = eye.rotation.x;
      if (!rise) setHeight(standingHeight);
      // A large change from a skirting close-up needs longer than a
      // regular step. Keep the horizon steady and never animate yaw.
      duration = Math.max(.38, rise?.seconds ?? 0, Math.abs(pitch-standingPitch), Math.abs(lens-18)*.027);
    }
    if (rise) {
      rise.t = reducedMotion.matches ? 1 : Math.min(1, rise.t + dt/rise.seconds);
      eye.position.y = rise.from + (standingHeight-rise.from)*smooth(rise.t);
      if (rise.t === 1) rise = null;
    }
    if (progress === 1 || (!progress && !moved)) return;
    progress = reducedMotion.matches ? 1 : Math.min(1, progress + dt/duration);
    if (!manualPitch) eye.rotation.x = pitch + (standingPitch-pitch)*smooth(progress);
    resize(eye.aspect);
  }

  return {
    resize, preset, advance, setHeight,
    keepPitch() { manualPitch = true },
    get changing() { return !!rise || (progress > 0 && progress < 1) }
  };
}

export function walkingCamera(eye, reducedMotion, select, draw) {
  const key = 'fourth-floor:eye-height';
  const values = [1.20, 1.40, 1.54, 1.65, 1.75, 1.85];
  let level = 1.54;
  try {
    const stored = Number(localStorage.getItem(key));
    if (values.includes(stored)) level = stored;
  } catch {}
  select.replaceChildren(...values.map(n => new Option(n.toFixed(2)+' m', String(n))));
  select.value = String(level);
  const camera = interiorCamera(eye, reducedMotion, level);
  select.onchange = () => {
    camera.setHeight(Number(select.value));
    try { localStorage.setItem(key,select.value) } catch {}
    draw();
  };
  return camera;
}
