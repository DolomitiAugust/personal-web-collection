import {tableware} from './objects.mjs';
import {softGoods} from './upholstery.mjs';
import {bouquet} from './botanical.mjs';
/** Dining, entrance console and three-seat tea corner, in traced plan pixels. */
export function dining(api) {
  const { THREE, box, ball, cyl, rod, mat, group } = api;
  const PI = Math.PI;
  const {soft,tube:bend}=softGoods(api),{cup,wheel}=tableware(api);
  let prefix = '';
  let serial = 0;
  const name = (s) => `${prefix}_${s}_${++serial}`;
  const point = (x, z, a, u, v, h) => [x + u * Math.cos(a) - v * Math.sin(a), z + u * Math.sin(a) + v * Math.cos(a), h];
  function local(x, z, a = 0) {
    return {
      p: (u, v, h) => point(x, z, a, u, v, h),
      b(s, u, v, h, w, d, ht, material, radius = 0) {
        return box(name(s), ...point(x, z, a, u, v, h), w, d, ht, material, radius, a);
      },
      e(s, u, v, h, w, d, ht, material, tilt = 0) {
        return ball(name(s), ...point(x, z, a, u, v, h), w, d, ht, material, a + tilt);
      },
      c(s, u, v, h, r, ht, material, rt = r) {
        return cyl(name(s), ...point(x, z, a, u, v, h), r, ht, material, rt);
      },
      r(s, u1, v1, h1, u2, v2, h2, r, material) {
        return rod(name(s), point(x, z, a, u1, v1, h1), point(x, z, a, u2, v2, h2), r, material);
      },
    };
  }

  // Breuer-style continuous side frames are drawn as short, smoothly joined tubes.
  // Each chair faces local -v; the unsupported rear of the seat is intentional.
  function cantileverChair(x, z, a, color = 'linen', tea = false) {
    const f = local(x, z, a);
    const w = tea ? 25.5 : 22.5;
    const d = tea ? 25.0 : 22.5;
    const seatH = 21.5;
    const tube = tea ? 'ink' : 'chrome';
    const path = [
      [d / 2 - 1, 43], [d / 2 - 1, 26], [d / 2 - 2.3, 23.1],
      [-d / 2 + 3.5, 23.1], [-d / 2 + 1.1, 21.7], [-d / 2, 19.1],
      [-d / 2, 4.0], [-d / 2 + 1.2, 1.8], [-d / 2 + 3.4, 1.0], [d / 2, 1.0],
    ];
    for (const side of [-1, 1]) {
      const u = side * (w / 2 - 0.6);
      bend(f,a,path.map(([v,h])=>[u,v,h]),.61,tube,'Cold bent steel');
      f.b('ChairFloorGlide', u, 7, 0.5, 2.0, 4.8, 0.65, 'ink', 0.3);
    }
    f.r('ChairSeatFrontCrossbar', -w / 2 + 1, -d / 2 + 3.4, 22.2, w / 2 - 1, -d / 2 + 3.4, 22.2, 0.65, tube);
    f.r('ChairBackTopCrossbar', -w / 2 + 1, d / 2 - 1, 43, w / 2 - 1, d / 2 - 1, 43, 0.62, tube);
    f.r('ChairBaseCrossbar', -w / 2 + 1, d / 2 - 0.8, 1, w / 2 - 1, d / 2 - 0.8, 1, 0.62, tube);
    f.b('ChairSeatCore', 0, 0, seatH, w - 2.1, d - 1.1, 2.5, 'woodDark', 2.1);
    soft(f,a,'Upholstered seat',0,-.3,seatH+1.87,w-1.5,d-.4,3.65,color,1.45,.01,0,0,.52);
    f.b('ChairBackCore', 0, d / 2 - 1.2, 34.6, w - 2.0, 2.0, 17.3, 'wood', 2.2);
    soft(f,a,'Upholstered back',0,d/2-3.50,34.7,w-1.4,3.2,17.28,color,1.55,.015,0,0,.39);
    if (tea) {
      for (const side of [-1, 1]) {
        f.r('TeaChairArmFront', side * (w / 2 + 1.5), -6.5, 22.0, side * (w / 2 + 1.5), -6.5, 31.8, 0.6, tube);
        f.r('TeaChairArmRear', side * (w / 2 + 1.5), 8, 31.8, side * (w / 2 - 0.5), d/2-1, 39, 0.6, tube);
        f.b('TeaChairWoodArm', side * (w / 2 + 1.5), 0.6, 32, 3.1, 17.3, 1.7, 'wood', 0.8);
      }
    }
  }

  function timberTable(x, z, w, d, topH, tea = false) {
    const f = local(x, z);
    for (const u of [-w / 2 + 5, w / 2 - 5]) for (const v of [-d / 2 + 7, d / 2 - 7]) {
      f.c('TurnedTableLeg', u, v, (topH - 3) / 2, 1.1, topH - 3, 'wood', 1.7);
      f.c('TableBrassFoot', u, v, 1.4, 1.15, 2.8, 'brass');
    }
    f.b('TableApronLongLeft', -w / 2 + 4, 0, topH - 5.4, 1.7, d - 12, 5.3, 'woodDark', 0.45);
    f.b('TableApronLongRight', w / 2 - 4, 0, topH - 5.4, 1.7, d - 12, 5.3, 'woodDark', 0.45);
    f.b('TableUnderEdge', 0, 0, topH - 1.9, w - 1.0, d - 1.0, 1.0, 'woodDark', tea ? 3 : 5);
    f.b('RoundedTimberTabletop', 0, 0, topH - 0.6, w, d, 2.6, 'wood', tea ? 4.0 : 5.5);
  }

  function placeSetting(x, z, a, accent = 'linen', bowl = false) {
    const f = local(x, z, a);
    f.b('WovenPlacemat', 0, 0, 37.93, 14.5, 15.0, 0.2, 'linen', 1.0);
    wheel('Glazed porcelain',x,z,38.02,'ceramic',[[0,.04],[3,.04],[3,0],[3.32,0],[3.53,.14],[4.13,.23],[5.55,.66],[5.67,.72],[5.69,.85],[5.55,.88],[4.19,.46],[3.25,.31],[0,.31]]);
    f.b('FoldedNapkin', 0.0, 0.4, 39.0, 4.8, 7.4, 0.55, accent, 0.3);
    f.b('NapkinFoldEdge', 0.2, 1.8, 39.35, 4.5, 0.6, 0.15, 'cream', 0.1);
    f.c('NapkinBrassRing', 0, 0.5, 39.52, 1.1, 0.28, 'brass');
    f.r('DinnerKnife', 6.3, -3.9, 38.2, 6.3, 4.2, 38.2, 0.24, 'chrome');
    f.b('KnifeBlade', 6.1, -2.0, 38.3, 0.65, 4.1, 0.15, 'chrome', 0.2);
    f.r('DinnerForkStem', -6.2, -3.2, 38.2, -6.2, 4.2, 38.2, 0.22, 'chrome');
    for (const u of [-6.8, -6.2, -5.6]) f.r('DinnerForkTine', u, -4.7, 38.2, u, -2.4, 38.2, 0.11, 'chrome');
    f.c('WaterGlassFoot', 5.0, -5.9, 38.1, 2.25, 0.25, 'glass');
    f.c('WaterGlass', 5.0, -5.9, 40.8, 2.05, 5.3, 'glass', 2.25);
    f.c('WaterInGlass', 5.0, -5.9, 39.45, 1.85, 2.1, 'glass');
    if (bowl) f.c('SmallBreadPlate', -5, -5.8, 38.3, 2.4, 0.45, 'ceramic');
  }

  function bookStack(x, z, h, a = 0, accent = 'coral') {
    const f = local(x, z, a);
    f.b('BookBottomCover', 0, 0, h + 0.45, 15, 10.0, 0.9, 'woodDark', 0.2);
    f.b('BookPages', 0.3, -0.1, h + 1.25, 14, 9.1, 0.8, 'cream', 0.15);
    f.b('BookTopCover', -0.7, 0.6, h + 2.15, 13.5, 9.0, 1.0, accent, 0.2);
  }

  function stemVase(x, z, base, accent = 'coralLight', scale = 1) {
    bouquet(api,x,z,base,scale);
  }

  function fruitBowl(x, z, base) {
    cyl(name('FruitBowlBase'), x, z, base + 0.6, 4.0, 1.2, 'terracotta');
    cyl(name('FruitBowl'), x, z, base + 2, 5.1, 2.6, 'ceramic', 8.1);
    cyl(name('FruitBowlWell'), x, z, base + 3.35, 7.0, 0.2, 'cream');
    for (const [dx, dz, h, material] of [[-3, -0.5, 5.8, 'ochre'], [2.5, 1.4, 5.8, 'coralLight'], [0.2, -2.7, 7, 'ochre']]) {
      ball(name('FreshFruit'), x + dx, z + dz, base + h, 5.4, 5.2, 5.6, material);
    }
    ball(name('PearBody'), x + 2.4, z - 1, base + 8.3, 3.8, 3.6, 5.0, 'sage');
    rod(name('PearStem'), [x + 2.4, z - 1, base + 10], [x + 2.8, z - 1, base + 11.6], 0.18, 'woodDark');
  }

  function teaCup(x, z, base, color = 'ceramic', a = 0) {
    const f = local(x, z, a);
    cup(f,a,base,color,.9);
  }

  function teapot(x, z, base) {
    wheel('Cast porcelain',x,z,base,'ceramic',[[0,.21],[2.6,.21],[2.6,0],[2.94,0],[3.03,.34],[3.98,1.36],[4.56,2.37],[4.79,3.75],[4.67,5.1],[4.18,6.09],[3.56,6.86],[2.88,7.35],[2.91,7.87],[2.66,7.87],[2.66,7.46],[2,6.8],[0,6.78]]);
    wheel('Domed lid',x,z,base+7.9,'ceramic',[[0,0],[3.04,0],[3.11,.13],[3.04,.33],[2.46,.56],[1.53,.75],[.47,.81],[0,.83]]);
    wheel('Timber knob',x,z,base+8.68,'wood',[[0,0],[.64,0],[.52,.52],[.97,1],[1,1.36],[.79,1.56],[0,1.58]]);
    const f=local(x,z);
    bend(f,0,[[-3.89,0,base+2.9],[-5.82,0,base+4.1],[-6.84,0,base+6.49],[-7.52,0,base+7.28],[-8.26,0,base+7.62]],.78,'ceramic','Curved spout');
    f.r('Spout opening',-8.26,0,base+7.62,-8.29,0,base+7.63,.56,'coffee');
    bend(local(x,z),0,[[3.4,6.1],[6.3,7.2],[7.5,5.8],[7.9,3.8],[6.8,1.8],[3.3,2.1]].map(([dx,y])=>[dx,0,base+y]),.45,'wood','Teapot loop');
  }

  function lowTeaCabinet(x, z, w, d, frontAngle, hotWater = false) {
    const f = local(x, z, frontAngle);
    f.b('TeaCabinetShadowPlinth', 0, 0, 2.0, w - 3.4, d - 2.8, 4, 'ink', 0.25);
    f.b('TeaCabinetBody', 0, 0, 22.3, w, d, 39.4, 'wood', 0.6);
    f.b('TeaCabinetCounter', 0, 0, 43.0, w + 0.7, d + 0.7, 2.0, 'wood', 0.7);
    const doors = Math.round(w / 27);
    for (let j = 0; j < doors; j++) {
      const u = -w / 2 + (j + 0.5) * w / doors;
      f.b('TeaCabinetDoor', u, d / 2 + 0.65, 23.5, w / doors - 0.7, 1.0, 35.9, j === 0 || hotWater ? 'wood' : 'cream', 0.35);
      f.r('TeaCabinetPull', u - 4, d / 2 + 1.5, 36, u + 4, d / 2 + 1.5, 36, 0.36, 'ink');
    }
    if (hotWater) {
      f.b('KettleHeatingBase', -w * 0.18, 0, 44.7, 14.0, 12.5, 1.3, 'ink', 1.3);
      f.e('KettleRoundedBody', -w * 0.18, 0, 50.1, 10.0, 9.0, 10.3, 'chrome');
      f.c('KettleLid', -w * 0.18, 0, 55.5, 3.2, 0.9, 'ink');
      f.r('KettleHandleOne', -w * 0.18 + 4, 0, 54.2, -w * 0.18 + 6.4, 0, 53.1, 0.7, 'ink');
      f.r('KettleHandleTwo', -w * 0.18 + 6.4, 0, 53.1, -w * 0.18 + 6.1, 0, 47, 0.7, 'ink');
      f.r('KettleHandleThree', -w * 0.18 + 6.1, 0, 47, -w * 0.18 + 4, 0, 46, 0.7, 'ink');
      f.r('KettleSpout', -w * 0.18 - 4, 0, 51, -w * 0.18 - 7, 0, 52.5, 1.1, 'chrome');
      const p = f.p(w * 0.24, 0, 0);
      cyl(name('TeaCanister'), p[0], p[1], 48.8, 4.0, 9.6, 'terracotta');
      cyl(name('TeaCanisterWoodLid'), p[0], p[1], 53.9, 4.2, 0.9, 'wood');
    } else {
      const p = f.p(-w * 0.20, 0, 0);
      bookStack(p[0], p[1], 44.0, frontAngle, 'coralLight');
      const q = f.p(w * 0.23, 0, 0);
      cyl(name('StackedBowlFoot'), q[0], q[1], 44.7, 2.5, 1.2, 'ceramic');
      cyl(name('StackedBowlLower'), q[0], q[1], 46.0, 3.5, 2.5, 'ceramic', 5.0);
      cyl(name('StackedBowlUpper'), q[0], q[1], 48.1, 3.6, 2.0, 'cream', 5.0);
    }
  }

  group('Dining'); prefix = 'Dining';
  timberTable(544, 420, 37, 68, 37.3);
  const diningSeats = [
    [509.5, 402.2, PI / 2, 'linen'], [509.5, 437.8, PI / 2, 'linen'],
    [578.5, 402.2, -PI / 2, 'linen'], [578.5, 437.8, -PI / 2, 'coralLight'],
    [544, 372.5, PI, 'linen'], [544, 467.5, 0, 'coralLight'],
  ];
  diningSeats.forEach(([x, z, a, c]) => cantileverChair(x, z, a, c));
  [[532.0, 402.2, PI / 2], [532.0, 437.8, PI / 2],
    [556.0, 402.2, -PI / 2], [556.0, 437.8, -PI / 2],
    [544, 393.0, PI], [544, 447.0, 0]].forEach(([x, z, a], i) => placeSetting(x, z, a, i % 2 ? 'coralLight' : 'linen'));
  stemVase(544, 420, 38.0, 'coralLight', 0.63);
  // The double-sided dining cabinet retains both faces visible in the plan.
  const s = local(548, 321);
  s.b('SideboardPlinth', 0, 0, 2.1, 112, 28, 4.2, 'ink', 0.3);
  s.b('SideboardBottom', 0, 0, 5.3, 116, 32, 2.0, 'wood', 0.6);
  s.b('SideboardTop', 0, 0, 45.0, 116, 32, 2.5, 'wood', 1.3);
  s.b('SideboardCenterBack', 0, 0, 25, 113, 1.2, 37.5, 'woodDark');
  for (const u of [-57, -28.5, 0, 28.5, 57]) s.b('SideboardUpright', u, 0, 25, 1.7, 30.2, 37.5, 'wood', 0.2);
  for (const front of [-1, 1]) {
    const v = front * 16.2;
    for (const u of [-42.8, 42.8]) {
      s.b('SideboardClosedDoor', u, v, 25.2, 26.0, 1.0, 36.2, front < 0 || u < 0 ? 'wood' : 'cream', 0.5);
      s.r('SideboardDoorPull', u - 4, v + front * 0.9, 34, u + 4, v + front * 0.9, 34, 0.38, 'ink');
    }
    s.b('SideboardOpenShelf', 14.3, front * 8, 24.0, 26.1, 14.0, 1.3, 'wood', 0.2);
    s.b('SideboardCreamDrawer', -14.3, v, 35.2, 26.0, 1.0, 15.3, 'cream', 0.4);
    s.r('SideboardDrawerPull', -19, v + front * 0.9, 36, -9.6, v + front * 0.9, 36, 0.38, 'ink');
    const p = s.p(14.5, front * 8, 0);
    bookStack(p[0], p[1], 6.4, 0, front < 0 ? 'coralLight' : 'ochre');
    for (let j = 0; j < 3; j++) s.b('SideboardUprightBook', -21 + j * 4.4, front * 8, 15, 3.0, 9, 16.4,
      ['coralLight', 'cream', 'woodDark'][j], 0.2);
    s.c('SideboardOpenBowl', 14.3, front * 8, 27, 4.0, 4.5, 'ceramic', 6.1);
  }
  fruitBowl(573, 321, 46.25);
  stemVase(500, 320, 46.25, 'coralLight', 0.77);
  bookStack(535, 321, 46.25, -0.08, 'coral');

  group('TeaRoom'); prefix = 'TeaRoom';
  timberTable(780, 630.5, 35.5, 77.5, 36.6, true);
  cantileverChair(737, 608.0, PI / 2, 'linen', true);
  cantileverChair(737, 644.0, PI / 2, 'coralLight', true);
  cantileverChair(815.5, 630.5, -PI / 2, 'linen', true);
  // Walnut tea tray and small raised slats read as a functional tea service.
  box(name('TeaServingTray'), 780, 628.0, 37.75, 27, 29, 1.0, 'woodDark', 1.5);
  for (let j = 0; j < 7; j++) box(name('TeaTraySlat'), 770.4 + j * 3.2, 628.0, 38.32, 1.1, 26, 0.18, 'wood', 0.12);
  teapot(780, 626.5, 38.45);
  teaCup(768.6, 608.5, 37.3, 'ceramic', PI);
  teaCup(768.6, 646.0, 37.3, 'cream', PI);
  teaCup(789.0, 636.5, 38.45, 'ceramic');
  bookStack(780, 656.5, 37.3, 0.07, 'cream');
  cyl(name('TeaBiscuitPlate'), 779.2, 606, 37.65, 5.2, 0.8, 'ceramic');
  for(const [u,v,h] of [[778,604,38.78],[781,606,38.78],[777.6,607.6,38.78],[778.2,604.2,39.48]]){
    cyl(name('Baked shortbread'),u,v,h,1.58,.68,'ochre',1.51);
    for(let j=0;j<5;j++)cyl(name('Biscuit indent'),u+.85*Math.cos(j*1.25),v+.85*Math.sin(j*1.25),h+.34,.105,.022,'terracotta');
  }
  // Countertops finish at h=44, level with the supplied window sill.
  lowTeaCabinet(863, 641.5, 65, 25.8, PI / 2, true);
  lowTeaCabinet(642, 641.5, 63, 27, -PI / 2, false);

  group('Entry'); prefix = 'Entry';
  const e = local(813.5, 305.4, PI);
  e.b('EntryCabinetRecessedBase', 0, 0, 2.0, 123, 13, 4.0, 'ink', 0.4);
  e.b('EntryCabinetBottom', 0, 0, 5, 127, 17, 2, 'wood', 0.4);
  e.b('EntryCabinetBack', 0, -7.6, 27, 125, 1.2, 43, 'woodDark', 0.2);
  e.b('EntryCabinetTop', 0, 0, 50, 127, 17, 2.6, 'wood', 1.0);
  for (const u of [-62.5, -31.2, 0, 31.2, 62.5]) e.b('EntryCabinetUpright', u, 0, 27, 1.5, 15.7, 43, 'wood', 0.25);
  for (const [u, color] of [[-46.8, 'wood'], [-15.6, 'cream'], [46.8, 'wood']]) {
    e.b('EntryDoor', u, 8.9, 27.4, 29, 1.0, 42, color, 0.45);
    e.r('EntryDoorPull', u - 4.5, 9.9, 39, u + 4.5, 9.9, 39, 0.38, 'ink');
  }
  e.b('EntryOpenShelf', 15.6, 0, 25.2, 29.0, 15.4, 1.2, 'wood', 0.2);
  e.b('EntryWovenBasket', 15.6, 0.2, 14.6, 24.8, 12.2, 15.8, 'linen', 1.1);
  e.b('BasketFingerSlot', 15.6, 6.5, 18.8, 7.2, 0.3, 1.7, 'woodDark', 0.65);
  const eb = e.p(15.6, 0, 0);
  bookStack(eb[0], eb[1], 25.9, PI, 'coralLight');
  const tray = e.p(-35, 0.2, 0);
  cyl(name('EntryCatchallTray'), tray[0], tray[1], 51.65, 6.1, 0.7, 'ceramic');
  cyl(name('EntryKeyRing'), tray[0] + 1.1, tray[1], 52.25, 1.55, 0.4, 'brass');
  box(name('EntryHouseKey'), tray[0] - 1.2, tray[1] + 1, 52.25, 4.6, 1.1, 0.35, 'brass', 0.25, 0.3);
  const v = e.p(42, 0, 0);
  stemVase(v[0], v[1], 51.3, 'coralLight', 0.84);
  const sculpture = e.p(-6, 0, 0);
  box(name('EntrySculptureBase'), sculpture[0], sculpture[1], 52.3, 10.5, 7, 2, 'woodDark', 0.5);
  rod(name('EntrySculptureStem'), [sculpture[0], sculpture[1], 53.3], [sculpture[0], sculpture[1], 63], 0.5, 'ink');
  const disc = cyl(name('EntrySculptureCoralDisc'), sculpture[0], sculpture[1], 65.7, 5.6, 1.4, 'coral');
  disc.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, -1));
  void mat;
}
