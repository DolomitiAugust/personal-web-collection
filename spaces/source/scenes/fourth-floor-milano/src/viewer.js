import {roomMirrors} from '../../../src/room-mirrors.js';
import {interiorCamera} from '../../../src/interior-camera.js';
import {walkResponse,preloadLighting} from '../../../src/walk-transfer.js';
// The photo gallery stays independent of Three.js on the network.
let plan,THREE,readShade,makeCasements,makeDoors,makeOutlook,makeLamps,makeControls,roomAt,setupWalk,indoorVisibility,movementIndices,EffectComposer,RenderPass,GTAOPass,OutputPass,OrbitControls,GLTFLoader,MeshoptDecoder;
import design from '../scene.json';
const revision='milano-'+design.version;
function asset(file){return window.HOUSE_FILES?.[file]||('./'+file+'?v='+revision)}
const $ = id => document.getElementById(id);
const t = (zh,en) => window.ArchiveLang?.t(zh,en) ?? zh;
const quality=$('quality'),preference='milano-house:quality';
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
const views=[
 ['全屋鸟瞰','Overview',[11.03,.5,6.7],[.21,1.44,1],23.6,15.6],
 ['正俯视','Plan',[11.03,.25,6.94],[0,1,.00001],23.5,14.9],
 ['左厅 · 家庭起居','Family room',[7.16,.59,7.34],[.31,2,1],6.48,5.93],
 ['餐厅','Dining',[10.85,.55,7.81],[-.55,1.85,1],4.8,4.7],
 ['右厅 · 音乐阅读','Music room',[14.92,.71,10.38],[1.05,1.85,.15],7,6.9],
 ['5 · 折窗主卧','5 · Bay suite',[19.9,.55,10.8],[-.38,1.8,1],6.3,6.4],
 ['厨房','Kitchen',[10.94,.63,11.62],[.42,1.65,-1],4.9,4.6],
 ['茶角','Tea nook',[15.17,.52,12.27],[.23,1.95,1],4.9,3.9],
 ['3 · 写作卧室','3 · Writing room',[7.04,.55,2.03],[-.45,2,1],5.85,4.95],
 ['卫浴','Bathroom',[20.55,.61,7.04],[-.08,2.4,1],3.6,2.8],
 ['1 · 斜窗客房','1 · Guest room',[3.4,.56,6.85],[.26,1.9,1],4.6,5.3],
 ['2 · 画室卧室','2 · Art room',[2.35,.55,1.98],[-.17,2.1,-1],5.9,5],
 ['4 · 梳妆卧室','4 · Vanity bedroom',[19.84,.61,2.24],[-.21,1.75,1],5.66,5.24],
 ['茶几细部','Coffee table',[6.84,.38,6.65],[1,.8,-.46],1.68,1.28],
 ['烤箱高柜','Oven cabinet',[11.82,.82,10.65],[-1,1.5,.6],3.7,3.65],
 ['洗衣区','Laundry',[8.76,.7,11.03],[-.64,1.65,-1],3.85,3.45],
 ['唱片柜','Record player',[12.72,1.17,9.89],[1,.35,.31],3.4,2.9],
 ['阅读桌与座椅','Reading desk',[15.05,.46,10.48],[-1,1.42,.4],3.28,2.95],
 ['折窗阅读角','Reading nook',[20.05,.48,12.42],[-.2,1.4,-1],3.42,2.8],
 ['沙发看电视','TV from the sofa',[9.01,.76,7.68],[-1,.86,.23],4.3,3.24],
 ['唱机与茶席','Music & tea',[14.33,.7,10.78],[1,1.42,-.6],7.1,6.3],
 ['阅读区','Reading area',[15.32,.46,9.87],[-.8,1.39,-1],5.3,4.9],
 ['餐边咖啡吧','Coffee bar',[10.74,.54,6.1],[.38,1.52,1],3.08,2.34],
 ['左厅壁灯','Wall light',[5.47,.64,5.37],[1,1.19,-.44],1.49,1.32],
 ['灶台备菜','At the hob',[9.83,.94,10.88],[1,1.38,-.1],2.2,2.06],
 ['窗边水槽','By the sink',[10.79,.89,12.36],[.49,1.28,-1],2.78,2.3],
 ['窗边画台','Painting desk',[.74,.86,3.52],[.62,1.52,-1],2.45,2.36],
 ['橡木梳妆台','Oak vanity',[17.95,.71,1.05],[1,1.46,.66],2.75,2.56],
 ['玄关换鞋区','Entry',[16.15,.82,5.56],[.15,1.7,-1],4.1,3.6]
];
// Interior cameras use the same pixel coordinates and focal lengths as the rendered plates.
const rooms = [
 [2,[468,254,1.53],[336,380,1],19],
 [3,[697,356,1.52],[543,412,1],20.2],
 [4,[846,422,1.54],[692,515,1],17.9],
 [5,[924,601,1.53],[1024,513,0.99],18.1],
 [6,[570,519,1.52],[530,575,1.05],16.7],
 [7,[668,545,1.46],[755,617,.78],24],
 [8,[417,164,1.51],[326,108,0.96],17.1],
 [9,[996,399,1.5],[1014,340,1.13],15.5],
 [10,[236,392,1.5],[148,343,0.95],16.9],
 [11,[205,66,1.51],[121,141,0.96],16.9],
 [12,[948,87,1.5],[1013,192,1],17.1],
 [13,[430,319,1.4],[371,384,.4],36],
 [14,[525,579,1.39],[572,577,1.09],24],
 [15,[353,478,1.49],[452,554,1.05],19.8],
 [16,[710,536,.99],[642,505,.796],28],
 [17,[691,545,1.14],[784,480,.72],28],
 [18,[972,557,1.32],[998,661,.73],27],
 [19,[359,427,1.09],[456,388,1.015],23.75],
 [20,[866,365,1.55],[710,527,1.03],23.1],
 [21,[652,385,1.34],[771,524,.92],24],
 [22,[596,408,1.29],[550,322,.59],24],
 [23,[374,305,1.26],[291,381,1.13],23.5],
 [24,[546,551,1.735],[502,551,.99],27],
 [25,[563,564,1.425],[550,626,.89],21.5],
 [26,[104,78,1.29],[151,47,1.02],28],
 [27,[968,97,1.36],[922,47,1.11],29],
 [28,[781,181,1.52],[806,296,1.04],17.6],
];
const roomOrder=design.rooms.map(r=>r.view);
rooms.sort(([a],[b])=>roomOrder.indexOf(a)-roomOrder.indexOf(b));
const nightCameras=new Map([
 [5,[5,[928,549,1.5],[1052,512,1.02],18.4]],
 [6,[6,[574,519,1.52],[520,570,1.09],16.6]],
 [2,[2,[455,302,1.5],[326,388,1],17.4]],
 [4,[4,[826,551,1.54],[691,485,0.99],17.8]]
]);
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
 const options=interactive?(inside?rooms.map(([id])=>views[id]):views):images;
 picker.replaceChildren(...options.map((v,i)=>new Option(interactive?t(v[0],v[1]):t(v[1],v[2]),i)));
 current();
}
picker.onchange=()=>{
 const i=picker.selectedIndex;
 if(!interactive)setImage(i);
 else if(inside)setSeat(i);
 else setView(i);
 picker.blur();
};
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('#more'))$('more').open=false;
},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('more').open=false});
function current(){
 const selection=interactive?(inside?rooms[seat][0]:viewIndex):images[imageIndex][3];
 const ix=interactive?(inside?seat:viewIndex):imageIndex;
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
 if($('lightCompare').hidden){
  $('compare').hash='overview';
  return;
 }
 const night=(interactive?evening:isEvening(images[imageIndex]))&&active.evening;
 const compareURL=new URL($('lightCompare').href);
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
  const target=mode==='smooth'?(still?900000:240000):
   mode==='detail'?(still?3800000:1000000):
   still?2400000:[520000,360000,255000][level];
  const cap=still?(mode==='detail'?1.8:1.6):1.15;
  const sample=still&&mode!=='smooth'?(mode==='detail'?1.6:1.3):1;
  const ratio=Math.min(Math.max(window.devicePixelRatio||1,sample),cap,Math.sqrt(target/(width*height)));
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
 const mask=document.createElement('canvas');mask.width=2;mask.height=128;
 const ctx=mask.getContext('2d'),fade=ctx.createLinearGradient(0,0,0,128);
 for(let i=0;i<=16;i++)fade.addColorStop(i/16,'rgba(255,255,255,'+((1-i/16)**2.6)+')');
 ctx.fillStyle=fade;ctx.fillRect(0,0,2,128);
 const wash=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(mask),color:0xffda9c,
   side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});
 wash.map.flipY=false;
 root.traverse(o=>{
  if(/^(WallsUpper|WindowsUpper|DoorsUpper|HighLights)/i.test(o.name))upper.push(o);
  if(/^(CutCaps|WallCaps|CapsLow|LowCaps|WallCut)/i.test(o.name))cap.push(o);
  if(Number.isFinite(o.userData.openAngle))sashes.push(o);
  if(!o.isMesh)return;
  if(o.material?.name==='glow')o.material=wash;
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
 root.updateMatrixWorld(true);
 const outlook=makeOutlook({THREE,scene,renderer});
 const doors=makeDoors({THREE,root,plan,eye});
 const windows=makeCasements(THREE,sashes);
 const lamps=makeLamps({THREE,root,eye,scene,px,materials,wash});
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
 const walk=setupWalk({canvas,eye,active:()=>interactive&&inside,draw,go:id=>setSeat(rooms.findIndex(r=>r[0]===id))});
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
  cache=await caches.open('milano-house:walk');
  const hit=await cache.match(url);
  if(hit)return await hit.arrayBuffer();
 }catch{}
 const r=typeof __WALK_PACK__!=='undefined' && __WALK_PACK__
   ? await walkResponse(url,JSON.parse(__WALK_PACK__),n=>status(t('正在加载 3D · ','Loading 3D · ')+n+'%'))
   : await fetch(url,{cache:'force-cache'});
 if(!r.ok)throw Error('3D '+r.status);
 const length=Number(r.headers.get('content-length'));
 const reader=r.body.getReader(),parts=[];
 let total=0;
 for(;;){
  const {value,done}=await reader.read();if(done)break;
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
  ({plan,THREE,readShade,makeCasements,makeDoors,makeOutlook,makeLamps,makeControls,roomAt,setupWalk,indoorVisibility,movementIndices,EffectComposer,RenderPass,GTAOPass,OutputPass,OrbitControls,GLTFLoader,MeshoptDecoder}=lib);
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
