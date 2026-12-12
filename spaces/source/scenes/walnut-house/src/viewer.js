// The photo gallery stays independent of Three.js on the network.
let plan,THREE,setupWalk,indoorVisibility,movementIndices,EffectComposer,RenderPass,GTAOPass,OutputPass,OrbitControls,GLTFLoader,MeshoptDecoder;
const revision='lighting-07';
function asset(file){return window.HOUSE_FILES?.[file]||('./'+file+'?v='+revision)}
const $ = id => document.getElementById(id);
const t = (zh,en) => window.ArchiveLang?.t(zh,en) ?? zh;
const quality=$('quality'),preference='walnut-house:quality';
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
const images=[
 ['cover.webp','全屋鸟瞰','Overview',0],
 ['plan.webp','正俯视','Plan',1],
 ['living.webp','左厅 · 家庭起居','Family room',2],
 ['east.webp','右厅 · 音乐阅读','Music room',4],
 ['evening.webp','左厅 · 晚灯','Family · Evening',2],
 ['listening.webp','右厅 · 晚灯','Music · Evening',4],
 ['cinema.webp','沙发看电视','TV from the sofa',19],
 ['stereo.webp','书墙与茶桌','Library & tea',20],
 ['studio.webp','双人阅读区','Reading for two',21],
 ['chair.webp','皮椅与脚凳','Lounge chair & ottoman',17],
 ['records.webp','黑胶唱机','Record player',16],
 ['tea.webp','窗边茶桌','Tea nook',7],
 ['detail.webp','胡桃木茶几','Coffee table',13],
 ['dining.webp','餐厅与藤编椅','Dining & cane chairs',3],
 ['kitchen.webp','厨房','Kitchen',6],
 ['prep.webp','灶台备菜','At the hob',24],
 ['sink.webp','窗边水槽','By the sink',25],
 ['pantry.webp','咖啡角与冰箱','Coffee & pantry',14],
 ['supper.webp','厨房 · 晚灯','Kitchen · Evening',6],
 ['laundry.webp','洗衣区','Laundry',15],
 ['sw.webp','1 · 斜窗客房','1 · Guest room',10],
 ['nw.webp','2 · 画室卧室','2 · Art room',11],
 ['bedroom.webp','3 · 写作卧室','3 · Writing room',8],
 ['ne.webp','4 · 梳妆卧室','4 · Vanity bedroom',12],
 ['bay.webp','5 · 折窗主卧','5 · Bay suite',5],
 ['nightbay.webp','主卧 · 晚灯','Suite · Evening',5],
 ['reading.webp','折窗阅读角','Reading nook',18],
 ['easel.webp','窗边画台','Painting desk',26],
 ['vanity.webp','胡桃木梳妆台','Walnut vanity',27],
 ['bathroom.webp','卫浴','Bathroom',9],
 ['credenza.webp','长虹玻璃餐边柜','Reeded glass sideboard',22],
 ['lamp.webp','蘑菇台灯','Mushroom lamp',23]
];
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
 ['咖啡角与冰箱','Coffee & pantry',[11.82,.82,10.65],[-1,1.5,.6],3.7,3.65],
 ['洗衣区','Laundry',[8.76,.7,11.03],[-.64,1.65,-1],3.85,3.45],
 ['唱片柜','Record player',[12.72,1.17,9.89],[1,.35,.31],3.4,2.9],
 ['皮椅与脚凳','Lounge chair & ottoman',[15.05,.46,10.48],[-1,1.42,.4],3.28,2.95],
 ['折窗阅读角','Reading nook',[20.05,.48,12.42],[-.2,1.4,-1],3.42,2.8],
 ['沙发看电视','TV from the sofa',[9.01,.76,7.68],[-1,.86,.23],4.3,3.24],
 ['书墙与茶桌','Library & tea',[14.33,.7,10.78],[1,1.42,-.6],7.1,6.3],
 ['双人阅读区','Reading for two',[15.32,.46,9.87],[-.8,1.39,-1],5.3,4.9],
 ['长虹玻璃餐边柜','Reeded glass sideboard',[10.74,.54,6.1],[.38,1.52,1],3.08,2.34],
 ['蘑菇台灯','Mushroom lamp',[5.47,.64,5.37],[1,1.19,-.44],1.49,1.32],
 ['灶台备菜','At the hob',[9.83,.94,10.88],[1,1.38,-.1],2.2,2.06],
 ['窗边水槽','By the sink',[10.79,.89,12.36],[.49,1.28,-1],2.78,2.3],
 ['窗边画台','Painting desk',[.74,.86,3.52],[.62,1.52,-1],2.45,2.36],
 ['胡桃木梳妆台','Walnut vanity',[17.95,.71,1.05],[1,1.46,.66],2.75,2.56]
];
// Interior cameras use the same pixel coordinates and focal lengths as the rendered plates.
const rooms = [
 [2,[452,269,1.32],[313,376,1.02],23.5],
 [3,[684,365,1.37],[537,413,.922],23.8],
 [4,[865,478,1.42],[683,517,1.02],21.8],
 [5,[928,597,1.45],[1031,515,.96],25],
 [6,[582,512,1.46],[520,588,1.01],20.5],
 [7,[700,586,1.28],[790,636,.74],25],
 [8,[413,158,1.39],[318,113,.99],23.5],
 [9,[996,407,1.29],[1017,340,1.15],15.5],
 [10,[125,307,1.4],[226,382,.93],22.5],
 [11,[203,62,1.4],[109,163,.96],23],
 [12,[944,168,1.44],[1038,112,.98],22],
 [13,[433,304,1.43],[359,347,.46],35],
 [14,[525,579,1.39],[603,550,1.09],20],
 [15,[365,487,1.28],[460,565,.92],22.6],
 [16,[710,536,.99],[642,505,.796],28],
 [17,[670,569,.874],[758,534,.42],26],
 [18,[977,538,1.23],[995,638,.96],24],
 [19,[313,428,1.09],[456,388,1.015],23.75],
 [20,[866,365,1.55],[710,527,1.03],23.1],
 [21,[652,385,1.34],[771,524,.92],24],
 [22,[594,416,1.29],[550,322,.59],24],
 [23,[356,256,1.07],[290,286,.702],43],
 [24,[546,551,1.735],[502,551,.99],27],
 [25,[576,564,1.425],[550,626,.89],21.5],
 [26,[102,124,1.24],[60,196,1.08],29],
 [27,[992,137,1.36],[900,69,1.12],31]
];
// Place the two principal rooms next to each other in both navigation modes.
const roomOrder=[2,4,21,17,13,23,3,22,19,20,16,7,6,24,25,14,15,10,11,26,8,12,27,5,18,9];
rooms.sort(([a],[b])=>roomOrder.indexOf(a)-roomOrder.indexOf(b));
const nightCameras=new Map([
 [5,[5,[941,545,1.235],[1086,520,1.162],28]],
 [6,[6,[578,516,1.32],[511,578,1.05],24]],
 [2,[2,[458,309,1.29],[302,378,1.22],19.7]],
 [4,[4,[834,584,1.345],[691,518,1.035],21.1]]
]);
const isEvening=img=>['evening.webp','listening.webp','supper.webp','nightbay.webp'].includes(img[0]);
function plateFor(id){
 const ix=images.findIndex(img=>img[3]===id && isEvening(img)===(evening&&nightCameras.has(id)));
 if(ix!==-1)imageIndex=ix;
}
const px=([x,z,h])=>new THREE.Vector3((x-24)/48.775,h,(z-23.5)/48.775);
let inside=false,seat=0;
const focusImage=new Map(images.map(([file],i)=>['#'+file.replace(/\.webp$/,''),i]));
for(const [key,name] of Object.entries({overview:'cover',family:'living',music:'east',bedrooms:'sw'})){
 focusImage.set('#'+key,focusImage.get('#'+name));
}
const startKey=location.hash.replace(/-3d$/,'');
let imageIndex=focusImage.get(startKey)??focusImage.get('#evening'),viewIndex=0,interactive=false,loading=false,low=true,opened=false,evening=false,viewer,loadError=false;
if(window.HOUSE_FILES)$('download').addEventListener('click',()=>{$('download').href=asset('model.glb')},{once:true});
else $('download').href=asset('model.glb');
if(window.HOUSE_FILES || location.protocol==='file:') $('archive').hidden=true;
function windowText(){
 $('slideText').textContent=opened?t('合上窗','Close windows'):t('向外开窗','Open outwards');
 $('slide').setAttribute('aria-pressed',String(opened));
}
function labelMode(){
 windowText();
 $('modeText').textContent=interactive?t('返回效果图','View renders'):loading?t('加载中…','Loading…'):t('进入 3D','Enter 3D');
 $('mode').disabled=loading;
 $('cube').toggleAttribute('hidden',interactive);
 $('interior').setAttribute('aria-pressed',String(inside));
 $('eyeLabel').textContent=inside?t('返回鸟瞰','Back to orbit'):t('自由行走','Walk inside');
 $('wallHeight').hidden=inside;
 $('roam').hidden=!interactive||!inside;
 $('hint').textContent=inside?t('方向键移动 · Q / E 转头 · 复位回到起点','Arrows to move · Q / E to turn · Reset to return'):t('拖动旋转 · 滚轮或双指缩放','Drag to orbit · Scroll or pinch to zoom');
 canvas.setAttribute('aria-label',inside?t('WASD、方向键或摇杆行走。拖动或按 Q、E 转头。','Walk with WASD, arrows or joystick. Drag or use Q and E to turn.'):t('住宅三维模型。拖动旋转，滚轮缩放，按方向键平移。','Interactive home. Drag to orbit, scroll to zoom, use the arrow keys to pan.'));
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
const shortcuts=[...document.querySelectorAll('[data-room]')];
for(const btn of shortcuts)btn.onclick=()=>{
 const ix=focusImage.get('#'+btn.dataset.room),id=images[ix][3];
 if(!interactive)setImage(ix);
 else if(inside)setSeat(rooms.findIndex(r=>r[0]===id));
 else setView(id);
};
function current(){
 const selection=interactive?(inside?rooms[seat][0]:viewIndex):images[imageIndex][3];
 for(const b of shortcuts)b.setAttribute('aria-pressed',String(images[focusImage.get('#'+b.dataset.room)][3]===selection));
 const ix=interactive?(inside?seat:viewIndex):imageIndex;
 const buttons=[...$('options').children];
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(ix===i)));
 $('counter').textContent=String(ix+1).padStart(2,'0')+' / '+String(buttons.length).padStart(2,'0');
 const bar=$('options'), b=buttons[ix];
 if(b&&bar.scrollWidth>bar.clientWidth){
  const delta=b.getBoundingClientRect().left-bar.getBoundingClientRect().left;
  if(delta<0||delta+b.offsetWidth>bar.clientWidth)bar.scrollLeft+=delta-(bar.clientWidth-b.offsetWidth)/2;
 }
 const match=images.find(img=>img[3]===selection&&isEvening(img));
 $('lightCompare').hash=match?match[0].replace('.webp',''):'evening';
 const [,zh,en]=images[imageIndex];
 plate.alt=t(zh+'效果图',en+' rendering');
}
// Keep the selected room visible when the multi-row selector becomes a mobile strip.
new ResizeObserver(current).observe($('options'));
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
  plateFor(id);
 }else if(!is3D&&interactive){
  plateFor(viewIndex);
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
async function setup(renderer,root,background,associations,sourceSize){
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
 // The browser mesh uses quantized positions. Derive the lid from the drawing.
 const polygon=new THREE.Shape(plan.footprint.map(([x,z])=>new THREE.Vector2(x/1000,-z/1000)));
 const lid=new THREE.Mesh(new THREE.ShapeGeometry(polygon).rotateX(-Math.PI/2),
  new THREE.MeshStandardMaterial({color:0xfffdf7,roughness:1,side:THREE.DoubleSide}));
 lid.position.y=2.8;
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
   still?1800000:[520000,360000,255000][level];
  const cap=still?(mode==='detail'?1.8:1.6):1.15;
  const ratio=Math.min(window.devicePixelRatio||1,cap,Math.sqrt(target/(width*height)));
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
 // Only actual fixtures emit light. All positions are fixed to the floor plan.
 // Use a constant number of lights so walking never recompiles a material.
 const fixtures=[
  // Bookcase, floor lamp by the reading chair, tea table.
  [646,513,1.05,.122,1.14],[645,560,1.83,.075,.88],[645,466,1.71,.084,.96],
  [773.62,447.39,1.25,.36,2.05],[778,631,1.58,.3,1.76],
  // Family room, dining table, buffet.
  [290,286,.71,.096,1.05],[287,455.5,1.28,.42,2.15],
  [544,420,1.62,.42,2.12],[591,321,1.14,.047,.8],
  // Kitchen hood, cutting board, coffee station.
  [509,561,1.59,.55,1.57],[508,535,1.38,.245,1.18],[591,578,1.34,.07,.94],
  // Bedside pendants, sconces and shaded lamps.
  [250.55,315.65,.72,.13,1.22],[239.7,411.45,.72,.13,1.22],
  [168,190,.99,.19,1.35],[285.5,150,.958,.21,1.48],[271.2,70.1,.827,.084,.93],
  [1081,68.5,1.04,.12,1.3],[1081,180.5,1.04,.12,1.3],
  [1073.8,467.85,1.04,.21,1.61],[1073.8,574.35,1.04,.21,1.61]
 ].map(([x,z,h,power,reach])=>({p:px([x,z,h]),power,reach}));
 // Keep a small local pool. Sources fade to zero before leaving the pool.
 const bulbs=Array.from({length:10},()=>new THREE.PointLight(0xffd69e,0,1,1.65));
 function updateLamps(){
  if(!evening||!inside)return;
  for(const f of fixtures)f.dist=f.p.distanceToSquared(eye.position);
  fixtures.sort((a,b)=>a.dist-b.dist);
  const rear=Math.min(64,fixtures[bulbs.length].dist);
  bulbs.forEach((lamp,i)=>{
   const f=fixtures[i];
   lamp.position.copy(f.p);lamp.distance=f.reach;
   lamp.intensity=f.power*(1-THREE.MathUtils.smoothstep(f.dist,rear*.68,rear));
  });
 }
 scene.add(light,light.target,diffuse,...bulbs);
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
 function rest(){
  if(!interactive||raf||walk.inMotion||document.hidden||!width||!height)return;
  lastFrame=slow=0;
  const resized=resolution(true);
  if(quality.value==='detail'&&highQuality)refine();
  else if(resized||reduced)renderer.render(scene,inside?eye:camera);
  reduced=false;
 }
 function paint(now){
  if(!interactive||!width||!height){raf=0;return}
  if(inside)walk.advance(now);
  sampleTime(now);resolution(false);
  if(inside){walk.paint();updateLamps()}
  // Retain all geometry whenever the sun's shadow map needs rebuilding.
  const cull=inside&&!renderer.shadowMap.needsUpdate;
  if(cull)visibility.hide(eye);
  reduced=!!swapIndices&&quality.value!=='detail'&&!renderer.shadowMap.needsUpdate;
  if(reduced)swapIndices(true);
  try{renderer.render(scene,inside?eye:camera)}
  finally{if(reduced)swapIndices(false);if(cull)visibility.restore();raf=0}
  if(inside&&walk.inMotion)draw();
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
  const room=rooms[seat];
  return evening&&nightCameras.has(room[0])?nightCameras.get(room[0]):room;
 }
 function lookAtSeat(){
  walk.reset();
  fingers.clear();
  const [,from,to]=activeRoom();
  eye.position.copy(px(from));eye.zoom=1;
  eye.lookAt(px(to));
  resize();draw();
 }
 function setInterior(){
  walk.reset();orbit.enabled=!inside;
  fingers.clear();style();resize();
 }
 canvas.addEventListener('pointerdown',e=>{
  if(!inside)return;
  canvas.focus({preventScroll:true});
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
 const walk=setupWalk({canvas,eye,active:()=>interactive&&inside,draw});
 let shadowUpper;
 function style(interior=inside){
  for(const o of upper)o.visible=interior||!low;
  for(const o of cap)o.visible=!interior&&low;
  lid.visible=bounce.visible=interior;
  scene.background=(interior&&background)||null;
  renderer.setClearColor(interior?0xfffdf7:0xedeae3);
  scene.environmentIntensity=evening?(interior?.054:.095):.66;
  scene.backgroundIntensity=evening?.09:1.7;
  light.intensity=evening?(interior?.08:.145):2.2;
  fill.intensity=evening?(interior?.051:.12):.75;
  diffuse.intensity=evening?(interior?.14:.36):1.05;
  bounce.intensity=evening?.39:.54;
  bounce.color.setHex(evening?0xffdbb1:0xfff9ef);
  for(const bulb of bulbs)bulb.visible=interior&&evening;
  wash.opacity=interior&&evening?.14:0;
  for(const m of materials){
   if(m.name==='light')m.emissiveIntensity=evening?.45:.035;
   if(m.name==='Milk glass')m.emissiveIntensity=evening?.41:.045;
   if(m.name==='Warm flax pleats'||(m.name==='linen'&&m.emissive?.r>0))m.emissiveIntensity=evening?.22:.025;
   if(m.name==='Buffet concealed glow')m.emissiveIntensity=evening?1.4:.08;
   if(m.name==='cove')m.emissiveIntensity=evening?.62:0;
  }
  const upperShown=interior||!low;
  if(shadowUpper!==upperShown){shadowUpper=upperShown;renderer.shadowMap.needsUpdate=true}
  draw();
 }
 let slideFrame=0,progress=0;
 function swing(){
  cancelAnimationFrame(slideFrame);
  const start=performance.now(),from=progress,to=opened?1:0;
  const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:730;
  function step(time){
   const u=duration?THREE.MathUtils.clamp((time-start)/duration,0,1):1;
   progress=from+(to-from)*u*u*(3-2*u);
   for(const s of sashes)s.rotation.y=s.userData.openAngle*progress;
   if(u<1)slideFrame=requestAnimationFrame(step);
   else renderer.shadowMap.needsUpdate=true;
   draw();
  }
  slideFrame=requestAnimationFrame(step);
 }
 new ResizeObserver(resize).observe(stage);
 // Compile the initial light configuration while the current still is visible.
 const startInside=viewIndex>=2;
 style(startInside);
 if(renderer.extensions.has('KHR_parallel_shader_compile')){
  await renderer.compileAsync(scene,startInside?eye:camera);
 }
 return {fit,resize,zoom,style,swing,setInterior,lookAtSeat,qualityChanged};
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
 windowText();viewer?.swing();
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
  cache=await caches.open('walnut-house:walk');
  const hit=await cache.match(url);
  if(hit)return await hit.arrayBuffer();
 }catch{}
 const r=await fetch(url,{cache:'force-cache'});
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
 viewIndex=images[imageIndex][3];
 evening=isEvening(images[imageIndex]);
 if(viewer){show(true);return}
 loadError=false;loading=true;translate();
 let renderer;
 try{
  const request=readModel();
  const engine=import('./engine.js');
  const [lib,bytes]=await Promise.all([engine,request]);
  ({plan,THREE,setupWalk,indoorVisibility,movementIndices,EffectComposer,RenderPass,GTAOPass,OutputPass,OrbitControls,GLTFLoader,MeshoptDecoder}=lib);
  renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const [file,environment]=await Promise.all([loader.parseAsync(bytes,''),new THREE.TextureLoader().loadAsync(asset('terrace.jpg')).catch(()=>null)]);
  if(renderer.getContext().isContextLost())throw Error('WebGL context lost');
  viewIndex=images[imageIndex][3];
  evening=isEvening(images[imageIndex]);
  status(t('正在准备光照…','Preparing the lighting…'));
  viewer=await setup(renderer,file.scene,environment,file.parser.associations,bytes.byteLength);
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
