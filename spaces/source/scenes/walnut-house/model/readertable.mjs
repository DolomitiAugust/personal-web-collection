import {tableware} from './objects.mjs';

// A small turned walnut table on a weighted foot. Heights include the pile of the rug.
export function readerTable(api,x,z,a=0){
  const {THREE:T,mesh,P,box}=api;
  const {sin,cos,PI}=Math;
  function local(u,v,h){
    return [x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a),h];
  }
  function turned(name,profile,m,axis=false){
    const g=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r/P,h/P)),88);
    if(m==='wood'||m==='woodDark'){
      const {uv,position}=g.attributes;
      for(let i=0;i<uv.count;i++){
        const xx=position.getX(i),yy=position.getY(i),zz=position.getZ(i);
        uv.setXY(i,.34+(axis?yy:xx)*.81,.67+(zz+xx*.33+yy*.17)*.82);
      }
    }
    mesh(name,g,m,x,z,0,a);
  }
  turned('Reader felt pad',[[0,.73],[8.35,.73],[8.35,.94],[0,.94]],'ink');
  turned('Spun bronze foot',[[0,.91],[8.96,.91],[9.2,.97],[9.28,1.08],[9.28,1.28],
    [9.19,1.38],[9,1.43],[6.2,1.51],[3.25,1.66],[1.81,1.93],[1.61,2.13],[0,2.13]],'oxide');
  turned('Lower collar',[[0,2.12],[1.62,2.12],[1.57,2.37],[1.5,2.42],[0,2.42]],'brass');
  turned('Sculpted walnut pedestal',[[0,2.41],[1.49,2.41],[1.44,2.97],[1.21,4.25],
    [1.05,6.8],[.98,11.73],[1.07,16.5],[1.21,18.35],[1.61,20.16],
    [2.07,20.8],[2.82,21.21],[3.81,21.53],[4.1,21.79],[4.18,22.1],[0,22.1]],'wood',true);
  turned('Tray collar',[[0,22.09],[4.16,22.09],[4.22,22.2],[4.22,22.38],[0,22.38]],'brass');
  turned('Walnut lip tray',[[0,22.36],[8.51,22.36],[11.88,22.51],[12.93,22.7],
    [13.39,22.96],[13.65,23.22],[13.77,23.64],[13.8,24.33],[13.73,24.58],
    [13.59,24.68],[13.4,24.68],[13.26,24.56],[13.14,24.22],[12.99,23.99],
    [12.81,23.86],[12.38,23.8],[0,23.8]],'wood');

  // Reuse the thin-walled porcelain cup, shaped saucer, coffee and loop handle.
  const cupAngle=a+.63;
  const center=local(7.31,-3.15,0);
  const frame={p:(u,v,h)=>[center[0]+u*cos(cupAngle)-v*sin(cupAngle),
    center[1]+u*sin(cupAngle)+v*cos(cupAngle),h]};
  tableware(api).cup(frame,cupAngle,23.8,'ceramic',.85);

  // Two unequal blocks of pages on a linen-bound book. The upper leaves curve
  // from the gutter to the fore-edge. The print follows the same surface.
  const [bx,bz]=local(-3.22,1.56,0),yaw=a-.19;
  box('Forest cloth binding',bx,bz,23.892,12.85,9.15,.184,'pine',.076,yaw);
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
      const y=23.984+(.22*Math.exp(-t*9)+bow)*layer+corner*layer**4+offset;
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
