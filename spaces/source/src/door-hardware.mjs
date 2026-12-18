// All dimensions here are millimetres. doors.js partitions a merged mesh by
// its open pose. Fixed jamb components live in Walls*, moving parts in Doors*.
// Each handle stays inside the 65 mm selection envelope of the original lever.
const finishes={
 // Leaf, lining, stop, collar, grip, grip half-height and half-depth, profile.
 A:['wood','wood','woodDark',0xb99763,0x322e29,10,10,1],
 B:['enamel','wall','oxide',0x938374,0x605850,6,10,.5],
 C:['woodPanel','woodLight','wood',0x544738,0xaf8054,11,9,.85],
 D:['woodPanel','wood','woodDark',0xb28c51,0x4a362a,8,10,.66],
 E:['ivory','ivory','gilt',0xc3995c,0xa57a42,9,9,1]
};

// A swept section with a rounded or flattened cross-section. The lathed
// steps specify the shoulder, neck, grip and eased tip without CSG or decals.
function turn(T,axis,profile,power=1,sides=12){
 const xyz=[],uv=[],indices=[],curve=x=>Math.sign(x)*Math.abs(x)**power;
 for(const [j,[offset,rx,rz=rx,rise=0]] of profile.entries()){
  for(let i=0;i<sides;i++){
   const a=2*Math.PI*i/sides;
   xyz.push((rx*curve(Math.cos(a))-rise)/1000,offset/1000,rz*curve(Math.sin(a))/1000);
   uv.push(i/sides,offset/100);
   if(j){
    const p=(j-1)*sides+i,q=(j-1)*sides+(i+1)%sides;
    indices.push(p,p+sides,q,q,p+sides,q+sides);
   }
  }
 }
 for(let i=1,end=(profile.length-1)*sides;i<sides-1;i++){
  indices.push(0,i,i+1,end,end+i+1,end+i);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setIndex(indices);
 if(axis==='x')geo.rotateZ(-Math.PI/2);
 if(axis==='z')geo.rotateX(Math.PI/2);
 geo.computeVertexNormals();
 return geo;
}

export function fitDoors({THREE:T,edition,plan,group,box,mesh,P}){
 const [panel,lining,stop,metal,grip,r,d,form]=finishes[edition];
 const french=edition==='E',song=edition==='D',italian=edition==='B';
 // The runtime recognises 'ink' as hardware, irrespective of the alloy.
 const finish=(color,metalness,roughness)=>new T.MeshStandardMaterial({name:'ink',color,metalness,roughness});
 const alloy=finish(metal,.76,french?.3:.39);
 const handle=finish(grip,edition==='C'||song?.08:italian||french?.7:.33,edition==='C'?.52:.35);
 const unit=P/1000,X=x=>24+unit*x,Z=z=>23.5+unit*z;
 const rose=italian?[[21,19,19],[22,21,21],[25,21,21],[26,19,19]]:
  french?[[21,21,37],[22,23,39],[24,23,39],[25,20,36],[26,19,35],[27,16,32]]:
  [[21,23],[22,25],[25,25],[26,23],[27,20]];
 const gripProfile=french?
  [[-118,4],[-116,8],[-108,11],[-96,11],[-77,8],[-43,6],[-29,7],[-20,10],[-10,9],[5,9],[9,5]]:
  [[-118,r*.5,d*.5,song?6:0],[-116,r*.9,d*.9,song?5:0],[-109,r,d,song?4:0],
   [-58,r,d],[-22,r*.91,d*.91],[3,r,d],[7,r*.85,d*.85],[9,r*.5,d*.5]];
 const lever=turn(T,'x',gripProfile,form);
 const pivot=turn(T,'y',[[-48,4],[-46,6.5],[-18,6.5],[-17,5.5],[-16,6.5],[16,6.5],
  [17,5.5],[18,6.5],[46,6.5],[48,4]],1,10);
 const mirror=(profile,s)=>s===1?profile:profile.slice().reverse().map(([a,...b])=>[-a,...b]);
 const roses=[-1,1].map(s=>({
  plate:turn(T,'z',mirror(rose,s),italian||song?.5:1,16),
  hub:turn(T,'z',mirror([[26,14],[28,14],[29,12],[30,10],[34,10],[36,8],[53,8]],s)),
  key:turn(T,'z',mirror([[21,12],[22,14],[25,14],[26,12]],s),1,10)
 }));
 const levels=[['Low',12,930],['Upper',930,2057]];
 for(const door of plan.doors){
  const [x,z,u,v]=door.span,along=door.axis==='x',rot=along?0:Math.PI/2;
  const n=door.opening,double=door.kind==='double',slider=door.kind==='sliding';
  const depth=double?240:120,xc=(x+u)/2,zc=(z+v)/2;
  const line=(name,dx,y,w,d,h,m,offset=0)=>box(name,X(xc+(along?dx:-offset)),Z(zc+(along?offset:dx)),y*unit,w*unit,d*unit,h*unit,m,0,rot);
  group('WallsUpper');
  line('Lintel',0,2460,n,depth,680,'wall');
  line('Door header',0,2095,n,depth+2,50,lining);
  const [l,t,rgt,b]=door.swingExtents;
  const sign=along?(b-z>z-t?1:-1):(rgt-x>x-l?1:-1);
  const face=(along?sign:-sign);
  const rebate=slider?7:double?31:41;
  const edge=face*depth/2;
  const seat=edge-face*23;
  // Shorter returns on the hinge face clear the rotating leaf corners.
  for(const s of [-1,1]){
   const hinge=door.hinges.some(([a,b])=>(along?a-xc:b-zc)*s>0);
   const gap=hinge?21:0;
   for(const [level,lo,hi] of [['Low',0,930],['Upper',930,2070]]){
    group('Walls'+level);
    const height=hi-lo,y=(lo+hi)/2;
    if(slider){
     line('Slider receiver',s*(n-rebate)/2,y,rebate,depth+2,height,lining);
     for(const dir of [-1,1])line('Brush seal',s*(n/2-12),y,10,6,height,'oxide',dir*48);
    }else{
     line('Lining',s*(n-rebate)/2,y,rebate,depth-21,height,lining,-face*11.5);
     line('Pivot rebate',s*(n/2-(rebate-gap)/2),y,rebate-gap,24,height,lining,edge-face*11);
     line('Door stop',s*(n/2-rebate-6),y,12,14,height,stop,seat-face*7);
     line('Compression seal',s*(n/2-rebate-5),y,8,1.8,height,'ink',seat+face*.9);
    }
    if(!italian)for(const side of [-1,1]){
     line('Jamb casing',s*(n/2+5),y,32,8,height,lining,side*(depth/2+4));
     if(french||song)line('Casing bead',s*(n/2+15),y,5,4,height,stop,side*(depth/2+10));
    }
   }
   if(!hinge&&!slider){
    line('Strike plate',s*(n/2-rebate-1.5),1018,3,35,146,alloy,edge-face*13);
    line('Strike pocket',s*(n/2-rebate-3.4),1020,.9,16,29,'ink',edge-face*7);
   }
  }
  if(!italian)for(const side of [-1,1]){
   line('Casing header',0,2086,n+42,8,32,lining,side*(depth/2+4));
   if(french||song)line('Casing bead',0,2096,n+42,4,5,stop,side*(depth/2+10));
  }
  if(slider){
   for(const side of [-1,1]){
    group('WallsLow');
    line('Flush sliding track',0,4,n-14,10,8,'oxide',side*24.5);
    group('WallsUpper');
    line('Overhead guide',0,2067,n-14,45,6,stop,side*24.5);
   }
   for(let i=0;i<2;i++){
    const dx=(i?.218:.252)*n,side=i?1:-1,offset=side*24.5,w=n*.487;
    for(const [level,lo,hi] of [['Low',12,930],['Upper',930,2064]]){
     group('Doors'+level);
     line('Reeded glass',dx,(lo+hi)/2,w-50,16,hi-lo,'frost',offset);
     for(const j of [-1,1]){
      line('Slider stile',dx+j*(w/2-17),(lo+hi)/2,34,40,hi-lo,'ink',offset);
      line('Glazing bead',dx+j*(w/2-36),(lo+hi)/2,5,22,hi-lo,alloy,offset);
     }
    }
    group('DoorsLow');line('Sliding shoe',dx,37,w,40,50,'ink',offset);
    group('DoorsUpper');line('Top rail',dx,2041,w,40,46,'ink',offset);
    // Flush pulls are on the two OUTSIDE faces, clear of the bypass gap.
    const pull=dx-.37*w;
    line('Finger plate',pull,1100,20,4,242,alloy,offset+side*10);
    for(const y of [1006,1194])line('Pull standoff',pull,y,14,18,19,alloy,offset+side*21);
    line('Sliding pull',pull,1100,16,9,213,handle,offset+side*30);
   }
   continue;
  }
  line('Head stop',0,2063,n-2*rebate-24,14,14,stop,seat-face*7);
  door.hinges.forEach(([hx,hz],i)=>{
   const L=door.swingRadii[i]-14;
   const dir=(along?hx<xc:hz<zc)?1:-1;
   const theta=(double?66:n<800?72:77)*Math.PI/180;
   const tx=along?dir*Math.cos(theta):sign*Math.sin(theta),tz=along?sign*Math.sin(theta):dir*Math.cos(theta);
   const angle=Math.atan2(tz,tx);
   const pt=(a,b,h)=>[X(hx+a*tx-b*tz),Z(hz+a*tz+b*tx),h*unit];
   const local=(name,a,b,y,w,d,h,m,rad=0)=>box(name,...pt(a,b,y),w*unit,d*unit,h*unit,m,rad*unit,angle);
   for(const [level,lo,hi] of levels){
    group('Doors'+level);
    // Use one continuous grain origin across the 930 mm cutaway. A round
    // over on the cut would show up as a horizontal seam in the closed leaf.
    const leaf=local('Flush door',(L+4)/2,0,(lo+hi)/2,L-10,42,hi-lo,double?'woodDark':panel);
    const g=leaf.geometry=leaf.geometry.clone(),{position,uv}=g.attributes;
    for(let q=0;q<position.count;q++){
     const grain=position.getY(q)*(hi-lo)+(hi+lo)*.5;
     uv.setXY(q,grain/1630,position.getX(q)*(L-10)/930+hx/2700);
    }
    // All face inlays stay inside the animated panel's 23 mm half-depth.
    if(!double)for(const s of [-1,1]){
     const face=(label,u,h,w,t,m)=>local(label,u,s*21.55,h,w,1.75,t,m);
     if(french||song){
      for(const inset of (french?[114,133]:[105])){
       const offset=inset===133?19:0;
       const bottom=(lo===12?135:1088)+offset,top=(lo===12?822:1942)-offset;
       const trim=french?(inset===114?'wallEdge':'ivory'):'woodDark';
       const bead=french?10:7;
       for(const j of [-1,1]){
        face('Panel bead',L/2+j*(L/2-inset),(top+bottom)/2,bead,top-bottom+bead,trim);
        face('Panel rail',L/2,j===1?top:bottom,L-2*inset-bead,bead,trim);
       }
      }
     }else if(edition==='C'){
      for(const j of [1,2,3])face('Matched board joint',L*j/4,(lo+hi)/2,2,hi-lo,'woodDark');
     }else if(edition==='A'){
      face('Walnut lipping',L-17,(lo+hi)/2,9,hi-lo,'woodDark');
     }
    }
    local('Door edge',L-1.8,0,(lo+hi)/2,2.4,41.6,hi-lo,stop);
    for(const y of level==='Low'?[222]:[1080,1840]){
     group('Walls'+level);
     mesh('Rebated hinge barrel',pivot,alloy,...pt(0,0,y),angle);
     group('Doors'+level);
     local('Hinge leaf',10,0,y,14,13,30,alloy);
    }
   }
   local('Mortise lock face',L-.55,0,1016,1.3,22,148,alloy);
   local('Latch socket',L+.18,0,1020,.38,16,26,'ink');
   local('Latch bevel',L+.38,0,1020,.34,12,20,'steel');
   for(const y of [951,1081])local('Slotted fixing',L+.21,0,y,.43,4.2,1.4,'ink');
   for(const [j,s] of [-1,1].entries()){
    const p=L-74,{plate,hub,key}=roses[j];
    mesh('Rosette',plate,alloy,...pt(p,0,1020),angle);
    mesh('Lever stem',hub,alloy,...pt(p,0,1020),angle);
    mesh('Lever',lever,handle,...pt(p,53*s,1020),angle);
    mesh('Escutcheon',key,alloy,...pt(p,0,960),angle);
    local('Privacy spindle',p,27*s,960,17,3,5,'ink');
   }
  });
 }
}
