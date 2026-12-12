// Fixed millwork in millimetres, measured from the same origin as the shell.
// Each face normal points into the room. The door leaves and window sashes
// stay in their own moving groups, independent of these fixed profiles.
const south=0,north=Math.PI,east=-Math.PI/2,west=Math.PI/2;
const rockers=[
 [3570,3824,south,'画室吸顶灯'],[8050,3824,south,'写作间吸顶灯'],
 [3721,5006,east,'客房吸顶灯'],[18934,4534,south,'梳妆间吸顶灯'],
 [18850,8034,south,'主卧吸顶灯'],[10020,9740,north,'厨房吸顶灯'],
 [14742,6198,south,'右厅吸顶灯'],[9076,6230,west,'左厅吸顶灯'],
 [12012,4140,west,'西走廊吸顶灯'],[18850,7914,north,'东走廊吸顶灯'],
 [775,5364,north,'卫浴 1 镜前灯'],[11740,2958,south,'卫浴 3 镜前灯'],
 [19852,5490,west,'卫浴 4 镜前灯'],[20160,8034,south,'卫浴 5 镜前灯']
];
export const switchLocations=rockers.map(([x,z,a,id])=>[x-11*Math.sin(a),z+11*Math.cos(a),1250,id]);

export function joinery({plan,P,box,group,mat}){
 const k=P/1000;
 function face(x,z,a){
  const c=Math.cos(a),s=Math.sin(a);
  return (name,u,v,y,w,d,h,m,r=0)=>box(name,24+k*(x+c*u-s*v),23.5+k*(z+s*u+c*v),y*k,w*k,d*k,h*k,m,r*k,a);
 }
 const ivory=mat('enamel').clone();
 ivory.name='Ivory rocker';
 ivory.color.set('#e5dfd2');ivory.roughness=.46;
 group('WallsUpper');
 for(const [x,z,a] of rockers){
  const b=face(x,z,a);
  b('Switch mounting shadow',0,1.6,1250,83,3.2,83,'slate');
  b('Ivory surround',0,5,1250,86,6,86,ivory,2.3);
  b('Rocker reveal',0,8.2,1250,72,1.2,71,ivory);
  b('Piano rocker',0,10,1250,68,5.5,67,ivory,1.9).rotateX(.048);
 }
 group('WallsLow');
 for(const [x,z,a] of [[4880,3824,south],[7810,3708,north],[1120,240,south],
    [9287,9840,west],[16450,6198,south],[17526,8250,west],[19032,6590,west]]){
  const b=face(x,z,a);
  b('Electrical outlet gasket',0,1.5,330,83,3.5,83,'slate');
  b('Outlet bezel',0,5.5,330,86,7,86,'enamel',2);
  b('Insert recess',0,9,330,66,1.4,67,'trim');
  b('Porcelain face',0,9.8,330,63,1.6,64,'cream');
  for(const sign of [-1,1]){
   b('Two pin aperture',sign*6.35,11,348,2.5,1.2,8.8,'oxide');
   b('Angled aperture',sign*10,11,313,2.7,1.2,8.8,'oxide').rotateZ(-sign*Math.PI/6);
  }
  b('Upper aperture',0,11,329,2.7,1.2,9.2,'oxide');
 }

 // The existing door lining projects 10.5 mm beyond the plaster. A thin
 // stepped architrave wraps its outer edge, outside the leaf sweep.
 for(const door of plan.doors){
  const [x,z]=door.center,a=door.axis==='x'?south:west,half=door.opening/2;
  const depth=door.kind==='double'?120:60;
  for(const side of [a,a+Math.PI]){
   const b=face(x,z,side);
   for(const [low,high] of [[0,930],[930,2120]]){
    group(low?'WallsUpper':'WallsLow');
    for(const sign of [-1,1]){
     b('Walnut door casing',sign*(half+7),depth+8,(low+high)/2,37,14,high-low,'woodPanel');
     b('Casing outer fillet',sign*(half+25),depth+8,(low+high)/2,3,9,high-low,'woodDark');
    }
   }
   b('Walnut casing head',0,depth+8,2132,door.opening+51,14,24,'wood');
   b('Casing head shadow',0,depth+8,2145,door.opening+53,9,2,'woodDark');
  }
 }

 // The stone nose extends the original sill by just 20 mm. Leave the
 // kitchen worktop and the short angled bay returns as drawn.
 group('WindowsLow');
 for(const id of ['upper_bed2','upper_bed3','upper_east','left_bed2','diagonal_bed1','diagonal_living','south_living','bay_center']){
  const p=plan.walls.windowPolygons.find(w=>w.id===id).points;
  const [[x,z],[X,Z]]=id.startsWith('upper_')?p.slice(2):
   ['south_living','bay_center'].includes(id)?p.slice(0,2):p.slice(1,3);
  const b=face((x+X)/2,(z+Z)/2,Math.atan2(Z-z,X-x)+Math.PI);
  const w=Math.hypot(X-x,Z-z)-5,h=id==='bay_center'?530:900;
  b('Honed sill lip',0,9.7,h+10.5,w,20.1,21,'trim',1.5);
  b('Sill shadow line',0,3.5,h-1.5,w-3,8,3,'seam');
 }

 // Recessed twin slots in the underside of the existing 2.646 m ceiling
 // border. Crossbars and the centre blade share the same plaster colour.
 group('HighLights');
 for(const [x,z,a,width] of [
  [7280,5306,0,1560],[12510,10230,west,1480],[14600,13202,0,930],
  [2470,3585,0,1040],[6900,3585,0,1150],[19940,4290,0,1150],
  [19650,8112,0,1260],[1985,7020,west,940],[12136,8130,west,860]
 ]){
  const b=face(x,z,a);
  b('Powder-coated slot frame',0,0,2644,width,69,4,'plaster');
  b('Air slot recess',0,0,2641.5,width-20,46,1.6,'oxide');
  b('Central vane',0,0,2640,width-15,9,3,'plaster');
  for(const s of [-1,1])b('Slot divider',s*width*.22,0,2640,6,48,3,'plaster');
 }
}
