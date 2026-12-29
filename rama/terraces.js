// The names are reported (09-15). Both architectural plans are conjectural.
// Distances here are km in the unrolled tangent plane used by district().
const pi=Math.PI, slate=0x647177, cool=0x93a1a1, pewter=0xa6abaa;
const basalt=0x364147, seam=0x182126, oxide=0x726052;
const bronze=0xb08a54, nickel=0x808886, amber=0xffcd77, frost=0xb1eff4;

// Sweep a solid cross-section along a plan curve. Positive offsets lie
// to the right of the direction of travel. A separate quad per course
// on each end preserves real recesses and closes the lips of overhangs.
function sweep({strip,face},n,point,layers,roof,edge){
  const [half,h]=layers.at(-1),width=edge?half-.003:half;
  for(let k=1;k<layers.length;k++){
    const lower=layers[k-1],upper=layers[k];
    for(const side of [-1,1]){
      const at=(t,row)=>point(t,side*row[0],row[1]);
      strip(n,upper[2],t=>side>0?[at(t,lower),at(t,upper)]:[at(t,upper),at(t,lower)]);
    }
    for(const t of [0,1]){
      const ends=[point(t,lower[0],lower[1]),point(t,upper[0],upper[1]),
        point(t,-upper[0],upper[1]),point(t,-lower[0],lower[1])];
      // Use the same knots as the roof where it follows the curved ground.
      if(edge&&k===layers.length-1)ends.splice(2,0,point(t,width,h),point(t,-width,h));
      face(upper[2],t?ends.reverse():ends);
    }
  }
  if(edge)for(const side of [-1,1]){
    strip(n,edge,t=>[point(t,side>0?half:-width,h),point(t,side>0?width:-half,h)]);
  }
  strip(n,roof,t=>[point(t,width,h),point(t,-width,h)]);
}

export function rome(kit){
  // Three large scalloped fans open onto an untouched central court.
  // The nested banks rise towards the second tier, with independent
  // service streets between them and a radial route between each fan.
  for(let petal=0;petal<3;petal++){
    const bearing=pi/2+petal*2*pi/3;
    for(let tier=0;tier<4;tier++){
      const middle=[.217,.374,.552,.741][tier];
      const half=[.051,.073,.071,.083][tier];
      const peak=[.090,.147,.097,.054][tier];
      const reach=[.918,.962,.99,.946][tier];
      const n=[21,27,33,36][tier];
      const tint=[cool,pewter,slate,cool][tier];
      function bank(t,w,h){
        const f=2*t-1, arc=bearing+f*reach;
        const curve=Math.cos(f*pi/2);
        const r=middle+w+(middle-.16)*(.16*curve-.12*f*f+.034*f);
        const height=h*(.68+.32*curve);
        return [r*Math.cos(arc),r*Math.sin(arc),height];
      }
      sweep(kit,n,bank,[
        [half,-.003],[half,.007,basalt],[half-.004,.012,oxide],
        [half-.005,peak*.44,slate],[half-.005,peak*.47,nickel],
        [half-.006,peak*.51,seam],[half-.006,peak*.83,tint],
        [half-.008,peak*.86,basalt],[half-.008,peak*.88,bronze],
        [half-.009,peak*.965,tint],[half-.013,peak,nickel]
      ],tier%2?slate:pewter);
      // Three raised cassettes on every crown. Reuse the underlying
      // angular knots to keep long chord errors below the buried root.
      for(let j=0;j<3;j++){
        const start=(j*n/3+1)/n, end=((j+1)*n/3-1)/n;
        const rib=(t,w,h)=>bank(start+t*(end-start),w,h);
        const lift=peak+(j===1 ? .016 : .009);
        sweep(kit,n/3-2,rib,[
          [half-.023,peak-.004],[half-.023,peak+.002,basalt],
          [half-.026,lift-.002,tier===1?bronze:nickel],
          [half-.03,lift,slate]
        ],tier%2?cool:slate,oxide);
      }
      // Deep reveals on the outward and inward faces follow the actual
      // tessellation. Outer ribs are broken into groups of three.
      for(let i=0;i<n;i++){
        if(i%9>2)continue;
        for(const side of [-1,1]){
          const reveal=(t,w,h)=>bank((i+.5+(t-.5)*.21)/n,side*(half-.004)+w,h);
          const light=i%9===1&&tier===0;
          sweep(kit,1,reveal,[
            [.005,-.003],[.005,peak*.12,basalt],
            [.0045,peak*.39,i%3===1?bronze:oxide],
            [.004,peak*.41,light?amber:nickel],[.003,peak*.84,slate]
          ],nickel);
        }
      }
    }
  }
}

export function beijing(kit){
  // Three parallel arrays of blade-like solids. The centre slot and
  // both transverse cuts cross the entire field at plain level.
  for(let row=-1;row<=1;row++)for(let side of [-1,1])for(let i=0;i<6;i++){
    const u=side*(.081+.136*i+.024*Math.floor(i/3));
    const v=row*.573;
    const half=[.044,.034,.04][i%3];
    const span=.248-.009*(i%3);
    const high=[.209,.164,.189,.153,.129,.112][i]-(row ? .014 : 0);
    const tint=[pewter,cool,slate][i%3];
    // Both ends of each spine slope inwards. The swept cross-sections
    // give a long ridgeline and very narrow bevels in silhouette.
    const section=(t,w,h)=>{
      const edge=2*t-1;
      const ridge=1-.17*edge*edge+.058*edge;
      return [u+w,v+edge*(span-.17*h)+.036*h,h*ridge];
    };
    sweep(kit,8,section,[
      [half+.009,-.003],[half+.009,.007,basalt],
      [half+.003,.016,nickel],[half,.024,oxide],
      [half-.001,.032,seam],[half-.001,high*.72,tint],
      [half-.003,high*.755,basalt],
      [half-.004,high*.944,tint],[half-.009,high*.994,cool],
      [half-.012,high,nickel]
    ],basalt);
    // A raised central spine has three dark relief strips running down
    // each end. Bright slits occupy only the central blade of each trio.
    sweep(kit,8,section,[
      [.012,high-.006],[.012,high+.002,oxide],[.007,high+.006,nickel]
    ],slate);
    for(const sign of [-1,1]){
      const end=(w,h,offset)=>{
        const p=section((1+sign)/2,w,h);
        p[1]+=offset*sign;return p;
      };
      for(const k of [-1,0,1]){
        const dx=k*.012;
        const fin=(t,w,h)=>end(dx+w,h,(t-.5)*.014*sign);
        const beam=k===0&&i%3===1;
        sweep(kit,1,fin,[
          [.004,-.002],[.004,high*.16,basalt],
          [.003,high*.66,beam?frost:k===0?bronze:oxide],
          [.002,high*.96,nickel]
        ],nickel);
      }
      // Tall, narrowly spaced structural fins grow out of the sloping
      // stone. Vary their start and end heights in a repeating triad.
      for(const j of [1,2,3,5,6,7]){
        const t0=j/8;
        const rib=(t,w,h)=>section(t0+(t-.5)*.009,sign*(half-.001)+w,h);
        const level=high*[.58,.87,.75][j%3];
        sweep(kit,1,rib,[
          [.006,-.002],[.005,.029,j%3===1?bronze:nickel],
          [.003,level,j%3===1?slate:basalt]
        ],nickel);
      }
    }
  }
}
