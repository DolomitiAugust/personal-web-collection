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
}
