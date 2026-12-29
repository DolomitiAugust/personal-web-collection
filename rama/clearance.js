import {spatialIndex,sweeper} from './collision.js?v=6';
import {poleX,bowlDepth} from './poles.js?v=4';

export const limits=[-poleX+.02,poleX-.15];
const tau = Math.PI * 2;

const tip=poleX-5;

// Project the triangle onto (axial, tangential) coordinates. Barycentric
// weights at the origin give the exact radial depth of the intersection.
function hit(p,i,j,l,x,cos,sin) {
  const a=p[i]-x, b=p[j]-x, c=p[l]-x;
  if ((a>0 && b>0 && c>0) || (a<0 && b<0 && c<0)) return Infinity;
  const u=cos*p[i+2]-sin*p[i+1], v=cos*p[j+2]-sin*p[j+1], w=cos*p[l+2]-sin*p[l+1];
  const s=b*w-c*v, t=c*u-a*w, r=a*v-b*u;
  const d=s+t+r;
  if (Math.abs(d)<1e-14 || Math.min(s,t,r)<-1e-13 && Math.max(s,t,r)>1e-13) return Infinity;
  return (cos*(s*p[i+1]+t*p[j+1]+r*p[l+1])+sin*(s*p[i+2]+t*p[j+2]+r*p[l+2]))/d;
}

// Fallback for numerical gaps exactly on a shared edge.
function plain(data) {
  const north=data.projection.referenceRadius, sea=north+data.sea.northCliff;
  const south=sea-data.sea.southCliff, coast=data.sea.width/2;
  const lights=data.lights, start=coast+lights.shoreGap;
  const az=data.stairs.angles.map(a=>a*tau/360+lights.relativeToStairsX/north);
  return (x,a)=>{
    const d=Math.abs(x), r=x<0?north:south;
    if (d>20) return r*Math.sqrt(Math.max(0,1-((d-20)/bowlDepth)**2));
    if (d<coast) return sea;
    if (d<coast+.004) return r-.0003;
    if (d>=start && d<=start+lights.length) {
      for (const angle of az) {
        const diff=Math.abs(Math.atan2(Math.sin(a-angle),Math.cos(a-angle)));
        if (diff*r<lights.width/2) return r+lights.depth;
        if (diff*r<lights.width/2+.01) return r-.002;
      }
    }
    return r;
  };
}

export function makeClearance(data,vessel,deck) {
  const groups=[vessel.getObjectByName('Interior'),vessel.getObjectByName('Removable arc'),deck].filter(Boolean);
  const each=spatialIndex(groups), ground=plain(data);
  // For initial placement and point inspection only. Travel uses solid
  // sweeps, so a bridge or duct overhead does not teleport you onto it.
  function clearance(x,angle) {
    const c=Math.cos(angle), s=Math.sin(angle);
    let best=Infinity;
    each(x,Math.min(0,9*c),Math.min(0,9*s),x,Math.max(0,9*c),Math.max(0,9*s),(p,i,j,k)=>{
      const r=hit(p,i,j,k,x,c,s);
      if(r>0 && r<best && (x<tip || r>1))best=r;
    });
    return Number.isFinite(best)?best:ground(x,angle);
  }
  clearance.cast=sweeper(each);
  return clearance;
}
