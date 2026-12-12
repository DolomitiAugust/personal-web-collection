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
 photo('black_walnut_veneer_02_diff_1k','base',['wood','woodDark','woodPanel','woodTop']);
 photo('black_walnut_veneer_02_nor_gl_1k','normal',['wood','woodDark','woodPanel','woodTop'],1.08);
 // Fine variation in the satin finish, following the long grain. The
 // green channel modulates roughness; the metal channel stays neutral.
 const satin=add('Walnut satin',384,(x,y,n)=>{
   const u=tau*x/n,v=tau*y/n;
   const r=215+9*Math.sin(19*v+Math.sin(2*u))+
    7*Math.sin(54*v+.69*Math.cos(3*u-2*v))+4*Math.sin(112*v+.43*Math.cos(5*u))+rand()*18;
   return [255,r,255];
 },[]);
 for(const m of g.materials)if(/^wood(Dark|Panel|Top)?$/.test(m.name)){
  const p=m.pbrMetallicRoughness;
  p.metallicRoughnessTexture={index:satin};
  p.roughnessFactor=m.name==='woodTop'?.46:m.name==='woodPanel'?.66:.575;
 }
 add('Light oak',512,grain,['woodLight']);
 photo('rough_linen_nor_gl_1k','normal',['sofa','linen','curtain','oat','pine','sage', 'taupe','fabric','olive','slate','honey'],1.03);
 stoneFinish(add,g);
 softFinish(add,g);
 mineralFinish(add,g);
 for(const [index,key] of ['arcPrint','bauPrint','midPrint'].entries()){
  add(key,512,(x,y,n)=>{
   const u=(x/n-.5)*55,v=(y/n-.5)*35;
   const paper=[235,230,217], black=[39,44,42], moss=[75,88,70], tan=[177,138,82], blue=[41,78,87];
   const disk=(a,b,r)=>Math.hypot(u-a,v-b)<r;
   let col=paper;
   if(index===0){
    if(disk(-10,6,8.7))col=moss;
    if(v<-1&&u<-5&&u>-21&&(u+13)**2+(v+1)**2<64)col=tan;
    const dx=u-8.3,h=Math.hypot(dx,Math.max(0,v-.5));
    if(h<13&&v>-13&&h%1.26<.67)col=black;
    if(h<5.8&&v>-13)col=paper;
    if(h<4.8&&v>-13)col=blue;
   }else if(index===1){
    if(disk(-8,0,13.3)&&u<-8)col=blue;
    if(u>-7&&u<4&&Math.abs(v)<13.4)col=v>1?moss:tan;
    if(u>6&&u<20&&Math.abs(v)<13.4&&(v+14)%1.7<.8)col=black;
   }else{
    if(disk(8,4,10))col=tan;
    if(disk(8,-6,8.4)&&v<-6)col=blue;
    if(v<10&&v>-14&&u>-20&&u<-1&&Math.hypot(u+9,Math.max(0,v+2))%1.3<.62)col=black;
    if(disk(-11,4,6.8))col=moss;
   }
   const grain=rand()*20;
   return col.map(q=>q+grain);
  },[key]);
 }
 // Periodic cellular grain for the leather seats, with a matching normal map.
 const size=512,pores=92,height=new Float32Array(size*size);
 const dots=Array.from({length:pores*pores},()=>[.5+rand()*.91,.5+rand()*.91]);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const a=x*pores/size,b=y*pores/size;
   let first=9,next=9;
   for(let i=Math.floor(a)-1;i<=Math.floor(a)+1;i++)for(let j=Math.floor(b)-1;j<=Math.floor(b)+1;j++){
    const [du,dv]=dots[((i+pores)%pores)+pores*((j+pores)%pores)];
    const r=(i+du-a)**2+(j+dv-b)**2;
    if(r<first){next=first;first=r}else if(r<next)next=r;
   }
   height[y*size+x]=1-Math.exp(-3.8*(next-first))+.13*rand();
 }
 const h=(x,y)=>height[(x&511)+size*(y&511)];
 add('Aniline hide',size,(x,y)=>231+12*h(x,y)+3*Math.sin(tau*(x+y)/128)+3*Math.cos(tau*(x-y)/256)+rand()*5,['saddle']);
 const normalIndex=g.images.length;
 add('Fine leather grain',size,(x,y)=>[128+41*(h(x-1,y)-h(x+1,y)),128+41*(h(x,y+1)-h(x,y-1)),252],[]);
 for(const m of g.materials)if(m.name==='saddle')m.normalTexture={index:normalIndex,scale:.48};
 g.buffers[0].byteLength=data.length;
 g.asset.generator='Walnut House / Spatial Notes';
 const j=pad(Buffer.from(JSON.stringify(g)),32);
 return Buffer.concat([bin.subarray(0,8),le(j.length+data.length+28),le(j.length),Buffer.from('JSON'),j,le(data.length),Buffer.from('BIN\0'),data]);
}
