// Run npm run check:scale from spaces/source. The grid checks walk-mode
// reachability with the visitor's collision radii, not human clearance codes.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {panels,pose} from '../src/door-geometry.mjs';
import {planSpans,spanLength} from '../src/plan-spans.js';
import {addDetailViews} from '../src/hardware-views.js';

const ids=['walnut-house','fourth-floor-milano','fourth-floor-wabi','fourth-floor-song','fourth-floor-paris'];
const read=url=>JSON.parse(readFileSync(url));
const home=id=>new URL('../scenes/'+id+'/',import.meta.url);
const cad=read(new URL('model/plan.json',home(ids[0])));
const span=planSpans(cad);
const near=(a,b,tolerance=.1)=>assert(Math.abs(a-b)<tolerance,a+' vs '+b);

// Independent dimensions printed on the floor drawing. The second
// annotation differs slightly from the reconstructed tapered partition.
near(spanLength(span(7372,2000)[1]),3459);
near(spanLength(span(9800,2618)[0]),1288.92,1.2);
near(spanLength(span(20100,10770)[0]),4186);
near(spanLength(span(20100,10770)[1]),5607.2);
near(spanLength(span(2800,6140)[0]),2972);
near(spanLength(span(19800,10770)[1]),13641.2-7974); // suite threshold
assert(span(2950,6140)[1][3]>span(2800,6140)[1][3]); // sloped wall
for(const p of [[0,0],[30,30],[5000,13000],[4870,6000],[19600,13750]])assert.equal(span(...p),null);
assert.equal(cad.windows.filter(w=>!w.infilled).length,16);
assert.equal(cad.doors.length,13);

const openLeaves=[];
for(const door of cad.doors){
  const leaves=panels(door);
  near(spanLength(door.span),door.opening,.2);
  if(door.kind==='double'){
    const [a,b]=leaves;
    near(Math.hypot(b.x-a.x,b.z-a.z)-a.len-b.len,3,.2);
  }else if(door.kind==='sliding'){
    const [a,b]=leaves;
    near(pose(a,1).x+a.len-pose(b,1).x,34);
    near(pose(a,1).x-door.span[0],9);
    near(door.span[2]-pose(b,1).x-b.len,9);
  }else near(door.swingRadii[0]-leaves[0].len,2);
  for(const l of leaves){
    const {x,z,c,s}=pose(l,0);
    openLeaves.push({x,z,dx:c*l.len,dz:s*l.len,length2:l.len*l.len,radius:166});
  }
}

const step=20,w=Math.ceil(22072/step)+1,h=Math.ceil(13882/step)+1;
const gridPoint=([x,z])=>Math.round((x-24)*1000/(48.775*step))+w*Math.round((z-23.5)*1000/(48.775*step));
function connected(edges,entry){
  const grid=new Uint8Array(w*h);
  for(const {x,z,dx,dz,length2,radius:r} of edges){
    const x0=Math.max(0,Math.floor((x+Math.min(0,dx)-r)/step));
    const z0=Math.max(0,Math.floor((z+Math.min(0,dz)-r)/step));
    const x1=Math.min(w-1,Math.ceil((x+Math.max(0,dx)+r)/step));
    const z1=Math.min(h-1,Math.ceil((z+Math.max(0,dz)+r)/step));
    for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
      const u=i*step-x,v=j*step-z;
      const t=Math.max(0,Math.min(1,(u*dx+v*dz)/length2));
      if((u-t*dx)**2+(v-t*dz)**2<=r*r)grid[j*w+i]=1;
    }
  }
  const queue=[gridPoint(entry)];
  assert.equal(grid[queue[0]],0,'Entry blocked');
  grid[queue[0]]=2;
  for(let i=0;i<queue.length;i++){
    const p=queue[i];
    for(const k of [p-w,p+w,p-1,p+1])if(grid[k]===0){
      grid[k]=2;queue.push(k);
    }
  }
  return grid;
}

// Test more than the camera's relatively forgiving radii. A circular
// probe must reach the vicinity of each sample, not the centre of a bed.
// Fixed thresholds below track layout regressions, not building standards.
const targets=[
  ['art',2500,1950,1530],['writing',7040,1950,1530],['vanity',19780,2240,1530],
  ['guest',2800,6140,1000],['family',6650,8100,1000],['dining',10920,7330,1000],
  ['lounge',15100,9180,1000],['kitchen',10460,11700,1000],['tea',15100,12460,1550],
  ['suite',19800,10770,1530],['laundry',8280,10260,1000],['guest bath',1340,6420,540],
  ['writing bath',9910,2150,540],['hall bath',11400,2180,540],
  ['vanity bath',20950,5340,540],['suite bath',20300,6920,540]
];
function reaches(grid,[,x,z,r]){
  for(let v=Math.ceil((z-r)/step);v*step<=z+r;v++)
    for(let u=Math.ceil((x-r)/step);u*step<=x+r;u++)
      if((u*step-x)**2+(v*step-z)**2<=r*r&&grid[v*w+u]===2)return true;
  return false;
}
function probe(edition,edges,diameter){
  const leaves=openLeaves.map(e=>({...e,radius:diameter/2+21}));
  const fixed=edges.map(e=>({...e,radius:diameter/2}));
  const grid=connected([...fixed,...leaves],[686,260]); // inside the entry hall
  const missed=targets.filter(t=>!reaches(grid,t)).map(t=>t[0]);
  console.log(edition,diameter+' mm probe, restricted approaches:',missed.join(', ')||'none');
  return missed;
}

for(const [i,id] of ids.entries()){
  const base=home(id),edition='ABCDE'[i];
  const plan=read(new URL('model/plan.json',base));
  for(const key of ['footprint','walls','windows','doors'])assert.deepEqual(plan[key],cad[key]);
  const {barriers}=await import(new URL('src/navigation.js',i<2?base:home(ids[2])));
  let layout,views;
  if(i<2){
    const {roomViews,nightCameras}=await import(new URL('src/walk-views.js',base));
    views=[...roomViews,...nightCameras.values()];
  }else{
    layout=read(new URL('model/layout.json',base));
    views=Object.entries(layout.cameras).map(([name,[eye]])=>[name,eye]);
  }
  addDetailViews(views,edition);
  const edges=barriers(layout);
  const grid=connected([...edges,...openLeaves],layout?.cameras.entry[0]??[781,181]);
  // A photo preset may be reachable even if a glass screen seals the tray.
  const showers=[[86,378],[521,60],[583,60],[1064,282],[1064,347]];
  for(const [index,eye] of showers.entries())
    assert.equal(grid[gridPoint(eye)],2,edition+' shower '+(index+1)+' blocked');
  const blocked=views.filter(([,eye])=>grid[gridPoint(eye)]!==2);
  console.log(edition,views.length-blocked.length,'/',views.length,'camera positions reachable, 5 shower trays',blocked.map(([id,eye])=>[id,eye]));
  if(blocked.length)process.exitCode=1;
  assert.deepEqual(probe(edition,edges,450),[]);
  const restricted=probe(edition,edges,500);
  assert(restricted.every(r=>r==='vanity bath'||(edition==='E'&&r==='laundry')));
  probe(edition,edges,600);
}
