import * as THREE from 'three';

// Store fractional thread coverage in alpha. Mip levels average the strands
// into a dark scrim when the individual openings are smaller than a pixel.
function chairMeshMaterial() {
  const n = 64, rgba = new Uint8Array(n * n * 4);
  const smooth = (t) => { t = Math.max(0,Math.min(1,t)); return t*t*(3-2*t); };
  const strand = (t) => 1 - smooth((Math.abs(t - Math.round(t)) - .13) / .11);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u=(x+.5)/n, v=(y+.5)/n;
    const warp=strand(u+v), weft=strand(u-v);
    const coverage=1-(1-warp)*(1-weft);
    const shade=Math.round(53 + 14*warp + 4*weft);
    const i=(y*n+x)*4;
    rgba.set([shade,shade+2,shade+3,Math.round(255*(.22+.75*coverage))],i);
  }
  const map = new THREE.DataTexture(rgba,n,n);
  map.name = 'Diamond office mesh';
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.anisotropy = 4;
  map.generateMipmaps = true; map.needsUpdate = true;
  return new THREE.MeshStandardMaterial({
    name:'Left office chair open weave', map, transparent:true, depthWrite:false,
    side:THREE.DoubleSide, forceSinglePass:true, roughness:.94,
  });
}

function chairBack(p, { cable }) {
  const vertex = (u,v) => {
    const side = 2 * u - 1;
    const width = .176 + .047 * Math.sin(Math.PI * (.07 + .88*v));
    const crown = (.018 * v ** 3 + .012 * (1-v) ** 4) * Math.abs(side) ** 5;
    return [side * width,.46 + .438*v - crown*v + crown*(1-v),
      -.175 - .070*v + .036*side*side + .019*Math.sin(v*Math.PI*2)];
  };
  const pos=[], uv=[], tris=[], cols=18, rows=20;
  for(let j=0;j<=rows;j++) for(let i=0;i<=cols;i++) {
    const u=i/cols, v=j/rows;
    pos.push(...vertex(u,v)); uv.push(u*40,v*40);
    if(i<cols && j<rows) {
      const a=j*(cols+1)+i;
      tris.push(a,a+1,a+cols+1,a+1,a+cols+2,a+cols+1);
    }
  }
  const geom=new THREE.BufferGeometry();
  geom.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geom.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geom.setIndex(tris); geom.computeVertexNormals();
  p.add(new THREE.Mesh(geom,chairMeshMaterial()));
  for(const side of [0,1]) cable(p,Array.from({length:11},(_,i)=>vertex(side,i/10)),.007,'graphite',18);
  for(const edge of [0,1]) cable(p,Array.from({length:11},(_,i)=>vertex(i/10,edge)),.007,'graphite',18);
}

// An indexed skin preserves the silhouette of cloth at viewing distance and the hem up close.
function surface(parent, columns, rows, point, finish, kit, reverse=false) {
  const positions=[], uvs=[], indices=[];
  for (let j=0;j<=rows;j++) for (let i=0;i<=columns;i++) {
    const u=i/columns, v=j/rows;
    positions.push(...point(u,v)); uvs.push(u,v);
    if (j===rows || i===columns) continue;
    const a=j*(columns+1)+i, b=a+1, c=a+columns+1, d=c+1;
    indices.push(...(reverse ? [a,c,b,b,c,d] : [a,b,c,b,d,c]));
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices); geometry.computeVertexNormals();
  if (typeof finish==='string') return kit.mesh(parent,geometry,finish);
  const m=new THREE.Mesh(geometry,finish); parent.add(m); return m;
}

function seatGarment(p,kit) {
  const {cable,oval}=kit;
  // The middle rests on the cushion. The loose front edge falls over its piping.
  function fabric(u,v) {
    const s=2*u-1, fall=Math.max(0,(v-.67)/.33);
    const wave=Math.sin(13*u+2.2*v)+.35*Math.sin(29*u-2*v);
    const y=.484+.031*Math.sin(Math.PI*v)+.011*wave-.155*fall*fall;
    const z=-.1+.46*v-.133*fall+.015*Math.cos(7*u+.7)*v;
    return [.01+s*(.134+.033*Math.sin(2.4*v))-.038*v, y, z];
  }
  surface(p,26,16,fabric,'ink',kit,true);
  const hem=Array.from({length:20},(_,i)=>fabric(i/19,.983));
  cable(p,hem,.0018,'iron',26);
  oval(p,.073,.49,-.039,.112,.031,.079,'iron');
  const sleeve=(u,v)=>{
    const s=2*u-1;
    return [.155-.232*v+.012*s,.51+.014*Math.sin(Math.PI*v)+.008*Math.cos(Math.PI*s)-.013*v,
      .08-.111*v+s*(.035+.018*v)];
  };
  surface(p,8,15,sleeve,'charcoal',kit,true);
}

function chairPouch(p,kit) {
  const {group,roundBlock,box,cable}=kit;
  const pouch=group(p,-.10,.50,-.01,-.10);
  pouch.rotation.x=-.38; pouch.rotation.z=.13;
  const film=new THREE.MeshStandardMaterial({
    name:'Office chair pouch · folded clear film',color:'#d4e2de',roughness:.23,
    transparent:true,opacity:.26,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,
  });
  const front=(u,v)=>{
    const s=2*u-1, rim=Math.sin(Math.PI*u);
    const crease=.004*Math.cos(13*u+v*8)*Math.sin(Math.PI*v);
    return [s*(.086+.005*v)+.005*Math.sin(4*v),.176*v+.002*Math.cos(11*u),
      .003+rim*(.022+.003*Math.sin(7*v))*(1-.8*v**6)+crease];
  };
  const back=(u,v)=>{const [x,y,z]=front(u,v); return [x,y,-z*.5];};
  surface(pouch,12,9,front,film,kit); surface(pouch,12,9,back,film,kit,true);
  for(const edge of [0,1]){
    surface(pouch,2,9,(u,v)=>{const a=front(edge,v),b=back(edge,v);
      return [a[0]+.002*Math.sin(Math.PI*u),a[1],a[2]*(1-u)+b[2]*u];},film,kit);
    cable(pouch,Array.from({length:7},(_,i)=>front(edge,i/6)),.0009,'#a6b0ad',9);
  }
  for(const y of [.92,.968]){
    cable(pouch,Array.from({length:9},(_,i)=>front(i/8,y)),.0009,'#bdc9c5',10);
  }
  roundBlock(pouch,0,.109,.003,.131,.081,.022,.009,'iron').rotation.z=.09;
  box(pouch,.026,.11,.017,.021,.012,.001,'paper').rotation.z=.09;
  for(let i=0;i<3;i++){
    const points=Array.from({length:18},(_,j)=>{const a=j/17*2*Math.PI;
      return [-.015+.034*Math.cos(a)+.004*i,.04+.019*Math.sin(a)-.002*i,.012+i*.002];});
    cable(pouch,points,.0018,'cotton',19);
  }
}

export function addLeftTaskChair(scene, kit) {
  const { group,roundBlock,rod,can,cable }=kit;
  const chair=group(scene,-1.01,0,-1.82,1.03);
  const ivory='#d7dbd4', rubber='#292b2b';
  can(chair,0,.21,0,.027,.27,'silver');
  can(chair,0,.277,0,.038,.134,'charcoal');
  can(chair,0,.102,0,.05,.065,ivory);
  for(let i=0;i<5;i++) {
    const spoke=group(chair,0,0,0,i*2*Math.PI/5+.18);
    cable(spoke,[[0,.116,0],[0,.105,.083],[0,.085,.171],[0,.064,.247]],.016,ivory,12);
    rod(spoke,[0,.065,.243],[0,.034,.249],.012,ivory);
    for(const side of [-1,1]) {
      const wheel=can(spoke,side*.012,.028,.25,.026,.017,rubber);
      wheel.rotation.z=Math.PI/2;
      const hub=can(spoke,side*.022,.028,.25,.013,.003,ivory);
      hub.rotation.z=Math.PI/2;
    }
  }
  roundBlock(chair,0,.402,-.002,.356,.043,.35,.028,ivory);
  const seat=roundBlock(chair,0,.443,0,.40,.063,.40,.035,'iron');
  seat.scale.y=.94;
  for(const side of [-1,1]) {
    cable(chair,[[side*.157,.40,.061],[side*.202,.431,.045],[side*.217,.542,-.053],[side*.219,.595,-.066]],.012,ivory);
    const arm=group(chair,side*.219,.597,-.065);
    arm.rotation.x=side<0 ? -1.19 : -.03;
    roundBlock(arm,0,0,.083,.044,.021,.19,.01,ivory);
    const pivot=can(chair,side*.219,.595,-.066,.013,.042,ivory);
    pivot.rotation.z=Math.PI/2;
    cable(chair,[[side*.134,.40,-.081],[side*.171,.451,-.199],[side*.159,.55,-.208],[side*.118,.644,-.224]],.013,ivory);
  }
  chairBack(chair,kit);
  seatGarment(chair,kit);
  chairPouch(chair,kit);
}

function wireHanger(parent,x,y,z,width,color,kit) {
  const {group,cable,rod}=kit;
  const h=group(parent,x,y,z);
  cable(h,[[0,.016,0],[.015,.029,0],[.024,.018,0],[.015,0,0],[0,-.019,0],[0,-.033,0]],.0035,color,15);
  for(const s of [-1,1]) cable(h,[[0,-.031,0],[s*width*.15,-.040,0],
    [s*width*.44,-.087,0],[s*width*.5,-.098,0],[s*width*.48,-.107,0]],.0035,color,12);
  rod(h,[-width/2,-.107,0],[width/2,-.107,0],.0035,color);
  return h;
}

function concealedHinges(p,door,side,angle,kit) {
  const {can,rod,box}=kit;
  const hingeX=side*.456, direction=-side, hingeZ=.052;
  for (const y of [-.67*.31,.67*.31]) {
    const cup=can(door,direction*.042,y,-.02,.015,.01,'silver');
    cup.rotation.x=Math.PI/2;
    const x0=direction*.029, z0=-.026;
    const px=hingeX+Math.cos(angle)*x0+Math.sin(angle)*z0;
    const pz=hingeZ-Math.sin(angle)*x0+Math.cos(angle)*z0;
    const h=1.747+y;
    const fixedX=side*.442;
    box(p,fixedX,h,.013,.009,.039,.057,'silver');
    for(const dy of [-.008,.008]){
      const mid=[side*.421,h+dy,.043];
      rod(p,[px,h+dy,pz],mid,.0047,'silver');
      rod(p,mid,[fixedX,h+dy,.017],.0047,'silver');
    }
    rod(p,[side*.421,h-.013,.043],[side*.421,h+.013,.043],.004,'graphite');
    for(const dy of [-.010,.010]){
      const screw=can(door,direction*.046,y+dy,-.026,.0038,.0022,'graphite');
      screw.rotation.x=Math.PI/2;
    }
  }
}

function hangerHook(door,x,y,z,kit){
  const {roundBlock,cable}=kit, sign=Math.sign(z);
  roundBlock(door,x,y+.014,sign*.014,.032,.041,.006,.004,'#c2bfb4');
  cable(door,[[x,y+.026,sign*.017],[x,y+.004,sign*.021],
    [x,y-.003,z],[x,y+.012,z+sign*.004]],.0029,'silver',10);
}

function towelOverRail(hanger,kit) {
  const {cable}=kit;
  function fall(u,t,front) {
    const s=2*u-1, len=front?.285:.315;
    const edge=.0025*(Math.sin(u*13)+.5*Math.cos(29*u)) * t;
    const fold=.0068*Math.sin(12*u+t*1.2)+.0025*Math.cos(27*u-t*3);
    return [s*(.096+.006*t)+.004*Math.sin(t*4),-.107-len*t+edge,
      (front?-.008:.008)+t*fold+.004*t*t];
  }
  for(const front of [true,false]){
    const point=(u,v)=>fall(u,v,front);
    surface(hanger,28,13,point,'rose',kit,!front);
    for(const line of [.948,.971]) cable(hanger,Array.from({length:16},(_,i)=>point(i/15,line)),.0011,'#b69485',20);
  }
  surface(hanger,24,6,(u,v)=>[(u*2-1)*.096,-.107+.008*Math.sin(Math.PI*v),
    -.008*Math.cos(Math.PI*v)],'rose',kit,true);
}

function cupboard(p,kit) {
  const {group,box,roundBlock,rod,woodDoor,bottle,book}=kit;
  const leftDoor=woodDoor(p,-.456,1.747,.052,.448,.67,-1.41);
  const innerHanger=wireHanger(leftDoor,.235,.221,-.044,.246,'#879493',kit);
  hangerHook(leftDoor,.250,.242,-.044,kit);
  concealedHinges(p,leftDoor,-1,-1.41,kit);
  towelOverRail(innerHanger,kit);
  const rightDoor=woodDoor(p,.456,1.747,.052,.448,.67,1.31);
  wireHanger(rightDoor,-.226,.008,.054,.217,'#ac758c',kit);
  hangerHook(rightDoor,-.211,.029,.054,kit);
  concealedHinges(p,rightDoor,1,1.31,kit);
  // The white shelf is a freestanding riser on four steel legs.
  for(const x of [-.391,.391]) for(const z of [-.235,-.004])
    rod(p,[x,1.418,z],[x,1.724,z],.0054,'silver');
  for(const z of [-.251,.011]) box(p,0,1.722,z,.808,.016,.012,'white');
  for(const x of [-.40,.40]) box(p,x,1.722,-.12,.011,.016,.262,'white');
  for(let i=0;i<16;i++) box(p,-.377+i*.050,1.724,-.12,.012,.009,.250,'white');
  for(const [i,w] of [.024,.039,.022,.027,.025].entries())
    book(p,-.339+i*.041,1.414,-.108,w,.226+(i%3)*.026,.151,['paper','plum','paper','binding','linen'][i],i<2?-.038:.016);
  // A U-shaped sheet-metal bookend, open through the center.
  box(p,-.103,1.421,-.055,.106,.006,.109,'linen');
  for(const x of [-.137,-.082]) box(p,x,1.473,-.004,.012,.11,.007,'linen');
  roundBlock(p,-.109,1.526,-.004,.066,.016,.007,.005,'linen');
  roundBlock(p,.254,1.453,-.093,.179,.075,.122,.010,'linen');
  box(p,.248,1.492,-.090,.078,.002,.011,'graphite');
  const leaf=box(p,.244,1.51,-.087,.056,.045,.002,'paper'); leaf.rotation.z=.28;
  for(const [i,c] of ['blue','paper','binding','paper'].entries()) {
    const b=group(p,-.159+(i%2)*.023,1.742+i*.023,-.157,(i-1)*.044);
    box(b,0,0,0,.307,.018,.151,'paper');
    for(const s of [-1,1]) box(b,0,s*.01,0,.314,.003,.155,c);
  }
  roundBlock(p,-.09,1.87,-.187,.223,.108,.094,.006,'charcoal');
  for(const [x,z,h] of [[-.285,-.005,.094],[-.174,-.003,.113]]) {
    bottle(p,x,1.733,z,.025,h,'white','white');
    box(p,x,1.767,z+.024,.020,.037,.003,'linen');
  }
  for(const [i,c] of ['plum','cotton','olive'].entries()) {
    const fold=roundBlock(p,.211+(i%2)*.029,1.75+i*.032,-.108,.217-i*.013,.039,.132,.015,c);
    fold.rotation.z=(i-1)*.061;
  }
}

function racketAndClips(p,kit) {
  const {group,rod,cable,foldedCloth}=kit;
  const rack=group(p,.493,1.43,-.118,Math.PI*.5);
  const cx=0, cy=0, rx=.085, ry=.112;
  for(const [r,c] of [[.005,'charcoal'],[.002,'binding']]) {
    const points=Array.from({length:33},(_,i)=>{
      const a=i*Math.PI/16;
      return [cx+(rx+(r===.002?.004:0))*Math.cos(a),cy+ry*Math.sin(a),r===.002?.001:0];
    });
    cable(rack,points,r,c,40);
  }
  for(let n=-7;n<=7;n++){
    const f=n/8, radius=Math.sqrt(1-f*f);
    rod(rack,[rx*f,-ry*radius,0],[rx*f,ry*radius,0],.00065,'#b0ad38',5);
    rod(rack,[-rx*radius,ry*f,0],[rx*radius,ry*f,0],.00065,'#b0ad38',5);
  }
  rod(rack,[0,-.107,0],[0,-.267,0],.0027,'silver');
  rod(rack,[0,-.255,0],[0,-.34,0],.006,'charcoal');
  for(const x of [-.115,.115])
    cable(rack,[[x,-.17,-.03],[x,-.193,-.02],[x,-.184,-.003]],.0027,'silver',9);
  const hanger=group(p,.503,1.12,-.123,Math.PI/2);
  cable(hanger,[[0,.014,0],[0,.055,0],[.009,.068,0],[.019,.062,0],[.017,.052,0]],.003,'silver',11);
  cable(hanger,[[-.149,-.047,0],[-.094,-.009,0],[0,.01,0],[.097,-.008,0],[.148,-.047,0]],.004,'olive');
  for(const [x,drop,w,h,c] of [[-.106,.037,.081,.21,'blue'],[-.048,.021,.070,.22,'cotton'],[.019,.010,.093,.32,'ochre'],[.096,.029,.082,.22,'pale']]){
    springClip(hanger,x,-drop,kit);
    foldedCloth(hanger,x,-drop-.028,0,w,h,.12,c,1+x*11);
  }
  const lower=group(p,.514,.52,-.145,Math.PI/2);
  rod(lower,[-.132,0,0],[.13,0,0],.005,'side');
  for(const [i,c] of ['iron','cotton','tweed','graphite'].entries()){
    const x=-.101+i*.064;
    springClip(lower,x,0,kit);
    foldedCloth(lower,x,-.028,0,.047,.126+.025*(i%2),i*.06,c,i+1);
  }
}

function springClip(p,x,y,kit) {
  const {rod,box}=kit;
  rod(p,[x,y+.003,0],[x,y-.016,0],.002,'silver');
  for(const sign of [-1,1]){
    const jaw=box(p,x,y-.023,sign*.0024,.009,.015,.0028,'silver');
    jaw.rotation.x=sign*.11;
  }
  rod(p,[x-.006,y-.019,0],[x+.006,y-.019,0],.0023,'graphite');
}

function keyboard(p,kit) {
  const {group,roundBlock,box}=kit;
  const k=group(p,.050,.795,.104,-.035);
  roundBlock(k,0,0,0,.447,.012,.142,.006,'graphite');
  const pitch=.0185, d=.018, cap='#353739', legend='#a4aaa6';
  function key(left,row,w,mark=false) {
    const x=left+w/2, z=-.058+row*.022;
    roundBlock(k,x,.008,z,w-.0024,.0049,d,.0026,cap);
    if(mark) box(k,x-w*.17,.0109,z-.002,.0034,.0007,.0009,legend);
  }
  const upper=[...Array(12).fill(1)];
  const lower=[
    [1,1,1,1,1,1,1,1,1,1,1,1,1.65],
    [1.40,...upper],
    [1.60,...Array(10).fill(1),1.85],
    [2,...Array(9).fill(1),2.6],
    [1.3,1.15,1.15,5.35,1.25,1.25,1.4],
  ];
  for(let c=0;c<13;c++) key(-.213+c*.0194,0,.0165,c%2===0);
  lower.forEach((row,r)=>{
    let x=-.215;
    for(const [n,w] of row.entries()) { key(x,r+1,pitch*w,r<4&&(n%3!==1)); x+=pitch*w; }
  });
  for(const [c,r] of [[1,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2],[1,4],[0,5],[1,5],[2,5]])
    key(.053+c*.017,r,.016);
  for(let r=0;r<6;r++) for(let c=0;c<4;c++){
    if(r===5&&c===1) continue;
    key(.124+c*.022,r,r===5&&c===0?.041:.019,true);
  }
}

function lampAndDisplay(p,kit){
  const {group,roundBlock,box,oval,rod,can,cable}=kit;
  const lamp=group(p,-.213,.787,-.147,-.13);
  oval(lamp,0,.009,0,.078,.009,.060,'white');
  can(lamp,0,.066,0,.022,.112,'white');
  const neck=roundBlock(lamp,0,.213,-.005,.018,.219,.018,.006,'white');
  neck.rotation.x=-.055;
  const head=oval(lamp,.015,.32,.008,.060,.074,.017,'white');
  head.rotation.y=.33;
  oval(lamp,.018,.32,-.005,.05,.066,.004,'warm').rotation.y=.33;
  const bulb=new THREE.PointLight(0xffb165,.94,1.05,2);
  bulb.position.set(-.185,1.102,-.160); p.add(bulb);
  // Wrapped packs raising the rectangular monitor foot.
  const lift=group(p,.099,.787,-.141,-.018);
  for(const side of [-1,1]){
    const pack=group(lift,side*.063,0,side*.002,side*.015);
    roundBlock(pack,0,.036,0,.127,.067,.147,.012,'cotton');
    for(const band of [-1,1]){
      box(pack,band*.05,.068,0,.009,.002,.124,'moss');
      box(pack,band*.05,.036,.072,.009,.054,.002,'moss');
      cable(pack,[[band*.056,.059,.07],[band*.037,.045,.074],[band*.027,.035,.074],
        [band*.054,.017,.07]],.0012,'linen',10);
    }
    for(let i=0;i<3;i++) {
      const y=.021+i*.009;
      cable(pack,[[-.036,y,.074],[-.006,y+.003,.075],[.03,y-.001,.074]],.0009,'linen',8);
    }
  }
  roundBlock(lift,0,.076,-.006,.233,.013,.158,.005,'graphite');
  can(lift,0,.115,-.028,.028,.079,'graphite');
  const display=group(lift,.011,.273,-.033);
  display.rotation.x=-.045;
  roundBlock(display,0,0,0,.482,.280,.025,.006,'charcoal');
  box(display,0,.002,.014,.463,.254,.004,'screen');
  box(display,.197,-.132,.014,.006,.0013,.002,'silver');
  rod(p,[-.450,1.26,-.118],[-.366,1.26,-.118],.009,'white');
  const phones=group(p,-.370,1.246,-.119,.90);
  cable(phones,[[-.068,-.060,0],[-.069,.003,0],[-.051,.059,0],[0,.080,0],[.052,.054,0],[.071,-.006,0],[.067,-.060,0]],.008,'graphite',24);
  cable(phones,[[-.046,.051,0],[-.021,.065,0],[.009,.065,0],[.043,.047,0]],.0085,'ink',14);
  for(const side of [-1,1]){
    oval(phones,side*.064,-.062,0,.018,.042,.034,'charcoal');
    const cushion=kit.mesh(phones,new THREE.TorusGeometry(.026,.0065,8,30),'iron',side*.049,-.062,0);
    cushion.rotation.y=Math.PI/2; cushion.scale.set(.93,1.26,1);
    oval(phones,side*.054,-.062,0,.005,.027,.022,'ink');
    cable(phones,[[side*.069,-.007,0],[side*.078,-.026,-.011],[side*.077,-.050,-.019],
      [side*.075,-.062,-.015]],.0035,'graphite',12);
    const pin=can(phones,side*.081,-.060,-.013,.004,.004,'silver');
    pin.rotation.z=Math.PI/2;
  }
}

function desktop(p,kit){
  const {group,box,can,cable,roundBlock,rod}=kit;
  lampAndDisplay(p,kit); keyboard(p,kit);
  cable(p,[[.087,.875,-.175],[.203,.8,-.147],[.169,.791,-.039],[-.106,.792,.011],[-.185,.792,-.017],[-.192,.801,-.143]],.0025,'charcoal',30);
  cable(p,[[-.171,1.417,-.040],[-.222,1.291,.062],[-.229,.985,.114],[-.254,.803,.238],[-.260,.724,.306],[-.255,.506,.322]],.0023,'black',28);
  cable(p,[[-.144,.797,.105],[-.201,.793,.143],[-.221,.792,.207],[-.249,.794,.270],[-.249,.752,.302]],.0018,'#983e3f',18);
  const sockets=group(p,-.443,1.01,-.086,Math.PI/2);
  roundBlock(sockets,0,0,0,.076,.041,.006,.003,'linen');
  for(const x of [-.022,.013]) for(const sign of [-1,1])
    box(sockets,x+sign*.0035,.003,.0038,.0018,.006,.0014,'graphite');
  roundBlock(sockets,.055,0,0,.027,.031,.006,.004,'cotton');
  box(sockets,.055,-.001,.004,.014,.018,.003,'linen');
  const mask=group(p,-.09,.799,.208,.22);
  roundBlock(mask,0,0,0,.082,.009,.051,.008,'pale');
  for(let i=0;i<3;i++) box(mask,0,.005,-.012+i*.011,.07,.0014,.002,'white');
  for(const s of [-1,1]) cable(mask,[[s*.038,.002,-.016],[s*.052,.008,-.007],[s*.056,.005,.017],[s*.035,.002,.017]],.0012,'white',10);
  const pen=group(p,.349,.794,.16,.15);
  rod(pen,[0,0,-.062],[0,0,.047],.0031,'#b34945');
  rod(pen,[0,0,.044],[0,0,.057],.0021,'silver');
  roundBlock(p,.047,.790,.244,.067,.003,.043,.002,'paper').rotation.y=-.19;
  roundBlock(p,-.341,.809,-.13,.065,.044,.061,.014,'tweed');
  can(p,-.292,.796,-.045,.013,.016,'olive');
  // Drawer face shows a round keyed barrel, close to the front lip.
  const lock=can(p,0,.704,.268,.011,.006,'silver'); lock.rotation.x=Math.PI/2;
  box(p,0,.704,.272,.0018,.008,.002,'charcoal');
  const grommet=can(p,-.048,.82,-.278,.028,.007,'linen'); grommet.rotation.x=Math.PI/2;
  const hole=can(p,-.048,.82,-.273,.022,.005,'graphite'); hole.rotation.x=Math.PI/2;
}

export function addLeftDeskDetails(p,kit) {
  cupboard(p,kit);
  racketAndClips(p,kit);
  desktop(p,kit);
}
