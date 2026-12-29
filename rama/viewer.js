import * as T from './vendor/three.module.min.js';
import {build} from './model.js?v=9';
import {interior} from './interior.js?v=9';
import {detail} from './closeup.js?v=9';
import {roaming} from './roam.js?v=9';
import {heavens} from './surfaces.js?v=8';

const stage=document.querySelector('#stage'), nav=document.querySelector('nav');
const model=await fetch('map.json?v=9').then(r=>r.json());
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,logarithmicDepthBuffer:true,powerPreference:'high-performance'});
const canvas=renderer.domElement;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.13;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
renderer.shadowMap.autoUpdate=false;
const scene=new T.Scene();
const camera=new T.PerspectiveCamera(31,1,.015,300);
const {vessel,open}=build(model);
const islandTilt=model.island.x/model.projection.referenceRadius-Math.PI;
scene.add(vessel);
detail(vessel);
const cabin=interior(renderer,vessel,model);
const vector=(...values)=>new T.Vector3(...values);
const yUp=vector(0,1,0), origin=vector(0,0,0);
const light=(hex,intensity,x,y,z)=>{
  const sun=new T.DirectionalLight(hex,intensity);
  sun.position.set(x,y,z);scene.add(sun);return sun;
};
const sun=light(0xffe5c1,3.45,-32,42,13);
const rim=light(0x9acfff,2.35,8,3,-50);
const bounce=light(0xc0dbff,.48,1,-12,19);
const ambient=new T.HemisphereLight(0xdcf3ff,0x788a9d,.48);
scene.add(ambient);
scene.add(sun.target);
sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.normalBias=.0018;
sun.shadow.bias=-.00007;
sun.shadow.camera.near=2;
sun.shadow.camera.far=100;
const cores=[];
for(const x of [-17,0,17]){
  const l=new T.PointLight(0xc0e7ff,120,25,2);
  l.position.set(x,0,0);scene.add(l);cores.push(l);
}
const walls=new T.FogExp2(0x527786,.017);
const sky=heavens();
document.querySelector('#sky').append(sky);

const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const X=vector(1,0,0), Y=vector(0,1,0);
let mode=location.hash==='#roam'?'roam':'section',previous='section';
let portrait,width=1,height=1;
const explorer=roaming({model,vessel,scene,stage,camera,invalidate,exit:()=>choose(previous)});
let distance=1, baseFov, zoom=1, angle0=0, angle1=0;
const center=vector(0,0,0), rotation=new T.Quaternion();
let queued=false,ready=false,waveFrame;
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
reduceMotion.addEventListener('change',invalidate);
document.addEventListener('visibilitychange',invalidate);
let shiftX=0, shiftY=0, panX=0, panY=0;
// Use the position around the cylinder as well as the axial coordinate.
// Rome and Paris share a latitude but are over ten km apart. Tilt the
// local key light into the city's frame, even on the far side of Rama.
const districts=model.cities.map(c=>{
  const a=c.x/model.projection.referenceRadius, x=c.z-20;
  const r=model.projection.referenceRadius+(x<0?0:model.sea.northCliff-model.sea.southCliff);
  return {id:c.id,x,a,r,span:c.id==='paris'?.84:1.41};
});
let district='';
function groundLight(){
  const {x,y,z}=camera.position;
  const aCam=Math.atan2(z,y);
  const city=districts.find(d=>Math.abs(d.x-x)<2.3&&Math.cos(aCam-d.a)>.955&&Math.hypot(y,z)>4.5);
  // Concentrate the shadow map on the ring the visitor is walking in.
  const offset=Math.atan2(Math.sin(aCam-islandTilt-Math.PI),Math.cos(aCam-islandTilt-Math.PI));
  const ring=Math.max(-1,Math.min(1,Math.round(offset*model.projection.referenceRadius/2.5)));
  const onIsland=Math.abs(x)<1.7&&Math.abs(offset)<.63&&Math.hypot(y,z)>7.3;
  const key=onIsland?'ring'+ring:city?.id||(x< -16?'north':x>14?'horns':x<3?'quay':'south');
  if(key===district)return;
  district=key;
  const [at,a,span]=onIsland?[0,Math.PI+islandTilt+ring*2.5/8,1.9]:city?[city.x,city.a,city.span]:{
    north:[-22,0,8.6],horns:[22,0,8.6],
    quay:[0,Math.PI+islandTilt,5.9],south:[0,0,23]
  }[key];
  const pole=key==='north'||key==='horns';
  const distance=city?city.r-.08:pole?0:7.8;
  rim.intensity=pole?2.28:1.27;
  rim.position.set(key==='horns'?0:-16,3,20);
  // Exclude remote structures on the opposite wall from local shadows.
  sun.shadow.camera.near=city||onIsland?25:key==='north'?23:pole?10:2;
  sun.shadow.camera.far=pole?44:100;
  sun.target.position.set(at,distance*Math.cos(a),distance*Math.sin(a));
  sun.position.set(key==='horns'?-7:21,14,-14);
  if(city||onIsland){
    sun.position.applyAxisAngle(X,a-Math.PI);
    rim.position.applyAxisAngle(X,a-Math.PI);
  }
  sun.position.add(sun.target.position);
  Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span});
  sun.shadow.normalBias=.00016;
  sun.shadow.bias=-.000008;
  sun.shadow.camera.updateProjectionMatrix();
  renderer.shadowMap.needsUpdate=true;
}
function draw(time){
  queued=false;
  camera.fov=2*Math.atan(Math.tan(baseFov*Math.PI/360)/zoom)*180/Math.PI;
  // Keep each town readable as a single plan, including on narrow screens.
  if(mode==='roam'&&explorer.airborneView)
    camera.fov=Math.max(61,Math.min(116,360/Math.PI*Math.atan(.67/camera.aspect)));
  // Keep all six satellite tips in frame on narrow phones.
  if(mode==='roam'&&portrait&&explorer.panorama)
    camera.fov=Math.max(baseFov,Math.min(108,360/Math.PI*Math.atan(.52/camera.aspect)));
  camera.setViewOffset(width,height,-shiftX*zoom-panX,-shiftY*zoom-panY,width,height);
  camera.quaternion.copy(rotation);
  if(mode==='roam'){
    explorer.frame(time);
    groundLight();
  }else if(mode==='island'){
    const az=angle0, alt=angle1, {cos,sin}=Math;
    const radial=vector(-cos(az)*cos(alt),sin(alt),sin(az)*cos(alt));
    radial.applyAxisAngle(X,islandTilt);
    camera.position.copy(center).addScaledVector(radial,distance);
    const r=Math.hypot(camera.position.y,camera.position.z);
    if(r>7.12){camera.position.y*=7.12/r;camera.position.z*=7.12/r;}
    camera.up.set(0,Math.cos(islandTilt),Math.sin(islandTilt));
    camera.lookAt(center);
    if(portrait)camera.rotateZ(-1.37);
  } else if(mode==='axis'){
    camera.position.copy(center);
  } else {
    camera.position.set(0,0,distance).applyQuaternion(rotation);
  }
  clearTimeout(waveFrame);
  if(mode==='roam'){
    const waves=!reduceMotion.matches&&Math.abs(camera.position.x)<model.sea.width/2+.5;
    cabin.waterTime(waves?time*.001:0);
    if(waves&&!document.hidden&&!queued)waveFrame=setTimeout(invalidate,50);
  }
  cabin.render(scene,camera);
  if(!ready&&!renderer.getContext().isContextLost()){
    ready=true;
    stage.classList.add('ready');nav.hidden=false;
    document.querySelector('#poster').hidden=true;
    document.querySelector('#status').hidden=true;
  }
}
function invalidate(){
  if(!queued){queued=true;requestAnimationFrame(draw);}
}
// Fit both end rims, allowing for the perspective gained at the near end.
function fit(direction,tilt){
  camera.position.copy(direction);
  camera.up.copy(yUp);
  camera.lookAt(origin);
  const axis=X.clone().applyQuaternion(camera.quaternion.clone().invert());
  camera.rotateZ(Math.atan2(axis.y,axis.x)-tilt);
  rotation.copy(camera.quaternion);
  const inverse=rotation.clone().invert();
  let maxDist=0;
  const corners=[];
  const vertical=Math.tan(baseFov*Math.PI/360);
  const horizontal=vertical*camera.aspect;
  const safeX=portrait?.88:.9, safeY=portrait?.75:(height<560?.71:.78);
  for(const x of [-25,25])for(let k=0;k<128;k++){
    const a=k*Math.PI/64;
    const p=vector(x,10*Math.cos(a),10*Math.sin(a)).applyQuaternion(inverse);
    corners.push(p);
    maxDist=Math.max(maxDist,p.z+Math.abs(p.y)/(vertical*safeY),p.z+Math.abs(p.x)/(horizontal*safeX));
  }
  // Centre the projected silhouette, including the larger near end.
  distance=maxDist;
  const f=height/(2*vertical);
  const px=corners.map(p=>f*p.x/(distance-p.z));
  const py=corners.map(p=>f*p.y/(distance-p.z));
  shiftX=-(Math.max(...px)+Math.min(...px))*.5;
  shiftY=(Math.max(...py)+Math.min(...py))*.5;
}
function choose(next,resizing=false){
  const walking=next==='roam', switching=mode!==next;
  if(walking&&switching)previous=mode;
  if(!resizing){
    const url=new URL(location.href);
    if(walking)url.hash='roam';
    else if(url.hash==='#roam')url.hash='';
    try{history.replaceState(history.state,'',url);}catch{/* Local file viewer. */}
  }
  if(switching){pointers.clear();stage.classList.remove('drag');}
  zoom=1;mode=next;
  panX=panY=shiftX=shiftY=0;
  const inside=walking||mode==='axis'||mode==='island';
  open(mode==='section');
  cabin.enable(walking);
  const cap=walking?(matchMedia('(pointer: coarse)').matches?900000:1450000):3400000;
  const ratio=Math.min(window.devicePixelRatio||1,2,Math.sqrt(cap/(width*height)));
  if(resizing||ratio!==renderer.getPixelRatio())renderer.setDrawingBufferSize(width,height,ratio);
  if(!resizing||explorer.active!==walking)explorer.enable(walking);
  for(const option of nav.querySelectorAll('button'))option.setAttribute('aria-pressed',String(option.dataset.view===mode));
  scene.fog=inside&&!walking?walls:null;
  sky.hidden=inside;
  camera.near=walking?.00015:inside?.014:.36;
  bounce.intensity=inside?0:.7;
  ambient.color.set(0xdcf3ff);ambient.groundColor.set(0x788a9d);
  rim.color.set(0x9acfff);rim.position.set(8,3,-50);
  ambient.intensity=inside?.55:.44;
  sun.intensity=inside?2.12:3.0;
  sun.color.set(inside?0xffe6c6:0xffebd2);
  rim.intensity=inside?1.08:2.55;
  cores.forEach((l,i)=>l.intensity=inside?(i===1?126:180):88);
  const span=mode==='island'?6.2:23;
  Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span});
  district='';
  sun.position.set(-32,42,13);
  sun.shadow.camera.near=2;sun.shadow.camera.far=100;
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias=.0018;sun.shadow.bias=-.00007;
  sun.target.position.set(0,mode==='island'?-7:0,0);
  renderer.shadowMap.needsUpdate=true;
  if(walking){
    baseFov=portrait?76:52;
    sun.color.set(0xffdfb0);sun.intensity=4.05;
    rim.color.set(0xbad3e1);rim.intensity=1.27;
    rim.position.set(-16,3,20);
    ambient.color.set(0xafc8d2);ambient.groundColor.set(0x828991);
    ambient.intensity=.54;
    cores.forEach((l,i)=>l.intensity=i===1?24:65);
  }else if(mode==='axis'){
    center.set(-15,0,0);
    camera.position.copy(center);camera.up.copy(yUp);
    camera.lookAt(17,-.5,0);
    rotation.copy(camera.quaternion);
    baseFov=portrait?109:88;
  }else if(mode==='island'){
    const R=model.projection.referenceRadius+model.sea.northCliff-.38;
    center.set(model.island.z-20,-R,0).applyAxisAngle(X,islandTilt);
    angle0=portrait?.25:.095;angle1=.49;
    distance=portrait?8:6.6;
    baseFov=portrait?86:Math.max(61,2*Math.atan(6.6/(distance*camera.aspect))*180/Math.PI);
  }else{
    baseFov=31;
    fit(mode==='section'?vector(-.735,1,.59):vector(-.92,.31,1),
      portrait?1.39:mode==='section'?.228:.31);
  }
  invalidate();
}
function resize(){
  const w=stage.clientWidth,h=stage.clientHeight;
  if(!w||!h||w===width&&h===height)return;
  width=w;height=h;portrait=width<height*.94;
  camera.aspect=w/h;
  choose(mode,true);
}
function rotate(dx,dy){
  const gain=3/Math.min(width,height)/Math.max(1,zoom*.7);
  if(mode==='island'){
    const roll=portrait?-1.37:0;
    angle0-=(dx*Math.cos(roll)+dy*Math.sin(roll))*gain;
    angle1=clamp(angle1+(dy*Math.cos(roll)-dx*Math.sin(roll))*gain,.19,1.45);
  }else{
    const sign=mode==='axis'?1:-1;
    rotation.multiply(new T.Quaternion().setFromAxisAngle(Y,sign*dx*gain));
    rotation.multiply(new T.Quaternion().setFromAxisAngle(X,sign*dy*gain));
    rotation.normalize();
  }
  invalidate();
}
// Track the point under the mouse or pinch centre while zooming.
function magnify(factor,x=width/2,y=height/2,dx=0,dy=0){
  const next=clamp(zoom*factor,.7,mode==='axis'?6:16);
  const ratio=next/zoom, limit=Math.max(0,next-1)/2;
  panX=clamp(panX*ratio+(1-ratio)*(x-width/2)+dx,-width*limit,width*limit);
  panY=clamp(panY*ratio+(1-ratio)*(y-height/2)+dy,-height*limit,height*limit);
  zoom=next;
  invalidate();
}
const pointers=new Map();
function gesture(){
  const [[x,y],[u,v]=[x,y]]=[...pointers.values()];
  return {x:(x+u)/2,y:(y+v)/2,d:Math.hypot(x-u,y-v)};
}
stage.addEventListener('pointerdown',e=>{
  if(mode==='roam'||e.button!==0&&e.button!==2)return;
  stage.focus({preventScroll:true});
  stage.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);
  stage.classList.add('drag');
});
stage.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId))return;
  const prev=gesture();pointers.set(e.pointerId,[e.clientX,e.clientY]);const now=gesture();
  if(now.d&&prev.d)magnify(now.d/prev.d,prev.x,prev.y,now.x-prev.x,now.y-prev.y);
  else if(e.shiftKey||e.buttons===2)magnify(1,prev.x,prev.y,now.x-prev.x,now.y-prev.y);
  else rotate(now.x-prev.x,now.y-prev.y);
});
stage.addEventListener('lostpointercapture',e=>{
  pointers.delete(e.pointerId);
  if(!pointers.size)stage.classList.remove('drag');
});
stage.addEventListener('contextmenu',e=>e.preventDefault());
stage.addEventListener('wheel',e=>{
  if(mode==='roam')return;
  e.preventDefault();magnify(Math.exp(-clamp(e.deltaY,-200,200)*.0019),e.clientX,e.clientY);
},{passive:false});
stage.addEventListener('dblclick',()=>{if(mode!=='roam')choose(mode);});
stage.addEventListener('keydown',e=>{
  if(mode==='roam')return;
  const key=e.key;
  if(key==='0'||key==='Home')choose(mode);
  else if(key==='+'||key==='=')magnify(1.25);
  else if(key==='-')magnify(.8);
  else if(key.startsWith('Arrow'))rotate((key==='ArrowRight')*26-(key==='ArrowLeft')*26,(key==='ArrowDown')*26-(key==='ArrowUp')*26);
  else return;
  e.preventDefault();
});
for (const button of nav.querySelectorAll('button'))button.onclick=()=>choose(button.dataset.view);
canvas.addEventListener('webglcontextlost',()=>{
  explorer.stop();
  document.querySelector('#poster').hidden=false;
  canvas.hidden=nav.hidden=true;
  document.querySelector('#status').hidden=false;
});
canvas.addEventListener('webglcontextrestored',()=>{
  renderer.shadowMap.needsUpdate=true;
  invalidate();
  canvas.hidden=nav.hidden=false;
  document.querySelector('#poster').hidden=document.querySelector('#status').hidden=true;
});
window.addEventListener('hashchange',()=>choose(location.hash==='#roam'?'roam':previous));
resize();
stage.append(canvas);
new ResizeObserver(resize).observe(stage);
