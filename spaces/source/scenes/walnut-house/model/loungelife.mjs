// A folded throw, reading glasses and TV remote, each in its own living room.
export function loungelife(api){
  const {THREE:T,mesh,box,cyl,mat,group,P}=api;
  const {sin,cos,PI,pow,abs,exp,min,max}=Math;
  group('WestLounge');
  // Local axis u runs across the west seat, v runs towards the coffee table.
  // Follow the front roll before the free-hanging section. The outside corners
  // pull at different angles, so each ripple travels diagonally across the cloth.
  const tau=PI*2, ox=292.5,oz=364;
  function drape(s,t){
    const q=s-.5,edge=pow(2*q,4),start=8.97+2.27*q+1.06*sin(7*s+.17);
    const bend=16.23+.51*q,rad=3.68;
    const run=bend-start,arc=PI*rad/2;
    const len=run+arc+11.71+3.94*q+.48*sin(9*s)+.81*edge;
    const d=t*len,hang=max(0,d-run-arc),phi=max(0,min(PI/2,(d-run)/rad));
    const traverse=min(1,d/run);
    const u=-24.55+q*(19.74+2.37*t)-3.68*t+.67*sin(5*t+s*3)+.36*cos(6*s+t*3);
    const phase=tau*(3.44*s+.087*sin(4*t+3*s)+.061*sin(8*s-2*t));
    const fold=pow(.5+.5*cos(phase),2)*(.6+.65*t)+pow(.5+.5*sin(phase*1.91+.39),3)*.24;
    const ripple=.083*cos(37*s+6*t)+.048*sin(41*s-15*t);
    const tuck=.55*exp(-pow((t-.085-.023*sin(8*s))/.059,2));
    const rib=.036*cos(46*PI*s);
    const lift=.19+fold+ripple+tuck+rib+.094*edge;
    const v=start+min(d,run)+(rad+lift)*sin(phi)+hang*(.042+.034*sin(11*s));
    const h=22.11-.63*traverse-rad*(1-cos(phi))+lift*cos(phi)-hang;
    return new T.Vector3(v/P,h/P,-u/P);
  }
  const yarn=mat('oat').clone();
  yarn.name='oat';yarn.color.set('#b6ad9e');yarn.side=T.DoubleSide;
  const weave=mat('linen').clone();
  weave.name='linen';weave.color.set('#e6dcc7');weave.side=T.DoubleSide;
  const stripe=mat('fabric').clone();
  stripe.name='fabric';stripe.color.set('#77786b');stripe.side=T.DoubleSide;
  function strip(from,to,m,ny,name){
    const nx=106,verts=[],tex=[],indices=[];
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const s=i/nx,t=from+(to-from)*j/ny,p=drape(s,t);
      verts.push(...p.toArray());tex.push(2*s,t*2.55);
      if(i&&j){
        const h=j*(nx+1)+i;
        indices.push(h-nx-2,h-nx-1,h,h-nx-2,h,h-1);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
    g.setIndex(indices);g.computeVertexNormals();
    mesh(name,g,m,ox,oz,0);
  }
  strip(0,.815,yarn,54,'Oatmeal ribbed throw');
  strip(.815,.829,stripe,2,'Olive selvedge');
  strip(.829,.852,weave,2,'Natural selvedge');
  strip(.852,.893,stripe,3,'Olive selvedge');
  strip(.893,.916,weave,2,'Natural selvedge');
  strip(.916,.93,stripe,2,'Olive selvedge');
  strip(.93,1,yarn,5,'Hand knotted edge');
  function cord(name,points,r,m,n=15,startX=ox,startZ=oz,angle=0){
    const path=new T.CatmullRomCurve3(points);
    return mesh(name,new T.TubeGeometry(path,n,r/P,6,false),m,startX,startZ,0,angle);
  }
  for(const edge of [0,1]){
    cord('Whipstitched edge',Array.from({length:64},(_,i)=>drape(edge,i/63)),.099,yarn,72);
    cord('Rolled hem',Array.from({length:96},(_,i)=>drape(i/95,edge)),.115,yarn,110);
  }
  for(let i=0;i<36;i++){
    const q=(i+.5)/36,root=drape(q,1);
    const len=min(root.y*P-1.02,2.24+.31*sin(i*4.17)+.21*cos(i*2.7));
    for(const side of [-1,1]){
      const pts=[];
      for(let k=0;k<=5;k++){
        const v=k/5;
        pts.push(root.clone().add(new T.Vector3(
          (.12*sin(6*v+i)*v+.23*v)/P,-len*v/P,
          (side*(.08+.08*v)*cos(5*v)+.23*sin(i*1.12)*v)/P)));
      }
      cord('Twisted fringe',pts,.064,weave,7);
    }
  }
  // Folded brass bridge spectacles on the top volume, with thin tinted lenses.
  const bx=346-7*cos(.06)-5*sin(.06),bz=365-7*sin(.06)+5*cos(.06),yaw=-.33;
  const lens=mat('glass').clone();lens.name='glass';lens.opacity=.145;lens.color.set('#bec9bd');
  function line(points,r,m){
    cord('Spectacle detail',points.map(([x,z,y])=>new T.Vector3(x/P,y/P,z/P)),r,m,20,bx,bz,yaw);
  }
  for(const side of [-1,1]){
    const xx=side*1.65;
    const frame=new T.TorusGeometry(1.241/P,.066/P,8,44);
    frame.scale(1,.873,1);frame.rotateX(-PI/2);frame.translate(xx/P,22.84/P,0);
    mesh('Acetate lens rim',frame,'ink',bx,bz,0,yaw);
    const glass=new T.CylinderGeometry(1.214/P,1.214/P,.048/P,40);
    glass.scale(1,1,.873);glass.translate(xx/P,22.84/P,0);
    mesh('Reading lens',glass,lens,bx,bz,0,yaw);
    line([[side*2.79,-.35,22.84],[side*3.08,-.39,22.76],[side*3.04,-.36,22.49]],.073,'brass');
    const y=side<0?22.415:22.61;
    line([[side*3.04,-.36,22.49],[side*2.69,-.32,y],[-side*1.5,.07,y],[-side*2.4,.46,y]],.068,'ink');
    line([[-side*1.5,.07,y],[-side*2.18,.3,y],[-side*2.4,.46,y]],.103,'woodDark');
  }
  line([[-.56,-.42,22.84],[0,-.67,22.91],[.56,-.42,22.84]],.064,'brass');
  group('EastLounge');
  // Keep clear of the cup, platter and vase on the right coffee table.
  const rx=820.6,rz=509.35,rot=.291;
  const local=(u,v,h)=>[rx+u*cos(rot)-v*sin(rot),rz+v*cos(rot)+u*sin(rot),h];
  function key(u,v,h,w,d,t,m,r){
    return box('Remote detail',...local(u,v,h),w,d,t,m,r,rot);
  }
  key(0,0,20.04,2.46,8.94,.68,'black',.33);
  key(0,0,20.33,2.37,8.83,.36,'aluminium',.17);
  key(0,0,20.49,2.17,8.52,.14,'ink',.067);
  const ring=new T.TorusGeometry(.683/P,.124/P,8,28);
  ring.rotateX(-PI/2);
  mesh('Remote navigation ring',ring,'steel',...local(0,-1.61,20.603));
  cyl('Select button',...local(0,-1.61,20.61),.42,.133,'oxide');
  cyl('Power button',...local(-.58,-3.58,20.61),.241,.129,'soap');
  for(const sign of [-1,1]){
    key(sign*.511,.21,20.606,.51,1.43,.143,'gray',.067);
    for(const y of [1.55,2.46,3.39])key(sign*.51,y,20.606,.694,.433,.143,'oxide',.066);
  }
}
