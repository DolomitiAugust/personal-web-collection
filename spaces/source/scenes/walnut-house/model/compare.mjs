// Pair a fetched Git revision with the current plates, keeping identical cameras.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('../',import.meta.url));
const base=process.argv[2]||'e01738ae96caca5e22b4d4bd3766217d753be78d';
const ref=execFileSync('git',['rev-parse','--verify','--end-of-options',base+'^{commit}'],{cwd:dir,encoding:'utf8'}).trim();
const compare=[
 ['living','左厅日光','燕麦色亚麻与暖白墙','沙发保留亚麻的深浅纱线，墙面减少黄调。深棕色茶几和背后的竖纹护墙板分出深浅。'],
 ['evening','左厅晚灯','灯下的胡桃木','乳白蘑菇灯和黄铜落地灯仍有暖光，墙面和窗帘用更淡的底色，减轻大面积的黄调。'],
 ['studio','右厅坐席','橄榄绿与深棕皮革','扶手椅的绿色略偏灰，皮椅和脚凳减少亮面反光。地毯换成浅灰褐色短绒。'],
 ['records','书墙木纹','竖向木纹与拉丝黄铜','柜门改为竖向木纹。书柜背板比柜门略浅，拉手用低光泽黄铜。'],
 ['detail','茶几','木蜡油般的柔光','弧边桌面保留沿长边走向的木纹，表面只有细微反光。桌下的羊毛地毯带有浅斜纹。'],
 ['dining','餐厅','浅藤与深木框','藤编靠背和坐垫保持明亮。木框和柜体的红调收淡，暖灰砖的填缝颜色更接近砖面。'],
 ['tea','窗边地砖','暖灰哑光石灰石纹','沿用大砖的尺寸，采用 18 种纹样。砖面有细小石孔和浅色沉积纹，靠窗处能看清砖缝。'],
 ['kitchen','厨房','浅色石英石与灰绿釉面','两段挡水墙统一为灰绿色，台面用细颗粒象牙色石英石，柜门保留胡桃木和暖白。'],
 ['bedroom','卧室','亚麻床头与鼠尾草绿','床品保留浅米白，床尾毯和小靠枕用柔和的灰绿色，窗帘换成偏中性的浅亚麻色。'],
 ['bathroom','卫浴','细哑光砖与浅绿挡水板','地面比客厅深一档，保留小规格排砖。浅绿挡水板与厨房呼应，台面和瓷盆的光泽不同。']
];
const img=b=>'data:image/webp;base64,'+b.toString('base64');
const data=compare.map(([file,...labels])=>{
 const old=execFileSync('git',['show',ref+':spaces/source/scenes/walnut-house/'+file+'.webp'],{cwd:dir});
 const current=readFileSync(dir+file+'.webp');
 if(old.equals(current))throw Error(file+' has not been updated');
 return [...labels,img(old),img(current)];
});
const html=readFileSync(new URL('./compare.html',import.meta.url),'utf8');
writeFileSync(process.argv[3]||'四楼住宅-材质配色对照.html',html.replace('/*PHOTOS*/[]',()=>JSON.stringify(data)));
