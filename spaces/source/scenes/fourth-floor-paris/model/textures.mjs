// Periodic finishes projected in real units by the house builder. Author the
// height and diffuse colour together so reflections follow the grain.
import sharp from 'sharp';
import {atelierFinishes,clockDial} from './finishes.mjs';
import {scoreSVG} from './east-piano.mjs';
import {pattern} from './ornament.mjs';
import {readFileSync} from 'node:fs';
import {softFinish} from '../../fourth-floor-milano/model/softfinish.mjs';
const {abs,sin,cos,exp,PI,pow,sqrt,floor,min,max}=Math,tau=PI*2;
const clamp=x=>min(255,max(0,Math.round(x)));
const cache=new Map();
function surfaces(add,g){
 let seed=4328;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5;
 const a=Float32Array.from({length:256*256},random);
 function field(x,y,w,h=w){
  const u=x*w,v=y*h,i=floor(u),j=floor(v);
  const s=u-i,t=v-j,f=s*s*(3-2*s),b=t*t*(3-2*t);
  const x0=(i%w+w)%w,y0=(j%h+h)%h,x1=(x0+1)%w,y1=(y0+1)%h;
  return (a[x0+y0*256]*(1-f)+a[x1+y0*256]*f)*(1-b)+(a[x0+y1*256]*(1-f)+a[x1+y1*256]*f)*b;
 }
 function relief(name,n,height,targets,scale){
  const h=(x,y)=>height[(x+n)%n+n*((y+n)%n)];
  const index=add(name+' normal',n,(x,y)=>{
   const dx=h(x-1,y)-h(x+1,y),dy=h(x,y+1)-h(x,y-1);
   const k=127/sqrt(1+dx*dx+dy*dy);
   return [128+dx*k,128+dy*k,128+k];
  },[],name==='Cannage'?512:640);
  for(const m of g.materials)if(targets.includes(m.name))m.normalTexture={index,scale};
 }
 function grain(n,boards){
  const profile=new Float32Array(n*n);
  const name=boards?'Staggered floor':'Quartered chestnut';
  const keys=boards?['tiles']:['woodTop','wood','woodLight','woodDark','woodPanel','cedar','bamboo','walnut'];
  add(name,n,(x,y)=>{
   const s=x/n,t=y/n;
   // Parquet repeats after ten units in both diagonal axes. Each stave
   // spans five widths. Offset the fibre field separately for every stave.
   const X=10*(s+t),Y=10*(t-s),i=floor(X),j=floor(Y),hor=((i-j)%10+10)%10<5;
   const along=hor?X-j:Y-i-1,across=hor?Y:X;
   const k=along-10*floor(along/10),f=across-floor(across);
   const row=((hor?j:i+10)%20+20)%20;
   const u=boards?k/5:s,v=boards?(f+row)*.218:t;
   const joint=boards&&(f<.009||f>.991||k<.009||k>4.991);
   const U=u+(boards?a[row]*.5:0),V=v+(boards?.5*a[80+row]:0);
   const arc=sin(tau*U+.45*sin(tau*V*2)),bend=field(U,V,4,6);
   const W=V+.028*bend+.005*arc+.0015*field(U,V,8,25);
   // Rays and dark latewood track the undulating annual rings.
   const bands=W*7+.23*sin(tau*2*W)+.16*arc;
   const r=W*57+.87*sin(bands*tau)+field(U,W,4,12)*1.8;
   const late=pow(.5+.5*sin(tau*r),5);
   const rays=field(U,W,32,235),streak=field(U,W,4,186);
   const pores=max(0,-rays-.16)*max(0,-field(U,W,78,225))*310;
   const c=223+20*streak+22*rays-28*late+12*cos(tau*bands)+20*field(U,W,3,29)-pores+random()*10+(boards?30*a[row]+(hor?-4:4):0);
   profile[x+n*y]=(joint?-.82:0)-.1*late-.006*pores+.2*streak+.21*rays;
   return joint?[128,119,107]:[c+6,c,c-7-(223-c)*.16];
  },keys,1024);
  relief(name,n,profile,keys,boards?.48:.35);
  // Shellac sits deeper in the open pores. Average several samples so the
  // smaller response texture follows the chestnut rays without aliasing.
  const index=add(name+' shellac',n/2,(x,y)=>{
   const k=2*x+2*n*y;
   const h=profile[k]+profile[k+1]+profile[k+n]+profile[k+n+1];
   return [255,199-64*h,255];
  },[]);
  for(const m of g.materials)if(keys.includes(m.name)){
   const p=m.pbrMetallicRoughness;
   p.metallicRoughnessTexture={index};
   p.roughnessFactor=boards?.57:m.name==='walnut'?.43:.53;
  }
 }
 grain(1024,false);grain(1024,true);
 softFinish(add,g);
 atelierFinishes({add,field,random,relief,g});
 add('Lime and silt',512,(x,y,n)=>{
  const u=x/n,v=y/n;
  const c=241+field(u,v,4)*14+field(u,v,9)*7+field(u,v,32)*7+field(u,v,96)*12+14*random();
  return [c,c-1,c-2];
 },['plaster']);
 add('Silk gauze',384,(x,y,n)=>242+field(x/n,y/n,22)*11+random()*13+6*sin(PI*y/2)+6*sin(PI*x/2),['shoji','silk','paper','light']);
 add('Woven lozenge',384,(x,y,n)=>{
  const k=abs((x%96)-48)+abs((y%96)-48);
  return 220+14*cos(tau*(x-y)/4)+12*random()+(k>42&&k<49||k<10?28:0);
 },['damask']);
 add('Cabochon tile',768,(x,y,n)=>{
  const u=x*6/n,v=y*6/n,a=abs(u-Math.round(u)),b=abs(v-Math.round(v));
  const c=field(u/6,v/6,29)*13+random()*7;
  if(a+b<.193)return [54+c,51+c,49+c];
  if(a<.009||b<.009||a+b<.206)return 166+c;
  return [237+c,231+c,216+c];
 },['wetTiles'],768);
 add('Ticking',384,(x,y)=>{const k=x%48;return k<12||k===16||k===43?[133,149,148]:239+random()*12},['stripe']);
 add('Grained binding',256,(x,y,n)=>224+field(x/n,y/n,18)*25+field(x/n,y/n,94)*28+random()*14,['bookLeather']);
}
const le=n=>{const b=Buffer.alloc(4);b.writeUInt32LE(n);return b};
const pad=(b,p=0)=>Buffer.concat([b,Buffer.alloc((4-b.length%4)%4,p)]);
export async function finish(bin){
 const length=bin.readUInt32LE(12),g=JSON.parse(bin.toString('utf8',20,20+length));
 const parts=[bin.subarray(28+length)];
 let bytes=parts[0].length;
 g.samplers=[{magFilter:9729,minFilter:9987,wrapS:10497,wrapT:10497}];
 g.textures=[];g.images=[];
 const pending=[];
 function add(name,n,fn,targets,tourSize=512){
  if(!cache.has(name)){
   const image=Buffer.alloc(n*n*3);
   for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++){
    const c=fn(x,y,n);
    if(Array.isArray(c)){for(const v of c)image[i++]=clamp(v)}
    else image[i++]=image[i++]=image[i++]=clamp(c);
   }
   cache.set(name,sharp(image,{raw:{width:n,height:n,channels:3}}).jpeg({quality:96,chromaSubsampling:'4:4:4'}).toBuffer());
  }
  const index=pending.length;
  pending.push([name,cache.get(name),tourSize]);
  for(const m of g.materials)if(targets.includes(m.name))m.pbrMetallicRoughness.baseColorTexture={index};
  return index;
 }
 surfaces(add,g);
 for(const key of ['oil','aubusson','floral','clockface','score']){
  const material=g.materials.find(m=>m.name===key);
  if(!material)continue;
  material.pbrMetallicRoughness.baseColorTexture={index:pending.length};
  const input=key==='score'?scoreSVG():key==='clockface'?clockDial():pattern(key);
  pending.push([key,sharp(input).jpeg({quality:96}).toBuffer(),key==='floral'?512:1024]);
 }
 const normal=pending.length;
 pending.push(['Linen normal',readFileSync(new URL('../../fourth-floor-milano/model/materials/rough_linen_nor_gl_1k.jpg',import.meta.url)),512]);
 for(const m of g.materials)if(!m.normalTexture&&['sofa','linen','curtain','oat','pine','sage','taupe','fabric','olive','damask','stripe','floral','aubusson'].includes(m.name)){
   m.normalTexture={index:normal,scale:.83};
 }
 for(const [name,task,tourSize] of pending){
  const raw=await task,chunk=pad(raw);
  g.textures.push({source:g.images.length,sampler:0});
  g.images.push({name,mimeType:'image/jpeg',bufferView:g.bufferViews.length,extras:{tourSize}});
  g.bufferViews.push({buffer:0,byteOffset:bytes,byteLength:raw.length});
  parts.push(chunk);bytes+=chunk.length;
 }
 g.buffers[0].byteLength=bytes;
 g.asset.generator='Left Bank Garden / Fourth floor E 1.1';
 const j=pad(Buffer.from(JSON.stringify(g)),32);
 return Buffer.concat([bin.subarray(0,8),le(j.length+bytes+28),le(j.length),Buffer.from('JSON'),j,le(bytes),Buffer.from('BIN\0'),...parts]);
}
