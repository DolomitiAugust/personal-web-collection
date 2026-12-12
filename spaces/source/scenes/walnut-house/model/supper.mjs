// Dimensions follow the cabinet frame used by service.mjs (u, v, height).
export function supper(api, main) {
  const { THREE: T, P } = api;
  const { sin, cos, PI, sqrt } = Math;
  const stone = 43.77, board = stone + 1.09, pan = 44.57;
  const finish = (name, color, roughness, options = {}) =>
    new T.MeshStandardMaterial({ name, color, roughness, ...options });
  const soy = finish('Chinkiang vinegar', 0x44200c, .14);
  const oil = finish('Toasted sesame oil', 0x955019, .19);
  const stalk = finish('Spring onion', 0x779038, .45);
  const chive = finish('Scallion greens', 0x406228, .47);
  const sesame = finish('Toasted sesame', 0xe5bd78, .63);
  const dough = finish('Pan fried wrapper', 0xffffff, .54, { vertexColors: true, side: T.DoubleSide });
  const bok = finish('Baby bok choy', 0xffffff, .48, { vertexColors: true, side: T.DoubleSide });
  const cap = finish('Shiitake skin', 0x764328, .66);
  const flesh = finish('Shiitake flesh', 0xefdbaf, .76);

  function turn(name, u, v, h, profile, material, steps = 28) {
    const points = profile.map(([r, y]) => new T.Vector2(r / P, y / P));
    return main.m(name, new T.LatheGeometry(points, steps), material, u, v, h);
  }
  function loop(name, u, v, h, r, gauge, material, steps = 12) {
    const g = new T.TorusGeometry(r / P, gauge / P, 5, steps);
    return main.m(name, g.rotateX(PI / 2), material, u, v, h);
  }
  // A set of coloured cross sections in local coordinates.
  function skin(rows) {
    const positions = [], colors = [], indices = [], w = rows[0].length;
    rows.forEach((row, i) => row.forEach(([x, z, y, shade], j) => {
      positions.push(x / P, y / P, z / P);
      colors.push(shade.r, shade.g, shade.b);
      const k = i * w + j;
      if (i && j) indices.push(k-w-1, k-1, k, k-w-1, k, k-w);
    }));
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }

  // The folds gather on only one face of each crescent. The golden skirt
  // touches the flat base of the pan, with room between adjacent dumplings.
  main.c('SeasonedPanSurface', 6, -5.5, pan + .008, 4.05, .016,
    finish('Seasoned pan sheen', 0x412818, .24));
  const toasted = new T.Color(0xad5b1f), wheat = new T.Color(0xe8bd71);
  const wrapper = new T.Color(0xf5dfac), seam = new T.Color(0xffedc9);
  for (let j = 0; j < 6; j++) {
    const a = j * PI * 2 / 5 + .19, radius = j === 5 ? 0 : 2.66 + .07 * sin(4*j);
    const rows = [];
    for (let i = 0; i <= 32; i++) {
      const s = i / 16 - 1, belly = sqrt(1 - s*s), x = s * (1.57 + .06 * sin(j));
      const bend = .33 * s*s, fold = .5 + .5 * sin(18*s + .63*j);
      const top = .34 + belly * (.99 + .05 * sin(j) + .07 * fold);
      const p = (z, y, color) => [x, bend + z * belly, y, color];
      rows.push([
        p(-.43, .01, toasted), p(.4, .01, toasted), p(.61, .10, wheat),
        p(.69, .34*top, wrapper), p(.54, .56*top, wrapper),
        p(.24+.23*fold, .72*top, wrapper), p(.10+.21*fold, .94*top, seam),
        p(.03+.19*fold, top, seam), p(-.05+.16*fold, .96*top, wrapper),
        p(-.21, .74*top, wrapper), p(-.56, .55*top, wrapper),
        p(-.69, .31*top, wrapper), p(-.62, .10, wheat), p(-.43, .01, toasted)
      ]);
    }
    main.m('PleatedPotsticker', skin(rows), dough,
      6 + radius*cos(a), -5.5 + radius*sin(a), pan).rotateY(-a-PI/2-.045*cos(j*4));
  }
  function onion(u, v, y, i) {
    const ring = loop('SlicedScallion', u, v, y + .048, .13 + .018*sin(i), .043,
      i % 3 ? chive : stalk);
    ring.rotateY(i * 2.4);
    ring.scale.set(1.22, 1.1, .86);
  }
  function seed(u, v, y, a) {
    main.m('SesameSeed', new T.SphereGeometry(.05/P, 8, 5), sesame, u, v, y + .026)
      .rotateY(a).scale.set(1.72, .63, .86);
  }
  for (const [i,a,d] of [[0,.19,3.68],[1,.35,3.57],[2,2.35,3.39],[3,4.2,3.74],[4,5.39,3.63]]) {
    onion(6 + d*cos(a), -5.5 + d*sin(a), pan+.016, i);
    for (let k = 0; k < 3; k++) {
      const b = a + (k-1)*.17, r = 3.71 + .22*sin(5*i + 2*k);
      seed(6+r*cos(b), -5.5+r*sin(b), pan+.016, b*6);
    }
  }

  // White stoneware dipping dish, a narrow blue line, oil on the vinegar.
  const cx = 21.1, cv = -8.55;
  turn('DippingSaucer', cx, cv, stone, [[0,.08],[1.28,.08],[1.3,0],[1.48,0],
    [1.53,.17],[2.13,.38],[2.54,.71],[2.79,1.14],[2.75,1.22],[2.62,1.22],
    [2.38,.84],[2.06,.56],[1.43,.35],[0,.33]], 'ceramic', 36);
  loop('SaucerGlazeLine', cx, cv, stone + 1.22, 2.69, .044, 'pine', 36);
  main.c('Vinegar', cx, cv, stone+.802, 2.38, .083, soy);
  for (const [x,z,r] of [[.74,.45,.47],[1.17,-.17,.16],[-1.11,-.64,.32],[-.77,-.91,.08]]) {
    main.c('OilDrop', cx+x, cv+z, stone+.846, r, .008, oil);
  }
  onion(cx-.35, cv+.82, stone+.82, 0);
  onion(cx-.62, cv+.54, stone+.82, 1);
  for (let i = 0; i < 5; i++) seed(cx+.45*cos(i*2), cv-1+.46*sin(i*2), stone+.84, i);

  // Edge-grain board with a routed channel and a recessed grip on the end.
  main.b('CuttingBoard', 24.8, 3, stone+.545, 14.5, 16.6, 1.09, 'woodLight', .38);
  const route = new T.Path();
  for (let i = 0; i < 4; i++) {
    const a = i * PI / 2;
    route.absarc(i === 0 || i === 3 ? 5.84 : -5.84, i < 2 ? 6.89 : -6.89,
      .70, a, a + PI/2);
  }
  const channel = route.getPoints(5).map(p => new T.Vector3(p.x/P, 0, p.y/P));
  const path = new T.CurvePath();
  for (let i = 1; i < channel.length; i++) path.add(new T.LineCurve3(channel[i-1], channel[i]));
  path.add(new T.LineCurve3(channel.at(-1), channel[0]));
  main.m('BoardChannel', new T.TubeGeometry(path, 128, .065/P, 5, true),
    finish('Board channel shadow', 0x9e6939, .65), 24.8, 3, board-.038);
  main.b('EndGrip', 24.8, 11.26, stone+.48, 5.62, .122, .25, 'wood', .059);
  for (const u of [19.1, 30.5]) main.r('BoardPin',u,11.23,stone+.54,u,11.31,stone+.54,.135,'wood');

  // Separate fluted leaves, light stems and a darker outer edge.
  const ivory = new T.Color(0xe3e6b2), pale = new T.Color(0xa1b965);
  const green = new T.Color(0x50762b), edge = new T.Color(0x294b1d);
  for (const [j, spread, reach, lift] of [[0,-.32,8.6,.58],[1,.29,8.9,.6],
    [2,-.14,9.8,1.07],[3,.13,8.1,1.62],[4,-.017,6.3,2.01]]) {
    const rows = [];
    for (let i = 0; i <= 18; i++) {
      const t = i/18, row = [], leaf = Math.max(0,(t-.27)/.73);
      const span = (.49 + .26*sin(t*PI*3) + .94*sin(leaf*PI)) * Math.min(1,sqrt(1-t)*2.7);
      for (let k = -5; k <= 5; k++) {
        const s = k/5, b = Math.abs(s);
        const x = t*reach - .35*b*leaf;
        const z = s*span*(1+.08*sin(29*t+2*s+j)*leaf);
        const h = .15 + lift*(.28+.72*sin(t*PI*.92)) + .14*cos(t*10+j)*leaf
          + (b*b-.25)*(.46*leaf-.23) + .18*b*leaf*sin(31*t+k*.22+j)
          - (j === 0 ? .22 : j === 1 ? .37 : .09)*leaf**3;
        const shade = ivory.clone().lerp(pale, Math.min(1,t*2))
          .lerp(green, Math.min(1,leaf*3)*(k === 0 ? .46 : 1)).lerp(edge,b*leaf);
        row.push([x, z, Math.max(.002, h), shade]);
      }
      rows.push(row);
    }
    main.m('BokChoyLeaf',skin(rows),bok,20.5,-.92,board).rotateY(-spread);
  }
  main.e('BokChoyHeart', 21.57,-.92,board+.53,3.17,1.84,1.07,
    finish('White stalk', 0xd2d9a1, .47));

  for (const [x,z,a] of [[29.27,3.7,-.29],[26.79,5.04,.63]]) {
    turn('ShiitakeStem', x,z,board, [[0,0],[.32,0],[.39,.38],[.64,.58],[0,.58]], flesh, 16);
    turn('ShiitakeCap', x,z,board, [[0,.51],[.83,.46],[1.26,.41],[1.36,.5],[1.19,.88],
      [.88,1.16],[.48,1.31],[0,1.34]], cap);
    for (const angle of [a, a+PI/2]) {
      main.e('ScoredCap',x,z,board+1.285,1.52,.13,.146,flesh).rotateY(-angle);
    }
  }
  // The slices lie flat, cut face up, with a slim crescent of brown skin.
  const outline = new T.Shape();
  outline.moveTo(-1.12,-.13);
  outline.bezierCurveTo(-1.18,.7,.99,.9,1.11,-.09);
  outline.quadraticCurveTo(1.07,-.32,.21,-.11);
  outline.lineTo(.25,-.58);
  outline.lineTo(-.23,-.54);
  outline.lineTo(-.21,-.11);
  outline.quadraticCurveTo(-.94,-.32,-1.12,-.13);
  const slice = new T.ExtrudeGeometry(outline,{depth:.24,bevelThickness:.026,
    bevelSize:.026,bevelSegments:1,curveSegments:10});
  slice.clearGroups();
  slice.rotateX(-PI/2).scale(1/P,1/P,1/P);
  const peel = new T.CubicBezierCurve3(
    ...[[-1.12,-.13],[-1.18,.7],[.99,.9],[1.11,-.09]]
      .map(([x,y])=>new T.Vector3(x/P,.155/P,-y/P)));
  const skinStrip = new T.TubeGeometry(peel,18,.118/P,7);
  for (const [u,v,a] of [[29.62,6.04,-.33],[29.05,7.29,-.16],[28.33,8.49,.05]]) {
    main.m('MushroomSlice',slice,flesh,u,v,board+.026).rotateY(-a);
    main.m('MushroomSliceSkin',skinStrip,cap,u,v,board).rotateY(-a);
  }
  for (let i = 0; i < 3; i++) {
    const z = 3.82+i*.49;
    main.r('OnionLeaf',19.3+.29*i,z,board+.18,23.42-.14*i,z+.64,board+.18,.181,i===2?stalk:chive);
  }
  for (const [i,x,z] of [[0,23.83,4.56],[1,24.44,4.33],[2,24.09,5.14],[3,23.64,5.7],
    [4,24.49,5.47],[5,23.89,6.04],[6,24.32,6.28],[7,25.12,5.63]]) onion(x,z,board,i);
  for (const side of [-1,1]) {
    const g = new T.CylinderGeometry(.157/P, .077/P, 11.81/P, 10);
    g.rotateZ(-PI/2).rotateY(-side*.013);
    main.m('CookingChopstick',g,'wood',24.71,9.79+side*.293,board+.117).rotateZ(.0067);
  }
}
