import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { copyFile, mkdir, readFile, readdir, realpath, rm, rmdir, stat, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { gzipSync, gunzipSync } from 'node:zlib';
import { initialFinishes } from './scripts/initial-finishes.mjs';
import { firstPlate } from './scripts/first-plate.mjs';
import { renderCatalog, preparePosters } from './src/catalog-page.mjs';
import { buildVisitorPack } from './scripts/offline-project.mjs';
import { visitorPage, addVisitorButton } from './scripts/offline-visitor.mjs';
import { renderModelPage } from './src/model-page.mjs';

const root = fileURLToPath(new URL('./', import.meta.url));
const dormId = 'dorm-606';
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const legacyRoomAssets = new Set(['../../preview.webp', '../../dorm-room.glb']);
const directoryIndex = '.generated-files.json';
const oldViews = ['overview', 'aisle', 'plan', 'left', 'right', 'bed-end', 'glass', 'balcony',
  'balcony-return', 'vanity', 'bath', 'entrance', 'drawing', 'details'];

function localAsset(name) {
  if (typeof name !== 'string' || /[\\:#?%\x00-\x1f]/.test(name) ||
      name.split('/').some(part => !part || part === '.' || part === '..')) {
    throw Error('素材路径应为场景内的相对路径：' + name);
  }
  return name;
}

function legacyRoutes() {
  return '<script>(()=>{const views=' + JSON.stringify(oldViews) +
    ';function openRoom(){if(!views.includes(location.hash.slice(1))&&!new URLSearchParams(location.search).has("export"))return;' +
    'const room=new URL("./scenes/dorm-606/",location.href);room.search=location.search;room.hash=location.hash;location.replace(room.href)}' +
    'openRoom();addEventListener("hashchange",openRoom)})();</script>';
}

async function optionalFile(file, defaultValue) {
  try { return await readFile(file, 'utf8'); }
  catch (error) { if (error.code === 'ENOENT') return defaultValue; throw error; }
}

async function readScenes(scenesDir) {
  const scenes = [];
  for (const dirent of await readdir(scenesDir, { withFileTypes: true })) {
    if (!dirent.isDirectory()) continue;
    const id = dirent.name;
    const dir = path.join(scenesDir, id);
    const text = await optionalFile(path.join(dir, 'scene.json'), null);
    if (text === null) continue;
    const scene = { ...JSON.parse(text), id };
    scene.type ??= 'glb';
    if (!slug.test(id) || !['glb', 'notebook'].includes(scene.type)) throw Error('场景标识或类型无效：' + id);
    for (const key of ['title', 'summary', 'category', 'date', 'model', 'cover']) {
      if (typeof scene[key] !== 'string' || !scene[key].trim()) throw Error(id + ' 缺少 ' + key);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(scene.date) || !Number.isFinite(Date.parse(scene.date)) ||
        new Date(scene.date).toISOString().slice(0,10) !== scene.date) throw Error(id + ' 的日期无效');
    if (!/\.glb$/i.test(scene.model) || !/\.(?:png|webp|jpe?g|avif)$/i.test(scene.cover)) {
      throw Error(id + ' 需要 GLB 模型和封面图');
    }
    if (scene.assets !== undefined && !Array.isArray(scene.assets)) throw Error(id + ' 的 assets 应为列表');
    const inputs = [];
    const dirPath = await realpath(dir);
    for (const name of new Set([scene.model, scene.cover, ...(scene.assets || [])])) {
      if (id === dormId && scene.type === 'notebook' && legacyRoomAssets.has(name)) continue;
      localAsset(name);
      if (['index.html', 'style.css', 'viewer.js'].includes(name)) throw Error(id + ' 素材与页面重名：' + name);
      const source = await realpath(path.join(dir, name));
      const relative = path.relative(dirPath, source);
      if (relative.startsWith('..' + path.sep) || path.isAbsolute(relative) || !(await stat(source)).isFile()) {
        throw Error(id + ' 素材不在本场景中：' + name);
      }
      inputs.push([name, source]);
    }
    scenes.push({ scene, dir, inputs });
  }
  return scenes.sort((a,b)=>b.scene.date.localeCompare(a.scene.date) || a.scene.id.localeCompare(b.scene.id));
}

async function bundle(entry, outfile) {
  await build({ entryPoints:[entry], outfile, bundle:true, minify:true, legalComments:'eof',
    target:'es2020', format:'esm' });
}

// A content-addressed part can be requested immediately and cached without
// depending on a CDN's treatment of HTTP ranges. Total bytes stay identical.
async function packWalk(dest) {
  const glb = await readFile(path.join(dest, 'walk.glb'));
  const packed = gzipSync(glb, { level: 9 });
  if (!gunzipSync(packed).equals(glb)) throw Error('Invalid walk archive');
  const hash = bytes => createHash('sha256').update(bytes).digest('hex');
  const count = Math.min(6, Math.ceil(packed.length / 950000));
  const parts = [];
  for (let i = 0; i < count; i++) {
    const bytes = packed.subarray(Math.floor(i * packed.length / count), Math.floor((i + 1) * packed.length / count));
    const digest = hash(bytes);
    const url = 'walk-' + digest.slice(0, 20) + '.bin';
    await writeFile(path.join(dest, url), bytes);
    parts.push({url, hash: digest, size: bytes.length});
  }
  const assets = {};
  for (const file of ['shade.bin', 'motion.bin', 'floor-shade.webp']) {
    assets[file] = hash(await readFile(path.join(dest, file))).slice(0, 16);
  }
  const finishes = initialFinishes(glb, await readFile(path.join(dest, 'shade.bin')));
  return {parts, assets, finishes, size: packed.length, bytes: glb.length, sha: hash(glb)};
}

// A single module graph gives Three.js and the shared controls one cache URL
// across homes. Keep the per-home model descriptor on the page. Offline builds
// still use their own self-contained bundle with __WALK_PACK__ set to null.
async function buildViewers(entries, outDir, generated) {
  const entryPoints = entries.filter(({scene}) => scene.type === 'notebook' && scene.splitViewer)
    .map(({scene,dir}) => ({in:path.resolve(dir, 'src/viewer.js'), out:scene.id + '/viewer'}));
  if (!entryPoints.length) return;
  const {metafile:{outputs}} = await build({
    // Base hashes on the source paths, never on the temporary staging path.
    absWorkingDir:root, entryPoints, outdir:path.join(outDir,'scenes'), format:'esm',
    define:{__WALK_PACK__:'document.body.dataset.walkPack'},
    splitting:true, metafile:true, bundle:true, target:'es2020', minify:true,
    legalComments:'eof', chunkNames:'shared/[name]-[hash]'
  });
  const graph = new Map();
  const url = file => path.relative(outDir, path.resolve(root, file)).split(path.sep).join('/');
  for (const [file, {imports}] of Object.entries(outputs)) {
    generated.add(url(file));
    graph.set(url(file), imports.filter(dep => !dep.external).map(dep => ({kind:dep.kind, path:url(dep.path)})));
  }
  return graph;
}

// The dynamic import can be in a shared dependency of viewer.js. Follow the
// full graph, but start the heavy engine and its imports only on 3D links.
function earlyModules(graph, dir, tag) {
  const album = new Set(), walk = new Set();
  function visit(file, group) {
    if (group.has(file)) return;
    group.add(file);
    for (const dep of graph.get(file)) {
      if (dep.kind === 'import-statement') visit(dep.path, group);
      if (dep.kind === 'dynamic-import' && path.posix.basename(dep.path).startsWith('engine-'))
        visit(dep.path, walk);
    }
  }
  const entry = dir + 'viewer.js';
  visit(entry, album);
  const url = file => file === entry ? './viewer.js?v=' + tag : path.posix.relative(dir, file);
  const hints = Array.from(album, file => '<link rel="modulepreload" href="' + url(file) + '">');
  const extra = [...walk].filter(file => !album.has(file)).map(url);
  if (extra.length) hints.push(`<script>if(location.hash.endsWith('-3d')){
    for(const href of ${JSON.stringify(extra)}){
      const link=document.createElement('link');
      link.rel='modulepreload';link.href=href;document.head.appendChild(link);
    }
  }</script>`);
  return hints.join('\n  ');
}

// Remove only previously generated files that are no longer in the catalog.
async function removeRetiredFiles(outDir, previous, generated) {
  for (const item of previous) {
    if (generated.has(item)) continue;
    const parts = localAsset(item).split('/');
    if (parts[0] !== 'scenes' || parts.length < 3 || !slug.test(parts[1])) continue;
    const file = path.join(outDir, item);
    await rm(file, { force: true });
    for (let dir = path.dirname(file); dir !== path.join(outDir, 'scenes'); dir = path.dirname(dir)) {
      try { await rmdir(dir); }
      catch (error) {
        if (error.code === 'ENOENT') continue;
        if (['ENOTEMPTY','EEXIST'].includes(error.code)) break;
        throw error;
      }
    }
  }
}

export async function buildArchive({ scenesDir = path.join(root, 'scenes'), outDir = path.join(root, 'docs') } = {}) {
  outDir = path.resolve(outDir);
  const entries = await readScenes(scenesDir);
  const list = entries.map(entry=>entry.scene);
  const generated = new Set();
  await mkdir(outDir, {recursive:true});
  // A standalone preview has no sibling archive directory. Use the same
  // language helper in its web root so the generated site can be served alone.
  const languageScript = path.resolve(root, '../../assets/language.js');
  const language = await readFile(languageScript,'utf8');
  const standalone = path.resolve(outDir, '../assets/language.js') !== languageScript;
  if (standalone) await copyFile(languageScript, path.join(outDir,'language.js'));
  function localizePaths(html) {
    if (!standalone) return html;
    return html.replace('src="../../../assets/language.js"', 'src="../../language.js"')
      .replace('src="../assets/language.js"', 'src="./language.js"');
  }
  const manifest = path.join(outDir, 'scenes', directoryIndex);
  const previous = JSON.parse(await optionalFile(manifest, '[]'));
  const modules = await buildViewers(entries, outDir, generated);
  for (const {scene, dir, inputs} of entries) {
    const relative = 'scenes/' + scene.id + '/';
    const dest = path.join(outDir, relative);
    await mkdir(dest, {recursive:true});
    for (const [name, source] of inputs) {
      const target = path.join(dest, name);
      await mkdir(path.dirname(target), {recursive:true});
      await copyFile(source, target);
      generated.add(relative + name);
    }
    if (scene.type === 'notebook') {
      let html=await readFile(path.join(dir,'src/index.html'),'utf8');
      if(scene.splitViewer){
        const pack = scene.project?.id==='fourth-floor' && scene.assets?.includes('walk.glb')
          ? await packWalk(dest) : null;
        if(pack){
          for(const part of pack.parts)generated.add(relative+part.url);
          const data = JSON.stringify(pack).replaceAll('&','&amp;').replaceAll("'",'&#39;').replaceAll('<','&lt;');
          html = html.replace('<body>', () => "<body data-walk-pack='" + data + "'>");
        }
        const version=createHash('sha256');
        version.update(await readFile(path.join(dest,'viewer.js')));
        version.update(await readFile(path.join(dir,'src/style.css')));
        const tag=version.digest('hex').slice(0,10);
        html=html.replace('src="./viewer.js"','src="./viewer.js?v='+tag+'"').replace('href="./style.css"','href="./style.css?v='+tag+'"');
        html=html.replace('<meta charset="utf-8">', '$&\n  '+earlyModules(modules,relative,tag)+'\n  '+firstPlate(scene,pack));
      }else await bundle(path.join(dir,'src/viewer.js'), path.join(dest,'viewer.js'));
      const visitor = await visitorPage({root,dir,scene,inputs,language});
      if (visitor) {
        scene.visitor = visitor.info;
        html = addVisitorButton(html,scene);
        await writeFile(path.join(dest,'offline.html'),visitor.html);
        generated.add(relative+'offline.html');
      }
      // Keep single-file tours self-contained. Published house tours return
      // to their own edition in the gallery, including the current room.
      if(scene.project?.id==='fourth-floor'){
        html=html.replace('id="archive" data-lang-link href="../../"',
          'id="archive" data-lang-link href="../../?style='+encodeURIComponent(scene.edition)+'#fourth-floor"');
      }
      await writeFile(path.join(dest,'index.html'),localizePaths(html));
      await copyFile(path.join(dir,'src/style.css'), path.join(dest,'style.css'));
      generated.add(relative + 'viewer.js');
      generated.add(relative + 'style.css');
    } else {
      await writeFile(path.join(dest,'index.html'), localizePaths(renderModelPage(scene)));
    }
    generated.add(relative + 'index.html');
  }
  // Ordinary catalog and notebook pages do not load the shared GLB viewer.
  if(list.some(scene=>scene.type==='glb')){
    await bundle(path.join(root,'src/model-viewer.js'), path.join(outDir,'model-viewer.js'));
    await copyFile(path.join(root,'src/model.css'), path.join(outDir,'model.css'));
  }
  await copyFile(path.join(root,'src/viewer-language.js'), path.join(outDir,'viewer-language.js'));
  await buildVisitorPack(list,outDir,language,generated);
  // Only the public catalog needs small network previews. Local folders and
  // the ZIP continue to point at the original images they already include.
  await preparePosters(list,outDir);
  const home = renderCatalog(list).replace('<!-- legacy-routes -->',
    list.some(scene=>scene.id === dormId) ? legacyRoutes() : '');
  await writeFile(path.join(outDir, 'index.html'), localizePaths(home));
  await copyFile(path.join(root,'node_modules/three/LICENSE'), path.join(outDir,'three-LICENSE.txt'));
  await writeFile(path.join(outDir,'.nojekyll'), '');
  await removeRetiredFiles(outDir, previous, generated);
  await mkdir(path.dirname(manifest), {recursive:true});
  await writeFile(manifest, JSON.stringify([...generated].sort(), null, 2) + '\n');
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  await buildArchive(process.argv.includes('--local') ? {outDir:path.resolve(root,'..')} : {});
}
