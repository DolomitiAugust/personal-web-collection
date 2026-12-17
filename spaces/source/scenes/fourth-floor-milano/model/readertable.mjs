// A studio workbench directly facing the turntable. Angled, folded end
// plates leave the central knee space open. The long edge is the seat side.
export function readerTable(api,frame,soft){
  const {THREE:T,mesh,P,box,cyl,rod}=api;
  const {sin,cos,PI}=Math;
  const desk=frame(751.5,482,PI/2);
  for(const end of [-1,1]){
    desk.b('Folded leg',end*37,0,17.34,1.19,30.1,34.68,'oxide',.19);
    for(const s of [-1,1])
      desk.b('Inturned flange',end*34.6,s*14.73,17.45,4.46,.65,34.39,'oxide',.14);
    desk.b('Table pad',end*37,0,.25,2.32,30.13,.5,'black',.17);
  }
  desk.b('Cable trough',0,10.8,32.75,72.9,4.9,3.45,'ink',.42);
  desk.b('Shadow apron',0,0,34.44,90.73,35.9,.97,'ink',.33);
  desk.b('Smoked oak work surface',0,0,35.87,94,38,1.94,'woodTop',.62);
  desk.b('Leather writing mat',3.4,-3.1,36.94,35.72,21.21,.22,'cushion',.097);
  for(const s of [-1,1])desk.b('Inset stitch',3.4,-3.1+s*10.1,37.061,34.8,.087,.032,'taupe');
  // Slim adjustable task light, centred on the existing reading circuit.
  cyl('Lamp base',742,447,37.57,5.38,1.46,'ink');
  rod('Stem',[742,447,38.3],[742,447,61.24],.41,'oxide');
  rod('Hinge',[742,445.7,61.24],[742,448.3,61.24],.99,'brass');
  rod('Articulated arm',[739,445.8,59.92],[752,451,65.64],.45,'ink');
  box('Task light',752,451,65.34,13.87,2.48,1.47,'ink',.59,.38);
  box('Prismatic lens',752,451,64.55,13.21,2.14,.29,'light',.13,.38);
  for(const [j,m] of ['book','fabric','cream'].entries())
    desk.b('Bound album',30.87,6.42,37.61+j*1.54,14.44,16.92,1.54,m,.13,j*.061);
  // Four splayed legs and a continuous moulded half-back for the task chair.
  const chair=frame(791,485,PI/2);
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      chair.r('Bronze taper',s*10.46,t*10.96,.53,s*8.79,t*8.76,20,.58,'oxide');
      chair.c('Felt glide',s*10.46,t*10.96,.29,.74,.58,'black');
    }
    chair.r('Back support',s*8.79,-8.76,18,s*9.44,-9.11,34.47,.57,'brass');
  }
  chair.b('Seat pan',0,0,19.78,23.43,23.46,1.29,'woodDark',.58);
  soft(chair,PI/2,'Hide seat',0,0,21.16,23.64,23.4,3.47,'cushion',1.49,0,0,0,.51);
  const shell=new T.CylinderGeometry(13.38/P,12.6/P,10.33/P,56,2,true,PI-1.38,2.76);
  const oak=api.mat('woodPanel').clone();oak.side=T.DoubleSide;
  mesh('Bent plywood back',shell,oak,...chair.p(0,0,35.55),PI/2);
  for(const s of [-1,1]){
    const edge=Array.from({length:35},(_,i)=>{
      const theta=PI-1.38+2.76*i/34,r=13+s*.39;
      return new T.Vector3(r*sin(theta)/P,s*5.165/P,r*cos(theta)/P);
    });
    mesh('Rolled veneer edge',new T.TubeGeometry(new T.CatmullRomCurve3(edge),36,.29/P,6),
      'woodDark',...chair.p(0,0,35.55),PI/2);
  }
  const [bx,bz,yaw]=[755,485.4,PI/2-.114];
  renderBook(api,bx,bz,yaw,37.05);
  desk.r('Cedar pencil',-5.3,-10.42,37.21,2.4,-10.91,37.21,.159,'woodLight');
  desk.r('Graphite tip',2.4,-10.91,37.21,3.3,-10.97,37.21,.075,'ink');
}

function renderBook(api,bx,bz,yaw,baseHeight){
  const {THREE:T,mesh,P,box}=api;
  const {sin,PI}=Math;
  box('Linen binding',bx,bz,baseHeight+.092,12.85,9.15,.184,'cream',.076,yaw);
  function sheet(name,m,surface,rects,nx,ny){
    const pos=[],uv=[],idx=[];
    for(const [u0,v0,u1,v1] of rects){
      const k=pos.length/3;
      for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
        const u=u0+(u1-u0)*i/nx,v=v0+(v1-v0)*j/ny;
        const [x,y,z]=surface(u,v);
        pos.push(x/P,y/P,z/P);uv.push(u,v);
        if(i&&j){
          const q=k+j*(nx+1)+i;
          idx.push(q-nx-2,q-1,q,q-nx-2,q,q-nx-1);
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    mesh(name,g,m,bx,bz,0,yaw);
  }
  for(const s of [-1,1]){
    const block=s<0?.44:.29;
    const leaf=(u,v,layer=1,offset=0)=>{
      const t=u/6.19,b=v/4.36;
      const bow=(block+.49*sin(PI*Math.pow(t,.68))+.073*sin(b*2.5+s))*(1-Math.exp(-t*9));
      const corner=(s===1?.24:.076)*Math.pow(t,7)*Math.pow((1+b)*.5,6);
      const y=baseHeight+.184+(.22*Math.exp(-t*9)+bow)*layer+corner*layer**4+offset;
      return [s*u,y,v];
    };
    const paper=api.mat('cream').clone();
    paper.name='Uncoated paper';paper.side=T.DoubleSide;
    const fore=api.mat('book').clone();fore.side=T.DoubleSide;
    const base=[[0,-4.36,6.19,4.36]];
    sheet('Open page',paper,(u,v)=>leaf(u,v),base,40,14);
    sheet('Fore edge',fore,(v,k)=>leaf(6.19,v,k),[[-4.36,0,4.36,1]],14,4);
    for(const v of [-4.36,4.36])
      sheet('Folded signatures',paper,(u,k)=>leaf(u,v,k),[[0,0,6.19,1]],40,4);
    const fine=[];
    for(let j=1;j<5;j++)fine.push([-4.36,j*.18,4.36,j*.18+.037]);
    sheet('Fine paper layers',paper,(v,k)=>leaf(6.195,v,k),fine,14,1);
    const text=api.mat('gray').clone();text.side=T.DoubleSide;
    const ink=api.mat('pine').clone();ink.side=T.DoubleSide;
    const print=(u,v)=>leaf(u,v,1,.011);
    const lines=[];
    for(let row=0;row<19;row++){
      if(s>0&&row<10)continue;
      const v=-2.82+row*.349;
      const end=row%7===6||row===18?3.63:5.51;
      let u=.82;
      for(let j=0;u+.22<end;j++){
        const r=Math.min(end,u+.4+.84*(.5+.5*sin(8.1*j+row*2.68+s)));
        lines.push([u,v,r,v+.073]);u=r+.127;
      }
    }
    sheet('Book typography',text,print,lines,5,1);
    if(s<0)sheet('Chapter title',ink,print,[[1.37,-3.53,5.44,-3.32]],24,1);
    else{
      sheet('Botanical plate',ink,print,[[.88,-3.6,5.47,.04]],24,8);
      const drawing=[];
      for(let j=0;j<29;j++){
        const v=j/14-1;
        const width=1.27*Math.sqrt(1-v*v);
        if(width>.02)drawing.push([3.14-width,-1.84+v*1.29,3.14+width,-1.79+v*1.29]);
      }
      sheet('Engraved medallion',paper,(u,v)=>leaf(u,v,1,.025),drawing,15,1);
    }
  }
}
