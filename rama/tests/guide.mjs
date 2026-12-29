// Run with Node 24. No WebGL context or network access is needed.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PerspectiveCamera,Vector3} from '../vendor/three.module.min.js';
import {chapters} from '../chapters.js?v=12';
import {approach} from '../approach.js';
import {phases} from '../awakening.js';
import {landmarks,exposed} from '../landmarks.js';
import {sceneFrom} from '../guide.js';
import {fieldOfView} from '../optics.js';
import data from '../map.json' with {type:'json'};

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const starts=new Set([...html.matchAll(/<option value="([^"]+)"/g)].map(m=>m[1]));
const modes=new Set([...html.matchAll(/data-view="([^"]+)"/g)].map(m=>m[1]));
const scenes=new Map();
const first=new Map();
const link=s=>sceneFrom(new URLSearchParams(s));
for(const entry of chapters){
  const {shot,view,start,light,focus}=entry;
  assert.match(shot,/^\d\d-\d\d$/);
  assert.ok(!scenes.has(shot)&&modes.has(view));
  assert.equal(view==='roam',!!start);
  if(start)assert.ok(starts.has(start),start);
  if(focus)assert.ok(view==='exterior'&&['wheel','disc'].includes(focus));
  if(view!=='exterior'&&view!=='section')assert.ok(phases.includes(light));
  assert.equal(link('shot='+shot),entry);
  const n=Number(shot.slice(0,2));
  if(!first.has(n))first.set(n,entry);
  assert.equal(link('chapter='+n),first.get(n));
  for(const text of [entry.title,entry.note])assert.ok(text.length===2&&text.every(s=>s.trim()));
  scenes.set(shot,entry);
}
assert.deepEqual([...scenes.keys()],[...scenes.keys()].sort());
assert.deepEqual(new Set(chapters.map(c=>c.light).filter(Boolean)),new Set(phases));
assert.deepEqual(new Set(chapters.map(c=>c.view)),modes);
assert.equal(link('labels=1').view,'section');
assert.equal(link('labels=0'),undefined);
assert.equal(link('shot=99-00'),undefined);
assert.equal(link('chapter=__proto__'),undefined);

const sites=landmarks(data);
const point=id=>sites.find(s=>s.id===id);
const front=new Vector3(-48,65,38);
const reverse=new Vector3(0,-90,0);
for(const site of sites){
  assert.ok(starts.has(site.start));
  assert.equal(exposed(site,reverse),false);
}
for(const id of ['north','south','sea','new-york','lights'])assert.ok(exposed(point(id),front),id);
for(const id of ['london','beijing'])assert.equal(exposed(point(id),front),false);
for(const c of [data.island,...data.cities]){
  const {x,y,z}=point(c.id).anchor;
  assert.equal(x,c.z-data.projection.length/2);
  assert.ok(Math.cos(Math.atan2(z,y)-c.x/data.projection.referenceRadius)>.999999);
}

// Keep the close-up cameras above the plate and outside Alpha's wall,
// including the extremes of a pointer drag on a tall phone.
for(const aspect of [.45,.8,1.5,2.4]){
  const camera=new PerspectiveCamera(fieldOfView(aspect),aspect,.00008,300);
  approach(camera,'disc');
  camera.updateMatrixWorld();
  for(const a of data.stairs.angles){
    const t=a*Math.PI/180;
    const p=new Vector3(-25.002,.058*Math.cos(t),.058*Math.sin(t)).project(camera);
    assert.ok(Math.abs(p.x)<.96&&Math.abs(p.y)<.96&&Math.abs(p.z)<1);
  }
  for(const yaw of [-1,0,1])for(const pitch of [-.54,0,.54]){
    approach(camera,'wheel',yaw,pitch);
    const {x,y,z}=camera.position;
    assert.ok(x< -25.0004&&Math.hypot(y+.058,z)>.005);
    approach(camera,'disc',yaw,pitch);
    assert.ok(camera.position.x< -25.005);
  }
}
console.log(scenes.size,'scenes in',first.size,'chapters,',sites.length,'landmarks, cutaway sight lines and north plate cameras passed');
