import * as T from '../vendor/three.module.min.js';

// X is the long axis. Cut both pressure shells on the same diametral
// plane, just clear of the Alpha stair and of New York's western tip.
export const split=62*Math.PI/96;
const pi=Math.PI;
const ivory=0xe7e5df;
const clay=color=>new T.MeshStandardMaterial({color,roughness:.85,flatShading:true});
function half(parent,title,profile,angle,channel,material){
  const points=[],indices=[],geometry=new T.BufferGeometry();
  const angles=Array.from({length:97},(_,i)=>angle+i*pi/96);
  if(channel){
    const {axes,radius,lip,floor}=channel;
    for(const a of axes)for(const offset of [-lip,-floor,floor,lip]){
      const cut=a+offset/radius;
      const t=(cut-angle+4*pi)%(2*pi);
      if(t<pi)angles.push(angle+t);
    }
    angles.sort((a,b)=>a-b);
  }
  // The only stationary points of a turn are on the axis.
  const axis=[];
  const rings=angles.map((a,i)=>profile.map(([x,r,recess],j)=>{
    if(!r&&i)return axis[j];
    let d=0;
    if(recess){
      const {axes,radius,lip,floor,depth}=channel;
      for(const az of axes){
        const u=radius*Math.abs(Math.atan2(Math.sin(a-az),Math.cos(a-az)));
        d=Math.max(d,depth*Math.min(1,(lip-u)/(lip-floor)));
      }
    }
    // Extra vertices at the lips must stay on the original chord, even
    // where this straight section meets a 192-sided bowl or the sea.
    const step=pi/96;
    if(channel)r*=Math.cos(step/2)/Math.cos(a-step*(Math.floor(a/step)+.5));
    const id=points.length/3;
    if(!r)axis[j]=id;
    points.push(x,(r+d)*Math.cos(a),(r+d)*Math.sin(a));
    return id;
  }));
  for(let i=1;i<rings.length;i++){
    const a=rings[i-1],b=rings[i];
    for(let j=0;j<a.length;j++){
      const k=(j+1)%a.length;
      if(a[j]!==b[j])indices.push(a[j],b[j],a[k]);
      if(a[k]!==b[k])indices.push(a[k],b[j],b[k]);
    }
  }
  const outline=profile.map(([x,r])=>new T.Vector2(x,r));
  const first=rings[0],last=rings.at(-1);
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(outline,[])){
    indices.push(first[c],first[b],first[a],last[a],last[b],last[c]);
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geometry.setIndex(indices);
  const part=new T.Mesh(geometry,material);
  part.name=title;
  parent.add(part);
}

function access(parent,material,cap){
  function port(y,z,radius,top,height,name){
    const coords=[-cap,y,z,-cap-height,y,z],tri=[];
    for(let i=0;i<48;i++){
      const a=2*pi*i/48,b=2+i*2,c=2+(i+1)%48*2;
      for(const [x,r] of [[-cap,radius],[-cap-height,top]])
        coords.push(x,y+r*Math.cos(a),z+r*Math.sin(a));
      tri.push(0,b,c,1,c+1,b+1,b,b+1,c,c,b+1,c+1);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    geo.setIndex(tri);
    const m=new T.Mesh(geo,material);
    m.name=name;parent.add(m);
  }
  port(0,0,.05,.05,.004,'Axial hatch');
  // Ch. 4, shot 16: three low, 10 m diameter bunkers. The 58 m
  // offset aligns the three internal portals (about 100 m apart).
  for(let j=0;j<3;j++){
    const a=(2*j+1)*pi/3;
    port(.058*Math.cos(a),.058*Math.sin(a),.005,.00435,.0045,'Airlock '+(j+1));
  }
}

export function hull(data,base,lid){
  const {referenceRadius:R,hullLength,hullDiameter,length}=data.projection;
  const end=hullLength/2,ro=hullDiameter/2,rim=length/2,coast=data.sea.width/2;
  const sea=R+data.sea.northCliff,south=sea-data.sea.southCliff;
  const shell=clay(ivory),water=clay(0xc9d0d2);
  shell.name='Plaster';water.name='Sea · pale plaster';
  const {shoreGap,width,depth,length:valley,relativeToStairsX}=data.lights;
  const near=coast+shoreGap,far=near+valley,run=depth/Math.sqrt(3);
  const axes=data.stairs.angles.map(a=>a*pi/180+relativeToStairsX/R);
  // Build the northern profiles clockwise, then mirror and reverse them
  // at the south end. The two bowl depths and hatch passage are inferred.
  function bowl(r){
    const p=[[-end,0],[-end,5.56],[-end+.032,5.60],[-end+.032,5.65],
      [-end,5.69],[-end,9.45],[-end+.04,9.49],[-end+.04,9.57],
      [-end,9.61],[-end,ro-.24],[-end+.045,ro-.12],[-end+.15,ro-.028],
      [-end+.26,ro],[-end+1.05,ro],[-end+1.09,ro-.05],[-end+1.18,ro-.05],
      [-end+1.22,ro],[-rim-.2,ro],[-rim-.14,ro-.07],[-rim,ro-.07]];
    const arc=end-rim-.5;
    for(let i=0;i<=32;i++){
      const u=(32-i)*pi/64;
      p.push([-rim-arc*Math.cos(u),r*Math.sin(u)]);
    }
    return p;
  }
  function plain(r){
    return [[-rim,r],[-rim,ro-.07],[-rim+.1,ro-.07],[-rim+.16,ro],
      [-coast-.16,ro],[-coast-.12,ro-.04],[-coast,ro-.04],[-coast,r],
      [-near,r],[-near-run,r,true],[-far+run,r,true],[-far,r]];
  }
  const flip=p=>p.reverse().map(([x,r,d])=>[-x,r,d]);
  const groove=radius=>({axes,radius,depth,lip:width/2,floor:width/2-run});
  for(const [g,angle] of [[base,split],[lid,split+pi]]){
    const add=(name,p,channel,mat=shell)=>half(g,name,p,angle,channel,mat);
    add('North bowl',bowl(R));
    add('Northern plain',plain(R),groove(R));
    // The higher cliff is on the southern side. Include the exposed
    // radial faces in the adjacent plain so the two shores can be read.
    add('Cylindrical Sea',[[-coast,sea],[-coast,ro-.04],[-coast+.12,ro-.04],
      [-coast+.16,ro],[coast-.16,ro],[coast-.12,ro-.04],
      [coast,ro-.04],[coast,sea]],null,water);
    add('Southern plain',flip(plain(south)),groove(south));
    add('South bowl',flip(bowl(south)));
  }
  access(base,shell,end);
}
