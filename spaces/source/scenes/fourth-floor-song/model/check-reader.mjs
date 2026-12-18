import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {songReader} from '../src/model-reader.js';

// A partial, paused response and the real Fetch API exercise cancellation
// without external requests or rewriting any user cache.
const data=Buffer.from('0123456789abcdefghijklmnop');
const ranges=[];
const host=createServer((req,res)=>{
 const range=req.headers.range;
 res.setHeader('Accept-Ranges','bytes');
 res.setHeader('ETag','"edition-1"');
 if(range){
  ranges.push([range,req.headers['if-range']]);
  if(req.url==='/changed')res.setHeader('ETag','"edition-2"');
  const start=req.url==='/shifted'?8:9;
  res.writeHead(206,{'Content-Range':'bytes '+start+'-25/26'});
  res.end(data.subarray(start));
  return;
 }
 res.setHeader('Content-Length',data.length);
 if(req.url==='/normal'){res.end(data);return}
 res.write(data.subarray(0,9));
 if(req.url==='/dropped')setTimeout(()=>res.destroy(),30);
});
host.listen(0,'127.0.0.1');
await once(host,'listening');
async function read(path){
 const response=await fetch('http://127.0.0.1:'+host.address().port+'/'+path);
 const reader=songReader(response,80),parts=[];
 for(;;){
  const result=await reader.read();
  if(result.done)break;
  parts.push(result.value);
 }
 return Buffer.concat(parts);
}
try{
 for(const path of ['normal','stalled','dropped'])assert.deepEqual(await read(path),data);
 for(const path of ['changed','shifted'])await assert.rejects(read(path),/version or byte range/);
 assert.deepEqual(ranges,Array.from({length:4},()=>['bytes=9-','"edition-1"']));
 console.log('Model reader OK: normal, paused, dropped, replaced and shifted responses.');
}finally{
 host.close();
 host.closeAllConnections();
}
