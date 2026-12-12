import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {bouquet} from './botanical.mjs';

// All heights and shelf stations are in drawing units. The doors face +X.
// The audio components are supplied independently by records.mjs.
export function library(api){
  const {THREE:T,P,box,mesh,rod,cyl,group}=api;
  group('EastLounge');
  const board=(name,x1,x2,z1,z2,h1,h2,m='wood',r=.095)=>
    box(name,(x1+x2)/2,(z1+z2)/2,(h1+h2)/2,x2-x1,z2-z1,h2-h1,m,r);
  // Recessed plinth and floating counter with a continuous shadow reveal.
  board('Library plinth',628.98,647.85,442.6,603.4,0,3.63,'woodDark');
  board('Library bottom rail',628.12,649.96,441.16,604.84,3.63,5.01);
  board('Library lower backing',628.12,629.1,441.16,604.84,5.01,29.35,'woodDark');
  board('Counter broad nosing',628.12,651.12,441,605,29.35,31,'wood',.175);
  board('Counter shadow line',629.1,649.91,442.29,603.71,28.44,29.35,'woodDark');
  for(const z of [441.76,471.9,500.5,530.5,559,580.9,604.24]){
    const end=z<442||z>604;
    board('Library lower stile',629.1,end?650.44:649.3,z-.59,z+.59,5.01,end?29.35:28.44);
  }
  // Matched leaves with recessed finger pulls and a pair of open record bins.
  for(const [a,b,side] of [[442.57,471.74,1],[472.06,500.27,-1],[500.73,530.31,1],[530.69,558.82,-1]]){
    board('Library cabinet shadow',648.96,649.44,a,b,5.08,28.44,'ink');
    board('Bookmatched walnut door',649.44,650.55,a,b,5.22,28.24,'wood',.127);
    const z=side>0?b-2.45:a+2.45;
    for(const h of [19.44,23.18])rod('Pull anchor',[650.55,z,h],[651.23,z,h],.142,'brass');
    rod('Antique brass bar',[651.23,z,18.9],[651.23,z,23.72],.187,'brass');
  }
  // The clear audio bay runs from z 462.05 to 548.92 and h 31 to 58.2.
  // Above it, short spans alternate with an open gallery for a framed print.
  for(const [a,b] of [[441,482],[482,514.3],[514.3,549.5],[549.5,605]]){
    board('Quarter-sawn back panel',628.09,629.13,a+.014,b-.014,31,123.53,'woodPanel');
  }
  board('Library crown',628.09,644.08,441,605,123.53,125,'wood',.142);
  for(const z of [441.62,604.38])board('Library gable',629.13,644,z-.62,z+.62,31,123.53);
  for(const [z,b,t] of [
    [461.47,31,58.52],[549.5,31,123.53],[481.83,59.7,123.53],
    [514.3,59.7,100.62],[578.18,77.58,123.53],
  ])board('Mortised shelf partition',629.13,643.78,z-.58,z+.58,b,t);
  function shelf(a,b,h,lit=false){
    board('Walnut shelf',629.13,643.79,a,b,h-1.18,h);
    if(lit)strip(a,b,h-1.18);
  }
  function strip(a,b,h){
    board('Inset LED extrusion',641.28,642.14,a+1.8,b-1.8,h-.23,h,'brass',.045);
    board('Warm opal diffuser',641.37,642.05,a+1.92,b-1.92,h-.33,h-.23,'light',.04);
  }
  shelf(442.24,548.92,59.7);
  strip(462.05,548.92,58.52);
  shelf(442.24,481.25,81.7);
  shelf(482.41,513.72,79.66,true);
  shelf(514.88,548.92,79.66);
  shelf(442.24,481.25,101.8,true);
  shelf(482.41,548.92,101.8);
  shelf(550.08,603.76,56.17,true);
  shelf(550.08,603.76,77.58);
  shelf(550.08,577.6,99.76);
  shelf(578.76,603.76,99.76,true);
  strip(482.41,548.92,123.53);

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
  const covers=['oat','linen','olive','cream','pine','taupe','fabric','oxide','book','sage','oat','ink'];
  function upright(x,z,h,width,height,depth,lean=0,i=0,album=false){
    const shade=covers[Math.floor(random()*covers.length)];
    const dark=['olive','oxide','ink','pine','taupe'].includes(shade);
    const foil=dark?i%3?'oat':'brass':i%3?'ink':'pine';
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
  row(443,460.57,31,18.16,9,true);
  row(442.8,465.3,59.7,16.48,13);
  pile(473.2,59.7,13.8,4);
  row(457,480.64,81.7,15.74,12,true);
  row(442.88,460.11,101.8,15.55,10);
  pile(471,101.8,15.4,5);
  pile(491.2,59.7,15.9,4);
  row(499.84,513.24,59.7,15.1,7);
  row(524.6,548.32,59.7,15.6,12,true);
  row(483.12,497.6,79.66,16.26,9);
  row(515.68,535.14,79.66,15.73,11);
  row(482.86,504.4,101.8,16.75,12,true);
  row(530.88,548.16,101.8,16.74,10);
  row(550.67,573.94,56.17,16.14,13,true);
  pile(594.04,56.17,15.43,5);
  row(562.6,576.91,77.58,16.7,8);
  row(551.03,567.83,99.76,18.82,10);
  row(579.44,602.9,99.76,17.1,12,true);
  for(const [a,n] of [[560.32,31],[582.11,22]]){
    let z=a;
    for(let i=0;i<n;i++){
      const w=.36+random()*.35;
      upright(648.58-random()*.47,z+w/2,5.01,w-.027,15.45+random()*.67,15.52,0,i,true);
      z+=w;
    }
  }
  pile(559.52,31,14.22,3);
  for(const {label,shade,list} of sets.values()){
    mesh(label,mergeGeometries(list,false),shade,628,441,0);
    for(const g of list)g.dispose();
  }
  block.dispose();curved.dispose();

  function thrown(z,y,finish,profile,x=636.82){
    const g=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r/P,h/P)),44);
    mesh('Hand thrown vessel',g,finish,x,z,y);
  }
  function orbVase(z,y,shade){
    thrown(z,y,shade,[[0,.08],[2.73,0],[3.02,.39],[3.99,1.71],[4.55,3.26],[4.53,4.83],
      [4.01,6.29],[3.02,7.42],[1.8,8.61],[1.46,9.71],[1.39,12.48],[1.44,12.73],
      [1.23,12.77],[1.16,12.54],[1.21,9.61],[1.45,8.55],[0,8.24]]);
  }
  function ring(z,y,r,finish){
    const g=new T.TorusGeometry(r/P,.55/P,10,50);
    mesh('Orbital study',g,finish,637,z,y+r+.72,-Math.PI/2);
    board('Sculpture plinth',634.58,639.4,z-3.64,z+3.64,y,y+.79,'woodDark',.12);
    rod('Sculpture axis',[637,z,y+.68],[637,z,y+r+.1],.14,'brass');
    cyl('Octagonal core',637,z,y+r+.1,1.42,2.83,'pine');
  }
  orbVase(449.43,81.7,'enamel');
  ring(506.13,79.66,5.24,'brass');
  thrown(541.79,79.66,'oat',[[0,.05],[2.09,0],[2.43,.37],[4.54,1.77],[5.18,3.83],[5,3.89],[4.33,2.04],[2.26,.69],[0,.64]]);
  ring(517.3,101.8,6.06,'ink');
  // The tall end display is offset from the audio bay, leaving the stylus accessible.
  board('Small print frame',629.18,630.36,564.23,588.32,31,51.73,'woodDark',.16);
  board('Natural paper mat',630.36,630.50,565.03,587.52,31.8,50.93,'cream',.04);
  mesh('Graphic study',new T.PlaneGeometry(19.8/P,16.27/P),'midPrint',630.52,576.29,41.34,-Math.PI/2);
  bouquet(api,637.53,594.08,31,.83);
  orbVase(556.47,77.58,'sage');
  // A desk clock with a recessed dial and solid timber body.
  const clock=(x,z,h,r,depth,m)=>rod('Mantel clock',[x-depth/2,z,h],[x+depth/2,z,h],r,m);
  board('Clock base',634.39,639.05,585.47,597.24,77.58,78.61,'woodDark',.23);
  clock(636.72,591.37,85.22,7,3.53,'wood');
  clock(638.54,591.37,85.22,6.47,.16,'brass');
  clock(638.7,591.37,85.22,6.21,.18,'cream');
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6,rz=-Math.sin(a),rh=Math.cos(a),inner=j%3?5.24:4.83;
    rod('Clock index',[638.84,591.37+inner*rz,85.22+inner*rh],
      [638.84,591.37+5.71*rz,85.22+5.71*rh],j%3?.069:.135,'ink');
  }
  rod('Minute hand',[638.91,591.37,85.22],[638.91,587.43,87.64],.123,'ink');
  rod('Hour hand',[639.03,591.37,85.22],[639.03,594.26,86.72],.2,'ink');
  clock(639.19,591.37,85.22,.31,.5,'brass');
}
