import {hardware} from '../../../src/bath-hardware.mjs';
import {sinkDetail} from './sinkdetail.mjs';
import {supper} from './supper.mjs';
import {pantryLife} from './pantrylife.mjs';
import {kitchenLife} from './kitchenlife.mjs';
import {cookware} from './cookware.mjs';
import {fridge} from './fridge.mjs';
import {laundry} from './laundry.mjs';
import {appliances} from './appliances.mjs';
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

  function towel(x, z, h, angle = 0, material = 'sage', width = 10) {
    const l = local(x, z, angle);
    l.r('TowelRail', -width * 0.65, 0, h + 4, width * 0.65, 0, h + 4, 0.55, 'black');
    l.b('FoldedTowel', 0, 0.8, h - 1, width, 1.8, 11, material, 0.5);
    l.b('TowelHem', 0, 1.8, h - 5, width - 0.8, 0.3, 0.5, 'cream');
  }

  function bottle(l, u, v, h, color = 'pine', size = 1) {
    l.c('BottleBody', u, v, h + 2.4 * size, 1.5 * size, 4.8 * size, color);
    l.c('BottleNeck', u, v, h + 5.3 * size, 0.65 * size, 1.2 * size, 'black');
    l.b('BottlePump', u + 0.7 * size, v, h + 6.1 * size, 2.8 * size, 0.7 * size, 0.6 * size, 'black', 0.2);
  }

  function plant(x, z, h, size = 1) {
    C('HerbPot', x, z, h + 2.4 * size, 3 * size, 4.8 * size, 'ceramic', 3.4 * size);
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

  function vanity(x, z, width, depth, angle = 0, { mirror = true, compact = false, accent = false } = {}) {
    const l = local(x, z, angle);
    const body = 'wood';
    l.b('VanityCarcass', 0, 0, 23, width - 1, depth - 1.4, 33, body, 0.5);
    l.b('VanityDoorLeft', -width / 4, depth / 2, 23.5, width / 2 - 1.1, 1.1, 31, accent ? 'wood' : 'cream', 0.4);
    l.b('VanityDoorRight', width / 4, depth / 2, 23.5, width / 2 - 1.1, 1.1, 31, accent ? 'wood' : 'cream', 0.4);
    l.r('VanityHandle', -2.5, depth / 2 + 1, 28, -2.5, depth / 2 + 1, 34, 0.45, 'black');
    l.r('VanityHandle', 2.5, depth / 2 + 1, 28, 2.5, depth / 2 + 1, 34, 0.45, 'black');
    l.b('VanityPlinth', 0, 0, 4, width - 7, depth - 5, 5, 'ink', 0.3);
    l.b('VanityCountertop', 0, 0, 41.1, width + 1, depth + 1.4, 2.3, 'marble', 0.8);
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
    hardware(api,l,'Mixer cartridge',({stem,face})=>{
      stem('ink',0,back,42.23,1.11,.28);
      stem('ink',2.8,back,42.23,.94,.29);
      stem('chrome',2.8,back,42.51,.91,.43,.68);
      stem('ink',2.8,back,45.92,.625,.11);
      stem('chrome',2.8,back,46.42,.63,.38,.46);
      face('ink',2.8,back+2.76,46.7,.15,.09);
    });
    l.b('VanityBacksplash', 0, -depth / 2, 47, width + 1, 0.9, 10, accent ? 'celadon' : 'marble', 0.3);
    if (mirror) {
      l.b('MirrorBacking', 0, -depth / 2 - 0.1, 76.5, Math.max(12, width - 4), 1, 42, 'ink', 2.2);
      l.b('MirrorGlass', 0, -depth / 2 + 0.55, 76.5, Math.max(10, width - 6), 0.25, 39.8, 'mirror', 1.8);
      l.b('MirrorLight', 0, -depth / 2 + 1.4, 99.5, Math.max(9, width - 8), 2.2, 1.2, 'light', 0.4);
    }
    if (width > 26) {
      bottle(l, -width / 2 + 4, -2.3, 42.5, 'pine', 0.75);
      l.b('SoapDispenserLabel',-width/2+4,-1.13,44.5,1.4,.07,1.7,'linen',.08);
    }
    if(width>38){const u=width/2-4.5;l.c('ToothbrushTumbler',u,-5,44.5,1.8,4.2,'ceramic');l.c('TumblerInterior',u,-5,46.65,1.42,.12,'gray');for(let i=0;i<2;i++){l.r('ToothbrushHandle',u-.6+i*1.2,-5,43.5,u-.9+i*1.7,-5,51.6,.16,i?'sage':'white');l.b('ToothbrushBristles',u-.9+i*1.7,-4.8,51.5,.45,.6,1.5,'linen',.08);}}
    if (!compact) {
      l.b('HandTowel', width / 2 - 5.5, 3, 43, 7, 10, 1.6, 'linen', 0.6);
      l.b('TowelFold', width / 2 - 5.5, 3, 44.1, 7, 5, 0.7, 'white', 0.3);
    }
  }

  function shower(x, z, width, depth, { screenSide = 'front', accent = false, angle = 0 } = {}) {
    const l = local(x, z, angle);
    l.b('ShowerTray', 0, 0, 1.6, width, depth, 3.2, 'ceramic', 1.6);
    l.b('ShowerTrayInset', 0, 0, 3.35, width - 3, depth - 3, 0.35, 'cream', 0.9);
    l.b('ShowerDrain', width / 2 - 8, depth / 2 - 6, 3.8, 10, 2.2, 0.4, 'chrome', 0.4);
    l.b('ShowerWallTile', 0, -depth / 2 + 0.6, 57, width, 0.85, 106, accent ? 'sage' : 'cream');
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
    bottle(l, -width / 2 + 7, -depth / 2 + 4.6, 60.7, 'pine', 0.8);
    bottle(l, -width / 2 + 12, -depth / 2 + 4.6, 60.7, 'cream', 0.65);
    l.b('ShampooBottleLabel',-width/2+7,-depth/2+5.85,63,1.5,.06,2.0,'linen',.08);
    l.b('ConditionerBottleLabel',-width/2+12,-depth/2+5.65,62.7,1.4,.06,1.8,'gray',.08);
    for(let i=0;i<5;i++)l.b('LinearDrainSlot',width/2-12+i*2,depth/2-6,4.04,.16,1.3,.06,'ink',.03);
    const base=-depth/2;
    hardware(api,l,'Shower fittings',({rose,hand,stem,face,plate,screw})=>{
      rose('oxide',base+15,97.475,[[1.13,5],[2.7,10],[4.33,16]]);
      stem('chrome',0,base+15,99.24,1.15,.76,.73);
      // Anchor the rail to the tiled return above and below the shower slide.
      for(const h of [48.9,94]){
        face('chrome',0,base+1,h,1.32,.5,1.1);
        face('black',0,base+1.48,h,.5,2.25);
        stem('chrome',0,base+3.7,h-.61,.86,1.22);
      }
      for(const u of [-3.7,3.7]){
        face('chrome',u,base+1,46,1.27,.55,.96);
        face('black',u,base+1.51,46,.7,1.54);
      }
      face('chrome',10,base+1,59,1.26,.5,1);
      face('black',10,base+1.43,59,.52,3.2);
      stem('chrome',10,hv,58.31,.78,1.39);
      face('black',10,hv+.37,66,1.93,.47,1.8,24);
      hand('chrome',10,hv+.83,66,1.79);
      plate('chrome',-width/2+10,base+7.28,60.87,12.4,.25,.81);
      for(const u of [-width/2+5,-width/2+15]){
        plate('black',u,base+1.89,58.6,1.17,1.78,1.8);
        screw('chrome',u,base+2.78,58.25,.24);
      }
    });
    if (screenSide === 'front') {
      const sw = width - 15, sx = -7.5, sz = depth / 2;
      l.b('ShowerGlass', sx, sz, 49, sw, 0.7, 91, 'glass', 0.2);
      l.r('ScreenBase', -width / 2, sz, 4, width / 2 - 15, sz, 4, 0.55, 'black');
      l.r('ScreenPost', width / 2 - 15, sz, 4, width / 2 - 15, sz, 95, 0.5, 'black');
      l.r('ScreenRail', -width / 2, sz, 95, width / 2 - 15, sz, 95, 0.5, 'black');
      hardware(api,l,'Screen plates',({plate,screw})=>{
        for(const h of [22,77]){
          plate('black',sx+sw/2-.97,sz,h,2.34,1.22,2.06);
          screw('chrome',sx+sw/2-1.21,sz+.61,h,.27);
        }
      });
    } else {
      const sx = -width / 2;
      l.b('ShowerGlass', sx, 3, 49, 0.7, depth - 9, 91, 'glass', 0.2);
      l.r('ScreenBase', sx, -depth / 2 + 7, 4, sx, depth / 2, 4, 0.55, 'black');
      l.r('ScreenPost', sx, depth / 2, 4, sx, depth / 2, 95, 0.5, 'black');
      l.r('ScreenRail', sx, -depth / 2 + 7, 95, sx, depth / 2, 95, 0.5, 'black');
      const panel=local(...l.p(sx,3,0).slice(0,2),angle+PI/2);
      hardware(api,panel,'Screen plates',({clamp})=>{
        // The pane stops 1.5 units before the centre of the end post.
        for(const h of [22,77])clamp('black',depth/2-3-1.18,h,.7);
      });
    }
  }

  group('Bath01');
  toilet(57, 337, -PI / 2);
  shower(89, 378, 48, 34, { accent: true, angle: PI / 2 });
  towel(101, 350, 51, PI / 2, 'linen', 10);
  // The tile top is 3 mm above datum. Keep the A47 door sweep clear
  // with a flat-woven 6 mm mat below its 12 mm undercut.
  const bathMat=(x,z,w,d,mm=18)=>B('BathMat',x,z,(3+mm/2)*api.P/1000,w,d,mm*api.P/1000,'rug',1);
  bathMat(91,349,18,17);

  group('Bath02');
  shower(511, 60, 56, 42, { accent: false });
  toilet(522, 117, PI / 2);
  towel(483, 117, 53, -PI / 2, 'sage', 10);
  bathMat(496,104,18,14);

  group('Bath03');
  shower(583, 60, 48, 38, { accent: true });
  toilet(590, 117, PI / 2);
  towel(557, 108, 53, -PI / 2, 'linen', 9);
  bathMat(568,96,17,14);

  group('Bath04');
  shower(1064, 282, 47, 52, { screenSide: 'side', accent: true });
  toilet(1026, 299, PI);
  towel(1087, 300, 52, PI / 2, 'linen', 10);
  bathMat(1026,274,20,14,6);

  group('Bath05');
  shower(1064, 347, 46, 34, { screenSide: 'side', accent: false });
  toilet(1067, 392, PI / 2);
  vanity(991, 340, 64, 22, 0, { accent: true });
  towel(1087, 374, 53, PI / 2, 'sage', 10);
  bathMat(1011,366,28,16);

  group('ExternalBasins');
  vanity(73, 224, 69, 23, 0, { accent: false });
  vanity(533, 174, 25, 18, PI / 2, { compact: true, accent: true });
  vanity(600, 197, 23, 17, PI / 2, { compact: true });
  vanity(975, 309, 41, 22, 0, { accent: false });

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
    // Two cabinet fronts meet the sides of the 600 mm oven.
    for (const [left,right,sign] of [[-width/2,-15.66,1],[13.66,width/2,-1]]) {
      const u=(left+right)/2, w=right-left-.36, grip=u+sign*(w/2-2.23);
      l.b('KitchenCabinetDoor', u, depth/2+.25, 23.4, w, .95, 33.5, color, .14);
      const front=depth/2+.725;
      // 128 mm centres. Both relief washers sit proud of the lacquer.
      l.r('Bakelite bar',grip,front+1.58,31.44,grip,front+1.58,38.56,.34,'ink');
      for(const s of [-1,1]){
        const h=35+3.12*s;
        l.r('Pull washer',grip,front-.03,h,grip,front+.13,h,.58,'brass');
        l.r('Pull boss',grip,front+.10,h,grip,front+.35,h,.42,'ink');
        l.r('Pull bridge',grip,front+.27,h,grip,front+1.58,h,.26,'brass');
        l.r('Bar ferrule',grip,front+1.58,h-s*.16,grip,front+1.58,h+s*.31,.384,'brass');
      }
      l.b('CabinetDoorBottomEdging',u,depth/2+.77,6.8,w-.15,.06,.14,'woodDark');
    }
    for (const u of [-width / 2 + 4, width / 2 - 4]) {
      l.c('CabinetFrontFoot', u, depth / 2 - 4, 3, 1, 6, 'black');
      l.c('CabinetBackFoot', u, -depth / 2 + 4, 3, 1, 6, 'black');
    }
    l.m('QuartzCountertopWithCutout', slab(width + 1.2, depth + 1.8, 1.65, sinkHole), 'marble', 0, 0, 43.7);
    l.b('KitchenBacksplash', 0, -depth / 2 + 0.2, 49, width + 1.2, 0.7, 10.6, 'celadon', 0.1);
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
  main.b('OvenControls',-1,14.4,36.53,29,1.62,7.39,'aluminium',.19);
  main.b('OvenVentPanel',-1,14.38,8.13,29,1.76,3.21,'aluminium',.14);
  for(const u of [-15.04,13.04])main.b('OvenSide',u,14.36,21.13,.93,1.7,22.98,'aluminium',.11);
  main.r('OvenPull', -11.5, 17.4, 33, 9.5, 17.4, 33, 0.75, 'black');
  for(const u of [-10,8]) { const knob=new THREE.CylinderGeometry(1.05/SCALE,1.05/SCALE,1.25/SCALE,32);knob.rotateX(PI/2);main.m('OvenRotaryControl',knob,'steel',u,15.3,36.6);main.b('OvenKnobIndicator',u,15.95,37.15,.13,.05,.55,'black'); }
  main.b('OvenDigitalDisplay',-1,15.5,36.5,8,.2,3.2,'ink',.2);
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
  supper(api,main);

  const sink = local(551,626,diagonal+PI);
  sink.m('Full length quartz',slab(89.2,28.8,1.65,{u:4,v:0,w:29,d:16,r:1.4}),'marble',0,0,43.7);
  sink.b('Sage splashback',0,-13.32,48,89.2,.72,8.5,'celadon',.14);
  sink.b('Toe kick',14.9,0,3,57,23,6,'ink');
  sink.b('Built in base',14.9,-.65,23.3,58.1,25.25,36.9,'woodDark',.23);
  for(let j=0;j<3;j++){
    const x=-4.45+19.33*j;
    sink.b('Walnut veneer door',x,13.15,23.5,18.98,1.76,35.42,j===1?'cream':'wood',.22);
    if(j!==2)sink.r('Bronze pull',x+6,14.65,31,x+6,14.65,37,.235,'brass');
  }
  kitchenSink(sink, 4, 0, 31, 18);
  sinkDetail(api,sink);
  B('KitchenCornerCarcass',503,599,23,24,13,35,'wood',.15);
  B('KitchenCornerQuartz',503,599,42.88,25,14,1.65,'marble',.15);
  B('KitchenCornerToeKick',503,599,3,20,10,5.5,'ink',.1);

  fridge(api);
  const shelf = local(596, 578, PI / 2);
  shelf.b('Walnut pantry wall',0,-8.35,63,40,1.75,79,'wood',.21);
  shelf.b('Pantry unit',0,-2.75,23,40,11,45,'wood',.3);
  shelf.b('OpenKitchenShelf', 0, 0, 69, 39, 16, 1.8, 'wood', 0.5);
  shelf.b('OpenKitchenShelf', 0, 0, 89, 39, 16, 1.8, 'wood', 0.5);
  shelf.r('ShelfBracket', -14, -5, 69, -14, -5, 92, 0.6, 'black');
  shelf.r('ShelfBracket', 14, -5, 69, 14, -5, 92, 0.6, 'black');
  shelf.b('Cookbook', -9, 0, 95, 3, 10, 10, 'pine', 0.25);
  shelf.b('Cookbook', -4.5, 0, 95.5, 4, 10, 11, 'linen', 0.25);
  shelf.b('Cookbook', 0, 0, 95, 3, 10, 10, 'teal', 0.25);
  plant(595, 588, 90, 0.7);

  shelf.b('Slim stone pantry counter',0,0,46,40,17,1.75,'marble',.36);
  pantryLife(api,shelf);
  kitchenLife(api,main);
  B('KitchenRunner', 553, 567, 0.6, 31, 77, 0.8, 'rug', 1.5);
  // Keep the pedal clear of the route from the hob to the sink.
  B('WasteBin', 584, 587, 13, 14, 15, 26, 'cream', 1.5);
  B('WasteBinLid', 584, 587, 26.7, 15, 16, 1.9, 'black', 1);
  B('WasteBinPedal', 576, 587, 2.5, 6, 2.7, 1, 'chrome', 0.4);
  cookware(api, main, sink, shelf);
  appliances(api,sink,main);
  laundry(api);
  const outer=local(463,562,PI/2);
  const bench=new THREE.Shape([[-27,-3.6],[-12.3,-3.6],[-12.3,-14.6],[26.92,-14.6],[26.92,14.6],[-27,14.6]].map(([x,z])=>new THREE.Vector2(x/SCALE,z/SCALE)));
  bench.holes.push(roundedOutline(17.2,10.5,1,-15,4,THREE.Path));
  const surface=new THREE.ExtrudeGeometry(bench,{depth:1.65/SCALE,bevelEnabled:true,bevelSize:.06/SCALE,bevelThickness:.06/SCALE,bevelSegments:2});
  surface.rotateX(PI/2);
  outer.m('Laundry quartz',surface,'marble',0,0,43.7);
  kitchenSink(outer,-15,4,19.2,12.5);
}
