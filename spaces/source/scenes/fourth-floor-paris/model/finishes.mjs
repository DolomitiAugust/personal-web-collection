// These are tiled at furniture scale in build.mjs. Height and colour share the
// same pattern; the generated normals work both in Cycles and in the GLB viewer.
export function atelierFinishes({add,field,random,relief,g}){
 const {sin,cos,exp,max,min,abs,round,floor,sqrt,PI}=Math,tau=2*PI;
 const dist=v=>abs(v-round(v));
 function embossed(label,size,keys,amount,pixel,limit=512){
  const height=new Float32Array(size*size);
  add(label,size,(x,y,n)=>{
   const [tone,h]=pixel(x/n,y/n);
   height[y*n+x]=h;
   return tone;
  },keys,limit);
  relief(label,size,height,keys,amount);
 }
 // French six-way caning, paired warp and weft with two crossing binders.
 embossed('Cannage',768,['cane'],.66,(u,v)=>{
  const x=u*24+.009*sin(v*tau*8), y=v*24+.009*sin(u*tau*6);
  const w=abs(dist(x)-.295)/.091,h=abs(dist(y)-.295)/.091;
  const a=dist(x+y+.5)/.12,b=dist(x-y+.5)/.12;
  const n=field(u,v,56)*19+random()*11;
  if(min(w,h,a,b)>=1)return [[86+n,71+n,58+n],-.19];
  const cross=sin(tau*x)*sin(tau*y)>0;
  const strands=[w,h,a,b];
  const order=cross?[2,0,3,1]:[3,1,2,0];
  const i=order.find(i=>strands[i]<1),d=strands[i];
  const side=sqrt(1-d*d),twist=7*cos(d*15)+5*cos(d*5);
  const tone=169+side*67+n+twist+12*field(u,v,i===0?96:6,i===0?6:99);
  return [[tone+9,tone,tone-11],.59*side+.15*(i>=2)+twist*.002];
 },512);
 // A folded grey vein, thin satellite streaks and cloudy calcite deposits.
 embossed('Breccia',1024,['marble'],.14,(u,v)=>{
  const cloud=field(u,v,4)+.38*field(u,v,11)+.15*field(u,v,28)+.07*field(u,v,65);
  const main=u+v*2+.61*cloud+.14*sin(tau*v)+.011*field(u,v,97);
  const hair=dist(main+.028+.04*field(u,v,10));
  const vein=dist(main),vein2=dist(3*v+u-.53*cloud);
  const s=exp(-vein*26)*(22+21*field(u,v,13))+exp(-vein*152)*52+exp(-hair*177)*31+exp(-vein2*129)*17;
  const k=245+cloud*16+6*field(u,v,83)+8*random()-s;
  return [[k-s*.085,k,k+min(7,s*.2)],.07*cloud-.0019*s+random()*.013];
 },768);
 embossed('Cut velvet',384,['velvet','wine','powder','rose'],.27,(u,v)=>{
  const nap=field(u,v,12,5)+.37*field(u,v,41,18)+.2*field(u,v,115,66);
  const glint=field(u,v,188,77),tuft=random();
  const c=233+nap*18+glint*19+tuft*14;
  return [[c+3,c,c+2],.17*glint+.093*tuft+.31*nap];
 });
 embossed('Hand beaten copper',384,['copper'],.36,(u,v)=>{
  const t=v*23,x=u*47+.48*floor(t),y=t+.079*field(u,v,19);
  const hammer=exp(-10*(dist(x)**2+dist(y)**2));
  const oxidation=field(u,v,4)*21+field(u,v,15)*17;
  const k=230+oxidation+random()*11-16*hammer;
  return [[k+8,k,k-3],-.24*hammer+.004*oxidation+random()*.023];
 });
 embossed('Glazed faience',512,['metro'],.5,(u,v)=>{
  const x=u*4+floor(v*8)*.5,y=v*8;
  const d=min(2*dist(x),dist(y)),edge=min(1,max(0,(d-.012)/.105));
  const h=.62*(1-(1-edge)**2)+field(u,v,15)*.077;
  return [d<.017?163:219+edge*25+field(u,v,14)*9+random()*6,h];
 });
 embossed('Laminated pastry',256,['pastry','pastryLight','pastryDark'],.37,(u,v)=>{
  const pores=field(u,v,105),bake=field(u,v,19)+.65*field(u,v,6);
  const c=222+bake*42+pores*40+random()*24;
  return [[c+18,c+5,c-6],pores*.31+bake*.28+random()*.17];
 });
 const metals=['brass','bronze','gilt','copper'];
 add('Aged gold',384,(x,y,n)=>{
  const u=x/n,v=y/n;
  const shade=field(u,v,9)*18+field(u,v,39)*13+field(u,v,14,142)*21+random()*18;
  return [235+shade,232+shade,228+shade];
 },metals.slice(0,3));
 // The green channel scales roughness, blue holds the metal fraction.
 const index=add('Brushed metal response',256,(x,y,n)=>{
  const s=field(x/n,y/n,7)*53+field(x/n,y/n,11,165)*37+random()*15;
  return [255,208+s,252+s*.16];
 },[]);
 for(const m of g.materials)if(metals.includes(m.name))m.pbrMetallicRoughness.metallicRoughnessTexture={index};
}

// Draw the enamel dial as paths so numerals do not depend on system fonts.
export function clockDial(){
 let svg='<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="-320 -320 640 640"><circle r="451" fill="#fbf3df"/>';
 for(const r of [303,274,187,180,37,31]){
  svg+='<circle fill="none" stroke="#846133" r="'+r+'" stroke-width="'+(r===187?3:1.8)+'"/>';
 }
 for(let i=0;i<60;i++)svg+='<path d="M0 -303V-'+(i%5?288:274)+'" stroke="#32231c" stroke-width="'+(i%5?2.3:5.8)+'" transform="rotate('+i*6+')"/>';
 const numbers=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'];
 const glyphs={
  I:'M-8 -31H8V-29H4V29H8V31H-8V29H-4V-29H-8Z',
  V:'M-19 -31H-1V-29H-6L4 12L15 -29H10V-31H22V-29H18L1 31H-1L-15 -29H-19Z',
  X:'M-20 -31H-2V-29H-6L5 -5L16 -29H11V-31H23V-29H19L7 -2L19 29H23V31H4V29H9L-3 2L-16 29H-10V31H-23V29H-19L-5 -1L-16 -29H-20Z'
 };
 for(const [i,n] of numbers.entries()){
  const widths=Array.from(n,c=>c==='I'?20:46);
  let x=-widths.reduce((a,b)=>a+b,0)/2;
  svg+='<g fill="#261d19" transform="rotate('+i*30+') translate(0 -231)">';
  for(const [j,c] of Array.from(n).entries()){
   svg+='<path transform="translate('+(x+widths[j]/2)+' 0)" d="'+glyphs[c]+'"/>';
   x+=widths[j];
  }
  svg+='</g>';
 }
 return Buffer.from(svg+'</svg>');
}
