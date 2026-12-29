// The place names come from 09-15. Both architectural systems and their
// dimensions are interpretations. All distances are kilometres relative
// to each settlement centre, before wrapping onto the inner cylinder.
const {PI,cos,sin}=Math, tau=2*PI;
const basalt=0x243036,graphite=0x38454b,silver=0xbfc1b8,shale=0x626f73;
const oxide=0x74513e,indigo=0x414e58,shadow=0x111c23;
const bronze=0xb08a54,nickel=0x808886;
const amber=0xffcd77,ice=0xb1eff4;

// Moscow. Six pressure shells face one another across a continuous
// central avenue. The arched conduits start and end inside the shells.
export function moscow({turn,strip,pipe}){
  function vault(x,y,r,h,aspect,order,stone){
    const n=[36,24,18][order];
    const skirt=[
      [1.04,-.025],[1.04,.046,basalt],[1.02,.066,nickel],
      [1.014,.132,graphite],[.97,.167,bronze],[.967,.204,shadow],
      [.999,.21,shale],[.994,.244,nickel]
    ];
    // Ellipsoidal courses terminate in an inset blind crown.
    const shell=[[.994,.244]];
    for(let i=1;i<=7;i++){
      const a=i*.186;
      shell.push([.994*cos(a),.244+.728*sin(a),stone]);
    }
    const crown=[[.226,.937,basalt],[.221,.96,nickel],
      [.174,.968,bronze],[.17,.94,shadow],[.123,.94,graphite],
      [.108,1,nickel],[0,1,basalt]];
    const profile=order===2?
      [[1.02,-.08],[1.02,.126,graphite],[.994,.244,nickel],
       ...shell.slice(1),[.221,.94,bronze],[0,.94,basalt]]:
      [...skirt,...shell.slice(1),...crown];
    turn(x,y,n,profile.map(([u,v,c])=>[u*r,v*h,c]),0,tau,aspect);
    if(order===2)return;
    // The folded seams meet the shell at the top of the skirt. Each
    // follows the exact meridians of the faceted load-bearing surface.
    for(let j=0;j<6;j++){
      const angle=j*tau/6;
      const ring=(radius,z,theta)=>[x+r*radius*cos(theta),y+r*aspect*radius*sin(theta),h*z];
      const meridian=(c,lo,hi,lift)=>strip(7,c,t=>{
        const [q,z]=shell[Math.round(t*7)];
        const edge=d=>ring(q*(1+lift),z+lift,angle+d);
        return [edge(lo),edge(hi)];
      });
      meridian(j%2?graphite:nickel,.029,-.029,.002);
      if(!order)meridian(j%2?nickel:bronze,.008,-.008,.003);
      // Recessed lenses along the joints, well above walking height.
      for(let k=-1;k<=1;k++){
        strip(1,k===0?amber:oxide,t=>{
          const phi=angle+k*.073+(t-.5)*.053;
          return [ring(.972,.176,phi),ring(.971,.194,phi)];
        });
      }
    }
  }
  for(const s of [-1,1]){
    for(const j of [-1,0,1]){
      vault(s*.227,j*.477,.19,j?.119:.146,1.065,0,j?0x979e9c:0xadb1a9);
      vault(s*.573,j*.441,.124,j?.072:.094,1.33,1,0x68787d);
      for(const d of [-1,1])
        vault(s*.789,j*.441+.104*d,.079,.061,.973,2,shale);
      const reach=[[.32,.041],[.38,.088],[.425,.098],[.465,.087],[.516,.039]];
      pipe(nickel,.0067,reach.map(([u,z])=>[u*s,.46*j,z]));
    }
  }
  for(let j=-1;j<=1;j++){
    const y=j*.477,top=j?.126:.173;
    for(const k of [-1,0,1]){
      const path=[[-.161,.053],[-.12,top*.84],[-.066,top], [0,top*1.015],
        [.066,top],[.12,top*.84],[.161,.053]];
      pipe(k?nickel:bronze,k?.008:.011,path.map(([u,z])=>[u,y+k*.0181,z+(k?0:.007)]));
    }
  }
}

// Tokyo. A vertical cleft divides each prism into two unequal blades.
// Planes of the cut crowns incline towards the outer edge. There are no
// floor lines, windows or applied symbols to give the towers a human scale.
export function tokyo({face}){
  const footprint=[[.06,-.66],[.56,-1],[.89,-.79],[1,-.29],
    [.85,.69],[.44,.99],[.04,.57],[0,.29],[0,-.36]];
  const tones=[0xabb2ae,0x929b9d,0x65757d,0x7b898c,0x9fa9a8,0x768184,0x4f6167,basalt,0x81908e];
  function pair(x,y,w,h,a,grade){
    const dx=cos(a),dy=sin(a);
    for(const s of [-1,1]){
      const H=h*(s<0?.827:1);
      // Retain the fan origin when mirroring a blade and its inlays.
      const emit=(c,poly)=>face(c,s>0?poly:[poly[0],...poly.slice(1).reverse()]);
      const xyz=(u,v,z)=>[x+(u*s*dx-v*dy)*w,y+(u*s*dy+v*dx)*w,z*H];
      function point([u,v],[scale,z,slope]){
        return xyz(.153+.43+(u-.43)*scale,v*scale,z+slope*(.054*v-.345*u));
      }
      // A deep chamfer at the heel and a narrow golden lip on the bevel.
      const levels=[
        [1.18,-.04,0],[1.18,.029,0,basalt],[1.151,.045,.021,nickel],
        [1.05,.06,.021,graphite],[1.047,.069,.021,bronze],
        [.976,.083,.021,shadow],[.978,.093,.021,shale],
        [.834,.934,.98,null],[.813,.943,.98,basalt],
        [.798,.958,.985,nickel],[.763,.966,.985,bronze],
        [.709,.995,1,silver]
      ];
      const points=levels.map(p=>footprint.map(q=>point(q,p)));
      for(let i=0;i<footprint.length;i++){
        const j=(i+1)%footprint.length;
        const detail=i===7||w>.05&&(i%3===1||i===0);
        for(let layer=1;layer<levels.length;layer++){
          if(detail && layer>=6 && layer<=8)continue;
          const tint=levels[layer][3]??tones[i];
          const lo=points[layer-1],hi=points[layer];
          emit(tint,[lo[i],lo[j],hi[j],hi[i]]);
        }
        // Share every cut with the adjoining facet. Even small T-junctions
        // open into visible slivers of sky once mapped to a curved plain.
        if(detail){
          const mix=(a,b,t)=>a.map((y,k)=>y+(b[k]-y)*t);
          const p=points[6],q=points[7];
          const line=(u,v)=>mix(mix(p[i],p[j],u),mix(q[i],q[j],u),v);
          const rib=(c,u,v,lo=0,hi=1)=>emit(c,[line(u,lo),line(v,lo),line(v,hi),line(u,hi)]);
          const columns=[0,.07,.1,.14,.18,.207];
          if(!grade)columns.push(.27,.33);
          columns.push(1);
          emit(basalt,[points[8][i],...columns.map(u=>line(u,1)),points[8][j]]);
          emit(shale,[points[5][i],points[5][j],...columns.reverse().map(u=>line(u,0))]);
          function border(c,u,v,cuts,right){
            if(right)emit(c,[line(u,0),...cuts.map(t=>line(v,t)),line(u,1)]);
            else emit(c,[line(v,1),...cuts.map(t=>line(u,t)).reverse(),line(v,0)]);
          }
          rib(tones[i],0,.07);
          border(graphite,.07,.1,[0,.33,1],true);
          rib(i===7?ice:bronze,.1,.14,0,.33);
          rib(graphite,.1,.14,.33,1);
          border(graphite,.14,.18,[0,.33,1],false);
          rib(nickel,.18,.207);
          if(grade)rib(tones[i],.207,1);
          else{
            const cuts=[0,.13,.158,.18,.208,.23,.258,1];
            border(tones[i],.207,.27,cuts,true);
            for(let k=0;k<7;k++)rib(k%2?amber:tones[i],.27,.33,cuts[k],cuts[k+1]);
            border(tones[i],.33,1,cuts,false);
          }
        }
      }
      emit(grade?shale:nickel,points.at(-1));
    }
  }
  // Closed cross-sections include the underside to preserve the silhouette
  // from the avenue and give the swept visitor a solid soffit.
  function span(p,q,h,b){
    const dx=q[0]-p[0],dy=q[1]-p[1],n=Math.hypot(dx,dy);
    const ends=[p,q].map(([x,y])=>[
      [-.5,-.28],[.5,-.28],[.74,-.11],[.74,.14],[.57,.31],
      [.42,.31],[.42,.36],[-.42,.36],[-.42,.31],[-.57,.31],[-.74,.14],[-.74,-.11]
    ].map(([w,z])=>[x-dy*b*w/n,y+dx*b*w/n,h+b*z]));
    const [l,r]=ends;
    for(const [i,c] of [basalt,bronze,graphite,nickel,shale,bronze,indigo,
      bronze,shale,nickel,graphite,bronze].entries()){
      const j=(i+1)%l.length;
      face(c,[l[i],l[j],r[j],r[i]]);
    }
  }
  const clusters=[[-.401,-.271],[.401,-.271],[0,.396]];
  for(const [u,v] of clusters){
    pair(u,v,.087,.328,0,0);
    for(const s of [-1,1]){
      pair(u+s*.229,v,.061,.195,.21*s,1);
      pair(u,v+s*.238,.054,.163,0,1);
      for(const d of [-1,1]){
        pair(u+s*.197,v+d*.197,.046,.073+(s===d?.039:0),.54*s,1);
        pair(u+s*.32,v+d*.132,.033,.055,-.22*s,1);
      }
      span([u+s*.052,v],[u+s*.196,v],.096,.012);
    }
    span([u-.051,v],[u+.051,v],.16,.014);
  }
  for(const s of [-1,1]){
    span([s*.371,-.033],[s*.219,.199],.052,.009);
    span([s*.03,.159],[s*.044,.392],.077,.01);
    for(let i=0;i<3;i++){
      pair(.627*s,.194+i*.23,.044,.157-i*.035,.102*s,1);
      pair(.753*s,.207+i*.23,.029,.063-i*.007,.45*s,1);
      pair((.084+i*.24)*s,-.691,.041,.072+i*.023,.24*s,1);
    }
  }
  span([-.14,-.271],[.14,-.271],.079,.01);
}
