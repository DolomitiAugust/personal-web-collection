// Pages serves the GLB uncompressed with a strong ETag. Only resume when
// decoded offsets and HTTP byte ranges describe the same representation.
export function songReader(response, idleMs=12000) {
 const h=response.headers, tag=h.get('etag'), size=Number(h.get('content-length'));
 let reader=response.body.getReader();
 if(response.status!==200||!tag?.startsWith('"')||h.get('accept-ranges')!=='bytes'||
    h.has('content-encoding')||!Number.isSafeInteger(size)||size<12)return reader;
 let offset=0, retries=0;
 async function resume(error){
  if(!offset||offset>=size||retries>=3)throw error;
  retries++;
  const signal=new AbortController();
  const timer=setTimeout(()=>signal.abort(),25000);
  try{
   const next=await fetch(response.url,{
    cache:'no-store',signal:signal.signal,
    headers:{Range:'bytes='+offset+'-','If-Range':tag}
   });
   if(next.status!==206||next.headers.get('etag')!==tag||
      next.headers.has('content-encoding')||
      next.headers.get('content-range')!=='bytes '+offset+'-'+(size-1)+'/'+size){
    await next.body?.cancel();
    throw Error('Model version or byte range changed. Reload to try again.');
   }
   reader=next.body.getReader();
  }finally{clearTimeout(timer)}
 }
 return {
  async read(){
   while(offset<size){
    // Cancel only an idle read, never an actively progressing slow transfer.
    const timer=offset?setTimeout(()=>reader.cancel().catch(()=>{}),idleMs):null;
    let part,reason;
    try{part=await reader.read()}
    catch(error){reason=error}
    finally{clearTimeout(timer)}
    if(!part||part.done){await resume(reason||Error('Incomplete model transfer'));continue}
    offset+=part.value.byteLength;
    if(offset>size)throw Error('Invalid model size');
    return part;
   }
   return {done:true};
  }
 };
}
