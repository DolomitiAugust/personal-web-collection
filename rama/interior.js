import * as T from './vendor/three.module.min.js';
import {atmosphere} from './atmosphere.js';
import {createPatina,diffuser} from './patina.js?v=6';
import {ocean} from './ocean.js';

// The diagram and the walk share geometry. Give the walk its own finishes
// so switching back also restores the original palette, maps and shadows.
function finishes(vessel,data){
  const changes=[],cache=new Map();
  const coat=createPatina();
  const sea=ocean(data);
  function finish(mesh){
    const m=mesh.material.clone(), n=mesh.name;
    if(n==='Cylindrical Sea')return sea;
    if(m.isMeshBasicMaterial){
      if(n==='Linear sun')m.color.setRGB(13.,11.,8.8);
      else if(n==='Light spill'){
        // Tint the original cyan halo and soften both ends of the light well.
        m.color.setRGB(8.,2.1,1.34);
        m.onBeforeCompile=shader=>{
          shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
            '#include <map_fragment>\n diffuseColor.a*=smoothstep(0.,.085,min(vMapUv.x,1.-vMapUv.x));');
        };
      }
      else if(n==='Waterline')m.color.setRGB(.09,.13,.14);
      else if(n.endsWith('-lights'))diffuser(m,n.startsWith('london-'));
      else m.color.multiplyScalar(.74);
      return m;
    }
    m.emissive.set(0x000000);
    m.emissiveMap=null;
    let type='machinery';
    if(n.endsWith('plain')){
      // The long traverse to the cliff is described as seamless (15-06).
      m.map=m.bumpMap=null;
      m.color.set(0x817f77);
      m.emissive.setRGB(.004,.006,.007);
      m.metalness=.28;m.roughness=.77;
      type='plain';
    }else if(n==='Bowl cladding'){
      m.color.set(0xeae3d9);
      m.metalness=.25;m.roughness=.64;
      type='bowl';
    }else if(/^(new-york|paris|london)-/.test(n)){
      type=n.startsWith('paris-')?'paris':'city';
      m.color.set(type==='paris'?0xccc8c0:0xa19c92);
      m.metalness=n.endsWith('metal')?.55:.22;
      m.roughness=n.endsWith('metal')?.47:.74;
    }else if(m.vertexColors){
      m.color.set(0xd6d3c8);
    }else{
      m.color.multiplyScalar(.63);
    }
    if(!mesh.isInstancedMesh&&n!=='Ladder and stair treads')coat(m,type);
    return m;
  }
  for(const name of ['Interior','Removable arc']){
    vessel.getObjectByName(name).traverse(mesh=>{
      if(!mesh.isMesh||mesh.material.isShaderMaterial)return;
      const old=mesh.material;
      if(!cache.has(old))cache.set(old,finish(mesh));
      changes.push([mesh,old,cache.get(old),mesh.castShadow,mesh.receiveShadow]);
    });
  }
  return on=>{
    for(const [o,old,walk,cast,receive] of changes){
      o.material=on?walk:old;
      const solid=on&&walk.isMeshStandardMaterial;
      o.castShadow=cast||solid&&/horn|conduits|plates|grilles|terraces/.test(o.name);
      o.receiveShadow=receive||solid;
    }
  };
}

export function interior(renderer,vessel,model){
  const approach=vessel.getObjectByName('Alpha passage');
  let swap,air,enabled=false;
  return {
    enable(on){
      if(enabled===on)return;
      if(on){
        swap??=finishes(vessel,model);
        air??=atmosphere(renderer,model);
      }else air.release();
      swap(on);
      enabled=on;
    },
    render(scene,camera){
      approach.visible=enabled&&camera.position.x< -22.5;
      if(approach.visible)approach.userData.align(camera.position.x);
      if(enabled)air.render(scene,camera);
      else renderer.render(scene,camera);
    }
  };
}
