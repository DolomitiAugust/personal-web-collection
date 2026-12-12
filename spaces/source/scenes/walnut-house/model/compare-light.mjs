// node compare-light.mjs [offline-output-directory] · requires the pre-lighting commit.
import {execFileSync} from 'node:child_process';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const scene=fileURLToPath(new URL('../',import.meta.url));
const original='43a06c7c634cb4fabbeab7c4c2554e98f1324e9a';
const views=[
 ['evening',
  ['左厅','沙发旁的落地灯','调低吊顶灯带的亮度，让沙发旁的落地灯照亮一角。'],
  ['Family room','A pool of light by the sofa','With the ceiling strip dimmed, the floor lamp lights the corner by the sofa.']],
 ['listening',
  ['右厅','书墙与阅读椅','减弱书墙和天花板的光，保留阅读椅旁的照明。'],
  ['Music room','The reading corner','The shelves and ceiling are dimmer. The reading chair still has its own light.']],
 ['supper',
  ['厨房','备菜台上的灯光','调暗周围的灯，保留灶台和切菜板上方的照明。'],
  ['Kitchen','Light on the worktop','The room is dimmer while the worktop and hob stay lit.']],
 ['nightbay',
  ['主卧','床头的两盏吊灯','降低灯罩亮度，让床头的暖光落在枕边和胡桃木护墙上。'],
  ['Main bedroom','Bedside pendants','The softer pendants cast a warm light on the pillows and walnut panelling.']]
];

const encode=buf=>'data:image/webp;base64,'+buf.toString('base64');
const rows=views.map(([key,zh,en])=>{
 const file=key+'.webp';
 const old=execFileSync('git',['show',original+':spaces/source/scenes/walnut-house/'+file],{cwd:scene});
 return {key,zh,en,before:encode(old),after:encode(readFileSync(join(scene,file)))};
});

// Reuse the comparison layout, divider and controls. Both pages work without external assets.
const template=readFileSync(new URL('compare.html',import.meta.url),'utf8');
const styles=template.match(/<style>([\s\S]*?)<\/style>/)[1];
function page(viewer){
 return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" href="data:,"><title>四楼住宅 · 灯光前后对照</title>
<style>${styles}
header{flex-wrap:wrap;gap:10px}
header div:last-child{margin-left:auto}
header button{font-size:13px;color:var(--moss);border-right:1px solid var(--ash);padding-right:12px}
nav{flex-wrap:wrap;gap:4px clamp(16px,3vw,42px)}
nav button{min-height:40px}
.controls{margin-top:18px}
figure{--edge:50%}
@media(max-width:560px){header div{gap:7px}header button{font-size:12px;padding-right:7px}h1{font-size:18px}nav{font-size:13px}}
</style></head><body>
<header><div><i></i><h1></h1></div><div><button id="language"></button><a></a></div></header>
<nav></nav>
<main>
 <figure>
  <img id="before"><img id="after">
  <div class="labels"><span></span><span></span></div>
  <div id="rail"></div>
  <input type="range" min="0" max="100" value="50">
 </figure>
 <aside>
  <section aria-live="polite"><div id="counter"></div><h2></h2><p></p></section>
  <div class="controls"><button id="prev"></button><button id="reset"></button><button id="next"></button></div>
 </aside>
</main>
<footer><span></span><span></span></footer>
<script>
const rows=${JSON.stringify(rows)};
const $=q=>document.querySelector(q),nav=$('nav'),input=$('input');
const query=new URL(location.href);
let lang=query.searchParams.get('lang')==='en'?'en':'zh';
let at=Math.max(0,rows.findIndex(row=>row.key===location.hash.slice(1)));
const t=(zh,en)=>lang==='en'?en:zh;
function split(value){
 input.value=value;
 $('figure').style.setProperty('--edge',value+'%');
 input.setAttribute('aria-valuetext',t('调整前 '+value+'%，调整后 '+(100-value)+'%','Before '+value+'%, after '+(100-value)+'%'));
}
function show(next){
 at=(next+rows.length)%rows.length;
 const row=rows[at],[label,title,body]=row[lang];
 for(const id of ['before','after']){
  const image=$('#'+id);
  image.alt=label+' · '+(id==='before'?t('调整前','Before'):t('调整后','After'));
  image.src=row[id];
 }
 $('h2').textContent=title;$('p').textContent=body;
 $('#counter').textContent=String(at+1).padStart(2,'0')+' / '+rows.length;
 $('header a').href=${JSON.stringify(viewer)}+'?lang='+lang+'#'+row.key+'-3d';
 [...nav.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===at));
 if(location.protocol!=='file:'){
  query.searchParams.set('lang',lang);query.hash=row.key;
  history.replaceState(null,'',query);
 }
}
function paint(){
 document.documentElement.lang=t('zh-CN','en');
 document.title=t('四楼住宅 · 灯光前后对照','Fourth floor · Evening lighting');
 $('h1').textContent=t('四楼住宅 · 晚灯','Evening lighting');
 $('#language').textContent=t('English','中文');
 $('#language').lang=t('en','zh-CN');
 $('header a').textContent=t('进入 3D 看房 ↗','View in 3D ↗');
 nav.setAttribute('aria-label',t('选择空间','Select a room'));
 rows.forEach((row,i)=>nav.children[i].textContent=row[lang][0]);
 $('.labels span').textContent=t('调整前','Before');
 $('.labels span+span').textContent=t('调整后','After');
 input.setAttribute('aria-label',t('左右拖动，对比两版晚灯','Slide to compare evening lighting'));
 $('#prev').textContent=t('← 上一组','← Previous');
 $('#reset').textContent=t('居中对比','Centre');
 $('#next').textContent=t('下一组 →','Next →');
 $('footer span').textContent=t('拖动白线对比同一角度的晚灯。','Drag the divider to compare the same view.');
 $('footer span+span').textContent=t('按左右方向键切换房间。','Use the arrow keys to change rooms.');
 show(at);split(input.value);
}
rows.forEach((row,i)=>{const b=document.createElement('button');b.onclick=()=>show(i);nav.append(b)});
$('#language').onclick=()=>{lang=t('en','zh');paint()};
input.oninput=()=>split(input.value);
$('#prev').onclick=()=>show(at-1);$('#next').onclick=()=>show(at+1);$('#reset').onclick=()=>split(50);
addEventListener('keydown',e=>{
 if(e.target!==input&&['ArrowRight','ArrowLeft'].includes(e.key)){
  e.preventDefault();show(at+(e.key==='ArrowLeft'?-1:1));
 }
});
paint();
</script></body></html>`;
}
writeFileSync(join(scene,'lighting.html'),page('./'));
if(process.argv[2]){
 mkdirSync(process.argv[2],{recursive:true});
 writeFileSync(join(process.argv[2],'四楼住宅-灯光前后对照.html'),page('四楼住宅-交互看房.html'));
}
