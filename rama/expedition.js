import * as T from './vendor/three.module.min.js';

// Chapter 13. Joe follows Boris in the pool of light. On the bank both
// sit back to belay Norton. Each walking frame is in metres, +X ahead,
// +Y up and +Z to the right, wherever the team is on the inner wall.
const {sin,cos,PI,max,min,sqrt,atan2}=Math, smooth=T.MathUtils.smoothstep;
const V=(...v)=>new T.Vector3(...v);
const rubber=0x181c1e, graphite=0x303537, steel=0x869496, bone=0xdecfae,
  web=0x4d504b, strap=0x2d2822, seam=0x686859, sole=0x141414;

// Rigid patches on a local skeleton keep the pack and soles from flexing
// with the coat. All the folded fabric, metalwork and skin share a draw.
export function outfit(joe,shore=false){
  const peter=joe&&shore;
  const distant=[];
  const joints=[],pos=[],col=[],faces=[],skin=[],weight=[];
  const coat=peter?0x1a6265:joe?0x386c96:0xcb5921, dark=peter?0x11343c:joe?0x20445f:0x823417,
    trim=peter?0x6eaaa9:joe?0x638db0:0xf7904c, hair=peter?0x473828:joe?0x8c4022:0x30251b,
    trouser=joe?0x273944:0x403d39, canvas=peter?0x475969:joe?0x766850:0x54615c;
  const skull=joe?0xd9966b:0xc78259;
  function joint(){
    const b=new T.Bone();
    joints.push(b);
    return b;
  }
  const shade=new T.Color();
  function vertex(c,x,y,z){
    const n=pos.length/3;
    pos.push(x,y,z);
    shade.set(c).toArray(col,n*3);
    skin.push(joints.length-1,0,0,0);weight.push(1,0,0,0);
    return n;
  }
  // Superelliptic horizontal rings. The offset parameter gives boots
  // and noses their asymmetric silhouette without a separate toe cap.
  function stack(x,z,rows,power=1,N=12){
    const curve=s=>Math.sign(s)*Math.abs(s)**power;
    let last;
    for(const [y,w,d,c,dx=0] of rows){
      const row=pos.length/3;
      for(let i=0;i<N;i++){
        const a=2*PI*i/N;
        vertex(c,x+dx+w*curve(cos(a)),y,z+d*curve(sin(a)));
      }
      if(last!=null)for(let i=0;i<N;i++){
        const k=(i+1)%N;
        faces.push(last+i,row+i,row+k,last+i,row+k,last+k);
      }
      last=row;
    }
    const first=last-(rows.length-1)*N;
    for(let i=1;i<N-1;i++)faces.push(first,first+i,first+i+1,last,last+i+1,last+i);
    // Further than the foot of the cliff only the outer silhouette
    // is resolved. Keep the original skin weights, thinning the rings
    // and omitting straps, fasteners, gloves' fingers and hair.
    if(shore&&rows.some(([,w,d])=>max(w,d)>.056)){
      const stride=N%2?1:2;
      let a=first;
      for(let r=2;a!==last;r+=2){
        const b=min(last,first+r*N);
        for(let i=0;i<N;i+=stride){
          const k=(i+stride)%N;
          distant.push(a+i,b+i,b+k,a+i,b+k,a+k);
        }
        a=b;
      }
      for(let i=stride;i<N-stride;i+=stride)
        distant.push(first,first+i,first+i+stride,last,last+i+stride,last+i);
    }
  }
  function pad(c,x,y,z,w,h,d,power=.54){
    stack(x,z,[[y-h,.8*w,.8*d,c],[y-.8*h,w,d,c],[y+.8*h,w,d,c],[y+h,.8*w,.8*d,c]],power,8);
  }
  function oval(c,x,y,z,w,h,d,n=10){
    stack(x,z,[-1,-.76,-.36,.15,.62,.9,1].map(k=>{
      const r=sqrt(max(.002,1-k*k));
      return [y+k*h,r*w,r*d,c];
    }),1,n);
  }
  const trunk=joint();
  stack(0,0,[[-.09,.104,.15,trouser],[-.05,.146,.182,dark],[.025,.151,.18,coat],
    [.05,.135,.17,dark],[.072,.142,.174,coat],[.13,.128,.17,dark],
    [.17,.151,.177,coat],[.21,.146,.174,coat],[.24,.152,.18,coat],
    [.29,.161,.192,coat,.008],[.32,.152,.192,dark],[.333,.164,.197,coat],
    [.412,.148,.211,coat],[.476,.133,.21,dark],[.516,.111,.162,dark],
    [.548,.095,.113,coat]],.81,18);
  // Padded collar, zip, chest radio and climbing harness.
  oval(dark,-.074,.506,0,.126,.098,.151);
  oval(coat,-.084,.54,0,.115,.088,.15);
  stack(.027,0,[[.48,.095,.123,graphite],[.534,.119,.14,coat],
    [.55,.119,.14,trim],[.565,.114,.13,dark],[.60,.098,.114,graphite]]);
  stack(0,0,[[.075,.147,.187,strap],[.09,.153,.19,web],[.14,.15,.186,web],[.15,.146,.182,strap]],.72);
  pad(rubber,.151,.116,0,.016,.036,.048);pad(steel,.17,.116,0,.009,.022,.034);
  pad(dark,.157,.344,0,.02,.152,.012);
  pad(steel,.179,.447,0,.004,.02,.007);
  // A heavy canvas rucksack. Twin lashings over the folded top, side
  // bottle, detachable tool roll, and a high-visibility rear tab.
  stack(-.221,0,[[.046,.075,.133,strap],[.072,.119,.17,graphite],
    [.115,.124,.176,canvas],[.178,.117,.169,canvas],[.231,.126,.174,canvas],
    [.36,.123,.17,canvas],[.455,.11,.16,web],[.484,.092,.142,strap]],.49);
  pad(web,-.23,.455,0,.137,.059,.177);
  pad(canvas,-.352,.227,0,.031,.107,.099);
  pad(strap,-.351,.322,0,.04,.021,.11);
  pad(graphite,-.369,.417,0,.007,.024,.09);
  pad(joe?0xefb657:bone,-.378,.417,0,.004,.012,.085);
  pad(graphite,-.245,.013,0,.086,.071,.204,.81);
  stack(-.241,-.192,[[.124,.039,.039,web],[.164,.046,.046,canvas],
    [.316,.047,.047,steel],[.351,.032,.032,steel],[.36,.033,.033,rubber],
    [.374,.033,.033,rubber]]);
  for(const side of [-1,1]){
    const z=side*.117;
    pad(strap,-.217,.517,z,.132,.007,.018);
    pad(strap,-.351,.257,z,.011,.183,.018);
    pad(rubber,-.361,.366,z,.017,.026,.023);
    pad(steel,-.377,.37,z,.004,.018,.016);
    pad(strap,-.248,.013,z,.09,.075,.015,.86);
    pad(graphite,.134,.369,z,.022,.122,.03);
    pad(web,.136,.434,z,.026,.059,.026);
    pad(steel,.163,.389,z,.006,.015,.021);
    pad(rubber,0,.507,z,.11,.023,.027);
    pad(canvas,-.022,.103,side*.186,.073,.049,.029);
    pad(steel,-.005,.111,side*.218,.01,.014,.004);
  }
  pad(graphite,.151,.352,.131,.023,.068,.033);
  pad(rubber,.17,.359,.131,.01,.046,.025);
  pad(steel,.18,.371,.131,.006,.019,.02);

  const head=joint();
  stack(0,0,[[-.059,.056,.05,skull,.048],[-.02,.088,.071,skull,.019],
    [.07,.099,.087,skull],[.136,.092,.083,skull],[.186,.072,.067,hair]],.93);
  oval(hair,-.03,.111,0,.098,.117,.105,14);
  // Short curls behind the elastic headband and above it.
  for(let i=-5;i<=5;i++){
    const a=i*.302;
    oval(!shore&&joe&&i%2?0x964827:hair,-.025-.079*cos(a),.056+.008*cos(i*4),.077*sin(a),
      .03,.041,.034,7);
    oval(!shore&&joe&&i%2?0xaa5333:hair,.062*cos(a),.185+.009*sin(i*3),.062*sin(a),.038,.033,.028,7);
  }
  oval(skull,.096,.042,0,.021,.029,.015);
  for(const s of [-1,1]){
    oval(skull,-.022,.045,s*.086,.016,.031,.013);
    pad(hair,.095,.095,s*.035,.007,.006,.028);
    oval(0x61473a,.095,.072,s*.037,.007,.006,.018);
    oval(0x221e1c,.101,.072,s*.037,.003,.005,.006);
    oval(graphite,-.039,.072,s*.096,.027,.035,.012);
  }
  stack(.018,0,[[-.094,.08,.08,graphite],[-.059,.1,.096,rubber],
    [-.013,.101,.094,graphite],[.012,.09,.087,graphite,.003]]);
  stack(-.012,0,[[.104,.12,.106,graphite],[.119,.121,.107,web],
    [.128,.122,.107,graphite],[.146,.121,.106,rubber]]);
  pad(rubber,.111,.125,0,.025,.025,.054);
  pad(steel,.136,.125,0,.013,.02,.028);
  pad(bone,.15,.125,0,.004,.016,.023);

  function sleeve(length,r,c,fold){
    stack(0,0,[[0,.91,fold],[.038,.95,c],[.12,1.04,c],[.19,1,c],[.222,.97,fold],
      [.25,1.04,c],[.35,.99,c],[.57,.96,c],[.64,.91,fold],[.675,.95,c],
      [.79,.91,c],[.83,.84,fold],[.864,.9,c],[.96,.78,c],[1,.76,fold]]
      .reverse().map(([t,s,col])=>[-length*t,r*s,.94*r*s,col]),1,10);
  }
  const limbs=[];
  for(const side of [-1,1]){
    const thigh=joint();
    sleeve(.43,.103,trouser,graphite);
    pad(graphite,-.008,-.19,side*.093,.075,.082,.021);
    pad(trouser,-.008,-.19,side*.108,.072,.074,.016);
    pad(web,.002,-.135,side*.124,.067,.019,.006);
    const shin=joint();
    sleeve(.437,.086,trouser,graphite);
    oval(trouser,.008,0,0,.081,.087,.079);
    oval(graphite,.058,-.009,0,.045,.079,.067);
    pad(graphite,0,-.343,0,.085,.071,.076,.83);
    pad(web,0,-.303,0,.087,.015,.077,.83);
    const boot=joint();
    stack(0,0,[[-.108,.145,.063,sole,.046],[-.081,.15,.068,rubber,.05],
      [-.075,.149,.069,seam,.05],[-.05,.147,.067,graphite,.049],
      [-.013,.136,.067,joe?0x253b54:0x503e33,.046],[.035,.09,.07,graphite,.01],
      [.098,.086,.067,rubber],[.108,.083,.069,web]],.62);
    for(let i=0;i<4;i++)pad(seam,.08+i*.014,.045-i*.014,0,.006,.007,.04);
    const arm=joint();
    oval(coat,.003,-.032,0,.091,.106,.092);
    sleeve(.313,.085,coat,dark);
    pad(dark,0,-.131,side*.076,.049,.064,.01);
    pad(trim,0,-.119,side*.089,.039,.018,.004);
    pad(bone,0,-.128,side*.094,.033,.006,.004);
    const forearm=joint();
    oval(dark,0,0,0,.072,.079,.073);
    sleeve(.27,.072,coat,dark);
    pad(graphite,0,-.251,0,shore?.069:.065,.032,shore?.066:.057,.81);
    pad(trim,0,-.213,0,.07,.009,.059,.81);
    if(!peter){
      oval(strap,.004,-.312,0,.049,.071,.041);
      for(let i=-1;i<3;i++)oval(graphite,(i-.5)*.021,-.355,side*-.012,.015,.041,.029,7);
      oval(graphite,.041,-.308,side*-.027,.023,.039,.023);
    }
    limbs.push({side,thigh,shin,boot,arm,forearm});
  }
  // Peter's field glasses, focus drum, knurled collars and brass
  // objective rims are mounted together. Local +X is the optical axis.
  let glasses;
  const lanyards=[],tails=[];
  if(peter){
    glasses=joint();
    function cylinder(z,rows){
      const a=pos.length;
      stack(0,z,rows.map(([x,r,c])=>[x,r,r,c]),1,14);
      for(let i=a;i<pos.length;i+=3){
        const x=pos[i];
        pos[i]=pos[i+1];pos[i+1]=-x;
      }
    }
    pad(graphite,.061,0,0,.043,.018,.039);
    cylinder(0,[[.014,.01,rubber],[.022,.014,steel],[.049,.014,graphite],[.073,.009,rubber]]);
    for(const side of [-1,1]){
      const z=side*.037;
      cylinder(z,[[0,.017,graphite],[.004,.019,rubber],[.017,.019,rubber],
        [.021,.015,steel],[.026,.017,graphite],[.032,.023,web],
        [.04,.024,graphite],[.101,.025,graphite],[.105,.021,steel],
        [.112,.024,graphite],[.142,.032,web],[.153,.033,graphite],
        [.158,.033,0xad8453],[.162,.032,rubber],[.162,.028,0x182329],
        [.165,.024,0x174051],[.167,.011,0x367182]]);
      oval(0xf8d292,.167,.013,z-.007,.0016,.0029,.0033);
      pad(steel,.044,0,.063*side,.008,.006,.005);
    }
    for(const side of [-1,1]){
      const b=joint();
      pad(strap,0,-.5,0,.003,.5,.005);
      lanyards.push({b,side});
    }
    // Allow Peter's wrists to turn as his fingertips close over the
    // two barrels. The finger joints stay together inside the glove.
    for(const limb of limbs){
      limb.glove=joint();
      oval(strap,0,.005,0,.052,.056,.035);
      for(let i=-1;i<3;i++){
        const x=(i-.5)*.022;
        oval(graphite,x,-.035,0,.015,.031,.022,8);
        oval(graphite,x,-.05,limb.side*.011,.014,.015,.03,8);
      }
      oval(graphite,-.021,.012,limb.side*.034,.024,.025,.034);
    }
  }
  // A folded cloth tail over each pack is the first visible movement
  // of the air. The cloth is skinned in one unbroken strip.
  const tailStart=pos.length/3;
  if(shore){
    for(let i=0;i<=7;i++){
      tails.push(joint());
      const w=.033-.001*i;
      const row=pos.length/3;
      for(let j=0;j<6;j++){
        const theta=j*PI/3;
        vertex(i===6?bone:j===1?trim:coat,cos(theta)*.005,0,sin(theta)*w);
      }
      if(i)for(let j=0;j<6;j++){
        const a=row+j,b=row+(j+1)%6;
        faces.push(a-6,b-6,a,a,b-6,b);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(skin,4));
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(weight,4));
  g.setIndex(faces);
  g.computeVertexNormals();
  // These sections are coincident until the bones unfold them.
  // Use normals from the elliptical cross section at rest.
  for(let i=tailStart;i<pos.length/3;i++){
    const a=(i-tailStart)%6*PI/3;
    const n=V(cos(a),0,.17*sin(a)).normalize();
    g.attributes.normal.setXYZ(i,n.x,n.y,n.z);
  }
  const mesh=new T.SkinnedMesh(g,new T.MeshStandardMaterial({
    vertexColors:true,roughness:.8,metalness:.04,alphaHash:true
  }));
  // Bone matrices stay in metres near the origin even 20 km from the hub.
  mesh.bindMode=T.DetachedBindMode;
  mesh.bind(new T.Skeleton(joints),new T.Matrix4());
  mesh.boundingSphere=new T.Sphere(V(0,.88,0),1.25);
  let far;
  if(shore){
    far=new T.BufferGeometry();
    for(const [key,attr] of Object.entries(g.attributes))far.setAttribute(key,attr);
    far.setIndex(distant);
  }
  return {mesh,trunk,head,limbs,joints,glasses,lanyards,tails,near:g,far};
}

const down=V(0,-1,0);
// Two-link inverse kinematics. Anchor the boot throughout the support
// phase. On the bank, solve for the rope instead of swinging the arms.
export function bend(upper,lower,from,to,through,a,b){
  const axis=to.clone().sub(from),d=min(axis.length(),a+b);
  axis.normalize();
  const along=.5*(d+(a*a-b*b)/max(.001,d));
  const off=sqrt(max(0,a*a-along*along));
  through.addScaledVector(axis,-axis.dot(through)).normalize();
  const hinge=from.clone().addScaledVector(axis,along).addScaledVector(through,off);
  upper.position.copy(from);
  upper.quaternion.setFromUnitVectors(down,hinge.clone().sub(from).normalize());
  lower.position.copy(hinge);
  lower.quaternion.setFromUnitVectors(down,to.clone().sub(hinge).normalize());
}

// 15-05, 15-17…21. Bring the eyepieces to the face, keeping both
// barrels parallel. Hands follow the casing through the whole lift.
function observe(figure,p,peter){
  const {trunk,head,glasses,lanyards,tails}=figure;
  const {time,wind,raise}=p;
  const t=time+(peter?0:1.85);
  const look=smooth(time,43,48)*(1-smooth(time,60,68));
  const watch=smooth(time,65,72)*(1-smooth(time,85,88));
  const stop=1-p.gait;
  head.rotation.y+=.18*stop*sin(t*.82)*(1-watch);
  head.rotation.z+=wind*.14-.32*stop*look;
  // Seen from the party's position on the rim, the top of New York
  // is seven degrees above eye level and just east of the meridian.
  head.rotation.y=T.MathUtils.lerp(head.rotation.y,.047+.007*sin(t*1.3),watch);
  head.rotation.z=T.MathUtils.lerp(head.rotation.z,.123+.004*sin(t*1.2),watch);
  // Follow Laura down the westward stair and back.
  const stair=smooth(time,111,118)*(1-smooth(time,199,204));
  head.rotation.y=T.MathUtils.lerp(head.rotation.y,-1.12+.093*sin(t*.5),stair);
  head.rotation.z-=.36*stair;
  head.rotation.y+=wind*(peter?-.38:.41);
  if(glasses){
    const rest=V(.22,.382,.016*sin(t*3)).applyQuaternion(trunk.quaternion).add(trunk.position);
    const eyes=V(.112,.072,0).applyQuaternion(head.quaternion).add(head.position);
    glasses.position.lerpVectors(rest,eyes,raise);
    glasses.position.x+=.129*sin(PI*raise);
    glasses.rotation.set(.034*sin(t),.044*sin(t*2),-1.42+.054*sin(t*4));
    glasses.quaternion.slerp(head.quaternion,raise);
    for(const {b,side} of lanyards){
      b.position.set(.08,.536,.102*side).applyQuaternion(trunk.quaternion).add(trunk.position);
      const to=V(.044,0,.068*side).applyQuaternion(glasses.quaternion).add(glasses.position).sub(b.position);
      b.scale.y=to.length();
      b.quaternion.setFromUnitVectors(down,to.normalize());
    }
  }
  let a;
  for(let i=0;i<tails.length;i++){
    const joint=tails[i],f=i/(tails.length-1);
    const flow=wind*f;
    const wave=sin(t*8.4-i*.85);
    const flutter=flow*(.86+.22*wave)+p.gait*.047*sin(5*t-i*.6);
    joint.rotation.set(-.24*flow,flow*.39*wave,-.135-flutter);
    joint.quaternion.premultiply(trunk.quaternion);
    if(!i)joint.position.set(-.37,.506,-.082).applyQuaternion(trunk.quaternion).add(trunk.position);
    else joint.position.copy(a.position).add(V(0,-.042,0).applyQuaternion(joint.quaternion));
    a=joint;
  }
}
export function animate(figure,p,joe){
  const {mesh,trunk,head,limbs,joints}=figure;
  mesh.material.opacity=p.pair;
  const brace=p.guard?p.rope:0, gait=p.guard?0:p.gait, t=p.time+(joe?0:2.8);
  const cycle=(p.stride/1.44+(joe?.04:.39))%1, swing=cos(cycle*2*PI)*gait;
  const lift=sin(cycle*2*PI);
  const breath=sin(t*1.93)*.004;
  trunk.position.set(-.024*brace,.892+.032*gait*lift*lift-.714*brace+breath,
    .037*gait*lift);
  trunk.rotation.set(.014*gait*lift,.093*swing,-.093-.023*gait*lift*lift-.095*brace);
  head.position.set(.049,.637,0).applyQuaternion(trunk.quaternion).add(trunk.position);
  head.rotation.set(.018*sin(1.1*t),.12*sin(.84*t)+.053*sin(1.61*t),
    -.195-.45*brace+.036*cos(1.37*t)+.017*gait*sin(cycle*4*PI));
  if(figure.tails.length)observe(figure,p,joe);
  for(const {side:s,thigh,shin,boot,arm,forearm,glove} of limbs){
    const phase=(cycle+(s<0?.5:0))%1;
    const airborne=max(0,(phase-.5)*2), swingFoot=sin(airborne*PI)*gait;
    const h=.36-1.44*phase+1.44*smooth(phase,.5,1);
    const ankle=V(h*gait+s*.077*(1-gait)+.63*brace,
      .108+swingFoot*(.144-.042*sin(airborne*PI*2)),s*(.129+.04*brace));
    boot.position.copy(ankle);
    boot.rotation.set(0,-s*.065,-.48*swingFoot*cos(airborne*PI));
    const hip=V(-.002,-.002,s*.098).applyQuaternion(trunk.quaternion).add(trunk.position);
    bend(thigh,shin,hip,ankle,V(1,0,s*.19),.43,.437);
    const shoulder=V(.003,.454,s*.213).applyQuaternion(trunk.quaternion).add(trunk.position);
    // The arm opposite the lead leg swings forward.
    const hand=V(.106-.243*s*swing,-.601+.051*swing*swing-.037*s*swing,s*.058).add(shoulder);
    if(p.guard){
      const across=joe?.304:-.304;
      const inner=joe?s:-s;
      hand.lerp(V(.32+inner*.06,.963+.026*s,across*(.65+.19*inner)),brace);
    }
    const through=V(-.7,-1,s*.24);
    if(figure.glasses){
      const {glasses}=figure;
      const grasp=V(.074,-.008,.085*s).applyQuaternion(glasses.quaternion).add(glasses.position);
      const hold=smooth(p.raise,0,.58);
      hand.lerp(grasp,hold);
      through.lerp(V(.72,-1,s*.46),hold);
    }
    bend(arm,forearm,shoulder,hand,through,.313,.316);
    if(glove){
      glove.position.set(0,-.316,0).applyQuaternion(forearm.quaternion).add(forearm.position);
      const grip=new T.Quaternion().setFromAxisAngle(V(1,0,0),s*2.54);
      grip.premultiply(figure.glasses.quaternion);
      glove.quaternion.copy(forearm.quaternion).slerp(grip,smooth(p.raise,.12,.68));
    }
  }
  for(const b of joints)b.updateMatrixWorld();
}

const transparent={transparent:true,depthWrite:false};
// A single transparent layer combines near-field occlusion, the cast
// shadow of each leg & pack, and the footprint of the headlamp. Keep
// these extremely local: the six long trenches are still completely off.
function shadow(frame,shore=false){
  const uniforms={fade:{value:1},feet:{value:new T.Vector4()},poleShadow:{value:V()},spot:{value:V()}};
  const plane=new T.Mesh(new T.PlaneGeometry(16,9).rotateX(-PI/2).translate(4,.033,0),
    new T.ShaderMaterial({...transparent,uniforms,defines:shore?{SHORE:1}:{},vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec2 ground;
      #ifdef SHORE
        varying float acrossRim;
      #endif
      void main(){
        #ifdef SHORE
          acrossRim=(modelMatrix*vec4(position,1.)).x+5.;
        #endif
        ground=position.xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        #include <logdepthbuf_vertex>
      }`,fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      varying vec2 ground;
      #ifdef SHORE
        varying float acrossRim;
      #endif
      uniform vec4 feet;
      uniform vec3 poleShadow,spot;
      uniform float fade;
      float line(vec2 a,vec2 b,float radius,float feather){
        vec2 axis=b-a;
        float t=clamp(dot(ground-a,axis)/max(.0001,dot(axis,axis)),0.,1.);
        float d=length(ground-a-axis*t);
        return 1.-smoothstep(radius*.42,radius+feather,d);
      }
      void main(){
        #include <logdepthbuf_fragment>
        #ifdef SHORE
          if(acrossRim>0.)discard;
        #endif
        vec2 belt=.49*poleShadow.xy;
        float l=max(line(feet.xy,belt,.123,.13),line(feet.zw,belt,.123,.13));
        float body=line(belt,.866*poleShadow.xy,.256,.22);
        float contact=min(length((ground-feet.xy)*vec2(.68,1.)),length((ground-feet.zw)*vec2(.68,1.)));
        float shade=.56*max(l,body)+.36*(1.-smoothstep(.0,.27,contact));
        vec2 q=(ground-spot.xy)*vec2(.39,1.);
        float light=.31*spot.z*exp(-1.4*dot(q,q));
        gl_FragColor=vec4(mix(vec3(.001,.002,.003),vec3(.47,.61,.72),smoothstep(.0,.17,light)),
          fade*max(light,shade));
      }`}));
  frame.add(plane);
  return ({limbs,head},p,light,far=false)=>{
    plane.visible=!far;
    if(far)return;
    const [a,b]=limbs.map(l=>l.boot.position);
    uniforms.feet.value.set(a.x,a.z,b.x,b.z);
    uniforms.fade.value=p.pair;
    // The pool of light follows us from Alpha on the spindle.
    const axis=frame.position.clone().sub(V(-24.45,0,0))
      .applyQuaternion(frame.quaternion.clone().invert());
    uniforms.poleShadow.value.set(axis.x,axis.z,0).multiplyScalar(head.position.y/8);
    const aim=V(1,0,0).applyQuaternion(head.quaternion);
    const range=head.position.y/max(.06,-aim.y);
    uniforms.spot.value.set(aim.x*range+head.position.x,aim.z*range,
      light*(1-smooth(range,7,11)));
  };
}

// Soft blue air scatter and a white lens. A local glow, not two more
// dynamic lights affecting the entire ship. Both are depth tested.
function lamp(frame){
  const emitter=new T.Group(),strength={value:1};
  const common={...transparent,blending:T.AdditiveBlending,uniforms:{strength}};
  const shaft=new T.Mesh(new T.CylinderGeometry(1.56,.021,12,14,1,true)
    .rotateZ(-PI/2).translate(6,0,0),new T.ShaderMaterial({...common,
      vertexShader:`
        #include <common>
        #include <logdepthbuf_pars_vertex>
        varying vec3 p,eye;
        void main(){
          eye=-modelViewMatrix[3].xyz*mat3(modelViewMatrix)*1.e6;
          p=position;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          #include <logdepthbuf_vertex>
        }`,fragmentShader:`
        #include <common>
        #include <logdepthbuf_pars_fragment>
        varying vec3 p,eye;
        uniform float strength;
        void main(){
          #include <logdepthbuf_fragment>
          vec3 ray=normalize(p-eye);
          float d=max(.001,dot(ray.yz,ray.yz));
          vec3 q=eye+ray*clamp(-dot(eye.yz,ray.yz)/d,0.,length(p-eye)+2.);
          float r=length(q.yz)/(.021+.128*max(q.x,0.));
          float density=exp(-3.*r*r)*(1.-smoothstep(.6,1.,r));
          density*=1.-smoothstep(3.,11.,q.x);
          gl_FragColor=vec4(.58,.78,1.,.27*strength*density/(1.+max(q.x,0.)));
        }`}));
  const glow=new T.Points(new T.BufferGeometry().setFromPoints([V(0,0,0)]),
    new T.ShaderMaterial({...common,vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        gl_PointSize=13.+min(55.,410./(1.+length(p.xyz)*1000.));
        #include <logdepthbuf_vertex>
      }`,fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      uniform float strength;
      void main(){
        #include <logdepthbuf_fragment>
        vec2 p=gl_PointCoord*2.-1.;
        float r2=dot(p,p);
        gl_FragColor=vec4(2.6,3.2,3.7,strength*(exp(-186.*r2)+.059*exp(-6.9*r2)));
      }`}));
  emitter.add(shaft,glow);
  frame.add(emitter);
  return ({head},p,light=1,far=false)=>{
    shaft.visible=!far;
    emitter.visible=light>.001;
    if(!emitter.visible)return;
    emitter.position.set(.158,.125,0).applyQuaternion(head.quaternion).add(head.position);
    emitter.quaternion.copy(head.quaternion);
    strength.value=p.pair*light;
  };
}

// Round the two junctions a few metres before Norton. The team waits
// beyond each bend instead of swinging in an arc around his gaze.
function corner(frame,p,ahead,offset){
  const approach=p.kind==='crossing'||p.kind==='east';
  const halt=p.kind==='detour'||p.kind==='cityTurn';
  if(!approach&&!halt)return false;
  const d=ahead-(halt?0:p.remaining);
  const r=.003, u=.001*d;
  if(u<=-r)return false;
  const turn=min(1,(u+r)/(2*r))*PI/2;
  const along=-r+(r-offset)*sin(turn);
  const side=r-(r-offset)*cos(turn)+max(0,u-r);
  const east=p.kind==='east'||p.kind==='cityTurn';
  const a=PI-(east?-along:side)/8, yaw=turn-(east?PI/2:0);
  const up=V(0,-cos(a),-sin(a));
  const forward=V(cos(yaw),sin(yaw)*sin(a),-sin(yaw)*cos(a));
  frame.position.set(p.anchor.x+(east?side:along),8*cos(a),8*sin(a));
  frame.quaternion.setFromRotationMatrix(basis.makeBasis(forward,up,V().crossVectors(forward,up)));
  return true;
}
const bankUp=V(),bankAhead=V();
const basis=new T.Matrix4();
function pose(frame,p,joe){
  const across=V();
  if(p.guard){
    across.crossVectors(bankAhead,bankUp);
    frame.position.copy(p.anchor).addScaledVector(bankUp,-.001)
      .addScaledVector(bankAhead,-.000342).addScaledVector(across,joe?-.000304:.000304);
    frame.quaternion.setFromRotationMatrix(basis.makeBasis(bankAhead,bankUp,across));
    return 0;
  }
  const ahead=joe?4:7.6,offset=joe?.0008:-.00085;
  if(corner(frame,p,ahead,offset))return 1;
  across.crossVectors(p.walkDir,p.up).normalize();
  frame.position.copy(p.ground).addScaledVector(p.walkDir,.001*ahead)
    .addScaledVector(across,offset);
  const {x,y,z}=frame.position;
  // Follow the low apron leading onto the 1.25 m Paris street plate.
  const edge=max(Math.abs(x+12),8*Math.abs(atan2(z,-y)));
  const ramp=T.MathUtils.clamp((.507-edge)/.012,0,1);
  const q=V(0,-y,-z).normalize();
  const forward=V().crossVectors(q,across).normalize();
  across.crossVectors(forward,q);
  if(edge<.52){
    const r=8-max(0,1.3*ramp-.05)*.001;
    frame.position.set(x,-r*q.y,-r*q.z);
  }
  frame.quaternion.setFromRotationMatrix(basis.makeBasis(forward,q,across));
  const uphill=smooth(ramp,.04,.1)*(1-smooth(ramp,.93,1));
  frame.rotateZ(uphill*atan2(1.3,12));
  return 1-uphill;
}
function belay(parent){
  // Short bight round the two bracing hands at the fixed end of the
  // line. The other end belongs to the first-person descending rig.
  const line=new T.CatmullRomCurve3([V(0,0,0),V(.035,-.037,.06),V(-.068,-.02,.17),
    V(-.224,-.09,.125),V(-.293,-.157,.02),V(-.095,-.072,-.148),V(.035,-.023,-.047),V(0,0,0)]);
  const rope=new T.Mesh(new T.TubeGeometry(line,24,.008,6),
    new T.MeshStandardMaterial({color:0xd29445,roughness:.84,alphaHash:true}));
  rope.scale.setScalar(.001);
  parent.add(rope);
  return p=>{
    rope.visible=p.guard&&p.rope>0;
    if(rope.visible){
      rope.quaternion.setFromRotationMatrix(basis.makeBasis(bankAhead,bankUp,V().crossVectors(bankAhead,bankUp)));
      rope.position.copy(p.anchor);
      rope.material.opacity=p.rope*p.pair;
    }
  };
}

export function expedition(scene,camera){
  const group=new T.Group();
  group.name='Crossing the plain · belay team';
  group.visible=false;
  scene.add(group);
  let crew;
  function walker(joe){
    const figure=outfit(joe),frame=new T.Group();
    frame.name=joe?'Joe':'Boris';
    frame.add(figure.mesh);frame.scale.setScalar(.001);
    group.add(frame);
    const poleShadow=shadow(frame),beam=lamp(frame);
    return p=>{
      const light=pose(frame,p,joe);
      animate(figure,p,joe);
      beam(figure,p);
      poleShadow(figure,p,light);
    };
  }
  return p=>{
    group.visible=!!p&&p.pair>0;
    if(!group.visible)return;
    if(p.guard){
      bankUp.set(0,-p.anchor.y,-p.anchor.z).normalize();
      bankAhead.set(0,-bankUp.z,bankUp.y);
    }
    crew??=[walker(true),walker(false),belay(group)];
    for(const update of crew)update(p);
  };
}


// Allocate the companions only on first entry to this expedition.
export function shoreParty(scene,camera){
  const group=new T.Group();
  group.name='Northern shore · Peter and Boris';
  scene.add(group);
  group.visible=false;
  const frames=[];
  let crew;
  function walker(peter){
    const figure=outfit(peter,true),frame=new T.Group();
    frame.name=peter?'Peter':'Boris';
    frame.add(figure.mesh);
    frame.scale.setScalar(.001);
    group.add(frame);
    frames.push(frame);
    const shade=shadow(frame,true),beam=lamp(frame);
    const up=V(),ahead=V(),side=V();
    return p=>{
      const point=peter?p.peter:p.boris;
      const {y,z}=point;
      const angle=p.heading;
      frame.position.copy(point);
      up.set(0,-y,-z).normalize();
      ahead.set(cos(angle),-sin(angle)*up.z,sin(angle)*up.y);
      side.crossVectors(ahead,up);
      frame.quaternion.setFromRotationMatrix(basis.makeBasis(ahead,up,side));
      const distance=point.distanceTo(camera.position)*1000;
      const far=distance>16;
      figure.mesh.geometry=far?figure.far:figure.near;
      animate(figure,{...p,gait:p.teamGait},peter);
      const rim=smooth(p.time,38,43)*(1-smooth(p.time,87,91));
      const lampPower=(1-.94*rim)*(1-p.raise)*(1-.58*p.wind);
      beam(figure,p,lampPower,far);
      shade(figure,p,lampPower,far);
      frame.updateMatrixWorld();
    };
  }
  return p=>{
    group.visible=!!p&&p.pair>0;
    if(!group.visible)return [];
    crew??=[walker(true),walker(false)];
    for(const update of crew)update(p);
    return frames;
  };
}
