import * as T from './vendor/three.module.min.js';

// One original 1.85 m suited figure. The local axes are forward, up and
// right. Section radii, joint centres and suit fittings below are in metres.
const chalk=0xfff6e5, ivory=0xe3dfce, putty=0xb9b6aa, ochre=0xff680d;
const rubber=0x222729, web=0x3d4342, steel=0x828782, trim=0x605e55;
const V=(...xyz)=>new T.Vector3(...xyz);
let suit,shoreSuit;
function tailor(vest=false){
  const p=[],rgb=[],faces=[],palette=new Map();
  function vertex(v,tint){
    if(!palette.has(tint))palette.set(tint,new T.Color(tint));
    const c=palette.get(tint);
    p.push(v.x,v.y,v.z);rgb.push(c.r,c.g,c.b);
    return p.length/3-1;
  }
  function insert(geo,c,x,y,z){
    const k=p.length/3,attr=geo.attributes.position;
    for(let j=0;j<attr.count;j++)vertex(V().fromBufferAttribute(attr,j).add(V(x,y,z)),c);
    for(const i of geo.index.array)faces.push(k+i);
    geo.dispose();
  }
  const box=(c,x,y,z,d,h,w)=>insert(new T.BoxGeometry(d,h,w),c,x,y,z);
  const oval=(c,x,y,z,d,h,w,n=12)=>
    insert(new T.SphereGeometry(1,n,n/2).scale(d,h,w),c,x,y,z);
  // Loft a row of rounded or elliptical sections along a bone.
  function loft(base,tip,rows,n=14,power=1,cloth=false){
    const origin=V(...base),axis=V(...tip).sub(origin).normalize();
    const rotation=new T.Quaternion().setFromUnitVectors(V(0,1,0),axis);
    const f=t=>Math.sign(t)*Math.pow(Math.abs(t),power);
    const at=(x,y,z)=>V(x,y,z).applyQuaternion(rotation).add(origin);
    let prev;
    for(const [y,d,w,c,offset=0] of rows){
      const ring=p.length/3;
      for(let i=0;i<n;i++){
        const a=i*Math.PI*2/n;
        const rise=cloth ? .006*Math.sin(a*2+y*71)+.003*Math.sin(a*3+y*7) : 0;
        const roll=cloth?1+.025*Math.sin(a*5+y*36):1;
        vertex(at(offset+roll*d*f(Math.cos(a)),y+rise,roll*w*f(Math.sin(a))),c);
      }
      if(prev!==undefined)for(let i=0;i<n;i++){
        const j=(i+1)%n;
        faces.push(prev+i,ring+i,ring+j,prev+i,ring+j,prev+j);
      }
      if(prev===undefined||y===rows.at(-1)[0]){
        const middle=vertex(at(offset,y,0),c);
        for(let i=0;i<n;i++){
          const a=ring+i,b=ring+(i+1)%n;
          if(prev===undefined)faces.push(middle,a,b);
          else faces.push(middle,b,a);
        }
      }
      prev=ring;
    }
  }
  function stack(x,y,z,rows,n,power){
    loft([x,y,z],[x,y+1,z],rows,n,power);
  }
  function rod(c,u,v,r,n=8){
    loft(u,v,[[0,r,r,c],[V(...u).distanceTo(V(...v)),r,r,c]],n);
  }
  function hose(c,r,...nodes){
    const line=new T.CatmullRomCurve3(nodes.map(a=>V(...a)));
    insert(new T.TubeGeometry(line,20,r,7),c,0,0,0);
  }
  function sleeve(u,v,r,colour){
    const len=V(...u).distanceTo(V(...v));
    const rows=[[0,.76,rubber],[.09,.94,putty],[.16,1.03,ivory],[.22,.99,ivory],
      [.28,1.02,chalk],[.36,.95,ivory],[.41,1.026,chalk],[.44,.942,putty],
      [.55,.92,ivory],[.61,.99,ivory],[.65,.9,putty],[.71,.96,colour],
      [.82,.94,colour],[.86,.85,putty],[.92,.87,ivory],[1,.7,rubber]];
    loft(u,v,rows.map(([t,s,c])=>[len*t,r*s,r*s*.96,c]),16,1,true);
  }
  // Offset stance, weight on the straighter rear leg.
  for(const s of [-1,1]){
    const h=.071*s,z=.164*s,hip=[-.028,.905,s*.104];
    const knee=[h*.61+.047,.518,.137*s],ankle=[h,.164,z];
    stack(h,0,z,[
      [0,.151,.079,rubber,.038],[.023,.158,.084,rubber,.04],
      [.028,.159,.084,trim,.04],[.047,.159,.084,rubber,.04],
      [.054,.155,.082,putty,.04],[.098,.148,.079,ivory,.036],
      [.118,.132,.079,ivory,.023],[.15,.105,.079,putty],
      [.169,.099,.078,rubber],[.187,.096,.077,rubber]
    ],16,.54);
    for(let i=0;i<5;i++)box(web,h-.09+i*.061,.017,z,.03,.028,.163);
    box(steel,h+.103,.13,z,.022,.021,.143);
    sleeve(ankle,knee,.09,ivory);
    stack(h,.174,z,[[0,.101,.083,web],[.016,.101,.083,web],
      [.02,.1,.081,ochre],[.049,.098,.081,ochre],[.054,.092,.08,ivory]]);
    oval(rubber,...knee,.085,.106,.087);
    for(let i=-2;i<=2;i++)
      oval(web,knee[0],knee[1]+i*.019,knee[2],.095,.021,.091);
    oval(putty,knee[0]+.061,.521,knee[2],.054,.093,.076);
    oval(ivory,knee[0]+.079,.522,knee[2],.043,.082,.073);
    sleeve(knee,hip,.113,ivory);
    // Outer cargo pocket with a folded top.
    box(putty,.0,.717,s*.221,.154,.154,.045);
    box(ivory,.0,.718,s*.234,.137,.141,.045);
    box(chalk,.0,.773,s*.242,.16,.041,.054);
    box(trim,.0,.755,s*.271,.032,.026,.009);
  }
  stack(0,0,0,[
    [.82,.097,.146,putty,-.029],[.869,.147,.183,ivory,-.024],
    [.949,.149,.187,ivory,-.019],[.966,.14,.18,trim,-.016],
    [.991,.14,.184,rubber,-.014],[1.016,.15,.19,putty,-.01],
    [1.028,.136,.179,web,-.008],[1.048,.145,.185,steel],
    [1.073,.139,.174,putty],[1.157,.144,.177,chalk,.009],
    [1.206,.155,.194,ivory,.014],[1.31,.162,.211,ivory,.026],
    [1.39,.151,.211,chalk,.03],[1.457,.126,.158,putty,.039],
    [1.49,.112,.124,rubber,.045]
  ],20,.84);
  // Load belt, chest controls, breathing umbilicals, asymmetric arms.
  box(trim,.147,.988,0,.057,.079,.24);
  box(steel,.183,.988,0,.018,.063,.084);
  box(web,.184,1.304,0,.087,.163,.247);
  box(ivory,.208,1.304,0,.065,.149,.231);
  box(rubber,.243,1.332,0,.009,.055,.182);
  box(ochre,.249,1.332,-.016,.005,.012,.09);
  for(const s of [-1,1]){
    const shoulder=[.011,1.36,s*.221],elbow=[-.021+.053*s,1.072,s*.305];
    const wrist=[.14+.078*s,.878+.029*s,s*.305];
    oval(putty,...shoulder,.109,.118,.1);
    sleeve(elbow,shoulder,.092,ochre);
    oval(ivory,.017,1.359,s*.241,.116,.105,.097);
    oval(rubber,...elbow,.076,.088,.081);
    sleeve(wrist,elbow,.078,putty);
    for(let j=-2;j<=2;j++)oval(web,elbow[0]-.009,elbow[1]+.017*j,elbow[2],.084,.013,.083);
    box(steel,-.097,1.356,s*.238,.022,.055,.063);
    box(ochre,-.111,1.362,s*.238,.011,.022,.046);
    const hand=V(...wrist),dir=hand.clone().sub(V(...elbow)).normalize();
    const finger=t=>hand.clone().addScaledVector(dir,t).toArray();
    rod(steel,finger(-.025),finger(.012),.073,14);
    rod(rubber,finger(.012),finger(.037),.064,14);
    rod(ochre,finger(.014),finger(.025),.066,14);
    oval(ivory,...finger(.075),.057,.068,.044);
    for(let i=0;i<4;i++){
      const off=(i-1.5)*.023;
      const point=t=>finger(t).map((u,k)=>u+[off*dir.y,-off*dir.x,-s*Math.max(0,t-.132)*.6][k]);
      rod(ivory,point(.093),point(.145),.014);
      rod(web,point(.145),point(.167-.004*Math.abs(i-1)),.013);
    }
    oval(putty,hand.x+.069,hand.y-.043,hand.z-s*.037,.039,.041,.024);
    const port=(u,v,r,c)=>rod(c,[u,1.126,s*.102],[v,1.126,s*.102],r,12);
    port(.074,.162,.04,rubber);port(.161,.18,.034,steel);port(.18,.191,.029,ochre);
    hose(web,.018,[-.231,1.171,.17*s],[-.189,1.094,.206*s],
      [.026,1.012,.225*s],[.182,1.044,.164*s],[.208,1.119,.103*s],[.187,1.125,.102*s]);
    rod(steel,[.242,1.265,s*.072],[.251,1.265,s*.072],.014,10);
  }
  // Backpack with two pressure flasks, a finned radiator and carry yoke.
  stack(-.213,1.016,0,[[0,.079,.141,web],[.03,.106,.17,web],
    [.041,.105,.17,ivory],[.39,.104,.17,ivory],[.421,.096,.155,chalk],
    [.449,.065,.134,putty]],16,.38);
  for(const s of [-1,1]){
    const z=.146*s;
    stack(-.236,1.05,z,[[0,.015,.015,steel],[.019,.047,.047,putty],
      [.041,.057,.057,ivory],[.292,.057,.057,chalk],[.317,.043,.043,putty],
      [.332,.027,.027,steel],[.35,.018,.018,steel]],12);
    for(const y of [1.13,1.314])rod(web,[-.236,y,z],[-.236,y+.021,z],.059,12);
    rod(trim,[-.325,1.096,s*.117],[-.325,1.422,s*.117],.009);
    rod(steel,[-.326,1.12,s*.058],[-.348,1.12,s*.058],.032,12);
    rod(rubber,[-.346,1.12,s*.058],[-.352,1.12,s*.058],.023,12);
    box(ochre,-.359,1.12,s*.058,.014,.027,.014);
  }
  box(ivory,-.317,1.25,0,.023,.342,.207);
  box(web,-.331,1.26,0,.013,.116,.171);
  for(let i=0;i<7;i++)box(steel,-.341,1.213+i*.015,0,.014,.006,.159);
  box(ochre,-.331,1.383,0,.015,.044,.21);
  box(trim,-.339,1.422,0,.018,.024,.21);
  for(const z of [-.089,.089]){
    for(const y of [1.098,1.31,1.404])
      rod(steel,[-.332,y,z],[-.337,y,z],.006);
    box(trim,-.334,1.208,z,.009,.105,.008);
  }
  for(let i=0;i<3;i++)box(rubber,-.342,1.347,.045-i*.046,.012,.018,.031);
  hose(steel,.012,[-.242,1.434,-.097],[-.248,1.502,-.089],
    [-.248,1.506,0],[-.248,1.502,.089],[-.242,1.434,.097]);
  if(vest){
    // New York landing (23-02, 23-03). A yellow buoyancy collar runs
    // behind the neck seal and down either side of the control panel.
    const yellow=0xffcb16, seam=0xc78807, sun=0xffde29;
    stack(-.142,1.405,0,[
      [0,.082,.171,seam],[.055,.095,.212,yellow],
      [.105,.086,.213,sun],[.129,.069,.199,yellow],[.14,.036,.18,seam]
    ],20,.55);
    for(const s of [-1,1]){
      stack(.16,1.158,s*.176,[
        [0,.064,.052,seam],[.036,.093,.067,yellow],
        [.102,.086,.062,sun],[.21,.08,.062,yellow],
        [.256,.077,.061,yellow,-.01],[.302,.068,.058,sun,-.042],
        [.332,.051,.046,seam,-.072]
      ],16,.57);
      stack(.151,1.065,s*.112,[
        [0,.043,.074,seam],[.012,.077,.096,yellow],
        [.045,.096,.104,sun],[.111,.106,.109,yellow],
        [.133,.093,.105,yellow],[.15,.063,.088,seam]
      ],16,.57);
      stack(-.146,1.089,s*.183,[
        [0,.055,.03,seam],[.041,.11,.043,yellow],
        [.11,.12,.044,yellow],[.183,.094,.042,sun,-.03],
        [.319,.084,.039,yellow,-.04],[.366,.06,.035,seam,-.026]
      ],12,.54);
      // Reflective shoulder patches, welded margins and an inflation pull.
      hose(yellow,.057,[-.145,1.473,.173*s],[-.02,1.49,.191*s],[.097,1.439,.184*s]);
      for(const y of [1.341,1.38])box(ivory,.232,y,.176*s,.027,.024,.075);
      hose(seam,.004,[.205,1.182,s*.237],[.207,1.313,s*.234],[.181,1.415,s*.23]);
      rod(web,[.208,1.296,.225*s],[.223,1.23,.231*s],.004);
      box(ochre,.223,1.222,.231*s,.018,.027,.024);
    }
    // Continuous cinch with a locking buckle across the twin lower cells.
    stack(-.043,1.14,0,[[0,.319,.236,rubber],[.034,.319,.236,web]],24,.36);
    box(steel,.28,1.157,0,.016,.045,.083);
    box(rubber,.29,1.157,0,.014,.033,.068);
    box(ochre,.298,1.157,0,.009,.018,.027);
  }
  // Rigid neck rings and the outer pressure dome.
  stack(.048,1.456,0,[[0,.158,.171,trim],[.021,.171,.173,steel],
    [.036,.171,.173,steel],[.044,.169,.17,rubber],[.066,.166,.168,rubber],
    [.073,.168,.17,ochre],[.086,.165,.17,ochre]],24);
  oval(ivory,.053,1.678,0,.17,.172,.168,26);
  for(const s of [-1,1]){
    const cap=(u,v,r,c)=>rod(c,[.038,1.677,s*u],[.038,1.677,s*v],r,18);
    cap(.142,.17,.079,web);cap(.17,.182,.064,putty);
    cap(.182,.19,.044,chalk);cap(.19,.194,.019,ochre);
  }
  box(web,-.119,1.658,0,.018,.052,.132);
  box(ochre,-.13,1.663,0,.009,.017,.079);
  // Curved gold faceplate with a dark gasket and cool horizon reflection.
  oval(rubber,.111,1.678,0,.149,.144,.155,24);
  for(let j=0;j<=16;j++){
    const t=-1+j/8,lat=t*.72;
    const tint=new T.Color(0x67350d).lerp(new T.Color(0xffca61),.47+.45*t);
    if(j===9)tint.set(0xffe4a1);
    if(j===8)tint.set(0x3a261b);
    for(let i=0;i<=22;i++){
      const u=(i-11)*(.109-.018*t*t),rr=.169*Math.cos(lat);
      const glass=tint.clone().multiplyScalar(.64+.36*Math.cos(u));
      if(i===0||i===22||j===0||j===16)glass.set(rubber);
      else if(j>10&&i===6)glass.set(0xffecaf);
      const k=vertex(V(.104+rr*Math.cos(u),1.681+.166*Math.sin(lat),rr*.95*Math.sin(u)),glass);
      if(j&&i)faces.push(k-24,k-1,k,k-24,k,k-23);
    }
  }
  const mesh=new T.BufferGeometry();
  mesh.setAttribute('position',new T.Float32BufferAttribute(p,3));
  mesh.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  mesh.setIndex(faces);mesh.computeVertexNormals();
  return mesh;
}

export function surveyor(parent,x,r,a,heading=0,vest=false){
  const frame=new T.Group();
  frame.name='Surveyor';
  frame.position.set(x,r*Math.cos(a),r*Math.sin(a));
  frame.rotation.set(a-Math.PI,-heading,0);
  frame.scale.setScalar(.001);
  const finish=new T.MeshStandardMaterial({vertexColors:true,roughness:.52,metalness:.18});
  // One indexed instance shares exact local geometry with the collision
  // system, which applies the angular frame and converts metres to km.
  const geometry=vest?(shoreSuit??=tailor(true)):(suit??=tailor());
  const figure=new T.InstancedMesh(geometry,finish,1);
  figure.name='Survey suit';figure.castShadow=figure.receiveShadow=true;
  frame.add(figure);parent.add(frame);
  return frame;
}
