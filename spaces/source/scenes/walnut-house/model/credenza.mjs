// Twin reeded doors flank the bank of drawers. All dimensions in plan units.
// Positive local v is the dining side, negative v faces the corridor.
export function credenza(api) {
  const {THREE:T,P,box,rod,mesh,mat,group,cyl}=api;
  group('Dining');
  const pt=(u,v,h)=>[548+u,321+v,h];
  const b=(n,u,v,h,w,d,t,k='wood',r=.1)=>box('Credenza '+n,...pt(u,v,h),w,d,t,k,r);
  const bar=(n,p,q,r,k)=>rod('Credenza '+n,pt(...p),pt(...q),r,k);
  const obj=(n,g,k,u,v,h)=>mesh('Credenza '+n,g,k,...pt(u,v,h));
  const metal=mat('brass').clone();
  metal.name='Brushed bronze';
  metal.roughness=.34;
  metal.metalness=.82;
  metal.color.set('#c49c5c');
  const reeded=new T.MeshStandardMaterial({
    color:'#e8f3ef',metalness:.06,roughness:.19,transparent:true,opacity:.30,
    depthWrite:false,side:T.DoubleSide
  });
  reeded.name='reeded';
  const strip=new T.MeshStandardMaterial({color:'#ffe0a5',emissive:'#ffd89e',emissiveIntensity:1.4});
  strip.name='Buffet concealed glow';
  const urns=new Map();
  function thrown(n,u,v,h,profile,material,scale=1) {
    const k=n+scale;
    if(!urns.has(k)){
      const g=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r*scale/P,y*scale/P)),28);
      urns.set(k,g);
    }
    obj(n,urns.get(k),material,u,v,h);
  }

  // Feet lean outwards in both axes. Each raised brass ferrule is set on a
  // small vertical glide, allowing the foot to meet the floor without gaps.
  function taper(n,p,q,r1,r2,k){
    const v=new T.Vector3(q[0]-p[0],q[2]-p[2],q[1]-p[1]);
    const g=new T.CylinderGeometry(r2/P,r1/P,v.length()/P,20);
    g.clearGroups();
    const o=obj(n,g,k,...p.map((item,i)=>(item+q[i])/2));
    o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
  }
  for(const s of [-1,1])for(const t of [-1,1]){
    const pos=h=>[s*(52.1-.294*h),t*(12.68-.207*h),h];
    cyl('Credenza recessed foot',...pt(...pos(.42)),.77,.84,'ink');
    taper('shoe',pos(.58),pos(2.31),.91,1.1,metal);
    taper('splayed leg',pos(2.26),pos(10.36),1.08,1.77,'wood');
  }
  for(const s of [-1,1]){
    b('apron',0,s*10.24,8.57,98.83,1.52,2.23,'woodDark',.26);
    b('end stretcher',49.38*s,0,8.57,1.63,21.29,2.23,'wood',.27);
  }
  b('base',0,-.36,10.47,114.5,30.08,1.92,'wood',.39);
  b('top shadow',0,-.39,44.09,114.54,30,.55,'woodDark',.15);
  b('top',0,0,45.28,116,32,1.94,'wood',.63);
  for(const s of [-1,1]){
    b('end panel',56.44*s,-.35,27.65,1.62,30.02,32.56,'wood',.23);
    b('partition',15.39*s,-.36,27.65,1.18,29.84,32.55,'wood',.14);
  }
  b('backboard',0,-13.9,27.63,111.55,1.06,32.67,'wood',.08);
  // Finished hallway side: four flush walnut leaves within a dark reveal.
  b('rear shadow',0,-14.64,27.65,111.34,.48,32.59,'woodDark',.1);
  for(let j=0;j<4;j++){
    b('back leaf '+j,(j-1.5)*27.75,-15.02,27.58,27.51,.68,32.06,'wood',.16);
  }
  for(const h of [11.82,43.4])b('rear chamfer',0,-15.43,h,110.81,.29,.46,'woodDark',.12);
  // Fine convex flutes run the full height of the pane. The four perimeter
  // edges tuck into the rebates, and the inside face is flat.
  function pane(width,height){
    const N=42*8, pos=[],uv=[],indices=[];
    for(let row=0;row<2;row++){
      for(let i=0;i<=N;i++){
        const u=width*(i/N-.5),h=height*(row-.5);
        const bump=.082*Math.cos(2*Math.PI*i/8);
        pos.push(u/P,h/P,bump/P);
        uv.push(i/N,row);
        if(i && row){
          const d=N+1+i;
          indices.push(i-1,i,d,i-1,d,d-1);
        }
      }
    }
    const base=pos.length/3;
    for(const t of [-1,1])for(const s of [-1,1]){
      pos.push(s*width/(2*P),t*height/(2*P),-.24/P);
      uv.push((s+1)/2,(t+1)/2);
    }
    indices.push(base,base+2,base+3,base,base+3,base+1);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(indices);g.computeVertexNormals();
    return g;
  }
  const glazing=pane(35.26,28.83);
  for(const s of [-1,1]){
    const u=35.8*s;
    b('interior shelf',u,-.82,27.2,39.69,25.08,1.02,'woodLight',.17);
    b('shelf nosing',u,11.86,27.2,39.68,.67,1.07,'wood',.15);
    for(const h of [26.56,43.7]){
      b('concealed reflector',u,9.31,h,36.26,1.12,.31,'brass',.075);
      b('cabinet lighting',u,9.31,h-.19,35.94,.92,.09,strip,.035);
    }
    for(const sign of [-1,1]){
      b('stile',u+18.43*sign,13.72,27.58,2.19,1.74,31.93,'wood',.22);
      b('glazing stop',u+17.32*sign,14.11,27.58,.32,.43,28.74,'woodDark',.11);
    }
    for(const h of [12.55,42.61]){
      b('rail',u,13.72,h,34.72,1.74,1.88,'wood',.21);
      b('reeded bead',u,14.11,h<20?13.52:41.64,34.72,.44,.35,'woodDark',.09);
    }
    obj('reeded pane',glazing,reeded,u,13.97,27.58);
    for(const h of [25.23,31.3])
      bar('handle stand',[17.38*s,14.43,h],[17.38*s,15.48,h],.26,metal);
    bar('handle',[17.38*s,15.46,24.48],[17.38*s,15.46,32.05],.31,metal);
    for(const h of [16.63,38.42])
      bar('hinge',[55.36*s,14.58,h-1.25],[55.36*s,14.58,h+1.25],.21,metal);
  }
  b('drawer reveal',0,13.12,27.56,29.78,1.19,32.56,'recess',.17);
  for(const [h,t] of [[17.26,11.32],[28.49,10.51],[38.85,9.51]]){
    b('rounded drawer',0,14.03,h,29.16,1.25,t,'wood',.29);
    for(const u of [-3.06,3.06])bar('drawer post',[u,14.51,h+.83],[u,15.5,h+.83],.23,metal);
    bar('drawer handle',[-4.18,15.45,h+.83],[4.18,15.45,h+.83],.32,metal);
  }
  // Layered porcelain, stoneware and wood lids behind the textured doors.
  const dish=[[0,.1],[2.92,.1],[3.06,0],[3.53,0],[3.62,.24],[4.22,.41],
    [5.91,.94],[6.39,1.19],[6.48,1.36],[6.26,1.46],[4.11,.79],[3.21,.6],[0,.6]];
  const bowl=[[0,.16],[1.94,.14],[2.03,0],[2.29,0],[2.43,.44],[3.35,1.12],
    [4,2.04],[4.46,3.14],[4.62,4.24],[4.5,4.38],[4.31,4.28],[4.08,3.13],
    [3.67,2.16],[3.06,1.36],[2.04,.73],[0,.58]];
  const cup=[[0,.1],[1.32,.11],[1.48,0],[1.74,0],[2.09,.76],[2.34,2.14],
    [2.58,4.57],[2.55,4.68],[2.41,4.68],[2.18,2.32],[1.92,1.23],[1.47,.58],[0,.46]];
  const vase=[[0,.21],[2.02,.17],[2.18,0],[2.87,0],[3.11,.52],[4.62,2.54],
    [5.04,4.67],[4.95,6.18],[4.3,7.63],[2.27,9.82],[1.99,10.64],[1.96,12.26],
    [2.17,12.54],[2.15,12.72],[1.76,12.73],[1.67,12.4],[1.71,9.77],[0,8.52]];
  const canister=[[0,0],[3.32,0],[3.61,.29],[3.61,7.67],[3.47,8.1],[2.92,8.34],[2.93,8.96],[0,8.96]];
  const lid=[[0,0],[3.01,0],[3.24,.23],[3.18,.56],[2.51,.67],[.78,.68],[.76,1.18],[.92,1.41],[.75,1.65],[0,1.65]];
  for(let j=0;j<6;j++)thrown('Serving plates',-43.26,3,11.43+.68*j,dish,'ceramic',1.19);
  for(let j=0;j<4;j++)thrown('Nest of bowls',-26.15,4.5,11.43+1.27*j,bowl,j%2?'sage':'cream',1.13);
  thrown('Celadon vessel',-46.92,3.5,27.71,vase,'sage');
  thrown('Small cut vessel',-36.43,4.7,27.71,vase,'cream',.72);
  thrown('Tea jar',-23.81,3.87,27.71,canister,'pine',1.16);
  thrown('Fitted jar lid',-23.81,3.87,27.71+8.96*1.16,lid,'wood',1.16);
  for(const [u,v,r,k] of [[23.62,4,1.08,'cream'],[34,1.36,.96,'sage'],[44,4,1.18,'ceramic']]){
    thrown('Stoneware jar',u,v,11.43,canister,k,r);
    thrown('Spun lid',u,v,11.43+8.96*r,lid,'wood',r);
  }
  for(let j=0;j<4;j++){
    const u=21.7+9.06*j;
    for(let i=0;i<2;i++)thrown('Teacup saucer',u,5.39,27.71+i*.46,dish,'ceramic',.63);
    thrown('Breakfast cup',u,5.39,28.51,cup,j%2?'cream':'pine',1.13);
    const loop=new T.TorusGeometry(1.27/P,.204/P,7,22);
    loop.scale(.91,1.14,1);
    obj('Cup handle',loop,j%2?'cream':'pine',u+3.04,5.39,31.38);
  }
  for(let j=0;j<4;j++){
    const u=22.35+j*8.97;
    thrown('Storage jar',u,-6.18,27.71,canister,j%2?'sage':'ceramic',1.03);
    thrown('Lid',u,-6.18,27.71+8.96*1.03,lid,'wood',1.03);
  }
}
