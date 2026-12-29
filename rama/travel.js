import {limits} from './clearance.js';

// Kilometres. Local up points at the spindle. Facing south (+X), a right
// step travels towards decreasing angle, not towards a fixed world axis.
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
const {cos,sin,PI}=Math, tau=2*PI, eye=.00185;
const wrap=a=>a-tau*Math.floor((a+PI)/tau);

export function traveller(data,clearance){
  const R=data.projection.referenceRadius;
  const island=data.island.x/R, deck=island+.006;
  const city=id=>data.cities.find(c=>c.id===id);
  const paris=city('paris'),london=city('london');
  // x, angle, heading, pitch, optional initial altitude above the surface
  const locations={
    shore:[-4.987,deck,-.035,.12],
    quay:[-1.495,island,0,.04],
    paris:[paris.z-20.0275,paris.x/R,.02,.13],
    london:[london.z-21.1,london.x/R,0,.15],
    north:[-23.13,PI,0,-.42,.012],
    south:[16.9,island,0,.605,2.65]
  };
  let x,a,r,yaw,pitch,walking;
  function bounds(x,a){
    const min=Math.max(.18,clearance.minRadius(x)+.008);
    let max=clearance(x,a);
    if(x>=-5.0115&&x<=-4.9745&&Math.abs(wrap(a-deck))<.0154/R)
      max=Math.min(max,R);
    return [min,max-eye];
  }
  function go(id){
    const [X,A,Y,P,lift=0]=locations[id]||locations.shore;
    x=X;a=A;yaw=Y;pitch=P;
    const [min,max]=bounds(x,a);
    r=Math.max(min,max-lift);walking=!lift;
  }
  function look(dx,dy){
    yaw=wrap(yaw+dx);pitch=clamp(pitch+dy,-1.546,1.546);
  }
  // In walking mode, track the ground, stepping up faces and easing the
  // descent. Once elevated, keep the radius until the user lands again.
  function move(forward,side,up,dt){
    const dx=forward*cos(yaw)-side*sin(yaw);
    const maxArc=dt*r*.62;
    const arc=clamp(forward*sin(yaw)+side*cos(yaw),-maxArc,maxArc);
    const length=Math.hypot(dx,arc);
    const steps=Math.max(1,Math.ceil(length/.003));
    let climbing=false;
    if(up>0)walking=false;
    for(let i=0;i<steps;i++){
      const X=clamp(x+dx/steps,limits[0],limits[1]);
      const A=wrap(a-arc/(steps*r));
      const [min,max]=bounds(X,A);
      if(max<min)break;
      const climb=(.0016*dt+length*1.65+Math.max(0,up))/steps;
      // A cliff or a facade should not teleport the eye to its roof.
      if(r>max+climb && length>0){
        r=Math.max(min,r-climb);
        climbing=true;
        continue;
      }
      x=X;a=A;
      r=clamp(r-up/steps,min,max);
      if(up<0&&r>=max-1e-7)walking=true;
    }
    if(walking&&!climbing){
      const [,ground]=bounds(x,a);
      r=Math.min(ground,r+dt*Math.min(.4,.0025+(ground-r)*1.3));
      if(ground-r>.00001)return true;
      r=ground;
    }
    return false;
  }
  function project(camera){
    const c=cos(a),s=sin(a),f=cos(yaw)*cos(pitch),right=sin(yaw)*cos(pitch),up=sin(pitch);
    camera.position.set(x,r*c,r*s);
    camera.up.set(0,-c,-s);
    camera.lookAt(x+f,r*c+right*s-c*up,r*s-right*c-s*up);
  }
  go('shore');
  return {go,look,move,project};
}
