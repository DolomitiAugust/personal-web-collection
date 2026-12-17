import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// All heights and shelf stations are in drawing units. Audio faces +X, the open gallery faces -X.
// The audio components are supplied independently by records.mjs.
export function library(api){
  const {THREE:T,P,box,mesh,rod,cyl,group}=api;
  group('EastLounge');
  const board=(name,x1,x2,z1,z2,h1,h2,m='wood',r=.095)=>
    box(name,(x1+x2)/2,(z1+z2)/2,(h1+h2)/2,x2-x1,z2-z1,h2-h1,m,r);
  // The deck is free-standing on two folded metal frames. Both monitors
  // now have their own isolated stands, separated from the pickup.
  for(const z of [468.5,541.5]){
    for(const x of [631.5,647.5])board('Console outrigger',x-.56,x+.56,z-.52,z+.52,0,11,'ink',.12);
    board('Recessed sled',630.9,648.1,z-.53,z+.53,0,.71,'ink');
  }
  board('Console floor',628.4,650.5,463,547,10.71,12,'woodTop');
  board('Slotted backing',628.4,629.58,464.3,545.7,12,28.92,'woodDark');
  for(const z of [463.65,490.9,519.1,546.35])
    board('Smoked oak carcass',628.4,650.35,z-.65,z+.65,12,29.35,'woodPanel');
  for(const z of [477.31,532.69]){
    board('Mesh inset',648.9,649.93,z-12.7,z+12.7,12.3,28.41,'ink');
    for(let i=-9;i<=9;i++)
      board('Fluted oak screen',649.91,650.45,z+i*1.34-.47,z+i*1.34+.47,12.31,28.41,'woodPanel',.19);
    board('Flush pull',650.34,650.55,z-3.48,z+3.48,26.56,27.04,'brass');
  }
  board('Stream amplifier',630.4,649.08,493.6,516.4,12.41,19.22,'oxide',.41);
  board('Brushed fascia',649.07,649.45,493.77,516.23,12.74,19.05,'aluminium',.16);
  for(const z of [496.92,512.88]){
    rod('Volume control',[649.41,z,15.86],[650.34,z,15.86],1.92,'ink');
    board('Control index',650.31,650.39,z-.072,z+.072,16.14,17.62,'steel',.02);
  }
  board('Receiver display',649.43,649.49,500.71,509.28,14.46,17.74,'black');
  for(let i=0;i<11;i++)
    board('Level meter',649.48,649.51,501.39+i*.54,501.66+i*.54,15.46,15.8+(i%3)*.32,'readout',.01);
  board('Floating top reveal',630.17,649.63,464.29,545.71,28.79,29.42,'ink');
  board('Stone listening deck',628.37,650.67,462.84,547.16,29.38,31,'marble',.21);
  // A low wall rail catches the warm light. Leave the wall above it bare.
  board('Slab backdrop',628.04,629.27,463.11,546.89,31,58.48,'woodPanel');
  board('Floating record ledge',628.04,643.87,463,547,58.47,59.45,'ink',.1);
  board('Reflector',641.07,642.32,464,546,58.19,58.47,'brass',.06);
  board('Linear deck lamp',641.24,642.16,464.4,545.6,58.09,58.21,'light',.046);
  // A small series of 12-inch sleeves resting against the wall.
  for(const [index,z] of [478,497,516].entries()){
    const paper=['cream','ochre','gray'][index];
    board('Vinyl sleeve',629.1,629.52,z-7.72,z+7.72,59.45,74.89,paper,.08);
    rod('Cover field',[629.52,z,67.57],[629.59,z,67.57],5.12,['ink','cream','woodDark'][index]);
    rod('Cover eye',[629.58,z+1.39,67.57],[629.66,z+1.39,67.57],3.14,paper);
    for(let i=0;i<3;i++)
      board('Cover type',629.54,629.61,z-5.7,z-1.07+i*.72,60.28+i*.31,60.45+i*.31,'ink',.014);
  }
  // East elevation: an open shelving system, compressed between floor and
  // ceiling. Solid shelves alternate with slim returns and large openings.
  for(const z of [420,458,496,534]){
    for(const x of [860.29,876.66]){
      cyl('Levelling foot',x,z,.48,1.04,.96,'oxide');
      cyl('Tension standard',x,z,68.91,.51,136.04,'ink');
      for(const y of [12,37,62,87,112]){
        cyl('Locking collar',x,z,y-1.61,.76,1.25,'brass');
      }
    }
  }
  for(const [j,h] of [12,37,62,87,112].entries()){
    board('Fine oak shelf',859.22,877.94,419,535,h-1.06,h,'woodTop',.12);
    board('Recessed shelf stiffener',860.8,862.17,420.7,533.3,h-1.95,h-1.06,'ink');
    if(j<4){
      const z=[496,458,496,458][j];
      board('Staggered return',861,876,z-.34,z+.34,h,h+23.94,'woodPanel');
    }
  }
  // Merge the many sewn spines, board covers, pages and foil marks by finish.
  // UV coordinates are in textile metres and follow each volume as it tilts.
  const sets=new Map();
  const block=new T.BoxGeometry(1,1,1);
  const curved=new T.CylinderGeometry(.5,.5,1,12);
  curved.clearGroups();
  const v=(x,y,z)=>new T.Vector3(x,y,z);
  const rot=(axis,a)=>new T.Quaternion().setFromAxisAngle(axis,a);
  function parts(label,origin,angle=0,axis=v(1,0,0)){
    const orientation=rot(axis,angle);
    function item(shade,x,z,h,w,d,t,shape=block,roll=0){
      const g=shape.clone();
      const offset=v(x,h,z).applyQuaternion(orientation).add(origin);
      const q=orientation.clone().multiply(rot(v(1,0,0),roll));
      g.applyMatrix4(new T.Matrix4().compose(offset,q,v(w/P,t/P,d/P)));
      const {uv,position}=g.attributes;
      for(let i=0;i<position.count;i++)uv.setXY(i,(position.getX(i)+position.getZ(i))/.46,position.getY(i)/.46);
      const k=label+'.'+shade;
      if(!sets.has(k))sets.set(k,{label,shade,list:[]});
      sets.get(k).list.push(g);
    }
    return (shade,x,z,h,w,d,t,shape,roll)=>item(shade,x/P,z/P,h/P,w,d,t,shape,roll);
  }
  const at=(x,z,h)=>v((x-628)/P,h/P,(z-441)/P);
  let key=90278;
  const random=()=>((key=Math.imul(1664525,key)+1013904223|0)>>>0)/4294967296;
  const covers=['oat','linen','cushion','cream','ink','taupe','fabric','oxide','book','fabric','oat','ink'];
  function upright(x,z,h,width,height,depth,lean=0,i=0,album=false){
    const shade=covers[Math.floor(random()*covers.length)];
    const dark=['cushion','oxide','ink','ink','taupe'].includes(shade);
    const foil=dark?i%3?'oat':'brass':i%3?'ink':'ink';
    const spine=Math.min(width*.38,.39);
    const put=parts(album?'Vinyl collection':'Bound volumes',at(x,z,h+Math.abs(Math.sin(lean))*width*.5),lean);
    const sheet=album?.042:.073;
    put(album?'gray':'cream',-depth/2,0,height/2,depth-.35,width-2*sheet,height-.31);
    for(const s of [-1,1])put(shade,-depth/2,s*(width-sheet)/2,height/2,depth,sheet,height);
    put(shade,-spine/2,0,height/2,spine,width,height,curved);
    // Slightly curved spine, gilt head and foot rules, publisher's square.
    put(foil,.002,0,1.24,.026,width*.36,album?.11:.29);
    if(!album){
      for(const y of [height-.9,height-1.19])put(foil,-.006,0,y,.044,width*.64,.072);
      if(i%4===0){
        put(foil,.004,0,height*.70,.03,width*.63,2.36);
        put(shade,.024,0,height*.70,.018,width*.31,1.83);
      }else{
        const n=i%3+2;
        for(let j=0;j<n;j++)put(foil,.009,0,height-2.62-j*.33,.028,width*(j===n-1?.3:.55),j?.102:.17);
      }
    }
  }
  function row(a,b,y,h,n,lean=false){
    const widths=Array.from({length:n},()=>.61+random()*.78);
    const skew=lean?.233:0;
    const factor=(b-a-h*Math.sin(skew))/widths.reduce((p,q)=>p+q,0);
    let z=a;
    for(let i=0;i<n;i++){
      const width=widths[i]*factor;
      upright(642.36-.73*random(),z+width/2,y,width-.036,h*(.81+random()*.19),
        8.4+2.43*random(),i===n-1?skew:0,i);
      z+=width;
    }
  }
  function pile(z,bottom,w,count){
    let y=bottom;
    for(let i=0;i<count;i++){
      const cover=covers[Math.floor(random()*covers.length)];
      const W=w-.55*i,D=W*.689,t=1.05+random()*.69;
      const put=parts('Art monographs',at(636.82,z+.32*Math.sin(i),y),random()*.102-.051,v(0,1,0));
      put('cream',-.092,0,t/2,D-.46,W-.49,t-.18);
      for(const h of [.054,t-.054])put(cover,0,0,h,D,W,.108);
      put(cover,D/2-.1,0,t/2,.26,W,t);
      put('brass',D/2+.038,W*.32,t/2,.017,.48,.48);
      put('ink',D/2+.04,-W*.15,t/2,.018,W*.27,.109);
      y+=t;
    }
    return y;
  }
  row(445,473,12,18,14,true);
  pile(502,12,17.61,5);
  row(523,552,37,17,17,true);
  row(482,503,62,18,10);
  pile(461,87,18.1,4);
  const h=pile(496,37,16.7,3);
  // Turned shallow bowl, with a narrow foot ring and a recessed interior.
  const lathe=[[0,0],[1.7,0],[1.87,.12],[1.87,.48],[3.91,1.02],[5.02,2.04],
    [5.32,2.93],[5.15,3.02],[4.19,1.93],[3.27,1.36],[1.96,.94],[0,.83]];
  mesh('Burnished catchall',new T.LatheGeometry(lathe.map(([r,y])=>new T.Vector2(r/P,y/P)),48),
    'oxide',869.29,480,h);
  for(const {label,shade,list} of sets.values()){
    mesh(label,mergeGeometries(list,false),shade,878.12,535,0,Math.PI);
    for(const g of list)g.dispose();
  }
  block.dispose();curved.dispose();
}
