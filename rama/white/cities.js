import * as T from '../vendor/three.module.min.js';
import {split} from './body.js?v=7';

const tau=2*Math.PI;
const series=(n,f)=>Array.from({length:n},(_,i)=>f(i));

// Local axes are arc distance east, distance south, then height in km.
// This frame reverses handedness, hence the reversal in triangle().
function volume(site,projection,radius,material) {
  const positions=[], indices=[];
  function vertex(u,v,h) {
    const a=(site.x+u)/projection.referenceRadius, r=radius-h;
    return positions.push(site.z-projection.length/2+v,r*Math.cos(a),r*Math.sin(a))/3-1;
  }
  function triangle(a,b,c) { indices.push(a,c,b); }
  function quad(a,b,c,d) { triangle(a,b,c);triangle(a,c,d); }
  function sides(a,b) {
    for(let i=0;i<a.length;i++) {
      const j=(i+1)%a.length;
      quad(a[i],a[j],b[j],b[i]);
    }
  }
  // Triangulate between equal arc coordinates on opposite sides of a ring.
  // Unlike a fan, this keeps long faces on the inner wall of the ship.
  function cap(row,top) {
    const n=row.length, emit=top?triangle:(a,b,c)=>triangle(c,b,a);
    for(let i=0;i<n/2;i++) {
      const a=row[i], b=row[i+1], c=row[n-1-i], d=row[(n-i)%n];
      if(b!==c) emit(a,b,c);
      if(a!==d) emit(a,c,d);
    }
  }
  function closed(rows) {
    cap(rows[0],false);
    for(let i=1;i<rows.length;i++) sides(rows[i-1],rows[i]);
    cap(rows.at(-1),true);
  }
  function drum(x,y,n,profile) {
    closed(profile.map(([r,h])=>series(n,i=>
      vertex(x+r*Math.cos(i*tau/n),y+r*Math.sin(i*tau/n),h))));
  }
  // Each rectangular layer gives width, depth, height and optional rise
  // along the depth. All four sides and both end faces are closed.
  function slab(x,y,profile,angle=0) {
    const c=Math.cos(angle),s=Math.sin(angle);
    closed(profile.map(([w,d,h,rise=0])=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
      vertex(x+(c*w*i-s*d*j)/2,y+(s*w*i+c*d*j)/2,h+j*rise/2))));
  }
  // A convex radial profile swept through a partial turn. Cap each cut
  // independently so the three streets run all the way to the ground.
  function arc(x,start,end,n,profile) {
    const rows=series(n+1,i=>{
      const a=start+(end-start)*i/n;
      return profile.map(([r,h])=>vertex(x+r*Math.cos(a),r*Math.sin(a),h));
    });
    sweep(rows);
  }
  function sweep(rows) {
    for(let i=1;i<rows.length;i++) sides(rows[i],rows[i-1]);
    const a=rows[0],b=rows.at(-1);
    for(let i=1;i<a.length-1;i++) {
      triangle(a[0],a[i],a[i+1]);
      triangle(b[0],b[i+1],b[i]);
    }
  }
  function add(parent,name) {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setIndex(indices);
    const mesh=new T.Mesh(g,material);
    mesh.name=name;
    mesh.castShadow=mesh.receiveShadow=true;
    parent.add(mesh);
  }
  return {vertex,closed,slab,drum,arc,sweep,add};
}

const floor=.067;
function island(m,site,radius,ref) {
  const a=site.length/2,b=site.width/2,top=floor+.020;
  // Offset along the local normal, not by scaling the two ellipse axes.
  // This keeps the crest ten metres wide at both the ends and the sides.
  const metric=(radius-top)/ref;
  const ring=(inset,h)=>series(192,i=>{
    const t=i*tau/192,c=Math.cos(t),s=Math.sin(t);
    const x=c/(a*metric),y=s/b,k=inset/Math.hypot(x,y);
    return m.vertex(a*c-k*x/metric,b*s-k*y,h);
  });
  m.closed([ring(0,-.004),ring(0,top-.004),ring(.001,top),
    ring(.011,top),ring(.011,floor)]);
  // North pier and the slope of the descent, without individual steps.
  m.slab(0,-b-.006,[[.022,.013,-.002],[.022,.013,.002]]);
  m.slab(.008,-b-.013,[[.025,.002,.0003],[.025,.002,.0025]]);
  // Symmetric inner ramps. Only the northern wall has an outer pier.
  for(const s of [-1,1])
    m.slab(0,s*(b-.049),[[.017,.076,floor-.003],[.017,.076,(top+floor)/2,s*.020]]);
}

function cluster(m,x) {
  const h=floor;
  for(let k=0;k<3;k++) {
    const a=-Math.PI/2+k*tau/3, b=a+tau/3;
    const belt=(outer,inner,height,gap,n)=>m.arc(x,a+gap,b-gap,n,[
      [outer,h-.003],[outer-.009,h+height-.012],[outer-.022,h+height],
      [inner+.008,h+height],[inner,h+height-.009],[inner,h-.003]
    ]);
    belt(1.067,.923,.101,.038,18);
    belt(.860,.733,.156,.065,14);
    belt(.366,.287,.072,.125,8);
    for(const offset of [-1,0,1]) {
      const theta=a+tau/6+offset*.547;
      const r=offset?.081:.124, roof=h+(offset?.221:.336);
      m.drum(x+.548*Math.cos(theta),.548*Math.sin(theta),16,[
        [r,h-.003],[r,h+.093],[r*.82,h+.121],[r*.76,roof-.019],[r*.66,roof]
      ]);
    }
  }
  m.drum(x,0,28,[[.271,h-.003],[.255,h+.099],[.194,h+.177],[.152,h+.223],
    [.152,h+.404],[.141,h+.418],[.114,h+.418],[.098,h+.487],[.084,h+.500]]);
}

function paris(m) {
  const road=.00125;
  // A shallow podium gives the blank blocks a shared street datum.
  const kerb=h=>[
    ...series(15,i=>m.vertex(.99*(i/14-.5),-.495,h)),
    ...series(15,i=>m.vertex(.99*(.5-i/14),.495,h))
  ];
  m.closed([kerb(-.001),kerb(road)]);
  // The 18 x 18 grid is centred on the junction 8 km from Alpha.
  for(let i=0;i<18;i++) for(let j=0;j<18;j++) {
    m.slab((i-8.5)*.055,(j-8.5)*.055,[
      [.037,.037,-.001],[.035,.035,road+.001],
      [.035,.035,road+.0345],[.034,.034,road+.035]
    ]);
  }
}

function london(m) {
  function tank(x,y,r,h) {
    m.drum(x,y,20,[[r*1.09,-.006],[r*1.09,.041],[r,.061],
      [r,h-.023],[r*.88,h],[r*.69,h],[r*.65,h-.012]]);
  }
  m.drum(-.998,0,24,[[.148,-.003],[.141,.047],[.13,.057],[.066,.057],[.064,.060]]);
  for(let j=-2;j<=2;j++)
    m.slab(-.792,j*.033,[[.02,.232,.055,.066],[.02,.232,.077,.066]],-Math.PI/2);
  tank(0,0,.235,.378);
  for(let i=0;i<6;i++) {
    const a=i*tau/6;
    tank(.586*Math.cos(a),.586*Math.sin(a),.143,.237);
    for(const s of [-1,1]) {
      const x=.341*Math.cos(a)-s*.037*Math.sin(a);
      const y=.341*Math.sin(a)+s*.037*Math.cos(a);
      m.slab(x,y,[[.244,.033,.111],[.244,.033,.142],[.244,.024,.148]],a);
    }
  }
}

// Keep the same open streets as in the interior but omit the fittings.
function rome(m) {
  for(let petal=0;petal<3;petal++) for(let tier=0;tier<4;tier++) {
    const middle=[.217,.374,.552,.741][tier], w=[.051,.073,.071,.083][tier];
    const peak=[.090,.147,.097,.054][tier], reach=[.918,.962,.99,.946][tier];
    m.sweep(series(17,i=>{
      const f=i/8-1,a=tau/4+petal*tau/3+f*reach;
      const k=Math.cos(f*tau/4);
      const r=middle+(middle-.16)*(.16*k-.12*f*f+.034*f);
      const h=(peak+.016)*(.68+.32*k);
      return [[w,-.004],[w-.007,h-.016],[w-.029,h],[-w+.029,h],
        [-w+.007,h-.016],[-w,-.004]].map(([d,z])=>
          m.vertex((r+d)*Math.cos(a),(r+d)*Math.sin(a),z));
    }));
  }
}

function beijing(m) {
  for(let row=-1;row<=1;row++) for(const s of [-1,1]) for(let i=0;i<6;i++) {
    const x=s*(.081+.136*i+.024*Math.floor(i/3)), w=[.044,.034,.04][i%3];
    const span=.248-.009*(i%3), top=[.209,.164,.189,.153,.129,.112][i]-(row ? .014 : 0);
    m.sweep(series(9,j=>{
      const e=j/4-1;
      return [[w+.009,-.004],[w-.004,top*.944],[.01,top+.006],[-.01,top+.006],
        [.004-w,top*.944],[-w-.009,-.004]].map(([d,h])=>
          m.vertex(x+d,row*.573+e*(span-.17*h)+.036*h,h*(1-.17*e*e+.058*e)));
    }));
  }
}

function moscow(m) {
  function dome(x,y,r,h,q) {
    m.closed([[1.04,-.005],[1.04,h*.165],[.994,h*.244],[.93,h*.50],
      [.723,h*.744],[.385,h*.913],[.114,h]].map(([k,z])=>series(20,i=>
        m.vertex(x+r*k*Math.cos(i*tau/20),y+r*k*q*Math.sin(i*tau/20),z))));
  }
  // Sweep closed sections in the transverse plane across the central street.
  const arch=(v,r,path)=>m.closed(path.map(([x,h])=>series(8,i=>
    m.vertex(x,v+r*Math.cos(i*tau/8),h+r*Math.sin(i*tau/8)))));
  for(const j of [-1,0,1]) {
    for(const s of [-1,1]) {
      dome(s*.227,j*.477,.19,j?.119:.146,1.065);
      dome(s*.573,j*.441,.124,j?.072:.094,1.33);
      for(const d of [-1,1]) dome(s*.789,j*.441+.104*d,.079,.061,.973);
      const path=[[.32,.041],[.38,.088],[.425,.098],[.465,.087],[.516,.039]];
      arch(.46*j,.007,s>0?path:path.reverse().map(([u,h])=>[-u,h]));
    }
    const top=j?.126:.173;
    for(const k of [-1,0,1]) arch(j*.477+k*.0181,k?.008:.011,
      [[-.161,.053],[-.12,top*.84],[-.066,top],[0,top*1.015],
        [.066,top],[.12,top*.84],[.161,.053]].map(([x,h])=>[x,h+(k?0:.007)]));
  }
}

function tokyo(m) {
  const footprint=[[.06,-.66],[.56,-1],[.89,-.79],[1,-.29],[.85,.69],[.44,.99],[.04,.57],[0,-.36]];
  function pair(x,y,w,h,a=0) {
    const c=Math.cos(a),d=Math.sin(a);
    for(const s of [-1,1]) {
      const H=h*(s<0?.827:1);
      m.closed([[1.18,-.005,0],[.978,.093*H,.021],[.834,.934*H,.98],
        [.709,.995*H,1]].map(([scale,z,slope])=>{
        const ring=footprint.map(([u,v])=>{
          const p=(.583+(u-.43)*scale)*w*s,q=v*scale*w;
          return m.vertex(x+p*c-q*d,y+p*d+q*c,z+H*slope*(.054*v-.345*u));
        });
        return s<0?ring.reverse():ring;
      }));
    }
  }
  function link(x,y,u,v,h) {
    const len=Math.hypot(u-x,v-y);
    m.slab((x+u)/2,(y+v)/2,[[len,.014,h-.004],[len,.014,h+.004]],Math.atan2(v-y,u-x));
  }
  for(const [x,y] of [[-.401,-.271],[.401,-.271],[0,.396]]) {
    pair(x,y,.087,.328);
    for(const s of [-1,1]) {
      pair(x+s*.229,y,.061,.195,.21*s);
      pair(x,y+s*.238,.054,.163);
      for(const d of [-1,1]) {
        pair(x+s*.197,y+d*.197,.046,.073+(s===d?.039:0),.54*s);
        pair(x+s*.32,y+d*.132,.033,.055,-.22*s);
      }
      link(x+s*.052,y,x+s*.225,y,.096);
    }
    link(x-.051,y,x+.051,y,.16);
  }
  for(const s of [-1,1]) {
    link(s*.213,-.271,s*.372,-.271,.128);
    link(s*.02,.159,s*.044,.392,.077);
    for(let i=0;i<3;i++) {
      pair(.627*s,.194+i*.23,.044,.157-i*.035,.102*s);
      pair(.753*s,.207+i*.23,.029,.063-i*.007,.45*s);
      pair((.084+i*.24)*s,-.691,.041,.072+i*.023,.24*s);
    }
  }
  link(-.21,-.271,.21,-.271,.075);
}

export function cities(data,base,lid) {
  const material=new T.MeshStandardMaterial({
    color:0xe4e2dc,roughness:.86,metalness:0,flatShading:true
  });
  material.name='Unpainted city massing';
  const {projection,island:site}=data;
  const north=projection.referenceRadius,sea=north+data.sea.northCliff;
  const make=(location,r)=>volume(location,projection,r,material);
  const land=make(site,sea);
  island(land,site,sea,north);
  land.add(base,'New York - Island, perimeter wall and north pier');
  for(const [i,name] of ['West','Central','East'].entries()) {
    const m=make(site,sea);
    cluster(m,(i-1)*2.5);
    m.add(base,'New York - '+name+' ring complex');
  }
  const plans={
    paris:[paris,'Paris - Orthogonal blocks'],
    london:[london,'London - Tank field and paired conduits'],
    rome:[rome,'Rome - Three terraced fans'],
    beijing:[beijing,'Beijing - Blade walls'],
    moscow:[moscow,'Moscow - Vaults and arches'],
    tokyo:[tokyo,'Tokyo - Split prisms']
  };
  for(const city of data.cities) {
    const [build,name]=plans[city.id];
    const m=make(city,city.z<data.sea.centerZ?north:sea-data.sea.southCliff);
    build(m);
    m.add((city.x/north-split+tau)%tau<Math.PI?base:lid,name);
  }
}
