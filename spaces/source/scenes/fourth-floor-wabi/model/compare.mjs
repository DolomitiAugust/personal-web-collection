// From fourth-floor-wabi: node model/compare.mjs --web
// Offline: node model/compare.mjs <path/to/C-Compare.html>
import {readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';

import {photoRevision} from '../../../src/catalog-page.mjs';
import {pathToFileURL} from 'node:url';

export function renderComparison(web, records){
const ids = records?.map(s=>s.id) ?? ['walnut-house', 'fourth-floor-milano', 'fourth-floor-wabi'];
const scenes = ids.map(id => {
  const source = new URL('../../' + id + '/scene.json', import.meta.url);
  const {edition, theme, materials, rooms, offlinePage, version} = records?.find(scene=>scene.id===id) ?? JSON.parse(readFileSync(source, 'utf8'));
  const folder = id === ids.at(-1) ? './' : '../' + id + '/';
  return {
    edition, theme, materials, rooms,
    revision: web ? photoRevision({id,version}) : '',
    images: web ? folder : './scenes/' + id + '/',
    viewer: web ? folder : offlinePage
  };
});

// An older scene's compare flag referred to the A/B pair only. Check each
// time of day separately against the available editions, including pairs.
const order = new Set(scenes.slice().reverse().flatMap(scene => scene.rooms.map(room => room.id)));
const rooms = [];
for (const id of order) {
  const views = scenes.map(scene => scene.rooms.find(room => room.id === id));
  const room = {id};
  for (const time of ['day', 'evening']) {
    const available = views.flatMap((view, index) => view?.[time] ? [index] : []);
    if (available.length > 1) room[time] = available;
  }
  if (room.day || room.evening) rooms.push(room);
}
if (!rooms.length) throw new Error('No rooms shared by two or more editions');
const data = {rooms, scenes, home: web ? '../../' : './index.html'};

function mount({rooms, scenes, home}) {
  const $ = id => document.getElementById(id);
  const url = new URL(location.href);
  const params = url.searchParams;
  const lang = params.get('lang') === 'en' ? 'en' : 'zh';
  const t = (zh, en) => lang === 'en' ? en : zh;
  const night = 'evening';
  let time = params.get('time') === night ? night : 'day';
  let room = rooms.find(item => item.id === params.get('room')) || rooms[0];
  let edition = params.get('edition') || scenes.at(-1).edition;
  let grid = params.get('layout') === 'grid';
  let choices;
  document.documentElement.lang = t('zh-CN', 'en');
  $('home').textContent = t('← 住宅档案', '← House archive');
  $('title').textContent = scenes.length===5
    ? t('四楼住宅 · 五版对照', 'Fourth floor · Five designs')
    : t('四楼住宅 · 方案对照', 'Fourth floor · Compare designs');
  $('language').textContent = t('English', '中文');
  $('language').lang = t('en', 'zh-CN');
  $('day').textContent = t('日景', 'Day');
  $('evening').textContent = t('夜景', 'Evening');
  $('prev').ariaLabel = t('上一个空间', 'Previous space');
  $('next').ariaLabel = t('下一个空间', 'Next space');
  $('pick').ariaLabel = t('选择空间', 'Choose a space');
  $('expand').ariaLabel = t('查看大图', 'Enlarge image');
  $('close').ariaLabel = t('关闭大图', 'Close image');
  $('back').ariaLabel = t('上一个方案', 'Previous design');
  $('forward').ariaLabel = t('下一个方案', 'Next design');
  $('note').textContent = t('按户型位置对照。房间用途、家具和取景角度随方案变化。', 'Views are grouped by location. Room use, furniture and camera angles vary between designs.');
  const enter = t('进入 3D ↗', 'Explore in 3D ↗');
  $('walk').textContent = enter;

  const view = (scene, id) => scene.rooms.find(item => item.id === id);
  // A shared space may serve a different purpose in each interior.
  const names = {
    living: t('左厅', 'West lounge'), east: t('右厅', 'East lounge'),
    studio: t('右厅一角', 'East lounge corner'), alcove:t('右厅陈设','Display'),
    detailtea: t('茶器','Tea utensils'), detail:t('左厅细部','Lounge details'), tea: t('茶席', 'Tea table'),
    lamp: t('左厅 · 灯具', 'West lounge · Lighting'), entry: t('玄关', 'Entry'),
    sw: t('1 · 斜窗客房', '1 · Guest room'), reading: t('折窗一角', 'Bay window'),
    credenza: t('餐边收纳', 'Dining storage')
  };
  if (scenes.some(scene => scene.theme.id === 'french-vintage')) {
    Object.assign(names, {
      tea:t('窗边小坐','Window seating'), detailtea:t('茶与咖啡','Tea and coffee'),
      lamp:t('左厅窗边','Lounge window'), nw:t('2 · 创作卧室','2 · Studio bedroom'),
      easel:t('创作台','Worktable')
    });
  }
  for (const item of rooms) {
    const sample = view(scenes[(item.day || item.evening)[0]], item.id);
    const suffix = item.day && item.day.length < scenes.length ? '  ·  ' + item.day.map(i => scenes[i].edition).join('/') : '';
    $('pick').add(new Option((names[item.id] || sample[lang]) + suffix, item.id));
  }

  const cards = scenes.map(scene => {
    const node = $('card').content.firstElementChild.cloneNode(true);
    const button = node.querySelector('button');
    const link = node.querySelector('a');
    node.querySelector('b').textContent = scene.edition;
    node.querySelector('strong').textContent = scene.theme[lang];
    node.querySelector('small').textContent = scene.materials.map(m => m[lang]).join(' · ');
    button.onclick = () => {
      edition = scene.edition;
      grid = false;
      paint();
    };
    link.textContent = enter;
    $('cards').append(node);
    return {node, button, link, image: node.querySelector('img')};
  });
  function paint() {
    if (!room[time]) time = room.day ? 'day' : night;
    choices = room[time];
    const current = choices.find(i => scenes[i].edition === edition) ?? choices.at(-1);
    const active = scenes[current];
    edition = active.edition;
    $('pick').value = room.id;
    for (const key of ['day', night]) {
      $(key).disabled = !room[key];
      $(key).setAttribute('aria-pressed', key === time);
    }
    $('layout').textContent = grid ? t('看大图', 'Focus') : t('并排对照', 'Compare');
    $('layout').setAttribute('aria-pressed', grid);
    $('gallery').classList.toggle('grid', grid);
    $('cards').style.setProperty('--count', choices.length);
    $('cards').dataset.count = choices.length;
    const query = new URLSearchParams({lang, room: room.id, time});
    $('home').href = home + '?' + query;
    query.set('edition', edition);
    if (grid) query.set('layout', 'grid');
    url.search = query;
    try { history.replaceState(null, '', url); } catch { /* file: in a restricted viewer */ }
    query.set('lang', t('en', 'zh'));
    $('language').href = location.pathname.split('/').pop() + '?' + query;
    for (const [i, card] of cards.entries()) {
      card.node.hidden = !choices.includes(i);
      if (card.node.hidden) continue;
      const scene = scenes[i];
      const frame = view(scene, room.id);
      const file = frame[time];
      const title = scene.edition + '  ·  ' + scene.theme[lang];
      const caption = title + '  /  ' + frame[lang];
      const src = scene.images + file + scene.revision;
      card.button.setAttribute('aria-pressed', i === current);
      card.button.ariaLabel = caption;
      card.link.href = scene.viewer + '?lang=' + lang + '#' + file.replace(/\.webp$/, '') + '-3d';
      card.link.ariaLabel = title + ' · ' + enter;
      card.node.querySelector('em').textContent = frame[lang];
      if (i === current) {
        $('caption').textContent = title;
        $('subtitle').textContent = frame[lang];
        $('walk').href = card.link.href;
        $('photo').alt = caption;
        if ($('photo').getAttribute('src') !== src) $('photo').src = src;
        if ($('zoom').open) showZoom();
        document.title = frame[lang] + ' · ' + $('title').textContent;
      }
      if (card.image.getAttribute('src') !== src) card.image.src = src;
    }
  }
  function advanceRoom(step) {
    room = rooms[(rooms.indexOf(room) + step + rooms.length) % rooms.length];
    paint();
  }
  function advanceEdition(step) {
    const index = choices.findIndex(i => scenes[i].edition === edition);
    edition = scenes[choices[(index + step + choices.length) % choices.length]].edition;
    paint();
  }
  function showZoom() {
    $('large').src = $('photo').src;
    $('large').alt = $('photo').alt;
    $('zoomTitle').textContent = $('photo').alt;
    if (!$('zoom').open) $('zoom').showModal();
  }
  $('expand').onclick = showZoom;
  $('close').onclick = () => $('zoom').close();
  $('pick').onchange = () => { room = rooms[$('pick').selectedIndex]; paint(); };
  $('prev').onclick = () => advanceRoom(-1);
  $('next').onclick = () => advanceRoom(1);
  $('back').onclick = () => advanceEdition(-1);
  $('forward').onclick = () => advanceEdition(1);
  $('day').onclick = () => { time = 'day'; paint(); };
  $('evening').onclick = () => { time = night; paint(); };
  $('layout').onclick = () => { grid = !grid; paint(); };
  document.addEventListener('keydown', event => {
    if (event.target.tagName === 'SELECT' || event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      (grid ? advanceRoom : advanceEdition)(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  for (const target of [$('expand'), $('large')]) {
    let start;
    target.ontouchstart = event => { start = event.touches.length === 1 ? event.touches[0] : null; };
    target.ontouchend = event => {
      if (!start) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - start.clientX;
      if (Math.abs(dx) > Math.max(42, Math.abs(end.clientY - start.clientY) * 1.5)) {
        event.preventDefault();
        advanceEdition(dx < 0 ? 1 : -1);
      }
      start = null;
    };
  }
  paint();
}

const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>四楼住宅 · 方案对照</title>
<style>
*{box-sizing:border-box}
[hidden]{display:none!important}
:root{--ink:#292823;--muted:#726f65;--line:#d9d6cd;--accent:#85462c;--paper:#f8f7f2}
body{background:var(--paper);color:var(--ink);font:15px/1.45 system-ui,"PingFang SC","Microsoft YaHei",sans-serif;margin:auto;width:min(94%,1600px)}
button,select,a{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}
button,select{background:none;border:0;padding:0}
button:disabled{cursor:default;opacity:.34}
a{text-decoration:none}
button:focus-visible,select:focus-visible,a:focus-visible{outline:3px solid #c89371;outline-offset:2px}
a:hover,button:not(:disabled):hover{color:var(--accent)}
header,nav,.tools,.seg,.picture footer,.zoomBar{display:flex;align-items:center;gap:10px}
header,nav,.picture footer,.zoomBar{justify-content:space-between}
header{padding:18px 0;border-bottom:1px solid var(--line);font-size:14px}
h1{font:500 clamp(19px,2.1vw,30px)/1.25 Georgia,"Songti SC",serif;letter-spacing:.02em;margin:0;text-align:center}
header>a{min-width:119px}
#language{text-align:right}
nav{margin:18px 0;flex-wrap:wrap}
.seg,#layout{border:1px solid var(--line);border-radius:5px;gap:0;overflow:hidden}
.seg button,#layout,select{height:42px;padding:0 16px}
.seg button:focus-visible,select:focus-visible{outline-offset:-3px}
#prev,#next,#back,#forward,#close{font-size:22px;min-width:42px;padding:0}
select{min-width:205px;background:var(--paper);border-inline:1px solid var(--line)}
.seg [aria-pressed=true],#layout[aria-pressed=true]{background:var(--ink);color:white}
#gallery{display:grid;grid-template-columns:minmax(0,1fr) clamp(255px,24vw,380px);gap:clamp(14px,2vw,30px)}
#expand,.choice{display:block;width:100%;position:relative}
img{width:100%;display:block;object-fit:contain}
#photo{height:min(46vw,calc(100vh - 236px));min-height:300px;background:#ece9e1;cursor:zoom-in}
#expand span{position:absolute;bottom:10px;right:10px;background:#211f1bbd;border-radius:3px;color:white;width:34px;line-height:34px;font-size:21px}
.picture footer{padding:15px 0}
#caption{font-size:clamp(16px,1.45vw,22px);font-weight:550}
#subtitle,small,em,#note{color:var(--muted);font-size:13px;font-style:normal}
#walk,article a{color:var(--accent);white-space:nowrap;padding:10px 0}
#walk:hover,article a:hover{text-decoration:underline}
#cards{display:grid;gap:12px;align-content:start}
.choice{display:grid;grid-template-columns:42% 1fr;align-items:center;text-align:left;gap:12px;padding:8px;border:1px solid transparent;border-radius:5px}
.choice:hover{background:#efede6}
.choice[aria-pressed=true]{border-color:var(--accent);background:#f1ede3}
.choice img{aspect-ratio:3/2;background:#ece9e1}
b{display:inline-block;font:normal 21px Georgia,serif;color:var(--accent)}
strong{display:block;margin:4px 0;font-weight:550}
small{display:block;font-size:12px}
em,article a,.grid .picture,.grid small{display:none}
#gallery.grid{display:block}
.grid #cards{grid-template-columns:repeat(var(--count),minmax(0,1fr));gap:18px}
.grid #cards[data-count='4']{grid-template-columns:repeat(2,minmax(0,1fr))}
.grid .choice{display:block;padding:0;border:0;background:none}
.grid .choice img{margin-bottom:12px}
.grid .choice:hover img{outline:1px solid var(--accent)}
.grid b,.grid strong{display:inline;margin-right:8px}
.grid em,.grid article a{display:block}
#note{margin:6px 0 20px;padding-top:12px;border-top:1px solid var(--line)}
dialog{padding:0;border:0;background:#171612;color:white;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none}
dialog[open]{display:grid;grid-template-rows:minmax(0,1fr) auto}
#large{height:100%;min-height:0}
.zoomBar{padding:4px 12px calc(4px + env(safe-area-inset-bottom));font-size:14px}
.zoomBar button{height:44px}
#zoomTitle{flex:1;text-align:center}
body:has(dialog[open]){overflow:hidden}
@media(max-width:900px){
 #gallery{display:block}
 #cards{grid-template-columns:repeat(var(--count),minmax(0,1fr));gap:8px}
 .choice{display:block;padding:6px}
 b,strong{display:inline;font-size:14px}
 b{margin-right:5px}
 .choice img{margin-bottom:6px}
 #photo{height:auto;aspect-ratio:3/2;min-height:0;max-height:56vh}
 #note{margin-top:16px}
}
@media(max-width:660px){
 header{padding:12px 0;font-size:12px;gap:6px}
 header>a{min-width:auto}
 h1{font-size:17px}
 nav{gap:8px;margin:12px 0;font-size:14px}
 nav>.seg,.tools{width:100%;justify-content:space-between}
 select{min-width:0;flex:1}
 .picture footer{padding:9px 0}
 .choice{padding:4px}
 .choice strong{font-size:12px}
 small{display:none}
 #cards[data-count='4']{grid-template-columns:1fr 1fr}
 .grid #cards,.grid #cards[data-count='4']{grid-template-columns:1fr}
 .grid .choice img{margin-bottom:5px}
 .grid .choice strong{font-size:15px}
 .grid article{position:relative}
 .grid article a{position:absolute;right:0;bottom:0;font-size:13px}
 .grid .choice span{display:block;margin-right:95px}
 .zoomBar{font-size:12px;gap:4px}
}
/* Keep all five thumbnails at the same scale. The lower pair shares
   the centreline of the top row without enlarging a particular edition. */
@media(min-width:661px){
 .grid #cards[data-count='5']{grid-template-columns:repeat(6,minmax(0,1fr))}
 .grid #cards[data-count='5'] article{grid-column:span 2}
 .grid #cards[data-count='5'] article:nth-child(4){grid-column:2 / span 2}
}
@media(max-width:660px){
 #gallery:not(.grid) #cards[data-count='5']{grid-template-columns:repeat(6,minmax(0,1fr))}
 #gallery:not(.grid) #cards[data-count='5'] article{grid-column:span 2}
 #gallery:not(.grid) #cards[data-count='5'] article:nth-child(4){grid-column:2 / span 2}
 #cards[data-count='5'] .choice span{overflow-wrap:anywhere}
}
@media(orientation:landscape) and (max-height:520px){
 header{padding:5px 0}
 nav{margin:6px 0;gap:6px}
 nav>.seg,.tools{width:auto}
 select{min-width:150px;max-width:190px}
 .seg button,#layout,select{height:34px;padding-inline:9px}
 #gallery:not(.grid){display:grid;grid-template-columns:minmax(0,1fr) 195px;gap:10px}
 #gallery:not(.grid) #cards{grid-template-columns:1fr;gap:4px}
 #gallery:not(.grid) #cards[data-count='5']{grid-template-columns:1fr;gap:3px}
 #gallery:not(.grid) #cards[data-count='5'] article:nth-child(n){grid-column:auto}
 #gallery:not(.grid) #cards[data-count='5'] .choice{grid-template-columns:29% 1fr;padding:2px}
 #gallery:not(.grid) .choice{display:grid;grid-template-columns:38% 1fr;gap:6px;padding:3px}
 .choice img{margin-bottom:0}
 small{display:none}
 #photo{height:calc(100dvh - 155px);min-height:145px;max-height:none}
 .picture footer{padding:4px 0}
}
</style>
</head>
<body>
<header><a id="home"></a><h1 id="title"></h1><a id="language"></a></header>
<nav>
 <div class="seg"><button id="prev">‹</button><select id="pick"></select><button id="next">›</button></div>
 <div class="tools"><div class="seg"><button id="day"></button><button id="evening"></button></div><button id="layout"></button></div>
</nav>
<main id="gallery">
 <section class="picture">
  <button id="expand"><img id="photo" alt="" fetchpriority="high"><span aria-hidden="true">⤢</span></button>
  <footer><div aria-live="polite"><div id="caption"></div><div id="subtitle"></div></div><a id="walk"></a></footer>
 </section>
 <section id="cards"></section>
</main>
<p id="note"></p>
<template id="card">
 <article>
  <button class="choice"><img alt=""><span><b></b><strong></strong><small></small><em></em></span></button>
  <a></a>
 </article>
</template>
<dialog id="zoom" aria-labelledby="zoomTitle">
 <img id="large" alt="">
 <div class="zoomBar"><button id="back">‹</button><span id="zoomTitle" aria-live="polite"></span><button id="forward">›</button><button id="close">×</button></div>
</dialog>
<script>(${mount.toString()})(${JSON.stringify(data).replaceAll('<', '\\u003c')});</script>
</body>
</html>
`;
return html;
}

if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const web=process.argv[2]==='--web';
 const destination=resolve(web?'compare.html':process.argv[2]||'C-Compare.html');
 writeFileSync(destination,renderComparison(web),'utf8');
 console.log('Wrote',destination);
}
