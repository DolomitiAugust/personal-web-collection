import * as T from './vendor/three.module.min.js';
import {tailor,climb,limb} from './climber.js?v=18';
import {sample,portal,crossings} from './descent-path.js?v=14';

const V=(...a)=>new T.Vector3(...a),axis=V(0,1,0),basis=new T.Matrix4();
const {PI,sin,cos,min,max,abs}=Math,{smoothstep:ease,lerp}=T.MathUtils;
const ivory=0xeae5d6,canvas=0xbebbac,rubber=0x1b2024,web=0x393e41,
  steel=0x838c8b,gold=0xc69150,glass=0x634830;
const ice=0x5992ae,ochre=0xe4a42a,ember=0xee591f;

// Three pressure garments with rigid colour-coded packs. The extra parts
// bind to the original limb rig in metres without another draw per buckle.
function gloves(s,{bone,box,pad,rod}){
  const hand=bone();
  pad(web,-.112,.025,0,.064,.026,.055);
  pad(canvas,-.112,.042,0,.067,.036,.062);
  pad(ivory,-.093,.064,0,.051,.021,.053);
  box(rubber,-.121,.079,0,.035,.007,.076);
  box(steel,-.119,.083,0,.024,.006,.034);
  box(ice,-.119,.087,0,.012,.003,.031);
  rod(canvas,[-.145,.037,-s*.029],[-.128,.012,-s*.054],.021);
  rod(web,[-.128,.012,-s*.054],[-.121,-.023,-s*.054],.018);
  pad(rubber,-.121,-.023,-s*.054,.018,.018,.018);
  const fingers=bone();
  for(let i=0;i<4;i++){
    const z=s*(i-1.5)*.026,r=.0136-i*.00045;
    const chain=[[-.083,.05,z],[-.033,.028,z],[.011,.013,z],
      [.017,-.023,z],[.015,-[.062,.068,.058,.046][i],z]];
    for(let j=0;j<4;j++){
      const a=chain[j];
      pad(j?web:ivory,...a,r,r,r);
      rod(j===3?web:canvas,a,chain[j+1],r*.97);
      if(j<2)rod(ivory,[a[0],a[1]+.007,z],[a[0]+.018,a[1],z],r*.84);
    }
    pad(rubber,...chain[4],r,r,r);
  }
  return {hand,fingers};
}

function hardware({bone,add,box,rod,pad},paint){
  if(paint===ice){
    const tabs=[-1,1].map(s=>{
      const tab=bone();
      box(steel,-.097,.086,0,.047,.003,.056);
      box(rubber,-.097,.088,0,.044,.002,.052);
      box(paint,-.108,.09,0,.015,.002,.043);
      for(let j=-1;j<=1;j++)box(ivory,-.087,.09,.013*j,.011,.002,.005);
      for(let j=0;j<4;j++){
        const z=s*(j-1.5)*.024;
        for(let i=0;i<3;i++)pad(canvas,-.07+.009*i,.071,z,.003,.003,.010);
      }
      return tab;
    });
    return {tabs};
  }
  const pack=bone();
  const can=(x,y,z,r,h,c)=>add(new T.CylinderGeometry(r,r,h,18),c,x,y,z);
  const line=(c,r,...p)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>V(...a))),
    20,r,6,false),c,0,0,0);
  box(web,-.184,.335,0,.144,.448,.306);
  box(paint,-.245,.352,0,.176,.382,.244);
  box(steel,-.334,.337,0,.023,.15,.185);
  box(rubber,-.346,.337,0,.006,.122,.171);
  for(let i=-3;i<=3;i++)box(steel,-.353,.337+.015*i,0,.014,.006,.152);
  box(rubber,-.34,.458,0,.023,.045,.189);
  for(const y of [.264,.413,.505])for(const side of [-1,1]){
    rod(web,[-.343,y,side*.102],[-.354,y,side*.102],.009);
    rod(steel,[-.35,y,side*.102],[-.358,y,side*.102],.006);
  }
  box(web,-.341,.249,0,.015,.012,.19);
  for(let i=0;i<6;i++)box(gold,-.354,.249,.038-.015*i,.014,.007,.009);
  box(ivory,-.352,.458,0,.005,.022,.144);
  line(steel,.011,[-.234,.53,-.09],[-.233,.59,-.08],[-.233,.59,.08],[-.234,.53,.09]);
  for(const s of [-1,1]){
    const z=.161*s;
    pad(canvas,.011,.488,.214*s,.107,.099,.094);
    pad(ivory,.022,.49,.225*s,.108,.097,.09);
    box(web,-.078,.5,.246*s,.03,.061,.082);
    box(paint,-.097,.5,.246*s,.01,.035,.062);
    can(-.235,.34,z,.058,.301,canvas);
    for(const y of [.19,.49])pad(ivory,-.235,y,z,.057,.041,.057);
    for(const y of [.232,.444])can(-.235,y,z,.061,.024,web);
    can(-.235,.338,z,.059,.078,paint);
    can(-.235,.164,z,.024,.036,gold);
    line(web,.018,[-.235,.164,z],[-.175,.088,s*.226],[.126,.118,s*.179],[.17,.25,s*.079]);
    rod(steel,[.124,.25,s*.079],[.18,.25,s*.079],.032);
    rod(paint,[.177,.25,s*.079],[.186,.25,s*.079],.029);
    rod(steel,[-.312,.195,s*.061],[-.35,.195,s*.061],.035);
    box(rubber,-.351,.195,s*.061,.01,.036,.046);
    box(gold,-.36,.195,s*.061,.008,.023,.02);
  }
  can(.022,.587,0,.164,.068,web);can(.022,.617,0,.174,.022,steel);
  can(.022,.644,0,.164,.028,paint);
  const head=bone();
  add(new T.SphereGeometry(1,28,16).scale(.174,.17,.17),ivory,0,0,0);
  box(rubber,-.166,-.015,0,.032,.066,.158);
  box(paint,-.183,-.015,0,.005,.028,.123);
  for(const s of [-1,1]){
    rod(web,[0,0,s*.135],[0,0,s*.17],.085);
    rod(canvas,[0,0,s*.17],[0,0,s*.181],.068);
    rod(paint,[0,0,s*.181],[0,0,s*.187],.034);
    rod(steel,[0,0,s*.187],[0,0,s*.19],.013);
  }
  pad(rubber,.07,.003,0,.141,.147,.167);
  const lens=new T.SphereGeometry(1,22,16).scale(.148,.129,.158);
  add(lens,glass,.077,.004,0);
  box(web,.12,.145,0,.107,.038,.076);
  box(steel,.175,.145,0,.007,.031,.065);
  box(ivory,.18,.145,0,.004,.022,.054);
  return {head,pack};
}

function finish(suit,paint){
  const {mesh,bones,sides}=suit,{color,skinIndex,position}=mesh.geometry.attributes;
  const stripe=new T.Color(paint),golden=new T.Color();
  const arms=sides.map(s=>bones.indexOf(s.arm));
  const lens=bones.indexOf(suit.fittings.head);
  // Dyed arm bands and anodised helmet lining. Keep the breathing
  // apparatus legible in the fog even when the full head is only 15 px.
  for(let i=0;i<color.count;i++){
    const joint=skinIndex.getX(i),y=position.getY(i);
    if((arms.includes(joint)&&y>.247&&y<.513)
      ||(color.getX(i)>.75&&color.getY(i)<.13)){
      color.setXYZ(i,stripe.r,stripe.g,stripe.b);
    }else if(joint===lens&&position.getX(i)>.085&&color.getX(i)<.16&&color.getX(i)>.1){
      golden.set(y>.004?y<.019?0xf7dda2:0xc48e50:0x392c24);
      color.setXYZ(i,golden.r,golden.g,golden.b);
    }
  }
  mesh.material.roughness=.57;
  mesh.material.metalness=.12;
  mesh.material.emissive.setRGB(.012,.012,.01);
  if(paint!==ice)return;
  // Water beads travel with the cloth, never with the camera. Only
  // shade near-field details when they occupy a useful fraction of a pixel.
  const moisture={value:0};
  mesh.material.onBeforeCompile=shader=>{
    shader.uniforms.moisture=moisture;
    shader.vertexShader='varying vec3 clothPos;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nclothPos=position;');
    shader.fragmentShader='varying vec3 clothPos; uniform float moisture;\n'+shader.fragmentShader
      .replace('#include <opaque_fragment>',`
        vec3 base=clothPos*vec3(78.,49.,85.);
        vec2 cell=vec2(base.x+.75*base.y,base.z-.4*base.y);
        vec2 tile=floor(cell);
        vec3 seed=fract(vec3(tile.xyx)*vec3(.1031,.103,.0973));
        seed+=dot(seed,seed.yzx+33.33);
        vec2 rnd=fract((seed.xx+seed.yz)*seed.zy);
        vec2 bead=(fract(cell)-.17-.66*rnd)/(.055+.11*rnd.x);
        float aa=max(.13,length(fwidth(cell))*2.);
        float weight=moisture*(1.-smoothstep(.45,1.58,aa))*smoothstep(.55,.88,fract(seed.z*17.));
        float dew=1.-smoothstep(1.-aa,1.+aa,dot(bead,bead));
        float shine=exp(-10.*dot(bead-.29,bead-.29));
        outgoingLight*=1.-weight*.37*dew;
        outgoingLight+=vec3(.74,.87,.99)*weight*(.48*shine+.054*dew);
        #include <opaque_fragment>`);
  };
  return moisture;
}

// Joe and the two other riders share the same brake. In the seated
// frame both sets of finger pads curl outside the 220 mm rail crown.
function poseLimb(side,brake,seat,swing,lift,reach,check){
  const {s,elbow,arm,sleeve,boot,thigh,shin,knee}=side;
  const hands=reach?side.grip:side.brake;
  const hold=V(.486+.038*brake+s*.014,.008-.004*brake,s*(.075-.012*brake));
  const wrist=V(-.145,.05,0);
  for(const b of [hands.hand,hands.fingers]){
    b.scale.setScalar(1);
    b.position.set(.122-.63*swing,-.22,.302*s).lerp(hold,seat);
    b.rotation.set(0,0,-1.14*(1-seat));
    // On the first deck Mercer checks the supply at his chest.
    // The wrist passes clear of the hose on its way to the coupling.
    if(check){
      b.position.lerp(V(.109,.405,-.022),check);
      b.position.x+=.198*sin(PI*check);
      b.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(PI/2,PI/2,0,'YXZ')),check);
    }
  }
  wrist.applyQuaternion(hands.hand.quaternion).add(hands.hand.position);
  const shoulder=V(-.088+.047*brake,.542-.028*brake,.232*s);
  limb(shoulder,wrist,V(-.83+.84*check,-.25-.67*check,s*(.29+.71*seat)),.339,arm,sleeve,elbow);
  const hip=V(-.128,.146,.135*s);
  boot.position.set(swing,-.903+lift,.135*s).lerp(
    V(.487+.082*brake+s*.021,-.415+.108*brake-s*.018,.323*s),seat);
  boot.rotation.set(0,-s*.19*seat,(.66+.18*brake)*seat);
  const ankle=V(0,.175,0).applyQuaternion(boot.quaternion).add(boot.position);
  limb(hip,ankle,V(1-.92*seat,.48*seat,s*.15),.429,thigh,shin,knee);
  knee.rotation.z=-.32*seat;
}

function frame(p){
  return new T.Quaternion().setFromRotationMatrix(basis.makeBasis(p.forward,p.up,p.right));
}

// Draw just one set of fingers per pose. The uncompressed gloves
// account for a large fraction of the suit, including on a phone.
function fingers({mesh,sides,bones,fittings}){
  const {geometry:g}=mesh;
  const {skinIndex}=g.attributes,source=g.index.array;
  const grasp=new Set(sides.flatMap(s=>[s.grip.hand,s.grip.fingers]));
  const slide=new Set(sides.flatMap(s=>[s.brake.hand,s.brake.fingers]));
  for(const b of fittings.tabs||[])slide.add(b);
  const a=[],b=[],c=[];
  for(let i=0;i<source.length;i+=3){
    const bone=bones[skinIndex.getX(source[i])];
    const dest=grasp.has(bone)?a:slide.has(bone)?c:b;
    dest.push(source[i],source[i+1],source[i+2]);
  }
  source.set(a);source.set(b,a.length);source.set(c,a.length+b.length);
  mesh.boundingSphere=new T.Sphere(V(),2.15);
  mesh.frustumCulled=true;
  return climb=>g.setDrawRange(climb?0:a.length,climb?a.length+b.length:b.length+c.length);
}

// Both arms reach for the first rung through the last 2.68 m of
// coasting, then relax on the first landing. Blend in the same frame
// as the adjacent rung instead of popping the forearm to a new anchor.
function reachRung(side,grip,amount,speed){
  const parts=[side.knee,side.elbow,side.boot,side.shin,side.thigh,side.arm,side.sleeve,
    side.grip.hand,side.grip.fingers];
  const pose=parts.map(b=>[b.position.clone(),b.quaternion.clone(),b.scale.clone()]);
  climb(side,{...grip,speed},0);
  parts.forEach((b,i)=>{
    const [position,q,scale]=pose[i];
    b.position.add(V(.46,.84,0)).lerp(position,1-amount);
    b.quaternion.slerp(q,1-amount);
    b.scale.lerp(scale,1-amount);
  });
}

function character(parent,direction){
  const paint=direction===1?ember:direction===-1?ochre:ice;
  const suit=tailor(parent,{glove:gloves,hardware:kit=>hardware(kit,paint)});
  const wet=finish(suit,paint),drawGloves=fingers(suit);
  const {mesh,trunk,sides,bones,fittings:{pack,head,tabs}}=suit;
  mesh.name=direction===1?'Mercer · vermilion':direction===-1?'Myron · ochre':'Calvert · blue';
  return (p,station,offset,turn,glance)=>{
    const a=station,t=p.stormTime;
    const check=direction>0?ease(t,103,107)-ease(t,116,121):0;
    mesh.visible=!!direction||a.kind!=='walk';
    if(!mesh.visible)return;
    let tilt=0,reach=a.kind==='ladder',blend=0,grip,drift=0;
    const track=frame(a);
    mesh.position.copy(a.origin);
    if(a.kind==='ladder'){
      const sway=a.eye.clone().sub(a.origin).dot(a.right)*1000;
      trunk.position.set(-.575,-.869,sway);
      trunk.rotation.z=0;
      for(const side of sides)climb(side,{...a,speed:p.speed},sway);
      tilt=-.43;
    }else{
      let seat=1,walk=0;
      const brake=max(p.brake,a.kind==='slide'?1-ease(a.remaining,0,21):0);
      if(a.kind==='walk'){
        // Stand clear of the deck between flights. Roll off the last
        // seat frame and settle into the next one over the lip.
        const {d,remaining:r}=a,entry=d<r;
        const delta=entry?-(d+.001):r+.001;
        const near=sample(a.metres+delta);
        const transfer=1-ease(min(d,r),0,2.68);
        seat=near.kind==='slide'?transfer:0;
        if(a.part===portal){
          drift=ease(d,8,14)*ease(r,0,8);
          track.multiply(new T.Quaternion().setFromAxisAngle(axis,PI*ease(d,2.5,8.2)));
          track.multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),-.61*drift));
        }
        if(near.kind==='ladder'&&transfer>0){
          reach=true;blend=transfer;grip=near;
          track.slerp(frame(near),transfer);
        }else if(seat)track.slerp(frame(near),seat);
        if(turn)track.multiply(new T.Quaternion().setFromAxisAngle(axis,turn));
        const up=axis.clone().applyQuaternion(track);
        mesh.position.copy(a.eye).addScaledVector(up,-.00084);
        mesh.position.z+=offset*.001;
        walk=a.part===portal||p.still?0:(1-transfer)*(1-ease(p.speed,3,6))*ease(p.speed,0,1);
      }
      trunk.position.set(-.13+.015*blend,.043-.072*blend,0);
      trunk.rotation.z=-(.09+.1*brake)*seat;
      for(const side of sides){
        const beat=(a.metres/.72+(side.s>0?0:1))%2;
        const stride=max(beat-1,0);
        const swing=(.36-.72*beat+1.44*ease(stride,0,1))*walk+.095*side.s*(1-walk)*(1-seat);
        const lift=.112*sin(PI*stride)**2*walk+(.26+.12*side.s)*drift;
        poseLimb(side,brake,seat,swing,lift,reach,side.s>0?check:0);
        if(grip)reachRung(side,grip,blend,p.speed);
      }
      tilt=-.12+.13*seat-.31*blend+.46*drift-.37*check;
    }
    drawGloves(reach);
    mesh.quaternion.copy(track);
    if(head){
      pack.position.copy(trunk.position);
      pack.quaternion.copy(trunk.quaternion);
      head.position.set(.04,.806,0).applyQuaternion(trunk.quaternion).add(trunk.position);
      head.quaternion.copy(trunk.quaternion);
      head.rotateY(glance);
      head.rotateZ(tilt+(p.still?0:.032*sin((p.stormTime+direction)*1.73)));
    }else{
      wet.value=.20+.80*ease(p.metres,2660,2980);
      for(const [i,tab] of tabs.entries()){
        const hand=sides[i].brake.hand;
        tab.position.copy(hand.position);
        tab.quaternion.copy(hand.quaternion);
        tab.scale.copy(hand.scale);
      }
    }
    for(const b of bones)b.updateMatrixWorld();
  };
}

function station(actor,p,side){
  // Let Joe walk past the others to look over the rim.
  const m=min(p.metres,4085),t=p.stormTime,leader=side>0;
  const near=(d,r)=>1-ease(abs(m-d),0,r);
  const platform=near(790,12),end=near(4085,14);
  const close=near(2970,m>2970?6:15),caution=near(3435,14);
  // After the sudden halt, Myron stays where he caught up. Joe and
  // Mercer then creep forward six metres to restore breathing room.
  const separated=min(1,max(0,(m-2970)/6));
  const gap=(leader?lerp(7.9,1.56,close):lerp(8.4,1.65+6*separated,
    1-ease(max(0,2970-m,m-2976),0,16)))-1.91*caution;
  const shift=lerp(lerp(gap,2.24,platform),leader?2.24:2.28,end);
  const s=sample(m+side*shift);
  let offset=0,turn=0;
  if(s.kind==='walk'){
    const deck=ease(min(s.d,s.remaining),0,2.8);
    if(s.part===portal&&!leader){
      s.eye.x+=min(0,m-shift)*.001;
    }
    if(s.part===crossings[0]){
      turn=(leader?2.62:-.27)*platform*deck;
      offset=(leader?-.34:-.62)*platform*deck;
    }
    if(s.part===crossings[4]){
      // Both companions follow the cataract to camera right, then
      // turn south again when the island comes into view.
      const glance=ease(t,285,316)-ease(t,321,333);
      turn=lerp(leader?-.39:.27,-1.01,glance)*end*deck;
      offset=(leader?-3.69:-2.72)*end*deck;
    }
  }
  const waiting=ease(t,181,183)-ease(t,198,202);
  const glance=(p.still?0:.12*sin(.71*t+side))+(leader?.15:0)*platform+(leader?.91:-.36)*waiting;
  actor(p,s,offset,turn,glance);
}

// 21-29…45. Sample crew stations against the same distance clock as
// the eye. Scrubbing, changing playback rate or stopping the slide
// cannot let another body advance through Joe.
export function stormCrew(scene){
  const team=new T.Group();
  team.name='After the storm · second descent';
  team.visible=false;
  scene.add(team);
  let lead,joe,rear;
  return p=>{
    team.visible=!!p;
    if(!p)return;
    lead??=character(team,1);
    joe??=character(team,0);
    rear??=character(team,-1);
    station(lead,p,1);station(rear,p,-1);
    joe(p,p);
  };
}
