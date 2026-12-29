import * as THREE from './vendor/three.module.min.js';

// Distances in km. Local triples = [distance east, distance south, height].
// Form the streets and roofs in the same projection as the unrolled chart,
// then wrap every vertex, including each tower and every segment of the quay.
const tau = 2 * Math.PI;
const stone = 0xc8c2ae, pearl = 0xeae4cc, iron = 0x485056, basalt = 0x26333a;
const brass = 0xb08a54, gold = 0xe3bb76, dusk = 0x101c22, nickel = 0x808886;
const amber = 0xffcd77, white = 0xfff2cc, cyan = 0xb1eff4;
const palette = new Map();
const color = key => {
  if (!palette.has(key)) palette.set(key, new THREE.Color(key).toArray());
  return palette.get(key);
};
const polar = (x, y, r, a) => [x + r*Math.cos(a), y + r*Math.sin(a)];

function district(parent, feature, radius, height=h=>h) {
  const meshData = Array.from({length:3}, () => ({positions:[], colors:[], indices:[]}));
  function pool(c) {
    if (c===amber || c===white || c===cyan) return meshData[2];
    return meshData[c===brass || c===gold || c===nickel ? 1 : 0];
  }
  function world([x,y,h]) {
    const a=(feature.x+x)/8, r=radius-height(h);
    return [feature.z+y-20, r*Math.cos(a), r*Math.sin(a)];
  }
  function vertex(b,p,c) {
    b.positions.push(...world(p));
    b.colors.push(...color(c));
  }
  // The local coordinate basis changes handedness at the cylindrical projection.
  function strip(n,c,sample) {
    const b=pool(c);
    for(let i=0;i<=n;i++) {
      const [a,d]=sample(i/n);
      const j=b.positions.length/3;
      vertex(b,a,c);
      vertex(b,d,c);
      if(i) b.indices.push(j-2,j-1,j, j,j-1,j+1);
    }
  }
  function face(c,points) {
    const b=pool(c), first=b.positions.length/3;
    points.forEach(p=>vertex(b,p,c));
    for(let i=2;i<points.length;i++) b.indices.push(first,first+i,first+i-1);
  }
  // Small slits, pilasters and recessed ribs share the wall curvature.
  function slit(x,y,c,r,h,r2,h2,a,width) {
    strip(1,c,t=>[
      [...polar(x,y,r,a+(t-.5)*width),h],
      [...polar(x,y,r2,a+(t-.5)*width),h2]
    ]);
  }
  function block(x,y,w,d,bottom,top,sides,roof) {
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w/2,y+j*d/2]);
    const low=corners.map(p=>[...p,bottom]), high=corners.map(p=>[...p,top]);
    for(let i=0;i<4;i++) {
      const j=(i+1)%4;
      face(sides,[low[i],low[j],high[j],high[i]]);
    }
    face(roof,high);
  }
  // A profile is a sequence of [radius, height, colour of the preceding band].
  // An open sector has solid end walls, leaving real radial streets between arcs.
  function turn(x,y,n,profile,start=0,end=tau,aspect=1) {
    const section=(a,[r,h])=>[x+r*Math.cos(a),y+aspect*r*Math.sin(a),h];
    for(let i=1;i<profile.length;i++) {
      const row=profile[i];
      strip(n,row[2],t=>{
        const a=start+(end-start)*t;
        return [section(a,profile[i-1]),section(a,row)];
      });
    }
    if(end-start<tau-1e-6) {
      face(iron,profile.map(p=>section(start,p)));
      face(iron,profile.map(p=>section(end,p)).reverse());
    }
  }
  function pipe(c,r,path) {
    const b=pool(c), start=b.positions.length/3;
    const curve=new THREE.CatmullRomCurve3(path.map(p=>new THREE.Vector3(...world(p))));
    const tube=new THREE.TubeGeometry(curve,path.length*3,r,8,false);
    const pos=tube.attributes.position;
    for(let i=0;i<pos.count;i++) {
      b.positions.push(pos.getX(i),pos.getY(i),pos.getZ(i));
      b.colors.push(...color(c));
    }
    for(const idx of tube.index.array) b.indices.push(start+idx);
    tube.dispose();
  }
  // Keep soft metal, stone and luminaires batched separately per city for culling.
  function finish() {
    const group=new THREE.Group();
    group.name=feature.id;
    meshData.forEach(({positions,colors,indices},batch)=>{
      if (!positions.length) return;
      const geometry=new THREE.BufferGeometry();
      geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
      geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      geometry.setIndex(indices);
      geometry.computeVertexNormals();
      geometry.computeBoundingSphere();
      const material=batch===2 ? new THREE.MeshBasicMaterial({vertexColors:true}) :
        new THREE.MeshStandardMaterial({
          vertexColors:true, roughness:batch===1?.4:.72, metalness:batch===1?.46:.1,
          emissive:batch===1?0x211c12:0x101518
        });
      const mesh=new THREE.Mesh(geometry,material);
      mesh.name=feature.id+'-'+['stone','metal','lights'][batch];
      group.add(mesh);
    });
    parent.add(group);
  }
  return {turn,strip,slit,block,face,pipe,finish};
}

function newYork(parent,island,radius) {
  // The sea-level datum is inferred. Shot 22-73 fixes the 10 m crest and
  // 20 m descent to street level. Keep the crest width in physical metres,
  // including at the narrow ends where a scaled ellipse would be too wide.
  const deck=.067, crest=deck+.020, width=.010;
  let heightFactor=1;
  const {turn,strip,slit,block,face,pipe,finish}=district(parent,island,radius,
    h=>deck+(h-deck)*heightFactor);
  const a=island.length/2, b=island.width/2, metric=(radius-crest)/8;
  const segments=512;
  function bank(theta,d,h){
    const u=Math.cos(theta),v=Math.sin(theta);
    const nx=u/(a*metric), ny=v/b, k=d/Math.hypot(nx,ny);
    return [a*u-k*nx/metric,b*v-k*ny,h];
  }
  const wall=[[0,-.012],[0,.008,basalt],[.001,.011,brass],[.001,.012,amber],
    [.001,crest-.003,iron],[.001,crest,brass],[.0015,crest,gold],
    [width+.0005,crest,stone],[width+.001,crest,gold],
    [width+.001,crest-.002,brass],[width+.001,deck,iron]];
  for(let i=1;i<wall.length;i++) {
    strip(segments,wall[i][2],t=>[bank(t*tau,...wall[i-1]),bank(t*tau,...wall[i])]);
  }
  // Chords across the short axis do not cut into the cylinder's curvature.
  strip(segments/2,iron,t=>[bank(t*Math.PI,width+.001,deck),bank(-t*Math.PI,width+.001,deck)]);

  // A small north pier at the mid-island cluster and a human-scale ladder.
  block(0,-b-.006,.022,.013,-.002,.002,iron,brass);
  block(.008,-b-.013,.025,.002,.0003,.0025,basalt,stone);
  for(const side of [-1,1]) {
    block(side*.00069,-b-.0007,.00012,.0002,.002,crest+.001,brass,gold);
    block(side*.00069,-b+.0002,.00012,.002,crest+.0009,crest+.001,brass,gold);
  }
  for(let j=0;j<266;j++){
    const h=.002+j*.00032;
    block(0,-b-.0007,.00132,.000082,h,h+.000053,stone,pearl);
  }
  // No original step count is specified. Four descents alternate ramps
  // and stair flights, each dropping five metres, with level landings.
  let station=-b+.011, level=crest;
  const half=.004;
  function descent(length,drop,tint){
    const start=station, z=level;
    station+=length;level-=drop;
    const at=(side,forward,lower)=>[side*half,forward?station:start,lower?deck-.0001:forward?level:z];
    const A=at(-1,false), B=at(1,false), C=at(1,true), D=at(-1,true);
    face(tint,[A,B,C,D]);
    face(iron,[A,D,at(-1,true,true),at(-1,false,true)]);
    face(iron,[B,at(1,false,true),at(1,true,true),C]);
  }
  for(let j=0;j<4;j++) {
    if(j%2===1) descent(.028,.005,nickel);
    else for(let k=0;k<25;k++) {
      descent(.0004,0,k%5===4?0xb3ae99:stone);
      face(iron,[[-half,station,level],[half,station,level],
        [half,station,level-.0002],[-half,station,level-.0002]]);
      level-=.0002;
    }
    descent(.0015,0,brass);
  }
  block(0,(station-1.143)/2,.008,-1.143-station,deck,deck+.00013,iron,stone);
  // Narrow inspection piers along the breakwater. Short articulated spans
  // follow the sea instead of taking a straight chord through the deck.
  for(const side of [-1,1]){
    for(let k=0;k<2;k++){
      let run=[];
      for(let i=0;i<=80;i++){
        const phi=.23+(Math.PI-.46)*i/80;
        if(i===40&&side<0) {
          pipe(k?brass:nickel,.007,run);
          run=[];
          continue;
        }
        run.push([(a-.33)*Math.cos(phi),side*(b-.19-.022*k)*Math.sin(phi),.09]);
      }
      pipe(k?brass:nickel,.007,run);
    }
    for(let i=1;i<40;i++){
      if(i===20&&side<0) continue;
      const phi=.23+(Math.PI-.46)*i/40;
      const x=(a-.33)*Math.cos(phi),y=side*(b-.201)*Math.sin(phi);
      block(x,y,.012,.041,deck,.093,basalt,iron);
    }
  }
  for(const s of [-1,1]) {
    for(const y of [-.05,.05]) {
      for(let i=0;i<30;i++) block(s*(i+.5)*.15,y,.149,.018,.064,.073,iron,brass);
    }
    for(const y of [-.086,.086]) pipe(nickel,.017,Array.from({length:17},(_,k)=>[s*k*.28,y,.079]));
    for(let i=0;i<6;i++) {
      const x=s*(3.81+i*.139), d=.81-i*.091;
      block(x,0,.105,d,deck,.106,basalt,nickel);
      block(x,0,.049,d*.87,.106,.125,brass,stone);
    }
    for(const z of [-.43,.43]) {
      const x=1.25*s;
      block(x,z,.15,.79,.063,.09,iron,nickel);
      for(const dx of [-.04,.04]) block(x+dx,z,.012,.75,.09,.098,brass,gold);
    }
  }
  // Longitudinal service ducts follow the inside edge of the breakwater.
  for(const side of [-1,1]) {
    for(let k=0;k<77;k++) {
      if(side<0&&k===38) continue;
      const angle=(k+.5)*Math.PI/77;
      const xx=(a-.31)*Math.cos(angle), yy=side*(b-.125)*Math.sin(angle);
      const d=.019+.02*(k%3);
      block(xx,yy,.018,d,deck,.083,basalt,k%3?nickel:amber);
    }
    for(let j=0;j<12;j++) {
      const x=side*(j+.5)*.069, h=.08+(j%4)*.014;
      block(x,-1.235,.045,.059,deck,h,basalt,nickel);
      block(x,-1.235,.026,.038,h,h+.011,brass,stone);
    }
    for (let i=0;i<43;i++) {
      const x=side*(i+.5)*.106, d=1.38*Math.sqrt(1-(x/4.8)**2);
      block(x,0,.003,2*d,.064,.069,dusk,basalt);
    }
  }
  // The text gives only an order of magnitude. Set the tallest roof
  // 500 m above the city and scale all three factory profiles together.
  heightFactor=.500/(.813-deck);
  const fromNorth=-Math.PI/2;
  for (let group=-1;group<=1;group++) {
    const x=2.50*group;
    turn(x,0,144,[[1.143,.061],[1.143,.077,basalt],[1.119,.085,brass],
      [1.091,.085,gold],[1.086,.08,basalt],[.944,.08,dusk],[.6,.08,basalt],
      [.217,.08,iron],[0,.08,basalt]]);
    // Three deep cuts run down to the foundations of each complex.
    for(let wing=0;wing<3;wing++) {
      const base=fromNorth+wing*tau/3;
      const sector=(n,p,gap)=>turn(x,0,n,p,base+gap,base+tau/3-gap);
      sector(48,[[1.067,.075],[1.059,.121,basalt],[1.046,.158,stone],[1.046,.167,amber],
        [1.042,.188,brass],[1.018,.207,pearl],[.943,.207,stone],[.923,.186,brass],[.923,.075,iron]],.038);
      sector(36,[[.86,.075],[.85,.192,iron],[.85,.209,brass],[.85,.215,white],
        [.843,.262,stone],[.816,.277,pearl],[.74,.277,nickel],[.733,.265,brass],[.733,.075,basalt]],.065);
      sector(28,[[.685,.07],[.68,.132,brass],[.672,.148,stone],[.412,.148,iron],[.408,.07,basalt]],.075);
      sector(24,[[.366,.071],[.363,.152,brass],[.357,.175,stone],[.292,.175,nickel],[.287,.07,iron]],.125);
      // Chordal ribs and intermittent light reveal the scale of the ring.
      for(let i=0;i<23;i++) {
        const a=base+.078+i*.088;
        slit(x,0,brass,1.061,.121,1.05,.159,a,.011);
        slit(x,0,i%3?iron:brass,.854,.142,.851,.193,a,.026);
        slit(x,0,brass,.85,.217,.845,.259,a,.019);
      }
      for(let i=0;i<9;i++) {
        const a=base+.079+i*.217, h=.225+(.038*(i%3));
        turn(x,0,3,[[1.022,.206],[1.009,h,iron],[.953,h,i%3===1?gold:nickel],[.945,.206,basalt]],a,a+.177);
        for(let j=0;j<4;j++) {
          const t=a+.031+j*.038;
          slit(x,0,dusk,1.004,h+.001,.966,h+.001,t,.016);
          slit(x,0,brass,1.018,.219,1.013,h,t,.013);
        }
      }
      for(let i=0;i<5;i++) {
        const a=base+.12+i*.381,h=i===2?.366:.313;
        turn(x,0,4,[[.819,.276],[.816,h,brass],[.754,h,pearl],[.751,.276,basalt]],a,a+.314);
        for(let j=0;j<6;j++) {
          const t=a+.036+j*.047;
          slit(x,0,j===2?amber:iron,.823,.282,.82,h-.006,t,.024);
          slit(x,0,nickel,.804,h+.001,.768,h+.001,t,.033);
        }
      }
      for(let i=0;i<15;i++) {
        const angle=base+.07+i*.139;
        strip(1,i%3?white:amber,t=>[
          [...polar(x,0,1.06,angle+t*.048),.123],
          [...polar(x,0,1.06,angle+t*.048),.143]
        ]);
      }
      // Raised bundles arch above the three radial streets.
      for(let j=0;j<3;j++) {
        const r=.887+j*.011;
        pipe(j===1?brass:nickel,.0045,[-.13,-.097,-.065,0,.065,.097,.13].map((da,i)=>
          [...polar(x,0,r,base+da),[.079,.148,.216,.229,.216,.148,.079][i]]));
      }
      // Offset satellite stacks echo the larger central cooling tower.
      for(const slot of [-1,0,1]) {
        const [u,v]=polar(x,0,.548,base+tau/6+slot*.547);
        const r=slot===0?.124:.081, h=slot===0?.568:.397;
        for(let k=0;k<18;k++) {
          const angle=k*tau/18;
          slit(u,v,k%3?nickel:brass,r*.829,.248,r*.801,h-.081,angle,k%3?.066:.12);
          slit(u,v,k%3?iron:gold,r*.88,h-.063,r*.842,h-.02,angle,.052);
        }
        turn(u,v,24,[[r,.14],[r,.211,basalt],[r*.82,.248,brass],[r*.79,h-.081,stone],
          [r*.78,h-.072,amber],[r*.87,h-.062,iron],[r*.83,h-.02,nickel],
          [r*.72,h,gold],[r*.56,h,pearl],[r*.56,h-.022,iron],[0,h-.022,dusk]]);
      }
      for(let j=0;j<4;j++) {
        const a=base+.17+j*.48;
        turn(x,0,3,[[.207,.125],[.203,.415,iron],[.175,.496,brass],[.15,.496,pearl],
          [.15,.125,basalt]],a,a+.235);
      }
    }
    for(let k=0;k<36;k++) {
      const angle=k*tau/36;
      slit(x,0,k%3?nickel:brass,.153,.409,.153,.6,angle,k%3?.034:.109);
      slit(x,0,k%3?gold:white,.115,.718,.101,.792,angle,.062);
      slit(x,0,iron,.155,.627,.155,.665,angle,.084);
      if(k%3===0) {
        slit(x,0,amber,.155,.512,.155,.573,angle,.045);
        turn(x,0,2,[[.167,.396],[.158,.508,nickel],[.151,.514,gold],[.144,.396,iron]],angle-.06,angle+.06);
      }
    }
    turn(x,0,72,[[.271,.074],[.265,.201,iron],[.252,.217,gold],[.234,.217,brass],
      [.207,.248,stone],[.194,.335,basalt],[.151,.4,brass],[.151,.603,stone],
      [.151,.62,white],[.153,.668,nickel],[.142,.692,gold],[.12,.692,pearl],
      [.113,.704,iron],[.113,.714,amber],[.099,.797,brass],[.084,.813,pearl],
      [.05,.813,stone],[.046,.802,brass],[0,.802,white]]);
  }
  finish();
}

function paris(parent,city,radius) {
  const {strip,face,finish}=district(parent,city,radius);
  // Shot 14-09 specifies 35 m high, blank grey blocks. The count,
  // spacing and one-metre fillet are modelling choices. The central
  // intersection stays directly in front of Alpha, 8 km from its foot.
  const count=18, pitch=.055, half=.0175, road=.00125, top=road+.035;
  const edge=count*pitch/2;
  strip(count*4,iron,t=>{
    const x=edge*(2*t-1);
    return [[x,-edge,road],[x,edge,road]];
  });
  // Roll the street plate down to the plain. The former 1.25 m
  // exposed edge was too tall to reach from the connecting road.
  for(const sign of [-1,1]){
    strip(72,iron,t=>{
      const x=(t*2-1)*edge;
      const pair=[[x,sign*edge,road],[x*(1+.012/edge),sign*(edge+.012),-.00005]];
      return sign>0?pair:pair.reverse();
    });
    strip(72,iron,t=>{
      const y=(t*2-1)*edge;
      const pair=[[sign*edge,y,road],[sign*(edge+.012),y*(1+.012/edge),-.00005]];
      return sign<0?pair:pair.reverse();
    });
  }
  // The narrow central groove in each street (14-13 to 14-15).
  for(let i=1;i<count;i++) {
    const c=i*pitch-edge, w=.000025;
    strip(count*4,dusk,t=>{
      const x=(2*t-1)*edge;
      return [[x,c-w,road+.000014],[x,c+w,road+.000014]];
    });
    face(dusk,[[c-w,-edge,road+.000014],[c+w,-edge,road+.000014],
      [c+w,edge,road+.000014],[c-w,edge,road+.000014]]);
  }
  for(let i=0;i<count;i++) for(let j=0;j<count;j++) {
    const x=(i+.5)*pitch-edge, y=(j+.5)*pitch-edge;
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
    function corner(k,d,h){
      const [u,v]=corners[k%4];
      return [x+u*d,y+v*d,h];
    }
    for(let k=0;k<4;k++) {
      // A continuous concave quarter-circle joins each wall to the plain.
      strip(6,0x838782,t=>{
        const angle=t*Math.PI/2;
        const d=half+.001*(1-Math.sin(angle));
        const h=road+.001*(1-Math.cos(angle));
        return [corner(k+1,d,h),corner(k,d,h)];
      });
      face(0x858887,[corner(k,half,road+.001),corner(k+1,half,road+.001),
        corner(k+1,half,top-.00014),corner(k,half,top-.00014)]);
      face(0xb4b5ad,[corner(k,half,top-.00014),corner(k+1,half,top-.00014),
        corner(k+1,half-.00014,top),corner(k,half-.00014,top)]);
    }
    face(0xa8aba5,corners.map((_,k)=>corner(k,half-.00014,top)));
  }
  finish();
}

function london(parent,city,radius) {
  const {turn,pipe,slit,finish}=district(parent,city,radius);
  function tank(x,y,r,h) {
    for(let k=0;k<24;k++){
      slit(x,y,k%3?nickel:iron,r+.001,.058,r+.001,h*.62,k*tau/24,k%3?.03:.073);
      slit(x,y,iron,r+.001,h*.72,r+.001,h*.911,k*tau/24,.052);
    }
    turn(x,y,24,[[r*1.1,-.005],[r*1.1,.036,iron],[r,.058,brass],[r,h*.62,stone],
      [r,h*.68,iron],[r,h*.72,cyan],[r,h*.92,nickel],[r*.88,h,gold],
      [r*.69,h,stone],[r*.67,h-.015,iron],[0,h-.015,basalt]]);
  }
  tank(0,0,.235,.378);
  turn(0,0,64,[[.793,-.01],[.789,.015,iron],[.777,.017,brass],[.77,.013,basalt],
    [.754,.013,cyan],[.749,.012,brass],[.532,.012,basalt],[.25,.012,basalt],[0,.012,iron]]);
  for (let i=0;i<6;i++) {
    const angle=i*tau/6;
    const [x,y]=polar(0,0,.586,angle);
    tank(x,y,.143,.237);
    for(const s of [-1,1]) {
      const point=(r,h)=>[...polar(-s*.037*Math.sin(angle),s*.037*Math.cos(angle),r,angle),h];
      pipe(s===1?brass:nickel,.016,[point(.15,.263),point(.282,.263),
        point(.309,.244),point(.309,.128),point(.328,.11),point(.516,.11)]);
    }
    pipe(nickel,.023,Array.from({length:5},(_,k)=>[
      ...polar(0,0,.586,angle+k*tau/24),.079
    ]));
  }
  finish();
}

export function settlements(interior, data) {
  const north=data.projection.referenceRadius;
  newYork(interior,data.island,north+data.sea.northCliff);
  for (const city of data.cities) {
    if(city.id==='paris') paris(interior,city,north);
    if(city.id==='london') london(interior,city,north);
  }
}
