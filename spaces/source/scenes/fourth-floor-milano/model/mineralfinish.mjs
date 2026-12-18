export function mineralFinish(add,g){
 let seed=721;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const fields=Array.from({length:7},(_,n)=>Float32Array.from({length:4**(n+2)},()=>2*random()-1));
 const smooth=t=>t*t*(3-2*t);
 function noise(x,y,n){
  const w=2**(n+2),f=fields[n];
  const i=Math.floor(x*w),j=Math.floor(y*w),u=smooth(x*w-i),v=smooth(y*w-j);
  const at=(a,b)=>f[((i+a)&(w-1))+w*((j+b)&(w-1))];
  return (at(0,0)*(1-u)+at(1,0)*u)*(1-v)+(at(0,1)*(1-u)+at(1,1)*u)*v;
 }
 add('Warm greige satin slab',256,(x,y,s)=>{
   const u=x/s,v=y/s;
   return 245+3*noise(u,v,0)+2*noise(u,v,2)+noise(u,v,5)+1.2*(random()-.5);
 },['celadon']);
}
