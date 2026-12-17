// All dimensions are expressed in the same plan units as living.mjs.
// Local +v points out of the east library, along world +x.
export function records(api){
  const {THREE:T,P,group,box,cyl,rod,mesh,mat}=api;
  group('EastLounge');
  const angle=-Math.PI/2;
  const point=(u,v,h)=>[630+v,505-u,31+h];
  const slab=(name,u,v,h,w,d,t,m,r=0,yaw=0)=>box(name,...point(u,v,h),w,d,t,m,r,angle+yaw);
  const drum=(name,u,v,h,r,t,m,top=r)=>cyl(name,...point(u,v,h),r,t,m,top);
  const line=(name,p,q,r,m)=>rod(name,point(...p),point(...q),r,m);
  function ring(name,u,v,h,r,wire,finish,vertical=false){
    const shape=new T.TorusGeometry(r/P,wire/P,6,64);
    if(!vertical)shape.rotateX(-Math.PI/2);
    return mesh(name,shape,finish,...point(u,v,h),angle);
  }
  // A suspended, matte graphite deck with an isolated direct-drive platter.
  for(const u of [-9,9])for(const v of [3.1,14.85]){
    drum('Elastomer isolator',u,v,.32,.86,.64,'black');
    drum('Turned foot collar',u,v,.58,.88,.18,'aluminium');
  }
  slab('Turntable recessed base',0,9,1.13,21.25,15.45,1.08,'black',.36);
  slab('Graphite plinth',0,9,2.27,22.4,16.4,1.82,'oxide',.36);
  slab('Oak front lip',0,17.12,2.1,21.89,.33,.94,'wood',.13);
  slab('Brass maker plate',-8.34,17.31,2.1,2.56,.06,.46,'brass',.02);
  const x=-2.41,z=8.92;
  const vinyl=mat('black').clone();
  vinyl.name='Pressed vinyl';vinyl.roughness=.23;vinyl.color.set('#121414');
  drum('Bearing well',x,z,3.29,7.58,.32,'black');
  drum('Machined aluminium platter',x,z,3.74,7.39,.62,'steel');
  for(const h of [3.57,3.85])ring('Turned edge',x,z,h,7.39,.041,'ink');
  drum('Slipmat',x,z,4.11,7.23,.18,'ink');
  drum('Twelve inch LP',x,z,4.26,7.39,.13,vinyl);
  for(const r of [2.72,2.81,3.25,4.47,4.56,5.57,6.27,6.34,6.99,7.17])
    ring('Track separation',x,z,4.325,r,.015,'ink');
  drum('Printed LP label',x,z,4.34,2.35,.043,'ochre');
  ring('Label edge',x,z,4.37,2.1,.05,'cream');
  drum('Label motif',x,z-.97,4.37,.52,.04,'ink');
  for(let i=0;i<3;i++)slab('Track list',x,z+.85+i*.22,4.38,1.72-i*.26,.077,.026,'cream');
  drum('Centre spindle',x,z,4.55,.18,.49,'chrome',.16);
  drum('Pivot base',8.32,4.35,3.44,1.57,.54,'black');
  drum('Tonearm pivot',8.32,4.35,4.56,.98,1.84,'brass');
  drum('Gimbal cover',8.32,4.35,5.65,.86,.73,'oxide');
  line('Counterbalance shaft',[8.32,4.35,5.61],[9.58,1.62,5.61],.18,'brass');
  line('Balance weight',[8.94,3,5.61],[9.49,1.84,5.61],.78,'ink');
  line('Tonearm tube',[8.32,4.35,5.61],[4.62,12.37,5.1],.15,'brass');
  line('Headshell coupler',[4.62,12.37,5.1],[3.47,13.2,5.02],.175,'brass');
  slab('Moving coil cartridge',3.34,13.29,4.99,1.6,.68,.57,'black',.11,-.62);
  line('Stylus',[3.31,13.29,4.74],[3.17,13.43,4.32],.043,'chrome');
  line('Finger lift',[3.47,13.43,5.18],[4.03,14.24,5.36],.067,'brass');
  for(const u of [7.7,9.67]){
    drum('Control recess',u,15,3.22,.79,.11,'black');
    drum('Speed dial',u,15,3.48,.66,.45,'aluminium');
    slab('Index tick',u,14.65,3.72,.073,.47,.052,'cream');
  }
  drum('Cue light',6.25,15,3.24,.13,.12,'readout');

  // Matched near-field speakers with turned surrounds and recessed paper cones.
  for(const u of [-52,52]){
    slab('Isolation foot',u,9.24,-30.39,15.66,16.6,1.22,'ink',.4);
    slab('Component riser',u,9.24,-14.92,4.24,6.64,29.83,'oxide',.61);
    slab('Inlaid vertical line',u,12.57,-14.68,.29,.17,28.36,'brass',.08);
    slab('Speaker platform',u,9.24,-.28,9.42,12.58,.56,'ink',.19);
    for(const dx of [-3,3])for(const v of [4.55,13.97])
      drum('Monitor felt pad',u+dx,v,.12,.57,.24,'black');
    slab('Smoked oak monitor carcass',u,9.24,7.52,8.86,11.93,14.68,'wood',.41);
    slab('Monitor baffle',u,15.21,7.52,8.27,.5,14.07,'ink',.22);
    for(const [h,r] of [[5.39,3.37],[11.73,1.95]]){
      line('Recessed driver',[u,15.41,h],[u,15.58,h],r,'black');
      ring('Anodized driver bezel',u,15.61,h,r*.98,.075,'aluminium',true);
      ring('Suspension roll',u,15.71,h,r*.81,r*.089,'black',true);
      const cone=new T.CylinderGeometry(r*.73/P,r*.23/P,.265/P,44,1,true);
      cone.rotateX(Math.PI/2);
      const paper=mat('oxide').clone();paper.name='Driver paper';paper.side=T.DoubleSide;paper.metalness=0;
      mesh('Conical diaphragm',cone,paper,...point(u,15.72,h),angle);
      api.ball('Dust cap',...point(u,15.68,h),r*.54,r*.27,r*.54,r<2?'brass':'black',angle);
      for(const k of [1,3,5,7]){
        const du=r*.917*Math.cos(k*Math.PI/4),dh=r*.917*Math.sin(k*Math.PI/4);
        line('Flush fastener',[u+du,15.56,h+dh],[u+du,15.655,h+dh],.085,'steel');
      }
    }
    slab('Speaker badge',u,15.51,1.3,1.64,.09,.35,'brass',.03);
  }

  // A low stack of twelve-inch albums and a display rack with a standing sleeve.
  for(let j=0;j<7;j++){
    slab('LP sleeve',20.34+Math.sin(j)*.28,8.94,j*.292+.146,15.48,15.48,.292,
       ['cream','ink','gray','linen','fabric','black','soap'][j],.068,Math.sin(j*2)*.055);
  }
  drum('Album colour field',20.5,9,2.065,5.18,.045,'ink');
  drum('Album cutout',20.5,9,2.099,3.45,.045,'soap');
  drum('Album circle',20.5,9,2.133,1.38,.045,'woodDark');
  for(const dx of [-6,6]){
    slab('Record rack foot',-20.42+dx,9,.33,1.55,11.2,.66,'wood',.12);
    for(const v of [4.43,12.55])line('Record rack upright',[-20.42+dx,v,.48],[-20.42+dx,v,7.35],.13,'brass');
  }
  for(let j=0;j<15;j++)slab('Sleeved record',-20.42,4.91+j*.49,8.15,15.25,.464,15.06,
      ['ochre','cream','woodDark','linen','ink'][j%5],.055);
  slab('Standing jacket',-20.42,12.18,8.15,15.25,.32,15.06,'cream',.08);
  line('Sleeve graphic',[-20.42,12.33,9.46],[-20.42,12.37,9.46],4.98,'ink');
  line('Sleeve graphic',[-19.22,12.37,9.46],[-19.22,12.4,9.46],3.68,'ochre');
  for(let j=0;j<4;j++)slab('Sleeve rule',-20.42,12.365,2.1+j*.35,7.56,.04,.14,'ink');
}
