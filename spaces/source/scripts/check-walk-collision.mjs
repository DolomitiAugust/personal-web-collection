// Run from spaces/source: node scripts/check-walk-collision.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {panels,pose} from '../src/door-geometry.mjs';
import {navigation,floorBarriers} from '../src/walk-collision.js';

function near(p,x,z,tolerance=1e-7) {
  assert(Math.hypot(p.x-x,p.z-z)<tolerance,JSON.stringify(p)+' expected '+[x,z]);
}

// Synthetic oblique corner. A 60-degree wedge has an exact closest point.
// Both walls must constrain the step, even if registered in reverse order.
for (const sign of [1,-1]) {
  const rig = navigation(()=>[]);
  const normals = [[1,0],[-.5,Math.sqrt(.75)]];
  if (sign<0) normals.reverse();
  for (const [nx,nz] of normals) {
    rig.doorEdge()(-176*nx-1000*nz,-176*nz+1000*nx,-176*nx+1000*nz,-176*nz-1000*nx);
  }
  const p = {x:0,z:0};
  const move = rig.createNavigation();
  move(p,-.018,-.032);
  near(p,-.01,-.01*Math.sqrt(3));
  move(p,0,.1);
  near(p,-.01,.1-.01*Math.sqrt(3));
}

// Follow the rounded end of a leaf. Compare the same oblique input split
// across different frame counts. At no point may the eye enter the leaf.
{
  const rig = navigation(()=>[]);
  const move = rig.createNavigation();
  const update = rig.doorEdge();
  update(-1000,0,0,0);
  function slide(n) {
    const p = {x:.166,z:0};
    for (let i=0; i<n; i++) {
      move(p,-.6/n,.025/n);
      assert(Math.hypot(Math.max(0,p.x),p.z)>=.166-1e-8);
    }
    assert(p.z>.15);
    return p;
  }
  const a = slide(20), b = slide(180);
  near(a,b.x,b.z,.001);
  console.log('Leaf end drift (20 vs 180 updates):', (Math.hypot(a.x-b.x,a.z-b.z)*1000).toFixed(3),'mm');
  rig.resetDoorEdges();
  update(-1000,0,0,0); // A retired leaf callback cannot block a reloaded model.
  move(a,-.6,0);
  near(a,b.x-.6,b.z,.001);
}

// A close-up may start over a stool. Let the visitor step off it but
// prevent walking back through the furniture. Keep the camera height.
{
  const shell = {footprint:[],walls:{interior:[],exterior:[],columns:[],core:[],tv:[],polygons:[],windowPolygons:[]}};
  const move = navigation(()=>floorBarriers(shell,[[24,23.5,48.775,48.775]])).createNavigation();
  const p = {x:0,y:1.08,z:0};
  move(p,.7,0);
  near(p,.7,0);
  move(p,-1.5,.2);
  near(p,.585,.2);
  assert.equal(p.y,1.08);
}

const ids=['walnut-house','fourth-floor-milano','fourth-floor-wabi','fourth-floor-song','fourth-floor-paris'];
const home=id=>new URL('../scenes/'+id+'/',import.meta.url);
const read=(id,name)=>JSON.parse(readFileSync(new URL('model/'+name+'.json',home(id))));
for (const [i,id] of ids.entries()) {
  const {createNavigation,doorEdge,resetDoorEdges} = await import(new URL('src/navigation.js',home(ids[Math.min(i,2)])));
  const plan = read(id,'plan');
  resetDoorEdges();
  const move = createNavigation(i<2?undefined:read(id,'layout'));
  const doors = plan.doors.map(door=>panels(door).map(leaf=>{
    const update = doorEdge();
    return closed=>{
      const {x,z,c,s} = pose(leaf,closed);
      update(x,z,x+c*leaf.len,z+s*leaf.len);
    };
  }));
  for (const leaves of doors) for (const apply of leaves) apply(0);
  assert.equal(doors.length,13);
  for (const [j,door] of plan.doors.entries()) {
    // Cross the opening from both sides. The slider parks on the right.
    const [x,z,u,v] = door.span, t = door.kind==='sliding' ? .25 : .5;
    const cx = (x+(u-x)*t)/1000, cz = (z+(v-z)*t)/1000;
    for (const reach of [.24,-.24]) {
      const dx = door.axis==='x'?0:reach, dz = door.axis==='x'?reach:0;
      const p = {x:cx-dx,z:cz-dz};
      for (const apply of doors[j]) apply(1);
      move(p,2*dx,2*dz);
      assert(Math.hypot(p.x-cx-dx,p.z-cz-dz)>.25,id+' leaked through door '+door.id);
      for (const apply of doors[j]) apply(0);
      move(p,cx+dx-p.x,cz+dz-p.z);
      near(p,cx+dx,cz+dz);
    }
  }
  resetDoorEdges();
  console.log(id,'13 doors blocked when closed, passable when open in both directions');
}
