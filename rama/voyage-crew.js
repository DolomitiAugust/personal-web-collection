// 22-18,22,34,35. Six drums, four life jackets. All dimensions in
// metres in Resolution's local frame. The eyes of the fourth occupant
// are the camera. The identity of that passenger changes overnight.
import * as T from './vendor/three.module.min.js';
const V=(...a)=>new T.Vector3(...a),Y=V(0,1,0);
const {sin,cos,PI,sqrt,max}=Math,{smoothstep:ease}=T.MathUtils;
const ochre=0xbe6814,safety=0xf8b81d,sun=0xffce34,canvas=0xd3ceae,
  cinch=0x17293b,web=0x2a3740,rubber=0x151d21,steel=0x8c978f,
  bronze=0xbf935b,buckle=0xc2cac2,brick=0xb63222;
const seats=[
  {name:'Ruby',x:-.786,z:.596,shirt:0x386672,fold:0x193847,skin:0x995539,hair:0x241815},
  {name:'Boris',x:-.974,z:-.561,shirt:0xa54823,fold:0x622a1a,skin:0xbc7250,hair:0x30211c},
  {name:'Peter',x:.87,z:-.561,shirt:0x226362,fold:0x0d373a,skin:0xc18a63,hair:0x452a1b},
  {name:'Passenger',x:.90,z:.561,shirt:0x28544a,fold:0x143736,skin:0xc3875b,hair:0x746f69}
];

// One indexed draw per person. Bone positions are local in metres.
function tailor(){
  const xyz=[],col=[],faces=[],joints=[],ids=[],weights=[],cache=new Map();
  function joint(){
    const b=new T.Bone();joints.push(b);return b;
  }
  function vertex(c,x,y,z){
    if(!cache.has(c))cache.set(c,new T.Color(c));
    const rgb=cache.get(c);
    xyz.push(x,y,z);col.push(rgb.r,rgb.g,rgb.b);
    ids.push(joints.length-1,0,0,0);weights.push(1,0,0,0);
  }
  // Rounded horizontal sections. Row order from bottom to top.
  function loft(x,z,rows,k=1,n=12){
    const curve=v=>Math.sign(v)*Math.abs(v)**k;
    const first=xyz.length/3;
    let last;
    for(const [y,w,d,c,delta=0] of rows){
      const off=xyz.length/3;
      for(let j=0;j<n;j++){
        const a=j*2*PI/n;
        vertex(c,x+delta+w*curve(cos(a)),y,z+d*curve(sin(a)));
        if(last!==undefined){
          const h=(j+1)%n;
          faces.push(last+j,off+j,off+h,last+j,off+h,last+h);
        }
      }
      last=off;
    }
    for(let i=1;i<n-1;i++)faces.push(first,first+i,first+i+1,last,last+i+1,last+i);
  }
  function oval(c,x,y,z,w,h,d,n=10){
    loft(x,z,[-1,-.84,-.46,0,.46,.84,1].map(v=>{
      const r=sqrt(max(.001,1-v*v));return [y+h*v,w*r,d*r,c];
    }),1,n);
  }
  function pad(c,x,y,z,w,h,d){
    loft(x,z,[[y-h,w*.78,d*.8,c],[y-h*.83,w,d,c],[y+h*.83,w,d,c],
      [y+h,w*.78,d*.8,c]],.52,8);
  }
  function bar(c,a,b,r,n=7){
    const v=V(...a),d=V(...b).sub(v);
    const q=new T.Quaternion().setFromUnitVectors(Y,d.clone().normalize());
    const base=xyz.length/3;
    for(let j=0;j<n;j++){
      const angle=j*2*PI/n;
      const p=V(cos(angle)*r,0,sin(angle)*r).applyQuaternion(q).add(v);
      vertex(c,p.x,p.y,p.z);p.add(d);
      vertex(c,p.x,p.y,p.z);
      const i=base+2*j,l=base+2*((j+1)%n);
      faces.push(i,i+1,l,l,i+1,l+1);
    }
    for(let i=1;i<n-1;i++){
      const j=base+2*i;
      faces.push(base,j,j+2,base+1,j+3,j+1);
    }
  }
  function mesh(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('color',new T.Float32BufferAttribute(col,3));
    g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));
    g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
    g.setIndex(faces);g.computeVertexNormals();
    const m=new T.SkinnedMesh(g,new T.MeshStandardMaterial({
      vertexColors:true,metalness:.035,roughness:.71
    }));
    m.bindMode=T.DetachedBindMode;
    m.bind(new T.Skeleton(joints),new T.Matrix4());
    m.boundingSphere=new T.Sphere(V(.12,.74,0),1.02);
    return m;
  }
  return {joint,oval,pad,loft,bar,mesh,joints,count:()=>faces.length};
}

function vest({loft,pad,bar,oval},who){
  const {shirt,fold}=who;
  loft(0,0,[[0,.116,.147,fold],[.05,.135,.157,shirt],[.11,.126,.155,fold],
    [.132,.135,.161,shirt],[.17,.128,.154,shirt],[.27,.151,.172,shirt],
    [.352,.152,.189,shirt],[.42,.124,.195,shirt],[.47,.103,.133,fold],
    [.485,.078,.107,shirt]],.81,16);
  // Back cell, shell and two soft shoulder bridges. The lifejacket
  // opens at the centre so the webbing lies above both front panels.
  loft(-.127,0,[[.064,.042,.148,ochre],[.08,.065,.177,safety],
    [.14,.061,.181,safety],[.35,.069,.191,sun],
    [.45,.069,.184,safety],[.493,.05,.16,ochre]],.49,12);
  pad(ochre,-.192,.32,0,.007,.063,.13);
  pad(safety,-.198,.32,0,.008,.058,.126);
  for(const s of [-1,1]){
    const z=.088*s;
    loft(.148,z,[[.05,.031,.067,ochre],[.072,.057,.076,safety],
      [.12,.065,.079,safety],[.266,.069,.079,safety,.019],
      [.295,.068,.077,ochre,.018],[.303,.071,.079,safety,.018],
      [.36,.067,.075,sun,.011],[.4,.069,.071,safety],
      [.464,.069,.067,sun,-.033],[.496,.057,.063,safety,-.076]],.58,14);
    pad(safety,-.016,.466,.117*s,.124,.048,.057);
    for(const y of [.354,.384])pad(canvas,.228,y,z,.008,.009,.051);
    for(let i=0;i<7;i++)pad(sun,.215,.102+i*.018,z+.056*s,.002,.003,.001);
    // Strap tails anchored on each side and an inflation toggle.
    bar(web,[.119,.365,.164*s],[.184,.198,.172*s],.009);
    pad(ochre,.164,.267,.177*s,.014,.018,.008);
    pad(canvas,-.198,.32,.074*s,.008,.044,.018);
  }
  for(const y of [.108,.236]){
    loft(.02,0,[[y-.02,.237,.195,cinch],[y-.016,.24,.197,web],
      [y+.016,.24,.197,cinch],[y+.02,.234,.19,rubber]],.34,16);
    pad(rubber,.255,y,0,.012,.024,.069);
    pad(steel,.269,y,0,.008,.022,.055);
    pad(cinch,.277,y,0,.006,.015,.044);
    pad(buckle,.284,y,0,.005,.017,.01);
    for(const sign of [-1,1])pad(steel,.262,y,sign*.103,.005,.023,.009);
  }
  pad(safety,-.079,.489,0,.082,.047,.127);
  if(who.name==='Peter'){
    // Two independent optical barrels with dark recessed lenses.
    for(const s of [-1,1]){
      const z=.046*s;
      bar(web,[.067,.527,.089*s],[.285,.36,z],.006);
      bar(rubber,[.285,.394,z],[.313,.258,z],.033,14);
      bar(steel,[.29,.369,z],[.295,.347,z],.036,14);
      bar(bronze,[.309,.285,z],[.316,.253,z],.04,14);
      bar(rubber,[.315,.258,z],[.317,.25,z],.037,14);
      oval(0x164657,.317,.25,z,.03,.004,.03);
    }
    pad(web,.291,.347,0,.017,.021,.058);
  }
}

function portrait({joint,loft,pad,oval,bar},who){
  const {skin,hair}=who,helm=who.name==='Ruby',peter=who.name==='Peter';
  const cheek=helm?0x9d563e:peter?0xd29474:0xc98058;
  const head=joint();
  // Origin at the joint just beneath the ears, +X through the nose.
  loft(0,0,[[-.069,.052,.057,skin],[-.022,.06,.059,skin],
    [-.007,.069,.059,cheek,.021],[.012,.086,.071,skin,.009],
    [.047,.098,.081,cheek,.003],[.078,.104,.083,skin,-.005],
    [.104,.11,.085,skin,-.006],[.148,.102,.081,skin,-.013],
    [.176,.079,.07,hair,-.017],[.191,.038,.056,hair,-.017]],.85,24);
  loft(.094,0,[[.04,.005,.011,skin],[.047,.014,.018,cheek],
    [.054,.021,.014,cheek],[.065,.012,.011,skin],[.094,.005,.008,skin]],.84,10);
  for(const s of [-1,1]){
    oval(skin,-.014,.053,s*.081,.022,.032,.012);
    oval(0x723f2d,-.008,.055,s*.09,.011,.02,.005);
    bar(hair,[.103,.099,s*.016],[.098,.104,s*.036],.0036);
    bar(hair,[.098,.104,s*.036],[.083,.101,s*.055],.0031);
    oval(skin,.078,.094,s*.052,.009,.011,.014);
    oval(hair,-.031,.097,s*.075,.039,.019,.009);
  }
  oval(helm?0x70342c:0x8c4936,.097,.023,0,.005,.003,.022);
  oval(cheek,.095,.017,0,.005,.004,.021);
  oval(hair,-.061,.092,0,.066,.094,.088,18);
  oval(hair,-.018,.156,0,.118,.06,.092,18);
  // Curls lie over the temples. The pilot's hair is tied back.
  const glint=helm?0x44261e:peter?0x64432c:0x422e21;
  for(let i=0;i<18;i++){
    const a=i*2*PI/18;
    oval(i%4?hair:glint,-.016+.095*cos(a),.153+.011*sin(i*7),.071*sin(a),
      .034,.039,.026,8);
  }
  if(helm){
    oval(hair,-.127,.082,0,.059,.053,.066,14);
    for(let i=-3;i<=3;i++)oval(i%2?hair:glint,-.143,.09+.026*cos(i),.046*sin(i),.035,.033,.025,7);
    loft(-.019,0,[[.117,.12,.098,0x72221b],[.121,.126,.105,brick],
      [.14,.128,.105,0xd34d31],[.157,.127,.105,brick],[.162,.123,.102,brick]],1,24);
    pad(brick,-.149,.128,.039,.021,.018,.032);
    bar(brick,[-.151,.127,.037],[-.192,.044,.062],.012);
    oval(hair,.07,.126,-.065,.014,.028,.014);
  }
  // The eyes and lids close together about a fixed horizontal axis.
  const eyes=joint();
  for(const s of [-1,1]){
    oval(0x573124,.084,0,s*.034,.012,.0075,.017,12);
    oval(0xd7b492,.088,-.001,s*.034,.009,.005,.014);
    oval(0x261611,.096,0,s*.033,.003,.005,.006);
    oval(0xd4b895,.0987,.001,s*.032,.0005,.0008,.0008,6);
  }
  return {head,eyes};
}

function sleeve({joint,oval,loft,pad},who,length,r,upper,leg=false){
  const p=joint(),c=leg?0x334147:who.shirt,dark=leg?0x202b34:who.fold;
  oval(c,0,.012,0,r,.989*r,.98*r,12);
  const folds=[[0,.91,dark],[.065,.991,c],[.148,1.036,c],[.36,.942,c],
    [.435,.89,dark],[.50,.972,c],[.56,.906,c],[.64,.951,c],[.679,.904,dark],
    [.744,.957,c],[.87,.852,c],[.91,.876,dark],[.946,.881,c],[1,.74,dark]];
  loft(0,0,folds.map(([y,w,color])=>[length*y,r*w,r*w*.976,color]));
  if(upper&&leg)pad(web,.086,.2,0,.023,.076,.064);
  if(!upper)loft(0,0,[[length-.046,r*.899,r*.914,web],
    [length-.029,r*.916,r*.926,steel],[length-.026,r*.91,r*.913,web],
    [length-.012,r*.903,r*.904,cinch],[length+.009,r*.827,r*.866,rubber]]);
  return p;
}

function shod(kit,who){
  const {pad,joint,loft}=kit;
  const thigh=sleeve(kit,who,.435,.098,true,true);
  const shin=sleeve(kit,who,.375,.076,false,true);
  const boot=joint();
  loft(0,0,[[-.091,.131,.062,rubber,.042],[-.077,.141,.064,rubber,.042],
    [-.068,.141,.064,steel,.042],[-.061,.14,.064,rubber,.042],
    [-.047,.138,.061,web,.04],[-.019,.134,.061,web,.039],
    [.003,.106,.06,rubber,.024],[.028,.077,.062,web],[.077,.076,.06,web],
    [.09,.071,.059,cinch]],.56,14);
  for(let j=0;j<4;j++)pad(steel,.051+.017*j,.024-.013*j,0,.004,.004,.054);
  return {thigh,shin,boot};
}

function arms(kit,who,s){
  const {pad,bar,joint,oval}=kit;
  const arm=sleeve(kit,who,.304,.081,true);
  // The captain takes Jimmy's place between trial and crossing.
  const cuff=who.name==='Passenger';
  if(cuff)for(const y of [.144,.169])
    bar(bronze,[0,y-.006,0],[0,y+.006,0],.084,16);
  const fore=sleeve(kit,who,.267,.066,false);
  const palm=joint();
  const helm=who.name==='Ruby'&&s<0;
  if(helm){
    // Grip the actual wooden section, radius 39 mm. Follow arcs just
    // outside its surface instead of centring a fist on the handle.
    pad(web,0,.057,.012,.047,.016,.042);
    pad(rubber,.019,.047,.059,.041,.026,.025);
    for(let i=0;i<4;i++){
      const x=(i-1.5)*.023;
      const point=a=>[x,.052*cos(a),-.052*sin(a)];
      for(let j=0;j<6;j++){
        const a=.41*j,b=a+.41;
        bar(j===5?rubber:web,point(a),point(b),.0106);
        oval(j?rubber:web,...point(a),.0109,.0108,.0109,6);
      }
    }
    bar(rubber,[.029,.044,.047],[.047,.003,.054],.013);
    bar(web,[.047,.003,.054],[.044,-.026,.049],.013);
  }else{
    pad(web,.001,.011,0,.056,.023,.046);
    pad(who.fold,.005,.033,0,.041,.008,.034);
    for(let i=0;i<4;i++){
      const z=(i-1.5)*.021,w=.01,tip=.11-.007*(i-1)**2;
      bar(web,[.036,.011,z],[.079,.005,z],w);
      bar(rubber,[.079,.005,z],[tip,-.021,z],w);
      oval(rubber,tip,-.021,z,w,w,w,6);
    }
    bar(web,[-.023,.014,s*-.031],[.043,-.006,s*-.066],.014);
    oval(rubber,.044,-.005,s*-.065,.014,.013,.013,6);
  }
  return {arm,fore,palm,helm};
}

function between(bone,a,b,length){
  const axis=b.clone().sub(a);
  bone.position.copy(a);bone.scale.y=axis.length()/length;
  bone.quaternion.setFromUnitVectors(Y,axis.normalize());
}
function elbow(arm,fore,shoulder,wrist,direction){
  const u=.304,l=.267;
  const delta=wrist.clone().sub(shoulder),length=delta.length();
  delta.normalize();
  const along=(u*u-l*l+length*length)/(2*length);
  direction.addScaledVector(delta,-delta.dot(direction)).normalize();
  const v=shoulder.clone().addScaledVector(delta,along)
    .addScaledVector(direction,sqrt(max(0,u*u-along*along)));
  between(arm,shoulder,v,u);between(fore,v,wrist,l);
}

// The shadows follow the same 24 facets as the drums. The soft edge
// falls away over the orange hoops and is never projected on the water.
function shade(mesh,z){
  const g=new T.BufferGeometry(),xyz=[],tint=[],indices=[];
  for(let i=-10;i<=10;i++)for(let j=-4;j<=4;j++){
    const x=i*.027,offset=.305*sin(j*PI/12);
    const y=.117+.305*cos(j*PI/12);
    const opacity=.75*Math.exp(-3*(x*x/.052+(offset-z)**2/.073));
    xyz.push(x,y+.00065,offset-z);
    tint.push(.051,.043,.027,opacity);
    if(i<10&&j<4){
      const p=(i+10)*9+j+4;
      indices.push(p,p+1,p+9,p+1,p+10,p+9);
    }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Float32BufferAttribute(tint,4));
  g.setIndex(indices);
  mesh.add(new T.Mesh(g,new T.MeshBasicMaterial({
    vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,
    polygonOffsetFactor:-1,polygonOffsetUnits:-1
  })));
}

const helmStart=V(-1.182,.602,.24),helmTip=V(-.92,.553,.396);
const handle=helmTip.clone().sub(helmStart).normalize(),across=handle.clone().cross(Y).normalize();
const grip=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(
  handle,across.clone().cross(handle),across));

// The same people walk the city in chapter 23. Keep their faces,
// equipment, proportions and joint origins identical between scenes.
function outfit(who,pov=false,trim){
  const kit=tailor(),{joint,loft,oval}=kit;
  const trunk=joint();
  vest(kit,who);
  trim?.(kit);
  if(!pov)loft(.034,0,[[.428,.068,.068,who.fold],[.483,.07,.078,who.shirt],
    [.489,.061,.068,who.skin],[.594,.062,.062,who.skin,.024]]);
  const face=pov?null:portrait(kit,who);
  const lap=joint();
  oval(0x334047,0,0,0,.129,.109,.166,14);
  return {kit,trunk,face,lap,leg:()=>shod(kit,who),arm:s=>arms(kit,who,s)};
}

export function shoreUniform(name,trim){
  return outfit(seats.find(who=>who.name===name),false,trim);
}

function member(group,who,index){
  const helm=index===0,pov=index===3,side=Math.sign(who.z);
  const uniformRig=outfit(who,pov);
  const {kit,trunk,face,lap}=uniformRig;
  let right;
  const limbs=[-1,1].map(s=>{
    const leg=uniformRig.leg();
    if(pov&&s>0)right=kit.count();
    const armsRig=uniformRig.arm(s);
    // Straddle the curved metal. The inner boot rests between the
    // drums and the outer boot hangs just beyond the wire basket.
    const inboard=s!==side;
    const hip=V(.005,helm&&inboard?.536:.528,s*.098);
    const knee=V(.322,.48,s*(inboard?.383:.411));
    const ankle=V(inboard?.241:.274,inboard?.166:.123,s*(inboard?.455:.474));
    if(index===1&&inboard)ankle.y=.205;
    if(helm&&inboard){
      knee.set(.30,.493,-.418);
      ankle.set(.192,.19,-.478);
    }
    between(leg.thigh,hip,knee,.435);between(leg.shin,knee,ankle,.375);
    leg.boot.position.copy(ankle);leg.boot.rotation.y=-s*(inboard?.012:.135);
    return {s,knee,...armsRig};
  });
  const mesh=kit.mesh();
  mesh.name='Resolution · '+who.name;
  mesh.position.set(who.x,0,who.z);
  let trial,uniform;
  if(pov){
    uniform=mesh.geometry.attributes.color;
    trial=uniform.clone();
    const dyes=new Map([[who.shirt,0x4f7084],[who.fold,0x314552],[bronze,0x54778b]]);
    for(let i=0;i<trial.count;i++){
      const color=new T.Color().fromBufferAttribute(trial,i);
      const tint=dyes.get(color.getHex());
      if(tint)color.set(tint).toArray(trial.array,i*3);
    }
  }
  shade(mesh,who.z-side*.561);
  group.add(mesh);
  lap.position.set(0,.531,0);
  return p=>{
    mesh.visible=p.guard?helm:!pov||p.aboard>.99;
    if(!mesh.visible)return;
    const t=p.t??0,phase=t+index*2.41;
    if(pov){
      // Jimmy wears slate on the trial. Norton takes his place at
      // daybreak. At the gunwale the spoon rig supplies the right arm.
      mesh.geometry.setAttribute('color',p.trial?trial:uniform);
      mesh.geometry.setDrawRange(0,t>=190&&t<=207?right:Infinity);
    }
    const drift=p.still?0:1;
    const look=ease(t,165+index,172+index)-ease(t,185+index,192+index);
    const glance=ease(t,16,20)-ease(t,23,28);
    const breath=.0045*drift*sin(phase*1.57);
    const trim=ease(p.speed??0,0,3);
    trunk.position.set(0,.53+breath,0);
    // Reach out over the gunwale. The camera moves 28 cm while the
    // upper chest moves just 10 cm, keeping the near shoulder in view.
    const reach=pov?ease(t,190,197)-ease(t,202,207):0;
    trunk.rotation.set(.21*reach+.025*drift*sin(.84*phase),-.026*side,-.07-.048*trim+
      .14*look+.016*drift*cos(phase*.76));
    const point=(x,y,z)=>V(x,y,z).applyQuaternion(trunk.quaternion).add(trunk.position);
    if(face){
      const {head,eyes}=face;
      head.position.copy(point(.06,.572,0));
      const turn=drift*(.18*sin(.32*phase)+.064*sin(.93*phase));
      const pitch=drift*(.023*sin(.77*phase)+.041*sin(.49*phase));
      head.rotation.set(.048*sin(index+1),turn-side*.11+glance*.42,
        -.067+pitch+.95*look,'YXZ');
      eyes.position.copy(V(0,.082,0).applyQuaternion(head.quaternion)).add(head.position);
      eyes.quaternion.copy(head.quaternion);
      const blink=(phase*1.03)%4.57;
      eyes.scale.y=1-.96*drift*(ease(blink,1.9,1.98)-ease(blink,1.98,2.09));
    }
    for(const {s,knee,arm,fore,palm,helm:steer} of limbs){
      const shoulder=point(.018,.417,s*.216);
      if(steer){
        palm.position.copy(helmStart).lerp(helmTip,.41).sub(mesh.position);
        palm.quaternion.copy(grip);
      }else{
        palm.position.copy(knee).add(V(-.05,.116,-s*.034));
        palm.rotation.set(.13*s,-.17*s,-.16);
      }
      const wrist=(steer?V(.019,.071,.074):V(-.056,.016,0))
        .applyQuaternion(palm.quaternion).add(palm.position);
      elbow(arm,fore,shoulder,wrist,V(steer?-.86:-.89,steer?-.54:-.46,s*(steer?.21:.67)));
    }
    for(const b of kit.joints)b.updateMatrixWorld();
  };
}

export function voyageCrew(frame){
  const group=new T.Group();group.name='Resolution · boat party';
  frame.add(group);
  const update=seats.map((person,i)=>member(group,person,i));
  return p=>{
    group.visible=!!p;
    if(p)for(const place of update)place(p);
  };
}
