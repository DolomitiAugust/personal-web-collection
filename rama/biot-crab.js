import * as T from './vendor/three.module.min.js';

// Six walking legs and a pair of shears. All dimensions are in metres
// in the recycler's own frame, X towards the cutters, Y away from the deck.
const {PI,sin,cos,max,min,sqrt,floor}=Math,tau=2*PI;
const V=(...p)=>new T.Vector3(...p);
const slate=0x262e30,carbon=0x131d21,blue=0x536667,lip=0xc2c7b0;
const umber=0x603d2b,rust=0xac5d2b,honey=0xcf873b,amber=0xe7ad55,gold=0xf3ce82;

// Each moving plate, its articulation, ferrules and tendons share one
// indexed mesh. No external maps or link-specific materials.
function part(root,mat,name,build){
  const pos=[],col=[],idx=[],palette=new Map();
  function vertex(p,dye,k=1){
    if(!palette.has(dye))palette.set(dye,new T.Color(dye));
    const c=palette.get(dye);
    pos.push(p.x,p.y,p.z);col.push(k*c.r,k*c.g,k*c.b);
  }
  function put(g,c){
    const start=pos.length/3,p=g.attributes.position,v=V();
    for(let i=0;i<p.count;i++)vertex(v.fromBufferAttribute(p,i),c);
    for(const i of g.index.array)idx.push(start+i);
    g.dispose();
  }
  function orb(p,r,c,h=r,w=r,n=12){
    put(new T.SphereGeometry(1,n,n/2).scale(r,h,w).translate(...p),c);
  }
  function pin(a,b,r,c,n=10){
    const p=V(...a),q=V(...b),axis=q.clone().sub(p);
    const g=new T.CylinderGeometry(r,r,axis.length(),n);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),axis.normalize()));
    put(g.translate(...p.lerp(q,.5)),c);
  }
  // y, section radii, dye, section offsets. Apply a three-lobed fluting
  // only to the broad shell. Darken the valleys between the chitin plates.
  function loft(rows,n=12,fluted=false){
    let prev;
    for(const [y,r,w,c,x=0,z=0] of rows){
      const first=pos.length/3;
      for(let i=0;i<n;i++){
        const t=tau*i/n;
        const seam=fluted?((1-cos(3*t))*.5)**18:0;
        const u=1-.068*seam;
        vertex(V(x+r*cos(t)*u,y-.027*seam,z+w*sin(t)*u),c,
          fluted?(1-.68*seam)*(.94+.06*cos(21*t)):1);
        if(prev!==undefined){
          const j=(i+1)%n;
          idx.push(prev+i,first+i,first+j,prev+i,first+j,prev+j);
        }
      }
      if(prev===undefined||y===rows.at(-1)[0]){
        const mid=pos.length/3;vertex(V(x,y,z),c);
        for(let i=0;i<n;i++){
          const a=first+i,b=first+(i+1)%n;
          if(prev===undefined)idx.push(mid,a,b);else idx.push(mid,b,a);
        }
      }
      prev=first;
    }
  }
  build({loft,orb,pin,put});
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));
  g.setIndex(idx);g.computeVertexNormals();
  const mesh=new T.Mesh(g,mat);mesh.name=name;
  root.add(mesh);
  return mesh;
}

function carapace({orb,pin,loft}){
  loft([[-.282,.28,.32,carbon,-.041],[-.218,.44,.48,blue,-.047],
    [-.186,.465,.525,slate,-.041],[-.14,.49,.54,carbon,-.038],
    [-.038,.519,.548,slate,-.028],[.021,.508,.536,blue,-.022]],36);
  for(let i=0;i<3;i++){
    const t=-.178+.047*i;
    loft([[t,.474,.531,carbon,-.041],[t+.017,.501,.573,umber,-.041],
      [t+.024,.509,.58,honey,-.041],[t+.033,.503,.563,rust,-.041]],48,true);
  }
  loft([[-.039,.522,.551,umber,-.027],[-.021,.592,.631,rust,-.04],
    [-.005,.615,.664,gold,-.052],[.016,.611,.661,honey,-.051],
    [.029,.588,.641,umber,-.052],[.046,.58,.635,slate,-.045],
    [.055,.578,.63,rust,-.04],[.062,.585,.637,gold,-.04],
    [.106,.573,.606,amber,-.045],[.158,.535,.56,honey,-.053],
    [.205,.492,.519,honey,-.062],[.263,.426,.454,rust,-.064],
    [.306,.361,.39,honey,-.06],[.344,.278,.303,amber,-.05],
    [.372,.18,.184,honey,-.034],[.379,.135,.142,umber,-.025]],78,true);
  loft([[.357,.168,.168,slate,-.024],[.382,.16,.16,carbon,-.023],
    [.396,.153,.153,blue,-.022],[.403,.145,.145,lip,-.022],
    [.406,.138,.138,slate,-.022],[.41,.09,.09,carbon,-.022]],36);
  // Three very dark, glass-like wells on the crown. Pressure vanes
  // run down the shell towards three recessed bearings under the brim.
  for(let i=0;i<3;i++){
    const a=i*tau/3,c=cos(a),s=sin(a);
    const x=-.022+.077*c,z=.077*s;
    orb([x,.41,z],.053,umber,.017,.053);
    orb([x,.418,z],.047,gold,.018,.047);
    orb([x,.422,z],.04,carbon,.024,.04);
    orb([x-.007,.431,z],.026,0x245759,.017,.026);
    orb([x-.014,.447,z+.008],.007,lip,.004,.006,8);
    const at=(u,v,r,w=r)=>[-.05+r*cos(a+u),v,w*sin(a+u)];
    for(const sign of [-1,1]){
      let p=at(.25*sign,.354,.26,.286);
      for(const [u,v,r,w] of [[.36,.315,.357,.386],[.5,.26,.435,.463],
        [.64,.19,.52,.543],[.71,.14,.553,.58],[.76,.087,.588,.616]]){
        const q=at(u*sign,v,r,w);
        pin(p,q,.009,rust,7);p=q;
      }
      for(let j=0;j<5;j++){
        const u=sign*(.086+j*.059);
        pin(at(u,.108,.571,.609),at(u,.174,.519,.555),.009,umber,7);
      }
    }
    const pivot=at(0,-.108,.52,.557);
    orb(pivot,.093,carbon,.086,.089);
    pin(pivot,at(0,-.108,.592,.637),.067,honey,16);
    pin(at(0,-.108,.582,.627),at(0,-.108,.604,.649),.055,slate,16);
    pin(at(0,-.108,.599,.644),at(0,-.108,.612,.657),.022,lip,9);
  }
}

function link({loft,pin,orb},length,lower,heavy){
  const k=heavy?1.32:1,l=length;
  const bands=lower?[
    [0,.057,carbon],[.09,.066,blue],[.13,.069,lip],[.15,.059,slate],
    [.19,.073,rust],[.22,.074,amber],[.29,.068,honey],[.37,.057,rust],
    [.41,.051,umber],[.425,.049,gold],[.44,.046,slate],
    [.64,.036,carbon],[.71,.035,blue],[.73,.034,lip],[.75,.032,slate],
    [.91,.026,carbon],[.925,.031,rust],[.945,.032,amber],[1,.025,slate]
  ]:[
    [0,.066,carbon],[.15,.077,slate],[.18,.08,lip],[.22,.079,blue],
    [.27,.084,umber],[.31,.098,honey],[.37,.099,amber],[.52,.094,honey],
    [.69,.076,rust],[.72,.073,gold],[.75,.063,carbon],[.87,.056,blue],[1,.064,carbon]
  ];
  loft(bands.map(([t,r,dye])=>[t*l,k*r,k*r*.81,dye,.025*sin(PI*t)]));
  for(const s of [-1,1]){
    pin([-.012,l*.26,s*.041*k],[-.009,l*.84,s*.019*k],.011*k,slate,7);
    if(!lower){
      pin([0,l,s*.048*k],[0,l,s*.076*k],.054*k,amber,12);
      pin([0,l,s*.074*k],[0,l,s*.081*k],.038*k,blue,12);
      pin([0,l,s*.079*k],[0,l,s*.085*k],.019*k,lip,6);
    }
  }
  if(!lower)orb([0,l,0],.08*k,slate,.08*k,.075*k);
  else orb([0,l,0],heavy?.061:.035,carbon);
}

function blade({loft,pin,orb},sign){
  // The opposing edges overlap in projection but pass on separate planes.
  const z=sign*.018;
  const rows=[[0,.071,.034,umber,.01],[.052,.085,.031,honey,.03],
    [.107,.077,.026,amber,.059],[.151,.055,.019,rust,.069],
    [.177,.05,.016,slate,.067],[.204,.046,.015,blue,.063],
    [.248,.044,.014,blue,.053],[.294,.034,.013,lip,.04],
    [.327,.025,.011,blue,.019],[.354,.013,.007,lip,-.005],
    [.36,.004,.004,lip,-.017]];
  loft(rows.map(([d,r,w,c,x])=>[d,r,w,c,-sign*x,z]),14);
  if(sign>0)pin([0,0,-.079],[0,0,.079],.064,slate,16);
  orb([0,0,z*4.5],.045,honey,.045,.012);
  for(let i=0;i<4;i++){
    const y=.174+i*.025;
    pin([-.022*sign,y,z],[.002*sign,y+.014,z],.01,lip,6);
  }
}

function strut({put}){
  const line=new T.CatmullRomCurve3([V(-.03,.025,-.275),V(0,0,-.16),
    V(0,0,.13),V(-.028,-.011,.275)]);
  put(new T.TubeGeometry(line,12,.035,10,false),gold);
  const inside=new T.TubeGeometry(line,12,.029,10,false);
  const f=inside.index.array;
  for(let i=0;i<f.length;i+=3){const j=f[i];f[i]=f[i+1];f[i+1]=j;}
  put(inside,umber);
  for(const u of [0,1]){
    const q=new T.Quaternion().setFromUnitVectors(V(0,0,1),line.getTangentAt(u));
    put(new T.TorusGeometry(.032,.0035,6,10).applyQuaternion(q).translate(...line.getPointAt(u)),lip);
  }
}

export function crab(){
  const upAxis=V(0,1,0);
  const root=new T.Group();
  root.name='Recycler';
  const mat=new T.MeshStandardMaterial({roughness:.395,metalness:.31,vertexColors:true});
  const make=(name,draw)=>part(root,mat,name,draw);
  const shell=make('Carapace',carapace);
  const scrap=make('Recovered spar',strut);
  const limbs=[];
  function limb(i,side,shears=false){
    const a=shears?.5:.44,b=shears?.54:.792;
    const proximal=make('Coxa',p=>link(p,a,false,shears));
    const distal=make('Tibia',p=>link(p,b,true,shears));
    proximal.userData.length=a;
    distal.userData.length=b;
    distal.userData.contact=!shears;
    const socket=shears?V(.279,-.085,side*.269):V(.303*i,-.087,side*(i?.32:.433));
    const pole=shears?V(0,.36,side):V(0,1,0);
    const jaws=shears?[-1,1].map(sign=>make('Shear',p=>blade(p,sign))):null;
    limbs.push({a,b,proximal,distal,socket,pole,i,side,jaws});
  }
  for(const side of [-1,1]){
    for(let i=-1;i<=1;i++)limb(i,side);
    limb(0,side,true);
  }
  const x=V(),y=V(),z=V(),matrix=new T.Matrix4(),start=V(),joint=V(),end=V();
  function place(mesh,u,v,length){
    y.subVectors(v,u);
    const h=y.length();
    y.multiplyScalar(1/h);
    x.crossVectors(y,z);
    mesh.position.copy(u);
    mesh.scale.y=h/length;
    mesh.quaternion.setFromRotationMatrix(matrix.makeBasis(x,y,z));
  }
  function pose(time,distance=0,speed=0,cut=0,carry=0,pivot=0,spin=0){
    const turning=Math.abs(spin)>0;
    const walk=min(1,turning?Math.abs(spin)*2:speed/.29);
    const clock=turning?Math.abs(pivot)/.55:distance/.685;
    const pulse=sin(tau*clock),stroke=time*5.8,close=.5-.5*cos(stroke);
    const work=cut*(1-carry),idle=1-work-carry;
    shell.position.set(-.025,.68+.017*cos(2*tau*clock)*walk-.042*work+.006*sin(time*1.3),
      pulse*.019*walk);
    shell.rotation.set(pulse*.041*walk,.038*walk*cos(tau*clock),
      -.124*work-.036*close*work+.057*carry+.008*sin(time*1.76));
    const graspX=1.072*idle+1.4*work+1.04*carry;
    const graspY=.472*idle+(.112+.026*(1-close))*work+.81*carry;
    scrap.visible=carry>0;
    scrap.position.set(graspX,graspY,0);
    for(const {a,b,proximal,distal,socket,pole,i,side,jaws} of limbs){
      start.copy(socket).applyQuaternion(shell.quaternion).add(shell.position);
      if(jaws){
        const pitch=-.52*idle-.295*work+.19*carry;
        const gape=.148*idle+(.008+.196*(1-close))*work+.096*carry;
        end.set(graspX-.294*cos(pitch),graspY-.294*sin(pitch),side*(.169+.06*idle));
        for(let j=0;j<2;j++){
          jaws[j].position.copy(end);
          jaws[j].rotation.z=-PI*.5+pitch+(j?gape:-gape);
        }
      }else{
        // Two interleaved tripods. The stance segment cancels forward
        // motion exactly. A cycloidal return leaves no velocity jump.
        const tick=clock+((i?1:-1)===side?.5:0);
        const t=tick-floor(tick),u=max(0,(t-.6)/.4);
        const travel=.685*(.3-t+u-sin(tau*u)/tau);
        const lift=walk*sin(PI*u)**2;
        end.set(i*.749+(turning?0:travel*walk)-.04,.035+.144*lift,
          side*((i?.833:1.065)+.025*lift));
        if(turning)end.applyAxisAngle(upAxis,-Math.sign(spin)*.55*travel*walk/.685);
      }
      y.subVectors(end,start);
      const d=y.length();
      y.multiplyScalar(1/d);
      z.crossVectors(pole,y).normalize();
      x.crossVectors(y,z);
      const h=(d*d+a*a-b*b)/(2*d);
      joint.copy(start).addScaledVector(y,h).addScaledVector(x,sqrt(max(0,a*a-h*h)));
      place(proximal,start,joint,a);
      place(distal,joint,end,b);
    }
  }
  pose(0);
  return {root,pose};
}
