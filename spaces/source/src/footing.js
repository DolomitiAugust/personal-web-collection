// Use the floor finishes underfoot, independent of camera pitch and the
// mesh batches loaded for the view. Only a footfall needs a lookup.
// Drawing units, matching model/*: centre X/Z, width/depth, optional yaw.
const bathMats = [[56,370,16,14],[498,91,22,14],[568,89,22,14],[1035,269,16,18],[1011,366,28,16]];
const sharedBedrooms = [[121.2,144.2,94.5,115],[323.9,116.9,114,94.5]];
const coverings = {
  A: [
    [354,374,151,159],[742,504.5,148,142],[553,567,31,77],[1005,640,77,64,-.12],
    ...sharedBedrooms,[199.9,365,114,93.5],[1029.5,124.5,114,108],[1029.5,521.1,114,107.5],
    [91,349,18,17],[496,104,18,14],[568,96,17,14],[1026,274,20,14],[1011,366,28,16]
  ],
  B: [
    [368,389,152,184,-.157,true], // tufted ellipse
    ...sharedBedrooms,[176.4,362.5,114,90],[1017,178,108,114],[1025.8,521.1,120,122.5],
    ...bathMats
  ],
  C: [
    [350,387,136,110,.31],[750,553,176,132], // six igusa mats, ending before the engawa
    [163,355,90,118],[985,652,108,69],...bathMats
  ],
  D: [[353,360,132,149],[748,588,166,132],[977,519,45,137],...bathMats],
  E: [
    [353,369,134,156,-.18],[182,345,102,89],[93,127,93,102],
    [319,127,100,102],[997,161,105,102],[1010,519,102,120],...bathMats
  ]
};

function covered(areas,x,z) {
  for (const [cx,cz,w,d,a=0,oval] of areas) {
    const dx=x-cx, dz=z-cz;
    const c=Math.cos(a), s=Math.sin(a);
    const u=2*(dx*c+dz*s)/w, v=2*(dz*c-dx*s)/d;
    if (oval ? u*u+v*v<=1 : Math.abs(u)<=1 && Math.abs(v)<=1) return true;
  }
  return false;
}

// In survey millimetres. Follow the five porcelain pours in architecture.mjs,
// including the diagonal exterior and the two recesses at the east windows.
function porcelain(x,z) {
  if (x>=240 && x<=1740) return z>=5484 && z<=7264+(x-240)*773/1500;
  if (x>=9351 && x<=10642) return z>=249 && z<=3708;
  if (x>=10782 && x<=12012) return z>=249 && z<=2842;
  if (x>=19972 && x<=21832 && z>=4534 && z<=6114) return x<=21547 || z<=5929;
  return x>=19152 && x<=21832 && z>=6234 && z<=7914 && (x<=21547 || z>=6419);
}
// Honed marble strips from architectural-trim.mjs, centred on the wet doors.
const sills = [
  [11192,2900,617,128],[9294.7,3273,128,667],[1330,5424,617,128],
  [19587,7974,667,128],[19912,4944,128,617]
];

export function footing(edition,x,z) {
  const u=24+x*48.775, v=23.5+z*48.775;
  if (covered(coverings[edition],u,v)) return 'soft';
  // The base mesh is called "tiles" even for B–E, which use wood finishes.
  if (edition==='A' || porcelain(x*1000,z*1000) || covered(sills,x*1000,z*1000)) return 'stone';
  if (edition==='C' && u>=739.395 && u<=875.95 && v>=214.425 && v<=313.895) return 'stone';
  return 'wood';
}
