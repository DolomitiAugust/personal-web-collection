import * as THREE from 'three';

const tau = 2 * Math.PI;

// A double-sided ribbon with enough thickness in the silhouette to read at room scale.
function ribbon(node, kit, edgePairs, color) {
  const points = [], indices = [];
  for (const [i, edge] of edgePairs.entries()) {
    points.push(...edge[0], ...edge[1]);
    if (i) {
      const a = 2 * i - 2;
      indices.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
    }
  }
  // Duplicate the back with its own normals so thin sheet parts also work in glTF.
  const front = Array.from(indices);
  const offset = points.length / 3;
  points.push(...points.slice());
  for (let i = 0; i < front.length; i += 3) {
    indices.push(offset + front[i], offset + front[i + 2], offset + front[i + 1]);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return kit.mesh(node, geometry, color);
}

function ringSegments(node, kit, radius, depth, thickness, color) {
  return kit.mesh(node, new THREE.TorusGeometry(radius, thickness, 5, 42), color, 0, 0, depth);
}

function tableFan(parent, kit, x, y, z, radius, small) {
  const {group, box, oval, can, mesh} = kit;
  const fan = group(parent, x, y, z, small ? -.14 : .10);
  const shell = small ? '#b4b89a' : '#858787';
  const guard = small ? '#b4bd8f' : '#54595b';
  const blade = small ? '#b3be7c' : '#8b9391';
  const baseHeight = radius * .22;
  oval(fan, 0, .009, 0, radius * .68, .010, radius * .37, shell);
  box(fan, 0, baseHeight + .009, -.006, radius * .22, .050, .020, shell);
  const cage = group(fan, 0, radius + baseHeight, 0);
  cage.rotation.x = -.085;
  const rearZ=-radius*.21;
  ringSegments(cage,kit,radius*.977,rearZ,radius*.032,shell);
  ringSegments(cage,kit,radius*.987,radius*.125,radius*.038,shell);
  oval(cage,0,0,rearZ,radius*.245,radius*.245,radius*.22,guard);
  // Open rear cage and side vents let daylight through between the blade tips.
  for(let i=0;i<16;i++) {
    const angle=tau*i/16, cs=Math.cos(angle), sn=Math.sin(angle);
    kit.rod(cage,[radius*.23*cs,radius*.23*sn,rearZ-radius*.13],
      [radius*.966*cs,radius*.966*sn,rearZ],radius*.012,guard);
    kit.rod(cage,[radius*.979*cs,radius*.979*sn,rearZ],
      [radius*.989*cs,radius*.989*sn,radius*.13],radius*.015,shell);
  }
  for(const sign of [-1,1]) {
    const ax=sign*radius;
    kit.cable(fan,[[sign*radius*.40,.014,0],[sign*radius*.70,.019,0],
      [ax,.045,0],[ax,radius+baseHeight,0]],radius*.038,shell,14);
    const pin=can(cage,ax,0,0,radius*.065,radius*.09,guard);
    pin.rotation.z=Math.PI/2;
  }

  for (let i = 0; i < 5; i++) {
    const edges = [];
    for (let step = 0; step <= 9; step++) {
      const t = step / 9, r = radius * (.14 + .70 * t);
      const angle = tau * i / 5 + t * .75;
      const spread = (.12 + .39 * Math.sin(Math.PI * t * .86));
      edges.push([angle - spread, angle + spread].map((a, side) =>
        [r * Math.cos(a), r * Math.sin(a), radius * (.12 + .065 * Math.sin(t * Math.PI) + side * .043)]));
    }
    ribbon(cage, kit, edges, blade);
  }
  for (const f of (small ? [.59, .97] : [.48, .73, .95, 1])) {
    ringSegments(cage, kit, radius * f, radius * (.34 - .13 * f * f),
      radius * (f > .94 ? .026 : .012), f > .96 ? shell : guard);
  }
  const count = small ? 17 : 30;
  for (let i=0; i<count; i++) {
    const edges = [];
    for (let step=0; step<=8; step++) {
      const t=step/8, r=radius*(.14+.82*t);
      const a=i*tau/count+.40*Math.sin(Math.PI*t*.85);
      const half = Math.min(.043, .011 * radius / r);
      edges.push([a-half, a+half].map(q=>[r*Math.cos(q),r*Math.sin(q),radius*(.34-.13*t*t)]));
    }
    ribbon(cage, kit, edges, guard);
  }
  const hub = can(cage, 0, 0, radius * .34, radius * .16, radius * .057,
    small ? shell : '#414649');
  hub.rotation.x = Math.PI / 2;
  mesh(cage, new THREE.CircleGeometry(radius * .07, 12), small ? '#b8bd9e' : '#a1a4a1',
    0, 0, radius * .374);
}

function tissuePack(p, k, x, y, z) {
  const pack=k.group(p,x,y,z,-.05);
  k.roundBlock(pack,0,.021,0,.116,.042,.081,.007,'#a5c9c6');
  for (let i=0; i<4; i++) {
    k.box(pack,0,.008+i*.006,.041,.102,.002,.0015,'paper');
  }
  k.oval(pack,0,.043,0,.034,.0016,.007,'#657e7c');
  ribbon(pack,k,[
    [[-.026,.044,-.004],[.024,.044,.003]],
    [[-.032,.058,-.002],[.025,.067,.001]],
    [[-.043,.080,-.006],[.013,.077,-.002]],
    [[-.049,.083,-.004],[-.010,.084,-.004]]
  ],'paper');
}

function shelfSupplies(parent,k) {
  const y=1.1325;
  tableFan(parent,k,-.327,y,-.150,.101,false);
  tableFan(parent,k,-.148,y,-.170,.062,true);
  tissuePack(parent,k,-.364,y,-.008);
  const {group,box,bottle,roundBlock,can,rod,oval}=k;

  // Pumps and jars stand in two staggered rows, so the labels and cap shapes remain visible.
  const lotion=group(parent,.076,y,-.162,.045);
  roundBlock(lotion,0,.069,0,.068,.138,.045,.011,'white');
  box(lotion,0,.065,.024,.050,.044,.002,'#628398');
  can(lotion,0,.145,0,.018,.015,'#43668a');
  can(lotion,0,.157,0,.007,.013,'white');
  roundBlock(lotion,.010,.166,0,.032,.008,.012,.003,'white');
  const foam=group(parent,.181,y,-.158,-.08);
  bottle(foam,0,0,0,.022,.143,'#c5c9b0','#99ae6c');
  rod(foam,[0,.140,0],[.002,.166,0],.005,'#a5b380');
  for(const [x,z,r,h,c,cap,label] of [
    [-.046,-.136,.018,.125,'#343536','#303333','#727370'],
    [.248,-.139,.019,.108,'#e2deca','#d0c9b4','#b8b09d'],
    [.302,-.135,.021,.115,'#bbb4a0','#a6977c','#918569'],
    [.044,-.047,.025,.101,'#e3ddd0','#af554c','#b89282'],
    [.117,-.050,.020,.095,'#dcded7','#d4d6c9','#83a0ac'],
    [.277,-.038,.024,.086,'#4d4944','#383431','#dccfbb'],
    [.365,-.040,.026,.093,'#45423f','#343537','#d7c6b9'],
    [-.086,-.041,.016,.039,'#a5af7c','white','#7d985c']
  ]) {
    bottle(parent,x,y,z,r,h,c,cap);
    can(parent,x,y+h*.43,z,r*1.004,h*.32,label);
  }
  const tube=group(parent,.353,y,-.174,-.10);
  can(tube,0,.009,0,.013,.018,'#384357');
  roundBlock(tube,0,.064,0,.042,.094,.021,.009,'#344454');
  box(tube,0,.114,0,.049,.006,.021,'#2a3645');
  oval(parent,-.19,y+.026,-.029,.042,.027,.027,'white');
  roundBlock(parent,.209,y+.019,.006,.055,.038,.048,.005,'#bdaab1');
  roundBlock(parent,.149,y+.016,.004,.054,.032,.043,.006,'charcoal');
  roundBlock(parent,.046,y+.008,.003,.104,.014,.040,.006,'linen');
  const folded=group(parent,-.241,y+.010,-.030,-.2);
  for (const [i,c] of ['linen','white','grey'].entries()) {
    roundBlock(folded,i*.004,.006+i*.009,0,.087-i*.008,.009,.048,.004,c);
  }
  k.box(parent,0,1.378,-.10,.39,.011,.031,'white');
  k.cable(parent,[[-.192,1.377,-.104],[-.330,1.364,-.103],[-.434,1.344,-.112],
    [-.433,1.224,-.113],[-.433,1.106,-.034],[-.412,1.101,-.019],[-.408,1.170,-.023]],.0021,'white',28);
  roundBlock(parent,-.434,1.223,-.109,.014,.040,.009,.004,'white');
}

const bottleGlass=new THREE.MeshStandardMaterial({
  color:0xcadbd5,roughness:.22,metalness:.03,transparent:true,opacity:.32,depthWrite:false
});
bottleGlass.name='Clear reusable bottle';
const bottleWater=new THREE.MeshStandardMaterial({name:'Bottle water and meniscus',
  color:0xbdd4ce,roughness:.12,transparent:true,opacity:.19,depthWrite:false});
const lensGlass=new THREE.MeshStandardMaterial({name:'Desk spectacle lenses',
  color:0xc7d8d4,side:THREE.DoubleSide,transparent:true,opacity:.13,roughness:.16,depthWrite:false});
function waterBottle(parent,k,x,y,z) {
  const p=k.group(parent,x,y,z);
  const profile=[[.003,.002],[.024,.002],[.029,.007],[.030,.014],[.030,.162],
    [.029,.173],[.025,.183],[.018,.190],[.017,.195],[.017,.213],
    [.015,.216],[.0135,.214],[.014,.192],[.024,.181],[.027,.168],[.027,.013],[.022,.009]];
  const geom=new THREE.LatheGeometry(profile.map(([r,h])=>new THREE.Vector2(r,h)),32);
  p.add(new THREE.Mesh(geom,bottleGlass));
  const liquid=new THREE.Mesh(new THREE.CylinderGeometry(.0268,.0268,.089,32),bottleWater);
  liquid.position.y=.056; p.add(liquid);
  for(let i=0;i<4;i++) {
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.0173,.0011,6,32),bottleGlass);
    ring.position.y=.196+i*.0047; ring.rotation.x=Math.PI/2; ring.rotation.y=.025; p.add(ring);
  }
  k.cable(p,[[.017,.191,0],[.030,.189,.003],[.035,.169,.007],[.036,.122,.010],
    [.032,.105,.010],[.024,.109,.006],[.019,.145,.004]],.0014,'linen',20);
}

function glasses(parent,k,x,y,z) {
  const g=k.group(parent,x,y,z,-.20);
  // The wire frame rests on the front edge with its two temples reaching backwards.
  g.rotation.x=-.13;
  for (const sign of [-1,1]) {
    const rim=[];
    for(let i=0;i<=36;i++){
      const a=i*tau/36;
      rim.push([sign*.027+.0235*Math.cos(a),.015+.013*Math.sin(a),.007*Math.sin(a)]);
    }
    const lens=new THREE.Mesh(new THREE.CircleGeometry(1,40),lensGlass);
    lens.scale.set(.0232,.0146,1);
    lens.rotation.x=Math.atan2(.007,.013); lens.position.set(sign*.027,.015,0); g.add(lens);
    k.oval(g,sign*.050,.017,-.001,.0026,.0024,.003,'silver');
    k.cable(g,rim,.0014,'#676562',38);
    k.cable(g,[[sign*.050,.019,0],[sign*.056,.019,-.014],[sign*.055,.012,-.072],
      [sign*.051,.007,-.103],[sign*.048,.002,-.110]],.0014,'#464446',16);
    k.oval(g,sign*.005,.014,-.002,.002,.003,.0015,'#bdb8a8');
  }
  k.cable(g,[[-.005,.018,0],[-.003,.020,-.001],[.003,.020,-.001],[.005,.018,0]],.0013,'silver',7);
}

function rightDesktop(p,k) {
  const {box,group,roundBlock,cable,rod,oval}=k,top=.786;
  const tablet=group(p,.010,top+.006,-.189,-.04);
  tablet.rotation.x=-.18;
  roundBlock(tablet,0,.076,0,.215,.151,.009,.009,'graphite');
  roundBlock(tablet,0,.076,.005,.203,.139,.002,.006,'#25292d');
  // The turned-off panel catches a broad strip of the lighter ceiling at the top.
  box(tablet,0,.126,.0063,.196,.033,.0007,'#272c2e');
  oval(tablet,0,.146,.006,.0018,.0018,.001,'graphite');
  const stand=group(p,.006,top,-.214);
  for(const sx of [-.056,.056]) {
    rod(stand,[sx,0,-.022],[sx,.090,.021],.0028,'graphite');
  }
  const laptop=group(p,.182,top,.015,.024);
  roundBlock(laptop,0,.006,0,.327,.010,.201,.006,'silver');
  roundBlock(laptop,0,.013,0,.327,.007,.201,.006,'#3c3b3e');
  box(laptop,0,.010,.101,.301,.0018,.001,'#383739');
  box(laptop,0,.0105,.102,.045,.003,.0015,'graphite');
  for (const s of [-1,1]) rod(laptop,[s*.085,.01,-.101],[s*.137,.01,-.101],.0045,'graphite');
  const mouse=group(p,.243,top,-.148,-.17);
  oval(mouse,0,.010,0,.033,.012,.048,'#ae8580');
  oval(mouse,0,.018,-.003,.033,.018,.047,'#dfb2aa');
  cable(mouse,[[0,.031,-.031],[0,.035,-.020],[.0005,.036,-.009]],.0008,'#a37b79',8);
  oval(mouse,0,.034,-.012,.0031,.0028,.008,'#b78e89');
  waterBottle(p,k,-.373,top,.055);
  const power=group(p,-.297,top,-.145,-.07);
  roundBlock(power,0,.011,0,.166,.022,.056,.009,'white');
  for (const xx of [-.059,-.024,.014,.054]) {
    for(const s of [-1,1]) box(power,xx+s*.004,.0232,.006,.002,.0014,.008,'graphite');
  }
  for (const xx of [-.048,.036]) roundBlock(power,xx,.035,-.001,.028,.037,.027,.004,'black');
  const cableY=top+.003;
  for (const [pts,color,r] of [
    [[[-.342,.831,-.134],[-.333,.837,-.117],[-.303,.811,-.085],[-.254,cableY,.092],
       [-.137,cableY,.164],[-.105,cableY,.101],[-.216,cableY,.052],[-.144,cableY,-.122]],'black',.0027],
    [[[-.267,.835,-.146],[-.232,.823,-.119],[-.159,cableY,-.098],[-.072,cableY,-.067],
       [-.002,cableY,-.055],[.042,cableY,-.079]],'graphite',.0024],
    [[[-.084,.812,-.191],[-.131,cableY,-.149],[-.197,cableY,-.062],[-.170,cableY,.075],
       [-.248,cableY,.135],[-.306,cableY,.100],[-.218,cableY,.038]],'#777d80',.0018]
  ]) cable(p,pts,r,color,32);
  const papers=group(p,-.225,top+.001,.110,.13);
  box(papers,0,.001,0,.135,.0018,.085,'paper');
  box(papers,.003,.0028,.002,.126,.0016,.083,'white').rotation.y=-.075;
  const carton=group(p,-.053,top+.001,.106,-.06);
  roundBlock(carton,0,.037,0,.046,.073,.036,.002,'#e4dfcd');
  box(carton,0,.070,.0005,.047,.006,.037,'#697e63');
  box(carton,0,.027,.0185,.039,.014,.0011,'#b39a6f');
  rod(carton,[.005,.073,0],[.013,.115,.003],.0018,'white');
  glasses(p,k,.314,top+.002,.203);
}

function trainer(parent,k,x,z,yaw,upper,heel,sole) {
  const p=k.group(parent,x,0,z,yaw);
  k.oval(p,0,.022,-.001,.043,.017,.103,sole);
  k.oval(p,0,.038,-.012,.041,.026,.096,upper);
  k.oval(p,0,.054,.032,.039,.041,.059,upper);
  k.oval(p,0,.085,.038,.025,.006,.033,'charcoal');
  k.oval(p,0,.058,.080,.029,.022,.012,heel);
  k.roundBlock(p,0,.066,.086,.022,.017,.006,.003,heel);
  for(let i=0;i<3;i++) {
    const zz=-.034+i*.012,yy=.059+i*.0046;
    for(const s of [-1,1]) {
      k.rod(p,[s*.017,yy,zz],[-s*.014,yy+.004,zz+.010],.0020,'linen',5);
    }
  }
  for(const s of [-1,1]) {
    k.cable(p,[[s*.032,.050,.061],[s*.040,.047,.034],[s*.041,.052,-.004],
      [s*.037,.047,-.045]],.0023,heel,9);
  }
}

function wasteBasket(p,k) {
  const b=k.group(p,-.607,0,.036);
  const profile=[[0,.009],[.064,.009],[.075,.016],[.089,.242],
    [.089,.250],[.082,.253],[.079,.245],[.063,.022],[0,.022]];
  k.mesh(b,new THREE.LatheGeometry(profile.map(v=>new THREE.Vector2(...v)),22),'graphite');
  const rolled=ringSegments(b,k,.086,0,.004,'#3d4040');
  rolled.rotation.x=Math.PI/2; rolled.position.y=.245;
  k.oval(b,0,.225,0,.071,.015,.071,'#414242');
  for (const [i,c] of ['paper','#80916a','#ba966a','white'].entries()) {
    const waste=k.roundBlock(b,-.037+i*.022,.239,.024*Math.sin(i*2),.052,.017,.035,.006,c);
    waste.rotation.set(.23*i,.7*i,.27*i);
  }
}

// Continuous seat upholstery, with a broad top, rounded piping and a flat underside.
function seatPad(p,k) {
  const vertices=[],indices=[],uv=[],sides=56;
  const rings=[[.453,.75],[.456,.93],[.466,1],[.478,1.015],[.489,.97],[.496,.81],[.501,.48]];
  for(const [j,[base,scale]] of rings.entries()) {
    for(let i=0;i<sides;i++) {
      const a=tau*i/sides,cs=Math.cos(a),sn=Math.sin(a);
      const x=.199*scale*Math.sign(cs)*Math.pow(Math.abs(cs),.58);
      const z=.190*scale*Math.sign(sn)*Math.pow(Math.abs(sn),.58);
      const yy=base+.002*(j/rings.length)*Math.cos(2*a);
      vertices.push(x,yy,z); uv.push(x*5,z*5);
      if(j){
        const a0=(j-1)*sides+i,b0=(j-1)*sides+(i+1)%sides;
        const a1=j*sides+i,b1=j*sides+(i+1)%sides;
        indices.push(a0,a1,b0,b0,a1,b1);
      }
    }
  }
  const last=(rings.length-1)*sides;
  for(let i=1;i<sides-1;i++) indices.push(last,last+i+1,last+i,0,i,i+1);
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(indices); geo.computeVertexNormals();
  k.mesh(p,geo,'beige');
}

function overChair(p,k,center,width,phase,color,drop) {
  // Cloth passes across the crest of the chair, with a shorter inside flap and a long outside fall.
  const profile=[
    [-.148,.652],[-.166,.750],[-.190,.812],[-.211,.817],[-.226,.806],
    [-.243,.753],[-.256,.817-drop*.35],[-.268,.817-drop*.67],[-.275,.817-drop]
  ];
  const cols=18,vertices=[],indices=[],uv=[];
  for(const [j,[z,y]] of profile.entries()) {
    const frac=j/(profile.length-1);
    for(let i=0;i<=cols;i++) {
      const u=i/cols,v=(u-.5)*2;
      const x=center+(u-.5)*width*(.80+.20*frac)+.011*Math.sin(frac*3+phase);
      const fold=.011*Math.sin(v*8+phase+.9*frac)+.004*Math.cos(13*v-frac);
      vertices.push(x,y-.010*v*v+.009*Math.sin(4*v+phase)*frac,z+fold);
      uv.push(u,frac*2);
      if(j && i){
        const a=(j-1)*(cols+1)+i-1,b=a+1,c=j*(cols+1)+i-1,d=c+1;
        indices.push(a,b,c,b,d,c);
      }
    }
  }
  const front=indices.slice(),offset=vertices.length/3;
  vertices.push(...vertices.slice()); uv.push(...uv.slice());
  for(let i=0;i<front.length;i+=3) indices.push(front[i]+offset,front[i+2]+offset,front[i+1]+offset);
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();
  k.mesh(p,geo,color);
  const hem=[];
  for(let i=0;i<=cols;i+=2) {
    const idx=((profile.length-1)*(cols+1)+i)*3;
    hem.push([vertices[idx],vertices[idx+1]+.009,vertices[idx+2]-.0008]);
  }
  k.cable(p,hem,.0015,color,18);
}

function metalChair(scene,k) {
  const p=k.group(scene,.70,0,-1.44,Math.PI/2-.16);
  const metal='#898c89';
  for(const x of [-.172,.172]) {
    for(const z of [-.158,.158]){
      const leg=k.group(p,x,.220,z);
      leg.rotation.x=z<0?-.043:.055;
      k.box(leg,0,0,0,.024,.427,.027,metal);
      k.box(leg,0,-.209,0,.025,.012,.028,'graphite');
    }
    const post=k.box(p,x,.608,-.178,.025,.391,.026,metal);
    post.rotation.x=-.115;
    k.box(p,x,.424,0,.019,.024,.348,metal);
  }
  for(const z of [-.155,.155]) k.box(p,0,.424,z,.350,.023,.022,metal);
  const seat=k.roundBlock(p,0,.442,0,.388,.025,.367,.008,'board');
  seat.rotation.z=.004;
  seatPad(p,k);
  const back=k.roundBlock(p,0,.711,-.197,.335,.186,.021,.010,'board');
  back.rotation.x=-.115;
  for(const x of [-.154,.154]){
    const pin=k.can(p,x,.761,-.214,.004,.005,'silver');
    pin.rotation.x=Math.PI/2;
  }
  const bag=k.group(p,.059,.380,-.285,-.07);
  k.clothVolume(bag,[[.048,0,.080,.033,0],[.011,.002,.109,.043,0],
    [-.114,.007,.121,.052,-.006],[-.187,.017,.113,.050,-.008],[-.226,.017,.085,.038,.004]],
    'iron',2.7,.2);
  for(const x of [-.042,.137]) {
    k.cable(p,[[x,.385,-.280],[x+.009,.561,-.267],[x-.015,.786,-.223],
      [x-.021,.801,-.195],[x-.030,.595,-.184]],.0064,'ink',17);
  }
  overChair(p,k,-.075,.205,.70,'#b3aabc',.439);
  overChair(p,k,.046,.184,2.10,'cotton',.365);
  k.foldedCloth(p,.125,.718,-.254,.074,.271,.16,'cotton',.65);
}

export function furnishRightDesk(unit,scene,kit) {
  const lock=kit.can(unit,0,.691,.274,.013,.006,'silver');
  lock.rotation.x=Math.PI/2;
  const lockCore=kit.can(unit,0,.691,.278,.008,.002,'graphite');
  lockCore.rotation.x=Math.PI/2;
  kit.box(unit,0,.691,.280,.002,.006,.001,'black');
  shelfSupplies(unit,kit);
  rightDesktop(unit,kit);
  for(const [x,z,yaw,c,accent,sole] of [
    [-.348,-.104,-.03,'linen','#b19443','sole'],
    [-.149,-.112,.036,'grey','#878d8b','linen'],
    [-.272,.141,-.08,'charcoal','#505256','white']
  ]) {
    for(const s of [-1,1]) trainer(unit,kit,x+s*.048,z+s*.005,yaw+s*.02,c,accent,sole);
  }
  wasteBasket(unit,kit);
  const coat=kit.group(unit,-.485,1.735,-.090,Math.PI/2+.05);
  kit.rod(coat,[0,.031,-.005],[0,.019,.031],.004,'silver');
  kit.garment(coat,'iron',.756,'coat',1.82);
  metalChair(scene,kit);
}
