import {makeSurface} from '../../fourth-floor-milano/model/surface-kit.mjs';

const {abs,round,floor,exp,sin,cos,PI,max,min,hypot}=Math;
const tau=PI*2,cycle=x=>x-round(x);
const bell=x=>exp(-x*x);
const clamp=x=>min(1,max(0,x));

// The long axis of a board is U. Deflect the growth bands around a branch,
// then let the surrounding grain close over its darker, elliptical heart.
function cedar(flooring){
 const knots=flooring?[[.29,.202,1],[.81,.623,.78],[.54,.88,.76]]:[[.235,.29,1],[.71,.84,.64]];
 return (u,v,N)=>{
  const row=floor(v*12),offset=flooring?row%4*.25:0;
  let b=v+.007*sin(tau*(2*u+v))+.017*N(u,v,3,5)+.0014*N(u,v,12,32);
  let heart=0,swirl=0;
  for(const [cx,cy,s] of knots){
   const x=cycle(u-cx)/s,y=cycle(v-cy)/s;
   if(abs(x)>.32||abs(y)>.18)continue;
   const r=hypot(x*39,y*69);
   b-=y*s*1.25*bell(r*.35);
   heart+=.94*bell(r*1.42)+.53*bell((r-.86)*7);
   swirl+=bell(r*.46)*cos(16*r);
  }
  const w=b+(flooring?row*.371:0);
  const wave=w*63+.68*sin(8*tau*w)+.29*N(u,w,4,21);
  const late=(.5+.5*cos(tau*wave))**5;
  const ribbons=N(u,w,4,109),pores=N(u,w,36,207),tone=N(u,w,3,17);
  const split=clamp((-pores-.22)*4)*max(0,-ribbons)*3;
  const joint=flooring?max(bell(cycle(v*12)*66),bell(cycle(u+offset)*890)):0;
  const q=231+38*tone+18*ribbons+19*pores-24*late-103*heart-14*swirl-31*split
    +(flooring?10*sin(row*5)-72*joint:0);
  return [q+5,q,q-5-15*heart,.6-.1*late+.10*ribbons+.15*pores-.22*heart-.09*split-.33*joint,
    192+39*late+37*heart+26*pores+26*joint];
 };
}

export function wabiSurfaces(add,g){
 const finish=(name,targets,size,normal,roughness,seed,sample)=>
  makeSurface(add,g,{name,targets,size,normal,roughness,seed,sample});
 finish('Sugi heartwood',['cedar','wood','woodDark','woodPanel','woodTop','woodLight'],640,.78,.79,21,cedar(false));
 finish('Sugi floor',['tiles'],768,.66,.77,112,cedar(true));

 // Broad strokes of the trowel, small islands of silt and recessed grains.
 finish('Straw lime plaster',['wall','plaster','earth'],512,.74,.99,202,(u,v,N)=>{
  const wash=N(u,v,4,6)+.46*N(u,v,9,13);
  const sweep=N(u,v+.16*wash,3,15);
  const lip=bell((sweep-.095)*22)*max(0,wash+.24);
  const sand=N(u,v,211),fines=N(u,v,83),pit=clamp((-sand-.29)*7);
  const straw=clamp((N(u,v+.018*sin(3*tau*u),22,233)-.31)*10);
  const q=239+24*wash+13*sweep+14*lip+19*sand+13*fines-40*pit-23*straw;
  return [q+2,q,q-3-10*straw,.5+.24*wash+.16*lip+.19*sand+.08*fines-.25*pit+.15*straw,224+31*wash+19*fines];
 });

 // A two-shaft linen weave with uneven slubs and alternating raised yarns.
 finish('Hand spun flax',['sofa','linen','curtain','oat','pine','sage','taupe','fabric','olive','cushion','rug','darkRug'],512,.83,0,334,(u,v,N)=>{
  const a=90*u+.31*N(u,v,27,9),b=86*v+.33*N(u,v,9,28);
  const warp=cos(tau*a),weft=cos(tau*b),over=cos(PI*a)*cos(PI*b);
  const yarn=(warp+weft+(warp-weft)*over)*.5;
  const slub=N(u,v,173,13)+.79*N(u,v,17,191);
  const mote=N(u,v,238),fuzz=N(u,v,39);
  const q=235+12*yarn+32*slub+20*mote+16*fuzz-35*clamp((-slub-.37)*3);
  return [q+1,q,q-2,.5+.134*yarn+.21*slub+.16*mote+.08*fuzz,241];
 });

 // On the long face of an igusa mat each reed spans its short dimension.
 finish('Igusa and cotton binding',['tatami','straw'],512,.96,0,13,(u,v,N)=>{
  const rib=76*u+.16*N(u,v,61,4),tie=v*14+.05*sin(tau*6*u);
  const hemp=bell(cycle(tie)*12),over=cos(PI*rib);
  const crest=cos(tau*rib),pith=N(u,v,171,5),fibre=N(u,v,221,42);
  const q=226+14*crest+42*pith+21*fibre-hemp*(26-22*over);
  return [q+5,q,q-7+5*crest,.51+.14*crest+.17*pith+.11*fibre+hemp*(.19*over-.11),214];
 });

 // Slip pools in throwing grooves. Iron-rich grains interrupt the glaze.
 finish('Wood fired ash',['clay','celadon','ceramic'],384,.73,.80,275,(u,v,N)=>{
  const groove=sin(tau*(19*v+.28*N(u,v,4,6)));
  const ash=N(u,v,8,5)+.38*N(u,v,43,12);
  const sand=N(u,v,163),iron=clamp((sand-.316)*10);
  const q=231+44*ash+5*groove+19*sand-113*iron;
  return [q+3,q,q-6-10*iron,.55+.13*ash+.036*groove+.16*sand-.25*iron,131-89*ash+86*iron+23*sand];
 });
 // An unglazed foot is drier than the stoneware serving pieces.
 for(const m of g.materials){
  const p=m.pbrMetallicRoughness;
  if(m.name==='clay')p.roughnessFactor=1;
  if(m.name==='ceramic')p.roughnessFactor=.62;
 }
}
