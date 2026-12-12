/**
 * Five furnished bedrooms traced from the supplied fourth-floor plan.
 * Plan units are pixels (48.775 px/m); x goes right, z goes down, h goes up.
 * Bed-local +v points from the headboard to the foot of the bed.
 */
export function bedrooms(api) {
  const { THREE, box, ball, cyl, rod, mat, group, mesh } = api;
  const PI = Math.PI;
  const SCALE = 48.775;
  const fabricMaterials = new Map();
  let prefix = '';
  let serial = 0;
  const name = (s) => `${prefix}_${s}_${++serial}`;
  const point = (x, z, a, u, v, h) => [
    x + u * Math.cos(a) - v * Math.sin(a),
    z + u * Math.sin(a) + v * Math.cos(a),
    h,
  ];
  function local(x, z, a = 0) {
    return {
      p: (u, v, h) => point(x, z, a, u, v, h),
      b(s, u, v, h, w, d, height, material, radius = 0) {
        const p = point(x, z, a, u, v, h);
        return box(name(s), ...p, w, d, height, material, radius, a);
      },
      e(s, u, v, h, w, d, height, material, angle = 0) {
        const p = point(x, z, a, u, v, h);
        return ball(name(s), ...p, w, d, height, material, a + angle);
      },
      c(s, u, v, h, radius, height, material, topRadius = radius) {
        return cyl(name(s), ...point(x, z, a, u, v, h), radius, height, material, topRadius);
      },
      r(s, u1, v1, h1, u2, v2, h2, radius, material) {
        return rod(name(s), point(x, z, a, u1, v1, h1), point(x, z, a, u2, v2, h2), radius, material);
      },
      m(s, geometry, material, u = 0, v = 0, h = 0, yaw = 0) {
        return mesh(name(s), geometry, material, ...point(x, z, a, u, v, h), a + yaw);
      },
    };
  }

  // All cloth is actual indexed geometry. The source coordinates below remain
  // in plan pixels; only vertex positions are converted to metres here.
  function fabricFinish(key) {
    if (!fabricMaterials.has(key)) {
      const source = key === 'white' || key === 'cream' ? 'linen' : key;
      const material = mat(source).clone();
      material.name = source;
      material.color.copy(mat(key).color);
      if (key === 'rust') material.color.lerp(mat('linen').color, 0.22);
      if (key === 'coralLight') material.color.lerp(mat('cream').color, 0.18);
      if (key === 'sage') material.color.lerp(mat('cream').color, 0.06);
      material.roughness = 0.94;
      material.metalness = 0;
      fabricMaterials.set(key, material);
    }
    return fabricMaterials.get(key);
  }

  function fabricShell(nu, nv, upper, lower, label, restSize = [32, 32]) {
    const positions = [], uvs = [], indices = [];
    const stride = nu + 1;
    const layerSize = stride * (nv + 1);
    for (const fn of [upper, lower]) {
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const p = fn(i / nu, j / nv);
        positions.push(p[0] / SCALE, p[2] / SCALE, p[1] / SCALE);
        uvs.push(i / nu * restSize[0] / 32, j / nv * restSize[1] / 32);
      }
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = j * stride + i, b = a + 1, c = a + stride, d = c + 1;
      indices.push(a, c, b, b, c, d);
      indices.push(a + layerSize, b + layerSize, c + layerSize,
        b + layerSize, d + layerSize, c + layerSize);
    }
    const border = [];
    for (let i = 0; i <= nu; i++) border.push(i);
    for (let j = 1; j <= nv; j++) border.push(j * stride + nu);
    for (let i = nu - 1; i >= 0; i--) border.push(nv * stride + i);
    for (let j = nv - 1; j > 0; j--) border.push(j * stride);
    for (let i = 0; i < border.length; i++) {
      const a = border[i], b = border[(i + 1) % border.length];
      indices.push(a, b, a + layerSize, b, b + layerSize, a + layerSize);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(indices);
    g.computeVertexNormals();
    g.computeBoundingBox();
    g.computeBoundingSphere();
    g.userData = { fabric: true, fabricLabel: label, units: 'metres', grid: [nu, nv] };
    return g;
  }

  function borderCurve(fn, n = 42, inset = 0, yOffset = 0) {
    const points = [];
    const add = (s, t) => {
      const p = fn(inset + s * (1 - inset * 2), inset + t * (1 - inset * 2));
      points.push(new THREE.Vector3(p[0] / SCALE, (p[2] + yOffset) / SCALE, p[1] / SCALE));
    };
    for (let j = 0; j < n; j++) add(j / n, 0);
    for (let j = 0; j < n; j++) add(1, j / n);
    for (let j = 0; j < n; j++) add(1 - j / n, 1);
    for (let j = 0; j < n; j++) add(0, 1 - j / n);
    return new THREE.CatmullRomCurve3(points, true, 'centripetal');
  }

  function pipingGeometry(fn, radius = 0.055, inset = 0, yOffset = 0) {
    return new THREE.TubeGeometry(borderCurve(fn, 42, inset, yOffset), 260, radius / SCALE, 5, true);
  }

  // A rounded rectangular grid retains the little squared, pinched corners of
  // sewn cushions. It never projects several grid vertices onto one edge.
  function fabricPlan(s, t, w, d, corner = 2.5) {
    const u = s * 2 - 1, v = t * 2 - 1;
    return [
      (w / 2 - corner) * u + corner * u * Math.sqrt(1 - v * v * 0.5),
      (d / 2 - corner) * v + corner * v * Math.sqrt(1 - u * u * 0.5),
    ];
  }

  function tiltLocal(objects, tilt) {
    if (!tilt) return;
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), tilt);
    objects.forEach((object) => object.quaternion.multiply(q));
  }

  function softCushion(f, label, u, v, h, w, d, loft, material, phase = 0, yaw = 0, tilt = 0, support = null) {
    const shape = (s, t, underside = false) => {
      const X = s * 2 - 1, Z = t * 2 - 1;
      const p = fabricPlan(s, t, w, d, Math.min(2.8, w * 0.1, d * 0.13));
      const fill = Math.pow(Math.max(0, (1 - X ** 4) * (1 - Z ** 4)), 0.62);
      const edge = Math.min(1 - Math.abs(X), 1 - Math.abs(Z));
      const pinch = Math.max(0, Math.min(1, edge * 8)) * Math.exp(-edge * 8);
      const tinyCreases = (Math.sin(X * 35 + Z * 8 + phase) * 0.22
        + Math.sin(Z * 31 - X * 9 + phase * 2) * 0.15) * pinch;
      const depression = Math.exp(-((X + 0.12) ** 2 / 0.19 + (Z - 0.04) ** 2 / 0.40));
      const height = underside ? 0.08 + fill * 0.13 : 0.58 + loft * fill * (1 + X * 0.055 - Z * 0.035)
        - depression * loft * 0.16 + tinyCreases;
      p[0] += 0.22 * Math.sin(Z * 7 + phase) * Math.abs(X) ** 5;
      p[1] += 0.18 * Math.sin(X * 8 + phase) * Math.abs(Z) ** 5;
      return [p[0], p[1], height + (support ? support(p[0], p[1]) : 0)];
    };
    const top = (s, t) => shape(s, t, false);
    const bottom = (s, t) => shape(s, t, true);
    const body = f.m(label, fabricShell(40, 30, top, bottom, label, [w, d]), fabricFinish(material), u, v, h, yaw);
    const seam = f.m(`${label}FineWelt`, pipingGeometry(top, 0.045, 0.004, -0.25),
      material === 'white' ? 'linen' : material, u, v, h, yaw);
    tiltLocal([body, seam], tilt);
    return [body, seam];
  }

  function bendPastEdge(value, limit, radius = 3.0) {
    const excess = Math.max(0, Math.abs(value) - limit);
    const angle = Math.min(PI / 2, excess / radius);
    const tail = Math.max(0, excess - radius * PI / 2);
    return {
      value: Math.sign(value) * (Math.min(Math.abs(value), limit) + radius * Math.sin(angle) + tail * 0.15),
      drop: radius * (1 - Math.cos(angle)) + tail,
    };
  }

  function bedTextiles(f, width, length, accent, phase) {
    const hw = width / 2;
    const head = -length / 2 + 24;
    const foot = length / 2;
    const bodyHeight = (u, v) => {
      const soft = 0.36 * Math.sin(u * 0.19 + v * 0.08 + phase)
        + 0.25 * Math.sin(u * 0.09 - v * 0.21 + 1.7 + phase)
        + 0.12 * Math.sin(u * 0.43 + v * 0.15 + phase * 0.7);
      const pull = 0.68 * Math.exp(-(((u * 0.23 + v - 14 - phase) / 3.1) ** 2))
        * Math.exp(-(((u + width * 0.15) / (width * 0.46)) ** 2));
      const turnback = 1.9 * Math.exp(-(((v - head - 2.7) / 3.7) ** 2));
      const crease = (slope,a,b,k)=>Math.exp(-Math.pow((v-u*slope-a+.46*Math.sin(.29*u+phase))/b,2)-Math.pow((u-k)/12,2));
      return 27.05 + soft*1.22 + pull + turnback
        + .75*crease(-.52,-18,1.35,-23) - .39*crease(-.52,-16,1.22,-22)
        + .69*crease(.66,-23,1.57,17) + .47*crease(.55,-16,1.55,23)
        + .57*crease(.24,6,1.16,-17) - .32*crease(.24,7.8,1.36,-20)
        + .66*crease(-.68,26,1.74,20) + .58*crease(-.36,-11,1.35,-7);
    };
    const sheet = (s, t) => {
      const p = fabricPlan(s, t, width + 2, length + 1.8, 2.3);
      const U = bendPastEdge(p[0], hw - 0.6, 1.1);
      const V = bendPastEdge(p[1], length / 2 - 0.9, 1.1);
      return [U.value, V.value, 24.45 - Math.max(U.drop, V.drop)
        + 0.045 * Math.sin(p[0] * 0.7 + p[1] * 0.3 + phase)];
    };
    const sheetLower = (s, t) => { const p = sheet(s, t); p[2] -= 0.16; return p; };
    f.m('FittedCottonSheet', fabricShell(48, 56, sheet, sheetLower, 'FittedCottonSheet', [width + 2, length + 1.8]), fabricFinish('linen'));
    const mattressEdge = (s, t) => { const p = fabricPlan(s, t, width - 0.5, length - 0.9, 3.2); return [p[0], p[1], 22.95]; };
    f.m('MattressFinePiping', pipingGeometry(mattressEdge, 0.08), 'linen');

    const duvet = (s, t) => {
      const rawU = (s - 0.5) * (width + 21);
      let rawV = head + t * (foot + 10 - head);
      rawV += (0.58 * Math.sin(rawU * 0.16 + phase) + 0.23 * Math.sin(rawU * 0.37)) * Math.exp(-t * 13);
      const U = bendPastEdge(rawU, hw - 2.4, 3.2);
      const V = bendPastEdge(rawV, foot - 2.4, 3.3);
      const sideGather = 0.36 * Math.sin(rawV * 0.29 + rawU * 0.08 + phase) * Math.min(1, U.drop / 5);
      const cornerWeight = Math.max(U.drop, V.drop) + Math.min(U.drop, V.drop) * 0.19;
      return [U.value + sideGather, V.value,
        bodyHeight(Math.max(-hw, Math.min(hw, rawU)), Math.min(foot, rawV)) - cornerWeight];
    };
    const duvetLower = (s, t) => {
      const p = duvet(s, t);
      const edge = Math.min(s, 1 - s, t, 1 - t);
      p[2] -= 0.72 + 1.72 * Math.min(1, edge * 10);
      return p;
    };
    f.m('IvoryDownDuvet', fabricShell(72, 80, duvet, duvetLower, 'IvoryDownDuvet', [width + 21, foot + 10 - head]), fabricFinish('cream'));
    f.m('DuvetFineRolledHem', pipingGeometry(duvet, 0.065, 0.002, -0.20), 'linen');
    // Two separate sewn pillowcases; broad rectangular loft and edge pinches
    // replace the earlier pill-shaped ellipsoids.
    softCushion(f, 'CottonPillowLeft', -width * 0.243, -length / 2 + 13.2, 24.35,
      width * 0.435, 21.2, 7.2, 'white', phase, -0.028);
    softCushion(f, 'CottonPillowRight', width * 0.243, -length / 2 + 13.7, 24.35,
      width * 0.435, 21.6, 6.9, 'white', phase + 2.4, 0.036);
    const throwMaterial = accent === 'coral' ? 'coralLight' : accent === 'ochre' ? 'linen' : accent;
    const cushionU = width * 0.16, cushionV = -length / 2 + 27, cushionYaw = -0.13;
    const cushionSupport = (cu, cv) => bodyHeight(
      cushionU + cu * Math.cos(cushionYaw) - cv * Math.sin(cushionYaw),
      cushionV + cu * Math.sin(cushionYaw) + cv * Math.cos(cushionYaw)) - 0.05;
    softCushion(f, 'LinenAccentCushion', cushionU, cushionV, 0,
      18.7, 15.2, 5.2, throwMaterial, phase + 4.7, cushionYaw, 0, cushionSupport);

    const throwAt = (s, t) => {
      const rawU = (s - 0.5) * (width + 30) + 2.5;
      const rawV = foot - 18.8 + (t - 0.5) * 25.8 + rawU * 0.052
        + 0.47 * Math.sin(rawU * 0.15 + phase) * Math.abs(t * 2 - 1) ** 4;
      const U = bendPastEdge(rawU, hw - 2.25, 3.72);
      const boundedU = Math.max(-hw, Math.min(hw, rawU));
      const diagonalFold = 0.62 * Math.exp(-(((rawU * 0.36 + rawV - foot + 13) / 2.1) ** 2));
      const wrinkles = 0.16 * Math.sin(rawU * 0.45 + rawV * 0.24 + phase)
        + 0.09 * Math.sin(rawU * 0.77 - rawV * 0.32 + phase * 1.7);
      const looseEdge = 0.26 * Math.sin(rawV * 0.63 + phase) * Math.min(1, U.drop / 8);
      return [U.value + looseEdge + Math.sign(rawU)*Math.min(.4,U.drop*.22), rawV,
        bodyHeight(boundedU, rawV) + 0.50 + diagonalFold + wrinkles - U.drop];
    };
    const throwLower = (s, t) => { const p = throwAt(s, t); p[2] -= 0.24; return p; };
    f.m('LooseLinenThrow', fabricShell(88, 38, throwAt, throwLower, 'LooseLinenThrow', [width + 30, 25.8]), fabricFinish(throwMaterial));
    f.m('LinenThrowTurnedHem', pipingGeometry(throwAt, 0.043, 0.006, 0.015), throwMaterial);
    f.m('LinenThrowInsetStitch', pipingGeometry(throwAt, 0.021, 0.025, 0.025), 'linen');
  }

  function globeLamp(x, z, h, color = 'ink', radius = 4.6) {
    cyl(name('LampDiskBase'), x, z, h + 0.7, radius * 0.85, 1.4, color);
    cyl(name('LampStem'), x, z, h + 7, 0.55, 12, color);
    cyl(name('LampGlobeCollar'), x, z, h + 13.1, 1.6, 1.5, 'brass');
    ball(name('OpalLampGlobe'), x, z, h + 16.5, radius * 2, radius * 2, radius * 2, 'light');
  }

  function books(x, z, h, a = 0, accent = 'coral') {
    const f = local(x, z, a);
    f.b('BookLower', 0, 0, h + 0.55, 10.5, 7.2, 1.1, 'woodDark', 0.25);
    f.b('BookPageBlock', 0.4, -0.2, h + 1.35, 9.1, 6.4, 0.65, 'cream', 0.15);
    f.b('BookUpper', -0.6, 0.5, h + 2.15, 9.4, 6.7, 1.0, accent, 0.2);
  }

  function plant(x, z, base, color = 'ceramic', small = false) {
    const r = small ? 2.5 : 4.0;
    cyl(name('PlantPot'), x, z, base + r, r * 0.8, r * 2, color, r);
    cyl(name('PlantSoil'), x, z, base + r * 2 + 0.1, r * 0.82, 0.45, 'woodDark');
    rod(name('PlantStem'), [x, z, base + r * 2], [x, z, base + r * 5.7], 0.35, 'leaf');
    for (let j = 0; j < 3; j++) {
      const a = j * 2.4 + 0.4;
      const leaf = ball(name('PlantLeaf'), x + Math.cos(a) * r, z + Math.sin(a) * r,
        base + r * (3.2 + j * 0.8), r * 2.8, r * 0.95, r * 1.05, 'sage', a);
      leaf.rotation.z += (j % 2 ? -0.3 : 0.3);
    }
  }

  function bedside(x, z, a, accent, lamp = true, extra = false) {
    const f = local(x, z, a);
    f.b('NightstandBody', 0, 0, 18, 20, 19, 12, 'wood', 1.2);
    f.b('NightstandTop', 0, 0, 25, 22, 21, 2, 'woodDark', 1.0);
    f.b('DrawerShadow', 0, 9.6, 18.3, 18.5, 0.35, 9, 'ink', 0.2);
    f.b('NightstandDrawer', 0, 9.9, 18.5, 18, 0.65, 8.5, 'wood', 0.45);
    f.r('NightstandPull', -3, 10.6, 19.3, 3, 10.6, 19.3, 0.28, 'brass');
    f.b('DrawerBottomReveal', 0, 10.0, 14.0, 18.0, 0.35, 0.3, 'woodDark', 0.1);
    for (const u of [-7.2, 7.2]) for (const v of [-6.8, 6.8]) {
      f.r('NightstandLeg', u, v, 1, u, v, 12.5, 0.75, 'ink');
    }
    if (lamp) {
      const p = f.p(-5.0, -3.0, 0);
      globeLamp(p[0], p[1], 26, 'ink', 4.0);
      const wire = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-5 / SCALE, 26.4 / SCALE, -3 / SCALE),
        new THREE.Vector3(-7 / SCALE, 25.8 / SCALE, -8.6 / SCALE),
        new THREE.Vector3(-7.8 / SCALE, 19 / SCALE, -10 / SCALE),
        new THREE.Vector3(-8 / SCALE, 10.4 / SCALE, -10.2 / SCALE),
      ], false, 'centripetal');
      f.m('LampPowerCord', new THREE.TubeGeometry(wire, 30, 0.055 / SCALE, 5, false), 'ink');
      f.b('BedsideSocketPlate', -8, -10.5, 10, 3.3, 0.45, 4.2, 'cream', 0.35);
      f.b('LampPowerPlug', -8, -10.0, 10, 1.8, 1.4, 1.8, 'ink', 0.3);
    }
    if (extra) {
      const p = f.p(4.2, 4.0, 0);
      books(p[0], p[1], 26.1, a + 0.06, accent);
    }
  }

  function bed({ x, z, a, width, length, accent, head = 'linen', sides = [-1, 1] }) {
    const f = local(x, z, a);
    // The pale floor rug extends beyond the foot, without reaching a room door.
    f.b('BedRug', 0, 7, 0.42, width + 23, length + 18, 0.75, 'rug', 5);
    f.b('RugBorderLeft', -width / 2 - 7.5, 7, 0.84, 0.65, length + 6, 0.12, 'rust', 0.15);
    f.b('RugBorderRight', width / 2 + 7.5, 7, 0.84, 0.65, length + 6, 0.12, 'rust', 0.15);
    for (const u of [-width / 2 + 7, width / 2 - 7]) for (const v of [-length / 2 + 8, length / 2 - 8]) {
      f.c('BedTaperLeg', u, v, 4.2, 1.45, 8.4, 'woodDark', 1.05);
    }
    f.b('BedShadowPlinth', 0, 0, 7, width - 5, length - 5, 5.0, 'woodDark', 2);
    f.b('BedWoodFrame', 0, 0, 10.6, width + 2.4, length + 2.8, 6.4, 'wood', 2.0);
    f.b('BedFootRail', 0, length / 2 + 1.2, 12.2, width + 1.4, 1.5, 6.8, 'woodDark', 0.6);
    f.b('HeadboardWoodEdge', 0, -length / 2 - 2.5, 33.2, width + 7.0, 4.0, 48.5, 'wood', 2.0);
    softCushion(f, 'TailoredFabricHeadboard', 0, -length / 2 - 0.6, 35,
      width + 1.7, 41.5, 1.35, head, x * 0.01, 0, PI / 2);
    f.b('Mattress', 0, 0, 18, width - 1.0, length - 1.2, 11.8, 'white', 4.5);
    bedTextiles(f, width, length, accent, x * 0.017 + z * 0.011);
    for (const sign of sides) {
      const clearance = prefix === 'Bedroom01' && sign===1 ? 19.2 : 9;
      const p = f.p(sign * (width / 2 + 11), -length / 2 + clearance, 0);
      bedside(p[0], p[1], a, accent, true, sign === 1);
    }
    return f;
  }

  function wardrobe(x, z, w, d, a, doors = 4, accentDoor = -1) {
    const f = local(x, z, a);
    const height = 118;
    f.b('WardrobeRecessedPlinth', 0, 0, 2.4, w - 4, d - 3, 4.8, 'ink', 0.4);
    f.b('WardrobeCarcass', 0, 0, 62, w, d, height - 4, 'wood', 0.8);
    f.b('WardrobeCrown', 0, 0, 119.2, w + 0.6, d + 0.7, 2.2, 'woodDark', 0.4);
    f.b('WardrobeDoorShadow', 0, d / 2 + 0.2, 63.3, w - 2.2, 0.45, 109.7, 'woodDark', 0.1);
    const doorWidth = (w - 3.2) / doors;
    for (let j = 0; j < doors; j++) {
      const u = -w / 2 + 1.6 + doorWidth * (j + 0.5);
      f.b('WardrobeDoor', u, d / 2 + 0.7, 63.5, doorWidth - 0.65, 1.2, 109.0,
        j === accentDoor ? 'cream' : 'wood', 0.35);
      f.r('WardrobeFinePull', u + doorWidth * 0.29, d / 2 + 1.9, 49,
        u + doorWidth * 0.29, d / 2 + 1.9, 69, 0.45, 'ink');
      f.r('WardrobePullMount', u + doorWidth * 0.29, d / 2 + 1.0, 51,
        u + doorWidth * 0.29, d / 2 + 2.0, 51, 0.5, 'ink');
    }
    // Fine vertical dividers continue to the top rather than a blank solid cap.
    for (let j = 1; j < doors; j++) {
      f.b('WardrobeTopDivision', -w / 2 + 1.6 + doorWidth * j, 0,
        120.4, 0.45, d - 1, 0.25, 'woodDark');
    }
  }

  function chair(x, z, a, accent = 'linen', lounge = false) {
    const f = local(x, z, a);
    const w = lounge ? 30 : 22;
    const depth = lounge ? 30 : 23;
    const seatH = lounge ? 20.5 : 22;
    for (const u of [-w / 2 + 2, w / 2 - 2]) {
      f.r('ChairFrontLeg', u, -depth / 2 + 3, 1.2, u, -depth / 2 + 3, seatH, 0.65, 'ink');
      f.r('ChairRearLeg', u, depth / 2 - 3, 1.2, u, depth / 2 - 2, seatH + 18, 0.65, 'ink');
      f.r('ChairSideSled', u, -depth / 2 + 3, 1.4, u, depth / 2 - 3, 1.4, 0.7, 'ink');
    }
    f.r('ChairFrontSeatRail', -w / 2 + 2, -depth / 2 + 3, seatH - 1,
      w / 2 - 2, -depth / 2 + 3, seatH - 1, 0.7, 'ink');
    f.b('ChairSeatUnder', 0, 0, seatH - 1, w - 1, depth, 2.6, 'wood', 2);
    softCushion(f, 'TailoredChairSeat', 0, -0.6, seatH + 0.35, w, depth, 3.5,
      accent, x * 0.04 + z * 0.01);
    f.b('ChairBackSupport', 0, depth / 2 + 0.8, seatH + 14, w - 2, 1.0, 21, 'wood', 1.3);
    softCushion(f, 'TailoredChairBack', 0, depth / 2 + 0.25, seatH + 14, w + 0.8, 25, 3.4,
      accent, x * 0.06, 0, -PI / 2);
    f.r('ChairBackTopTube', -w / 2 + 1.5, depth / 2 + 0.6, seatH + 25,
      w / 2 - 1.5, depth / 2 + 0.6, seatH + 25, 0.65, 'ink');
    if (lounge) {
      for (const sign of [-1, 1]) {
        f.r('LoungeArmPost', sign * (w / 2 + 1.2), -depth / 2 + 4, seatH,
          sign * (w / 2 + 1.2), -depth / 2 + 4, seatH + 10, 0.7, 'ink');
        f.b('LoungeWoodArm', sign * (w / 2 + 1), 1, seatH + 10.3, 3.3, depth - 3, 2.0, 'wood', 1.0);
      }
      softCushion(f, 'LoungeLinenLumbar', 1, depth / 2 - 6, seatH + 3.7,
        22, 12.8, 6.0, 'cream', z * 0.03, -0.08, -0.40);
    }
  }

  function desk(x, z, w, d, a, accent = 'coral', styling = 0) {
    const f = local(x, z, a);
    for (const u of [-w / 2 + 2.8, w / 2 - 2.8]) for (const v of [-d / 2 + 2.7, d / 2 - 2.7]) {
      f.r('DeskSteelLeg', u, v, 1.1, u, v, 35, 0.65, 'ink');
    }
    f.r('DeskRearBrace', -w / 2 + 3, -d / 2 + 3, 29, w / 2 - 3, -d / 2 + 3, 29, 0.6, 'ink');
    f.b('DeskSolidWoodTop', 0, 0, 36.1, w, d, 2.8, 'wood', 1.1);
    f.b('DeskEdgeShadow', 0, -d / 2 + 0.3, 34.9, w - 1.5, 0.8, 1.0, 'woodDark', 0.2);
    f.b('DeskWritingPad', 0, 0.5, 37.65, Math.min(w - 13, 29), d * 0.55, 0.35, 'linen', 0.8);
    f.b('DeskOpenNotebook', -1.4, 0.5, 38.05, 15.5, 10, 0.45, 'cream', 0.2);
    f.r('NotebookBinding', -1.5, -4.2, 38.35, -1.5, 5.1, 38.35, 0.13, 'woodDark');
    f.r('DeskPen', 5.5, 0, 38.4, 7.5, 4.5, 38.4, 0.22, 'ink');
    const p = f.p(-w / 2 + 7, -d / 2 + 5, 0);
    globeLamp(p[0], p[1], 37.6, 'ink', 3.2);
    const q = f.p(w / 2 - 6.4, -d / 2 + 4.3, 0);
    if (styling === 1) {
      plant(q[0], q[1], 37.6, 'terracotta', true);
    } else {
      cyl(name('DeskPencilCup'), q[0], q[1], 40.2, 2.3, 5.1, accent);
      rod(name('PencilOne'), [q[0] - 0.7, q[1], 39.9], [q[0] - 1.1, q[1] + 0.5, 46], 0.2, 'woodDark');
      rod(name('PencilTwo'), [q[0] + 0.7, q[1], 39.9], [q[0] + 1.2, q[1] - 0.5, 44.9], 0.2, 'ochre');
    }
  }

  function wallArt(x, z, a, width = 36, accent = 'coral') {
    const f = local(x, z, a);
    f.b('ArtWoodFrame', 0, 0, 88, width, 1.4, 38, 'woodDark', 0.3);
    f.b('ArtPaper', 0, 0.85, 88, width - 2.2, 0.35, 35.8, 'cream', 0.15);
    if(prefix==='Bedroom01'||prefix==='Bedroom02'){
      f.m('ArtPrint',new THREE.PlaneGeometry((width-5)/SCALE,32/SCALE),prefix==='Bedroom01'?'arcPrint':'bauPrint',0,1.046,88);
      return;
    }
    f.b('ArtColorBlock', width * 0.15, 1.12, 84, width * 0.30, 0.25, 18, accent);
    f.b('ArtInkBaseline', 0, 1.15, 77.1, width * 0.68, 0.3, 0.65, 'ink');
    const p = f.p(-width * 0.16, 1.2, 94.1);
    const disc = cyl(name('ArtOchreCircle'), ...p, width * 0.17, 0.3, 'ochre');
    disc.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-Math.sin(a), 0, Math.cos(a)));
    f.r('ArtDiagonal', -width * 0.28, 1.5, 80, width * 0.25, 1.5, 99, 0.35, 'ink');
  }

  function roundSideTable(x, z, accent = 'wood') {
    cyl(name('SideTableTop'), x, z, 24.5, 10.3, 2.2, accent);
    cyl(name('SideTableSteelStem'), x, z, 12.3, 0.75, 23, 'ink');
    cyl(name('SideTableFoot'), x, z, 1.0, 6.2, 1.8, 'ink');
    cyl(name('TeaCupBody'), x + 2.1, z - 0.7, 27.9, 2.6, 4.5, 'ceramic', 2.9);
    cyl(name('TeaSurface'), x + 2.1, z - 0.7, 30.22, 2.2, 0.15, 'woodDark');
    // A small flattened ellipsoid gives a readable cup handle in overview.
    ball(name('TeaCupHandle'), x + 5.2, z - 0.7, 28.1, 2.8, 1.5, 3.3, 'ceramic');
  }

  // Bedroom 04: northeast room; headboard against the east wall.
  group('Bedroom04'); prefix = 'Bedroom04';
  bed({ x: 1036.5, z: 124.5, a: PI / 2, width: 85, length: 96, accent: 'coralLight', head: 'linen' });
  wardrobe(1016, 226, 144, 25, PI, 5, 1);
  desk(899, 74, 62, 23, -PI / 2, 'coral', 0);
  chair(927, 81, -PI / 2, 'coralLight');
  wallArt(1088, 124.5, PI / 2, 42, 'coral');

  // Bedroom 02: northwest room; the plan explicitly places the headboard south.
  group('Bedroom02'); prefix = 'Bedroom02';
  bed({ x: 121.2, z: 151.2, a: PI, width: 71.5, length: 97, accent: 'rust', head: 'cream', sides: [-1] });
  wardrobe(242.2, 94.0, 114, 27, PI / 2, 4, 1);
  desk(60.0, 199.0, 43, 16.5, PI, 'coral', 0);
  chair(62.5, 177.5, PI, 'linen');
  wallArt(121.2, 203.6, PI, 37, 'coralLight');
  // Compact shelves sit above the desk, clear of the west window and chair.
  const shelf02 = local(58, 203.5, PI);
  shelf02.b('DeskWallShelf', 0, 0, 72, 39, 7.5, 1.6, 'wood', 0.4);
  shelf02.b('ShelfBookOchre', -11, 0, 77.6, 3.0, 4.8, 10, 'ochre', 0.15);
  shelf02.b('ShelfBookCoral', -7.3, 0, 76.7, 2.6, 5.0, 8.5, 'coral', 0.15);
  shelf02.b('ShelfBookCream', -3.7, 0, 77.3, 3.0, 4.8, 9.7, 'cream', 0.15);
  plant(71, 203.5, 73, 'ceramic', true);

  // Bedroom 03: upper middle-left room; headboard west, wardrobe south.
  group('Bedroom03'); prefix = 'Bedroom03';
  bed({ x: 316.9, z: 116.9, a: -PI / 2, width: 71.5, length: 96, accent: 'sage', head: 'linen' });
  wardrobe(321.5, 190.5, 114.5, 26.0, PI, 4, 2);
  desk(460, 69.5, 62, 23, PI / 2, 'ochre', 1);
  chair(436.5, 77.5, PI / 2, 'sage');
  wallArt(265.3, 116.9, -PI / 2, 38, 'teal');

  // Bedroom 01: southwest angled room; bedhead east, lower diagonal glazing clear.
  group('Bedroom01'); prefix = 'Bedroom01';
  bed({ x: 206.9, z: 365, a: PI / 2, width: 70.5, length: 96, accent: 'ochre', head: 'cream' });
  wardrobe(231.1, 293.0, 60.5, 26, 0, 2, 0);
  chair(210.6, 434.2, 0.18, 'coralLight', true);
  roundSideTable(243.2, 440.2, 'wood');
  wallArt(259.2, 365.0, PI / 2, 36, 'coral');
  plant(240, 292, 120.4, 'ceramic', true);

  // Bedroom 05: southeast suite; headboard east and two wardrobe banks west.
  group('Bedroom05'); prefix = 'Bedroom05';
  bed({ x: 1036.5, z: 521.1, a: PI / 2, width: 84.5, length: 96, accent: 'coral', head: 'linen' });
  wardrobe(899.7, 534.3, 102.5, 24.2, -PI / 2, 4, 2);
  wardrobe(899.7, 643.2, 61.0, 24.2, -PI / 2, 2, -1);
  box(name('ReadingRug'), 1005, 640, 0.44, 77, 64, 0.8, 'rug', 9, -0.12);
  chair(1005.0, 638.5, -0.60, 'linen', true);
  roundSideTable(1031.0, 614.6, 'wood');
  wallArt(1088, 521.1, PI / 2, 43, 'coral');
  // One tall floor lamp belongs to the reading corner, away from the bay glazing.
  cyl(name('ReadingLampBase'), 974.8, 610.4, 1.0, 7, 2, 'ink');
  rod(name('ReadingLampUpright'), [974.8, 610.4, 1.7], [974.8, 610.4, 70], 0.65, 'ink');
  rod(name('ReadingLampNeck'), [974.8, 610.4, 69], [981.0, 612.0, 73], 0.65, 'ink');
  ball(name('ReadingLampOpalGlobe'), 982, 612.4, 75, 12, 12, 12, 'light');
}
