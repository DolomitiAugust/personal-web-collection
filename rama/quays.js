// Local chart coordinates in metres. The existing district builder takes
// kilometres and curves the surfaces around Rama's axis.
const m=.001, crest=87, street=67;
const basalt=0x293237,iron=0x47515a,nickel=0x808886,bronze=0xb08a54;
const chalk=0xe4dfcd,edge=0xf1ebd7,kick=0x978e7b;
const slate=0x668b9f,blue=0x496b7f;

// On the inner face, pale steps lie between two smooth blue ramps
// (22-73, 23-02 and 23-40). The flight count and finishes are inferred.
// Station zero is the outer face of the dyke on either side of the island.
function approach({face},side){
  const p=(u,s,h)=>[u*m,side*(1.5-s*m),h*m];
  const panel=(c,points)=>face(c,side<0?points:points.reverse());
  function lane(c,l,r,s,t,h,k=h){
    panel(c,[p(l,s,h),p(r,s,h),p(r,t,k),p(l,t,k)]);
  }
  const half=2.7,span=8.1,base=street+.045;
  const drop=(crest-base)/100;
  function section(s,t,h,k){
    for(const d of [-1,1]){
      // One deep casting along each exposed side. A polished bevel folds
      // over its upper edge. Ramps remain clear from top to bottom.
      const at=(a,b,w,z=0)=>p(d*w,a,b+z);
      function rim(c,w,z,v,y){
        const pair=[at(s,h,w,z),at(s,h,v,y),at(t,k,v,y),at(t,k,w,z)];
        panel(c,d===1?pair:pair.reverse());
      }
      rim(nickel,half,0,half+.07,0);
      rim(blue,half+.07,0,half+.22,0);
      rim(slate,half+.22,0,span-.32,0);
      rim(blue,span-.32,0,span,0);
      rim(iron,span,0,span+.04,.092);
      rim(bronze,span+.04,.092,span+.11,.096);
      rim(nickel,span+.11,.096,span+.28,.092);
      rim(iron,span+.28,.092,span+.36,.02);
      rim(basalt,span+.36,.02,span+.36,-.22);
      rim(bronze,span+.36,-.22,span+.36,-.27);
      const edge=[at(s,h,span+.36,-.27),at(s,street-.3,span+.36),
        at(t,street-.3,span+.36),at(t,k,span+.36,-.27)];
      panel(iron,d===1?edge:edge.reverse());
    }
  }
  let station=10.92,level=crest;
  for(let flight=0;flight<4;flight++){
    // Four 16 m runs, with a level landing at each joint.
    section(station,station+16,level,level-25*drop);
    for(let j=0;j<25;j++){
      const s=station,h=level;
      station+=.64;level-=drop;
      lane(j%3===1?0xd6cfbc:chalk,-half,half,s,s+.58,h);
      lane(edge,-half,half,s+.58,s+.63,h);
      lane(chalk,-half,half,s+.63,station,h,h-.008);
      lane(kick,-half,half,station,station,h-.008,level);
      // Fill the triangular cheek where the straight ramp falls below
      // this step, keeping the entire boundary solid for lateral motion.
      for(const d of [-1,1]){
        const u=half*d;
        const lip=[p(u,s,h),p(u,station,level),p(u,station,h-.008),p(u,s+.63,h)];
        panel(nickel,d>0?lip:lip.reverse());
      }
    }
    section(station,station+3,level,level);
    lane(0xbab5a7,-half,half,station,station+3,level);
    station+=3;
  }
  // A clear apron carries the three lanes into the plaza. Its inlaid
  // metal strips sit flush, including where the ramps come to an end.
  for(const [l,r,c] of [[-span,-span+.2,iron],[-span+.2,-half-.08,0xa29f92],
      [-half-.08,-half,bronze],[-half,half,0xc4ba9f],[half,half+.08,bronze],
      [half+.08,span-.2,0xa29f92],[span-.2,span,iron]]){
    lane(c,l,r,station,357,base);
    lane(c,l,r,357,358,base,street-.01);
  }
  for(const d of [-1,1]){
    const u=d*span;
    const lip=[p(u,station,base),p(u,station,street-.01),p(u,358,street-.01),p(u,357,base)];
    panel(iron,d>0?lip:lip.reverse());
  }
}

// On the seaward north face, the narrow flight runs against the wall,
// like the one on the far shore (22-59, 22-67). Only the north side has
// this landing. Its short bollards leave the middle of the berth empty.
function harbour({block,face,turn}){
  const at=(u,v,h)=>[u*m,v*m,h*m];
  const box=(u,v,w,d,h,k,c,top)=>block(u*m,v*m,w*m,d*m,h*m,k*m,c,top);
  box(0,-1506,23,13,-2,1.86,basalt,iron);
  box(0,-1506,23.22,13.18,1.46,1.79,bronze,iron);
  for(let i=-5;i<=5;i++){
    box(2*i,-1506,1.987,12.66,1.81,2,iron,i%2?0x939187:0x9b9688);
    box(2*i,-1512.58,1.61,.24,.24,1.69,iron,nickel);
  }
  for(const d of [-1,1]){
    box(11.25*d,-1506,.48,13.28,1.83,2.046,iron,bronze);
    box(10.89*d,-1506,.1,12.66,1.99,2.009,iron,bronze);
    box(9.6*d,-1511.6,1.32,1.03,1.9,2.045,basalt,nickel);
    turn(.0096*d,-1.5116,18,[[.0004,.002],[.0004,.00212,iron],
      [.00031,.00217,bronze],[.00023,.00221,nickel],[.0002,.00264,iron],
      [.00033,.00269,bronze],[.00033,.00278,nickel],[.00029,.00281,bronze],[0,.00281,iron]]);
  }
  box(0,-1512.52,22.04,.4,1.79,2.035,iron,nickel);

  // 425 stone steps, 32 cm going and 20 cm rise. The inner edge extends
  // into the curved wall. Its projecting toe has a continuous soffit.
  const outer=-1501.34,inner=-1497.9;
  const row=(u,h)=>[at(u,outer,h),at(u,inner,h)];
  let top=row(8,2),bottom=row(8,1.27);
  function sweep(u,h,below,tint){
    const next=row(u,h),under=row(u,below);
    face(tint,[top[0],next[0],next[1],top[1]]);
    if(top[0][0]!==next[0][0]){
      face(iron,[bottom[0],under[0],next[0],top[0]]);
      face(basalt,[bottom[1],under[1],under[0],bottom[0]]);
    }
    top=next;bottom=under;
  }
  for(let i=0;i<425;i++){
    const u=8+.32*i,h=2+.2*i;
    sweep(u,h+.19,h-.73,kick);
    sweep(u+.012,h+.2,h-.722,edge);
    sweep(u+.32,h+.2,h-.53,i%5?chalk:0xd0c8b6);
  }
  sweep(146.6,crest,crest-.73,chalk);
  face(iron,[bottom[0],bottom[1],top[1],top[0]]);
}

export function quays(kit){
  for(const side of [-1,1])approach(kit,side);
  harbour(kit);
}
