// Seamless materials, ink landscape and plant-fibre surfaces.
import {isolateCloth} from '../../fourth-floor-milano/model/softfinish.mjs';
import {wabiSurfaces} from './palette.mjs';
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
function surfaces(add,g){
 let state=471;const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)-.5;
 const a=Float32Array.from({length:65536},rand);
 const fields=(u,v,n)=>{
   const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y);
   const s=t=>t*t*(3-2*t),f=s(x-i),h=s(y-j);
   const val=(x,y)=>a[(x%n+n)%n+256*((y%n+n)%n)];
   const line=j=>val(i,j)*(1-f)+val(i+1,j)*f;
   return line(j)*(1-h)+line(j+1)*h;
 };
 const tooth=(x,d)=>Math.abs(x-Math.round(x))<d;
 isolateCloth(g);
 wabiSurfaces(add,g);
 add('Rag paper',384,(x,y,s)=>246+fields(x/s,y/s,22)*8+rand()*17,['shoji','paper','light']);
 add('Bush-hammered stone',512,(x,y,s)=>{
   const c=230+rand()*24+fields(x/s,y/s,8)*22+fields(x/s,y/s,74)*15;
   return c-(tooth(x/s*3,.005)||tooth(y/s*3,.005)?35:0);
 },['wetTiles']);
 add('Pale fieldstone',512,(x,y,s)=>227+fields(x/s,y/s,6)*14+fields(x/s,y/s,35)*11+rand()*16,['marble','river']);
}
function le(n){const v=Buffer.alloc(4);v.writeUInt32LE(n);return v}
function pad(b,p=0){return Buffer.concat([b,Buffer.alloc((4-b.length%4)%4,p)])}
export function finish(bin){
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
 surfaces(add,g);
 g.buffers[0].byteLength=data.length;
 g.asset.generator='Wood and Earth / Fourth floor C';
 const j=pad(Buffer.from(JSON.stringify(g)),32);
 return Buffer.concat([bin.subarray(0,8),le(j.length+data.length+28),le(j.length),Buffer.from('JSON'),j,le(data.length),Buffer.from('BIN\0'),data]);
}
