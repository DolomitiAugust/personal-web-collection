import {tableware} from './objects.mjs';
import {softGoods} from './upholstery.mjs';
import {bouquet} from './botanical.mjs';
/** Dining, entrance console and three-seat tea corner, in traced plan pixels. */
export function dining(api) {
  const { THREE, box, ball, cyl, rod, group } = api;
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

  // The chairs face local -v. All joints are placed in this same local frame.
  // Bend the complete solid, including its rounded edges, around a circular arc.
  // Timber coordinates follow the grain along the arc instead of crossing it.
  const chairParts = new Map();
  function chairPart(key, make) {
    if (!chairParts.has(key)) chairParts.set(key, make());
    return chairParts.get(key);
  }
  function curvedWood(key, dims, radius, segments, bendPoint) {
    return chairPart(key, () => {
      const g = new THREE.BoxGeometry(2, 2, 2, ...segments);
      const {position: v, uv} = g.attributes;
      for (let i = 0; i < v.count; i++) {
        const p = [v.getX(i), v.getY(i), v.getZ(i)].map((t,k) => t * dims[k] / 2);
        const c = p.map((t,k) => Math.sign(t) * Math.min(Math.abs(t), dims[k] / 2 - radius));
        const n = p.map((t,k) => t - c[k]);
        const d = Math.hypot(...n);
        const [u,h,b] = c.map((t,k) => t + n[k] * radius / d);
        const [x,y,z] = bendPoint(u,h,b);
        v.setXYZ(i,x/api.P,y/api.P,z/api.P);
        uv.setXY(i,.31 + u/52,.37 + (h + b*.55)/53);
      }
      g.clearGroups();
      g.computeVertexNormals();
      return g;
    });
  }
  function timberChair(x, z, a, tea = false) {
    const f = local(x, z, a);
    const add = (s, g) => api.mesh(name(s),g,'wood',x,z,0,a);
    function spindle(s,p,q,r0,r1) {
      const d = new THREE.Vector3(q[0]-p[0],q[2]-p[2],q[1]-p[1]);
      const len = d.length();
      const g = chairPart([s,len,r0,r1].join('/'),() => {
        const shaft = new THREE.CylinderGeometry(r1/api.P,r0/api.P,len/api.P,18,1);
        const uv=shaft.attributes.uv;
        for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i)*len/50+.2,uv.getX(i)*.11+.7);
        shaft.clearGroups();
        return shaft;
      });
      const o = api.mesh(name(s),g,'wood',...f.p(...p.map((t,i)=>(t+q[i])/2)),a);
      o.quaternion.multiply(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));
    }
    const w = tea ? 23.9 : 21.95;
    const d = tea ? 23 : 21.5;
    const xFront = tea ? 11 : 8.65, xBack = tea ? 8.56 : 8.82;
    const zFront = tea ? -8.55 : -8.6, zBack = tea ? 9.05 : 8.98;
    for (const side of [-1,1]) {
      for(const rear of [false,true]) {
        const dx=rear?xBack:xFront, dz=rear?zBack:zFront;
        const u=side*(dx+(rear?1.42:1)),v=dz+(rear?2.28:-1.32);
        spindle('TaperedLeg',[u,v,.19],[side*dx,dz,19.92],.585,.972);
        f.c('DarkFeltFoot',u,v,.137,.53,.23,'ink');
      }
      spindle('SideStretcher',[side*xFront,zFront,18.44],[side*xBack,zBack,18.44],.70,.70);
      if(tea) {
        spindle('FrontArmSupport',[side*xFront,zFront,19.45],[side*11.92,-6.00,31.65],.95,.73);
        spindle('HoopJoint',[side*xBack,zBack,19.32],[side*8.44,10.03,36.50],.94,.77);
      } else {
        spindle('CrestSupport',[side*xBack,zBack,19.51],[side*8.62,9.55,35.65],.93,.79);
        // Two through dowels finished in contrasting end grain.
        f.r('CrestDowel',side*8.65,9.72,35.57,side*8.93,10.07,35.57,.24,'woodDark');
      }
    }
    for(const [dx,dz] of [[xFront,zFront],[xBack,zBack]]) {
      f.b('TenonedSeatRail',0,dz,18.88,dx*2,1.24,2.04,'wood',.31);
    }
    f.b('SeatPan',0,-.65,19.86,w,d,1.34,'wood',.65);
    soft(f,a,'Boxed upholstery',0,-1.6,21.8,w-(tea?3.95:1.2),d-3.05,2.94,
      tea?'olive':'oat',1.38,-.015,0,0,.38);
    if(!tea) {
      add('SculptedWalnutCrest',curvedWood('dining-crest',[27.05,7.55,1.11],.49,[54,13,5],(u,h,b)=>{
        const t=u/15.4;
        const r=15.4+b+h*.116;
        return [r*Math.sin(t),35.95+h*(1-.32*t*t)-.87*t*t,12.25+r*Math.cos(t)-15.4];
      }));
    } else {
      // A single horseshoe rises from arm height into the crest.
      add('SweptWalnutHoop',curvedWood('tea-hoop',[54.4,2.23,2.36],.96,[90,8,9],(u,h,b)=>{
        const t=u/13.18, slope=Math.cos(t), rise=(slope+.48)/1.48;
        const r=13.18+b;
        return [r*Math.sin(t),31.24+6.42*rise+h*(.93+.28*rise),r*slope-.3];
      }));
      add('WaistedBackSplat',curvedWood('tea-splat',[6.55,17.74,1.12],.50,[14,27,5],(u,h,b)=>{
        const t=h/8.87, x=u*(.67+.42*t*t+.18*t);
        return [x,28.65+h,10.98+1.42*t+.59*t*t+b-.031*x*x];
      }));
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

  function breakfast(x, z, a, green) {
    const f=local(x,z,a);
    // A flared, wheel-thrown bowl on a linen mat, simple matching handleless tea cup.
    f.b('LinenMat',0,0,38.085,16.7,13.4,.17,green?'sage':'linen',.08);
    const base=38.17;
    const [bx,bz]=f.p(-1.35,.45,base);
    wheel(name('BreakfastBowl'),bx,bz,base,'ceramic',[
      [0,.05],[1.86,.05],[1.86,0],[2.1,0],[2.18,.36],[2.82,.74],[3.37,1.35],
      [3.8,2.24],[4.13,3.28],[4.2,3.59],[4.13,3.7],[3.98,3.68],[3.6,2.41],
      [3.21,1.53],[2.75,1.08],[2,.73],[0,.6]
    ]);
    wheel(name('GlazeBand'),bx,bz,base,green?'pine':'woodDark',[[4.099,3.12],[4.14,3.26]]);
    f.c('ChopstickRest',5.15,-3.36,base+.29,1,.58,'ceramic');
    for(const s of [-1,1]) {
      f.r('BlackWalnutChopstick',5.15+.24*s,-5.38,base+.812,5.34+.38*s,5.32,base+.16,.137,'woodDark');
      f.r('ChopstickInlay',5.32+.36*s,4.16,base+.23,5.32+.36*s,4.46,base+.21,.149,'brass');
    }
    const [tx,tz]=f.p(green?-7.84:-8.42,-7.9,0);
    wheel(name('TeaBowl'),tx,tz,38,'cream',[
      [0,.04],[1.1,.04],[1.12,0],[1.33,0],[1.4,.26],[1.72,.74],[1.9,1.5],
      [2.02,3.08],[1.97,3.14],[1.86,3.09],[1.74,1.52],[1.53,.83],[1.26,.54],[0,.4]
    ]);
    cyl(name('Oolong'),tx,tz,40.46,1.82,.08,'broth');
  }

  function bookStack(x, z, h, a = 0, accent = 'pine') {
    const f = local(x, z, a);
    f.b('BookBottomCover', 0, 0, h + 0.45, 15, 10.0, 0.9, 'woodDark', 0.2);
    f.b('BookPages', 0.3, -0.1, h + 1.25, 14, 9.1, 0.8, 'cream', 0.15);
    f.b('BookTopCover', -0.7, 0.6, h + 2.15, 13.5, 9.0, 1.0, accent, 0.2);
  }

  function stemVase(x, z, base, scale = 1) {
    bouquet(api,x,z,base,scale);
  }

  function fruitBowl(x, z, base) {
    wheel(name('FruitDish'),x,z,base,'cream',[
      [0,.11],[3.01,.11],[3.05,0],[3.34,0],[3.43,.38],[4.9,1.13],[5.79,2.1],[6.28,3.02],
      [6.24,3.21],[6.04,3.2],[5.5,2.25],[4.78,1.51],[3.37,.82],[0,.62]
    ]);
    for(const [u,v,h,c] of [[-2.36,-1.68,3.54,'ochre'],[2.42,-1.23,3.52,'sage'],[-.26,2.67,3.54,'olive']]){
      ball(name('OrchardApple'),x+u,z+v,base+h,4.84,4.8,4.57,c);
      rod(name('FruitStem'),[x+u,z+v,base+h+1.91],[x+u+.24,z+v+.12,base+h+2.82],.092,'woodDark');
    }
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
      cyl(name('TeaCanister'), p[0], p[1], 48.8, 4.0, 9.6, 'pine');
      cyl(name('TeaCanisterWoodLid'), p[0], p[1], 53.9, 4.2, 0.9, 'wood');
    } else {
      const p = f.p(-w * 0.20, 0, 0);
      bookStack(p[0], p[1], 44.0, frontAngle, 'sage');
      const q = f.p(w * 0.23, 0, 0);
      cyl(name('StackedBowlFoot'), q[0], q[1], 44.7, 2.5, 1.2, 'ceramic');
      cyl(name('StackedBowlLower'), q[0], q[1], 46.0, 3.5, 2.5, 'ceramic', 5.0);
      cyl(name('StackedBowlUpper'), q[0], q[1], 48.1, 3.6, 2.0, 'cream', 5.0);
    }
  }

  group('Dining'); prefix = 'Dining';
  timberTable(544, 420, 37, 68, 37.3);
  const diningSeats = [
    [509.5, 402.2, PI / 2], [509.5, 437.8, PI / 2],
    [578.5, 402.2, -PI / 2], [578.5, 437.8, -PI / 2],
    [544, 372.5, PI], [544, 467.5, 0],
  ];
  diningSeats.forEach(([x, z, a]) => timberChair(x, z, a));
  breakfast(534.2,403.2,PI/2-.08,true);
  breakfast(553.8,435.8,-PI/2+.04,false);
  fruitBowl(548.3,405.7,38);
  stemVase(541.4,424.4,38,.78);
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
    bookStack(p[0], p[1], 6.4, 0, front < 0 ? 'sage' : 'ochre');
    for (let j = 0; j < 3; j++) s.b('SideboardUprightBook', -21 + j * 4.4, front * 8, 15, 3.0, 9, 16.4,
      ['sage', 'cream', 'woodDark'][j], 0.2);
    s.c('SideboardOpenBowl', 14.3, front * 8, 27, 4.0, 4.5, 'ceramic', 6.1);
  }
  wheel(name('LowSideboardDish'),573,321,46.25,'pine',[
    [0,.12],[3.25,.12],[3.27,0],[3.6,0],[3.65,.5],[5.2,1.06],[7,2.09],[7.31,2.46],
    [7.11,2.6],[5,1.37],[3.05,.78],[0,.62]
  ]);
  stemVase(500, 320, 46.25, 0.77);
  bookStack(535, 321, 46.25, -0.08, 'pine');

  group('TeaRoom'); prefix = 'TeaRoom';
  timberTable(780, 630.5, 35.5, 77.5, 36.6, true);
  timberChair(737, 608.0, PI / 2, true);
  timberChair(737, 644.0, PI / 2, true);
  timberChair(815.5, 630.5, -PI / 2, true);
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
    for(let j=0;j<5;j++)cyl(name('Biscuit indent'),u+.85*Math.cos(j*1.25),v+.85*Math.sin(j*1.25),h+.34,.105,.022,'wood');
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
  bookStack(eb[0], eb[1], 25.9, PI, 'sage');
  const tray = e.p(-35, 0.2, 0);
  cyl(name('EntryCatchallTray'), tray[0], tray[1], 51.65, 6.1, 0.7, 'ceramic');
  cyl(name('EntryKeyRing'), tray[0] + 1.1, tray[1], 52.25, 1.55, 0.4, 'brass');
  box(name('EntryHouseKey'), tray[0] - 1.2, tray[1] + 1, 52.25, 4.6, 1.1, 0.35, 'brass', 0.25, 0.3);
  const v = e.p(42, 0, 0);
  stemVase(v[0], v[1], 51.3, 0.84);
  const sculpture = e.p(-6, 0, 0);
  box(name('EntrySculptureBase'), sculpture[0], sculpture[1], 52.3, 10.5, 7, 2, 'woodDark', 0.5);
  rod(name('EntrySculptureStem'), [sculpture[0], sculpture[1], 53.3], [sculpture[0], sculpture[1], 63], 0.5, 'ink');
  const disc = cyl(name('EntrySculptureJadeDisc'), sculpture[0], sculpture[1], 65.7, 5.6, 1.4, 'pine');
  disc.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, -1));
}
