import {chart,geometry,U} from './chart.js';
import {paint} from './ground.js';

const $=id=>document.getElementById(id), clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
const {t}=ArchiveLang;
const svg=$('map'), stage=$('stage'), picker=$('places');
const model=await fetch('map.json').then(r=>r.json()).catch(()=>{
  $('fallback').focus();
  throw Error('Could not load map.json');
});
const geo=geometry(model),{W,H,N,S}=geo;
const pigment=paint(W,H,N,S);
const places={sea:model.sea, 'new-york':model.island, stairs:model.stairs,
  lights:model.lights, routes:model.routes, landing:model.landing};
for (const c of model.cities) places[c.id]=c;
const library='https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/';
let active='new-york', zoom=1, cx=W/2, cy=H/2;
let drag=null;
const fingers=new Map();
function readFeature(id){
  active=id;
  picker.value=id;
  const f=places[id];
  $('note').textContent=f.notes?t(...f.notes):t(
    '第九章列出了这个地名。城镇在哪一侧、离海多远尚未确定。菱形只用于预留位置。',
    'Chapter 9 names this town. Its hemisphere and distance from the shore are not specified. The diamond is a placeholder.');
  const shot=id==='new-york'?'22-56':f.shots[0];
  $('source').href=library+'#'+shot;
  $('source').textContent=t('分镜 ','Shot ')+shot+' ↗';
  $('hint').textContent=t('点选地标，查看分镜','Select a landmark for notes');
}
function render(){
  svg.innerHTML=chart(model,geo,pigment,t);
  picker.innerHTML=Object.entries(places).map(([id,f])=>`<option value="${id}">${t(...f.name)}</option>`).join('');
  readFeature(active);view();
  document.querySelectorAll('button[aria-label]').forEach(b=>b.title=b.getAttribute('aria-label'));
}
function view(){
  const w=(W+136)/zoom, h=(H+120)/zoom;
  cx=clamp(cx,-68+w/2,W+68-w/2);
  cy=clamp(cy,-60+h/2,H+60-h/2);
  svg.setAttribute('viewBox',[cx-w/2,cy-h/2,w,h].join(' '));
  $('reset').textContent=Math.round(100*zoom)+'%';
  stage.classList.toggle('zoom',zoom>1);
  $('minus').disabled=zoom<=1;
  $('plus').disabled=zoom>=8;
}
function at(x,y){
  const p=new DOMPoint(x,y).matrixTransform(svg.getScreenCTM().inverse());
  return [p.x,p.y];
}
const inside=([x,y])=>x>=0 && x<=W && y>=0 && y<=H;
function scale(factor,[x,y]=[cx,cy]){
  const prev=zoom;zoom=clamp(zoom*factor,1,8);
  cx=x-(x-cx)*prev/zoom;cy=y-(y-cy)*prev/zoom;
  view();
}
$('reset').onclick=()=>scale(1/zoom);
$('plus').onclick=()=>scale(1.5);
$('minus').onclick=()=>scale(1/1.5);
picker.onchange=()=>{
  const id=picker.value;
  readFeature(id);
  const f=places[id];
  if(f.x!=null && zoom>1){cx=f.x*U;cy=f.z*U;view();}
  else if(f.x==null)scale(1/zoom);
};
stage.addEventListener('wheel',e=>{
  if(!e.ctrlKey && !stage.matches(':focus') && zoom===1)return;
  e.preventDefault();
  scale(Math.exp(-.0017*clamp(e.deltaY,-160,160)),at(e.clientX,e.clientY));
},{passive:false});
function gesture(){
  const [[x,y],[u,v]=[x,y]]=[...fingers.values()];
  return {x:(x+u)/2,y:(y+v)/2,gap:Math.hypot(x-u,y-v)};
}
stage.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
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
  const a=at(drag.x,drag.y), b=at(next.x,next.y);
  cx+=a[0]-b[0];cy+=a[1]-b[1];
  scale(next.gap&&drag.gap?next.gap/drag.gap:1,a);
  Object.assign(drag,next);
});
function finish(e){
  if(!drag || !fingers.delete(e.pointerId))return;
  if(fingers.size){Object.assign(drag,gesture(),{moved:true});return;}
  if(!drag.moved && e.type==='pointerup'){
    const p=at(e.clientX,e.clientY);
    const id=drag.id || (inside(p)&&p[1]>=N&&p[1]<=S?'sea':null);
    if(id) {
      readFeature(id);
      $('hint').textContent=t(...places[id].name)+'  ·  '+t('已选中','Selected');
    }
  }
  drag=null;stage.classList.remove('drag');
}
stage.addEventListener('pointerup',finish);
stage.addEventListener('pointercancel',finish);
stage.addEventListener('dblclick',e=>scale(zoom===1?3.25:1/zoom,at(e.clientX,e.clientY)));
window.addEventListener('keydown',e=>{
  if(document.activeElement!==stage)return;
  if(e.key==='+'||e.key==='=')scale(1.5);
  if(e.key==='-')scale(1/1.5);
  if(e.key==='0')scale(1/zoom);
  const move={ArrowDown:[0,1],ArrowUp:[0,-1],ArrowRight:[1,0],ArrowLeft:[-1,0]}[e.key];
  if(move){e.preventDefault();cx+=move[0]*100/zoom;cy+=move[1]*100/zoom;view();}
});
window.addEventListener('archive-language',render);

// Export the full sheet with embedded styles and wash, even when zoomed.
function sheet(){
  const copy=svg.cloneNode(true);
  const w=Math.ceil(W+178),h=H+292;
  copy.setAttribute('viewBox',[-89,-149,w,h].join(' '));
  copy.setAttribute('width',w*2);copy.setAttribute('height',h*2);
  copy.insertAdjacentHTML('afterbegin',`<rect x="-89" y="-149" width="${w}" height="${h}" fill="#0d161d"/>`);
  copy.insertAdjacentHTML('beforeend',`
  <g fill="#ecdfc3">
    <text x="0" y="-86" class="l serif" font-size="42">${t('罗摩内部展开图','Rama · Inner Surface')}</text>
    <text x="${W}" y="-91" class="r small" font-size="20" letter-spacing="3">RAMA    /    01</text>
    <path d="M0 -62H${W}M0 ${H+64}H${W}" stroke="#6c7776"/>
    <text x="0" y="${H+95}" class="l" font-size="19">${t('▦  ◉  路线推定　 ◇  占位　　 橙色虚线  ·  探险路线示意　　 蓝白长条  ·  直谷灯带','▦  ◉  Inferred town      ◇  Placeholder      Orange dashes · Expeditions      Cyan bars · Valley lights')}</text>
    <text x="0" y="${H+126}" class="l" font-size="18" fill="#b6cccf">${t('参考半径 8 km  ·  柱段暂估 40 km  ·  不含两端碗壁　｜　据《与罗摩相会》插画分镜绘制','Reference radius 8 km  ·  Estimated 40 km barrel  ·  Bowls excluded  /  Rendezvous with Rama storyboards')}</text>
  </g>`);
  return new XMLSerializer().serializeToString(copy);
}
$('export').onclick=()=>{
  const url=URL.createObjectURL(new Blob([sheet()],{type:'image/svg+xml;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='rama-'+ArchiveLang.current+'.svg';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
};
render();
$('fallback').remove();$('export').disabled=false;
