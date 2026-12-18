import {roomMirrors} from '../../../src/room-mirrors.js';
import {interiorCamera} from '../../../src/interior-camera.js';
import {walkResponse,preloadLighting} from '../../../src/walk-transfer.js';
// The photo gallery stays independent of Three.js on the network.
export function startHouse(design,layout,key,modelReader=response=>response.body.getReader()){
let plan,THREE,makeCasements,makeDoors,makeOutlook,makeLamps,makeControls,roomAt,setupWalk,indoorVisibility,movementIndices,EffectComposer,RenderPass,GTAOPass,OutputPass,OrbitControls,GLTFLoader,MeshoptDecoder;
const detailed=key==='song'||key==='paris';
const revision=key+'-'+design.version;
function asset(file){return window.HOUSE_FILES?.[file]||('./'+file+'?v='+revision)}
const $ = id => document.getElementById(id);
const t = (zh,en) => window.ArchiveLang?.t(zh,en) ?? zh;
const quality=$('quality'),preference=key+'-house:quality';
try{
 const stored=localStorage.getItem(preference);
 if(['auto','smooth','detail'].includes(stored))quality.value=stored;
}catch{}
quality.onchange=()=>{
 try{localStorage.setItem(preference,quality.value)}catch{}
 viewer?.qualityChanged();
 canvas.focus({preventScroll:true});
};
const stage=$('stage'), canvas=$('model'), plate=$('plate'), sheet=$('sheet');
const images=design.rooms.flatMap(({zh,en,day,evening,view})=>[
 [day,zh,en,view], ...(evening?[[evening,zh+' · 晚灯',en+' · Evening',view]]:[])
]);
// Coordinates are in metres, with the top of the DWG facing -Z.
// The floor map uses stable room numbers, independent of gallery order.
// Frame each furniture vignette around the target of its corresponding still.
const overview=[
 [[11.03,.5,6.7],[.21,1.44,1],23.6,15.6],
 [[11.03,.25,6.94],[0,1,.00001],23.5,14.9]
];
const frames={
 living:[7.05,.58,7.44,6.36,5.95],dining:[10.8,.55,7.9,5.1,4.8],
 east:[15.04,.52,10.7,6.5,6.9],bay:[19.9,.55,10.8,6.3,6.4],
 kitchen:[10.86,.64,11.54,4.97,4.68],tea:[14.92,.37,10.98,5.62,4.48],
 bedroom:[7.04,.55,2.03,5.85,4.95],bathroom:[20.55,.61,7.04,3.6,2.8],
 sw:[3.4,.56,6.85,4.6,5.3],nw:[2.35,.55,1.98,5.9,5],
 ne:[19.84,.61,2.24,5.66,5.24],entry:[16.15,.82,5.56,4.1,3.6],
 laundry:[8.76,.7,11.03,3.85,3.45]
};
const views=[],rooms=[],nightCameras=new Map();
const orbitIds=design.rooms.map(r=>r.view);
for(const {id,view,zh,en,evening} of design.rooms){
 if(view<2){views[view]=[zh,en,...overview[view]];continue}
 const camera=layout.cameras[id];
 rooms.push([view,...camera]);
 if(evening)nightCameras.set(view,[view,...layout.cameras[evening.slice(0,-5)]]);
 const [[x,z],[u,v,h]]=camera;
 const [cx,cy,cz,width,height]=frames[id]||[(u-24)/48.775,h,(v-23.5)/48.775,
   id==='detailtea'?1.38:3.25,id==='detailtea'?1.05:2.7];
 const r=Math.hypot(x-u,z-v)||1;
 views[view]=[zh,en,[cx,cy,cz],[(x-u)/r,frames[id]?2:1.32,(z-v)/r],width,height];
}
const eveningPlates=new Set(design.rooms.map(r=>r.evening).filter(Boolean));
const isEvening=img=>eveningPlates.has(img[0]);
function plateFor(id){
 const target=design.rooms.find(r=>r.view===id);
 const file=(evening&&target?.evening)||target?.day||'plan.webp';
 imageIndex=images.findIndex(img=>img[0]===file);
}
const px=([x,z,h])=>new THREE.Vector3((x-24)/48.775,h,(z-23.5)/48.775);
let inside=false,seat=0,daylight='day';
let resumeWalk=false,returnMode=null;
const focusImage=new Map(images.map(([file],i)=>['#'+file.replace(/\.webp$/,''),i]));
for(const [key,name] of Object.entries({overview:'cover',family:'living',music:'east',bedrooms:'bay'})){
 focusImage.set('#'+key,focusImage.get('#'+name));
}
const startKey=location.hash.replace(/-3d$/,'');
let imageIndex=focusImage.get(startKey)??0,viewIndex=0,interactive=false,loading=false,low=true,evening=false,viewer,loadError=false;
if(!window.HOUSE_FILES)$('download').href=asset('model.glb');
else if('model.glb' in window.HOUSE_FILES)$('download').addEventListener('click',()=>{$('download').href=asset('model.glb')},{once:true});
function windowText(items){
 const all=items.every(item=>item.on),some=items.some(item=>item.on);
 $('slideText').textContent=all?t('全屋关窗','Close all windows'):t('全屋开窗','Open all windows');
 $('slide').setAttribute('aria-pressed',some&&!all?'mixed':String(all));
}
function labelMode(){
 viewer?.controls.refresh();
 $('modeText').textContent=interactive?t('返回效果图','View renders'):loading?t('加载中…','Loading…'):t('进入 3D','Enter 3D');
 $('mode').disabled=loading;
 $('more').open=false;
 $('cube').toggleAttribute('hidden',interactive);
 $('interior').setAttribute('aria-pressed',String(inside));
 $('eyeLabel').textContent=inside?t('返回鸟瞰','Back to orbit'):resumeWalk?t('继续行走','Resume walk'):t('自由行走','Walk inside');
 $('wallHeight').hidden=inside;
 $('roam').hidden=!interactive||!inside;
 $('hint').textContent=inside?t('方向键行走 · 拖动转头 · 轻点门窗或灯','Arrows to walk · Drag to look · Tap to switch'):t('拖动旋转 · 滚轮或双指缩放','Drag to orbit · Scroll or pinch to zoom');
 canvas.setAttribute('aria-label',inside?t('WASD、方向键或摇杆行走。拖动或按 Q、E 转头。','Walk with WASD, arrows or joystick. Drag or use Q and E to turn.'):t('住宅三维模型。拖动旋转，滚轮缩放，按方向键平移。','Interactive home. Drag to orbit, scroll to zoom, use the arrow keys to pan.'));
}
function status(message=''){
 $('status').textContent=message;
 $('status').hidden=!message;
}
const picker=$('options');
function renderOptions(){
 const options=interactive?(inside?rooms.map(([id])=>views[id]):orbitIds.map(id=>views[id])):images;
 picker.replaceChildren(...options.map((v,i)=>new Option(interactive?t(v[0],v[1]):t(v[1],v[2]),i)));
 current();
}
picker.onchange=()=>{
 const i=picker.selectedIndex;
 if(!interactive)setImage(i);
 else if(inside)setSeat(i);
 else setView(orbitIds[i]);
 picker.blur();
};
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('#more'))$('more').open=false;
},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('more').open=false});
function current(){
 const selection=interactive?(inside?rooms[seat][0]:viewIndex):images[imageIndex][3];
 const ix=interactive?(inside?seat:orbitIds.indexOf(viewIndex)):imageIndex;
 picker.selectedIndex=ix;
 $('counter').textContent=String(ix+1).padStart(2,'0')+' / '+String(picker.options.length).padStart(2,'0');
 const active=design.rooms.find(r=>r.view===selection);
 const [,zh,en]=images[imageIndex];
 plate.alt=t(zh+'效果图',en+' rendering');
 const back=new URL($('archive').href);
 back.searchParams.set('room',active?.id||'overview');
 back.searchParams.set('time',(interactive?evening:isEvening(images[imageIndex]))&&active?.evening?'evening':'day');
 $('archive').href=back.href;
 $('lightCompare').hidden=!active||active.compare===false;
 const compare=active?.compareLabel|| (active?.id==='entry'?'B / C':design.comparisonLabel);
 $('lightCompare').textContent=t('分区对比 ','Compare ')+compare;
 if($('lightCompare').hidden){
  $('compare').hash='east';
  return;
 }
 const night=(interactive?evening:isEvening(images[imageIndex]))&&active.evening;
 const compareURL=new URL($('lightCompare').href);
 compareURL.searchParams.set('edition',design.edition);
 compareURL.searchParams.set('lang',t('zh','en'));
 compareURL.searchParams.set('room',active.id);
 compareURL.searchParams.set('time',night?'evening':'day');
 $('lightCompare').href=compareURL.href;
 $('compare').hash=(night?active.evening:active.day).replace('.webp','')+(interactive?'-3d':'');
}
function setImage(n,manual=true){
 if(manual){returnMode=null;resumeWalk=false}
 imageIndex=(n+images.length)%images.length;
 plate.src=asset(images[imageIndex][0]);current();
}
function setView(i,manual=true){
 if(manual)resumeWalk=false;
 viewIndex=i;viewer?.fit(i);current();labelMode();
}
function setSeat(i){
 if(i<0)return;
 resumeWalk=false;seat=i;
 viewer?.lookAtSeat();current();canvas.focus({preventScroll:true});
}
function fromHere(){
 // Keep the exact 3D pose. Choose a nearby illustration only after walking
 // into a different room, leaving close-up and seated views intact.
 const room=viewer?.room();
 return room??rooms[seat][0];
}
function setInterior(state){
 if(!state){
  if(inside){viewIndex=fromHere();resumeWalk=true}
 }else if(!resumeWalk){
  seat=Math.max(0,rooms.findIndex(([id])=>id===viewIndex));
 }
 inside=state;
 labelMode();renderOptions();viewer?.setInterior();
 if(inside){
  if(!resumeWalk)setSeat(seat);
  resumeWalk=false;
 }else setView(viewIndex,false);
 canvas.focus({preventScroll:true});
}
function show(is3D){
 if(!is3D&&interactive){
  if(viewer){
   returnMode=inside?'walk':'orbit';
   if(inside){viewIndex=fromHere();resumeWalk=true}
   plateFor(viewIndex);
  }else{resumeWalk=false;returnMode=null}
  inside=false;
  viewer?.setInterior();
 }
 interactive=is3D;
 $('settings').hidden=$('modelTools').hidden=canvas.hidden=!is3D;
 plate.hidden=is3D;
 sheet.classList.toggle('is-model',is3D);
 $('more').open=false;
 labelMode();renderOptions();
 if(is3D){
  const walk=returnMode?returnMode==='walk':viewIndex>=2;
  const restoreOrbit=returnMode==='orbit';
  returnMode=null;
  if(!restoreOrbit)viewer.fit(viewIndex);
  updateStyle();
  if(walk)setInterior(true);
  else viewer.resize();
  canvas.focus({preventScroll:true});
  if(sheet.getBoundingClientRect().bottom>window.innerHeight)sheet.scrollIntoView({block:'nearest'});
 }else setImage(imageIndex,false);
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
async function setup(renderer,root,background,associations,sourceSize,shade){
 const scene=new THREE.Scene();
 const camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,180);
 const eye=new THREE.PerspectiveCamera(55,1,.025,240);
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
 // The browser mesh uses quantized positions. Derive the lid from the drawing.
 const polygon=new THREE.Shape(plan.footprint.map(([x,z])=>new THREE.Vector2(x/1000,-z/1000)));
 const lid=new THREE.Mesh(new THREE.ShapeGeometry(polygon).rotateX(-Math.PI/2),
  new THREE.MeshStandardMaterial({color:0xfffdf7,roughness:1,side:THREE.DoubleSide}));
 lid.position.y=2.8;lid.castShadow=true;
 const bounce=new THREE.HemisphereLight(0xfff9ef,0xebe5dc,.54);
 scene.add(lid,bounce);
 renderer.setClearColor(0xedeae3);
 // Size the backing buffer once per transition, never once per input event.
 // Both touch turns and orbit use this path, including fullscreen on high-DPI displays.
 let width=0,height=0,lastFrame=0,slow=0,level=0;
 function resolution(still){
  const mode=quality.value;
  // Leave the moving budget alone. Fine weave and strings benefit from
  // supersampling on 1x screens after the camera comes to rest.
  const fine=still&&mode!=='smooth';
  const target=mode==='smooth'?(still?900000:240000):
   mode==='detail'?(still?3800000:1000000):
   still?2400000:[520000,360000,255000][level];
  const cap=still?(mode==='detail'?1.8:1.6):1.15;
  const density=window.devicePixelRatio||1;
  const ratio=Math.min(fine?Math.max(density,mode==='detail'?1.6:1.3):density,cap,Math.sqrt(target/(width*height)));
  if(canvas.width===Math.floor(width*ratio)&&canvas.height===Math.floor(height*ratio))return false;
  renderer.setDrawingBufferSize(width,height,ratio);
  return true;
 }
 function sampleTime(now){
  const dt=now-lastFrame;lastFrame=now;
  if(quality.value!=='auto'||level>=2||dt>250)return;
  // Require a sustained slowdown. One expensive shader compile must not lower quality.
  slow=dt>27?slow+1:Math.max(0,slow-1);
  if(slow>=8){level++;slow=0}
 }
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=.97;
 const light=new THREE.DirectionalLight(0xfff4e5,2.2);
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
 const diffuse=new THREE.HemisphereLight(0xfffefa,0xe6e2dc,1.05);
 scene.add(light,light.target,diffuse);
 const fill=new THREE.DirectionalLight(0xe4edff,.75);fill.position.set(9,8,-9);scene.add(fill);
 const materials=new Set(),upper=[],cap=[],sashes=[];
 root.traverse(o=>{
  if(/^(WallsUpper|WindowsUpper|DoorsUpper|HighLights)/i.test(o.name))upper.push(o);
  if(/^(CutCaps|WallCaps|CapsLow|LowCaps|WallCut)/i.test(o.name))cap.push(o);
  if(Number.isFinite(o.userData.openAngle))sashes.push(o);
  if(!o.isMesh)return;
  o.receiveShadow=!o.material.transparent;
  o.castShadow=o.receiveShadow&&o.parent?.name!=='Floor';
  for(const m of Array.isArray(o.material)?o.material:[o.material]){
   if(m?.color&&!materials.has(m)){
    materials.add(m);
    for(const tex of [m.map,m.normalMap,m.roughnessMap])if(tex)tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
   }
  }
 });
 orbit.enableDamping=false;orbit.maxPolarAngle=Math.PI*.495;
 orbit.minZoom=.25;orbit.maxZoom=12;orbit.screenSpacePanning=true;
 orbit.listenToKeyEvents(canvas);
 let raf=0,settle,composer,ao,beauty;
 // Contact shadows are optional. Avoid allocating postprocessing targets in automatic mode.
 const highQuality=renderer.extensions.has('EXT_color_buffer_float')&&!!renderer.capabilities.isWebGL2;
 function refine(){
  if(!interactive||!highQuality||renderer.getContext().isContextLost()||canvas.width*canvas.height>3900000)return;
  const cam=inside?eye:camera;
  if(!composer){
   composer=new EffectComposer(renderer,new THREE.WebGLRenderTarget(canvas.width,canvas.height,{type:THREE.HalfFloatType,samples:Math.min(2,renderer.capabilities.maxSamples)}));
   composer.setPixelRatio(1);
   beauty=new RenderPass(scene,cam);
   composer.addPass(beauty);
   // Baked shading handles broad contacts. Keep the screen-space pass
   // close to the surface to avoid dark halos around lamp ribs and spindles.
   const local=detailed;
   const contact=local?{radius:.25,thickness:.32,scale:1.18,samples:24}:
    {radius:.46,thickness:.64,scale:1.38,samples:22};
   const blur=local?{radius:6,samples:16,lumaPhi:10}:{radius:5,samples:15,lumaPhi:12};
   ao=new GTAOPass(scene,cam,canvas.width,canvas.height,{},
    {...contact,distanceFallOff:.85,distanceExponent:1.6},
    {...blur,depthPhi:1.5,normalPhi:2.6});
   ao.blendIntensity=local?.61:.78;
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
 root.updateMatrixWorld(true);
 const outlook=makeOutlook({THREE,scene,renderer});
 const doors=makeDoors({THREE,root,plan,eye});
 const windows=makeCasements(THREE,sashes);
 const lamps=makeLamps({layout,THREE,root,eye,scene,px,materials});
 // Apply room names only after the wall switches have found their circuits.
 if(layout.controlLabels)for(const item of [...doors.items,...windows.items,...lamps.items]){
  const base=item.zh.replace(/ · [左右]扇$/,'');
  const label=layout.controlLabels[base];
  if(label){
   item.zh=label[0]+item.zh.slice(base.length);
   item.en=label[1]+(item.en.match(/ · (Left|Right)$/)?.[0]||'');
  }
 }
 shade(root,associations,sourceSize);
 const controls=makeControls({THREE,root,eye,doors,windows,lamps,draw,windowText,
  shadow:()=>{renderer.shadowMap.needsUpdate=true}});
 const visibility=indoorVisibility(THREE,root,plan.walls);
 let swapIndices,reduced=false;
 if(typeof DecompressionStream==='function'){
  const meshes=new Map();
  root.traverse(o=>{
   if(o.isMesh)meshes.set(associations.get(o)?.meshes,o.geometry);
  });
  fetch(asset('motion.bin'),{cache:'force-cache'})
   .then(response=>movementIndices(response,sourceSize,meshes,THREE))
   .then(swap=>{swapIndices=swap})
   .catch(()=>{}); // Full geometry also works offline and on older browsers.
 }
 function qualityChanged(){
  slow=level=0;
  if(quality.value!=='detail'&&composer){
   for(const pass of composer.passes)pass.dispose?.();
   composer.dispose();composer=ao=beauty=null;
  }
  draw();
 }
 const mirrors=roomMirrors(THREE,root,scene,renderer,eye);
 function rest(){
  if(!interactive||raf||walk.inMotion||document.hidden||!width||!height)return;
  lastFrame=slow=0;
  const resized=resolution(true);
  const reflected=mirrors.refresh(inside,quality.value);
  if(quality.value==='detail'&&highQuality)refine();
  else if(resized||reduced||reflected)renderer.render(scene,inside?eye:camera);
  reduced=false;
 }
 function paint(now){
  mirrors.reset();
  if(!interactive||!width||!height){raf=0;return}
  const dt=Math.min(.07,Math.max(.001,(now-(lastFrame||now-16))/1000));
  const animating=controls.advance(dt);
  if(inside){framing.advance(dt,walk.advance(now));advanceLook(dt)}
  sampleTime(now);resolution(false);
  if(inside){walk.paint();lamps.update()}
  // Retain all geometry whenever the sun's shadow map needs rebuilding.
  const cull=inside&&!renderer.shadowMap.needsUpdate;
  if(cull)visibility.hide(eye);
  reduced=!!swapIndices&&quality.value!=='detail'&&!renderer.shadowMap.needsUpdate;
  if(reduced)swapIndices(true);
  try{renderer.render(scene,inside?eye:camera)}
  finally{if(reduced)swapIndices(false);if(cull)visibility.restore();raf=0}
  if(animating||(inside&&(walk.inMotion||framing.changing||pendingLook())))draw();
  else settle=setTimeout(rest,quality.value==='detail'?650:460);
 }
 function draw(){
  if(raf||!interactive)return;
  clearTimeout(settle);
  raf=requestAnimationFrame(paint);
 }
 orbit.addEventListener('change',draw);
 function resize(){
  if(!interactive)return;
  const w=stage.clientWidth,h=stage.clientHeight;
  if(!w||!h)return;
  width=w;height=h;
  const aspect=w/h, v=views[viewIndex], direction=new THREE.Vector3(...v[3]).normalize();
  framing.resize(aspect);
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
  if(inside&&ratio!==1)framing.keepZoom();
  const cam=inside?eye:camera;
  cam.zoom=THREE.MathUtils.clamp(cam.zoom*ratio,inside?.78:orbit.minZoom,inside?2.5:orbit.maxZoom);
  cam.updateProjectionMatrix();draw();
 }
 const fingers=new Map();
 let lookX=0,lookY=0,tap,startArea;
 const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const framing=interiorCamera(eye,reduceMotion);
 function pendingLook(){return !!(lookX||lookY)}
 function advanceLook(dt){
  if(!pendingLook())return;
  // Integrate all pointer events once per frame. Never amplify a long frame
  // or lose movement when a touch is released between frames.
  const k=reduceMotion.matches?1:1-Math.exp(-dt/.021);
  const dx=Math.abs(lookX)<.0003?lookX:lookX*k;
  const dy=Math.abs(lookY)<.0003?lookY:lookY*k;
  eye.rotation.y+=dx;
  eye.rotation.x=THREE.MathUtils.clamp(eye.rotation.x+dy,-1.49,1.49);
  lookX-=dx;lookY-=dy;
 }
 function clearInput(){
  fingers.clear();tap=null;lookX=lookY=0;walk.reset();controls.close();
 }
 function activeRoom(){
  const room=rooms[seat];
  return evening&&nightCameras.has(room[0])?nightCameras.get(room[0]):room;
 }
 function lookAtSeat(){
  clearInput();
  const [,from,to,lens]=activeRoom();
  eye.position.copy(px(from));eye.lookAt(px(to));
  framing.preset(lens);startArea=roomAt(eye.position);
  resize();draw();
 }
 function setInterior(){
  clearInput();orbit.enabled=!inside;
  style();resize();
 }
 canvas.addEventListener('pointerdown',e=>{
  if(!inside||e.button!==0)return;
  canvas.focus({preventScroll:true});
  canvas.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId,[e.clientX,e.clientY]);
  tap=fingers.size===1?{x:e.clientX,y:e.clientY,time:e.timeStamp,id:e.pointerId,
   radius:e.pointerType==='touch'?8:4}:null;
 });
 canvas.addEventListener('pointermove',e=>{
  if(!inside||!fingers.has(e.pointerId))return;
  if(tap){
   if(Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<tap.radius)return;
   tap=null;
  }
  const [x,y]=fingers.get(e.pointerId);
  fingers.set(e.pointerId,[e.clientX,e.clientY]);
  if(fingers.size===1){
   const speed=THREE.MathUtils.degToRad(eye.getEffectiveFOV())/Math.max(1,height);
   if(e.clientY!==y)framing.keepPitch();
   lookX+=(e.clientX-x)*speed;lookY+=(e.clientY-y)*speed;draw();
  }else if(fingers.size===2){
   const [,other]=[...fingers].find(([id])=>id!==e.pointerId);
   const dist=Math.hypot(other[0]-x,other[1]-y);
   if(dist>4)zoom(Math.hypot(other[0]-e.clientX,other[1]-e.clientY)/dist);
  }
 });
 for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>{
  if(!fingers.delete(e.pointerId))return;
  if(name==='pointerup'&&inside&&tap?.id===e.pointerId&&e.timeStamp-tap.time<550&&
     Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<tap.radius)controls.pick(e.clientX,e.clientY);
  tap=null;
 });
 window.addEventListener('blur',clearInput);
 canvas.addEventListener('wheel',e=>{
  if(!inside)return;
  e.preventDefault();zoom(Math.exp(-THREE.MathUtils.clamp(e.deltaY,-160,160)*.0015));
 },{passive:false});
 const walk=setupWalk({layout,canvas,eye,active:()=>interactive&&inside,draw,go:id=>setSeat(rooms.findIndex(r=>r[0]===id))});
 let shadowUpper,shadowPeriod;
 function style(interior=inside){
  for(const o of upper)o.visible=interior||!low;
  for(const o of cap)o.visible=!interior&&low;
  lid.visible=bounce.visible=interior;
  scene.background=(interior&&background)||null;
  renderer.setClearColor(interior?0xfffdf7:0xedeae3);
  const period=evening?'evening':daylight;
  outlook.style(interior,period);
  const sun=periods[period];
  const [dx,dy,dz]=sun.from;
  light.position.set(11+dx,dy,7+dz);
  light.color.setHex(sun.color);
  light.shadow.intensity=interior?.95:.75;
  light.shadow.radius=period==='day'?2.7:1.7;
  scene.environmentIntensity=evening?(interior?.054:.095):sun.sky;
  scene.backgroundIntensity=evening?.09:1.7;
  light.intensity=evening?(interior?.08:.145):sun.strength;
  fill.intensity=evening?(interior?.051:.12):sun.fill;
  diffuse.intensity=evening?(interior?.14:.36):sun.ambient;
  bounce.intensity=evening?.47:.54;
  bounce.color.setHex(sun.tint);
  lamps.style(interior,evening);
  controls.refresh();
  const upperShown=interior||!low;
  const silhouette=interior?'inside':upperShown?'full':'low';
  if(shadowUpper!==silhouette||shadowPeriod!==period){
   shadowUpper=silhouette;shadowPeriod=period;renderer.shadowMap.needsUpdate=true;
  }
  draw();
 }
 function room(){
  const id=roomAt(eye.position);
  return id&&id!==startArea?id:rooms[seat][0];
 }
 new ResizeObserver(resize).observe(stage);
 // Compile the initial light configuration while the current still is visible.
 const startInside=viewIndex>=2;
 style(startInside);
 if(renderer.extensions.has('KHR_parallel_shader_compile')){
  await renderer.compileAsync(scene,startInside?eye:camera);
 }
 return {fit,resize,zoom,style,controls,room,setInterior,lookAtSeat,qualityChanged};
}
// Illustrative directions only. No site orientation is assumed.
const periods={
 morning:{from:[14,8,17],color:0xffe4bc,tint:0xffefd9,strength:3.35,sky:.51,fill:.52,ambient:.91},
 day:{from:[-4,13,17],color:0xfff4e5,tint:0xfff9ef,strength:3.04,sky:.64,fill:.52,ambient:1.04},
 afternoon:{from:[-13,8,18],color:0xffcd96,tint:0xffe3c4,strength:3.65,sky:.44,fill:.43,ambient:.85},
 evening:{from:[-9,16,14],color:0xffe6c8,tint:0xffdbb1}
};
function updateStyle(){
 $('period').value=evening?'evening':daylight;
 for(const [id,pressed] of Object.entries({cut:low,full:!low}))$(id).setAttribute('aria-pressed',String(pressed));
 viewer?.style();
}
$('cut').onclick=()=>{low=true;updateStyle()};
$('full').onclick=()=>{low=false;updateStyle()};
$('period').onchange=()=>{
 const value=$('period').value;
 evening=value==='evening';
 if(!evening)daylight=value;
 current();updateStyle();canvas.focus({preventScroll:true});
};
$('slide').onclick=()=>{
 if(low&&!inside){low=false;updateStyle()}
 viewer?.controls.allWindows();
};
$('interior').onclick=()=>setInterior(!inside);
$('reset').onclick=()=>inside?setSeat(seat):setView(viewIndex);
$('plus').onclick=()=>viewer?.zoom(1.25);
$('minus').onclick=()=>viewer?.zoom(.8);
async function readModel(){
 const url=asset('walk.glb');
 if(window.HOUSE_FILES)return (await fetch(url)).arrayBuffer();
 // Keep one verified model version; never store the source or unrelated assets.
 let cache;
 try{
  cache=await caches.open(key+'-house:walk');
  const hit=await cache.match(url);
  if(hit)return await hit.arrayBuffer();
 }catch{}
 const r=typeof __WALK_PACK__!=='undefined' && __WALK_PACK__
   ? await walkResponse(url,JSON.parse(__WALK_PACK__),n=>status(t('正在加载 3D · ','Loading 3D · ')+n+'%'))
   : await fetch(url,{cache:'force-cache'});
 if(!r.ok)throw Error('3D '+r.status);
 // Fetch returns decoded bytes, but Pages may report the smaller transfer
 // size in Content-Length. Read the file length from the GLB header instead.
 const headerBytes=new Uint8Array(12);
 let length=0;
 const reader=modelReader(r),parts=[];
 let total=0;
 for(;;){
  const {value,done}=await reader.read();if(done)break;
  if(total<12){
   headerBytes.set(value.subarray(0,12-total),total);
   if(total+value.length>=12)length=new DataView(headerBytes.buffer).getUint32(8,true);
  }
  total+=value.length;parts.push(value);
  const amount=length>0&&length>=total?Math.round(100*total/length)+'%':(total/1e6).toFixed(1)+' MB';
  status(t('正在加载 3D · ','Loading 3D · ')+amount);
 }
 const bytes=await new Blob(parts).arrayBuffer(),header=new DataView(bytes);
 if(header.getUint32(0,true)!==0x46546c67||header.getUint32(8,true)!==bytes.byteLength)throw Error('Incomplete GLB');
 if(cache)cache.put(url,new Response(bytes,{headers:{'Content-Type':'model/gltf-binary'}})).then(async()=>{
  const key=new URL(url,location.href);
  for(const req of await cache.keys()){
   if(new URL(req.url).pathname===key.pathname&&req.url!==key.href)await cache.delete(req);
  }
 }).catch(()=>{});
 status(t('正在布置房间…','Preparing the rooms…'));
 return bytes;
}
$('mode').onclick=async()=>{
 if(interactive){status();show(false);return}
 if(loading)return;
 if(!returnMode){viewIndex=images[imageIndex][3];evening=isEvening(images[imageIndex]);daylight='day'}
 if(viewer){show(true);return}
 loadError=false;loading=true;translate();
 let renderer;
 try{
  const request=readModel();
  const engine=import('./engine.js');
  if(typeof __WALK_PACK__!=='undefined' && __WALK_PACK__)preloadLighting(asset);
  const lighting=engine.then(({THREE,readShade})=>Promise.all([
   new THREE.TextureLoader().loadAsync(asset('terrace.jpg')).catch(()=>null),
   readShade(THREE,asset)
  ]));
  const [lib,bytes,[environment,shade]]=await Promise.all([engine,request,lighting]);
  ({plan,THREE,makeCasements,makeDoors,makeOutlook,makeLamps,makeControls,roomAt,setupWalk,indoorVisibility,movementIndices,EffectComposer,RenderPass,GTAOPass,OutputPass,OrbitControls,GLTFLoader,MeshoptDecoder}=lib);
  renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const file=await loader.parseAsync(bytes,'');
  if(renderer.getContext().isContextLost())throw Error('WebGL context lost');
  viewIndex=images[imageIndex][3];
  evening=isEvening(images[imageIndex]);
  status(t('正在准备光照…','Preparing the lighting…'));
  viewer=await setup(renderer,file.scene,environment,file.parser.associations,bytes.byteLength,shade);
  viewIndex=images[imageIndex][3];evening=isEvening(images[imageIndex]);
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
if(location.hash.endsWith('-3d')&&focusImage.has(startKey))$('mode').click();
}
