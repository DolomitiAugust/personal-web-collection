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
  const rows = 10;
  for (let j=0; j<rows; j++) {
    const a = end*j/rows, b = end*(j+1)/rows;
    const group = j<2 ? 16 : j<6 ? 8 : 4;
    // Offset the panel joints from one course to the next.
    const tint = i => {
      const k = Math.floor((i+(j%2)*group/2)/group);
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
  const starts = north ? [.58, .81] : [.23, .64];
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
      meridian(u-.002,0,graphite),[inner,r-.001,steel],
      [inner,r,satin],[outer,r,brass],
      [outer,r+.001,graphite],[h+.008,r+.004,joint],
      meridian(u+.005)
    ]);
    turn(glow,at,[[outer+.0001,r+.0002,i => i%16<2 ? amber:null],[outer+.0001,r+.0008]]);
  }
  // The access platform stays behind the first landing along X. Its three
  // openings are 100 m apart on the face of the same shallow hub (08-13).
  turn(trim,at,[[.0031,0,graphite],[.0031,.101,steel],[.0048,.107,satin],
    [.0048,.118,graphite],[.0037,.127,0x4d6165],[.0037,.155,brass],
    [.0038,.165,graphite],[.0028,.175,joint],[.0045,.2,steel],[0,.204]],96);
  for (const a of angles) {
    const port=frame(-1,0,.058,a);
    turn(trim,port,[[.0032,0,joint],[.0032,.016,brass],[.0044,.018,satin],
      [.0044,.022,graphite],[.0031,.028]],24);
    turn(glow,port,[[.00445,.018,amber],[.00445,.020]],24);
    stairs(trim,treads,at,meridian,R,a);
  }
  treads.mesh(part,'Ladder and stair treads',treadMaterial());
}

function stairs(trim,treads,at,meridian,R,a) {
  // Widths are arc lengths. The stair clear width is estimated at 6 m,
  // narrowing to a 1.5 m ladder from the access hub to the first terrace.
  const pt = (p,w) => at(p,a+w/p[1]);
  const levels=[.2,...landings,R];
  for (let k=0;k<levels.length-1;k++) {
    const start=asin(levels[k]/R), stop=asin(levels[k+1]/R), last=k===levels.length-2;
    const n=Math.ceil((stop-start)/.008);
    const half=(k ? 3 : .75)*metre;
    const pitch=(k ? .36 : .31)*metre;
    function section(t) {
      const u=start+(stop-start)*t, base=meridian(u);
      const [h,r]=base;
      // Match the landings exactly. At the foot, ease back onto the plain.
      const lead=k ? back+width : .0032;
      const run=h+lead*(1-t)+(last ? 0 : back*t);
      const rise=last ? .0038*Math.min(1,t*8,(end-u)/.035) : 0;
      const walk=[run,r-rise];
      const rail=[run,walk[1]-(k ? 1 : .08)*metre];
      return {base,walk,rail};
    }
    let prev=section(0), phase=0;
    for (let j=1;j<=n;j++) {
      const next=section(j/n), p=prev.walk, q=next.walk;
      const v=phase+hypot(q[0]-p[0],q[1]-p[1])/(8*pitch);
      treads.face(pt(p,-half),pt(q,-half),pt(q,half),pt(p,half),k ? silver : steel);
      treads.uv.push(0,phase,0,v,1,v,1,phase);
      phase=v%1;
      for (const side of [-1,1]) {
        const edge = (from,l,to,r,colour) => {
          const a=pt(prev[from],side*l), b=pt(next[from],side*l);
          const c=pt(next[to],side*r), d=pt(prev[to],side*r);
          if (side===1) trim.face(a,b,c,d,colour);
          else trim.face(d,c,b,a,colour);
        };
        const rim=half+.1*metre;
        edge('walk',half,'rail',half,steel);
        edge('rail',half,'rail',rim,brass);
        edge('rail',rim,'walk',rim,graphite);
        edge('walk',rim,'walk',rim+.45*metre,satin);
        edge('walk',rim+.45*metre,'base',half+(k ? .004 : .001),joint);
      }
      prev=next;
    }
  }
}

// One high central horn and six smaller horns. The latter point along the
// local inward normal. Collar diameters, ribbing and finish are inferred.
function horn(trim,glow,at,height,radius,segments) {
  const stripe = i => [0x899999,0x8a979a,0x687b80,0x607578,0x64777a,0x506368][i%6];
  const flutes = i => i%3 ? 0x4f6267 : graphite;
  const knot = (h,r,c) => [h*height,r*radius,c];
  turn(trim,at,[
    knot(1,0,silver),knot(.96,.046,satin),knot(.77,.135,stripe),
    knot(.43,.347,stripe),knot(.285,.488,steel),knot(.28,.51,brass),
    knot(.271,.52,graphite),knot(.266,.5,flutes),knot(.173,.681,steel),
    knot(.168,.744,satin),knot(.161,.77,joint),knot(.146,.77,brass),
    knot(.137,.77,graphite),knot(.124,.79,flutes),knot(.076,.997,satin),
    knot(.07,1.09,steel),knot(.055,1.12,joint),knot(.034,1.13,graphite),
    knot(.034,1.30,brass),knot(.041,1.34,0x55676b),knot(.041,1.50,satin),
    knot(.035,1.56,graphite),knot(.01,1.63,joint),knot(0,1.68)
  ],segments);
  turn(glow,at,[
    knot(.985,.021,amber),knot(.975,.033,null),
    knot(.155,.774,amber),knot(.151,.774,null),
    knot(.042,1.39,i => i%6<4 ? amber:null),knot(.042,1.45)
  ],segments);

  // Tapered fins with a highlighted cutting edge at the foot of each horn.
  for (let k=0;k<6;k++) {
    const a=tau*k/6;
    const top=at(knot(.38,.38),a), edge=at(knot(.155,.97),a);
    const foot=at(knot(.04,1.25),a);
    for (const s of [-1,1]) {
      const heel=at(knot(.042,.83),a+s*.118);
      const neck=at(knot(.177,.64),a+s*.08);
      if (s<0) {
        trim.face(top,neck,edge,null,steel);
        trim.face(neck,heel,foot,edge,graphite);
      } else {
        trim.face(top,edge,neck,null,satin);
        trim.face(edge,foot,heel,neck,steel);
      }
    }
  }
}

function southEnd({trim,glow,at,meridian,R}) {
  horn(trim,glow,at,5,.53,72);
  const r = 3.34, u=asin(r/R), [h]=meridian(u);
  const tilt = Math.atan2(depth*sin(u),R*cos(u));
  for (let i=0;i<6;i++) {
    const az=(i+.5)*tau/6;
    horn(trim,glow,frame(1,h,r,az,tilt),2.35,.28,36);
  }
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
    else southEnd(ctx);
    wall.mesh(part,'Bowl cladding',skin);
    trim.mesh(part,north ? 'Three stairways and five terraces' : 'Great horn and six satellites',alloy);
    glow.mesh(part,'Amber inlays',inlay);
    interior.add(part);
  }
}
