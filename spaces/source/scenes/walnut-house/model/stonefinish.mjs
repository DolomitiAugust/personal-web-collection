// Three columns by six rows, each face cut from a different part of the stone.
// The floor UVs span 4.5 m per repeat, or 1.8 m in wet rooms.
export function stoneFinish(add,g){
  let seed=49721;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const field=Float32Array.from({length:65536},()=>2*random()-1);
  function noise(x,y){
    const u=Math.floor(x),v=Math.floor(y);
    const p=u&255,q=(u+1)&255,s=(v&255)<<8,t=((v+1)&255)<<8;
    const a=x-u,b=y-v,dx=a*a*(3-2*a),dy=b*b*(3-2*b);
    const top=field[s+p]*(1-dx)+field[s+q]*dx;
    const bottom=field[t+p]*(1-dx)+field[t+q]*dx;
    return top+(bottom-top)*dy;
  }
  function limestone(name,material,size,wet){
    const width=size/3,height=width/2,relief=new Int8Array(size*size);
    const faces=Array.from({length:18},()=>({
      x:random()*217,y:random()*211,slope:(random()-.5)*.38,
      bias:(random()-.5)*6.4,contrast:.82+random()*.39
    }));
    add(name,size,(x,y)=>{
      const f=faces[Math.floor(y/height)*3+Math.floor(x/width)];
      const ix=x%width,iy=y%height,u=ix/width,v=iy/width;
      const index=y*size+x;
      // A narrow recessed joint with a rounded arris, aligned across tiles.
      if(!ix||!iy){
        relief[index]=-16;
        return (wet?204:210)+Math.round(2*noise(x*.23,y*.23));
      }
      const a=f.x+u,b=f.y+v+f.slope*u;
      const cloud=noise(3*a,4*b),warp=noise(7*a,9*b),fleck=noise(31*a,33*b);
      const z=b+.048*cloud+.018*warp+.004*fleck;
      const beds=noise(4*a,17*z)+.55*noise(7*a,43*z)+.32*noise(17*a,102*z);
      const dust=noise(71*a,79*b),pore=random();
      const pit=pore<.005+Math.max(0,fleck)*.015;
      relief[index]=pit?-8:0;
      const grain=pit?-10-random()*11:1.2*dust+(random()-.5)*2.5;
      const tone=f.bias+f.contrast*(5*cloud+2.7*warp+3.6*beds+1.4*fleck)+grain;
      return 238+2*Math.round(tone*.5);
    },[material]);
    // Only joints and small pores disturb the surface normal. The cloudy
    // mineral deposits are under the matte finish and stay perfectly flat.
    const normal=add(name+' relief',size,(x,y)=>{
      const i=y*size+x;
      const dx=relief[x===0?i+size-1:i-1]-relief[x===size-1?i-size+1:i+1];
      const dy=relief[y===size-1?x:i+size]-relief[y===0?i+size*(size-1):i-size];
      return [128+dx,128+dy,255-Math.round((dx*dx+dy*dy)/254)];
    },[]);
    for(const m of g.materials)if(m.name===material)m.normalTexture={index:normal,scale:wet?.93:.81};
  }
  limestone('Honed limestone porcelain 1500 x 750','tiles',1536,false);
  limestone('Matte limestone porcelain 600 x 300','wetTiles',768,true);
}
