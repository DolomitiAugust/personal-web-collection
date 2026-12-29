import * as T from './vendor/three.module.min.js';

// The air bicycle in 24-27 and 25-01…15. Local units are metres. The
// origin is at eye level, facing -Z. Gold tubing, the forward propeller
// and the telltale's brass bead follow the chapter 25 illustrations.
const {cos,sin,PI,sqrt,hypot}=Math;
const V=(...args)=>new T.Vector3(...args);
const gold=0xdaa359,edge=0xffd48b,bronze=0x85582f,steel=0xa8aba6;
const iron=0x585659,rubber=0x242326,leather=0x7f4431,cord=0x634533;
const X=V(1,0,0),Y=V(0,1,0);

// Batch fittings on each rigid link into a single draw.
function batch(){
  const p=[],n=[],c=[],indices=[];
  function put(g,hex){
    const base=p.length/3,col=new T.Color(hex);
    const {position,normal}=g.attributes;
    p.push(...position.array);n.push(...normal.array);
    for(let i=0;i<position.count;i++)c.push(col.r,col.g,col.b);
    if(g.index)for(const j of g.index.array)indices.push(base+j);
    else for(let j=0;j<position.count;j++)indices.push(base+j);
    g.dispose();
  }
  function rod(tint,a,b,r,t=r,sides=10){
    const start=V(...a),end=V(...b),v=end.clone().sub(start);
    const axis=new T.Quaternion().setFromUnitVectors(Y,v.clone().normalize());
    put(new T.CylinderGeometry(t,r,v.length(),sides).applyQuaternion(axis)
      .translate(...start.lerp(end,.5).toArray()),tint);
  }
  function ball(tint,x,y,z,w,h=w,d=w){
    put(new T.SphereGeometry(1,w<.009?8:16,w<.009?5:10).scale(w,h,d).translate(x,y,z),tint);
  }
  function wire(tint,r,points){
    const path=new T.CatmullRomCurve3(points.map(a=>V(...a)));
    put(new T.TubeGeometry(path,Math.max(8,points.length*2),r,6),tint);
  }
  function box(tint,x,y,z,w,h,d){
    put(new T.BoxGeometry(w,h,d).translate(x,y,z),tint);
  }
  function mesh(parent,material,name){
    const g=new T.BufferGeometry();
    for(const [key,src] of [['position',p],['normal',n],['color',c]])
      g.setAttribute(key,new T.Float32BufferAttribute(src,3));
    g.setIndex(indices);
    const o=new T.Mesh(g,material);
    o.name=name;
    parent.add(o);
    return o;
  }
  return {put,rod,ball,wire,box,mesh};
}

function skeleton(b){
  const {rod,ball,wire,box}=b;
  for(const s of [-1,1]){
    // Sling seat and its suspension, aft boom and paired tension stays.
    wire(gold,.012,[[s*.19,-.1,.18],[s*.215,-.52,-.13],
      [s*.21,-.71,-.37],[s*.19,-.68,-.63]]);
    rod(gold,[s*.19,-.68,-.63],[0,-.66,-1.575],.013,.008);
    rod(gold,[s*.19,-.10,.18],[s*.19,.472,-.17],.014,.011);
    rod(gold,[s*.21,-.71,-.37],[s*.12,-.18,.63],.014,.01);
    rod(gold,[s*.12,-.18,.63],[0,-.18,1.08],.01,.015);
    rod(gold,[s*.19,.472,-.17],[s*.21,-.71,-.37],.01);
    rod(bronze,[s*.21,-.71,-.37],[s*3.8,.656,-.15],.0018);
    rod(steel,[s*3.8,.656,-.15],[0,-.18,4.5],.0015);
    rod(steel,[s*.17,-.68,-.75],[s*2.42,.51,-.53],.0015);
    rod(bronze,[s*.19,-.68,-.63],[s*.54,.4055,-.85],.0017);
    // Tensioners and swaged ends around the two seat struts.
    const at=t=>[s*(.21-.02*t),-.71+1.182*t,-.37+.20*t];
    for(const t of [.48,.681]){
      rod(bronze,at(t-.025),at(t+.025),.013,.012,14);
      for(const j of [-.021,-.01,.018])rod(edge,at(t+j),at(t+j+.004),.0136);
      rod(iron,at(t),at(t+.01),.0133,.0133,6);
    }
    ball(edge,s*.21,-.71,-.37,.021);
    ball(bronze,s*.19,-.68,-.63,.024);
    rod(bronze,[s*.19,-.68,-.63],[s*.28,-.68,-.63],.012);
    ball(gold,s*.28,-.68,-.63,.025);
  }
  box(leather,0,-.679,-.447,.39,.046,.34);
  b.put(new T.BoxGeometry(.38,.68,.053).rotateX(.675).translate(0,-.389,-.015),leather);
  rod(gold,[0,-.18,.13],[0,-.18,5.13],.032,.011,14);
  rod(gold,[-.19,-.18,.13],[.19,-.18,.13],.019);
  rod(bronze,[0,-.18,.34],[0,.463,-.18],.017);
  for(const z of [.18,.32,1.08,2.28,3.57,4.54,4.98]){
    const r=.036-.004*z;
    rod(bronze,[0,-.18,z-.024],[0,-.18,z+.018],r);
    rod(edge,[0,-.18,z],[0,-.18,z+.023],r+.002);
  }
  rod(gold,[0,-.68,-.49],[0,-.66,-1.57],.021,.015);
  for(const z of [-1.12,-1.46,-1.57]){
    rod(bronze,[0,-.66,z-.02],[0,-.66,z+.02],.027);
    rod(edge,[0,-.66,z-.013],[0,-.66,z-.007],.028);
  }
  // Shaft collar, thrust bearing and streamlined cap.
  rod(steel,[0,-.66,-1.6],[0,-.66,-1.55],.012);
  ball(gold,0,-.66,-1.61,.047,.047,.071);
  rod(edge,[0,-.66,-1.63],[0,-.66,-1.617],.047);
  // The sole instrument is a weighted ribbon (25-08).
  wire(gold,.0055,[[-.142,-.675,-.87],[-.268,-.47,-1.076],
    [-.225,-.188,-1.238],[-.225,-.113,-1.248]]);
  ball(edge,-.225,-.113,-1.248,.012);
  rod(bronze,[-.225,-.135,-1.246],[-.225,-.124,-1.247],.008);
}

// Thin translucent membrane. A narrow iridescent band changes with the
// sightline, rather than making the whole wing an opaque rainbow.
function film(){
  const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
    transparent:true,depthWrite:false,opacity:.15,roughness:.27});
  m.forceSinglePass=true;
  m.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float a=abs(dot(normalize(vViewPosition),normalize(vNormal)));
      float band=exp(-180.*(a-.29)*(a-.29));
      vec3 tint=.5+.5*cos(41.*a+vec3(0.,2.0944,4.1888));
      diffuseColor.rgb*=mix(vec3(1.),.3+1.5*tint,band);
      diffuseColor.a*=.39+band+.34*(1.-a);
    `);
  };
  return m;
}

function membrane(ribs,skin,point,count,rail=.005){
  const rows=Array.from({length:count+1},(_,i)=>
    Array.from({length:7},(_,j)=>point(i/count,j/6)));
  for(const row of rows)ribs.wire(gold,.0024,row);
  for(const k of [0,6])ribs.wire(gold,k===0?rail:rail*.63,rows.map(row=>row[k]));
  const p=rows.flat(2),tri=[];
  for(let i=0;i<count;i++)for(let j=0;j<6;j++){
    const a=i*7+j;
    tri.push(a,a+1,a+7,a+1,a+8,a+7);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setIndex(tri);g.computeVertexNormals();
  skin.put(g,0xdef1f9);
}

function planes(root,b,metal,silk){
  const skin=batch(),flaps=[];
  for(const s of [-1,1]){
    // One spar, an arched sail, and a hinged mid-span aileron (25-15).
    const port=2.2,blade=1.65,span=6.6;
    const y=u=>.372+.41*u;
    const tip=u=>.015+.985*Math.pow(1-u*u,.73);
    const trailing=u=>-.02+.2*u+.785*tip(u);
    const hinge=u=>trailing(1/3)-.175+(u-1/3)*(trailing(7/12)-trailing(1/3))*4;
    membrane(b,skin,(u,v)=>{
      const start=-.02+.20*u-.85*tip(u);
      const end=(u>=1/3&&u<=7/12)?hinge(u):trailing(u);
      return [s*span*u,y(u)+.096*tip(u)*sin(v*PI),start+(end-start)*v];
    },24,.011);
    b.rod(gold,[0,.463,-.18],[s*span,.79,.18],.018,.003);
    for(const u of [.03,.29,.58,.81])
      b.ball(edge,s*span*u,.463+.327*u,-.18+.36*u,.026,.019,.019);
    const flap=batch(),cover=batch();
    const z=hinge(1/3);
    const pivot=V(s*blade,.41/4,hinge(7/12)-z);
    const rotation=new T.Quaternion().setFromUnitVectors(X.clone().multiplyScalar(s),pivot.clone().normalize());
    const undo=rotation.clone().invert();
    membrane(flap,cover,(u,v)=>{
      const f=1/3+u/4;
      return V(s*blade*u,.41*u/4,hinge(f)-z+.004+v*(trailing(f)-hinge(f)))
        .applyQuaternion(undo).toArray();
    },6);
    const a=flap.mesh(root,metal,'Aileron');
    cover.mesh(a,silk,'Aileron film');
    a.position.set(s*port,y(1/3),z);
    a.quaternion.copy(rotation);
    for(const u of [0,.5,1]){
      const f=1/3+u/4;
      b.ball(edge,s*span*f,y(f),hinge(f),.029,.012,.012);
    }
    const deflect=new T.Quaternion();
    const rotate=t=>a.quaternion.copy(rotation).multiply(deflect.setFromAxisAngle(X,t));
    flaps.push(rotate);
  }
  skin.mesh(root,silk,'Interference film');
  function vane(name,w){
    const spar=batch(),cover=batch();
    membrane(spar,cover,(u,v)=>[(2*u-1)*w,0,(.04+.47*Math.sqrt(4*u*(1-u)))*v],12,.008);
    const o=spar.mesh(root,metal,name);
    cover.mesh(o,silk,name+' film');
    o.position.set(0,-.18,4.96);
    return o;
  }
  const elevator=vane('Elevator',1.28),rudder=vane('Rudder',.70);
  rudder.rotation.z=PI/2;
  return (turn,climb)=>{
    flaps[0](.24*turn);
    flaps[1](-.24*turn);
    elevator.rotation.x=-.29*climb;
    rudder.rotation.y=.33*turn;
  };
}

function transmission(root,b,metal,silk){
  const wheel=batch(),blades=batch(),rims=batch();
  for(const s of [-1,1]){
    wheel.rod(steel,[s*.055,0,0],[s*.073,s*.158,0],.012,.009);
    wheel.rod(iron,[s*.065,s*.158,0],[s*.156,s*.158,0],.008);
    membrane(rims,blades,(u,v)=>{
      const w=.008+.053*sin(PI*u);
      return [s*(.018*sin(PI*u)+w*(2*v-1)),s*(.034+.628*u),s*w*(v-.5)*(u-.83)];
    },7,.0019);
  }
  wheel.rod(gold,[-.063,0,0],[.063,0,0],.019);
  wheel.put(new T.TorusGeometry(.089,.006,7,60).rotateY(PI*.5).translate(.042,0,0),gold);
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    wheel.rod(edge,[.042,0,0],[.042,.089*cos(a),.089*sin(a)],.006,.004);
  }
  for(let i=0;i<36;i++){
    const a=i*PI/18;
    wheel.ball(steel,.042,.096*cos(a),.096*sin(a),.005);
  }
  for(const s of [-1,1]){
    b.rod(iron,[.042,-.66+.096*s,-1.12],[.042,-.66+.024*s,-1.46],.004);
    for(let i=0;i<21;i++){
      const t=i/21;
      b.box(steel,.042,-.66+(.096-.072*t)*s,-1.12-.34*t,.011,.006,.012);
    }
  }
  const crank=wheel.mesh(root,metal,'Crank'),prop=blades.mesh(root,silk.clone(),'Twin blades');
  crank.position.set(0,-.66,-1.12);
  prop.position.set(0,-.66,-1.60);
  const trim=metal.clone();
  trim.transparent=true;trim.depthWrite=false;
  rims.mesh(prop,trim,'Propeller filaments');
  let angle=.53;
  return (dt,effort)=>{
    angle=(angle+dt*effort*9.24)%(2*PI);
    crank.rotation.x=-angle;
    prop.rotation.z=-angle*4;
    trim.opacity=.94-.81*effort;
    prop.material.opacity=.27-.21*effort;
    return angle;
  };
}

function leg(root,cloth,s){
  // The boot stays on its pedal. Solve two rigid links for the knee,
  // rather than compressing the legs or swinging them through the frame.
  const boot=batch(),x=.14*s;
  boot.box(rubber,0,0,0,.128,.084,.033);
  boot.box(iron,0,0,-.016,.105,.063,.005);
  for(const i of [-1,1])boot.box(steel,0,.033*i,-.02,.105,.007,.005);
  boot.ball(rubber,0,-.036,.034,.062,.148,.019);
  boot.ball(0xbc8652,0,-.036,.041,.061,.147,.018);
  boot.ball(0x6e4531,0,-.036,.067,.060,.144,.047);
  boot.ball(0x84553b,0,.047,.067,.059,.065,.043);
  boot.ball(cord,0,-.115,.106,.056,.072,.062);
  boot.ball(rubber,0,-.12,.141,.052,.053,.043);
  for(let i=0;i<6;i++){
    const y=.017-.014*i,z=.113+.044*i/6;
    for(const t of [-1,1]){
      boot.ball(bronze,.023*t,y,z,.004);
      boot.rod(0xb89679,[.023*t,y,z],[-.023*t,y-.012,z+.009],.002);
    }
  }
  const shoe=boot.mesh(root,cloth,'Cycling shoe and pedal');
  function bone(length,rad,tag){
    const shape=batch();
    // Ring loft. Creases bunch near the bent knee and the cuffs. Offset
    // the folds around the leg so light catches the cloth asymmetrically.
    const p=[],tri=[],m=24;
    const cuff=tag==='Shin'?.78:.88;
    const rows=[[-.052,.49],[-.036,.8],[-.012,.97],[0,1],[.04,1.03],
      [.07,.91],[.12,1],[.15,.94],[.18,1.04],[.23,.95],[.3,.98],[.46,.94],
      [.53,.91],[.64,.90],[.73,.86],[.78,.91],[.805,.82],[.86,.87],
      [.9,.78],[.928,.86],[.958,.79],[1,.73]];
    for(let j=0;j<rows.length;j++)for(let k=0;k<m;k++){
      const a=k*2*PI/m,[t,width]=rows[j];
      const f=t<0?0:1;
      const r=rad*width*(1+f*(.029*sin(5*a+14*t)+.017*cos(a*7-11*t)));
      p.push(r*cos(a),(t<0?t:t*length)+f*(.007*sin(a*2+j*s*.69)+.006*cos(a-5*t)),r*1.055*sin(a));
      const i=j*m+k,h=j*m+(k+1)%m;
      if(j>0)tri.push(i-m,i,h,h,h-m,i-m);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setIndex(tri);g.computeVertexNormals();
    shape.put(g,0x52595a);
    const outside=rows.filter(([t])=>t>=0).map(([t,w])=>[s*rad*w,t*length,0]);
    shape.wire(0x353b3d,.0035,outside);
    shape.rod(0x393d3c,[0,length*.945,0],[0,length*.978,0],rad*cuff,rad*cuff);
    shape.rod(0x747774,[0,length*.953,0],[0,length*.959,0],rad*(cuff+.01));
    shape.ball(0x52595a,0,-.004,0,rad*.93,rad*.94,rad*.93);
    return shape.mesh(root,cloth,tag);
  }
  const thigh=bone(.455,.088,'Thigh'),shin=bone(.444,.069,'Shin');
  thigh.position.set(x,-.603,-.33);
  return angle=>{
    shoe.position.set(x,-.66+.158*s*cos(angle),-1.12-.158*s*sin(angle));
    const a=thigh.position,dy=shoe.position.y-.09-a.y,dz=shoe.position.z+.104-a.z;
    const d=hypot(dy,dz),t=.5+(.455**2-.444**2)/(2*d*d);
    const h=sqrt(Math.max(0,.455**2/(d*d)-t*t));
    const y=t*dy-h*dz,z=t*dz+h*dy;
    shin.position.set(x,a.y+y,a.z+z);
    thigh.rotation.x=Math.atan2(z,y);
    shin.rotation.x=Math.atan2(dz-z,dy-y);
  };
}

function pilot(root,cloth,tan){
  const body=batch();
  const fabric=0x72736e;
  body.put(new T.SphereGeometry(1,36,24).scale(.229,.278,.106)
    .rotateX(.607).translate(0,-.392,-.105),fabric);
  body.ball(0x4c5152,0,-.582,-.282,.203,.084,.136);
  body.rod(0x433023,[-.173,-.505,-.309],[.173,-.505,-.309],.026);
  body.box(steel,0,-.476,-.316,.071,.041,.014);
  body.box(iron,0,-.474,-.316,.058,.047,.009);
  body.box(0xae4228,0,-.468,-.314,.044,.026,.008);
  // Follow the reclined torso with the harness webbing and zipper.
  function line(x,a,b,tint,r){
    const k=sqrt(1-(x/.229)**2);
    body.wire(tint,r,Array.from({length:14},(_,i)=>{
      const t=a+(b-a)*i/13;
      return [x,-.392+k*(.2283*sin(t)+.0605*cos(t))+.003,
        -.105+k*(.1586*sin(t)-.0871*cos(t))-.004];
    }));
  }
  line(0,1.65,-.76,0x474848,.007);
  line(0,.589,.476,steel,.008);
  for(const side of [-1,1]){
    body.ball(fabric,side*.184,-.239,-.028,.082,.082,.083);
    line(side*.103,1.48,-.83,0x544939,.024);
    line(side*.102,.26,.036,steel,.026);
    line(side*.102,.21,.09,0x50493a,.027);
    line(side*.053,1.65,-.87,0x5b5952,.0024);
    line(side*.127,1.5,-.67,0x453d34,.0032);
  }
  // The free hand rests on the left side of the sling.
  body.rod(fabric,[-.21,-.221,-.062],[-.284,-.482,-.182],.077,.059,16);
  body.ball(fabric,-.284,-.482,-.182,.061);
  body.rod(fabric,[-.284,-.482,-.182],[-.28,-.563,-.388],.059,.046,16);
  body.rod(tan,[-.28,-.563,-.388],[-.277,-.628,-.548],.042,.03,16);
  body.ball(tan,-.277,-.646,-.57,.048,.032,.061);
  for(let i=0;i<4;i++){
    const x=-.246-i*.021;
    body.wire(tan,.011,[[x,-.629,-.578],[x,-.635,-.623],[x,-.677,-.658],[x,-.708,-.623]]);
  }
  body.ball(tan,-.225,-.641,-.578,.022,.018,.037);
  body.mesh(root,cloth,'Shoulder harness');
}

function helm(root,metal,cloth){
  const b=batch();
  b.rod(gold,[0,0,0],[0,.36,0],.012,.008);
  b.rod(bronze,[0,.313,0],[0,.358,0],.014);
  b.rod(rubber,[0,.353,0],[0,.49,0],.019,.022);
  for(let i=0;i<17;i++){
    const h=.356+.008*i;
    b.rod(i===0||i===16?edge:0x423a33,[0,h,0],[0,h+.003,0],.0223);
  }
  b.ball(0x38312e,0,.493,0,.022,.019,.022);
  b.ball(bronze,0,.503,0,.016,.011,.016);
  const o=b.mesh(root,metal,'Black grip');
  o.position.set(.28,-.68,-.63);
  // The pilot grips the stick with the right hand. The fingers and
  // thumb are locked to the grip while the sleeve follows the wrist.
  const fingers=batch(),tan=0xb67e5b,shadow=0x9d674c;
  pilot(root,cloth,tan);
  fingers.ball(tan,.036,.416,.016,.023,.053,.046);
  fingers.ball(tan,.029,.41,.053,.028,.041,.045);
  for(let j=0;j<4;j++){
    const y=.459-j*.023;
    const r=.0115-.0005*j;
    const tip=[-.027,y-.005,.006-.004*j];
    fingers.wire(tan,r,[[.048,y-.006,.002],[.036,y,-.024],[.013,y,-.034],
      [-.016,y,-.031],[-.029,y-.002,-.017],tip]);
    fingers.ball(shadow,...tip,r);
  }
  fingers.wire(tan,.013,[[.021,.426,.05],[-.003,.439,.04],
    [-.023,.46,.028],[-.03,.47,.004],[-.026,.469,-.008]]);
  fingers.ball(tan,.017,.435,.041,.018,.022,.022);
  fingers.ball(0xcc957b,-.028,.469,-.006,.012,.013,.009);
  fingers.ball(tan,.032,.408,.083,.032,.031,.04);
  fingers.mesh(o,cloth,'Fingers');
  const arm=batch();
  arm.rod(tan,[0,0,0],[0,.11,0],.033,.038,18);
  arm.rod(0x7b7972,[0,.079,0],[0,.307,0],.047,.06,16);
  arm.ball(0x7b7972,0,.307,0,.061);
  for(const t of [.077,.092,.151,.227,.242]){
    const r=.039+.102*t;
    arm.ball(0x848078,0,t,0,r,.017,r);
  }
  const sleeve=arm.mesh(root,cloth,'Rolled cuff');
  const upper=batch();
  upper.rod(0x74746e,[0,0,0],[0,.319,0],.072,.061,16);
  const shoulder=upper.mesh(root,cloth,'Shoulder');
  shoulder.position.set(.212,-.215,-.072);
  const wrist=V(.032,.408,.083),elbow=V(),d=V(),pole=V(.56,-1,0);
  return (turn,climb)=>{
    o.rotation.x=.17*climb;
    o.rotation.z=-.16*turn;
    sleeve.position.copy(wrist).applyQuaternion(o.quaternion).add(o.position);
    // Solve the elbow circle, selecting the point closest to the
    // seat. Keep both links at their anatomical lengths during steering.
    d.subVectors(sleeve.position,shoulder.position);
    const length=d.length(),a=.5*(length+(.319**2-.307**2)/length);
    d.normalize();
    elbow.copy(pole).addScaledVector(d,-pole.dot(d)).setLength(sqrt(Math.max(0,.319**2-a*a)));
    elbow.addScaledVector(d,a).add(shoulder.position);
    shoulder.quaternion.setFromUnitVectors(Y,d.subVectors(elbow,shoulder.position).normalize());
    sleeve.quaternion.setFromUnitVectors(Y,d.subVectors(elbow,sleeve.position).normalize());
  };
}

function telltale(root,metal){
  const shape=batch(),g=new T.PlaneGeometry(1,1,1,22);
  shape.ball(edge,0,0,0,.012);
  shape.rod(bronze,[0,0,-.016],[0,0,0],.006);
  const bead=shape.mesh(root,metal,'Telltale weight');
  const cloth=new T.MeshStandardMaterial({color:0xf84418,side:T.DoubleSide,roughness:.65});
  const ribbon=new T.Mesh(g,cloth);
  ribbon.name='Wind ribbon';
  ribbon.frustumCulled=false;
  root.add(ribbon);
  const p=g.attributes.position;
  p.setUsage(T.DynamicDrawUsage);
  let time=0,flow=0,drift=0,lift=0;
  return (dt,speed,turn,climb)=>{
    const mix=1-Math.exp(-dt*5.5);
    flow+=(Math.min(1,speed/7)-flow)*mix;
    drift+=(turn-drift)*mix;
    lift+=(climb-lift)*mix;
    time+=dt*(2+flow*12);
    let x=-.225,y=-.113,z=-1.248;
    for(let i=0;i<=22;i++){
      const t=i/22,w=time-9*t;
      const a=.55*sin(w)+.65;
      const dx=.016*cos(a),dy=.016*sin(a)*flow;
      p.setXYZ(2*i,x-dx,y-dy,z);
      p.setXYZ(2*i+1,x+dx,y+dy,z);
      if(i===22)break;
      const u=.13*flow*(sin(w)+1.85*drift)-.22*(1-flow);
      const v=.20*flow*(cos(w)+1.6*lift)-.49*(1-flow)-.054;
      const step=.366/(22*hypot(u,v,.18+flow));
      x+=step*u;y+=step*v;z+=step*(.18+flow);
    }
    bead.position.set(x,y,z);
    p.needsUpdate=true;
    g.computeVertexNormals();
  };
}

export function dragonfly(){
  const craft=new T.Group();
  craft.name='Dragonfly';craft.scale.setScalar(.001);
  const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.42});
  const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.71});
  const b=batch(),silk=film();
  skeleton(b);
  const steer=helm(craft,metal,cloth),fly=planes(craft,b,metal,silk);
  const pedal=transmission(craft,b,metal,silk),wind=telltale(craft,metal);
  const left=leg(craft,cloth,-1),right=leg(craft,cloth,1);
  b.mesh(craft,metal,'Truss, seat and stays');
  function animate(dt,speed,turn,climb,pedalling=1){
    const angle=pedal(dt,pedalling);
    left(angle);right(angle);
    steer(turn,climb);fly(turn,climb);
    wind(dt,speed,turn,climb);
  }
  animate(0,0,0,0,0);
  return {craft,animate};
}
