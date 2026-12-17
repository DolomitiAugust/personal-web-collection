import {tableware} from './objects.mjs';
import {softGoods} from './upholstery.mjs';

// Tea runs parallel to the long glazed elevation. The seat back stays below
// the window sill; the long curtain folds pass behind the storage plinth.
export function teaRoom(api){
  const {THREE:T,group,P,mesh,box,cyl,rod,ball}=api;
  const {soft}=softGoods(api);
  const {wheel}=tableware(api);
  group('TeaRoom');
  const cx=747, cz=607;
  const bench={p:(u,v,h)=>[cx+u,645.5+v,h]};
  box('Window kick',cx,645.5,1.48,164,30.42,2.96,'ink',.26);
  // Keep both full-depth drawers outside the stone slab. Below the table,
  // two pairs of bypass panels open laterally without running into its feet.
  box('Window seat base',cx,645.5,3.41,170,34.25,.9,'woodDark',.12);
  box('Storage back',cx,662.18,9.8,170,.88,11.88,'woodDark',.09);
  for(const u of [-84.55,-53.35,0,53.35,84.55])
    box('Seat division',cx+u,646.15,9.8,.9,31.18,11.88,'woodPanel',.09);
  for(const h of [4.05,15.55])for(const z of [628.1,629.28])
    box('Recessed bypass track',cx,z,h,105.8,1.03,.38,'oxide',.05);
  function panel(label,x,z,w){
    box(label,x,z,8.78,w,.83,9.02,'woodPanel',.115);
    box('Finger channel',x,z+.29,14.01,w-.1,.22,1.46,'ink',.05);
    box('Oak finger lip',x,z,15.02,w,.83,.63,'woodTop',.11);
  }
  for(const s of [-1,1]){
    panel('Sliding door outer',cx+13.91*s,628.10,26.68);
    panel('Sliding door inner',cx+39.44*s,629.28,26.68);
    const x=cx+69*s;
    panel('Storage drawer',x,628.10,30.7);
    box('Drawer floor',x,641,4.64,29.14,24.94,.65,'woodLight',.07);
    for(const edge of [-1,1])
      box('Drawer side',x+edge*14.26,641,8.64,.62,24.94,7.35,'woodLight',.08);
    box('Drawer back',x,653.16,8.64,27.9,.62,7.35,'woodLight',.08);
  }
  box('Bench cap',cx,645.5,16.18,170.14,35,.89,'woodTop',.27);
  box('Back rail',cx,661.81,25.84,169,2.38,21.82,'woodPanel',.59);
  for(const j of [-1,0,1]){
    soft(bench,0,'Window seat',j*50.92,-2.23,19.29,50.4,29.5,5.63,'sofa',2.35,0,0,0,.46);
    soft(bench,0,'Low bolster',j*50.92,11.11,29.15,50.23,7.36,17.01,'taupe',3.23,.171,0,0,.69);
  }
  soft(bench,0,'Loose linen pillow',-57,2.16,30.56,20.67,7.38,17.55,'linen',2.9,.33,-.075,.34,1.28);
  soft(bench,0,'Tobacco cushion',60,2.38,30.46,17.95,7.04,17.4,'cushion',2.87,.21,.11,-.23,1.2);
  // A softly bevelled superellipse creates a comfortable narrow table
  // with parallel straight sides and no hard corners at the entry points.
  const stone=new T.LatheGeometry([[0,33.63],[.86,33.63],[.973,34.03],[.995,34.54],[1,35.39],
    [.998,35.97],[.991,36.36],[.976,36.55],[.9,36.55],[0,36.55]]
    .map(([r,y])=>new T.Vector2(r,y/P)),128);
  const {position,uv}=stone.attributes;
  for(let i=0;i<position.count;i++){
    const u=position.getX(i),v=position.getZ(i);
    const f=Math.hypot(u,v)/(Math.pow(u**4+v**4,.25)||1);
    const x=52*u*f,z=18*v*f;
    position.setXYZ(i,x/P,position.getY(i),z/P);
    uv.setXY(i,x/49,.5+z/49);
  }
  stone.computeVertexNormals();
  mesh('Honed oval tea table',stone,'marble',cx,cz,0);
  // A pair of flattened, tapered oval fins between the three bench places.
  // Their feet spread only at floor level, keeping seated shin space clear.
  const fin=new T.LatheGeometry([[0,.69],[4.54,.69],[4.68,1.09],[4.63,1.4],[3.6,6.8],
    [3.29,15],[3.29,21],[3.58,27.8],[4.73,31.43],[4.74,31.7],[0,31.7]]
    .map(([r,y])=>new T.Vector2(r/P,y/P)),40);
  fin.scale(1,1,.71);
  for(const s of [-1,1]){
    const x=cx+14.5*s;
    box('Shadow foot',x,cz,.16,13.6,21.5,.32,'ink',.12);
    box('Flush bearing plate',x,cz,.51,14,22,.38,'oxide',.16);
    mesh('Elliptical oak fin',fin,'woodPanel',x,cz,0);
    box('Steel bearing',x,cz,32.06,11.3,8.3,.74,'oxide',.23);
  }
  box('Recessed steel spine',cx,cz,33.03,77.5,6.46,1.22,'oxide',.28);
  const stoolZ=581;
  for(const x of [cx-24,cx+24]){
    cyl('Inset stool foot',x,stoolZ,1.06,8.61,2.12,'ink');
    cyl('Drum stool',x,stoolZ,10.11,10.72,16.19,'fabric',10.96);
    cyl('Stool piping',x,stoolZ,18.29,10.97,.32,'brass');
    wheel('Low padded seat',x,stoolZ,18.46,'cushion',
      [[0,0],[10.6,0],[11,.41],[11.01,1.29],[10.64,2.3],[9.89,3.04],[6.92,3.47],[0,3.58]]);
  }
  // The black draining tray carries a lidded stoneware pot and a tasting cup.
  box('Inset tea tray',cx,cz,37.12,28.88,19.24,1.16,'ink',.49);
  for(let i=-7;i<=7;i++)
    box('Drain slat',cx+i*1.87,cz,37.81,1.48,18.39,.29,'woodTop',.115);
  wheel('Tea pot',cx-2,cz,37.95,'oxide',[
    [0,0],[3,0],[3.54,.16],[4.43,1.31],[4.66,2.76],[4.44,3.89],[3.44,5.01],
    [2.76,5.47],[2.81,5.79],[2.66,5.95],[2.49,5.78],[2.36,4.63],[0,4.63]]);
  wheel('Fitted lid',cx-2,cz,43.79,'oxide',[[0,0],[2.77,0],[2.74,.21],[2.13,.5],[1.1,.74],[0,.79]]);
  cyl('Teapot finial',cx-2,cz,45.11,.64,1.21,'brass',.91);
  function tube(name,points,r,m){
    const path=new T.CatmullRomCurve3(points.map(([u,v,h])=>new T.Vector3(u/P,h/P,v/P)));
    mesh(name,new T.TubeGeometry(path,32,r/P,8),m,cx-2,cz,37.95);
  }
  tube('Loop handle',[[-3.3,0,4.81],[-6.53,0,5.26],[-7.78,0,3.11],[-6.51,0,1.02],[-3.33,0,1.14]],.54,'woodDark');
  tube('Pouring spout',[[3.98,0,2.21],[5.89,0,3.01],[7.11,0,5.3],[8.11,0,5.97]],.77,'oxide');
  for(const [u,v,h] of [[10,4,37.96],[-26,-6,36.56],[-29,6,36.56],[29,6,36.56],[24,-6,36.56]]){
    wheel('Celadon tea cup',cx+u,cz+v,h,'celadon',[[0,0],[1.12,0],[1.27,.32],[1.91,1.21],[2.09,2.11],
      [2.11,2.58],[2.02,2.61],[1.89,2.29],[1.69,1.12],[1.18,.56],[0,.51]]);
    cyl('Oolong',cx+u,cz+v,h+1.94,1.87,.07,'caramel');
  }
  // A single linear pendant with miniature counterweights at the ends.
  group('HighLights');
  for(const side of [-1,1]){
    const x=cx+24.7*side;
    cyl('Ceiling fixing',x,cz,135.05,1.49,2.3,'ink');
    rod('Braided pendant cable',[x,cz,92],[x,cz,135.1],.093,'ink');
    cyl('Adjustable pendant clutch',x,cz,92.81,.57,1.49,'brass');
    ball('Pendant end weight',cx+36.6*side,cz,91.17,2.13,2.13,2.13,'brass');
  }
  box('Linear pendant',cx,cz,91.1,73.4,2.16,1.89,'ink',.87);
  box('Continuous diffuser',cx,cz,90.03,71.4,1.68,.66,'light',.31);
}
