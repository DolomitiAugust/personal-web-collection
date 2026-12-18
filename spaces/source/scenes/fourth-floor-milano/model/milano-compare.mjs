// Run in the scene directory: node model/milano-compare.mjs ../../../../B-Compare.html
// Offline by design. Only include render pairs present at the time of packaging.
import {readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {photoRevision} from '../../../src/catalog-page.mjs';

// Captions describe the A and B layouts separately. Their camera keys are
// shared with the fourth-floor project index, including evening views.
const catalogue = [
 ["living", "左厅 · 围坐", "三段沙发围成弧线，低圆几和高边几错开。深色单椅斜对沙发，坐在这里也能和窗边的人说话。", "弧形沙发比直排沙发更适合交谈，代价是少了伸腿躺坐的贵妃位。", "Family room", "A curved three-part sofa and dark lounge chair surround two round tables at different heights. The open end faces the window.", "The new seats face one another. There is less room to stretch out without the chaise.", "左厅原来沿墙布置贵妃沙发，电视是主要的视线落点。", "A chaise runs along the wall facing the TV."],
 ["east", "右厅 · 阅读", "长桌朝向唱机，桌面只留阅读灯、书和笔。两只音箱各有落地支架，书架退到座位身后。", "阅读和听唱片可以同时进行。长桌两侧需要保留走动和拉椅的空间。", "Library", "A freestanding desk faces a turntable and speakers on stands. The open bookcase moves behind the reader.", "The desk supports long reading sessions. Keep both ends clear for circulation.", "原版让两把单椅面向整墙书架，右厅主要用来休息和听唱片。", "Two chairs face a full-height library wall, with a turntable among the books."],
 ["plan", "正俯视", "先看沙发、餐桌和书桌的朝向。右厅出现了两条相互垂直的使用轴线，左厅围合，餐厅沿墙让出走道。", "客卧和梳妆间调整了床头方向，主卧把阅读角做进折窗。原图未标注用途的区域继续留空。", "Floor plan", "Follow the chairs, table and desk. The reading desk runs across the tea table’s axis, the lounge curves inward and dining shifts toward the wall.", "Two beds change orientation. The suite gains a window bench. Unassigned areas remain open.", "从正上方看，原版以直排沙发、独立餐椅和两组休闲座椅组织公共区域。", "The original plan uses a linear sofa and individual dining and lounge chairs."],
 ["overview", "全屋鸟瞰", "斜拼橡木贯穿双厅、走廊和卧室。左厅用椭圆地毯划出围坐区，餐厨之间增加咖啡吧。", "开放区保留完整的走动空间，固定家具集中在窗边和餐厅一侧。尺寸仍要以实测为准。", "Overview", "Chevron oak connects the lounges, hall and bedrooms. An oval rug defines the conversation area. A coffee bar sits near the kitchen.", "Built-ins stay by the window and dining wall. Verify dimensions on site.", "原版用灰米色地砖连接房间，木色集中在家具和门框上。", "Light floor tiles link the rooms. Dark timber is concentrated in the furniture and frames."],
 ["dining", "餐厅 · 六人卡座", "一侧三人软包卡座，另一侧三把活动餐椅。约 2.00 × 1.04 米的椭圆石桌用一个喇叭形底座，三盏扁圆吊灯错落排开。", "卡座省去了靠墙一侧拉椅的空间。中间座位进出要经过两侧，日常就餐可优先坐外侧。", "Dining", "A three-seat banquette and three movable chairs flank a 2.00 × 1.04 m oval table. Three flattened pendants hang above its flared pedestal.", "The bench saves pull-out space, though the middle seat is less accessible.", "原版用独立餐椅搭配长桌，椅子的位置可以自由调整。", "Individual chairs can move around the original rectangular table."],
 ["tea", "长窗茶席", "长榻中段改用双轨移门，两端保留抽屉，避开桌脚。石桌和吊灯沿坐榻中线对齐。", "固定坐榻能增加座位，做窗边柜前要核对窗扇开启和清洁距离。", "Window tea bench", "Sliding panels under the centre seat clear the table feet. Drawers remain at both ends.", "The built-in adds seating. Check window access and the space needed for cleaning.", "原版茶桌和独立椅子布置在窗边，长边垂直于窗。", "The original tea table sits perpendicular to the window with freestanding chairs."],
 ["kitchen", "厨房 · 电器墙", "烤箱和小型组合炉叠放在高柜，灶下改为锅具抽屉。台面用炭黑色，咖啡器具移到餐厅。", "备菜和冲咖啡的人能分开操作。定柜体前需核对设备散热、柜门开启和电源位置。", "Kitchen", "A raised oven and compact appliance share a tall cabinet. Pan drawers sit below the hob and the coffee station moves into dining.", "The coffee and prep zones no longer compete for space. Check appliance clearances, ventilation and power.", "原版烤箱位于灶下，咖啡角靠冰箱。", "The oven sits below the hob and coffee shares the kitchen."],
 ["bay", "折窗主卧", "宽床台用内退底座，单片斜靠背衔接床屏。床头一侧延伸为置物台，另一侧把洞石立面与开放书格合在一起。", "左右床头功能不同。床垫厚度、靠背倾角和书格高度需要一起试坐确认。", "Bay suite", "A broad platform and sloping backrest meet a horizontal light slot. One side becomes a valet ledge, the other a stone and book tower.", "The two sides serve different routines. Test the mattress, backrest angle and shelf height together.", "原版用对称床头柜、双吊灯和横画确定床的中轴线。", "Paired pendants and nightstands frame a symmetrical bed."],
 ["reading", "折窗阅读台", "阅读位从独立座椅改为窗下储物台榻，靠垫贴着折角，配一张能跨到座面上的小桌。", "窗前留出视野与取书的位置，靠窗后背支撑要配合软垫厚度试坐。", "Reading nook", "A storage bench follows the angled bay. Cushions tuck into the corner and a C-shaped table reaches over the seat.", "Check cushion thickness and back support before fixing the bench height.", "原版使用独立阅读椅、落地灯和小边桌，家具可以挪动。", "An easy chair, lamp and side table can move independently."],
 ["bathroom", "卫浴 · 石台与镜柜", "整面储物镜柜接替薄镜，浅色盆体下方改成开放毛巾架。淋浴区用微水泥色墙面、竖向石纹和顶喷。", "五处淋浴入口按模型估算均约 725 毫米以上。排水、净宽和墙体固定方式需现场复核。", "Bathroom", "A full-width mirrored cabinet and open towel shelf replace the wall mirror and enclosed drawers. A rainfall shower sits against a vertical stone panel.", "The five shower openings are approximately 725 mm or wider in the model. Check clearances and drainage on site.", "原版以台下柜为主要储物区，镜面和台面分开设置。", "Storage sits mostly below the basin under a wall-mounted mirror."],
 ["evening", "左厅 · 晚灯", "一盏大弧灯伸到沙发侧面，竖向壁灯把背景分成两个平面。平顶的黑色细轨道取代四周吊顶。", "坐着看电视时要避开灯罩的反光。壁灯和弧灯可以分开开关。", "Family at night", "An arc lamp reaches over the sofa. A vertical light reveals the two planes of the back wall, under slim tracks on a flat ceiling.", "Switch the arc and wall light independently to limit TV glare.", "原版通过周边灯槽、台灯和落地灯照亮沙发背景。", "Cove lighting and lamps illuminate the original wall art."],
 ["listening", "右厅 · 晚灯", "灯光落在唱机上方的唱片封套、桌面和窗边茶席，三处光源可以分开使用。", "桌灯适合近距离阅读，听音乐时可以只保留唱机架的光。", "Music at night", "The turntable ledge, desk and tea table have separate lights.", "Keep the desk lamp for reading and just the record shelf lit for listening.", "原版的照明围绕书架和休闲椅展开。", "The original lighting centres on the shelves and lounge chairs."],
 ["nightbay", "主卧 · 晚灯", "床头横向灯槽和侧边书格灯各照亮一处。取消床头两盏吊灯，折窗阅读位单独留灯。", "灯槽藏在靠背后，实际亮度要在躺下后确认，避免看到灯珠。", "Suite at night", "A concealed strip washes the headboard. The shelf and window bench have their own light.", "Check for glare from pillow height before fixing the LED strip.", "原版的两盏吊灯分别照亮左右两侧。", "Two bedside pendants illuminate the original suite."],
 ["detail", "高低圆几", "低几用洞石圆盘和锥形底座，高几由细金属柱支起木托盘。两个台面可以交错伸进沙发围合区。", "高几适合放杯子，低几留给书和遥控器。要留意两张圆几与膝部的距离。", "Nesting tables", "A stone drum table tucks under a wood tray on a slim metal stem.", "Reserve the upper tray for drinks, and check knee clearance at both heights.", "原版是整张自由曲线胡桃木茶几。", "The original has one free-form walnut table."],
 ["records", "唱机与独立音箱", "低柜两侧放独立音箱，封套放在上层窄搁板。唱机下方分成器材格和木条柜门。", "分离音箱后更容易调整摆位，施工前需确定音响布线和唱机盖的开启空间。", "Turntable", "The speakers have separate stands. A slim ledge displays sleeves above the player, with an equipment bay below.", "Speaker position is easier to adjust. Plan the wiring and clearance for the lid.", "原版把唱机和两只音箱收在同一排书格。", "The turntable and both speakers share one shelf."],
 ["sw","斜窗客房","床头靠西墙，床尾朝东，斜窗前留给单椅。","床侧与洗手台之间要保留通道。","Guest room","The headboard moves west, leaving a window seat by the angled facade.","Keep a clear path to the basin.","藤编床头与窗边座椅围绕原床位展开。","A cane headboard and lounge chair frame the original bed."],
 ["nw","画室卧室","床和画台分开布置，画具集中放在北窗下。","拉开椅子后仍需留出铺床空间。","Art room","The bed is separate from the art desk at the north window.","Allow space to make the bed with the chair out.","格栅床头两侧用小台灯照明。","Small lamps flank a spindle headboard."],
 ["bedroom","写作卧室","书格收在床头一侧，工作区沿窗转角展开。","从床上伸手取书时要留意上方搁板的高度。","Writing room","A slim bedside bookcase leaves the window corner for a writing desk.","Check the reach to the lowest shelf from bed.","床头木护墙与悬挂书格连成一排。","The original bookcase extends the timber headboard."],
 ["ne","梳妆卧室","床头转向南墙，两侧各有一盏竖向阅读灯。","门边通行空间取决于床头柜深度。","Vanity bedroom","The bed turns towards the north with a reading light on either side.","Check the space from the nightstand to the doorway.","弧形绿色床头与两侧圆柜构成对称布置。","Round cabinets flank a scalloped green headboard."],
 ["easel","窗边画台","画架和笔筒靠北窗，桌面中间留给调色和铺纸。","窗帘和窗扇的活动范围要避开画架。","Art desk","An easel and brushes sit beside the north window, leaving room to mix colours.","Keep the easel clear of curtains and sashes.","原画台靠内墙，上方有一条置物搁板。","The original desk faces an interior wall below a shelf."],
 ["vanity","梳妆台","洞石台面下方是一只薄抽屉，圆镜旁留出摆放日用品的位置。","座椅收起后应能完全退到台下。","Vanity","A shallow drawer sits below the stone top and circular mirror.","Leave room for the seat under the drawer.","原梳妆台为深色木面，配金属边框圆镜。","A brass-rimmed mirror hangs over a dark timber counter."],
 ["supper","厨房 · 晚灯","灶上与备菜区的工作灯照亮深色台面。","切菜时要检查站在台前有没有挡光。","Kitchen at night","Task lights brighten the dark worktop and hob.","Check for shadows while standing at the board.","原版从吊柜下方照亮浅色工作台。","The original under-cabinet lights illuminate a pale counter."],
 ["pantry","冰箱与高柜","组合炉和烤箱上下叠放，把取烤盘的位置抬高。","采购前核对烤箱开门和冰箱散热空间。","Tall cabinet","A stacked oven and compact appliance raise the tray height.","Check the swing of the oven door and allow ventilation.","冰箱旁原来是带开放架的咖啡角。","An open coffee station originally sat beside the fridge."],
 ["prep","灶台备菜","灶旁留一段连续的深色台面放砧板，锅具收在下方。","备菜和热锅落台需要分开留位置。","Food prep","A clear worktop beside the hob holds the cutting board. Pans sit below.","Reserve a separate spot for hot pans.","原版灶下为烤箱，墙上有调料架。","The oven sits under the hob with spices on a wall shelf."],
 ["sink","窗边水槽","沿斜窗布置深色台面，水槽一侧沥水，另一侧放清洁用品。","定制前需核对龙头与窗扇的距离。","Window sink","The angled counter separates draining dishes from the soap tray.","Check tap clearance against the window.","浅色窗台下是水槽与洗碗机。","A pale worktop joins the sink and dishwasher."],
 ["laundry","洗衣区","洗衣机旁保留手洗池，清洁用品放进上方的开放格。","可移动衣篮要避开洗衣机门。","Laundry","A hand basin shares the counter with the washer. Supplies sit above.","Keep the basket clear of the washer door.","原版用编织衣篮搭配浅色洗衣台。","A woven hamper stands by the pale laundry counter."],
 ["credenza","餐边咖啡吧","咖啡器具和杯碟集中在餐边柜，矮柜给上菜留出台面。","模型中餐桌到柜前最窄约 790 毫米，开柜时需错身。","Coffee bar","Cups and coffee equipment share a tall niche beside a low serving counter.","The model leaves about 790 mm to the table. Open doors occupy part of that space.","原来是一组长虹玻璃门与抽屉组合的餐边柜。","The former sideboard pairs drawers with reeded glass doors."],
 ["chair","阅读座椅","一把弧背椅配独立长桌，坐下后正对唱片柜。","更适合摊书和写字，少了靠背躺坐的选择。","Reading seat","A curved desk chair faces the record cabinet.","The desk suits writing but offers less room to recline.","原来是带脚凳的休闲椅。","A lounge chair with a matching footrest faces the room."],
 ["stereo","唱机与茶席","从过道能同时看见阅读长桌、音箱和沿窗茶席。","茶凳与书桌的间距已从约 697 毫米增至 840 毫米。","Music and tea","The desk, speakers and tea bench are visible from the hall.","The new layout increases the desk-to-stool gap from 697 to 840 mm.","原版以书墙和两把休闲椅为中心，窗边独立摆茶桌。","A library wall faces two lounge chairs and a separate tea table."],
 ["studio","右厅全景","开架书柜退到桌椅背后，桌边走道连到茶席。","常取的书适合放在转身就能拿到的中层。","Reading area","Open shelving stands behind the reader. The aisle leads to the window bench.","Keep favourite books at a convenient height.","两张单椅原来围着小圆几放。","Two chairs face a small round table."],
 ["lamp","沙发旁的灯","弧形落地灯照亮沙发一端，竖灯把光投到有凹槽的洞石表面。","两盏灯可以单独开关，方便调整看电视时的反光。","Sofa lighting","An arc lamp reaches over the seat. A vertical light picks out the stone flutes.","The lights switch independently to control reflections.","原来的蘑菇台灯放在沙发边几上。","A mushroom lamp sits on a round side table."],
 ["cinema", "电视墙", "从沙发侧看屏幕和低柜，圆几压低视线，靠背与单椅围出一段弧。", "弧形沙发左右两端看屏幕的角度不同，选座时需要兼顾观看与交谈。", "Media wall", "A low console and paired tables keep the view of the screen clear from the curved sofa.", "The ends of the sofa offer a more oblique view than the centre.", "原版的座位顺着直墙展开，观看角度更集中。", "The original straight sofa directs the seats toward the TV."]
];
// Web uses sibling files. Portable copies embed the compressed WebPs.
const web=process.argv.includes('--web');
const resource=(bytes,path)=>web?path:'data:image/webp;base64,'+bytes.toString('base64');
function size(bytes){
 const code=bytes.toString('ascii',12,16);
 if(code==='VP8 ')return [bytes.readUInt16LE(26)&16383,bytes.readUInt16LE(28)&16383];
 if(code==='VP8X')return [bytes.readUIntLE(24,3)+1,bytes.readUIntLE(27,3)+1];
 if(code==='VP8L')return [(bytes.readUInt32LE(21)&16383)+1,((bytes.readUInt32LE(21)>>>14)&16383)+1];
 throw Error('Invalid WebP');
}
const rooms=[];
const scene=JSON.parse(readFileSync(new URL('../scene.json',import.meta.url),'utf8'));
const walnut=JSON.parse(readFileSync(new URL('../../walnut-house/scene.json',import.meta.url),'utf8'));
const paired=new Set(scene.rooms.filter(r=>r.compare!==false).flatMap(room=>[room.day,room.evening].filter(Boolean)));
for(const [key,label,note,trade,en,enNote,enTrade,original,originalEn] of catalogue){
  const name=(key==='overview'?'cover':key)+'.webp';
  if(!paired.has(name))continue;
  const a=readFileSync(new URL('../../walnut-house/'+name,import.meta.url));
  const b=readFileSync(new URL('../'+name,import.meta.url));
  const [w,h]=size(b);
  rooms.push({key,label,note,trade,translation:[en,enNote,enTrade],original,originalEn,w,h,a:resource(a,'../walnut-house/'+name+photoRevision({...walnut,id:'walnut-house'})),b:resource(b,'./'+name+photoRevision({...scene,id:'fourth-floor-milano'}))});
  paired.delete(name);
}
if(!rooms.length||paired.size)throw Error('Missing A/B views '+[...paired].join(', '));

const keys=scene.rooms.flatMap(r=>[r.day,r.evening].filter(Boolean)).map(f=>f==='cover.webp'?'overview':f.split('.')[0]);
rooms.sort((a,b)=>keys.indexOf(a.key)-keys.indexOf(b.key));
const html=`<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="color-scheme" content="light">
<title>四楼住宅 · 意式极简与黑胡桃</title>
<link rel="icon" href="data:,">
<style>
*{box-sizing:border-box}
:root{--ink:#272622;--paper:#f9f8f4;--dim:#68635b;--rule:#dad6cd;--accent:#92542e}
body{margin:0;background:var(--paper);color:var(--ink);font:15px/1.7 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif}
button,a,input{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}
button{border:none;background:none;padding:0}a{text-decoration:none}
:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
svg{display:block;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.wrap{max-width:1510px;margin:auto;padding:0 clamp(20px,4vw,70px)}
header,.brand,.link,.toolbar,.modes,.nav,.nav button,.brandname,footer,.tag,.handle,.key{display:flex;align-items:center}
header,.toolbar,footer{justify-content:space-between}
header{height:83px;border-bottom:1px solid var(--rule)}
.brand,.brandname{gap:13px}.brand svg{width:29px;height:29px}
.brandname{font-size:17px;font-weight:580;letter-spacing:.06em}
.brand small{font-size:13px;color:var(--dim);padding-left:16px;border-left:1px solid var(--rule)}
.link{gap:9px;padding:8px 14px;border:1px solid #b9b4aa;border-radius:3px;font-size:13px}
.link:hover{border-color:var(--ink);background:#efebe4}
main{display:grid;grid-template-columns:minmax(0,2.55fr) minmax(280px,1fr);gap:clamp(32px,4.4vw,77px);padding:27px 0 30px}
.left{min-width:0}
.toolbar{height:42px;margin-bottom:15px;gap:10px}
.nav{gap:7px;font:13px/1.1 Georgia,serif;font-variant-numeric:tabular-nums}
.nav span{min-width:57px;text-align:center;letter-spacing:.06em}
.nav button{height:38px;width:33px;justify-content:center;border-radius:3px}
.nav button:hover{background:#ece9e3}
.modes{gap:1px;padding:3px;background:#ebe8e1;border-radius:5px}
.modes button{font-size:13px;line-height:1.3;min-height:33px;padding:7px 15px;border-radius:3px;white-space:nowrap}
.modes button:hover{background:#e1ddd3}
.modes button[aria-pressed=true]{background:var(--ink);color:white}
figure{margin:0;position:relative;overflow:hidden;aspect-ratio:3/2;background:#e9e5dd;--split:50%;user-select:none;-webkit-user-select:none}
figure img{display:block;width:100%;height:100%;position:absolute;inset:0;pointer-events:none}
#new{clip-path:inset(0 0 0 var(--split))}
[data-mode="B"] #new{clip-path:none}
[data-mode="A"] #new,[data-mode="B"] #old,figure:not([data-mode="split"]) .comparison{display:none}
#range{position:absolute;inset:0;height:100%;width:100%;margin:0;opacity:0;cursor:ew-resize;touch-action:pan-y;z-index:2}
.line{position:absolute;top:0;bottom:0;left:var(--split);width:2px;background:white;box-shadow:0 0 8px #0004;transform:translateX(-50%);pointer-events:none}
.handle{justify-content:center;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:42px;height:42px;border-radius:50%;background:var(--paper);box-shadow:0 1px 9px #0002}
#range:focus-visible+.line .handle{outline:3px solid var(--accent)}
.tag{position:absolute;top:14px;background:#201c18be;color:white;border-radius:2px;padding:4px 11px;letter-spacing:.05em;font-size:12px}
.a{left:14px}.b{right:14px}
.jump{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:13px}
.jump select{font:inherit;font-weight:550;color:inherit;background:transparent;cursor:pointer;border:none;border-bottom:1px solid var(--rule);padding:5px 16px 5px 0;max-width:58%}
.jump span{font-size:12px;color:var(--dim);line-height:1.4;text-align:right}
#thumbs{display:flex;align-items:start;gap:14px;overflow:auto;scrollbar-width:thin;scrollbar-color:#d4cec1 transparent;padding:5px 3px 10px;margin:15px -3px 0;overscroll-behavior-x:contain}
#thumbs button{flex:0 0 104px;font-size:12px;text-align:left;white-space:nowrap;color:var(--dim);line-height:1.5}
#thumbs img{width:100%;display:block;aspect-ratio:3/2;object-fit:cover;margin:0 0 8px;opacity:.75}
#thumbs button:hover img,#thumbs button[aria-current=true] img{opacity:1}
#thumbs button[aria-current=true] img{outline:1px solid var(--ink);outline-offset:2px}
#thumbs button[aria-current=true]{font-weight:600;color:var(--ink)}
aside{padding-top:53px}
.key{font:500 12px/1.4 Arial,sans-serif;letter-spacing:.17em;color:var(--accent);gap:9px}
.key::before{content:"";width:25px;height:1px;background:currentColor}
h1,h2,p{margin:0}
h1{font:500 clamp(32px,3.1vw,49px)/1.4 "Songti SC","STSong","Noto Serif CJK SC","SimSun",serif;letter-spacing:.05em;margin:11px 0 0}
.subtitle{color:var(--dim);font-size:14px;letter-spacing:.09em}
.palette{display:flex;gap:3px;margin:26px 0 30px}
.palette span{flex:1;text-align:center;color:var(--dim);font-size:11.5px;white-space:nowrap}
.palette i{display:block;height:31px;margin-bottom:7px;background:var(--swatch)}
article{border-top:1px solid var(--rule);padding-top:25px}
h2{font-size:21px;letter-spacing:.025em;font-weight:550;margin-bottom:10px}
article p{font-size:15px;line-height:1.95}
h3{font-weight:550;font-size:13px;margin:21px 0 4px;color:var(--accent);letter-spacing:.045em}
#trade{font-size:14px;color:var(--dim)}
footer{gap:35px;border-top:1px solid var(--rule);padding:17px 0 25px;color:var(--dim);font-size:12px}
footer span:last-child{white-space:nowrap;letter-spacing:.08em}
@media(max-width:1020px){
 main{grid-template-columns:minmax(0,2fr) minmax(259px,1fr);gap:27px}
 .palette{margin:21px 0}article{padding-top:18px}article p{font-size:14px}
 .modes button{padding:7px 10px}
}
@media(max-width:800px){
 header{height:67px}main{display:block;padding-top:14px}.toolbar{margin-bottom:12px}
 aside{padding:24px 0 0}h1{font-size:32px}.palette{margin-top:16px}
 #thumbs{margin-top:10px}#thumbs button{flex-basis:90px}
 .brand small,footer span:last-child{display:none}
}
@media(max-width:500px){
 .wrap{padding:0 15px}.modes button{font-size:12px;padding:7px 8px}
 .nav{gap:0}.nav span{min-width:43px;font-size:12px}
 .nav button{width:25px}.toolbar{gap:4px}
 .brand{gap:9px}.brand svg{width:24px;height:24px}.brandname{font-size:16px}
 .link{padding:7px 10px;font-size:12px;gap:6px}.tag{top:8px;font-size:10px;padding:3px 7px}
 .a{left:8px}.b{right:8px}.handle{width:35px;height:35px}
 #thumbs button{flex-basis:79px;font-size:11px}
 aside{padding-top:14px}.palette i{height:24px}
}
@media(max-width:370px){.nav span{display:none}.modes button{padding:7px 6px}}
@media(orientation:landscape) and (max-height:540px) and (min-width:570px){
 header{height:48px}main{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(210px,1fr);padding-top:10px;gap:20px}
 .toolbar{margin-bottom:8px}.nav span{display:none}.modes button{padding:6px;font-size:11px}
 aside{padding-top:8px}h1{font-size:26px}.palette span{font-size:10px}.palette i{height:18px}
}
.brandname{text-decoration:none;color:inherit}
.brandname:hover{text-decoration:underline}
:lang(en) .brandname{letter-spacing:0}
:lang(en) .palette span{white-space:normal;min-width:0;line-height:1.35}
:lang(en) #thumbs button{white-space:normal}
:lang(en) h1{font-size:clamp(24px,2.5vw,38px);letter-spacing:-.03em}
@media(max-width:520px){:lang(en) .toolbar{flex-wrap:wrap;gap:6px}:lang(en) .modes button{font-size:12px;padding:7px}:lang(en) .brand{gap:5px}:lang(en) .link{padding:6px}}
</style>
</head>
<body>
<div class="wrap">
<header>
 <div class="brand">
  <svg viewBox="0 0 28 28" aria-hidden="true"><path d="M2 2h24v24H2zm0 15h10V2m0 8h14M18 26V16h8"/></svg>
  <a class="brandname" id="home" href="index.html">四楼住宅</a><small>室内方案对照</small>
 </div>
 <a class="link" id="walk" href="B-Milano.html"><span id="enter">进入 B 版 3D 漫游</span> <svg width="15" height="15" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16 16 4M5 4h11v11"/></svg></a>
</header>
<main>
 <div class="left">
  <div class="toolbar">
   <div class="modes" role="group" aria-label="比较两版">
    <button data-mode="A" aria-pressed="false">A · 黑胡桃</button>
    <button data-mode="B" aria-pressed="true">B · 意式极简</button>
    <button data-mode="split" aria-pressed="false">拖动对比</button>
   </div>
   <div class="nav">
    <button id="prev" aria-label="上一视角"><svg width="18" height="18" viewBox="0 0 20 20"><path d="M13 3 6 10l7 7"/></svg></button>
    <span id="counter"></span>
    <button id="next" aria-label="下一视角"><svg width="18" height="18" viewBox="0 0 20 20"><path d="m7 3 7 7-7 7"/></svg></button>
   </div>
  </div>
  <figure id="stage" data-mode="B" aria-label="同一区域的两版效果图">
   <img id="old" alt=""><img id="new" alt="">
   <div class="comparison">
    <div class="tag a">A · 黑胡桃</div><div class="tag b">B · 意式极简</div>
    <input type="range" min="1" max="99" value="50" id="range" aria-label="A 版画面占比">
    <div class="line"><span class="handle"><svg width="25" height="22" viewBox="0 0 26 22"><path d="m9 7-4 4 4 4m8-8 4 4-4 4"/></svg></span></div>
   </div>
  </figure>
  <div class="jump"><select id="pick" aria-label="选择区域"></select><span id="viewHint">部分机位随家具位置调整</span></div>
  <nav id="thumbs" aria-label="选择房间或视角"></nav>
 </div>
 <aside>
  <div class="key">方案 B</div>
  <h1>意式极简</h1>
  <p class="subtitle">斜拼橡木与浅洞石</p>
  <div class="palette" aria-label="方案配色示意">
   <span><i style="--swatch:#765f4f"></i>烟熏橡木</span>
   <span><i style="--swatch:#dfd4c1"></i>浅洞石</span>
   <span><i style="--swatch:#c7bdaf"></i>米灰软包</span>
   <span><i style="--swatch:#3c3a36"></i>石墨色</span>
   <span><i style="--swatch:#543d31"></i>咖啡棕</span>
  </div>
  <article aria-live="polite" aria-atomic="true">
   <h2 id="label"></h2><p id="note"></p>
   <h3>设计取舍</h3><p id="trade"></p>
  </article>
 </aside>
</main>
<footer><span>概念方案。尺寸按现有户型建模，落地前需现场复尺并核对材料实样。</span><span>四楼住宅　 /　方案 A + B</span></footer>
</div>
<script>
const rooms=${JSON.stringify(rooms)};
const $=id=>document.getElementById(id);
const buttons=Array.from(document.querySelectorAll('.modes button'));
const thumbs=$('thumbs'), stage=$('stage'), range=$('range');
const pad=n=>String(n).padStart(2,'0');
const night={living:'evening',east:'listening',bay:'nightbay',kitchen:'supper'};
const params=new URLSearchParams(location.search);
const english=params.get('lang')==='en';
const text=(zh,en)=>english?en:zh;
const language=english?'?lang=en':'?lang=zh';
const select=q=>document.querySelector(q);
$('home').href='${web?'../../':'./index.html'}'+language;
if(english){
 document.documentElement.lang='en';
 document.title='Fourth floor · Compare interiors';
 $('pick').setAttribute('aria-label','Choose an area');
 $('viewHint').textContent='Some views shift with the furniture.';
 for(const [key,value] of Object.entries({'.brandname':'Fourth floor','.brand small':'Compare interiors','[data-mode="A"]':'A · Walnut','button[data-mode="B"]':'B · Italian','button[data-mode="split"]':'Compare','.tag.a':'A · Walnut','.tag.b':'B · Italian','aside h3':'Design choice','footer span':'Concept study. Verify dimensions on site and review finish samples before ordering.','footer span:last-child':'Fourth floor / A + B'}))select(key).textContent=value;
 for (const [q,name] of Object.entries({'#prev':'Previous view','#next':'Next view','#range':'Share of option A','#stage':'Same area in both designs','#thumbs':'Rooms and details','.palette':'Finishes','.modes':'Compare styles'}))select(q).setAttribute('aria-label',name);
 for(const room of rooms)[room.label,room.note,room.trade]=room.translation;
}
function details(room){
 const old=stage.dataset.mode==='A';
 const letter=old?'A':'B';
 const shades=old?
 [['#553424','黑胡桃','Walnut'],['#d3c9b6','亚麻','Linen'],['#8a9377','橄榄绿','Olive'],['#b6966b','藤编','Cane'],['#a48350','黄铜色','Brass']]:
 [['#765f4f','烟熏橡木','Smoked oak'],['#dfd4c1','浅洞石','Travertine'],['#c7bdaf','米灰软包','Linen'],['#3c3a36','石墨色','Graphite'],['#543d31','咖啡棕','Espresso']];
 select('.key').textContent=text('方案 ','Option ')+letter;
 select('aside h1').textContent=old?text('包豪斯','Bauhaus'):text('意式极简','Italian minimalism');
 select('.subtitle').textContent=old?text('黑胡桃与亚麻','Black walnut and linen'):text('斜拼橡木与浅洞石','Chevron oak and travertine');
 document.querySelectorAll('.palette span').forEach((s,i)=>{
  s.firstElementChild.style.setProperty('--swatch',shades[i][0]);s.lastChild.textContent=text(shades[i][1],shades[i][2]);
 });
 select('aside h3').textContent=old?text('与 B 版比较','Compared with B'):text('设计取舍','Design choice');
 $('note').textContent=old?text(room.original,room.originalEn):room.note;
 $('trade').textContent=old?room.note:room.trade;
 $('enter').textContent=english?'Open '+letter+' in 3D':'进入 '+letter+' 版 3D 漫游';
 $('walk').href=(old?'${web?'../walnut-house/':'A-Walnut.html'}':'B-Milano.html')+language+'#'+room.key+'-3d';
}
const requested=params.get('room')||'living';
const indexOf=key=>rooms.findIndex(r=>r.key===key);
let at=params.get('time')==='evening' && Object.hasOwn(night,requested)?indexOf(night[requested]):-1;
if(at<0)at=Math.max(0,indexOf(requested));
function split(){
 const x=Number(range.value);
 stage.style.setProperty('--split',x+'%');
 range.setAttribute('aria-valuetext',text('黑胡桃 '+x+'%，意式极简 '+(100-x)+'%','A '+x+'%, B '+(100-x)+'%'));
}
function mode(name){
 stage.dataset.mode=name;
 details(rooms[at]);
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===name)));
}
function show(index){
 at=(index+rooms.length)%rooms.length;
 const room=rooms[at];
 $('label').textContent=room.label;
 $('pick').selectedIndex=at;
 const key=Object.keys(night).find(k=>night[k]===room.key);
 const url=new URL(location.href);
 url.searchParams.set('room',key||room.key);
 url.searchParams.set('time',key?'evening':'day');
 try{history.replaceState(null,'',url)}catch{}
 const home=new URL($('home').href);
 home.searchParams.set('room',key||room.key);
 home.searchParams.set('time',key?'evening':'day');
 $('home').href=home.href;
 details(room);
 $('counter').textContent=pad(at+1)+' / '+pad(rooms.length);

 stage.style.aspectRatio=room.w+' / '+room.h;
 $('old').alt=text('A 黑胡桃 · ','A Walnut · ')+room.label;
 $('new').alt=text('B 意式极简 · ','B Italian · ')+room.label;
 $('new').src=room.b;
 $('old').src=room.a;
 for(let i=0;i<thumbs.children.length;i++)thumbs.children[i].setAttribute('aria-current',String(at===i));
 const item=thumbs.children[at];
 const d=item.getBoundingClientRect(),bar=thumbs.getBoundingClientRect();
 if(d.right>bar.right||d.left<bar.left)thumbs.scrollLeft+=(d.left+d.right-bar.left-bar.right)/2;
}
$('pick').onchange=()=>show($('pick').selectedIndex);
rooms.forEach((room,i)=>{
 $('pick').add(new Option(room.label,room.key));
 const btn=document.createElement('button');
 const image=new Image();
 image.alt='';image.loading='lazy';image.decoding='async';image.src=room.b;
 btn.append(image,document.createTextNode(room.label));
 btn.addEventListener('click',()=>show(i));
 thumbs.appendChild(btn);
});
buttons.forEach(b=>b.addEventListener('click',()=>mode(b.dataset.mode)));
range.addEventListener('input',split);
$('prev').addEventListener('click',()=>show(at-1));
$('next').addEventListener('click',()=>show(at+1));
document.addEventListener('keydown',e=>{
 if(e.target===range||e.target===$('pick')||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();show(at+(e.key==='ArrowLeft'?-1:1));
 }
});
if(rooms.length===1){document.querySelector('.nav').hidden=true;document.querySelector('.nav').style.display='none'}
split();show(at);
</script>
</body>
</html>`;
const output=resolve(web?'compare.html':process.argv[2]||'B-Compare.html');
writeFileSync(output,web?html.replaceAll('B-Milano.html','./index.html'):html);
console.log(rooms.length+' views ('+rooms.map(r=>r.key).join(', ')+') → '+output);
