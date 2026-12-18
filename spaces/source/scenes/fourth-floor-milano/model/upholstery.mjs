import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {hangCurtain} from '../../../src/window-textiles.mjs';
// Smooth tailored cushions. Subdivide a rounded cuboid and relax each face,
// adding a raised seam, small compression folds and sag from the stuffing.
export function softGoods(api){
 const {THREE:T,mesh,P}=api;
 const abs=Math.abs, sin=Math.sin,cos=Math.cos,pi=Math.PI,max=Math.max,min=Math.min;
 function soft(f,ang,n,u,v,h,w,d,t,m,rad,tilt=0,roll=0,turn=0,plump=1){
  const upright=t>d, loose=plump>1.1;
  const half=[w/2,t/2,d/2],r=min(rad,...half.map(s=>s*.96));
  const k=upright?2:1,base=upright?1:2,variant=(u+v)*.17+w*.25+turn;
  const bell=x=>Math.exp(-x*x);
  const main=plump>.6;
  // Weld the six fabric panels before shaping them so light flows over the
  // turned corners. Bias the lattice towards the edges to resolve the roll.
  const nx=main?32:18,ny=main?(d>52?38:24):18,nz=main?10:8;
  const grid=new T.BoxGeometry(2,2,2,nx,upright?ny:nz,upright?nz:ny);
  grid.deleteAttribute('uv');grid.deleteAttribute('normal');grid.clearGroups();
  const g=mergeVertices(grid,1e-5);
  const pos=g.attributes.position,uv=new T.BufferAttribute(new Float32Array(pos.count*2),2);
  g.setAttribute('uv',uv);
  const ease=x=>x*(1.29-.29*x*x);
  function shape(a,b,c){
    const edge=[a*half[0],(upright?b:c)*half[1],(upright?c:b)*half[2]];
    const p=edge.map((x,j)=>max(-half[j]+r,min(half[j]-r,x)));
    const normal=edge.map((x,j)=>x-p[j]),L=Math.hypot(...normal);
    for(let j=0;j<3;j++)p[j]+=r*normal[j]/L;
    const fade=(1-a*a)*(1-b*b),depth=1-max(abs(a),abs(b)),pinch=loose?1.2:.43;
    const tuck=bell(c/.14),pull=sin(variant+b*4+a*7);
    p[k]+=c*(plump*(.23+1.1*fade)-.21*bell((depth-.1)*7)+.05*pull);
    p[0]+=a*(.04*tuck+.12*sin(5*b+variant)*cos(3*c)-pinch*(1-b*b)*.46);
    p[base]+=b*(.05*tuck-.105*sin(5*a+variant)+pinch*(a*a-.36)*.63);
    if(loose){
      // A fold pinches the top between two full shoulders. Paired diagonal
      // pulls taper away from the sewn corners towards the centre.
      const notch=bell((a-.13*sin(variant))/.21)*max(0,b)**2;
      const fold=bell((abs(a)-.72*b*b-.1*b*sin(variant)-.10)/.09)*bell((abs(b)-.77)/.29);
      p[k]+=c*(.83*fade-.89*notch-.56*fold+.12*pull);
      p[base]-=.94*notch;
      p[0]+=.26*sin(4*b+variant);
    }
    if(n==='Crescent seat'){
      // The inner radius carries the leading edge of each fan-shaped bay.
      const saddle=bell((a+.06*sin(variant))/.54)*bell((b-.12)/.61);
      const crease=bell((abs(a)-.76+.08*b)/.088)*bell((b+.69)/.32);
      p[k]-=max(0,c)*(1.34*saddle+.31*crease);
    }else if(n==='Inner feather back'||n==='Low bolster'){
      // Tension from the tucked lower seam fades out above the lumbar roll.
      const pleat=bell((abs(a)-.55+.13*b+.03*sin(variant+b*4))/.077);
      const side=bell((abs(a)-.83-.09*b)/.105);
      p[k]-=c*(.62*pleat+.33*side)*bell((b+.69)/.42);
      p[base]-=.46*max(0,b)**2*bell((a-.1*cos(variant))/.39);
    }
    return p;
  }
  for(let i=0;i<pos.count;i++){
    const y=pos.getY(i),z=pos.getZ(i);
    const p=shape(ease(pos.getX(i)),ease(upright?y:z),upright?z:y);
    pos.setXYZ(i,p[0]/P,p[1]/P,p[2]/P);
    uv.setXY(i,(p[0]+p[k]*.36)/29,(p[base]+p[k]*.28)/29);
  }
  g.computeVertexNormals();
  const o=mesh(n,g,m,...f.p(u,v,h),ang+turn);o.rotateZ(roll);o.rotateX(tilt);
  // Trace the actual midline of the mesh, including the long edges.
  const lines=[];
  for(let side=0;side<4;side++){
    const steps=side%2?ny:nx;
    for(let j=0;j<steps;j++){
      const a=ease(2*j/steps-1);
      const [x,y,z]=shape(...[[a,-1],[1,a],[-a,1],[-1,-a]][side],0);
      lines.push(new T.Vector3(x/P,y/P,z/P));
    }
  }
  const spline=new T.CatmullRomCurve3(lines,true,'centripetal');
  const cord=mesh('Welt seam',new T.TubeGeometry(spline,max(96,lines.length),.0028,6,true),m,...f.p(u,v,h),ang+turn);
  cord.quaternion.copy(o.quaternion);
  return o;
 }
 const curtain=(...args)=>hangCurtain(api,...args);
 function tube(f,angle,points,r,mat,n){
   const path=new T.CatmullRomCurve3(points.map(([x,z,h])=>new T.Vector3(x/P,h/P,z/P)),false,'centripetal');
   return mesh(n,new T.TubeGeometry(path,60,r/P,10),mat,...f.p(0,0,0),angle);
 }
 return {soft,curtain,tube};
}
