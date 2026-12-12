/** Register veneer across stacked pieces before batching for the viewer. */
export function millwork({scene,THREE:T}){
 const sequence=new Map();
 const origin=new T.Vector3(),size=new T.Vector3();
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{
  if(!o.isMesh||!/^wood(Panel|Dark)?$/.test(o.material.name))return;
  const door=/^(Flush door|Door edge|Walnut door casing|Casing outer fillet|Timber lining)$/.test(o.name);
  const slab=/WardrobeDoor_|Walnut veneer door|Bookmatched walnut door|Quarter-sawn back panel|Walnut dado|Sliding tambour|Half-round walnut bead/.test(o.name);
  const top=/Hand finished top|DeskSolidWoodTop|Credenza top$|NightstandTop/.test(o.name);
  if(!door&&!slab&&!top)return;
  o.getWorldPosition(origin);
  const g=o.geometry=o.geometry.clone();
  if(!g.boundingBox)g.computeBoundingBox();
  g.boundingBox.getSize(size).multiply(o.scale);
  const {position:p,uv}=g.attributes;
  const key=o.parent.name+o.name.replace(/[0-9]+$/,'');
  const n=sequence.get(key)||0;
  sequence.set(key,n+1);
  // The upper and lower halves of a door use the same cut even in cutaway
  // mode. Consecutive cabinet doors alternate slip and mirror matches.
  const id=door?Math.round(origin.x*500+origin.z*300):Math.floor(n/2);
  const alongZ=size.z>size.x;
  const flip=!door&&n%2?-1:1;
  const span=alongZ?size.z:size.x;
  for(let j=0;j<p.count;j++){
   const x=p.getX(j)*o.scale.x,y=p.getY(j)*o.scale.y,z=p.getZ(j)*o.scale.z;
   const s=alongZ?z:x,depth=alongZ?x:z;
   if(top)uv.setXY(j,s/1.76+id*.283,(depth+.25*y)/1.36+id*.11);
   else if(/Half-round walnut bead/.test(o.name)){
    uv.setXY(j,(origin.y+y)/1.63,(origin.z+z+x*.32)/1.37);
   }else{
    const u=(origin.y+y)/2.38+(id%23)*.133;
    const v=(flip*s+.5*span+.36*depth)/1.58+(id%17)*.207;
    uv.setXY(j,u,v);
   }
  }
 });
}
