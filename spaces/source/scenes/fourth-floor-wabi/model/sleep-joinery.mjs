import {shapePillow} from '../../fourth-floor-milano/model/bed-linen.mjs';
import {softGoods} from '../../fourth-floor-milano/model/upholstery.mjs';

// One local axis runs away from the bedhead or cabinet back toward the room.
export function sleepJoinery(api){
  const {THREE:T,P,mesh,box,cyl,rod,ball}=api;
  const {soft}=softGoods(api);
  const {sin,cos,PI}=Math;
  function local(x,z,a=0){
    const p=(u,v,h)=>[x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a),h];
    return {a,p,
      b:(n,u,v,h,w,d,t,m,r=.08,angle=0)=>box(n,...p(u,v,h),w,d,t,m,r,a+angle),
      r:(n,u,v,h,q,s,y,w,m)=>rod(n,p(u,v,h),p(q,s,y),w,m),
      pad:(name,u,v,h,w,d,t,m,r=2,tilt=0,angle=0,depth=1)=>soft({p},a,name,u,v,h,w,d,t,m,r,tilt,0,angle,depth)
    };
  }
  function mats(x,z,w,d,rows=2){
    const f=local(x,z),width=w/rows;
    for(let i=0;i<rows;i++){
      const u=(i-(rows-1)/2)*width;
      f.b('Rush mat',u,0,.59,width-.12,d,1.15,'tatami',.15);
      for(const s of [-1,1])f.b('Cloth heri edge',u+s*(width*.5-.71),0,1.16,1.31,d,.12,'olive',.05);
    }
  }
  function shojiCabinet(x,z,w,d,a,leaves=3){
    const f=local(x,z,a),bay=(w-2)/leaves;
    f.b('Cedar tansu carcass',0,-1,61,w,d-2,116,'woodPanel',.28);
    f.b('Recessed foot',0,0,1.52,w-2,d-3,3.04,'woodDark');
    f.b('Lintel',0,0,119.72,w+.3,d,1.48,'woodTop');
    f.b('Recessed track shadow',0,d/2-1.95,61,w-.55,.19,115.89,'woodDark');
    for(let i=0;i<leaves;i++){
      const u=(i-(leaves-1)/2)*bay,v=d/2-(i%2?.39:1.42);
      f.b('Opaque mulberry panel',u,v,66,bay-.42,.49,103,'shoji');
      f.b('Cedar kick panel',u,v,9,bay-.46,.6,10,'wood');
      for(const s of [-1,1])f.b('Mortised stile',u+s*(bay/2-.62),v+.18,61,1,1.05,115.91,'woodTop');
      for(const h of [4,14.5,46,77.5,99,118.3])
        f.b('Shoji rail',u,v+.36,h,bay-1.93,.69,1.08,'woodTop');
      for(const s of [-1,1])f.b('Kumiko vertical',u+s*bay/6,v+.32,66.35,.43,.33,102.7,'woodTop');
      for(let j=0;j<6;j++)f.b('Fine crosspiece',u,v+.46,52+j*4.11,bay-2,.35,.45,'woodTop');
      f.b('Ebonised recessed pull',u-bay/2+1.93,v+.59,49.4,1.86,.34,6.4,'sumi',.16);
    }
  }
  // Drape a woven runner over both ends of the mattress. Fold density rises at
  // each edge, and its borders follow the same deformed surface as the cloth.
  function drape(f,w,h,drop,m){
    const points=[],uv=[],ix=[],N=72,M=20;
    for(let i=0;i<=N;i++){
      const u=(i/N-.5)*2,t=Math.abs(u),bend=Math.max(0,(t-.77)/.23);
      const x=Math.sign(u)*(w*.5*Math.min(1,t/.77)+1.22*sin(1.57*bend));
      for(let j=0;j<=M;j++){
        const v=j/M;
        const selvedge=.52*Math.exp(-((Math.min(v,1-v)*12)**2));
        const ripple=.74*Math.exp(-(((v-.32+.13*sin(4*u+w))/.12)**2));
        const y=h+.36+selvedge+ripple-drop*bend*bend+.26*sin(12*u+v)+.15*sin(51*u+3*v)+.13*sin(21*v+6*u)+.56*(1-t*t);
        points.push((x+bend*.51*sin(11*v+3*u))/P,y/P,(27.5+v*16+u*2+.41*cos(8*u+v)+.62*sin(6*u+w))/P);
        uv.push(u*1.5,v*.61);
        if(i&&j){
          const k=i*(M+1)+j;
          ix.push(k-M-2,k-M-1,k,k-M-2,k,k-1);
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(ix);g.computeVertexNormals();
    const o=mesh('Handwoven throw',g,m,...f.p(0,0,0),f.a);
    o.material.side=T.DoubleSide;
    for(const j of [1,2,M-2]){
      const line=[];
      for(let i=0;i<=N;i++){
        const p=new T.Vector3().fromBufferAttribute(g.attributes.position,i*(M+1)+j);
        p.y+=.001;line.push(p);
      }
      mesh('Woven selvedge',new T.TubeGeometry(new T.CatmullRomCurve3(line),72,.00195,5,false),'oat',...f.p(0,0,0),f.a);
    }
  }
  function bed(x,z,a,w,accent,type){
    const f=local(x,z,a),ground=type==='futon',large=type==='suite',h=ground?1.16:large?8:9.8;
    if(!ground){
      const frame=large?'woodDark':'wood';
      for(const i of [-1,1]){
        for(const j of [-1,1])f.b('Through post',i*(w/2-4),41*j,h*.5,4.5,5.5,h,frame,.31);
        f.b('Long bed rail',i*(w/2+.64),0,h-2.21,3,100,4.36,frame,.23);
        f.b('End stretcher',0,49*i,h-2.21,w,2.23,4.4,frame,.26);
      }
      f.b('Inset bed deck',0,0,h-1,w,97,1.91,'cedar');
      if(!large){
        for(const sign of [-1,1])f.b('Head post',sign*(w/2-2),-49.3,18.4,2,2.45,36.8,frame,.3);
        if(type==='writing')f.b('Linen head pad',0,-49.1,24,w-4,2,22,'taupe',.91);
        else for(const k of [23.5,31.8])f.b('Sawn bed rail',0,-49,k,w-4,2,6.39,'cedar',.2);
      }
    }
    const t=ground?5.4:8.55;
    f.pad('Cotton mattress',0,0,h+t*.5,w-1,95,t,'linen',2,0,0,.43);
    const dy=h+t;
    const turn=-.008;
    const quilt=f.pad('Quilted cotton duvet',0,10,dy+1.66,w+1.74,74.2,4.24,'cream',2.05,0,turn,.92);
    // Compress the actual stuffed surface at each hand tie. Keep the foot clear for the throw.
    const pos=quilt.geometry.attributes.position;
    // A shallow bowl around each tie, fading to the original outline.
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i)*P,z=pos.getZ(i)*P,y=pos.getY(i)*P;
      if(y<=0)continue;
      let dent=0;
      for(const col of [-.28,0,.28])for(const row of [-20,-7,7]){
        dent+=Math.exp(-((x-col*w)**2+(z-row)**2)/23);
      }
      const slack=.32*sin(.20*x+.11*z+w)+.18*cos(.34*z-.14*x);
      pos.setY(i,(y+Math.min(1,y/2.9)*(slack-.92*dent))/P);
    }
    for(const col of [-.28,0,.28])for(const row of [-20,-7,7]){
      let k=0,best=Infinity;
      for(let i=0;i<pos.count;i++){
        if(pos.getY(i)<=0)continue;
        const dist=(pos.getX(i)*P-col*w)**2+(pos.getZ(i)*P-row)**2;
        if(dist<best){k=i;best=dist;}
      }
      const x=pos.getX(k)*P,z=pos.getZ(k)*P,y=pos.getY(k)*P-.16;
      pos.setY(k,y/P);
      for(const s of [-1,1])f.b('Cotton tie',x*cos(turn)-z*sin(turn),10+x*sin(turn)+z*cos(turn),
        dy+1.76+y+s*.008,1.37,.15,.09,'oat',0,turn+s*.64);
    }
    quilt.geometry.computeVertexNormals();
    const cuff=f.pad('Soft quilt turnback',0,-22.3,dy+4.8,w+1.36,10.9,2.6,'linen',1.19,.036,-.014,.63);
    const face=cuff.geometry.attributes.position;
    for(let i=0;i<face.count;i++){
      const x=face.getX(i)*P,y=face.getY(i)*P,z=face.getZ(i)*P;
      const roll=.77*Math.exp(-(((z-3.43+.68*sin(.2*x+w))/1.4)**2));
      if(y>0)face.setY(i,(y+Math.min(1,y/1.8)*(roll+.23*sin(x*.29+z*.21)))/P);
    }
    cuff.geometry.computeVertexNormals();
    for(const i of (w>65?[-1,1]:[0])){
      const pw=w>65?w*.435:32;
      const pillow=f.pad('Buckwheat pillow',i*w*.237,-36.1,dy+3.12,pw,17.92,6.65,'linen',3.15,-.13,i*.06,1.22);
      shapePillow(pillow,P,w+i*2,1.31,true);
    }
    if(type==='art'){
      f.pad('Folded blanket',-4,34,dy+7.3,42,19,5.14,accent,2.5,.02,.04,.68);
    }else drape(f,w+2.4,dy+5.3,ground?7.4:11,accent);
  }
  function turned(name,x,z,base,profile,m){
    return mesh(name,new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r/P,h/P)),42),m,x,z,base);
  }
  function lantern(x,z,base,r,slender=false){
    const h=r*(slender?3.2:1.85),profile=[];
    for(let i=0;i<=30;i++){
      const t=i/30;
      profile.push([r*(.29+.71*sin(t*PI)**(slender?.21:.61)),r*.42+t*h]);
    }
    turned('Ribbed washi lantern',x,z,base,profile,'light');
    for(let i=0;i<=30;i+=2){
      const [radius,y]=profile[i];
      const o=mesh('Bamboo winding',new T.TorusGeometry(radius/P,(i===0||i===30?.23:.055)/P,5,36),'woodTop',x,z,base+y);
      o.rotation.x=PI/2;
    }
    for(let i=0;i<3;i++){
      const a=i*2*PI/3;
      rod('Tripod', [x+cos(a)*r*.61,z+sin(a)*r*.61,base+.07],
        [x+cos(a)*r*.19,z+sin(a)*r*.19,base+r*.47],.18,'sumi');
    }
    cyl('Lamp base',x,z,base+r*.42,r*.31,.55,'sumi');
    cyl('Shade insert',x,z,base+h+r*.42,r*.29,.15,'paper');
  }
  function branch(x,z,h,s=1){
    turned('Asymmetric bud vessel',x,z,h,[[0,0],[3,0],[4,3],[4.15,6],[3.55,8],[1.43,10],[1.2,13],[.82,13],[.7,8]].map(a=>a.map(k=>k*s)),'clay');
    const p=(u,v,y)=>[x+s*u,z+s*v,h+s*y];
    for(const side of [-1,1]){
      let last=p(0,0,10);
      for(let j=1;j<=6;j++){
        const u=side*(j+j*j*.21),v=2*sin(j*1.06),y=12+j*(side<0?4:2.4);
        rod('Twisted stem',last,p(u,v,y),(.22-j*.021)*s,'woodDark');last=p(u,v,y);
        if(j===1)continue;
        const q=u+side*(j%2===0?3:-1.2),r=v+1.82;
        rod('Rising spur',last,p(q,r,y+2.63),.085*s,'wood');
        ball('Tea leaf',...p(q,r,y+2.87),3.34*s,1.2*s,.32*s,j%2?'olive':'pine',j*1.62).rotateZ(.6);
      }
    }
  }
  return {local,mats,shojiCabinet,bed,lantern,branch,turned};
}
