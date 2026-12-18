// A separate exterior, centred on the drawing. Ground is three storeys
// below the rooms. No exterior meshes enter the building GLB or shadow map.
export function makeOutlook({THREE:T,scene,renderer}){
 const garden=new T.Group();
 garden.name='Neighbourhood';
 // Render after opaque furniture, so depth testing discards hidden façades.
 garden.renderOrder=12;
 garden.position.set(11,0,7);scene.add(garden);
 let seed=6067;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const between=(a,b)=>a+rnd()*(b-a);
 const pick=values=>values[Math.floor(rnd()*values.length)];
 function texture(size,paint){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  paint(canvas.getContext('2d'));
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;
  tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  return tex;
 }
 // Mixed panes, closed blinds, recessed balconies and gently stained render.
 const walls=texture(1024,c=>{
  c.fillStyle='#dedcd3';c.fillRect(0,0,1024,1024);
  for(let block=0;block<4;block++){
   const balcony=block%2;
   c.save();c.translate(block%2*512,block>=2?512:0);
   for(let row=0;row<6;row++){
    const h=512/6,y=row*h;
    for(let bay=0;bay<5;bay++){
     const w=512/5,x=bay*w;
     const recessed=balcony&&(bay===1||bay===4);
     const width=recessed?90:(block<2?55:67);
     const left=x+(w-width)*.5,top=y+12,height=recessed?65:46;
     c.fillStyle=recessed?'#756f66':'#b8b6ac';
     c.fillRect(left-2,top-2,width+5,height+6);
     c.fillStyle='#5f6869';c.fillRect(left,top,width,height);
     c.fillStyle=pick(['#98a4a7','#84929a','#afafaa','#8f9796','#c5c3bb','#a6afb1']);
     c.fillRect(left+2,top+3,width-4,height-5);
     for(let i=0;i<3;i++){
      const u=left+i*width/3;
      if(rnd()<.66){
       c.fillStyle=pick(['#d0d0c6','#c0c3c0','#bdb9ae','#919596','#737a7c']);
       c.fillRect(u+2,top+2,width/3-3,height*between(.22,.96));
      }
      c.fillStyle='#677273';c.fillRect(u,top,1.65,height);
     }
     c.fillStyle='#5d6867';c.fillRect(left,top+height*.65,width,1.5);
     c.fillStyle='#313c4033';c.fillRect(left,top,width,6);
     c.fillStyle='#efefe5';c.fillRect(left-1,top+height,width+3,2);
     if(recessed){
      c.fillStyle='#4b5150';c.fillRect(left,y+56,width,2);
      c.fillStyle='#737d7e';c.fillRect(left,y+67,width,8);
      for(let j=0;j<12;j++)c.fillRect(left+7.5*j,y+57,1,17);
      if(rnd()<.5){c.fillStyle='#57624c';c.fillRect(left+6,y+52,12,14)}
     }
    }
    c.fillStyle='#c8c6be';c.fillRect(0,y+h-6,512,6);
    c.fillStyle='#aeada7';c.fillRect(0,y+h-1,512,1);
   }
   c.restore();
  }
 });
 // Four distinct crowns. Each branch carries irregular shaded clumps of
 // foliage at three spatial scales. The alpha test preserves holes for sky.
 const leaves=texture(1024,c=>{
  for(let i=0;i<4;i++){
   c.save();c.translate(i%2*512+256,i>=2?1004:492);
   c.beginPath();c.rect(-255,-491,510,510);c.clip();
   const tint=pick([0,5,12]),stretch=between(.88,1.08);
   c.lineCap='round';c.strokeStyle='#555448';
   c.lineWidth=9;c.beginPath();c.moveTo(0,8);c.lineTo(-6,-245);c.stroke();
   const buds=[];
   for(let j=0;j<34;j++){
    const angle=j*2.4,z=Math.sqrt(rnd()),x=164*z*Math.sin(angle),y=-274+Math.cos(angle)*z*134*stretch;
    c.lineWidth=between(1,4);c.beginPath();c.moveTo(-3,y*.46);
    c.quadraticCurveTo(x*.6,y*.56,x,y);c.stroke();
    for(let b=0;b<10;b++){
     const r=Math.sqrt(rnd())*55,a=rnd()*6.28;
     buds.push([x+Math.cos(a)*r,y+Math.sin(a)*r,rnd()]);
    }
   }
   for(const [x,y,n] of buds){
    const brightness=between(0,17)+n*30-(y+270)*.1;
    const reach=between(12,32);
    for(let k=0;k<4;k++){
     const l=Math.round(56+brightness+k*7);
     c.fillStyle='rgb('+(l+tint)+','+(l+16)+','+(l*.82|0)+')';
     for(let p=0;p<22;p++){
      const r=Math.sqrt(rnd())*reach,a=rnd()*6.28;
      const s=k===0?between(5,9):between(.5,3);
      const bx=x+r*Math.cos(a),by=y+r*Math.sin(a)-k*4;
      if(k===0){c.fillRect(bx,by,s,s);continue}
      c.fillRect(bx-s*.5,by,s*1.6,s*.9);
      c.fillRect(bx,by-s*.4,s*.72,s*1.7);
     }
    }
   }
   c.restore();
  }
 });
 function batch(map,extra={}){
  const position=[],uv=[],color=[],index=[];
  const mat=new T.MeshBasicMaterial({vertexColors:true,map,side:T.DoubleSide,...extra});
  function panel(vertices,tint,id){
   const base=position.length/3;
   const u=(id%2)*.5+.002,v=id>=2?.002:.502;
   uv.push(u,v,u+.496,v,u+.496,v+.496,u,v+.496);
   for(const p of vertices){position.push(...p);color.push(...tint)}
   index.push(base,base+1,base+2,base,base+2,base+3);
  }
  function add(){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(position,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   geo.setIndex(index);
   const mesh=new T.Mesh(geo,mat);garden.add(mesh);
  }
  return {panel,mat,add};
 }
 const towers=batch(walls), roof=batch(null), trees=batch(leaves,{alphaTest:.39}), windows=batch(null);
 const scale=(rgb,k)=>rgb.map(v=>v*k);
 for(let i=0;i<25;i++){
  const angle=i*2.4,d=between(73,139);
  const x=Math.cos(angle)*d,z=Math.sin(angle)*d;
  const w=between(16,28),depth=between(10,17),height=pick([5,7,8,10,12,14,18]);
  const tint=scale(pick([[1,.97,.92],[.79,.81,.84],[.94,.94,.92]]),between(.84,1.03));
  const corners=[[x-w/2,z-depth/2],[x+w/2,z-depth/2],[x+w/2,z+depth/2],[x-w/2,z+depth/2]];
  const at=(n,y)=>[corners[n][0],y,corners[n][1]];
  for(let face=0;face<4;face++){
   const j=(face+1)%4;
   if((face===0&&z<0)||(face===1&&x>0)||(face===2&&z>0)||(face===3&&x<0))continue;
   const shade=scale(tint,[.84,.63,.76,.51][face]);
   const id=Math.floor(rnd()*4);
   towers.panel([at(face,-9.6),at(j,-9.6),at(j,height),at(face,height)],shade,id);
   roof.panel([at(face,height),at(j,height),at(j,height+.28),at(face,height+.28)],shade,0);
   for(let k=0;k<4;k++){
    const row=Math.floor(rnd()*6),column=Math.floor(rnd()*5);
    const point=(a,b)=>[x+(corners[face][0]-x)*(1-a)+(corners[j][0]-x)*a+[0,.05,0,-.05][face],
     -9.6+b*(height+9.6),z+(corners[face][1]-z)*(1-a)+(corners[j][1]-z)*a+[-.05,0,.05,0][face]];
    const u=(column+.28)/5,v=(row+.37)/6;
    windows.panel([point(u,v),point(u+.083,v),point(u+.083,v+.065),point(u,v+.065)],scale([1,.69,.39],between(.25,.9)),0);
   }
  }
  roof.panel(corners.map((_,j)=>at(j,height)),scale(tint,.65),0);
  const y=height+between(.8,2.4);
  roof.panel([[x-4,height,z],[x+2,height,z],[x+2,y,z],[x-4,y,z]],scale(tint,.8),0);
  roof.panel([[x+2,height,z-4],[x+2,height,z+3],[x+2,y,z+3],[x+2,y,z-4]],scale(tint,.71),0);
 }
 const shadows=[];
 for(let i=0;i<188;i++){
  const a=i*2.4,r=between(23,66),x=Math.sin(a)*r,z=Math.cos(a)*r;
  const height=between(7,14.8),w=height*between(.32,.51),dx=Math.cos(a)*w,dz=-Math.sin(a)*w;
  shadows.push([x,z,w]);
  const haze=(r-23)/43,shade=scale([.84+haze*.42,.91+haze*.31,.99+haze*.81],between(.72,1.15));
  trees.panel([[x-dx,-9.6,z-dz],[x+dx,-9.6,z+dz],[x+dx,height-9.6,z+dz],[x-dx,height-9.6,z-dz]],shade,Math.floor(rnd()*4));
 }
 // Understorey at the edge of the path. Uneven widths and low branches
 // break the line of trunks at the bottom of a window.
 for(let i=0;i<98;i++){
  const a=i*2.4,r=between(22,39),x=Math.sin(a)*r,z=Math.cos(a)*r;
  const h=between(2.4,5.7),w=h*between(.56,.85),dx=Math.cos(a)*w,dz=-Math.sin(a)*w;
  trees.panel([[x-dx,-11,z-dz],[x+dx,-11,z+dz],[x+dx,h-9.6,z+dz],[x-dx,h-9.6,z-dz]],
   scale([.57,.66,.68],between(.72,1.25)),Math.floor(rnd()*4));
  shadows.push([x,z,w*.75]);
 }
 const lawn=texture(1024,c=>{
  c.fillStyle='#7a8367';c.fillRect(0,0,1024,1024);
  c.translate(512,512);c.scale(6.4,6.4);
  c.strokeStyle='#a9a69b';c.lineWidth=3;c.strokeRect(-15,-12,30,24);
  c.lineWidth=2;c.beginPath();c.moveTo(-60,25);c.bezierCurveTo(-25,48,0,-1,60,28);c.stroke();
  for(let i=0;i<18000;i++){
   c.fillStyle=pick(['#818b6930','#8a835129','#9395832a','#3b44311f']);
   c.fillRect(between(-80,80),between(-80,80),between(.15,1.4),between(.15,1.5));
  }
  c.fillStyle='#28372855';c.fillRect(-12,-9,24,18);
  for(const [x,z,w] of shadows){
   const g=c.createRadialGradient(x,z,0,x,z,w*1.6);
   g.addColorStop(0,'#121d13af');g.addColorStop(.56,'#27382762');g.addColorStop(1,'#31412b00');
   c.fillStyle=g;c.fillRect(x-w*2,z-w*2,w*4,w*4);
  }
 });
 const ground=new T.Mesh(new T.PlaneGeometry(160,160),new T.MeshBasicMaterial({map:lawn}));
 ground.rotation.x=-Math.PI/2;ground.position.y=-9.5;garden.add(ground);
 for(const b of [trees,roof,towers,windows])b.add();
 const mist=new T.Color();
 for(const b of [towers,roof,trees]){
  b.mat.onBeforeCompile=shader=>{
   shader.uniforms.mist={value:mist};
   shader.fragmentShader='uniform vec3 mist;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',
    'outgoingLight=mix(outgoingLight,mist,0.66*smoothstep(12.,138.,1./gl_FragCoord.w));\n#include <opaque_fragment>');
  };
 }
 const sky=new T.SphereGeometry(180,30,26);
 const coords=sky.attributes.position;
 const skyColor=new T.Float32BufferAttribute(new Float32Array(coords.count*3),3);
 sky.setAttribute('color',skyColor);
 garden.add(new T.Mesh(sky,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide})));
 // The light sky fades to a pale horizon. Soft colours keep the view
 // subordinate to the interior. Windows glow only in the evening scene.
 const presets={
  day:[[1.74,1.85,2],[.41,.73,1.08],[1.23,1.28,1.33]],
  morning:[[1.98,1.58,1.27],[.53,.79,1.24],[1.35,1.17,1.01]],
  afternoon:[[2,1.49,.93],[.42,.67,1.04],[1.42,1.12,.81]],
  evening:[[.098,.107,.139],[.018,.034,.074],[.083,.093,.124]]
 };
 let last=null;
 function style(interior,period){
  garden.visible=interior;
  if(last===period)return;
  last=period;
  const [horizon,zenith,light]=presets[period]||presets.day;
  mist.setRGB(...scale(horizon,.55));
  for(let i=0;i<coords.count;i++){
   const t=Math.min(1,Math.max(0,coords.getY(i)/145))**.59;
   skyColor.setXYZ(i,...horizon.map((v,j)=>v*(1-t)+zenith[j]*t));
  }
  skyColor.needsUpdate=true;
  for(const b of [trees,towers,roof])b.mat.color.setRGB(...light);
  ground.material.color.setRGB(...light);
  windows.mat.visible=period==='evening';
 }
 return {style,garden};
}
