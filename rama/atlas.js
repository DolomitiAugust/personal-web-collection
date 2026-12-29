import {chart,geometry,U} from './chart.js?v=9';
import {paint} from './ground.js';

const $=id=>document.getElementById(id), clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
const {t}=ArchiveLang;
const svg=$('map'), stage=$('stage'), panel=$('detail');
const portrait=matchMedia('(max-aspect-ratio: 9/10)');
// Referrers omit the fragment. Restore a known roaming stop only when
// returning to the model in this directory, never to an external page.
const home=new URL('./',location.href);
if(document.referrer){
  const from=new URL(document.referrer);
  if(from.origin===home.origin&&(from.pathname===home.pathname||from.pathname===home.pathname+'index.html')){
    home.search=from.search;
    if(home.searchParams.has('start')&&!home.searchParams.has('view'))home.hash='roam';
    document.querySelector('header a[data-lang-link]').href=ArchiveLang.url(home);
  }
}
const model=await fetch('map.json?v=9').then(r=>r.json());
const geo=geometry(model), {W,H,N,S}=geo;
const pigment=paint(W,H,N,S);
const places={sea:model.sea, 'new-york':model.island, stairs:model.stairs,
  lights:model.lights, routes:model.routes, landing:model.landing};
for (const c of model.cities) places[c.id]=c;
// Towns and New York already use the same ID in both views.
const visits={
  sea:['sea','前往海面','Visit the sea'],
  lights:['valley','前往谷缘','Valley rim'],
  stairs:['descent','前往大扶梯','Stairway'],
  landing:['steps','前往窄梯','Shore steps'],
  routes:['plain','俯瞰北平原','North Plain']
};
const library='https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/';
let active=null, lastPin=null, zoom=1, cx=W/2, cy=H/2, drag=null;
const fingers=new Map();

function mark(id){
  active=id;
  for(const pin of svg.querySelectorAll('[data-id]'))
    pin.setAttribute('aria-pressed',String(pin.dataset.id===id));
  const url=new URL(location.href);
  if(id)url.searchParams.set('place',id);
  else url.searchParams.delete('place');
  if(url.href!==location.href){
    try{history.replaceState(history.state,'',url);}catch{/* Local file viewer. */}
  }
}
function closeNote(){
  if(active)mark(null);
  panel.hidden=true;
}
function showNote(id,clientY){
  mark(id);
  const f=places[id];
  $('name').textContent=t(...f.name);
  $('note').textContent=f.notes?t(...f.notes):t(
    '第九章列出了这个地名。城镇在哪一侧、离海多远尚未确定。菱形只用于预留位置。',
    'Chapter 9 names this town. Its hemisphere and distance from the shore are not specified. The diamond is a placeholder.');
  const visit=$('visit');
  const [start,zh,en]=visits[id]||[id,'进入街面','Walk the streets'];
  visit.href=ArchiveLang.url('./?start='+start+'#roam');
  visit.textContent=t(zh,en)+' ↗';
  const shot=id==='new-york'?'22-56':f.shots[0];
  $('source').href=library+'#'+shot;
  $('source').textContent=t('分镜 ','Shot ')+shot+' ↗';
  if(clientY!=null){
    const bounds=stage.getBoundingClientRect();
    panel.classList.toggle('top',clientY>bounds.top+bounds.height/2);
  }
  panel.hidden=false;
}
function locate(id){
  // The valley and stair symbols repeat. Select Alpha's pair and keep
  // the shore steps and route at a scale where both are drawn.
  const f=places[id];
  const [x,y]={
    sea:[W/2,H/2],stairs:geo.targets.alpha,
    lights:[geo.valleys[1],N-U*(model.lights.shoreGap+model.lights.length/2)],
    routes:[geo.stairs[1],N/2]
  }[id]||[f.x*U,f.z*U];
  zoom=id==='sea'?1:id==='routes'||id==='lights'?1.8:id==='new-york'?2:2.8;
  cx=x-(portrait.matches ? .2*W/zoom : 0);
  cy=y+(portrait.matches ? 0 : .2*H/zoom);
  view();
  panel.classList.remove('top');
  showNote(id);
}
function render(recenter){
  $('hint').textContent=matchMedia('(pointer:coarse)').matches?
    t('点选地标 · 双指缩放','Tap a place · Pinch to zoom'):
    t('点选地标 · 双击放大','Select · Double-click to zoom');
  const rotate=portrait.matches;
  svg.innerHTML='<g id="wall" transform="'+(rotate?'translate(0 '+W+') rotate(-90)':'translate(0 0)')+'">'+
    chart(model,geo,pigment,t,{portrait:rotate})+'</g>';
  svg.style.setProperty('--upright',rotate?'90deg':'0deg');
  for(const pin of svg.querySelectorAll('[data-id]')){
    const site=places[pin.dataset.id];
    if(site===model.island||model.cities.includes(site))pin.classList.add('settlement');
    pin.setAttribute('tabindex','0');
    pin.setAttribute('role','button');
    pin.setAttribute('aria-label',t(...places[pin.dataset.id].name));
  }
  if(recenter&&active)locate(active);
  else {
    view();
    if(active)showNote(active);
  }
}
function view(){
  const w=W/zoom,h=H/zoom;
  cx=clamp(cx,w/2,W-w/2);cy=clamp(cy,h/2,H-h/2);
  const rect=portrait.matches?[cy-h/2,W-cx-w/2,h,w]:[cx-w/2,cy-h/2,w,h];
  svg.setAttribute('viewBox',rect.join(' '));
  const pxPerUnit=svg.clientWidth/rect[2];
  svg.style.setProperty('--type',clamp(.71/pxPerUnit,.1,1.46));
  const fine=zoom>=1.55;
  stage.classList.toggle('zoom',zoom>1);
  stage.classList.toggle('fine',fine);
  $('reset').hidden=zoom===1;
  $('hint').hidden=zoom>1;
  const orientation=fine?t('◇ 城址待定','◇ Unplaced town'):
    portrait.matches?t('左北右南 · 上下相接','North at left'):
      t('上北下南 · 左右相接','North at top · Left joins right');
  if($('orientation').textContent!==orientation)$('orientation').textContent=orientation;
}
function at(x,y){
  const p=new DOMPoint(x,y).matrixTransform($('wall').getScreenCTM().inverse());
  return [p.x,p.y];
}
function scale(factor,[x,y]=[cx,cy]){
  closeNote();
  const prev=zoom;zoom=clamp(zoom*factor,1,8);
  if(zoom<1.005) zoom=1;
  cx=x-(x-cx)*prev/zoom;cy=y-(y-cy)*prev/zoom;
  view();
}
$('reset').onclick=()=>scale(0);
$('language').onclick=()=>ArchiveLang.set(t('en','zh'));
$('close').onclick=()=>{closeNote();stage.focus({preventScroll:true});};
stage.addEventListener('wheel',e=>{
  if(!e.ctrlKey && zoom===1 && e.deltaY>0)return;
  e.preventDefault();
  scale(Math.exp(-.0017*clamp(e.deltaY,-160,160)),at(e.clientX,e.clientY));
},{passive:false});

function gesture(){
  const [[x,y],[u,v]=[x,y]]=[...fingers.values()];
  return {x:(x+u)/2,y:(y+v)/2,gap:Math.hypot(x-u,y-v)};
}
stage.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  e.preventDefault();
  stage.focus({preventScroll:true});
  stage.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId,[e.clientX,e.clientY]);
  drag={...gesture(),start:[e.clientX,e.clientY],id:e.target.closest('[data-id]')?.dataset.id,moved:fingers.size>1};
  stage.classList.add('drag');
});
stage.addEventListener('pointermove',e=>{
  if(!fingers.has(e.pointerId)||!drag)return;
  fingers.set(e.pointerId,[e.clientX,e.clientY]);
  const next=gesture();
  if(Math.hypot(next.x-drag.start[0],next.y-drag.start[1])>4)drag.moved=true;
  if(!drag.moved)return;
  const a=at(drag.x,drag.y), b=at(next.x,next.y);
  cx+=a[0]-b[0];cy+=a[1]-b[1];
  scale(next.gap&&drag.gap?next.gap/drag.gap:1,a);
  Object.assign(drag,next);
});
function finish(e){
  if(!drag || !fingers.delete(e.pointerId))return;
  if(fingers.size){Object.assign(drag,gesture(),{moved:true});return;}
  if(!drag.moved && e.type==='pointerup'){
    const [,z]=at(e.clientX,e.clientY);
    const id=drag.id || (z>=N&&z<=S?'sea':null);
    lastPin=id;
    if(id&&id!==active)showNote(id,e.clientY);
    else closeNote();
  }
  drag=null;stage.classList.remove('drag');
}
stage.addEventListener('pointerup',finish);
stage.addEventListener('pointercancel',finish);
stage.addEventListener('dblclick',e=>{
  if(zoom>1){scale(0);return;}
  const f=places[lastPin];
  [cx,cy]=f?.x!=null?[f.x*U,f.z*U]:at(e.clientX,e.clientY);
  scale(3);
});
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(active)closeNote();
    else scale(0);
    stage.focus({preventScroll:true});
    return;
  }
  if(!stage.contains(e.target))return;
  if(e.target.dataset.id && (e.key==='Enter'||e.key===' ')){
    e.preventDefault();
    if(active===e.target.dataset.id)closeNote();
    else {
      locate(e.target.dataset.id);
      $('visit').focus({preventScroll:true});
    }
    return;
  }
  if(e.key==='+'||e.key==='=')scale(1.5);
  if(e.key==='-')scale(1/1.5);
  if(e.key==='0')scale(0);
  const move={ArrowDown:[0,1],ArrowUp:[0,-1],ArrowRight:[1,0],ArrowLeft:[-1,0]}[e.key];
  if(move){
    e.preventDefault();
    const [x,y]=move;
    cx+=(portrait.matches?-y:x)*100/zoom;
    cy+=(portrait.matches?x:y)*100/zoom;
    closeNote();view();
  }
});
window.addEventListener('archive-language',()=>render(false));
portrait.addEventListener('change',()=>render(true));
new ResizeObserver(view).observe(stage);

// Export the full sheet with embedded styles and wash, even when zoomed.
function sheet(){
  const copy=document.createElementNS('http://www.w3.org/2000/svg','svg');
  copy.innerHTML=chart(model,geo,pigment,t);
  const w=Math.ceil(W+178),h=H+292;
  copy.setAttribute('viewBox',[-89,-149,w,h].join(' '));
  copy.setAttribute('width',w*2);copy.setAttribute('height',h*2);
  copy.insertAdjacentHTML('afterbegin',`<rect x="-89" y="-149" width="${w}" height="${h}" fill="#0d161d"/>`);
  copy.insertAdjacentHTML('beforeend',`
  <g fill="#ecdfc3">
    <text x="0" y="-86" class="l serif" font-size="42">${t('罗摩内部展开图','Rama · Inner Surface')}</text>
    <text x="${W}" y="-91" class="r small" font-size="20" letter-spacing="3">RAMA    /    01</text>
    <path d="M0 -62H${W}M0 ${H+64}H${W}" stroke="#6c7776"/>
    <text x="0" y="${H+95}" class="l" font-size="19">${t('▦  ◉  城址推定　 ◇  占位　　 橙色虚线  ·  探险路线示意　　 蓝白长条  ·  直谷灯带','▦  ◉  Inferred town      ◇  Placeholder      Orange dashes · Expeditions      Cyan bars · Valley lights')}</text>
    <text x="0" y="${H+126}" class="l" font-size="18" fill="#b6cccf">${t('参考半径 8 km  ·  柱段暂估 40 km  ·  不含两端碗壁　｜　据《与罗摩相会》插画分镜绘制','Reference radius 8 km  ·  Estimated 40 km barrel  ·  Bowls excluded  /  Rendezvous with Rama storyboards')}</text>
  </g>`);
  return new XMLSerializer().serializeToString(copy);
}
$('export').onclick=()=>{
  const url=URL.createObjectURL(new Blob([sheet()],{type:'image/svg+xml;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='rama-'+ArchiveLang.current+'.svg';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
};
const requested=new URL(location.href).searchParams.get('place');
if(Object.hasOwn(places,requested))active=requested;
render(true);
$('fallback').remove();$('export').disabled=false;
