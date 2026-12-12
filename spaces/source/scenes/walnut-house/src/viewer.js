import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';

function asset(file){return window.HOUSE_FILES?.[file]||('./'+file)}
const $ = id => document.getElementById(id);
const t = (zh,en) => window.ArchiveLang?.t(zh,en) ?? zh;
const stage=$('stage'), canvas=$('model'), plate=$('plate'), sheet=$('sheet');
const images=[
 ['cover.webp','全屋鸟瞰','Overview',0],
 ['plan.webp','正俯视','Plan',1],
 ['living.webp','左客厅 · 日光','Lounge · Day',2],
 ['evening.webp','左客厅 · 晚灯','Lounge · Evening',2],
 ['dining.webp','餐厅','Dining',3],
 ['tea.webp','茶角','Tea nook',7],
 ['bedroom.webp','3 号卧室','Bedroom 3',8],
 ['kitchen.webp','厨房','Kitchen',6],
 ['bathroom.webp','卫浴','Bathroom',9],
 ['east.webp','右客厅','Right lounge',4],
 ['bay.webp','折窗卧室','Bay bedroom',5],
 ['sw.webp','1 号卧室','Bedroom 1',10],
 ['nw.webp','2 号卧室','Bedroom 2',11],
 ['ne.webp','4 号卧室','Bedroom 4',12],
 ['detail.webp','茶几细部','Coffee table',13],
 ['pantry.webp','冰箱与储物','Pantry',14],
 ['laundry.webp','洗衣区','Laundry',15],
 ['records.webp','唱片柜','Record player',16],
 ['chair.webp','实木休闲椅','Armchair',17],
 ['reading.webp','折窗阅读角','Reading nook',18]
];
// Coordinates are in metres, with the top of the DWG facing -Z.
const views=[
 ['全屋鸟瞰','Overview',[11.03,.5,6.7],[.21,1.44,1],23.6,15.6],
 ['正俯视','Plan',[11.03,.25,6.94],[0,1,.00001],23.5,14.9],
 ['左客厅','Left lounge',[7.1,.58,7.52],[.32,1.6,1],6.6,6.1],
 ['餐厅','Dining',[10.85,.55,7.81],[-.55,1.85,1],4.8,4.7],
 ['右客厅','Right lounge',[15.16,.5,10.05],[-.45,1.8,1],7.1,7.4],
 ['折窗卧室','Bay bedroom',[19.9,.55,10.8],[-.38,1.8,1],6.3,6.4],
 ['厨房','Kitchen',[10.94,.63,11.62],[.42,1.65,-1],4.9,4.6],
 ['茶角','Tea nook',[15.17,.52,12.27],[.23,1.95,1],4.9,3.9],
 ['3 号卧室','Bedroom 3',[7.04,.55,2.03],[-.45,2,1],5.85,4.95],
 ['卫浴','Bathroom',[20.55,.61,7.04],[-.08,2.4,1],3.6,2.8],
 ['1 号卧室','Bedroom 1',[3.4,.56,6.85],[.26,1.9,1],4.6,5.3],
 ['2 号卧室','Bedroom 2',[2.35,.55,1.98],[-.17,2.1,-1],5.9,5],
 ['4 号卧室','Bedroom 4',[19.84,.61,2.24],[-.21,1.75,1],5.66,5.24],
 ['茶几细部','Coffee table',[6.6,.38,7],[1,.8,-.46],1.68,1.28],
 ['冰箱与储物','Pantry',[11.82,.82,10.65],[-1,1.5,.6],3.7,3.65],
 ['洗衣区','Laundry',[8.76,.7,11.03],[-.64,1.65,-1],3.85,3.45],
 ['唱片柜','Record player',[12.72,.42,9.89],[1,1.3,.32],3.4,2.9],
 ['实木休闲椅','Armchair',[6.46,.4,8.49],[1,1,-1],2.65,2.2],
 ['折窗阅读角','Reading nook',[20.05,.48,12.42],[-.2,1.4,-1],3.42,2.8]
];
// Interior cameras use the same pixel coordinates and focal lengths as the rendered plates.
const rooms = [
 [2,[454,269,1.38],[311,374,1.11],22],
 [3,[685,363,1.37],[537,421,1.08],26],
 [4,[681,425,1.42],[850,513,.99],23.5],
 [5,[928,597,1.45],[1031,515,.96],25],
 [6,[573,511,1.32],[529,600,.77],20],
 [7,[700,586,1.28],[790,636,.74],25],
 [8,[413,158,1.39],[318,113,.99],23.5],
 [9,[996,407,1.29],[1017,340,1.15],15.5],
 [10,[125,307,1.4],[226,382,.93],22.5],
 [11,[203,62,1.4],[109,163,.96],23],
 [12,[944,168,1.44],[1038,112,.98],22],
 [13,[408,335,.87],[341,364,.58],43],
 [14,[525,579,1.39],[603,550,1.09],20],
 [15,[365,487,1.28],[460,565,.92],22.6],
 [16,[709,550,.84],[642,505,.61],29],
 [17,[420,366,1.13],[339,438,.69],37],
 [18,[977,538,1.23],[995,638,.96],24]
];
const px=([x,z,h])=>new THREE.Vector3((x-24)/48.775,h,(z-23.5)/48.775);
let inside=false,seat=0;
let imageIndex=2,viewIndex=0,interactive=false,loading=false,low=true,opened=false,evening=false,viewer,loadError=false;
$('download').href=asset('model.glb');
if(window.HOUSE_FILES || location.protocol==='file:') $('archive').hidden=true;
function windowText(){
 $('slideText').textContent=opened?t('合上窗','Close windows'):t('推开窗','Open windows');
 $('slide').setAttribute('aria-pressed',String(opened));
}
function labelMode(){
 windowText();
 $('modeText').textContent=interactive?t('返回效果图','View renders'):loading?t('加载中…','Loading…'):t('进入 3D','Enter 3D');
 $('mode').disabled=loading;
 $('cube').toggleAttribute('hidden',interactive);
 $('interior').setAttribute('aria-pressed',String(inside));
 $('eyeLabel').textContent=inside?t('返回鸟瞰','Back to orbit'):t('室内看','Eye level');
 $('wallHeight').hidden=inside;
 $('hint').textContent=inside?t('定点环顾 · 拖动或按方向键转头','Look around · Drag or use arrow keys'):t('拖动旋转 · 滚轮或双指缩放','Drag to orbit · Scroll or pinch to zoom');
 canvas.setAttribute('aria-label',inside?t('室内视角，拖动或按方向键环顾，双指缩放。','Indoor view. Drag or use arrow keys to look around. Pinch to zoom.'):t('住宅三维模型。拖动旋转，滚轮缩放，按方向键平移。','Interactive home. Drag to orbit, scroll to zoom, use the arrow keys to pan.'));
}
function status(message=''){
 $('status').textContent=message;
 $('status').hidden=!message;
}
function renderOptions(){
 const options=interactive?(inside?rooms.map(([id])=>views[id]):views):images;
 $('options').replaceChildren(...options.map((v,i)=>{
  const b=document.createElement('button');
  b.textContent=interactive?t(v[0],v[1]):t(v[1],v[2]);
  b.onclick=()=>!interactive?setImage(i):inside?setSeat(i):setView(i);
  return b;
 }));
 current();
}
function current(){
 const ix=interactive?(inside?seat:viewIndex):imageIndex;
 const buttons=[...$('options').children];
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(ix===i)));
 $('counter').textContent=String(ix+1).padStart(2,'0')+' / '+String(buttons.length).padStart(2,'0');
 const bar=$('options'), b=buttons[ix];
 if(b&&bar.scrollWidth>bar.clientWidth){
  const delta=b.getBoundingClientRect().left-bar.getBoundingClientRect().left;
  if(delta<0||delta+b.offsetWidth>bar.clientWidth)bar.scrollLeft+=delta-(bar.clientWidth-b.offsetWidth)/2;
 }
 const [,zh,en]=images[imageIndex];
 plate.alt=t(zh+'效果图',en+' rendering');
}
function setImage(n){
 imageIndex=(n+images.length)%images.length;
 plate.src=asset(images[imageIndex][0]); current();
}
function setView(i){
 viewIndex=i; viewer?.fit(i); current();
}
function setSeat(i){
 seat=i;viewer?.lookAtSeat();current();canvas.focus({preventScroll:true});
}
function setInterior(state){
 inside=state;
 if(inside)seat=Math.max(0,rooms.findIndex(([id])=>id===viewIndex));
 labelMode();renderOptions();viewer?.setInterior();
 if(inside)setSeat(seat);
 else{setView(rooms[seat][0]);canvas.focus({preventScroll:true});}
}
function show(is3D){
 if(!is3D&&inside){
  const id=rooms[seat][0];
  setInterior(false);
  const img=images.findIndex(v=>v[3]===id);
  if(img!==-1)imageIndex=id===2&&evening?3:img;
 }else if(!is3D&&interactive){
  const img=images.findIndex(v=>v[3]===viewIndex);
  if(img!==-1)imageIndex=viewIndex===2&&evening?3:img;
 }
 interactive=is3D;
 $('settings').hidden=$('modelTools').hidden=canvas.hidden=!is3D;
 plate.hidden=is3D;
 sheet.classList.toggle('is-model',is3D);
 labelMode(); renderOptions();
 if(is3D){
  updateStyle(); viewer.fit(viewIndex);
  if(viewIndex>=2)setInterior(true);
  canvas.focus({preventScroll:true});
  if(sheet.getBoundingClientRect().bottom>window.innerHeight)sheet.scrollIntoView({block:'nearest'});
 }
 else setImage(imageIndex);
}
function translate(){
 labelMode();renderOptions();
 if(loading) status(t('正在载入三维模型…','Loading the model…'));
 if(loadError) status(t('无法显示 3D，可查看效果图或下载模型。','3D unavailable. Browse the renders or download the model.'));
}
window.addEventListener('archive-language',translate);
window.ArchiveLang?.paint();
document.querySelector('.prev').onclick=()=>setImage(imageIndex-1);
document.querySelector('.next').onclick=()=>setImage(imageIndex+1);
let start;
plate.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
plate.addEventListener('touchend',e=>{
 if(!start||!e.changedTouches.length)return;
 const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)setImage(imageIndex-Math.sign(dx));
 start=null;
},{passive:true});
function expandState(){
 const expanded=!!document.fullscreenElement||sheet.classList.contains('expanded');
 $('expand').setAttribute('aria-pressed',String(expanded));
 requestAnimationFrame(()=>viewer?.resize());
}
$('expand').onclick=async()=>{
 if(document.fullscreenElement) await document.exitFullscreen();
 else if(sheet.classList.contains('expanded'))sheet.classList.remove('expanded');
 else { try{await sheet.requestFullscreen()}catch{sheet.classList.add('expanded')} }
 expandState();
};
document.addEventListener('fullscreenchange',expandState);
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){sheet.classList.remove('expanded');expandState()}
 if(!interactive && !e.target.matches('select,input')){
  if(e.key==='ArrowLeft')setImage(imageIndex-1);
  if(e.key==='ArrowRight')setImage(imageIndex+1);
 }
});
// Merge small, static, opaque parts per room. The editable GLB stays unmerged.
function batch(root){
 const rooms=[];root.traverse(g=>{if(g.children.some(o=>o.isMesh))rooms.push(g)});
 for(const group of rooms){
  const parts=new Map();
  for(const o of group.children){
   if(!o.isMesh||o.children.length||o.material?.transparent||!o.geometry.index||Array.isArray(o.material)||o.geometry.index.count>6000)continue;
   const key=o.material.uuid+'_'+Object.keys(o.geometry.attributes).sort().join(',');
   if(!parts.has(key))parts.set(key,[]);
   parts.get(key).push(o);
  }
  for(const list of parts.values()){
   if(list.length<4)continue;
   const meshes=list.map(o=>{o.updateMatrix();return o.geometry.clone().applyMatrix4(o.matrix);});
   const result=mergeGeometries(meshes,false);
   if(result){group.remove(...list);group.add(new THREE.Mesh(result,list[0].material))}
   for(const g of meshes)g.dispose();
  }
 }
}
function setup(renderer,root,background){
 batch(root);
 const scene=new THREE.Scene();
 const camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,180);
 const eye=new THREE.PerspectiveCamera(55,1,.025,65);
 eye.rotation.order='YXZ';
 const orbit=new OrbitControls(camera,canvas);
 scene.add(root);
 if(background){
  background.colorSpace=THREE.SRGBColorSpace;
  background.mapping=THREE.EquirectangularReflectionMapping;
  scene.environment=background;
  scene.environmentIntensity=.66;
  scene.environmentRotation.y=scene.backgroundRotation.y=1.42;
  scene.backgroundBlurriness=.045;
  scene.backgroundIntensity=1.7;
 }
 const slab=root.getObjectByName('Porcelain')||root.getObjectByName('Slab');
 const lid=new THREE.Mesh(slab?.geometry||new THREE.BoxGeometry(22.072,.012,13.881),
    new THREE.MeshStandardMaterial({color:0xfffdf7,roughness:1,side:THREE.DoubleSide}));
 lid.geometry.computeBoundingBox();
 lid.position.y=2.8-lid.geometry.boundingBox.min.y;
 if(!slab)lid.position.set(11.036,2.806,6.94);
 const bounce=new THREE.HemisphereLight(0xfff5e6,0xf0ded1,.54);
 scene.add(lid,bounce);
 renderer.setClearColor(0xedeae3);
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8));
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=.97;
 const light=new THREE.DirectionalLight(0xffefd9,2.2);
 light.position.set(3,18,11);light.target.position.set(11,0,7);
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=THREE.PCFShadowMap;
 renderer.shadowMap.autoUpdate=false;
 light.castShadow=true;
 light.shadow.mapSize.set(2048,2048);
 Object.assign(light.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:48});
 light.shadow.camera.updateProjectionMatrix();
 light.shadow.bias=-.00025;light.shadow.normalBias=.016;
 light.shadow.radius=2.7;light.shadow.intensity=.75;
 const diffuse=new THREE.HemisphereLight(0xfffdf9,0xe5ded5,1.05);
 const pendant=new THREE.PointLight(0xffdba8,0,6,2);
 scene.add(light,light.target,diffuse,pendant);
 const fill=new THREE.DirectionalLight(0xe4edff,.75);fill.position.set(9,8,-9);scene.add(fill);
 const materials=new Set(),upper=[],cap=[],sashes=[];
 const mask=document.createElement('canvas');mask.width=2;mask.height=128;
 const ctx=mask.getContext('2d'),fade=ctx.createLinearGradient(0,0,0,128);
 for(let i=0;i<=16;i++)fade.addColorStop(i/16,'rgba(255,255,255,'+((1-i/16)**2.6)+')');
 ctx.fillStyle=fade;ctx.fillRect(0,0,2,128);
 const wash=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(mask),color:0xffda9c,
   side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
 root.traverse(o=>{
  if(/^(WallsUpper|WindowsUpper|DoorsUpper|HighLights)/i.test(o.name))upper.push(o);
  if(/^(CutCaps|WallCaps|CapsLow|LowCaps|WallCut)/i.test(o.name))cap.push(o);
  if(Number.isFinite(o.userData.travelX))sashes.push(o);
  if(!o.isMesh)return;
  if(o.material?.name==='glow')o.material=wash;
  o.receiveShadow=!o.material.transparent;
  o.castShadow=o.receiveShadow&&o.parent?.name!=='Floor';
  for(const m of Array.isArray(o.material)?o.material:[o.material]){
   if(m?.color&&!materials.has(m)){
    materials.add(m);
    for(const tex of [m.map,m.normalMap])if(tex)tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
   }
  }
 });
 orbit.enableDamping=false;orbit.maxPolarAngle=Math.PI*.495;
 orbit.minZoom=.25;orbit.maxZoom=12;orbit.screenSpacePanning=true;
 orbit.listenToKeyEvents(canvas);
 let raf=0,settle,composer,ao,beauty;
 // Use a fast direct draw while dragging and resolve small contact shadows after release.
 const highQuality=renderer.extensions.has('EXT_color_buffer_float')&&!!renderer.capabilities.isWebGL2;
 function refine(){
  if(!interactive||!highQuality||renderer.getContext().isContextLost())return;
  const cam=inside?eye:camera;
  if(!composer){
   composer=new EffectComposer(renderer,new THREE.WebGLRenderTarget(canvas.width,canvas.height,{type:THREE.HalfFloatType,samples:Math.min(2,renderer.capabilities.maxSamples)}));
   composer.setPixelRatio(1);
   beauty=new RenderPass(scene,cam);
   composer.addPass(beauty);
   ao=new GTAOPass(scene,cam,canvas.width,canvas.height,{},{
    radius:.46,thickness:.64,scale:1.38,samples:22,distanceFallOff:.85,distanceExponent:1.6
   },{radius:5,samples:15,lumaPhi:12,depthPhi:1.5,normalPhi:2.6});
   ao.blendIntensity=.78;
   composer.addPass(ao);
   composer.addPass(new OutputPass());
  }
  if(ao.camera!==cam){
   ao.camera=beauty.camera=cam;
   ao.gtaoMaterial.defines.PERSPECTIVE_CAMERA=inside?1:0;
   ao.gtaoMaterial.needsUpdate=true;
  }
  if(ao.width!==canvas.width||ao.height!==canvas.height)composer.setSize(canvas.width,canvas.height);
  composer.render();
 }
 function draw(){
  if(raf||!interactive)return;
  clearTimeout(settle);
  raf=requestAnimationFrame(()=>{raf=0;if(interactive){
   renderer.render(scene,inside?eye:camera);
   settle=setTimeout(refine,200);
  }});
 }
 orbit.addEventListener('change',draw);
 function resize(){
  if(!interactive)return;
  const w=stage.clientWidth,h=stage.clientHeight;
  if(!w||!h)return;
  renderer.setSize(w,h,false);
  const aspect=w/h, v=views[viewIndex], direction=new THREE.Vector3(...v[3]).normalize();
  eye.aspect=aspect;
  const lens=activeRoom()[3];
  eye.fov=THREE.MathUtils.radToDeg(2*Math.atan(18/(lens*THREE.MathUtils.clamp(aspect,.85,1.55))));
  eye.updateProjectionMatrix();
  let span=Math.max(v[5],v[4]/aspect);
  if(viewIndex===0){
   const right=new THREE.Vector3().crossVectors(camera.up,direction).normalize();
   const up=new THREE.Vector3().crossVectors(direction,right);
   const center=new THREE.Vector3(...v[2]);
   let half=0;
   for(const x of [0,22.072])for(const y of [-.2,2.8])for(const z of [0,13.882]){
    const p=new THREE.Vector3(x,y,z).sub(center);
    half=Math.max(half,Math.abs(p.dot(right))/aspect,Math.abs(p.dot(up)));
   }
   span=half*2.08;
  }
  camera.top=span/2;camera.bottom=-span/2;camera.left=-span*aspect/2;camera.right=span*aspect/2;
  camera.updateProjectionMatrix();draw();
 }
 function fit(i){
  const v=views[i];
  orbit.target.set(...v[2]);
  camera.position.copy(orbit.target).addScaledVector(new THREE.Vector3(...v[3]).normalize(),42);
  camera.zoom=1;camera.lookAt(orbit.target);
  orbit.update();resize();
 }
 function zoom(ratio){
  const cam=inside?eye:camera;
  cam.zoom=THREE.MathUtils.clamp(cam.zoom*ratio,inside?.78:orbit.minZoom,inside?2.5:orbit.maxZoom);
  cam.updateProjectionMatrix();draw();
 }
 const fingers=new Map();
 function turn(dx,dy){
  eye.rotation.y+=dx;
  eye.rotation.x=THREE.MathUtils.clamp(eye.rotation.x+dy,-1.49,1.49);
  draw();
 }
 function activeRoom(){
  return seat===0&&evening?[2,[460,292,1.29],[302,381,1.39],19.7]:rooms[seat];
 }
 function lookAtSeat(){
  fingers.clear();
  const [,from,to]=activeRoom();
  eye.position.copy(px(from));eye.zoom=1;
  eye.lookAt(px(to));
  pendant.position.lerpVectors(eye.position,px(to),.62);
  pendant.position.y=2.32;
  resize();draw();
 }
 function setInterior(){
  orbit.enabled=!inside;
  fingers.clear();style();resize();
 }
 canvas.addEventListener('pointerdown',e=>{
  if(!inside)return;
  canvas.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId,[e.clientX,e.clientY]);
 });
 canvas.addEventListener('pointermove',e=>{
  if(!inside||!fingers.has(e.pointerId))return;
  const [x,y]=fingers.get(e.pointerId);
  fingers.set(e.pointerId,[e.clientX,e.clientY]);
  if(fingers.size===1){
   const speed=THREE.MathUtils.degToRad(eye.getEffectiveFOV())/Math.max(1,stage.clientHeight);
   turn((e.clientX-x)*speed,(e.clientY-y)*speed);
  }else if(fingers.size===2){
   const [,other]=[...fingers].find(([id])=>id!==e.pointerId);
   const dist=Math.hypot(other[0]-x,other[1]-y);
   if(dist>4)zoom(Math.hypot(other[0]-e.clientX,other[1]-e.clientY)/dist);
  }
 });
 for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>fingers.delete(e.pointerId));
 canvas.addEventListener('wheel',e=>{
  if(!inside)return;
  e.preventDefault();zoom(Math.exp(-THREE.MathUtils.clamp(e.deltaY,-160,160)*.0015));
 },{passive:false});
 canvas.addEventListener('keydown',e=>{
  if(!inside)return;
  const arrows={ArrowLeft:[.09,0],ArrowRight:[-.09,0],ArrowUp:[0,.07],ArrowDown:[0,-.07]};
  if(arrows[e.key]){e.preventDefault();turn(...arrows[e.key])}
 });
 function style(){
  for(const o of upper)o.visible=inside||!low;
  for(const o of cap)o.visible=!inside&&low;
  lid.visible=bounce.visible=inside;
  scene.background=(inside&&background)||null;
  renderer.setClearColor(inside?0xfffdf7:0xedeae3);
  scene.environmentIntensity=evening?.14:.66;
  scene.backgroundIntensity=evening?.135:1.7;
  light.intensity=evening?.35:2.2;
  fill.intensity=evening?.25:.75;
  diffuse.intensity=evening?.73:1.05;
  bounce.intensity=evening?1.25:.54;
  bounce.color.setHex(evening?0xffd9ac:0xfff5e6);
  pendant.visible=inside&&evening;
  pendant.intensity=2.45;
  wash.opacity=inside?(evening?.80:.38):0;
  for(const m of materials){
   if(m.name==='light')m.emissiveIntensity=evening?2.4:.68;
   if(m.name==='cove')m.emissiveIntensity=evening?3.1:1.4;
  }
  renderer.shadowMap.needsUpdate=true;
  draw();
 }
 let slideFrame=0,progress=0;
 function slide(){
  cancelAnimationFrame(slideFrame);
  const start=performance.now(),from=progress,to=opened?.78:0;
  const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:730;
  function step(time){
   const u=duration?THREE.MathUtils.clamp((time-start)/duration,0,1):1;
   progress=from+(to-from)*u*u*(3-2*u);
   for(const s of sashes)s.position.set(s.userData.travelX*progress,0,s.userData.travelZ*progress);
   if(u<1)slideFrame=requestAnimationFrame(step);
   else renderer.shadowMap.needsUpdate=true;
   draw();
  }
  slideFrame=requestAnimationFrame(step);
 }
 new ResizeObserver(resize).observe(stage);
 style();
 return {fit,resize,zoom,style,slide,setInterior,lookAtSeat};
}
function updateStyle(){
 for(const [id,pressed] of Object.entries({cut:low,full:!low,day:!evening,evening}))$(id).setAttribute('aria-pressed',String(pressed));
 viewer?.style();
}
$('cut').onclick=()=>{low=true;updateStyle()};
$('full').onclick=()=>{low=false;updateStyle()};
$('evening').onclick=()=>{evening=true;updateStyle()};
$('day').onclick=()=>{evening=false;updateStyle()};
$('slide').onclick=()=>{
 opened=!opened;
 if(low&&!inside){low=false;updateStyle()}
 windowText();viewer?.slide();
};
$('interior').onclick=()=>setInterior(!inside);
$('reset').onclick=()=>inside?setSeat(seat):setView(viewIndex);
$('plus').onclick=()=>viewer?.zoom(1.25);
$('minus').onclick=()=>viewer?.zoom(.8);
$('mode').onclick=async()=>{
 if(interactive){status();show(false);return}
 if(loading)return;
 viewIndex=images[imageIndex][3];
 evening=images[imageIndex][0]==='evening.webp';
 if(viewer){show(true);return}
 loadError=false;loading=true;translate();
 let renderer;
 try{
  renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const [file,environment]=await Promise.all([loader.loadAsync(asset('model.glb')),new THREE.TextureLoader().loadAsync(asset('terrace.jpg')).catch(()=>null)]);
  if(renderer.getContext().isContextLost())throw Error('WebGL context lost');
  viewer=setup(renderer,file.scene,environment);
  loading=false;status();show(true);
 }catch(error){
  console.warn('Model preview unavailable',error);
  renderer?.dispose();loading=false;loadError=true;show(false);translate();
 }
};
canvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault();viewer=null;loading=false;loadError=true;show(false);translate();
});
plate.onerror=()=>status(t('图像未能打开，请切换视角或下载模型。','Image unavailable. Try another view or download the model.'));
plate.onload=()=>{if(!loading&&!loadError)status()};
show(false);
