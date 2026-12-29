import * as T from './vendor/three.module.min.js';
import {armour,plain,water,sandwich,randomStream} from './surfaces.js';
import {settlements} from './settlements.js?v=4';
import {poles} from './poles.js?v=7';
import {disks} from './disks.js?v=7';
import {approach} from './north.js';

const TAU=2*Math.PI, delta=TAU/192;
const point=(x,r,a)=>[x,r*Math.cos(a),r*Math.sin(a)];
const solid=opt=>new T.MeshStandardMaterial(opt);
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
// Split the plain at each rectangular aperture. The bottom of each lamp
// sits forty metres behind the adjoining ground, with a lip on either side.
function plainWithLights(parent,s,r,lo,hi,terrain,hardware,lights,angles){
  const {length,width,shoreGap}=lights, first=5+shoreGap,last=first+length;
  function patch(u,v,from,to){
    const tile=surface(parent,s<0?'Northern plain':'Southern plain',terrain,
      [[s*u,r],[s*v,r]],from,to,s<0,(x,r,a)=>[(Math.abs(x)-5)/15,a/TAU]);
    tile.receiveShadow=true;
  }
  patch(5,first,lo,hi);
  patch(last,20,lo,hi);
  const half=width/(2*r*delta);
  let edge=lo;
  for(const a of angles) {
    const k=a/delta;
    if(k<=lo||k>=hi)continue;
    patch(first,last,edge,k-half);
    edge=k+half;
    trenches(parent,r,s*(first+last)/2,a,hardware,lights);
  }
  patch(first,last,edge,hi);
}
function trenches(parent,r,x,a,hardware,{length,width,depth}) {
  // 100 m mouth, 40 m depth, banks approximately 60 degrees.
  const run=depth/Math.tan(Math.PI/3),rim=[],bars=[];
  for(const d of [-1,1]){
    const edge=a+d*(width/2+.005)/r;
    rim.push([x,r+depth/2,a+d*(width-run)/2/r,length,Math.hypot(run,depth)+.002,.002,-d*Math.PI/6]);
    rim.push([x+d*(length+.003)/2,r+depth/2,a,.006,depth+.001,width+.003]);
    rim.push([x,r-.0003,edge,length+.015,.0018,.01]);
    bars.push([x,r-.0013,edge,length+.015,.00035,.001]);
    for(let i=0;i<=100;i++){
      rim.push([x+length*(i/100-.5),r-.001,edge,.002,.001,.009]);
      if(i%10===0)bars.push([x+length*(i/100-.5),r-.0015,edge,.004,.001,.008]);
    }
  }
  bracket(parent,'Lamp housings',hardware.iron,rim);
  bracket(parent,'Light well trims',hardware.brass,bars);
  bracket(parent,'Linear sun',hardware.sun,[[x,r+depth+.005,a,length,.01,width-2*run+.004]]);
  const glow=new T.PlaneGeometry(length,1.48);
  // Perpendicular local Y spans the lip of the trench.
  const halo=mesh(parent,'Light spill',glow,hardware.halo);
  halo.position.set(...point(x,r-.078,a));halo.rotation.x=a+Math.PI/2;
}
// Low relief under raking light. Each course uses the local radial frame.
// Leave the sea, six straight valleys and mapped town footprints clear.
function serviceFields(parent,r,s,lo,hi,angles,hardware){
  const rng=randomStream(s*8686+lo),slabs=[],vents=[],ducts=[];
  for(let k=0;k<(hi-lo)*.24;k++){
    const a0=(lo+2+rng()*(hi-lo-4))*delta, x0=6.2+rng()*12.6;
    if(angles.some(a=>Math.abs(a-a0)<.108))continue;
    if(s<0&&((Math.abs(a0-Math.PI)<.22&&Math.abs(x0-12)<1.75)||
      (Math.abs(a0-1.525)<.21&&Math.abs(x0-9.8)<1.6)))continue;
    const length=3+Math.floor(9*rng()), pitch=.088;
    for(let i=0;i<length;i++){
      const x=s*(x0+(i-length/2)*pitch);
      for(const side of [-1,1]){
        if(rng()>.77)continue;
        const a=a0+side*.017, size=.051+rng()*.142, depth=.012+rng()**2*.054;
        slabs.push([x,r-depth/2,a,pitch-.008,depth+.005,size]);
        vents.push([x,r-depth-.002,a,.052,.005,size*.66]);
        if(i%3===1)vents.push([x+.034,r-depth-.004,a,.005,.009,size*.82]);
      }
    }
    for(const side of [-1,1]){
      ducts.push([s*x0,r-.007,a0+side*.0016,length*pitch+.14,.018,.012]);
      ducts.push([s*x0,r-.012,a0+side*.033,length*pitch,.031,.037]);
    }
  }
  bracket(parent,'Plain access plates',hardware.grey,slabs);
  bracket(parent,'Raised grilles',hardware.iron,vents);
  bracket(parent,'Paired conduits',hardware.brass,ducts);
}
function landing(parent,location,north,sea,mats){
  const a=location.x/north,x=location.z-20, steps=[],sides=[];
  // Treads in metres. Continue the last few steps below water level.
  for(let i=0;i<260;i++){
    steps.push([x+i*.00031,north+i*.0002,a,.00034,.00024,.0024]);
    if(i%4===0)for(const d of [-1,1])
      sides.push([x+i*.00031,north+i*.0002-.00046,a+d*.0012/north,.0001,.00115,.0001]);
  }
  sides.push([x+.078,sea-.0004,a,.005,.0006,.004]);
  bracket(parent,'North shore descent',mats.brass,steps);
  bracket(parent,'Landing and guards',mats.iron,sides);
}
function cliff(parent,x,r,sea,start,end,mats){
  const s=x<0?1:-1,d=sea-r;
  const wall=surface(parent,'Seawall',mats.section,[[x,r],[x,sea+.003]],start,end,false,
    (_,v,a)=>[a*1.3,(v-r)/d]);
  wall.receiveShadow=true;
  surface(parent,'Coastal parapet',mats.brass,[[x-s*.004,r],[x-s*.003,r-.0003],[x,r-.0003],[x,r]],start,end);
  surface(parent,'Waterline',mats.foam,[[x+s*.0005,sea-.0003],[x+s*.011,sea-.0001]],start,end);
  const b=[],l=[];
  for(let i=start*4+1;i<end*4;i++){
    const a=delta*i/4;
    b.push([x+s*.0005,r+d*.48,a,.0014,d*.96,.0016]);
    if(i%7===0)l.push([x+s*.001,r+d*.22,a,.0016,.0012,.001]);
  }
  bracket(parent,'Seawall joints',mats.iron,b);
  bracket(parent,'Shore beacons',mats.warm,l);
}
function halo(){
  const c=document.createElement('canvas');
  c.width=8;c.height=128;
  const ctx=c.getContext('2d'),grad=ctx.createLinearGradient(0,0,0,128);
  for(const [t,q] of [[0,0],[.25,.08],[.44,.42],[.5,1],[.56,.42],[.75,.08],[1,0]])
    grad.addColorStop(t,'rgba(131,232,255,'+q+')');
  ctx.fillStyle=grad;ctx.fillRect(0,0,8,128);
  const m=new T.CanvasTexture(c);
  m.colorSpace=T.SRGBColorSpace;
  return new T.MeshBasicMaterial({map:m,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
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

export function build(data) {
  const vessel=new T.Group();vessel.name='Rama';
  const shell=group(vessel,'Exterior');
  const interior=group(vessel,'Interior');
  const lid=group(vessel,'Removable arc');
  const section=group(vessel,'Cut edges');
  const exterior=armour(),ground=plain(),ocean=water(data);
  const outer=solid({map:exterior,color:0xdce4ef,metalness:.32,roughness:.65,bumpMap:exterior,bumpScale:.016});
  const terrain=solid({map:ground,bumpMap:ground,bumpScale:.017,roughness:.84,
    metalness:.13,emissiveMap:ground,emissive:0x7a837a,side:T.DoubleSide});
  const waves=solid({map:ocean,roughness:.47,metalness:.16,bumpMap:ocean,bumpScale:.15,
    emissiveMap:ocean,emissive:0x537d88,side:T.DoubleSide});
  const hardware={
    iron:solid({color:0x292f31,roughness:.75,metalness:.25}),
    brass:solid({color:0xb09063,roughness:.51,metalness:.4}),
    grey:solid({color:0x847f71,roughness:.69,metalness:.28}),
    section:solid({map:sandwich(),roughness:.62,metalness:.25,side:T.DoubleSide}),
    sun:new T.MeshBasicMaterial({color:0xe1ffff}),
    warm:new T.MeshBasicMaterial({color:0xffc37c}),
    foam:new T.MeshBasicMaterial({color:0x98e3df}),
    halo:halo()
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
    const R=s<0?north:south;
    surface(section,'Transverse wall',hardware.section,[[20*s,R],[20*s,10]],start,end,false,(_,r,a)=>[a*.9,(r-R)/(10-R)]);
    for(const radius of [R+.05,R+.15,9.34,9.92])
      surface(section,'Revealed layers',hardware.brass,[[19.983*s,radius],[19.983*s,radius+.045]],start,end,s>0);
  }
  disks(shell);
  cutWall(section,hardware.section,start*delta,1,north,south,sea,hardware);
  cutWall(section,hardware.section,end*delta,-1,north,south,sea,hardware);
  const lights=data.lights;
  const angles=data.stairs.angles.map(degrees=>degrees*TAU/360+lights.relativeToStairsX/north);
  for(const [outside,inside,lo,hi] of [[shell,interior,end,start+192],[lid,lid,start,end]]){
    surface(outside,'Outer barrel',outer,arc,lo,hi,true);
    panels(outside,lo,hi,hardware);
    for(const s of [-1,1]){
      let R=s<0?north:south;
      plainWithLights(inside,s,R,lo,hi,terrain,hardware,lights,angles);
      serviceFields(inside,R,s,lo,hi,angles,hardware);
      cliff(inside,s*5,R,sea,lo,hi,hardware);
    }
    surface(inside,'Cylindrical Sea',waves,[[-5,sea],[5,sea]],lo,hi,false,
      (x,r,a)=>[(x+5)/10,a/TAU]).receiveShadow=true;
  }
  landing(interior,data.landing,north,sea,hardware);
  const towns=group(interior,'Settlements');
  settlements(towns,data);
  towns.traverse(o=>{if(o.isMesh&&!o.material.isMeshBasicMaterial){o.castShadow=true;o.receiveShadow=true;}});
  lid.add(towns.getObjectByName('london'));
  poles(interior,data);
  approach(interior);
  function open(value){lid.visible=!value;section.visible=value;}
  open(true);
  return {vessel,open,lid,section,interior,shell};
}
