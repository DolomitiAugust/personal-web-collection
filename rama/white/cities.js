import * as T from '../vendor/three.module.min.js';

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
    for(let i=1;i<=n;i++) sides(rows[i],rows[i-1]);
    const a=rows[0],b=rows[n];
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
  return {vertex,closed,slab,drum,arc,add};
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
  m.slab(0,-b+.052,[[.008,.082,floor-.003],[.008,.082,(top+floor)/2,-.020]]);
}

function cluster(m,x) {
  const h=floor;
  m.drum(x,0,64,[[1.143,h-.005],[1.142,h+.007],[1.119,h+.010]]);
  for(let k=0;k<3;k++) {
    const a=-Math.PI/2+k*tau/3, b=a+tau/3;
    const belt=(outer,inner,height,gap,n)=>m.arc(x,a+gap,b-gap,n,[
      [outer,h],[outer-.009,h+height-.012],[outer-.022,h+height],
      [inner+.008,h+height],[inner,h+height-.009],[inner,h]
    ]);
    belt(1.067,.923,.101,.038,18);
    belt(.860,.733,.156,.065,14);
    belt(.366,.287,.072,.125,8);
    for(const offset of [-1,0,1]) {
      const theta=a+tau/6+offset*.547;
      const r=offset?.081:.124, roof=h+(offset?.221:.336);
      m.drum(x+.548*Math.cos(theta),.548*Math.sin(theta),16,[
        [r,h],[r,h+.093],[r*.82,h+.121],[r*.76,roof-.019],[r*.66,roof]
      ]);
    }
  }
  m.drum(x,0,28,[[.271,h],[.255,h+.099],[.194,h+.177],[.152,h+.223],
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
  m.drum(0,0,48,[[.793,-.005],[.789,.012],[.774,.015]]);
  function tank(x,y,r,h) {
    m.drum(x,y,20,[[r*1.09,.005],[r*1.09,.041],[r,.061],
      [r,h-.023],[r*.88,h],[r*.69,h],[r*.65,h-.012]]);
  }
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
  const grid=make(data.cities.find(c=>c.id==='paris'),north);
  paris(grid);
  grid.add(base,'Paris - Orthogonal blocks');
  const tanks=make(data.cities.find(c=>c.id==='london'),north);
  london(tanks);
  tanks.add(lid,'London - Tank field and paired conduits');
}
