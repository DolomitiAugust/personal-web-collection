// Interior perimeter coves. The lip screens the emitter at normal eye level.
export function ceiling({group,prism,box,cyl,P,mesh,THREE:T,mat}){
 group('HighLights');
 const rings=[
  [[266,277],[477,277],[477,604],[266,496]],
  [[483,338],[622,338],[622,499],[483,499]],
  [[628,410],[879,410],[879,673],[628,673]],
  [[36,36],[257,36],[257,204],[36,204]],
  [[264,36],[474,36],[474,204],[264,204]],
  [[884,36],[1089,36],[1089,239],[884,239]],
  [[885,415],[1089,415],[1089,673],[885,673]],
  [[115,279],[260,279],[260,493],[115,419]],
  [[484,505],[622,505],[622,673],[609,673],[484,608]],
  [[628,326],[952,326],[952,409],[628,409]],
  [[206,210],[608,210],[608,276],[206,276]],
  [[36,210],[199,210],[199,285],[36,285]],
  [[958,328],[1089,328],[1089,409],[958,409]]
 ];
 const point=([x,z])=>[(x-24)*1000/P,(z-23.5)*1000/P];
 function inset(q,d){
  const edge=q.map(([x,z],i)=>{const [u,v]=q[(i+1)%q.length],l=Math.hypot(u-x,v-z);return [(z-v)/l,(u-x)/l]});
  return q.map(([x,z],i)=>{const [a,b]=edge[(i+edge.length-1)%edge.length],[c,e]=edge[i],s=d/(1+a*c+b*e);return [x+(a+c)*s,z+(b+e)*s]});
 }
 for(const [j,ring] of rings.entries()){
   const span=j<3?14.8:j<8?11.9:8.3;
   function strip(name,d0,d1,z,h,m){
    const a=inset(ring,d0),b=inset(ring,d1);
    for(let i=0;i<ring.length;i++){
     const k=(i+1)%ring.length;
     prism(name,[a[i],a[k],b[k],b[i]].map(point),z,z+h,m);
    }
   }
   strip('Gypsum perimeter',.035,span-3.8,2.646,.154,'plaster');
   strip('Concealed tray',span-3.8,span,2.646,.029,'plaster');
   strip('Shielding lip',span-.54,span,2.675,.032,'plaster');
   strip('Warm indirect ribbon',span-2.55,span-.81,2.677,.009,'cove');
   // The offline renderer uses true bounce. WebGL uses a light falloff strip at the ceiling.
   const a=inset(ring,span-2.9),b=inset(ring,span+12);
   for(let i=0;i<ring.length;i++){
    const k=(i+1)%ring.length,arr=[a[i],a[k],b[k],b[i]];
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(arr.flatMap(([x,z])=>[(x-24)/P,2.797,(z-23.5)/P]),3));
    g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();
    const o=mesh('BounceProxy',g,'glow',24,23.5,0);
    o.material.side=T.DoubleSide;o.material.transparent=true;o.material.opacity=.01;o.material.depthWrite=false;
   }
 }
 // Subtle brass-rimmed opaline flush mounts.
 for(const [x,z] of [[141,93],[365,136],[180,344],[995,143],[970,535],[540,562],[410,252],[794,368],[345,365],[770,506]]){
   cyl('Ceiling canopy',x,z,135.6,4.2,1.85,'brass');
   cyl('Brass bezel',x,z,134,8.2,1.65,'brass');
   cyl('Glass shade',x,z,132.3,7.8,1.9,'light',8.05);
 }
}
