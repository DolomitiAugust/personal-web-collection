import * as T from './vendor/three.module.min.js';
import {receiverArm} from './survey-kit.js?v=17';
const V=(...a)=>new T.Vector3(...a);
const {sin,cos,PI}=Math;
// The committee's estimate, distinct from the wind felt in camp.
// Draw on the instrument itself. Its glass moves with the hand.
function message(en){
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=448;
  const c=canvas.getContext('2d');
  c.fillStyle='#111c20';c.fillRect(0,0,768,448);
  c.fillStyle='#ffcd7b';c.fillRect(28,24,9,48);
  c.font='bold 36px sans-serif';
  c.fillText(en?'RAMA COMMITTEE    /    PRIORITY':'罗摩委员会     /     急电',60,62);
  c.fillRect(28,93,712,2);
  c.fillStyle='#f0e9ce';c.font='bold 55px sans-serif';
  c.fillText(en?'STORM WARNING':'飓风预警',32,170);
  c.font='bold 97px monospace';
  c.fillText('200',30,279);
  c.font='42px monospace';
  c.fillText('km/h',233,279);
  for(let i=0;i<18;i++){
    c.fillStyle=i<14?'#e3a756':'#ff714c';
    c.fillRect(410+18*i,274-4*i,12,8+4*i);
  }
  c.fillStyle='#e7cb9f';c.font='bold 38px sans-serif';
  c.fillText(en?'Rapid onset possible':'可能突然爆发，请尽快撤离',32,373);
  c.fillRect(28,408,712,2);
  for(let i=0;i<448;i+=4){c.fillStyle='#10100020';c.fillRect(0,i,768,1);}
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;
  return tex;
}
function handset(scene){
  // Metres. +X away from the observer, +Z to their right.
  const base=new T.Group(),grip=new T.Group();
  base.name='Priority dispatch';base.scale.setScalar(.001);base.add(grip);
  scene.add(base);
  const arm=receiverArm(base);
  const body=new T.MeshStandardMaterial({color:0x4c5552,roughness:.57,metalness:.48});
  const black=new T.MeshStandardMaterial({color:0x222728,roughness:.82});
  const satin=new T.MeshStandardMaterial({color:0xc3bba5,metalness:.52,roughness:.33});
  const amber=new T.MeshBasicMaterial({color:0xff8c40});
  function part(shape,finish,x,y,z){
    const o=new T.Mesh(shape,finish);o.position.set(x,y,z);grip.add(o);
    return o;
  }
  const handle=(r,h,y,m)=>part(new T.CylinderGeometry(r,r,h,20),m,0,y,0);
  handle(.016,.168,-.012,black);handle(.019,.018,-.092,satin);
  handle(.022,.013,.061,body);
  const box=(m,w,h,z,x,y,d=0)=>part(new T.BoxGeometry(w,h,z),m,x,y,d);
  box(body,.038,.15,.20,0,.143);
  box(satin,.004,.127,.188,-.020,.147);
  box(black,.006,.122,.184,-.024,.147);
  for(const s of [-1,1]){
    box(black,.044,.152,.008,0,.143,s*.099);
    for(const sign of [-1,1]){
      const pin=part(new T.CylinderGeometry(.0031,.0031,.003,10),satin,-.021,.143+sign*.069,s*.083);
      pin.rotation.z=PI/2;
    }
  }
  const maps=[];
  const glow=new T.MeshBasicMaterial();
  const screen=part(new T.PlaneGeometry(.174,.1015),glow,-.0273,.147,0);
  screen.rotation.y=-PI/2;
  box(amber,.002,.003,.017,-.021,.077,-.052);
  for(let i=0;i<6;i++)box(black,.002,.003,.007,-.021,.077,.009+i*.009);
  part(new T.CylinderGeometry(.0065,.0065,.016,14),black,0,.221,.069);
  part(new T.CylinderGeometry(.0018,.0028,.062,12),satin,0,.254,.069);
  part(new T.CylinderGeometry(.009,.009,.01,16),black,0,.221,-.068);
  return p=>{
    base.visible=!!p?.raise;
    if(!base.visible)return;
    const en=ArchiveLang.current==='en'?1:0;
    glow.map=maps[en]??=message(en);
    base.position.copy(p.eye);
    const k=p.raise;
    grip.rotation.set(.044+.025*sin(p.time*2),.07-.04*cos(p.time*1.7),-.40-.55*(1-k));
    const mid=V(.365-.14*(1-k),-.163-.54*(1-k)+.004*cos(p.time*3),-.014-.20*(1-k));
    grip.position.copy(mid).sub(V(0,.147,0).applyQuaternion(grip.quaternion));
    arm(grip);
  };
}
// Two far survey parties. Physical locations on the cylinder with a
// diffraction halo just large enough to resolve on small screens.
function outposts(scene){
  const sheet=new T.PlaneGeometry(1,1);
  const glow=new T.ShaderMaterial({
    depthWrite:false,transparent:true,blending:T.AdditiveBlending,
    uniforms:{power:{value:1}},
    vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec2 v;
      void main(){
        v=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      #include <common>
      #include <logdepthbuf_pars_fragment>
      varying vec2 v;
      uniform float power;
      void main(){
        #include <logdepthbuf_fragment>
        float r=dot(v,v);
        float halo=12.*exp(-r*86.)+.8*exp(-r*6.)+.6*exp(-abs(v.y)*94.-abs(v.x)*4.);
        gl_FragColor=vec4(vec3(.86,.92,1.)*halo*power,1.);
      }`
  });
  const lamps=[-.077,.09].map(a=>{
    const o=new T.Mesh(sheet,glow);
    o.name='Across the northern plain';
    o.position.set(-16.02,-7.998*cos(a),7.998*sin(a));
    o.scale.setScalar(.074);scene.add(o);
    return o;
  });
  return (p,camera)=>{
    const active=!!p&&p.time<41;
    for(const o of lamps){
      o.visible=active;
      if(active)o.quaternion.copy(camera.quaternion);
    }
    if(active)glow.uniforms.power.value=(1-T.MathUtils.smoothstep(p.time,37,41))*(.83+.17*sin(p.time*4));
  };
}
export function dispatch(scene,camera){
  const lights=outposts(scene);
  let radio;
  return p=>{
    if(p?.raise)radio??=handset(scene);
    radio?.(p);
    lights(p,camera);
  };
}
