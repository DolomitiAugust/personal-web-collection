// Same frame as the open pantry. +v faces the aisle. Heights are the two finished surfaces.
export function pantryLife({THREE:T,P},shelf) {
  const {PI,cos,sin}=Math, counter=46.875, ledge=69.9;
  const {b,c,r,m}=shelf;
  function turned(name,u,v,h,profile,finish,segments=32) {
    return m(name,new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x/P,y/P)),segments),finish,u,v,h);
  }
  function bend(name,u,v,h,path,radius,finish,steps=20) {
    const axis=new T.CatmullRomCurve3(path.map(([a,b,y])=>new T.Vector3(a/P,y/P,b/P)));
    return m(name,new T.TubeGeometry(axis,steps,radius/P,8,false),finish,u,v,h);
  }

  // The plug sits clear of the spout. Leave slack in the lead along the backsplash.
  b('Pantry outlet',1,-7.28,56,4.21,.4,4.21,'enamel',.18);
  for(const u of [.54,1.46])b('Socket slot',u,-7.05,57.05,.14,.08,.68,'ink');
  b('Right angle plug',1,-6.46,55.36,2.04,1.35,1.98,'oxide',.32);
  c('Cable boot',1,-6.12,54.08,.27,.79,'black',.38);
  bend('Kettle flex',0,0,counter,[[1,-6.12,6.9],[1.16,-6,4.55],[2.32,-5.92,1.15],
    [2.08,-5.98,.28],[.71,-6.17,.23],[-3.24,-6.45,.23],[-5.83,-6.34,.35],[-6.24,-5.16,.56]],.165,'black');

  const x=-9,z=-.68;
  b('Rubber base pad',x,.5,counter+.09,9.11,10.9,.18,'black',.08);
  b('Thermostatic base',x,.5,counter+.64,9.8,11.72,1.06,'oxide',.39);
  c('Kettle dock',x,z,counter+1.22,3.78,.2,'black');
  b('Smoked temperature display',x-1.6,4.98,counter+1.18,3.32,1.48,.08,'smoke',.03);
  // The seven-segment readout faces the person standing at the counter.
  const bars=[[0,-.46,.47,.072],[.245,-.23,.072,.4],[.245,.23,.072,.4],
    [0,.46,.47,.072],[-.245,.23,.072,.4],[-.245,-.23,.072,.4],[0,0,.47,.072]];
  function digit(u,segments) {
    for(const i of segments){
      const [du,dv,w,d]=bars[i];
      b('Temperature segment',u+du,4.98+dv,counter+1.236,w,d,.036,'readout');
    }
  }
  digit(x-2.34,[0,1,2,3,5,6]);
  digit(x-1.47,[0,1,3,4,6]);
  const degree=new T.TorusGeometry(.125/P,.037/P,5,12);
  degree.rotateX(PI/2);
  m('Degrees',degree,'readout',x-.75,4.63,counter+1.24);
  c('Selector collar',x+2.74,4.89,counter+1.29,.96,.24,'brass');
  c('Selector wheel',x+2.74,4.89,counter+1.61,.86,.48,'ink');
  b('Selector index',x+2.74,4.34,counter+1.86,.085,.47,.035,'cream');

  const base=counter+1.32;
  turned('Pour over kettle',x,z,base,[[0,0],[3.46,0],[3.73,.15],[3.85,.39],[3.88,.78],
    [3.81,1.41],[2.95,6.89],[2.83,7.29],[2.6,7.45],[0,7.45]],'celadon',44);
  c('Kettle lid gasket',x,z,base+7.47,2.62,.13,'ink');
  turned('Kettle lid',x,z,base,[[0,7.51],[2.78,7.51],[2.81,7.65],[2.68,7.8],[1,7.96],[0,7.96]],'celadon');
  turned('Turned walnut lift',x,z,base,[[0,7.94],[.68,7.94],[.56,8.22],[.86,8.58],[.84,8.78],[.72,8.85],[0,8.85]],'wood',20);
  for(const v of [-.43,0,.43])c('Steam vent',x+1.85,z+v,base+7.89,.096,.067,'recess');
  r('Grip ferrule',x-2.78,z,base+6.38,x-4.15,z,base+6.38,.62,'brass');
  const grip=bend('Bent walnut grip',x,z,base,[[-3.97,0,6.38],[-5.04,0,6.39],[-5.81,0,5.94],
    [-6.16,0,5.02],[-6.9,0,1.31]],.57,'wood');
  // Keep the veneer grain running along the bent handle.
  const uv=grip.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,.16*uv.getX(i),.32+.08*uv.getY(i));
  r('Handle end cap',x-6.86,z,base+1.50,x-6.93,z,base+1.2,.57,'wood');
  bend('Gooseneck spout',x,z,base,[[3.25,0,1.4],[4.38,.13,1.37],[5.31,.31,1.92],
    [5.8,.43,3.4],[6.14,.55,5.72],[6.89,.72,7.08],[7.89,.85,7.89]],.35,'celadon',28);
  r('Spout lip',x+7.83,z+.84,base+7.84,x+8.04,z+.87,base+8.01,.357,'steel');
  r('Spout aperture',x+8.03,z+.87,base+8,x+8.06,z+.87,base+8.026,.282,'recess');

  // A matching pair of thrown cups. One is brewed, one holds a fluted ceramic dripper.
  b('Walnut coffee tray',10.3,1,counter+.23,17.15,9.9,.46,'woodTop',.21);
  const tray=counter+.46;
  for(const [u,v,s,glaze] of [[6.67,2,-1,'enamel'],[13.61,-.19,1,'celadon']]){
    c('Unglazed ring foot',u,v,tray+.115,1.61,.23,'book');
    turned('Breakfast mug',u,v,tray,[[0,.21],[1.63,.21],[1.89,.38],[2.02,.79],[2.15,4.05],
      [2.13,4.3],[2.04,4.37],[1.94,4.3],[1.82,.9],[1.53,.61],[0,.61]],glaze);
    bend('Pulled mug handle',u,v,tray,[[1.99*s,0,3.54],[3.04*s,.14,3.64],[3.66*s,.26,3.02],
      [3.54*s,.26,1.97],[2.91*s,.19,1.33],[1.95*s,0,1.23]],.228,glaze,16);
  }
  c('Brewed coffee',13.61,-.19,tray+3.54,1.925,.079,'coffee');
  const y=tray+4.37;
  const cone=turned('Porcelain filter cone',6.67,2,y,[[.64,0],[2.69,0],[2.82,.09],[2.8,.24],[2.7,.31],[.95,.31],
    [1.06,.5],[2.74,3.84],[2.88,4.12],[2.86,4.24],[2.7,4.28],[.57,.26],[.57,0],[.64,0]],'enamel',72);
  bend('Filter grip',6.67,2,y,[[2.48,0,3.7],[3.7,0,3.52],[3.84,0,2.64],
    [3.04,0,1.86],[1.59,0,1.7]],.184,'enamel',14);
  // Shallow fluting is formed in the cone wall to avoid separate meshes for each rib.
  const wall=cone.geometry.attributes.position;
  for(let i=0;i<wall.count;i++) {
    const h=wall.getY(i)*P;
    if(h<.49||h>3.85)continue;
    const a=Math.atan2(wall.getX(i),wall.getZ(i));
    const dr=(1+cos(18*a))*.047/P;
    wall.setX(i,wall.getX(i)+sin(a)*dr);
    wall.setZ(i,wall.getZ(i)+cos(a)*dr);
  }
  cone.geometry.computeVertexNormals();

  // One faceted grain surface per jar. The fill dips at one side, leaving a clear band of glass.
  const dry=new T.MeshStandardMaterial({name:'Dry goods',vertexColors:true,roughness:.74});
  function jar(u,v,R,H,level,beans) {
    const neck=H-.7;
    turned('Preserving jar',u,v,ledge,[[0,0],[R-.28,0],[R-.05,.11],[R,.32],[R,neck-.71],[R-.09,neck-.43],
      [R-.26,neck-.28],[R-.26,neck],[R-.43,neck],[R-.43,neck-.38],[R-.18,neck-.74],
      [R-.18,.44],[R-.26,.31],[0,.31]],'glass');
    c('Silicone seal',u,v,ledge+neck-.09,R-.19,.24,'enamel');
    turned('Walnut jar cap',u,v,ledge+neck,[[0,0],[R-.08,0],[R+.015,.13],[R+.015,.58],[R-.13,.7],[0,.7]],'wood');
    const radius=R-.24, columns=beans?40:54, rows=Math.round(level/(beans?.31:.29));
    const pos=[],color=[],tri=[],rings=beans?6:8;
    const pale=new T.Color(beans?0x8a5232:0xedd8ae),dark=new T.Color(beans?0x381f17:0xb58b58);
    let seed=2381;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(let i=0;i<=rows+rings;i++){
      const top=i>=rows;
      for(let j=0;j<columns;j++){
        const a=2*PI*(j+.38*random()+(i%2)*.5)/columns;
        const d=(radius-.11*random())*(top?1-(i-rows)/rings:1);
        const h=i===rows+rings?level:.34+(level-.34+.27*random()-.1+.105*d*cos(a))*Math.min(1,i/rows);
        pos.push(d*sin(a)/P,h/P,d*cos(a)/P);
        const tint=dark.clone().lerp(pale,random()**1.35);
        color.push(tint.r,tint.g,tint.b);
        if(i){
          const k=i*columns+j,next=i*columns+(j+1)%columns;
          tri.push(k-columns,next-columns,k,next-columns,next,k);
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(color,3));
    g.setIndex(tri);g.computeVertexNormals();
    m(beans?'Roasted beans':'Rolled oats',g,dry,u,v,ledge);
    // Curved paper labels sit against the glass.
    const print=(name,w,h,dy,offset,finish)=>m(name,
      new T.CylinderGeometry((R+offset)/P,(R+offset)/P,h/P,12,1,true,-w/(2*R),w/R),finish,u,v,ledge+H*.45+dy);
    print('Pantry label',3.51,2.32,0,.02,'cream');
    print('Label stripe',3.51,.29,.96,.04,beans?'coffee':'olive');
    print('Batch mark',1.42,.12,-.57,.055,'ink');
    if(beans){
      for(const dir of [-1,1])shelf.e('Coffee seed mark',u+.157*dir,v+R+.049,ledge+H*.45+.08,.25,.1,.8,'coffee').rotateZ(-.32);
    }else{
      for(const dir of [-1,1])for(let j=0;j<2;j++)
        shelf.e('Oat sprig',u+.17*dir,v+R+.049,ledge+H*.45-.11+.39*j,.21,.1,.43,'olive').rotateZ(-dir*.65);
    }
  }
  jar(-14,1.43,3.02,10.9,7.65,false);
  jar(-6.54,2.39,2.75,8.55,4.65,true);

  // Gusseted kraft pouch. The side panels crease inward as the top is pinched and folded over.
  const paper=new T.MeshStandardMaterial({name:'Kraft paper',color:0xb98e61,roughness:.91,side:T.DoubleSide});
  const pouchU=4.25,pouchV=.75,positions=[],indices=[];
  const profile=[[-.88,1],[-1,.89],[-.85,0],[-1,-.89],[-.88,-1],[.88,-1],
    [1,-.89],[.85,0],[1,.89],[.88,1]];
  for(const [h,w,d,du,dv] of [[0,3.44,2.19,0,0],[.49,3.6,2.34,0,0],
    [1.28,3.52,2.27,-.06,.04],[6.43,3.46,2.27,0,.04],[7.63,3.58,2.08,-.15,-.06],
    [8.8,3.76,1.27,-.12,.03],[10.34,3.89,.17,-.31,.23],[11.08,3.89,.13,-.26,.32]]){
    const start=positions.length/3,N=profile.length;
    for(let j=0;j<N;j++){
      const [a,z]=profile[j],k=start+j,n=start+(j+1)%N;
      positions.push((du+a*w)/P,h/P,(dv+z*d)/P);
      if(start)indices.push(k-N,k,n,n,n-N,k-N);
    }
  }
  const pouch=new T.BufferGeometry();
  pouch.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  pouch.setIndex(indices);pouch.computeVertexNormals();
  m('Folded coffee pouch',pouch,paper,pouchU,pouchV,ledge);
  b('Rolled kraft seam',pouchU-.26,pouchV+.49,ledge+10.63,7.85,.6,1.1,paper,.14);
  b('Fold clip',pouchU+.62,pouchV+.42,ledge+10.73,2.21,1.01,1.25,'brass',.11);
  b('Coffee origin label',pouchU,pouchV+2.34,ledge+4.1,4.82,.074,3.75,'cream');
  r('Roaster seal',pouchU-.81,pouchV+2.38,ledge+4.86,pouchU-.81,pouchV+2.43,ledge+4.86,.67,'teal');
  b('Roaster band',pouchU+.88,pouchV+2.41,ledge+4.83,1.44,.052,1.21,'ochre');
  for(const [w,h] of [[3.23,3.61],[2.11,3.11]])b('Roast notes',pouchU-1.61+w/2,pouchV+2.41,ledge+h,w,.047,.15,'oxide');
}
