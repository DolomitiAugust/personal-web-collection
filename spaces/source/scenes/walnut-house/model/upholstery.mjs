// Smooth tailored cushions. Subdivide a rounded cuboid and relax each face,
// adding a raised seam, small compression folds and sag from the stuffing.
export function softGoods(api){
 const {THREE:T,mesh,P}=api;
 const abs=Math.abs, sin=Math.sin,cos=Math.cos,pi=Math.PI,max=Math.max,min=Math.min;
 function soft(f,ang,n,u,v,h,w,d,t,m,rad,tilt=0,roll=0,turn=0,plump=1){
  const upright=t>d, loose=plump>1.1;
  const size=[w,t,d], half=size.map(s=>s/2),r=min(rad,...half.map(s=>s*.96));
  const g=new T.BoxGeometry(2,2,2,loose?24:18,upright?22:9,upright?9:19);
  const pos=g.attributes.position,uv=g.attributes.uv;
  const variant=(u+v)*.17;
  for(let i=0;i<pos.count;i++){
    const q=[pos.getX(i),pos.getY(i),pos.getZ(i)],k=upright?2:1,base=upright?1:2;
    const edge=q.map((a,j)=>a*half[j]),p=edge.map((a,j)=>max(-half[j]+r,min(half[j]-r,a))),n=edge.map((a,j)=>a-p[j]);
    const L=Math.hypot(...n);for(let j=0;j<3;j++)p[j]+=r*n[j]/L;
    const a=q[0],b=q[base],c=q[k],fade=max(0,(1-a*a)*(1-b*b)),s=sin(variant+b*4+a*7);
    const depth=1-max(abs(a),abs(b)),stitch=Math.exp(-((abs(c)-.14)**2)/.004);
    const wrinkles=(sin(23*a+3*sin(8*b)+variant)+.45*sin(51*a+variant+4*b)+sin(35*b+3*sin(4*a)+variant))*.09*Math.exp(-5*depth);
    const pinch=loose?1.2:.43;
    p[k]+=c*(plump*(.23+1.1*fade)+pinch*wrinkles-.21*Math.exp(-50*(depth-.1)**2)+.05*s);
    p[0]+=a*(.09*stitch+.12*sin(5*b+variant)*cos(3*c)-pinch*(1-b*b)*.46);
    p[base]+=b*(.12*stitch-.105*sin(5*a+variant)+pinch*(a*a-.36)*.63);
    if(loose){p[k]+=c*(.83*fade-.47*max(0,b)*Math.exp(-8*a*a));p[0]+=.26*sin(4*b+variant);}
    pos.setXYZ(i,p[0]/P,p[1]/P,p[2]/P);
    uv.setXY(i,(p[0]+p[k]*.36)/29,(p[base]+p[k]*.28)/29);
  }
  g.clearGroups();g.computeVertexNormals();
  const o=mesh(n,g,m,...f.p(u,v,h),ang+turn);o.rotateZ(roll);o.rotateX(tilt);
  // Welt cord follows the upholstered perimeter. Corners are actual arcs.
  const lines=[],a=w/2,b=(upright?t:d)/2;
  for(const [x,y,st] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]]){
    for(let j=0;j<=6;j++){
     const phi=(st+j/6)*pi/2,xx=x*(a-r)+r*cos(phi),yy=y*(b-r)+r*sin(phi);
     const qx=xx/a,qy=yy/b,neck=(upright?d:t)*.06;
     const dx=xx+qx*(.09+.12*sin(5*qy+variant)-pinchForCord(loose)*(1-qy*qy)*.46)+(loose?.26*sin(4*qy+variant):0);
     const dy=yy+qy*(.12-.105*sin(5*qx+variant)+pinchForCord(loose)*(qx*qx-.36)*.63);
     lines.push(new T.Vector3(dx/P,(upright?dy:neck)/P,(upright?neck:dy)/P));
    }
  }
  const spline=new T.CatmullRomCurve3(lines,true,'centripetal',.5);
  const cord=mesh('Welt seam',new T.TubeGeometry(spline,96,.0028,6,true),m,...f.p(u,v,h),ang+turn);cord.quaternion.copy(o.quaternion);
  return o;
 }
 function pinchForCord(loose){return loose?1.2:.43}
 function curtain(f,angle,side,s,w,span){
  const nx=74,ny=20,verts=[],ind=[],uv=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    const u=i/nx,v=j/ny,phase=2*pi*(6.7*u+.053*sin(v*3.1+2*u)+.07*sin(8*u));
    const x=s*(w/2+3-u*span*(.84+.32*v+.032*sin(6*v+u*5))),z=side*(1.55+1.66*sin(phase)+.43*cos(phase*2)+.6*sin(7*u+v*3));
    const y=127-125*v+v**6*(.62*sin(phase)+.42*sin(u*16));
    verts.push(x/P,y/P,z/P);uv.push(u*1.7,4.25*v);
    if(i&&j){const a=j*(nx+1)+i;ind.push(a-nx-2,a-1,a,a-nx-2,a,a-nx-1);}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ind);g.computeVertexNormals();
  const drape=mesh('Full linen curtain',g,'curtain',...f.p(0,0,0),angle);drape.material.side=T.DoubleSide;
 }
 function tube(f,angle,points,r,mat,n){
   const path=new T.CatmullRomCurve3(points.map(([x,z,h])=>new T.Vector3(x/P,h/P,z/P)),false,'centripetal');
   return mesh(n,new T.TubeGeometry(path,60,r/P,10),mat,...f.p(0,0,0),angle);
 }
 return {soft,curtain,tube};
}
