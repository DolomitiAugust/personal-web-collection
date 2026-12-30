// Run with node tests/air-budget.mjs. Record real Three targets and their
// disposal events without creating a GPU context or reading any pixels.
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.min.js';
import {atmosphere} from '../atmosphere.js';
import data from '../map.json' with {type:'json'};

function studio({coarse=false,float=true,half=true,packed=[4],rgba=[4,2],fail=-1}={}){
  globalThis.matchMedia=()=>({matches:coarse});
  const sun=new T.DirectionalLight(),camera=new T.PerspectiveCamera(),scene=new T.Scene();
  sun.shadow.map={depthTexture:new T.DepthTexture()};
  const size=new T.Vector2(1600,900),probe=[],passes=[];
  let target=null,uniforms,time=0;
  const gl={
    R11F_G11F_B10F:1,RGBA16F:2,RGBA8:3,DEPTH_COMPONENT24:4,FRAMEBUFFER_COMPLETE:5,
    getInternalformatParameter(_,format){
      if(format===this.DEPTH_COMPONENT24)return [4,2];
      return format===this.R11F_G11F_B10F?packed:rgba;
    },
    checkFramebufferStatus(){
      probe.push(target.samples);
      return target.samples===fail?0:this.FRAMEBUFFER_COMPLETE;
    }
  };
  const renderer={
    extensions:{has:k=>k==='EXT_color_buffer_float'?float:half},
    getContext:()=>gl,getDrawingBufferSize:out=>out.copy(size),
    getRenderTarget:()=>target,setRenderTarget:t=>target=t,
    render(object){
      if(target)passes.push(target);
      else uniforms=object.material.uniforms;
    }
  };
  const air=atmosphere(renderer,data,{},sun);
  assert.equal(target,null);
  function draw(state={}){
    passes.length=0;
    air.render(scene,camera,{power:1,cloud:0,mist:0,frameTime:time+=16,...state},new T.Vector4());
    assert.equal(target,null);
    return {output:passes[0],weather:passes[2],u:uniforms};
  }
  return {draw,probe,camera,size,release:air.release};
}
function disposals(object){
  let count=0;
  object.addEventListener('dispose',()=>count++);
  return ()=>count;
}

const {draw,probe,camera,size,release}=studio({rgba:[4]}),{output,u}=draw();
assert.equal(output.texture.type,T.UnsignedInt101111Type);
assert.equal(output.texture.format,T.RGBFormat);
assert.equal(output.texture.generateMipmaps,true);
assert.equal(output.samples,4);
assert.equal(u.weatherMap.value,null);
const chamber=u.air.value,unloaded=disposals(chamber);
// A smaller rendering buffer must preserve the angular size of glare.
const lobe=()=>2**u.haloLevel.value/(size.y*camera.projectionMatrix.elements[5]);
const reference=lobe();
size.multiplyScalar(.5);draw();
assert(Math.abs(lobe()-reference)<1e-8);
camera.zoom=1.4;camera.updateProjectionMatrix();draw();
assert(Math.abs(lobe()-reference)<1e-8);
size.multiplyScalar(2);camera.zoom=1;camera.updateProjectionMatrix();draw();

// Probe the cached volume about 750 m above each of the six openings.
// The crest must fall on the same meridian as the drawn valley and
// taper on both ends, without carrying a stripe across the sea.
const {width,height,depth,data:voxels}=chamber.image;
const {lights,stairs,sea,projection}=data;
for(const deg of stairs.angles)for(const side of [-1,1]){
  const R=projection.referenceRadius,theta=deg*Math.PI/180+lights.relativeToStairsX/R;
  const r=R-.75+(side<0?0:sea.northCliff-sea.southCliff);
  function flux(x,a=theta){
    const i=Math.floor((.5+side*x/50)*width);
    const j=Math.floor((.5+r*Math.cos(a)/18)*height);
    const k=Math.floor((.5+r*Math.sin(a)/18)*depth);
    return voxels[(i+width*(j+height*k))*4];
  }
  const start=sea.width/2+lights.shoreGap,mid=start+lights.length/2;
  const fringe=Math.max(flux(start-2),flux(start+lights.length+2),flux(mid,theta+.14),flux(mid,theta-.14));
  assert(flux(mid)>fringe*1.8,'Misplaced light shaft at '+[side,deg]);
}
const resets=disposals(output);
for(const quality of [.88,.76,.76,.6,.88,.76,.88]){
  assert.equal(draw({quality}).output,output);
}
assert.equal(output.samples,0);
assert.equal(resets(),1,'sustained load should drop MSAA just once');
const {weather}=draw({cloud:1,quality:.6});
assert(weather.width*weather.height<225000);
assert.equal(weather.texture.format,T.RGBAFormat);
assert.equal(weather.depthBuffer,false);
size.set(1800,1000);
draw({cloud:1,quality:1});
assert.equal(output.samples,4);
assert.equal(resets(),2,'resize and MSAA restore share one invalidation');
assert(weather.width*weather.height<=342000);
assert.equal(u.economy.value,false);

const freed=disposals(weather),noise=u.turbulence.value,cold=disposals(noise);
camera.position.set(-24,3,0);
assert.equal(draw({cloud:.75}).weather,undefined);
assert.equal(draw({cloud:.68}).weather,weather);
assert.equal(freed(),0,'skimming the whiteout should retain the target');
assert.equal(draw({cloud:1}).weather,undefined);
assert.equal(freed(),1);
camera.position.set(0,0,0);
draw({mist:1});
const steam=u.steamMap.value,evicted=disposals(steam);
draw({mist:1,dawn:{time:182}});
const wisps=disposals(u.steamMap.value);
assert.equal(evicted(),1);
draw();
assert.equal(wisps(),1);
assert.equal(cold(),1);
for(const key of ['weatherMap','turbulence','steamMap'])assert.equal(u[key].value,null);
draw({mist:1});
assert.equal(u.steamMap.value,steam);
assert.equal(u.turbulence.value,noise);
release();
assert.equal(unloaded(),1);
assert.equal(cold(),2);
assert.equal(evicted(),2);
assert.equal(draw().u.air.value,chamber);
assert.deepEqual(probe,[0,4],'test framebuffer support only once');
release();

for(const [options,type,samples] of [
  [{packed:[2],fail:0},T.HalfFloatType,2],[{packed:[2],fail:2},T.HalfFloatType,2],
  [{packed:[4]},T.HalfFloatType,2],
  [{packed:[]},T.HalfFloatType,2],[{float:false},T.HalfFloatType,2],
  [{float:false,half:false},T.UnsignedByteType,2],[{coarse:true},T.UnsignedInt101111Type,0]
]){
  const s=studio(options),{output}=s.draw();
  assert.equal(output.texture.type,type);
  assert.equal(output.samples,samples);
  s.release();
}
console.log('Atmosphere formats, sample transitions, weather reuse and GPU disposal events passed');
