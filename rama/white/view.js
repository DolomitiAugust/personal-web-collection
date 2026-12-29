import * as T from '../vendor/three.module.min.js';
import {blockout} from './model.js?v=9';
import {split} from './body.js?v=7';
import {studio} from './studio.js';

const stage=document.querySelector('#stage'),nav=document.querySelector('nav');
const ruler=document.querySelector('#ruler');
const model=await fetch('./map.json?v=9').then(r=>r.json());
const {vessel,base,lid}=blockout(model);
const renderer=new T.WebGLRenderer({alpha:false,antialias:false});
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,185);
scene.add(vessel);
vessel.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;}});
const render=studio(renderer,scene);
const X=new T.Vector3(1,0,0),normal=new T.Vector3(0,Math.sin(split),-Math.cos(split));
const side=new T.Vector3().crossVectors(X,normal);
let mode='section',w,h,portrait,scale,zoom,panX,panY,turn,rotation=new T.Quaternion();
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const {hullLength,hullDiameter,length}=model.projection;
const L=hullLength/2,D=hullDiameter/2,t=length/2,s=model.sea.width/2;
const axis=new T.Vector3();
let queue=false;

function dimensions(){
  ruler.replaceChildren();
  const line=(x1,y1,x2,y2,label,offset,inset=false)=>{
    const len=Math.hypot(x2-x1,y2-y1);
    const gap=label.length*4+7;
    if(len<gap*2+12)return;
    const a=Math.atan2(y2-y1,x2-x1)*180/Math.PI;
    const node=document.createElementNS(ruler.namespaceURI,'g');
    node.setAttribute('transform','translate('+x1+' '+y1+') rotate('+a+')');
    if(inset)node.setAttribute('class','inner');
    const path=document.createElementNS(ruler.namespaceURI,'path');
    path.setAttribute('d','M0 0V'+(offset+4)+'M'+len+' 0V'+(offset+4)+
      'M0 '+offset+'h'+(len/2-gap)+'m'+(gap*2)+' 0H'+len);
    const text=document.createElementNS(ruler.namespaceURI,'text');
    text.setAttribute('x',len/2);text.setAttribute('y',offset+4);text.textContent=label;
    if(Math.abs(a)>100)text.setAttribute('transform','rotate(180 '+len/2+' '+offset+') translate(0 -1)');
    node.append(path,text);ruler.append(node);
  };
  const unit=scale*zoom;
  if(mode==='profile'){
    const x=panX+w/2,y=panY+h/2;
    const project=(a,b)=>portrait?[x+b*unit,y+a*unit]:[x+a*unit,y-b*unit];
    const leader=clamp(unit*1.55,15,29);
    line(...project(-L,D+.25),...project(L,D+.25),hullLength+' km',-leader);
    line(...project(L+.25,D),...project(L+.25,-D),'Ø '+hullDiameter+' km',-leader);
    const r=model.projection.referenceRadius;
    line(...project(-t,r),...project(-t,-r),'Ø '+(2*r)+' km',-leader,true);
    for(const [a,b] of [[-t,-s],[-s,s],[s,t]])
      line(...project(a,-D-.25),...project(b,-D-.25),(b-a)+' km',leader);
  }
}

function draw(){
  queue=false;
  const unit=scale*zoom;
  camera.left=(-w/2-panX)/unit;
  camera.right=(w/2-panX)/unit;
  camera.bottom=(-h/2+panY)/unit;
  camera.top=(h/2+panY)/unit;
  camera.updateProjectionMatrix();
  camera.position.set(0,0,88).applyQuaternion(rotation);
  camera.quaternion.copy(rotation);
  render(camera);
  dimensions();
}
function request(){
  if(!queue){queue=true;requestAnimationFrame(draw);}
}
function fit(){
  const q=rotation.clone().invert();
  let right=0,top=0;
  for(const x of [-L,L])for(let i=0;i<192;i++){
    const a=i*Math.PI/96;
    const p=new T.Vector3(x,D*Math.cos(a),D*Math.sin(a)).applyQuaternion(q);
    right=Math.max(Math.abs(p.x),right);top=Math.max(Math.abs(p.y),top);
  }
  const margin=mode==='profile'?40:0;
  scale=Math.min((w*.86-margin*2)/(2*right),(h*.9-Math.min(102,.21*h)-margin*2)/(2*top));
}
function select(name){
  mode=name;
  base.visible=mode!=='reverse';
  lid.visible=mode==='hull'||mode==='reverse';
  vessel.rotation.x=mode==='reverse'?Math.PI:0;
  renderer.shadowMap.needsUpdate=true;
  for(const button of nav.children)button.setAttribute('aria-pressed',button.dataset.view===mode);
  panX=panY=0;zoom=1;
  const profile=mode==='profile',az=mode==='hull'?.77:1.22,alt=mode==='hull'?.31:.99;
  if(profile){
    camera.up.copy(side).negate();
    camera.position.copy(normal);
  }else{
    camera.up.copy(normal);
    camera.position.copy(side).multiplyScalar(Math.cos(az)*Math.cos(alt))
      .addScaledVector(X,-Math.sin(az)*Math.cos(alt)).addScaledVector(normal,Math.sin(alt));
  }
  camera.lookAt(0,0,0);
  rotation.copy(camera.quaternion);
  axis.copy(X).applyQuaternion(rotation.clone().invert());
  turn=profile?(portrait?-Math.PI/2:0):(portrait?-1.38:.245);
  camera.rotateZ(Math.atan2(axis.y,axis.x)-turn);
  rotation.copy(camera.quaternion);
  fit();
  request();
}
function resize(){
  if(stage.clientWidth===w&&stage.clientHeight===h)return;
  w=stage.clientWidth;h=stage.clientHeight;portrait=w<h*.93;
  renderer.setDrawingBufferSize(w,h,Math.min(devicePixelRatio,2,Math.sqrt(2800000/w/h)));
  select(mode);
}
function move(dx,dy){
  if(mode==='profile')return magnify(1,0,0,dx,dy);
  const gain=2.65/Math.min(w,h)/Math.max(1,zoom*.55);
  rotation.multiply(new T.Quaternion().setFromAxisAngle(axis.set(0,1,0),-dx*gain));
  rotation.multiply(new T.Quaternion().setFromAxisAngle(X,-dy*gain)).normalize();
  request();
}
function magnify(change,x=w/2,y=h/2,dx=0,dy=0){
  const z=clamp(zoom*change,.65,60),ratio=z/zoom;
  const extent=Math.max(0,scale*z*28);
  panX=clamp(panX*ratio+(1-ratio)*(x-w/2)+dx,-extent,extent);
  panY=clamp(panY*ratio+(1-ratio)*(y-h/2)+dy,-extent,extent);
  zoom=z;request();
}
const points=new Map();
function gesture(){
  const [[x,y],[u,v]=[x,y]]=[...points.values()];
  return {x:(x+u)/2,y:(y+v)/2,d:Math.hypot(x-u,y-v)};
}
stage.addEventListener('pointerdown',e=>{
  stage.focus({preventScroll:true});
  stage.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY]);
});
stage.addEventListener('pointermove',e=>{
  if(!points.has(e.pointerId))return;
  const a=gesture();
  points.set(e.pointerId,[e.clientX,e.clientY]);
  const b=gesture(),dx=b.x-a.x,dy=b.y-a.y;
  if(a.d&&b.d)magnify(b.d/a.d,a.x,a.y,dx,dy);
  else if(e.shiftKey||e.buttons===2)magnify(1,0,0,dx,dy);
  else move(dx,dy);
});
stage.addEventListener('lostpointercapture',e=>points.delete(e.pointerId));
stage.addEventListener('contextmenu',e=>e.preventDefault());
stage.addEventListener('wheel',e=>{
  e.preventDefault();
  magnify(Math.exp(-clamp(e.deltaY,-200,200)*.0019),e.clientX,e.clientY);
},{passive:false});
stage.addEventListener('dblclick',()=>select(mode));
stage.addEventListener('keydown',e=>{
  if(e.key==='Home'||e.key==='0')select(mode);
  else if(e.key==='+'||e.key==='=')magnify(1.25);
  else if(e.key==='-')magnify(.8);
  else if(e.key.startsWith('Arrow'))move(26*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),26*((e.key==='ArrowDown')-(e.key==='ArrowUp')));
  else return;
  e.preventDefault();
});
for(const button of nav.children)button.onclick=()=>select(button.dataset.view);
stage.append(renderer.domElement);
resize();
new ResizeObserver(resize).observe(stage);
nav.hidden=false;
document.querySelector('[role=status]').hidden=true;
