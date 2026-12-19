const names={
 upper_bed2:['画室 · 正窗','Art room · Front'],
 left_bed2:['画室 · 侧窗','Art room · Side'],
 upper_bed3:['写作间','Writing room'],
 upper_en_suite:['写作间卫浴','Writing room bath'],
 upper_shared_bath:['公卫','Shared bathroom'],
 upper_east:['梳妆卧室','Vanity bedroom'],
 east_bath_1:['梳妆间卫浴','Vanity bath'],
 east_bath_2:['主卧卫浴','Suite bath'],
 bay_center:['主卧折窗','Bay suite'],
 south_living:['右厅 · 茶桌','Tea nook'],
 diagonal_bath:['客房卫浴','Guest bath'],
 diagonal_bed1:['斜窗客房','Guest room'],
 diagonal_living:['左厅','Family room'],
 diagonal_kitchen:['厨房','Kitchen']
};
export function makeCasements(THREE,sashes){
 const byMesh=new Map();
 const items=sashes.map(sash=>{
  const key=sash.userData.opening;
  let [zh,en]=names[key]||[key,key];
  const point=new THREE.Box3().setFromObject(sash).getCenter(new THREE.Vector3());
  const pair=sashes.filter(s=>s.userData.opening===key).sort((a,b)=>a.position.x-b.position.x);
  if(pair.length>1){
   // As seen from the room, facing the opening.
   const left=pair[key.startsWith('upper_')?0:1]===sash;
   zh+=left?' · 左扇':' · 右扇'; en+=left?' · Left':' · Right';
  }
  let on=false,fraction=0;
  const item={zh,en,point,get on(){return on},
   get aperture(){return fraction*fraction*(3-2*fraction)},
   set(value){on=value;return true},
   update(dt){
    const target=Number(on);
    if(fraction===target)return false;
    fraction+=Math.sign(target-fraction)*Math.min(dt/.68,Math.abs(target-fraction));
    sash.rotation.y=sash.userData.openAngle*fraction*fraction*(3-2*fraction);
    return fraction!==target;
   }
  };
  sash.traverse(o=>{
   if(!o.isMesh)return;
   byMesh.set(o,item);
   // Keep the empty opening tappable after the sash has swung outside.
   // This raycast-only pane shares the geometry and never enters the scene.
   if(/^(glass|frost)$/.test(o.material.name)){
    const opening=new THREE.Mesh(o.geometry,o.material);
    opening.matrixWorld.copy(o.matrixWorld);
    byMesh.set(opening,item);
   }
  });
  return item;
 });
 return {items,meshes:[...byMesh.keys()],hit:h=>byMesh.get(h.object)};
}
