import * as THREE from 'three';
import { woodMap, clothMap } from './furniture-finishes.js';

const floor=-.014;
const cube=new THREE.BoxGeometry(1,1,1);
const ball=new THREE.SphereGeometry(1,16,10);
const tau=Math.PI*2;
const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
function material(name,color,roughness=.75,extra={}) {
  return new THREE.MeshStandardMaterial({name,color,roughness,...extra});
}
const m={
  stool:material('Stool edge · maple veneer','#b49972',.65,{map:woodMap}),
  steel:material('Stool square tube · grey enamel','#92928b',.47,{metalness:.28}),
  rubber:material('Stool foot and shoe rubber','#373836'),
  kraft:material('Open corrugated carton','#aa8763',.91),
  kraftEdge:material('Corrugated fold edge','#80674d',.93),
  tape:material('Amber packing tape','#cf9855',.35),
  film:material('Fine stretch-wrap laps','#d8dedb',.25,{transparent:true,opacity:.19,depthWrite:false,side:THREE.DoubleSide}),
  cream:material('Cream laundry tub','#e4ddc8',.33,{vertexColors:true}),
  sage:material('Celadon washbowl','#c9c5ad',.38,{vertexColors:true}),
  pink:material('Fluted dusty-pink washbowl','#cbb5a6',.36,{vertexColors:true}),
  lilac:material('Mauve shallow washing dish','#bc91a6',.37,{vertexColors:true}),
  sack:material('Translucent gathered shopping film','#e0ded7',.30,{side:THREE.DoubleSide,transparent:true,opacity:.33,depthWrite:false}),
  mint:material('Pale mint crumpled film','#c7d8c1',.48,{side:THREE.DoubleSide}),
  blush:material('Rose wrapper film','#d59d9e',.40,{side:THREE.DoubleSide}),
  red:material('Red bundle in the clear bag','#bd534c',.50),
  dark:material('Grey trainer upper','#444547',.86),
  orange:material('Orange trainer collar piping','#dc6950',.83),
  sole:material('Trainer light grey sole','#c2bdad',.67),
};
const clothes={};
for(const [name,tint] of Object.entries({slate:'#747887',blue:'#747a91',denim:'#636676',
  dove:'#a5a198',linen:'#d3cfc2',olive:'#68674f',grey:'#777773',white:'#e4e1d5'})) {
  clothes[name]=material('Laundry textile · '+name,tint,.94,{map:clothMap,side:THREE.DoubleSide});
}

function group(parent,name,x=0,y=0,z=0,yaw=0){
  const g=new THREE.Group();g.name=name;g.position.set(x,y,z);g.rotation.y=yaw;parent.add(g);return g;
}
function mesh(p,geometry,finish,x=0,y=0,z=0){
  const o=new THREE.Mesh(geometry,finish);o.position.set(x,y,z);o.receiveShadow=true;
  o.castShadow=!finish.transparent;p.add(o);return o;
}
function box(p,finish,x,y,z,w,h,d) {
  const o=mesh(p,cube,finish,x,y,z);o.scale.set(w,h,d);return o;
}
function ellipsoid(p,finish,x,y,z,rx,ry,rz){
  const o=mesh(p,ball,finish,x,y,z);o.scale.set(rx,ry,rz);return o;
}
function tube(p,finish,points,r,segments=14) {
  const curve=new THREE.CatmullRomCurve3(points.map(a=>vec(...a)));
  return mesh(p,new THREE.TubeGeometry(curve,segments,r,5,false),finish);
}
function sheet(p,finish,cols,rows,point,flip=false) {
  const xyz=[],uv=[],index=[],color=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const u=i/cols,v=j/rows,[x,y,z,shade]=point(u,v,j);
    xyz.push(x,y,z);uv.push(u,v);
    if(shade!==undefined)color.push(shade,shade,shade);
    if(i===cols||j===rows)continue;
    const a=j*(cols+1)+i,b=a+1,c=a+cols+1,d=c+1;
    index.push(...(flip?[a,c,b,b,c,d]:[a,b,c,b,d,c]));
  }
  const geo=new THREE.BufferGeometry();geo.setIndex(index);
  geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  if(color.length)geo.setAttribute('color',new THREE.Float32BufferAttribute(color,3));
  geo.computeVertexNormals();return mesh(p,geo,finish);
}

function bowl(p,name,finish,x,y,z,rx,rz,h,ribs=0,ears=false){
  const node=group(p,name,x,y,z);
  // A single section travels up the outside, over the rounded lip and down the inside.
  const shape=[[.015,0,0],[.64,0,0],[.72,.04,.4],[.79,.19,1],[.95,.86,1],
    [.965,.93,.32],[1,.944,0],[1.023,.962,0],[1.027,.982,0],[1.013,1,0],
    [.987,1.004,0],[.966,.982,0],[.944,.937,0],[.913,.865,0],
    [.745,.19,0],[.692,.091,0],[.645,.071,0],[.014,.071,0]];
  const sides=ribs?112:56;
  sheet(node,finish,sides,shape.length-1,(u,v,j)=>{
    const [r,yFrac,fluted]=shape[j],a=tau*u;
    const fluting=ribs?.012*fluted*(.5+.5*Math.cos(ribs*a)):0;
    const lip=ears&&j>=5&&j<=12 ? .055*Math.pow(Math.abs(Math.cos(a)),14)*Math.sin((j-5)*Math.PI/7) : 0;
    const d=r+fluting+lip;
    const shade=j>12?.80+.20*yFrac:1;
    return [Math.cos(a)*d*rx,h*yFrac,Math.sin(a)*d*rz,shade];
  },true);
  return node;
}

function clothHeap(p,tint,x,y,z,w,d,loft,angle,phase){
  const g=group(p,'Folded wet fabric',x,y,z,angle);
  return sheet(g,clothes[tint],18,13,(u,v)=>{
    const s=2*u-1,t=2*v-1,edge=Math.sin(Math.PI*u)*Math.sin(Math.PI*v);
    const crease=Math.cos(s*9.6+t*2.8+phase)+.42*Math.sin(t*12-s*3+phase);
    const px=w*(s*.5+.07*Math.sin(4*v+phase)*edge)*(1-.17*t*t);
    const pz=d*(t*.5+.05*Math.sin(s*6+phase))*(1-.12*s*s);
    return [px,loft*(.15+.70*edge+.22*crease*(.17+.83*edge)),pz];
  },true);
}
function floorBasins(p){
  const green=bowl(p,'Floor · sage bowl with overflowing blue laundry',m.sage,1.118,floor,2.363,.171,.168,.133);
  clothHeap(green,'denim',.007,.049,.015,.219,.216,.074,.22,.41);
  clothHeap(green,'slate',.025,.086,-.032,.179,.119,.067,-.58,1.6);
  clothHeap(green,'blue',.023,.097,.050,.121,.119,.071,.93,1.25);
  const path=new THREE.CatmullRomCurve3([[.025,.099,0],[-.052,.110,0],[-.109,.138,0],
    [-.154,.146,0],[-.178,.129,0],[-.196,.068,0],[-.202,.024,0]].map(a=>vec(...a)));
  sheet(green,clothes.blue,17,24,(u,v)=>{
    const pt=path.getPoint(v),s=2*u-1;
    return [pt.x+.005*Math.cos(12*u+v),pt.y+.010*Math.cos(15*u+v*2),
      -.017+s*(.056+.018*v)+.008*Math.sin(v*6)];
  },true);
  const pink=bowl(p,'Floor · ribbed pink bowl',m.pink,1.141,floor,2.701,.151,.151,.143,32);
  clothHeap(pink,'dove',-.011,.027,-.009,.160,.131,.056,-.44,.69);
  clothHeap(pink,'linen',.012,.044,.007,.131,.080,.051,.55,2.43);
}

function trainer(p,x,z,angle){
  const shoe=group(p,'Orange-lined trainer',x,0,z,angle);
  const shape=(a,scale)=>{
    const v=Math.cos(a),s=Math.sin(a);
    const half=.045*(.91-.08*v+.15*Math.cos((v+.25)*3.2));
    return [scale*s*half,scale*v*.114];
  };
  const layers=[[.96,0],[1,.007],[1,.016],[.98,.024]];
  sheet(shoe,m.sole,30,3,(u,v,j)=>{
    const a=tau*u,[x,z]=shape(a,layers[j][0]);return [x,layers[j][1]+.005*Math.pow(Math.max(0,-Math.cos(a)),5),z];
  });
  const rows=[[.98,0],[.94,.33],[.77,.67],[.48,.88],[.03,1]];
  sheet(shoe,m.dark,32,4,(u,v,j)=>{
    const a=tau*u,f=Math.cos(a),[x,z]=shape(a,rows[j][0]);
    return [x,.023+rows[j][1]*(.036+.009*f),z+rows[j][1]*.011];
  });
  ellipsoid(shoe,m.dark,0,.057,.057,.034,.022,.040);
  const collar=Array.from({length:27},(_,i)=>{const a=tau*i/26;
    return [.029*Math.cos(a),.078+.005*Math.sin(a),.057+.036*Math.sin(a)];});
  tube(shoe,m.orange,collar,.0037,28);
  ellipsoid(shoe,m.rubber,0,.077,.057,.026,.0018,.032);
  const tongue=ellipsoid(shoe,m.dark,0,.068,.016,.022,.006,.032);tongue.rotation.x=-.30;
  for(let i=0;i<3;i++){
    const dz=-.001-.016*i;
    tube(shoe,m.sole,[[-.018,.064-.004*i,dz-.005],[0,.068-.004*i,dz],
      [.018,.064-.004*i,dz+.006]],.0016,5);
  }
  for(const side of [-1,1])tube(shoe,m.sole,[[side*.035,.039,.070],[side*.037,.047,.037],
    [side*.038,.046,.007],[side*.040,.038,-.032]],.0027,9);
}

function openBox(p){
  const carton=group(p,'Open narrow corrugated carton beside stool',.449,0,2.00,-.032);
  const w=.174,d=.337,h=.298,t=.004;
  box(carton,m.kraft,0,.003,0,w,.006,d);
  for(const side of [-1,1]){
    box(carton,m.kraft,side*(w-t)/2,h/2,0,t,h,d);
    box(carton,m.kraft,0,h/2,side*(d-t)/2,w,h,t);
    const flap=group(carton,'Creased end flap',0,h,side*d/2);
    flap.rotation.x=side*(side<0?.42:.66);
    box(flap,m.kraft,0,.024,0,w-.003,.048,.003);
    box(flap,m.kraftEdge,0,.048,0,w-.003,.0015,.003);
  }
  const returnFlap=group(carton,'Folded long flap',-w/2,h,0);
  returnFlap.rotation.z=.48;
  box(returnFlap,m.kraft,0,.019,0,.003,.038,d-.005);
  const bottle=group(carton,'Recycled bottle inside open box',-.008,.179,-.014,-.07);
  bottle.rotation.x=.68;
  const profile=[[0,0],[.024,0],[.032,.019],[.029,.036],[.031,.073],
    [.026,.098],[.014,.107],[.012,.125],[0,.126]];
  mesh(bottle,new THREE.LatheGeometry(profile.map(a=>new THREE.Vector2(...a)),18),m.dark);
  for(let i=0;i<6;i++)box(carton,m.kraftEdge,-.025+i*.006,.091,.171,.0018,.028,.001);
}

function cartonFinish(orange){
  const w=160,h=192,data=new Uint8Array(w*h*4);
  let state=orange?19:71;
  const grain=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const inside=(x,y,l,r,b,t)=>x>=l&&x<=r&&y>=b&&y<=t;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/(w-1),v=y/(h-1),i=(y*w+x)*4;
    let rgb=orange?[191,138,70]:[105,106,105];
    if(orange){
      // Small shipping pictograms and blank product panel. No information from a real shipping label.
      const glass=Math.abs(u-.34)<.035*(1-Math.max(0,(.60-v)/.08))&&v>.52&&v<.60;
      const stem=inside(u,v,.337,.344,.50,.54)||inside(u,v,.321,.36,.495,.501);
      const arrow=inside(u,v,.64,.65,.51,.57)||(v>=.57&&v<.605&&Math.abs(u-.645)<(.606-v)*.60);
      const stripe=inside(u,v,.21,.77,.806,.814)||inside(u,v,.25,.72,.771,.777);
      if(glass||stem||arrow||stripe)rgb=[219,208,171];
    }else{
      const panel=inside(u,v,.18,.81,.30,.79);
      if(panel)rgb=[90,95,97];
      const motif=Math.abs(Math.sqrt(((u-.51)/.27)**2+((v-.51)/.19)**2)-.78)<.045;
      const label=inside(u,v,.222,.35,.683,.701)||inside(u,v,.222,.40,.644,.652);
      if(motif||label)rgb=[155,157,146];
    }
    const arc=v*28+.75*Math.sin(u*10+v*8)+.3*Math.sin(u*24+v*7);
    const stretch=Math.pow(Math.max(0,Math.cos(tau*arc)),7)*(.30+.70*Math.sin((u+.06)*Math.PI)**2);
    const tracks=Math.pow(Math.max(0,Math.cos(tau*(v*48+.32*u+.23*Math.sin(u*22)))),10);
    const bright=10*stretch+4*tracks+5*(grain()-.5);
    for(let c=0;c<3;c++) data[i+c]=Math.max(0,Math.min(255,Math.round(rgb[c]+bright)));
    data[i+3]=255;
  }
  const map=new THREE.DataTexture(data,w,h);map.colorSpace=THREE.SRGBColorSpace;
  map.name=orange?'Printed amber carton with wrap creases':'Grey printed carton beneath film';
  map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;map.generateMipmaps=true;map.needsUpdate=true;
  return material(map.name,'#ffffff',.52,{map});
}
const orangeCarton=cartonFinish(true), greyCarton=cartonFinish(false);
function stretchWrappedCarton(stool){
  const bottom=.438,w=.387,d=.387,h=.458;
  const carton=group(stool,'Orange-grey shipping carton in stretch film',0,bottom,0);
  box(carton,[greyCarton,greyCarton,m.tape,m.kraft,orangeCarton,orangeCarton],0,h/2,0,w,h,d);
  box(carton,m.tape,0,h+.0007,0,.044,.0012,d-.002);
  // Several broader turns catch light as the viewer moves around the two different printed faces.
  const hw=w/2+.0008,hd=d/2+.0008;
  const corners=[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd],[-hw,-hd]];
  for(let i=0;i<5;i++){
    const base=.051+.074*i;
    sheet(carton,m.film,24,1,(u,v)=>{
      const turn=u*4,k=Math.min(3,Math.floor(turn)),t=turn-k;
      const [ax,az]=corners[k],[bx,bz]=corners[k+1];
      const slope=.014*Math.sin(tau*u+i*.65)+.0025*Math.sin(19*u+2*i);
      const width=.005+.003*Math.sin(u*9+i);
      return [ax+(bx-ax)*t,base+slope+v*width,az+(bz-az)*t];
    });
  }
  return bottom+h+.0013;
}

function stoolStack(p){
  const stool=group(p,'Grey-legged stool supporting wrapped carton',.785,0,1.966);
  const w=.424,d=.424;
  box(stool,m.stool,0,.428,0,w,.020,d);
  for(const side of [-1,1])for(const end of [-1,1]){
    const x=side*.183,z=end*.182;
    box(stool,m.steel,x,.213,z,.018,.418,.018);
    box(stool,m.rubber,x,.004,z,.020,.008,.020);
  }
  for(const s of [-1,1]){
    box(stool,m.steel,s*.183,.403,0,.015,.028,.368);
    box(stool,m.steel,0,.403,s*.182,.368,.028,.015);
  }
  trainer(stool,-.066,.041,.056);trainer(stool,.046,.010,-.103);
  const support=stretchWrappedCarton(stool);
  const tub=bowl(stool,'Large cream wash tub with turned lip',m.cream,0,support,0,.216,.202,.183,0,true);
  clothHeap(tub,'grey',-.027,.048,.004,.206,.159,.060,-.38,.6);
  clothHeap(tub,'dove',.039,.065,-.003,.126,.095,.060,.53,2.2);
}

function waddedBag(p,name,finish,x,y,z,rx,rz,h,angle,phase){
  const g=group(p,name,x,y,z,angle);
  // The opening follows the puckered top edge. Irregular radial panels carry the shallow creases.
  sheet(g,finish,37,10,(u,v)=>{
    const a=tau*u,facets=Math.sin(7*a+phase+3*v)+.35*Math.cos(13*a-2*v);
    const belly=.62+.48*Math.sin(Math.PI*v)-.23*v;
    const r=belly+.076*facets;
    return [rx*(Math.cos(a)*r+.12*v),h*(v+.13*v**3*Math.sin(3*a+phase)+.035*v*Math.cos(7*a+phase)),
      rz*(Math.sin(a)*r+.18*v)];
  },true);
  return g;
}
function counterLaundry(p){
  const top=.865;
  const dish=bowl(p,'Counter · pink shallow basin with olive and pale clothes',m.lilac,1.329,top,2.098,.150,.148,.080);
  clothHeap(dish,'grey',-.001,.043,.006,.205,.171,.057,-.20,1.15);
  clothHeap(dish,'olive',.031,.084,.019,.185,.185,.074,.53,1.94);
  clothHeap(dish,'white',-.028,.096,-.024,.193,.076,.048,-.29,2.75);
  clothHeap(dish,'linen',-.038,.090,.044,.104,.063,.043,.70,.65);
  waddedBag(p,'Crumpled pink wrapper behind dish',m.blush,1.409,top,1.953,.067,.044,.102,.43,1.17);
  waddedBag(p,'Mint carry bag beside shallow dish',m.mint,1.146,top,2.115,.060,.084,.092,-.33,2.22);
  const clear=waddedBag(p,'Clear bag containing red laundry',m.sack,1.181,top,2.355,.069,.061,.114,.14,1.2);
  ellipsoid(clear,m.red,.006,.039,.005,.051,.038,.042).rotation.z=.35;
  clothHeap(clear,'linen',.005,.066,-.006,.068,.052,.025,.2,.52);
}
export function addBalconyLaundry(parent) {
  const scene=group(parent,'Balcony laundry storage');
  // Floor tiles top out 14 mm below the bedroom datum.
  const floorItems=group(scene,'Door-end storage',0,floor,0);
  stoolStack(floorItems);openBox(floorItems);
  floorBasins(scene);counterLaundry(scene);
}
