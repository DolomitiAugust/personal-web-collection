import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export function sinkDetail({THREE:T, P, mat}, sink) {
  // Local coordinates follow the angled quartz top. Its surface is at 43.77.
  const {PI, sin, cos} = Math;
  const vec = (u,v,h) => new T.Vector3(u/P,h/P,v/P);
  const lathe = (profile,n=36) => new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r/P,h/P)),n);
  const tube = (points,r,n=20,closed=false) => new T.TubeGeometry(
    new T.CatmullRomCurve3(points.map(p=>vec(...p)),closed),n,r/P,7,closed);
  const ring = (r,gauge) => new T.TorusGeometry(r/P,gauge/P,6,40).rotateX(PI/2);
  const batch = (name,parts,finish) => sink.m(name,mergeGeometries(parts,false),finish,0,0,0);
  const finish = (key,name,color) => Object.assign(mat(key).clone(),{name,color:new T.Color(color)});

  // Removable tray with a raised lip, folded wire stand and sprung plate stays.
  sink.b('DishRackDripTray',-31,.15,44,20.4,16.9,.46,'aluminium',.21);
  const wire=[], channels=[];
  for(const h of [44.29,45.1,48.72]){
    const a=-40.87,b=-21.13,f=8.28,k=-7.98;
    const frame=tube([[a+.8,k,h],[a+2,k,h],[b-2,k,h],[b-.8,k,h],[b,k+.8,h],[b,k+2,h],
      [b,f-2,h],[b,f-.8,h],[b-.8,f,h],[b-2,f,h],[a+2,f,h],[a+.8,f,h],
      [a,f-.8,h],[a,f-2,h],[a,k+2,h],[a,k+.8,h]],h<45?.21:.14,96,true);
    (h<45?channels:wire).push(frame);
  }
  for(let i=0;i<10;i++){
    const u=-39.6+1.9*i;
    channels.push(tube([[u,-7,44.2],[u,7.35,44.2]],.12,1));
  }
  batch('Drainer fluted base',channels,'aluminium');
  for(const u of [-40.65,-29.6,-21.35]) {
    wire.push(tube([[u,-7.75,48.76],[u,-7.75,45.7],[u,-7.2,44.95],
      [u,-6,44.95],[u,6.3,44.95],[u,7.5,44.95],[u,8.05,45.7],[u,8.05,48.76]],.15,40));
    for(const v of [-7.04,7.34])sink.c('Rubber stand foot',u,v,44.57,.24,.69,'oxide');
  }
  for(let i=0;i<10;i++) {
    const v=.15+(i-4.5)*1.56;
    wire.push(tube([[-40.84,v,45.12],[-21.16,v,45.12]],.105,1));
  }
  for(let j=0;j<4;j++){
    const u=-38.88+j*3.35;
    for(const side of [-1,1]){
      const v=.15+side*2.34;
      wire.push(tube([[u,v,45.1],[u-.5,v,48.8],[u-.64,v+side*.9,49.46],
        [u-.57,v+side*1.56,48.88],[u,v+side*1.56,45.1]],.112,16));
    }
  }

  // The three sizes show both a ring foot and a shallow well under the glaze.
  [5.6,5.12,4.57].forEach((r,i)=>{
    const u=-38.16+i*3.35, h=45.23+r-.21, tilt=-1.42+.018*i;
    const shape=lathe([[0,.18],[r*.46,.18],[r*.47,.03],[r*.51,.03],[r*.53,.18],
      [r*.66,.25],[r*.78,.44],[r*.9,.8],[r*.98,.95],[r,1.03],[r*.99,1.12],
      [r*.965,1.14],[r*.88,.99],[r*.76,.65],[r*.65,.47],[r*.51,.39],[0,.39]],48);
    sink.m('Draining porcelain plate',shape.rotateZ(tilt),i===1?'celadon':'ceramic',u,.15,h);
    const edge=ring(r*.968,.045).translate(0,1.125/P,0).rotateZ(tilt);
    sink.m('Hand dipped rim',edge,i===1?'cream':'pine',u,.15,h);
  });
  const mug=lathe([[0,.24],[1.35,.24],[1.42,.03],[1.56,.03],[1.6,.22],[1.95,.42],
    [2.1,1.1],[2.12,4.12],[2.08,4.22],[1.93,4.22],[1.88,1.12],[1.7,.78],[1.48,.62],[0,.62]]);
  mug.rotateX(PI);
  sink.m('Draining stoneware mug',mug,'enamel',-25.35,2.16,49.45);
  sink.m('Loop mug handle',tube([[0,1.93,0],[0,3.27,.32],[0,3.69,1.32],
    [0,3.17,2.41],[0,2.04,2.53]],.24),'enamel',-25.35,2.16,46.04);
  sink.m('Stoneware foot',ring(1.5,.068),'book',-25.35,2.16,49.4);
  const cupU=-25.1,cupV=-3.78;
  for(const h of [45.3,45.94,48.71,50.05]) wire.push(ring(1.86,.102).translate(...vec(cupU,cupV,h).toArray()));
  for(let i=0;i<14;i++){
    const u=cupU+1.86*cos(i*PI/7),v=cupV+1.86*sin(i*PI/7);
    wire.push(tube([[u,v,45.29],[u,v,50.07]],.075,1));
  }
  for(let i=-2;i<=2;i++) {
    const v=cupV+i*.51, d=Math.sqrt(1.86**2-(i*.51)**2);
    wire.push(tube([[cupU-d,v,45.34],[cupU+d,v,45.34]],.08,1));
  }
  batch('Stainless dish drainer and cutlery cage',wire,'steel');
  for(let i=0;i<4;i++){
    const u=cupU+(i%2-.5)*1.52,v=cupV+(i<2?-.57:.57);
    const tip=[u+(i%2?.99:-1.16),v+(i<2?-1.18:1.03),56.34+i*.16];
    sink.r('Lacquered chopstick',u,v,45.38,...tip,.15,i<2?'wood':'woodLight');
    sink.r('Brass end inlay',...tip,tip[0],tip[1],tip[2]+.13,.155,'brass');
  }

  // Keep the front edge free for prep. A dish brush rests bristle-down by the pump.
  sink.b('Porcelain sink caddy',30.85,-7.32,44.1,17.5,6.38,.66,'ceramic',.3);
  const ridges=[];
  for(let j=0;j<9;j++) {
    const u=28.35+j*1.18;
    ridges.push(tube([[u,-9.8,44.41],[u,-4.84,44.41]],.087,1));
  }
  batch('Porcelain draining ribs',ridges,'enamel');
  const amber=finish('ceramic','Amber pump bottle','#775031');
  amber.roughness=.23;
  const u=25.33,v=-7.45;
  sink.m('Amber washing up liquid',lathe([[0,0],[1.93,0],[2.11,.15],[2.19,.36],[2.19,6.28],
    [2.12,6.73],[1.94,7.04],[1.62,7.27],[.93,7.53],[.8,7.68],[.8,8],[0,8]]),amber,u,v,44.43);
  sink.m('Uncoated soap label',lathe([[2.21,0],[2.21,3.46]]),'cream',u,v,46.18);
  sink.m('Label olive seal',ring(.56,.061).rotateX(PI/2),'olive',u,v+2.19,48.36);
  for(let i=0;i<2;i++)sink.b('Letterpress rule',u,v+2.21,47.39-i*.26,1.31-.35*i,.048,.094,'olive');
  sink.c('Pump collar',u,v,52.69,.88,.85,'oxide');
  sink.c('Satin pump trim',u,v,52.43,.89,.11,'brass');
  sink.c('Pump piston',u,v,53.58,.31,1.05,'steel');
  sink.b('Soap pump head',u-.25,v,54.15,2.06,.91,.47,'oxide',.2);
  sink.m('Soap pump spout',tube([[u-.7,v,54.18],[u-2.44,v+.38,54.05],[u-2.74,v+.43,53.67]],.18,10),'oxide',0,0,0);

  const bristles=[];
  for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
    if((i/3.2)**2+(j/2.7)**2>1)continue;
    const x=30.9+i*.51,z=-7.63+j*.52;
    const g=new T.CylinderGeometry(.195/P,.264/P,1.42/P,7);
    bristles.push(g.translate(...vec(x,z,45.18).toArray()));
  }
  batch('Tampico fibres',bristles,'book');
  sink.b('Beech dish brush',30.9,-7.63,46.28,4.28,3.31,1.15,'woodLight',.54);
  sink.m('Beech brush handle',tube([[32,-7.61,46.31],[33.95,-7.31,46.22],
    [36.73,-6.39,45.32],[38.03,-6.04,44.96]],.47,16),'woodLight',0,0,0);
  sink.e('Rounded brush end',38.06,-6.03,44.96,.98,.98,.98,'woodLight');
  sink.m('Jute hanging loop',tube([[37.61,-5.91,45.28],[38.69,-5.42,44.76],
    [39.03,-6.16,44.62],[38.05,-6.33,45.16]],.072,14),'taupe',0,0,0);

  // One continuous sheet wraps round the rail. The longer face hangs loosely
  // in front. Dye the fibres with vertex colours so stripes follow every fold.
  const centre=33.63, rail=15.74, height=33.24;
  sink.r('Aged brass towel rail',27.2,rail,height,39.97,rail,height,.32,'brass');
  for(const x of [27.32,39.85]){
    sink.r('Towel bracket',x,13.93,height,x,rail,height,.26,'brass');
    sink.r('Bracket rosette',x,14.01,height,x,14.19,height,.57,'brass');
    sink.e('Rail finial',x,rail,height,.76,.76,.76,'brass');
  }
  const cols=64,rows=[],pos=[],uv=[],colors=[],idx=[],hems=[[],[]];
  for(let j=12;j>=1;j--)rows.push([-1,j/12]);
  for(let j=0;j<=10;j++)rows.push([0,PI*j/10]);
  for(let j=1;j<=17;j++)rows.push([1,j/17]);
  const dyes=['#faf5e9','#456459','#9ca38c'].map(c=>new T.Color(c));
  rows.forEach(([side,t],j)=>{
    for(let i=0;i<=cols;i++){
      const s=i/cols-.5, d=side?t:0;
      const curl=sin(19*s+.71*d)+.46*sin(38*s-1.54*d)+.24*cos(57*s+.55);
      const radius=.47+.061*curl;
      const drop=(side>0?15.74:11.91)+.68*sin(5*s)+.33*curl;
      const x=centre+s*(9.78+.75*d)+d*(.26*sin(6*s+1)+.17*side);
      const z=side?rail+side*(radius+.15*d)+.39*d*curl+.13*sin(5*d)*d:rail-radius*cos(t);
      const y=height+(side?-d*drop:radius*sin(t));
      pos.push(x/P,y/P,z/P);
      uv.push((s+.5)*.36,(12+(side?side*d*drop:(t-PI/2)*.47))/29);
      const edge=Math.min(i,cols-i);
      const dye=[5,6,12].includes(edge)?1:[2,8,9,15].includes(edge)?2:0;
      colors.push(...dyes[dye].toArray());
      if(j===0||j===rows.length-1)hems[j===0?0:1].push([x,z,y]);
      if(i&&j){
        const k=j*(cols+1)+i;
        idx.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1);
      }
    }
  });
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const cotton=finish('linen','linen','#fffef9');
  cotton.vertexColors=true;
  cotton.side=T.DoubleSide;
  sink.m('KitchenTeaTowel',g,cotton,0,0,0);
  batch('Tea towel rolled hems',hems.map(row=>tube(row,.078,64)),'linen');
}
