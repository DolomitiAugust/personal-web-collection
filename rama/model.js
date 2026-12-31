import * as T from './vendor/three.module.min.js';
import {armour,plain,water,sandwich,randomStream} from './surfaces.js?v=35';
import {islandCrew} from './street.js?v=28';
import {surveyor} from './crew.js?v=9';
import {raft} from './raft.js?v=20';
import {shoreline} from './coast.js?v=25';
import {trenches} from './valleys.js?v=29';
import {settlements} from './settlements.js?v=30';
import {poles} from './poles.js?v=14';
import {disks} from './disks.js?v=13';
import {approach} from './north.js?v=19';

const TAU=2*Math.PI, delta=TAU/192;
const point=(x,r,a)=>[x,r*Math.cos(a),r*Math.sin(a)];
const solid=opt=>new T.MeshStandardMaterial(opt);
function texture(image){
  const t=new T.CanvasTexture(image);
  t.colorSpace=T.SRGBColorSpace;
  t.wrapS=t.wrapT=T.RepeatWrapping;
  t.anisotropy=8;
  t.flipY=false;
  return t;
}
function group(parent,name){
  const obj=new T.Group();
  obj.name=name;parent.add(obj);return obj;
}
function mesh(parent,name,geo,material) {
  const item=new T.Mesh(geo,material);item.name=name;parent.add(item);
  return item;
}

// Lathe a radius profile about the longitudinal X axis. Every ring shares
// the same 192 angles, so cut edges and removable parts meet exactly.
function surface(parent,name,material,profile,lo=0,hi=192,out=false,uv) {
  const p=[],normal=[],coords=[],ix=[];
  for(let j=1;j<profile.length;j++){
    const [x,r]=profile[j-1], [x2,r2]=profile[j];
    const dx=x2-x, dr=r2-r,L=Math.hypot(dx,dr)*(out?-1:1);
    for(let i=lo;;i=Math.min(hi,Math.floor(i)+1)){
      const a=i*delta,k=p.length/3;
      p.push(...point(x,r,a),...point(x2,r2,a));
      for(const [u,v] of [[x,r],[x2,r2]]){
        normal.push(dr/L,-dx*Math.cos(a)/L,-dx*Math.sin(a)/L);
        coords.push(...(uv?uv(u,v,a):[(u+25)/50,a/TAU]));
      }
      if(i===hi)break;
      if(out)ix.push(k,k+3,k+1,k,k+2,k+3);
      else ix.push(k,k+1,k+3,k,k+3,k+2);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
  geo.setIndex(ix);
  return mesh(parent,name,geo,material);
}
function bracket(parent,name,material,records){
  if(!records.length)return;
  const m=new T.InstancedMesh(new T.BoxGeometry(),material,records.length);
  const transform=new T.Object3D();
  records.forEach(([x,r,a,l,h,w,tilt=0],i)=>{
    transform.position.set(...point(x,r,a));
    transform.rotation.set(a+tilt,0,0);
    transform.scale.set(l,h,w);
    transform.updateMatrix();m.setMatrixAt(i,transform.matrix);
  });
  m.name=name;
  parent.add(m);
}
// Longitudinal cut exposes a laminated wall instead of a paper-thin shell.
function cutWall(parent,skin,a,sign,north,south,sea,hardware){
  const sections=[[-20,-5,north],[-5,5,sea],[5,20,south]];
  const ribs=[],edges=[],conduit=[];
  for(const [from,to,r] of sections){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(
      [[from,10],[to,10],[to,r],[from,r]].flatMap(([x,v])=>point(x,v,a)),3));
    geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,(to-from)/20,0,(to-from)/20,1,0,1],2));
    geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();
    mesh(parent,'Longitudinal section',geo,skin);
    for(let i=0;i<=(to-from)*3;i++){
      const x=from+i/3;
      ribs.push([x,(10+r)/2,a,.029,9.93-r,.042]);
      if(i%3===0)ribs.push([x,(10+r)/2,a,.058,9.95-r,.055]);
      if(i%3!==0)conduit.push([x,9.32,a+sign*.004,.162,.014,.021]);
    }
    for(const radius of [9.948,9.39,r+.13,r+.05]){
      edges.push([(to+from)/2,radius,a,to-from,.049,.106]);
    }
  }
  bracket(parent,'Transverse frames',hardware.iron,ribs);
  bracket(parent,'Reinforced section edges',hardware.brass,edges);
  bracket(parent,'Service marks',hardware.warm,conduit);
}
// Kilometres. Refine each of the 192 cutaway sectors eightfold on the
// inhabited surfaces. The maximum radial error drops from 1.08 m to 17 mm.
// At the bowls, blend back to their exact original chords over 200 m.
function belt(parent,name,mat,r,lo,hi,xs,uv,knots=[]){
  const vertices=[],normals=[],tex=[],index=[];
  const angles=[lo,hi,...knots.filter(k=>k>lo&&k<hi)];
  for(let j=Math.floor(lo*8)+1;j/8<hi;j++)angles.push(j/8);
  angles.sort((a,b)=>a-b);
  const n=xs.length;
  for(const i of angles){
    const a=i*delta;
    for(let j=0;j<n;j++){
      const x=xs[j],k=vertices.length/3;
      const radius=Math.abs(x)===20?r*Math.cos(delta/2)/Math.cos((i-Math.floor(i)-.5)*delta):r;
      vertices.push(...point(x,radius,a));
      normals.push(0,-Math.cos(a),-Math.sin(a));
      tex.push(...uv(x,a));
      if(k>=n&&j)index.push(k-n-1,k-n,k,k-n-1,k,k-1);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
  geo.setIndex(index);
  mesh(parent,name,geo,mat).receiveShadow=true;
}

function plainWithLights(parent,s,r,lo,hi,terrain,data,angles){
  const {lights,sea}=data,coast=sea.width/2,first=coast+lights.shoreGap,last=first+lights.length;
  const half=lights.width/(2*r*delta);
  const wells=angles.map(a=>a/delta).filter(k=>k>lo&&k<hi);
  const corners=wells.flatMap(k=>[k-half,k+half]);
  function patch(stations,from,to){
    const xs=stations.map(x=>x*s);
    if(s<0)xs.reverse();
    belt(parent,s<0?'Northern plain':'Southern plain',terrain,r,from,to,xs,
      (x,a)=>[(Math.abs(x)-coast)/(20-coast),s<0?a/TAU:1.25-a/TAU],corners);
  }
  patch([coast,first],lo,hi);
  patch([last,19.8,20],lo,hi);
  let edge=lo;
  for(const k of wells){
    patch([first,last],edge,k-half);
    edge=k+half;
    // A person on the luminous floor provides a human scale at the mouth.
    const observer=s<0&&Math.abs(k*delta-angles[1])<1e-8 ? new T.Vector2(-lights.length*500+59,2.8):null;
    const x=s*(first+last)/2;
    trenches(parent,r,x,k*delta,lights,observer);
    if(observer)surveyor(parent,x+observer.x/1000,r+lights.depth,k*delta+observer.y/(1000*r),.23);
  }
  patch([first,last],edge,hi);
}

function panels(parent,lo,hi,hardware){
  const rng=randomStream(313);
  const grooves=[],rim=[],markers=[];
  for(const sign of [-1,1]){
    for(const x of [19.94,19.79,18.95,17.45,5.4]){
      for(let i=lo*2;i<hi*2;i++){
        const a=(i+.5)*delta/2;
        if(i%12===0||rng()>.68)
          grooves.push([sign*x,9.996,a,x===19.79?.16:.048,.022,.157]);
        if(x===19.79&&i%3===0)rim.push([sign*x,10.01,a,.075,.023,.139]);
        if(x===19.94&&i%14===0)markers.push([sign*x,10.018,a,.014,.014,.022]);
      }
    }
  }
  bracket(parent,'Hull interlocks',hardware.iron,grooves);
  bracket(parent,'Perimeter joints',hardware.grey,rim);
  bracket(parent,'Peripheral marks',hardware.warm,markers);
}

export function build(data,{lazyHull=false,lazyDiagram=false,lazyInterior=false,maps={}}={}) {
  const vessel=new T.Group();vessel.name='Rama';
  const shell=group(vessel,'Exterior');
  const interior=group(vessel,'Interior');
  const lid=group(vessel,'Removable arc');
  const section=group(vessel,'Cut edges');
  const outer=solid({color:0xdce4ef,metalness:.32,roughness:.65,bumpScale:.016});
  const terrain=solid({roughness:.84,metalness:.13,emissive:0x7a837a,side:T.DoubleSide});
  const waves=solid({color:0xe0c7da,roughness:.47,metalness:.16,bumpScale:.15,
    emissive:0x636574,side:T.DoubleSide});
  const hardware={
    iron:solid({color:0x292f31,roughness:.75,metalness:.25}),
    brass:solid({color:0xb09063,roughness:.51,metalness:.4}),
    grey:solid({color:0x847f71,roughness:.69,metalness:.28}),
    section:solid({roughness:.62,metalness:.25,side:T.DoubleSide}),
    warm:new T.MeshBasicMaterial({color:0xffc37c})
  };
  const north=data.projection.referenceRadius,sea=north+data.sea.northCliff,south=sea-data.sea.southCliff;
  const start=-1,end=53;
  const arc=[[-20,10],[-19.94,10],[-19.9,9.96],[-19.75,9.96],[-19.71,10],
    [-17.6,10],[-17.56,9.955],[-17.49,9.955],[-17.45,10],[-5.4,10],[-5.38,9.973],
    [-5.33,9.973],[-5.31,10]];
  arc.push(...arc.slice().reverse().map(([x,r])=>[-x,r]));
  for(const s of [-1,1]){
    const radii=[[20,10],[20.25,10],[20.32,9.93],[20.68,9.93],[20.75,10],[21.12,10],
      [21.18,9.96],[21.29,9.96],[21.36,10],[23.7,10],[23.77,9.987],[23.88,9.987],[23.92,10],
      [24.4,10],[24.5,9.98],[24.86,9.86]].map(([x,r])=>[x*s,r]);
    surface(shell,'End casing',outer,radii,0,192,s===1);
    surface(shell,'Recessed end ring',hardware.iron,[[s*20.34,9.932],[s*20.66,9.932]],0,192,s===1);
    surface(shell,'End fillet',hardware.brass,[[s*20.52,9.94],[s*20.56,9.94]],0,192,s===1);
  }
  const bands=[[shell,interior,end,start+192],[lid,lid,start,end]];
  for(const [outside,,lo,hi] of bands){
    surface(outside,'Outer barrel',outer,arc,lo,hi,true);
    panels(outside,lo,hi,hardware);
  }
  // Only the outer slice follows shell visibility. The cities and terrain
  // added to the same lid later remain available for walking and collisions.
  const cover=lid.children.slice();
  let occupied,isolated=false;
  function populate(){
    if(occupied)return;
    for(const s of [-1,1]){
      const R=s<0?north:south;
      surface(section,'Transverse wall',hardware.section,[[20*s,R],[20*s,10]],start,end,false,(_,r,a)=>[a*.9,(r-R)/(10-R)]);
      for(const radius of [R+.05,R+.15,9.34,9.92])
        surface(section,'Revealed layers',hardware.brass,[[19.983*s,radius],[19.983*s,radius+.045]],start,end,s>0);
    }

    cutWall(section,hardware.section,start*delta,1,north,south,sea,hardware);
    cutWall(section,hardware.section,end*delta,-1,north,south,sea,hardware);
    const lights=data.lights;
    const angles=data.stairs.angles.map(degrees=>degrees*TAU/360+lights.relativeToStairsX/north);
    for(const [,inside,lo,hi] of bands){
      for(const s of [-1,1]){
        let R=s<0?north:south;
        plainWithLights(inside,s,R,lo,hi,terrain,data,angles);
      }
      shoreline(inside,data,lo,hi);
      const w=data.sea.width;
      belt(inside,'Cylindrical Sea',waves,sea,lo,hi,[-w/2,-w/2+.06,w/2-.06,w/2],(x,a)=>[x/w+.5,a/TAU]);
    }
    raft(interior,data,(data.landing.x-.08032)/north,-4.9961);
    const towns=group(interior,'Settlements');
    settlements(towns,data);
    towns.traverse(o=>{if(o.isMesh&&!o.material.isMeshBasicMaterial){o.castShadow=true;o.receiveShadow=true;}});
    // The cut crosses the uninhabited gaps. Move complete cities with
    // their section of the cylinder, including the southern settlements.
    for(const city of data.cities){
      const a=city.x/north;
      const site=towns.getObjectByName(city.id);
      if(a>start*delta&&a<end*delta)lid.add(site);
      // Keep the boots on the actual street chords, clear of the centre line.
      if(city.id==='paris')
        surveyor(site.parent,city.z-20-.0155,north-.00125,(city.x+.0038)/north,.16);
      if(city.id==='london'){
        const b=(city.x-.004)/north, da=delta/8;
        const ground=north*Math.cos(da/2)/Math.cos(b%da-da/2);
        surveyor(site.parent,city.z-20-.497,ground,b,-.3);
      }
    }
    // On the island the expedition wears flotation vests (23-02).
    for(const [u,v,heading] of islandCrew){
      surveyor(interior,v,sea-.067,(data.island.x+u)/north,heading,true);
    }
    poles(interior,data);
    const passage=approach(interior);
    // Avoid drawing kilometres of hidden terrain during the arrival.
    // Visibility never removes surfaces from the collision index.
    occupied=[...interior.children.filter(o=>o!==passage),...lid.children.slice(cover.length)];
    if(isolated)for(const item of occupied)item.visible=false;
  }
  function open(value,zone){
    if(zone!=='hull')populate();
    // A landing chooses the real zone on its first shot. Paint the ground
    // before the indoor materials are cloned, even in the entrance passage.
    if(!terrain.map&&zone!=='hull'&&zone!=='landing'){
      terrain.map=terrain.emissiveMap=texture(maps.plain??plain());
      terrain.needsUpdate=true;
    }
    // The animated sea has its own shader. Only the cutaway uses these maps.
    if(value&&!waves.map){
      waves.map=waves.bumpMap=waves.emissiveMap=texture(maps.water??water(data));
      hardware.section.map=texture(sandwich());
      waves.needsUpdate=hardware.section.needsUpdate=true;
    }
    lid.visible=!value;
    section.visible=value;
    const alone=zone==='hull'||zone==='passage';
    if(alone!==isolated){
      if(occupied)for(const item of occupied)item.visible=!alone;
      isolated=alone;
    }
  }
  // A direct visit to a city never sees the outer skin. Defer its large
  // procedural maps and the airlocks until the first exterior or approach.
  let built=false;
  function hull(on){
    if(on&&!built){
      outer.map=outer.bumpMap=texture(maps.armour??armour());
      disks(shell);
      built=true;
    }
    if(!on&&built&&shell.visible){
      // Retain the canvases for re-entry but free their GPU allocations.
      const maps=new Set();
      shell.traverse(o=>{if(o.material?.map)maps.add(o.material.map);});
      for(const map of maps)map.dispose();
    }
    shell.visible=on;
    for(const part of cover)part.visible=on;
  }
  if(lazyInterior)open(false,'hull');
  else if(lazyDiagram){populate();lid.visible=false;}
  else open(true);
  hull(!lazyHull);
  return {vessel,open,hull,populate,lid,section,interior,shell};
}
