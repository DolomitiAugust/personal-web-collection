import {renderBudget,bufferRatio} from './render-budget.js?v=27';
import * as T from './vendor/three.module.min.js';
import {streetLight} from './street.js?v=28';
import {build} from './model.js?v=35';
import {distanceDetail} from './distance-detail.js?v=35';
import {detail} from './closeup.js?v=31';
import {rotationControl} from './spin.js?v=11';
import {fieldOfView,radiansPerPixel,axialView,islandView,islandOrbit} from './optics.js?v=22';
import {stars} from './starlight.js?v=13';
import {outer} from './passage.js?v=13';
import {awakening,lighting} from './awakening.js?v=17';
import {guide,sceneFrom} from './guide.js?v=12';
import {approach} from './approach.js?v=12';
import {heavens} from './surfaces.js?v=35';

const stage=document.querySelector('#stage'), nav=document.querySelector('nav');
const query=new URL(location.href).searchParams,route=query.get('landing');
let opening=sceneFrom(query);
let mode=opening?.view||(location.hash==='#roam'?'roam':query.get('view')==='exterior'?'exterior':query.get('view')==='island'?'island':
  query.get('view')==='axis'||query.has('light')?'axis':'section'),previous='section';

// Fetch only the modules used by this view. An expedition can step straight
// into walking, so it prepares both controllers in parallel. A resolved
// import never changes the camera or registers any controls by itself.
let indoor,walk,chapter;
function prepare(next){
  const jobs=[];
  if(next!=='section'&&next!=='exterior'&&!indoor)
    jobs.push(import('./interior.js?v=35').then(m=>{indoor=m;}));
  if((next==='roam'||next==='landing')&&!walk)
    jobs.push(import('./roam.js?v=34').then(m=>{walk=m;}));
  if(next==='landing'&&!chapter)
    jobs.push(import('./landing.js?v=34').then(m=>{chapter=m;}));
  if(jobs.length)return Promise.all(jobs);
}
const [model]=await Promise.all([fetch('map.json?v=9').then(r=>r.json()),prepare(route?'landing':mode)]);
if(chapter?.hasRoute(route)){
  opening={view:'landing',route};
  mode='landing';
}
// The procedural painters do not depend on Three or on the GPU scene.
// Run the independent work alongside mesh construction, once per visit.
// A blocked worker, old browser or missed deadline uses the same painters
// on the main thread. Never wait for maps from another view.
function paintMaps(){
  if(mode==='exterior'||mode==='landing'||typeof Worker==='undefined'||
    !globalThis.OffscreenCanvas?.prototype.transferToImageBitmap)return;
  let worker;
  try{
    worker=new Worker(new URL('./paint.js?v=35',import.meta.url),{type:'module'});
  }catch{return;}
  let cancel,started=false,timer;
  const result=new Promise(resolve=>{
    cancel=()=>resolve();
    worker.onmessage=e=>{
      if(e.data==='painting'){
        started=true;
        clearTimeout(timer);
      }else resolve(e.data);
    };
    worker.onerror=e=>{e.preventDefault();cancel();};
    worker.onmessageerror=cancel;
    worker.postMessage({model,section:mode==='section'});
  });
  return async()=>{
    // Bound a stalled download. Once painting starts, a slow device
    // should finish the job once, not restart it on the main thread.
    if(!started)timer=setTimeout(cancel,5000);
    try{return await result;}
    finally{clearTimeout(timer);worker.terminate();}
  };
}
const painting=paintMaps(),maps={};
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,logarithmicDepthBuffer:true,powerPreference:'high-performance'});
const canvas=renderer.domElement;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.13;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
renderer.shadowMap.autoUpdate=false;
const scene=new T.Scene();
const camera=new T.PerspectiveCamera(31,1,.015,300);
// Let the browser paint the poster and dispatch the worker's imports
// before starting the largest synchronous geometry job.
if(painting)await new Promise(resolve=>setTimeout(resolve,0));
const {vessel,open,hull,populate}=build(model,{lazyHull:true,lazyDiagram:true,lazyInterior:mode==='exterior',maps});
const islandTilt=model.island.x/model.projection.referenceRadius-Math.PI;
scene.add(vessel);
if(painting)Object.assign(maps,await painting());

const vector=(...values)=>new T.Vector3(...values);
const meridian=Math.PI+model.lights.relativeToStairsX/model.projection.referenceRadius;
const origin=vector(0,0,0);
const light=(hex,intensity,x,y,z)=>{
  const sun=new T.DirectionalLight(hex,intensity);
  sun.position.set(x,y,z);scene.add(sun);return sun;
};
const sun=light(0xffe5c1,3.45,-32,42,13);
let cabin,drawDetail,explorer;
const rim=light(0x9acfff,2.35,8,3,-50);
const bounce=light(0xc0dbff,.48,1,-12,19);
const ambient=new T.HemisphereLight(0xdcf3ff,0x788a9d,.48);
scene.add(ambient);
scene.add(sun.target);
sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.normalBias=.0018;
sun.shadow.bias=-.00007;
sun.shadow.camera.near=2;
sun.shadow.camera.far=100;
const cores=[];
for(const x of [-17,0,17]){
  const l=new T.PointLight(0xc0e7ff,120,25,2);
  l.position.set(x,0,0);scene.add(l);cores.push(l);
}
const sky=document.querySelector('#sky');

const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const X=vector(1,0,0), Y=vector(0,1,0);
let focus=mode==='exterior'&&['disc','wheel'].includes(query.get('focus'))?query.get('focus'):null;
let manual,starfield;
const returnFlare=document.getElementById('return-flare');
returnFlare.onclick=()=>choose('landing',false,{route:'flare',fire:true});
function depart(){
  if(manual?.voyage)trip.roamSea(null);
  if(manual?.spring||manual?.dawn)trip.roamReturn(null);
  manual=null;tour.dismiss();
}
const timeline=awakening(invalidate,()=>choose('axis'),depart);
// The party's lamp is fixed to the helmet. Dimensions are kilometres.
// A broad penumbra and short range preserve the unlit distance.
const torch=new T.SpotLight(0xffdeb0,0,.16,.58,.78,1.16);
scene.add(torch,torch.target);
// A narrow, warm beam from Alpha follows the party. Its angular size
// stays constant, so the pool widens as they move away from the axis.
const tracking=new T.SpotLight(0xffdb9d,0,0,.0042,.83,0);
tracking.position.set(-24.45,-.059,0);
tracking.visible=false;
scene.add(tracking,tracking.target);
function relight(state){
  const {power,blue,cloud,flare}=state;
  const pole=district==='north'||district==='horns';
  // Sunlight diffused by the long troughs has a soft edge where it
  // clears the rings. Keep the crisp silhouette of a nearby stair.
  const low=district.startsWith('ring')||districts.some(d=>d.id===district);
  const street=district.startsWith('ring-street');
  sun.shadow.radius=street?.98:low?1.85:1.27;
  const energy=(1-.37*cloud)*(1+.44*flare);
  sun.intensity=.063+3.987*power*energy;
  if(street)sun.intensity*=.55;
  sun.color.setRGB(1-.56*blue,.74+.025*blue,.434+1.04*blue);
  rim.intensity=.092+power*(pole?2.25:low?.93:1.12);
  rim.color.setRGB(.49-.28*blue,.637+.017*blue,1.);
  ambient.color.setRGB(.43-.21*blue,.58-.057*blue,.65+.35*blue);
  ambient.groundColor.setRGB(.224-.094*blue,.25+.026*blue,.28+.20*blue);
  ambient.intensity=.178+power*((low?.304:.352)+.28*cloud);
  cores.forEach((l,i)=>{
    // The axial fill lights stand in for extended sources. Bound their
    // near-field gain when the bicycle passes the nominal point source.
    const d2=camera.position.distanceToSquared(l.position);
    l.intensity=(.34+power*(i===1?24:65)*(1+.33*blue))*Math.min(1,d2/16);
    l.color.setRGB(.53-.23*blue,.8-.056*blue,1.);
  });
  const descent=state.adapted!=null;
  if(descent){
    // A soft cold fill for dark-adapted eyes. Leave all six suns off.
    const adapt=T.MathUtils.smoothstep(state.adapted,0,12);
    state.pupil=adapt;
    ambient.intensity+=.21*adapt;
    rim.intensity+=.15*adapt;
    sun.intensity+=.19*adapt;
  }
  if(state.dawn){
    state.pupil=0;
  }else if(state.spring){
    const {time,beam,light}=state.spring;
    tracking.angle=.016;
    tracking.intensity=(time<41?.05:2.35)*(1-light);
    tracking.target.position.copy(beam);
    if(light<1)state.beam=beam;
    const night=1-light;
    ambient.intensity*=1-.50*night;sun.intensity*=1-.51*night;
    state.pupil=night;
  }else if(state.shore){
    const p=state.shore;
    tracking.angle=.005+.021*p.reveal;
    tracking.intensity=1.32+3.4*p.reveal;
    tracking.target.position.copy(p.beam);
    state.beam=p.beam;
    ambient.intensity*=.57;sun.intensity*=.56;
  }else if(state.survey){
    tracking.angle=.0042;
    const {ground,time,walkDir}=state.survey;
    const city=T.MathUtils.smoothstep(time,198,210);
    tracking.intensity=.84+1.03*city;
    tracking.target.position.copy(ground).addScaledVector(walkDir,.008);
    tracking.target.position.z+=.006*Math.sin(.41*time)+city*.016*Math.sin(.23*time);
    tracking.target.position.y+=city*.014;
    state.beam=tracking.target.position;
    ambient.intensity*=.63;
    sun.intensity*=.68;
  }
  torch.angle=descent?.72:.58;
  torch.penumbra=descent?.88:.78;
  torch.color.set(descent?0xffebcc:0xffdeb0);
  torch.intensity=descent?.021:(1-power)*(explorer?.airborne?.0008:.017);
  if(state.spring){
    const {time,light}=state.spring;
    torch.intensity*=(.33+.67*T.MathUtils.smoothstep(time,108,127))*(1-light);
    if(time>=29&&time<39)torch.intensity*=.26;
  }
  if(state.dawn)torch.intensity=0;
  torch.position.copy(camera.position);
  camera.getWorldDirection(torch.target.position).add(camera.position);
}
let portrait,width=1,height=1;
const tour=guide({model,choose,stop:()=>explorer?.stop()});
window.addEventListener('archive-language',invalidate);
let distance=1, baseFov, zoom=1, angle0=0, angle1=0, adjusted=false;
const rotation=new T.Quaternion();
let queued=false,ready=false,waveFrame;
const lastEye=new T.Vector3(),lastSight=new T.Quaternion();
let adaptUntil=0;
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const spin=rotationControl(reduceMotion,invalidate);
const createTrip=({landing})=>landing({scene,camera,stage,vessel,hull,explorer,motion:reduceMotion,invalidate,
  data:model,enter:route=>choose('landing',false,{route,run:true}),
  exit:()=>choose('section'),take:entry=>choose('roam',false,{...entry,landed:true})
});
let trip,request=0;
function install(next){
  if(next!=='exterior'&&!drawDetail){
    populate();
    detail(vessel);
    vessel.getObjectByName('Alpha passage').visible=false;
    drawDetail=distanceDetail(renderer,vessel,sun);
  }
  if(next==='section'||next==='exterior')return;
  cabin??=indoor.interior(renderer,vessel,model,sun,drawDetail);
  if(next==='roam'||next==='landing'){
    explorer??=walk.roaming({model,vessel,scene,stage,camera,invalidate,exit:()=>choose(previous),depart,
      daylight:()=>timeline.enable(true,'day')});
  }
  if(next==='landing')trip??=createTrip(chapter);
}
const land=document.getElementById('land');
land.onclick=()=>choose('landing',false,{route:'1',run:true});
let falls;
reduceMotion.addEventListener('change',invalidate);
document.addEventListener('visibilitychange',()=>{
  clearTimeout(waveFrame);clearTimeout(restore);budget.reset();
  if(!document.hidden)invalidate();
});
let shiftX=0, shiftY=0, panX=0, panY=0;
// Use the position around the cylinder as well as the axial coordinate.
// Rome and Paris share a latitude but are over ten km apart. Tilt the
// local key light into the city's frame, even on the far side of Rama.
const districts=model.cities.map(c=>{
  const a=c.x/model.projection.referenceRadius, x=c.z-20;
  const r=model.projection.referenceRadius+(x<0?0:model.sea.northCliff-model.sea.southCliff);
  return {id:c.id,x,a,r,span:c.id==='paris'?.84:1.41};
});
let district='';
function groundLight(onFoot=false){
  const {x,y,z}=camera.position;
  const aCam=Math.atan2(z,y);
  const city=districts.find(d=>Math.abs(d.x-x)<2.3&&Math.cos(aCam-d.a)>.955&&Math.hypot(y,z)>4.5);
  // Concentrate the shadow map on the ring the visitor is walking in.
  const offset=Math.atan2(Math.sin(aCam-islandTilt-Math.PI),Math.cos(aCam-islandTilt-Math.PI));
  const ring=Math.max(-1,Math.min(1,Math.round(offset*model.projection.referenceRadius/2.5)));
  const onIsland=Math.abs(x)<1.7&&Math.abs(offset)<.63&&Math.hypot(y,z)>7.3;
  const street=onIsland&&onFoot;
  const key=onIsland?(street?'ring-street':'ring')+ring:city?.id||(x< -16?'north':x>14?'horns':x<3?'quay':'south');
  if(key===district)return;
  district=key;
  const [at,a,span]=onIsland?[0,Math.PI+islandTilt+ring*2.5/8,1.9]:city?[city.x,city.a,city.span]:{
    north:[-22,0,8.6],horns:[22,0,8.6],
    quay:[0,Math.PI+islandTilt,5.9],south:[0,0,23]
  }[key];
  const pole=key==='north'||key==='horns';
  const distance=city?city.r-.08:pole?0:7.8;

  rim.position.set(key==='horns'?0:-16,3,20);
  // Exclude remote structures on the opposite wall from local shadows.
  sun.shadow.camera.near=city||onIsland?25:key==='north'?23:pole?10:2;
  sun.shadow.camera.far=pole?44:100;
  sun.target.position.set(at,distance*Math.cos(a),distance*Math.sin(a));
  if(street)sun.position.set(...streetLight);
  else sun.position.set(key==='horns'?-7:21,14,-14);
  if(city||onIsland){
    sun.position.applyAxisAngle(X,a-Math.PI);
    rim.position.applyAxisAngle(X,a-Math.PI);
  }
  sun.position.add(sun.target.position);
  Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span});
  sun.shadow.normalBias=.00016;
  sun.shadow.bias=-.000008;
  sun.shadow.camera.updateProjectionMatrix();
  renderer.shadowMap.needsUpdate=true;
}
// The light direction stays constant during the descent. Use a tighter
// shadow frustum near the hub, then resolve the sliding doors in metres.
function orbitLight({range,at}){
  const band=range>1?'hull':range>.032?'hub':'hatch';
  if(band===district&&at<outer-2.65)return;
  district=band;
  const near=band==='hatch',far=band==='hull';
  const span=near?.017:far?29:.19;
  const scale=far?32:1;
  sun.target.position.set(far?0:-25,near?-.062:0,0);
  sun.position.set(-scale,-1.45*scale,.96*scale).add(sun.target.position);
  Object.assign(sun.shadow.camera,{near:far?2:.2,far:far?110:5,left:-span,right:span,top:span,bottom:-span});
  sun.shadow.normalBias=span*.0008;
  sun.shadow.bias=-.00004;
  sun.shadow.camera.updateProjectionMatrix();
  renderer.shadowMap.needsUpdate=true;
}
const budget=renderBudget();
let nativeRatio=1,gestureChanged=false,restore;
function precision(time,state){
  // Movement, jumps and running tours request their next frame. Background
  // ripples and exposure timers do not. Gestures have no animation loop,
  // so schedule one final sharp frame after the last pointer event.
  const animated=queued||spin.playing||timeline.playing||mode==='landing'&&trip.playing;
  const quality=budget.sample(time,animated||gestureChanged,spin.playing&&!queued?33:0);
  clearTimeout(restore);
  if(!animated&&gestureChanged)restore=setTimeout(()=>{
    budget.sample(0,false);
    if(quality<1)invalidate();
  },150);
  gestureChanged=false;
  state.quality=quality;
  const ratio=bufferRatio(width,height,nativeRatio,quality);
  if(ratio!==renderer.getPixelRatio())renderer.setDrawingBufferSize(width,height,ratio);
}
function draw(time){
  queued=false;
  if(document.hidden)return;
  if(mode==='landing'&&trip.playing){
    // A close inspection of one frame should not crop the next shot.
    zoom=1;panX=panY=0;adjusted=false;
  }
  camera.far=300;
  camera.fov=2*Math.atan(Math.tan(baseFov*Math.PI/360)/zoom)*180/Math.PI;
  camera.setViewOffset(width,height,-shiftX*zoom-panX,-shiftY*zoom-panY,width,height);
  camera.quaternion.copy(rotation);
  const phase=spin.frame(time);
  const shot=mode==='landing'?trip.frame(time):null;
  const state=shot?lighting(0):timeline.frame(time);
  const spring=shot?.spring?shot.survey:manual?.spring;
  const dawn=shot?.dawn?shot.survey:manual?.dawn;
  // Share the visible ice cover with foot contacts, including takeovers.
  if(dawn)state.ice=.075;
  else if(spring)state.ice=1-.515*T.MathUtils.smoothstep(spring.time,52,90)-.41*spring.light;
  if(shot){
    open(false,!shot.inside?'hull':shot.metres<534?'passage':null);
    sky.hidden=true;
    if(!shot.inside)starfield??=stars(scene);
    cabin.enable(shot.inside);
    bounce.intensity=shot.inside?0:.7;
    if(!shot.inside){
      if(!['hull','hub','hatch'].includes(district)){
        ambient.color.set(0xdcf3ff);ambient.groundColor.set(0x788a9d);ambient.intensity=.44;
        rim.color.set(0x9acfff);rim.position.set(8,3,-50);rim.intensity=2.55;
        sun.color.set(0xffebd2);sun.intensity=3;
        cores.forEach(l=>{l.intensity=88;l.color.set(0xc0e7ff);});
        torch.intensity=0;
      }
      orbitLight(shot);
    }
  }else if(mode==='roam'){
    explorer.frame(time,state.ice);
    state.onFoot=!manual&&!explorer.airborne;
    groundLight(state.onFoot);
  }else if(focus){
    approach(camera,focus,angle0,angle1);
  }else if(mode==='island'){
    islandView(camera,model,angle0,angle1,distance);
  }else if(mode==='axis'){
    axialView(camera,angle0,angle1,meridian-phase);
  } else {
    if(mode==='exterior'&&vessel.rotation.x!==phase){
      vessel.rotation.x=phase;
      renderer.shadowMap.needsUpdate=true;
    }
    camera.position.set(0,0,distance).applyQuaternion(rotation);
  }
  clearTimeout(waveFrame);
  const inside=shot?.inside||mode==='roam'||mode==='axis'||mode==='island';
  state.frameTime=time;
  state.instant=reduceMotion.matches||(shot?!trip.playing:
    mode!=='roam'&&!timeline.playing&&!spin.playing);
  const voyage=shot?.voyage?shot.survey:manual?.voyage;
  const storm=shot?.storm?shot.survey:manual?.storm;
  tracking.visible=!voyage&&!storm&&!dawn&&!!(shot?.survey||manual?.shore||spring);
  if(voyage){
    if(shot)Object.assign(state,lighting(5,voyage.still?0:voyage.t));
    else{
      // Keep the hull and obstacle map fixed on takeover, but allow
      // the surface ripples to continue from the same water clock.
      voyage.origin??=state.seconds;
      indoor.updateVoyage({...voyage,t:voyage.t+state.seconds-voyage.origin,speed:0,trail:null});
    }
  }else if(storm){
    if(shot){
      Object.assign(state,lighting(4,storm.still?0:storm.stormTime));
      const at=storm.stormTime,E=T.MathUtils.smoothstep;
      state.condensate=.32*(E(at,4,15)-E(at,32,46))+.6*(E(at,117,120)-E(at,124,133))
        +.92*(E(at,174,193)-E(at,270,309));
    }else{
      storm.origin??=state.seconds;
      state.seconds+=storm.seconds-storm.origin;
    }
  }else if(dawn){
    Object.assign(state,{dawn,blue:1,power:1,mist:dawn.mist,cloud:0,
      flare:0,seconds:dawn.time});
  }else if(spring){
    const {time,light}=spring;
    state.spring=spring;
    state.power=light;
    state.flare=spring.flash;
    state.seconds=time;
    if(time<116)state.breakup=spring;
  }else if(inside&&!shot&&!manual&&state.phase>.1&&state.phase<1.5){
    // The short awakening tour shares the fracture and the same slab.
    const u=state.phase,E=T.MathUtils.smoothstep;
    const time=u<=1?45+24*u:69+82*(u-1);
    state.breakup={time,eye:camera.position,mix:E(u,.1,.34)*(1-E(u,1.32,1.5))};
  }
  if(!voyage&&!storm&&(shot||manual)){
    state.survey=shot?.survey;
    state.shore=shot?.coast?shot.survey:manual?.shore;
    state.landing=!dawn;
    state.adapted=state.survey?24:shot?.descent?.time??manual?.adapted;
    state.signal=shot?shot.signal:manual.signal;
    if(manual&&manual.signal!=null&&manual.signal<20&&!document.hidden){
      if(manual.time!=null)manual.signal+=Math.min(.25,(time-manual.time)/1000);
      manual.time=time;
      invalidate();
    }
  }
  // Listen from the final pose, after expedition takeovers have
  // restored the local time, weather and fraction of open water.
  if(mode==='roam'){
    state.waterfall=explorer.waterfall;
    explorer.hear(state);
  }
  if(starfield)starfield(camera,shot);
  returnFlare.hidden=!!voyage||!!storm||!(manual&&(manual.signal==null||manual.signal>=20)&&
    camera.position.x>=-24.456&&camera.position.x<=-24.448&&
    Math.hypot(camera.position.y+.059,camera.position.z)<.003);
  const showFalls=inside&&(state.cloud>.001||explorer?.waterfall);
  if(showFalls&&!falls){falls=indoor.waterfall(model,vessel);scene.add(falls.group);}
  if(falls){
    falls.group.visible=showFalls;
    if(showFalls)falls.update(state,explorer?.waterfall);
  }
  // The viewer's field of view and the expedition optics both magnify.
  state.zoom=zoom*camera.zoom;
  state.airborne=inside&&(mode==='roam'||!!shot?.inside)&&state.zoom<1.35;
  if(spin.playing&&!document.hidden)waveFrame=setTimeout(invalidate,33);
  if(inside){
    if(mode!=='roam')groundLight();
    relight(state);
    const working=mode==='roam'&&explorer.life.update(camera,state,sun,
      !manual&&!explorer.airborne,reduceMotion.matches);
    if(mode==='roam')explorer.dress(state,sun);
    // Finish the change of exposure when the visitor stops moving in
    // a dry district. The ordinary wave clock already covers the sea.
    if(mode==='roam'&&state.power>.05&&!state.instant){
      if(camera.position.distanceToSquared(lastEye)>1e-8||
         Math.abs(camera.quaternion.dot(lastSight))<.99999){
        adaptUntil=time+1800;
        lastEye.copy(camera.position);lastSight.copy(camera.quaternion);
      }
    }else adaptUntil=0;
    const waves=!dawn&&!spring&&(state.breakup?.mix??0)<1&&state.ice<1;
    const motion=showFalls||(!dawn&&state.mist)||(waves&&Math.abs(camera.position.x)<model.sea.width/2+.5);
    if(!document.hidden&&!queued&&!spin.playing){
      if(timeline.playing)invalidate();
      else if(working)waveFrame=setTimeout(invalidate,33);
      else if(!shot?.voyage&&!shot?.storm&&motion&&!reduceMotion.matches)waveFrame=setTimeout(invalidate,50);
      else if(time<adaptUntil)waveFrame=setTimeout(invalidate,80);
      // Away from the waves a lit street can still have moving dust.
      // Use the existing idle timer, only where the particles render.
      else if(mode==='roam'&&!manual&&!reduceMotion.matches&&indoor.dustEnergy(camera.position,state,state.zoom)>.01)
        waveFrame=setTimeout(invalidate,100);
    }
  }
  // The airlocks are visible from the spindle, even with the camera inside.
  hull(!inside||camera.position.x< -24.44&&Math.hypot(camera.position.y,camera.position.z)<.2);
  precision(time,state);
  if(cabin)cabin.render(scene,camera,state,mode==='roam'||!!shot?.inside,cores[0]);
  else if(drawDetail)drawDetail(camera,()=>renderer.render(scene,camera));
  else renderer.render(scene,camera);
  tour.draw(camera,width,height);
  if(!ready&&!renderer.getContext().isContextLost()){
    ready=true;
    document.getElementById("light").hidden=document.getElementById("guide-open").hidden=false;
    document.getElementById('land').hidden=mode!=='section';
    stage.classList.add('ready');nav.hidden=false;
    document.querySelector('#poster').hidden=true;
    document.querySelector('#status').hidden=true;
  }
}
function invalidate(){
  if(!queued){queued=true;requestAnimationFrame(draw);}
}
// Fit both end rims, allowing for the perspective gained at the near end.
function fit(direction,tilt){
  camera.position.copy(direction);
  camera.up.copy(Y);
  camera.lookAt(origin);
  const axis=X.clone().applyQuaternion(camera.quaternion.clone().invert());
  camera.rotateZ(Math.atan2(axis.y,axis.x)-tilt);
  rotation.copy(camera.quaternion);
  const inverse=rotation.clone().invert();
  let maxDist=0;
  const corners=[];
  const vertical=Math.tan(baseFov*Math.PI/360);
  const horizontal=vertical*camera.aspect;
  const safeX=portrait?.88:.9, safeY=portrait?.75:(height<560?.71:.78);
  for(const x of [-25,25])for(let k=0;k<128;k++){
    const a=k*Math.PI/64;
    const p=vector(x,10*Math.cos(a),10*Math.sin(a)).applyQuaternion(inverse);
    corners.push(p);
    maxDist=Math.max(maxDist,p.z+Math.abs(p.y)/(vertical*safeY),p.z+Math.abs(p.x)/(horizontal*safeX));
  }
  // Centre the projected silhouette, including the larger near end.
  distance=maxDist;
  const f=height/(2*vertical);
  const px=corners.map(p=>f*p.x/(distance-p.z));
  const py=corners.map(p=>f*p.y/(distance-p.z));
  shiftX=-(Math.max(...px)+Math.min(...px))*.5;
  shiftY=(Math.max(...py)+Math.min(...py))*.5;
}
function choose(next,resizing=false,entry){
  if(!resizing){
    request++;
    stage.removeAttribute('aria-busy');
    land.disabled=false;
  }
  const pending=prepare(next);
  if(pending){
    const token=request;
    stage.setAttribute('aria-busy','true');
    land.disabled=next==='landing';
    pending.then(()=>{
      if(token===request)choose(next,resizing,entry);
    },error=>{
      if(token!==request)return;
      console.error(error);
      // The browser caches failed module requests. Preserve the requested
      // destination across a fresh page load, including guide bookmarks.
      const url=new URL(location.href),p=url.searchParams;
      for(const key of ['landing','shot','chapter','view','labels','start','look'])p.delete(key);
      url.hash=next==='roam'?'roam':'';
      if(entry?.shot)p.set('shot',entry.shot);
      else if(next==='landing')p.set('landing',entry.route);
      else if(next==='roam')p.set('start',entry?.start||'shore');
      else p.set('view',next);
      if(entry?.light)p.set('light',entry.light);
      location.assign(url);
    });
    return;
  }
  install(next);
  const walking=next==='roam', switching=mode!==next;
  if(walking&&switching)previous=mode==='landing'?'section':mode;
  document.getElementById('land').hidden=!ready||next!=='section';
  if(!resizing){
    const url=new URL(location.href);
    if(manual?.spring||manual?.dawn)trip.roamReturn(null);
    if(manual?.voyage)trip.roamSea(null);
    trip?.close();
    manual=entry?.landed?{signal:entry.signal,adapted:entry.adapted,shore:entry.shore,spring:entry.spring,dawn:entry.dawn,storm:entry.storm,voyage:entry.voyage}:null;
    if(manual?.spring||manual?.dawn)trip.roamReturn(manual.spring||manual.dawn);
    tour.select(entry,url);
    if(next==='landing'){
      // Restore the occupants first so a voyage can hide its static crew.
      if(mode==='exterior')open(false,'landing');
      trip.start(entry.route,entry.run||!reduceMotion.matches,entry.fire);
      url.searchParams.set('landing',entry.route);
    }else url.searchParams.delete('landing');
    focus=entry?.focus;
    if(focus)url.searchParams.set('focus',focus);
    else url.searchParams.delete('focus');
    if(!walking){url.searchParams.delete('start');url.searchParams.delete('look');}
    if(!walking&&next!=='axis'&&next!=='island')url.searchParams.delete('light');
    if(next==='axis'||next==='island'||next==='exterior')url.searchParams.set('view',next);
    else url.searchParams.delete('view');
    if(walking)url.hash='roam';
    else if(url.hash==='#roam')url.hash='';
    try{history.replaceState(history.state,'',url);}catch{/* Local file viewer. */}
  }
  if(switching){pointers.clear();stage.classList.remove('drag');}
  if(!resizing)adjusted=false;
  if(!adjusted){zoom=1;panX=panY=0;}
  shiftX=shiftY=0;
  mode=next;
  spin.select(focus?'detail':mode,resizing);
  if(mode!=='exterior')vessel.rotation.x=0;
  const inside=walking||mode==='axis'||mode==='island';
  open(mode==='section',mode==='exterior'?'hull':mode==='landing'?'landing':null);
  timeline.enable(inside,entry?.id?'day':entry?.light);
  if(mode!=='landing')cabin?.enable(inside);
  torch.intensity=0;
  const cap=walking||mode==='landing'?(matchMedia('(pointer: coarse)').matches?900000:1450000):3400000;
  const ratio=Math.min(window.devicePixelRatio||1,2,Math.sqrt(cap/(width*height)));
  nativeRatio=ratio;
  budget.reset();gestureChanged=false;
  if(!ready||resizing||ratio!==renderer.getPixelRatio())renderer.setDrawingBufferSize(width,height,ratio);
  if(explorer&&(!resizing||explorer.active!==walking))explorer.enable(walking,entry?.start,entry?.resume);
  for(const option of nav.querySelectorAll('button'))option.setAttribute('aria-pressed',String(option.dataset.view===mode));
  scene.fog=null;
  sky.hidden=inside||mode==='landing';
  if(!sky.hidden&&!sky.firstChild)sky.append(heavens());
  camera.near=focus?.00008:walking?.00015:inside?.014:.36;
  bounce.intensity=inside?0:.7;
  ambient.color.set(0xdcf3ff);ambient.groundColor.set(0x788a9d);
  rim.color.set(0x9acfff);rim.position.set(8,3,-50);
  ambient.intensity=inside?.55:.44;
  sun.intensity=inside?2.12:3.0;
  sun.color.set(inside?0xffe6c6:0xffebd2);
  rim.intensity=inside?1.08:2.55;
  cores.forEach(l=>{l.intensity=88;l.color.set(0xc0e7ff);});
  const span=mode==='island'?6.2:23;
  Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span});
  district='';
  sun.position.set(-32,42,13);
  sun.shadow.camera.near=2;sun.shadow.camera.far=100;
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias=.0018;sun.shadow.bias=-.00007;
  sun.target.position.set(0,mode==='island'?-7:0,0);
  sun.shadow.radius=1;
  renderer.shadowMap.needsUpdate=true;
  if(mode==='landing'){
    baseFov=fieldOfView(camera.aspect);
  }else if(focus){
    baseFov=fieldOfView(camera.aspect);
    if(!adjusted)angle0=angle1=0;
    const close=focus==='wheel',span=close?.006:.15;
    sun.target.position.set(-25,close?-.06273:0,0);
    sun.position.set(-26,close?-1.5:2.75,.96);
    Object.assign(sun.shadow.camera,{near:.2,far:5,left:-span,right:span,top:span,bottom:-span});
    sun.shadow.normalBias=span*.0009;
    sun.shadow.bias=-.00004;
    sun.shadow.camera.updateProjectionMatrix();
  }else if(inside){
    baseFov=fieldOfView(camera.aspect);
    if(!adjusted&&mode==='axis'){angle0=0;angle1=-.105;}
    if(!adjusted&&mode==='island')[angle0,angle1,distance]=islandOrbit(camera.aspect);
  }else{
    baseFov=31;
    fit(mode==='section'?vector(-.735,1,.59):vector(-.92,.31,1),
      portrait?1.39:mode==='section'?.228:.31);
  }
  invalidate();
}
function resize(){
  const w=stage.clientWidth,h=stage.clientHeight;
  if(!w||!h||w===width&&h===height)return;
  // Keep a manually composed view across viewport and toolbar changes.
  panX*=w/width;panY*=h/height;
  width=w;height=h;portrait=width<height*.94;
  camera.aspect=w/h;
  choose(mode,!opening,opening);
  opening=null;
}
function rotate(dx,dy){
  gestureChanged=true;
  const gaze=radiansPerPixel(camera,height)/camera.zoom;
  if(mode==='landing'){trip.look(dx*gaze,-dy*gaze);return;}
  adjusted=!!focus||mode==='axis'||mode==='island';
  if(focus){
    angle0=clamp(angle0-dx*gaze,-1,1);
    angle1=clamp(angle1+dy*gaze,-.54,.54);
  }else if(mode==='island'){
    angle0-=dx*gaze;
    angle1=clamp(angle1+dy*gaze,.21,1.405);
  }else if(mode==='axis'){
    angle0-=dx*gaze;
    angle1=clamp(angle1+dy*gaze,-1.49,1.49);
  }else{
    const gain=3/Math.min(width,height)/Math.max(1,zoom*.7);
    rotation.multiply(new T.Quaternion().setFromAxisAngle(Y,-dx*gain));
    rotation.multiply(new T.Quaternion().setFromAxisAngle(X,-dy*gain));
    rotation.normalize();
  }
  invalidate();
}
// Track the point under the mouse or pinch centre while zooming.
function magnify(factor,x=width/2,y=height/2,dx=0,dy=0){
  gestureChanged=true;
  if(mode==='landing')trip.pause();
  const indoor=!!focus||mode==='axis'||mode==='island'||mode==='landing';
  const next=clamp(zoom*factor,indoor?1:.7,indoor?5:16);
  const ratio=next/zoom, limit=Math.max(0,next-1)/2;
  panX=clamp(panX*ratio+(1-ratio)*(x-width/2)+dx,-width*limit,width*limit);
  panY=clamp(panY*ratio+(1-ratio)*(y-height/2)+dy,-height*limit,height*limit);
  if(indoor&&next>1)adjusted=true;
  zoom=next;
  invalidate();
}
const pointers=new Map();
function gesture(){
  const [[x,y],[u,v]=[x,y]]=[...pointers.values()];
  return {x:(x+u)/2,y:(y+v)/2,d:Math.hypot(x-u,y-v)};
}
stage.addEventListener('pointerdown',e=>{
  if(mode==='roam'||e.button!==0&&e.button!==2)return;
  stage.focus({preventScroll:true});
  stage.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);
  stage.classList.add('drag');
});
stage.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId))return;
  const prev=gesture();pointers.set(e.pointerId,[e.clientX,e.clientY]);const now=gesture();
  if(now.d&&prev.d)magnify(now.d/prev.d,prev.x,prev.y,now.x-prev.x,now.y-prev.y);
  else if(e.shiftKey||e.buttons===2)magnify(1,prev.x,prev.y,now.x-prev.x,now.y-prev.y);
  else rotate(now.x-prev.x,now.y-prev.y);
});
stage.addEventListener('lostpointercapture',e=>{
  pointers.delete(e.pointerId);
  if(!pointers.size)stage.classList.remove('drag');
});
stage.addEventListener('contextmenu',e=>e.preventDefault());
stage.addEventListener('wheel',e=>{
  if(mode==='roam')return;
  e.preventDefault();magnify(Math.exp(-clamp(e.deltaY,-200,200)*.0019),e.clientX,e.clientY);
},{passive:false});
function resetView(){
  if(mode==='landing')trip.reset();
  adjusted=false;
  choose(mode,true);
}
stage.addEventListener('dblclick',()=>{if(mode!=='roam')resetView();});
stage.addEventListener('keydown',e=>{
  if(mode==='roam')return;
  const key=e.key;
  if(key==='0'||key==='Home')resetView();
  else if(key==='+'||key==='=')magnify(1.25);
  else if(key==='-')magnify(.8);
  else if(key.startsWith('Arrow'))rotate((key==='ArrowRight')*26-(key==='ArrowLeft')*26,(key==='ArrowDown')*26-(key==='ArrowUp')*26);
  else return;
  e.preventDefault();
});
for (const button of nav.querySelectorAll('button'))button.onclick=()=>choose(button.dataset.view);
canvas.addEventListener('webglcontextlost',()=>{
  explorer?.stop();
  trip?.pause();tour.hide();
  if(mode==='landing')document.getElementById('journey').hidden=true;
  document.getElementById('land').hidden=true;
  document.querySelector('#poster').hidden=false;
  canvas.hidden=nav.hidden=true;
  document.querySelector('#status').hidden=false;
});
canvas.addEventListener('webglcontextrestored',()=>{
  renderer.shadowMap.needsUpdate=true;
  invalidate();
  document.getElementById('land').hidden=mode!=='section';
  document.getElementById('guide-open').hidden=false;
  if(mode==='landing')document.getElementById('journey').hidden=false;
  canvas.hidden=nav.hidden=false;
  document.querySelector('#poster').hidden=document.querySelector('#status').hidden=true;
});
window.addEventListener('hashchange',()=>choose(location.hash==='#roam'?'roam':previous));
if(mode==='roam'){
  install(mode);
  await explorer.life.preload(opening?.start||query.get('start'));
}
resize();
stage.append(canvas);
new ResizeObserver(resize).observe(stage);
