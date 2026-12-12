import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Bedroom 03. Positive u runs toward the north window, v out from the wall.
export function studyWall(api, kit) {
  const { THREE: T, P } = api;
  const { local, softCushion } = kit;
  const { PI, sin, cos } = Math;
  const f = local(264, 116.9, -PI/2);
  const paint = (name,color,roughness=.66) => new T.MeshStandardMaterial({name,color,roughness});
  const slate = paint('Blue slate lacquer',0x415461,.38);
  const mustard = paint('Mustard cloth',0xba8c3a);
  const strap = paint('Saddle straps',0x76452b,.54);
  const paper = paint('Warm rag paper',0xf3ecdb);
  const weave = api.mat('fabric').clone();
  weave.color.set(0x82969c);
  // Keep the woven material name so the exporter binds the existing fabric scan.
  const pin = (name,u,v,h,r,depth,mat) => f.r(name,u,v,h,u,v+depth,h,r,mat);
  const cord = (name,points,r,m) => {
    const path = new T.CatmullRomCurve3(points.map(([u,v,h])=>new T.Vector3(u/P,h/P,v/P)));
    f.m(name,new T.TubeGeometry(path,26,r/P,7,false),m);
  };

  // A continuous horizontal grain behind the two nightstands. The shallow
  // pads end just behind the pillows; only the right-hand bay holds books.
  f.b('HeadwallBacking',0,.09,30.6,116.4,1.93,56.3,'woodDark',.12);
  for (const h of [12.08,30.67,49.26]) {
    f.b('WalnutHeadwall',0,1.565,h,116.4,1.08,18.45,'wood',.13);
  }
  f.b('HeadwallBullnose',0,1.03,59.06,116.54,2.55,1.05,'woodTop',.27);
  f.b('RailInlay',-11.4,2.1,55.69,92.9,.085,.11,'brass',.034);
  for (const side of [-1,1]) {
    const center = 17.72*side;
    for (const du of [-11.1,11.1]) {
      const u = center + du;
      f.b('StitchedLeatherHanger',u,2.29,51.89,1.94,.31,6.7,strap,.142);
      for (const a of [-.73,.73]) f.r('StrapStitch',u+a,2.45,50.1,u+a,2.45,54.88,.027,'book');
      pin('MountingButton',u,2.42,54.12,.38,.24,'brass');
      pin('ButtonCentre',u,2.63,54.12,.1,.065,'woodDark');
    }
    const cushion = softCushion(f,'WovenBackrest',center,2.12,37.71,34.85,25.57,2.67,
      'fabric',1.04+side,0,PI/2);
    for (const piece of cushion) piece.material = weave;
  }

  // Cantilevered side bookcase. The desk and wardrobe sight lines are clear.
  const bay = 46.83, internal = 20.64, ledges = [41.18,49.8,65.94,81.84,99.64,117.46];
  const left = bay - internal/2, right = bay + internal/2;
  for (const h of [69.04,95.83,115.6]) {
    f.b('MountingCleat',bay,.61,h,internal-.4,3.12,3.51,'woodDark',.03);
  }
  f.b('BookcaseBack',bay,2.59,79.32,internal,.68,76.28,'woodPanel',.06);
  for (const u of [left-.52,right+.52]) {
    f.b('BookcaseGable',u,7.16,79.32,1.04,10.1,77.32,'wood',.093);
    for (const h of [60.75,62.28,63.81,68.12,69.65,78.4,85.28,96.2,103.08]) {
      for (const v of [4.42,10.7]) {
        const s = u < bay ? 1 : -1;
        f.r('ShelfPinBore',u+s*.50,v,h,u+s*.54,v,h,.103,'woodDark');
      }
    }
  }
  for (const h of ledges) {
    f.b('DadoShelf',bay,7.56,h,internal,9.18,1.04,'wood',.078);
    f.b('ShelfFacing',bay,12.12,h,internal,.27,1.08,'woodTop',.055);
  }
  f.b('ConcealedTaskLight',bay,7.23,40.56,16.16,1.16,.25,'brass',.082);
  f.b('OpalStrip',bay,7.23,40.38,15.78,.89,.14,'light',.067);
  f.b('CardDrawerRecess',bay,11.16,45.49,internal,.38,7.67,'recess');
  for (const u of [bay-5.13,bay+5.13]) {
    f.b('CardDrawer',u,11.72,45.49,10.07,.83,7.31,'woodTop',.101);
    f.b('BrassLabelHolder',u,12.235,46.26,5.39,.2,2.18,'brass',.081);
    f.b('IndexLabel',u,12.341,46.3,4.82,.052,1.6,paper);
    for (const s of [-1,1]) {
      pin('EscutcheonScrew',u+2.54*s,12.31,46.26,.092,.058,'ink');
      pin('FingerPullPost',u+1.49*s,12.13,44.12,.162,.71,'brass');
    }
    f.r('FingerPull',u-1.66,12.83,44.12,u+1.66,12.83,44.12,.17,'brass');
    for (const d of [-.22,.22]) f.b('CardInk',u-.45,12.377,46.3+d,d<0?2.16:3.1,.036,.115,'oxide');
  }

  // The bindings use individual boards and rounded spines, collected into
  // one geometry per material so the small foil marks stay cheap in the viewer.
  const batches = new Map(), block = new T.BoxGeometry(), curve = new T.CylinderGeometry(.5,.5,1,12);
  function volume(u,v,h,w,d,t,cover,angle=0,edition=0) {
    const gold = ['pine','woodDark','ink',slate].includes(cover) ? 'brass' : 'oxide';
    const base = h + Math.abs(sin(angle))*w/2;
    const part = (material,x,z,y,a,b,c,geo=block) => {
      const piece = geo.clone().scale(a/P,c/P,b/P).rotateZ(angle);
      piece.translate((u+x*cos(angle)-y*sin(angle))/P,
        (base+y*cos(angle)+x*sin(angle))/P,(v+z)/P);
      piece.clearGroups();
      if (!batches.has(material)) batches.set(material,[]);
      batches.get(material).push(piece);
    };
    part(paper,0,-d/2,t/2,w-.18,d-.31,t-.27);
    for (const s of [-1,1]) part(cover,s*(w/2-.043),-d/2,t/2,.086,d,t);
    part(cover,0,-.092,t/2,w,.43,t,curve);
    for (const y of [.89,t-.79]) part(gold,0,.112,y,w*.59,.032,.07);
    part(gold,0,.127,1.51,w*.26,.022,.31);
    for (let j=0; j<2+edition%3; j++) {
      part(gold,0,.119,t-2-j*.37,w*(j===1?.38:.53),.033,j?.107:.19);
    }
  }
  const covers = ['oat',slate,'taupe','pine','book',mustard,'cream','ink','sage'];
  function row(x,level,widths,seed) {
    for (const [j,w] of widths.entries()) {
      const i = j+seed;
      volume(x+w/2,11.54+.29*sin(i*21),ledges[level]+.52,w,
        7.16+.73*sin(4*i),11.28+1.39*cos(i*2.31),covers[i%covers.length],0,i);
      x+=w+.06;
    }
  }
  row(left+.12,1,[1.36,1.52,1.29,1.03,1.82,1.11,1.16,1.08],1);
  volume(50.06,11.32,50.32,1.35,7.17,11.24,slate,.16,3);
  volume(51.62,11.32,50.32,1.61,7.27,12.39,'book',.16,2);
  row(left+.12,2,[1.25,1.53,1.19,1.31],7);
  for (const [i,cover] of ['ink',mustard,'oat'].entries()) {
    volume(42.92+.27*sin(i),11.31+.25*cos(i),66.46+i*1.43,1.42,7.65,11.92-i*.45,cover,-PI/2,i);
  }
  row(left+.12,3,[1.21,1.61,1.26,1.36,1.81,1.64,1.27,1.02,1.13,1.23,1.18,1.74],4);
  row(left+.12,4,[1.48,1.21,1.67,1.18,1.57,1.32],3);
  for (const [material,geometries] of batches) f.m('HandboundEditions',mergeGeometries(geometries),material);
  // Linen document case with an exposed brass thumb hole.
  f.b('ManuscriptCase',51.9,7.53,106.68,8.98,8.4,13.04,'linen',.22);
  f.b('CaseLid',51.9,7.53,112.51,9.23,8.63,1.48,'taupe',.13);
  pin('CaseEyelet',51.9,11.72,104.24,.74,.13,'brass');
  pin('ThumbHole',51.9,11.84,104.24,.58,.06,'recess');

  // Linen pinboard with a page proof, an abstract colour study and a note.
  const board = -6.7;
  f.b('EditorialPinboard',board,.26,79.08,55.5,2.2,25.38,'wood',.17);
  f.b('PinboardLinen',board,1.45,79.08,54.42,.26,24.29,'linen',.1);
  function sheet(u,h,w,t,a,depth) {
    const patch = (name,x,y,z,width,height,material) =>
      f.b(name,u+x*cos(a)-y*sin(a),depth+z,h+x*sin(a)+y*cos(a),width,.048,height,material).rotateZ(a);
    patch('Paper',0,0,0,w,t,paper);
    pin('Pin',u-(t/2-.74)*sin(a),depth+.02,h+(t/2-.74)*cos(a),.27,.21,'brass');
    return patch;
  }
  const proof = sheet(-21.87,78.76,11.1,15.7,-.037,1.64);
  proof('ChapterHeader',-.86,4.94,.052,6.52,.62,'oxide');
  for (let j=0;j<14;j++) {
    const width = j%7===6?4.28:8.2+.15*sin(3*j);
    proof('ManuscriptLine',-4.18+width/2,3.35-j*.598-(j>6?.6:0),.052,width,.128,'gray');
  }
  const print = sheet(-3.54,79.27,15.25,17.28,.024,1.655);
  print('LetterpressBlue',2.42,.6,.052,5.91,11.91,slate);
  f.m('SunStudy',new T.CylinderGeometry(3.67/P,3.67/P,.072/P,48).rotateX(PI/2),
    mustard,-5.64,1.737,81.69);
  print('LetterpressLine',-.42,-3.21,.139,10.51,.23,'ink');
  print('LetterpressCaption',-3.57,-6.66,.052,5.14,.19,'gray');
  const note = sheet(9.65,77.37,7.04,5.98,-.088,1.741);
  for (let j=0;j<3;j++) note('Note',j===2?-1.05:0,.67-j*.69,.052,j===2?2.79:4.89,.114,'teal');

  // Single articulated wall light on the wardrobe side. Its asymmetrical
  // enamel shade has an open lip, a pale lining and a recessed diffuser.
  const anchor = [-46.7,3.27,45.93], elbow = [-48.39,11.35,57.45];
  const lens = [-33.1,21.5,47.29];
  const normal = new T.Vector3(-13,19.2,-14.5).normalize();
  const axis = new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),normal);
  const at = h => [lens[0]+normal.x*h,lens[1]+normal.z*h,lens[2]+normal.y*h];
  const joint = at(8.48);
  function collar(label,r,h,depth,material,r2=r) {
    const g = new T.CylinderGeometry(r2/P,r/P,depth/P,36).applyQuaternion(axis);
    f.m(label,g,material,...at(h));
  }
  function bell(label,profile,material) {
    const g = new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r/P,h/P)),44);
    f.m(label,g.applyQuaternion(axis),material,...lens);
  }
  bell('ReadingShade',[[4.34,0],[4.36,.31],[3.16,4.81],[2.99,5.24],[2.64,5.53],
    [1.52,6.06],[.97,6.19],[0,6.19]],slate);
  bell('ShadeLining',[[0,5.95],[1.19,5.95],[2.59,5.39],[2.96,5.07],[4.19,.28],[4.22,0]],'cream');
  const roll = new T.TorusGeometry(4.29/P,.088/P,8,44).rotateX(PI/2).applyQuaternion(axis);
  f.m('RolledBrassLip',roll,'brass',...lens);
  collar('OpalLens',4.04,.46,.17,'light');
  collar('LampSocket',1.32,6.72,1.19,'brass',1.1);
  collar('SwivelShaft',.59,7.72,1.05,'ink');
  pin('WallPlate',anchor[0],2.11,anchor[2],3.23,.73,slate);
  pin('PlateTrim',anchor[0],2.84,anchor[2],2.96,.11,'brass');
  pin('PlateFace',anchor[0],2.95,anchor[2],2.81,.35,slate);
  for (const s of [-1,1]) pin('PlateScrew',anchor[0],3.29,anchor[2]+s*2.04,.177,.08,'brass');
  f.r('LampToggle',anchor[0]-1.91,3.23,45.93,anchor[0]-2.18,4.1,45.67,.16,'brass');
  for (const s of [-1,1]) {
    const shift = ([u,v,h])=>[u+.52*s,v,h];
    f.r('JointBar',...shift(anchor),...shift(elbow),.185,'ink');
  }
  f.r('Extension',...elbow,...joint,.31,slate);
  for (const [u,v,h] of [anchor,elbow,joint]) {
    f.r('Hinge',u-1.01,v,h,u+1.01,v,h,.84,'brass');
    for (const s of [-1,1]) f.r('PivotScrew',u+s,v,h,u+1.14*s,v,h,.39,'ink');
  }
  cord('BraidedLampCord',[anchor,[-46.67,7.4,51.51],[-47.4,11.79,57.92],
    [-45.48,12.86,57.46],[-41.67,14.75,55.5],joint],.087,'oxide');
}
