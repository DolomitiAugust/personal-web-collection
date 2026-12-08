import { bathroomDoor } from './bath-door.js';

// The sheet is viewed from above: the entrance is on the left, balcony on the right.
const sheetW=256, sheetH=136, scale=33.5;
const paper='#f7f4ec', ink='#273b50', detail='#66788a', light='#9ca8ad';
const accent='#b44730';
const drawings=new WeakMap();
const px=z=>sheetW/2+(z-.45)*scale;
const py=x=>sheetH/2-x*scale;
const clamp=(t,a,b)=>Math.max(a,Math.min(b,t));

function drawPlate(c,doorClosed) {
  function line(x,z,xx,zz,weight=1,color=ink) {
    c.beginPath(); c.moveTo(px(z),py(x)); c.lineTo(px(zz),py(xx));
    c.lineWidth=weight; c.strokeStyle=color; c.stroke();
  }
  function box(x0,z0,x1,z1,color,weight=.7,stroke=detail){
    const x=px(z0), y=py(x1), w=(z1-z0)*scale, h=(x1-x0)*scale;
    if(color){c.fillStyle=color;c.fillRect(x,y,w,h);}
    c.lineWidth=weight;c.strokeStyle=stroke;c.strokeRect(x,y,w,h);
  }
  function oval(x,z,rx,rz,fill){
    c.beginPath();c.ellipse(px(z),py(x),rz*scale,rx*scale,0,0,Math.PI*2);
    if(fill){c.fillStyle=fill;c.fill();}
    c.lineWidth=.65;c.strokeStyle=detail;c.stroke();
  }
  function bed(x0,x1) {
    const z0=-.90,z1=1.20, l=px(z0), r=px(z1), top=py(x1), bottom=py(x0);
    box(x0,z0,x1,z1,'#e7e9e4',.85);
    c.save();c.beginPath();c.rect(l+.55,top+.55,r-l-1.1,bottom-top-1.1);c.clip();
    c.beginPath();
    for(let x=l-(bottom-top);x<r;x+=4.5){
      c.moveTo(x,bottom);c.lineTo(x+bottom-top,top);
    }
    c.strokeStyle='#b6c1c2';c.lineWidth=.45;c.stroke();c.restore();
    for(const z of [z0+.065,z1-.065]) line(x0,z,x1,z,.55,detail);
  }
  function swing(x,z,xx,zz,closedAngle) {
    const dx=px(zz)-px(z),dy=py(xx)-py(x),r=Math.hypot(dx,dy);
    const openAngle=Math.atan2(dy,dx);
    const sweep=Math.atan2(Math.sin(openAngle-closedAngle),Math.cos(openAngle-closedAngle));
    c.save();c.setLineDash([1.6,1.3]);c.lineWidth=.55;c.strokeStyle=detail;
    c.beginPath();c.arc(px(z),py(x),r,closedAngle,closedAngle+sweep,sweep<0);c.stroke();c.restore();
    line(x,z,xx,zz,1.05,ink);
    c.fillStyle=ink;c.beginPath();c.arc(px(z),py(x),1.05,0,Math.PI*2);c.fill();
  }

  c.lineCap='butt';c.lineJoin='miter';
  bed(-1.53,-.55);bed(.55,1.53);
  // Cabinet edge and chair back face the same way as the corresponding desk.
  box(-1.54,-2.78,-.61,-2.19,'#e6e2d7');
  line(-1.54,-2.43,-.61,-2.43,.55,light);
  c.save(); c.translate(px(-1.82),py(-1.01));c.rotate(-1.03);
  c.strokeStyle=detail;c.lineWidth=.6;c.strokeRect(-.195*scale,-.20*scale,.39*scale,.40*scale);
  c.lineWidth=1.1;c.beginPath();c.moveTo(-.19*scale,-.20*scale);c.lineTo(-.19*scale,.20*scale);c.stroke();c.restore();
  box(.95,-1.891,1.54,-.933,'#e6e2d7');
  line(1.20,-1.891,1.20,-.933,.55,light);
  box(.50,-1.64,.90,-1.24,null,.6);
  line(.51,-1.64,.51,-1.24,1.1,detail);
  // A freestanding double rail and the case at the foot of the black canopy.
  line(-.585,-2.51,.385,-2.51,.8,detail);
  for(const x of [-.585,.385]) line(x,-2.67,x,-2.35,.65,detail);
  box(-1.12,-1.27,-.69,-1.005,'#e0e2da',.55);

  box(1.025,1.94,1.54,3.55,'#e6e8e3');
  oval(1.265,3.115,.137,.202,paper);
  line(1.47,3.115,1.35,3.115,.75);
  box(.573,1.754,.997,2.178,null,.48);
  oval(.785,1.966,.216,.202,paper);
  box(.362,1.832,.536,2.169,'#e6e2d7',.55);
  oval(1.118,2.363,.171,.168,null);
  oval(1.141,2.701,.151,.151,null);
  box(-1.246,1.854,-.774,2.546,'#eeefea',.58);
  oval(-1.01,2.20,.127,.265,paper);
  box(-1.13,1.683,-.83,1.80,null,.5);

  // Cut through the masonry only at genuine openings. The outer wash area is a railing.
  line(1.56,-2.82,1.56,3.72,2);
  line(-1.56,-2.82,-1.56,3.72,2);
  line(-1.56,-2.82,.375,-2.82,2);line(1.245,-2.82,1.56,-2.82,2);
  line(.375,-2.82,1.245,-2.82,.85,detail);
  for(const x of [.328,1.292]) line(x,-3.18,x,-2.82,.7,detail);
  line(-1.56,-3.18,.328,-3.18,1.0,detail);line(1.292,-3.18,1.56,-3.18,1.0,detail);
  line(-1.56,1.62,-.44,1.62,2);line(.44,1.62,.482,1.62,2);
  line(1.206,1.62,1.56,1.62,2);
  line(-.46,1.62,-.46,bathroomDoor.start,1.7);
  line(-.46,bathroomDoor.end,-.46,3.72,1.7);
  line(-1.56,3.72,-.46,3.72,2);
  for(const z of [3.68,3.74]) line(-.46,z,1.56,z,.58);
  for(let i=0;i<=7;i++){
    const x=-.46+i*2.02/7;line(x,3.66,x,3.76,.8);
  }
  // Fine twin lines mark the sash adjoining the hinged door.
  for(const z of [1.606,1.645]) line(.482,z,1.206,z,.55,detail);
  if(doorClosed) line(-.437,1.672,.432,1.672,1.05);
  else swing(-.437,1.672,-.018,2.433,-Math.PI/2);
  swing(bathroomDoor.hingeX,bathroomDoor.hingeZ,bathroomDoor.tipX,bathroomDoor.tipZ,0);
}

function plate(canvas,w,h,dpr,doorClosed) {
  const back=document.createElement('canvas');
  back.width=Math.round(w*dpr);back.height=Math.round(h*dpr);
  const ctx=back.getContext('2d');
  const zoom=Math.min(w/sheetW,h/sheetH);
  const left=(w-sheetW*zoom)/2, top=(h-sheetH*zoom)/2;
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.fillStyle=paper;ctx.fillRect(0,0,w,h);
  ctx.translate(left,top);ctx.scale(zoom,zoom);
  drawPlate(ctx,doorClosed);
  const result={back,w,h,dpr,zoom,left,top,doorClosed};
  drawings.set(canvas,result);
  return result;
}

export function drawNotebookPlan(canvas,position,direction,doorClosed=false) {
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!(w>0 && h>0)) return;
  const dpr=Math.min(window.devicePixelRatio||1,2.5);
  let frame=drawings.get(canvas);
  if(!frame || frame.w!==w || frame.h!==h || frame.dpr!==dpr || frame.doorClosed!==doorClosed) {
    frame=plate(canvas,w,h,dpr,doorClosed);
    if(canvas.width!==frame.back.width) canvas.width=frame.back.width;
    if(canvas.height!==frame.back.height) canvas.height=frame.back.height;
  }
  const ctx=canvas.getContext('2d');
  ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(frame.back,0,0);
  ctx.setTransform(dpr*frame.zoom,0,0,dpr*frame.zoom,dpr*frame.left,dpr*frame.top);
  // Outside orbit positions sit just beyond the footprint, on their actual
  // bearing. A nearly vertical camera has no meaningful plan heading.
  let u=(position.z-.45)*scale,v=-position.x*scale;
  const outer=Math.max(1,Math.abs(u)/(3.40*scale),Math.abs(v)/(1.75*scale));
  u=clamp(sheetW/2+u/outer,8,sheetW-8);v=clamp(sheetH/2+v/outer,8,sheetH-8);
  ctx.save();ctx.translate(u,v);
  const horizontal=Math.hypot(direction.x,direction.z);
  if(horizontal>.04){
    ctx.rotate(Math.atan2(-direction.x,direction.z));
    ctx.fillStyle='rgba(180,71,48,.14)';
    ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,12,-.46,.46);ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.moveTo(5.2,0);ctx.lineTo(-3.4,-3.4);ctx.lineTo(-2.1,0);
    ctx.lineTo(-3.4,3.4);ctx.closePath();
  }else{
    ctx.beginPath();ctx.arc(0,0,2.9,0,Math.PI*2);
  }
  ctx.lineWidth=1.8;ctx.strokeStyle=paper;ctx.stroke();ctx.fillStyle=accent;ctx.fill();ctx.restore();
}
