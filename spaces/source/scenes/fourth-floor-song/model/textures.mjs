// Seamless materials, ink landscape and plant-fibre surfaces.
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
 const wood=(x,y,s,boards)=>{
   const u=x/s,v=y/s,row=Math.floor(12*v),bay=u+.25*(row%4);
   const wave=v+.006*fields(u,v,4)+.0012*Math.sin(tau*(u*3+v*7))+.0013*fields(u,v*4,7);
   const rings=wave*72+Math.sin(wave*22*tau)*.24+fields(u,v*8,6);
   const ray=Math.sin(tau*rings);
   const grain=6*ray-18*Math.pow(.5+.5*ray,7)+15*fields(u,v*10,10)+22*fields(u,v*32,4);
   const gap=boards&&(tooth(12*v,.011)||tooth(bay,.00085));
   const q=232+grain+rand()*11+(boards?18*a[row]+6*Math.sin(row*5):0)-(gap?44:0);
   return [q+5,q,q-4];
 };
 add('Oiled chestnut',768,(...p)=>wood(...p,false),['cedar','wood','woodLight','woodDark','woodPanel','woodTop']);
 add('Straight planks',1024,(...p)=>wood(...p,true),['tiles']);
 add('Twill and cotton warp',512,(x,y,s)=>{
   const reed=y/5.3333333,weft=x/16,gate=tooth(weft,.08);
   const q=228+21*Math.sin(tau*reed)+rand()*12+13*a[Math.floor(reed)]+(gate?-32+18*Math.cos(reed*Math.PI):0);
   return [q+3,q,q-7];
 },['tatami','straw','rug']);
 add('Straw-plaster skim',512,(x,y,s)=>{
   const u=x/s,v=y/s;
   const q=239+fields(u,v,4)*15+fields(u,v,9)*8+fields(u,v,32)*6+fields(u,v,96)*7+11*rand();
   return [q,q-1,q-2];
 },['wall','plaster','earth','clay','river']);
 add('Rag paper',384,(x,y,s)=>246+fields(x/s,y/s,22)*8+rand()*17,['shoji','paper','light']);
 add('Bush-hammered stone',512,(x,y,s)=>{
   const c=230+rand()*24+fields(x/s,y/s,8)*22+fields(x/s,y/s,74)*15;
   return c-(tooth(x/s*3,.005)||tooth(y/s*3,.005)?35:0);
 },['wetTiles']);
 add('Pale fieldstone',512,(x,y,s)=>227+fields(x/s,y/s,6)*14+fields(x/s,y/s,35)*11+rand()*16,['marble']);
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
 function photo(file,kind,names,strength=1){
  const raw=readFileSync(new URL('../../fourth-floor-milano/model/materials/'+file+'.jpg',import.meta.url));
  const idx=g.images.length;
  g.images.push({name:file,mimeType:'image/jpeg',bufferView:g.bufferViews.length});
  g.bufferViews.push({buffer:0,byteOffset:data.length,byteLength:raw.length});
  data=Buffer.concat([data,pad(raw)]);g.textures.push({source:idx,sampler:0});
  for(const m of g.materials)if(names.includes(m.name)){
   if(kind==='normal')m.normalTexture={index:idx,scale:strength};
   else m.pbrMetallicRoughness.baseColorTexture={index:idx};
  }
 }
 surfaces(add,g);
 const work=readFileSync(new URL('./landscape.jpg',import.meta.url));
 const pic=g.images.length;
 g.images.push({name:'Shoals and peaks',mimeType:'image/jpeg',bufferView:g.bufferViews.length});
 g.bufferViews.push({buffer:0,byteOffset:data.length,byteLength:work.length});
 data=Buffer.concat([data,pad(work)]);g.textures.push({source:pic,sampler:0});
 g.materials.find(m=>m.name==='landscape').pbrMetallicRoughness.baseColorTexture={index:pic};
 photo('rough_linen_nor_gl_1k','normal',['sofa','linen','curtain','oat','pine','sage', 'taupe','fabric','olive','slate','honey'],1.03);
 g.buffers[0].byteLength=data.length;
 g.asset.generator='Shoals and Peaks / Fourth floor D';
 const j=pad(Buffer.from(JSON.stringify(g)),32);
 return Buffer.concat([bin.subarray(0,8),le(j.length+data.length+28),le(j.length),Buffer.from('JSON'),j,le(data.length),Buffer.from('BIN\0'),data]);
}
