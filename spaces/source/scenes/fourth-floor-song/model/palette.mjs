import {makeSurface} from '../../fourth-floor-milano/model/surface-kit.mjs';

const {abs,sin,cos,exp,floor,sqrt,max,min,PI}=Math;
const tau=PI*2,clamp=x=>min(1,max(0,x)),bell=x=>exp(-x*x);

// A periodic field of crazing. Compare the two nearest nucleation centres
// after distorting the clay so lines join at imperfect three-way junctions.
function cracks(cols,rows,seed){
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const sites=Array.from({length:cols*rows},()=>[.11+.78*rnd(),.11+.78*rnd()]);
 return (u,v,width)=>{
  const x=u*cols,y=v*rows,i=floor(x),j=floor(y);
  let a=9,b=9;
  for(let k=j-1;k<=j+1;k++)for(let l=i-1;l<=i+1;l++){
   const site=sites[(k+rows)%rows*cols+(l+cols)%cols];
   const dx=l+site[0]-x,dy=k+site[1]-y,dist=dx*dx+dy*dy;
   if(dist<a){b=a;a=dist}else if(dist<b)b=dist;
  }
  return bell((sqrt(b)-sqrt(a))/width);
 };
}
export function songSurfaces(add,g){
 const finish=(name,targets,size,normal,roughness,seed,sample)=>
  makeSurface(add,g,{name,targets,size,normal,roughness,seed,sample});

 // Long planed faces and turned rails both use U along the grain.
 finish('Waxed chestnut',['wood','woodLight','woodDark','woodTop','woodPanel','cedar'],640,.69,.58,64,(u,v,N)=>{
  const curl=.014*sin(tau*u+.64*sin(v*tau*2))+.021*N(u,v,4,8);
  const w=v+curl+.0017*N(u,v,13,56);
  const figure=sin(tau*7*w+.94*sin(tau*u)+N(u,w,4,9));
  const ring=(.5+.5*cos(tau*(47*w+.53*figure+.38*N(u,w,5,20))))**5;
  const pores=N(u,w,56,212),fibre=N(u,w,7,174);
  const vessel=clamp((-pores-.19)*6)*clamp(.33-2*fibre);
  const gloss=N(u,w,5,23);
  const q=230+13*figure-22*ring+31*fibre+24*gloss-42*vessel+15*pores;
  return [q+8,q,q-9,.58+.10*fibre+.08*pores-.09*ring-.18*vessel,163+60*gloss+50*vessel+22*ring];
 });

 const celadon=cracks(16,8,920),veins=cracks(32,17,26);
 finish('Longquan pooled glaze',['celadon'],512,.47,.51,401,(u,v,N)=>{
  const bloom=N(u,v,7,4)+.36*N(u,v,21,14);
  const x=u+.018*N(u,v,19,11)+.004*N(u,v,56,32);
  const y=v+.022*N(u,v,14,9)+.006*N(u,v,46,23);
  const crack=celadon(x,y,.047)+.49*clamp(.43+2*bloom)*veins(x,y,.073);
  const pool=cos(tau*(2*v+.074*bloom)),speck=N(u,v,153,82);
  const q=237-8*pool+27*bloom+12*speck;
  return [q-10-85*crack,q+5-97*crack,q+3-106*crack,.53+.09*bloom-.125*crack+.05*speck,97-19*pool+88*crack+19*speck];
 });

 // Paper has a mottled pulp body, long bast fibres and fine screen lines.
 finish('Xuan paper',['paper','shoji'],384,.53,0,670,(u,v,N)=>{
  const pulp=N(u,v,7)+.5*N(u,v,23)+.23*N(u,v,55);
  const strand=N(u,v+.045*sin(tau*(2*u+v)),22,169);
  const bast=clamp((abs(strand)-.255)*8);
  const wire=sin(tau*(61*v+.12*N(u,v,6,3))),speck=N(u,v,177);
  const q=240+18*pulp+4*wire+23*speck-23*bast;
  return [q+2,q,q-3-6*bast,.51+.16*pulp+.09*bast+.04*wire+.13*speck,230];
 });

 // The oxidised patches are rough dielectric islands in brushed bronze.
 finish('Cloud patina',['bronze','brass'],320,.73,.79,533,(u,v,N)=>{
  const cloud=N(u,v,5,4)+.55*N(u,v,13)+.31*N(u,v,41);
  const brush=N(u,v+.003*sin(tau*3*u),11,144),grit=N(u,v,138);
  const oxide=clamp(6*(cloud+.17*grit-.225));
  const q=226+25*brush+24*grit-24*cloud;
  return [q-128*oxide,q*.81-13*oxide,q*.52+54*oxide,
   .47+.12*brush+.11*grit+.16*oxide,121+56*brush+89*oxide+21*grit,254-193*oxide];
 });

 // Twill changes direction at each repeat. Long floats on the silk catch
 // a thinner highlight than the matt yarns of the rush-backed rugs.
 finish('Woven silk',['silk','sofa','linen','oat','sage','pine','fabric','taupe','olive','curtain'],448,.67,.94,448,(u,v,N)=>{
  const warp=sin(tau*(87*u+.19*N(u,v,19,9))),weft=cos(tau*(87*v+.18*N(u,v,9,21)));
  const float=cos(tau*(29*u-29*v));
  const thread=(warp+weft+(warp-weft)*float)*.5;
  const nap=N(u,v,180,11)+N(u,v,21,169),dye=N(u,v,12);
  const q=239+7*thread+14*nap+13*dye;
  return [q+1,q,q-2,.5+.105*thread+.124*nap,197-26*float+33*nap];
 });
 finish('Herringbone pile',['rug','darkRug'],384,.83,0,223,(u,v,N)=>{
  const zig=abs((u*6)%1-.5);
  const nap=N(u,v,141,86),rib=cos(tau*(54*v+6*zig+.37*N(u,v,32)));
  const q=233+14*rib+28*nap+23*N(u,v,21,11);
  return [q+3,q,q-6,.5+.072*rib+.27*nap,229];
 });
 for(const m of g.materials){
  const p=m.pbrMetallicRoughness;
  // Leave the light circuit and its runtime emissive map intact. The screen
  // alone receives a low, warm fill modulated by the density of the paper.
  if(m.name==='shoji'){
   m.emissiveFactor=[.071,.059,.044];
   m.emissiveTexture={...p.baseColorTexture};
  }
  if(m.name==='silk')p.roughnessFactor=.74;
  if(m.name==='bronze'||m.name==='brass'){
   // A less saturated tint allows the blue-green patina to survive glTF's
   // multiplication of the texture and linear base colour.
   p.baseColorFactor=m.name==='bronze'?[.39,.38,.33,1]:[.56,.51,.42,1];
   if(m.name==='brass')p.roughnessFactor=.68;
  }
 }
}
