// Subtle powdery limewash, mineral chips and the satin green ceramic splashback.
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
 add('Hand trowelled mineral white',384,(x,y,s)=>{
  const u=x/s,v=y/s;
  return 250+1.45*noise(u,v,0)+1.5*noise(u,v,1)+noise(u,v,3)+2.1*noise(u,v,5)+2*(random()-.5);
 },['wall']);
 add('Ivory quartz chips',512,(x,y,s)=>{
  const u=x/s,v=y/s,base=243+3*noise(u,v,0)+2*noise(u,v,4);
  const a=noise(u,v,6),fleck=random();
  const point=fleck<.018?-23:fleck>.967?11:0;
  const d=base+(a>.48?-29*(a-.48):5*a)+point+random()*5-2;
  return [d,d-.8,d-1.6];
 },['marble']);
 add('Pale celadon satin glaze',256,(x,y,s)=>{
   const u=x/s,v=y/s;
   return 245+3*noise(u,v,0)+2*noise(u,v,2)+noise(u,v,5)+1.2*(random()-.5);
 },['celadon']);
 // Subtle roughness variation across the oiled grain without changing its colour.
 const i=add('Open pore walnut finish',384,(x,y,s)=>{
   const v=(y+Math.sin(2*Math.PI*x/s)*2.2)/s;
   const z=noise(x/s,v,1)+noise(x/s,v,4)+noise(x/s,v,6);
   return [255,Math.min(255,236+Math.round(z*9+random()*5)),255];
 },[]);
 for (const m of g.materials) if(['wood','woodDark','woodPanel','woodTop'].includes(m.name)){
   m.pbrMetallicRoughness.metallicRoughnessTexture={index:i};
 }
}
