import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const sheet=document.querySelector('#model-sheet');
const canvas=document.querySelector('#model');
const viewport=canvas.parentElement;
const poster=document.querySelector('#model-poster');
const status=document.querySelector('#model-status');
const hint=document.querySelector('#model-hint');
const tools=document.querySelector('#model-tools');
const retry=document.querySelector('#model-retry');

function show(state, message, canRetry=false) {
  sheet.dataset.state=state;
  sheet.setAttribute('aria-busy', String(state==='loading'));
  canvas.hidden=tools.hidden=hint.hidden=state!=='ready';
  poster.hidden=state==='ready';
  retry.hidden=!canRetry;
  status.textContent=message;
}

function fitDistance(bounds, direction, camera) {
  const right=new THREE.Vector3().crossVectors(camera.up,direction).normalize();
  const up=new THREE.Vector3().crossVectors(direction,right);
  const tanY=Math.tan(THREE.MathUtils.degToRad(camera.fov/2)), tanX=tanY*camera.aspect;
  let distance=0;
  for(const x of [bounds.min.x,bounds.max.x]) {
    for(const y of [bounds.min.y,bounds.max.y]) {
      for(const z of [bounds.min.z,bounds.max.z]) {
        const p=new THREE.Vector3(x,y,z);
        const extent=Math.max(Math.abs(p.dot(right))/tanX,Math.abs(p.dot(up))/tanY);
        distance=Math.max(distance,p.dot(direction)+1.12*extent);
      }
    }
  }
  return distance;
}

async function openModel() {
  show('loading','正在加载模型…');
  let renderer;
  try {
    renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
  } catch {
    show('error','当前浏览器无法显示三维视图，可查看预览图或下载模型。');
    return;
  }
  let lost=false;
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault(); lost=true;
    show('error','三维视图已中断，可重新加载或下载模型。',true);
  });
  let previousPercent=-1;
  try {
    const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const document=await loader.loadAsync(sheet.dataset.model, event=>{
      if(lost || !event.total) return;
      const percent=Math.min(100, Math.floor(10*event.loaded/event.total)*10);
      if(percent!==previousPercent) {
        previousPercent=percent;
        status.textContent='正在加载模型… '+percent+'%';
      }
    });
    if(!lost) display(renderer,document.scene);
  } catch {
    renderer.dispose();
    if(!lost) show('error','模型未能加载，可重试或下载 GLB。',true);
  }
}

function display(renderer, root) {
  const bounds=new THREE.Box3().setFromObject(root,true);
  const center=bounds.getCenter(new THREE.Vector3());
  const radius=bounds.getSize(new THREE.Vector3()).length()/2;
  if(bounds.isEmpty() || !Number.isFinite(radius) || radius<=0) throw new Error('Empty model bounds');

  const scene=new THREE.Scene();
  const centered=new THREE.Group();
  centered.add(root);
  centered.position.copy(center).negate();
  bounds.translate(centered.position);
  scene.add(centered);

  renderer.setClearColor(0x000000,0);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  const generator=new THREE.PMREMGenerator(renderer);
  const studio=new RoomEnvironment();
  const reflection=generator.fromScene(studio,.04);
  scene.environment=reflection.texture;
  scene.environmentIntensity=.46;
  studio.dispose(); generator.dispose();
  const key=new THREE.DirectionalLight(0xfff3dd,1.8);
  key.position.set(4,7,5);
  const fill=new THREE.HemisphereLight(0xf8fbff,0xb9aca1,1.55);
  scene.add(key,fill);

  const camera=new THREE.PerspectiveCamera(38,1,radius/1000,radius*200);
  const controls=new OrbitControls(camera,canvas);
  controls.enableDamping=true;
  controls.minDistance=radius*.025;
  const direction=new THREE.Vector3(1,.80,1.15).normalize();
  let fit=0, frame=0;

  function invalidate() {
    if(frame || sheet.dataset.state!=='ready') return;
    frame=requestAnimationFrame(()=>{
      frame=0;
      controls.update();
      renderer.render(scene,camera);
    });
  }
  function resize() {
    const w=viewport.clientWidth, h=viewport.clientHeight;
    if(!w || !h) return;
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    const nextFit=fitDistance(bounds,direction,camera);
    controls.maxDistance=Math.max(radius*40,nextFit*4);
    camera.far=Math.max(radius*200,controls.maxDistance+radius*4);
    camera.updateProjectionMatrix();
    if(fit>0) camera.position.sub(controls.target).multiplyScalar(nextFit/fit).add(controls.target);
    else camera.position.copy(direction).multiplyScalar(nextFit);
    fit=nextFit;
    controls.update();
    invalidate();
  }
  function reset() {
    controls.enableDamping=false;
    controls.update();
    controls.target.set(0,0,0);
    camera.position.copy(direction).multiplyScalar(fit);
    controls.update();
    controls.enableDamping=true;
    invalidate();
  }
  function zoom(factor) {
    const offset=camera.position.clone().sub(controls.target);
    const distance=THREE.MathUtils.clamp(offset.length()*factor,controls.minDistance,controls.maxDistance);
    camera.position.copy(controls.target).add(offset.setLength(distance));
    controls.update(); invalidate();
  }
  document.querySelector('#zoom-in').onclick=()=>zoom(.78);
  document.querySelector('#zoom-out').onclick=()=>zoom(1/.78);
  document.querySelector('#reset-view').onclick=reset;
  controls.addEventListener('change',invalidate);
  controls.listenToKeyEvents(canvas);
  canvas.addEventListener('pointerdown',()=>canvas.focus({preventScroll:true}));
  canvas.addEventListener('keydown',event=>{
    if(event.ctrlKey || event.metaKey || event.altKey) return;
    if(event.key==='Home') reset();
    else if(event.key==='+' || event.key==='=') zoom(.78);
    else if(event.key==='-') zoom(1/.78);
    else return;
    event.preventDefault();
  });
  show('ready','模型已加载');
  resize();
  new ResizeObserver(resize).observe(viewport);
}

retry.addEventListener('click',()=>location.reload());
openModel();
