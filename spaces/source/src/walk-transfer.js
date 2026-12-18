// Each part is a content-addressed static file. Start them together without
// a serial range probe. Reserve Range for recovering a broken connection.
async function digest(bytes){
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  return Array.from(hash,n=>n.toString(16).padStart(2,'0')).join('');
}

export async function packedWalk(pack,onProgress=()=>{},idleMs=25000) {
  const data=new Uint8Array(pack.size);
  let cancelled=false,total=0,lastProgress=performance.now(),timer;
  function checkIdle(){
    const left=idleMs-(performance.now()-lastProgress);
    if(left>0)timer=setTimeout(checkIdle,left);
    else {
      for(const active of requests)active.abort();
      lastProgress=performance.now();
      timer=setTimeout(checkIdle,idleMs);
    }
  }
  // A queued stream is not idle while another stream is making progress.
  const requests=new Set();
  async function part({url,size,hash},offset){
    let cursor=0,reported=0;
    for(let attempt=0;attempt<2;attempt++){
      const task=new AbortController();
      requests.add(task);
      try{
        const response=await fetch(url,{
          signal:task.signal,cache:attempt?'reload':'default',
          headers:cursor?{Range:'bytes='+cursor+'-'}:{}
        });
        if(response.status===200)cursor=0; // server ignored resume, replace only this part
        else if(!cursor||response.status!==206||response.headers.has('content-encoding')||
            response.headers.get('content-range')!=='bytes '+cursor+'-'+(size-1)+'/'+size)
          throw Error('Unexpected model part or range, HTTP '+response.status);
        const reader=response.body.getReader();
        for(;;){
          const {value,done}=await reader.read();
          if(done&&cursor===size){
            // A damaged response can be the right length. Recover only
            // that file before falling back to the uncompressed model.
            if(hash&&globalThis.crypto?.subtle){
              const actual=await digest(data.subarray(offset,offset+size));
              if(actual!==hash)throw Error('Corrupt model part');
            }
            return;
          }
          if(done||cursor+value.length>size)throw Error('Incomplete model part');
          data.set(value,offset+cursor);
          cursor+=value.length;
          lastProgress=performance.now();
          if(cursor>reported){
            total+=cursor-reported;
            reported=cursor;
            onProgress(total,pack.size);
          }
        }
      }catch(error){
        task.abort();
        if(attempt||cancelled)throw error;
        if(cursor===size)cursor=0;
      }finally{requests.delete(task)}
    }
  }
  timer=setTimeout(checkIdle,idleMs);
  try{
    let offset=0;
    await Promise.all(pack.parts.map(chunk=>{
      const start=offset;
      offset+=chunk.size;
      return part(chunk,start);
    }));
    if(total!==pack.size)throw Error('Missing model bytes');
  }finally{
    clearTimeout(timer);
    cancelled=true;
    for(const task of requests)task.abort();
  }
  const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'));
  const bytes=await new Response(stream).arrayBuffer();
  await validate(bytes,pack);
  return bytes;
}

async function validate(bytes,pack){
  if(pack&&bytes.byteLength!==pack.bytes)throw Error('Incomplete model');
  if(pack&&globalThis.crypto?.subtle){
    if(await digest(bytes)!==pack.sha)
      throw Error('Mismatched model version');
  }
  const header=new DataView(bytes);
  if(bytes.byteLength<12||header.getUint32(0,true)!==0x46546c67||header.getUint32(8,true)!==bytes.byteLength)
    throw Error('Incomplete GLB');
}

// Unpacked GLB for older browsers, stale deployments and broken connections.
// The Song reader also supports ETag-protected resume on this path.
async function original(url,pack,progress,modelReader){
  const response=await fetch(url,{cache:pack?'reload':'force-cache'});
  if(!response.ok)throw Error('3D '+response.status);
  const reader=modelReader(response),chunks=[];
  let total=0;
  for(;;){
    const {value,done}=await reader.read();
    if(done)break;
    total+=value.length;chunks.push(value);
    if(pack)progress(total,pack.bytes);
  }
  const bytes=await new Blob(chunks).arrayBuffer();
  await validate(bytes,pack);
  return bytes;
}

export async function readWalk({url,pack,cacheName,onDownload,report=()=>{},modelReader=r=>r.body.getReader()}){
  if(globalThis.HOUSE_FILES)return (await fetch(url)).arrayBuffer();
  let cache;
  try{
    cache=await caches.open(cacheName);
    const hit=await cache.match(url);
    if(hit){
      const bytes=await hit.arrayBuffer();
      await validate(bytes,pack);
      return bytes;
    }
  }catch{
    // A cached response may have come from a previous build of this edition.
    if(cache)await cache.delete(url).catch(()=>{});
  }
  onDownload?.();
  let shown=-1,bytes;
  function progress(n,total){
    const percent=Math.min(99,Math.floor(n*100/total));
    if(percent>shown){shown=percent;report(percent)}
  }
  if(pack&&typeof DecompressionStream==='function'){
    try{bytes=await packedWalk(pack,progress)}
    catch(error){console.warn('Using original GLB',error)}
  }
  if(!bytes)bytes=await original(url,pack,progress,modelReader);
  report(100);
  // Pass the validated buffer straight to GLTFLoader. Do not wrap, stream
  // and copy it a second time just to get the same bytes back.
  if(cache)cache.put(url,new Response(bytes,{headers:{'Content-Type':'model/gltf-binary'}})).then(async()=>{
    const key=new URL(url,location.href);
    for(const req of await cache.keys()){
      if(new URL(req.url).pathname===key.pathname&&req.url!==key.href)await cache.delete(req);
    }
  }).catch(()=>{});
  return bytes;
}

// Start the same requests used by TextureLoader and readShade while Three.js
// downloads. Trigger only on 3D entry, never on gallery visits.
export function preloadLighting(asset) {
  for (const file of ['terrace.jpg', 'floor-shade.webp', 'shade.bin']) {
    if (file === 'shade.bin' && typeof DecompressionStream !== 'function') continue;
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = file === 'shade.bin' ? 'fetch' : 'image';
    link.crossOrigin = 'anonymous';
    link.href = asset(file);
    document.head.appendChild(link);
  }
}

// Wait for the same verified model and lighting on every path. If the engine
// and sky arrive first, put the GPU to work during the remaining download.
export async function prepareResidence({engine,readModel,canvas,asset,pack,indoor,current=()=>true}){
  let renderer,release,outlook,skyTexture,stopped=false,downloaded=false;
  function dispose(){
    stopped=true;
    release?.();
    skyTexture?.dispose();
    renderer?.dispose();
  }
  // Give real network requests a head start. A cache hit or a fast transfer
  // bypasses speculative work, including this timer, without waiting for it.
  let allowWarm,timer;
  const pending=new Promise(resolve=>{allowWarm=resolve});
  const bytes=readModel(()=>{
    timer=setTimeout(()=>allowWarm(true),150);
  }).finally(()=>{
    clearTimeout(timer);
    downloaded=true;
    allowWarm(false);
  });
  const parsed=Promise.all([engine,bytes]).then(async([lib,data])=>{
    if(!current())throw Error('Superseded 3D load');
    const loader=new lib.GLTFLoader().setMeshoptDecoder(lib.MeshoptDecoder);
    return {lib,file:await loader.parseAsync(data,''),sourceSize:data.byteLength};
  });
  function context(T){
    if(!renderer){
      renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
      renderer.outputColorSpace=T.SRGBColorSpace;
      renderer.toneMapping=T.ACESFilmicToneMapping;
      renderer.toneMappingExposure=.97;
      renderer.shadowMap.enabled=true;
      renderer.shadowMap.type=T.PCFShadowMap;
      renderer.shadowMap.autoUpdate=false;
    }
    return renderer;
  }
  const lighting=engine.then(({THREE,readShade,compileFinishes,makeOutlook})=>{
    const sky=new THREE.TextureLoader().loadAsync(asset('terrace.jpg')).catch(()=>null).then(async texture=>{
      if(!texture||stopped||!current())return null;
      skyTexture=texture;
      texture.colorSpace=THREE.SRGBColorSpace;
      texture.mapping=THREE.EquirectangularReflectionMapping;
      const warm=pack?.finishes?.length && await pending;
      if(warm&&!stopped&&!downloaded&&current()&&context(THREE).extensions.has('KHR_parallel_shader_compile')){
        try{({release,outlook}=compileFinishes(THREE,renderer,texture,pack.finishes,indoor(),makeOutlook))}
        catch(error){console.warn('Deferring material compilation',error)}
      }
      return texture;
    });
    return Promise.all([sky,readShade(THREE,asset)]);
  });
  try{
    const [model,[environment,shade]]=await Promise.all([parsed,lighting]);
    if(!current()||context(model.lib.THREE).getContext().isContextLost())throw Error('WebGL context lost');
    return {...model,environment,shade,renderer,release,outlook,dispose};
  }catch(error){
    dispose();
    throw error;
  }
}
