// Plan coordinates, 48.775 units/m. Both the geometry and the walking
// barriers use the same fixed panes and service returns. The tray is walkable.
export const wetRooms = [
  {
    name:'Bath01', wc:[57,337,-Math.PI/2,35.71], mat:[56,370,16,14],
    // The south edge follows the diagonal parapet, not the tray's bounding box.
    floor:[[71.8,354],[108.8,354],[108.8,402],[83,402],[71.8,396.2]],
    back:[106,378,Math.PI/2,-24,24,2.83], drain:[16,28],
    // The short screen across the north side used to meet the WC.
    // Run the pane along the tray so it can be entered from the north.
    glass:[[72.2,394.5,72.2,364.5]]
  },
  {
    name:'Bath02', wc:[522,117,Math.PI/2,543.05], mat:[498,91,22,14],
    floor:[[480.35,50.2],[489.6,50.2],[489.6,35.7],[543,35.7],[543,81],[480.35,81]],
    back:[511,39,0,-21.4,32,3.32], low:true, drain:[20,36],
    glass:[[543,80.6,516,80.6]]
  },
  {
    name:'Bath03', wc:[590,106,Math.PI/2,609.87], mat:[568,89,22,14],
    floor:[[549.95,35.7],[609.8,35.7],[609.8,79],[549.95,79]],
    back:[583,41,0,-33,26.8,5.32], low:true, drain:[16,32],
    glass:[[609.8,78.6,585.6,78.6]]
  },
  {
    // Leave the A47 door sweep clear of the mat's northwest corner.
    name:'Bath04', wc:[1026,299,Math.PI,321.69], mat:[1035,269,16,18],
    floor:[[1044.9,244.75],[1088.8,244.75],[1088.8,308.4],[1044.9,308.4]],
    back:[1064,256,0,-8.5,24.8,11.32], drain:[15.5,46],
    glass:[[1088.8,308,1045.3,308],[1045.3,307.68,1045.3,280.7]]
  },
  {
    name:'Bath05', wc:[1067,392,Math.PI/2,1088.84,1], mat:[1011,366,28,16],
    floor:[[1045.1,327.65],[1074.9,327.65],[1074.9,336.7],[1088.8,336.7],[1088.8,378.4],[1045.1,378.4]],
    back:[1064,330,0,-18.8,10.9,2.41], drain:[15,28],
    glass:[[1088.8,378,1045.5,378]]
  }
];

export const wetRoomBarriers = wetRooms.flatMap(({wc,glass,back}) => {
  const [x,z,a,wall,side=-1]=wc, [px,pz,angle,left,right,depth]=back;
  const gap=Math.abs(wall-(a===Math.PI?z:x));
  const mid=(left+right)/2, front=(1.6-depth)/2;
  return [
    [x+(gap-16.2)*Math.sin(a)/2,z-(gap-16.2)*Math.cos(a)/2,19.8,gap+16.2,a],
    [x+(gap+14.7)*Math.sin(a)/2+2.5*side*Math.cos(a),
      z-(gap+14.7)*Math.cos(a)/2+2.5*side*Math.sin(a),25,gap-14.7,a],
    [px+mid*Math.cos(angle)-front*Math.sin(angle),pz+mid*Math.sin(angle)+front*Math.cos(angle),
      right-left,depth+1.6,angle],
    ...glass.map(([x,z,u,v])=>[(x+u)/2,(z+v)/2,Math.abs(u-x)||.64,Math.abs(v-z)||.64])
  ];
});
