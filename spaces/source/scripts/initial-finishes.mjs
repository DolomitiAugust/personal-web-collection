import {gunzipSync} from 'node:zlib';

// Only shader features are needed during download. Use the GLB's actual
// combinations, rather than precompiling every possible material permutation.
export function initialFinishes(glb, shade) {
  const model = JSON.parse(glb.toString('utf8', 20, 20 + glb.readUInt32LE(12)));
  const colors = new Set();
  const bytes = gunzipSync(shade);
  if (bytes.readUInt32LE(0) === glb.length) {
    for (let i = 4; i < bytes.length; i += 8 + bytes.readUInt32LE(i+4)) {
      colors.add(bytes.readUInt32LE(i));
    }
  }
  const finishes = new Set();
  for (const [i,mesh] of model.meshes.entries()) {
    for (const primitive of mesh.primitives) {
      const mat = model.materials[primitive.material];
      if (!mat || mat.alphaMode === 'MASK') continue;
      const pbr = mat.pbrMetallicRoughness;
      const floor = /^(tiles|wetTiles|rug|darkRug|aubusson)$/.test(mat.name);
      const blend = mat.alphaMode === 'BLEND';
      const rgba = model.accessors[primitive.attributes.COLOR_0]?.type === 'VEC4';
      const flags = [
        blend && 'blend',
        rgba && 'rgba',
        mat.doubleSided && 'double',
        pbr?.baseColorTexture && 'map',
        pbr?.metallicRoughnessTexture && 'metal',
        mat.normalTexture && 'normal',
        mat.extensions?.KHR_materials_clearcoat?.clearcoatFactor && 'coat',
        mat.extensions?.KHR_materials_sheen && 'sheen',
        floor && 'floor',
        (primitive.attributes.COLOR_0 !== undefined || (!blend && !floor && colors.has(i))) && 'color'
      ];
      finishes.add(flags.filter(Boolean).join(' '));
    }
  }
  return [...finishes];
}
