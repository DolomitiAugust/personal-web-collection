import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { addSurfaceGrain } from './room.js';

const tau = Math.PI * 2;
const xyz = point => new THREE.Vector3(...point);
const mix = THREE.MathUtils.lerp;
const finish = (color, roughness = .72, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, side: THREE.DoubleSide });

function part(parent, geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function line(parent, material, points, radius, smooth = 18) {
  const curve = new THREE.CatmullRomCurve3(points.map(xyz));
  return part(parent, new THREE.TubeGeometry(curve, smooth, radius, 5, false), material);
}

function rounded(parent, material, position, dimensions, radius) {
  return part(parent, new RoundedBoxGeometry(...dimensions, 3, radius), material, ...position);
}

function fabricPanel(parent, material, cols, rows, point, name) {
  const geo = new THREE.PlaneGeometry(1, 1, cols, rows);
  const pos = geo.attributes.position;
  for (let j = 0; j <= rows; ++j)
    for (let i = 0; i <= cols; ++i)
      pos.setXYZ(j * (cols + 1) + i, ...point(i / cols, 1 - j / rows));
  geo.computeVertexNormals();
  const mesh = part(parent, geo, material);
  mesh.name = name;
  return mesh;
}

function meshNet() {
  // Tiny perforations disappear into the weave at viewing distance. A cutout
  // material keeps the end panel in the depth buffer beside the overlapping hem.
  const size = 16;
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; ++y) {
    for (let x = 0; x < size; ++x) {
      const i = (y * size + x) * 4;
      const warp = (x + y) % 4 === 0;
      const weft = (x - y + size) % 4 === 0;
      const level = warp ? 240 : weft ? 221 : 196;
      const opening = x % 8 === 3 && y % 8 === 4;
      pixels.set([level, level - 2, level - 5, opening ? 0 : 255], i);
    }
  }
  const map = new THREE.DataTexture(pixels, size, size);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(62, 78);
  map.generateMipmaps = true;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.needsUpdate = true;
  const mat = finish('#99958d', .92);
  mat.map = map;
  mat.alphaTest = .35;
  return mat;
}

// Coordinates run from the aisle corner towards the wall. Negative Z looks
// toward the desks. makeBed reflects this entire local frame onto the left.
export function meshDoor(group, inside, outside, far, rail) {
  const bottom = .428;
  const width = outside - inside;
  const pale = finish('#e3d9c6', .75);
  const thread = finish('#ada38c');
  const metal = finish('#c5c5bc', .32, .48);
  const linen = addSurfaceGrain(finish('#9d9b91'), 'woven', 7, 7, .14);
  function skin(u, v) {
    const ridge = (c,w) => Math.exp(-((u-c)*(u-c))/(w*w));
    const lean = .028 * (1-v);
    // The loose material gathers beside the aisle binding. The wall side
    // stretches flat and pulls diagonally towards the curved zipper corner.
    const folds = .062*ridge(.14+lean,.059) - .039*ridge(.21+lean,.032)
      +.053*ridge(.28+.033*v,.051) - .025*ridge(.34+.038*v,.029)
      +.026*ridge(.41+.020*v,.068) - .012*ridge(.51,.056)
      +.010*ridge(.72-.026*v,.16);
    const kick=(v-.075-.20*(.97-u))/.031;
    const lowerPull=.022*Math.exp(-kick*kick)*ridge(.78,.22);
    const gather = .005*Math.sin(30*u+.6*v)*Math.sin(Math.PI*u);
    const z = far-.016 - (.67+.33*Math.sin(Math.PI*v))*(folds+gather)
      - .012*Math.sin(Math.PI*v)-lowerPull;
    return [inside + width * u, mix(bottom + .025 * Math.sin(tau*u + .3), rail - .07, v), z];
  }
  // The lightly coloured inner bedding reads through the net, especially at
  // the rounded lower corner where the mesh draws tight over the mattress.
  const cushion = rounded(group, finish('#c5cdc2'), [inside+width*.51,.477,far+.055], [width*.89,.077,.21], .033);
  cushion.name = 'Mattress behind the mesh';
  fabricPanel(group, meshNet(), 68, 33, skin, 'Grey zippered mesh bed end');
  fabricPanel(group, linen, 177, 10, (u,v) => {
    const hem = rail - .206 - .027*Math.sin(3.2*u) + .010*Math.sin(7*u) + .0025*Math.cos(tau*53*u);
    return [inside-.012+(width+.019)*u, mix(hem, rail+.015-.012*Math.sin(Math.PI*u), v),
      far-.047-.012*(1-v)-.006*Math.sin(4*Math.PI*u+.8*v)];
  }, 'Grey bed-end valance');
  // U-shaped zipper with a soft bend at the foot of each side. The seam
  // carries a slightly darker stitched centre, like the tape in the photo.
  const bend = .074, min = .043, max = .964, maxV = .969;
  const track = [];
  const at = (u, v) => {
    const p=skin(u,v);
    p[2]-=.009;
    return p;
  };
  for (let i=0; i<=12; ++i) track.push(at(min, mix(maxV,.11,i/12)));
  for (let i=1; i<=9; ++i) {
    const a = mix(Math.PI, Math.PI*1.5, i/9);
    track.push(at(min+bend+bend*Math.cos(a), .11 + .085*Math.sin(a)));
  }
  for (let i=1; i<=18; ++i) track.push(at(mix(min+bend,max-bend,i/18), .025));
  for (let i=1; i<=9; ++i) {
    const a=mix(Math.PI*1.5, tau, i/9);
    track.push(at(max-bend+bend*Math.cos(a), .11+.085*Math.sin(a)));
  }
  for (let i=1;i<=12;++i) track.push(at(max, mix(.11,maxV,i/12)));
  const path=new THREE.CatmullRomCurve3(track.map(xyz));
  const sample=(t,offset)=>{
    const p=path.getPointAt(t),d=path.getTangentAt(t);
    const across=offset/Math.hypot(d.x,d.y);
    return [p.x-d.y*across,p.y+d.x*across,p.z-.0015*(1-Math.min(1,Math.abs(offset)/.012))];
  };
  // Webbing lies flat on the mesh. The raised coil and spaced backstitches
  // are attached to that strip around both lower corners.
  fabricPanel(group,pale,112,4,(along,across)=>sample(along,(across-.5)*.024),'Cream zipper binding');
  const coil=track.map(([x,y,z])=>[x,y,z-.0033]);
  line(group,thread,coil,.0021,112).name='Ivory zipper piping';
  const threadPos=[];
  for(const offset of [-.008,.008]){
    const count=Math.floor(path.getLength()/.008);
    for(let i=0;i<count;i++){
      for(const t of [i/count,(i+.55)/count]){
        const p=sample(t,offset);threadPos.push(p[0],p[1],p[2]-.0016);
      }
    }
  }
  const seamGeo=new THREE.BufferGeometry();
  seamGeo.setAttribute('position',new THREE.Float32BufferAttribute(threadPos,3));
  const stitches=new THREE.LineSegments(seamGeo,new THREE.LineBasicMaterial({color:'#a69c86'}));
  stitches.name='Twin backstitch rows';group.add(stitches);
  const [sx,sy,sz] = at(max,.22);
  rounded(group,metal,[sx,sy,sz-.007],[.014,.024,.011],.003);
  line(group,pale,[[sx,sy-.006,sz-.010],[sx-.009,sy-.025,sz-.024],[sx-.019,sy-.035,sz-.025],[sx-.006,sy-.024,sz-.015]],.0022,14);

}

function travelCase(parent, mat) {
  const body = rounded(parent,mat.shell,[0,.39,0],[.425,.630,.264],.048);
  body.name='Upright ribbed grey suitcase';
  // The face exposed beneath the coat is smooth. The molded ribs are on
  // its back and narrow sides, leaving space for the small corner badge.
  for(let i=-3;i<=3;i++){
    rounded(parent,mat.rib,[i*.047,.383,.132],[.016,.464-.011*Math.abs(i),.010],.004);
  }
  for(const x of [-.212,.212]){
    for(const z of [.015,.040,.065]){
      rounded(parent,mat.rib,[x,.386,z],[.010,.432,.011],.004);
    }
  }
  for (const z of [-.027,-.015]) {
    const points=[[-.159,.709,z],[.157,.709,z],[.202,.690,z],[.214,.649,z],[.214,.13,z],
      [.196,.092,z],[.156,.074,z],[-.155,.074,z],[-.197,.089,z],[-.213,.128,z],
      [-.213,.651,z],[-.199,.686,z],[-.159,.709,z]];
    line(parent,mat.trim,points,.004,65);
  }
  for (const x of [-.16,.16]) for (const z of [-.085,.085]) {
    rounded(parent,mat.trim,[x,.078,z],[.046,.049,.040],.009);
    for (const dx of [-.013,.013]) {
      const wheel=part(parent,new THREE.CylinderGeometry(.030,.030,.016,16),mat.trim,x+dx,.032,z);
      wheel.rotation.z=Math.PI/2;
    }
  }
  rounded(parent,mat.trim,[.162,.193,-.132],[.025,.055,.008],.004);
  line(parent,mat.trim,[[-.075,.704,.015],[-.065,.736,.015],[.065,.736,.015],[.075,.704,.015]],.009,16);
}

// The rows follow the fabric over the back/top/front of the case. The three
// control points in each row are its irregular left edge, belly and right edge.
function drapedLayer(parent, mat, rows, name, seed) {
  const columns = [0,1,2].map(i =>
    new THREE.CatmullRomCurve3(rows.map(row => xyz(row[i])), false, 'centripetal'));
  const point = (u,v) => {
    const controls = columns.map(curve => curve.getPoint(v));
    const l = Math.max(0,1-2*u), r = Math.max(0,2*u-1), m = 1-l-r;
    const p = controls[0].multiplyScalar(l).addScaledVector(controls[1],m).addScaledVector(controls[2],r);
    const angle = Math.PI*u;
    const wave = (Math.sin(24*u+3.1*v+seed) + .42*Math.sin(45*u-3.8*v+seed))*.007*Math.sin(angle);
    // Folds rise vertically on the top and run in depth on the hanging part.
    const onFront = THREE.MathUtils.smoothstep(v,.47,.78);
    p.y += (1-.68*onFront)*wave;
    p.z -= onFront*wave;
    return p.toArray();
  };
  fabricPanel(parent,mat,48,36,point,name);
  return point;
}

function flattenedSleeve(parent, mat, edge, stations, name) {
  // Independent edges give each flattened sleeve a bent elbow and a diagonal
  // cuff. Its underside is only a few millimetres below the outer cloth.
  const curves = [0,1].map(i => new THREE.CatmullRomCurve3(stations.map(pair=>xyz(pair[i]))));
  const at=(u,v)=>{
    const p=curves[0].getPoint(v).lerp(curves[1].getPoint(v),u);
    const ridge=Math.sin(Math.PI*u)*(.004+.004*Math.sin(11.2*v+2*u)**2);
    const crease=.003*Math.sin(27*v+2.8*u)*Math.sin(Math.PI*u);
    p.y+=ridge+crease;
    p.z-=ridge*.7;
    return p.toArray();
  };
  fabricPanel(parent,mat,14,30,at,name);
  const cuff=Array.from({length:11},(_,i)=>at(i/10,1));
  line(parent,edge,cuff,.0022,16);
  const cuffFold=(u,v)=>{
    const [x,y,z]=at(u,1);
    return [x,y-.009*v,z+.004*v];
  };
  fabricPanel(parent,edge,14,2,cuffFold,'Flattened cuff turned under');
  const stitched=Array.from({length:19},(_,i)=>at(.045,i/18));
  line(parent,edge,stitched,.0015,27);
}

function coats(parent, mats) {
  const below=drapedLayer(parent,mats.coatDark,[
    [[-.208,.654,.088],[-.039,.687,.115],[.153,.674,.119]],
    [[-.201,.696,.075],[-.024,.716,.088],[.178,.704,.074]],
    [[-.213,.698,-.022],[-.030,.734,.002],[.172,.713,-.046]],
    [[-.216,.657,-.105],[-.025,.711,-.106],[.179,.681,-.125]],
    [[-.210,.571,-.149],[-.015,.642,-.146],[.160,.618,-.149]],
    [[-.198,.416,-.151],[.004,.446,-.153],[.145,.526,-.153]],
    [[-.174,.316,-.157],[-.045,.270,-.158],[.117,.412,-.153]],
  ],'Dark jacket beneath outer coat',.6);
  const olive=drapedLayer(parent,mats.coat,[
    [[-.181,.688,.118],[.024,.711,.133],[.179,.671,.116]],
    [[-.200,.713,.074],[.011,.743,.079],[.206,.694,.090]],
    [[-.212,.718,-.031],[.032,.755,.007],[.220,.678,.005]],
    [[-.206,.712,-.084],[.067,.730,-.094],[.230,.635,-.066]],
    [[-.171,.684,-.133],[.075,.672,-.146],[.234,.598,-.101]],
    [[-.094,.624,-.154],[.104,.535,-.161],[.221,.507,-.139]],
    [[-.060,.585,-.162],[.116,.456,-.160],[.222,.428,-.146]],
  ],'Olive coat draped over luggage',2.8);
  for(const [layer,material] of [[olive,mats.seam],[below,mats.coatDark]]) {
    const hem=Array.from({length:29},(_,i)=>layer(i/28,1));
    line(parent,material,hem,.0020,32);
  }
  const placket = Array.from({length:25},(_,i)=>olive(0,i/24));
  line(parent,mats.seam,placket,.0020,32);
  flattenedSleeve(parent,mats.coat,mats.seam,[
    [[.172,.736,.048],[.135,.746,.115]],
    [[.085,.762,-.023],[.045,.758,.051]],
    [[-.041,.748,-.056],[-.087,.742,.018]],
    [[-.140,.727,-.107],[-.194,.723,-.047]],
    [[-.152,.672,-.140],[-.201,.678,-.123]],
    [[-.105,.629,-.155],[-.169,.606,-.153]],
    [[-.083,.591,-.161],[-.142,.571,-.156]],
  ],'Sleeve bent across the top of the case');
  flattenedSleeve(parent,mats.coat,mats.seam,[
    [[.123,.744,.061],[.113,.744,-.055]],
    [[.193,.718,.071],[.197,.723,-.036]],
    [[.222,.650,.061],[.229,.653,-.035]],
    [[.236,.566,.036],[.235,.552,-.057]],
    [[.228,.506,-.010],[.228,.483,-.095]],
    [[.215,.487,-.085],[.211,.449,-.138]],
    [[.177,.479,-.143],[.180,.431,-.155]],
  ],'Sleeve hanging across the suitcase corner');
}

function carton(parent, x, z, w, h, d) {
  const card=finish('#91765a'), paper=finish('#dfd9c7');
  const carton=new THREE.Group();carton.position.set(x,0,z);carton.rotation.y=.06;parent.add(carton);
  carton.name='Open bedside carton';
  const wall=.005;
  rounded(carton,card,[0,.022,0],[w-.005,.009,d-.005],.001);
  for(const side of [-1,1]){
    rounded(carton,paper,[side*(w-wall)/2,h/2,0],[wall,h,d],.001);
    rounded(carton,paper,[0,h/2,side*(d-wall)/2],[w,h,wall],.001);
    const flap=rounded(carton,card,[0,h+.028,side*(d/2+.010)],[w-.004,.060,wall],.001);
    flap.rotation.x=side*.38;
  }
  rounded(carton,finish('#718369'),[.014,.093,-d/2-.0015],[.085,.022,.0014],.0005);
}

function shoppingBag(parent,x,z) {
  const paper=finish('#bbab92'), seam=finish('#a99577');
  const bag=new THREE.Group();bag.position.set(x,0,z);bag.rotation.y=.14;parent.add(bag);
  const width=.147,depth=.108,top=.257;
  for(const side of [-1,1]){
    fabricPanel(bag,paper,18,12,(u,v)=>[
      (u-.5)*(width+.027*v),v*(top+.009*Math.sin(5*u)),
      side*(depth*(.34+.16*v)+.004*Math.cos(7*u+v))],'Paper shopping bag');
    fabricPanel(bag,paper,12,10,(u,v)=>[
      side*((width+.027*v)*.5-.019*(1-Math.abs(2*u-1))*v),
      v*(top-.014*Math.sin(Math.PI*u)),(u-.5)*depth*(.68+.32*v)],'Paper bag gusset');
    line(bag,seam,[[-.034,top,side*.048],[-.035,.302,side*.050],[-.011,.324,side*.052],
      [.016,.324,side*.052],[.035,.300,side*.050],[.034,top,side*.048]],.0032);
  }
}

export function addBedEndLuggage(group) {
  const mats={shell:finish('#676763',.57),rib:finish('#70706a',.60),trim:finish('#2c2e2d'),seam:finish('#464841'),
    coat:addSurfaceGrain(finish('#4d5046',.94),'woven',5,5,.17),
    coatDark:addSurfaceGrain(finish('#262726',.98),'woven',6,6,.17)};
  const stack=new THREE.Group();
  stack.name='Desk-side bed luggage';
  stack.position.set(.904,0,-1.137); stack.rotation.y=-.115;
  group.add(stack);
  travelCase(stack,mats);
  coats(stack,mats);
  carton(group,.543,-1.097,.174,.298,.213);
  shoppingBag(group,1.249,-1.108);
  const board=rounded(group,finish('#bca481'),[1.478,.295,-1.113],[.017,.583,.227],.002);
  board.rotation.z=.095;
  board.name='Wood board resting against the wall';
}
