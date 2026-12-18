import {hardware} from '../../../src/bath-hardware.mjs';
import {sinkDetail} from './sinkdetail.mjs';
import {supper} from './supper.mjs';
import {kitchenLife} from './kitchenlife.mjs';
import {cookware} from './cookware.mjs';
import {fridge} from './fridge.mjs';
import {laundry} from './laundry.mjs';
import {appliances} from './appliances.mjs';
import {wetRooms} from './bath-plan.mjs';
export function service(api) {
  const { THREE, box, ball, cyl, rod, mat, group, mesh } = api;
  const PI = Math.PI, SCALE = api.P;
  let serial = 0;
  const id = (name) => `${name}_${++serial}`;
  const B = (name, x, z, h, w, d, t, material, radius = 0, a = 0) => box(id(name), x, z, h, w, d, t, material, radius, a);
  const E = (name, x, z, h, w, d, t, material, a = 0) => ball(id(name), x, z, h, w, d, t, material, a);
  const C = (name, x, z, h, r, t, material, top = r) => cyl(id(name), x, z, h, r, t, material, top);
  const R = (name, p, q, r, material) => rod(id(name), p, q, r, material);
  function local(x, z, angle = 0, datum = 0) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const P = (u, v, h) => [x + u * ca - v * sa, z + u * sa + v * ca, h + datum];
    return {
      p: P,
      m(name, geometry, material, u, v, h) { return mesh(id(name), geometry, material, ...P(u, v, h), angle); },
      b(name, u, v, h, w, d, t, material, radius = 0) { const p = P(u, v, h); return B(name, ...p, w, d, t, material, radius, angle); },
      e(name, u, v, h, w, d, t, material) { const p = P(u, v, h); return E(name, ...p, w, d, t, material, angle); },
      c(name, u, v, h, r, t, material, top = r) { return C(name, ...P(u, v, h), r, t, material, top); },
      r(name, u, v, h, u2, v2, h2, radius, material) { return R(name, P(u, v, h), P(u2, v2, h2), radius, material); }
    };
  }

  function bottle(l, u, v, h, color = 'pine', size = 1) {
    l.c('BottleBody', u, v, h + 2.4 * size, 1.5 * size, 4.8 * size, color);
    l.c('BottleNeck', u, v, h + 5.3 * size, 0.65 * size, 1.2 * size, 'black');
    l.b('BottlePump', u + 0.7 * size, v, h + 6.1 * size, 2.8 * size, 0.7 * size, 0.6 * size, 'black', 0.2);
  }

  function toilet(x, z, angle, wall, paperSide = -1) {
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
    const gap=Math.abs(wall-(angle===PI?z:x));
    l.b('Stone service return',2.5*paperSide,-(gap+15.22)/2,23,24.5,gap-15.22,46,'celadon',.12);
    l.b('Honed service cap',2.5*paperSide,-(gap+14.7)/2,46.45,25,gap-14.7,.95,'marble',.12);
    const side=13*paperSide;
    l.r('Paper holder foot',side,-15.3,28,side,-14.85,28,1.1,'brass');
    l.r('Paper holder',side,-14.95,28,side,3.2,28,.44,'oxide');
    l.r('Toilet roll',side,-2.65,28,side,2.65,28,2.2,'linen');
    l.b('Loose paper',side+2.04*paperSide,0,25.12,.18,5.2,5.8,'linen',.05);
  }

  function vanity(x,z,width,depth,angle=0,{compact=false}={}) {
    const l=local(x,z,angle), wall=-depth/2, front=depth/2;
    const w=width-.95;
    // A stone wash block hangs above a separate oak linen shelf. Services
    // stay behind the central return, keeping both ends clear for towels.
    l.b('Stone apron',0,front-.49,38.06,width,.97,8.24,'marble',.22);
    for(const sign of [-1,1])l.b('Stone gable',sign*(width/2-.48),-.41,38.06,.96,depth-.99,8.24,'marble',.17);
    l.b('Counter underside',0,-.4,34.18,w,depth-1.27,.69,'marble',.15);
    l.b('Hidden trap cover',0,wall+depth*.313,24.9,compact?7:12,depth*.61,18.09,'woodPanel',.16);
    l.b('Shadow shelf',0,wall+depth*.412,15.41,w-.3,depth*.83,1.94,'woodTop',.29);
    l.b('Night light',0,front-2.33,33.74,w-2,.44,.25,'light',.09);
    if(!compact){
      const u=width*.29;
      for(let i=0;i<3;i++){
        l.b('Stacked waffle towel',u,0,17.73+i*2.52,width*.23,11.22,2.56,i===1?'oat':'linen',.98);
        l.b('Woven border',u,5.51,17.77+i*2.52,width*.222,.23,.33,'taupe',.1);
      }
      for(const i of [-1,1])l.c('Stoneware vessel',-u+i*2.98,-1,19.52,2.42,6.24,'ceramic',2.31);
    }
    const bw=compact?width-5:24.6, bd=depth-6.6, center=1;
    l.m('Stone top with integrated opening',slab(width,depth,2.03,{u:0,v:center,w:bw,d:bd,r:1.65},.56),'marble',0,0,42.18);
    // The opening is real. Taper the bowl from the underside of the stone to the drain.
    const coords=[],uv=[],indices=[];
    for(const [inset,h] of [[0,40.45],[.36,39.89],[.88,36.87],[1.38,36.32],[2.28,36.11]]){
      const ring=roundedOutline(bw-inset,bd-inset,1.65).getSpacedPoints(64);
      const start=coords.length/3;
      for(let i=0;i<64;i++){
        const {x,y}=ring[i], a=start+i, b=start+(i+1)%64;
        coords.push(x,h/SCALE,y);uv.push(x,y);
        if(start)indices.push(a-64,a,b-64,b-64,a,b);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(indices);g.computeVertexNormals();
    l.m('Integrated stone bowl',g,'marble',0,center,0);
    l.m('Basin floor',slab(bw-2,bd-2,.27,null,1.65),'marble',0,center,36.07);
    l.c('Inset basin waste',0,center,36.18,1.19,.14,'oxide');
    l.c('Flush drain cover',0,center,36.29,1.04,.18,'steel');
    l.b('Honed stone upstand',0,wall+.35,50.13,width,.74,15.76,'marble',.08);
    l.r('Spout rosette',0,wall+.7,51,0,wall+1.12,51,1.55,'oxide');
    l.r('Wall mounted mixer',0,wall+1.08,51,0,.2,51,.57,'oxide');
    l.c('Downturned spout',0,0,50.55,.56,1.6,'oxide');
    l.c('Recessed aerator',0,0,49.73,.36,.09,'steel');
    l.r('Mixer knob',5.35,wall+.7,51,5.35,wall+2.3,51,1.21,'oxide');
    l.r('Mixer index',5.35,wall+2.36,51,5.35,wall+2.36,52,.075,'brass');
    hardware(api,l,'Recessed tap trim',({face,stem,ring})=>{
      face('brass',5.35,wall+.71,51,1.59,.31,1.45);
      face('steel',5.35,wall+1.86,51,1.23,.1);
      face('oxide',0,wall+1.09,51,.83,.73,.69);
      stem('brass',0,0,49.85,.589,.21);
      ring('ink',0,0,49.68,.29,.11,false);
      stem('ink',0,center,36.36,.79,.06);
      stem('steel',0,center,36.41,.72,.08,.65);
    });
    const deep=compact?4.64:6.48, offset=width>45?10:0;
    const faces=width>45?2:1, span=(width-.52-offset)/faces;
    l.b('Mirror cabinet back',0,wall+.36,84.42,width-.41,.77,51.85,'woodPanel',.12);
    for(const side of [-1,1]){
      l.b('Mirrored cabinet end',side*(width/2-.66),wall+deep/2,84.42,.85,deep,51.91,'woodPanel',.1);
      l.b('Storage cabinet liner',0,wall+deep/2,84.42+side*25.58,width-1.66,deep,.75,'woodDark',.1);
    }
    for(let i=0;i<faces;i++){
      const u=-offset/2+(i-(faces-1)/2)*span;
      l.b('Mirror door',u,wall+deep-.33,84.28,span-.16,.68,51.84,'oxide',.09);
      l.b('Mirror leaf',u,wall+deep+.13,84.28,span-.38,.28,51.47,'mirror',.1);
    }
    if(offset){
      const u=width/2-5.43;
      l.b('Open grooming cubby',u-4.71,wall+deep/2,84.45,.79,deep,50.77,'woodTop',.1);
      for(let i=0;i<2;i++){
        const h=76+i*16.74;
        l.b('Stone ledge',u,wall+deep/2,h,8.92,deep,.83,'marble',.11);
        l.c('Frosted jar',u+1,wall+deep*.58,h+2.42,1.68,4,'ceramic');
        l.c('Jar lid',u+1,wall+deep*.58,h+4.77,1.69,.68,'brass');
      }
      l.b('Vertical task strip',u-4.11,wall+deep-.6,84.45,.45,.49,50.11,'light',.09);
    }
    l.b('Mirror wash',0,wall+deep-.59,58.28,width-1,.72,.32,'light',.08);
  }

  function fixedGlass([x,z,u,v], endBrace) {
    const span=Math.hypot(u-x,v-z), angle=Math.atan2(v-z,u-x);
    const l=local(x,z,angle), mid=span/2;
    // Slip-in U channel and a ceiling stay. The entry has no bottom rail.
    l.b('Recessed glass shoe',mid,0,1.07,span,.64,.71,'oxide',.07);
    l.b('Fixed shower glass',mid,0,48.42,span,.49,94.2,'glass',.08);
    l.b('Top glazing cap',mid,0,95.62,span,.63,.42,'oxide',.055);
    for(const s of [1.2,span-1.2]){
      l.b('Satin bronze clamp',s,0,2.06,1.73,.86,1.7,'brass',.11);
      l.r('Recessed fastener',s,-.45,2.22,s,.45,2.22,.17,'oxide');
    }
    if(endBrace){
      l.c('Glass ceiling tie',span-2.3,0,116.1,.28,40.66,'oxide');
      l.c('Tie ferrule',span-2.3,0,96.1,.58,.72,'brass');
      l.c('Tie ceiling plate',span-2.3,0,136.13,1.1,.68,'oxide');
      hardware(api,l,'Screen tie bush',({stem,plate,screw})=>{
        plate('oxide',span-2.3,0,94.74,2.12,.78,1.97);
        screw('brass',span-2.3,.39,94.64,.31);
        stem('brass',span-2.3,0,135.11,.43,.86,.73);
      });
    }
  }

  function shower({floor,back,glass,low,drain}) {
    // Keep the tap, ceiling head and drain centres in the original positions.
    const [x,z,angle,left,right,depth]=back;
    const l=local(x,z,angle), mid=(left+right)/2, width=right-left;
    const base=.72, top=low?65.5:128.4, centre=(top+base)/2;
    // The sill starts at 1.35 m. Stop both the fluting and the light below it.
    l.b('Service cavity',mid,-depth/2+.07,centre,width,depth+.16,top-base,'celadon',.06);
    l.b('Mineral shower lining',mid,.58,centre,width,.92,top-base,'celadon',.09);
    for(let i=0;i<8;i++)l.b('Fluted wet wall',right-.66-i*1.16,1.3,centre,.92,.53,top-base-.2,'marble',.22);
    l.b('Shower light channel',mid,1.58,top-.29,width,1.22,.56,'brass',.04);
    l.b('Recessed shower wash',mid,1.82,top-.59,width-.69,.59,.11,'light',.04);
    l.b('Slab reveal',right-10.12,1.046,centre,.13,.04,top-base-.45,'oxide');
    const shape=new THREE.Shape(floor.map(([x,z])=>new THREE.Vector2((x-24)/SCALE,(z-23.5)/SCALE)));
    const tray=new THREE.ExtrudeGeometry(shape,{depth:(base-.15)/SCALE,bevelEnabled:false});
    tray.rotateX(PI/2);tray.clearGroups();
    mesh(id('Low stone shower tray'),tray,'ceramic',24,23.5,base);
    const [du,dv]=drain;
    l.b('Flush linear drain',du,dv,base,10,2.2,.11,'steel',.04);
    for(let i=-3;i<=3;i++)l.b('Drain slot',du+i*1.31,dv,base+.067,.16,1.42,.035,'ink');
    const rain=16.5;
    l.c('Ceiling drop',0,rain,119.8,.64,33.05,'oxide');
    l.c('Escutcheon',0,rain,136.1,1.93,.76,'oxide');
    l.b('Square rainfall head',0,rain,103.15,13.8,13.8,.87,'oxide',.24);
    l.b('Rainfall plate',0,rain,102.67,12.94,12.94,.11,'steel',.05);
    hardware(api,l,'Machined spray plate',({jet,stem,plate})=>{
      for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)jet('oxide',i*1.76,rain+j*1.76,102.615);
      stem('brass',0,rain,103.55,1.48,.54,.9);
      stem('oxide',0,rain,104.06,.88,.88,.68);
      for(const s of [-1,1])plate('brass',du+s*4.58,dv,.793,.21,.72,.048);
    });
    for(const u of [-3.66,3.66]){
      l.r('Mixer rosette',u,.99,46,u,1.72,46,1.42,'brass');
      l.r('Mixer feed',u,1.68,46,u,3.11,46,.76,'oxide');
    }
    l.b('Shower mixer',0,4.1,46,12,2.2,3.4,'oxide',.6);
    l.b('Mixer handle',4,5.6,46,2.3,2.6,2,'chrome',.5);
    l.b('Temperature index',4,6.93,46.49,.14,.09,.65,'oxide');
    // Leave the shared-bath window handles and the suite return free.
    const arm=Math.min(right-2.54,10), h=low?61.9:70;
    const hose=new THREE.CatmullRomCurve3([[4,4.6,45],[4.7,6.2,34],[7,7.3,27],[arm+1,6.2,34],[arm,4.6,h-11]]
      .map(([u,v,y])=>new THREE.Vector3(u/SCALE,y/SCALE,v/SCALE)));
    l.m('Flexible braided hose',new THREE.TubeGeometry(hose,48,.0032,8,false),'chrome',0,0,0);
    l.c('Hose mixer union',4,4.6,44.3,.62,1.3,'chrome');
    l.c('Handset union',arm,4.6,h-11,.62,1.3,'chrome');
    l.r('Handset wall socket',arm,1,h-7,arm,4.6,h-7,.65,'brass');
    l.c('Hand shower handle',arm,4.6,h-5.89,.48,10.28,'oxide');
    l.e('Hand shower head',arm,4.6,h,4.2,1.7,5.3,'oxide');
    l.r('Hand shower face',arm,5.3,h,arm,5.52,h,1.84,'steel');
    hardware(api,l,'Handset and diverter',({face,stem,hand,plate})=>{
      hand('steel',arm,5.52,h,1.65);
      stem('oxide',arm,4.6,h-7.62,.81,1.24);
      face('oxide',arm,1,h-7,1.29,.72,.99);
      face('brass',-3.8,5.16,46,1.29,.28,1.13);
      face('oxide',-3.8,5.4,46,1.07,1.12,.93);
      plate('brass',-3.8,6.53,46.44,.13,.08,.61);
      for(const u of [-1,1])stem('steel',0,rain,105.18+u*.2,.71,.12);
    });
    const shelf=left+7.2, y=low?55.7:60;
    l.b('Shower shelf',shelf,4,y,13,6,1.1,'oxide',.22);
    l.b('Retaining lip',shelf,6.87,y+.8,13,.31,.73,'brass',.07);
    for(const sign of [-1,1]){
      l.b('Shelf bracket',shelf+sign*4,1.97,y-1.51,.58,2.14,2.39,'oxide',.1);
      bottle(l,shelf+sign*2.6,4.1,y+.55,sign<0?'pine':'cream',.76);
      l.b('Bottle label',shelf+sign*2.6,5.23,y+2.51,1.5,.06,1.95,'linen');
    }
    glass.forEach((panel,i)=>fixedGlass(panel,i===glass.length-1));
  }

  for(const room of wetRooms){
    group(room.name);
    toilet(...room.wc);
    shower(room);
    const [x,z,w,d]=room.mat;
    B('BathMat',x,z,.65,w,d,.9,'rug',1);
  }
  group('Bath05');
  vanity(991, 338.6, 64, 22, 0);

  group('ExternalBasins');
  vanity(73, 221.52, 69, 23, 0);
  vanity(534.08, 174, 25, 18, PI / 2, { compact: true });
  vanity(601.35, 197, 23, 17, PI / 2, { compact: true });
  vanity(972.2, 310.71, 39.6, 22, PI);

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
  function cabinet(x, z, width, depth, angle = 0, sinkHole = null) {
    const l = local(x, z, angle);
    l.b('KitchenCarcassLeft', -width / 2 + 0.7, 0, 23, 1.1, depth - 1.4, 35, 'wood', 0.12);
    l.b('KitchenCarcassRight', width / 2 - 0.7, 0, 23, 1.1, depth - 1.4, 35, 'wood', 0.12);
    l.b('KitchenCarcassBack', 0, -depth / 2 + 0.5, 23, width - 1.5, 0.9, 35, 'wood', 0.1);
    l.b('KitchenCarcassBottom', 0, 0, 6, width - 1.5, depth - 1.4, 1, 'wood', 0.1);
    l.b('CounterShadowReveal', 0, depth / 2 + 0.2, 40.7, width - 1.3, 0.7, 0.6, 'ink', 0.08);
    l.b('KitchenToeKick', 0, 0, 3.1, width - 5, depth - 5, 5.5, 'ink');
    // Broad paired pan drawers replace the old under-hob oven.
    l.b('Continuous shadow',0,depth/2-.26,23.9,width-.4,.97,36.12,'oxide',.08);
    for(const sign of [-1,1])for(const [height,t] of [[14.13,16.27],[28.26,10.18],[37.64,6.97]]){
      const u=sign*width*.25;
      l.b('Pan drawer',u,depth/2+.73,height,width/2-.27,1.05,t,'woodPanel',.15);
      // Folded J-section. The return bridges the drawer to the shadow line.
      const lip=height+t/2,span=width/2-.36;
      l.b('Anodised channel back',u,depth/2+.34,lip+.27,span,.19,.63,'oxide');
      l.b('Finger channel bed',u,depth/2+.81,lip+.065,span,1.02,.14,'aluminium',.04);
      l.b('Rolled metal lip',u,depth/2+1.32,lip-.08,span,.18,.42,'brass',.07);
      for(const end of [-1,1])l.b('Channel end',u+end*(span-.12)/2,depth/2+.77,lip+.26,.12,.97,.51,'oxide');
    }
    for (const u of [-width / 2 + 4, width / 2 - 4]) {
      l.c('CabinetFrontFoot', u, depth / 2 - 4, 3, 1, 6, 'black');
      l.c('CabinetBackFoot', u, -depth / 2 + 4, 3, 1, 6, 'black');
    }
    l.m('QuartzCountertopWithCutout', slab(width + 1.2, depth + 1.8, 1.65, sinkHole), basalt, 0, 0, 43.7);
    l.b('KitchenBacksplash', 0, -depth / 2 + 0.2, 67.7, width + 1.2, 0.7, 47.86, 'marble', 0.1);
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

  const basalt=mat('slate').clone();
  basalt.name='Honed charcoal basalt';basalt.color.set('#393a37');basalt.roughness=.55;basalt.metalness=.04;
  group('Kitchen');
  // The lower facade descends toward the right in the CAD plan.
  const diagonal = Math.atan2(38, 70);
  const main = cabinet(504, 560, 67, 26, -PI / 2);
  cooktop(main, -1, 0, 28, 22);
  // Reuse the actual oven racks, glazing and controls, lifted to waist height.
  const oven=local(588,578,PI/2,31.1);
  oven.b('OvenControls',-1,14.4,36.53,29,1.62,7.39,'aluminium',.19);
  oven.b('OvenVentPanel',-1,14.38,8.13,29,1.76,3.21,'aluminium',.14);
  for(const u of [-15.04,13.04])oven.b('OvenSide',u,14.36,21.13,.93,1.7,22.98,'aluminium',.11);
  oven.r('OvenPull', -11.5, 17.4, 33, 9.5, 17.4, 33, 0.75, 'black');
  for(const u of [-10,8]) { const knob=new THREE.CylinderGeometry(1.05/SCALE,1.05/SCALE,1.25/SCALE,32);knob.rotateX(PI/2);oven.m('OvenRotaryControl',knob,'steel',u,15.3,36.6);oven.b('OvenKnobIndicator',u,15.95,37.15,.13,.05,.55,'black'); }
  oven.b('OvenDigitalDisplay',-1,15.5,36.5,8,.2,3.2,'ink',.2);
  oven.b('OvenDoorGasket',-1,16,10,23,.18,.24,'gray');
  oven.b('OvenDoorGasket',-1,16,30,23,.18,.24,'gray');
  // Freestanding dark chimney with a thin pair of wing shelves.
  main.b('ExtractorHood',-1,-.45,90.13,36,22.7,2.8,'oxide',.37);
  main.b('HoodLight',-1,5,88.5,24,2,.5,'light',.2);
  for(const u of [-8.72,6.72]){
    main.b('Extractor baffle',u,-3,88.66,14,11.2,.18,'steel',.07);
    for(let i=0;i<9;i++)main.b('Intake slot',u,-7.4+i*1.1,88.55,12.5,.36,.06,'ink',.03);
  }
  main.c('Extractor drum',-1,-.5,96.28,10.49,9.5,'oxide',7.3);
  main.c('Steel flue',-1,-.5,115.98,7.29,30.1,'oxide');
  main.c('Collar',-1,-.5,101.19,7.47,.33,'brass');
  main.c('Ceiling flange',-1,-.5,132.96,8.26,4.46,'oxide');
  for(const [u,w] of [[-26.26,14.45],[25.27,16.43]]){
    main.b('End wing',u,-5.95,89.35,w,12.95,1.22,'woodDark',.17);
    main.b('Task strip',u,-.84,88.59,w-.8,.61,.32,'light',.1);
  }
  for(const h of [90.87,123.2])main.b('Spanning bronze reveal',0,-12.54,h,67,.62,.48,'brass',.08);
  main.b('Mineral upper',0,-12.9,107.32,67,.66,32.38,'celadon',.12);
  main.b('WorktopOutletPlate',22,-11.95,51.5,8,.45,5.3,'white',.3);
  for(const u of [20,24])for(const du of [-.55,.55])main.b('OutletSocket',u+du,-11.65,51.8,.23,.12,1.1,'ink',.04);
  supper(api,main);

  const sink = local(551,626,diagonal+PI);
  sink.m('Full length quartz',slab(89.2,28.8,1.65,{u:4,v:0,w:29,d:16,r:1.4}),basalt,0,0,43.7);
  sink.b('Honed upstand',0,-13.32,48,89.2,.72,8.5,basalt,.14);
  sink.b('Toe kick',14.9,0,3,57,23,6,'ink');
  // Leave the actual sink cavity clear above the bottom drawer.
  sink.b('Drawer base',14.9,-.65,20.14,58.1,25.25,28.5,'woodDark',.23);
  for(const u of [-13.64,22.48,43.43])sink.b('Cabinet return',u,-.65,38.13,.86,25.25,7.6,'woodPanel',.11);
  sink.b('Continuous grip',14.9,12.1,40.56,58.1,.71,2.81,'oxide',.08);
  for(let j=0;j<3;j++){
    const x=-4.45+19.33*j;
    sink.b('Oak slab door',x,13.15,22.59,19.09,1.76,33.38,'woodPanel',.14);
    sink.b('Grooved bevel',x,12.85,39.46,19.09,.98,.38,'woodDark',.1);
  }
  kitchenSink(sink, 4, 0, 31, 18);
  sinkDetail(api,sink);
  B('KitchenCornerCarcass',503,599,23,24,13,35,'wood',.15);
  B('KitchenCornerQuartz',503,599,42.88,25,14,1.65,basalt,.15);
  B('KitchenCornerToeKick',503,599,3,20,10,5.5,'ink',.1);

  fridge(api);
  const column=local(588,577,PI/2);
  // Side cheeks frame the raised oven, a warming drawer and a compact combi oven.
  column.b('Recessed toe',0,-1,2.33,37,26,4.66,'ink',.22);
  for(const side of [-1,1]){
    column.b('Full height tower cheek',side*17.45,-.57,67.78,5.34,31.32,126.14,'woodPanel',.13);
    column.b('Metal return',side*14.76,14.8,67.78,.37,1.24,126.14,'brass',.06);
  }
  column.b('Rear panel',0,-15.72,67.78,29.78,1.15,126.14,'woodDark',.14);
  for(const [h,t] of [[19.94,30.51],[102.91,55.9]]){
    column.b('Tower backing',0,-.22,h,29.18,29.4,t,'woodDark',.12);
  }
  for(const [h,t] of [[12.31,14.87],[28.26,15.48],[111.83,37.88]]){
    column.b('Appliance tower front',0,15.01,h,29.15,1.18,t,'woodPanel',.14);
  }
  column.b('Warming tray',0,15.27,36.74,29.03,.88,1.22,'black',.09);
  column.b('Combi shell',0,14.33,82.12,29.03,2.83,20.93,'oxide',.19);
  column.b('Smoke glass',0,15.87,80.33,26.41,.29,13.82,'smoke',.12);
  column.b('Handle',0,16.73,86.68,24.55,1.77,.84,'steel',.18);
  column.b('Control strip',0,15.89,90.13,28.73,.33,4.1,'black',.13);
  for(let i=0;i<5;i++)column.b('Mode key',i*3.06-6.12,16.12,90.29,1.11,.16,.18,i===2?'light':'gray',.05);
  const fridgeCap=local(606,533,PI/2);
  fridgeCap.b('Refrigerator bridge',0,-1,115.33,39.52,29.9,30.94,'woodDark',.21);
  for(const s of [-1,1])fridgeCap.b('Bridge door',s*9.84,14.47,115.25,19.39,1.06,30.63,'woodPanel',.12);
  for(let j=0;j<3;j++)fridgeCap.b('Vent louvre',0,13.4,98.02+j*.71,38,1.02,.34,'oxide',.11);
  kitchenLife(api,main);
  cookware(api,main,sink);
  appliances(api,sink,oven);
  laundry(api);
  const outer=local(463,562,PI/2);
  const bench=new THREE.Shape([[-27,-3.6],[-12.3,-3.6],[-12.3,-14.6],[26.92,-14.6],[26.92,14.6],[-27,14.6]].map(([x,z])=>new THREE.Vector2(x/SCALE,z/SCALE)));
  bench.holes.push(roundedOutline(17.2,10.5,1,-15,4,THREE.Path));
  const surface=new THREE.ExtrudeGeometry(bench,{depth:1.65/SCALE,bevelEnabled:true,bevelSize:.06/SCALE,bevelThickness:.06/SCALE,bevelSegments:2});
  surface.rotateX(PI/2);
  outer.m('Laundry quartz',surface,basalt,0,0,43.7);
  kitchenSink(outer,-15,4,19.2,12.5);
}
