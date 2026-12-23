const $=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const t=(zh,en)=>window.ArchiveLang?.t(zh,en)??zh;

// All input paths share the same switches and animation clock. Only taps
// cast rays, so looking around incurs no per-frame picking overhead.
export function makeControls({THREE,root,eye,doors,windows,lamps,home,go,draw,shadow,windowText}){
 const panel=$('devices'),toggle=$('controlsToggle'),list=$('switches'),canvas=$('model');
 const devices={door:doors.items,window:windows.items,light:lamps.items,home:home.items};
 const tabs=[...panel.querySelectorAll('[data-kind]')];
 const kinds=new Map(),pending=new Set(),buttons=new Map();
 for(const [kind,items] of Object.entries(devices))for(const item of items)kinds.set(item,kind);
 let category='door',timer,focused;
 const action=$('useItem');
 function actionName(item){
  if(item.kind==='curtain')return item.on?t('合上','Close'):t('拉开','Open');
  if(item.kind==='cabinet'||item.kind==='drawer')return item.on?t('关上','Close'):t('打开','Open');
  if(item.kind==='tap')return item.on?t('关水','Stop water'):t('放水','Run water');
  return item.on?t('停止','Stop'):t('启动','Start');
 }
 function focus(item){
  focused=item;action.hidden=!item;
  if(item){
   action.textContent=actionName(item)+' · '+t(item.zh,item.en);
   action.setAttribute('aria-pressed',String(item.on));
  }
 }
 action.onclick=()=>{if(focused)change(focused,!focused.on)};
 function feedback(message){
  const box=$('feedback');
  box.textContent=message;box.hidden=false;
  clearTimeout(timer);timer=setTimeout(()=>box.hidden=true,1900);
 }
 function state(item){
  if(item.kind==='tap'||item.kind==='hob'||item.kind==='washer'||item.kind==='dryer')return item.on?t('运行','On'):t('已关','Off');
  return kinds.get(item)==='light'?(item.on?t('已亮','On'):t('已关','Off')):
   item.on?t('已开','Open'):t('已关','Closed');
 }
 function report(){
  const items=devices[category],n=items.filter(i=>i.on).length;
  $('deviceCount').textContent=category==='home'?t('点名称定位','Select name for view'):t(n+' / '+items.length+' 已开',n+' / '+items.length+(category==='light'?' on':' open'));
 }
 function refresh(){
  windowText(windows.items);
  if(focused)focus(focused);
  if(panel.hidden)return;
  for(const [item,b] of buttons){
   b.setAttribute('aria-checked',String(item.on));
   if(kinds.get(item)==='home'){
    const name=t(item.zh,item.en);
    const target=b.previousElementSibling;
    target.textContent=name;
    target.setAttribute('aria-label',t('查看','View ')+name);
    b.setAttribute('aria-label',name);
   }else b.firstChild.textContent=t(item.zh,item.en);
   b.lastChild.textContent=state(item);
  }
  report();
 }
 function change(item,value,announce=true){
  if(item.set(value)===false){
   feedback(kinds.get(item)==='home'?t('请后退一点再试','Step back a little and retry.'):t('请退开门扇后再试','Step clear of the doorway and try again.'));
   return;
  }
  if(item.update)pending.add(item);
  if(announce){
   if(focused!==item)feedback(t(item.zh,item.en)+' · '+state(item));
   refresh();draw();
  }
 }
 function render(){
  for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab.dataset.kind===category));
  buttons.clear();
  const distance=i=>i.point.distanceToSquared(eye.position);
  const ordered=[...devices[category]].sort((a,b)=>distance(a)-distance(b));
  list.replaceChildren(...ordered.map(item=>{
   const b=document.createElement('button');
   b.setAttribute('role','switch');
   b.append(document.createElement('small'));
   b.onclick=()=>change(item,!item.on);
   buttons.set(item,b);
   if(category==='home'){
    const row=document.createElement('div'),locate=document.createElement('button');
    row.className='fixture';
    row.dataset.fixture=item.kind;
    locate.onclick=()=>{close();go(item)};
    row.append(locate,b);return row;
   }
   b.prepend(document.createElement('span'));
   return b;
  }));
  list.scrollTop=0;refresh();
 }
 function close(){
  panel.hidden=true;toggle.setAttribute('aria-expanded','false');
  $('feedback').hidden=true;
  buttons.clear();
 }
 for(const tab of tabs)tab.onclick=()=>{category=tab.dataset.kind;render()};
 toggle.onclick=()=>{
  if(!panel.hidden){close();return}
  panel.hidden=false;toggle.setAttribute('aria-expanded','true');
  render();
 };
 $('dismiss').onclick=()=>{close();toggle.focus({preventScroll:true})};
 panel.addEventListener('keydown',e=>{
  if(e.key==='Escape'){close();toggle.focus({preventScroll:true});e.stopPropagation()}
 });
 $('stage').addEventListener('pointerdown',e=>{
  if(!panel.hidden&&!panel.contains(e.target)&&!toggle.contains(e.target))close();
 },true);
 document.addEventListener('keydown',e=>{
  if(!panel.hidden&&e.key==='Escape')close();
 });
 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();
 const candidates=[...new Set([...windows.meshes,...doors.meshes,...lamps.pickMeshes,...home.meshes])];
 const occluders=[];
 const targets=new Set(candidates);
 root.traverse(o=>{
  if(o.isMesh&&!o.material?.transparent&&!targets.has(o))occluders.push(o);
 });
 function pick(x,y){
  const box=canvas.getBoundingClientRect();
  pointer.set(2*(x-box.left)/box.width-1,1-2*(y-box.top)/box.height);
  eye.updateMatrixWorld();root.updateMatrixWorld();
  ray.setFromCamera(pointer,eye);ray.far=12;
  for(const h of ray.intersectObjects(candidates,false)){
   const item=windows.hit(h)||doors.hit(h)||lamps.hit(h)||home.hit(h);
   if(!item){if(!h.object.material.transparent)return;continue}
   // A nearer wall, cabinet or other opaque surface blocks a tap.
   ray.far=h.distance-(kinds.get(item)==='home' ? (item.kind==='curtain' ? .085 : .035) : .01);
   const sash=kinds.get(item)==='window';
   if(occluders.some(o=>{
    if(!o.visible)return false;
    const first=ray.intersectObject(o,false)[0];
    // The gathered drape overlaps most opening panes. Accept taps through
    // this edge of the fabric, never through walls or distant curtains.
    return first&&!(sash&&o.material.name==='curtain'&&h.distance-first.distance<.55);
   }))return;
   change(item,!item.on);
   return;
  }
 }
 function allWindows(){
  const open=!windows.items.every(item=>item.on);
  for(const item of windows.items)if(item.on!==open)change(item,open,false);
  refresh();draw();
 }
 function advance(dt,inside){
  const dirty=pending.size>0;
  for(const item of pending){
   const wasOn=item.on;
   if(!item.update(reduced.matches?2:dt))pending.delete(item);
   if(wasOn!==item.on){
    refresh();feedback(kinds.get(item)==='home'?t('空间不足，已退回','Obstructed. Moving back.'):t('门口有人，门扇已退回','Doorway occupied. The door is moving back.'));
   }
  }
  if(dirty&&!pending.size)shadow();
  const moving=inside&&!reduced.matches&&home.animate(dt);
  return !!pending.size||moving;
 }
 return {close,pick,advance,refresh,allWindows,focus};
}
