// Local engravings in chart units. A single mould is repeated three times.
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const metal='#a18a65', light='#f5d498', black='#101c21', steel='#526060';
const at=(x,y,s)=>`<g transform="translate(${x} ${y})">${s}</g>`;
const spin=(n,s)=>times(n,i=>`<g transform="rotate(${i*360/n})">${s}</g>`);
const path=(d,fill,stroke='none',sw=.25)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const rim=(r,fill,stroke='none',w=.25,dash='')=>
  `<circle r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${dash?'stroke-dasharray="'+dash+'"':''}/>`;
const ref=id=>`<use href="#ry-${id}"/>`;
function gradient(name,colours) {
  return `<linearGradient id="ry-${name}" x2=".55" y2="1">${colours.map((c,i)=>
    `<stop offset="${i/(colours.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
}
function hull() {
  // The jetty and cliff steps are separate from the three circular factories.
  const pier=path('M-5 -35v-3h3v-7h4v7h6v2H5v1',black,light,.65)
    +path('M-2 -36v-9M2 -36v-9M-5 -37H8','none','#fff0be',.85)
    +times(6,i=>path(`M-1.8 ${-44+i*1.15}h3.6`,'none',metal,.55));
  const lip='M-119 0C-119 -19 -72 -35 0 -35S119 -19 119 0S72 35 0 35S-119 19 -119 0Z';
  const ribs=times(19,i=>path('M'+(i*12-108)+' -33v66','none','#c9b38a',.32));
  const tip=path('M-114 0l8 -7h10v14h-10z',black,metal,.6)
    +path('M-113 0l10 -4h6v8h-6z','url(#ry-cap)')
    +times(5,i=>path(`M${-105+i*1.6} -3.2v6.4`,'none',black,.48));
  const joints=spin(2,at(-31,0,
    path('M-3 -29h6l-1.7 14v30L3 29h-6l2 -14v-30z',black,metal)
    +path('M-1 -28h2v56h-2z',steel,light,.4)
    +times(8,i=>path(`M-1.2 ${i*7-25}h2.4`,'none',black,1))));
  return pier+path(lip,'url(#ry-deck)','#fff0bd',1.85)
    +path(lip,'none',black,1)
    +`<clipPath id="ry-wall"><path d="${lip}" transform="scale(.97 .88)"/></clipPath>
      <g clip-path="url(#ry-wall)">${ribs}${joints}${spin(2,tip)}
      ${path('M-96 -1H96M-96 1H96','none',light,.6)}</g>
      <path d="${lip}" transform="scale(.97 .88)" fill="none" stroke="${light}" stroke-width=".7"/>
      <path d="${lip}" transform="scale(.99 .947)" fill="none" stroke="${light}" stroke-dasharray="2 .55" stroke-width="1.4"/>`;
}
function foundry() {
  // Radial service cuts split each ring into three 120-degree districts.
  const drum=at(1,2.4,rim(25.8,'#061316cc'))+rim(26,'url(#ry-cap)',black,1)
    +rim(25,'none',light,.42)+rim(23.9,black,'#523f2d',1.25,'1.3 .37')
    +rim(22.45,'url(#ry-alloy)',light,.7)
    +rim(20.5,'none',black,.36)+rim(19.55,black,'#4e4e43',1.1)
    +rim(18.35,'none','#a3967b',.55,'1 .44')
    +rim(16.7,'url(#ry-cap)',light,1.26,'3.5 .87')
    +rim(14.4,black,'#5a523d',.42)
    +rim(13.35,'none','#ecc280',.55)+rim(12,'url(#ry-alloy)',metal,.45);
  const slots=spin(3,path('M-2 -26h4l-.9 9v13h-2.2v-13Z',black,'#493721',.7)
    +path('M-2 -25l1 9 M2 -25l-1 9','none',light,.38)
    +path('M0 -26V-8','none',steel,.8)
    +path('M0 -25v2M0 -19v2M0 -12v2','none','#fff4c2',.7)
    +`<g transform="rotate(60)">${path('M-2.6 -22h5.2l-1.1 5.2h-3z',black)}
      ${path('M-1.6 -22h3.2l-.8 4h-1.6z',light)}
      ${path('M0 -20v9','none',black,.63)}</g>`);
  const towers=spin(3,at(10,-5.77,at(1.5,2.1,rim(2.8,black))+rim(2.7,'url(#ry-cap)',black,.68)
    +rim(1.55,'#514e42',light,.4)+rim(.84,'#ffe7ae')));
  const core=at(1,1,rim(7.6,black))+rim(7.7,'url(#ry-cap)',black,.8)+rim(6.4,black,light,.42)
    +rim(5.45,'none',metal,.85,'1.5 .4')+rim(4.5,'#f8ce85','#2d363a',.6)
    +rim(3.4,'url(#ry-hub)',light,.45)+rim(1.08,'#fff6ca');
  return drum+slots+towers+core;
}
export function newYork() {
  return `<defs>
    ${gradient('deck',['#322d23','#806747','#374649','#142833'])}
    ${gradient('cap',['#fff5ce','#ffe2a4','#d8ac6b','#9c815e','#585045'])}
    ${gradient('alloy',['#ccc2a8','#67716d','#d6ccae','#475157'])}
    ${gradient('hub',['#82502a','#fbb662','#fff6d0'])}
    <g id="ry-ring">${foundry()}</g></defs>
    ${hull()}
    ${path('M-2 -35v10h4v-10',black,light,.46)}
    ${path('M-.8 -35v10M.8 -35v10','none',metal,.6)}
    <g clip-path="url(#ry-wall)">${times(3,i=>at((i-1)*60,0,ref('ring')))}</g>`;
}

// Footprints are symbols only. Both towns use a 40-unit bounding box.
export function city(id) {
  if (id==='paris') {
    const roof=path('M0 0h5.1v5.1H0Z','#ad9267')
      +path('M0 0h5.1l-1 1H1v3.2l-1 .9Z','#ffedb8')
      +path('M1 4.1h3.1L5.1 5.1H0Z','#534637')
      +path('M1 1h3.1v3.1H1Z','#ead1a2');
    return path('M-19 -19h38v38h-38Z',black,light,1.25)
      +times(25,i=>at(-16.95+(i%5)*7.2,-16.95+Math.floor(i/5)*7.2,roof));
  }
  if (id==='london') {
    const tank=rim(4.5,'#b39566',black,.65)+rim(3.9,steel,light,.8)+rim(2.25,'#edd7a0')
      +path('M-3.9 0a3.9 3.9 0 0 1 6 -3.2','none','#fff3cb',1.15);
    return rim(19.2,black,light,1.3)+rim(17,'none',metal,.55,'3 1')+rim(12,'none','#c3ac88',1.8)
      +spin(6,path('M-1 -12v12M1 -12v12','none',light,.75)+at(0,-12,tank))
      +rim(6.7,'#cdb07c','#4c412c',1)+tank;
  }
  return '';
}
