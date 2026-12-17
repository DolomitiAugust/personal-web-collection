import {teaRoom} from './tearoom.mjs';
import {arrival} from './entry.mjs';
import {pantryLife} from './pantrylife.mjs';
import {tableware} from './objects.mjs';
import {softGoods} from './upholstery.mjs';
import {bouquet} from './botanical.mjs';
/** Dining, entrance console and three-seat tea corner, in traced plan pixels. */
export function dining(api) {
  const { THREE, box, ball, cyl, rod, group } = api;
  const PI = Math.PI;
  const {soft}=softGoods(api),{cup,wheel}=tableware(api);
  let prefix = '';
  let serial = 0;
  const name = (s) => `${prefix}_${s}_${++serial}`;
  const point = (x, z, a, u, v, h) => [x + u * Math.cos(a) - v * Math.sin(a), z + u * Math.sin(a) + v * Math.cos(a), h];
  function local(x, z, a = 0) {
    return {
      p: (u, v, h) => point(x, z, a, u, v, h),
      m(s, geometry, material, u, v, h) {
        return api.mesh(name(s),geometry,material,...point(x,z,a,u,v,h),a);
      },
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
  function upholsteredChair(x, z, a) {
    const f = local(x,z,a), cloth = 'linen';
    // Splayed, powder-coated frame with capped glides. Seat crest is about 460 mm.
    for (const side of [-1,1]) {
      for (const front of [-1,1]) {
        const u=side*9.36, v=front*8.9-.75;
        f.c('Nylon glide',u,v,.215,.48,.43,'oxide');
        f.r('Taper frame',u,v,.32,side*8.36,front*7.7-.82,19,.53,'oxide');
        f.r('Bronze ferrule',u,v,.39,u-side*.042,v-front*.052,1.14,.55,'brass');
      }
      f.r('Seat rail',side*8.36,-8.5,18.8,side*8.36,7,18.8,.6,'oxide');
      f.r('Backrest stay',side*8.36,6.88,18.7,side*8.65,7.25,26.5,.48,'oxide');
    }
    f.b('Seat shell',0,-.88,19.42,20.64,19.5,1.15,'woodDark',.55);
    soft(f,a,'Tailored seat',0,-1.06,21.15,22.2,20.7,3.34,cloth,1.59,-.024,0,0,.44);
    // Both welt and backrest use a common bent section. The ends drop toward the seat.
    const arc=(u,h,b)=>{
      const t=u/13, r=13+b;
      return [r*Math.sin(t),30.7+h-1.7*(1-Math.cos(t)), -2.72+.14*h+r*Math.cos(t)];
    };
    const shell=curvedWood('Wrap back',[30,14,3.04],1.3,[36,12,6],arc);
    api.mesh(name('Tailored wrap back'),shell,cloth,x,z,0,a);
    const piping=chairPart('Top welt',()=>{
      const path=Array.from({length:33},(_,i)=>{
        const [x,y,z]=arc((i-16)*.87,6.97,.3);
        return new THREE.Vector3(x/api.P,y/api.P,z/api.P);
      });
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),40,.09/api.P,6,false);
    });
    api.mesh(name('Sewn welt'),piping,'oat',x,z,0,a);
  }

  const tableX=535.5, tableZ=417;
  // The western bench follows the convex side of the oval. The stiles return
  // toward the tabletop at either end, while the middle seat is set back.
  function banquette(){
    const f=local(483.1,417,-PI/2);
    f.b('Continuous oak wainscot',0,1.12,39,129,2.18,78,'woodPanel',.15);
    f.b('Brushed cap',0,1.66,78.3,129,3.26,.6,'brass',.12);
    f.b('Cove diffuser',0,2.71,78.78,127,.92,.36,'light',.07);
    for(const s of [-1,1]){
      f.b('Stone side pier',s*58,2.47,65.6,12.45,5.07,131.2,'marble',.38);
      f.b('Inset vertical glow',s*51.29,2.32,65.6,.48,1.41,129.4,'light',.1);
    }
    for(let j=-38;j<=38;j++)f.b('Ribbed oak batten',j*1.32,2.42,60.87,.89,.91,33.79,'woodTop',.19);
    f.b('Banquette recessed kick',0,14.3,3.35,94,20.5,6.7,'ink',.33);
    f.b('Banquette storage carcass',0,15.7,12.32,98.6,25.8,11.34,'woodPanel',.5);
    for(const i of [-1,0,1]){
      const shift=i*i*1.52;
      f.b('Lift up seat frame',i*32.6,16.68+shift,18.23,32.36,26.1,.9,'woodDark',.36);
      soft(f,-PI/2,'Loose boxed bench cushion',i*32.6,18.51+shift,20.56,32.47,23.88,4.09,'oat',1.86,.006,0,0,.54);
      const g=curvedWood('Upholstered booth '+i,[32.43,22.32,4.74],2.23,[28,14,8],(u,h,b)=>{
        const q=i*32.6+u, rise=Math.pow(q/46,4);
        return [q,33.25+h,5.90+b+rise*5.6-.118*h];
      });
      api.mesh(name('Curving upholstered booth'),g,'taupe',483.1,417,0,-PI/2);
      f.b('Storage front',i*32.6,28.93,12.22,32.3,1.19,11.12,'woodPanel',.22);
    }
    // Recessed cheeks below the cushions leave the full length open for side entry.
    for(const s of [-1,1])
      f.b('Bench end return',s*49.86,16.33,12.61,1.11,26.48,11.93,'woodTop',.36);
  }

  // Lathed profiles scaled along z give both the tabletop and trumpet base
  // a truly elliptical plan, independent of the roundover on the slab edge.
  function ovalTable(){
    const {P}=api;
    function turn(label,m,ratio,profile){
      const g=new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r/P,h/P)),96);
      g.scale(1,1,ratio);
      if(m==='marble'){
        const {uv,position:v}=g.attributes;
        for(let i=0;i<v.count;i++)uv.setXY(i,v.getX(i),v.getZ(i));
      }
      api.mesh(name(label),g,m,tableX,tableZ,0);
    }
    turn('Turned bronze trumpet','oxide',1.67,[[0,0],[14.5,0],[14.8,.36],[14.8,.65],[14.47,1.12],[12.8,1.41],[11.3,2],[10,3],[8.8,4.7],[7.8,7],[6.3,13],[5.88,17],[5.76,21.5],[5.91,25],[6.55,28.6],[7.84,31.3],[9.55,33.18],[11.54,34.3],[14.55,35.25],[14.55,35.7],[0,35.7]]);
    turn('Bronze rim','brass',1.67,[[14.65,.25],[14.9,.32],[14.9,.64],[14.65,.76]]);
    turn('Table support','woodDark',1.95,[[0,35.6],[19.3,35.6],[21.5,36.45],[21.5,36.8],[0,36.8]]);
    turn('Oval travertine','marble',1.92,[[0,36.69],[23.78,36.69],[25.22,37.32],[25.46,37.5],[25.46,37.8],[25.31,37.99],[25.02,38],[0,38]]);
  }

  function coffeeBar(){
    // A 476 mm counter retains the back line at z=306.4; the passage to the
    // oval's nearest tip is now 790 mm, with the tap-to-open fronts closed.
    const f=local(522,318.5);
    f.b('Coffee plinth',0,-1.3,2.28,51.6,18.6,4.56,'oxide',.22);
    f.b('Server box',0,-1,24.85,56.1,21.6,40.58,'woodDark',.18);
    for(const i of [-1,1])f.b('Push front',i*13.95,10.22,24.36,27.66,1.29,39.22,'woodPanel',.13);
    f.b('Bar worktop',0,-.5,46,56.3,23.2,1.75,'marble',.21);
    f.b('Stone backing',0,-9.79,60.65,56.1,4.61,27.67,'marble',.13);
    f.b('Suspended shelf',0,.18,69,55.6,15.73,1.8,'woodTop',.23);
    f.b('Under shelf work light',0,6.39,67.94,53.7,.65,.32,'light',.08);
    for(const i of [-1,1])f.b('Slim oak cheek',i*27.57,-1.53,72.85,.95,20.98,51.94,'woodPanel',.15);
    f.b('Bridge top',0,-1.53,98.95,56.1,20.98,1.03,'woodPanel',.22);
    f.b('Bar upper back',0,-11.02,86.44,55.1,1.06,24.1,'woodPanel',.13);
    pantryLife(api,f);
    for(const u of [-21,21])cup(local(522+u,322.5),0,46.875,'cream',.84);
    // A lower second volume doubles as a serving ledge without closing off the hall.
    f.b('Low island foot',55,-1.3,2.15,45,18.6,4.3,'oxide',.18);
    f.b('Low island',55,-1.2,20.15,51.26,21.2,31.7,'woodPanel',.31);
    for(const i of [-1,1])f.b('Serving drawer',55,10,19.91+i*7.68,50.88,1.21,15.13,'woodTop',.13);
    f.b('Serving ledge',55,-.5,36.81,52.1,23.2,1.62,'marble',.27);
    f.c('Disc foot',69,2.5,38.04,4.61,.84,'oxide');
    f.c('Bronze stem',69,2.5,47.28,.59,17.72,'brass');
    f.c('Globe socket',69,2.5,55.8,2.68,.86,'oxide');
    f.e('Opal globe',69,2.5,60.6,10.2,10.2,10.2,'light');
    bookStack(562,321,37.62,-.07,'oat');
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

  group('Dining'); prefix = 'Dining';
  banquette();
  ovalTable();
  for(const i of [-1,0,1])upholsteredChair(tableX+34-i*i*5,tableZ+i*31,-PI/2+i*.276);
  breakfast(tableX-13.2,tableZ,PI/2,true);
  breakfast(tableX+13.2,tableZ,-PI/2,false);
  stemVase(tableX,tableZ-22,38,.68);
  coffeeBar();
  teaRoom(api);

  arrival(api,(...args)=>bouquet(api,...args));
}
