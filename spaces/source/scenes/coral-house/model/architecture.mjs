// Millimetre shell and openings, sourced from the fourth-floor drawing.
export function architecture({THREE,plan,group,box,prism,rod,ball,cyl,P}){
 const {footprint,doors,windows,walls}=plan;
 const X=v=>24+v*P/1000,Z=v=>23.5+v*P/1000;
 const pi=Math.PI, low=.93, ceil=2.8, split=.93, rail=2.12;
 group('Floor');
 prism('Slab',footprint,-.158,-.012,'foundation');
 const t=prism('Porcelain',footprint,-.012,0,'tiles');
 const a=t.geometry.attributes, v=a.position;
 for(let i=0;i<v.count;i++)a.uv.setXY(i,v.getX(i)/1.5,v.getZ(i)/1.5);
 const damp=[
 [[240,5484],[1740,5484],[1740,8037],[240,7264]],
 [[9351,249],[10642,249],[10642,3708],[9351,3708]],
 [[10782,249],[12012,249],[12012,2842],[10782,2842]],
 [[19972,4534],[21832,4534],[21832,5929],[21547,5929],[21547,6114],[19972,6114]],
 [[19152,6234],[21547,6234],[21547,6419],[21832,6419],[21832,7914],[19152,7914]]];
 for(const p of damp){const m=prism('Wet room porcelain',p,0,.003,'wetTiles'),a=m.geometry.attributes;
 for(let i=0;i<a.position.count;i++)a.uv.setXY(i,a.position.getX(i)/.6,a.position.getZ(i)/.6);}
 function inside(x,z){
   let yes=false;
   for(let i=0,j=footprint.length-1;i<footprint.length;j=i++){
    const [a,b]=footprint[i],[u,v]=footprint[j];
    if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)yes=!yes;
   }
   return yes;
 }
 function skirting(p){
   group('WallsLow');
   for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[u,v]=p[(i+1)%p.length];
    const dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
    if(Math.max(z,v)>13860||len<420||![-1,1].every(k=>inside((x+u)*.5+20*k*dz/len,(z+v)*.5-20*k*dx/len)))continue;
    box('Recessed oak base rail',X((x+u)*.5),Z((z+v)*.5),P*.034,(len-3)*P/1000,.024*P,.068*P,'wood',.09,Math.atan2(dz,dx));
   }
 }
 function wall(n,p){skirting(p);group('WallsLow');prism(n,p,0,low,'wall');group('WallsUpper');prism(n,p,low,ceil,'wall');}
 for(const key of ['exterior','interior','tv','core','columns'])for(const [x,z,x1,z1] of walls[key])wall(key,[[x,z],[x1,z],[x1,z1],[x,z1]]);
 for(const {group:k,points} of walls.polygons)wall(k,points);
 for(const w of windows){
   if(w.infilled)continue;
   const [x,z,xx,zz]=w.centerline,ang=Math.atan2(zz-z,xx-x),c=Math.cos(ang),s=Math.sin(ang);
   const points=walls.windowPolygons.find(v=>v.id===w.id).points;
   const wet=/bath|suite/.test(w.id),bay=w.id.startsWith('bay'),sill=wet?1.35:bay?.53:.9,top=2.39;
   const len=Math.hypot(xx-x,zz-z)/1000,div=Math.max(1,Math.round(len/.9));
   const b=(name,offset,h,width,d,height,m,side=0)=>box(name,X((x+xx)/2)+P*(offset*c-side*s),Z((z+zz)/2)+P*(offset*s+side*c),h*P,width*P,d*P,height*P,m,0,ang);
   skirting(points);group('WallsLow');prism('Parapet',points,0,Math.min(sill,low),'wall');
   group('WallsUpper');if(sill>low)prism('Privacy parapet',points,low,sill,'wall');
   prism('Window head',points,top,ceil,'wall');
   group(wet?'WindowsUpper':'WindowsLow');
   prism('Sill',points,sill,sill+.021,'trim');
   b('Base profile',0,sill+.043,len,.079,.044,'ink');
   group('WindowsUpper');
   b('Head profile',0,top-.023,len,.079,.046,'ink');
   for(let j=0;j<=div;j++)b('Mullion',(j/div-.5)*(len-.04),(sill+top)/2,.04,.064,top-sill,'ink');
   b('Transom',0,top-.34,len,.060,.035,'ink');
   b('Glazing',0,(sill+top)/2,len-.035,.012,top-sill-.06,wet?'frost':'glass');
   if(len>1.2){b('Handle',-.062,1.27,.014,.025,.14,'chrome',.055);b('Window latch',-.062,1.34,.027,.05,.025,'chrome',.036);}
 }
 for(const door of doors){
   const [x,z,u,v]=door.span,along=door.axis==='x',rot=along?0:pi/2,depth=door.kind==='double'?.24:.12;
   const n=door.opening/1000,xc=X((x+u)/2),zc=Z((z+v)/2);
   const line=(label,dx,y,w,d,h,m,offset=0)=>box(label,xc+(along?dx:-offset)*P,zc+(along?offset:dx)*P,y*P,w*P,d*P,h*P,m,0,rot);
   group('WallsUpper');line('Lintel',0,(ceil+rail)/2,n,depth,ceil-rail,'wall');
   for(const s of [-1,1]){
     group('DoorsLow');line('Timber lining',s*(n/2-.021),low/2,.042,depth+.021,low,'wood');
     group('DoorsUpper');line('Timber lining',s*(n/2-.021),(low+rail)/2,.042,depth+.021,rail-low,'wood');
   }
   line('Door header',0,rail-.025,n,depth+.022,.05,'wood');
   if(door.kind==='sliding'){
    for(let i=0;i<2;i++){const dx=(i===1?.218:.252)*n,offset=(i-.5)*.049,w=n*.487;
      for(const [g,lo,hi] of [['DoorsLow',.012,split],['DoorsUpper',split,rail-.055]]){
       group(g);line('Reeded glass',dx,(lo+hi)/2,w-.05,.016,hi-lo,'frost',offset);
       for(const j of [-1,1])line('Slider stile',dx+j*(w/2-.017),(lo+hi)/2,.034,.04,hi-lo,'ink',offset);
      }
      group('DoorsLow');line('Sliding shoe',dx,.036,w,.04,.062,'ink',offset);
      group('DoorsUpper');line('Top rail',dx,rail-.082,w,.04,.046,'ink',offset);line('Sliding pull',dx-.37*w,1.10,.019,.07,.25,'ink',offset);
    }continue;
   }
   const [l,t,r,b]=door.swingExtents;
   const sign=along?(b-z>z-t?1:-1):(r-x>x-l?1:-1);
   door.hinges.forEach(([hx,hz],i)=>{
     const L=door.swingRadii[i]/1000-.014;
     const alongSign=along?(hx<(x+u)/2?1:-1):(hz<(z+v)/2?1:-1);
     const theta=(door.kind==='double'?66:door.opening<800?72:77)*pi/180;
     const tx=along?alongSign*Math.cos(theta):sign*Math.sin(theta),tz=along?sign*Math.sin(theta):alongSign*Math.cos(theta);
     const angle=Math.atan2(tz,tx);
     const local=(name,dx,dy,z,w,d,h,k,rad=0)=>box(name,X(hx)+P*(dx*tx-dy*tz),Z(hz)+P*(dx*tz+dy*tx),z*P,w*P,d*P,h*P,k,rad*P,angle);
     for(const [g,lo,hi] of [['DoorsLow',.012,split],['DoorsUpper',split,rail-.063]]){
       group(g);local('Flush door',L/2,0,(lo+hi)/2,L,.042,hi-lo,door.kind==='double'?'woodDark':'wood',.001);
       local('Door edge',L-.015,0,(lo+hi)/2,.022,.044,hi-lo,'woodDark');
     }
     for(const s of [-1,1]){local('Rosette',L-.074,.027*s,1.02,.045,.017,.06,'ink',.005);
     local('Lever',L-.121,.053*s,1.02,.130,.019,.019,'ink',.006);
     local('Lever stem',L-.074,.04*s,1.02,.021,.04,.021,'ink',.005);}
   });
 }
 // The exposed cornice and pendants can be toggled with the upper envelope.
 group('HighLights');
 for(const [x,z] of [[141,93],[365,136],[180,344],[995,143],[970,535],[540,562],[410,252],[794,368],[345,365],[770,506]]){
   cyl('Black ceiling rose',x,z,135,8.6,2.3,'ink');cyl('Opal diffuser',x,z,133.6,8.2,1.4,'light');
 }
 for(const [x,z,h,r] of [[544,420,86,11],[544,391,91,7],[544,449,94,6.5],[778,631,90,8]]){
   cyl('Canopy',x,z,135,3.8,2,'ink');rod('Textile cord',[x,z,h+r],[x,z,135],.17,'ink');
   cyl('Pendant fitting',x,z,h+r,1.8,3,'brass');ball('Opal pendant',x,z,h,2*r,2*r,2*r,'light');
 }
}
