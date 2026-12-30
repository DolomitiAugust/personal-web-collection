// The same six drums that sit at the foot of the coastal stair are cast
// off here. Batch the dock hardware and passenger envelopes separately
// so a hand-off can snapshot the actual berth anywhere on the crossing.
import * as T from './vendor/three.module.min.js';
import {raft} from './raft.js?v=20';
import {voyageKit} from './voyage-kit.js?v=20';
import {voyageCrew} from './voyage-crew.js?v=21';
import {receiverArm} from './survey-kit.js?v=17';
import {updateVoyage} from './ocean.js?v=25';
import {chart,datum} from './voyage.js?v=25';
const {PI,sin,cos}=Math,{smoothstep:E}=T.MathUtils;
const V=(...p)=>new T.Vector3(...p),Y=V(0,1,0);
function group(parent){
  const g=new T.Group();parent.add(g);return g;
}
function batch(parent,shape,items){
  const mesh=new T.InstancedMesh(shape,new T.MeshStandardMaterial({roughness:.53,metalness:.28}),items.length);
  items.forEach(([c,pos,dims,q],i)=>{
    mesh.setMatrixAt(i,new T.Matrix4().compose(pos,q||new T.Quaternion(),dims));
    mesh.setColorAt(i,new T.Color(c));
  });
  parent.add(mesh);return mesh;
}
function line(items,color,a,b,r){
  const v=b.clone().sub(a);
  items.push([color,a.clone().lerp(b,.5),V(r,v.length(),r),new T.Quaternion().setFromUnitVectors(Y,v.normalize())]);
}
// The pier deck stands two metres above the water in the existing model.
// Add inset bronze rungs to the last face so the bow can lie against it.
function berth(scene){
  const frame=group(scene),rail=[],cord=[];
  frame.name='New York · boarding rungs';
  frame.scale.setScalar(.001);frame.rotation.x=datum+7/8000-PI;
  frame.position.copy(chart(-1514.36,7,0));
  for(const z of [.22,.91]){
    line(rail,0x5f625a,V(1.515,.24,z),V(1.515,2.03,z),.027);
    for(const y of [.35,1.15,1.91])line(rail,0xa48056,V(1.51,y,z),V(1.93,y,z),.026);
  }
  for(let i=0;i<7;i++){
    const y=.35+i*.26;
    line(rail,0xad9467,V(1.52,y,.22),V(1.52,y,.91),.025);
  }
  batch(frame,new T.CylinderGeometry(1,1,1,12),rail);
  // Clear the pier coping before reaching the short post at u=9.6.
  const points=[V(1.39,.317,-.858),V(1.46,.58,-1.08),V(1.58,2.06,-1.83),V(1.82,2.085,-1.96)];
  for(let i=0;i<=48;i++){
    const a=PI*2*i/24;
    points.push(V(2.76-.26*cos(a),2.22+.003*i,-2.615-.26*sin(a)));
  }
  for(let i=1;i<points.length;i++)line(cord,0xe99424,points[i-1],points[i],.018);
  const linework=batch(frame,new T.CylinderGeometry(1,1,1,8),cord);
  return {frame,linework};
}
// The shaft slides through the gloved hand as the sample comes up.
// The liquid has its own level surface inside the spun-metal spoon.
function ladle(boat){
  const root=group(boat),arm=group(root),shaft=group(root);
  root.name='Starboard · sea sample';
  root.position.set(.94,1.26,.561);root.rotation.y=-1.39;
  arm.scale.z=-1;
  const hold=receiverArm(arm),grip=new T.Object3D();
  const parts=[];
  line(parts,0x999e98,V(0,-.759,0),V(0,.12,0),.011);
  line(parts,0x3a4848,V(0,.116,0),V(0,.146,0),.014);
  line(parts,0xa38142,V(0,-.745,0),V(0,-.741,.017),.012);
  batch(shaft,new T.CylinderGeometry(1,1,1,16),parts);
  const bowl=new T.Mesh(new T.LatheGeometry([[0,-.051],[.031,-.049],[.062,-.036],[.08,-.018],
    [.085,.001],[.085,.008],[.082,.009],[.076,-.012],[.058,-.032],[0,-.046]]
    .map(v=>new T.Vector2(...v)),48),new T.MeshStandardMaterial({color:0xd2b67f,metalness:.58,roughness:.39,side:T.DoubleSide}));
  bowl.position.set(0,-.738,.092);
  const water=new T.Mesh(new T.CylinderGeometry(.08,.068,.013,48),
    new T.MeshStandardMaterial({color:0x8baf55,roughness:.19,emissive:0x1d280d}));
  water.position.y=-.007;bowl.add(water);shaft.add(bowl);
  const bead=new T.Mesh(new T.SphereGeometry(.005,10,8),water.material);
  shaft.add(bead);
  return (t,lean)=>{
    root.position.z=.561+lean;
    root.visible=t>190&&t<207;
    if(!root.visible)return;
    const reach=E(t,190,196)-E(t,204,207),up=E(t,197.6,200)-E(t,204,206.8);
    const x=.41+.13*reach-.08*up,y=-.38-.176*reach+.383*up,z=.41-.328*reach;
    grip.position.set(x,y,-z);hold(grip);
    shaft.position.set(x,y+.457*up,z);
    water.visible=t>=197;
    const progress=((t-198)*2)%1;
    bead.visible=t>198&&t<200.8;
    bead.position.set(0,-.79-.54*progress*progress,.092);
    bead.scale.y=1.2+progress*2;
  };
}

export function resolution(scene,camera,data){
  const hull=group(scene),solids=raft(hull,data,datum,0,true);
  solids.position.set(0,0,0);solids.quaternion.identity();solids.scale.setScalar(1);
  solids.name='Underway · drums';
  hull.name='Resolution · underway';hull.scale.setScalar(.001);
  const people=voyageCrew(hull),props=voyageKit(scene,camera);
  const pier=berth(scene);
  let sample;
  // Reserve the torso and foot wells, without indexing animated skin.
  const proxy=batch(solids,new T.BoxGeometry(),[
    [-.85,.60],[-.93,-.56],[.9,-.56]].flatMap(([x,z])=>[
      [0,V(x,.89,z),V(.52,1.01,.56)],
      [0,V(x+.22,.415,z+Math.sign(z)*.26),V(.71,.58,.46)]
    ]));
  proxy.visible=false;
  const update=(p,landed=false)=>{
    hull.visible=pier.frame.visible=!!p;
    if(!p){props(null);updateVoyage(null);return;}
    proxy.count=p.guard?2:6;
    hull.position.copy(p.center);hull.quaternion.copy(p.rotation);
    const u=T.MathUtils.clamp(p.t-(p.trial?18:102),0,p.trial?76:189);
    const length=p.trial?76:189;
    const drive=u<6?u*u/12:u>length-6?length-6-(length-u)**2/12:u-3;
    solids.userData.chain(p.still?0:drive*.159);
    people(landed?{...p,aboard:0}:p);
    props(landed?null:p);
    if(!sample&&p.t>190&&p.t<207)sample=ladle(hull);
    sample?.(landed?0:p.t,p.lean);
    pier.linework.visible=p.t>=293;
    updateVoyage(landed?{...p,speed:0,trail:null}:p);
    // Collision geometry is instanced in this metre frame. Do not
    // include skinned figures or camera props in the stationary index.
    if(landed)update.solids=[solids,pier.frame];
  };
  update(null);return update;
}
