// The CAD drawing uses millimetres, while navigation uses metres. Keep the
// same 23:15 frame for the plan rendering, camera marker and clickable labels.
const width=23,height=15,margin=.49,scale=40;
const t=(zh,en)=>window.ArchiveLang?.t(zh,en)??zh;

function drawPlan(base,plan,image){
 const b=base.getContext('2d');
 b.clearRect(0,0,base.width,base.height);
 b.save();
 b.scale(scale,scale);
 b.translate(margin,margin);
 b.scale(.001,.001);
 const line=(x,z,u,v)=>{
  b.beginPath();b.moveTo(x,z);b.lineTo(u,v);b.stroke();
 };
 function path(points){
  b.beginPath();for(const [x,z] of points)b.lineTo(x,z);b.closePath();
 }
 path(plan.footprint);b.fillStyle='#eee9db';b.fill();
 if(image){
  // Invert render.py's orthographic framing. The original still includes
  // a 1.055 overscan around the 22072 x 13881.2 mm footprint.
  const w=22072*1.055,h=13881.2*1.055;
  b.save();b.clip();
  b.imageSmoothingQuality='high';
  b.globalAlpha=.94;
  b.drawImage(image,(22072-w)/2,(13881.2-h)/2,w,h);
  b.restore();
 }
 b.strokeStyle='#635b4d';b.lineWidth=48;b.stroke();
 for(const [type,shapes] of Object.entries(plan.walls)){
  b.fillStyle=type==='windowPolygons'?'#638e92':type==='interior'?'#75695b':'#524a40';
  for(const item of shapes){
   if(Array.isArray(item)){
    const [x,z,X,Z]=item;b.fillRect(x,z,X-x,Z-z);
   }else{path(item.points);b.fill()}
  }
 }
 b.strokeStyle='#e0f2f3';b.lineWidth=92;
 for(const w of plan.windows)if(!w.infilled)line(...w.centerline);
 // Swing symbols describe the range of the door, not a live open/closed
 // state. Match the single, double and sliding panels in doors.js.
 for(const door of plan.doors){
  const [x,z,u,v]=door.span,[l,top,r,bottom]=door.swingExtents;
  b.strokeStyle='#675948';b.lineWidth=64;
  if(door.kind==='sliding'){
   line(x,z-66,(x+u)/2+76,z-66);
   line((x+u)/2-76,z+66,u,z+66);
   continue;
  }
  const along=door.axis==='x',side=along?(bottom-z>z-top?1:-1):(r-x>x-l?1:-1);
  door.hinges.forEach(([hx,hz],i)=>{
   const dir=(along?hx<(x+u)/2:hz<(z+v)/2)?1:-1;
   const angle=(door.kind==='double'?66:door.opening<800?72:77)*Math.PI/180;
   const a=along?Math.atan2(0,dir):Math.atan2(dir,0);
   const end=a+(along?1:-1)*side*dir*angle,len=door.swingRadii[i]-14;
   line(hx,hz,hx+len*Math.cos(end),hz+len*Math.sin(end));
   b.save();b.lineWidth=43;b.setLineDash([98,60]);
   b.beginPath();b.arc(hx,hz,len,a,end,end<a);b.stroke();b.restore();
  });
 }
 b.restore();
}

function planImage(){
 if(window.HOUSE_FILES)return window.HOUSE_FILES['plan.webp'];
 const url=new URL('./plan.webp',document.baseURI);
 const still=document.getElementById('plate');
 // Reuse the gallery's version key for the same edition and browser cache.
 if(still?.src)url.search=new URL(still.src).search;
 return url.href;
}

export function residenceMap({eye,go,canvas,labels={}},plan,rooms,roomAt){
 const toggle=document.getElementById('floorMap'),locator=document.getElementById('locator');
 const dock=document.createElement('div'),panel=document.createElement('nav'),label=document.createElement('span');
 dock.id='mapDock';panel.id='roomMap';label.id='mapLocation';
 toggle.before(dock);dock.append(toggle,label,panel);panel.append(locator);
 toggle.setAttribute('aria-controls',panel.id);
 locator.width=width*scale;locator.height=height*scale;locator.setAttribute('aria-hidden','true');
 const ctx=locator.getContext('2d'),base=locator.cloneNode();
 const accent=getComputedStyle(dock).getPropertyValue('--accent').trim()||'#9d4129';
 const key=document.createElement('label'),names=document.createElement('input'),caption=document.createElement('span');
 key.className='mapNames';names.type='checkbox';names.checked=true;
 key.append(names,caption);
 const ruler=document.createElement('span');
 ruler.className='mapScale';ruler.textContent='2 m';ruler.setAttribute('aria-hidden','true');
 panel.append(key,ruler);
 names.onchange=()=>panel.toggleAttribute('data-unlabelled',!names.checked);
 const buttons=rooms.map(([id,x,z])=>{
  const b=document.createElement('button');
  b.type='button';b.dataset.place=id;
  b.style.left=(x+margin)/width*100+'%';
  b.style.top=(z+margin)/height*100+'%';
  b.append(document.createElement('span'));b.onclick=()=>jump(id);
  panel.append(b);return b;
 });
 let previous,shown=false,loading=false;
 function translate(){
  panel.setAttribute('aria-label',t('选择要前往的房间','Go to a room'));
  caption.textContent=t('房名','Labels');
  rooms.forEach(([id, , ,zh,en],i)=>{buttons[i].firstChild.textContent=t(...(labels[id]||[zh,en]))});
  previous=undefined;paint();
 }
 function paint(){
  if(panel.hidden)return;
  const {x,z}=eye.position,id=roomAt(eye.position);
  if(id!==previous){
   const current=rooms.findIndex(r=>r[0]===id);
   buttons.forEach((b,i)=>{
    if(i===current)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current');
   });
   label.textContent=current<0?t('当前位置','You are here'):buttons[current].textContent;
   previous=id;
  }
  rooms.forEach(([,u,v],i)=>buttons[i].toggleAttribute('data-near',Math.abs(x-u)<1.96&&Math.abs(z-v)<1.08));
  ctx.clearRect(0,0,locator.width,locator.height);ctx.drawImage(base,0,0);
  ctx.save();ctx.scale(scale,scale);
  ctx.translate(margin+x,margin+z);ctx.rotate(-eye.rotation.y);
  const cone=ctx.createRadialGradient(0,0,.2,0,0,2.8);
  cone.addColorStop(0,accent);cone.addColorStop(1,'transparent');
  ctx.fillStyle=cone;ctx.globalAlpha=.58;
  ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,2.8,-2.2,-.94);ctx.fill();
  ctx.globalAlpha=1;ctx.fillStyle=accent;ctx.strokeStyle='#fff';ctx.lineWidth=.14;ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(0,-.75);ctx.lineTo(.48,.53);ctx.lineTo(0,.31);ctx.lineTo(-.48,.53);ctx.closePath();
  ctx.fill();ctx.stroke();ctx.restore();
 }
 function show(open){
  label.hidden=panel.hidden=locator.hidden=!open;
  toggle.setAttribute('aria-pressed',String(open));
  toggle.setAttribute('aria-expanded',String(open));
  if(!open)return;
  if(!shown&&!loading){
   drawPlan(base,plan);
   const image=new Image();
   loading=true;
   image.decoding='async';
   image.onload=()=>{drawPlan(base,plan,image);shown=true;loading=false;paint()};
   image.onerror=()=>{loading=false};
   image.src=planImage();
  }
  paint();
 }
 function jump(id){
  show(false);go(id);canvas.focus({preventScroll:true});
 }
 locator.onclick=e=>{
  const box=locator.getBoundingClientRect();
  const id=roomAt({x:(e.clientX-box.left)/box.width*width-margin,z:(e.clientY-box.top)/box.height*height-margin});
  if(id)jump(id);
 };
 toggle.onclick=()=>{
  if(panel.hidden&&document.getElementById('controlsToggle')?.getAttribute('aria-expanded')==='true'){
   document.getElementById('controlsToggle').click();
  }
  show(panel.hidden);
 };
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!panel.hidden){show(false);toggle.focus({preventScroll:true})}
 });
 window.addEventListener('archive-language',translate);
 show(false);translate();
 return {paint,close(){show(false)}};
}
