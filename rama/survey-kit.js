import * as T from './vendor/three.module.min.js';
import {profile} from './bank.js?v=15';

// Survey party · Chapter 13. Work in metres from the eyes. The body frame
// is tied to the bank or wall, independent of the visitor's look direction.
const V=(...xyz)=>new T.Vector3(...xyz), X=V(1,0,0), Y=V(0,1,0), Z=V(0,0,1);
const {PI,sin,cos}=Math, {smoothstep:ease,lerp}=T.MathUtils;
const slate=0x5d6b6e,green=0x38564a,moss=0x537263,dark=0x203432,cloth=0x344149,rubber=0x202426,
  hide=0x926c46,tan=0xcb9e68,welt=0xd8c398,carbon=0x433e37,brass=0xcf8149,
  steel=0x767f87,bright=0xc4c9c3,ochre=0xffb740;

// A small tile with alternating twill and dye variation. Mipmaps retire the
// individual threads before they can shimmer in a moving headlamp beam.
function parka(){
  const n=128,buf=new Uint8Array(n*n*4);
  let seed=1314;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const nap=seed>>>25,twill=((i+j)&3)<2?13:-16;
    const v=179+nap*.41+twill+15*sin(i*PI/2);
    buf.set([v,v,v,255],4*(i+j*n));
  }
  const map=new T.DataTexture(buf,n,n);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  return new T.MeshStandardMaterial({vertexColors:true,roughness:.76,metalness:.032,
    map,bumpMap:map,bumpScale:.000000095});
}

// Merge the leather panels, fingertips, seams and metalwork of each rigid
// piece. Section rows describe elliptical or rounded-square cross sections.
function piece(name,material,make,palette){
  const pos=[],rgb=[],index=[],color=new T.Color();
  function vertex(v,c){
    pos.push(v.x,v.y,v.z);
    color.set(palette?.get(c)??c);
    rgb.push(color.r,color.g,color.b);
    return pos.length/3-1;
  }
  function path(axis,rows,power=1,n=12,folds=0,tangent){
    const curve=t=>Math.sign(t)*Math.pow(Math.abs(t),power);
    let previous,side=axis;
    for(let i=0;i<rows.length;i++){
      const [p,w,h,c]=rows[i];
      const dir=tangent||rows[Math.min(i+1,rows.length-1)][0].clone()
        .sub(rows[Math.max(0,i-1)][0]).normalize();
      const across=V().crossVectors(side,dir).normalize();
      side=V().crossVectors(dir,across);
      const first=pos.length/3;
      for(let j=0;j<n;j++){
        const a=j*2*PI/n;
        const f=folds*sin(PI*i/(rows.length-1));
        const v=p.clone().addScaledVector(side,w*curve(cos(a))).addScaledVector(across,h*curve(sin(a)))
          .addScaledVector(dir,f*(sin(3*a+i*.36)+.58*sin(2*a+i*.9)));
        vertex(v,typeof c==='function'?c(j):c);
        if(i){
          const k=(j+1)%n;
          index.push(previous+j,first+j,first+k,previous+j,first+k,previous+k);
        }
      }
      if(!i||i===rows.length-1){
        const m=vertex(p,c);
        for(let j=0;j<n;j++){
          const a=first+j,b=first+(j+1)%n;
          if(i)index.push(m,b,a);else index.push(m,a,b);
        }
      }
      previous=first;
    }
  }
  // Rounded cords with parallel-transported sections, including bootlaces.
  function line(c,r,...nodes){
    const dir=V(...nodes[1]).sub(V(...nodes[0])).normalize();
    path(Math.abs(dir.y)<.9?Y:Z,nodes.map(a=>[V(...a),r,r,c]),1,8);
  }
  function stack(rows,power,n,folds){
    path(X,rows.map(([y,x,z,c,dx=0])=>[V(dx,y,0),x,z,c]),power,n,folds,Y);
  }
  make({path,line,stack});
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  if(material.map){
    const uv=new Float32Array(pos.length/3*2);
    for(let i=0,j=0;i<pos.length;i+=3,j+=2){
      uv[j]=pos[i]*4.7+pos[i+2]*6.2;
      uv[j+1]=pos[i+1]*4.1+pos[i+2]*3.1-pos[i]*3.2;
    }
    g.setAttribute('uv',new T.BufferAttribute(uv,2));
  }
  g.setIndex(index);
  g.computeVertexNormals();
  const mesh=new T.Mesh(g,material);
  mesh.name=name;
  return mesh;
}

function sleeve({stack,line}){
  stack([[0,.059,.058,dark],[.035,.072,.073,green],[.18,.073,.068,moss],
    [.21,.066,.062,dark],[.26,.072,.068,moss],[.36,.067,.064,green],
    [.4,.064,.06,dark],[.45,.069,.066,moss],[.58,.063,.061,green],
    [.63,.057,.057,dark],[.66,.061,.062,moss],[.7,.063,.063,green],
    [.77,.055,.055,green],[.79,.05,.05,dark]],1,20,.024);
  stack([[.73,.048,.048,dark],[.75,.058,.058,dark],[.77,.06,.06,green],
    [.78,.06,.06,dark],[.82,.059,.059,cloth],[.838,.059,.059,welt],
    [.844,.059,.059,rubber],[.856,.059,.059,cloth],[.893,.058,.058,cloth],
    [.91,.055,.055,rubber],[.93,.052,.052,carbon],[.95,.05,.05,hide],
    [.96,.044,.044,carbon],[1.02,.042,.042,carbon],[1.05,.036,.036,hide]],.92,22);
  // Double rows of stitching, webbing and a riveted cuff adjuster.
  for(const x of [-.014,.014]){
    line(hide,.0012,[x,.18,.066],[x,.21,.06],[x,.26,.067],[x,.36,.063],
      [x,.4,.058],[x,.45,.065],[x,.58,.059],[x,.63,.056],[x,.7,.062],[x,.77,.054]);
    line(steel,.0026,[x,.78,.058],[x,.894,.058]);
    for(const y of [.78,.894])line(steel,.0024,[-.014,y,.058],[.014,y,.058]);
  }
  line(brass,.005,[0,.86,.055],[0,.86,.064]);
}

// The same fist holds the hammer shaft and the belay line. Y follows
// the shaft. The fingers wrap from the knuckles around the far side.
const wrist=V(-.09,-.013,.032);
function fist({path,line},sign){
  const hand=rows=>path(Y,rows.map(([x,y,z,h,d,c])=>[V(x,y,sign*z),h,d,c]),.78);
  hand([[-.1,-.012,.035,.032,.03,carbon],[-.08,-.006,.035,.041,.029,hide],
    [-.065,-.005,.034,.043,.03,hide],[-.05,0,.034,.047,.031,tan],
    [-.021,.002,.034,.048,.027,hide],[.005,.002,.032,.047,.025,tan],
    [.024,.002,.027,.04,.02,hide]]);
  for(let i=0;i<4;i++){
    const y=.035-i*.023,r=.0128-i*.00048;
    const x=i===3?-.008:0;
    hand([[-.048,y,.042,r*.9,r,tan],[-.016,y,.044,r,r,hide],[.009,y,.038,r,r,tan],
      [.025+x,y,.026,r,r,tan],[.03+x,y,.012,r,r,hide],[.029+x,y,-.006,r,r,carbon],
      [.026+x,y,-.017,r,r,hide],[.016+x,y,-.026,r,r,hide],
      [.004+x,y,-.029,r,r,carbon],[-.009+x,y,-.027,r*.8,r*.85,rubber],
      [-.014+x,y,-.024,r*.4,r*.4,rubber]]);
    line(hide,.004,[-.057,y,.056*sign],[-.024,y,.06*sign],[.003,y,.053*sign]);
    line(welt,.0008,[-.056,y,.059*sign],[-.024,y,.064*sign],[.003,y,.057*sign]);
  }
  hand([[-.079,.006,.017,.023,.018,hide],[-.055,.024,.014,.022,.019,tan],
    [-.041,.034,-.005,.019,.019,hide],[-.035,.04,-.02,.017,.018,tan],
    [-.019,.039,-.036,.016,.016,hide],[-.004,.032,-.042,.012,.014,carbon],
    [.002,.028,-.041,.008,.008,rubber]]);
}

function openHand({path,line},point){
  // The index finger stays extended for the touch test. At the Paris wall
  // all five pads rest against the same plane at y = 0.
  const skin=rows=>path(Y,rows.map(([x,y,z,h,d,c])=>[V(x,y,z),h,d,c]),.84,14);
  skin([[-.033,.026,.004,.022,.031,carbon],[0,.026,0,.024,.038,hide],
    [.024,.024,0,.024,.046,tan],[.044,.022,0,.022,.048,hide],
    [.077,.02,0,.019,.048,hide],[.091,.018,0,.017,.046,tan],[.1,.017,0,.013,.037,carbon]]);
  for(let i=0;i<4;i++){
    const z=(i-1.5)*.023,r=.0126-.00058*i;
    const end=[.184,.194,.181,.164][i],drift=(i-1.5)*.008;
    const digit=[[.048,.031,z,r*.74,r*.82,hide],[.079,.029,z,r,r,tan],[.097,.018,z,r,r,hide]];
    if(point&&i){
      digit.push([.111,.004,z,r,r,hide],[.115,-.017,z,r,r,tan],[.1,-.033,z,r,r,hide],
        [.08,-.034,z,r,r,carbon],[.071,-.029,z,r*.6,r*.78,rubber]);
    }else{
      for(const [u,h,c] of [[.31,.97,tan],[.41,1,carbon],[.48,.98,hide],[.61,.98,tan],
        [.68,.93,hide],[.74,.94,carbon],[.8,.98,tan],[.87,1,tan],[.92,.95,hide],[.98,.73,carbon],[1,.34,rubber]]){
        digit.push([lerp(.097,end,u),r+.005*(1-u),z+u*drift,r*h,r*h,c]);
      }
    }
    skin(digit);
    line(hide,.004,[.02,.044,z*.8],[.046,.043,z],[.075,.041,z],[.093,.032,z]);
    line(welt,.00085,[.023,.048,z*.8],[.046,.047,z],[.075,.045,z],[.093,.036,z]);
  }
  const curl=point?.024:0;
  skin([[.008,.023,-.02,.021,.024,hide],[.03,.019,-.039,.018,.02,tan],
    [.049,.018,-.058,.017,.018,hide],[.061,.019,-.069+curl*.4,.016,.016,tan],
    [.073,.015,-.079+curl*.7,.015,.015,hide],[.093,.014,-.087+curl,.013,.014,carbon],
    [.104,.013,-.087+curl,.009,.009,rubber]]);
}

// Flat striking face, chamfered cheeks, chisel, copper rivet and ash handle.
// The impact face is 78 mm ahead of the shaft, 260 mm above the grip.
function hammer({stack,path,line}){
  const wood=0xba7840,bark=0x854925;
  stack([[-.106,.017,.014,bark],[-.102,.022,.018,wood],[-.096,.023,.019,tan],
    [-.083,.022,.018,wood],[-.057,.017,.013,bark],[.06,.016,.012,wood],
    [.092,.017,.012,tan],[.166,.015,.011,wood],[.218,.017,.013,bark],
    [.229,.019,.014,wood],[.237,.019,.014,bark]],.86,18);
  for(const s of [-1,1]){
    line(bark,.0006,[s*.006,.082,-.0113],[s*.003,.137,-.011],[s*.005,.214,-.0122]);
    line(tan,.0005,[-.0165,.066,s*.002],[-.015,.154,s*.001],[-.017,.211,s*.003]);
  }
  stack([[.212,.017,.013,carbon],[.215,.019,.014,brass],[.219,.019,.014,welt],
    [.22,.019,.014,steel],[.24,.021,.016,rubber]],.56);
  path(Y,[[-.136,.211,.002,.011,bright],[-.132,.216,.004,.012,steel],
    [-.085,.248,.009,.011,steel],[-.06,.257,.012,.011,steel],[-.034,.26,.016,.014,carbon],
    [-.025,.26,.022,.018,steel],[-.021,.26,.023,.019,bright],[.02,.26,.023,.019,steel],
    [.023,.26,.021,.017,steel],[.032,.26,.015,.014,rubber],[.047,.26,.015,.014,steel],
    [.061,.26,.02,.019,steel],[.074,.26,.02,.019,bright],[.078,.26,.017,.017,steel]]
    .map(([x,y,h,d,c])=>[V(x,y,0),h,d,c]),.39,16);
  line(brass,.006,[0,.26,-.021],[0,.26,.021]);
  line(rubber,.002,[0,.26,-.0215],[0,.26,.0215]);
}

function boot({stack,line}){
  stack([[0,.144,.064,rubber,.048],[.012,.153,.069,carbon,.048],[.026,.153,.069,rubber,.048],
    [.031,.15,.069,welt,.048],[.039,.149,.067,rubber,.048],[.074,.144,.065,cloth,.047],
    [.091,.135,.064,cloth,.04],[.1,.118,.063,dark,.027],[.115,.098,.061,cloth,.01],
    [.159,.08,.062,cloth],[.176,.082,.065,rubber],[.192,.084,.068,cloth],[.206,.08,.068,rubber],
    [.214,.069,.063,carbon]],.6,18);
  for(let i=0;i<4;i++){
    const x=[.148,.123,.102,.094][i],y=.098+i*.011;
    for(const s of [-1,1]){
      line(steel,.006,[x,y,.033*s],[x-.003,y+.004,.036*s]);
      line(ochre,.0039,[x,y+.003,.033*s],[x-.012,y+.012,0],[x-.015,y+.014,-.033*s]);
    }
  }
}

// Only the centimetres closest to the eye need the woven sheath.
function cord({stack}){
  const rings=[];
  for(let i=0;i<=240;i++){
    const c=j=>[ochre,0xf4ae38,0xe78d24,0xc56c1c,0xf3a02b][(i+2*j)%5];
    rings.push([i/240,.007,.007,c]);
  }
  stack(rings,1,10,.0008);
}

function segment(mesh,a,b){
  const d=b.clone().sub(a);
  mesh.position.copy(a);
  mesh.scale.y=d.length();
  mesh.quaternion.setFromUnitVectors(Y,d.normalize());
}

// An unlit, soft footprint helps show the instant of contact even when the
// wider scene's shadow frustum is only resolving features metres across.
function contact(){
  const pixels=new Uint8Array(4*64*64);
  for(let i=0;i<4096;i++){
    const d=((i%64-31.5)**2+(Math.floor(i/64)-31.5)**2)/1024;
    pixels[i*4+3]=Math.round(255*Math.exp(-6*d));
  }
  const map=new T.DataTexture(pixels,64,64);
  map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  const patch=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
    map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
  }));
  patch.name='Survey · contact';
  return patch;
}

function wardrobe(add){
  const arms=[-1,1].map(s=>({
    s,
    upper:add('Parka',({stack})=>stack([[-.06,.072,.074,dark],[.08,.086,.087,moss],
      [.41,.079,.077,green],[.53,.072,.075,dark],[.68,.074,.074,green],
      [.86,.071,.073,moss],[1,.072,.065,green],[1.12,.056,.06,dark]],1,16,.026)),
    lower:add('Gauntlet',sleeve),
    glove:add('Leather grip',g=>fist(g,s)),
    boot:add('Climbing boot',boot),
    shin:add('Gaiter',({stack})=>stack([[0,.065,.068,cloth],[.08,.074,.079,carbon],
      [.22,.073,.075,cloth],[.36,.078,.078,slate],[.41,.074,.067,rubber],
      [.5,.083,.076,cloth],[.69,.081,.077,cloth],[.78,.086,.079,slate],
      [.82,.08,.078,cloth],[.97,.081,.074,rubber],[1.06,.067,.068,cloth]],.84,16,.023)),
    thigh:add('Knee guard',({stack})=>stack([[-.23,.066,.057,rubber],[-.2,.087,.073,cloth],
      [-.16,.094,.08,slate],[-.096,.095,.081,cloth],[-.07,.089,.076,rubber],
      [-.044,.093,.081,slate],[.031,.093,.08,cloth],[.054,.087,.074,rubber],
      [.087,.091,.08,slate],[.156,.092,.081,cloth],[.17,.086,.075,rubber],
      [.23,.091,.08,carbon],[.25,.094,.082,welt],[.28,.091,.081,carbon],
      [.34,.087,.078,rubber],[.37,.084,.074,cloth],[.48,.087,.081,slate],
      [.53,.092,.09,cloth],[.66,.101,.094,slate],[.73,.093,.09,cloth],
      [.85,.101,.098,cloth],[1,.108,.099,rubber]],.84,18,.011))
  }));
  const pick=add('Geological hammer',hammer,new T.MeshStandardMaterial({
    vertexColors:true,roughness:.45,metalness:.29
  }));
  const finger=add('Probe',g=>openHand(g,true)),palm=add('Open glove',g=>openHand(g,false));
  return {arms,pick,finger,palm};
}

// Two-link inverse kinematics. The shoulder follows the contact point
// slightly to keep the elbow behind the wrist in the close working pose.
function reach(arm,hand,offset){
  const {s,upper,lower}=arm;
  const b=offset.clone().applyQuaternion(hand.quaternion).add(hand.position);
  const a=V(-.111+.054*b.x,-.225+.097*b.y,.223*s);
  const d=b.clone().sub(a).normalize();
  const pole=V(-.58,-.45,s);
  pole.addScaledVector(d,-pole.dot(d)).normalize();
  const elbow=a.clone().lerp(b,.5).addScaledVector(pole,Math.sqrt(Math.max(.001,.32**2-a.distanceToSquared(b)/4)));
  segment(upper,a,elbow);segment(lower,elbow,b);
  upper.visible=lower.visible=hand.visible=true;
}

function kit(scene){
  const bank=profile();
  const root=new T.Group();
  root.name='Plain expedition · field tools';
  root.scale.setScalar(.001);
  scene.add(root);
  const finish=parka();
  function add(name,make,mat=finish){
    const m=piece(name,mat,make);
    root.add(m);
    return m;
  }
  const {arms,pick,finger,palm}=wardrobe(add);
  const ropeMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,emissive:0x603108});
  const rope=add('Safety line · grip',cord,ropeMat);
  const tail=()=>add('Safety line',({stack})=>stack([[0,.007,.007,ochre],[1,.007,.007,ochre]],1,10),ropeMat);
  const far=tail(),top=tail();
  const ring=add('Carabiner',({line})=>{
    line(bright,.005,[0,-.062,-.012],[0,-.053,-.022],[0,-.018,-.022],
      [0,.004,-.015],[0,.008,.006],[0,-.008,.016],[0,-.059,.015],[0,-.062,-.012]);
    line(brass,.009,[0,-.026,.016],[0,-.05,.015]);
  });
  const strap=add('Belay sling',({stack})=>stack([[0,.006,.016,rubber],[.05,.009,.019,carbon],
    [.15,.008,.019,rubber],[.19,.008,.019,brass],[.23,.008,.019,hide],
    [.3,.008,.019,carbon],[.85,.008,.019,rubber],[1,.009,.02,carbon]],.68,10));
  const harness=add('Waist harness',({stack,line})=>{
    stack([[0,.096,.143,cloth],[.1,.139,.191,slate],[.13,.153,.202,cloth],
      [.15,.153,.199,rubber],[.168,.158,.206,carbon],[.192,.159,.207,hide],
      [.21,.157,.205,rubber],[.24,.148,.2,dark],[.27,.156,.208,green],
      [.31,.145,.194,moss],[.37,.127,.182,green]],.76,22);
    for(const s of [-1,1]){
      line(rubber,.028,[.146,.17,.157*s],[.213,.144,.112*s],[.258,.122,.006*s]);
      line(hide,.008,[.152,.193,.145*s],[.216,.17,.105*s],[.262,.146,.006*s]);
    }
    line(bright,.014,[.265,.125,-.048],[.265,.125,.048]);
  });
  const patch=contact();
  root.add(patch);

  function cast(point,height,wall){
    patch.visible=height<.22;
    patch.material.opacity=(wall?.55:.68)*Math.exp(-height*18);
    const spread=.19+height;
    patch.scale.set(spread*(wall?2:1),spread*(wall?2.5:1),1);
    patch.position.copy(point).addScaledVector(wall?X:Y,wall?-.003:.003);
    patch.rotation.set(wall?0:-PI/2,wall?-PI/2:0,0);
  }
  // Probe the opaque floor, then press a whole palm against the featureless
  // facade in Paris. Both start at the hip, extend, settle and retract.
  function press(t,h,wall){
    const open=wall?palm:finger;
    const out=1-ease(t,0,.38)*ease(1-t,0,.32);
    const point=wall?V(.56,-.085,.037):V(.42,-h,0);
    const target=point.clone().add(V(-.43,wall?-.53:.12,.492).multiplyScalar(out));
    const pad=wall?V(.074,0,0):V(.184,.006,-.046);
    open.rotation.set(wall?-.17:.05,.27*out+(wall?0:.38),wall?PI/2-.86*out:-1.06+.8*out,'XYZ');
    open.position.copy(target).sub(pad.applyQuaternion(open.quaternion));
    reach(arms[1],open,V(-.008,.033,0));
    cast(point,out*.24,wall);
  }
  function test(t,h){
    // Prescribed strike times keep the sound and the contact frame in
    // sync after seeking. Finite incoming speed and a sharp rebound.
    const swing=(u,amplitude,rebound)=>{
      if(u<0)return amplitude*(1-Math.pow(ease(u,-.14,.04)/ease(0,-.14,.04),2));
      return rebound*(1-Math.exp(-38*u))*Math.exp(-5*u)+.12*ease(u,0,.085);
    };
    const a=t<.405?swing(t-.32,.79,.57):
      t<.585?lerp(swing(t-.32,.79,.57),1.12,ease(t,.405,.585)):
      swing(t-.72,1.12,1.02);
    const out=1-ease(t,0,.18)*ease(1-t,0,.117);
    const point=V(.42,-h,0);
    const q=new T.Quaternion().setFromAxisAngle(Y,.76);
    const grip=arms[1].glove;
    grip.position.copy(point).sub(V(.26,-.078,0).applyQuaternion(q))
      .add(V(-.055*a-.15*out,.087*a+.09*out,.064*a+.52*out));
    grip.quaternion.copy(q);
    grip.rotateZ(a-PI/2);
    reach(arms[1],grip,wrist);
    pick.visible=true;
    pick.quaternion.copy(grip.quaternion);
    pick.position.copy(grip.position);
    cast(point,.35*a+.09*out,false);
  }

  // The crew turn at the T-junction. Plant the boots in the street frame
  // while the head turns towards the branch. The forward toe is 22 cm
  // beyond the eyes' plumb line at mid-turn, beside the 5 cm slot.
  function stance(p,h){
    const turn=.16*Math.tanh((PI*.25+p.yaw)/.16);
    for(const {s,boot,shin} of arms){
      const step=ease(p.t,s<0?.01:.09,s<0?.24:.31)*ease(1-p.t,s<0?.07:.01,s<0?.31:.23);
      const reach=lerp(-.94,s<0?.02:-.187,step);
      const yaw=step*turn;
      const back=.74*step;
      boot.position.set(reach-back,-h+.002+.067*sin(PI*step)**2,.178*s).applyAxisAngle(Y,yaw);
      boot.position.x+=back;
      boot.rotation.set(0,yaw-.079*s,0);
      const ankle=boot.position.clone().add(V(0,.157,0));
      segment(shin,ankle,V(Math.min(-.515,ankle.x-.135),-h+.541,s*.214));
      shin.visible=boot.visible=true;
    }
  }

  function belay(p,h){
    const local=v=>{
      const d=v.clone().sub(p.eye).multiplyScalar(1000);
      return V(d.dot(p.forward),d.dot(p.up),d.dot(right));
    };
    const anchor=local(p.anchor),edge=local(p.lip);
    const climbing=p.kind==='rappel'||p.kind==='ascent';
    const nearBank=(a,b,c,d)=>ease(p.time,a,b)*(1-ease(p.time,c,d));
    const hold=nearBank(68,70,91,93)+nearBank(130,132,147,148.15);
    const bendDown=1-ease(h,.69,1.55);
    const belt=V(.045+.045*hold-.124*bendDown,-Math.min(.638,h-.29),-.18+.162*hold);
    const line=anchor.clone().sub(belt);
    // The break lies above the rounded shoulder. Directing the loaded
    // strand at the tangent point on the deck would cut across the bank.
    const span=Math.hypot(line.x,line.z)||1;
    const k=T.MathUtils.clamp((line.x*(edge.x-belt.x)+line.z*(edge.z-belt.z))/span**2-bank.top*.65/span,0,1);
    const bend=belt.clone().lerp(anchor,k);
    bend.y=Math.max(bend.y,edge.y-.018);
    const axis=bend.clone().sub(belt);
    const run=axis.length(),length=run+bend.distanceTo(anchor);
    if(run<.01)axis.copy(line);
    axis.normalize();
    const split=belt.clone().addScaledVector(axis,Math.min(run,1.2));
    // Clip in and out with the line paid from above. It must remain
    // continuous over the rolled lip when the waist drops out of sight.
    const slack=length*(1-p.rope);
    if(slack<Math.min(run,1.2)){
      segment(rope,belt.clone().addScaledVector(axis,slack),split);
      rope.visible=true;
    }
    if(run>1.2&&slack<run){
      segment(far,slack>1.2?belt.clone().addScaledVector(axis,slack):split,bend);
      far.visible=true;
    }
    if(length>run){
      segment(top,slack>run?bend.clone().lerp(anchor,(slack-run)/(length-run)):bend,anchor);
      top.visible=true;
    }
    ring.position.copy(belt);
    ring.quaternion.setFromUnitVectors(Y,axis);
    ring.visible=true;
    segment(strap,belt.clone().addScaledVector(axis,-.057),V(-.013,-.775,-.01));
    strap.visible=!!hold;
    if(!hold)return;
    harness.position.set(-.278,-.9,-.01);
    harness.visible=true;
    const weight=climbing?ease(p.t,0,.074)*ease(1-p.t,0,.074):0;
    const d=p.kind==='rappel'?bank.distance-p.remaining:p.kind==='ascent'?p.remaining:
      p.time<72||p.time>=148?0:bank.distance;
    for(const arm of arms){
      const {s,glove,boot,shin,thigh}=arm;
      const cycle=(p.stride/.345+(s>0?1:0))%2;
      const step=sin(PI*cycle)*weight;
      glove.quaternion.copy(ring.quaternion);
      glove.rotateY(-s*.31);
      glove.position.copy(belt).addScaledVector(axis,(s>0?.14:.37)+.048*step);
      const relax=1-ease(hold,s>0?.04:.19,s>0?.85:1);
      glove.position.lerp(V(-.095,-.876,.371*s),relax);
      glove.rotateZ(-1.31*relax);
      reach(arm,glove,V(wrist.x,wrist.y,wrist.z*s));
      // Sample each boot on its own section of the fillet, so that
      // the shoe at the toe already lies flat while its mate is uphill.
      const fore=.19*sin(p.slope)+.325*(.5-cycle+2*ease(cycle,1,2))*weight*(p.kind==='rappel'?-1:1);
      const [at,depth]=bank.bank(d),[u,drop,incline]=bank.bank(d-fore);
      const rise=.008+.028*ease(d-fore,bank.distance-1,bank.distance-.78)+.073*Math.max(0,-step);
      boot.rotation.set(0,0,incline);
      boot.position.set((at-u)*(1+drop/8000)-rise*sin(incline),
        -h+depth-drop+rise*cos(incline),s*.166);
      const ankle=V(0,.169,0).applyQuaternion(boot.quaternion).add(boot.position);
      const hip=V(-.221,-.797,.115*s);
      const knee=hip.clone().lerp(ankle,.55).add(V(.135+.05*step,.001,.121*s));
      segment(shin,ankle,knee);
      segment(thigh,knee,hip);
      shin.visible=thigh.visible=boot.visible=true;
    }
  }

  const right=V(),frame=new T.Matrix4();
  return p=>{
    root.visible=!!p;
    if(!p)return;
    for(const mesh of root.children)mesh.visible=false;
    const h=p.eye.clone().sub(p.ground).dot(p.up)*1000;
    right.crossVectors(p.forward,p.up);
    root.position.copy(p.eye);
    root.quaternion.setFromRotationMatrix(frame.makeBasis(p.forward,p.up,right));
    if(p.rope>0)belay(p,h);
    if(p.kind==='groove')stance(p,h);
    if(p.kind==='touch'||p.kind==='wall')press(p.t,h,p.kind==='wall');
    if(p.kind==='hammer')test(p.t,h);
  };
}

export function surveyKit(scene,camera){
  let animate;
  return p=>{
    const needed=p&&(p.rope>0||['touch','hammer','groove','wall'].includes(p.kind));
    if(needed)animate??=kit(scene);
    animate?.(needed?p:null);
  };
}

// Chapter 15. The expedition uses the same geologist's hammer. The cold
// weather outer garments are Laura's pale green jacket and navy boots.
function shoreWardrobe(scene){
  const root=new T.Group();
  root.name='Sea expedition · field tools';
  root.scale.setScalar(.001);
  scene.add(root);
  const finish=parka();
  const dye=new Map([[green,0x679577],[moss,0x97be89],[dark,0x375745],
    [cloth,0x263956],[slate,0x344760],[ochre,0xd9ae69]]);
  function add(name,make,mat=finish){
    const m=piece(name,mat,make,mat===finish?dye:null);
    m.visible=false;
    root.add(m);
    return m;
  }
  const clothes=wardrobe(add),patch=contact();
  const waist=add('Parka · storm flap',({stack,line})=>{
    stack([[-.87,.125,.171,cloth],[-.81,.152,.195,cloth],[-.73,.153,.203,dark],
      [-.706,.167,.205,green],[-.68,.166,.201,dark],[-.673,.164,.204,cloth],
      [-.638,.163,.204,cloth],[-.629,.17,.202,dark],[-.58,.167,.204,green],
      [-.56,.158,.197,dark],[-.46,.166,.202,moss],[-.435,.159,.197,green],
      [-.38,.171,.2,moss],[-.25,.159,.195,green],[-.177,.111,.181,dark]],.77,28,.005);
    for(const i of [-1,1]){
      line(dark,.006,[.162,-.705,.017*i],[.17,-.628,.017*i],[.168,-.58,.017*i],
        [.158,-.56,.017*i],[.167,-.46,.017*i],[.168,-.38,.017*i],[.158,-.24,.017*i]);
    }
  });
  waist.position.set(-.225,0,0);
  root.add(patch);
  const right=V(),basis=new T.Matrix4();
  return {...clothes,waist,root,patch,add,frame(p){
    root.visible=!!p;
    if(!p)return;
    for (const obj of root.children)obj.visible=false;
    root.position.copy(p.eye);
    right.crossVectors(p.forward,p.up);
    root.quaternion.setFromRotationMatrix(basis.makeBasis(p.forward,p.up,right));
    return p.eye.clone().sub(p.ground).dot(p.up)*1000;
  }};
}

// In the narrow vial the reflected lines from the two headlamps are
// resolved at the glass surface. The liquid and ice are separate solids
// seen through this film. No additional scene or screen texture passes.
function glass(){
  return new T.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec3 n,ray;
      varying vec2 section;
      void main(){
        n=normalMatrix*normal;
        vec4 p=modelViewMatrix*vec4(position,1.);
        ray=-p.xyz;
        section=vec2(position.y,position.z);
        gl_Position=projectionMatrix*p;
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      varying vec3 n,ray;
      varying vec2 section;
      void main(){
        #include <logdepthbuf_fragment>
        vec3 view=normalize(ray),nn=normalize(n);
        vec3 r=reflect(-view,nn);
        float rim=pow(1.-clamp(dot(view,nn),0.,1.),2.);
        float strip=exp(-pow(abs((r.x+.57)*10.),2.))*smoothstep(-.3,.3,r.z);
        float glint=exp(-pow(abs((r.x-.83)*43.),2.));
        float lip=smoothstep(.113,.115,section.x);
        vec3 c=vec3(.066,.195,.29)+vec3(.72,.92,1.05)*(rim+.36*lip);
        c+=vec3(2.1,1.85,1.5)*strip+vec3(1.,1.5,1.93)*glint;
        gl_FragColor=vec4(c,.105+.62*rim+.44*strip+.34*glint+.24*lip);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
}

function specimen({root,add,arms,patch}){
  const steelMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.46});
  const jaws=[-1,1].map(sign=>add('Forceps · '+sign,({path,line})=>{
    path(X,[[0,.013,.003,bright],[.003,.013,.0035,steel],[.007,.013,.004,bright],
      [.032,.021,.0045,steel],[.061,.022,.005,bright],[.074,.021,.006,steel],
      [.079,.021,.007,carbon],[.09,.021,.008,steel],[.155,.013,.008,bright],
      [.18,.004,.007,steel],[.185,.001,.005,bright]].map(([y,z,w,c])=>
        [V(0,y*1.21,sign*z),w,.0017,c]),.54,8,0,Y);
    for(let i=0;i<9;i++){
      const y=.059+i*.0021;
      line(bright,.00055,[-.004,y,.0231*sign],[.004,y,.0231*sign]);
    }
  },steelMat));
  const glassBody=add('Vial · glass',({stack})=>{
    stack([[.03,.018,.018,bright],[.033,.021,.021,bright],[.036,.022,.022,bright],
      [.096,.022,.022,bright],[.099,.0215,.0215,bright],[.103,.018,.018,bright],
      [.107,.017,.017,bright],[.112,.017,.017,bright],[.114,.019,.019,bright],
      [.117,.019,.019,bright],[.118,.018,.018,bright],[.118,.015,.015,bright],
      [.117,.0148,.0148,bright],[.113,.0148,.0148,bright]],1,36);
  },glass());
  glassBody.renderOrder=6;
  // No top face over the hollow neck.
  const g=glassBody.geometry;
  g.setDrawRange(0,g.index.count-36*3);
  const base=add('Vial · blue base and scale',({stack,line})=>{
    const blue=0x244570,ring=0x6489ab;
    stack([[-.048,.016,.016,blue],[-.047,.021,.021,ring],[-.042,.021,.021,blue],
      [.029,.021,.021,blue],[.032,.023,.023,ring],[.041,.023,.023,blue],
      [.044,.023,.023,ring],[.046,.022,.022,blue],[.0465,.02,.02,ring]],1,32);
    for(let i=0;i<9;i++){
      const h=.053+i*.005;
      line(i%4?welt:bright,.00052,[-.019,h,-.011],[-.021,h,-.007],[-.0221,h,i%4?-.004:.001]);
    }
    // Two ridges in the rolled thread near the mouth.
    for(let i=0;i<2;i++){
      const h=.107+.003*i;
      stack([[h,.0171,.0171,steel],[h+.00065,.0179,.0179,ring],
        [h+.0015,.0179,.0179,bright],[h+.0019,.0171,.0171,ring]],1,32);
    }
  },steelMat);
  // Remove the caps over both threading ridges. The first cylinder's
  // closed top is the opaque floor of the vial.
  const filtered=[];
  const geo=base.geometry;
  const verts=geo.attributes.position;
  for(let j=0;j<geo.index.count;j+=3){
    const tri=[0,1,2].map(i=>geo.index.getX(i+j));
    if(!tri.some(i=>verts.getY(i)>.105&&Math.hypot(verts.getX(i),verts.getZ(i))<.002))filtered.push(...tri);
  }
  geo.setIndex(filtered);
  const blue=new T.MeshStandardMaterial({color:0x79afbe,emissive:0x1d3e50,metalness:.23,
    roughness:.22,transparent:true,opacity:.69,depthWrite:false});
  const liquid=add('Vial · melt water',({stack})=>stack([[0,.02,.02,bright],[.83,.02,.02,bright],
    [1,.02,.02,bright],[.92,.018,.018,bright],[.91,.015,.015,bright]],1,36),blue);
  liquid.renderOrder=4;
  const shard=new T.Mesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({
    color:0xb7e4fc,emissive:0x457995,metalness:.19,roughness:.12,flatShading:true
  }));
  const pos=shard.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    const f=.94+.07*sin(5*x-8*y+3*z)+.035*cos(10*x+3*y+6*z);
    pos.setXYZ(i,x*f,T.MathUtils.clamp(y*f,-.89,.98),z*f);
  }
  shard.geometry.computeVertexNormals();
  shard.name='Minute ice sample';
  shard.visible=false;
  root.add(shard);
  const hand=arms[1],bottle=arms[0];
  const point=V(.42,-.69,0),origin=V();
  return (p,h)=>{
    const {kind,t}=p;
    const collecting=kind==='collect',inspecting=kind==='vial';
    // The steel face lifts this chip at contact. Its centre stays
    // registered with the fracture while the forceps descend.
    const u=collecting?t:inspecting?1:0;
    const lift=inspecting?ease(t,.015,.34):0;
    const lower=inspecting?ease(t,.81,1):0;
    const melt=inspecting?ease(t,.26,.93):0;
    const approach=1-ease(u,0,.29);
    const exit=ease(u,.76,1);
    const rise=ease(u,.32,.51),carry=ease(u,.45,.66);
    const angle=.052*sin(t*7)*lift;
    const c=1-ease(u,.14,.48);
    // The vial remains upright throughout the handoff. Its axis is
    // fixed relative to the closed glove, keeping the lip below the ice.
    const low=V(.269-.096*c,-.486-.028*c,-.073-.44*c);
    origin.copy(low).lerp(V(.227,-.136+.006*sin(7*t),-.008+.009*sin(9*t)),lift)
      .lerp(V(.193,-.50,-.455),lower);
    if(collecting||inspecting){
      const grip=bottle.glove;
      grip.position.copy(origin);
      grip.quaternion.setFromAxisAngle(Y,-.17-.07*lift+.093*sin(6*t)*lift);
      grip.rotateZ(angle);
      grip.scale.set(1.17,.92,1.17);
      reach(bottle,grip,V(-.105,-.013,-.038));
      for(const m of [base,glassBody,liquid]){
        m.visible=true;
        m.position.copy(origin);
        m.quaternion.copy(grip.quaternion);
      }
      liquid.position.add(V(0,.0467,0).applyQuaternion(grip.quaternion));
      liquid.scale.y=.001+.006*melt;
      liquid.visible=melt>.002;
    }
    if(!collecting&&!inspecting&&t<.469)return;
    const target=point.clone();
    target.y=-h+.0105;
    const tip=target.clone().add(V(-.09,.265,.58).multiplyScalar(approach));
    tip.y+=.357*rise;
    tip.x=lerp(tip.x,low.x,carry);
    tip.z=lerp(tip.z,low.z,carry);
    tip.y=lerp(tip.y,low.y+.144,carry);
    const chip=tip.clone();
    if(collecting){
      tip.add(V(-.08,.083,.482).multiplyScalar(exit));
      const grip=hand.glove;
      // Local +Y points up the handle, local ±Z separates the jaws.
      const axis=V(-.22+.18*carry,.695+.125*carry,.915).normalize();
      const side=V(-axis.z,0,axis.x).normalize();
      const across=V().crossVectors(axis,side);
      const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(across,axis,side));
      grip.quaternion.copy(q);
      grip.rotateY(1.64);
      grip.position.copy(tip).addScaledVector(axis,.174);
      reach(hand,grip,wrist);
      const open=1-ease(u,.21,.3)+ease(u,.685,.75);
      jaws.forEach((jaw,i)=>{
        jaw.visible=true;
        jaw.quaternion.copy(q);
        jaw.rotateX((i?1:-1)*(-.042*open+.0067));
        jaw.position.copy(tip).addScaledVector(side,(i?1:-1)*(.009*open-.0012));
      });
      patch.visible=rise<.58&&approach<.85;
      patch.position.set(.42,-h+.002,0);
      patch.scale.setScalar(.153+rise*.1);
      patch.rotation.x=-PI/2;
      patch.material.opacity=.45*(1-rise)*(1-approach);
    }
    if(u<.3)chip.copy(target);
    if(u>.705){
      // Free fall in 0.56 g, then a small rebound against the bottom.
      const dt=(u-.705)*8,drop=.087;
      const y=Math.min(drop,.5*5.49*dt*dt);
      const rebound=dt>.178?.006*Math.exp(-25*(dt-.178))*Math.max(0,sin(61*(dt-.178))):0;
      chip.copy(origin).add(V(.002*sin(8*t)*melt,.144-y+rebound-.006*melt,0)
        .applyQuaternion(bottle.glove.quaternion));
    }
    shard.visible=true;
    shard.position.copy(chip);
    shard.rotation.set(-.13+.58*melt,.26*u+.39*melt,.045-.33*melt);
    shard.scale.set(.012,.0114,.0104).multiplyScalar(1-.983*melt);
  };
}

function iceBlow(gear,p,h){
  const {arms,pick,patch}=gear;
  const grip=arms[1].glove;
  const t=p.t,dt=t-.46;
  const lift=dt<0?1-Math.pow(ease(dt,-.206,.035)/ease(0,-.206,.035),2):
    .77*(1-Math.exp(-26*dt))*Math.exp(-3.7*dt)+.15*ease(dt,0,.17);
  const out=1-ease(t,0,.239)*ease(1-t,0,.21);
  const point=V(.42,-h,0);
  const q=new T.Quaternion().setFromAxisAngle(Y,.76);
  grip.position.copy(point).sub(V(.26,-.078,0).applyQuaternion(q))
    .add(V(-.055*lift-.15*out,.087*lift+.09*out,.064*lift+.52*out));
  grip.quaternion.copy(q);
  grip.rotateZ(lift-PI/2);
  reach(arms[1],grip,wrist);
  pick.visible=true;
  pick.quaternion.copy(grip.quaternion);
  pick.position.copy(grip.position);
  patch.position.copy(point).addScaledVector(Y,.002);
  patch.rotation.x=-PI/2;
  patch.visible=true;
  patch.scale.setScalar(.18+.11*lift);
  patch.material.opacity=.67*Math.exp(-6*lift-8*out);
}

function shoreSteps(gear,p,h){
  const stairs=p.kind==='stair',pivot=p.kind==='pivot',r=Math.hypot(p.eye.y,p.eye.z)*1000;
  gear.waist.visible=true;
  const width=.32;
  const turn=pivot?(p.w-81.6)/1.94:0;
  const q=stairs?p.along/width:pivot?255+turn*6:p.t;
  p.boots=[];
  const world=q=>q.clone().multiplyScalar(.001).applyQuaternion(gear.root.quaternion).add(p.eye);
  for(const {s,boot,shin,thigh} of gear.arms){
    let x,y,roll;
    if(stairs||pivot){
      const leg=s>0?1:0;
      const i=Math.floor((q-leg+.5)/2)*2+leg;
      // The last landing contains five extra 32 cm strides at the
      // height of the 249th step. Never slide a heel through a riser.
      // At s=81.6 m the ice chord is 12 mm above the final tread.
      const drop=n=>Math.min(49.988,.20*Math.max(0,n+1-T.MathUtils.clamp(n-248,0,5)));
      const u=T.MathUtils.clamp(q-i-.5,0,1),swing=ease(u,0,.81);
      x=((i-q+2*swing)*width+.121)*(1+p.drop/8000)-turn*(s<0?.02:.122);
      y=(pivot?-h:r-8000-lerp(drop(i),drop(i+2),ease(u,.79,1)))+.001+.067*sin(PI*u);
      roll=-.175*sin(PI*u);
    }else if(p.kind==='onIce'){
      const stride=(p.x-1.6)/.62,leg=s<0?1:2;
      const i=2*Math.floor((stride+2-leg)*.5)+leg;
      const step=ease(stride-i+1,0,1);
      x=lerp(i===1?-.33:(i-2)*.62,i*.62,step)-stride*.62;
      y=-h+.001+.115*sin(PI*step);
      roll=.105*sin(2*PI*step);
    }else{
      const a=s<0?.02:.45,b=s<0?.45:.90;
      const step=ease(q,a,b);
      x=lerp(s<0?-.22:0,s<0?.43:.76,step)-(p.x-.84);
      // The first sole slips forwards and recovers while planted.
      if(s<0)x+=.137*ease(q,.45,.53)*(1-ease(q,.53,.73));
      y=-h+.001+.128*sin(PI*step);
      roll=.105*sin(2*PI*step);
    }
    boot.position.set(x,y,s*.125);
    boot.rotation.set(0,-.037*s,roll);
    const ankle=V(0,.158,0).applyQuaternion(boot.quaternion).add(boot.position);
    const hip=V(-.143,-.765,.106*s);
    const knee=hip.clone().lerp(ankle,.48);
    knee.x+=.018+.57*Math.sqrt(Math.max(0,.414**2-.25*hip.distanceToSquared(ankle)));
    segment(shin,ankle,knee);
    segment(thigh,knee,hip);
    shin.visible=thigh.visible=boot.visible=true;
    const sole=V(.048,0,0).applyQuaternion(boot.quaternion).add(boot.position);
    p.boots.push({point:world(sole),dir:V(1,0,0).applyQuaternion(boot.quaternion).applyQuaternion(gear.root.quaternion)});
  }
}

function gesture({palm,arms},p){
  const wind=ease(p.time,215,217)*(1-ease(p.time,221,223));
  const wave=wind||p.wave;
  const hand=arms[1];
  const sway=.13*sin((p.time-216)*1.9)*wind;
  palm.position.set(.203+.202*wave,-.66+wave*(.412+.159*wind),.388-.325*wave+sway*.06);
  if(wind)palm.position.applyAxisAngle(Y,-.77*wind);
  palm.rotation.set(-.18+.36*wave+sway,-.23-.89*wind,.18+1.23*wave+.13*wind+sway*.34,'YXZ');
  reach(hand,palm,V(-.008,.033,0));
}

export function shoreKit(scene,camera){
  let gear,show;
  return p=>{
    const sample=p&&['chip','collect','vial'].includes(p.kind);
    const feet=p&&p.time>=111&&p.time<155;
    const hand=p&&(p.wave>0&&p.optic<2||p.time>215&&p.time<223);
    if(!sample&&!feet&&!hand){gear?.frame(null);return;}
    gear??=shoreWardrobe(scene);
    const h=gear.frame(p);
    if(sample){
      if(p.kind==='chip')iceBlow(gear,p,h);
      show??=specimen(gear);
      show(p,h);
    }
    if(feet)shoreSteps(gear,p,h);
    if(hand)gesture(gear,p);
  };
}

// Reuse the surveyor's stitched sleeves and articulated leather grip
// for handheld equipment at Alpha, without building the other props.
export function receiverArm(root){
  const textile=parka();
  const dye=new Map([[green,0x364556],[moss,0x576878],[dark,0x1b2937]]);
  function add(name,make){
    const mesh=piece(name,textile,make,dye);
    root.add(mesh);
    return mesh;
  }
  const glove=add('Receiver grip',g=>fist(g,-1));
  const arm={s:-1,upper:add('Norton · parka',sleeve),lower:add('Norton · cuff',sleeve)};
  const wrist=V(-.09,-.013,-.032);
  return grip=>{
    glove.position.copy(grip.position);
    glove.quaternion.copy(grip.quaternion);
    reach(arm,glove,wrist);
  };
}
