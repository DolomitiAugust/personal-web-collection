import {bindLightField} from './house-light-field.js';

// Submit the same material programs that the real scene will use.
// No geometry or replacement textures are drawn. The renderer caches both
// the environment convolution and the linked programs until the handoff.
export function compileFinishes(T,renderer,background,finishes,inside,makeOutlook) {
  const scene=new T.Scene(),sun=new T.DirectionalLight();
  sun.castShadow=true;
  scene.environment=background;
  scene.add(sun,new T.DirectionalLight(),new T.HemisphereLight());
  if(inside){
    scene.add(new T.HemisphereLight());
    for(let i=0;i<5;i++)scene.add(new T.PointLight(),new T.SpotLight());
  }
  const tex=new T.Texture(),floor=new T.Texture();
  floor.channel=2;
  const geometry=new T.PlaneGeometry();
  const rgba=geometry.clone();
  rgba.setAttribute('color',new T.BufferAttribute(new Uint8Array(4*4),4,true));
  const materials=[];
  function release(){
    for(const material of materials)material.dispose();
    geometry.dispose();rgba.dispose();tex.dispose();floor.dispose();
  }
  try{
    for(const flags of finishes){
      const features=flags.split(' ');
      const has=key=>features.includes(key);
      const m=has('coat')||has('sheen')?new T.MeshPhysicalMaterial():new T.MeshStandardMaterial();
      materials.push(m);
      if(has('blend'))m.transparent=true;
      if(has('double'))m.side=T.DoubleSide;
      if(has('map'))m.map=tex;
      if(has('normal'))m.normalMap=tex;
      if(has('metal'))m.roughnessMap=m.metalnessMap=tex;
      if(has('coat'))m.clearcoat=1;
      if(has('sheen'))m.sheen=1;
      if(has('floor'))m.aoMap=floor;
      m.vertexColors=has('color');
      const mesh=new T.Mesh(has('rgba')?rgba:geometry,m);
      scene.add(mesh);
    }
    // The shared shader patch must also be used for this compile-only scene.
    bindLightField(T,scene,null,{map:tex});
    const outlook=inside?makeOutlook({THREE:T,scene,renderer}):null;
    renderer.compile(scene,inside?new T.PerspectiveCamera():new T.OrthographicCamera());
    return {release,outlook};
  }catch(error){
    release();
    throw error;
  }
}
