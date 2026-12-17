// A quarter-cut, smoked oak veneer. U follows each board's longer axis.
export function rovere(add,g){
  const S=768, tau=2*Math.PI, depth=new Float32Array(S*S);
  let state=1517;
  const rand=()=> (state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296;
  const band=Float32Array.from({length:512},()=>rand()-.5);
  function noise(t) {
    const i=Math.floor(t), f=t-i;
    return band[i&511]*(1-f)+band[(i+1)&511]*f;
  }
  const wood=['wood','woodPanel','woodTop','woodDark'];
  add('Rovere affumicato · quarter cut oak',S,(x,y,n)=>{
    const u=x/n*tau,v=y/n*tau;
    const w=v+.013*Math.sin(2*u+Math.cos(3*v))+.007*Math.cos(3*u-5*v)+.003*Math.sin(7*u+6*v);
    const ring=27*w+.86*Math.sin(6*w)+.36*Math.sin(12*w+Math.sin(u));
    const pore=Math.pow(.5+.5*Math.cos(ring),8)*(.54+rand()*.68);
    const fibre=noise(w*512/tau+.13*Math.sin(3*u));
    const ray=Math.pow(.5+.5*Math.cos(7*w+14*u),14)*Math.pow(.5+.5*Math.cos(131*w),6);
    const light=222+4*Math.sin(w*4)+7*Math.cos(13*w)+4*Math.sin(ring)-32*pore+23*fibre+11*ray+9*(rand()-.5);
    depth[x+n*y]=fibre*.6-pore*.74+.14*rand();
    return [light+4,light,light-3];
  },wood);
  const point=(x,y)=>depth[(y+S)%S*S+((x+S)%S)];
  const normal=add('Oak · brushed normal',S,(x,y)=>{
    const a=(point(x-1,y)-point(x+1,y))*13,b=(point(x,y+1)-point(x,y-1))*26;
    return [128+a,128+b,255-(a*a+b*b)/254];
  },[]);
  for(const m of g.materials)if(wood.includes(m.name))m.normalTexture={index:normal,scale:.56};
}

// Quiet horizontal bedding and sparse pinholes of filled, vein-cut travertine.
export function travertino(add,g,noise,random){
 const S=768,h=new Float32Array(S*S);
 add('Travertino chiaro · vein cut',S,(x,y,n)=>{
   const u=x/n,v=y/n;
   const f=noise(u,v,1),w=v+.017*f+.005*noise(u,v,2)+.0018*noise(u,v,4);
   const bed=.65*noise(u,w*8,1)+.32*noise(u,w*12,2)+.16*noise(u,w*9,4);
   const stripe=Math.max(0,.48+bed)*Math.pow(.5+.5*Math.sin(2*Math.PI*(w*39+f*.62)),4);
   const pit=noise(u,w*2,5)>.42 && random()<.23+.6*stripe;
   const a=239+16*bed-15*stripe+2.6*f+noise(u,w*2,6)*4+(random()-.5)*5-(pit?21+random()*25:0);
   h[x+y*n]=pit?-.45:.04*bed;
   return [a+2,a,a-1.6];
 },['marble']);
 const at=(x,y)=>h[(y+S)%S*S+(x+S)%S];
 const norm=add('Travertine honed normal',S,(x,y)=>[128+33*(at(x-1,y)-at(x+1,y)),128+33*(at(x,y+1)-at(x,y-1)),254],[]);
 for(const m of g.materials)if(m.name==='marble')m.normalTexture={index:norm,scale:.35};
}
