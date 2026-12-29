// Kilometres in the meridian plane. Both the collision mesh and the
// rider use these exact section knots, including the flared last exit.
export const poleX=25-.5, bowlDepth=poleX-20;
const {sin,cos,asin,hypot,PI}=Math;
export function bowl(R){
  return (u,lift=0,ink)=>{
    const nx=R*cos(u),nr=bowlDepth*sin(u),k=lift/hypot(nx,nr);
    return [bowlDepth*(1-cos(u))+nx*k,R*sin(u)-nr*k,ink,u/(PI/2)];
  };
}

// The first 5 km circumference landing, ~3 km third station, and the
// half-gravity fifth station constrain the spacing (10-24, 17-43, 12-08).
export const landings=[5/(2*PI),1.86,3,3.5,4];
export const width=.010,back=.003,first=.064,grips=750;
export const pitch=(landings[0]-first)/grips;
export const half=.003,rim=half+.00022;
export function ladderHeight(meridian,R,r){
  return Math.max(.0058,meridian(asin(r/R))[0]+back);
}

export function flightProfile(meridian,R,k){
  const last=k===landings.length-1;
  const start=asin(landings[k]/R),stop=last?PI/2:asin(landings[k+1]/R);
  const n=Math.ceil((stop-start)/.008);
  return Array.from({length:n+1},(_,j)=>{
    const t=j/n,u=start+(stop-start)*t,base=meridian(u);
    const [h,r]=base;
    const run=h+(back+width)*(1-t)+(last?0:back*t);
    const rise=last?.0038*Math.min(1,t*8,(PI/2-u)/.035):0;
    const walk=[run,r-rise];
    // Extrude along the local normal so the rail stands proud of the
    // steepest flight even where gravity is nearly parallel to it.
    const nx=R*cos(u),nr=bowlDepth*sin(u),scale=.001/hypot(nx,nr);
    const offset=d=>[run+d*nx*scale,walk[1]-d*nr*scale];
    return {base,walk,rail:offset(1),lip:offset(.91),toe:offset(.14),
      flange:offset(-.14),shoulder:offset(-.62)};
  });
}
