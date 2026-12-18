// node scripts/check-shell.mjs [A B C D E]
// Horizontal coordinates come from each CAD-derived plan in millimetres.
// Vertical dimensions are modelling conventions, not measured elevations.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Matrix4, Quaternion, Vector3} from 'three';

const scenes = {A:'walnut-house', B:'fourth-floor-milano', C:'fourth-floor-wabi', D:'fourth-floor-song', E:'fourth-floor-paris'};
const wallGroups = ['exterior','interior','core','tv','columns'];
const rectangle = ([x,z,u,v]) => [[x,z],[u,z],[u,v],[x,v]];
const tolerance = 0.1; // mm, including float32 conversion noise

function readShell(file, expected) {
  const data = readFileSync(file), end = 20 + data.readUInt32LE(12);
  const gltf = JSON.parse(data.subarray(20,end));
  const actual = new Map([...expected.keys()].map(key => [key,[]]));
  function visit(i, root, parent) {
    const n = gltf.nodes[i], local = new Matrix4();
    if (n.matrix) local.fromArray(n.matrix);
    else local.compose(new Vector3(...(n.translation ?? [])), new Quaternion(...(n.rotation ?? [])), new Vector3(...(n.scale ?? [1,1,1])));
    const world = local.premultiply(parent);
    const bucket = actual.get(root + '/' + n.name);
    if (bucket && n.mesh != null) {
      const vertices = [];
      for (const p of gltf.meshes[n.mesh].primitives) {
        const a = gltf.accessors[p.attributes.POSITION], view = gltf.bufferViews[a.bufferView];
        assert(a.type === 'VEC3' && a.componentType === 5126 && !a.sparse, 'Expected float32 source GLB positions');
        let offset = end + 8 + (view.byteOffset ?? 0) + (a.byteOffset ?? 0);
        for (let j = 0; j < a.count; j++, offset += view.byteStride ?? 12) {
          vertices.push(new Vector3(data.readFloatLE(offset),data.readFloatLE(offset+4),data.readFloatLE(offset+8)).applyMatrix4(world));
        }
      }
      bucket.push(vertices);
    }
    for (const child of n.children ?? []) visit(child,root,world);
  }
  const millimetres = new Matrix4().makeScale(1000,1000,1000);
  for (const i of gltf.scenes[gltf.scene ?? 0].nodes) visit(i,gltf.nodes[i].name,millimetres);
  return actual;
}

// Compare both ends of each extrusion in 3D, including corners along oblique walls.
const distance = (a,b) => Math.max(...a.map(v => Math.min(...b.map(w => v.distanceTo(w)))));
const args = process.argv.slice(2).map(id => id.toUpperCase());
for (const id of new Set(args.length ? args : Object.keys(scenes))) {
  assert(scenes[id], 'Unknown scene ' + id);
  const base = new URL('../scenes/' + scenes[id] + '/', import.meta.url);
  const {footprint, walls, doors} = JSON.parse(readFileSync(new URL('model/plan.json',base)));
  const expected = new Map();
  function add(key, points, low, high, label = points[0].join(',')) {
    if (!expected.has(key)) expected.set(key,[]);
    const corners = points.flatMap(([x,z]) => [new Vector3(x,low,z),new Vector3(x,high,z)]);
    expected.get(key).push({corners,label});
  }
  add('Floor/Slab',footprint,-158,-12);
  add(id === 'E' ? 'Floor/Herringbone parquet' : 'Floor/Porcelain',footprint,-12,0);
  const shell = wallGroups.flatMap(group => walls[group].map(rect => ({group,points:rectangle(rect)}))).concat(walls.polygons);
  for (const {group,points} of shell) {
    add('WallsLow/' + group,points,0,930);
    add('WallsUpper/' + group,points,930,2800);
  }
  for (const {id,span:[x,z,u,v],axis,kind,opening} of doors) {
    const depth = kind === 'double' ? 240 : 120;
    const [w,d] = axis === 'x' ? [opening,depth] : [depth,opening];
    add('WallsUpper/Lintel',rectangle([(x+u-w)/2,(z+v-d)/2,(x+u+w)/2,(z+v+d)/2]),2120,2800,id);
  }
  for (const {id,points} of walls.windowPolygons) {
    const sill = id.startsWith('bay') ? 530 : /bath|suite/.test(id) ? 1350 : 900;
    add('WallsLow/Parapet',points,0,Math.min(sill,930),id);
    if (sill > 930) add('WallsUpper/Privacy parapet',points,930,sill,id);
    add(sill > 930 ? 'WindowsUpper/Sill' : 'WindowsLow/Sill',points,sill,sill+21,id);
    add('WallsUpper/Window head',points,2390,2800,id);
  }
  const actual = readShell(new URL('model.glb',base),expected);
  let maxError = 0;
  for (const [key,items] of expected) {
    const meshes = actual.get(key);
    assert.equal(meshes.length,items.length,id + ' ' + key + ' count');
    for (const {corners,label} of items) {
      const errors = meshes.map(v => Math.max(distance(corners,v),distance(v,corners)));
      const best = Math.min(...errors);
      assert(best < tolerance, id + ' ' + key + ' at ' + label + ' deviates by ' + best + ' mm');
      meshes.splice(errors.indexOf(best),1);
      maxError = Math.max(maxError,best);
    }
  }
  console.log(id, shell.length, 'walls/columns,', doors.length, 'lintels,', walls.windowPolygons.length, 'windows, max error', maxError.toFixed(4), 'mm');
}
