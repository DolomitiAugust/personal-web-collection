import * as T from './vendor/three.module.min.js';
import {surveyor} from './crew.js?v=9';
import {ridingSuit} from './trail.js?v=17';
const {sin}=Math,{smoothstep:ease}=T.MathUtils;

// The last team remains at 20 m intervals, still against the light.
// Reuse one posed suit. Beyond the lip each climber pushes off in turn.
export function column(scene){
  const group=new T.Group(),basis=new T.Matrix4();
  group.name='Alpha · dawn roll call';
  const people=[];
  let geometry;
  for(let i=0;i<5;i++){
    const frame=surveyor(group,0,0,Math.PI);
    const source=frame.children[0];
    geometry??=ridingSuit(source.geometry);
    const mesh=new T.Mesh(geometry,source.material);
    mesh.material.emissive.setRGB(.014,.022,.033);
    frame.remove(source);frame.add(mesh);
    people.push({frame,mesh});
  }
  group.visible=false;
  scene.add(group);
  return p=>{
    group.visible=!!p&&p.time<166;
    if(!group.visible)return;
    for(const [i,{frame,mesh}] of people.entries()){
      const d=20*(i+1),q=p.along(d);
      frame.visible=p.time<120||p.remaining>d+2;
      if(!frame.visible)continue;
      const rise=q.brace??(q.kind==='ladder'?1:0);
      frame.quaternion.setFromRotationMatrix(basis.makeBasis(q.forward,q.up,q.right));
      frame.position.copy(q.eye).addScaledVector(q.up,-.00169);
      const motion=p.still?0:sin(2*p.time+i*2.03);
      const check=p.still?0:ease(p.time,55+i,56+i)-ease(p.time,57+i,58+i);
      frame.position.addScaledVector(q.right,(motion*.000019+.00008*check));
      frame.rotateY(-.47*check);
      frame.rotateX(motion*.019);
      // A floating crew member tips into the coast, then folds the
      // knees under the pack to clear the balcony. Continue around its
      // lip until the deck itself hides the suit.
      const drift=p.time>=120?ease(q.remaining,10,19)*(1-ease(q.remaining,60,64)):0;
      frame.rotateZ(-drift*(.6+.062*motion));
      frame.position.addScaledVector(q.forward,-.00059*drift);
      mesh.morphTargetInfluences[0]=rise+.32*drift;
      mesh.morphTargetInfluences[1]=.47*drift;
    }
  };
}

export function dawnLabel(p,tr){
  const t=p.time;
  if(t<12)return [tr('黎明','Dawn'),tr('第 1250 根横档','Rung 1,250')];
  if(t<24)return [tr('第一眼','A first glimpse'),''];
  if(t<35)return [tr('慢慢呼吸','Breathe slowly'),''];
  if(t<56)return [tr('固定索','Safety line'),t<52?'':tr('搭钩已扣牢','Hook secured')];
  if(t<61)return [tr('点名','Roll call'),tr('间隔 20 米','20 m apart')];
  if(t<82)return [tr('蓝色的早晨','Blue morning'),tr('内径 16 公里','16 km across')];
  if(t<88)return [tr('六条太阳','Six suns'),tr('直谷长约 10 公里','Light valleys ≈ 10 km')];
  if(t<93)return [tr('挂在空中的海','A suspended sea'),tr('纽约岛','New York')];
  if(t<103)return [tr('靴尖之下','Beneath the boots'),tr('五层环台','Five terraces')];
  if(t<120)return [tr('回到直梯','Back to the ladder'),tr('距中轴 ','To axis ')+Math.round(1000*Math.hypot(p.eye.y,p.eye.z))+' m'];
  if(t<169){
    const name=t<145?tr('最后一段直梯','The final rungs'):t<149?tr('松手','Let go'):tr('向平台漂去','Drifting to the platform');
    return [name,tr('距中轴 ','To axis ')+Math.round(1000*Math.hypot(p.eye.y,p.eye.z))+' m　·　'+p.gravity.toFixed(3)+' g'];
  }
  if(t<178)return [tr('再回头看一眼','One more look'),tr('阿尔法平台','Alpha platform')];
  return [t<196?tr('雾从海上升起','Mist rising'):tr('罗摩的信风','Trade winds'),
    tr('柱面海','Cylindrical Sea')+(p.optic>1.3?'　·　'+p.optic.toFixed(1).replace(/\.0$/,'')+'×':'')];
}

// Cover only the scene, leaving the transport and text fully legible.
// A paused frame must always be inspectable, including during blinks.
export function lids(layer,t,moving){
  if(!moving||t>29){
    layer.style.opacity=0;layer.style.background='';return;
  }
  const blink=(a,b,c,d)=>ease(t,a,b)-ease(t,c,d);
  const shut=blink(.4,1.45,3,11)+.9*blink(18.4,19,22,26.5);
  const veil=.55*blink(0,.38,.4,1.4)+.34*blink(3,6,8,12)+.24*blink(13,16,18,19);
  const aperture=86*(1-shut);
  const height=68-61*shut;
  layer.style.background='linear-gradient(rgba(215,239,255,'+veil+'),rgba(215,239,255,'+veil+')),'+
    'radial-gradient(ellipse 93% '+height+'% at center,transparent '+aperture+'%,#060a11 '+(aperture+19)+'%)';
  layer.style.opacity=Math.min(1,shut*2+veil*3);
}
