import plan from '../model/plan.json';

// The drawing is in millimetres. Navigation and the labelled points below
// use metres, with the same origin and axes as the walk camera.
const rooms=[
 [11,2.5,1.95,'画室','Art'],[8,7.04,1.95,'写作间','Writing'],[12,19.78,2.24,'梳妆间','Vanity'],
 [28,16.1,4.7,'玄关','Entry'],
 [10,2.95,6.47,'客房','Guest'],[2,6.89,7.45,'左厅','Family'],[3,10.92,7.85,'餐厅','Dining'],
 [4,15.1,9.18,'右厅','Lounge'],[9,20.3,6.92,'卫浴','Bath'],
 [6,10.76,11.22,'厨房','Kitchen'],[7,15.1,11.4,'茶席','Tea'],[5,19.8,10.77,'主卧','Suite']
];
const t=(zh,en)=>window.ArchiveLang?.t(zh,en)??zh;
const margin=.49,width=23,height=15;

// Wall centre lines and open-plan boundaries. Leave circulation space
// unassigned rather than jumping to a bedroom on the other side of a wall.
export function roomAt({x,z}){
 if(x<0||x>22.072||z<0||z>13.881||z>7.41+.5152*x)return null;
 if(z<3.767&&x<12.132)return x<4.85?11:x<9.295?8:null;
 if(x>17.56){
  if(z<4.474)return 12;
  if(z>=7.974)return 5;
  if(x>19.09&&z>6.17)return 9;
  return null;
 }
 if(x<4.89&&(x<3.661||z>5.174))return x<1.8&&z>5.424?null:10;
 // The recess north of the entry bench stops at the return wall.
 if(x>=12.132&&z>=(x>=14.782?3.48:4.086)&&z<6.078)return 28;
 if(z<5)return null;
 if(x<9.35)return z>10.23?15:2;
 if(z<6.08)return null;
 if(x<12.323)return z<9.793?3:6;
 return z<10.42?4:7;
}

function drawPlan(base){
 const b=base.getContext('2d'),k=base.width/width;
 b.scale(k,k);b.translate(margin,margin);b.scale(.001,.001);
 function path(points){
  b.beginPath();for(const [x,z] of points)b.lineTo(x,z);b.closePath();
 }
 path(plan.footprint);b.fillStyle='#eee9db';b.fill();
 b.strokeStyle='#676354';b.lineWidth=53;b.stroke();
 for(const [type,shapes] of Object.entries(plan.walls)){
  b.fillStyle=type==='windowPolygons'?'#bd9376':'#514c40';
  for(const item of shapes){
   if(Array.isArray(item)){
    const [x,z,X,Z]=item;b.fillRect(x,z,X-x,Z-z);
   }else{path(item.points);b.fill()}
  }
 }
}

export function makeMap({eye,go,canvas,labels={}}){
 const toggle=document.getElementById('floorMap'),locator=document.getElementById('locator');
 const dock=document.createElement('div'),panel=document.createElement('nav'),label=document.createElement('span');
 dock.id='mapDock';panel.id='roomMap';label.id='mapLocation';
 toggle.before(dock);dock.append(toggle,label,panel);panel.append(locator);
 toggle.setAttribute('aria-controls',panel.id);
 locator.width=width*32;locator.height=height*32;locator.setAttribute('aria-hidden','true');
 const ctx=locator.getContext('2d'),base=locator.cloneNode();
 drawPlan(base);
 const buttons=rooms.map(([id,x,z])=>{
  const b=document.createElement('button');
  b.type='button';b.dataset.place=id;
  b.style.left=(x+margin)/width*100+'%';
  b.style.top=(z+margin)/height*100+'%';
  b.append(document.createElement('span'));b.onclick=()=>jump(id);
  panel.append(b);return b;
 });
 let previous,covered;
 function translate(){
  panel.setAttribute('aria-label',t('选择要前往的房间','Go to a room'));
  rooms.forEach(([id, , ,zh,en],i)=>{buttons[i].firstChild.textContent=t(...(labels[id]||[zh,en]))});
  previous=undefined;paint();
 }
 function paint(){
  if(panel.hidden)return;
  const {x,z}=eye.position,id=roomAt(eye.position);
  if(id!==previous){
   const main=id===15?2:id;
   const current=rooms.findIndex(r=>r[0]===main);
   buttons.forEach((b,i)=>{
    if(i===current)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current');
   });
   label.textContent=id===7?t(...(labels[7]||['茶席','Tea nook'])):id===15?t('洗衣区','Laundry'):
    current<0?t('当前位置','You are here'):buttons[current].textContent;
   previous=id;
  }
  // Keep the direction marker visible when it crosses a room caption.
  const near=rooms.findIndex(([,u,v])=>Math.abs(x-u)<1.96&&Math.abs(z-v)<1.19);
  if(near!==covered){
   buttons[covered]?.removeAttribute('data-near');
   buttons[near]?.setAttribute('data-near','');
   covered=near;
  }
  ctx.clearRect(0,0,locator.width,locator.height);ctx.drawImage(base,0,0);
  ctx.save();ctx.scale(2,2);
  ctx.translate((margin+x)*16,(margin+z)*16);ctx.rotate(-eye.rotation.y);
  ctx.fillStyle='#9d412941';ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,31,-2.2,-.94);ctx.fill();
  ctx.fillStyle='#a14327';ctx.strokeStyle='#fff';ctx.lineWidth=2.25;
  ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(8,9);ctx.lineTo(0,5);ctx.lineTo(-8,9);ctx.closePath();
  ctx.fill();ctx.stroke();ctx.restore();
 }
 function show(open){
  label.hidden=panel.hidden=locator.hidden=!open;
  toggle.setAttribute('aria-pressed',String(open));
  toggle.setAttribute('aria-expanded',String(open));
  if(open)paint();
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
