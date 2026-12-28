// Illustration on a periodic reference cylinder. Pigment and etched patterns
// have no height or geographical meaning. All landmarks live in chart.js.
export function paint(W, H, north, south) {
  const canvas = document.createElement('canvas');
  const w = canvas.width = Math.round(W*2);
  const h = canvas.height = H*2;
  const ctx = canvas.getContext('2d', {alpha:false});
  let seed = 107;
  function random() {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const samples = Float32Array.from({length:65536}, () => random()-.5);
  function noise(x,y,n) {
    const i=Math.floor(x), j=Math.floor(y);
    let a=x-i,b=y-j;
    a=a*a*(3-2*a); b=b*b*(3-2*b);
    const k=j*251+((i%n+n)%n),l=j*251+(((i+1)%n+n)%n);
    return (samples[k&65535]*(1-a)+samples[l&65535]*a)*(1-b)+
           (samples[(k+251)&65535]*(1-a)+samples[(l+251)&65535]*a)*b;
  }
  const tile=ctx.createImageData(w,h), px=tile.data;
  for(let y=0;y<h;y++){
    const sea=y>=north*2 && y<south*2;
    const coast=sea ? Math.min(y-north*2,south*2-y) : Math.min(Math.abs(y-north*2),Math.abs(y-south*2));
    const v=y/w;
    for(let x=0;x<w;x++){
      const u=x/w, i=(y*w+x)*4;
      const wave=noise(u*13,v*14,13), f=u+wave*.029, g=v+noise(u*10,v*15,10)*.022;
      const field=wave*.65+noise(f*31,g*30,31)*.39+noise(f*71,g*83,71)*.27+
                  noise(f*148,g*156,148)*.19+noise(f*319,g*323,319)*.12;
      const grain=(random()+random()-1);
      let r,b,c;
      if(sea){
        const shallows=Math.exp(-coast/(41+field*42));
        const s=noise(f*121,20*g*121,121)*9+grain*12+field*34;
        r=6+shallows*27+s*.45;
        c=65+shallows*102+s;
        b=85+shallows*87+s;
        if(coast<5) {r+=65; c+=34; b+=31;}
      } else {
        // Fine contours sit in a mottled, low-contrast metallic plain.
        const ink=Math.abs((field+1)*13%1-.5)<.028?8:0;
        const patina=Math.max(0,noise(f*6,g*8,6)*1.6+.07);
        const wash=field*39+ink+grain*16+Math.exp(-coast/70)*14;
        const rim=Math.exp(-Math.min(y,h-y)/60);
        r=43+wash+patina*59-rim*25;
        c=63+wash+patina*35-rim*26;
        b=70+wash+patina*14-rim*25;
      }
      px[i]=r;px[i+1]=c;px[i+2]=b;px[i+3]=255;
    }
  }
  ctx.putImageData(tile,0,0);
  ctx.scale(w/W,2);
  for(const [top,bottom] of [[0,north],[south,H]]){
    ctx.save();ctx.beginPath();ctx.rect(0,top,W,bottom-top);ctx.clip();
    // Laminate the plain with rectilinear engraving. No invented rail lines.
    for(let i=0;i<2400;i++){
      let x=random()*W,y=top+random()*(bottom-top);
      const a=4+random()**2*90, b=3+random()**2*53;
      ctx.strokeStyle='rgba(218,218,186,'+random()*.21+')';
      ctx.lineWidth=.5;
      ctx.fillStyle=random()<.45?'#a8b1a708':'#08192612';
      ctx.fillRect(x,y,a,b);
      ctx.strokeRect(x,y,a,b);
      if(i%10===0) {
        ctx.strokeStyle='#e2d4a71c';ctx.beginPath();
        for(let d=0;d<a;d+=2.5){ctx.moveTo(x+d,y);ctx.lineTo(x+d,y+b);}
        ctx.stroke();
      }
    }
    for(let i=0;i<490;i++){
      const x=random()*W,y=top+random()*(bottom-top);
      const len=random()*25+5;
      ctx.strokeStyle=i%3?'#e3d7b843':'#0d2028a8';
      ctx.lineWidth=.4;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+len,y);
      ctx.lineTo(x+len+5,y+5);ctx.lineTo(x+len+5,y+8+random()*10);ctx.stroke();
      ctx.fillStyle='#eed19492';ctx.fillRect(x,y-.4,1,1);
    }
    ctx.restore();
  }
  for(let i=0;i<6700;i++){
    const x=random()*W, y=north+random()*(south-north);
    const l=1+random()**3*10;
    ctx.lineWidth=.25+random()*.7;
    ctx.strokeStyle='rgba(159,247,237,'+random()*.38+')';
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+l,y-random()*.7);ctx.stroke();
  }
  for (const [k,side] of [[north,-1],[south,1]]){
    const depth = side===-1?4:12;
    ctx.save();ctx.translate(0,k);ctx.scale(1,side);
    const shade=ctx.createLinearGradient(0,-depth,0,0);
    shade.addColorStop(0,'#001d2400');shade.addColorStop(1,'#011b25be');
    ctx.fillStyle=shade;ctx.fillRect(0,-depth,W,depth);
    ctx.fillStyle='#151e21';ctx.fillRect(0,0,W,depth);
    for(let x=0;x<W;x+=1+random()*3) {
      ctx.fillStyle=random()<.35?'#a68b5c':'#554c3c';
      ctx.fillRect(x,0,random()*3,random()*depth);
    }
    ctx.fillStyle='#ecd8a3';ctx.fillRect(0,depth-1,W,1.2);
    ctx.fillStyle='#ddc18390';ctx.fillRect(0,depth+3,W,.6);
    ctx.fillStyle='#f2ebc7';ctx.fillRect(0,0,W,.75);
    ctx.restore();
  }
  return canvas.toDataURL('image/jpeg',.87);
}
