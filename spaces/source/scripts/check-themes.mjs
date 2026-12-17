import assert from 'node:assert/strict';
import { readFileSync, readdirSync, realpathSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scenes = fileURLToPath(new URL('../scenes/', import.meta.url));
const projects = new Map();
const image = /\.(?:webp|png|jpe?g|avif)$/i;
let count = 0;

function label(item, field) {
  assert(item && typeof item === 'object' && !Array.isArray(item), field + ' 应为对象');
  assert.match(item.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, field + '.id 无效');
  for (const lang of ['zh', 'en']) {
    assert(typeof item[lang] === 'string' && item[lang].trim(), field + ' 缺少 ' + lang);
  }
}

function collection(items, field) {
  assert(Array.isArray(items) && items.length, field + ' 应为非空列表');
  const ids = new Set();
  for (const [i, item] of items.entries()) {
    label(item, field + '[' + i + ']');
    assert(!ids.has(item.id), field + ' 包含重复标识 ' + item.id);
    ids.add(item.id);
  }
}

function checkScene(dir, scene) {
  const {project, theme, edition, version, materials, rooms} = scene;
  label(project, 'project');
  label(theme, 'theme');
  assert.match(edition, /^[A-Z]+$/, 'edition 应为大写字母');
  assert.match(version, /^\d+\.\d+(?:\.\d+)?$/, 'version 应为 1.0 或 1.0.0 等格式');
  collection(materials, 'materials');
  collection(rooms, 'rooms');

  // A and B may both be 1.0. Edition labels belong to a project, and
  // revision numbers belong to the individual theme within that project.
  if (!projects.has(project.id)) projects.set(project.id, {editions:new Map(), themes:new Map(), revisions:new Set()});
  const {editions, themes, revisions} = projects.get(project.id);
  const revision = theme.id + '@' + version;
  assert(!editions.has(edition)||editions.get(edition)===theme.id, project.id+' 风格代号冲突 '+edition);
  assert(!themes.has(theme.id)||themes.get(theme.id)===edition, project.id+' 同一风格的代号不一致 '+theme.id);
  assert(!revisions.has(revision), project.id + ' 的主题版本重复 ' + revision);
  editions.set(edition,theme.id);
  themes.set(theme.id,edition);
  revisions.add(revision);

  // The archive builder publishes the cover and listed assets only.
  assert(scene.assets === undefined || Array.isArray(scene.assets), 'assets 应为列表');
  const published = new Set([scene.cover, ...(scene.assets ?? [])]);
  function asset(name, field, extension) {
    assert.match(name, extension, field + ' 的文件类型无效');
    assert(published.has(name), field + ' 未列入 scene.json 的 cover 或 assets ' + name);
    const parts = name.split('/');
    assert(!/[\\:#?%\x00-\x1f]/.test(name) && parts.every(s => s && s !== '.' && s !== '..'),
      field + ' 应使用场景内的相对路径 ' + name);
    let file = dir;
    for (const part of parts) {
      // Match case even on Windows so the published path works on GitHub Pages.
      assert(readdirSync(file).includes(part), field + ' 文件缺失或大小写错误 ' + name);
      file = realpathSync(path.join(file, part));
      const rel = path.relative(dir, file);
      assert(rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel),
        field + ' 超出场景目录 ' + name);
    }
    const info = statSync(file);
    assert(info.isFile() && info.size > 0, field + ' 需要非空文件 ' + name);
  }
  for (const room of rooms) {
    const key = 'rooms.' + room.id;
    asset(room.day, key + '.day', image);
    if ('evening' in room) asset(room.evening, key + '.evening', image);
  }
  if ('comparison' in scene) asset(scene.comparison, 'comparison', /\.html$/i);
}

for (const entry of readdirSync(scenes, {withFileTypes:true})) {
  if (!entry.isDirectory()) continue;
  const dir = realpathSync(path.join(scenes, entry.name));
  if (!readdirSync(dir).includes('scene.json')) continue;
  try {
    const scene = JSON.parse(readFileSync(path.join(dir, 'scene.json'), 'utf8'));
    if (!Object.hasOwn(scene, 'project')) continue;
    checkScene(dir, scene);
    count++;
  } catch (error) {
    console.error(entry.name + '/scene.json — ' + error.message);
    process.exitCode = 1;
  }
}
console.log('通过校验的主题场景 ' + count + ' 个');
