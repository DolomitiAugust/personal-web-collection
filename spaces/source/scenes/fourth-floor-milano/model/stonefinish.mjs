// Oak chevrons on the dry floor. Stone remains a separate finish in the five wet zones.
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
    const width=size/3,height=wet?width/2:width,relief=new Int8Array(size*size);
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
      const tone=f.bias+f.contrast*(3.1*cloud+1.8*warp+2.8*beds+1.4*fleck)+grain;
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
  // Four columns of 900 mm strips cut at 45 degrees. A repeat spans
  // twelve courses of 150 mm, or 2.545584 m along either projected axis.
  const n=1536,bands=Array.from({length:48},()=>({
   shade:random()*19-9,k:random()*9,tint:random()*5,grain:12+random()*7
  }));
  const relief=new Int8Array(n*n);
  add('French cut brushed oak',n,(x,y)=>{
    const col=Math.floor(x*4/n),u=col%2?1-(x%(n/4))/(n/4):(x%(n/4))/(n/4);
    const r=(y*12/n-u*3+12)%12,t=r%1;
    const {shade,k,tint,grain}=bands[col*12+Math.floor(r)];
    const a=(u*3+t*.5)+k, b=t+.062*noise(.55*a,k+1.6*t)+.008*Math.sin(a*4+k);
    const line=noise(a*1.38,b*grain), vein=noise(a*3,b*46), ray=noise(a*12,b*115);
    const d=Math.min(1-u,u,t/3,(1-t)/3)*(n/4);
    const joint=Math.max(0,1-d/1.05);
    const tone=226+shade+7*line+6*vein+3.5*ray+4*Math.cos(b*grain*3+k)+3*(random()-.5)-joint*62;
    relief[y*n+x]=Math.round(vein*1.5+ray-joint*19);
    return [tone+tint,tone,tone-tint];
  },['tiles']);
  const map=add('Brushed oak seams',n,(x,y)=>{
    const i=y*n+x;
    const dx=relief[y*n+(x+n-1)%n]-relief[y*n+(x+1)%n];
    const dy=relief[(i+n)%(n*n)]-relief[(i+n*n-n)%(n*n)];
    return [128+dx,128+dy,255-Math.round((dx*dx+dy*dy)/254)];
  },[]);
  for(const m of g.materials)if(m.name==='tiles')m.normalTexture={index:map,scale:.72};
  limestone('Matte limestone porcelain 600 x 300','wetTiles',768,true);
}
