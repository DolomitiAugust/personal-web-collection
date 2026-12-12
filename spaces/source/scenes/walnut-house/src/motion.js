// Reuse the original vertex buffers. An optional index list selects fewer
// triangles while moving, so there is no second model or extra texture set.
export async function movementIndices(response,sourceSize,meshes,THREE){
 if(!response.ok||!response.body)throw Error('Missing motion data');
 const stream=response.body.pipeThrough(new DecompressionStream('gzip'));
 const data=new Uint8Array(await new Response(stream).arrayBuffer());
 let at=0;
 function read(){
  let n=0;
  for(let shift=0;shift<=28&&at<data.length;shift+=7){
   const b=data[at++];n|=(b&127)<<shift;
   if(b<128)return n;
  }
  throw Error('Invalid motion data');
 }
 if(read()!==sourceSize)throw Error('Model version mismatch');
 const changes=[];
 while(at<data.length){
  const id=read(),vertices=read(),size=read(),count=read();
  const geo=meshes.get(id);
  if(!geo||geo.attributes.position.count!==vertices||geo.index.count!==size||
     count<3||count%3||count>=size||vertices>65535)throw Error('Incompatible furniture');
  const next=new Uint16Array(count);
  let index=0;
  for(let i=0;i<count;i++){
   const d=read();
   index+=(d>>>1)^-(d&1);
   if(index<0||index>=vertices)throw Error('Invalid vertex');
   next[i]=index;
  }
  changes.push({geo,original:geo.index,fast:new THREE.BufferAttribute(next,1)});
 }
 return fast=>{for(const c of changes)c.geo.setIndex(fast?c.fast:c.original)};
}
