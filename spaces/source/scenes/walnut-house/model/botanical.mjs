// Local dimensions are in drawing pixels. Each arrangement uses one indexed
// surface for the stoneware and one for the stems, foliage and seed heads.
const {sin,cos,PI,pow}=Math;
const TAU=2*PI, golden=2.39996323;
const cache=new WeakMap();
function arrangement(api,x,z,h,s,kind){
  const {THREE:T,mesh,P}=api;
  let seed=(Math.round(x*1379+z*127+h*51)+103837)>>>0;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
  const range=(a,b)=>a+(b-a)*rand();
  const V=(a,b,c)=>new T.Vector3(a,b,c);
  const polar=(a,r,y)=>V(cos(a)*r,y,sin(a)*r);
  const up=V(0,1,0), col=c=>new T.Color(c);
  const add=(v,u)=>v.clone().add(u);
  const vary=(a,b)=>col(a).lerp(col(b),rand());
  const sheet=()=>({p:[],i:[],c:[]});
  const vessel=sheet(),plant=sheet();
  const put=(o,v,color,weight=1)=>{
    o.p.push(v.x/P,v.y/P,v.z/P);o.c.push(color.r*weight,color.g*weight,color.b*weight);
    return o.p.length/3-1;
  };
  function connect(o,a,b,n,loop=true){
    for(let j=0;j<(loop?n:n-1);j++){
      const k=(j+1)%n;
      o.i.push(a+j,a+k,b+j,b+j,a+k,b+k);
    }
  }
  function finish(){
    if(!cache.has(T))cache.set(T,new Map());
    const materials=cache.get(T);
    for(const [o,k,r] of [[vessel,'Thrown_stoneware',.55],[plant,'Botanical_foliage',.75]]){
      if(!materials.has(k))materials.set(k,new T.MeshStandardMaterial({
        name:k,side:T.DoubleSide,roughness:r,vertexColors:true
      }));
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));
      g.setAttribute('color',new T.Float32BufferAttribute(o.c,3));
      g.setIndex(o.i);g.computeVertexNormals();
      const obj=mesh(kind+'_'+k,g,materials.get(k),x,z,h,0);
      obj.scale.setScalar(s);
    }
  }
  // A flared rim, a rebated foot and a visible inner wall. Small uneven
  // changes in radius follow the horizontal marks of the potter's wheel.
  function pot(profile,n,earth=false){
    let last;
    const clay=earth?0x767a65:0xdad1bb;
    for(const [radius,height,c=clay,light=1] of profile){
      const first=vessel.p.length/3;
      for(let j=0;j<n;j++){
        const a=j*TAU/n, q=cos(3*a+height*.07)*.004+sin(a*8+height*.03)*.002;
        put(vessel,polar(a,radius*(1+q),height+Math.min(.017,height*.005)*sin(3*a)),col(c),light*range(.968,1.018));
      }
      if(last!==undefined)connect(vessel,first,last,n);
      last=first;
    }
  }
  function branch(points,r0,r1,c,n=5){
    let prev=0,side;
    for(let k=0;k<points.length;k++){
      const tangent=points[Math.min(points.length-1,k+1)].clone().sub(points[Math.max(k-1,0)]).normalize();
      if(!side)side=Math.abs(tangent.y)<.9?up.clone():V(1,0,0);
      const cross=new T.Vector3().crossVectors(tangent,side).normalize();
      side=new T.Vector3().crossVectors(cross,tangent).normalize();
      const r=r0+(r1-r0)*k/(points.length-1);
      const start=plant.p.length/3;
      for(let j=0;j<n;j++){
        const a=j*TAU/n;
        put(plant,points[k].clone().addScaledVector(side,r*cos(a)).addScaledVector(cross,r*sin(a)),c,1+.1*sin(3*a+.6*k));
      }
      if(k)connect(plant,prev,start,n);
      prev=start;
    }
  }
  function seedPod(p,r,c,axis=up){
    const v=axis.clone().normalize(),l=new T.Vector3().crossVectors(v,Math.abs(v.y)>.98?V(1,0,0):up).normalize();
    const t=new T.Vector3().crossVectors(l,v);
    const j=put(plant,p.clone().addScaledVector(v,-r*.68),c,.7);
    for(let k=0;k<5;k++){
      const a=k*TAU/5;
      put(plant,p.clone().addScaledVector(l,cos(a)*r).addScaledVector(t,sin(a)*r),c,range(.78,1));
    }
    const end=put(plant,p.clone().addScaledVector(v,r*.85),c,1.12);
    for(let k=0;k<5;k++)plant.i.push(j,j+1+k,j+1+(k+1)%5,end,j+1+(k+1)%5,j+1+k);
  }
  function blade(base,a,len,width,pitch,color,round=false,petal=false){
    const dir=polar(a,cos(pitch),sin(pitch));
    const side=polar(a+PI/2,1,0).applyAxisAngle(dir,range(-.76,.76));
    const top=new T.Vector3().crossVectors(side,dir).normalize();
    const arch=range(.10,.23)*len,drift=range(-.14,.14)*len,twist=range(-.29,.29);
    const shape=petal?[.07,.9,1,.16]:round?[.018,.71,.99,.92,.60,.035]:[.015,.48,.82,1,.86,.57,.013];
    const across=petal?[-1,0,1]:[-1,-.047,0,.047,1];
    const lobes=range(0,TAU);
    let prev=0;
    for(let k=0;k<shape.length;k++){
      const t=k/(shape.length-1),sinT=sin(PI*t),half=width*.5*shape[k];
      const mid=base.clone().addScaledVector(dir,len*t).addScaledVector(top,arch*sinT)
              .addScaledVector(side,drift*sinT*t);
      const start=plant.p.length/3;
      for(const u of across){
        const edge=Math.abs(u),rib=!petal&&!u;
        const variation=1+(edge>.95?.048*sin(k*2.03+lobes+u):0);
        const q=mid.clone().addScaledVector(side,half*u*variation)
               .addScaledVector(top,half*(edge*.23+twist*u*(2*t-1)+(rib?.046:0)+edge*.055*sin(k*1.94+u)));
        const pigment=rib?color.clone().lerp(col(0xb3b977),round?.13:.25):color;
        put(plant,q,pigment,(.78+.28*t)*(1+.085*u)*(edge>.9?1.06:1));
      }
      if(k)connect(plant,prev,start,across.length,false);
      prev=start;
    }
  }
  const mix=(a,b,t)=>a.clone().lerp(b,t);
  return {range,rand,V,up,polar,col,add,vary,pot,branch,seedPod,blade,mix,finish};
}

export function greenery(api,x,z,h,s=1){
  const {range,rand,V,polar,col,add,vary,pot,branch,seedPod,blade,mix,finish}=arrangement(api,x,z,h,s,'OliveFig');
  pot([[.001,0],[6.8,0],[7.05,.18],[7.1,.61],[7.22,.77,0xb29a82],
    [7.82,1.12],[8.08,1.62],[8.55,5.05],[8.62,5.27],[8.66,5.5],[8.92,8.4],
    [9.15,12.6],[9.16,14.25],[9.25,14.42],[9.27,14.68],[9.17,14.88],[8.66,14.9],
    [8.46,14.69,0xc5b499],[8.43,13.29,0x877359],[8.37,13.2,0x523b2c],[.001,13.3,0x3f3025]],40);
  for(let k=0;k<42;k++)seedPod(polar(range(0,TAU),Math.sqrt(rand())*7.83,13.31),range(.13,.54),vary(0x38291d,0x765638));
  const spin=range(0,TAU);
  const trunk=[V(-.4,12.9,.4),V(.2,18,.2),V(-.56,24,.1),V(-.3,30,-.5),V(1.3,37,-.68),
    V(1.1,43,-.38),V(-.12,49,.55),V(-.72,56,.46),V(.6,63,.15),V(1.2,69,.5),V(1.46,74,.2)];
  branch(trunk,.86,.12,col(0x6d563e),8);
  const activeLeaf=(origin,angle,pitch,length,juvenile=false)=>{
    const start=add(origin,polar(angle,length*.17,length*.085));
    branch([origin,start],.1,.049,col(0x718143),4);
    const color=juvenile?vary(0x678344,0x8b9a4f):vary(0x193e2a,0x59733d);
    blade(start,angle,length,range(.37,.59)*length,pitch,color);
  };
  for(let k=0;k<13;k++){
    const angle=spin+k*golden+range(-.22,.22),t=k/12;
    const id=2+Math.floor(t*6),from=mix(trunk[id],trunk[id+1],range(.1,.85));
    const reach=range(7.1,10.2)*(1-.4*pow(t,3)),rise=range(6.6,10.2);
    const bend=add(from,polar(angle-.24,reach*.49,rise*.37));
    const elbow=add(from,polar(angle+.10,reach*.83,rise*.68));
    const tip=add(from,polar(angle,reach,rise));
    branch([from,bend,elbow,tip],range(.31,.43),.079,vary(0x57432e,0x806c44));
    const fork=add(bend,polar(angle+1.18,reach*.53,range(5.2,8)));
    branch([bend,fork],.17,.063,col(0x645d35));
    for(let j=0;j<5;j++){
      const dir=angle+(j===4?.07:(j%2?-1:1)*range(.63,1.53));
      const point=j<2?mix(bend,elbow,.24+.44*j):mix(elbow,tip,(j-2)*.5);
      activeLeaf(point,dir,range(-.42,.46)+t*.29+(j===4?.18:0),range(5.3,8.65)*(1-.15*t),j===4&&rand()<.5);
    }
    for(let j=0;j<2;j++)activeLeaf(mix(bend,fork,.68+.32*j),angle+.94+(j?.83:-.51),range(-.31,.8),range(4.2,6.9),j===1&&rand()>.55);
  }
  for(let k=0;k<8;k++)activeLeaf(mix(trunk[9],trunk[10],k/7),spin+k*golden,range(.11,.65),range(4.3,6.3),k>4);
  finish();
}

export function bouquet(api,x,z,h,s=1){
  const {range,rand,V,polar,col,add,vary,pot,branch,seedPod,blade,mix,finish}=arrangement(api,x,z,h,s,'Eucalyptus');
  pot([[.001,0],[2.55,0],[2.72,.11],[2.72,.35],[2.9,.46],[3.25,.71],[3.57,1.2],
    [3.71,2.15],[3.68,3.48],[3.38,4.35],[2.92,5.14],[2.11,5.94],[1.59,6.52],
    [1.37,7.02],[1.32,8.83],[1.44,9.41],[1.51,9.64],[1.46,9.86],[1.2,9.94],
    [1.08,9.81,0x6a6c58],[1,9.45,0x585b4c],[.96,8.47,0x513c2c],[.001,8.35,0x302115]],32,true);
  const spin=range(0,TAU);
  for(let k=0;k<6;k++){
    const a=k*golden+spin;
    const hTop=[19.2,23.6,17.9,22.1,20.3,24.4][k];
    const base=polar(a,.3,8.14),heel=polar(a,.54,10.24);
    const reach=[7.9,5.3,8.9,6.5,6.8,2.76][k];
    const middle=polar(a+.19,reach*.48,10.3+(hTop-10)*.54),tip=polar(a,reach,hTop);
    branch([base,heel,middle,tip],.107,.035,vary(0x5c6240,0x908263),5);
    for(let j=0;j<5;j++){
      const location=j<2?mix(heel,middle,.46+j*.37):mix(middle,tip,(j-1)/3.05);
      for(let i=0;i<2;i++){
        const angle=a+(i?1:-1)*range(.71,1.8)+.27*sin(j*2);
        const l=range(1.88,3.3)*(1-.115*j);
        blade(location,angle,l,l*range(.56,.84),range(-.28,.52)+j*.095,vary(0x386050,0x8a9c76),true);
      }
    }
  }
  // Airy panicles of dried, papery flowers, each built on its own twig.
  for(let k=0;k<3;k++){
    const a=spin+golden*(k+.58),from=polar(a,.29,8.2),heel=polar(a,.53,10.2);
    const mid=polar(a,3.5,15.2),end=polar(a,range(4.2,6.8),range(19.2,23.7));
    branch([from,heel,mid,end],.08,.031,col(0x9b7c49),4);
    for(let j=0;j<5;j++){
      const b=a+golden*j,st=mix(mid,end,.35+j*.14),q=add(st,polar(b,range(.68,1.88),range(.36,1.47)));
      branch([st,q],.042,.029,col(0xb59a6d),4);
      const petalBase=k===1?0xd3a46d:0xf3ead0;
      for(let n=0;n<7;n++){
        const r=range(.37,.72);
        blade(q,b+n*TAU/7,r,.51*r,range(.04,.89),vary(petalBase,0xf6e5c1),false,true);
      }
      seedPod(add(q,V(0,.11,0)),range(.15,.22),vary(0x9e692e,0xd0a564));
    }
  }
  finish();
}
