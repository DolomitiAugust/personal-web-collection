import {newYork,city} from './engraving.js';
// One drawing unit is 1/24 km on the reference wall. North is at z = 0.
export const U=24;
const gold='#f5d18b', ice='#a7f6fa';
const fmt=n=>Number(n.toFixed(3));
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const g=(x,y,content,attrs='')=>`<g transform="translate(${fmt(x)} ${fmt(y)})" ${attrs}>${content}</g>`;
const path=(d,stroke,width=1,extra='')=>`<path d="${d}" stroke="${stroke}" stroke-width="${width}" fill="none" ${extra}/>`;
const label=(x,y,str,size=20,fill='#fff4db',other='')=>
  `<text x="${fmt(x)}" y="${fmt(y)}" font-size="${size}" fill="${fill}" ${other}>${str}</text>`;
const circle=(r,fill,stroke='none',sw=1)=>`<circle r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const rect=(x,y,w,h,fill,attrs='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${attrs}/>`;
const layer=(id,inner)=>`<g data-layer="${id}">${inner}</g>`;
function point(id,inner) {
  return `<g data-id="${id}" class="poi">${inner}</g>`;
}

export function geometry(data){
  const C=Math.PI*2*data.projection.referenceRadius;
  const W=C*U,H=data.projection.length*U;
  const N=U*(data.sea.centerZ-data.sea.width/2), S=N+data.sea.width*U;
  const stairs=data.stairs.angles.map(a=>a/360*W);
  const valleys=stairs.map(x=>x+data.lights.relativeToStairsX*U);
  const land=data.landing, island=data.island, p=data.cities.find(c=>c.id==='paris');
  const targets={
    alpha:[stairs[1],0],'north-valley':[valleys[1],N-(data.lights.shoreGap+data.lights.length)*U],
    paris:[p.x*U,p.z*U],'north-shore':[stairs[1],N],landing:[land.x*U,land.z*U],
    'new-york':[island.x*U,(island.z-island.width/2)*U]
  };
  return {C,W,H,N,S,stairs,valleys,targets};
}

// All ink, labels and geographic outlines are vector objects. The field wash
// is rasterised separately so that it can be reused while switching languages.
export function chart(data,geo,texture,t,screen=null) {
  const {W,H,N,S,stairs,valleys,targets}=geo;
  const upright=screen?.portrait;
  const name=(x,y,str,size=26,color='#fae5bd',attrs='')=>
    g(x,y,'<g class="letter">'+label(0,0,str,size,color,'dominant-baseline="central" '+attrs)+'</g>');
  const defs=`<defs>
  <style>
    text{font-family:"DM Sans","PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif;text-anchor:middle}
    .axis text,.small{font-family:ui-monospace,"SFMono-Regular",Consolas,"Liberation Mono",monospace}
    .ink{paint-order:stroke;stroke:#10242d;stroke-opacity:.8;stroke-width:5;stroke-linejoin:round;font-weight:550}
    .serif{font-family:Lora,"Noto Serif CJK SC","Songti SC",Georgia,serif}
    .title{letter-spacing:4px;font-weight:600}
    .poi{cursor:pointer}.poi:hover text{fill:#ffe3a5}
    .l{ text-anchor:start }.r{ text-anchor:end }
  </style>
  <linearGradient id="light"><stop stop-color="#40e3ff" stop-opacity="0"/><stop offset=".46" stop-color="#65e8ff" stop-opacity=".48"/><stop offset=".5" stop-color="#e8ffff"/><stop offset=".54" stop-color="#65e8ff" stop-opacity=".48"/><stop offset="1" stop-color="#40e3ff" stop-opacity="0"/></linearGradient>
  <pattern id="steps" width="46" height="3" patternUnits="userSpaceOnUse">
    <rect width="46" height="3" fill="#242828"/><path d="M0 0h46M0 .9h46" stroke="#f8d898" stroke-width=".6"/>
    <path d="M4 0v3M42 0v3M23 0v3" stroke="#b89f6b" stroke-width="1.2"/>
  </pattern>
  <pattern id="trench" width="12" height="6" patternUnits="userSpaceOnUse">
    <rect width="12" height="6" fill="#0d2c36"/>
    <path d="M.4 0v6M11.6 0v6M3 0v6M9 0v6" stroke="#8fadb0" stroke-width=".45"/>
    <path d="M0 1h4M8 1h4M0 5h4M8 5h4" stroke="#87c6ca" stroke-width=".5"/>
  </pattern>
  <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 9L9 0" stroke="#c3a877" stroke-width="1.3"/></pattern>
</defs>`;
  const backdrop=`<image href="${texture}" width="${W}" height="${H}" preserveAspectRatio="none"/>`;
  // A light graticule unlike the engineered decorations in the field wash.
  const grid=seq(23,i=>{
    const x=(i+1)*W/24;
    return path(`M${x} 0v${H}`,'#c4e4e5',i%2?.9:.55,'opacity=".33" stroke-dasharray="4 6"');
  })+seq(7,i=>path(`M0 ${(i+1)*5*U}h${W}`,'#c6e4e6',.9,'opacity=".35" stroke-dasharray="4 6"'))+
  seq(7,i=>seq(11,j=>g((j+1)*W/12,(i+1)*5*U,path('M-4 0h8M0 -4v8','#dde7d9',1.2,'opacity=".65"'))));
  const frame=`<g class="axis">`+rect(0,0,W,H,'none','stroke="#c3ac7f" stroke-width="1.6"')+
    seq(73,i=>{
      const x=i*W/72,l=i%6===0?11:5;
      return path(`M${x} -2v-${l}M${x} ${H+2}v${l}`,'#95a6a5',1.2)+
        (i%12===0?label(x,-23,i*5+'°',20,'#cad4cf'):'');
    })+seq(41,i=>{
      const y=i*U,l=i%5===0?11:5;
      return path(`M-2 ${y}h-${l}M${W+2} ${y}h${l}`,'#a1afaf',1.1)+
        (i%5===0?label(-20,y+6,i,19,'#c5d3d2','class="r"'):'');
    })+label(-41,-23,'km',17,gold)+
    seq(3,i=>{
      const a=[0,N,S,H],x=W+22,y=a[i],h=a[i+1]-y;
      return path(`M${x-5} ${y+1}h10m-5 0v${h-2}m-5 0h10`,i===1?ice:'#9b957f',1.3)+
        g(x+24,y+h/2,label(0,0,(i===1?data.sea.width:'≈'+fmt(h/U))+' km',19,i===1?ice:gold,'transform="rotate(90)"'));
    })+
    seq(4,i=>g(i%2?W:0,i>1?H:0,rect(-3,-3,6,6,gold)))+
    label(0,H+40,t('西  ←','W  ←'),19,'#c4cfca','class="l"')+
    label(W,H+40,t('→  东','→  E'),19,'#c4cfca','class="r"')+
    label(W/2,H+41,t('0° 与 360° 接合  ·  环长 50.27 km','0° = 360°   ·   50.27 km around'),19,'#cdd8d5')+
    g(129,H+29,seq(5,i=>rect(i*U,0,U,7,i%2?'#111f24':'#d4d6c4','stroke="#d4d6c4"'))+label(-12,10,'0',17,'#cdd8d5')+label(U*5+10,10,'5 km',17,'#cdd8d5','class="l"'))+
    g(W-130,H+33,path('M0 -19L-7 7L0 2L7 7Z',gold,1.7)+label(17,5,'N',18,gold))+'</g>';
  const stairSymbols=stairs.map((x,i)=>point('stairs',g(x,0,
    rect(-22,0,44,35,'#2c302a')+rect(-21,0,42,35,'url(#steps)')+
    path('M-23 0V36h46V0M-18 0V33M18 0V33',gold,1.3)+
    rect(-3,34,6,6,gold)+
    (i===1?g(0,48,rect(-12,-4,24,8,'#22323b','stroke="#cbb589" stroke-width=".8"')+seq(6,k=>rect(k*3.8-10.8,-2,2.8,4,gold))):'')+
    (screen?g(0,0,name(0,i===1?92:76,t(...data.stairs.ends[i]),21,gold),'class="technical"'):
    label(34,28,data.stairs.symbols[i]+'  '+t(...data.stairs.ends[i]),22,gold,'class="l ink"'))))).join('');
  // South end is a boundary at the foot of the bowl, never a flat extension.
  const rims=rect(0,H-11,W,10,'url(#hatch)','opacity=".7"')+
    rect(0,1,W,9,'url(#hatch)','opacity=".7"')+stairSymbols;
  const place=(x,y,a,b)=>{
    const en=t(false,true);
    return g(x,y,label(0,0,en?b:a,en?29:36,'#edf0df','class="serif title"')+
      label(0,31,en?a:b,en?20:18,'#deceb2','letter-spacing="3"'),'opacity=".94"');
  };
  const labels=point('stairs',label(W/2+35,58,t('阿尔法营地','Alpha camp'),17,'#efdfa9','class="l ink"'))+place(W*.315,99,'北部平原','NORTH PLAIN')+place(W*.331,H-96,'南部平原','SOUTH PLAIN')+
    point('sea',place(W*.19,(S+N)/2-2,'柱面海','CYLINDRICAL SEA'))+
    point('sea',g(W-24,N-18,label(0,0,t('北岸  ·  崖高 50 m','NORTH CLIFF   50 m'),21,'#f1e7c5','class="r ink"')))+
    point('sea',g(W-24,S+36,label(0,0,t('南岸  ·  崖高 500 m','SOUTH CLIFF   500 m'),19,'#f1e7c5','class="r ink"')))+
    point('sea',g(W*.797,(S+N)/2,
      path('M0 -113V-25M0 113V25M-6 -103L0 -114L6 -103M-6 103L0 114L6 103',ice,1.8)+
      label(0,7,t('海宽 10 km','10 km'),23,ice)))+
    label(W/2,H-31,t('南端碗壁  ↓','SOUTH BOWL  ↓'),18,'#dbc8a6','letter-spacing="3"');
  const L=data.lights;
  const lights=valleys.map((x,i)=>[N-(L.length+L.shoreGap)*U,S+L.shoreGap*U].map((y,j)=>{
    const len=L.length*U, d=L.width*U;
    return point('lights',g(x,y,
      rect(-6,0,12,len,'url(#trench)')+
      rect(-25,0,50,len,'url(#light)','opacity=".69"')+
      rect(-d/2-4.5,0,d+9,len,'none','stroke="#aff7f6" opacity=".6"')+
      rect(-d/2,0,d,len,'#f3ffff')+
      path(`M-10 0h20M-10 ${len}h20`,ice,2)+
      seq(9,k=>path(`M-8 ${(k+1)*U}h4m8 0h4`,ice,1))+
      (screen?'':label(-16,18,(j?'S':'N')+'0'+(i+1),17,ice,'class="r small ink"'))));
  }).join('')).join('');
  const island=data.island;
  const ny=point('new-york',g(island.x*U,island.z*U,
    seq(screen?2:5,i=>`<ellipse rx="${island.length*U/2+5+i*i*1.5}" ry="${island.width*U/2+4+i*5}" fill="none" stroke="#a3f1df" stroke-width="${i===0?1.9:1}" opacity="${.64-i*.105}"/>`)+
    `<g transform="scale(${island.length/10} ${island.width/3})">${newYork()}</g>`+
    (screen?name(upright?-177:0,upright?0:78,t('纽约岛','New York'),27,'#ffe7b1'):
    label(0,92,t('纽约岛','NEW YORK'),26,'#ffe8b0','class="ink title"'))));
  const route=point('routes',data.routes.paths.map(({via})=>{
    const d='M'+via.map(key=>{ const [x,y]=targets[key]; return [x,key==='alpha'?53:y].join(' '); }).join('L');
    return path(d,'#41352c',6,'opacity=".8"')+path(d,'#ffab69',3.7,'stroke-dasharray="9 7"');
  }).join('')+g(...targets['north-shore'],circle(5,'#ffb777','#342a1f',2)));
  const landing=point('landing',g(...targets.landing,circle(7,'#ffb777','#372d29',2)+
    (screen?name(upright?68:54,-21,t('窄梯','Steps'),20,'#ffc68f'):
    path('M7 0l21 -23h24','#ffbd84',1.7)+label(59,-17,t('窄梯','Shore steps'),21,'#ffc68f','class="l ink"'))));
  // The symbol is not a city footprint. Open diamonds are unconstrained.
  const cities=data.cities.map(c=>{
    const inferred=c.status==='inferred',l=c.id==='rome'||c.id==='moscow';
    const contents=point(c.id,g(c.x*U,c.z*U,
      (screen?circle(34,'transparent'):'')+
      (inferred?city(c.id):
      '<path d="M0 -14L14 0L0 14L-14 0Z" stroke="#f0d69b" stroke-width="2.7" fill="#283c44"/>')+
      (!inferred?circle(4,gold):'')+
      (screen?name(upright?65:(l?-1:1)*37,0,t(...c.name),inferred?25:21,inferred?'#fff0cb':'#e4dfcf',upright?'':'class="'+(l?'r':'l')+'"'):
      label((l?-1:1)*(inferred?34:24),9,t(...c.name),27,'#fff0cb','class="ink '+(l?'r':'l')+'"'))));
    return screen&&!inferred?'<g class="technical subtle">'+contents+'</g>':contents;
  }).join('');
  if(screen) {
    const region=(x,y,text)=>g(x,y,name(0,0,text,34,'#f3ecda'),'class="region"');
    const areas=region(W*.665,upright?N/2:N*.32,t('北部平原','North Plain'))+
      point('sea',region(W*(upright ? .79 : .235),(N+S)/2,t('柱面海',upright?'Sea':'Cylindrical Sea')))+
      region(W*.332,(S+H)/2,t('南部平原','South Plain'));
    return defs+backdrop+stairSymbols+lights+areas+
      '<g class="technical">'+route+landing+'</g>'+ny+cities;
  }
  return defs+backdrop+layer('grid',grid)+rims+layer('lights',lights)+labels+
    layer('route',route+landing)+ny+layer('cities',cities)+frame;
}
