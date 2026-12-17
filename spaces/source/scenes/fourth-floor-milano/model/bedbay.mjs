// The east pier stops just south of the bed. A sloped wool panel meets the
// travertine blade off-axis. Both are independent of the moving bay sashes.
export function bayWall({P,plan},{local,softCushion,books}) {
  const f=local(1088.856,521.1,Math.PI/2);
  f.b('Floating screen rail',-32,.61,29,122,1.22,52,'woodDark',.1);
  for(let j=0;j<4;j++)f.b('Matched smoked oak leaf',-77.75+30.5*j,1.66,29,30.31,.88,51.7,'woodPanel',.075);
  // Set the bottom forward for reading, with the upper seam tucked into the reveal.
  f.b('Sloping wool headrest',-9.8,4.88,36.4,76.68,2.38,32.8,'sofa',1.12).rotateX(-.086);
  f.b('Folded welt',-9.8,4.8,51,73.77,.13,.13,'seam',.05);
  f.b('Headwall base shim',-9.8,3.48,21.62,74.86,2.79,2.3,'wood',.15);
  f.b('Concealed track',-37.2,2.54,56.52,107,5.08,3.01,'oxide',.21);
  f.b('Washed canopy',-32,3.56,59.06,122,7.12,2.1,'woodTop',.25);
  f.b('Recessed aperture',-38,5.41,56.58,66.4,.85,1.17,'ink',.14);
  f.b('Warm linear diffuser',-38,5.97,56.58,65.4,.31,.59,'light',.12);
  // One long console and a shallow drop tray replace paired bedside chests.
  f.b('Concealed northern cleat',-71.7,3.76,20.9,32.74,3.36,5.27,'woodDark',.21);
  f.b('Console blade',-71.7,12.8,24.33,40.6,21.38,1.6,'woodTop',.35);
  f.b('Valet shelf apron',-71.7,22.69,22.76,40.37,1.32,1.54,'wood',.18);
  f.b('Recessed suede pad',-69,13.42,25.23,23.88,13.29,.2,'taupe',.08);
  f.b('Control plate',-57,2.37,36.2,9.14,.62,4.1,'ink',.13);
  for(const s of [-1,1]){
    f.b('Rocker',-57+2.16*s,2.81,36.2,3.96,.29,3.52,'aluminium',.085);
    f.b('Tactile marker',-57+2.16*s,2.97,35.36,1.1,.05,.13,'cream');
  }

  // The tower remains behind the mattress edge. The open shelves are
  // entirely outside the blanket drop, with a pocket under the lit shelf.
  f.b('Stone return reveal',29.32,1.07,62.48,.59,2.14,120.2,'ink');
  f.b('Vein cut monolith',47.21,1.72,62.48,35.19,3.44,120.2,'marble',.18);
  f.b('Oak edge to reveal',47.22,1.92,123.02,35.27,3.84,.88,'woodTop',.12);
  f.b('Shelf backing',55.69,3.89,33.57,17.69,.91,49.76,'woodPanel',.08);
  for(const side of [-1,1])f.b('Folded steel cheek',55.69+side*8.61,11.64,33.57,.45,14.6,49.76,'oxide',.065);
  for(const h of [9.19,25.37,46.22,57.95]){
    f.b('Pocket ledge',55.69,11.64,h,16.7,14.6,.97,'woodTop',.09);
  }
  f.b('Reading slot',55.69,13.85,45.38,14.55,1.52,.74,'ink',.05);
  f.b('Shelf diffuser',55.69,13.85,44.91,14.18,1.11,.23,'light',.07);
  for(let j=0;j<6;j++){
    const u=49.4+2.04*j,h=11.3+1.26*Math.sin(j*2);
    f.b('Book binding',u,11.86,9.68+h/2,1.91,9.4,h,['linen','taupe','oxide','sage'][j%4],.15);
    f.b('Book imprint',u,16.57,12.14,1.27,.05,.23,'brass');
  }
  books(1077.3,576.75,46.71,1.53,'oat');

  // Upholstered window seat and independent C-table. Seat top below the
  // 530 mm sill, return feet stop ahead of the angled window jambs.
  const seat=local(977.5,666.7);
  seat.b('Setback toe',0,0,2.03,80,26,4.06,'oxide',.27);
  seat.b('Storage shell',0,0,10.52,88,32,12.92,'woodPanel',.31);
  for(const s of [-1,1]){
    seat.b('Linen drawer',s*21.87,-16.4,10.21,43.44,.81,11.68,'wood',.2);
    seat.b('Push latch reveal',s*21.87,-16.02,16.42,43.54,.19,.58,'ink');
  }
  seat.b('Window rail',0,0,17.72,88.42,33.79,1.48,'woodTop',.3);
  seat.b('Daybed mattress',0,0,21.63,87.97,33.16,6.34,'oat',2.1);
  seat.b('Recessed seat welt',0,-16.5,22.36,83.95,.21,.17,'seam',.08);
  seat.b('Raised end panel',-45.33,0,24.18,2.24,33.6,40.33,'woodPanel',.62);
  softCushion(seat,'End cushion',-41.68,0,35.27,28.4,21.78,5.48,'linen',.68,-Math.PI/2,1.35);
  softCushion(seat,'Loose lumbar',-26.49,-.64,24.57,16.76,22.9,5.27,'taupe',.18,-.14);
  const table=local(1026,648.5);
  table.b('Travertine writing slab',0,0,33.7,31,27,1.9,'marble',.44);
  table.b('Console upright',13.32,0,17.05,1.33,23.35,31.43,'ink',.14);
  table.b('Counterweighted shoe',6.45,0,.71,16.66,23.35,1.42,'ink',.31);
  table.c('Reading base',10,6,35.22,3.19,1.14,'oxide');
  table.c('Reading stem',10,6,46.48,.32,21.47,'ink');
  table.r('Cantilever arm',10,6,57.1,6,-4.5,57.1,.35,'ink');
  table.c('Copper hinge',6,-4.5,56.93,.75,1.35,'brass');
  table.c('Spun graphite shade',6,-4.5,55.48,3.83,1.64,'ink',2.42);
  table.c('Opal pool',6,-4.5,54.46,3.37,.41,'light');

  // Dress all three parapets under the original 530 mm sill. The glass,
  // opening lights and their tracks remain in the original window groups.
  for(const [id,i,j] of [['bay_left',0,1],['bay_center',0,1],['bay_right',3,0]]){
    const poly=plan.walls.windowPolygons.find(w=>w.id===id).points;
    const [x,z]=poly[i],[X,Z]=poly[j],k=P/1000;
    const s=local(24+(x+X)*k/2,23.5+(z+Z)*k/2,Math.atan2(Z-z,X-x));
    const span=Math.hypot(X-x,Z-z)*k-.88;
    const n=id==='bay_center'?3:1;
    s.b('Bay shadow recess',0,-.14,13.78,span,.28,22.86,'oxide');
    for(let b=0;b<n;b++){
      s.b('Oak parapet apron',(b-(n-1)*.5)*span/n,-.48,13.67,span/n-.18,.4,22.23,'wood',.07);
    }
    s.b('Bay foot reveal',0,-.23,2.25,span,.46,.57,'ink');
    if(n===1)s.b('Angled sill nose',0,-.48,.5405*P,span,.96,.021*P,'trim',.07);
  }
}
