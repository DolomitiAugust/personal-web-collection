// Cabinet-local coordinates in plan units. Keep the front edge clear for serving.
export function kitchenLife({THREE:T,P},f){
  const {sin,cos,PI}=Math;
  const pourGlass=new T.MeshStandardMaterial({color:0x6e501d,roughness:.21,metalness:.09});
  pourGlass.name='Amber oil glass';
  const vinegar=pourGlass.clone();vinegar.name='Brown rice vinegar';vinegar.color.setHex(0x39271b);
  function spin(n,x,z,y,pts,m){
    return f.m(n,new T.LatheGeometry(pts.map(([r,h])=>new T.Vector2(r/P,h/P)),40),m,x,z,y);
  }
  function tube(n,pts,w,m){
    const path=new T.CatmullRomCurve3(pts.map(([x,z,h])=>new T.Vector3(x/P,h/P,z/P)));
    f.m(n,new T.TubeGeometry(path,24,w/P,8,false),m,0,0,0);
  }
  // Oil, vinegar and a lidded salt pot on a narrow turned-edge tray.
  f.b('Oil tray',-29.26,-2.1,44,7.4,18.2,.46,'wood',.21);
  for(const k of [-1,1]){
    f.b('Tray long edge',-29.26+k*3.55,-2.1,44.55,.3,18.1,1.06,'wood',.13);
    f.b('Tray short edge',-29.26,-2.1+k*8.9,44.55,7.05,.32,1.06,'wood',.13);
  }
  for(const [z,s,m,dir] of [[-7.67,1,pourGlass,1],[-1.91,.87,vinegar,-1]]){
    const x=-29.25,y=44.23,r=2.36*s;
    const profile=[[0,0],[2.09,0],[2.28,.1],[2.36,.52],[2.36,8.86],[2.32,9.4],[2.05,9.86],[.99,10.5],[.83,10.86],[.81,12.42],[.98,12.5],[.98,12.95],[0,12.95]];
    spin('Cruet',x,z,y,profile.map(([a,b])=>[a*s,b*s]),m);
    spin('Bottle paper band',x,z,y,[[r+.015,2.95*s],[r+.015,6.99*s]],'linen');
    for(const h of [3.23,6.74])spin('Olive ink',x,z,y,[[r+.026,h*s],[r+.026,(h+.12)*s]],'olive');
    f.e('Seal',x,z+r+.02,y+5*s,1.48,.09,1.48,dir>0?'pine':'woodDark');
    for(let i=0;i<26;i++){
      const a=i*2*PI/26;
      f.c('Fluting',x+r*cos(a),z+r*sin(a),y+1.75*s,.049,2*s,m);
    }
    const h=y+12.95*s;
    f.c('Rubber stopper',x,z,h+.22,.79,.55,'black');
    f.c('Pouring collar',x,z,h+.71,.95,.49,'steel',.58);
    tube('Pouring beak',[[x,z,h+.89],[x,z,h+1.64],[x+.28*dir,z,h+2.22],[x+.9*dir,z,h+2.97]],.209,'steel');
    f.c('Vent',x-.37*dir,z,h+1.14,.084,.61,'chrome');
  }
  f.c('Salt cellar',-29.35,3.68,45.95,2.35,3.44,'cream',2.43);
  f.c('Turned salt lid',-29.35,3.68,47.86,2.49,.43,'woodLight');
  f.e('Lid tab',-29.35,3.68,48.35,1.53,1.53,.99,'wood');
  // Kitchen rail mounted on the wall, independent S hooks, ladle and balloon whisk.
  for(const x of [-30.8,-4.2]){
    f.r('Rail rosette',x,-15.9,81,x,-12.1,81,.91,'wood');
    f.r('Rail stand',x,-12.11,81,x,-9.25,81,.345,'brass');
  }
  f.r('Satin brass rail',-31.66,-9.25,81,-3.35,-9.25,81,.37,'brass');
  for(const x of [-27.62,-20.3,-12,-6.8]){
    tube('Brass S hook',[[x,-8.7,80.8],[x,-8.79,81.45],[x,-9.54,81.53],[x,-9.91,80.84],[x,-9.69,79.95],[x,-9.04,79.33],[x,-8.46,79.56],[x,-8.41,80]],.123,'brass');
  }
  for(const x of [-27.62,-20.3,-12]){
    f.m('Hanging ring',new T.TorusGeometry(.6/P,.104/P,8,24),'steel',x,-9,78.79);
    f.c('Oiled handle',x,-9,74.68,.48,7,'wood',.41);
    for(const h of [71.32,78.04])f.c('Metal socket',x,-9,h,.49,.45,'steel');
  }
  for(let i=0;i<5;i++){
    const a=PI*i/5;
    tube('Balloon whisk wire',[[.23,71.2],[.99,68.76],[1.68,65.42],[1.28,63.9],[0,63.22],[-1.28,63.9],[-1.68,65.42],[-.99,68.76],[-.23,71.2]].map(([r,h])=>[-27.62+r*cos(a),-9+r*sin(a),h]),.066,'steel');
  }
  f.r('Ladle neck',-20.3,-9,71.2,-20.3,-9.4,65.31,.236,'steel');
  const ladle=spin('Soup ladle',-20.3,-9.44,63.64,[[0,0],[.66,.09],[1.38,.48],[1.9,1.2],[2.03,1.8],[2.02,1.99],[1.9,1.99],[1.79,1.22],[1.22,.55],[.64,.19],[0,.13]],'steel');
  ladle.rotateX(1.14);
  f.r('Server shank',-12,-9,71.16,-12,-9,68.97,.22,'steel');
  for(let i=-1;i<=1;i++)f.b('Three tined server',-12+i*.66,-9,66.83,.25,.28,4.7,'steel',.116);
  f.b('Server shoulder',-12,-9,69.11,1.58,.28,.87,'steel',.125);
  for(const s of [-1,1])for(const [offset,w] of [[0,.27],[.7,.13],[1.33,.14]]){
    f.b('Runner woven border',-7,49+s*(13.7-offset),1.016,73,w,.051,'linen',.024);
  }
}
