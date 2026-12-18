// Original motifs in three scales: upholstery sprigs, a woven Savonnerie
// border and the still life over the dining sideboard. No network assets.
export function pattern(kind){
 let n=319;
 const rnd=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
 const {PI,sin,cos}=Math,svg=[];
 const add=s=>svg.push(s);
 const oval=(x,y,w,h,a,c,o=1)=>add(`<ellipse rx="${w}" ry="${h}" transform="translate(${x} ${y})rotate(${a})" fill="${c}" opacity="${o}"/>`);
 function flower(x,y,r,c,fine=false){
  const count=fine?36:10;
  for(let i=0;i<count;i++){
   const a=i*2.3998,d=1-i/count,rad=r*d*.72;
   oval(x+cos(a)*rad,y+sin(a)*rad,r*(.22+d*.18),r*(.08+d*.15),a*57+90+rnd()*48,c[i%3],.86);
  }
  oval(x,y,.13*r,.12*r,35,'#e7b568');
 }
 function sprig(x,y,a,k){
  add(`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">`);
  add('<path d="M0 0Q-16 -19 0 -57M-4 -20Q18 -24 25 -36" stroke="#52614a" stroke-width="2" fill="none"/>');
  for(const [u,v,t] of [[-15,-16,46],[5,-33,-25],[-20,-38,20],[21,-22,8]])oval(u,v,14,4,t,'#697257');
  flower(1,-60,21,['#a15651','#d59678','#e5b483']);
  flower(26,-38,9,['#823d3d','#e8c98c','#a96559']);
  add('</g>');
 }
 const w=kind==='aubusson'?1024:kind==='floral'?512:720,h=kind==='floral'?512:832;
 add(`<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">`);
 if(kind==='oil'){
  add('<rect width="720" height="832" fill="#403c30"/><rect y="660" width="720" height="172" fill="#79422d"/>');
  for(let i=0;i<3500;i++)oval(720*rnd(),832*rnd(),rnd()*25,4,rnd()*120,rnd()<.45?'#232925':'#a98152',.09);
  oval(364,749,248,32,1,'#281d19',.69);
  for(let i=0;i<95;i++){
   const a=rnd()*PI*2,d=rnd()**.45;
   const x=354+256*d*cos(a),y=341+210*d*sin(a);
   add(`<path d="M360 540 Q${x} ${y+111} ${x} ${y}" stroke="#73754a" stroke-width="4" fill="none"/>`);
   oval(x,y,59,17,a*57,['#73714a','#404d33','#909261','#20291c'][i%4],.76);
  }
  add('<path fill="#996138" d="M266 473H452 Q421 535 469 584Q510 677 424 728L442 748H276L295 728Q210 677 244 584Q300 511 266 473"/>');
  for(let i=0;i<600;i++){
   const y=495+rnd()*236,x=sin((rnd()-.5)*PI);
   oval(355+x*(y<564?65:104-((y-637)**2)*.004),y,rnd()*8,15,x*-14,x<-.37?'#edba72':'#45261b',.28);
  }
  for(const [x,y,r,id] of [[156,354,66,1],[330,168,84,2],[462,235,82,0],[414,392,103,1],[307,302,80,0],[548,368,44,2],[241,435,66,2],[507,471,41,0],[154,264,34,2],[611,196,27,1],[526,120,26,0],[130,511,31,0]]){
   flower(x,y,r,[['#7e2e30','#d36855','#a43f32'],['#a0795c','#fff1c6','#d3bda0'],['#995248','#ecb18c','#db896f']][id],true);
  }
  for(let i=0;i<13500;i++)oval(720*rnd(),832*rnd(),rnd()*12,1.1,30+40*rnd(),rnd()<.5?'#fff5d0':'#170f0d',.095);
 }else if(kind==='floral'){
  add('<rect width="512" height="512" fill="#efe1c8"/>');
  for(let y=-1;y<5;y++)for(let x=-1;x<5;x++)sprig(x*128+45+(y%2?64:0),y*128+98,(x+y)%2?33:-23,1.14);
 }else{
  const cols=['#a98c68','#653939','#d2af7c','#844e44','#b08967','#646350','#d6ba8c','#bda481','#e5d1ab'];
  [0,6,13,19,76,80,92,97,102].forEach((m,i)=>add(`<rect x="${m}" y="${m}" width="${w-m*2}" height="${h-m*2}" fill="${cols[i]}"/>`));
  for(const s of [0,1]){
   for(let i=0;i<14;i++)sprig(62+i*69,s?h-26:26,s?-15:165,.59);
   for(let i=0;i<10;i++)sprig(s?w-26:26,110+i*68,s?-90:90,.59);
  }
  for(let i=0;i<20;i++){
   const a=i*PI/10;
   sprig(512+276*cos(a),416+203*sin(a),a*57.296+91,.88);
  }
  for(let i=0;i<12;i++)sprig(512+101*cos(i*PI/6),416+77*sin(i*PI/6),i*30+90,1.09);
  for(const x of [148,w-148])for(const y of [169,h-169])sprig(x,y,x<500?30:-30,.85);
  for(let j=0;j<h;j+=3)add(`<path d="M0 ${j}h1024" stroke="#694934" opacity=".15"/>`);
 }
 add('</svg>');return Buffer.from(svg.join(''));
}
