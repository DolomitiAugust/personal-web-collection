// A three-part fan. Bend the upholstered geometry and its separate stitched
// welts through the same arc. The ends point towards each other and the TV.
export function sectional(api,frame,soft){
 const {group,P}=api;
 const room=group('WestLounge'), f=frame(407,388);
 const bays=[-.812,-.296,.258,.758];
 function arc(start,end,rise,depth,height,radius,name,material,roundness,fullness,lean=0){
   const w=radius*(end-start),middle=(start+end)/2,first=room.children.length;
   if(fullness)soft(f,0,name,0,0,rise,w,depth,height,material,roundness,0,0,0,fullness);
   else f.b(name,0,0,rise,w,depth,height,material,roundness);
   for(const o of room.children.slice(first)){
     // The build API shares stock boxes between objects.
     if(!fullness)o.geometry=o.geometry.clone();
     const g=o.geometry, p=g.attributes.position;
     for(let i=0;i<p.count;i++){
       const a=middle+p.getX(i)*P/radius;
       const r=radius+P*(p.getZ(i)+p.getY(i)*lean);
       p.setXYZ(i,-r*Math.cos(a)/P,p.getY(i),r*Math.sin(a)/P);
     }
     g.computeVertexNormals();g.computeBoundingSphere();
   }
 }
 for(let i=0;i<bays.length-1;i++){
   const a=bays[i]+.003,b=bays[i+1]-.003;
   // Slight asymmetry at the window leaves a lower, open end seat.
   arc(a+.019,b-.019,2.6,34.8,5.2,103.7,'Recessed fan base','ink',1.51);
   arc(a,b,8.1,45.8,6.4,102.5,'Radius deck','sofa',2.45,.42);
   arc(a,b,15.58,33.4,9.11,95.74,'Crescent seat','sofa',3.92,.81);
   arc(a,b,22.49,13.85,26.88,119.2,'Tailored outer roll','sofa',5.35,.7,.084);
   arc(a+.006,b-.006,28.4,9.38,i===2?15.7:19.41,109.21,'Inner feather back','sofa',4.19,.96,.187);
 }
 // Bolsters run along the radii of the two end segments.
 for(const [a,m] of [[-.691,'taupe'],[.646,'cushion']]){
   const dir=frame(407-98*Math.cos(a),388+98*Math.sin(a),Math.PI/2-a);
   soft(dir,Math.PI/2-a,'Loose wool lumbar',0,0,26.31,20.45,8.31,15.38,m,3.68,.185,-.12,0,1.34);
 }
}

// Paired tables. Wide shallow travertine bowl above a tapered core, and
// a smaller dark tray above a slim counterweighted cantilever.
export function coffeeBase(api){
 const {THREE:T,P,mesh,cyl}=api;
 const turn=(x,z)=>(name,m,rings,round=false)=>{
   const g=new T.LatheGeometry(rings.map(([r,h])=>new T.Vector2(r/P,h/P)),80);
   const {position:p,uv}=g.attributes;
   if(round)for(let i=0;i<p.count;i++)
     uv.setXY(i,.5+p.getX(i)*.91,.5+(p.getZ(i)+p.getY(i)*.31)*.91);
   mesh(name,g,m,x,z,0);
 };
 const stone=turn(369,390),tray=turn(385,366);
 stone('Inset foot','ink',[[0,.69],[14.4,.69],[14.57,1.06],[14.57,1.73],[0,1.73]]);
 stone('Turned stone core','marble',[[0,1.68],[15.34,1.68],[15.58,1.81],[15.6,2.05],
   [14.46,4.18],[12.61,8.04],[11.88,11.61],[11.97,12.82],[0,12.82]],true);
 cyl('Recessed gasket',369,390,13.07,11.46,.56,'ink');
 stone('Dished travertine','marble',[[0,13.29],[18.2,13.29],[21.05,13.7],[22.48,14.39],
   [22.83,15.26],[22.81,15.74],[22.46,16.08],[21.31,16.18],[19.23,16.18],[0,16.18]],true);
 tray('Weighted tray base','oxide',[[0,.68],[7.27,.68],[7.36,.9],[7.36,1.32],[6.94,1.61],[0,1.61]]);
 cyl('Tray column',385,366,11.68,.75,20.27,'ink');
 for(const h of [1.94,21.17])cyl('Machined collar',385,366,h,1.28,.77,'brass');
 tray('Spun metal lip','ink',[[0,21.58],[12.1,21.58],[13.35,21.83],[13.84,22.14],[13.88,22.95],
   [13.73,23.06],[13.53,22.93],[13.42,22.46],[13.14,22.29],[0,22.29]]);
 tray('Smoked oak inlay','woodTop',[[0,22.28],[13,22.28],[13,22.59],[0,22.59]],true);
}

export function mediaWall(api,frame){
 const f=frame(475.1,396,Math.PI/2);
 f.b('Flush mount',0,-.87,57,35,.6,16.81,'ink',.25);
 f.b('Display housing',0,.14,57,81.18,1.82,46.92,'black',.66);
 f.b('Flat screen',0,1.11,57.3,80.31,.22,45.39,'screen',.093);
 f.b('Brushed aluminium chin',0,1.26,34.1,80.42,.16,.43,'aluminium');
 f.b('Indicator',0,1.39,34.1,1.1,.08,.12,'light');
 // Wall ends at z=338 to the north. The side scribe clears the reveal.
 f.b('Panel shadow backing',24,-1.65,62.5,161,.54,125,'woodDark');
 for(const [lo,hi,m] of [[-56.5,-31,'plaster'],[-31,18,'plaster'],[18,52,'plaster'],[52,78,'woodPanel'],[78,104.5,'woodPanel']])
   f.b('Full-height media panel',(lo+hi)/2,-1.15,63.39,hi-lo-.22,.6,122.98,m,.075);
 f.b('Titanium termination',52,-.96,63.39,.29,.29,122.98,'ink',.064);
 // Concealed fixing spine, recessed push fronts and a single continuous cap.
 f.b('Wall suspension rail',11,8.73,16.51,129.9,19.42,12,'woodDark',.18);
 for(const i of [-1,1])f.b('Mitred return',11+64.66*i,9.42,16.54,.66,20.43,12.09,'woodPanel',.12);
 for(let i=0;i<4;i++)
   f.b('Push drawer',11+32.09*(i-1.5),18.96,16.32,31.91,1.15,11.39,'woodPanel',.14);
 f.b('Recessed grip line',11,18.48,22.26,128.57,.58,.55,'ink',.079);
 f.b('Continuous cap',11,9.46,23,130.5,20.86,1.03,'marble',.19);
 f.b('Acoustic fabric',0,12.5,25.48,49.26,5.63,3.99,'ink',1.9);
 f.b('Soundbar badge',0,15.34,25.54,1.7,.09,.33,'aluminium');
 for(const s of [-1,1])f.b('End grille',24.48*s,12.5,25.48,.43,3.1,1.9,'black',.21);
 f.b('Study in bronze base',58,9.2,24.26,12,6.5,1.52,'ink',.28);
 const {THREE:T,P,mesh}=api;
 for(const s of [-1,1]){
   const o=mesh('Interlocking bronze ellipse',new T.TorusGeometry(7.28/P,.82/P,10,64),
     s===1?'oxide':'ink',...f.p(58+s*1.98,9.2,32.72),Math.PI/2+s*.53);
   o.scale.x=.72;
 }
}
