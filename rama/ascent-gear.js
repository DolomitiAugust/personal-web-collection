import * as T from './vendor/three.module.min.js';
import {bowl,first,poleX,grips,pitch,ladderHeight} from './north-profile.js?v=14';
import {surveyor} from './crew.js?v=9';
import {dust,headlamp,ridingSuit} from './trail.js?v=17';

const {sin,cos,PI,max,min}=Math;
const {smoothstep:ease,lerp}=T.MathUtils;
const V=(...a)=>new T.Vector3(...a);
const Y=V(0,1,0),Z=V(0,0,1);
const rubber=0x192329,dark=0x30393e,fold=0x8a8981,cloth=0xe6dfcb,metal=0xa3acaf,amber=0xf16d1a,gold=0xbd9356;

// Seventeen counts both the main grips seen during the initial
// descent and narrower intermediate crosspieces. Half pitch is about
// 488 mm. Keep the original 750 main rungs and rails exactly in place.
export function halfSteps(parent){
  const wall=bowl(8);
  const shape=new T.BoxGeometry(.000085,.000062,.001517);
  const steps=new T.InstancedMesh(shape,new T.MeshStandardMaterial({
    color:0x889699,roughness:.55,metalness:.36
  }),grips-1);
  steps.name='Evacuation · intermediate crosspieces';
  const matrix=new T.Matrix4();
  for(let i=0;i<grips-1;i++){
    const r=first+pitch*(i+1);
    matrix.makeTranslation(ladderHeight(wall,8,r)-poleX-.000018,-r,0);
    steps.setMatrixAt(i,matrix);
  }
  parent.add(steps);
  return steps;
}

// The line of distant lights is rigidly positioned against the same
// curved walkway as the visitor. Space the queue before the vertical
// ladder, with twenty metres clear between successive climbers.
function party(parent,position,base){
  const group=new T.Group();
  parent.add(group);
  const matrix=new T.Matrix4();
  const actors=[];
  let geometry;
  // Swing the free foot and plant the other boot without distorting
  // gloved hands, suit collar or rigid pack.
  function gait(geo){
    const list=geo.morphAttributes.position;
    const attr=geo.attributes.position;
    for(const k of [-1,1]){
      const swing=attr.clone();
      for(let j=0;j<attr.count;j++){
        const x=attr.getX(j),y=attr.getY(j),z=attr.getZ(j);
        if(y>.8||k*z<=0)continue;
        const amount=1-ease(y,.08,.80);
        swing.setXYZ(j,x+.19*amount,y+.108*amount,z);
      }
      list.push(swing);
    }
  }
  for(let i=0;i<6;i++){
    const frame=surveyor(group,0,0,PI),source=frame.children[0];
    if(!geometry){geometry=ridingSuit(source.geometry);gait(geometry);}
    const suit=new T.Mesh(geometry,source.material);
    suit.material.emissive.setRGB(.037,.053,.071);
    frame.remove(source);
    frame.add(suit);
    const lamp=headlamp(frame);
    actors.push({frame,suit,lamp});
  }
  return p=>{
    const t=min(285,p.time);
    const wait=ease(t,144,149)*(1-ease(t,158,164));
    const span=lerp(29,500,wait);
    actors.forEach(({frame,suit,lamp},i)=>{
      const rhythm=t*.94+1.8*i;
      const dist=lerp(span+i*(12+wait*114),20*(i+1),ease(t,216,232));
      // Hold the last surveyor in view at roll call. The rest of the
      // column is already on the vertical ladder.
      const board=i===0?ease(t,218,222)*(1-ease(t,225,232)):0;
      const advancing=p.metres+dist;
      const m=i?advancing:lerp(min(advancing,base-.48),advancing,ease(t,225,232));
      const pose=position(m);
      const climb=ease(m,base-1,base+1);
      const braced=ease(pose.grade,.62,1.18);
      const side=(.24*sin(rhythm*.3)+(i%2?1:-1)*(.71+.66*sin(i)))*(1-climb);
      const lean=.041*sin(rhythm*4.7);
      frame.quaternion.setFromRotationMatrix(matrix.makeBasis(pose.forward,pose.up,pose.right));
      frame.position.copy(pose.eye).addScaledVector(pose.up,-.00169+.000016*cos(rhythm*4))
        .addScaledVector(pose.right,.001*(side+lean));
      frame.rotateZ(.07*lean);
      // The helmet turns briefly back to Norton before the climb.
      frame.rotateY(-1.94*board);
      suit.morphTargetInfluences[0]=max(climb,braced);
      const swing=sin((t+.28*i)*(5.41-climb*2))*(1-max(climb,braced))*(1-board);
      suit.morphTargetInfluences[2]=max(0,swing);
      suit.morphTargetInfluences[3]=max(0,-swing);
      lamp.rotation.set(0,.13*sin(rhythm),-.15+.92*max(climb,braced)+.05*cos(rhythm));
      // Subpixel silhouettes on the long traverse do not need the
      // breathing pack, helmet hardware or the 17 metre beam.
      suit.visible=dist<90;
      lamp.children[0].visible=lamp.children[2].visible=dist<90;
    });
  };
}

function batch(parent,name){
  const pts=[],tones=[],indices=[];
  function shape(g,c,x,y,z){
    const start=pts.length/3,col=new T.Color(c);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      pts.push(p.getX(i)+x,p.getY(i)+y,p.getZ(i)+z);
      tones.push(col.r,col.g,col.b);
    }
    for(const j of g.index.array)indices.push(start+j);
    g.dispose();
  }
  const box=(c,x,y,z,w,h,d)=>shape(new T.BoxGeometry(w,h,d),c,x,y,z);
  const pad=(c,x,y,z,w,h,d)=>shape(new T.SphereGeometry(1,18,12).scale(w,h,d),c,x,y,z);
  const can=(c,x,y,z,r,h,angle=0)=>shape(new T.CylinderGeometry(r,r,h,32).rotateX(angle),c,x,y,z);
  const tube=(c,r,p)=>shape(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(v=>V(...v))),
    40,r,8,false),c,0,0,0);
  function finish(){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(tones,3));
    geo.setIndex(indices);geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.63,metalness:.18}));
    mesh.name=name;
    parent.add(mesh);
    return mesh;
  }
  return {shape,box,pad,can,tube,finish};
}

function reservoir(parent){
  const {shape,box,can,pad,tube,finish}=batch(parent,'Third terrace · oxygen station');
  box(rubber,0,.042,0,1.31,.084,.38);
  box(fold,0,.061,.01,1.33,.039,.39);
  box(dark,0,.408,-.142,1.24,.65,.047);
  for(const s of [-1,1]){
    box(metal,s*.61,.388,.072,.032,.617,.032);
    for(const i of [0,1]){
      const x=s*(.34+i*.17);
      can(cloth,x,.358,.022,.081,.414);
      for(const side of [-1,1]){
        pad(cloth,x,.358+.207*side,.022,.081,.072,.081);
        can(dark,x,.358+.188*side,.022,.083,.024);
        can(metal,x,.358+.187*side,.022,.084,.009);
      }
      can(amber,x,.464,.022,.082,.039);
      can(rubber,x,.626,.022,.029,.044);
      can(gold,x,.654,.022,.037,.028);
      can(dark,x,.674,.022,.024,.013);
      box(amber,x,.683,.022,.08,.013,.027);
      tube(rubber,.010,[[x,.654,.022],[x,.721,.022],[x+s*.059,.703,.013],
        [x+.071*s,.369,.085],[x-.06*s,.192,.11],[x-.084*s,.44,.054]]);
    }
    for(const y of [.216,.39]){
      box(rubber,s*.422,y,.113,.4,.047,.015);
      box(metal,s*.422,y,.126,.061,.036,.009);
      box(dark,s*.422,y,.132,.043,.019,.009);
    }
  }
  // Battery contacts, twin needle gauges and looped regulator hose.
  box(rubber,0,.611,-.074,.502,.244,.125);
  box(fold,0,.611,-.009,.486,.218,.023);
  for(const s of [-1,1]){
    const x=.12*s,y=.62;
    can(rubber,x,y,.025,.09,.081,PI/2);
    can(metal,x,y,.064,.085,.014,PI/2);
    can(cloth,x,y,.071,.077,.003,PI/2);
    for(let j=-8;j<=8;j++){
      const a=j*.297;
      shape(new T.BoxGeometry(.004,j%4?.011:.024,.003).rotateZ(-a),
        j< -5?amber:dark,x+sin(a)*.059,y+cos(a)*.059,.074);
    }
    const angle=.98+s*.41;
    shape(new T.BoxGeometry(.005,.061,.003).rotateZ(-angle),dark,
      x+.028*sin(angle),y+.028*cos(angle),.076);
    can(gold,x,y,.079,.008,.008,PI/2);
  }
  box(dark,0,.259,.086,.451,.333,.21);
  for(let i=0;i<8;i++)box(rubber,0,.14+i*.034,.206,.37,.015,.013);
  for(const s of [-1,1]){
    box(amber,.202*s,.257,.198,.009,.264,.01);
    box(metal,.181*s,.43,.15,.054,.018,.052);
    tube(dark,.017,[[s*.19,.674,.007],[s*.28,.758,.031],[s*.28,.417,.11],
      [s*.25,.215,.175],[s*.192,.243,.227]]);
  }
  return finish();
}

function respirator(parent){
  const {shape,box,can,pad,tube,finish}=batch(parent,'Norton · pressure hood');
  // View through the opening. Nested seals and an asymmetric latch.
  for(const [r,d,w,c] of [[.171,0,.022,cloth],[.171,.018,.013,fold],[.161,.026,.013,rubber],
    [.15,.027,.011,metal],[.145,.03,.008,dark],[.14,.022,.007,rubber],
    [.179,-.018,.016,metal],[.177,-.034,.012,fold]]){
    shape(new T.TorusGeometry(r,w,10,80).scale(1,.906,1),c,0,0,d);
  }
  for(let j=0;j<18;j++){
    const u=j*PI/9;
    can(j===0||j===9?gold:dark,.171*sin(u),.155*cos(u),.032,.004,.006,PI/2);
  }
  for(const s of [-1,1]){
    box(amber,.188*s,0,0,.033,.105,.055);
    box(dark,.198*s,0,.003,.029,.065,.057);
    box(fold,s*.186,-.041,.022,.033,.026,.021);
    tube(rubber,.016,[[s*.165,-.034,-.016],[s*.178,-.098,-.02],
      [s*.121,-.131,-.025],[s*.068,-.133,-.026]]);
    // Both gloves close around the latch cover rather than the glass.
    pad(fold,.226*s,-.032,.015,.053,.074,.047);
    for(let i=-1;i<=2;i++){
      const y=.008-.023*i;
      pad(cloth,.215*s,y,-.026,.033,.015,.032);
      pad(dark,.194*s,y,-.043,.026,.013,.017);
    }
    pad(cloth,.195*s,-.012,.045,.028,.051,.021);
    pad(fold,.207*s,-.033,.068,.027,.036,.011);
    box(dark,.218*s,-.058,.064,.042,.025,.012);
    box(gold,.218*s,-.058,.072,.037,.008,.006);
    pad(dark,.183*s,.014,.044,.019,.021,.022);
    for(let j=0;j<3;j++){
      pad(cloth,.241*s,-.017-.018*j,.046,.02,.014,.014);
    }
    pad(rubber,.237*s,-.089,.027,.063,.038,.063);
    pad(amber,.241*s,-.1,.03,.063,.025,.065);
  }
  box(rubber,0,-.138,.002,.139,.076,.081);
  box(fold,0,-.132,.046,.101,.047,.012);
  for(let i=-3;i<=3;i++)box(dark,i*.012,-.133,.053,.005,.029,.003);
  return finish();
}

function station(parent,origin){
  const rack=new T.Group();
  rack.scale.setScalar(.001);
  rack.position.copy(origin);
  rack.rotation.y=PI/2-.9;
  parent.add(rack);
  const oxygen=reservoir(rack);
  oxygen.position.z=-1.19;
  const mask=respirator(rack),arms=[];
  for(const s of [-1,1]){
    const {can,finish}=batch(rack,'Norton · sleeve');
    can(cloth,0,0,0,.077,1);
    for(const h of [-.41,-.37,-.22,-.11,.01,.07,.18,.27]){
      can(fold,0,h,0,.0779,.013);
      can(cloth,0,h+.019,0,.08,.018);
    }
    can(rubber,0,.373,0,.081,.12);
    for(const h of [.318,.34,.423])can(metal,0,h,0,.082,.014);
    can(amber,0,.369,0,.082,.026);
    arms.push(finish());
  }
  return p=>{
    const t=p.time;
    rack.visible=t>181&&t<205;
    if(!rack.visible)return;
    const lift=ease(t,189.5,192.2),seal=ease(t,192.2,194.1),wear=t>=186.5&&t<194.07;
    mask.visible=wear;
    const h=(p.eye.y-rack.position.y)*1000;
    const z=-.78+.331*lift+.362*seal;
    const y=.195+.706*lift+(h-.901-.065)*seal;
    mask.position.set(.013*sin(t*3),y,z);
    mask.rotation.x=-.096-.53*lift-.017*seal;
    for(let i=0;i<arms.length;i++){
      const s=i?1:-1;
      const wrist=V(s*.24,-.094,.027).applyQuaternion(mask.quaternion).add(mask.position);
      const elbow=V(s*.308,h-.623,-.03);
      const axis=wrist.clone().sub(elbow);
      arms[i].visible=wear;
      arms[i].position.lerpVectors(wrist,elbow,.5);
      arms[i].scale.y=axis.length();
      arms[i].quaternion.setFromUnitVectors(Y,axis.normalize());
    }
  };
}


// The lower flights use a bump map at a distance. At walking pace the
// near lips get physical bevels and two rows of inset fasteners. Index
// from the upper end, where the tread map starts on every flight.
function edges(parent,position){
  const profiles=batch(parent,'Tread edges');
  const {box,can}=profiles;
  box(0x52636a,0,.001,0,.039,.006,6);
  box(0x89999b,-.005,.005,0,.018,.005,6);
  box(0x394752,.008,.004,0,.005,.004,6);
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      box(0xbe995e,0,.006,s*(2.866-.028*i),.019,.006,.015);
    }
    for(let j=0;j<6;j++){
      const z=s*(.272+j*.471);
      can(rubber,0,.007,z,.009,.003);
      can(metal,0,.009,z,.006,.002);
    }
  }
  const lip=profiles.finish();
  parent.remove(lip);
  const n=72;
  const run=new T.InstancedMesh(lip.geometry,lip.material,n);
  run.name='Near stair · tread hardware';
  run.frustumCulled=false;
  parent.add(run);
  const matrix=new T.Matrix4();
  let previous=-1;
  return p=>{
    run.visible=p.kind==='treads'&&p.speed<20;
    if(!run.visible)return;
    const k=Math.floor((p.flightLength-p.distance)/.36),end=p.metres+p.flightLength-p.distance;
    const first=max(1,k-60);
    const id=p.flight*30000+first;
    if(id===previous)return;
    previous=id;
    let count=0;
    for(let i=first;i<first+n&&.36*i<p.flightLength;i++){
      const q=position(end-.36*i);
      matrix.makeRotationZ(-q.grade);
      matrix.scale(V(.001,.001,.001));
      matrix.setPosition(q.origin);
      run.setMatrixAt(count++,matrix);
    }
    run.count=count;
    run.instanceMatrix.needsUpdate=true;
  };
}

export function evacuationGear(scene,position,base,rest){
  const parent=new T.Group();
  parent.name='Withdrawal from Alpha';
  scene.add(parent);
  const column=party(parent,position,base);
  const ribs=edges(parent,position);
  const seconds=dust(parent);
  let recharge;
  return p=>{
    parent.visible=!!p;
    if(!p)return;
    ribs(p);column(p);
    seconds.value=p.time;
    if(!recharge&&p.time>181&&p.time<205)recharge=station(parent,rest);
    recharge?.(p);
  };
}
