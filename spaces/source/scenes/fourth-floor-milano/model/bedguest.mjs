// A hotel-style guest alcove on the solid west partition, facing the entrance
// side of the room. Local +u runs north and +v towards the foot of the bed.
export function guestWall({group}, {local}) {
  const f=local(114.92,362.5,-Math.PI/2);
  f.b('Guest surround',0,.66,30.11,105.42,1.7,55.48,'woodDark',.15);
  for(const s of [-1,1]){
    const u=s*42.5;
    f.b('Travertine flank',s*43.82,2.05,30.07,17.31,1.1,55.11,'marble',.12);
    f.b('Floating tray',u,12.65,25.17,15.06,20.1,1.66,'woodTop',.35);
    f.b('Stiffener',u,9.26,23.4,13.5,13.36,1.88,'woodDark',.18);
    f.b('Service panel',u,2.77,33.14,8.1,.43,4.29,'oxide',.14);
    for(const side of [-1,1]){
      f.b('Switch',u+side*1.91,3.19,33.14,3.48,.42,3.42,'aluminium',.13);
    }
    // Small opal discs on offset wall arms rather than lamps on the tray.
    f.r('Wall anchor',u,2.56,48.27,u,4.04,48.27,3.68,'ink');
    f.r('Bronze neck',u,4.04,48.27,u,6.51,48.27,1.19,'brass');
    f.r('Opal lens',u,6.51,48.27,u,7.76,48.27,4.66,'light');
    f.r('Spun cap',u,7.76,48.27,u,8.09,48.27,1.31,'oxide');
  }
  // Single wide upholstered inset and two folded side edges.
  f.b('Guest bolster',0,3.87,34.24,69.41,4.72,40.17,'oat',2.11);
  for(const s of [-1,1]){
    f.b('Side welt',s*32.52,6.21,34.2,.17,.13,35.2,'seam',.063);
  }
  f.b('Piped top edge',0,6.21,51.75,65.16,.13,.16,'seam',.059);
  f.b('Cap shelf',0,2.31,58.33,105.42,4.69,1.01,'woodTop',.17);
  group('HighLights');
  // Low relief of a folded paper fan, cast in three shallow mineral tones.
  f.b('Float frame',0,.49,83.7,56.1,1.2,28.17,'woodDark',.12);
  f.b('Cotton ground',0,1.17,83.7,55,.26,27.08,'cream');
  for(let j=0;j<17;j++){
    const h=18.55-4.5*Math.cos(.32*j),u=(j-8)*2.18;
    f.b('Cast pleat',u,1.8,83.7,1.88,.21,h,['oat','linen','taupe'][j%3],.046).rotateY(-.53);
  }
  group('Bedroom01');
}
