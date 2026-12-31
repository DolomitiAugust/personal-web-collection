import {waterline} from './wave-grid.js?v=27';
import {distanceDetail} from './distance-detail.js?v=35';
import {floes} from './floes.js?v=17';
import * as T from './vendor/three.module.min.js';
import {atmosphere} from './atmosphere.js?v=35';
import {createPatina,diffuser} from './patina.js?v=31';
import {surveyFlare} from './flare.js?v=13';
import {ocean,updateIce,updateBreakup} from './ocean.js?v=29';

export {dustEnergy} from './motes.js?v=31';
export {waterfall} from './cascade.js?v=19';
export {updateVoyage} from './wake.js?v=25';

// The diagram and the walk share geometry. Give the walk its own finishes
// so switching back also restores the original palette, maps and shadows.
function finishes(vessel,data){
  const changes=[],cache=new Map();
  const sun=new T.Vector3(),wet={value:0},seaTint={value:0},onFoot={value:false};
  const dew={value:0},airSeconds={value:0};
  const coat=createPatina(sun,wet,seaTint,onFoot,dew,airSeconds);
  const sea=ocean(data);
  function finish(mesh){
    const m=mesh.material.clone(), n=mesh.name;
    if(n==='Cylindrical Sea')return sea;
    if(m.isMeshBasicMaterial){
      if(n.endsWith('-lights'))diffuser(m,n.startsWith('london-'));
      else m.color.multiplyScalar(.74);
      return m;
    }
    m.emissive.set(0x000000);
    m.emissiveMap=null;
    let type='machinery';
    if(n.endsWith('plain')){
      // The long traverse to the cliff is described as seamless (15-06).
      m.bumpMap=null;
      m.color.set(0xeeeae4);
      m.emissive.setRGB(.004,.006,.007);
      m.metalness=.28;m.roughness=.77;
      type='plain';
    }else if(n==='Bowl cladding'){
      m.color.set(0xeae3d9);
      m.metalness=.25;m.roughness=.64;
      type='bowl';
    }else if(mesh.userData.district){
      type=n.endsWith('paving')?'paving':n.startsWith('paris-')?'paris':
        (n==='new-york-stone'?'sealed':'city');
      m.color.set(type==='paving'?0xe9daba:type==='paris'?0xccc8c0:0xb1b3b1);
      if(type==='paving')m.emissive.setRGB(.019,.012,.008);
      m.metalness=n.endsWith('metal')?.55:.22;
      m.roughness=n.endsWith('metal')?.47:.74;
    }else if(m.vertexColors){
      m.color.set(0xd6d3c8);
    }else{
      m.color.multiplyScalar(.63);
    }
    if(!mesh.isInstancedMesh&&n!=='Ladder and stair treads')coat(m,n==='North shore descent'?'shore':type);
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
  const dark=[];
  for(const m of cache.values())if(m.isMeshBasicMaterial||m.emissive){
    const c=m.isMeshBasicMaterial?m.color:m.emissive;
    dark.push([c,c.clone()]);
  }
  return {light(state,openWater){
    const {power,blue,mist,cloud}=state;
    onFoot.value=!!state.onFoot;
    dew.value=power*openWater*Math.min(1,.82*mist+cloud);
    airSeconds.value=state.seconds;
    seaTint.value=openWater;
    wet.value=cloud;
    sun.set(1-.52*blue,.79-.045*blue,.47+.79*blue).multiplyScalar(power);
    for(const [c,original] of dark)c.copy(original).multiplyScalar(power);
  },swap(on){
    for(const [o,old,walk,cast,receive] of changes){
      o.material=on?walk:old;
      const solid=on&&walk.isMeshStandardMaterial;
      o.castShadow=cast||solid&&/horn|conduits|plates|grilles|terraces/.test(o.name);
      o.receiveShadow=receive||solid;
    }
  }};
}

export function interior(renderer,vessel,model,sun,detail=distanceDetail(renderer,vessel,sun)){
  const belts=vessel.getObjectsByProperty('name','Cylindrical Sea');
  const water=belts[0],waves=waterline(vessel,model,belts);
  const approach=vessel.getObjectByName('Alpha passage');
  const lamps=[],walls=new Set();
  vessel.traverse(o=>{
    if(o.name==='Linear sun')lamps.push(o.material.uniforms);
    if(o.name==='Seawall')walls.add(o.material.uniforms.seaLight);
  });
  const rig=approach.userData.searchlights;
  const searchlights=['Searchlight housings','Searchlight lenses'].map(n=>approach.getObjectByName(n));
  const flare=surveyFlare(vessel);
  const humidity=approach.getObjectByName('Alpha passage · Castings').material.uniforms.humidity;
  approach.traverse(o=>{
    const uniform=o.material?.uniforms?.signal;
    if(uniform)uniform.value=flare.pulse;
  });
  let surface,air,iceField,enabled=false;
  return {
    enable(on){
      if(enabled===on)return;
      if(on){
        surface??=finishes(vessel,model);
        air??=atmosphere(renderer,model,rig,sun);
      }else {iceField?.(null);air.release();waves.release();detail.release();}
      surface.swap(on);
      if(!on){
        for(const u of lamps){
          u.power.value=1;u.blue.value=0;
          u.keyDir.value.set(21,14,-14).normalize();
        }
        for(const u of walls)u.value=-1;
      }
      enabled=on;
    },
    render(scene,camera,state,walking,fill){
      flare.sample(state);
      for(const mesh of searchlights)mesh.visible=!state.landing||!!state.spring;
      approach.visible=walking&&camera.position.x< -22.5;
      if(approach.visible){
        approach.userData.align(camera.position.x);
        if(humidity)humidity.value=state.cloud;
      }
      if(enabled){
        const {power,blue}=state;
        // The ocean, diffuser banks and architecture use the same
        // dominant light in vessel coordinates, including at the poles.
        const waterUniforms=water.material.uniforms;
        const direction=waterUniforms.keyDir.value.subVectors(sun.position,sun.target.position).normalize();
        for(const u of lamps){
          u.power.value=power;u.blue.value=blue;
          u.keyDir.value.copy(direction);
        }
        const openWater=1-state.ice;
        for(const u of walls)u.value=power*openWater;
        surface.light(state,openWater);
        rig.setPower(power);
        updateIce(water.material,state.shore,state.beam);
        updateBreakup(water.material,state.breakup);
        if(state.breakup)iceField??=floes(scene);
        iceField?.(state.breakup);
        for(const key of ['power','blue','ice','cloud'])waterUniforms[key].value=state[key];
        waterUniforms.signal.value.copy(flare.pulse);
        // The expedition has installed the searchlights by chapter 17.
        // The sea now responds to daylight once the moving pack subsides.
        if(state.spring)waterUniforms.signal.value.w=-1;
        waves.render(camera,state,()=>detail(camera,()=>
          flare.illuminate(fill,()=>air.render(scene,camera,state,flare.pulse))));
      }
      else detail(camera,()=>renderer.render(scene,camera));
    }
  };
}
