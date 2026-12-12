export function service(api) {
  const { THREE, box, ball, cyl, rod, mat, group, mesh } = api;
  const PI = Math.PI;
  let serial = 0;
  const id = (name) => `${name}_${++serial}`;
  const B = (name, x, z, h, w, d, t, material, radius = 0, a = 0) => box(id(name), x, z, h, w, d, t, material, radius, a);
  const E = (name, x, z, h, w, d, t, material, a = 0) => ball(id(name), x, z, h, w, d, t, material, a);
  const C = (name, x, z, h, r, t, material, top = r) => cyl(id(name), x, z, h, r, t, material, top);
  const R = (name, p, q, r, material) => rod(id(name), p, q, r, material);
  function local(x, z, angle = 0) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const P = (u, v, h) => [x + u * ca - v * sa, z + u * sa + v * ca, h];
    return {
      p: P,
      m(name, geometry, material, u, v, h) { return mesh(id(name), geometry, material, ...P(u, v, h), angle); },
      b(name, u, v, h, w, d, t, material, radius = 0) { const p = P(u, v, h); return B(name, ...p, w, d, t, material, radius, angle); },
      e(name, u, v, h, w, d, t, material) { const p = P(u, v, h); return E(name, ...p, w, d, t, material, angle); },
      c(name, u, v, h, r, t, material, top = r) { return C(name, ...P(u, v, h), r, t, material, top); },
      r(name, u, v, h, u2, v2, h2, radius, material) { return R(name, P(u, v, h), P(u2, v2, h2), radius, material); }
    };
  }

  function towel(x, z, h, angle = 0, material = 'coralLight', width = 10) {
    const l = local(x, z, angle);
    l.r('TowelRail', -width * 0.65, 0, h + 4, width * 0.65, 0, h + 4, 0.55, 'black');
    l.b('FoldedTowel', 0, 0.8, h - 1, width, 1.8, 11, material, 0.5);
    l.b('TowelHem', 0, 1.8, h - 5, width - 0.8, 0.3, 0.5, 'cream');
  }

  function bottle(l, u, v, h, color = 'coral', size = 1) {
    l.c('BottleBody', u, v, h + 2.4 * size, 1.5 * size, 4.8 * size, color);
    l.c('BottleNeck', u, v, h + 5.3 * size, 0.65 * size, 1.2 * size, 'black');
    l.b('BottlePump', u + 0.7 * size, v, h + 6.1 * size, 2.8 * size, 0.7 * size, 0.6 * size, 'black', 0.2);
  }

  function plant(x, z, h, size = 1) {
    C('HerbPot', x, z, h + 2.4 * size, 3 * size, 4.8 * size, 'terracotta', 3.4 * size);
    C('PotSoil', x, z, h + 4.9 * size, 2.9 * size, 0.5 * size, 'woodDark');
    R('HerbStem', [x, z, h + 4.6 * size], [x, z, h + 12 * size], 0.4 * size, 'leaf');
    E('HerbLeaf', x - 2.3 * size, z, h + 8.8 * size, 5 * size, 2.4 * size, 1.6 * size, 'sage', -0.5);
    E('HerbLeaf', x + 2.3 * size, z, h + 10.6 * size, 5 * size, 2.2 * size, 1.5 * size, 'leaf', 0.5);
  }

  function toilet(x, z, angle = 0) {
    const l = local(x, z, angle);
    l.b('ToiletFoot', 0, 0.5, 3.1, 13.5, 24, 6.2, 'ceramic', 3);
    l.e('ToiletPedestal', 0, 0.8, 10.3, 13.5, 21, 16, 'ceramic');
    l.e('ToiletBowl', 0, 4, 18.2, 18, 24, 9.8, 'ceramic');
    l.e('ToiletBowlInterior', 0, 5, 21.7, 12.4, 17.8, 2.6, 'gray');
    l.e('ToiletWater', 0, 5.3, 22.2, 8, 11.2, 0.7, 'blue');
    l.e('ToiletSeat', 0, 4.1, 23.2, 18.5, 24.2, 1.8, 'white');
    l.e('ToiletSeatOpening', 0, 5, 24.1, 12.5, 17.5, 0.7, 'gray');
    l.b('ToiletSeatHinge', 0, -6.7, 24, 11.8, 2.5, 2.4, 'chrome', 0.6);
    l.b('Cistern', 0, -10.5, 29.5, 19, 8.4, 19, 'ceramic', 2);
    l.b('CisternLid', 0, -10.6, 39.5, 19.8, 9.2, 1.6, 'white', 0.8);
    l.b('DualFlush', 0, -10.5, 40.5, 5.6, 2.8, 0.6, 'chrome', 1);
    l.r('WaterFeed', 9, -11, 9, 12, -11, 9, 0.65, 'chrome');
    l.r('WaterFeed', 12, -11, 9, 12, -11, 16, 0.65, 'chrome');
    l.b('WaterValve', 12, -11, 16, 3.1, 2.1, 1.1, 'chrome', 0.3);
    l.r('PaperHolder', -13, -3, 28, -13, 4, 28, 0.55, 'black');
    const roll = l.c('ToiletRoll', -13, 0, 28, 2.2, 6, 'linen');
    roll.rotation.x = PI / 2;
    roll.rotation.y = angle;
    l.b('LoosePaper', -13, 2.8, 24, 4, 0.4, 6.5, 'linen', 0.2);
  }

  function vanity(x, z, width, depth, angle = 0, { mirror = true, compact = false, coral = false } = {}) {
    const l = local(x, z, angle);
    const body = coral ? 'coral' : 'wood';
    l.b('VanityCarcass', 0, 0, 23, width - 1, depth - 1.4, 33, body, 0.5);
    l.b('VanityDoorLeft', -width / 4, depth / 2, 23.5, width / 2 - 1.1, 1.1, 31, coral ? 'coralLight' : 'cream', 0.4);
    l.b('VanityDoorRight', width / 4, depth / 2, 23.5, width / 2 - 1.1, 1.1, 31, coral ? 'coralLight' : 'cream', 0.4);
    l.r('VanityHandle', -2.5, depth / 2 + 1, 28, -2.5, depth / 2 + 1, 34, 0.45, 'black');
    l.r('VanityHandle', 2.5, depth / 2 + 1, 28, 2.5, depth / 2 + 1, 34, 0.45, 'black');
    l.b('VanityPlinth', 0, 0, 4, width - 7, depth - 5, 5, 'ink', 0.3);
    l.b('VanityCountertop', 0, 0, 41.1, width + 1, depth + 1.4, 2.3, 'cream', 0.8);
    const basinW = Math.min(width - 5, compact ? 15 : 25);
    const basinD = Math.min(depth - 5, compact ? 16 : 17);
    const unit = 48.775;
    const profile = [[0,0],[.35,.05],[.65,.35],[.87,1.7],[1,5.8],[1,6.1],[.97,6.3],[.94,6],[.82,2.2],[.56,.9],[.18,.65],[0,.65]];
    const bowl = new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r*basinW/2/unit,h/unit)),64);
    bowl.scale(1,1,basinD/basinW);
    l.m('ThinWallRecessedCeramicBasin',bowl,'ceramic',0,1,42.35);
    l.c('BasinDrainRecess',0,1,43.08,.83,.12,'ink');
    const drain = new THREE.TorusGeometry(.73/unit,.10/unit,8,32);drain.rotateX(PI/2);
    l.m('BasinChromeWasteRing',drain,'chrome',0,1,43.18);
    l.c('BasinPopUpWaste',0,1,43.25,.53,.16,'chrome');
    l.e('BasinOverflow',0,1-basinD*.40,46.7,1.5,.15,.55,'ink');
    const back=-depth/2+3.6;
    const faucet = new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),new THREE.Vector3(0,.17,0),new THREE.Vector3(0,.23,.035),new THREE.Vector3(0,.23,.10),new THREE.Vector3(0,.20,.15)]);
    l.m('SculptedBasinMixer',new THREE.TubeGeometry(faucet,32,.0055,10,false),'chrome',0,back,42.5);
    l.c('BasinMixerDeckFlange',0,back,42.65,1.1,.35,'chrome');
    l.c('MixerAerator',0,back+.15*unit,42.5+.20*unit,.39,.45,'chrome');
    l.c('MixerAeratorOutlet',0,back+.15*unit,42.2+.20*unit,.24,.08,'ink');
    l.c('BasinMixerControl',2.8,back,44.6,.6,3.8,'chrome');
    l.r('BasinMixerControlLever',2.8,back,46.7,2.8,back+2.8,46.7,.20,'chrome');
    l.b('VanityBacksplash', 0, -depth / 2, 47, width + 1, 0.9, 10, coral ? 'coralLight' : 'ceramic', 0.3);
    if (mirror) {
      l.b('MirrorBacking', 0, -depth / 2 - 0.1, 76.5, Math.max(12, width - 4), 1, 42, 'ink', 2.2);
      l.b('MirrorGlass', 0, -depth / 2 + 0.55, 76.5, Math.max(10, width - 6), 0.25, 39.8, 'mirror', 1.8);
      l.b('MirrorLight', 0, -depth / 2 + 1.4, 99.5, Math.max(9, width - 8), 2.2, 1.2, 'light', 0.4);
    }
    if (width > 26) {
      bottle(l, -width / 2 + 4, -2.3, 42.5, 'coral', 0.75);
      l.b('SoapDispenserLabel',-width/2+4,-1.13,44.5,1.4,.07,1.7,'linen',.08);
    }
    if(width>38){const u=width/2-4.5;l.c('ToothbrushTumbler',u,-5,44.5,1.8,4.2,'ceramic');l.c('TumblerInterior',u,-5,46.65,1.42,.12,'gray');for(let i=0;i<2;i++){l.r('ToothbrushHandle',u-.6+i*1.2,-5,43.5,u-.9+i*1.7,-5,51.6,.16,i?'sage':'white');l.b('ToothbrushBristles',u-.9+i*1.7,-4.8,51.5,.45,.6,1.5,'linen',.08);}}
    if (!compact) {
      l.b('HandTowel', width / 2 - 5.5, 3, 43, 7, 10, 1.6, 'linen', 0.6);
      l.b('TowelFold', width / 2 - 5.5, 3, 44.1, 7, 5, 0.7, 'white', 0.3);
    }
  }

  function shower(x, z, width, depth, { screenSide = 'front', coral = false, angle = 0 } = {}) {
    const l = local(x, z, angle);
    l.b('ShowerTray', 0, 0, 1.6, width, depth, 3.2, 'ceramic', 1.6);
    l.b('ShowerTrayInset', 0, 0, 3.35, width - 3, depth - 3, 0.35, 'cream', 0.9);
    l.b('ShowerDrain', width / 2 - 8, depth / 2 - 6, 3.8, 10, 2.2, 0.4, 'chrome', 0.4);
    l.b('ShowerWallTile', 0, -depth / 2 + 0.6, 57, width, 0.85, 106, coral ? 'coralLight' : 'cream');
    for (let j = 1; j <= 4; j++) l.b('TileGroutHorizontal', 0, -depth / 2 + 1.1, 4 + j * 21, width, 0.3, 0.45, 'white');
    l.b('TileGroutVertical', 0, -depth / 2 + 1.15, 57, 0.45, 0.35, 106, 'white');
    l.r('ShowerRiser', 0, -depth / 2 + 3.7, 43, 0, -depth / 2 + 3.7, 100, 0.7, 'black');
    l.r('RainShowerArm', 0, -depth / 2 + 3.7, 100, 0, -depth / 2 + 15, 100, 0.7, 'black');
    l.c('RainShowerHead', 0, -depth / 2 + 15, 98.5, 5.5, 1.6, 'black');
    l.c('RainShowerFace', 0, -depth / 2 + 15, 97.6, 5.1, 0.25, 'chrome');
    l.b('ShowerMixer', 0, -depth / 2 + 4.1, 46, 12, 2.2, 3.4, 'black', 0.6);
    l.b('MixerHandle', 4, -depth / 2 + 5.6, 46, 2.3, 2.6, 2, 'chrome', 0.5);
    const hu=48.775, hv=-depth/2+4.6;
    const hose=new THREE.CatmullRomCurve3([[4,hv,45],[4.7,hv+1.6,34],[7,hv+2.7,27],[10.8,hv+1.6,34],[10,hv,55]].map(([u,v,h])=>new THREE.Vector3(u/hu,h/hu,v/hu)));
    l.m('FlexibleBraidedShowerHose',new THREE.TubeGeometry(hose,48,.0032,8,false),'chrome',0,0,0);
    l.c('HoseMixerUnion',4,hv,44.7,.62,1.3,'chrome');
    l.c('HoseHandsetUnion',10,hv,54.7,.62,1.3,'chrome');
    l.r('HandShowerHandle', 10, -depth / 2 + 4.6, 54, 10, -depth / 2 + 4.6, 65, 0.48, 'black');
    l.e('HandShowerHead', 10, -depth / 2 + 4.6, 66, 4.2, 1.7, 5.3, 'black');
    l.b('ShowerShelf', -width / 2 + 10, -depth / 2 + 4.5, 60, 13, 6, 1.1, 'black', 0.4);
    bottle(l, -width / 2 + 7, -depth / 2 + 4.6, 60.7, 'coral', 0.8);
    bottle(l, -width / 2 + 12, -depth / 2 + 4.6, 60.7, 'cream', 0.65);
    l.b('ShampooBottleLabel',-width/2+7,-depth/2+5.85,63,1.5,.06,2.0,'linen',.08);
    l.b('ConditionerBottleLabel',-width/2+12,-depth/2+5.65,62.7,1.4,.06,1.8,'gray',.08);
    for(let i=0;i<5;i++)l.b('LinearDrainSlot',width/2-12+i*2,depth/2-6,4.04,.16,1.3,.06,'ink',.03);
    for(const u of [-3,0,3])for(const v of [-3,0,3])l.c('RainheadNozzle',u,-depth/2+15+v,97.38,.13,.16,'ink');
    if (screenSide === 'front') {
      const sw = width - 15, sx = -7.5, sz = depth / 2;
      l.b('ShowerGlass', sx, sz, 49, sw, 0.7, 91, 'glass', 0.2);
      l.r('ScreenBase', -width / 2, sz, 4, width / 2 - 15, sz, 4, 0.55, 'black');
      l.r('ScreenPost', width / 2 - 15, sz, 4, width / 2 - 15, sz, 95, 0.5, 'black');
      l.r('ScreenRail', -width / 2, sz, 95, width / 2 - 15, sz, 95, 0.5, 'black');
    } else {
      const sx = -width / 2;
      l.b('ShowerGlass', sx, 3, 49, 0.7, depth - 9, 91, 'glass', 0.2);
      l.r('ScreenBase', sx, -depth / 2 + 7, 4, sx, depth / 2, 4, 0.55, 'black');
      l.r('ScreenPost', sx, depth / 2, 4, sx, depth / 2, 95, 0.5, 'black');
      l.r('ScreenRail', sx, -depth / 2 + 7, 95, sx, depth / 2, 95, 0.5, 'black');
    }
  }

  group('Bath01');
  toilet(57, 337, -PI / 2);
  shower(89, 378, 48, 34, { coral: true, angle: PI / 2 });
  towel(101, 350, 51, PI / 2, 'linen', 10);
  B('BathMat', 91, 349, 0.65, 18, 17, 0.9, 'rug', 1);

  group('Bath02');
  shower(511, 60, 56, 42, { coral: false });
  toilet(522, 117, PI / 2);
  towel(483, 117, 53, -PI / 2, 'coralLight', 10);
  B('BathMat', 496, 104, 0.65, 18, 14, 0.9, 'rug', 1);

  group('Bath03');
  shower(583, 60, 48, 38, { coral: true });
  toilet(590, 117, PI / 2);
  towel(557, 108, 53, -PI / 2, 'linen', 9);
  B('BathMat', 568, 96, 0.65, 17, 14, 0.9, 'rug', 1);

  group('Bath04');
  shower(1064, 282, 47, 52, { screenSide: 'side', coral: true });
  toilet(1026, 299, PI);
  towel(1087, 300, 52, PI / 2, 'linen', 10);
  B('BathMat', 1026, 274, 0.65, 20, 14, 0.9, 'rug', 1);

  group('Bath05');
  shower(1064, 347, 46, 34, { screenSide: 'side', coral: false });
  toilet(1067, 392, PI / 2);
  vanity(991, 340, 64, 22, 0, { coral: true });
  towel(1087, 374, 53, PI / 2, 'coralLight', 10);
  B('BathMat', 1011, 366, 0.65, 28, 16, 0.9, 'rug', 1);

  group('ExternalBasins');
  vanity(73, 224, 69, 23, 0, { coral: false });
  vanity(533, 174, 25, 18, PI / 2, { compact: true, coral: true });
  vanity(600, 197, 23, 17, PI / 2, { compact: true });
  vanity(975, 309, 41, 22, 0, { coral: false });

  const SCALE = 48.775;
  function roundedOutline(width, depth, radius, u = 0, v = 0, Type = THREE.Shape) {
    const p = new Type(), x = (u - width / 2) / SCALE, y = (v - depth / 2) / SCALE;
    const w = width / SCALE, d = depth / SCALE, r = radius / SCALE;
    p.moveTo(x + r, y); p.lineTo(x + w - r, y); p.quadraticCurveTo(x + w, y, x + w, y + r);
    p.lineTo(x + w, y + d - r); p.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    p.lineTo(x + r, y + d); p.quadraticCurveTo(x, y + d, x, y + d - r);
    p.lineTo(x, y + r); p.quadraticCurveTo(x, y, x + r, y); p.closePath();
    return p;
  }
  function slab(width, depth, thickness, hole = null, radius = 0.4) {
    const shape = roundedOutline(width, depth, radius);
    if (hole) shape.holes.push(roundedOutline(hole.w, hole.d, hole.r || 1, hole.u, hole.v, THREE.Path));
    const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness / SCALE, bevelEnabled: true, bevelThickness: 0.07 / SCALE, bevelSize: 0.07 / SCALE, bevelSegments: 2, curveSegments: 12 });
    geo.rotateX(PI / 2);
    return geo;
  }
  function cabinet(x, z, width, depth, angle = 0, doors = 2, color = 'cream', sinkHole = null) {
    const l = local(x, z, angle);
    l.b('KitchenCarcassLeft', -width / 2 + 0.7, 0, 23, 1.1, depth - 1.4, 35, 'wood', 0.12);
    l.b('KitchenCarcassRight', width / 2 - 0.7, 0, 23, 1.1, depth - 1.4, 35, 'wood', 0.12);
    l.b('KitchenCarcassBack', 0, -depth / 2 + 0.5, 23, width - 1.5, 0.9, 35, 'wood', 0.1);
    l.b('KitchenCarcassBottom', 0, 0, 6, width - 1.5, depth - 1.4, 1, 'wood', 0.1);
    l.b('CounterShadowReveal', 0, depth / 2 + 0.2, 40.7, width - 1.3, 0.7, 0.6, 'ink', 0.08);
    l.b('KitchenToeKick', 0, 0, 3.1, width - 5, depth - 5, 5.5, 'ink');
    for (let i = 0; i < doors; i++) {
      const u = -width / 2 + (i + 0.5) * width / doors;
      l.b('KitchenCabinetDoor', u, depth / 2 + 0.25, 23.4, width / doors - 0.45, 0.95, 33.5, i % 2 === 0 ? color : 'wood', 0.12);
      l.r('KitchenCabinetPull', u - width / doors / 2 + 3.4, depth / 2 + 1.3, 32, u - width / doors / 2 + 3.4, depth / 2 + 1.3, 38, 0.22, 'black');
      for (const h of [32.4, 37.6]) l.r('PullMount', u - width / doors / 2 + 3.4, depth / 2 + 0.7, h, u - width / doors / 2 + 3.4, depth / 2 + 1.3, h, 0.19, 'black');
      l.b('CabinetDoorBottomEdging', u, depth / 2 + 0.77, 6.8, width / doors - 0.6, 0.06, 0.14, 'woodDark');
    }
    for (const u of [-width / 2 + 4, width / 2 - 4]) {
      l.c('CabinetFrontFoot', u, depth / 2 - 4, 3, 1, 6, 'black');
      l.c('CabinetBackFoot', u, -depth / 2 + 4, 3, 1, 6, 'black');
    }
    l.m('QuartzCountertopWithCutout', slab(width + 1.2, depth + 1.8, 1.65, sinkHole), 'marble', 0, 0, 43.7);
    l.b('KitchenBacksplash', 0, -depth / 2 + 0.2, 49, width + 1.2, 0.7, 10.6, 'coralLight', 0.1);
    l.b('BacksplashSiliconeJoint', 0, -depth / 2 + 0.65, 43.9, width, 0.2, 0.22, 'white', 0.05);
    return l;
  }

  function cooktop(l, u, v, width = 24, depth = 28, pair = false) {
    l.b('InductionGlass', u, v, 43.95, width, depth, 0.38, 'black', 0.28);
    const burners = pair ? [[0, -depth / 4], [0, depth / 4]] : [[-width / 4, -depth / 4], [width / 4, -depth / 4], [-width / 4, depth / 4], [width / 4, depth / 4]];
    for (const [du, dv] of burners) {
      const ring = new THREE.TorusGeometry((pair ? 4.2 : 3.8) / SCALE, 0.075 / SCALE, 6, 48); ring.rotateX(PI / 2);
      l.m('PrintedInductionRing', ring, 'steel', u + du, v + dv, 44.2);
      const inner = new THREE.TorusGeometry((pair ? 3.0 : 2.6) / SCALE, 0.055 / SCALE, 6, 48); inner.rotateX(PI / 2);
      l.m('PrintedInductionInnerRing', inner, 'steel', u + du, v + dv, 44.21);
    }
    l.b('CooktopTouchDisplay', u + width / 2 - 3, v + depth / 2 - 2, 44.22, 4.2, 1.3, 0.05, 'ink', 0.1);
    for (let i = 0; i < 3; i++) l.b('CooktopTouchMark', u + width / 2 - 4.3 + i * 1.2, v + depth / 2 - 2, 44.27, 0.5, 0.12, 0.03, 'white');
  }

  function kitchenSink(l, u, v, width = 30, depth = 18) {
    l.m('BrushedSinkInsetRim', slab(width, depth, 0.22, {u: 0, v: 0, w: width - 2, d: depth - 2, r: 1.4}, 1.8), 'steel', u, v, 43.98);
    const rings = [[width - 2, depth - 2, 43.8, 1.4], [width - 2.6, depth - 2.6, 41.6, 1.5], [width - 5.6, depth - 5.6, 35.5, 2.0]];
    const contours = rings.map(([w,d,h,r]) => roundedOutline(w,d,r).getSpacedPoints(64).slice(0,64).map(p => [p.x, h / SCALE, p.y]));
    const positions = [], indices = [];
    contours.forEach(c => c.forEach(p => positions.push(...p)));
    for (let k=0;k<2;k++) for(let i=0;i<64;i++){const a=k*64+i,b=k*64+(i+1)%64,c=(k+1)*64+i,d=(k+1)*64+(i+1)%64;indices.push(a,c,b,b,c,d);}
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals();
    const bowl=l.m('RecessedStainlessBasinWalls',geo,'steel',u,v,0);bowl.material=mat('steel').clone();bowl.material.side=THREE.DoubleSide;bowl.material.roughness=0.28;
    l.m('SlopingBasinFloor',slab(width-5.6,depth-5.6,0.18,null,2),'steel',u,v,35.5);
    l.c('DrainRecess',u,v,35.66,1.65,0.13,'ink');
    const drain=new THREE.TorusGeometry(1.47/SCALE,0.14/SCALE,8,40);drain.rotateX(PI/2);l.m('DrainSteelRing',drain,'steel',u,v,35.8);
    for(let i=0;i<6;i++){const a=i*PI/3;l.r('DrainStrainer',u+0.35*Math.cos(a),v+0.35*Math.sin(a),35.78,u+1.15*Math.cos(a),v+1.15*Math.sin(a),35.78,0.08,'steel');}
    const back=v-depth/2-1;
    l.c('FaucetDeckFlange',u,back,44.05,1.3,0.45,'steel');
    const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),new THREE.Vector3(0,.23,0),new THREE.Vector3(0,.38,.025),new THREE.Vector3(0,.41,.10),new THREE.Vector3(0,.35,.19),new THREE.Vector3(0,.27,.19)]);
    l.m('CurvedGooseneckFaucet',new THREE.TubeGeometry(curve,48,.007,12,false),'steel',u,back,44.1);
    l.c('FaucetAerator',u,back+.19*SCALE,44.1+.27*SCALE,0.48,0.5,'steel');
    l.c('FaucetWaterOutlet',u,back+.19*SCALE,43.8+.27*SCALE,0.30,0.08,'ink');
    l.c('MixerControlBody',u+3.6,back,46.2,0.8,4.5,'steel');
    l.r('MixerControlLever',u+3.6,back,48.4,u+3.6,back+3.2,48.4,0.24,'steel');
  }

  group('Kitchen');
  // The lower facade descends toward the right in the CAD plan.
  const diagonal = Math.atan2(38, 70);
  const main = cabinet(504, 560, 67, 26, -PI / 2, 3, 'cream');
  cooktop(main, -1, 0, 28, 22);
  main.b('OvenSurround', -1, 14.4, 22.5, 29, 1.6, 27, 'steel', 0.4);
  main.b('OvenGlass', -1, 15.4, 21, 25, 0.7, 20, 'black', 0.7);
  main.b('OvenViewingWindow', -1, 15.9, 20, 21, 0.25, 13, 'ink', 0.8);
  main.r('OvenPull', -11.5, 17.4, 33, 9.5, 17.4, 33, 0.75, 'black');
  for(const u of [-10,8]) { const knob=new THREE.CylinderGeometry(1.05/SCALE,1.05/SCALE,.8/SCALE,32);knob.rotateX(PI/2);main.m('OvenRotaryControl',knob,'steel',u,15.3,36.6);main.b('OvenKnobIndicator',u,15.78,37.15,.13,.05,.55,'black'); }
  main.b('OvenDigitalDisplay',-1,15.5,36.5,8,.2,3.2,'ink',.2);
  for(const u of [-3.5,-1.5,.5,2.5]) { main.b('OvenDisplayDigit',u,15.64,36.7,.16,.03,1.6,'white');main.b('OvenDisplayDigit',u+.5,15.64,37.4,.8,.03,.14,'white'); }
  main.b('OvenDoorGasket',-1,16,10,23,.18,.24,'gray');
  main.b('OvenDoorGasket',-1,16,30,23,.18,.24,'gray');
  main.b('ExtractorHood', -1, -0.5, 91, 36, 23, 4.5, 'black', 0.7);
  main.b('ExtractorCanopy', -1, -4.5, 96, 25, 13, 8, 'steel', 0.5);
  main.b('ExtractorFlue', -1, -9, 109, 13, 9, 23, 'steel', 0.4);
  main.b('HoodLight', -1, 5, 88.5, 24, 2, 0.5, 'light', 0.3);
  main.b('UpperCabinet', 25, -4.2, 91, 19, 17, 33, 'wood', 0.4);
  main.b('UpperCabinetDoor', 25, 4.8, 91, 17.6, 1.1, 31.4, 'cream', 0.4);
  main.r('UpperCabinetPull', 18.5, 5.7, 79, 18.5, 5.7, 85, 0.45, 'black');
  main.b('UndercabinetLightChannel',25,3.8,73.8,17,1.1,.7,'steel',.12);
  main.b('UndercabinetLED',25,3.8,73.35,15,.65,.2,'light',.08);
  main.b('SpiceLedge',25,-7.3,60,17,8,.9,'wood',.18);
  main.r('SpiceLedgeGuard',17,-3.2,62.5,33,-3.2,62.5,.18,'black');
  for(let i=0;i<3;i++){const u=19+i*5;main.c('SpiceJar',u,-7,63.2,1.55,5.2,'glass');main.c('SpiceContents',u,-7,62.8,1.25,4.1,i===1?'woodDark':'ochre');main.c('SpiceMetalLid',u,-7,66,1.65,.7,'steel');main.b('SpicePaperLabel',u,-5.45,63,1.9,.06,1.7,'linen',.1);}
  main.b('WorktopOutletPlate',22,-11.95,51.5,8,.45,5.3,'white',.3);
  for(const u of [20,24])for(const du of [-.55,.55])main.b('OutletSocket',u+du,-11.65,51.8,.23,.12,1.1,'ink',.04);
  main.b('CuttingBoard', 25, 0, 44.6, 13, 16, 1, 'woodLight', 1);
  main.e('Tomato', 24, 0, 46.7, 4, 4, 3.6, 'coral');
  main.e('Tomato', 28, 3, 46.3, 3.4, 3.4, 3, 'rust');
  main.b('KnifeBlade',24,-3,45.3,7,1.15,.13,'steel',.1);
  main.b('KnifeHandle',18.8,-3,45.4,3.5,1,.45,'woodDark',.2);
  for(const u of [18,19.3])main.c('KnifeHandleRivet',u,-3,45.65,.13,.05,'steel');

  const sink = cabinet(551, 626, 88, 27, diagonal + PI, 4, 'cream',{u:4,v:0,w:29,d:16,r:1.4});
  kitchenSink(sink, 4, 0, 31, 18);
  sink.b('DishRackDripTray', -29, 0.3, 44.4, 17, 17, .65, 'black', .3);
  for(let i=0;i<6;i++)sink.r('DishRackWire',-35.7+i*2.7,-6.8,45.2,-35.7+i*2.7,7.5,45.2,.13,'steel');
  for(let i=0;i<4;i++){const u=-33.5+i*3;const plate=new THREE.CylinderGeometry(5.5/SCALE,5.5/SCALE,.20/SCALE,48);plate.rotateZ(PI/2);sink.m('RoundCeramicPlate',plate,'ceramic',u,.3,50.8);const rim=new THREE.TorusGeometry(5.1/SCALE,.13/SCALE,6,48);rim.rotateY(PI/2);sink.m('CeramicPlateRim',rim,'white',u-.12,.3,50.8);sink.r('DishRackDivider',u-1,-5,45,u-1,-5,49,.13,'steel');}
  bottle(sink, 26, -6.5, 43.8, 'coral', 0.85);
  sink.b('SinkSponge', 26, 1, 44.7, 5, 3.2, 1.3, 'sage', 0.4);
  sink.r('TeaTowelRail', 28, 15.2, 33, 39, 15.2, 33, 0.5, 'black');
  sink.b('KitchenTeaTowel', 33.5, 15.7, 27.5, 8.5, 1.1, 13, 'coralLight', 0.4);
  sink.b('FoldedLinenCloth',34,-1,44.2,10,10,.8,'linen',.2);
  for(let i=0;i<3;i++)sink.b('LinenWovenStripe',31+i*2,-1,44.65,.12,9,.07,'gray');
  B('KitchenCornerCarcass',503,599,23,24,13,35,'wood',.15);
  B('KitchenCornerQuartz',503,599,42.88,25,14,1.65,'marble',.15);
  B('KitchenCornerToeKick',503,599,3,20,10,5.5,'ink',.1);

  const fridge = local(606, 533, PI / 2);
  fridge.b('RefrigeratorBody', 0, 0, 45, 35, 28, 89, 'cream', 1.2);
  fridge.b('RefrigeratorMainDoor', 0, 14.7, 54, 33.4, 1.6, 65.8, 'white', 0.9);
  fridge.b('FreezerDoor', 0, 14.7, 11, 33.4, 1.6, 18.5, 'cream', 0.9);
  fridge.r('RefrigeratorPull', -13, 16.6, 39, -13, 16.6, 65, 0.75, 'black');
  fridge.r('FreezerPull', -13, 16.6, 7, -13, 16.6, 16, 0.75, 'black');
  fridge.b('FridgeMagnet', 8, 15.7, 66, 4.5, 0.4, 4.5, 'coral', 0.6);
  fridge.b('FridgeNote', 7, 15.8, 57.5, 8, 0.2, 10, 'linen', 0.2);
  fridge.b('FridgeNoteLine', 7, 16, 59, 5, 0.15, 0.5, 'gray');
  fridge.b('FridgeNoteLine', 7, 16, 56, 5, 0.15, 0.5, 'gray');

  // A separate narrow exterior worktop follows the original left-hand service bay.
  const outer = cabinet(466, 565, 51, 25, PI / 2, 3, 'wood',{u:-15,v:0,w:15,d:14,r:1.4});
  kitchenSink(outer, -15, 0, 17, 16);
  cooktop(outer, 13, 0, 18, 20, true);
  outer.b('OuterWorktopBacksplash', 0, -11.8, 51, 50, 0.8, 14, 'coralLight', 0.3);
  outer.r('ExteriorUtensilRail', -22, -10.2, 65, 22, -10.2, 65, 0.55, 'black');
  outer.r('HangingSpatula', -8, -9.3, 64, -8, -9.3, 55, 0.45, 'black');
  outer.b('SpatulaHead', -8, -9.3, 53, 3.4, 0.8, 4.2, 'black', 0.4);
  outer.r('HangingLadle', 1, -9.3, 64, 1, -9.3, 55, 0.45, 'black');
  outer.e('LadleBowl', 1, -9.3, 53, 4.2, 2.7, 4.2, 'steel');
  plant(476, 541, 44, 0.7);

  const shelf = local(609, 580, PI / 2);
  shelf.b('OpenKitchenShelf', 0, 0, 69, 39, 16, 1.8, 'wood', 0.5);
  shelf.b('OpenKitchenShelf', 0, 0, 89, 39, 16, 1.8, 'wood', 0.5);
  shelf.r('ShelfBracket', -14, -5, 69, -14, -5, 92, 0.6, 'black');
  shelf.r('ShelfBracket', 14, -5, 69, 14, -5, 92, 0.6, 'black');
  for (let i = 0; i < 3; i++) {
    shelf.c('StorageJar', -11 + 10 * i, 0, 74, 3, 8, i === 1 ? 'coralLight' : 'glass');
    shelf.c('StorageJarLid', -11 + 10 * i, 0, 78.4, 3.2, 1, 'wood');
  }
  shelf.b('Cookbook', -9, 0, 95, 3, 10, 10, 'coral', 0.25);
  shelf.b('Cookbook', -4.5, 0, 95.5, 4, 10, 11, 'linen', 0.25);
  shelf.b('Cookbook', 0, 0, 95, 3, 10, 10, 'teal', 0.25);
  plant(608, 590, 90, 0.7);

  const kettle = local(507, 529, -PI / 2);
  kettle.c('ElectricKettle', 0, 0, 49, 4, 9, 'coralLight', 3.2);
  kettle.c('KettleLid', 0, 0, 53.8, 3.4, 0.9, 'black');
  kettle.r('KettleHandle', -4.4, 0, 46, -5.7, 0, 52, 0.65, 'black');
  kettle.r('KettleSpout', 3, 0, 50, 6, 0, 53, 0.9, 'steel');
  kettle.b('KettleBase', 0, 0, 44, 10, 9, 1.2, 'black', 1);
  B('KitchenRunner', 553, 567, 0.6, 31, 77, 0.8, 'rug', 1.5);
  B('WasteBin', 579, 596, 13, 14, 15, 26, 'cream', 1.5);
  B('WasteBinLid', 579, 596, 26.7, 15, 16, 1.9, 'black', 1);
  B('WasteBinPedal', 579, 604.6, 2.5, 6, 2.7, 1, 'chrome', 0.4);
}
