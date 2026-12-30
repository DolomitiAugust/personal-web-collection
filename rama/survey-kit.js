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
function piece(name,material,make){
  const pos=[],rgb=[],index=[],color=new T.Color();
  function vertex(v,c){
    pos.push(v.x,v.y,v.z);
    color.set(c);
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
