import {milanoPalette} from './palette.mjs';
import {rovere} from './milano.mjs';
import {stoneFinish} from './stonefinish.mjs';
import {softFinish} from './softfinish.mjs';
import {mineralFinish} from './mineralfinish.mjs';
// Embed scanned surfaces, original prints and procedural surface maps into the GLB.
import {readFileSync} from 'node:fs';
import {deflateSync} from 'node:zlib';
function word(i){const v=Buffer.alloc(4);v.writeUInt32BE(i>>>0);return v}
function block(tag,data){
 const bytes=Buffer.concat([Buffer.from(tag),data]);let c=-1;
 for(const x of bytes){c^=x;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}
 return Buffer.concat([word(data.length),bytes,word(c^-1)]);
}
function png(size,pixel){
 const line=size*3+1,p=Buffer.alloc(line*size);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const v=pixel(x,y,size);for(let k=0;k<3;k++)p[y*line+1+3*x+k]=Math.max(0,Math.min(255,Math.round(Array.isArray(v)?v[k]:v)));
 }
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),block('IHDR',Buffer.concat([word(size),word(size),Buffer.from([8,2,0,0,0])])),block('IDAT',deflateSync(p)),block('IEND',Buffer.alloc(0))]);
}
const tau=Math.PI*2;
let seed=397;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5;
function grain(x,y,s){
 let a=x/s*tau,b=y/s*tau;
 const t=a+.055*Math.sin(b+.7*Math.sin(2*a))+.023*Math.sin(2*b+4*a)+.007*Math.sin(5*b+1.5*Math.cos(4*a));
 const v=226+7*Math.sin(7*t+Math.cos(2*b))+7*Math.sin(36*t+Math.sin(3*b))+3.4*Math.sin(92*t)+6.2*Math.sin(14*t+2*Math.cos(2*t))+3.6*Math.sin(145*t+Math.sin(5*b))+rand()*8;
 return [v+6,v,v-3];
}
function le(n){const v=Buffer.alloc(4);v.writeUInt32LE(n);return v}
function pad(b,p=0){return Buffer.concat([b,Buffer.alloc((4-b.length%4)%4,p)])}
export function finish(bin){
 seed=397;
 const jlen=bin.readUInt32LE(12),g=JSON.parse(bin.toString('utf8',20,20+jlen));
 let data=bin.subarray(28+jlen);
 g.samplers=[{magFilter:9729,minFilter:9987,wrapS:10497,wrapT:10497}];g.textures=[];g.images=[];
 function add(name,size,fn,names){
  const im=png(size,fn),idx=g.images.length;
  g.images.push({name,mimeType:'image/png',bufferView:g.bufferViews.length});
  g.bufferViews.push({buffer:0,byteOffset:data.length,byteLength:im.length});
  data=Buffer.concat([data,pad(im)]);g.textures.push({source:idx,sampler:0});
  for(const m of g.materials)if(names.includes(m.name)){m.pbrMetallicRoughness.baseColorTexture={index:idx};}
  return idx;
 }
 function photo(file,kind,names,strength=1){
  const raw=readFileSync(new URL('materials/'+file+'.jpg',import.meta.url));
  const idx=g.images.length;
  g.images.push({name:file,mimeType:'image/jpeg',bufferView:g.bufferViews.length});
  g.bufferViews.push({buffer:0,byteOffset:data.length,byteLength:raw.length});
  data=Buffer.concat([data,pad(raw)]);g.textures.push({source:idx,sampler:0});
  for(const m of g.materials)if(names.includes(m.name)){
   if(kind==='normal')m.normalTexture={index:idx,scale:strength};
   else m.pbrMetallicRoughness.baseColorTexture={index:idx};
  }
 }
 rovere(add,g);
 add('Light oak',512,grain,['woodLight']);
 photo('rough_linen_nor_gl_1k','normal',['linen','curtain','oat','pine','sage','olive'],1.03);
 stoneFinish(add,g);
 softFinish(add,g,true);
 mineralFinish(add,g);
 for(const [index,key] of ['arcPrint','bauPrint','midPrint'].entries()){
  if(!g.materials.some(m=>m.name===key))continue;
  add(key,512,(x,y,n)=>{
   const u=(x/n-.5)*55,v=(y/n-.5)*35;
   const d=index*4.5;
   const paper=[229,222,207], black=[51,48,46], umbra=[127,94,76],white=[241,237,225],ash=[182,174,160];
   let col=paper;
   if(v>-10.8 && v<11.5&&Math.abs(u)<19){
     if(u<4+d/2&&v<-1+.18*u)col=ash;
     if(Math.hypot(u+7-d,v+1)<8.9)col=index===2?umbra:white;
     if(u>0-d*.7&&u<13&&v>-.116*u-3&&v<7-d*.4)col=black;
     if(u>14&&u<14.8)col=umbra;
     if(Math.abs(v+Math.sin(.17*u+d)*1.45-.3*u)<.12)col=black;
   }
   const grain=rand()*20;
   return col.map(q=>q+grain);
  },[key]);
 }
 milanoPalette(add,g);
 g.buffers[0].byteLength=data.length;
 g.asset.generator='Milano B / Spatial Notes';
 const j=pad(Buffer.from(JSON.stringify(g)),32);
 return Buffer.concat([bin.subarray(0,8),le(j.length+data.length+28),le(j.length),Buffer.from('JSON'),j,le(data.length),Buffer.from('BIN\0'),data]);
}
