import * as T from './vendor/three.module.min.js';

const tau=Math.PI*2;
export function randomStream(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
}
function sheet(w,h){
  const c=document.createElement('canvas'); c.width=w;c.height=h;
  return c.getContext('2d');
}
function tex(ctx){
  const t=new T.CanvasTexture(ctx.canvas);
  t.colorSpace=T.SRGBColorSpace;
  t.wrapS=t.wrapT=T.RepeatWrapping;
  t.anisotropy=8;
  t.flipY=false;
  return t;
}
function grain(g,rnd,strength){
  const {width:w,height:h}=g.canvas, pix=g.getImageData(0,0,w,h), d=pix.data;
  for(let i=0;i<d.length;i+=4){
    const z=(rnd()-.5)*strength;
    d[i]+=z; d[i+1]+=z; d[i+2]+=z;
  }
  g.putImageData(pix,0,0);
}
// Periodic noise with a reproducible seed for the water and the star field.
function field(rnd){
  const f=Float32Array.from({length:65536},()=>rnd()-.5);
  return (x,y,n=256)=>{
    const i=Math.floor(x),j=Math.floor(y),k=(i%n+n)%n,l=(k+1)%n;
    let a=x-i,b=y-j; a*=a*(3-2*a); b*=b*(3-2*b);
    const left=(j*257+k)&65535,right=(j*257+l)&65535;
    return (f[left]*(1-a)+f[right]*a)*(1-b)+(f[(left+257)&65535]*(1-a)+f[(right+257)&65535]*a)*b;
  };
}
export function heavens(){
  const w=1920,h=1200,g=sheet(w,h), rnd=randomStream(426),f=field(rnd);
  const nw=w/3,nh=h/3;
  const pix=g.createImageData(nw,nh),data=pix.data;
  for(let y=0;y<nh;y++)for(let x=0;x<nw;x++){
    const s=x/nw,t=y/nh,i=(x+nw*y)*4,u=s*3,v=t*2;
    let n=0;
    const a=u+f(u*2,v*2)*.51,b=v+f(11+u*2,v*2)*.37;
    for(let j=1;j<110;j*=2)n+=f(a*j*2,b*j*2)/Math.pow(j,.56);
    const belt=Math.exp(-((t-.6+.5*s+n*.18)**2)*17),wash=Math.pow(Math.max(0,.5+n),2)*belt;
    const blue=wash*15, haze=Math.exp(-((s-.09)**2*10+(t-.19)**2*9)),k=(rnd()-.5)*2.7;
    data[i]=3+blue*.62+haze*15+k;
    data[i+1]=6+blue*.81+haze*17+k;
    data[i+2]=10+blue+haze*20+k;
    data[i+3]=255;
  }
  g.putImageData(pix,0,0);
  g.drawImage(g.canvas,0,0,nw,nh,0,0,w,h);
  for(let i=0;i<5700;i++){
    const x=rnd()*w,y=rnd()*h,r=.25+rnd()**6*1.1;
    g.fillStyle=rnd()<.8?'#daebff':'#ffdcaf';g.globalAlpha=.16+rnd()*.72;
    if(r>1.29){
      const c=g.createRadialGradient(x,y,0,x,y,r*7);
      c.addColorStop(0,'#c8dfff8c');c.addColorStop(.2,'#9bc2ed32');c.addColorStop(1,'#8aa8cf00');
      g.save();g.fillStyle=c;g.fillRect(x-r*7,y-r*7,r*14,r*14);g.restore();
    }
    g.beginPath();g.arc(x,y,r*.8,0,tau);g.fill();
  }
  return g.canvas;
}
// Continuous barrel coordinates make the open and closed parts share seams.
export function armour(){
  const n=2048,g=sheet(n,n),rnd=randomStream(994);
  g.fillStyle='#aea99e';g.fillRect(0,0,n,n);
  for(let i=0;i<84;i++){
    let l=i*n/84,r=(i+1)*n/84;
    for(let j=0;j<112;j++){
      const y=j*n/112,h=n/112;
      g.fillStyle=rnd()>.5?'#dcd2c5':'#19232b';g.globalAlpha=.02+.105*rnd();g.fillRect(l,y,r-l,h);
      g.globalAlpha=.32;
      g.strokeStyle='#2a2925';g.lineWidth=.68;g.strokeRect(l,y,r-l,h);
      g.globalAlpha=.49;
      g.fillStyle='#e7dfd0';g.fillRect(l,y,r-l,.8);
      if(rnd()<.34){
        g.fillStyle='#252c30'; g.globalAlpha=.3;g.fillRect(l+3,y+2,1,rnd()*12);
        g.fillRect(l+5,y+2,1,rnd()*8);
      }
      if(rnd()<.14){
        g.globalAlpha=.42;g.fillStyle='#313237';g.fillRect(l+6,y+5,5,6);
        g.fillStyle='#171c22';g.fillRect(l+6,y+4,5,1.4);
      }
    }
  }
  g.globalAlpha=1;
  for(let i=0;i<12;i++){
    const y=i*n/12;
    g.fillStyle='#13161bb0'; g.fillRect(0,y,n,2);
    g.fillStyle='#e6d9bc';g.fillRect(0,y+2,n,.84);
    for(let j=0;j<41;j++){
      const x=rnd()*n;
      g.fillStyle='#1b1b1d7a'; g.fillRect(x,y+3,4+rnd()*30,rnd()*2);
    }
  }
  for(const x of [108,169,206,239,428,755,990,1058,1293,1620,1809,1842,1879,1940]){
    g.fillStyle='#342f29';g.fillRect(x,0,2,n);
    g.fillStyle='#e9debd';g.fillRect(x+2,0,1.4,n);
    for(let j=0;j<180;j++){
      const y=rnd()*n;
      g.fillStyle='#4040449e';g.fillRect(x+4,y,rnd()*4,2+rnd()*8);
    }
  }
  // The kilometre-wide discoloured patch at midships.
  for(let i=0;i<1600;i++){
    const a=rnd()*tau, r=21*rnd()**.6;
    g.fillStyle='#43342546';g.fillRect(1024+Math.cos(a)*r,450+Math.sin(a)*r*.86,1+rnd()*2,1+rnd()*3);
  }
  grain(g,rnd,23);
  return tex(g);
}
export function plain(){
  const g=sheet(1024,3072), rnd=randomStream(184);
  g.fillStyle='#707b76';g.fillRect(0,0,1024,3072);
  for(let i=0;i<22000;i++){
    const x=Math.floor(rnd()*128)*8,y=Math.floor(rnd()*384)*8;
    let w=8+Math.floor(rnd()**2*9)*8,h=8+Math.floor(rnd()**2*8)*8;
    g.globalAlpha=.07+rnd()*.45;
    g.fillStyle=['#40484b','#737467','#a39574','#394a4b','#898477'][i%5];
    g.fillRect(x,y,w,h);
    g.strokeStyle='#1e2729';g.lineWidth=1;g.strokeRect(x,y,w,h);
    if(i%3===0){
      g.fillStyle='#b6aba0';g.fillRect(x,y,w,1);
      g.fillStyle='#21272a';g.fillRect(x+1,y+2,1,h-2);
    }
  }
  g.globalAlpha=1;
  for(let i=0;i<460;i++){
    let x=rnd()*1024,y=rnd()*3072;const length=rnd()*150;
    g.fillStyle='#202f2db0';g.fillRect(x,y,length,1.25);
    g.fillStyle='#d5c69cae';g.fillRect(x,y+1.25,length,.9);
    if(i%4===0)g.fillRect(x,y,1,50*rnd());
  }
  for(let i=0;i<220;i++){
    const x=rnd()*1024,y=rnd()*3072;
    for(let j=0;j<50;j++){
      const l=x+Math.floor(rnd()*14)*4,t=y+Math.floor(rnd()*10)*5;
      g.fillStyle='#0d191ebd';g.fillRect(l+1,t+1,4,5);
      g.fillStyle=['#a6a594','#5d6562','#737970','#dcd1b1'][j%4];g.fillRect(l,t,3,4);
    }
  }
  for(const angle of [60,180,300]){
    const y=3072*(angle/360-1/(16*Math.PI));
    const c=g.createLinearGradient(0,y-144,0,y+144);
    c.addColorStop(0,'#a1f6ff00');c.addColorStop(.5,'#cbffffdd');c.addColorStop(1,'#a1f6ff00');
    g.fillStyle=c;g.fillRect(170,y-144,684,288);
  }
  const shade=g.createLinearGradient(0,0,1024,0);
  shade.addColorStop(0,'#090f16aa');shade.addColorStop(.08,'#111b2000');shade.addColorStop(.92,'#111b2000');shade.addColorStop(1,'#080e1488');
  g.fillStyle=shade;g.fillRect(0,0,1024,3072);
  grain(g,rnd,33);
  return tex(g);
}
export function water({island,sea,projection}){
  const w=512,h=2048,g=sheet(w,h), rnd=randomStream(98972),noise=field(rnd);
  const arc=tau*projection.referenceRadius;
  const pix=g.createImageData(w,h),p=pix.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)*4,s=x/w,t=y/h;
    const f=noise(t*12,s*6,12),wave=noise(t*63,s*51,63);
    const swell=noise(t*201,s*133,201);
    const coast=Math.exp(-Math.min(s,1-s)*21)*(1+wave*.44);
    // Foam follows the oval quay in the same arc-length coordinates as the island.
    const d=2*(s-.5)*sea.width/island.width,e=2*(t*arc-island.x)/island.length;
    const edge=Math.sqrt(d*d+e*e)-1, offset=edge+.028*swell;
    const surf=Math.exp(-Math.abs(offset-.047)*40)*(.58+rnd()*.73);
    const lagoon=Math.exp(-Math.abs(offset-.12)*4);
    const shade=Math.exp(-Math.abs(edge)*40);
    const c=wave*13+f*15+20*swell+(rnd()-.5)*13;
    p[i]=9+coast*47+c*.36+lagoon*14+surf*81;
    p[i+1]=64+coast*70+c+lagoon*46+surf*67-shade*54;
    p[i+2]=75+coast*76+c+lagoon*36+surf*66-shade*56;
    p[i+3]=255;
  }
  g.putImageData(pix,0,0);
  for(let i=0;i<17000;i++){
    g.fillStyle='rgba(186,244,253,'+rnd()*.23+')';
    g.fillRect(rnd()*w,rnd()*h,rnd()*1.2,rnd()*3);
  }
  return tex(g);
}
export function sandwich(){
  const w=2048,h=192,g=sheet(w,h),rnd=randomStream(72);
  g.fillStyle='#25282b';g.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=8){
    let x=0;
    while(x<w){
      const len=6+Math.floor(rnd()*28);
      g.fillStyle=['#776e60','#9c9687','#11151b','#4c4b48','#524c43'][Math.floor(rnd()*5)];
      g.fillRect(x,y,len-1,6);
      g.fillStyle='#18191b';g.fillRect(x+2,y+1,2,5);
      x+=len;
    }
  }
  for(const [y,b] of [[0,8],[14,2],[44,8],[70,2],[90,14],[124,4],[155,3],[180,9]]){
    g.fillStyle='#090f13';g.fillRect(0,y-2,w,b+5);
    g.fillStyle='#aaa396';g.fillRect(0,y,w,b);
    g.fillStyle='#e5ccb0';g.fillRect(0,y,w,1);
    for(let x=0;x<w;x+=18){g.fillStyle='#4d4437';g.fillRect(x,y,1.4,b);}
  }
  return tex(g);
}
