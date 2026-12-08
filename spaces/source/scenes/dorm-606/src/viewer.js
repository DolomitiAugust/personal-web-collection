import { bathroomDoor } from './bath-door.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makeBeds } from './beds.js';
import { makeFurniture } from './furniture.js';
import { makeRoom } from './room.js';
import { makeBalcony } from './balcony.js';
import { makeBathroom } from './bathroom.js';
import { makeWalk } from './walk.js';
import { drawNotebookPlan } from './notebook-plan.js';

const icons = {
  notebook: '<path d="M3 4h8c2 0 3 1 3 2v15c-1-2-2-2-4-2H3z M14 6c0-1 1-2 3-2h5v15h-5c-1 0-2 0-3 2 M6 8h4 M6 11h4"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5 M4 16v5h16v-5"/>',
  arrow: '<path d="M3 12h17m-6-6 6 6-6 6"/>',
  chevron: '<path d="m5 9 7 6 7-6"/>',
  pencil: '<path d="m4 16 12-12 4 4L8 20l-5 1z M14 6l4 4"/>',
  external: '<path d="M6 18 18 6 M7 6h11v11"/>',
  walk: '<circle cx="14" cy="4" r="2"/><path d="m7 13 2-4 4-1 2 4 4 1 M12 9l-2 7-4 5 M10 16l5 1 2 5"/>',
  plus: '<path d="M12 5v14 M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  reset: '<path d="M4 11a8 8 0 1 1 2 6 M4 5v6h6"/>',
  expand: '<path d="M4 9V4h5 M15 4h5v5 M20 15v5h-5 M9 20H4v-5"/>',
  drag: '<path d="M8 13V7a1.4 1.4 0 0 1 2.8 0v5-8a1.4 1.4 0 0 1 2.8 0v8-6a1.4 1.4 0 0 1 2.8 0v6-3a1.4 1.4 0 0 1 2.8 0v5c0 4-2 7-6 7-3 0-4-1-6-4l-3-4a1.6 1.6 0 0 1 2.3-2z"/>'
};
function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24">' + icons[name] + '</svg>';
}
document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
const views = [
  { id: 'overview', name: '空间总览', eye: [-6.0, 6.7, 5.8], look: [0, 0.80, 0.43], fov: 38 },
  { id: 'aisle', name: '中央过道', eye: [-0.02, 1.58, 1.39], look: [0, 1.26, -2.35], fov: 77, inside: true },
  { id: 'left', name: '左侧书桌', eye: [-0.45, 1.34, -0.96], look: [-1.07, 1.16, -2.47], fov: 66, minHorizontalFov: 49, inside: true },
  { id: 'right', name: '右侧书桌', eye: [-0.18, 1.22, -1.45], look: [1.23, 1.12, -1.41], fov: 73, minHorizontalFov: 52, inside: true },
  { id: 'bed-end', name: '黑帘床尾', eye: [0.27, 1.43, -2.05], look: [-0.97, 0.78, -0.53], fov: 61, minHorizontalFov: 52, inside: true },
  { id: 'glass', name: '面向阳台', eye: [0.02, 1.54, -1.37], look: [0, 1.34, 1.68], fov: 73, inside: true },
  { id: 'balcony', location: '阳台视角', name: '阳台洗漱区', eye: [.21, 1.51, 2.12], look: [1.04, 1.07, 3.04], fov: 82, inside: true },
  { id: 'balcony-return', location: '阳台视角', name: '阳台回望', eye: [.23, 1.29, 3.19], look: [.31, 1.065, 1.63], fov: 82, minHorizontalFov: 65, inside: true },
  { id: 'vanity', location: '阳台视角', name: '洗手台近看', eye: [.29, 1.34, 2.89], look: [1.32, .88, 2.91], fov: 49, minHorizontalFov: 63, inside: true },
  { id: 'bath', name: '卫生间', eye: [0.09, 1.55, 3.09], look: [-1.08, 1.24, 3.40], fov: 81, inside: true },
  { id: 'entrance', location: '走廊视角', name: '走廊侧入口', eye: [.02, 1.35, -4.69], look: [.13, 1.16, -3.18], fov: 73, minHorizontalFov: 73, exterior: true },
  { id: 'plan', name: '俯看布局', eye: [0, 10.9, 0.46], look: [0, 0.2, 0.45], fov: 39 }
];
const fieldNotes = {
  overview: '两张床沿过道相对摆放。灰门一端是书桌，另一端的玻璃门通向阳台。',
  aisle: '从阳台一端看向灰门，黑帘床与星纹床分列过道两侧。',
  entrance: '从走廊看，灰门退在左侧的门洞里，弯把手靠门扇右边。右侧的深色横窗嵌在外墙中，门牌位于窗的左下方。',
  plan: '俯看能辨认两张书桌的朝向。右桌顺着长墙，左桌背靠灰门所在的墙。',
  left: '两扇柜门敞开，粉毛巾搭在左门衣架上。柜内的白色层架隔出上下两层，显示器底座下垫着绿白包装。',
  right: '右桌靠着蓝帘床。大小两台风扇并排立在搁板左端。合盖笔记本后露出粉色鼠标，透明水瓶和眼镜分居桌面两侧。',
  'bed-end': '黑布的横折痕延伸到床侧，下缘盖住一部分木板。灰纱一侧松、一侧紧，浅色包边一直绕到床脚。',
  glass: '从两床之间望向阳台，玻璃门向外打开，门后的浅色帘可以收拢。',
  balcony: '面朝栏杆，左手的长镜沿黑石台面延伸。两根吊杆支撑晾衣杆，靠窗还有一条独立的帘轨。',
  'balcony-return': '从栏杆边回看，玻璃门在左，带横档的纱窗在右。白色洗衣盆放在橙色箱子上，箱子下面是方腿凳。',
  vanity: '镜前有两把电动牙刷，一把立在米色杯里，一把横搁在蓝灰色杯上。台面下的两个浅盆收着衣物，银色排水软管弯向地面。',
  bath: '卫生间入口靠外栏杆，门向里开，给阳台一侧留出通道。'
};
const viewOrder = ['overview','aisle','plan','left','bed-end','right','glass','balcony','bath','entrance','balcony-return','vanity'];
const details = [
  { id:'left', letter:'A', point:[-1.07,1.73,-2.49], offset:[-48,-29] },
  { id:'bed-end', letter:'B', point:[-.89,.71,-1.14], offset:[-55,35] },
  { id:'right', letter:'C', point:[1.22,1.75,-1.41], offset:[41,-29] },
  { id:'balcony', letter:'D', point:[1.265,.865,3.115], offset:[-41,30] },
  { id:'entrance', letter:'E', point:[.81,2.02,-3.18], offset:[48,-37] },
  { id:'balcony-return', letter:'F', point:[.40,1.56,1.645], offset:[-43,-35] }
];
const byId = id => document.getElementById(id);
const stage = byId('stage');
const canvas = byId('model');
const viewButtons = views.map(view => {
  const button = document.createElement('button');
  button.className = 'view-button';
  button.textContent = view.name;
  button.setAttribute('aria-pressed', 'false');

  return button;
});
viewOrder.forEach(id => byId('views').append(viewButtons[views.findIndex(view=>view.id===id)]));
const planPane=byId('plan-pane');
const narrowPage=matchMedia('(max-width:730px)');
function fitPlanPane() { planPane.open=!narrowPage.matches; }
fitPlanPane();
narrowPage.addEventListener('change',fitPlanPane);
if (matchMedia('(pointer: coarse)').matches) byId('gesture').lastElementChild.textContent = '单指旋转 · 双指缩放或平移';
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!document.fullscreenEnabled) byId('fullscreen').hidden = true;

function fallback() {
  stage.classList.add('unavailable');
  byId('fallback').hidden = false;
  viewButtons.forEach(button => { button.disabled = true; });
  byId('mode-name').textContent = '模型预览';
  document.querySelector('.drawing-key').hidden = true;
  byId('gesture').hidden = true;
  byId('door-toggle').hidden = true;
  planPane.hidden = true;
}
let renderer;
try {
  renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'});
} catch { fallback(); }
if (renderer) start(renderer);

function start(renderer) {
  const scene = new THREE.Scene();
  renderer.setClearColor(0xf1f2eb, 0);
  const room = makeRoom();
  const balconyLeaf=room.frontWall.getObjectByName('Outward-open glass balcony door');
  const balconyCurtain=room.frontWall.getObjectByName('Balcony door curtain');
  const openAngle=balconyLeaf.rotation.y;
  const doorToggle=byId('door-toggle');
  let doorClosed=false;
  function setDoorPose(closed) {
    balconyLeaf.rotation.y=closed ? 0 : openAngle;
    balconyCurtain.morphTargetInfluences[0]=closed ? 1 : 0;
  }
  function showDoor(closed) {
    doorClosed=closed;setDoorPose(closed);
    doorToggle.textContent=closed ? '打开玻璃门' : '合上玻璃门';
  }
  doorToggle.addEventListener('click',()=>{showDoor(!doorClosed);invalidate();});
  const balcony = makeBalcony();
  const bath = makeBathroom();
  const model = new THREE.Group();
  model.name = 'Dormitory';
  model.add(room.group, makeBeds(), makeFurniture(), balcony.group, bath.group);
  scene.add(model);
  // Low sections preserve the outline of the door when looking into the cutaway.
  const bathCut = new THREE.Group();
  const cutMaterial = new THREE.MeshStandardMaterial({color:0xc3c5be,roughness:.86});
  const cutDoor = new THREE.MeshStandardMaterial({color:0x475054,roughness:.6});
  function cutSegment(x1,z1,x2,z2,thickness,mat,height) {
    const piece = new THREE.Mesh(new THREE.BoxGeometry(thickness,height,Math.hypot(x2-x1,z2-z1)),mat);
    piece.position.set((x1+x2)/2,height/2,(z1+z2)/2);
    piece.rotation.y = Math.atan2(x2-x1,z2-z1); piece.receiveShadow = true;
    bathCut.add(piece);
  }
  cutSegment(-.46,1.62,-.46,bathroomDoor.start,.053,cutMaterial,.28);
  cutSegment(-.46,bathroomDoor.end,-.46,3.72,.053,cutMaterial,.28);
  cutSegment(bathroomDoor.hingeX,bathroomDoor.hingeZ,bathroomDoor.tipX,bathroomDoor.tipZ,.032,cutDoor,.26);
  scene.add(bathCut);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.8));
  const generator = new THREE.PMREMGenerator(renderer);
  const studio = new RoomEnvironment();
  const reflection = generator.fromScene(studio, 0.045);
  scene.environment = reflection.texture;
  scene.environmentIntensity = 0.25;
  studio.dispose(); generator.dispose();

  const sky = new THREE.HemisphereLight(0xfffbef, 0xb4aea2, 1.95);
  const sun = new THREE.DirectionalLight(0xfff1da, 2.1);
  sun.position.set(3, 8, 4);
  sun.castShadow = true;
  const shadow = sun.shadow;
  shadow.mapSize.set(2048, 2048);
  Object.assign(shadow.camera, {left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: 0.15, far: 19});
  shadow.camera.updateProjectionMatrix();
  shadow.normalBias = 0.012;
  shadow.bias = -0.00015;
  const fill = new THREE.DirectionalLight(0xe2efff, 0.63);
  fill.position.set(-4, 3, -2);
  const interiorLight = new THREE.PointLight(0xfffaec, 11, 8, 2);
  interiorLight.position.set(0, 2.51, 0.32);
  const bathroomLight = new THREE.PointLight(0xfff5e3, 4.8, 3.2, 2);
  bathroomLight.position.set(-1.00, 2.37, 2.68);
  scene.add(sky, sun, fill, interiorLight, bathroomLight);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), new THREE.ShadowMaterial({color:0x465449, opacity:0.14}));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.145;
  ground.receiveShadow = true;
  scene.add(ground);

  const camera = new THREE.PerspectiveCamera(37, 1, 0.025, 110);
  const controls = new OrbitControls(camera, canvas);
  controls.maxPolarAngle = Math.PI * 0.493;
  controls.minDistance = 0.17;
  controls.maxDistance = 25;
  controls.enableDamping = true;
  controls.dampingFactor = 0.12;
  controls.listenToKeyEvents(canvas);
  let active = 0, flight = null, frameId = 0;
  function invalidate() {
    if (!frameId) frameId = requestAnimationFrame(render);
  }
  controls.addEventListener('change', invalidate);
  controls.addEventListener('start', () => { flight = null; canvas.focus({preventScroll:true}); invalidate(); });
  function pose(i) {
    const v = views[i], eye = new THREE.Vector3(...v.eye), look = new THREE.Vector3(...v.look);
    if (!v.inside && !v.exterior) {
      const outward = eye.clone().sub(look).normalize();
      const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),outward).normalize();
      const up = new THREE.Vector3().crossVectors(outward,right);
      const halfTan = Math.tan(THREE.MathUtils.degToRad(v.fov/2));
      let distance = 0;
      for (const x of [-1.64,1.64]) for (const y of [-0.13,2.89]) for (const z of [-2.9,3.79]) {
        const p = new THREE.Vector3(x,y,z).sub(look);
        const across = Math.abs(p.dot(right)) / camera.aspect;
        const height = Math.abs(p.dot(up));
        distance = Math.max(distance, p.dot(outward)+1.12*Math.max(across,height)/halfTan);
      }
      eye.copy(look).addScaledVector(outward,distance);
    }
    let fov = v.id==='bath' && camera.aspect < 0.85 ? 102 : v.fov;
    if (v.minHorizontalFov) {
      const halfWidth = Math.tan(THREE.MathUtils.degToRad(v.minHorizontalFov / 2));
      const portraitFov = 2 * THREE.MathUtils.radToDeg(Math.atan(halfWidth / camera.aspect));
      fov = Math.max(fov, Math.min(110, portraitFov));
    }
    return {eye, look, fov};
  }
  const normalHint = byId('gesture').lastElementChild.textContent;
  const walk = makeWalk({canvas, camera, onMove:invalidate, onExit:() => applyView(active,false)});
  function walkUI(enabled) {
    controls.enabled = !enabled;
    byId('walk-toggle').setAttribute('aria-pressed', String(enabled));
    byId('walk-toggle').lastElementChild.textContent = enabled ? '退出走动' : '自由走动';
    byId('walk-pad').hidden = !enabled;
    byId('gesture').lastElementChild.textContent = enabled ? '拖动环视 · 方向键或下方按钮走动' : normalHint;
    byId('zoom-in').disabled = byId('zoom-out').disabled = enabled;
  }
  byId('walk-toggle').onclick = () => {
    if (walk.active) { applyView(active, false); return; }
    flight = null;
    showDoor(false);doorToggle.hidden=true;
    let v = views[active];
    if (!v.inside) v = views[1];
    // Start in the open aisle or at the doorway selected by the visitor.
    const e = new THREE.Vector3(...v.eye), l = new THREE.Vector3(...v.look);
    walkUI(true); camera.fov = 78; camera.updateProjectionMatrix(); walk.start(e,l);
    byId('view-name').textContent = '自由走动';
    byId('mode-name').textContent = '第一人称';
    byId('view-note').textContent = '沿过道走动时，平面索引中的红色箭头会跟随观察位置与朝向。';
    invalidate();
  };
  function applyView(i, animate = true) {
    if (walk.active) walk.stop();
    walkUI(false);
    active = i;
    showDoor(views[i].id==='balcony-return');
    doorToggle.hidden=!['balcony-return','glass'].includes(views[i].id);
    const dest = pose(i);
    viewButtons.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
    byId('view-name').textContent = views[i].name;
    const view = views[i];
    byId('mode-name').textContent = view.location || (view.inside ? '室内视角' : view.id==='plan' ? '平面俯视' : '剖切视图');
    byId('view-note').textContent = fieldNotes[views[i].id];
    controls.maxPolarAngle = views[i].inside || views[i].exterior ? Math.PI * 0.91 : Math.PI * 0.493;
    // Flush any orbit momentum before restoring an exact camera preset.
    controls.enableDamping = false;
    controls.update();
    controls.enableDamping = true;
    if (animate && !reduceMotion) {
      flight = {from: camera.position.clone(), focus: controls.target.clone(), fov: camera.fov, dest, at: performance.now()};
    } else {
      flight = null;
      camera.position.copy(dest.eye); controls.target.copy(dest.look); camera.fov = dest.fov;
      camera.updateProjectionMatrix(); controls.update();
    }
    invalidate();
  }
  function showView(id, bringToDrawing = false) {
    const i=views.findIndex(view=>view.id===id);
    if(i<0) return;
    history.replaceState(null, '', '#' + id);
    applyView(i);
    if(bringToDrawing) byId('drawing').scrollIntoView({block:'start'});
  }
  viewButtons.forEach((button,i)=>button.addEventListener('click',()=>showView(views[i].id,narrowPage.matches)));
  document.querySelectorAll('[data-view-link]').forEach(link=>{
    link.addEventListener('click',event=>{
      if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showView(link.dataset.viewLink,true);
      canvas.focus({preventScroll:true});
    });
  });
  function zoom(factor) {
    flight = null;
    const offset = camera.position.clone().sub(controls.target);
    offset.setLength(THREE.MathUtils.clamp(offset.length() * factor, controls.minDistance, controls.maxDistance));
    camera.position.copy(controls.target).add(offset); controls.update(); invalidate();
  }
  byId('zoom-in').onclick = () => zoom(0.8);
  byId('zoom-out').onclick = () => zoom(1.25);
  byId('reset').onclick = () => applyView(active);
  byId('fullscreen').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await stage.requestFullscreen();
    } catch { /* Fullscreen may be unavailable in an embedded browser. */ }
  };
  const mini=byId('plan'), direction=new THREE.Vector3();
  planPane.addEventListener('toggle',invalidate);
  const annotationLayer=byId('annotations');
  const markers=details.map(detail=>{
    const leader=document.createElement('span');
    leader.className='leader'; leader.setAttribute('aria-hidden','true');
    const button=document.createElement('button');
    button.className='marker'; button.textContent=detail.letter;
    const title='查看'+views.find(v=>v.id===detail.id).name;
    button.title=title; button.setAttribute('aria-label',title);
    button.onclick=()=>showView(detail.id);
    annotationLayer.append(leader,button);
    return {...detail, anchor:new THREE.Vector3(...detail.point), leader, button};
  });
  const screen=new THREE.Vector3();
  function drawMarkers() {
    const visible = views[active].id==='overview' && !walk.active && !flight;
    annotationLayer.hidden=!visible;
    document.querySelector('.drawing-key').hidden=!visible;
    if (!visible) return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    for(const {anchor,button,leader,offset} of markers) {
      screen.copy(anchor).project(camera);
      const x=(screen.x+1)*w/2, y=(1-screen.y)*h/2;
      button.hidden=leader.hidden=screen.z < -1 || screen.z>1 || x<5 || x>w-5 || y<5 || y>h-5;
      if (button.hidden) continue;
      const reach=narrowPage.matches ? .64 : 1;
      const labelX=THREE.MathUtils.clamp(x+offset[0]*reach,14,w-14);
      const labelY=THREE.MathUtils.clamp(y+offset[1]*reach,14,h-14);
      button.style.left=labelX+'px'; button.style.top=labelY+'px';
      leader.style.left=x+'px'; leader.style.top=y+'px';
      leader.style.width=Math.hypot(labelX-x,labelY-y)+'px';
      leader.style.transform='rotate('+Math.atan2(labelY-y,labelX-x)+'rad)';
    }
  }
  let lastFrame = 0;
  function render(time) {
    frameId = 0;
    const delta = Math.min(0.05, (time-lastFrame)/1000); lastFrame = time;
    if (flight) {
      const t = Math.min(1, (time-flight.at)/550), ease = t*t*(3-2*t);
      camera.position.lerpVectors(flight.from, flight.dest.eye, ease);
      controls.target.lerpVectors(flight.focus, flight.dest.look, ease);
      camera.fov = THREE.MathUtils.lerp(flight.fov, flight.dest.fov, ease);
      camera.updateProjectionMatrix();
      if (t === 1) flight = null; else invalidate();
    }
    if (walk.active) { if (walk.step(delta)) invalidate(); }
    else controls.update();
    const {x,y,z} = camera.position;
    const overhead = y > 3.05;
    room.leftWall.visible = x > -1.66;
    room.rightWall.visible = x < 1.66;
    room.backWall.visible = z > -2.92 || (views[active].exterior && !walk.active);
    room.frontWall.visible = !overhead;
    room.ceiling.visible = y < 2.75 && Math.abs(x)<1.65 && z<1.65 && z>-2.88;
    balcony.ceiling.visible = y < 2.65 && x>-.48 && x<1.6 && z>1.6 && z<3.76;
    balcony.sinkWall.visible = x < 1.63;
    bath.ceiling.visible = y < 2.60 && z>1.6 && z<3.76 && x<.05 && x>-1.6;
    bath.partition.visible = !overhead && x > -1.57;
    bathCut.visible = overhead;
    bath.outerWall.visible = x > -1.62;
    bath.frontWall.visible = z < 3.77;
    // Keep the architectural outline readable without hiding any furnishings in plan.
    if (views[active].id==='plan' && overhead) {
      room.leftWall.visible = room.rightWall.visible = room.backWall.visible = false;
      balcony.sinkWall.visible = bath.outerWall.visible = bath.frontWall.visible = false;
    }
    renderer.render(scene, camera);
    camera.getWorldDirection(direction);
    drawNotebookPlan(mini,camera.position,direction,doorClosed);
    drawMarkers();
    stage.dataset.ready = 'true';
  }
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!(w && h)) return;
    const oldAspect = camera.aspect;
    camera.aspect = w/h; camera.updateProjectionMatrix(); renderer.setSize(w,h,false);
    if (!walk.active && Math.abs(camera.aspect-oldAspect) > 0.03) {
      if (!views[active].inside && !views[active].exterior) applyView(active,false);
      else if (views[active].minHorizontalFov || views[active].id==='bath') {
        const fov = pose(active).fov;
        if (flight) flight.dest.fov = fov;
        else { camera.fov = fov; camera.updateProjectionMatrix(); }
      }
    }
    invalidate();
  };
  function openLinkedView() {
    const index = views.findIndex(view => '#' + view.id === location.hash);
    if(index>=0){
      applyView(index,false);
      byId('drawing').scrollIntoView({block:'start'});
    } else if(!location.hash) applyView(0,false);
  }
  resize(); applyView(0,false); openLinkedView();
  window.addEventListener('hashchange', openLinkedView);
  new ResizeObserver(resize).observe(stage);
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); fallback(); });
  canvas.addEventListener('webglcontextrestored', () => location.reload());

  // The build page can serialize all room objects, including the cutaway walls.
  if (new URLSearchParams(location.search).has('export')) {
    window.exportDormModel = async () => {
      const { GLTFExporter } = await import('three/addons/exporters/GLTFExporter.js');
      // Planar mirror shaders are renderer-specific. GLB carries a portable
      // metallic material for this surface, and all other materials as authored.
      setDoorPose(false);
      const replacements = [];
      model.traverse(obj => {
        if (obj.material?.isShaderMaterial) {
          replacements.push([obj,obj.material]);
          obj.material = new THREE.MeshStandardMaterial({color:0xb5c4c4,metalness:0.78,roughness:0.12});
        }
      });
      let data;
      try {
        data = await new GLTFExporter().parseAsync(model, {binary:true, onlyVisible:false, maxTextureSize:2048});
      } finally {
        setDoorPose(doorClosed);
        for (const [obj,original] of replacements) { obj.material.dispose(); obj.material = original; }
      }
      const url = URL.createObjectURL(new Blob([data], {type:'model/gltf-binary'}));
      const link = document.createElement('a'); link.href = url; link.download = 'dorm-room.glb'; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    };
  }
}
