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
    </li>`;
}

export function renderCatalog(scenes) {
  const list = scenes.length
    ? `<ul class="archive">${scenes.map(entry).join('\n')}</ul>`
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
  <title data-en="Spaces Archive · Field Notes">空间建模笔记 · 工程笔记</title>
  <style>${styles}</style>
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
      <div><h1 data-en="Spaces Archive">空间建模笔记</h1><p data-en="Select a space to explore its 3D model and field notes.">选择一个空间，查看三维模型与建模记录。</p></div>
      <div class="count" aria-label="收录空间数" data-en-aria="Number of spaces"><span data-en="${scenes.length === 1 ? 'space' : 'spaces'}">收录空间</span><strong>${scenes.length}</strong></div>
    </header>
    ${list}
  </main>
</body>
</html>
`;
}
