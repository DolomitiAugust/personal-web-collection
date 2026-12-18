// Profiles are specified as (inset, height), fractions of the board thickness.
// Keep exterior dimensions and both bearing faces fixed, including on oval tops.
import {BufferGeometry, Float32BufferAttribute} from 'three';

const profiles = {
  A: [[.26,0],[.16,.014],[.066,.07],[.015,.17],[0,.26],[0,.74],[.015,.83],[.066,.93],[.16,.986],[.26,1]],
  B: [[.61,0],[.52,.016],[.45,.06],[.055,.535],[.012,.59],[0,.66],[0,.89],[.018,.95],[.057,.988],[.12,1]],
  C: [[.35,0],[.24,.02],[.12,.088],[.027,.212],[0,.34],[.01,.70],[.045,.84],[.14,.94],[.24,.986],[.36,1]],
  D: [[.21,0],[.11,.028],[.046,.099],[.02,.16],[.07,.237],[.084,.30],[.035,.38],[0,.49],[0,.84],[.023,.92],[.09,.979],[.18,1]],
  E: [[.32,0],[.25,.01],[.19,.065],[.165,.12],[.173,.2],[.204,.25],[.21,.295],[.19,.36],[.122,.42],[.05,.50],[.011,.594],[0,.68],[0,.834],[.02,.925],[.078,.98],[.16,1]]
};
// Only exposed furniture. Cutting apertures, doors, built-in joinery and
// tangent edges between adjacent boards stay under their original builders.
const tops = {
 A: /(?:DeskSolidWoodTop|Vanity top|NightstandTop|Credenza top|Counter broad nosing|Hand finished top|TeaCabinetCounter|EntryCabinetTop|Walnut shelf|DeskWallShelf|OpenKitchenShelf)$/,
 B: /(?:DeskSolidWoodTop|Eased oak perimeter|Honed stone cap|Floating vanity slab|Return work surface|Wide oak raft|Travertine writing slab|Bar worktop|Bridge top|Serving ledge|Bench cap|Valet slab|Stone listening deck|Fine oak shelf|Smoked oak work surface|Console blade)$/,
 C: /^(Cedar deck|Elbow ledge|Asymmetric sill|Timber cap|Solid capping|Bench seat|Bench shelf|Cedar counter|Display shelf|Cedar shelf|Hewn tea table|Toko board|Writing plank|Bedhead ledge|Oiled timber slab|Cypress lid|Pottery shelf)$/,
 D: /^(Couch bed|Tabletop|Game board|Console top|Serving shelf|Stone cap|Bench rail|Book ledge|Bridged shelf|Chest cap|Mitred rim|Worn chestnut top|Bay seat|Reading stand|Tea counter|Qin seat|Chopping board)$/,
 E: /^(Hearth slab|Stone shelf|Pier table top|Marble top|Crown|Secretaire crown|Table top|Letter shelf|Plate shelf|Pastry slab|Oak shelf|Folding counter|Lower shelf)$/
};
const rounds=/^(Round family table|Oval extension table|Oval table|Marble bistro top|SideTableTop|Round elm table|Circular travertine top)$/;

export function makeEdges(edition,P) {
  const cache=new Map();
  function slab(name,w,d,t,r,round=false) {
    // The room builders for A and B attach a zone and a unique serial.
    // Match the local part name without changing the exported node name.
    if(edition==='A'||edition==='B')name=name.replace(/_\d+$/,'').replace(/^(?:Bedroom\d+|Dining|TeaRoom|Entry)_/,'');
    if(!(round?rounds:tops[edition]).test(name)||t<.68||Math.min(w,d)<5)return null;
    const key=[w,d,t,r,round,name==='Hewn tea table'].join(':');
    if(!cache.has(key)){
      const rad=Math.min(w*.43,d*.43,Math.max(r,t*(edition==='B' ? .48 : edition==='E' ? .85 : .59)));
      const shape=section(profiles[edition],P,w,d,t,rad,round,name==='Hewn tea table');
      cache.set(key,shape);
    }
    return cache.get(key);
  }
  // Ease furniture stock, not flat decorative inlays or fitted door leaves.
  function ease(name,w,d,t,material,r){
    if(typeof material!=='string'||!/^(wood|walnut|cedar|bamboo|lacquer|marble)/.test(material)
      || !/(bedstead|bedwoodframe|seat rail|bench rail|table leg|apron|stretcher|elbow rest|arm rest|armrest|seat pan|chair seat|stool top|seat frame|seat rim|footboard|vanity leg|oak perimeter|headboard|handrail|bed rail|back rail|top rail|dresser|bed deck|knee rail|bed platform|seat shell|bed post|desk leg)/i.test(name))return r;
    const narrow=Math.min(w,d,t);
    if(narrow<.8||Math.max(w,d,t)<10)return r;
    return Math.max(r,Math.min(narrow*.16,edition==='B' ? .22 : edition==='C' ? .42 : .32));
  }
  return {slab,ease};
}

function section(profile,P,w,d,t,r,round,live){
  const p=[],normals=[],uv=[],idx=[],rim=[];
  const step=round?24:6;
  for(let corner=0;corner<4;corner++){
    const sx=corner===0||corner===3?1:-1,sz=corner<2?1:-1;
    for(let i=0;i<(round?step:step+1);i++){
      const a=Math.PI*.5*(corner+i/step),nx=Math.cos(a),nz=Math.sin(a);
      rim.push([round?0:sx*(w/2-r),round?0:sz*(d/2-r),nx,nz]);
    }
    if(live && corner%2===0){
      // The hand-planed tea top has a second deformation along both long sides.
      for(let j=1;j<28;j++)rim.push([sx*(w/2-r)*(1-j/14),sz*(d/2-r),0,sz]);
    }
  }
  const n=rim.length;
  function vertex(x,y,z,nx,ny,nz){
    p.push(x/P,y/P,z/P);normals.push(nx,ny,nz);
    // Continue the same grain down the eased side without UV islands.
    const s=w>=d?x:z,b=w>=d?z:x;
    uv.push((s+y*.31)/78,(b+y*.36)/57);
  }
  for(let j=0;j<profile.length;j++){
    const [cut,y]=profile[j],last=j===profile.length-1;
    const [a,b]=profile[Math.max(0,j-1)],[c,e]=profile[Math.min(j+1,profile.length-1)];
    const angle=j===0?-Math.PI/2:last?Math.PI/2:Math.atan2(c-a,e-b);
    const radius=round?w/2-cut*t:Math.max(.035,r-cut*t);
    for(let i=0;i<n;i++){
      const [x,z,nx,nz]=rim[i];
      vertex(x+nx*radius,(y-.5)*t,z+nz*radius,nx*Math.cos(angle),Math.sin(angle),nz*Math.cos(angle));
      if(j){
        const s=(j-1)*n+i,u=(j-1)*n+(i+1)%n;
        idx.push(s,s+n,u,u,s+n,u+n);
      }
    }
  }
  for(const sign of [-1,1]){
    const center=p.length/3,k=sign===1?(profile.length-1)*n:0;
    vertex(0,sign*t/2,0,0,sign,0);
    for(let j=0;j<n;j++){
      const a=k+j,b=k+(j+1)%n;
      if(sign===1)idx.push(center,b,a);else idx.push(center,a,b);
    }
  }
  const g=new BufferGeometry();
  for(const [k,v] of [['position',p],['normal',normals],['uv',uv]])g.setAttribute(k,new Float32BufferAttribute(v,k==='uv'?2:3));
  g.setIndex(idx);return g;
}
