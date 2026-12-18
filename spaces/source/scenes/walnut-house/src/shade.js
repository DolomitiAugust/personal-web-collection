/** Load optional baked contact light alongside the model. Floors use a
 * planar atlas. Furniture shading reuses the vertices in both LODs. */
export async function readShade(THREE,asset){
 const tex=new THREE.TextureLoader().loadAsync(asset('floor-shade.webp')).catch(()=>null);
 const values=async()=>{
  if(typeof DecompressionStream!=='function')return null;
  const r=await fetch(asset('shade.bin'),{cache:'force-cache'});
  if(!r.ok||!r.body)return null;
  const bytes=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const view=new DataView(bytes),items=new Map();
  for(let pos=4;pos<bytes.byteLength;){
   const id=view.getUint32(pos,true),n=view.getUint32(pos+4,true);
   items.set(id,new Uint8Array(bytes,pos+8,n));pos+=8+n;
  }
  return {size:view.getUint32(0,true),items};
 };
 const [floor,shade]=await Promise.all([tex,values().catch(()=>null)]);
 return function install(root,associations,sourceSize){
  if(floor){floor.flipY=false;floor.channel=2;floor.anisotropy=4}
  const point=new THREE.Vector3(),variants=new Map();
  root.traverse(o=>{
   if(!o.isMesh||o.material.transparent)return;
   const m=o.material,g=o.geometry,p=g.attributes.position;
   if(/^tiles$|^wetTiles$|^rug$|^darkRug$|^aubusson$/.test(m.name)){
    if(!floor)return;
    const uv=new Float32Array(2*p.count);
    for(let i=0;i<p.count;i++){
     point.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
     uv[2*i]=point.x/22.4;uv[2*i+1]=point.z/14;
    }
    g.setAttribute('uv2',new THREE.BufferAttribute(uv,2));
    m.aoMap=floor;m.aoMapIntensity=1.12;
    return;
   }
   if(shade?.size!==sourceSize||g.attributes.color||m.emissiveMap)return;
   const level=shade.items.get(associations.get(o)?.meshes);
   if(!level||level.length!==p.count)return;
   // Avoid interpolating deep shadows across sparsely tessellated walls.
   const amount=/^(plaster|wall|cream|trim|foundation)$/.test(m.name)?.3:.96;
   const color=new Uint8Array(3*p.count);
   for(let i=0;i<p.count;i++){
    const c=Math.round(255-(63-level[i])*amount*4);
    color[i*3]=color[i*3+1]=color[i*3+2]=c;
   }
   g.setAttribute('color',new THREE.BufferAttribute(color,3,true));
   // A finish can also belong to unbaked door leaves. Keep those meshes
   // on their original shader instead of expecting a missing color attribute.
   if(!variants.has(m)){
    const tinted=m.clone();tinted.vertexColors=true;
    variants.set(m,tinted);
   }
   o.material=variants.get(m);
  });
 };
}
