const {PI,sin,cos}=Math;
function range(api,f){
 // A freestanding cooker between two drawer chests. The cooker projects
 // beyond the worktops, leaving the brass towel rail clear.
 f.b('Tiled chimney breast',0,-14.73,63.9,88,1.25,127.8,'metro');
 for(const sign of [-1,1]){
  const u=sign*33.52;
  f.b('Toe recess',u,-1,2.6,20.87,23,5.2,'pine');
  f.b('Side chest',u,-.83,22.93,20.87,26.43,37.18,'sage');
  for(let i=0;i<3;i++){
   f.panel(u,12.84,10.75+i*12.4,20.83,12.34);
   f.grip(u,13.61,11.68+i*12.4,8.6);
  }
  f.b('Worktop',u,.17,42.47,20.92,28.5,2.05,'marble',.36);
  f.b('Upstand',u,-13.47,45.48,20.92,1.13,4.18,'marble',.24);
 }
 f.b('Shadow plinth',0,-1,3,44,26,6,'oxide');
 f.b('Ivory enamel cooker',0,.39,23.19,45.62,28.79,37.44,'enamel',.54);
 for(const x of [-21.16,21.16]){
  f.b('Corner pilaster',x,14.91,23.42,1.43,1.24,37.43,'brass',.31);
  for(const y of [5.89,40.26])f.b('Cap',x,15.1,y,2.2,1.72,1.9,'gilt',.3);
 }
 f.b('Warming drawer',0,15.03,8.12,39.5,.86,5.8,'ivory',.35);
 f.grip(0,15.51,8.1,12.4);
 f.b('Oven gasket',0,14.86,22.52,39.2,1,22.77,'oxide',.36);
 f.b('Gilt reveal',0,15.44,22.52,38.39,.46,21.91,'brass',.19);
 f.b('Oven door',0,15.75,22.52,37.64,.43,21.12,'ivory',.19);
 f.b('Baking window',0,16.05,21.44,30.21,.57,13.41,'smoke',.26);
 for(const h of [17.4,20.5,23.6])f.b('Shelf',0,16.36,h,28.86,.09,.14,'oxide');
 f.b('Insulated glazing',0,16.47,21.44,30.04,.14,13.15,'glass');
 f.grip(0,15.96,30,30.8);
 for(let i=-3;i<=3;i++){
  const x=i*5.76;
  f.front('Bezel',x,14.77,37.99,[[2,0],[2,.38],[1.69,.55],[0,.55]],'bronze');
  f.front('Knob',x,15.32,37.99,[[1.37,-.04],[1.51,.45],[1.39,1.43],[1.19,1.62],[0,1.62]],'brass');
  f.front('Ivory knob centre',x,16.93,37.99,[[0,0],[.69,0],[.61,.099],[0,.12]],'porcelain',24);
  f.b('Knob mark',x,16.96,38.87,.16,.055,.7,'oxide');
  for(let j=-2;j<=2;j++)f.b('Tick',x+2.33*sin(j*.59),14.81,37.99+2.33*cos(j*.59),.13,.09,.16,'oxide');
 }
 f.b('Cooking surface',0,.5,42.32,45.91,29.6,.96,'ebony',.25);
 for(const x of [-13.2,13.2])for(const v of [-6,7.38]){
  f.c('Gas ring',x,v,43.06,4,.53,'steel');
  f.c('Flame crown',x,v,43.43,3.55,.37,'oxide');
  f.lathe('Enamel burner cap',x,v,43.6,[[0,0],[2.53,0],[2.52,.15],[2.32,.26],[0,.27]],'cast',36);
  for(let i=0;i<24;i++){
   const a=i*PI/12;
   f.r('Gas port',x+2.72*sin(a),v+2.72*cos(a),43.613,x+3.49*sin(a),v+3.49*cos(a),43.613,.074,'black');
  }
  for(const j of [-1,1]){
   f.b('Cast iron trivet',x+j*5.81,v,43.49,.52,12.1,1.39,'oxide',.15);
   f.b('Cast iron trivet',x,v+j*5.81,43.49,11.29,.52,1.39,'oxide',.15);
   f.b('Finger',x+4*j,v,43.96,3.71,.72,.98,'oxide',.14);
   f.b('Finger',x,v+4*j,43.96,.72,3.71,.98,'oxide',.14);
  }
 }
 f.b('Plancha',0,.44,43.49,13.72,26.18,1.24,'oxide',.23);
 for(let i=-6;i<=6;i++)f.b('Grill rib',i,.44,44.21,.44,25.28,.28,'ebony');
 f.lathe('Casserole',-13.2,7.38,44.45,[[0,0],[4.7,0],[5.33,.59],[5.48,4.43],[5.23,4.64],[0,4.65]],'copper',36);
 f.lathe('Casserole lid',-13.2,7.38,49.08,[[5.64,0],[5.63,.31],[4.91,.53],[3.6,.8],[0,1.09]],'copper',36);
 f.c('Stem',-13.2,7.38,50.53,.41,.99,'brass');
 f.e('Knob',-13.2,7.38,51.07,1.91,1.91,.76,'ebony');
 for(const j of [-1,1])f.curve('Pan handle',[[-13.2+j*5,5.45,47.66],[-13.2+j*7,5.4,48.15],[-13.2+j*7,9.26,48.15],[-13.2+j*5,9.21,47.66]],.29,'brass');
 // Suspended pans are spun around their own front axes.
 f.grip(0,-13.91,76.68,75);
 for(const [x,R] of [[-29,4.8],[-16,5.7],[-3,4.66],[9,4],[23,6.68]]){
  f.curve('Hook',[[x,-12.65,75],[x,-12.93,76.87],[x,-12.46,77.47],[x,-11.7,77.09],[x,-11.33,74.17]],.17,'gilt');
  f.r('Pan stem',x,-11.47,74.62,x,-11.47,64.12,.38,'brass');
  // A rolled lip, a radiused shoulder and a recessed base, spun in one piece.
  const pan=f.front('Copper saute pan',x,-12.12,60.8,[
   [0,0],[R-.1,0],[R+.03,.11],[R+.04,.25],[R-.1,.38],[R-.18,1.61],
   [R-.32,1.97],[R-.59,2.24],[R-1,2.38],[R-1.32,2.38],[R-1.44,2.31],[0,2.31]
  ],'copper',48);
  const {position,uv}=pan.geometry.attributes;
  for(let i=0;i<position.count;i++)
   uv.setXY(i,position.getX(i)*api.P/14+.5,position.getY(i)*api.P/14+.5);
  for(const radius of [R-1.57,R-1.87])f.front('Turned foot',x,-9.81,60.8,
   [[radius-.09,0],[radius,.068],[radius+.09,0]],'bronze',48);
  f.front('Silvered lip',x,-11.99,60.8,[[R,.04],[R+.082,.05],[R+.06,.17],[R-.02,.21]],'steel',48);
  const y=60.8+R;
  f.b('Handle shoe',x,-11.21,y+.26,1.28,.61,1.74,'bronze',.22);
  for(const j of [-1,1])f.front('Peened rivet',x+j*.32,-10.91,y+.47,[[.125,0],[.1,.099],[0,.137]],'gilt',12);
  f.front('Suspension eye',x,-11.74,74.57,[[.39,0],[.69,0],[.71,.43],[.42,.43],[.39,0]],'bronze',24);
 }
 // Bell hood tiers follow the same half-section on both returns.
 const {THREE:T,P}=api,shape=new T.Shape();
 const path=[[-33,88],[-29,91],[-22,100],[-17,110],[-15,116],[-15,135.6],[15,135.6],[15,116],[17,110],[22,100],[29,91],[33,88]];
 path.forEach(([x,h],i)=>shape[i?'lineTo':'moveTo'](x/P,h/P));
 shape.closePath();
 const g=new T.ExtrudeGeometry(shape,{depth:23.9/P,bevelThickness:.29/P,bevelSize:.27/P,bevelSegments:2});
 g.clearGroups();api.mesh('Plaster bell hood',g,'ivory',...f.at(0,-13.88,0),f.a);
 for(const [h,w,d,t,k] of [[85.78,68,25.2,2.8,'ivory'],[87.2,69,26,.54,'gilt'],[88.32,68,25.3,1.86,'ivory'],[116.42,31.43,24.8,1,'gilt'],[133,33,26.4,3.6,'ivory']])f.b('Hood moulding',0,-1.35,h,w,d,t,k,.17);
 // A moulded plaster daisy and a little pressed brass centre.
 f.front('Relief bead',0,10.03,101.74,[[6.38,0],[6.41,.14],[6.18,.31],[5.93,.31],[5.68,.08],[5.61,0]],'ivory',40);
 for(let i=0;i<8;i++){
  const a=PI*i*.25;
  f.e('Petal',2.56*sin(a),10.18,101.74+2.56*cos(a),1.52,.72,4.42,'ivory').rotateZ(-a);
 }
 f.front('Rosette',0,10.17,101.74,[[1.27,0],[1.17,.33],[.72,.66],[0,.7]],'gilt');
 f.b('Grease filter',0,-2.34,84.24,46,20,.42,'bronze');
 for(let i=-7;i<=7;i++)f.b('Slat',i*2.61,-3.6,83.98,1.72,14,.17,'oxide');
 f.b('Range lamp',0,7.64,83.87,28,1.47,.46,'light');
}
function larder(f){
 f.b('Base',0,-1,2.4,69,25,4.8,'pine');
 f.b('Tall cold store',-18.31,-.93,65,33.71,27.96,122,'sage',.24);
 f.b('Crown',-18.31,-.13,126,34.7,29.66,2.5,'ivory',.32);
 for(const [h,t] of [[20,30],[62.5,54.6],[107.96,35.92]])f.panel(-18.31,13.72,h,33.54,t);
 for(const x of [-30,-6.67])for(const h of [13,26,43,82,98,116]){
  f.b('Hinge strap',x,14.51,h,3.2,.27,.88,'gilt',.08);
 }
 f.r('Fridge handle',-28.41,16.15,47,-28.41,16.15,73,.44,'brass');
 for(const h of [47,73])f.r('Socket',-28.41,14.29,h,-28.41,16.24,h,.54,'gilt');
 f.grip(-18.3,14.54,25,13);f.knob(-18.31,14.22,95);
 f.b('Pastry cabinet',17,-1,23,36.2,27.7,37.4,'sage');
 f.b('Pastry slab',17,.03,42.58,36.32,29.74,1.84,'marble',.36);
 f.b('Glazed brick',17,-14.41,80,36.2,.92,73,'metro');
 for(const x of [8,26]){
  f.panel(x,13.34,18.3,17.91,27);f.knob(x+(x<17?5:-5),14,27);
  f.panel(x,13.34,36.7,17.91,9.51);f.grip(x,14,36.7,7);
 }
 for(const h of [75.56,93.1,110.5]){
  for(const x of [2,32]){
   f.r('Shelf stay',x,-13.96,h-7,x,-2,h-.73,.31,'bronze');
   f.b('Anchor plate',x,-13.82,h-6,.98,.47,4.18,'brass',.17);
  }
  f.b('Plate shelf',17,-5.81,h,35.98,16.34,1.38,'walnut',.16);
  f.grip(17,1.73,h+2.84,29);
  for(const x of [2.5,31.5])f.c('Post',x,3.24,h+1.38,.31,2.92,'brass');
  for(const x of [9,24.8]){
   if(h===93.1)for(let i=0;i<3;i++)f.lathe('Stacked dish',x,-5.78,h+.72+i*1.48,[[0,0],[2.6,0],[3,.38],[4.7,1.12],[5.8,2.6],[5.52,2.64],[4.33,1.45],[2.48,.59],[0,.54]],'porcelain');
   else{
    f.lathe('Confit jar',x,-6,h+.7,[[0,0],[3.1,0],[3.93,1.41],[4.65,6.2],[4.52,8.5],[3.83,9.22],[3.95,10],[0,10]],x<11?'ivory':'powder');
    f.c('Glaze stripe',x,-6,h+10,3.91,.32,'bronze');
    f.c('Fitted lid',x,-6,h+11.21,4,1.11,'woodTop',3.73);
   }
  }
 }
 f.b('Work light',17,2.73,74.51,23,.91,.74,'light');
 f.b('Pastry board',17,3,44.13,26,16,1.26,'woodLight',.5);
 f.r('Rolling pin',9,5,46.23,25,5,46.23,1.47,'woodTop');
 f.r('Rolling pin axle',5,5,46.23,29,5,46.23,.58,'walnut');
}

function scullery(api,f,slope){
 // A splayed stone corner links the angled casement and the cooker run.
 const [X,Z]=f.at(44.5,14.4),join=593.25;
 const mitre=[[489.63,join],[X-(join-Z)*Math.tan(slope),join],f.at(44.5,-14.4),[489.63,610.6]];
 const boundary=mitre.map(([x,z])=>[(x-24)*1000/api.P,(z-23.5)*1000/api.P]);
 api.prism('Splayed return',boundary,.01,41.7/api.P,'sage');
 api.prism('Splayed counter',boundary,41.7/api.P,43.5/api.P,'marble');
 f.b('Sink plinth',0,-.6,2.38,87,24,4.76,'pine');
 f.b('Cupboard base',0,-.55,18.72,88.6,26.94,28.2,'sage');
 for(const s of [-1,1]){
  const u=s*31.66;
  f.b('Drainboard support',u,-.55,37.18,25.12,26.9,9.39,'sage');
  f.b('Drainboard',u,0,42.6,25.35,28.8,1.8,'marble',.41);
  f.panel(u,13.36,23.12,25.2,36.69);
  f.knob(u-s*8.21,14.11,36.51);
  f.panel(s*9.49,13.36,18.7,18.93,27.76);
  f.knob(s*3.57,14.11,25.76);
 }
 // Apron projects to the outside edge. The rim and floor leave an open well.
 f.b('Fireclay base',0,1.78,33.41,37.84,26.56,1.6,'porcelain',.63);
 f.b('Apron',0,13.81,38.34,37.92,2.73,11.34,'porcelain',1);
 for(let j=-10;j<=10;j++)f.b('Fluted apron',1.54*j,15.16,38.25,.64,.5,8.24,'porcelain',.23);
 f.b('Tap deck',0,-11.21,38.22,37.91,6.2,11.46,'porcelain',.67);
 for(const s of [-1,1])f.b('Basin cheek',17.65*s,1.89,38.49,2.57,22.51,10.82,'porcelain',.72);
 f.c('Drainer',0,2,34.26,1.39,.16,'bronze');
 f.c('Drain cap',0,2,34.39,.97,.17,'gilt');
 f.tap(0,-11.18,43.94,1.21);
 for(let i=0;i<7;i++)f.b('Drain rib',22+2.97*i,1,43.56,.41,17,.18,'ivory',.08);
 f.lathe('Blue rimmed dish',-31,-.83,43.5,[[0,0],[3,0],[3.51,.6],[5.69,1.33],[8.5,3.01],[8.18,3.43],[5.72,1.76],[3,.8],[0,.66]],'porcelain',36);
 f.lathe('Glaze line',-31,-.83,43.5,[[8.45,2.94],[8.56,3.16],[8.08,3.51],[7.73,3.19]],'powder',36);
 for(const [i,j] of [[0,0],[4,1],[-3.62,1],[-2,-3.47],[2,-3.47],[0,4.29]]){
  const h=46.07+.23*Math.hypot(i,j);
  f.e('Lemon',i-31,j-.83,h,3.89,4.25,3.77,'honey');
  f.e('Leaf',i-30.3,j-.83,h+1.8,1.89,.94,.38,'leaf');
 }
}
function laundry(api,frame){
 api.group('Laundry');
 const f=frame(462,559,PI/2);
 f.b('Cabinet back',0,-14.6,55,30.9,1.2,110,'ivory');
 for(const s of [-1,1])f.b('Painted stile',s*15.07,0,55,.91,29.65,110,'powder');
 f.b('Washer dryer',0,.1,20.84,29.2,29.1,41.64,'ivory',.66);
 f.front('Outer collar',0,14.62,17.78,[[11.92,0],[11.92,.47],[11.42,.88],[10.2,.88],[9.65,.66],[0,.65]],'bronze',48);
 f.front('Rubber seal',0,15.27,17.78,[[10.4,0],[10.14,.52],[9.48,.79],[8.54,.1],[0,.1]],'oxide',48);
 f.front('Drum',0,15.37,17.78,[[8.51,0],[8.32,.04],[0,.04]],'smoke',48);
 f.front('Viewing glass',0,15.37,17.78,[[8.61,.25],[8.2,.58],[6.6,.87],[3.2,1.05],[0,1.11]],'glass',48);
 f.b('Latch',10.24,15.74,17.78,1.25,.85,4.32,'ebony',.24);
 f.b('Washer instrument panel',0,14.71,36.7,27.78,.37,6.41,'enamel');
 f.front('Dial',0,14.91,36.68,[[2.12,0],[2.21,.42],[1.89,.97],[0,.97]],'gilt');
 f.b('Dial mark',0,15.92,38,.15,.1,1,'oxide');
 f.b('Wash programmes',8,14.97,36.66,9,.31,3.45,'ebony',.15);
 for(let i=-2;i<=2;i++)f.b('Wash indicator',8+i*1.42,15.15,36.61,.96,.07,.39,i<1?'readout':'steel');
 f.b('Soap drawer',-8.2,14.95,36.63,10,.46,4.71,'ivory',.16);
 f.b('Soap slot',-8.2,15.19,35.56,7.61,.09,.84,'oxide');
 for(const h of [43,66,88,109.5])f.b('Oak shelf',0,0,h,30,28,1.35,'woodTop',.2);
 for(const h of [43.68,66.68]){
  f.b('Wicker bin',0,1,h+8.38,26.78,23.8,16.76,'cane',.53);
  for(const y of [h+.68,h+16.1])f.b('Rattan rim',0,1,y,27.12,24.22,1.16,'woodLight',.37);
  f.b('Label frame',0,13,h+8.44,7.97,.49,3.58,'brass',.22);
  f.b('Linen label',0,13.27,h+8.44,7.21,.1,2.9,'ivory');
 }
 for(const j of [-1,1]){f.panel(j*7.34,13.47,98.66,14.55,19.78,'powder');f.knob(j*3.4,14.12,96)}
 const p=frame(470,584.5,PI/2);
 p.b('Utility base',0,-.77,20.65,19,21.61,41.3,'powder');
 p.panel(0,10.36,22,18.94,37,'powder');
 p.grip(0,11.16,35.6,8.8);
 p.b('Folding counter',0,-.4,42.32,19.45,23,2,'marble',.35);
 p.b('Brick niche',0,-11.23,62,19.1,1.32,39,'metro');
 for(let i=0;i<4;i++){
  const y=44.69+i*2.72;
  p.b('Fresh linen',0,2,y,15.2-i*.27,13,2.72,i%2?'linen':'stripe',1);
  p.b('Dobby',0,8.52,y-.3,13.2,.08,.31,'powder');
 }
 p.r('Mount',0,-11,77.55,0,-3,77.55,.61,'brass');
 p.c('Bulb socket',0,-3,78.06,1.23,1.47,'gilt');
 p.e('Opaline orb',0,-3,74.83,5.82,5.82,5.82,'light');
}
export function galley(api,frame,slope){
 api.group('Kitchen');
 range(api,frame(505,549.25,-PI/2));
 larder(frame(606.8,540.8,PI/2));
 scullery(api,frame(551,626,PI+slope),slope);
 laundry(api,frame);
}
