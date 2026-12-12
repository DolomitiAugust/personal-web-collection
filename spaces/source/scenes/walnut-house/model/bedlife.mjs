// Small, varied traces of occupation. Angles follow the bed and desk
// coordinate system in bedrooms.mjs, dimensions are drawing units.
export function bedlife(api){
 const {THREE:T,mesh,box,rod,group,P}=api,{PI,sin,cos}=Math;
 function at(x,z,h,a){
   const p=(u,v,b)=>[x+cos(a)*u-sin(a)*v,z+sin(a)*u+cos(a)*v,b+h];
   return {p,
    place:(u,v,b,da=0)=>at(...p(u,v,b),a+da),
    m:(n,g,u,v,b,k)=>mesh(n,g,k,...p(u,v,b),a),
    b:(n,u,v,b,w,d,t,k,r=0)=>box(n,...p(u,v,b),w,d,t,k,r,a),
    r:(n,l,q,r,k)=>rod(n,p(...l),p(...q),r,k)
   };
 }
 function line(f,n,path,r,k){
  const c=new T.CatmullRomCurve3(path.map(([x,z,h])=>new T.Vector3(x/P,h/P,z/P)));
  f.m(n,new T.TubeGeometry(c,36,r/P,6),0,0,0,k);
 }
 function book(f){
   f.b('Book cloth',0,0,.12,12.7,8.67,.24,'pine',.1);
   for(const sign of [-1,1]){
    f.b('Page block',sign*3.17,0,.4,6.2,8.41,.36,'linen',.12);
    for(let j=0;j<3;j++){
     const g=new T.PlaneGeometry(6.21/P,8.41/P,28,8);
     g.rotateX(-PI/2); const v=g.attributes.position;
     for(let i=0;i<v.count;i++){
      const q=(v.getX(i)*P*sign+3.105)/6.21;
      v.setY(i,(.58+.018*j+(.13+j*.17)*Math.sin(PI*q)+.08*q)/P);
     }
     g.computeVertexNormals();
     f.m('Turned page',g,sign*3.13,0,0,'cream');
    }
    for(let k=0;k<12;k++){
     const end=k%4===3?3.43:5.38, z=-2.8+k*.5;
     line(f,'Page print',[1,2,3,end].map(t=>[sign*t,z,.628+.47*sin(PI*(t-.025)/6.21)+.08*t/6.21]),.04,'taupe');
    }
   }
   f.b('Ribbon marker',0,3.4,.65,.17,4.44,.08,'sage');
 }
 function glasses(f){
  for(const s of [-1,1]){
   const rim=new T.TorusGeometry(1.32/P,.086/P,8,42);
   rim.scale(1.1,.885,1);rim.rotateX(-PI/2);
   f.m('Round spectacles',rim,s*1.75,0,.43,'brass');
   line(f,'Folded temple',[[s*3.2,0,.42],[s*3.24,-.27,.21],[s*2.28,-.43,.11],[-s*1.44,-.34,.11],[-s*2.92,-.96,.12]],.087,'woodDark');
  }
  f.r('Spectacle bridge',[-.35,0,.43],[.35,0,.43],.087,'brass');
 }
 function clock(f){
  f.b('Clock plinth',0,0,.33,5.25,2.86,.66,'woodDark',.29);
  const dial=(r,z,d,k)=>{
   const g=new T.CylinderGeometry(r/P,r/P,d/P,48);
   g.rotateX(PI/2);g.clearGroups(); f.m('Alarm clock',g,0,z,3.74,k);
  };
  dial(3.47,0,2.7,'pine');dial(3.24,1.36,.12,'brass');dial(3.04,1.46,.13,'cream');
  for(let i=0;i<12;i++){
   const q=i*PI/6;
   f.r('Clock ticks',[2.4*sin(q),1.57,3.74+2.4*cos(q)],[2.77*sin(q),1.57,3.74+2.77*cos(q)],.083,'ink');
  }
  for(const u of [-1.32,1.82])f.r('Clock hands',[0,1.61,3.74],[u,1.61,4.88],.106,'ink');
  dial(.21,1.67,.19,'brass');
  f.b('Clock button',0,0,7.36,1.85,1.18,.38,'brass',.16);
 }
 function phone(f){
  f.b('Charging phone',0,0,.29,3.58,7.25,.57,'pine',.27);
  f.b('Screen',0,0,.58,3.31,6.99,.075,'smoke',.035);
  f.b('Earpiece',0,-3.22,.63,1.05,.13,.03,'ink');
  f.b('Connector',0,4.05,.3,.64,.96,.39,'enamel',.12);
  line(f,'Braided cable',[[0,4.44,.31],[.76,5.58,.16],[4.7,5.05,.14],[6.4,1.3,.13],[5.86,-7.82,.12],[5.5,-9.83,-.45],[5.5,-10,-3.2],[5,-10,-8.3]],.077,'white');
 }
 function calendar(f){
  f.b('Walnut easel',0,0,.38,8.65,3.87,.76,'wood',.18);
  f.b('Paper calendar',0,0,3.45,8.22,.55,5.64,'cream',.17);
  f.b('Calendar title',0,.32,5.38,7.86,.12,1.02,'olive');
  for(let i=-3;i<=3;i++)for(let j=0;j<(i<0?5:4);j++)
   f.b('Date',i,.31,4.2-.7*j,.43,.08,.21,i===3?'sage':'ink');
  for(let i=-3;i<=3;i++)f.m('Calendar rings',new T.TorusGeometry(.39/P,.069/P,6,14).rotateY(PI/2),i,0,6.1,'brass');
 }
 function laptop(f){
  f.b('Laptop case',0,0,.31,15.3,10.46,.62,'aluminium',.24);
  f.b('Trackpad',0,3.08,.64,5.9,2.92,.08,'steel',.03);
  for(let i=0;i<6;i++) f.b('Key rows',0,-4+i*.89,.67,13.55,.74,.13,'ink',.061);
  f.b('Screen lid',0,-5.05,5.61,15.3,.47,10.38,'aluminium',.23);
  f.b('Screen bevel',0,-4.79,5.61,15.17,.11,10.23,'ink',.05);
  f.b('Reflected display',0,-4.69,5.65,14.74,.115,9.71,'smoke',.055);
 }
 // Follows the rounded upper edge of the tub chair, wrapping from the
 // inside to the outer hanging panel with finer ripples near the end.
 function knit(f,m,mid){
   const g=new T.PlaneGeometry(1,1,32,48), p=g.attributes.position;
   const path=(u,v)=>{
     const theta=mid+u*.34+.043*sin(v*4.8+u*.7);
     const top=29.1+10.3*cos(theta/2.08*PI/2)**2, low=14.42;
     const q=Math.max(0,Math.min(PI,(v-.23)*PI/.44));
     const w=Math.sign(cos(q))*Math.abs(cos(q))**.6;
     const drop=v<.23?(1-v/.23)*(top/2+low/2-21.87):v>.67?(v-.67)/.33*(top/2+low/2-10+sin(3*u+.7)):0;
     const y=(top+low)/2+(top-low)*.5*Math.max(0,sin(q))**.6+.39-drop+.12*cos(10*u+v);
     const r=14.7+.084*(Math.max(y,low)-low)-w*(3.01+.18*cos(11*u+v*3)+.1*cos(17*u-v))+Math.max(0,v-.68)*2;
     return [sin(theta)*r,cos(theta)*r-.75,y];
   };
   for(let j=0;j<=48;j++)for(let i=0;i<=32;i++){
    const [x,z,y]=path(i/16-1,j/48); p.setXYZ(j*33+i,x/P,y/P,z/P);
   }
   g.computeVertexNormals();
   const cloth=api.mat(m).clone();cloth.side=T.DoubleSide;
   f.m('Draped knit',g,0,0,0,cloth);
   for(const t of [.93,.955,.996])line(f,'Knit hem',Array.from({length:24},(_,i)=>path(i/11.5-1,t)),.075,t===.93?'taupe':m);
   for(let i=0;i<15;i++){
    const [x,z,h]=path(i/7-1,1);
    f.r('Fringe',[x,z,h],[x+.14*sin(i),z-.12,h-1.17-.15*cos(i)],.061,m);
   }
 }
 const stand=(x,z,a,w,s,shift=39)=>at(x,z,26,a).place(s*(w/2+11),-shift,0);
 group('Bedroom01');
 book(stand(206.9,365,PI/2,70.5,-1).place(.36,4.78,0,-.11));
 glasses(stand(206.9,365,PI/2,70.5,1,28.8).place(3.5,4.23,2.77,.21));
 knit(at(210.6,434.2,0,.18),'oat',-1.21);
 group('Bedroom02');
 const b2=stand(121.2,151.2,PI,71.5,-1,39.5);
 clock(b2.place(4,1.7,0,.08));
 glasses(b2.place(-2.38,6.54,0,-.16));
 calendar(at(60,199,37.53,PI).place(13.4,.24,0,-.12));
 group('Bedroom03');
 phone(stand(316.9,116.9,-PI/2,71.5,-1).place(2.48,-1.45,0));
 glasses(stand(316.9,116.9,-PI/2,71.5,1).place(3.97,4.09,2.77,-.28));
 laptop(at(460,69.5,37.54,PI/2).place(16.15,1.28,0));
 group('Bedroom04');
 clock(stand(1036.5,124.5,PI/2,85,-1).place(4.6,2.88,0,-.15));
 glasses(stand(1036.5,124.5,PI/2,85,1).place(4.2,4.6,2.77,-.04));
 calendar(at(899,74,37.55,-PI/2).place(14.7,-.25,0,.11));
 group('Bedroom05');
 book(stand(1036.5,521.1,PI/2,84.5,-1).place(.97,4.76,0,.075));
 glasses(stand(1036.5,521.1,PI/2,84.5,1).place(-4.19,5.37,0,-.13));
 knit(at(1005,638.5,0,-.6),'sage',1.19);
}
