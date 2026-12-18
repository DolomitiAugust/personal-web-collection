import {shapePillow} from '../../fourth-floor-milano/model/bed-linen.mjs';
// Tailor in flat cloth coordinates, then wrap each layer around the same
// mattress. The stripe rows share the coverlet surface, including its drop.
export function bedding({THREE:T,mesh,P},f,w,k,main){
 const {abs,sin,cos,exp,sign,max,min,hypot}=Math;
 const half=w/2,seed=w*.46;
 const ridge=t=>exp(-t*t);
 const bend=d=>{
  const a=min(Math.PI/2,d/5.25);
  return [4.68*sin(a)+d*.11,5.25*(1-cos(a))+max(0,d-8.246)];
 };
 function sample(u,v,lift){
  const x0=abs(u),dx=max(0,x0-half+2.7),dz=max(0,v-45);
  const [sx,hx]=bend(dx),[sz,hz]=bend(dz);
  const side=min(1,dx/8),foot=min(1,dz/8);
  const x=x0-dx+sx+side*(lift+.29*sin(v*.45+seed)+.37*sin(v*.16+u*.1));
  const z=v-dz+sz+foot*(.31*sin(.26*u)+.17*sin(.72*u+seed));
  // Broad fill, softer irregular creases fanning out from the folded head.
  const fold=u*.39+.43*sin(v*.18)+seed;
  const wave=.54*sin(.14*u+.063*v+seed)+.32*sin(.21*v-.061*u)
    +.33*cos(fold)+.19*sin(v*.37+.24*u)+.12*sin(fold*2+.12*v);
  const channel=.93*ridge((u+.34*v-7+.8*sin(.25*v))/2.41)*ridge((v+9)/16)
   +.76*ridge((u-.24*v+14+.68*sin(.31*v))/1.8)*ridge((v+4)/17);
  const edge=.15*sin(v*.52+u*.27)+.16*cos(u*.33+v*.34);
  const drop=hypot(hx,hz);
  const slack=v+.34*u-3+.85*sin(.2*u+seed);
  const ridgePair=(.86*ridge(slack/2.48)-.36*ridge((slack-3.1)/2))*ridge((u-9)/24);
  const y=26.72+(wave+ridgePair)*(1-.6*max(side,foot))-channel-drop
   +lift*(1-.8*side)+edge*max(side,foot);
  return [sign(u)*x,z,y];
 }
 function textile(name,finish,nx,nz,point,thick=0){
  const pos=[],uv=[],tri=[];
  function vertex([u,v,h],s,t){
   pos.push(u/P,h/P,v/P);uv.push(s/27,t/27);
   return pos.length/3-1;
  }
  const quad=(a,b,c,d)=>tri.push(a,b,c,b,d,c);
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
   const [u,v,lift]=point(2*i/nx-1,j/nz);
   const p=vertex(sample(u,v,lift),u,v);
   if(i&&j)quad(p-nx-2,p-1,p-nx-1,p);
  }
  if(thick){
   // Round each outside edge down and back into the layer below.
   const edge=[];
   for(let i=0;i<nx;i++)edge.push(i);
   for(let j=0;j<nz;j++)edge.push(j*(nx+1)+nx);
   for(let i=nx;i>0;i--)edge.push(nz*(nx+1)+i);
   for(let j=nz;j>0;j--)edge.push(j*(nx+1));
   let previous=edge;
   for(const [flange,drop] of [[.29,.28],[.24,.81],[-.19,1]]){
    const row=edge.map(q=>{
     const i=q%(nx+1),j=Math.floor(q/(nx+1));
     const side=i===0?-1:i===nx?1:0,end=j===0?-1:j===nz?1:0;
     return vertex([pos[q*3]*P+side*flange,pos[q*3+2]*P+end*flange,pos[q*3+1]*P-drop*thick],
      uv[2*q]*27+side*drop*thick,uv[2*q+1]*27+end*drop*thick);
    });
    for(let i=0;i<edge.length;i++){
     const j=(i+1)%edge.length;
     quad(previous[i],previous[j],row[i],row[j]);
    }
    previous=row;
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(tri);g.computeVertexNormals();
  return mesh(name,g,finish,...f.p(0,0,0),f.a);
 }
 const nx=main?62:48;
 textile('Linen duvet','linen',nx,55,(s,t)=>{
  const x=s*(half+9.4+.51*sin(t*18+seed));
  const z=-26.7+t*(82.6+.64*sin(s*7+seed)+.59*cos(s*14));
  return [x,z,0];
 },3.92);
 const cuff=(s,t)=>[s*(half+7.63),-26.7+t*9.5+.59*sin(s*4.8)+.34*cos(s*8.3+seed),1.03+.27*sin(Math.PI*t)
   +.84*ridge((t-.73+.033*sin(9*s+seed))/.16)+.22*ridge((t-.21)/.12)];
 textile('Linen turnback',k,nx,7,cuff,1.29);
 const runner=(s,t)=>[s*(half+10.53+.8*sin(3*t+seed)),21.4+19*t+.46*cos(s*7+seed)+.92*s,1.25+.17*sin(t*16+s*2)
   +.53*ridge((min(t,1-t)-.067)/.063)+.69*ridge((t-.36-.08*cos(4*s+seed))/.09)];
 textile('Woven coverlet',k,nx,18,runner,1.47);
 for(const row of [1,2,16,17]){
  // Interpolate the narrow bands about a matching row of cloth.
  textile('Woven stripe','oat',nx,1,(s,t)=>{
   const [x,z,h]=runner(s,(row+(t-.5)*(row%2?.19:.36))/18);
   return [x,z,h+.081];
  });
 }
 textile('Turnback piping','oat',nx,1,(s,t)=>{
  const [x,z,h]=cuff(s,(6+.21*t)/7);return [x,z,h+.084];
 });
 for(const i of (w>=68?[-1,1]:[0])){
  const width=i?w*.444:36;
  shapePillow(f.s('Piped pillow',i*w*.237,-38.3,30.06,width,11.2,16.31,'linen',4.11,-.39,i*.044,1.3),P,seed+2*i,1.17);
  const color=main?(i===1?'teal':'sage'):k;
  shapePillow(f.s('Silk lumbar cushion',i*w*.211,-28.9,main?30.23:29.34,width*.724,7.92,main?13.75:10.65,color,3.43,-.23,.081*(i||1),1.24),P,seed-i,1.04);
 }
}
