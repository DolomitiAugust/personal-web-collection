// Survey drawing coordinates. Machine measurements are taken at the centre
// of each existing glass porthole and the front of its original display.
const laundry={
 A:[[446.3,573.3,19.74,8.57,448.40,581.93,37.38,9.75,5.06]],
 C:[[446.22,573,18.39,8.91,448.60,580.1,37.7,9.81,4.24]],
 D:[1,43.4].map(h=>[445.01,559,h+18,9.10,446.61,567,h+37,8.93,4.02]),
 E:[[445.44,559,17.78,8.35,446.74,567,36.66,8.84,3.37]]
};
laundry.B=laundry.A;
const hobs={
 A:[509.25,568,44.25,5.94,50.6], B:[509.25,568,44.25,5.94,50.6],
 C:[504.2,568.1,44.32,6.07,50], D:[606.8,548.8,44.27,6.72,48.7],
 E:[512.38,562.45,43.63,3.66,49.4]
};
const P=48.775;
const pos=(x,z,h)=>[(x-24)/P,h/P,(z-23.5)/P];

// A curved insert behind the original bezel. The steel perforations turn
// with the drum, the load falls back under gravity, and the glazing stays put.
function drum(T,radius,dryer){
 const geometry=new T.RingGeometry(0,radius,64,10);
 const {position}=geometry.attributes;
 for(let j=0;j<position.count;j++){
  const u=position.getX(j)/radius,v=position.getY(j)/radius;
  position.setZ(j,-.014*(u*u+v*v));
 }
 const material=new T.ShaderMaterial({
  uniforms:{turn:{value:0},dry:{value:dryer?1:0}},
  vertexShader:`
    varying vec2 disk;
    void main(){
      disk=uv*2.-1.;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    varying vec2 disk;
    uniform float turn, dry;
    void main(){
      vec2 p=disk;
      float a=atan(p.y,p.x),r=length(p);
      float spoke=cos(3.*(a+turn));
      float steel=smoothstep(.62,.98,r)*(.27+.13*sin(a*2.));
      vec2 holes=vec2((a+turn)*10.185916,r*18.);
      steel*=.46+.54*smoothstep(.17,.31,length(fract(holes)-.5));
      vec3 color=vec3(.02,.031,.039)+steel*vec3(.78,.87,1.);
      color+=.25*smoothstep(.972,.999,spoke)*smoothstep(.44,.79,r);
      vec2 q=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*p;
      float ridge=sin(17.*q.y+3.*sin(7.*q.x))+sin(11.*q.x-5.*q.y+2.*sin(q.y*8.));
      float edge=p.y+.11*sin(turn*3.)+.23*p.x-.14*ridge;
      vec3 folds=mix(vec3(.065,.12,.16),vec3(.32,.34,.32),smoothstep(-.15,.45,ridge));
      color=mix(color,folds*(.61+.18*ridge),1.-smoothstep(.08,.15,edge));
      float ripple=.012*sin(12.*p.x+turn*3.)+.018*cos(7.*p.x-turn);
      color+=vec3(.035,.055,.064)*(1.-dry)*(1.-smoothstep(-.54,-.52,p.y+ripple));
      color*=1.-.8*smoothstep(.74,1.,r);
      color+=vec3(.11,.13,.14)*(1.-smoothstep(.01,.24,abs(p.y-.5+.18*p.x+.19*r*r)));
      color+=vec3(.31)*smoothstep(.96,.995,r)*max(0.,.18-p.x*p.y);
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }`
 });
 return new T.Mesh(geometry,material);
}

function display(T,w,h){
 const face=document.createElement('canvas');
 face.width=256;face.height=104;
 const c=face.getContext('2d'), map=new T.CanvasTexture(face);
 map.colorSpace=T.SRGBColorSpace;
 const screen=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}));
 let shown='';
 screen.userData.readout=seconds=>{
  const value=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  if(value===shown)return;
  shown=value;c.fillStyle='#142026';c.fillRect(0,0,256,104);
  c.fillStyle='#a3ede2';c.textBaseline='middle';c.font='500 68px monospace';
  c.fillText(value,65,55);
  c.beginPath();c.moveTo(26,34);c.lineTo(50,52);c.lineTo(26,70);c.fill();
  map.needsUpdate=true;
 };
 return screen;
}

// Small rising wisps at the edge of the actual saucepan. Only the French
// cooker has a gas crown. Induction zones have a thin power indicator.
function cooking(T,edition,r,h) {
 const gas=edition==='E';
 const group=new T.Group();
 const ring=new T.Mesh(new T.TorusGeometry(r,.0024,6,54),
   new T.MeshBasicMaterial({color:gas?0x368aff:0xf47341,toneMapped:false}));
 ring.rotation.x=Math.PI/2;group.add(ring);
 if(gas){
  const flames=new T.InstancedMesh(new T.ConeGeometry(.007,.022,8),
   new T.MeshBasicMaterial({color:0x62beff,transparent:true,opacity:.75,depthWrite:false}),24);
  for(let i=0;i<24;i++){
   const a=Math.PI*i/12;
   flames.setMatrixAt(i,new T.Matrix4().makeRotationZ(-.32).premultiply(new T.Matrix4().makeRotationY(a)).setPosition((r+.006)*Math.cos(a),.009,-(r+.006)*Math.sin(a)));
  }
  group.add(flames);
 }
 const cloud=new T.BufferGeometry(), n=24;
 const position=new T.BufferAttribute(new Float32Array(3*n),3);
 cloud.setAttribute('position',position);
 const mist=new T.Points(cloud,new T.ShaderMaterial({
  vertexShader:`
    varying float strength;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      float t=position.y;
      gl_Position=projectionMatrix*p;
      gl_PointSize=clamp((10.+125.*t)/max(.2,-p.z),2.,86.);
      strength=.12*sin(8.8*t);
    }`,
  fragmentShader:`
    varying float strength;
    void main(){
      vec2 p=gl_PointCoord-.5;
      gl_FragColor=vec4(.98,.98,.95,strength*(1.-smoothstep(.02,.5,length(p))));
    }`,transparent:true,depthWrite:false
 }));
 mist.position.set(0,h,edition==='D'?0:r*.85);
 mist.frustumCulled=false;
 group.add(mist);
 group.userData.animate=time=>{
  for(let i=0;i<n;i++){
   const t=(i/n+time*.54)%1;
   position.setXYZ(i,(.008+.033*t)*Math.sin(i*13.77+t*6),t*.35,.018*Math.sin(t*8+i*3.75)-.05*t*t);
  }
  position.needsUpdate=true;
 };
 return group;
}

export function makeAppliances({THREE:T,scene,edition}){
 const items=[],owners=new Map(),box=new T.BoxGeometry(),surface=new T.MeshBasicMaterial({side:T.DoubleSide});
 function install(kind,zh,en,target,from,aim,lens,size,build) {
  const proxy=new T.Mesh(box,surface);
  proxy.position.set(...target);proxy.scale.set(...size);proxy.updateMatrixWorld();
  let model,on=false,elapsed=0,started=0;
  const item={kind,zh,en,view:[from,aim,lens],point:proxy.position,
   get on(){return on},
   set(value){
    if(value&&!model){model=build();scene.add(model)}
    const now=performance.now()/1000;
    if(on)elapsed+=now-started;
    on=value;started=now;
    if(model){model.visible=on;model.userData.animate(elapsed)}
    return true;
   },
   tick(dt){
    if(!on)return false;
    model.userData.animate(elapsed+performance.now()/1000-started);
    return true;
   }
  };
  items.push(item);owners.set(proxy,item);
 }
 laundry[edition].forEach(([x,z,y,r,dx,dz,dy,w,h],i)=>{
  const dryer=i===1, pulled=edition==='A'||edition==='B';
  install(dryer?'dryer':'washer',dryer?'烘干机':'洗衣机',dryer?'Tumble dryer':'Washing machine',
   pos(x,z,y+2),pulled?pos(x-38,z+5,y+16):pos(x-56,z-7,y+23),pos(x,z,y+3),pulled?19:29,[.105,.81,.577],()=>{
    const model=new T.Group(),port=drum(T,r/P,dryer),led=display(T,w/P,h/P);
    for(const mesh of [port,led]){mesh.rotation.y=-Math.PI/2;model.add(mesh)}
    port.position.set(...pos(x,z,y));led.position.set(...pos(dx,dz,dy));
    model.userData.animate=time=>{
     port.material.uniforms.turn.value=dryer?time*2.3:6*Math.sin(.69*time);
     led.userData.readout((dryer?2160:5040)-Math.floor(time)%(dryer?2160:5040));
    };
    return model;
   });
 });
 const [x,z,y,r,top]=hobs[edition],facing=edition==='D'?-1:1;
 install('hob',edition==='E'?'燃气灶':'电磁灶',edition==='E'?'Gas hob':'Induction hob',
  pos(x,z,y+3),edition==='E'?pos(x+37,z-10,54):pos(x+facing*42,z-12,82),pos(x,z,y+4),edition==='E'?37:31,[.45,.205,.64],()=>{
   const unit=cooking(T,edition,r/P,(top-y)/P);
   unit.position.set(...pos(x,z,y));
   return unit;
  });
 return {items,meshes:[...owners.keys()],hit:h=>owners.get(h.object)};
}
