import {join} from 'node:path';
import {readFileSync} from 'node:fs';
import {enableCatalog} from './catalog-view.mjs';

const styles = readFileSync(new URL('catalog.css',import.meta.url),'utf8');
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[ch]);
}

// Scenes arrive newest-first. Keep the first occurrence of a project in that
// position, then order parallel styles by edition and revisions newest-first.
function groupScenes(scenes) {
  const rows = [], projects = new Map();
  for (const scene of scenes) {
    if (!scene.project?.id || !scene.theme?.id) {
      rows.push({scene});
      continue;
    }
    const id = scene.project.id;
    if (!projects.has(id)) {
      const project = {label:scene.project, themes:new Map(), comparisons:[]};
      projects.set(id, project);
      rows.push(project);
    }
    const project = projects.get(id);
    if (!project.themes.has(scene.theme.id)) project.themes.set(scene.theme.id, []);
    project.themes.get(scene.theme.id).push(scene);
    if (scene.comparison) project.comparisons.push(scene);
  }
  return rows;
}

function localized({zh, en}) {
  return `<span data-en="${escapeHtml(en ?? zh)}">${escapeHtml(zh)}</span>`;
}

function selectFilter(key, label, options, all) {
  const values = all ? [{...all,id:''},...options] : options;
  return `<label>${localized(label)}
    <select data-filter="${key}">${values.map(item =>
      `<option value="${escapeHtml(item.id)}" data-en="${escapeHtml(item.en ?? item.zh)}">${escapeHtml(item.zh)}</option>`
    ).join('')}</select>
  </label>`;
}

function visitorLink(scene,label) {
  if (!scene.visitor) return '';
  const {name,size,tag} = scene.visitor;
  const title = '保存 HTML 后双击即可离线浏览';
  return `<a class="save-offline" href="./scenes/${escapeHtml(scene.id)}/offline.html?v=${escapeHtml(tag)}" download="${escapeHtml(name)}" title="${title}" data-en-title="Save and open the HTML file offline">
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>
    <span>${label}</span>
    <small>HTML · ${escapeHtml(size)} MB</small></a>`;
}

const translations = {
  'dorm-606': {
    title: 'Dorm Room 606',
    category: 'Residential',
    alt: 'A cutaway of Dorm Room 606. An aisle between the beds connects the desks to the balcony.',
    summary: 'Walk from the hallway past the desks and beds to the sink on the balcony. This model was reconstructed from 23 photographs taken on site.'
  }
};


const icon = (d, size=20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const arrow = icon('M3 12h17m-7-7 7 7-7 7');
const back = icon('M21 12H4m7-7-7 7 7 7');
const download = icon('M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',18);
const mark = icon('M3 7 12 2l9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M7.5 9.5l9-5M16.5 9.5v10',30);

// Five style buttons must not trigger five full photo transfers. Keep a small
// constant reference angle per design, independent of the room being viewed.
export async function preparePosters(scenes,outDir) {
  const projects=groupScenes(scenes).filter(row=>row.themes);
  if(!projects.length)return;
  const sharp=(await import('sharp')).default;
  async function preview(scene,file,width,quality){
    const input=join(outDir,'scenes',scene.id,file);
    const buffer=await sharp(input).resize({width,withoutEnlargement:true}).webp({quality,effort:5}).toBuffer();
    return 'data:image/webp;base64,'+buffer.toString('base64');
  }
  for(const project of projects){
    const featured=coverScene(project.themes);
    featured.poster=await preview(featured,featured.cover,828,76);
    for(const scene of [...project.themes.values()].flat()){
      const living=scene.rooms?.find(r=>r.id==='living')?.day;
      scene.thumb=await preview(scene,living??scene.cover,170,62);
    }
  }
}
function coverScene(themes) {
  return [...themes.values()].flat().sort((a,b)=>b.date.localeCompare(a.date)||b.edition.localeCompare(a.edition))[0];
}

function poster(scene, label, index, href, subtitle) {
  const en = scene.en ?? translations[scene.id] ?? scene;
  const image = scene.poster ?? './scenes/' + scene.id + '/' + scene.cover;
  return `<li><a class="entry" data-lang-link href="${escapeHtml(href)}" aria-labelledby="scene-${index}">
    <div class="cover"><img src="${escapeHtml(image)}" alt="${escapeHtml(scene.alt ?? label.zh)}" data-en-alt="${escapeHtml(en.alt ?? label.en ?? label.zh)}" decoding="async" ${index<2?'fetchpriority="high"':'loading="lazy"'}></div>
    <div class="entry-label"><div><h2 id="scene-${index}">${localized(label)}</h2>
      ${localized(subtitle)}</div>${arrow}</div>
  </a></li>`;
}

function entry({scene,themes,label},i) {
  if(scene){
    const en = scene.en ?? translations[scene.id] ?? scene;
    return poster(scene,{zh:scene.title,en:en.title},i,'./scenes/'+scene.id+'/'+(scene.startView||''),{zh:'进入 3D 漫游',en:'Open 3D tour'});
  }
  const latest = coverScene(themes);
  return poster(latest,label,i,'#'+label.id,{zh:'查看 '+themes.size+' 套设计',en:'Explore '+themes.size+(themes.size===1?' design':' designs')});
}

// Use the viewer's version key so the browser can reuse the photo on entry.
export function photoRevision(scene){
  if(scene.id==='walnut-house')return '?v=walnut-'+scene.version;
  if(scene.id.startsWith('fourth-floor-'))return '?v='+scene.id.slice('fourth-floor-'.length)+'-'+scene.version;
  return '';
}

function versionCard(scene,roomId) {
  const e=escapeHtml, root='./scenes/'+scene.id+'/',viewer=scene.offlineViewer ?? root;
  const rooms=scene.rooms ?? [], room=rooms.find(r=>r.id===roomId) ?? rooms[0];
  const file=room?.day ?? scene.cover;
  const fragment=room ? '#'+file.replace(/\.[^.]+$/, '') : '';
  return `<article class="version" data-root="${e(root)}" data-cover="${e(scene.cover)}" data-revision="${e(scene.offlineViewer?'':photoRevision(scene))}" data-viewer="${e(viewer)}" data-rooms="${e(JSON.stringify(rooms))}"
      data-materials="${e(JSON.stringify((scene.materials??[]).map(m=>m.id)))}" data-scene="${e(scene.id)}">
    <a class="preview" data-lang-link href="${e(viewer+fragment)}">
      <img alt="${e(scene.title)}" decoding="async" fetchpriority="high">
    </a>
    <div class="caption">
      <div><h3>${localized(scene.theme)}</h3><span class="view-name"></span></div>
      <nav>
        <a class="album" data-lang-link href="${e(viewer+fragment)}" data-en="Photos">看图</a>
        <a class="open" data-lang-link href="${e(viewer+(room?fragment+'-3d':scene.startView??''))}"><span data-en="Open 3D">进入 3D</span>${arrow}</a>
      </nav>
    </div>
  </article>`;
}

function projectRow(project, index, single) {
  const themes = [...project.themes.values()].sort(([a],[b]) =>
    String(a.edition ?? '').localeCompare(String(b.edition ?? ''), 'en', {numeric:true}));
  for (const revisions of themes) {
    revisions.sort((a,b)=>String(b.version).localeCompare(String(a.version),'en',{numeric:true}));
  }
  const versions = themes.flat();
  const pack = versions.find(v=>v.visitorPack)?.visitorPack;
  const bundle = !pack?'':`<a class="save-offline bundle" href="./scenes/fourth-floor/offline.zip?v=${escapeHtml(pack.tag)}" download="Fourth-floor-${themes.map(([s])=>escapeHtml(s.edition)).join('')}.zip">
    <svg width="16" height="16" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.7"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg><span data-en="Residence · All ${themes.length} designs">四楼住宅 · ${themes.length} 套合集</span><small>ZIP · ${escapeHtml(pack.size)} MB</small></a>`;
  const labels = key => [...new Map(versions.flatMap(v => (v[key] ?? []).map(item => [item.id,item]))).values()];
  // A room filter describes the shared space. Keep the edition's specific
  // furniture and intended use in its card and viewer.
  const sharedRooms = {
    living:['左厅','Left lounge'],east:['右厅','Right lounge'],entry:['玄关','Entry'],
    studio:['右厅一角','East lounge corner'],detailtea:['茶与咖啡','Tea and coffee'],alcove:['右厅陈设','Display'],kitchen:['厨房','Kitchen'],easel:['创作台','Studio table'],bathroom:['卫浴','Bathroom'],bay:['主卧','Main bedroom'],nw:['2 · 创作卧室','2 · Studio bedroom'],ne:['4 · 梳妆卧室','4 · Dressing room'],bedroom:['3 · 读写卧室','3 · Study bedroom'],sink:['窗下水槽','Window sink'],laundry:['洗衣区','Laundry'],tea:['窗边小坐','Window seating'],reading:['折窗角落','Bay window'],
    detail:['左厅细部','Lounge detail'],lamp:['左厅窗边','Lounge window'],credenza:['餐边收纳','Dining storage'],
    sw:['1 · 客房','1 · Guest room'],dining:['餐厅','Dining room']
  };
  const rooms = labels('rooms').map(item=>{
    const label=sharedRooms[item.id];
    return label ? {...item,zh:label[0],en:label[1]} : item;
  }), materials = labels('materials');
  // The newest comparison also includes views shared only by older editions.
  const link = [...project.comparisons].sort((a,b)=>a.edition.localeCompare(b.edition)).at(-1);
  const compare = !link ? '' : `<a class="compare" data-lang-link href="${escapeHtml(link.offlineComparison ?? ('./scenes/'+link.id+'/'+link.comparison))}">
    ${icon('M3 4h7v16H3zM14 4h7v16h-7z',17)}<span data-en="Compare styles">对比方案</span></a>`;
  const picks = themes.map(revisions=>revisions.map(v=>{
    const thumb = v.rooms?.find(r=>r.id===rooms[0]?.id)?.day ?? v.cover;
    return `<li class="style" data-theme="${escapeHtml(v.theme.id)}" data-edition="${escapeHtml(v.edition)}">
      <button class="pick" data-pick="${escapeHtml(v.id)}" aria-pressed="false">
        <img src="${escapeHtml(v.thumb??'./scenes/'+v.id+'/'+thumb)}" alt="" loading="lazy" decoding="async" fetchpriority="low">
        <span class="style-title">${localized(v.theme)}${revisions.length>1?' · v'+escapeHtml(v.version):''}</span>
        <span class="edition">${escapeHtml(v.edition)}</span>
      </button></li>`;
  }).join('')).join('');
  const page=`<section class="project" id="${escapeHtml(project.label.id)}" data-project="${escapeHtml(project.label.id)}" aria-labelledby="project-${index}">
    <div class="project-head">
      ${single?'':`<a class="back" href="./" data-lang-link aria-label="所有空间" data-en-aria="All spaces">${back}</a>`}
      <h2 id="project-${index}" tabindex="-1">${localized(project.label)}</h2>
      <div class="tools">
        <button class="filter-toggle" aria-controls="filters-${index}" aria-expanded="false">
          ${icon('M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 0-4 0 2 2 0 1 0 4 0m6 10a2 2 0 1 0-4 0 2 2 0 1 0 4 0',17)}
          <span data-en="Filters">筛选</span>
        </button>${compare}
      </div>
    </div>
    <div class="filters" id="filters-${index}" hidden>
      ${rooms.length ? selectFilter('room',{zh:'房间',en:'Room'},rooms) : ''}
      ${selectFilter('material',{zh:'材质',en:'Material'},materials,{zh:'全部材质',en:'All materials'})}
      ${!rooms.length?'':`<div class="lighting" role="group" aria-label="时段" data-en-aria="Lighting">
        <button type="button" data-time="day" aria-pressed="true" data-en="Day">日光</button>
        <button type="button" data-time="evening" aria-pressed="false" data-en="Evening">晚灯</button></div>`}
      <button class="reset" data-en="Reset">重置</button>
    </div>
    <div class="workspace">
      <div class="focus">${versions.map(v=>versionCard(v,rooms[0]?.id)).join('\n')}</div>
      <div class="chooser">
        <div class="chooser-title"><span data-en="Choose a style">选择风格</span><output aria-live="polite"></output></div>
        <ul class="styles">${picks}</ul>
      </div>
    </div>
    <p class="empty" hidden><span data-en="No designs match.">暂无符合条件的方案。</span>
      <button class="reset" data-en="Clear filters">清除筛选</button></p>
  </section>`;
  return {page,bundle};
}

function downloads(scenes,bundles) {
  const choices = scenes.filter(s=>s.visitor).sort((a,b)=>(a.edition??'zz').localeCompare(b.edition??'zz'));
  if(!choices.length)return '';
  return `<dialog id="downloads" aria-labelledby="save-title">
    <header><h2 id="save-title" data-en="Offline downloads">离线下载</h2>
      <form method="dialog"><button aria-label="关闭" data-en-aria="Close">${icon('M5 5l14 14M19 5 5 19')}</button></form>
    </header>
    <p data-en="Open an HTML file directly. For a ZIP, extract it and open index.html.">单个 HTML 文件可直接打开。整套下载后先解压，再打开 index.html。</p>
    ${bundles.join('')}
    ${choices.map(scene=>{
      const label=scene.theme??{zh:scene.title,en:scene.en?.title??translations[scene.id]?.title??scene.title};
      const name=(scene.edition?escapeHtml(scene.edition)+' · ':'')+localized(label);
      return visitorLink(scene,name);
    }).join('')}
  </dialog>`;
}

export function renderCatalog(scenes) {
  const rows=groupScenes(scenes), single=rows.length===1&&!!rows[0].themes;
  const projects=rows.filter(row=>row.themes).map((project,i)=>projectRow(project,i,single));
  const saves=downloads(scenes,projects.map(p=>p.bundle));
  const list=single?'':rows.length
    ? `<ul class="archive">${rows.map(entry).join('\n')}</ul>`
    : '<p class="empty" data-en="No spaces have been published yet.">尚无已发布的空间。</p>';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <!-- legacy-routes -->
  <script src="../assets/language.js"></script>
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#faf9f6">
  <meta name="description" data-en-content="Explore interior designs, compare rooms and walk through spaces in 3D." content="查看不同空间的装修方案、房间对照与三维漫游。">
  <link rel="icon" href="data:,">
  <title data-en="Spaces Archive">空间档案馆</title>
  <style>${styles}</style>
</head>
<body>
  <a class="skip" href="#catalog" data-en="Skip to spaces">跳到空间目录</a>
  <header class="mast wrap">
    <h1><a class="brand" href="./" data-lang-link>${mark}<span data-en="Spaces Archive">空间档案馆</span></a></h1>
    ${saves?`<button class="download-menu" aria-haspopup="dialog" aria-controls="downloads" aria-label="离线下载" data-en-aria="Offline downloads">${download}<span data-en="Downloads">离线下载</span></button>`:''}
    <select data-language aria-label="Language"><option value="en" lang="en">English</option><option value="zh" lang="zh-CN">中文</option></select>
  </header>
  <main class="wrap" id="catalog">
    ${list}
    ${projects.map(p=>p.page).join('\n')}
  </main>
  ${saves}
  <footer class="wrap"><a class="source" href="https://github.com/DolomitiAugust/personal-web-collection/tree/main/spaces/source"><span data-en="Source on GitHub">项目源码</span> <span aria-hidden="true">↗</span></a></footer>
  <script>(${enableCatalog})();</script>
</body>
</html>
`;
}
