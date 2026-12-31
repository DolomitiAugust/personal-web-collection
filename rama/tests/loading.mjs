// Run with node tests/loading.mjs. Resolve the entry page's *static* graph
// as the browser does, including its import map and query-string cache keys.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import data from '../map.json' with {type:'json'};

const root=new URL('../',import.meta.url);
const read=url=>readFileSync(url,'utf8');
const html=read(new URL('index.html',root));
const {imports}=JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
const viewer=html.match(/import\('([^']+viewer\.js[^']*)'\)/)[1];
const seen=new Set();
function visit(path,parent=root){
  const url=new URL(imports[path]||path,parent);
  if(seen.has(url.href))return;
  seen.add(url.href);
  if(url.pathname.includes('/vendor/'))return;
  const code=read(url);
  for(const [,child] of code.matchAll(/\bfrom\s*['"](\.\/[^'"]+)['"]/g))visit(child,url);
}
visit(viewer);
for(const [,path] of html.matchAll(/rel="modulepreload" href="([^"]+)"/g)){
  assert.ok(seen.has(new URL(path,root).href),'unused preload '+path);
}
const main=read(new URL(viewer,root));
for(const [,path] of html.matchAll(/preload\('([^']+)'\)/g)){
  assert.ok(main.includes("import('"+path+"')"),'stale route preload '+path);
}
assert.ok(html.includes('href="'+main.match(/fetch\('([^']+\.json[^']*)'\)/)[1]+'" as="fetch" crossorigin'));
const paths=[...seen].map(url=>new URL(url).pathname.split('/').at(-1));
assert.equal(new Set(paths).size,paths.length,'two versions of one module');
for(const name of ['roam','interior','atmosphere','ocean','foley','walker','landing','biots']){
  assert.ok(!paths.includes(name+'.js'),name+' should load on demand');
}
assert.ok(seen.size<=40);

// Exercise both worker requests without a browser. Stub only the drawing
// calls and verify that each full-size sheet is transferred exactly once.
globalThis.OffscreenCanvas=class{
  constructor(width,height){Object.assign(this,{width,height});}
  getContext(){
    const image=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});
    return new Proxy({canvas:this,createImageData:image,getImageData:(x,y,w,h)=>image(w,h)},
      {get:(o,key)=>o[key]??(()=>{})});
  }
  transferToImageBitmap(){return [this.width,this.height];}
};
let maps;
globalThis.self={postMessage(result,transfers){
  if(result==='painting')return;
  maps=result;
  assert.equal(transfers.length,Object.keys(maps).length);
  for(const bitmap of Object.values(maps))assert.ok(transfers.includes(bitmap));
}};
await import(new URL(main.match(/new Worker\(new URL\('([^']+)'/)[1],root));
self.onmessage({data:{model:data,section:false}});
assert.deepEqual(maps,{plain:[1024,3072]});
self.onmessage({data:{model:data,section:true}});
assert.deepEqual(maps,{plain:[1024,3072],water:[512,2048],armour:[2048,2048]});
console.log('Preloads, '+seen.size+' static viewer modules and texture transfers passed.');
