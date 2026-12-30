// Axial, radial and unrolled distances in km. Project the source bearing
// onto the camera's right vector, which turns with local gravity.
const {abs,atan2,hypot,max,min,PI,round,sin}=Math;
const signed=n=>max(-1,min(1,n));
const arc=(a,R)=>R*(a-2*PI*round(a/(2*PI)));
function fade(x,a,b){
  const t=max(0,min(1,(x-a)/(b-a)));
  return t*t*(3-2*t);
}

export function acousticField(model,position,right,state){
  const {projection,sea:basin,island,lights}=model,R=projection.referenceRadius;
  const {x,y,z}=position,r=hypot(y,z),angle=atan2(z,y);
  const east=(right.z*y-right.y*z)/max(.01,r);
  const s=arc(angle-island.x/R,R),h=R+basin.northCliff-r;
  const coast=basin.width/2,bank=coast-abs(x);
  const cliff=x<0?basin.northCliff:basin.southCliff;
  const station=x+projection.hullLength/2;
  const gallery=(1-fade(station,.536,.552))*(1-fade(hypot(y+.058,z),.0034,.007));
  // The three outer drums admit air progressively. Cut the airborne
  // signal at the water surface. Interior suit sounds take a dry path.
  const transmission=fade(station,.003,.018)*fade(h,0,.00025)*
    max(gallery,fade(24.5-abs(x),0,.002));

  // The nearest spill of sound comes from the surf at either cliff
  // or the elliptical dyke. Estimate its signed distance along the
  // ellipse normal, softening the undefined bearing at the centre.
  const a=island.length/2,b=island.width/2;
  const nx=x/(b*b),ns=s/(a*a),normal=max(.12,hypot(nx,ns));
  // |grad(rho)| = normal/rho. Keep distant points on the opposite
  // meridian out of earshot of the dyke as the unrolled chart wraps.
  const rho=hypot(x/b,s/a),dyke=min(b,(1-rho)*max(b,rho/normal));
  const rim=min(abs(bank),abs(dyke));
  const range=hypot(h,max(0,-bank,dyke));
  const shield=fade(dyke,.025,.46)*(1-fade(h,.11,.41));
  const clear=1-(state.ice??0);
  const sea=transmission*clear*(.66+.34*(state.power??1))*(1-gallery)*
    (1-.93*shield)*(.55+.45/(1+rim/.075))/Math.sqrt(1+range/.019);
  const foam=clear*(1-shield)*(.28+.72/(1+rim/.05))/(1+range/.067);
  const dir=right.x*signed(x/.05)*bank/hypot(.005,bank,h);
  const shore=(nx*right.x+ns*east)*dyke/(normal*hypot(.005,dyke,h));
  const weight=fade(abs(bank)-abs(dyke),-.2,.2);
  const pan=(dir+(shore-dir)*weight)*fade(r,.5,3.5)/(1+rim/.55);

  // Early reflections. The paired wet cliffs give way to open air
  // above their lips. Blend the two walls at each street centre.
  let distance=hypot(bank,max(0,h-cliff));
  let cover=.6*(1-fade(distance,.008,.1))*(1-fade(h-cliff,-.005,.004));
  let side=right.x*signed(x/.05)*signed(bank/.005);
  if(gallery>0){
    cover=.99*gallery;
    distance=.003-abs(z);
    side=signed(z/.0008)*right.z;
  }else if(abs(s)<a&&abs(x)<b&&h<.23){
    // Three complexes. The 60 m ring streets open onto radial avenues
    // at 30 degree intervals. Leave the full cavity above the roofs.
    const pitch=island.length/4,u=s-pitch*round(s/pitch);
    const radius=hypot(x,u),off=radius-.891;
    const slot=abs(sin(6*atan2(u,-x)));
    cover=.81*(1-fade(abs(off),.032,.087))*(1-fade(h,.123,.224))*fade(slot,.074,.225);
    distance=abs(.03-abs(off));
    side=signed(off/.009)*(x*right.x+u*east)/max(.01,radius);
  }else if(-bank>lights.shoreGap&&-bank<lights.shoreGap+lights.length&&h<cliff){
    // Each light valley narrows down two 60 degree banks.
    const depth=cliff-h;
    const offset=arc(3*(angle-PI-lights.relativeToStairsX/R),R)/3;
    const width=lights.width/2-depth/Math.sqrt(3);
    cover=.64*fade(depth,0,.016)*(1-fade(abs(offset),width,width+.005));
    distance=width-abs(offset);
    side=signed(offset/.005)*east;
  }else if(h<.12){
    const paris=model.cities.find(c=>c.id==='paris');
    const dx=x-(paris.z-projection.length/2),u=arc(angle-paris.x/R,R);
    // Paris has 20 m cross streets on a 55 m pitch.
    if(max(abs(dx),abs(u))<.5){
      const p=dx-.055*round(dx/.055),q=u-.055*round(u/.055);
      const cross=fade(abs(q)-abs(p),-.005,.005);
      cover=.86*fade(max(abs(p),abs(q)),.007,.016)*(1-fade(h,.078,.105))*
        (1-fade(max(abs(dx),abs(u)),.48,.5));
      distance=.010-min(abs(p),abs(q));
      side=signed(p/.004)*right.x*cross+signed(q/.004)*east*(1-cross);
    }
  }
  const reflection=.04+.96*cover,size=1-.64*cover-.28*gallery;

  // Keep the bearing of the loudest part of the sheet in storm.js.
  // The fifth terrace is several kilometres from the moving water.
  const dx=-20.43-x,dy=-5.208-y,dz=1.219-z;
  const d=hypot(dx,dy,dz),flow=state.waterfall?1:fade(state.cloud??0,0,.65);
  const falls=transmission*flow*(1-gallery)*(1-fade(d,7,14))/(1+(d/4.8)**2);
  const jetPan=(dx*right.x+dy*right.y+dz*right.z)/max(.01,d);
  return {size,reflection,side:signed(side),distance:max(.1,1000*distance),transmission,
    sea,pan:signed(pan),foam,falls,jetPan:signed(jetPan)};
}
