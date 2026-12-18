// node scripts/check-materials.mjs [A B C D E]
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import sharp from 'sharp';

// Signature materials must use different, non-flat colour, normal and response maps.
const scenes = {
  A: ['walnut-house', 'woodTop', 'sofa', {woodTop:/black_walnut/, saddle:/Pull-up saddle/, 'Cane binding':/Reed fibres/}],
  B: ['fourth-floor-milano', 'woodTop', 'sofa', {woodTop:/Rovere/, marble:/Travertino/, sofa:/Cashmere/}],
  C: ['fourth-floor-wabi', 'celadon', 'sofa', {woodTop:/Sugi heartwood/, wall:/Straw lime/, celadon:/Wood fired ash/}],
  D: ['fourth-floor-song', 'celadon', 'silk', {woodTop:/Waxed chestnut/, silk:/Woven silk/, celadon:/Longquan/}],
  E: ['fourth-floor-paris', 'marble', 'velvet', {marble:/Breche violette/, velvet:/Lyon silk velvet/, gilt:/Ormolu/}],
};
const unit = x => Number.isFinite(x) && x >= 0 && x <= 1;
const coat = 'KHR_materials_clearcoat', nap = 'KHR_materials_sheen';
const options = process.argv.slice(2).map(s => s.toUpperCase());
for (const id of new Set(options.length ? options : Object.keys(scenes))) {
  assert(Object.hasOwn(scenes, id), 'Unknown edition: ' + id);
  const [dir, polished, fabric, signatures] = scenes[id];
  for (const file of ['model.glb', 'walk.glb']) {
    const path = dir + '/' + file;
    const data = readFileSync(new URL('../scenes/' + path, import.meta.url));
    const start = 28 + data.readUInt32LE(12);
    assert(data.toString('ascii',0,4) === 'glTF' && data.readUInt32LE(8) === data.length, path);
    const g = JSON.parse(data.toString('utf8',20,start-8));
    const active = new Set(), images = new Set(), hashes = new Set();
    const maps = g.materials.map(m => {
      const p = m.pbrMetallicRoughness, c = m.extensions?.[coat], s = m.extensions?.[nap];
      const label = path + ' / ' + m.name;
      assert([p.metallicFactor ?? 1, p.roughnessFactor ?? 1, ...p.baseColorFactor ?? [],
        c?.clearcoatFactor ?? 0, c?.clearcoatRoughnessFactor ?? 0, s?.sheenRoughnessFactor ?? 0,
        ...s?.sheenColorFactor ?? []].every(unit), label + ' invalid PBR factor');
      if (m.normalTexture) assert((m.normalTexture.scale ?? 1) > 0 && Number.isFinite(m.normalTexture.scale ?? 1), label);
      const refs = [m,p,c,s].flatMap(obj => Object.entries(obj ?? {}).filter(([key]) => key.endsWith('Texture')).map(([,t]) => t));
      if (/-(solid|glaze)$/.test(m.name)) assert(!s && !refs.length, label + ' has cloth maps');
      for (const t of refs) {
        const tex = g.textures[t.index];
        assert(Number.isInteger(t.index) && Number.isInteger(tex?.source) && g.images[tex.source] && (tex.sampler == null || g.samplers[tex.sampler]), label + ' invalid texture');
      }
      return refs;
    });
    for (const node of g.nodes) if (node.mesh != null) for (const {material,attributes} of g.meshes[node.mesh].primitives) {
      const m = g.materials[material], label = path + ' / ' + node.name + ' / ' + m.name;
      active.add(m);
      if (/pillow|cushion|duvet|upholstery/i.test(node.name)) assert(!/-(solid|glaze)$/.test(m.name), label);
      if (/porcelain|flacon|teapot|table leg|potiche|ceramic|bowl/i.test(node.name)) assert(!m.extensions?.[nap], label);
      for (const t of maps[material]) {
        const uv = g.accessors[attributes['TEXCOORD_' + (t.extensions?.KHR_texture_transform?.texCoord ?? t.texCoord ?? 0)]];
        assert(uv?.type === 'VEC2' && uv.count === g.accessors[attributes.POSITION].count, label + ' missing UVs');
        images.add(g.textures[t.index].source);
      }
    }
    assert.equal(images.size, g.images.length, path + ' unused image');
    const find = name => [...active].find(m => m.name === name);
    assert(g.extensionsUsed.includes(coat) && find(polished)?.extensions?.[coat]?.clearcoatFactor > 0, path + ' missing clearcoat');
    assert(g.extensionsUsed.includes(nap) && find(fabric)?.extensions?.[nap]?.sheenColorFactor.some(x => x > 0), path + ' missing sheen');
    assert(find('linen')?.normalTexture && find('linen-solid'), path + ' missing linen separation');
    for (const [name, expected] of Object.entries(signatures)) {
      const m = find(name), p = m?.pbrMetallicRoughness;
      for (const t of [p?.baseColorTexture, m?.normalTexture, p?.metallicRoughnessTexture]) {
        assert(t, path + ' missing maps for ' + name);
        const image = g.images[g.textures[t.index].source], view = g.bufferViews[image.bufferView];
        if (t === p.baseColorTexture) assert.match(image.name, expected, path + ' incorrect ' + name);
        if (t === m.normalTexture) assert.match(image.name, / normal$|_nor_gl_/, path + ' invalid normal for ' + name);
        if (t === p.metallicRoughnessTexture) assert.match(image.name, / (response|oil|shellac)$/, path + ' invalid PBR map for ' + name);
        const offset = start + (view.byteOffset ?? 0);
        const pixels = await sharp(data.subarray(offset,offset+view.byteLength)).resize(96,96).removeAlpha().toColourspace('srgb').raw().toBuffer();
        const hash = createHash('sha256').update(pixels).digest('hex');
        assert(!hashes.has(hash) && pixels.some((v,i) => v !== pixels[i%3]), path + ' duplicate or flat ' + image.name);
        hashes.add(hash);
      }
    }
    console.log(path, active.size, 'materials,', images.size, 'images OK');
  }
}
