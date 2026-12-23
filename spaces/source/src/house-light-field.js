// One 4-tile RGBA atlas per home. The first tile holds sky exposure plus the
// dominant window direction. The other three hold ten visibility masks and
// short-range warm/cool bounce. It never needs a render pass or image request.
const W=160,H=100,N=W*H,step=.14;
const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));

function partitions(plan){
 const edges=[];
 function line(x,z,u,v){
  edges.push({x,z,dx:u-x,dz:v-z});
 }
 for(const key of ['interior','core','tv','columns','exterior']){
  for(const box of plan.walls[key]){
   const [x,z,u,v]=box.map(n=>n/1000);
   if(u-x>v-z)line(x,(z+v)/2,u,(z+v)/2);
   else line((x+u)/2,z,(x+u)/2,v);
  }
 }
 for(const {points} of plan.walls.polygons){
  for(let i=0;i<points.length;i++){
   const [x,z]=points[i], [u,v]=points[(i+1)%points.length];
   line(x/1000,z/1000,u/1000,v/1000);
  }
 }
 return (x,z,u,v)=>{
  const a=u-x,b=v-z;
  for(let i=0;i<edges.length;i++){
   const e=edges[i],det=a*e.dz-b*e.dx;
   if(Math.abs(det)<1e-7)continue;
   const dx=e.x-x,dz=e.z-z,along=(b*dx-a*dz)/det;
   if(along<0||along>1)continue;
   const t=(dx*e.dz-dz*e.dx)/det;
   if(t>.001&&t<.999)return true;
  }
  return false;
 };
}

function cells(x,z,r,fn){
 const x1=Math.min(W,Math.ceil((x+r)/step)),z1=Math.min(H,Math.ceil((z+r)/step));
 for(let j=Math.max(0,Math.floor((z-r)/step));j<z1;j++){
  for(let i=Math.max(0,Math.floor((x-r)/step));i<x1;i++){
   const u=(i+.5)*step,v=(j+.5)*step;
   const d2=(x-u)**2+(z-v)**2;
   if(d2<r*r)fn(j*W+i,u,v,d2);
  }
 }
}

// Integrate a few positions along each real opening. Closed masonry including
// the filled-in east window is excluded. Block direct paths through partitions.
function sky(plan,blocked,bytes){
 const shades=new Map();
 const sum=new Float32Array(N),xs=new Float32Array(N),zs=new Float32Array(N);
 for(const win of plan.windows){
  if(win.infilled)continue;
  const [a,b,c,d]=win.centerline.map(n=>n/1000),length=Math.hypot(c-a,d-b);
  const count=Math.max(2,Math.ceil(length/.8));
  const influence=new Float32Array(N),affected=[];
  const transmission=win.id.includes('bath')?.62:1;
  for(let j=0;j<count;j++){
   const t=(j+.5)/count,x=a+(c-a)*t,z=b+(d-b)*t;
   cells(x,z,6.6,(k,u,v,d2)=>{
    if(blocked(x,z,u,v))return;
    const dist=Math.sqrt(d2+.4);
    const facing=Math.abs((x-u)*(d-b)-(z-v)*(c-a))/length/dist;
    const strength=(.38+.62*facing)*transmission*(length/count)*smooth(2-d2/21.78)/(d2+1.65);
    if(!influence[k]&&strength>0)affected.push(k);
    influence[k]+=strength;
    sum[k]+=strength;xs[k]+=(x-u)*strength/dist;zs[k]+=(z-v)*strength/dist;
   });
  }
  // Store just the cells reached by this opening. Windows in adjacent
  // rooms can overlap in the hall, so subtract only this window's share.
  const keys=Uint16Array.from(affected);
  shades.set(win.id,{keys,flux:Float32Array.from(keys,k=>influence[k]),cut:0});
 }
 for(let k=0;k<N;k++){
  const flux=sum[k],length=Math.max(.04,flux);
  bytes[4*k]=Math.round(255*(1-Math.exp(-1.55*flux)));
  bytes[4*k+1]=Math.round(127.5+127*xs[k]/length);
  bytes[4*k+2]=Math.round(127.5+127*zs[k]/length);
 }
 const dimmed=new Float64Array(N);
 return (id,cut)=>{
  const shade=shades.get(id);
  if(!shade||shade.cut===cut)return false;
  const {keys,flux}=shade;
  for(let i=0;i<keys.length;i++){
   const k=keys[i];
   dimmed[k]+=flux[i]*(cut-shade.cut);
   bytes[k*4]=Math.round(255*(1-Math.exp(-1.55*Math.max(0,sum[k]-dimmed[k]))));
  }
  shade.cut=cut;
  return true;
 };
}

export function houseField(THREE,plan){
 const blocked=partitions(plan);
 const bytes=new Uint8Array(16*N);
 const curtain=sky(plan,blocked,bytes);
 const map=new THREE.DataTexture(bytes,W,H*4);
 map.magFilter=map.minFilter=THREE.LinearFilter;
 map.needsUpdate=true;
 // Per-fixture sparse lists limit updates to the actual cone of influence.
 const masks=new WeakMap();
 function mask(light){
  if(!masks.has(light)){
   const {p,reach}=light,area=[];
   const radius=reach+.28;
   cells(p.x,p.z,radius,(k,u,v,d2)=>{
    if(!blocked(p.x,p.z,u,v))area.push([k,smooth(1-d2/(reach*reach))]);
   });
   masks.set(light,area);
  }
  return masks.get(light);
 }
 function assign(slot,light){
  const channel=(1+(slot>>2))*4*N+(slot&3);
  for(let k=channel;k<channel+4*N;k+=4)bytes[k]=0;
  if(light)for(const [k] of mask(light))bytes[channel+4*k]=255;
  map.needsUpdate=true;
 }
 function bounce(active){
  for(let i=12*N+2;i<bytes.length;i+=4){bytes[i]=bytes[i+1]=0}
  for(const l of active){
   const channel=12*N+(l.cool?3:2);
   for(const [k,w] of mask(l)){
    const i=channel+4*k;
    bytes[i]=Math.min(255,bytes[i]+Math.round(Math.min(.85,Math.sqrt(l.power))*w*148));
   }
  }
  map.needsUpdate=true;
 }
 function shadeWindow(id,cut){
  if(curtain(id,cut))map.needsUpdate=true;
 }
 return {blocked,map,assign,bounce,shadeWindow};
}

// Extend the standard material after baking vertex AO. Preserve direct sun,
// normal maps, metallic response, clearcoat and emission in Three's lighting.
export function bindLightField(THREE,root,lid,field){
 const uniforms={
  houseAtlas:{value:field.map},
  skyDirection:{value:new THREE.Vector2()},
  skylight:{value:new THREE.Color()},
  lampBounce:{value:new THREE.Color()},
  houseMode:{value:0}
 };
 // Three r187 expands UNROLLED_LOOP_INDEX at compile time. There are five
 // point lights then five spot lights in the atlas, in stable scene order.
 const direct=THREE.ShaderChunk.lights_fragment_begin.replace(
  /get(Point|Spot)LightInfo\( (point|spot)Light, geometryPosition, directLight \);/g,
  (call,kind)=>call+'\n directLight.color *= houseMask[ UNROLLED_LOOP_INDEX + '+(kind==='Point'?0:5)+' ] / (1.0 + .042 * directLight.color.r);'
 );
 const begin=`
   vec2 atlasUv = clamp( houseXZ / vec2(22.4,14.0), vec2(.003125,.005), vec2(.996875,.995) );
   atlasUv.y *= .25;
   vec4 aperture = texture2D( houseAtlas, atlasUv );
   vec4 pa = texture2D( houseAtlas, atlasUv + vec2(0.,.25) );
   vec4 pb = texture2D( houseAtlas, atlasUv + vec2(0.,.50) );
   vec4 pc = texture2D( houseAtlas, atlasUv + vec2(0.,.75) );
   float houseMask[10] = float[10](pa.r,pa.g,pa.b,pa.a,pb.r,pb.g,pb.b,pb.a,pc.r,pc.g);
 `+direct;
 const end=`
  if(houseMode > 0.0){
   vec2 toward = aperture.gb * 2.0 - 1.0;
   vec3 surface = normalize( ( vec4( geometryNormal, 0.0 ) * viewMatrix ).xyz );
   float skyCos = max(0.0, dot(surface.xz,toward) + surface.y*.48);
   float face = max(0.0, dot(toward,skyDirection));
   float visibleSky = aperture.r * (.62 + .38*face) * (.57 + .80*skyCos);
   // The fitted interior has a darker core. Restore the open view outside
   // the windows with diffuse sky, and warm surfaces with local interreflection.
   float room = houseMode < 1.5 ? .69 + .54*visibleSky : .87;
   irradiance *= room;
   iblIrradiance *= room;
   radiance *= mix(1.0,room,.53);
   irradiance += visibleSky*skylight;
   irradiance += pc.b * lampBounce + pc.a * vec3(.36,.30,.22);
  }
  #include <lights_fragment_end>
 `;
 const materials=new Set(lid?[lid.material]:[]);
 root.traverse(o=>{if(o.isMesh)materials.add(o.material)});
 for(const mat of materials){
  if(!mat.isMeshStandardMaterial||mat.transparent)continue;
  mat.onBeforeCompile=program=>{
   Object.assign(program.uniforms,uniforms);
   program.vertexShader='varying vec2 houseXZ;\n'+program.vertexShader.replace('#include <project_vertex>',
    '#include <project_vertex>\n houseXZ = cameraPosition.xz + (vec4(mvPosition.xyz,0.) * viewMatrix).xz;');
   program.fragmentShader='varying vec2 houseXZ; uniform sampler2D houseAtlas; uniform vec2 skyDirection; uniform vec3 skylight, lampBounce; uniform float houseMode;\n'+
    program.fragmentShader.replace('#include <lights_fragment_begin>',begin).replace('#include <lights_fragment_end>',end);
  };
  mat.customProgramCacheKey=()=> 'residential-light-v1';
 }
 return ({interior,night,from,skyColor,windowGain,returnColor})=>{
  uniforms.houseMode.value=!interior?0:night?2:1;
  uniforms.skyDirection.value.set(from[0],from[2]).normalize();
  uniforms.skylight.value.setHex(skyColor).multiplyScalar(windowGain);
  uniforms.lampBounce.value.setHex(returnColor).multiplyScalar(night?.56:.30);
 };
}
