import * as THREE from 'three';
import { woodMap } from './furniture-finishes.js';
import { meshDoor, addBedEndLuggage } from './bed-end-detail.js';
import { addSurfaceGrain } from './room.js';

// Both beds use right-hand wall coordinates. The left bed is reflected on X.
const near = 1.20;
const far = -0.90;
const inside = 0.55;
const outside = 1.53;
const rail = 1.47;
const tau = Math.PI * 2;
const box = new THREE.BoxGeometry(1, 1, 1);
const ball = new THREE.SphereGeometry(1, 16, 10);
const pole = new THREE.CylinderGeometry(1, 1, 1, 12);

function block(group, material, x, y, z, width, height, depth) {
  const part = new THREE.Mesh(box, material);
  part.position.set(x, y, z);
  part.scale.set(width, height, depth);
  part.castShadow = true;
  part.receiveShadow = true;
  group.add(part);
  return part;
}

function oval(group, material, x, y, z, width, height, depth) {
  const part = new THREE.Mesh(ball, material);
  part.position.set(x, y, z);
  part.scale.set(width, height, depth);
  part.castShadow = true;
  part.receiveShadow = true;
  group.add(part);
  return part;
}

function makeSurface(group, material, across, up, point, uvWidth = 1, uvStart = 0) {
  const positions = [], colors = [], uvs = [], indices = [];
  for (let row = 0; row <= up; row++) {
    for (let col = 0; col <= across; col++) {
      const u = col / across, v = row / up;
      const [x, y, z, shade = 1] = point(u, v);
      positions.push(x, y, z);
      colors.push(shade, shade, shade);
      uvs.push(uvStart + u * uvWidth, v);
      if (row < up && col < across) {
        const a = row * (across + 1) + col;
        indices.push(a, a + 1, a + across + 1, a + 1, a + across + 2, a + across + 1);
      }
    }
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  shape.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  shape.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  shape.setIndex(indices);
  shape.computeVertexNormals();
  const cloth = new THREE.Mesh(shape, material);
  cloth.castShadow = true;
  cloth.receiveShadow = true;
  group.add(cloth);
  return cloth;
}

function rng(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function star(ctx, x, y, r, color, tilt = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = tilt - Math.PI / 2 + i * Math.PI / 5;
    const radius = r * (i % 2 ? 0.46 : 1);
    const px = x + Math.cos(a) * radius, py = y + Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function goldStar(c,x,y,r,tilt=0) {
  const points=[];
  for(let i=0;i<10;i++) {
    const a=tilt-Math.PI/2+i*Math.PI/5, q=i%2 ? .56*r : r;
    points.push([x+Math.cos(a)*q,y+Math.sin(a)*q]);
  }
  c.beginPath();points.forEach(([px,py],i)=>i ? c.lineTo(px,py) : c.moveTo(px,py));c.closePath();
  const wash=c.createLinearGradient(x-.45*r,y-r,x+.56*r,y+r);
  wash.addColorStop(0,'#fff3ad');wash.addColorStop(.52,'#f2d356');wash.addColorStop(1,'#d4a638');
  c.fillStyle=wash;c.fill();
  c.beginPath();c.moveTo(...points[0]);c.lineTo(...points[1]);c.lineTo(...points[2]);
  c.lineTo(x-.09*r,y-.06*r);c.closePath();c.fillStyle='rgba(255,249,201,.52)';c.fill();
}

function catAndJar(c,x,y,scale) {
  c.save();c.translate(x,y);c.scale(scale,scale);
  const paint=(d,color)=>{c.fillStyle=color;c.fill(new Path2D(d));};
  // The curling tail is broad at its tip; the two legs taper to points. The
  // forepaw crosses in front of the star, which remains behind the chin.
  paint('M-12 32 C-25 18 -47 -19 -44 -45 C-43 -59 -36 -66 -25 -61 C-17 -59 -13 -52 -15 -48 C-20 -45 -28 -55 -32 -50 C-39 -41 -29 -16 -18 2 L-4 24Z','#d9d8cd');
  const fur=c.createLinearGradient(-20,0,21,-4);
  fur.addColorStop(0,'#d3d3c8');fur.addColorStop(.37,'#f1f1e5');fur.addColorStop(.77,'#faf9e9');fur.addColorStop(1,'#dedfd2');
  paint('M-18 25 Q-22 3 -15 -18 L-9 -37 Q-17 -53 -15 -70 L-1 -64 Q5 -67 11 -63 L18 -69 Q21 -61 18 -53 Q25 -44 17 -35 L11 -29 Q11 -16 18 2 Q21 16 14 35 L13 65 Q8 59 3 41 Q-2 34 -4 43 L-6 55 Q-14 51 -18 25Z',fur);
  paint('M-13 -66 L-6 -61 L-12 -57Z M12 -59 L16 -64 L15 -56Z','#beaea0');
  c.strokeStyle='#414443';c.lineCap='round';c.lineWidth=1.15;
  for(const [ax,ay,bx,by,cx,cy] of [[-4,-47,-2,-43,0,-46],[8,-48,10,-45,12,-49],[3,-40,5,-39,6,-42],[3,-40,2,-38,0,-39]]) {
    c.beginPath();c.moveTo(ax,ay);c.quadraticCurveTo(bx,by,cx,cy);c.stroke();
  }
  paint('M2 -43 L7 -44 L4 -40Z','#4b4643');
  c.lineWidth=.75;
  for(const [x0,y0,x1,y1] of [[-4,-40,-13,-43],[-4,-38,-13,-38],[11,-42,18,-45],[11,-39,20,-40]]) {
    c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();
  }
  goldStar(c,22,-7,31,.18);
  paint('M-7 -23 Q-1 -17 5 -9 Q15 -2 29 -2 Q36 -3 34 1 Q31 6 22 5 Q9 4 -1 -2 Q-8 -9 -11 -15Z','#e7e7d9');
  // A glass jar with a rolled rim and a pile of loose stars is printed beside
  // each cat. Its highlights reveal the dark fabric beneath the clear glass.
  c.save();c.translate(49,14);
  const jar=new Path2D('M2 9 Q0 7 1 4 Q3 1 17 1 L31 2 Q37 2 37 5 L36 9 L33 9 Q33 13 37 18 Q42 23 42 32 L42 64 Q42 68 39 69 Q22 72 0 69 Q-4 69 -4 65 L-4 33 Q-4 24 1 19 Q6 12 5 9Z');
  c.save();c.clip(jar);
  const glass=c.createLinearGradient(-4,0,42,0);
  glass.addColorStop(0,'rgba(203,211,198,.54)');glass.addColorStop(.14,'rgba(176,195,185,.25)');glass.addColorStop(.48,'rgba(226,232,212,.17)');glass.addColorStop(.87,'rgba(178,194,183,.33)');glass.addColorStop(1,'rgba(226,227,205,.63)');
  c.fillStyle=glass;c.fillRect(-6,0,50,74);
  const loose=rng(1213);
  for(let i=0;i<28;i++) {
    const xx=-3+loose()*46,yy=43+loose()*29;
    star(c,xx,yy,3+loose()*4, ['#ead16c','#eddaa0','#d4b463','#f8ebbd','#d9c393'][i%5],loose());
  }
  for(const [xx,yy,rr] of [[5,29,3.7],[16,18,3.2],[30,13,2.7],[29,35,4.2]])star(c,xx,yy,rr,'#f6e5a3',.12);
  c.restore();c.lineWidth=1;c.strokeStyle='rgba(221,225,211,.72)';c.stroke(jar);
  c.strokeStyle='#c5cbb9';c.beginPath();c.ellipse(19,5,17.1,3.3,.015,0,tau);c.stroke();
  c.strokeStyle='rgba(249,248,221,.62)';c.beginPath();c.moveTo(0,31);c.quadraticCurveTo(-1,46,0,61);c.stroke();
  c.restore();c.restore();
}

function canvasMap(canvas, color) {
  const tex=new THREE.CanvasTexture(canvas);tex.wrapS=THREE.RepeatWrapping;
  tex.anisotropy=4;if(color)tex.colorSpace=THREE.SRGBColorSpace;return tex;
}
function curtainTexture(kind) {
  if(typeof document==='undefined')return {};
  const night=kind==='night', w=night?640:1120,h=night?744:618;
  const makeCanvas=()=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a;};
  const ink=makeCanvas(), relief=makeCanvas(), c=ink.getContext('2d'),b=relief.getContext('2d');
  if(!c||!b)return {};
  const random=rng(night?741:623),im=c.createImageData(w,h),bp=b.createImageData(w,h);
  // Irregular slubs interrupt a fine woven ground; the bump map follows the
  // stamped fold marks as well as the threads, independent of scene lighting.
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const k=(j*w+i)*4,n=random(),thread=((i&1)?-.40:.40)+((j%3===0)?.50:-.20);
    const drift=1.15*Math.sin(i*.016+Math.sin(j*.014))+.68*Math.sin(i*.048+j*.011);
    const tone=thread*1.15+(n-.5)*4.3+drift;
    im.data[k]=(night?19:31)+tone;im.data[k+1]=(night?31:31)+tone;im.data[k+2]=(night?39:32)+tone;
    const ht=128+thread*2+(n-.5)*6;
    bp.data[k]=bp.data[k+1]=bp.data[k+2]=ht;bp.data[k+3]=im.data[k+3]=255;
  }
  c.putImageData(im,0,0);b.putImageData(bp,0,0);
  if(night) {
    for(let i=0;i<44;i++){
      const x=random()*w,y=12+random()*(h-24),r=2.3+random()**2*6.9;
      if(i%3){goldStar(c,x,y,r,random()*.7);}
      else {c.fillStyle='#d7deca';c.beginPath();c.moveTo(x,y-r*.78);c.quadraticCurveTo(x+.3*r,y-.1*r,x+.59*r,y);c.lineTo(x,y+.88*r);c.lineTo(x-.52*r,y+.12*r);c.closePath();c.fill();}
    }
    for(const [x,y,r,a] of [[.06,.39,14,-.13],[.24,.23,16,.19],[.40,.53,13,-.2],[.58,.31,17,.06],[.76,.72,15,-.05],[.91,.43,19,.14]]){
      const X=x*w,Y=y*h;
      c.lineWidth=1.15;c.strokeStyle='rgba(200,208,191,.63)';c.beginPath();c.moveTo(X-2,0);c.bezierCurveTo(X+1,Y*.32,X-2,Y*.67,X,Y);c.stroke();
      goldStar(c,X,Y+r*.35,r,a);
    }
    catAndJar(c,.465*w,.747*h,1.59);
  }
  const crease=(ctx,col,x0,y0,dx,dy,bow,thick)=>{
    ctx.beginPath();ctx.moveTo(x0,y0);ctx.bezierCurveTo(x0+dx*.33,y0+dy*.18+bow,x0+dx*.68,y0+dy*.80-bow*.25,x0+dx,y0+dy);ctx.strokeStyle=col;ctx.lineWidth=thick;ctx.lineCap='round';ctx.stroke();
  };
  const strokes=night?32:185;
  for(let j=0;j<strokes;j++){
    const x=random()*w,y=random()*h,dx=(.017+random()**1.55*.16)*w,dy=(random()-.45)*dx*.75,bow=(random()-.5)*dx*.22;
    const a=night?.038:.050+random()*.065,weight=.5+random()**2*1.9;
    const dark=c.createLinearGradient(x,y,x+dx,y+dy);dark.addColorStop(0,'rgba(0,0,0,0)');dark.addColorStop(.33,'rgba(0,0,0,'+a+')');dark.addColorStop(.72,'rgba(0,0,0,'+a*.65+')');dark.addColorStop(1,'rgba(0,0,0,0)');
    const light=c.createLinearGradient(x,y,x+dx,y+dy);light.addColorStop(0,'rgba(207,209,206,0)');light.addColorStop(.43,'rgba(207,209,206,'+(a*.66)+')');light.addColorStop(1,'rgba(207,209,206,0)');
    crease(c,dark,x,y,dx,dy,bow,weight*2.1); crease(c,light,x,y-1.5,dx,dy,bow,weight);
    if(!night){crease(b,'#777777',x,y,dx,dy,bow,weight*2.3);crease(b,'#868686',x,y-1.1,dx,dy,bow,weight*.85);}
  }
  if(!night){
    for(const [height, phase] of pressedFolds){
      // The ridge and its shadow follow the same curved path as the geometry.
      for(const [ctx, color, shift, weight] of [[c,'rgba(155,156,151,.19)',-1.4,2.1],[c,'rgba(2,2,4,.30)',2,3.8],[b,'#8f8f8f',-1,2.4]]){
        ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.beginPath();
        for(let k=0;k<=112;k++){
          const u=k/112, y=(1-foldHeight(u,height,phase))*h+shift;
          if(k===0)ctx.moveTo(0,y);else ctx.lineTo(u*w,y);
        }
        ctx.stroke();
      }
    }
  }
  const source=b.getImageData(0,0,w,h).data,normals=b.createImageData(w,h);
  const gain=night?.005:.012;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=4*(y*w+x),dx=gain*(source[4*(y*w+(x+w-1)%w)]-source[4*(y*w+(x+1)%w)]);
    const dy=gain*(source[4*(Math.min(h-1,y+1)*w+x)]-source[4*(Math.max(0,y-1)*w+x)]);
    const n=1/Math.hypot(dx,dy,1);
    normals.data[i]=127.5*(1+dx*n);normals.data[i+1]=127.5*(1+dy*n);
    normals.data[i+2]=127.5*(1+n);normals.data[i+3]=255;
  }
  b.putImageData(normals,0,0);
  return {map:canvasMap(ink,true),normalMap:canvasMap(relief,false)};
}

function fabric(color,texture={},finish='plain') {
  const shiny=finish==='black', printed=finish==='blue';
  return new THREE.MeshPhysicalMaterial({
    color:texture.map?0xffffff:color,...texture,side:THREE.DoubleSide,vertexColors:true,
    roughness:shiny?.60:printed?.70:.79,metalness:0,
    sheen:shiny?.34:printed?.19:.14,sheenColor:shiny?'#687174':printed?'#687981':'#d5ccbc',sheenRoughness:shiny?.55:.76,
    specularIntensity:shiny?.40:.36
  });
}

const blackPleats=[[.026,.015,.008,-.006],[.14,.035,.021,.017],[.205,.014,.013,-.035],
  [.303,.032,.022,.013],[.37,.010,.027,.016],[.491,.025,.009,-.026],
  [.559,.047,.025,.018],[.615,.013,.013,-.011],[.73,.022,.030,-.012],
  [.818,.037,.018,.025],[.89,.017,.012,-.021],[.972,.021,.024,-.010]];
const bluePleats=[[.03,.024,.019,.009],[.124,.043,.023,-.012],[.206,.023,.012,.022],
  [.324,.051,.020,-.023],[.437,.028,.018,.029],[.491,.018,.009,.014],
  [.61,.037,.026,-.019],[.734,.053,.020,.008],[.842,.022,.014,-.019],[.923,.035,.021,.017]];
const bell=t=>Math.exp(-t*t);
function ridge(u,v,anchors){
  let sum=0;
  for(const [center,width,amplitude,drift] of anchors){
    const black=anchors===blackPleats;
    const at=center+drift*(1-v)+(black?.014:.007)*Math.sin(5.7*v+center*19)*Math.sin(Math.PI*v),t=(u-at)/width;
    const depth=black ? .35+.65*Math.sin(center*19+v*2.05)**2 : .69+.31*Math.sin(center*3+v*2.2)**2;
    if(Math.abs(t)<3.2)sum+=amplitude*(Math.exp(-t*t)-.57*bell((t+1.04)/.65))*depth;
  }
  return sum;
}
function between(u,anchors){
  let i=1;while(i<anchors.length-1 && u>anchors[i])i++;
  const t=THREE.MathUtils.clamp((u-anchors[i-1])/(anchors[i]-anchors[i-1]),0,1);
  return 4*t*(1-t);
}
const hangerU=[0,.107,.247,.367,.535,.664,.822,.932,1];
const blackTucks=(()=>{
  const random=rng(59),tucks=[];
  for(let i=0;i<48;i++)tucks.push([random(),.15+random()*.83,(random()-.44)*2.75,.024+random()*.061,.0017+random()*.0029]);
  return tucks;
})();
// Horizontal packing folds run across the cloth and kink where a vertical pleat meets them.
const pressedFolds=[[.22,.8],[.48,2.4],[.735,4.1]];
function foldHeight(u,height,phase){
  return height+.022*Math.sin(6*u+phase)+.013*Math.sin(19*u+phase)
    +.008*Math.sin(43*u+.8*phase);
}
function curtainPoint(night,u,v,layer=0){
  const lo=far+.023,hi=near-(night?.027:.055),z=THREE.MathUtils.lerp(lo,hi,u),fall=1-v;
  const broad=ridge(u,v,night?bluePleats:blackPleats),gather=Math.exp(-fall*12);
  const puckers=.005*gather*Math.sin(u*295+2*Math.cos(46*u))*Math.sin(27*u+.3)**2;
  const drag=night?.006*Math.sin(24*u+2.1*v):.009*Math.sin(15*u+2*v)*Math.sin(3.2*v+9*u);
  let wrinkles=0;
  if(!night){
    for(const [height,phase] of pressedFolds){
      const d=(v-foldHeight(u,height,phase))/.020;
      const strength=.012+.014*Math.sin(8*u+phase)**2;
      wrinkles+=strength*(bell(d)-.59*bell((d+.98)/.75));
    }
    for(const [center,y,slope,len] of [[.13,.76,.52,.08],[.21,.63,-.44,.12],[.33,.42,.61,.11],[.43,.19,-.65,.12],[.56,.69,.5,.15],[.76,.48,-.83,.11],[.83,.34,.72,.09],[.91,.86,-.41,.10]]){
      const du=(u-center)/len,dv=(v-y-(u-center)*slope)/.024;
      if(Math.abs(du)<2.3&&Math.abs(dv)<3.2)wrinkles+=.009*Math.exp(-du*du)*(Math.exp(-dv*dv)-.55*bell((dv+1.1)/.70));
    }
    for(const [center,y,slope,len,amplitude] of blackTucks){
      const du=(u-center)/len,dv=(v-y-(u-center)*slope)/.012;
      if(Math.abs(du)<2.3&&Math.abs(dv)<3)wrinkles+=amplitude*bell(du)*(bell(dv)-.45*bell((dv+.95)/.72));
    }
  }
  const x=inside-.009-broad-puckers-drag-wrinkles-layer
    +(night?.021*v**5-.049*(1-THREE.MathUtils.smoothstep(v,0,.16)):0);
  // The loose desk-side corner falls partway over the timber fascia.
  const looseHem=.371-.15*bell((u-.027)/.13)-.032*bell((u-.27)/.15)
    +.0028*Math.cos(233*u);
  const hem=(night?.335:looseHem)+.021*Math.sin(4.6*Math.PI*u+.8)+.016*Math.sin(10.7*u+.7)**2-.39*broad;
  const top=rail+.002-(night?.028:.018)*between(u,hangerU)+.003*Math.sin(152*u)*gather
    -(night?0:.020*Math.sin(Math.PI*u)**2);
  return [x,THREE.MathUtils.lerp(hem,top,v),z,.91-1.08*broad+.033*v];
}
function mainCurtain(group,night,mat){
  if(night){
    const mesh=makeSurface(group,mat,134,30,(u,v)=>curtainPoint(true,u,v),2.06,-.09);
    mesh.name='Printed navy side curtain';return;
  }
  // Three separate cuts overlap at the returning edges. Slender lips cast
  // their own shadows onto the neighboring panel instead of painted lines.
  const cuts=[[0,.354,0],[.343,.706,.003],[.696,1,.007]];
  for(const [a,b,layer] of cuts){
    const point=(u,v)=>{
      const t=THREE.MathUtils.lerp(a,b,u),p=curtainPoint(false,t,v,layer);
      p[0]-=.004*bell((1-u)/.028)*(.72+.28*Math.sin(v*8+t*29));
      return p;
    };
    makeSurface(group,mat,58,51,point,b-a,a).name='Overlapping blackout panel';
    if(b<1)makeSurface(group,mat,2,51,(u,v)=>{
      const p=point(1,v);p[0]+=.014*u;p[2]-=.006*u;p[3]*=.80;return p;
    },.004,b-.004);
  }
}
function coverHeight(u,v,night){
  const span=between(u,hangerU),middle=Math.sin(Math.PI*v),length=Math.sin(Math.PI*u);
  let h=rail+.016-(night?.077:.043)*middle*(.37+.63*length);
  if(night)h-=.056*v*v*span+.015*(1-v)*(1-v)*span;
  // Diagonal ridges run from individual ties into a low central pocket.
  for(const [start,drift,amp] of [[.06,.20,.013],[.30,-.15,.010],[.64,.16,.014],[.91,-.22,.015]]){
    const axis=start+drift*(1-v),dist=(u-axis)/(.016+.019*(1-v));
    h+=amp*bell(dist)*middle*(.45+.55*v);
  }
  return h+.0028*Math.sin(23*u+v*7)*middle;
}
function canopy(group,night,stuff){
  const mat=night?stuff.grayCanopy:stuff.darkCanopy,lo=far-.012,hi=near+.008;
  makeSurface(group,mat,94,30,(u,v)=>[
    THREE.MathUtils.lerp(inside-.025,outside,v),coverHeight(u,v,night),THREE.MathUtils.lerp(lo,hi,u),
    .95-.045*Math.sin(Math.PI*v)*between(u,hangerU)
  ]);
  if(night){
    const valancePleats=[[.023,.033,.036,.018],[.074,.012,.021,-.007],[.19,.019,.007,.008],
      [.347,.045,.010,-.029],[.49,.014,.014,.021],[.62,.042,.020,-.017],[.755,.023,.031,.013],
      [.824,.011,.012,-.013],[.97,.040,.018,.010]];
    makeSurface(group,mat,184,12,(u,v)=>{
      const z=THREE.MathUtils.lerp(lo,hi,u),g=ridge(u,v,valancePleats),top=coverHeight(u,0,true);
      const drop=.097+.098*bell((u-.018)/.073)+.048*bell((u-.46)/.20)+.060*bell((u-.87)/.10);
      const scallop=.0028*(1-Math.cos(tau*90*u));
      const x=inside-.025-(1-v)*(.014+g)-.007*Math.sin(Math.PI*v);
      return [x,top-(1-v)*(drop+.30*g+scallop),z,.95+.04*v-.6*g];
    });
  }
  for(const [end,direction] of [[lo,-1],[hi,1]]){
    if (!night && direction < 0) {
      meshDoor(group, inside, outside, far, rail);
      continue;
    }
    const strip=(outside-inside)/1.0;
    const endMat=night?stuff.blueCurtain:mat;
    makeSurface(group,endMat,66,29,(u,v)=>{
      const x=THREE.MathUtils.lerp(inside+.006,outside-.004,u);
      const g=ridge(u,v,night?bluePleats:blackPleats)*(night?.70:.25);
      const z=end+direction*((night?.021-.031*v**5:.010)+g);
      const hem=(night?.326:.389)+.023*Math.sin(4.5*u+.8)-.3*g;
      const top=night?coverHeight(direction===1?1:0,u,true)-.043-.018*between(u,[0,.21,.41,.64,.80,1])
        :rail-.005-.011*between(u,[0,.21,.41,.64,.80,1]);
      return [x,THREE.MathUtils.lerp(hem,top,v),z,.91+.038*v-.8*g];
    },night?strip*direction:.46,night?(direction===1?.03:1.02):.34);
    {
      makeSurface(group,mat,94,10,(u,v)=>{
        const x=THREE.MathUtils.lerp(inside-.025,outside,u),top=coverHeight(direction===1?1:0,u,night);
        const height=night?.080+.094*bell((u-.045)/.14)+.036*bell((u-.46)/.24)+.032*bell((u-.95)/.16):.170+.018*bell((u-.52)/.32);
        const crease=ridge(u,v,bluePleats)*.7;
        const z=end+direction*(.006+(1-v)*(.018+crease)+.007*Math.sin(Math.PI*v));
        return [x,top-(1-v)*(height+.003*(1-Math.cos(tau*45*u))),z,.92+.065*v];
      });
    }
  }
  if(!night){
    for(const [z0,z1] of [[lo,lo+.09],[hi-.13,hi]])makeSurface(group,mat,10,10,(u,v)=>{
      const z=THREE.MathUtils.lerp(z0,z1,u),x=inside+.013+.004*Math.sin(9*u+v);
      return [x,THREE.MathUtils.lerp(.39,rail+.005,v),z,.86+.09*v];
    });
    // The desk-side corner of the black sheet is turned back over the grey
    // end. The little loose flap rises above the tight, smooth roof corner.
    const corner = (u,v)=>{
      const width=.083+.165*v,x=inside-.018+u*width;
      const top=rail+.012+.068*bell((u-.71)/.36)-.025*u;
      const y=THREE.MathUtils.lerp(1.14+.18*u,top,v);
      const fold=.025*bell((u-.19-.14*v)/.16)-.009*bell((u-.68+.1*v)/.12);
      const z=lo-.056-fold-.012*(1-u)*(1-v);
      return [x,y,z,.84+.12*v-.7*fold];
    };
    makeSurface(group,stuff.blackCurtain,42,23,corner,.13,.66);
    makeSurface(group,stuff.patch,10,8,(u,v)=>{
      const p=corner(.61+.29*u,.28+.18*v);
      p[2]-=.0016;return p;
    }).name='Sewn eyelet patch';
    const [ex,ey,ez]=corner(.80,.377);
    const eyelet=new THREE.Mesh(new THREE.TorusGeometry(.0079,.0024,7,24),stuff.metal);
    eyelet.position.set(ex,ey,ez-.0039);group.add(eyelet);
    const hole=new THREE.Mesh(new THREE.CircleGeometry(.0061,20),stuff.blackCurtain);
    hole.rotation.y=Math.PI;hole.position.set(ex,ey,ez-.0032);group.add(hole);
  }
}
function pipe(group, mat, x, y, z, radius, length, axis) {
  const mesh = new THREE.Mesh(pole, mat);
  mesh.position.set(x,y,z);
  mesh.scale.set(radius,length,radius);
  if (axis === 'x') mesh.rotation.z = Math.PI/2;
  if (axis === 'z') mesh.rotation.x = Math.PI/2;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);
}

function hangRings(group,mat,night) {
  const points=[];
  for(const [i,u] of hangerU.entries()){
    const z=THREE.MathUtils.lerp(far+.018,near-.018,u);
    if(i%2===0)points.push([inside+.003,rail+.006,z,0]);
    if(night)points.push([outside-.024,rail+.023,z,0]);
  }
  for(const z of [far+.010,near-.012])for(const u of [0,.24,.52,.77,1]){
    points.push([THREE.MathUtils.lerp(inside+.006,outside-.026,u),rail+.008,z,Math.PI/2]);
  }
  const shape=new THREE.TorusGeometry(.014,.0023,6,18),rings=new THREE.InstancedMesh(shape,mat,points.length),pose=new THREE.Object3D();
  points.forEach(([x,y,z,rotation],i)=>{
    pose.position.set(x,y,z);pose.rotation.set(.08*Math.sin(i*1.7),rotation,.09*Math.cos(2.3*i));
    pose.scale.set(1,1.18,1);pose.updateMatrix();rings.setMatrixAt(i,pose.matrix);
  });
  rings.castShadow=true;group.add(rings);
}
function tie(group,mat,x,y,z,length,tilt){
  makeSurface(group,mat,2,9,(u,v)=>{
    const fall=(1-v),a=fall*2.8+tilt;
    return [x+fall*.014*Math.sin(a)+(u-.5)*.010*Math.cos(a),y-length*fall,
      z+fall*.014*Math.cos(a)+(u-.5)*.010*Math.sin(a),.93+.07*v];
  });
}
function cord(group,material,points,r) {
  const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
  const mesh=new THREE.Mesh(new THREE.TubeGeometry(path,8,r,5,false),material);
  mesh.castShadow=true;group.add(mesh);return mesh;
}
function outsole(group,mat,y,thickness,pad=0){
  const s=new THREE.Shape(),toe=-.133-pad,heel=.130+pad,w=.050+pad;
  s.moveTo(toe,-.009);s.bezierCurveTo(toe,-w*.80,-.106,-w,-.073,-w);
  s.bezierCurveTo(-.004,-w,.018,-.71*w,.058,-.80*w);s.bezierCurveTo(.107,-w*.92,heel,-w*.75,heel,-.008);
  s.bezierCurveTo(heel,w*.65,.114,w*.84,.071,w*.89);s.bezierCurveTo(.04,w*.88,.007,w*.77,-.038,w*.93);
  s.bezierCurveTo(-.092,w*1.16,toe,w*.9,toe,-.009);s.closePath();
  const geom=new THREE.ExtrudeGeometry(s,{depth:thickness,steps:1,bevelEnabled:true,bevelThickness:.0017,bevelSize:.0017,bevelSegments:2,curveSegments:10});
  geom.rotateX(Math.PI/2);const mesh=new THREE.Mesh(geom,mat);mesh.position.y=y;mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
}
function shoeArch(group,mat,stations,base){
  // Cross-sections of the upper vary independently in width and instep height.
  const pos=[],idx=[],steps=18;
  stations.forEach(([x,w,h],i)=>{
    for(let j=0;j<=steps;j++){
      const a=j*Math.PI/steps;pos.push(x,base+h*Math.sin(a)**.80,w*Math.cos(a));
      if(i<stations.length-1&&j<steps){const k=i*(steps+1)+j;idx.push(k,k+steps+1,k+1,k+1,k+steps+1,k+steps+2);}
    }
  });
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,mat);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
}
function sideMark(group,mat,sign){
  const points=[[.067,.058,.045],[.031,.046,.047],[-.030,.052,.047],[-.008,.036,.047],[.035,.037,.046],[.073,.052,.043]];
  const pos=points.flatMap(([x,y,z])=>[x,y,sign*z]);
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setIndex([0,1,5,1,4,5,1,2,4,2,3,4]);geo.computeVertexNormals();group.add(new THREE.Mesh(geo,mat));
}
function trainerCollar(group,stuff){
  // Successive rings go up the outside of the heel, turn over the padded rim,
  // then descend to the footbed so the ankle opening has a real recess.
  const rings=[[.070,.067,.044,.034],[.073,.065,.045,.055],[.076,.060,.043,.083],
    [.076,.056,.042,.092],[.075,.051,.038,.096],[.074,.043,.031,.089],
    [.074,.039,.028,.067],[.074,.032,.023,.047]];
  const sections=32,pos=[],indices=[];
  for(let row=0;row<rings.length;row++){
    const [cx,rx,rz,level]=rings[row];
    for(let k=0;k<sections;k++){
      const angle=tau*k/sections, profile=Math.cos(angle);
      const lip=row===0?0:.010*profile;
      pos.push(cx+rx*profile,level+lip,rz*Math.sin(angle));
      if(row+1<rings.length){
        const a=row*sections+k,b=row*sections+(k+1)%sections;
        indices.push(a,a+sections,b,b,a+sections,b+sections);
      }
    }
  }
  const shell=new THREE.BufferGeometry();
  shell.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));shell.setIndex(indices);
  shell.addGroup(0,5*sections*6,0);shell.addGroup(5*sections*6,2*sections*6,1);
  shell.computeVertexNormals();
  const heel=new THREE.Mesh(shell,[stuff.shoe,stuff.inner]);heel.name='Padded black heel and recessed collar';
  heel.castShadow=heel.receiveShadow=true;group.add(heel);
  oval(group,stuff.inner,.074,.049,0,.036,.004,.026);
}
function shoePair(group,stuff){
  for(const [fraction,angle] of [[.73,-.19],[.82,.07]]){
    const s=new THREE.Group();s.position.set(.458,0,far+(near-far)*fraction);s.rotation.y=angle;group.add(s);
    outsole(s,stuff.rubber,.013,.010);outsole(s,stuff.slipper,.022,.009);
    oval(s,stuff.footbed,.044,.023,0,.078,.008,.037);
    for(const slope of [-1,1])for(let i=-2;i<=2;i++){
      const x=.044+i*.020;
      const half=.025*(1-.11*Math.abs(i));
      cord(s,stuff.tread,[[x-slope*.014,.028,-half],[x,.032,0],[x+slope*.014,.028,half]],.0009);
    }
    shoeArch(s,stuff.slipper,[[-.132,.018,.009],[-.119,.039,.027],[-.093,.046,.043],[-.056,.047,.051],[-.027,.043,.050]],.023);
    cord(s,stuff.tread,[[-.028,.024,-.043],[-.028,.059,-.029],[-.028,.073,0],[-.028,.059,.029],[-.028,.024,.043]],.0023);
  }
  for(const [fraction,angle] of [[.164,1.24],[.331,-1.30]]){
    const s=new THREE.Group();s.position.set(.422,0,far+(near-far)*fraction);s.rotation.y=angle;group.add(s);
    outsole(s,stuff.shoe,.014,.011,.001);outsole(s,stuff.sole,.029,.015);
    s.name='Two-tone running shoe';
    shoeArch(s,stuff.trainerUpper,[[-.131,.014,.004],[-.119,.038,.017],[-.096,.049,.029],
      [-.064,.050,.034],[-.041,.048,.038],[-.017,.047,.046],[.012,.045,.052],[.040,.043,.050]],.032);
    trainerCollar(s,stuff);
    const tongue=oval(s,stuff.meshToe,-.006,.079,0,.054,.009,.027);tongue.rotation.z=.33;
    for(const sign of [-1,1]){
      const piping=[[-.056,.056,.031],[-.037,.067,.029],[-.012,.075,.027],[.017,.084,.027],[.038,.082,.032]];
      cord(s,stuff.shoe,piping.map(([x,y,z])=>[x,y,sign*z]),.005);
      const seam=[[-.113,.050,.029],[-.094,.055,.038],[-.071,.054,.044],[-.044,.052,.045]];
      cord(s,stuff.sole,seam.map(([x,y,z])=>[x,y,sign*z]),.0012);
    }
    for(let j=0;j<4;j++){
      const x=-.045+j*.018,y=.064+j*.0055;
      cord(s,stuff.lace,[[x,y,-.025],[x+.005,y+.008,-.012],[x+.014,y+.006,.016],[x+.015,y+.001,.024]],.0018);
      cord(s,stuff.lace,[[x,y,.024],[x+.008,y+.009,0],[x+.014,y+.002,-.023]],.0017);
    }
    sideMark(s,stuff.shoe,-1);sideMark(s,stuff.shoe,1);
  }
}
function makeBed(parts, side, stuff) {
  const group = new THREE.Group();
  const night = side === 1;
  group.name = night ? 'Bed — navy star curtain' : 'Bed — black curtain';
  group.scale.x = side;
  const length = near - far, middle = (near+far)/2, cx = (inside+outside)/2;
  block(group, stuff.darkWood, cx, .301, middle, .985, .13, length);
  block(group, stuff.mattress, cx, .405, middle, .96, .09, length-.04);
  const baseBottom = night ? .152 : .060;
  const sideHeight = .378 - baseBottom;
  const sideY = baseBottom + sideHeight / 2;
  block(group, stuff.wood, inside, sideY, middle, .046, sideHeight, length+.025);
  block(group, stuff.edge, inside-.006, .387, middle, .063, .031, length+.034);
  for (const z of [far+.013, near-.013]) {
    block(group, stuff.wood, cx, sideY, z, 1.005, sideHeight, .038);
    for (const x of [inside+.035, outside-.045]) {
      block(group, stuff.darkWood, x, .161, z, .061, .316, .067);
      pipe(group, stuff.metal, x, .94, z, .012, 1.075, 'y');
    }
    const endRail = z < middle ? far+.010 : near-.012;
    pipe(group, stuff.metal, cx, rail+.005, endRail, .0070, .98, 'x');
  }
  pipe(group, stuff.metal, inside+.003, rail+.004, middle, .0068, length, 'z');
  pipe(group, stuff.metal, outside-.024, rail+.023, middle, .0070, length, 'z');
  hangRings(group,stuff.metal,night);
  if(night){
    for(const z of [far-.018,near+.015]){
      pipe(group,stuff.metal,inside-.015,.934,z,.0103,1.083,'y');
      oval(group,stuff.metal,inside-.015,rail+.015,z,.017,.019,.017);
      tie(group,stuff.grayCanopy,inside-.040,rail-.072,z+.022,.087,.5);
    }
    tie(group,stuff.grayCanopy,inside-.040,rail-.078,far+.105,.073,1.1);
  }
  for (const fraction of [.34,.67]) {
    const z = far + length*fraction;
    block(group, stuff.seam, inside-.024, sideY, z, .002, sideHeight-.008, .004);
  }
  mainCurtain(group, night, night ? stuff.blueCurtain : stuff.blackCurtain);
  canopy(group, night, stuff);
  // Only the aisle-facing print is documented. A plain wall-side lining
  // closes the enclosure when the room wall is hidden in cutaway view.
  const lining = makeSurface(group, night ? stuff.navyLining : stuff.darkCanopy, 46, 10, (u,v) => {
    const z = THREE.MathUtils.lerp(far-.006,near+.004,u);
    const fold = Math.sin(tau*(5.3*u+.12*Math.sin(4.2*u)+.06*(1-v)));
    const x = outside-.003+.008*fold*Math.sin(Math.PI*u);
    const bottom = .387+.018*Math.sin(tau*1.65*u)+.008*fold;
    const top = night ? rail+.014-.076*between(u,hangerU) : rail+.007+.003*Math.cos(tau*5.2*u);
    return [x,THREE.MathUtils.lerp(bottom,top,v),z,.87+.085*v+.026*fold];
  });
  lining.name = 'Plain wall-side curtain lining';
  block(group,stuff.wood,outside-.012,sideY,middle,.030,sideHeight,length+.020);
  block(group,stuff.edge,outside-.012,.387,middle,.038,.029,length+.024);
  if(!night){
    shoePair(group,stuff);
    addBedEndLuggage(group);
  }
  parts.add(group);
}

export function makeBeds() {
  const parts = new THREE.Group();
  parts.name = 'Curtained beds';
  const standard = color => new THREE.MeshStandardMaterial({color, roughness:.79});
  // Rotate the grain so it follows the long edge of each bed board.
  const bedVeneer = woodMap.clone();
  bedVeneer.rotation = Math.PI / 2;
  bedVeneer.repeat.set(1.1, 0.7);
  bedVeneer.needsUpdate = true;
  const stuff = {
    wood:new THREE.MeshStandardMaterial({color:'#d1bd9f',map:bedVeneer,roughness:.64}), edge:standard('#dfc49b'),
    darkWood:standard('#87725c'), mattress:standard('#c7c2b1'),
    seam:standard('#8a7b67'), metal:standard('#dedfd8'),
    rubber:standard('#797970'), slipper:standard('#a7a599'), footbed:standard('#868579'),tread:standard('#969588'),
    inner:standard('#191b1a'), sole:standard('#d1d0c4'), shoe:standard('#222729'),meshToe:standard('#242829'),
    lace:standard('#4d5150'),trainerUpper:standard('#dbdace'),
    patch:fabric('#c7ae75'), blueCurtain:fabric('#131f27',curtainTexture('night'),'blue'),
    blackCurtain:fabric('#1f1f20',curtainTexture('black'),'black'),
    grayCanopy:addSurfaceGrain(fabric('#c6c5b6'),'woven',12,6,.20),
    darkCanopy:addSurfaceGrain(fabric('#9a9b94'),'woven',12,6,.16), navyLining:fabric('#1b2a32')
  };
  makeBed(parts,-1,stuff);
  makeBed(parts,1,stuff);
  return parts;
}
