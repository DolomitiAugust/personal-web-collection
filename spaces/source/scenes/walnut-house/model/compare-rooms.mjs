import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('../',import.meta.url));
const base='4f4fab3d4a0a2a2cfa25251e728eb79e9bbd18db';
const rooms=[
 ['sw','01 · 客房','藤编床头与斜窗单椅','床头换成弧形胡桃木框和透孔藤编。两盏细褶亚麻灯照着植物画，靠窗保留绿色扶手椅和小圆桌。'],
 ['nw','02 · 画室','窗边的小画台','浅木细柱床头搭配蜂蜜色织毯。画架和颜料收在靠窗的小桌上，床下留了抽屉。'],
 ['bedroom','03 · 写作','床侧书架与关节灯','书放在靠窗一侧，另一侧的阅读灯用关节调节。床头挂着灰蓝软靠，亚麻板上留了两页手稿。'],
 ['ne','04 · 梳妆','鼠尾草绿的弧顶软包','用竖向分片做出柔和的弧形。两侧换成圆床头柜和壁灯，床对面留出圆镜梳妆台。'],
 ['bay','05 · 主卧','折窗主卧与双吊灯','半高黑胡桃木护墙连起两个悬空床头柜。弧角靠背上方挂一幅浅色山景，床侧的吊灯让桌面空出来。'],
 ['reading','折窗细节','向外打开的平开窗','保留窗边的单椅和小茶几。正面的活动扇绕两侧铰链外开，折角的两块短玻璃保持固定。']
];
const encode=b=>'data:image/webp;base64,'+b.toString('base64');
const source=readFileSync(new URL('compare.html',import.meta.url),'utf8')
 .replace('<title>','<link rel="icon" href="data:,"><title>')
 .replaceAll('材质与配色','五间卧室').replaceAll('新配色','新方案').replaceAll('两版材质','两版卧室')
 .replace(/<div class="swatches"[\s\S]*?<\/div>/,'').replace('色块为示意，实物以现场光线下的样板为准。','房间用途为设计设想。')
 .replace("const [label,title,body,old,newer]=rows[at];","const [label,title,body,old,newer,key]=rows[at];$('header a').href=$('header a').href.split('#')[0]+'#'+key+'-3d';");
const data=rooms.map(([file,...labels])=>{
 const old=execFileSync('git',['show',base+':spaces/source/scenes/walnut-house/'+file+'.webp'],{cwd:dir});
 return [...labels,encode(old),encode(readFileSync(dir+file+'.webp')),file];
});
const html=source.replace('/*PHOTOS*/[]',()=>JSON.stringify(data));
writeFileSync(dir+'bedrooms.html',html.replace('四楼住宅-交互看房.html','./?lang=zh'));
if(process.argv[2])writeFileSync(process.argv[2],html);
