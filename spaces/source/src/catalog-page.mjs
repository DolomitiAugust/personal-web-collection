const styles = `:root {
  --paper: #f8f7f1;
  --ink: #20374a;
  --text: #293b46;
  --muted: #52616a;
  --rule: #b9c3bf;
  --accent: #a24831;
  --serif: "Songti SC","STSong","Noto Serif CJK SC","Source Han Serif SC","SimSun",serif;
  --sans: "Inter","PingFang SC","Microsoft YaHei",system-ui,sans-serif;
  --mono: "IBM Plex Mono","SFMono-Regular",Consolas,monospace;
  color-scheme: light;
  color: var(--text);
  background: var(--paper);
  font: 16px/1.6 var(--sans);
}
* { box-sizing: border-box; }
body,h1,h2,p { margin: 0; }
a { color: inherit; text-decoration: none; }
a:focus-visible { outline: 3px solid var(--accent); outline-offset: 4px; }
.wrap { width: min(1360px,calc(100% - clamp(38px,8vw,144px))); margin-inline: auto; }
.skip { position: fixed; top: .7rem; left: .7rem; transform: translateY(-160%); padding: 8px 16px; z-index: 10; background: white; }
.skip:focus { transform: none; }
.mast { color: #faf9f2; background: var(--ink); border-bottom: 3px solid #152b3a; }
.mast .wrap { min-height: 57px; display: flex; align-items: center; justify-content: space-between; gap: 14px; }
.brand,.source { display: inline-flex; align-items: center; }
.brand { gap: 11px; font-size: 18px; font-weight: 650; letter-spacing: .08em; }
.mark { display: inline-block; width: 20px; height: 24px; border: 1.5px solid currentColor; border-radius: 1px 3px 3px 1px; position: relative; }
.mark::before { content: ""; border-left: 1px solid currentColor; position: absolute; inset: 0 auto 0 3px; }
.mark::after { content: ""; width: 6px; height: 4px; position: absolute; top: 5px; right: 3px; border-block: 1px solid currentColor; }
.source { gap: 7px; font-size: 13px; padding: 8px 0 8px 8px; }
.source:hover { text-decoration: underline; text-underline-offset: 4px; }
.mast .brand { letter-spacing: .025em; }
.mast .source { margin-left:auto; }
.mast select { color:inherit; background:var(--ink); font:inherit; font-size:13px; border:1px solid #82939e; padding:6px; cursor:pointer; }
.mast select:focus-visible { outline:2px solid #f6c3a7; }
@media(max-width:410px){
  .mast .wrap { gap:8px; }
  .mast .brand { font-size:14px; gap:5px; }
  .mast .mark { display:none; }
  .mast .source { font-size:12px; padding-left:0; }
}
.mast a:focus-visible { outline-color: #f6c3a7; }
main { padding-bottom: clamp(35px,6vw,80px); }
.intro { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; padding: clamp(36px,5vw,76px) 0 clamp(22px,3vw,42px); }
h1,h2 { color: var(--ink); font-family: var(--serif); }
h1 { font-size: clamp(40px,5vw,74px); letter-spacing: .015em; line-height: 1.14; }
.intro p { color: var(--muted); font-size: 14px; margin-top: 14px; }
.count { color: var(--muted); display: flex; align-items: baseline; gap: 8px; font-size: 13px; white-space: nowrap; font-weight: 500; border-bottom: 1px solid var(--rule); padding: 0 0 4px; }
html[lang=en] .count { flex-direction: row-reverse; }
.count strong { color: var(--accent); font: 500 20px/1.2 var(--mono); }
.archive { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: clamp(22px,3.1vw,48px); list-style: none; margin: 0; padding: 0; }
.archive > li { min-width: 0; }
.entry { display: grid; border-top: 2px solid var(--ink); }
.preview { position: relative; overflow: hidden; background: #ecede6; border-bottom: 1px solid var(--rule); }
.preview img { display: block; width: 100%; height: auto; aspect-ratio: 1152 / 632; object-fit: contain; }
.entry-body { display: flex; flex-direction: column; align-items: flex-start; gap: 10px; padding: 18px 1px 0; min-width: 0; overflow-wrap: anywhere; }
.meta { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px 12px; color: var(--muted); font-size: 12px; }
.kind { color: var(--accent); font-weight: 650; }
.meta time { font: 12px/1.4 var(--mono); letter-spacing: .035em; }
.entry h2 { font-size: clamp(24px,2.7vw,39px); line-height: 1.24; }
.summary { max-width: 40em; font-size: 15px; line-height: 1.8; }
.open { display: inline-flex; align-items: center; gap: 10px; margin-top: 10px; padding-bottom: 2px; border-bottom: 1px solid var(--ink); font-size: 13px; font-weight: 620; color: var(--ink); }
.entry:hover h2,.entry:hover .open { color: var(--accent); }
.entry:hover .open { border-color: var(--accent); }
.lead { grid-column: 1 / -1; }
.lead .entry { grid-template-columns: minmax(0,1.75fr) minmax(0,1fr); border-bottom: 1px solid var(--rule); }
.lead .preview { border-bottom: 0; border-right: 1px solid var(--rule); }
.lead .preview img { height: 100%; min-height: 265px; }
.lead .entry-body { justify-content: center; padding: clamp(22px,3.5vw,55px); gap: 14px; }
.lead h2 { font-size: clamp(36px,3.6vw,58px); }
.save-offline { display:inline-flex;align-items:center;gap:7px;min-height:38px;padding:5px 12px;margin-top:11px;color:var(--ink);font-size:13px;font-weight:600;line-height:1.3;border:1px solid var(--rule);border-radius:4px; }
.save-offline:hover,.save-offline:focus-visible { border-color:var(--ink);background:#ecece4; }
.save-offline small { color:var(--muted,var(--text));font:11px var(--mono);padding-left:5px; }
@media(pointer:coarse) { .save-offline {min-height:44px} }
.lead .open { margin-top: clamp(4px,1.4vw,20px); }
.empty { border-top: 2px solid var(--ink); padding: 28px 0; color: var(--muted); }
@media(max-width:760px) {
  .wrap { width: calc(100% - 36px); }
  .mast .wrap { min-height: 52px; }
  .intro { align-items: flex-start; flex-direction: column; gap: 16px; padding: 32px 0 20px; }
  .intro p { margin-top: 8px; }
  .count { font-size: 12px; padding: 0; border: 0; }
  .count strong { font-size: 15px; }
  .archive { grid-template-columns: minmax(0,1fr); gap: 25px; }
  .lead .entry { display: grid; grid-template-columns: minmax(0,1fr); padding-bottom: 20px; }
  .lead .entry-body,.entry-body { padding: 16px 1px 0; gap: 8px; }
  .lead h2,.entry h2 { font-size: 30px; }
  .lead .preview { border-right: 0; border-bottom: 1px solid var(--rule); }
  .lead .preview img { height: auto; min-height: 0; }
  .open,.lead .open { margin-top: 5px; }
}`;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[ch]);
}

const projectStyles = `
[hidden] { display: none !important; }
.project { grid-column: 1 / -1; min-width: 0; border-top: 2px solid var(--ink); }
.project-head,.style-title,.version-footer,.compare { display:flex; align-items:center; gap:12px; }
.project-head { justify-content:space-between; flex-wrap:wrap; padding-top:20px; }
.project-actions{display:flex;align-items:center;flex-wrap:wrap;gap:6px 18px}
.project-actions .bundle{margin-top:0;background:var(--ink);color:var(--paper);border-color:var(--ink)}
.project-actions .bundle small{color:inherit;opacity:.85}
.project-actions .bundle:hover{background:#32546a}
.download-help{margin:10px 0;color:var(--muted);font-size:13px}
@media(max-width:560px){.project-actions{width:100%;justify-content:space-between;gap:4px}.project-actions .bundle{padding:5px 8px}.bundle small{font-size:10px}}
.project-head h2 { font-size:clamp(25px,2.45vw,36px); line-height:1.15; }
.compare { font-size:14px; font-weight:620; color:var(--accent); padding:8px 0; gap:8px; }
@media(max-width:414px){.project-actions .compare svg{display:none}.project-actions .bundle small{font-size:10px;padding-left:0}.project-actions .bundle{gap:4px}.project-actions .compare{font-size:12px}}
.compare:hover,.version-footer a:hover { text-decoration:underline; text-underline-offset:4px; }
.filters { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)) auto; gap:12px 24px; margin:16px 0 22px; }
.filters label,.lighting { min-width:0; display:grid; grid-template-columns:minmax(0,1fr); gap:4px; color:var(--muted); font-size:12px; }
.filters select,.lighting button,.reset { color:var(--ink); cursor:pointer; font:500 14px/1.35 var(--sans); }
.filters select { min-width:0; max-width:100%; width:100%; height:40px; padding:0 4px 0 0; border:none; border-bottom:1px solid var(--rule); background:transparent; text-overflow:ellipsis; }
.filters select:focus-visible,.filters button:focus-visible,.reset:focus-visible { outline:2px solid var(--accent); outline-offset:2px; }
.lighting div { display:flex; }
.lighting button { flex:1; border:1px solid var(--rule); padding:0 16px; height:40px; background:transparent; }
.lighting button + button { border-left:0; }
.lighting button[aria-pressed=true] { background:var(--ink); color:var(--paper); border-color:var(--ink); }
.lighting button:disabled { color:#747d81; cursor:default; text-decoration:line-through; }
.styles { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,350px),1fr)); gap:32px clamp(20px,2.3vw,36px); }
.style { min-width:0; }
.style-title { margin:0 0 12px; color:var(--ink); font:600 clamp(20px,2vw,29px)/1.25 var(--serif); overflow-wrap:anywhere; }
.edition { font:500 1.26em/1 var(--serif); color:var(--accent); padding-right:12px; border-right:1px solid var(--rule); }
@media(min-width:761px) and (max-width:1239px){
 .styles[data-editions="4"]{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(min-width:1240px){
 .styles[data-editions="4"]{grid-template-columns:repeat(4,minmax(0,1fr));gap:24px}
 .styles[data-editions="4"] .style-title{font-size:clamp(20px,1.64vw,24px)}
 .styles[data-editions="4"] .version-footer{min-height:54px}
}
@media(min-width:681px) {
 .styles[data-editions="5"]{grid-template-columns:repeat(2,minmax(0,1fr))}
 .styles[data-editions="5"] .version-footer{min-height:58px}
}
@media(min-width:1050px) {
 .styles[data-editions="5"]{grid-template-columns:repeat(3,minmax(0,1fr));gap:28px 22px}
}
@media(min-width:1320px) {
 .styles[data-editions="5"]{grid-template-columns:repeat(5,minmax(0,1fr));gap:24px 18px}
 .styles[data-editions="5"] .style-title{font-size:clamp(18px,1.35vw,20px)}
 .styles[data-editions="5"] .version-footer{min-height:68px}
}
.version + .version { margin-top:22px; }
.version .preview { display:block; border-bottom:0; }
.version .preview img { width:100%; height:auto; aspect-ratio:3/2; object-fit:contain; }
.version .preview:hover img { filter:brightness(1.045); }
.version-footer { justify-content:space-between; gap:8px; margin-top:10px; }
.version-footer .meta { gap:4px 10px; line-height:1.6; overflow-wrap:anywhere; }
.version-footer .open { flex:none; margin-top:0; gap:6px; border:0; min-height:36px; }
.version-footer .open:hover { color:var(--accent); }
.version-number { font:500 12px var(--mono); color:var(--accent); }
.materials { font-size:13px; }
.reset { border:none; background:none; margin-left:10px; text-decoration:underline; text-underline-offset:4px; padding:8px; }
.sr-only { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
@media (max-width:860px) {
  .filters { grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px 18px; }
  .filters select { font-size:16px; }
  .lighting button { padding:0 4px; font-size:13px; }
}
@media (max-width:680px) {
  .project-head { padding-top:14px; gap:8px; }
  .project-head h2 { font-size:24px; }
  .compare { font-size:13px; }
  .filters { margin:10px 0 20px; gap:10px 14px; }
  .styles { grid-template-columns:minmax(0,1fr); gap:24px; }
  .style-title { margin-bottom:9px; }
  .version-footer { margin-top:6px; }
  .version-footer .open { min-height:44px; }
}
`;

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

function visitorLink(scene) {
  if (!scene.visitor) return '';
  const {name,size,tag} = scene.visitor;
  const title = '保存 HTML 后双击即可离线浏览';
  return `<a class="save-offline" href="./scenes/${escapeHtml(scene.id)}/offline.html?v=${escapeHtml(tag)}" download="${escapeHtml(name)}" title="${title}" data-en-title="Save and open the HTML file offline">
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>
    <span data-en="Save offline">下载离线版</span><span class="sr-only" data-en="${escapeHtml(scene.en?.title ?? scene.title)}">${escapeHtml(scene.title)}</span>
    <small>HTML · ${escapeHtml(size)} MB</small></a>`;
}

function versionCard(scene, roomId, priority) {
  const e = escapeHtml;
  const root = `./scenes/${scene.id}/`;
  const viewer=scene.offlineViewer ?? root;
  const rooms = scene.rooms ?? [];
  const room = rooms.find(r => r.id === roomId) ?? rooms[0];
  const file = room?.day ?? scene.cover;
  const fragment = room ? '#' + file.replace(/\.[^.]+$/, '') : '';
  const materials = scene.materials ?? [];
  const title = [scene.edition,scene.theme.zh,scene.version].filter(Boolean).join(' · ');
  const titleEn = [scene.edition,scene.theme.en,scene.version].filter(Boolean).join(' · ');
  const version = scene.version ? `<span class="version-number">v${e(scene.version)}</span>` : '';
  return `<div class="version" data-root="${e(root)}" data-viewer="${e(viewer)}" data-rooms="${e(JSON.stringify(rooms))}"
        data-materials="${e(JSON.stringify(materials.map(m => m.id)))}" data-scene="${e(scene.id)}">
      <a class="preview" data-lang-link href="${e(viewer + fragment)}">
        <img src="${e(root + file)}" alt="${e(title)} · ${e(room?.zh ?? scene.title)}"
          width="1152" height="648" decoding="async" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'}>
      </a>
      <div class="version-footer">
        <div class="meta">${version}<time datetime="${e(scene.date)}">${e(scene.date.replaceAll('-','.'))}</time>
          <span class="materials">${materials.map(localized).join(' · ')}</span>
        </div>
        <a class="open" data-lang-link href="${e(viewer + (room ? fragment + '-3d' : scene.startView ?? ''))}">
          <span data-en="Open 3D">进入 3D</span>
          <span class="sr-only" data-en="${e(titleEn)}">${e(title)}</span><span aria-hidden="true">→</span>
        </a>
      </div>
      ${visitorLink(scene)}
    </div>`;
}

function projectRow(project, index) {
  const themes = [...project.themes.values()].sort(([a],[b]) =>
    String(a.edition ?? '').localeCompare(String(b.edition ?? ''), 'en', {numeric:true}));
  for (const revisions of themes) {
    revisions.sort((a,b)=>String(b.version).localeCompare(String(a.version),'en',{numeric:true}));
  }
  const versions = themes.flat();
  const pack = versions.find(v=>v.visitorPack)?.visitorPack;
  const download = !pack?'':`<a class="save-offline bundle" href="./scenes/fourth-floor/offline.zip?v=${escapeHtml(pack.tag)}" download="Fourth-floor-${themes.map(([s])=>escapeHtml(s.edition)).join('')}.zip">
    <svg width="16" height="16" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.7"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg><span data-en="Save all designs">整套下载</span><small>ZIP · ${escapeHtml(pack.size)} MB</small></a>`;
  const guide = !pack?'':'<p class="download-help" data-en="Open a saved HTML file directly, or extract the ZIP and open index.html to compare all designs offline.">单套下载后双击 HTML 即可漫游。整套解压后打开 index.html，可离线对照全部方案。</p>';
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
  const compare = !link ? '' : `<a class="compare" data-lang-link href="${escapeHtml(link.offlineComparison ?? ('./scenes/' + link.id + '/' + link.comparison))}">
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M7 3H2v12h5m4-12h5v12h-5M9 0v18"/></svg>
    <span data-en="Compare ${escapeHtml(link.comparisonLabel ?? 'styles')}">对比 ${escapeHtml(link.comparisonLabel ?? '风格')}</span></a>`;
  const cards = themes.map((revisions, i) => {
    const {theme, edition} = revisions[0];
    const badge = edition ? `<span class="edition">${escapeHtml(edition)}</span>` : '';
    return `<article class="style" data-theme="${escapeHtml(theme.id)}" data-edition="${escapeHtml(edition ?? '')}">
      <h3 class="style-title">${badge}${localized(theme)}</h3>
      ${revisions.map((v,j) => versionCard(v,rooms[0]?.id, index === 0 && i < 2 && !j)).join('\n')}
    </article>`;
  });
  return `<li class="project" data-project="${escapeHtml(project.label.id)}">
    <section aria-labelledby="project-${index}">
      <header class="project-head"><h2 id="project-${index}">${localized(project.label)}</h2><div class="project-actions">${compare}${download}</div></header>
      ${guide}
      <div class="filters" hidden>
        ${selectFilter('theme',{zh:'风格',en:'Style'},themes.map(([s])=>s.theme),{zh:'全部风格',en:'All styles'})}
        ${rooms.length ? selectFilter('room',{zh:'房间',en:'Room'},rooms) : ''}
        ${selectFilter('material',{zh:'材料',en:'Material'},materials,{zh:'全部材料',en:'All materials'})}
        ${!rooms.length ? '' : `<div class="lighting" role="group" aria-label="时段" data-en-aria="Lighting">
          <span data-en="Lighting">时段</span>
          <div><button type="button" data-time="day" aria-pressed="true" data-en="Daylight">日光</button>
            <button type="button" data-time="evening" aria-pressed="false" data-en="Evening">晚灯</button></div>
        </div>`}
      </div>
      <div class="styles" data-editions="${themes.length}">${cards.join('\n')}</div>
      <p class="empty" hidden><span data-en="No versions match these filters.">没有符合条件的版本。</span>
        <button type="button" class="reset" data-en="Clear filters">清除筛选</button></p>
      <output class="sr-only" aria-live="polite"></output>
    </section>
  </li>`;
}

// Inline only the small filter controller. The catalog never loads the 3D engine.
function enableProjects() {
  const lang = window.ArchiveLang;
  function localUrl(href) {
    return lang ? lang.url(href) : new URL(href, document.baseURI).href;
  }
  for (const project of document.querySelectorAll('[data-project]')) {
    const select = key => project.querySelector('[data-filter="' + key + '"]');
    const style = select('theme'), room = select('room'), material = select('material');
    const times = [...project.querySelectorAll('[data-time]')];
    const compare = project.querySelector('.compare');
    const groups = [...project.querySelectorAll('[data-theme]')];
    const cards = [...project.querySelectorAll('[data-scene]')].map(node => ({
      node, theme:node.closest('[data-theme]').dataset.theme,edition:node.closest('[data-theme]').dataset.edition,
      materials:JSON.parse(node.dataset.materials),
      rooms:JSON.parse(node.dataset.rooms),
      link:node.querySelector('.preview'), image:node.querySelector('img'),
      launch:node.querySelector('.open')
    }));
    const params = new URLSearchParams(location.search);
    if(room && [...room.options].some(o => o.value === params.get('room'))) room.value = params.get('room');
    let light = params.get('time') === 'evening' ? 'evening' : 'day';

    function refresh() {
      const en = lang?.current === 'en';
      const matches = cards.filter(card => {
        card.view = card.rooms.find(r => r.id === room?.value);
        return (!style.value || style.value === card.theme) &&
          (!material.value || card.materials.includes(material.value)) &&
          (!room || card.view);
      });
      // Not every camera has an evening plate. Never label a day view as evening.
      const hasNight = matches.some(card => card.view?.evening);
      if (!hasNight) light = 'day';
      for (const button of times) {
        button.disabled = button.dataset.time === 'evening' && !hasNight;
        button.setAttribute('aria-pressed', String(button.dataset.time === light));
      }
      const visible = matches.filter(card => !room || card.view[light]);
      for (const card of cards) {
        const {node,view,image,link,launch} = card;
        node.hidden = !visible.includes(card);
        if (node.hidden) continue;
        const name = launch.querySelector('.sr-only').textContent;
        image.alt = name;
        if (!view) continue;
        const file = view[light];
        const src = node.dataset.root + file;
        const target = node.dataset.viewer + '#' + file.replace(/\.[^.]+$/, '');
        const lighting = light === 'day' ? (en ? 'Daylight' : '日光') : (en ? 'Evening' : '晚灯');
        image.alt = [name, en ? view.en : view.zh, lighting].join(' · ');
        if (image.getAttribute('src') !== src) image.src = src;
        link.href = localUrl(target);
        launch.href = localUrl(target + '-3d');
      }
      for (const group of groups) group.hidden = !group.querySelector('.version:not([hidden])');
      if (room && compare) {
        const editions=[...new Set(cards.filter(c=>c.view?.[light]).map(c=>c.edition))];
        compare.hidden = editions.length < 2;
        compare.querySelector('span').textContent = (en?'Compare ':'对比 ')+editions.join(' / ');
        const url = new URL(compare.href);
        url.searchParams.set('room',room.value);
        url.searchParams.set('time',light);
        compare.href = localUrl(url.href);
      }
      const n = visible.length;
      project.querySelector('.empty').hidden = n > 0;
      project.querySelector('output').textContent = en
        ? n + (n === 1 ? ' version' : ' versions') : '显示 ' + n + ' 个版本';
    }

    const controls = project.querySelector('.filters');
    controls.addEventListener('change',refresh);
    for (const button of times) button.addEventListener('click',() => {
      light = button.dataset.time;
      refresh();
    });
    project.querySelector('.reset').addEventListener('click',() => {
      style.value = material.value = '';
      if (room) room.selectedIndex = 0;
      light = 'day';
      refresh();
      style.focus();
    });
    window.addEventListener('archive-language',refresh);
    window.addEventListener('pageshow',refresh);
    controls.hidden = false;
    refresh();
  }
}

const translations = {
  'dorm-606': {
    title: 'Dorm Room 606',
    category: 'Residential',
    alt: 'A cutaway of Dorm Room 606. An aisle between the beds connects the desks to the balcony.',
    summary: 'Walk from the hallway past the desks and beds to the sink on the balcony. This model was reconstructed from 23 photographs taken on site.'
  }
};

function entry(scene, index) {
  const en = scene.en ?? translations[scene.id] ?? scene;
  const href = `./scenes/${scene.id}/`;
  const image = href + scene.cover;
  const alt = scene.alt ?? `${scene.title}的模型总览`;
  // The link gets its accessible name from the project title. The preview
  // remains a separately described image when navigating by graphics.
  return `<li${index === 0 ? ' class="lead"' : ''}>
      <a class="entry" data-lang-link href="${escapeHtml(href + (scene.startView || ''))}" aria-labelledby="scene-${index}">
        <div class="preview"><img src="${escapeHtml(image)}" alt="${escapeHtml(alt)}" data-en-alt="${escapeHtml(en.alt ?? alt)}" width="1152" height="632" decoding="async"${index === 0 ? ' fetchpriority="high"' : ' loading="lazy"'}></div>
        <div class="entry-body">
          <div class="meta"><span class="kind" data-en="${escapeHtml(en.category ?? scene.category)}">${escapeHtml(scene.category)}</span><time datetime="${escapeHtml(scene.date)}">${escapeHtml(scene.date.replaceAll('-', '.'))}</time></div>
          <h2 id="scene-${index}" data-en="${escapeHtml(en.title ?? scene.title)}">${escapeHtml(scene.title)}</h2>
          <p class="summary" data-en="${escapeHtml(en.summary ?? scene.summary)}">${escapeHtml(scene.summary)}</p>
          <span class="open" aria-hidden="true"><span data-en="Open 3D model">打开模型</span> <span>→</span></span>
        </div>
      </a>
      ${visitorLink(scene)}
    </li>`;
}

export function renderCatalog(scenes) {
  const rows = groupScenes(scenes);
  const projects = rows.some(row => row.themes);
  const list = rows.length
    ? `<ul class="archive">${rows.map((row,i) => row.scene ? entry(row.scene, i) : projectRow(row, i)).join('\n')}</ul>`
    : '<p class="empty" data-en="No spaces have been published yet.">尚无已发布的空间。</p>';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <!-- legacy-routes -->
  <script src="../assets/language.js"></script>
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#20374b">
  <meta name="description" data-en-content="Explore 3D models of real spaces and the field notes behind them." content="空间建模笔记的项目目录。按空间查看三维模型与建模记录。">
  <link rel="icon" href="data:,">
  <title data-en="Spaces Archive · Field Notes">空间档案馆 · 工程笔记</title>
  <style>${styles}${projects ? projectStyles : ''}</style>
</head>
<body>
  <a class="skip" href="#catalog" data-en="Skip to spaces">跳到空间目录</a>
  <header class="mast"><div class="wrap">
    <a class="brand" href="./" data-lang-link><span class="mark" aria-hidden="true"></span><span data-en="Field Notes">工程笔记</span></a>
    <a class="source" href="https://github.com/DolomitiAugust/personal-web-collection/tree/main/spaces/source"><span data-en="Source">项目源码</span> <span aria-hidden="true">↗</span></a>
    <select data-language aria-label="Language"><option value="en" lang="en">English</option><option value="zh" lang="zh-CN">中文</option></select>
  </div></header>
  <main class="wrap" id="catalog">
    <header class="intro">
      <div><h1 data-en="Spaces Archive">空间档案馆</h1><p data-en="Choose a project and compare the same room across styles.">按项目查看装修方案，选择同一房间对比不同风格。</p></div>
      <div class="count" aria-label="收录空间数" data-en-aria="Number of spaces"><span data-en="${rows.length === 1 ? 'space' : 'spaces'}">收录空间</span><strong>${rows.length}</strong></div>
    </header>
    ${list}
  </main>
  ${projects ? `<script>(${enableProjects})();</script>` : ''}
</body>
</html>
`;
}
