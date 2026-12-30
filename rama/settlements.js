import {rome,beijing} from './terraces.js';
import {moscow,tokyo} from './spires.js';
import {quays} from './quays.js';
import * as THREE from './vendor/three.module.min.js';

// Distances in km. Local triples = [distance east, distance south, height].
// Form the streets and roofs in the same projection as the unrolled chart,
// then wrap every vertex, including each tower and every segment of the quay.
const tau = 2 * Math.PI;
const stone = 0xc8c2ae, pearl = 0xeae4cc, iron = 0x485056, basalt = 0x26333a;
const brass = 0xb08a54, gold = 0xe3bb76, nickel = 0x808886;
const amber = 0xffcd77, white = 0xfff2cc, cyan = 0xb1eff4;
const palette = new Map();
const color = key => {
  if (!palette.has(key)) palette.set(key, new THREE.Color(key).toArray());
  return palette.get(key);
};
const ceramic=0xa6adb0, ceramicShade=0x919b9e, pewter=0x847e71;
const polar = (x, y, r, a) => [x + r*Math.cos(a), y + r*Math.sin(a)];

export function district(parent, feature, radius, height=h=>h) {
  const meshData = Array.from({length:4}, () => ({positions:[], colors:[], indices:[]}));
  function pool(c) {
    if(c===0xbd9c65)return meshData[3];
    if (c===amber || c===white || c===cyan) return meshData[2];
    return meshData[c===brass || c===gold || c===nickel ? 1 : 0];
  }
  function world([x,y,h]) {
    const a=(feature.x+x)/8, r=radius-height(h);
    return [feature.z+y-20, r*Math.cos(a), r*Math.sin(a)];
  }
  function vertex(b,p,c) {
    b.positions.push(...world(p));
    b.colors.push(...color(p[3]??c));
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
  function turn(x,y,n,profile,start=0,end=tau,aspect=1,endTint=iron,rounded=false) {
    // Ease the four exposed vertical edges of each open ring. Two
    // short chords approximate a metre-radius shoulder. Keep the long
    // chords between them in place, including the two palm contacts.
    const steps=rounded?n+4:n;
    const middle=(profile[0][0]+profile.at(-1)[0])*.5;
    function section(j,[r,h]){
      let a;
      if(rounded&&(j<=2||j>=steps-2)){
        const phi=Math.min(j,steps-j)*Math.PI/4;
        const arc=.0011*(1-Math.cos(phi));
        a=j<=2?start+arc:end-arc;
        r+=.001*(1-Math.sin(phi))*Math.sign(middle-r);
      }else a=start+(end-start)*((rounded?j-2:j)/n);
      return [x+r*Math.cos(a),y+aspect*r*Math.sin(a),h];
    }
    for(let i=1;i<profile.length;i++) {
      const row=profile[i],c=row[2];
      if(feature.id==='new-york'&&profile[i+1]?.[2]===c&&
          (c===ceramic||c===ceramicShade||c===pearl||c===nickel)){
        // Smooth the contiguous folds as one skin. Share the vertices
        // between adjacent rows so there is no hard line in the normal.
        const b=pool(c),first=i-1;
        while(profile[i+1]?.[2]===c)i++;
        const stride=i-first+1;
        for(let j=0;j<=steps;j++){
          for(let k=first;k<=i;k++){
            const m=b.positions.length/3;
            vertex(b,section(j,profile[k]),c);
            if(j&&k>first)b.indices.push(m-stride-1,m-stride,m-1,m-1,m-stride,m);
          }
        }
      }else strip(steps,c,t=>{
        const j=Math.round(t*steps);
        return [section(j,profile[i-1]),section(j,row)];
      });
    }
    if(end-start<tau-1e-6) {
      // A chamfered sector can have a concave profile. A fan here would
      // leave spurious caps across the narrow openings into an avenue.
      const shape=profile.map(([r,h])=>new THREE.Vector2(r,h));
      for(const [i,j,k] of THREE.ShapeUtils.triangulateShape(shape,[])){
        face(endTint,[i,j,k].map(q=>section(0,profile[q])));
        face(endTint,[k,j,i].map(q=>section(steps,profile[q])));
      }
    }
  }
  function pipe(c,r,path,segments=path.length*3) {
    const b=pool(c), start=b.positions.length/3;
    const curve=new THREE.CatmullRomCurve3(path.map(p=>new THREE.Vector3(...world(p))));
    const tube=new THREE.TubeGeometry(curve,segments,r,8,false);
    const pos=tube.attributes.position;
    for(let i=0;i<pos.count;i++) {
      b.positions.push(pos.getX(i),pos.getY(i),pos.getZ(i));
      b.colors.push(...color(c));
    }
    for(const idx of tube.index.array) b.indices.push(start+idx);
    tube.dispose();
  }
  // Sweep both wall returns into the same skin as the high crossing.
  // The centre line starts 16 m inside one drum and ends 17 m inside
  // the other. Only bury the first and last section. At the inner wall
  // adjacent conduits have just 7.66 m between their centres.
  const sides=12;
  function conduit(c,path){
    const b=pool(c);
    const curve=new THREE.CatmullRomCurve3(path.map(p=>new THREE.Vector3(...world(p))));
    const length=curve.getLength()*1000;
    // Metres from the wall, radius in metres, metal tint. A tapered
    // shoulder folds into a dark throat before meeting the plain tube.
    const lip=[[-1.2,3.75,basalt],[.72,3.75,0x20292e],[1.18,3.76,0xc2c6b8],
      [3.56,3.67,0x586769],[3.93,3.34,0x131e23],[4.63,3.54,0xb3b6a8],[5.7,3.4,c]];
    const rows=lip.map(([d,r,tint])=>[16+d,r,tint]);
    for(let i=1;i<7;i++)rows.push([21.7+(length-44.4)*i/7,3.4,c]);
    for(let i=lip.length-1;i>=0;i--){
      const [d,r,tint]=lip[i];
      rows.push([length-17-d,r,tint]);
    }
    const first=b.positions.length/3;
    for(const [d,r,tint] of rows){
      const axis=curve.getTangentAt(d/length),p=curve.getPointAt(d/length);
      const side=new THREE.Vector3().crossVectors(axis,new THREE.Vector3(0,-p.y,-p.z)).normalize();
      const top=new THREE.Vector3().crossVectors(side,axis);
      const start=b.positions.length/3;
      // Store the arc on a common 60 m span and the azimuth in one
      // word. The 2 m bias reserves zero for the rest of the metal.
      const along=60*(d-16)/(length-33);
      (b.rows??=[]).push(start,Math.round((along+2)*64)*16);
      for(let j=0;j<sides;j++){
        const a=tau*j/sides;
        const q=p.clone().addScaledVector(top,r*.001*Math.cos(a)).addScaledVector(side,r*.001*Math.sin(a));
        b.positions.push(q.x,q.y,q.z);
        b.colors.push(...color(tint));
        if(start===first)continue;
        // Share the wrap seam to keep normals continuous in raking light.
        const u=start+j,v=start+(j+1)%sides;
        b.indices.push(u-sides,v-sides,u,u,v-sides,v);
      }
    }
  }
  // Keep soft metal, stone and luminaires batched separately per city for culling.
  function finish() {
    const group=new THREE.Group();
    group.name=feature.id;
    meshData.forEach(({positions,colors,indices,rows},batch)=>{
      if (!positions.length) return;
      const geometry=new THREE.BufferGeometry();
      geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
      geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      if(rows){
        const turn=new Uint16Array(positions.length/3);
        for(let i=0;i<rows.length;i+=2){
          for(let j=0;j<sides;j++)turn[rows[i]+j]=rows[i+1]+j;
        }
        geometry.setAttribute('aConduit',new THREE.BufferAttribute(turn,1));
      }
      geometry.setIndex(indices);
      geometry.computeVertexNormals();
      geometry.computeBoundingSphere();
      const material=batch===2 ? new THREE.MeshBasicMaterial({vertexColors:true}) :
        new THREE.MeshStandardMaterial({
          vertexColors:true, roughness:batch===1?.4:.72, metalness:batch===1?.46:.1,
          emissive:batch===1?0x211c12:0x101518
        });
      if(rows)material.userData.turned=true;
      const mesh=new THREE.Mesh(geometry,material);
      mesh.userData.district=feature.id;
      if(feature.id==='new-york')material.userData.origin=feature.x;
      mesh.name=feature.id+'-'+['stone','metal','lights','paving'][batch];
      group.add(mesh);
    });
    parent.add(group);
  }
  // The cylinder is invariant along its axis. Bake identical street
  // rows with translations, without reprojecting every bevel and fillet.
  function repeatStone(n,step,draw){
    const {positions:p,colors:c,indices:f}=meshData[0];
    const a=p.length,b=f.length;
    draw();
    const end=p.length,stop=f.length;
    for(let i=1;i<n;i++){
      const offset=(p.length-a)/3;
      for(let j=a;j<end;j+=3){
        p.push(p[j]+i*step,p[j+1],p[j+2]);
        c.push(c[j],c[j+1],c[j+2]);
      }
      for(let j=b;j<stop;j++)f.push(f[j]+offset);
    }
  }
  return {turn,strip,slit,block,face,pipe,conduit,finish,repeatStone};
}

// 23-47 to 23-49: broad empty aprons with long, closed half-round roofs.
// The barrel axes run along the island. Subdivide so that roofs and their
// bases follow the local curvature instead of spanning it with flat chords.
function islandEdge({strip,face,turn,pipe},deck){
  function vault(u,v,length,r){
    const point=(t,a)=>[u+length*(t-.5),v+r*Math.cos(a),deck-.001+r*Math.sin(a)];
    for(let j=0;j<28;j++){
      const a=j*Math.PI/28,b=(j+1)*Math.PI/28;
      strip(14,j===1||j===26?nickel:0x8e9ca0,t=>[point(t,b),point(t,a)]);
    }
    for(let k=0;k<2;k++){
      const end=Array.from({length:29},(_,i)=>point(k,i*Math.PI/28));
      face(ceramicShade,k?end:end.reverse());
    }
  }
  for(const s of [-1,1]){
    // Beyond the last ring the plan narrows sharply. The three vaults
    // on each end fit well within the real ellipse, including the tips.
    for(let i=-1;i<=1;i++)vault(s*4.039,.24*i,.625,.087);
    for(const side of [-1,1]){
      vault(s*1.245,side*1.08,.461,.065);
      for(let i=0;i<3;i++){
        const x=1.25*s,y=side*(.41+i*.213);
        const r=.106+i*.022,h=[.233,.185,.144][i];
        turn(x,y,32,[[r,deck-.004],[r,deck+.007,iron],[r-.004,deck+.011,brass],
          [r-.006,h-.016,0x768d96],[r-.012,h-.01,brass],[r-.016,h,nickel],[0,h,stone]],0,tau,.68);
      }
      // The paired manifolds meet the vessels, above head height.
      for(const shift of [-.02,.02]){
        pipe(iron,.006,Array.from({length:7},(_,i)=>
          [s*1.25+shift,side*(.41+i*.071),.117+.01*Math.sin(i*Math.PI/3)]));
      }
    }
  }
}

function newYork(parent,island,radius) {
  // The sea-level datum is inferred. Shot 22-73 fixes the 10 m crest and
  // 20 m descent to street level. Keep the crest width in physical metres,
  // including at the narrow ends where a scaled ellipse would be too wide.
  const deck=.067, crest=deck+.020, width=.010;
  let heightFactor=1;
  const kit=district(parent,island,radius,
    h=>deck+(h-deck)*heightFactor);
  const {turn,strip,pipe,block,finish}=kit;
  const a=island.length/2, b=island.width/2, metric=(radius-crest)/8;
  const segments=1536;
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
  strip(segments/2,0xbd9c65,t=>[bank(t*Math.PI,width+.001,deck),bank(-t*Math.PI,width+.001,deck)]);

  quays(kit);
  islandEdge(kit,deck);
  // Leave the deck at street level throughout, including the entrances
  // to each ring. A solid drum here would put a wall across every route.
  // The text gives only an order of magnitude. Set the tallest roof
  // 500 m above the city and scale all three factory profiles together.
  heightFactor=.500/(.813-deck);
  const fromNorth=-Math.PI/2;
  for (let group=-1;group<=1;group++) {
    const x=2.50*group;
    // Three deep cuts run down to the foundations of each complex.
    for(let wing=0;wing<3;wing++) {
      const base=fromNorth+wing*tau/3;
      // The three long radial avenues are open across the full width.
      // Shorter spokes connect the outer two arcs at intermediate points.
      const third=tau/3;
      for(let j=0;j<4;j++){
        const a=base+j*third/4+(j?.012:.038);
        const b=base+(j+1)*third/4-(j===3?.038:.012);
        const h=j%3===0?.207:.191;
        // Keep the cylinders at the street exactly on the surveyed
        // chords. The skin folds inward only above the explorers.
        turn(x,0,20,[[1.062,.062],[1.062,.073,ceramic],[1.06,.079,ceramic],[1.059,h-.023,ceramic],
          [1.057,h-.014,ceramic],[1.055,h-.011,nickel],[1.046,h-.007,pewter],[1.042,h,stone],
          [.944,h,stone],[.933,h-.007,nickel],[.925,h-.016,pewter],[.923,h-.029,ceramicShade],
          [.923,.080,ceramicShade],[.921,.075,ceramicShade],[.921,.06,ceramicShade]],a,b,1,ceramicShade,true);
        const innerA=a+(j?.004:.027),innerB=b-(j===3?.027:.004);
        turn(x,0,16,[[.861,.06],[.861,.074,ceramic],[.86,.08,ceramic],[.858,.19,ceramic],
          [.854,.209,nickel],[.852,.211,pewter],[.848,.262,stone],[.832,.274,stone],[.816,.277,pearl],
          [.74,.277,nickel],[.733,.265,pewter],[.733,.078,ceramicShade],[.732,.06,ceramicShade]],
          innerA,innerB,1,ceramicShade,true);
      }
      turn(x,0,36,[[.366,.06],[.366,.071,iron],[.363,.152,0x73878f],[.357,.175,stone],
        [.292,.175,nickel],[.287,.07,iron],[.287,.06,basalt]],base+.125,base+third-.125);
      // The two sets of raised backs turn over in broad uninterrupted
      // arcs, with a smaller return inside. Their bases sink into the
      // lower roof, even where its chord and the crown do not coincide.
      for(let j=0;j<4;j++){
        const span=third/4;
        for(let i=0;i<2;i++){
          const a=base+j*span+.070+i*.197,b=a+.184;
          const h=.226+.034*((i+2*j)%3);
          turn(x,0,8,[[1.026,.188],[1.021,h-.016,ceramicShade],[1.016,h-.005,pewter],
            [1.006,h,stone],[.967,h,i?stone:ceramic],[.955,h-.004,nickel],
            [.945,.188,ceramicShade]],a,b,1,pewter);
        }
        const u=base+j*span+.084;
        const h=j===2?.366:.313;
        turn(x,0,10,[[.821,.27],[.82,h-.017,ceramicShade],[.814,h-.006,nickel],
          [.8,h,stone],[.769,h,pearl],[.755,h-.007,pewter],[.751,.27,ceramicShade]],
          u,u+.35,1,ceramicShade);
        // Triple conduits cross the road between the first two rings.
        const centre=base+(j+.5)*span;
        for(const k of [-1,0,1]){
          const a=centre+.009*k;
          kit.conduit(k?nickel:brass,[[.843,.146],[.862,.146],[.89,.152],[.923,.146],[.94,.146]]
            .map(([r,h])=>[...polar(x,0,r,a),h]));
        }
      }
      // Offset satellite stacks echo the larger central cooling tower.
      for(const slot of [-1,0,1]) {
        const [u,v]=polar(x,0,.548,base+tau/6+slot*.547);
        const r=slot===0?.124:.081, h=slot===0?.568:.397;
        // A swept shoulder and a closed, dished cap. No cuts through
        // the shell, no active lighting on the dormant vessels.
        turn(u,v,32,[[r*1.08,.061],[r*1.08,.072,ceramicShade],[r*1.045,.076,ceramicShade],
          [r,.093,ceramicShade],[r,.211,ceramic],[r*.93,.232,nickel],
          [r*.82,.248,pewter],[r*.79,h-.081,stone],[r*.78,h-.072,pewter],
          [r*.87,h-.062,iron],[r*.83,h-.02,nickel],[r*.795,h-.009,stone],
          [r*.72,h,stone],[r*.56,h,pearl],[r*.48,h-.009,pewter],
          [r*.38,h-.016,iron],[0,h-.022,ceramicShade]]);
      }
      for(let j=0;j<4;j++) {
        const a=base+.17+j*.48;
        turn(x,0,3,[[.207,.125],[.203,.415,iron],[.175,.496,brass],[.15,.496,pearl],
          [.15,.125,basalt]],a,a+.235);
      }
    }
    const footing=[[.271,.06],[.271,.074,iron],[.265,.201,0x75878f],[.252,.217,gold],
      [.234,.217,brass],[.207,.248,stone],[.194,.335,basalt],[.151,.4,brass]];
    // The square central tower and twin spherical vessels are most
    // legible in silhouette from the north. Keep the avenues below open.
    if(group===0){
      turn(x,0,72,footing);
      block(0,0,.316,.316,.393,.674,stone,nickel);
      kit.face(iron,[[-.158,-.158,.393],[-.158,.158,.393],[.158,.158,.393],[.158,-.158,.393]]);
      block(0,0,.296,.296,.674,.691,iron,brass);
      block(0,0,.288,.288,.691,.795,nickel,brass);
      block(0,0,.281,.281,.795,.813,pearl,stone);
      for(const s of [-1,1]){
        for(let k=-4;k<=4;k++){
          block(.035*k,s*.158,.005,.006,.42,.67,k%4?nickel:brass,gold);
          block(s*.158,.035*k,.006,.005,.42,.67,k%4?nickel:brass,gold);
        }
        const u=.523*s,v=-.115;
        // Compensate for the vertical scaling of this district.
        const globe=Array.from({length:25},(_,i)=>{
          const a=(i/24-.5)*Math.PI;
          return [.124*Math.cos(a),.52+.12*Math.sin(a)/heightFactor,
            i===12?brass:i===13?iron:i<6?nickel:pearl];
        });
        turn(u,v,36,globe);
        for(const j of [-1,0,1]){
          const h=.44+j*.045;
          pipe(j?nickel:brass,.012,[[.145*s,j*.047,h],[.29*s,j*.047,h],
            [.36*s,v+j*.05,h+.026],[u,v+j*.05,h+.025]]);
        }
        pipe(nickel,.019,[[u,v,.39],[u,v,.26],[.43*s,v,.15],[.33*s,v,.144]]);
      }
      continue;
    }
    for(let k=0;k<12;k++) {
      const angle=k*tau/12;
      turn(x,0,2,[[.167,.396],[.158,.508,nickel],[.151,.514,gold],[.144,.396,iron]],angle-.06,angle+.06);
    }
    turn(x,0,72,[...footing,[.151,.603,stone],
      [.151,.62,pewter],[.153,.668,nickel],[.142,.692,gold],[.12,.692,pearl],
      [.113,.704,iron],[.113,.714,pewter],[.099,.797,brass],[.084,.813,pearl],
      [.05,.813,stone],[.046,.802,brass],[0,.802,nickel]]);
  }
  finish();
}

function paris(parent,city,radius) {
  const {strip,face,finish,repeatStone}=district(parent,city,radius);
  // Work in metres down to the small bevels on the lips of the grooves.
  // Each 55 m cell includes one sealed 35 m cube and four half streets.
  const n=18,pitch=55,mid=pitch/2,edge=n*mid,street=1.25;
  const wall=10,fillet=.23,toe=wall-fillet,slot=.025,bed=-.032;
  const pavement=0x747977,foot=0x656967,grey=0x858887;
  const point=(x,y,h,c)=>[x/1000,y/1000,(street+h)/1000,c];

  // The dark channel floor also backs the seams under the curved plate.
  strip(n*8,0x141c20,t=>{
    const x=edge*(2*t-1);
    return [point(x,-edge,bed),point(x,edge,bed)];
  });
  // Match the deck's chord endpoints where it slopes down to the plain.
  for(const sign of [-1,1]){
    strip(n*4,pavement,t=>{
      const i=Math.round(t*n*4);
      const x=Math.floor(i/4)*pitch+[0,toe,mid,pitch-toe][i%4]-edge;
      const pair=[point(x,sign*edge,0),point(x*(1+12/edge),sign*(edge+12),-1.3)];
      return sign>0?pair:pair.reverse();
    });
    strip(n*4,pavement,t=>{
      const y=(t*2-1)*edge;
      const pair=[point(sign*edge,y,0),point(sign*(edge+12),y*(1+12/edge),-1.3)];
      return sign<0?pair:pair.reverse();
    });
  }

  // Build one quarter of each block from the nearest crossroads. All
  // branches end at the foot of a fillet; there are no doors or fixtures.
  function quarter(i,j,sx,sy){
    // Resolve the small lips and wall curvature at close range along
    // the expedition's central avenue. Every lane has the same clear cut.
    const detail=i===n/2||i===n/2-1;
    const ix=sx>0?i:i+1,iy=sy>0?j:j+1,u=ix*pitch-edge,v=iy*pitch-edge;
    const gx=ix===0||ix===n?0:slot,gy=iy===0||iy===n?0:slot;
    const pos=(x,y,h,c)=>point(u+sx*x,v+sy*y,h,c);
    const mirrored=sx!==sy;
    const plate=[pos(gx,gy,0),pos(toe,gy,0),pos(toe,toe,0,foot),pos(gx,toe,0)];
    face(pavement,mirrored?plate.reverse():plate);
    // Both street directions use the same section. Reflect the winding
    // with the coordinates, so every top and recess is solid from above.
    for(const swap of [false,true]){
      const a=swap?gy:gx, b=swap?gx:gy;
      const p=swap?(x,y,h,c)=>pos(y,x,h,c):pos;
      const flip=swap!==mirrored;
      const panel=(c,A,B,C,D)=>face(c,flip?[D,C,B,A]:[A,B,C,D]);
      panel(pavement,p(toe,b,0),p(mid-b,b,0),p(mid-b,toe,0,foot),p(toe,toe,0,foot));
      if(b){
        // 14-13 to 14-15: empty 50 mm slots with a turned-in edge.
        // Mitre the inside corners at the cross and at the branch.
        const lip=(inset,h)=>{
          const d=b-inset;
          return [p(a?a-inset:0,d,h),p(toe,d,h),p(mid-d,d,h),p(mid-d,toe,h)];
        };
        const band=(c,lo,hi)=>{
          strip(3,c,t=>{
            const k=Math.round(t*3);
            return flip?[hi[k],lo[k]]:[lo[k],hi[k]];
          });
        };
        const bevel=detail?.004:0;
        const shoulder=lip(bevel,-bevel);
        if(detail)band(0x939591,shoulder,lip(0,0));
        // Carry the sides through the bed to cover its chord deviation.
        band(0x30383b,lip(bevel,bed-.006),shoulder);
        panel(0x343c3d,p(mid-b,toe,bed-.006),p(mid,toe,bed-.006),p(mid,toe,0),p(mid-b,toe,0));
      }
      // Split transverse walls at the midpoint to match the deck chords.
      // Axial walls are straight and only need one strip across both halves.
      if(swap&&sy<0)continue;
      const end=d=>swap?pitch-d:mid;
      strip(detail?13:4,foot,t=>{
        const angle=t*Math.PI/2;
        const d=toe+fillet*Math.sin(angle),h=fillet*(1-Math.cos(angle));
        const pair=[p(end(d),d,h),p(d,d,h)];
        return flip?pair.reverse():pair;
      });
      panel(grey,p(wall,wall,fillet,foot),p(end(wall),wall,fillet,foot),
        p(end(wall),wall,34.86),p(wall,wall,34.86));
      panel(0xb4b5ad,p(wall,wall,34.86),p(end(wall),wall,34.86),
        p(end(wall+.14),wall+.14,35),p(wall+.14,wall+.14,35));
    }
    if(sy<0)return;
    const q=wall+.14;
    const roof=[pos(q,q,35),pos(mid,q,35),pos(mid,pitch-q,35),pos(q,pitch-q,35)];
    face(0xa8aba5,mirrored?roof.reverse():roof);
  }
  function row(j){
    for(let i=0;i<n;i++) for(const sx of [-1,1]) for(const sy of [-1,1])quarter(i,j,sx,sy);
  }
  row(0);
  repeatStone(n-2,pitch/1000,()=>row(1));
  row(n-1);
  finish();
}

function london(parent,city,radius) {
  const {turn,pipe,slit,finish}=district(parent,city,radius);
  function tank(x,y,r,h) {
    for(let k=0;k<24;k++){
      slit(x,y,k%3?nickel:iron,r+.001,.058,r+.001,h*.62,k*tau/24,k%3?.03:.073);
      slit(x,y,iron,r+.001,h*.72,r+.001,h*.911,k*tau/24,.052);
    }
    turn(x,y,60,[[r*1.1,-.005],[r*1.1,.002,iron],[r*1.08,.007,nickel],
      [r*1.075,.013,brass],[r*1.07,.017,basalt],[r*1.07,.036,0x60737f],[r,.058,brass],[r,h*.62,stone],
      [r,h*.68,iron],[r,h*.72,cyan],[r,h*.92,nickel],[r*.88,h,gold],
      [r*.69,h,stone],[r*.67,h-.015,iron],[0,h-.015,basalt]]);
  }
  // A low circular building receives a row of bent pipes (16-23).
  // The crew's idea that this could be a pumping station is unconfirmed.
  turn(-.998,0,60,[[.148,-.003],[.148,.009,iron],[.144,.012,nickel],
    [.141,.014,brass],[.141,.046,stone],[.14,.047,cyan],[.138,.051,basalt],
    [.13,.057,nickel],[.113,.057,brass],[.11,.055,iron],[.092,.055,pearl],
    [.089,.048,basalt],[.066,.048,iron],[.064,.06,nickel],[0,.06,stone]]);
  for(let j=-2;j<=2;j++){
    const y=j*.033;
    pipe(j===0?brass:nickel,.011,[[.674,.099],[.767,.099],
      [.800,.089],[.826,.043],[.853,.033],[.906,.033]].map(([x,h])=>[-x,y,h]));
  }
  tank(0,0,.235,.378);
  for(let i=0;i<3;i++){
    const a=i*tau/3;
    for(const j of [-1,0,1]){
      const b=a+j*.41,x=.107*Math.cos(b),y=.107*Math.sin(b);
      turn(x,y,24,[[.019,.361],[.019,.39,iron],[.016,.392,brass],
        [.016,.397,nickel],[.012,.397,stone],[.011,.38,iron],[0,.38,basalt]]);
    }
  }
  // The paired feeds cross the street well above head height. The
  // cylinders stand on the plain itself, with a walkable central axis.
  for (let i=0;i<6;i++) {
    const angle=i*tau/6;
    const [x,y]=polar(0,0,.586,angle);
    tank(x,y,.143,.237);
    for(const sign of [-1,1]){
      const off=angle+sign*.285;
      const [u,v]=polar(0,0,.74,off);
      const [p,q]=polar(0,0,.86,off);
      turn(u,v,28,[[.057,-.003],[.057,.008,basalt],[.053,.012,brass],
        [.053,.105,0x80949a],[.052,.107,amber],[.052,.116,nickel],
        [.049,.12,brass],[.034,.12,iron],[.032,.113,nickel],[0,.113,basalt]]);
      turn(p,q,24,[[.035,-.003],[.035,.032,iron],[.031,.038,brass],
        [.031,.067,nickel],[.023,.071,stone],[0,.071,basalt]]);
      pipe(iron,.011,[[x,y,.092],[u,v,.082],[p,q,.044]]);
    }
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
  const studies={rome,beijing,moscow,tokyo};
  const south=north+data.sea.northCliff-data.sea.southCliff;
  for (const city of data.cities) {
    const radius=city.z<data.sea.centerZ?north:south;
    if(city.id==='paris')paris(interior,city,radius);
    else if(city.id==='london')london(interior,city,radius);
    else{
      const kit=district(interior,city,radius);
      studies[city.id](kit);
      kit.finish();
    }
  }
}
