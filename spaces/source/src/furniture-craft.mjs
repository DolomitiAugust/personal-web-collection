// Architectural drawing units shared by the five full and web GLB exporters.
export function addCraft(api, craft) {
  const {THREE:T, group, mesh, P} = api;
  const finishes = new Map(), rings = new Map();
  function material(key) {
    if (!key.startsWith('#')) return key;
    if (!finishes.has(key)) {
      const m = new T.MeshStandardMaterial({ color:key, roughness:.63 });
      m.name='Inlay_'+key.slice(1);
      finishes.set(key,m);
    }
    return finishes.get(key);
  }
  function zone(x,z,h) {
    // Only wall-hung details belong to the removable upper storey.
    const name = h>66 || (x>306 && x<409 && z>=209 && z<215 && h>40)?'WallsUpperTrim':z<207||x>880||x<259?'BedroomTrim':
      x<482?'WestLoungeTrim':x<623?(z>505?'KitchenTrim':'DiningTrim'):'EastLoungeTrim';
    group(name);
  }
  function box(n,x,z,h,w,d,t,k,r=0,a=0){
    zone(x,z,h); return api.box(n,x,z,h,w,d,t,material(k),r,a);
  }
  function cyl(n,x,z,h,r,t,k,rt=r){
    zone(x,z,h); return api.cyl(n,x,z,h,r,t,material(k),rt);
  }
  function ball(n,x,z,h,w,d,t,k,a=0){
    zone(x,z,h); return api.ball(n,x,z,h,w,d,t,material(k),a);
  }
  function rod(n,p,q,r,k){
    zone(p[0],p[1],(p[2]+q[2])/2); return api.rod(n,p,q,r,material(k));
  }
  function ring(n,x,z,h,r,t,k) {
    zone(x,z,h);
    const id=[r,t].join(':');
    if(!rings.has(id)){
      const g=new T.TorusGeometry(r/P,t/P,8,Math.max(28,Math.min(96,Math.ceil(r*6)))).rotateX(-Math.PI/2);
      rings.set(id,g);
    }
    return mesh(n,rings.get(id),material(k),x,z,h);
  }
  craft({box,cyl,ball,rod,ring});
}
