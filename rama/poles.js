import * as THREE from './vendor/three.module.min.js';

// Dimensions in km. h is measured from the pole towards the ship's centre.
// A meridian runs from the axis out to the plain. Its tangent turns through
// 90° so the last ring is tangent to the adjoining cylinder.
// The northern axial passage is about 500 m (ch. 7); mirror it in the south.
export const poleX=25-.5, bowlDepth=poleX-20;
const tau = Math.PI * 2, end = Math.PI / 2, depth = bowlDepth;
const {sin, cos, asin, hypot} = Math;
const graphite = 0x24343b, joint = 0x101c22, steel = 0x65777a, satin = 0x8f9d9b;
const brass = 0xb28b55, amber = 0xf6c57e, silver = 0xb1bbb8;

// One indexed mesh per finish per pole. Each quad has its own normal so
// that bevels remain sharp even when the surrounding panels are very large.
function batch(reverse, textured=false) {
  const xyz = [], rgb = [], indices = [], palette = new Map();
  const uv = textured ? [] : null;
  function face(a, b, c, d, tint) {
    if (!palette.has(tint)) palette.set(tint, new THREE.Color(tint));
    const colour = palette.get(tint), k = xyz.length / 3;
    for (const p of d ? [a,b,c,d] : [a,b,c]) {
      xyz.push(...p);
      rgb.push(colour.r, colour.g, colour.b);
    }
    if (reverse) {
      indices.push(k,k+2,k+1);
      if (d) indices.push(k,k+3,k+2);
    } else {
      indices.push(k,k+1,k+2);
      if (d) indices.push(k,k+2,k+3);
    }
  }
  function mesh(parent, name, material) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(rgb, 3));
    if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(indices);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, material);
    m.name = name;
    parent.add(m);
  }
  return {face, mesh, uv};
}

// Local frames also fit the six outlying horns to the slope of the bowl.
function frame(side, h0=0, r0=0, az=0, tilt=0) {
  const ca=cos(az), sa=sin(az), ct=cos(tilt), st=sin(tilt);
  return ([h,r], a) => {
    const radial = r*cos(a), across = r*sin(a);
    const x = side*(poleX-h0-h*ct-radial*st);
    const y = r0-h*st+radial*ct;
    return [x, y*ca-across*sa, y*sa+across*ca];
  };
}

// Each knot in a profile gives the colour of the band leading to the next.
function turn(out, at, knots, n=192) {
  let prev;
  for (const p of knots) {
    const ring = Array.from({length:n}, (_,i) => at(p,tau*i/n));
    if (prev) {
      const [from, v] = prev, paint = from[2];
      for (let i=0; i<n; i++) {
        const j = (i+1)%n;
        const c = typeof paint==='function' ? paint(i) : paint;
        if (c == null) continue;
        if (from[1]===0) out.face(v[i],ring[i],ring[j],null,c);
        else if (p[1]===0) out.face(v[i],ring[i],v[j],null,c);
        else out.face(v[i],ring[i],ring[j],v[j],c);
        if (out.uv) {
          const a=i/n, b=(i+1)/n;
          out.uv.push(a,from[3],a,p[3],b,p[3]);
          if (from[1]!==0) out.uv.push(b,from[3]);
        }
      }
    }
    prev = [p,ring];
  }
}

function bowl(R) {
  return (u, lift=0, ink) => {
    const nx = R*cos(u), nr = depth*sin(u), k = lift/hypot(nx,nr);
    return [depth*(1-cos(u))+nx*k, R*sin(u)-nr*k, ink, u/end];
  };
}

// Fine machining marks share one mipmapped, angular texture across both
// bowls. Vary the sector count towards the hub to keep the scale legible.
function machining() {
  const w=1536, h=640, rgba=new Uint8Array(w*h*4);
  let seed=331;
  const random = () => (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2**32;
  function line(x,y,n,height,v) {
    for (let dy=y;dy<y+height;dy++) {
      for (let dx=x;dx<x+n;dx++) {
        const i=4*(dy*w+dx%w);
        rgba[i]=rgba[i+1]=rgba[i+2]=v;
        rgba[i+3]=255;
      }
    }
  }
  for (let y=0;y<h;y+=16) {
    const cell=y<h/5 ? 64 : y<h/2 ? 32 : 16;
    for (let x=0;x<w;x+=cell) {
      const l=x+(y%32 ? cell/2:0);
      line(l,y,cell,16,203+random()*49);
      line(l,y,1,16,115+random()*80);
      line(l,y,cell,1,155+random()*30);
      if (random()<.28) {
        line(l+2,y+3,cell*.33,2,93);
        line(l+2,y+5,cell*.33,1,248);
      }
      if (random()<.18) line(l+cell-4,y,2,16,127);
    }
    for (let i=0;i<48;i++)
      line(Math.floor(random()*w),y+Math.floor(random()*16),4+random()*88,1,149+random()*105);
  }
  const map=new THREE.DataTexture(rgba,w,h);
  map.wrapS=THREE.RepeatWrapping;
  map.generateMipmaps=true;
  map.magFilter=THREE.LinearFilter;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.anisotropy=4;
  map.needsUpdate=true;
  return map;
}

function panels({wall, trim, glow, at, meridian, north}) {
  const colours = [0x536568,0x5c6c6d,0x536366,0x596970,0x506064,0x56686a];
  const profile = [];
  const rows = north ? 10 : 6;
  for (let j=0; j<rows; j++) {
    const a = end*j/rows, b = end*(j+1)/rows;
    const group = j<2 ? 16 : j<6 ? 8 : 4;
    // Offset the panel joints from one course to the next.
    const tint = i => {
      const k = Math.floor((i+(j%2)*group/2)/group);
      if(!north)return [0x4b4c4c,0x4f5152,0x484a4e][(k+j)%3];
      return colours[(j*7 + k*5 + Math.floor(k/3))%colours.length];
    };
    for (let i=0; i<4; i++) {
      const t = a + (b-a-.007)*i/4;
      profile.push(meridian(t,0,tint));
    }
    if (j===rows-1) {
      profile.push(meridian(b-.007,0,graphite));
    } else {
      profile.push(meridian(b-.007,0,graphite), meridian(b-.005,-.007,joint),
        meridian(b-.002,-.007,steel));
    }
  }
  profile.push(meridian(end));
  // The flat northern hub replaces the tip of the bowl, so that the
  // passage physically crosses the plate and its collision mesh.
  if(north)profile[0]=[.0031,.101,steel,0];
  turn(wall,at,profile);

  // Recessed outer collar with interrupted inlays. Keep the actual joint
  // free of extra geometry so the outermost 192 vertices match the plain.
  const edge = end-.06;
  // The north flights cross this joint. Keep its lip below the deck.
  const lip = (u,lift,ink) => meridian(u,north ? .04*lift : lift,ink);
  turn(trim,at,[
    lip(edge-.045,0,graphite),lip(edge-.035,.024,steel),
    lip(edge-.032,.024,joint),lip(edge-.023,.013,graphite),
    lip(edge,.013,i => i%8 ? 0x43555b : brass),
    lip(edge+.002,.034,steel),lip(edge+.012,.034,graphite),
    lip(edge+.02,0)
  ]);
  turn(glow,at,[lip(edge-.018,.017,i => i%16<3 ? amber:null),
    lip(edge-.014,.017)]);

  // Raised meridional panel seams, interrupted as they cross the walkways.
  const starts = north ? [.58, .81] : [.78, 1.24];
  for (let k=0; k<24; k++) {
    const a = (k+.5)*tau/24;
    const lo = starts[k%2], hi = edge-.045;
    const sections = Math.ceil((hi-lo)*36);
    for (let j=0;j<sections;j++) {
      const p = lo+(hi-lo)*j/sections, q = lo+(hi-lo)*(j+1)/sections;
      const e = .0016;
      const p1=meridian(p,.006), p2=meridian(q,.006);
      trim.face(at(p1,a-e),at(p2,a-e),at(p2,a+e),at(p1,a+e),
        j%7===0 ? steel:graphite);
    }
  }
}

// The first 5 km circumference landing, ~3 km third station, and the
// half-gravity fifth station constrain the spacing (10-24, 17-43, 12-08).
const landings = [5/tau, 1.86, 3, 3.5, 4];
const metre=.001, width=10*metre, back=3*metre;

// Eight treads per repeat. A mipmapped colour and relief map keeps the
// 20–30 thousand individual edges visible at walking distance (09-08)
// without the overhead or collision jitter of modelling each riser.
function treadMaterial() {
  const w=128, h=256, pixels=new Uint8Array(w*h*4);
  for (let y=0;y<h;y++) for (let x=0;x<w;x++) {
    const k=(y*w+x)*4, t=y%32;
    const value=t<2 ? 34 : t<5 ? 252 : 192-(t-5)*3;
    const light=x<2||x>=w-2 ? 68 : value;
    pixels[k]=pixels[k+1]=pixels[k+2]=light;
    pixels[k+3]=255;
  }
  const map=new THREE.DataTexture(pixels,w,h);
  map.wrapT=THREE.RepeatWrapping;
  map.generateMipmaps=true;
  map.magFilter=THREE.LinearFilter;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.anisotropy=4;
  map.needsUpdate=true;
  return new THREE.MeshStandardMaterial({
    vertexColors:true, map, bumpMap:map, bumpScale:.09*metre, roughness:.62, metalness:.28
  });
}

function northEnd({trim, glow, at, meridian, R}, angles, part) {
  const treads=batch(false,true);
  for (const r of landings) {
    const u = asin(r/R), [h] = meridian(u);
    // Local up is radial. The flat deck extends 10 metres parallel to X.
    const inner=h+back, outer=inner+width;
    turn(trim,at,[
      meridian(u-.002,0,graphite),[inner-.0007,r-.001,steel],
      [inner,r,graphite],[inner+.00025,r,brass],[inner+.00033,r,satin],
      [outer-.0008,r,joint],[outer-.00073,r,steel],[outer-.00026,r,brass],
      [outer,r,silver],[outer+.0001,r+.0002,steel],
      [outer+.0001,r+.0009,graphite],[outer-.00025,r+.0012,steel],
      [outer-.00025,r+.0017,graphite],[h+.008,r+.004,joint],
      meridian(u+.005)
    ]);
    turn(glow,at,[[outer+.00013,r+.0002,i => i%16<2 ? amber:null],[outer+.00013,r+.0008]]);
  }
  // The access platform stays behind the first landing along X. Its three
  // openings are 100 m apart on the face of the same shallow hub (08-13).
  // Cut a real 6 × 5.4 m doorway through the Alpha plate. The other
  // two airlocks are closed. Keep the plate continuous round every jamb.
  const rim=Array.from({length:96},(_,i)=>{
    const a=tau*i/96;
    return new THREE.Vector2(.101*cos(a),.101*sin(a));
  });
  const slot=[[-.0607,-.003],[-.0607,.003],[-.0553,.003],[-.0553,-.003]]
    .map(([y,z])=>new THREE.Vector2(y,z));
  const verts=[...rim,...slot].map(v=>[-poleX+.0031,v.x,v.y]);
  for(const [a,b,c] of THREE.ShapeUtils.triangulateShape(rim,[slot]))
    trim.face(verts[a],verts[b],verts[c],null,graphite);
  turn(trim,at,[[.0031,.101,steel],[.0048,.107,satin],
    [.0048,.118,graphite],[.0037,.127,0x4d6165],[.0037,.155,brass],
    [.0038,.165,graphite],[.0028,.175,joint],[.0045,.2,steel],[0,.204]],96);
  for (const a of angles) {
    if(Math.abs(a-Math.PI)>1e-6)closedPort(trim,glow,frame(-1,0,.058,a));
    ladder(trim,at,meridian,R,a);
    stairs(trim,treads,at,meridian,R,a);
  }
  treads.mesh(part,'Ladder and stair treads',treadMaterial());
}

// Both sealed outlets project as far as Alpha's inner mouth. A nested
// pressure casing covers the three cells and terminates in a blind iris.
function closedPort(trim,glow,port) {
  const profile=[
    [44.26,0,joint],[44.26,.39,brass],[44.45,.46,steel],
    [44.45,.74,graphite],[44.14,.82,i=>i%16===0?joint:i%16<3?steel:0x415359],
    [44.07,3.39,brass],[44.11,3.47,joint],[44.11,3.61,steel],
    [44.35,3.78,graphite],[44.35,4.24,brass],[44.11,4.3,silver],
    [44.11,4.65,steel],[43.88,4.65,joint],[43.88,4.54,graphite],
    [36,4.54,brass],[36,4.67,steel],[35.4,4.67,joint]
  ];
  for(let x=35;x>=17;x-=6)profile.push([x,4.42,steel],[x,4.55,satin],
    [x-.36,4.55,graphite],[x-.36,4.42,i=>i%8===0?joint:0x334249]);
  profile.push([14,4.42,joint],[14,4.82,steel],[12.8,4.82,graphite],
    [12.8,5.15,brass],[11.7,5.19,satin],[11.65,5.42,steel],
    [10.7,5.42,graphite],[10.7,5.58,graphite],[3.1,5.58]);
  const local=([x,r],theta)=>port([x*metre,r*metre],theta);
  turn(trim,local,profile,48);
  turn(glow,local,[[44.13,4.37,amber],[44.13,4.42,null],
    [44.37,3.9,i=>i%16<3?amber:null],[44.37,4.07]],48);
}

// 10-22 places rung 700 about 50 metres above the first terrace. Fit
// 750 separate grips between its inner edge and the hub, on paired rails
// bedded into the wall. The pitch and the cross sections are inferred.
function ladder(trim,at,meridian,R,a) {
  const start=.064, count=750, run=landings[0]-start;
  const height=r=>Math.max(.0058,meridian(asin(r/R))[0]+back);
  const pt=(h,r,w)=>at([h,r],a+w*metre/r);
  // Strip dimensions in metres relative to each rail's crown. The deep
  // sloping root runs into the cladding even at the raised hub collar.
  const profile=[[-.34,0,joint],[-.34,.75,steel],[.09,.75,silver],
    [.14,.79,brass],[.14,.92,satin],[.06,.98,graphite],[-.12,.98,steel],
    [-.12,1.46,graphite],[-.64,1.68,joint],[-6,2.4]];
  for(let j=0;j<48;j++){
    const r=start+run*j/48,s=start+run*(j+1)/48;
    const h=height(r),k=height(s);
    for(const sign of [-1,1]){
      const rail=(x,y,[d,w])=>pt(x+d*metre,y,sign*w);
      for(let i=1;i<profile.length;i++){
        const p=profile[i-1],q=profile[i];
        const v=[rail(h,r,p),rail(k,s,p),rail(k,s,q),rail(h,r,q)];
        trim.face(...(sign>0?v:v.reverse()),p[2]);
        if((j===0||j===47)&&p[1]!==q[1]){
          const end=(d,w)=>j===0?rail(h,r,[d,w]):rail(k,s,[d,w]);
          const cap=[end(-6,p[1]),end(...p),end(...q),end(-6,q[1])];
          if(q[0]===-6)cap.pop();
          if((sign>0)!==(j===0))cap.reverse();
          trim.face(cap[0],cap[1],cap[2],cap[3],steel);
        }
      }
    }
  }
  for(let j=0;j<count;j++){
    const r=start+run*(j+.5)/count,h=height(r);
    // Chamfer the sunward edge. The flat underside is visible through
    // the quarter-metre gap between each grip and the backing plate.
    const ends=[[-.072,-.039,steel],[.006,-.039,silver],[.025,-.021,
      j%25===24?brass:satin],[.025,.039,steel],[-.072,.039,graphite]];
    const edge=([d,b],w)=>pt(h+d*metre,r+b*metre,w);
    for(let i=0;i<ends.length;i++){
      const p=ends[i],q=ends[(i+1)%ends.length];
      trim.face(edge(p,-.76),edge(q,-.76),edge(q,.76),edge(p,.76),p[2]);
    }
  }
}

function stairs(trim,treads,at,meridian,R,a) {
  // Widths are arc lengths. The stair clear width is estimated at 6 m,
  // narrowing to a 1.5 m ladder from the access hub to the first terrace.
  const pt = (p,w) => at(p,a+w/p[1]);
  const levels=[...landings,R];
  for (let k=0;k<levels.length-1;k++) {
    const start=asin(levels[k]/R), stop=asin(levels[k+1]/R), last=k===levels.length-2;
    const n=Math.ceil((stop-start)/.008);
    const half=3*metre, pitch=.36*metre;
    function section(t) {
      const u=start+(stop-start)*t, base=meridian(u);
      const [h,r]=base;
      // Match the landings exactly. At the foot, ease back onto the plain.
      const lead=back+width;
      const run=h+lead*(1-t)+(last ? 0 : back*t);
      const rise=last ? .0038*Math.min(1,t*8,(end-u)/.035) : 0;
      const walk=[run,r-rise];
      // A rail displaced only towards the axis would disappear into the
      // steep first flight. Extrude along the local surface normal.
      const nx=R*cos(u),nr=depth*sin(u),scale=metre/hypot(nx,nr);
      const offset=d=>[run+d*nx*scale,walk[1]-d*nr*scale];
      return {base,walk,rail:offset(1),lip:offset(.91),toe:offset(.14),
        flange:offset(-.14),shoulder:offset(-.62)};
    }
    let prev=section(0), phase=0;
    for (let j=1;j<=n;j++) {
      const next=section(j/n), p=prev.walk, q=next.walk;
      const v=phase+hypot(q[0]-p[0],q[1]-p[1])/(8*pitch);
      treads.face(pt(p,-half),pt(q,-half),pt(q,half),pt(p,half),silver);
      treads.uv.push(0,phase,0,v,1,v,1,phase);
      phase=v%1;
      for (const side of [-1,1]) {
        const edge = (from,l,to,r,colour) => {
          const a=pt(prev[from],side*l), b=pt(next[from],side*l);
          const c=pt(next[to],side*r), d=pt(prev[to],side*r);
          if (side===1) trim.face(a,b,c,d,colour);
          else trim.face(d,c,b,a,colour);
        };
        const rim=half+.22*metre;
        edge('walk',half,'toe',half,steel);
        edge('toe',half,'lip',half+.044*metre,graphite);
        edge('lip',half+.044*metre,'lip',half,brass);
        edge('lip',half,'rail',half,steel);
        edge('rail',half,'rail',rim,0xd1b488);
        edge('rail',rim,'walk',rim,graphite);
        if(j===1||j===n){
          // Seal the handrail at every landing while leaving the full
          // central tread and the transverse deck unobstructed.
          const end=j===1?prev:next;
          const vertex=(level,w)=>pt(end[level],side*w);
          const cap=(lo,near,hi,far,c)=>{
            const v=[vertex(lo,near),vertex(hi,far),vertex(hi,rim),vertex(lo,rim)];
            trim.face(...((side>0)===(j===1)?v:v.reverse()),c);
          };
          cap('walk',half,'toe',half,steel);
          cap('toe',half,'lip',half+.044*metre,graphite);
          cap('lip',half,'rail',half,brass);
        }
        edge('walk',rim,'walk',rim+.44*metre,silver);
        edge('walk',rim+.44*metre,'flange',.0043,steel);
        edge('flange',.0043,'flange',.0056,brass);
        edge('flange',.0056,'shoulder',.006,graphite);
        edge('shoulder',.006,'shoulder',.009,j%8===1?steel:0x405156);
        edge('shoulder',.009,'base',.013,joint);
      }
      prev=next;
    }
  }
}

// The South Pole has no stairways. A fluted taper with a quiet unbroken
// tip grows out of six folded buttresses. Heights, radii and machining
// are interpretations. The closed silhouette follows the white model.
function horn(trim,at,height,radius,segments) {
  const black=0x161b20, nickel=0x948d81, pale=0xa2aaad, oxide=0x614f42;
  const p=(h,r)=>[h*height,r*radius];
  // Each third sector rises out of a groove. The ribs gradually disappear
  // below the solid tip. Real folds catch light even at grazing angles.
  const strakes=[
    [1,0,0,pale],[.992,.015,0,nickel],[.96,.046,0,pale],
    [.928,.061,.001,satin],[.77,.135,.01,satin],[.61,.224,.018,steel],
    [.43,.347,.029,steel],[.33,.438,.036,graphite],[.286,.488,.018,joint],
    [.28,.51,0]
  ];
  let previous;
  for(const [h,r,rise,colour] of strakes){
    const ring=Array.from({length:segments},(_,i)=>{
      const offset=[0,.18,1,1,.94,.14][i%6];
      return at(p(h,r+rise*offset),tau*i/segments);
    });
    if(previous){
      const [v,tint]=previous;
      for(let i=0;i<segments;i++){
        const j=(i+1)%segments;
        const ink=h>=.96?tint:[joint,graphite,tint,tint,steel,black][i%6];
        if(h===.992)
          trim.face(v[i],ring[i],ring[j],null,ink);
        else trim.face(v[i],ring[i],ring[j],v[j],ink);
      }
    }
    previous=[ring,colour];
  }
  const gill=i=>[steel,graphite,joint,black,joint,satin][i%6];
  // Shoulder seals, a recessed insulating neck and a wide basal socket.
  // Bury the skirt in the curved lining, including between its facets.
  turn(trim,at,[
    [.28,.51,nickel],[.278,.526,brass],[.275,.527,black],[.274,.513,graphite],
    [.268,.513,steel],[.265,.501,joint],[.262,.533,gill],[.177,.675,black],
    [.173,.681,satin],[.17,.744,steel],[.166,.753,oxide],[.164,.775,black],
    [.161,.776,nickel],[.157,.776,joint],[.155,.713,gill],[.142,.715,black],
    [.139,.793,steel],[.132,.799,graphite],[.13,.766,gill],[.082,.962,black],
    [.076,.997,nickel],[.071,1.06,steel],[.067,1.063,black],[.066,1.024,joint],
    [.059,1.026,nickel],[.056,1.102,graphite],[.051,1.13,joint],[.034,1.13,black],
    [.034,1.30,oxide],[.041,1.34,steel],[.041,1.398,black],[.035,1.4,joint],
    [.035,1.46,satin],[.043,1.49,graphite],[.037,1.56,steel],[.012,1.63,black],
    [.009,1.674,graphite],[-.012,1.68]
  ].map(([h,r,ink])=>[...p(h,r),ink]),segments);

  // Folded skirts and narrow radial vanes. The roots intersect the socket.
  function vane(a,points,edge){
    let last;
    for(const [h,r,root,width] of points){
      const row=[at(p(h,root),a-width),at(p(h,r),a-width*.18),
                 at(p(h,r),a+width*.18),at(p(h,root),a+width)];
      if(last)for(let j=0;j<3;j++)
        trim.face(last[j],row[j],row[j+1],last[j+1],[graphite,edge,steel][j]);
      last=row;
    }
  }
  for(let k=0;k<6;k++){
    const a=tau*k/6;
    vane(a,[[.46,.30,.29,.024],[.342,.505,.39,.052],[.174,.972,.596,.105],
      [.083,1.172,.864,.11],[.056,1.389,.98,.124],[.032,1.485,1.11,.116]],nickel);
    for(let j=1;j<6;j++)vane(a+j*tau/36,[[.129,.754,.726,.014],
      [.092,.971,.856,.025],[.071,1.085,.94,.033],[.05,1.114,.99,.037]],j===3?nickel:steel);
  }
  return at(p(1,0),0);
}

function southEnd({trim,at,meridian,R},part) {
  const tips=[horn(trim,at,5,.53,96)];
  const r=3.34, u=asin(r/R),[h]=meridian(u);
  const tilt=Math.atan2(depth*sin(u),R*cos(u));
  for (let i=0;i<6;i++) {
    const az=(i+.5)*tau/6;
    tips.push(horn(trim,frame(1,h,r,az,tilt),2.35,.28,48));
  }
  part.userData.tips=tips;
}

export function poles(interior,data) {
  const metal = (roughness,metalness) =>
    new THREE.MeshStandardMaterial({vertexColors:true,roughness,metalness});
  const skin=metal(.68,.23), alloy=metal(.43,.46);
  skin.map=machining();
  const inlay=new THREE.MeshBasicMaterial({vertexColors:true});
  const angles=data.stairs.angles.map(a => a*tau/360);
  for (const side of [-1,1]) {
    const north=side===-1;
    const R=data.projection.referenceRadius+(north?0:data.sea.northCliff-data.sea.southCliff);
    const part=new THREE.Group();
    part.name=north ? 'North bowl' : 'South bowl';
    const wall=batch(!north,true), trim=batch(!north), glow=batch(!north);
    const ctx={north,R,wall,trim,glow,at:frame(side),meridian:bowl(R)};
    panels(ctx);
    if (north) northEnd(ctx,angles,part);
    else southEnd(ctx,part);
    wall.mesh(part,'Bowl cladding',skin);
    trim.mesh(part,north ? 'Three stairways and five terraces' : 'Great horn and six satellites',alloy);
    glow.mesh(part,'Amber inlays',inlay);
    interior.add(part);
  }
}
