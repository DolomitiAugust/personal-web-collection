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
  // Oil settles in the existing quarter-cut pores. Average neighbouring
  // fibres so the grazing response survives web texture downsampling.
  const sheen=add('Rovere · satin oil',S/2,(x,y)=>{
    const a=2*x,b=2*y;
    const pore=point(a,b)+point(a+1,b)+point(a,b+1)+point(a+1,b+1);
    return [255,211-24*pore,255];
  },[]);
  for(const m of g.materials)if(wood.includes(m.name)){
    m.normalTexture={index:normal,scale:.56};
    m.pbrMetallicRoughness.metallicRoughnessTexture={index:sheen};
    m.pbrMetallicRoughness.roughnessFactor=m.name==='woodTop'?.49:m.name==='woodPanel'?.68:.61;
  }
}
