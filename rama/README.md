# 罗摩 · 三维模型与内部展开图

[三维模型](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh) · [登陆罗摩](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=1) · [向深渊下降](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=descent) · [穿越北平原](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=crossing) · [冰封的柱面海](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=shore) · [罗摩的春天](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=spring) · [黎明](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=dawn) · [风暴过后](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=storm) · [柱面海之旅](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=voyage) · [罗摩的纽约](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=newYork) · [剖面标注](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&labels=1) · [章节导览](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&shot=03-16) · [罗摩的苏醒](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=wake) · [蜻蜓号](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=dragonfly#roam) · [整体白模](https://dolomitiaugust.github.io/personal-web-collection/rama/white.html?lang=zh) · [第一人称漫游](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh#roam) · [English](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=en) · [交互展开图](https://dolomitiaugust.github.io/personal-web-collection/rama/map.html?lang=zh) · [高清图版](rama-map.webp) · [建模坐标](map.json)

[![打开罗摩三维剖面，外壳切口内依次可见北平原、柱面海与南端碗壁。](cutaway.webp)](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh)

三维模型与展开图共用一套坐标。先从「剖面」看内壁如何卷成圆筒，再切到「中轴」，可以看见海水从脚下一直弯到头顶。转身能看到北端的三道扶梯和五层环台。「外壳」合上剖口，北端轴盘旁有三座气闸。「纽约岛」可以绕岛观察三组环城如何随海面弯曲。

拖动旋转，滚轮或双指缩放。放大后用右键、按住 Shift 拖动或用双指平移。双击或再点一次当前视角可复位。键盘聚焦画面后，用方向键旋转、加减键缩放、0 复位。需要 WebGL 2，无法启用时显示剖面静图。右上角可随时切到展开图。

## 第二阶段 · 整体白模

[在线查看白模](https://dolomitiaugust.github.io/personal-web-collection/rama/white.html?lang=zh) · [Blender 4.3 可编辑文件](white/Rama-White.blend)

沿轴线将罗摩分成两半，分别从切口看内部。纵剖 A 能看到纽约岛、巴黎、罗马、莫斯科、东京、阿尔法扶梯和南端主尖塔。纵剖 B 补齐伦敦、北京、另外两道扶梯和另三座副塔。选「外形」可合上船体，选「尺寸」可正投影对照外径与内径。拖动旋转，滚轮或双指缩放，双击复位。尺寸图中拖动可平移。

白模和漫游共用 `map.json` 的公里坐标。白模用简化的实体检验体量，岛城省略管线和逐级踏步。尺寸图的 50 公里量到两个端面，北端气闸另向外凸出约 4.5 米。北平原内径按 16 公里，南平原随崖高收窄。两段平原暂按各 15 公里处理。端壁曲率、尖塔高度和城市落点仍为推定。

Blender 中以米为单位，含「纵向剖面」与「完整船体」两个正交场景。两个场景共用 59 个独立网格。在剖面场景中启用「可拆上壳」集合，即可显示另一半。网页直接从参数生成几何，不会请求 Blender 文件。

## 第三阶段 · 南北两极

[北极全景](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=north#roam) · [阿尔法气闸](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=alpha#roam) · [北端出口](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=threshold#roam) · [第一环台](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=stairs#roam) · [南极全景](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=south#roam) · [大角近旁](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=horn#roam) · [放电瞬间](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=discharge#roam)

**北极**沿着气闸、直梯、环台和大扶梯向外展开。在「阿尔法气闸」按住 W 前进，转筒会随位置转过半圈，后退也能原路返回。走过前三道气闸是 [500 米长廊](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=gallery#roam)，两侧壁龛没有点亮，单侧墙上有两道约 1 厘米宽的槽。再过三道气闸和一段短廊，便能望进圆筒。离开出口平台后可以悬浮，用 E 和 Q 调整到轴线的距离。贝塔、伽马两个出口保持关闭。

- 依据[中央圆盘与气闸](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#04-13)及 [04-15 的场记](https://github.com/DolomitiAugust/library/blob/main/rama/01-rendezvous-with-rama/chapter-04-script.md)，直径约 100 米的圆盘周围有三座直径约 10 米的气闸碉堡。修正了旧版约 82 米的直径。气闸中心距轴约 58 米，三者相距约 100 米，参照 [08-13](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#08-13)。
- [转筒和通道](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#07-10)的次序与长廊长度按分镜处理。每个转筒占长 6 米，长廊净截面最大宽 6 米、高 5.4 米，短廊和出口平台各长 8 米，均为建模估值。长廊本身占满名义端盖厚度，内侧气闸和平台向内腔伸出。护栏、照明与联动机构属于漫游设计，未模拟气压。
- 从[直梯](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#10-22)到[第一圈平台](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#10-24)，按第 700 级离梯脚约 50 米推定每架约 750 根横档。再往下是相隔 120° 的三道大扶梯，经过五圈平台。可从「第一环台」仰看直梯，从[北端大扶梯](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=descent#roam)俯瞰北平原。自由漫游可用升降键沿壁观察。选择「开始下降」可看到第一人称攀爬动作。

**南极**的外端面平整，内部没有扶梯。[09-09](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#09-09)和 [18-35](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#18-35)描绘了一根数公里长的大角，四周有六根小角。大角沿轴线向北伸出，小角沿碗壁法线倾斜。沿用白模的估值，大角长 5 公里，小角各长 2.35 公里，根部距轴 3.34 公里。[26-20](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#26-20)把大角描述为五公里还多，小角约为其一半。两极模型保留第三阶段近似值。纵向棱槽、六瓣支撑、分层基座和金属颜色均为推演。

「放电瞬间」把[分镜表](https://github.com/DolomitiAugust/library/blob/main/rama/01-rendezvous-with-rama/storyboard.md)中 27-02 的刷状电光和 27-04 的六道分叉合在同一个三维定格中。切换到其他地点可恢复常态。电弧、尖角的用途和受力均未作物理模拟。两极的精细结构保留在网页中，Blender 文件维持适于编辑的简化白模。

## 第四阶段 · 平原与柱面海

从[北岸平台](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=shore#roam)看出去，面前的队员高 1.85 米，最近的岛墙在约 3.5 公里外。把视线沿海面向两侧移，水会顺着内壁一直弯到头顶。[小筏正上方](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#22-42)约 16 公里处，还是这片海。

| 观察点 | 现场尺度 |
| --- | --- |
| [北崖下方](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=blue#roam) · [南岸黑崖](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=cliffs#roam) | 两个视点都离岸 40 米。北崖高 50 米，能看清贴壁窄梯和梯脚的小筏。换到南岸，头顶是 [500 米高的黑墙](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#23-44)。也可从[崖顶](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=plateau#roam)俯瞰。 |
| [北岸窄梯](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=steps#roam) · [决心号](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=raft#roam) | 从梯口按住 W，约 51 秒可走到水边。依照 [15-27](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#15-27) 将无扶手的窄梯延伸到水下。梯宽暂取 1.6 米，每步落差 20 厘米，进深 32 厘米，水边一级加宽供停靠。 |
| [北平原上空](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=plain#roam) · [直谷边缘](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=valley#roam) · [谷底](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=floor#roam) | 两岸各三道[直谷](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#13-11)，每道约长 10 公里、宽 100 米、深 40 米。沿谷底走完一条，以每秒 1.6 米计约需 1 小时 44 分钟。底面依照 [18-22](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#18-22) 做成透光材质。 |
| [柱面海](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=sea#roam) | 沿长轴量，海宽 10 公里。沿内壁绕行，水面一圈约 50.58 公里。水面半径为 8.05 公里，从这里能看到纽约岛的长轴沿海面向上弯曲。 |

采用第 22 章试航前的海色与风浪。[海冰消融后](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#21-56)，水色转为豌豆绿。[决心号](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#22-09)用六只带橙色箍的浅色桶垫起金属网，装有舷外电机、电池和桨。筏子系在北岸，不能驾驶。白浪与倒影随视线和时间变化。第二十一阶段加入近岸波浪和航行时的随浪起伏，漫游碰撞仍取平均水位。

[北平原](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#21-46)的蓝金色块和[南平原](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#26-14)的浅色弧线都贴在地表，近看没有拼缝。[城镇间的两条细线](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#09-16)保留为地表痕迹。绕过北侧直谷的路线、地块划分、小筏尺寸、服装和队员站位均为推定。平原和海面每圈至少细分为 1,536 段，圆弧与弦的最大高差约 1.7 厘米，靠近端碗的最后 200 米渐变衔接原有网格。

## 第五阶段 · 六座城市与纽约岛

[第九章](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#09-15)中，探险队给六座城起了地球上的名字。纽约岛另在柱面海中央。在「前往」中选一座城，再打开同一菜单可切换「俯瞰」和「回到街面」。也可在展开图上点地名，选「进入街面」。巴黎和伦敦的建筑有分镜依据，位置为估计。其余四城沿用图上的菱形点位，南北归属也未确定。

| 街面与空中入口 | 识别特征 | 依据 |
| --- | --- | --- |
| [巴黎](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=paris#roam) · [俯瞰](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=paris-air#roam) | 324 栋灰色方楼沿棋盘街道排列。楼高 35 米，墙脚收圆。楼数、间距和圆角半径为估值。 | [14-09](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#14-09) |
| [伦敦](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=london#roam) · [俯瞰](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=london-air#roam) | 圆筒之间架有弯管。五根管道在低矮的圆形建筑前转弯汇入，探险队推测它可能是泵站。 | [16-23](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#16-23) |
| [罗马](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=rome#roam) · [俯瞰](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=rome-air#roam) | 三组扇形台地逐级抬高，三道缺口通向中间的空庭。 | 建筑与位置均为推演 |
| [北京](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=beijing#roam) · [俯瞰](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=beijing-air#roam) | 三排狭长的建筑沿中轴展开，两道横街直通两侧平原。 | 建筑与位置均为推演 |
| [莫斯科](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=moscow#roam) · [俯瞰](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=moscow-air#roam) | 六座主穹顶沿长街相对排列，弧形管道跨过街道。 | 建筑与位置均为推演 |
| [东京](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=tokyo#roam) · [俯瞰](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=tokyo-air#roam) | 高低不同的双峰塔沿斜面收顶，高架桥在塔间穿过。 | 建筑与位置均为推演 |

**纽约岛**约长 10 公里、宽 3 公里。[从上空看](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=new-york-air#roam)，三组相同的建筑群沿柱面排列，每组分成三部分。[走进环街](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=new-york#roam)，能看到金色路面、蓝灰色塔身和两位穿救生衣的队员。[弯街之间的短路](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#23-26)穿过弧墙的缺口。沿[南部广场](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=plaza#roam)走向岛的两端，空地边缘有[半圆顶的封闭建筑](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#23-48)。建筑功能未确认。

从[码头外梯](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=pier#roam)可沿墙上行到[北堤入口](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=quay#roam)。下到街面后直走，穿过第一圈弧墙，左转沿弯道经过六组管桥。到环街对面，从缺口向南穿出，登上[南堤](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=southquay#roam)可远望黑崖。两座堤顶之间按这条路线约 4 公里，以每秒 1.6 米走约需 42 分钟。堤顶宽 10 米，内侧台阶与蓝色坡道并排，向街面下降 20 米。外梯 425 级、南北内梯各 100 级是按模型高差与每级 20 厘米推算的。

队员身高 1.85 米，用于比较近处的人与远处的建筑。城间道路、照明、管桥与队员位置均为设计推演。模型只开放街道、广场和建筑外部。网页精模与白模共用位置和单位，白模省略小型附属设施和逐级踏步。

## 第六阶段 · 光照与罗摩的苏醒

[从中轴观看苏醒](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=wake)约需 25 秒。初次加载较慢时会等画面绘制完成，确保每一幕都能看到。点右上角的日出图标可播放、暂停、拖动时间或直接选一幕。中轴、纽约岛和漫游共用这条时间线。系统开启「减少动态效果」时，演示链接停在黎明，可以手动选看。切到剖面和外壳时暂停演示，恢复展示用光。

| 时刻与观察点 | 画面与分镜依据 |
|---|---|
| [冰封 · 探照灯旁](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=lamps&light=ice#roam) | 阿尔法出口旁的两台[探照灯](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#17-13)照向柱面海。漫游时头灯只照亮近处。 |
| [破冰 · 海面上空](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=icefield&light=breakup#roam) | [冰盖在黑暗中破裂](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#17-21)，光斑下能看到裂缝、水面和浪沫。 |
| [黎明 · 中轴](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=dawn) | [不到一秒的黎明](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#17-53)照亮整艘船。[六道长约 10 公里的灯谷](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#18-23)朝对面筒壁射出蓝白色扇形光束。 |
| [起雾 · 中轴远望](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=eye&light=mist#roam) | [雾柱](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#18-55)从海面升起，顶部沿旋转方向弯曲。 |
| [云筒 · 中轴](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=cloud) | [风暴之后](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#21-05)，云层在中轴四周合拢成直径约 5 至 6 公里的空心筒，光线转暖。 |
| [白昼 · 北岸平台](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day#roam) | 云雾散去，露出[绿色的海水与蓝金色平原](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#21-46)。 |

演示压缩了故事中的时间。分镜没有写明六道灯谷逐条点亮的顺序，这里让它们同时亮起。探照灯的位置、光色与天气过渡为视觉推演。破冰时可看到与第十三阶段相同的三维冰板。大范围冰裂、浪沫及云雾由着色器生成，海面的碰撞高度保持不变。

### 观察位置与比例

[中轴](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&view=axis)、[纽约岛](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&view=island)和漫游共用直线透视。默认对角视场最多 90°，16∶9 时水平约 82°、垂直约 52°，竖屏垂直视场最多 74°。这是平面屏幕上对人眼正前方视野的近似，周边景物需转头观察。滚轮放大中轴和岛景时缩小视场，漫游时滚轮移动身体。

中轴处没有自然的上下方向，用阿尔法一侧的灯谷标定下方。离开轴线后，头顶朝向中轴。纽约岛在宽屏上横向展开，竖屏沿岛的长轴望去。取景只改变观察位置和朝向，船体保持长 50 公里、外径 20 公里，纽约岛沿曲面量约 10 × 3 公里。

## 第七阶段 · 自转与物理系统

从[外壳](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&view=exterior)看，罗摩以星空为背景，[每 240 秒转一圈](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#04-03)。在[中轴](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&view=axis)点「观察自转」，视线对准北端至南端的轴线，看六道灯谷和陆地缓慢转过。再点一次可暂停。开启「减少动态效果」时，两处都要手动开始。漫游时观察者与船体共转，脚下的地面保持稳定。

### 试一下同样的一跳

在[北岸平台](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=shore#roam)站定，按空格或点「跳跃」。再去[第一环台](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=leap#roam)，原地重复一次。下表用相同的起跳速度 2.35 米/秒计算，忽略空气阻力。向前跳时会保留步速，可能越过平台。按 E 或 Q 可以接管长时间的下落。

| 起跳地点 | 离轴半径 | 当地重力 | 上升高度 | 滞空时间 | 随转方向的落点偏移 |
|---|---:|---:|---:|---:|---:|
| 北岸平台 | 8 公里 | 0.559 g | 0.50 米 | 0.86 秒 | 约 1.5 厘米 |
| 第一环台 | 约 796 米 | 0.056 g | 5.03 米 | 8.53 秒 | 约 1.51 米 |

- [中轴失重](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=zero#roam)从轴线上静止出发。轻按 W，松开后会继续飘。WASD、E 和 Q 施加推力，空格或「制动」消去相对速度。可横穿中轴。参考 [08-25](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#08-25) 与 [25-21](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#25-21)。
- [第五环台的瀑布](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=waterfall&light=cloud#roam)从云底向外落，逐渐落后于转动的筒壁。与向轴心起跳的人相比，水的偏转方向相反。依据 [21-47](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#21-47) 至 [21-54](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#21-54)，云底位置与出流速度为建模估计。主水束从离轴 3.07 公里处以每秒 71 米流出，沿壁偏移约 6.5 公里。水束按弹道推进，水雾、飞沫为视觉模拟。

旋转正向按三维模型的北端到南端为 +X，采用右手定则，与[雾柱的弯向](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#18-58)和[扶梯的位移](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#10-26)一致。对静止于船体的物体，重力读数为 ω²r / 9.80665，r 用米，ω 为 2π / 240 弧度每秒。自由运动时先换算到惯性系，再把位置和速度变回共转系，因而包含科里奥利偏转。普通漫游的升降仍有悬停辅助。

### 骑上蜻蜓号

[沿中轴起飞](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=dragonfly#roam) · [阿尔法试飞](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=fly-test#roam) · [飞越柱面海](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=fly-sea#roam) · [接近大角](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=fly-horn#roam)

选「前往」可以切换起点。相机位于座椅上，拖动只转头，可以低头看踏板或侧看薄膜机翼。按 W 开始持续蹬踏，S 停蹬滑行，A、D 转向，E、Q 调整俯仰，按住 Shift 加速。空格可起飞、暂停和继续，R 重置当前起点。触屏用左侧摇杆前推蹬踏、后拉滑行、左右转向，推满加速，右手控制升降与暂停。

运动参照[中轴悬停](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#25-25)、[试飞](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#25-29)、[越海](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#26-10)和[接近大角](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#26-22)。巡航约 20 公里/小时，冲刺约 30 公里/小时。离轴越远，停蹬后越容易下沉。升力随相对气流速度的平方增大，承载上限按[平原重量的一半](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#25-26)推定。操纵响应、空气阻力与配平采用简化模型。

[蜻蜓号的座椅、操纵杆、风向带和尾舵](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#25-07)参照第二十五章绘本，翼展暂取 13.2 米。以驾驶员视点为中心，沿整段路径扫过半径 7 米的球，覆盖翼尖和尾舵。接近实体时会提前停住，留出转向余量。失重漂浮时保护半径为 1.8 米，地面行走与跳跃使用随当地重力方向转动的人体碰撞盒。

## 第八阶段 · 交互式展示

[剖面标注](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&labels=1) · [北端圆盘](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&shot=04-16) · [阿尔法手轮](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&shot=05-12) · [横弯的瀑布](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&shot=21-48) · [纽约岛的三座环城](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&shot=22-56) · [飞越柱面海](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&shot=26-07)

**导览 → 结构** 收录 13 个地点。选一个地点可以直接在白昼进入漫游。也可以点「剖面标注」，转动或放大船体，点选引线旁的名称查看说明。标注锚定在模型上，会随镜头移动。剖口外被船壳挡住的地标、随剖面移走的城市，以及画面太挤时让出的标注，仍可从列表进入。点击底部「收起标注」恢复干净的剖面。

**导览 → 章节** 从插画阅读页已经发布的前 27 章里，选出 22 章的 35 个场景，范围从初见船身到南极放电。第 1、2、6、11、20 章没有单独安排机位。每一项按分镜号定位，带出观察方向、漫游落点或对应时段。用左右箭头逐场切换，「看插画」在新标签页打开对应画幅。点标题折叠说明，关闭说明仍可自由观察。手动切换视角、漫游起点或光照后退出章节导览。

第四章与第五章沿用五十公里船身上的同一套北端几何。镜头依次靠近直径一百米的圆盘和阿尔法气闸的手轮。拖动可沿有限弧线环视，滚轮或双指缩放，双击复位，点「外壳」退回全景。手轮与六条指槽的细部尺寸为推定，手轮仅作静态展示。第七章可从气闸内开始穿行。

复制地址栏即可分享场景。比如 [第 21 章的第一个场景](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&chapter=21) 使用 `chapter=21`，指定 [第 48 幅](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&shot=21-48) 则用 `shot=21-48`。链接恢复所选预设，不记录个人在场景中的移动轨迹。

## 第九阶段 · 登陆罗摩

[从太空接近](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=1) · [阿尔法气闸内](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=airlock) · [五百米长廊](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=gallery) · [北极出口](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=exit) · [掷出照明弹](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=flare)

在剖面下方点「登陆罗摩」。从距北端约 280 公里处接近，跟随船体同步自转，越过直径 100 米的圆盘，停在阿尔法气闸前。外门沿弧形舱壁滑开，短暂暗场后，视线转向船内。穿过三道转筒，在头灯下走完五百米长廊，再穿过三道转筒抵达平台。

- **接管**　在画面上拖动可暂停环顾，滚轮或双指缩放，双击复位。进度条支持前后定位。点播放或在画面上按空格继续，右上角的关闭按钮和 Esc 都能返回剖面。系统开启「减少动态效果」时，直接链接会停在起始帧，播放时保留手动环顾。
- **漫游**　在太空中选择「舱内漫游」可直接从阿尔法入口开始。在舱内选择「自由漫游」或按移动键会接管当前位置和朝向。自行走到出口平台也能从投掷点切回照明弹场景。与普通漫游一样，地址栏只保存邻近的预设落点。
- **投掷**　画面会停在黑暗的出口。点「掷出照明弹」或按空格。冷白的光短暂照出北端环台、扶梯、平原和柱面海的冰带，南端仍在暗处。光熄灭后可选「开始下降」、再掷一次，或点播放重走全程。漫游时可用「苏醒」调节时间。

从开始到平台约 86.5 秒，投掷段约 20 秒，不计等候和低帧率延长的时间。船体、长廊、环台均保持原模型的尺度。接近和长廊中段压缩了时间，穿过转筒时速度约为每秒 1.6 米。弧门的回缩量、舱内外衔接和镜头轨迹属于展示设计，外门与第一道转筒之间采用转场。照明弹投出速度取每秒 20 米，将约两分钟的等待压缩为约五秒，在距平台约 2.4 公里处点亮。亮度和燃烧时间是视觉推演。参照[第 4 章的北端盘](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#04-13)、[外门](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#05-30)、[转筒](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#07-10)和[第 8 章的照明弹](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#08-16)。

## 第十阶段 · 向深渊下降

[从阿尔法出发](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=descent) · [直梯](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=ladder) · [第一段扶手](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=rail) · [第五段扶手](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=fifth) · [最后一公里](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=steps) · [抵达北平原](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=plain)

照明弹熄灭后，点「开始下降 ↓」。先离开阿尔法平台，绕过舱底，抓住直梯。前方队友的头灯照亮一小段路。沿梯向外移动，脚下的重量随离轴距离增加。在第一环台转身，坐上扶手，经过其余四圈环台。距平原约一公里时离开扶手，一步跨两级。到达梯脚后走出约 32 米，回望中轴处的灯光。

| 操作 | 效果 |
|---|---|
| 点「自动」 | 依次切换实时、快进、自动。按住 W 可暂时快进。 |
| 按住画面下方的制动按钮或 S 键 | 逐渐减速，短按后松开恢复速度。完全停住后，点「继续下降」或按空格。 |
| 拖动画面或时间线 | 暂停环顾或定位，点播放继续。双击画面复位视线。 |
| 点「自由漫游」 | 从当前位置接管。离开扶手时按站立身高检查净空，必要时向中轴抬高视点。可在「前往」里重访北平原梯脚。 |

沿模型走过约 10.06 公里，其中包含向船内伸展的弧形坡道。北平原到旋转轴的直线距离仍为 8 公里。全程按自动速度约 3 分 53 秒，实时约 35 分 16 秒，快进约 58 秒。慢帧会延长播放时间。自动模式加快长距离路段，靠近环台时放慢，左上角显示时间倍率。开启系统的减少动态效果后，从链接进入时先暂停。

- **原著与路线**　[第 700 级](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#10-22)、[第一环台](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#10-24)、[用手刹车](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#10-31)和[一公里滑行](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#10-33)取自首次试探。第十章的队伍在第二环台折返。为便于连续体验，这里衔接第十二章的正式下降，包含[第五环台](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#12-08)、[最后一公里](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#12-16)和[平原](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#12-18)，省略中间的返程与准备。
- **重力与动作**　按 240 秒自转周期和现有环台半径计算，第一、第二、第五环台和北平原约为 0.056、0.130、0.280、0.559 g。第二环台沿用模型半径 1.86 公里，读数稍高于原著约十分之一的估算。直梯松握时的侧偏按旋转坐标系计算，下移节奏、手脚衔接和握力为动作设计。滑行速度按自转势能差估算，加入限速和进站制动，第一段实时约 93 秒。
- **画面**　第一人称手套与靴子沿直梯、扶手及末段地面定位。环台转移时收起近身模型。队友姿态、头灯散射和暗适应为视觉模拟，远处轮廓适度提亮。漫游接管后结束队伍动画。

## 第十一阶段 · 穿越北平原与无门之城

[从梯脚出发](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=crossing) · [直谷边缘](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=valley) · [系绳下降](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=rappel) · [触摸谷底](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=sample) · [敲击试验](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=hammer) · [沿绳攀回](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=ascent) · [抵达巴黎](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=paris) · [无门之城](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=avenue) · [街心细槽](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=groove) · [触摸墙面](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=wall)

在北平原梯脚点「前往巴黎 →」。沿着中轴探照灯投下的光斑，跟在波瑞斯和乔身后，向右绕到直谷。两人留在坡顶拉住安全绳，你沿斜壁下到谷底。蹲下摸一摸乳白色的表面，用地质锤敲两次，抬头看绳索另一端，再沿中线望向远处。爬回平原后向东折返，走进巴黎，沿着靴尖旁的一条支槽找到密封的墙。

- 全程约 10.01 公里。自动约 4 分 36 秒，实时约 1 小时 47 分钟，快进约 69 秒。长路压缩时间，靠近坡沿和建筑时逐渐减速。帧率较低时播放会延长。开启系统的减少动态效果后，直接打开链接会先暂停。
- 空格暂停或继续，按住 W 快进，按住 S 减速至停下。拖动画面环顾，双击回正。拖动时间线可以定位，触摸和敲击时可用画面下方短暂出现的按钮重看动作。右上角的扬声器可开启脚步、装备摩擦、呼吸、绳索和钢锤声，默认静音。音效在浏览器内合成，没有音乐或音频下载。
- 选「自由漫游」从当前镜头接管，结束队员和随行动作。在谷底站起时会缓慢抬高视点。在陡坡上切换会移至刚好容纳站姿的悬空位置，仍可升降和转身。可用「前往」里的「直谷边缘」「谷底」和「巴黎」重访。
- [直谷的断面](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#13-10)按长约 10 公里、宽 100 米、深 40 米、坡度约 60° 建模。谷底的触感和[两次敲击](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#13-20)用动作和声音表现。绳索沿圆角绕过坡沿，握力、回弹与步态是动画估计。
- [巴黎的方楼](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#14-11)高 35 米，街道[槽口宽 5 厘米](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#14-14)。分支延伸至墙根，槽深约 32 毫米、墙脚圆角半径 23 厘米为建模估值。直谷、巴黎沿用展开图的推定位置。步行距离和用时是这条模型路线的测算值。

## 第十二阶段 · 世界尽头，冰封的柱面海

[随劳拉出发](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=shore) · [北岸断崖](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=brink) · [冰上巨影](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=shadows) · [弯向头顶的海](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=curve) · [望远镜里的纽约](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=scope) · [发现窄梯](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=cliff) · [沿崖下降](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=stair) · [踏上冰面](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=ice) · [凿冰取样](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=chip) · [瓶里的融水](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=vial) · [第一缕风](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=breeze)

在巴黎的墙前点「前往柱面海 →」。短暂转场后，从劳拉的视角跟随彼得和波瑞斯抵达北岸。先往下看，试着抬手。再顺着海面望向头顶，等中轴探照灯扫过纽约岛。沿崖向东找到窄梯，独自下到冰面，凿取冰样。返程时可以留意手套边的微尘和队员的衣角。

- **旅程**　原著第十五章换了一支队伍，从基地出发，途中休息半小时，约三小时抵达海岸。这里略去前半程，在推定的巴黎南侧接入。走到北崖约 6.5 公里，加上沿崖、上下阶梯、取样和一小段返程，模型路线约 7.11 公里。自动约 3 分 52 秒，实时约 1 小时 16 分 25 秒，快进约 58 秒。长距离路段压缩时间，慢帧会延长播放。
- **观察**　[冰上巨影](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#15-12)由中轴附近的灯位、队员姿势和半径 8.05 公里的柱面计算。崖顶观察可切换原视角、望远镜和抬手动作。[纽约岛](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#15-18)最近的岛墙约在 3.5 公里外。望远镜自动放大，巨影最高 18 倍，岛城最高 6 倍，窄屏会自动降低倍率。系统开启减少动态效果时，直接打开链接先暂停，须手动开镜。
- **近看**　[无护栏的窄梯](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#15-27)沿用模型的 250 级，每级高约 20 厘米，宽约 1.6 米。北崖 50 米，南崖 500 米。到达冰面后可观察靴底、气泡、[冰样](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#15-32)和融水。暂停取样时点「重新取样」重播。脚步、冰裂、落瓶和[风声](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#15-47)均由浏览器合成，默认关闭。
- **接管**　拖动画面可停下环顾，双击回正。选择「自由漫游」保留位置、朝向和冰面状态，蹲姿切换为站姿，并恢复完整漫游场景。窄梯踏步、岛城管线与罐体、服装、手势、反光和融化速度为建模推演。裂纹、取样凹痕和靴底倒影用材质表现，冰层仍能承重。

## 第十三阶段 · 罗摩的春天

[阿尔法营地](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=spring) · [地球来电](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=warning) · [午夜值守](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=watch) · [海边的巨响](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=shock) · [沿岸追光](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=sweep) · [冰盖断裂](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=fracture) · [冰门升起](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=door) · [冰下涌浪](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=surge) · [迟来的春天](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=pack) · [撤离北平原](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=retreat) · [头灯](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=lightsUp) · [第三层平台](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=oxygen) · [人员集结](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=muster) · [阿尔法直梯](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=vertical) · [天亮了](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=daybreak)

在「第一缕风」结束时点「前往阿尔法营地 →」。这次从诺顿的视角守夜。先看风向袋和四公里外的灯。午夜的巨响过后，跟着探照灯望向柱面海。最后一个离开平原，沿五段扶梯回到直梯。数到第 1250 根横档，光从背后照了过来。

- **营地**　[铺盖、折叠椅、发电机](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#16-08)与两名队员分列两侧。手持终端显示的 [200 公里每小时](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#16-26) 是预报警告。营地位置、布置、仪表与动作是推演。环境音默认关闭，点右上角喇叭可听风声、冰裂、脚步和呼吸，天亮时声音收住。
- **破冰**　[灯光扫过四分之一圈](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#17-13)，照见[宽约 250 米的冰板](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#17-19)翘起、滑落和[扩散的浪峰](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#17-21)。视点始终在营地，距破冰处约 21.24 公里。望远镜自动放大，宽屏最高 52 倍，窄屏按画幅降低倍率。可切回原视角，暂停后点「重看破冰」。破冰方位、冰厚与运动均为推演。局部用 272 块三维冰体、飞溅水滴与三道浪峰表现，远处冰层用材质表现。浮力、撞击和涌浪作了简化。
- **撤离**　踏上五段扶梯后，能看到[走在前面的头灯](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#17-40)。在[距中轴约 3 公里的第三层平台](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#17-43)穿戴供氧装备。最后沿直梯保持[约 20 米的间隔](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#17-49)。为兼顾[下降](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#10-22)和[返程计数](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#17-52)，在原有 750 根主横档之间推定有 749 根细横档，返程两种都计数，梯长与船体尺寸保持不变。[黎明](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#17-54)在 0.74 秒内到来，视线停在双手之间。
- **时间**　路线约 9.90 公里，自动约 4 分 48 秒，快进约 1 分 12 秒。实时模式按模型行进速度计约 4 小时 30 分 13 秒，包含一小时及半小时的两次休整。守夜和海面平息仍是节选。慢帧会延长播放。系统开启减少动态效果时，直接打开链接先暂停，关闭自动望远镜和闪光，亮度缓变。
- **接管**　拖动环顾，双击回正。点「自由漫游」可就地转身，姿势调整到可通行的位置。营地按接管时的队员姿态保留碰撞范围，返程时细横档也会留在梯上。接近破冰处时，动态冰体在 2.55 至 1.85 公里之间逐渐隐去，漫游沿用原海面碰撞高度。接管位置和动作只在当前页面保留。

## 第十四阶段 · 黎明

[睁开眼睛](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=dawn) · [第一眼](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=glimpse) · [松开手指](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=fingers) · [固定索](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=tether) · [扣住横档](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=latch) · [梯上点名](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=rollcall) · [回头](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=turn) · [蓝色的早晨](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=panorama) · [六条太阳](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=suns) · [脚下的扶梯](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=overhang) · [最后一段直梯](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=finalClimb) · [松手](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=lip) · [漂向平台](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=drift) · [再回头看一眼](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=thresholdView) · [海上起雾](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=vapour) · [罗摩的信风](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=winds)

第十三阶段结束时点「继续 · 黎明 →」。镜头留在第 1250 根横档上。第一次回头，蓝光只出现几秒。听见搭钩扣牢后，抬头看一眼前面的队员。第二次回望，视线在南极上停留约 14 秒。试着沿岛边的浮冰追出一整圈海岸，再顺着靴尖看向八公里外的北平原。

- **直梯**　[松开右手](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#18-08)，从腰间提起固定索，把[搭钩](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#18-11)扣在眼前的横档上。队员以约 20 米的间隔攀登。右上角的喇叭可开启呼吸、锁扣和手套碰触金属的声音。点名用通信声示意。开场压缩了闭眼等待的时间，眼睛适应蓝光的过程是视觉推演。
- **回望**　[两岸各有三条直谷](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#18-22)，每条约长 10 公里。光在空气中散射，穿过轴线照向对面的平原。南端巨角、六座城市、纽约岛和海岸沿用原模型的位置与尺寸。视点绕右肩小幅探出，船体保持原方向。停下拖动可以环顾，双击回正。
- **近轴漂移**　[最后一段攀登](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#18-50)从距中轴约 184 米处开始。模型保留前两次攀登使用的梯长和主横档位置，视点升高约 119.8 米。脱离直梯后，按自转参考系中的惯性轨迹漂行约 16 秒，绕过平台下沿，回到北端入口。推离、转向和减速是按现有门洞与人体通行间距设计的动作。全程视点沿路线前进约 186 米。自动约 3 分 33 秒，快进约 53 秒，实时约 6 分 43 秒，慢帧会延长播放。
- **信风**　从[门内回望](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#18-53)，能看到[雾尖向自转方向偏斜](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#18-58)。近看时，望远镜先对准纽约岛北侧的第一缕雾，再逐渐展开到整圈海。雾柱位置、密度、形态和生长速度为体积渲染推演。中轴、纽约岛和漫游视角共享空气散射、金属反光和按投影大小切换的城市远景。远景简化只在绘制时生效，碰撞检测始终使用精模。
- **操作**　直接打开链接时，系统的「减少动态效果」设置会暂停开场，关闭自动眨眼和望远镜放大。可拖动进度条、暂停后重看搭钩或起雾，随时点「自由漫游」从当前视点接管。移动时可能因碰撞间距微调站位。再次打开漫游链接时会回到附近的固定落点。

## 第十五阶段 · 风暴过后

[四十八小时后](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=storm) · [空心云筒](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=cloudTube) · [重返直梯](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=returnRail) · [第二次读数](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=airTest) · [滑入云层](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=cloudDive) · [雾中急停](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=whiteout) · [回望队友](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=lookBack) · [听](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=hush) · [穿出云底](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=breakCloud) · [第五环台](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=terrace) · [从云端看起](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=cataract) · [横弯的瀑布](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=waterArc) · [绿色的柱面海](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=greenSea)

在「黎明」的结尾点「继续 · 风暴过后 →」。四十八小时后，阿尔法最后一道旋转气闸再次打开。从乔·卡尔弗特的视点出发，梅瑟在前，迈伦中士在后。穿云时不妨打开右上角的声音。先听一听，等脚下的平原重现，再找出声音的来处。

- **从气闸到第一环台**　[中轴附近的云筒](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#21-08)内径约 5 至 6 公里，只有远端的南极尖峰还在视野里。沿同一架直梯下到第一环台。梅瑟复核空气时，访客手中的表针也两次越过一半。分镜中的[氧气比例](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#21-22)对应低气压环境。让乔同时拿起一块表、指针的具体位置和仪表外形是为第一人称视角补充的细节。
- **穿云**　沿扶手进入云层，长按屏幕上的刹车键或 S 键 可减速至停止。急停后，前后两人重新拉开距离，回头看一眼迈伦的黄色背包。[十米外的人影](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#21-35)用实际视线距离计算衰减，手套和扶手仍然清楚。云层随时间移动，浓雾、湿金属、面罩水珠和云影使用程序渲染。队员间距与停顿时间做了调整，保留制动间隙。
- **第五环台**　穿出云底后，先看北平原，再走到环台前沿。沿[几公里外的瀑布](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#21-48)从云底追到筒壁。主水束按 240 秒自转周期计算，反弹的 3,200 条水滴轨迹各自与端碗或平原相交。出水高度、流速、喷雾、泡沫、湿地反光和云影均为推演。最后顺着岛岸看向[豌豆绿色的柱面海](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#21-56)。望远镜只改变视场，视点始终留在环台上。
- **操作**　自动约 6 分钟，快进约 90 秒，实时约 21 分 30 秒。实时模式还原行进速度，保留编排过的停顿时间。慢帧会延长播放。拖动可暂停环顾，双击回正，进度条可重看任一段。启用系统「减少动态效果」时，直接打开链接会暂停，自动放大改为手动。点「自由漫游」能从当前位置接管，视线和云层时刻保留，从坐姿站起时会让开扶手。重新加载漫游链接会回到相邻的固定落点。

## 第十六阶段 · 柱面海之旅

[北岸窄梯](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=voyage) · [第一次试航](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=seaTrial) · [回转](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=turnAtMark) · [回看尾浪](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=wake) · [天亮出航](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=castOff) · [回望北岸](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=northAstern) · [两侧的海](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=waterArch) · [头顶的海](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=overhead) · [一勺绿水](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=greenWater) · [三个三](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=nineSectors) · [靠岸](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=berthing) · [系缆](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=moored) · [踏上码头](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=landfall) · [登堤](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=dykeStairs) · [直直地看](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=axialSea) · [仪表先行](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=firstReading) · [拍摄全景](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=skyline) · [招手](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=beckon)

在「风暴过后」结尾选「继续 · 柱面海之旅 →」。从窄梯看一眼六只空桶拼成的「决心」号。打开声音，登筏后回头看掌舵的露比，能听到身后的马达和贴着桶边的水声。

- **沿崖试航**　吉米坐在右前方，彼得、波瑞斯和露比占据另外三席。离开梯脚转到测速段，单程 500 米，直航每小时 12 公里。两段各 150 秒，回转按 30 秒估算，[过起点至返回](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#22-26)共 5 分 30 秒。进出测速段另计。传动链轮的显示转速已放慢。
- **天亮出航**　转场后，诺顿坐到吉米的位置。按现有模型，北岸至岛心 5 公里，航行到北堤码头约 3.48 公里。正式航程取 21 分钟，匀速段约每小时 10.2 公里。两侧的绿水一直弯到[头顶约 16 公里](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#22-42)。探出右舷，取一勺海水。沿轴线望去，远处是纽约岛。三组环形建筑的全貌可在[高处俯瞰](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=new-york-air#roam)。
- **登岛**　[系好缆绳](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#22-61)后爬上码头，沿原有的 425 级石阶登堤。半途回头，用望远镜找对岸下水的窄梯。从这个方向看，[水面是平的](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#22-69)。临近最后几级，先把辐射仪探过墙头。站在[十米宽的堤顶](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#22-73)，隔着取景框看城内，再回身向船上的同伴招手。
- **操作**　自动约 7 分钟，快进约 1 分 45 秒，实时约 33 分 19 秒，均含试航、渡海、步行和停留。设备渲染较慢时会延长。拖动画面可暂停环顾，双击回正。系统开启「减少动态效果」时，直接打开链接会暂停，望远镜改为手动。点「自由漫游」可原地起身，筏子停留在接管处。切换地标或离开漫游后，筏子恢复到北岸。重载漫游链接回到相邻的固定落点。
- **推定**　这条路线选取第 22 章的海上行动与登岛段，省略营地组装和回忆。座次、服饰、艇速变化、入港角度、码头攀梯和取样动作按场景补足。辐射仪仅显示相对读数。航行中的小筏按六只浮桶处的波高起伏，倒影与尾流作近似模拟。波纹不改变碰撞面，三位船员以简化体积参与漫游避让。

## 第十七阶段 · 罗摩的纽约

[罗摩的纽约](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=newYork) · [沿阶入城](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=downDyke) · [摸索墙面](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=noDoor) · [抬头辨向](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=lightBearing) · [记录路口](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=recordStreet) · [贴地听](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=earToGround) · [贴墙听](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=earToWall) · [南岸黑崖](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=blackCliff) · [封闭的穹库](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=sealedVault)

- **进城**　沿用[第 23 章开头](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#23-01)的队形。诺顿在北堤回过身，跟随彼得和波瑞斯，露比留在「决心」号上。走下十米宽堤顶内侧的一百级台阶，可以看见环形街道与短短的辐路。三组建筑各分三区，外壁封闭。路口抬头，以远处沿轴向延伸的光带辨认南北，再用取景器记录街景。
- **在寂静中停留**　声音默认关闭。点扬声器，或在街上停下时点「开启声音」。先[俯身贴地](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#23-35)，再[靠近墙面](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#23-36)。脚步停下，贴地时一片寂静。贴墙数秒后才揭示听见的是什么。脉搏按真实时间生成，不随快进变快。结束时可重听。
- **越过南堤**　登上岛的另一侧，举起望远镜看[五百米高的南岸黑崖](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#23-42)。沿蓝坡折返，在空地尽头伸手，又停下来。纽约的用途、海底通道和机库都只是队员的猜想。
- **操作与尺度**　常规视高 1.68 米，平面行程约 5.78 公里。自动约 21 分 51 秒，快进约 2 分 33 秒，按平路每秒 1.55 米、台阶每秒 1.07 米推算的实时模式约 66 分 3 秒，含停留。渲染较慢的设备用时会延长。按系统「减少动态效果」设置暂停入场、关闭摇摆和自动变焦。切换「自由漫游」会从俯身或贴墙位置站稳，同伴和船只留在现场。改换地标后恢复常规模型。
- **推定**　沿用模型的水位、建筑位置和道路布局。路线、步速、材质、服装、人物走位和手势按分镜补足。加速时平地步频受限，台阶按每级踏面落脚。接管时以简化体积避让同伴。没有模拟建筑内部或破拆。

## 第十八阶段 · 巨物尺度与电影级光影

[顺着中轴看六条光带](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&view=axis) · [从海面上空看纽约岛](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&view=island) · [从堤下走近外环](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=apron) · [跟随队员仰望跨街管道](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=spokes) · [环街漫游](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=new-york#roam)

- **尺度**　纽约岛的横屏视角降低了俯角，三组建筑仍可同时入画。进城时视线沿墙移向屋顶，彼得和波瑞斯提供近处的身高参照。模型、碰撞面、站立眼高与镜头视场保持原尺寸。
- **步速**　自动模式在开阔处最快每秒 9 米，环道低于每秒 6 米，靠近墙面或台阶前逐渐放慢。若想体会徒步穿越纽约的实际距离，点「自动」切到「实时」。快进保留原来的压缩时长，进度条刻度仍对应原有场景。
- **光与空气**　从阴影走进亮处时，曝光较快收敛。回到背光街道后，暗部细节慢慢显现。系统启用「减少动态效果」或定位到暂停画面时直接显示稳定亮度。近处光束按建筑投影估算，远处的空气透视随视线穿过的高度和距离变化。堤岸反光根据海冰、朝向和遮挡近似计算。色彩和散射强度为美术推演。
- **运行**　测光复用画面中已有的缩小层级，只在图形处理器上交替保存两个像素。漫游按三角面包围盒的中心分布划分空间，再用原始三角面判断接触。没有新增外部贴图或音视频资源。

## 第十九阶段 · 纽约岛的近景材质与管道

[伸手摸墙](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=wallDetail) · [仰望跨街管道](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=underPipes) · [贴近路面](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=streetLevel) · [沿墙侧望](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=wallLevel)

四个链接停在近景。拖动画面观察侧光和倒影，点播放继续跟队，或用「自由漫游」从原地接管。

- **墙面**　按[第 23 章摸墙的分镜](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#23-05)保留连续的外壳。辐路两旁的墙角向内收圆，贴近时能看见表面纹理随光线改变。封闭的穹库也没有门缝。
- **路面**　抛光纹理沿环道弯曲。低头能看到细粒和凹痕，站远后这些细节逐渐淡出。墙脚和十二座低罐的底部按轮廓估算接触阴影。细小起伏只影响反光和明暗，手套和脚底仍接触实际的三角面。
- **管道**　三组建筑上共 36 处跨街管束，每处三根。管身沿原来的曲线延伸，经过暗环和弧形肩部嵌进两侧环墙。管口与墙角使用实体几何，参与碰撞。金属颜色、收口形状和材质尺度为美术推演。
- **检查**　用 `node tests/conduits.mjs` 核对管口间距、嵌入深度与管身闭合情况。用 `node tests/city-walk.mjs` 检查横竖屏手套接触和沿途接管位置。近景复用 `patina.js` 生成的纹理，`island-finish.js` 在着色器中按观察距离和像素大小调整细节。

## 第二十阶段 · 大气与空间纵深

[中轴看黎明](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=dawn) · [从北岸看纽约岛](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=shore#roam) · [走向第一道环墙](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=apron) · [云筒里的南极](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=cloud)

- **远景**　从北岸沿海面平视，再抬头看对面的筒壁。平视时视线在低空停留很久，仰望时很快进入清澈的轴心，临近对面才重新穿过低空。南北平原与海面的半径分别为 8、7.55 和 8.05 公里。计算会在两道海岸处分段，遇到近处物体就停下。
- **体积光**　两侧各三条光带分别对准各自的直谷。黎明的散射偏蓝，白昼能看见背光建筑之间的暖光。起雾和云筒阶段根据遮挡物的实际距离合成雾气，保留前景栏杆、队员与手套的轮廓。
- **近处微粒**　走进日照下的街道，在逆光处缓慢转身。微粒在罗摩坐标中轻微漂移，受建筑投影和视线遮挡。十二米外淡出，中轴、暗场、浓云和望远镜下停用。它们随场景更新，不单独唤醒静止画面。
- **建模假设与检查**　低空层厚度 460 米、密度曲线、空气颜色及微粒均为视觉推演。通过 HTTP 打开 [WebGL 2 光程测试](tests/air-column.html)，可用 50 条视线将实际着色器与独立的数值积分对照。测试不随模型加载。

## 第二十一阶段 · 柱面海的波浪与水下光线

[北岸水线](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=waterline#roam) · [云筒下的水线](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=cloud&start=waterline#roam) · [回望尾流](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=wake) · [从码头回看小筏](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=landfall)

在「漫游」里选「前往 → 北岸水线」。面前是系在梯脚的「决心」号。向左下看，台阶没入水中，越深越难分辨。靠近浮桶再转身，可以看到橙色箍带的倒影在波峰处断开。切换到「云筒」后，留意崖脚的回浪与水雾。

- **波浪与岸壁**　沿用半径 8.05 公里、每 240 秒一转的柱面海。六组不同方向的重力波按当地约 5.52 米/秒² 的加速度传播，接近两岸和纽约岛时，反射波与来波相遇。水位、白沫、崖壁湿痕和扬起的水滴共用同一个时钟。观察者身边的网格间距为 25 厘米，远处按距离逐渐简化。
- **小筏**　按照[试航](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#22-26)与[舀水](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#22-44)的场景，风暴过后保留小浪。航行时在六只浮桶下采样，估算小筏的升沉、纵摇与横摇。压缩航程时减弱晃动，启用「减少动态效果」时关闭船体摇摆。系泊后和切换到自由漫游时固定船体，碰撞取平均水位。
- **水下光线**　斜看能看到灯谷和岛堤的倒影，俯看时水面折射出浮桶、码头和北岸水下的十二级台阶。色彩随光在水中经过的距离衰减。波长、振幅、颜色、折射率和水雾浓度均为视觉推演。模型采用深水波与局部光线求交，未求解完整洋流或船体受力。
- **检查**　运行 `node tests/swell.mjs` 检查环向接缝、波面斜率和六桶支撑，`node tests/waterline.mjs` 检查网格闭合、冻结状态与视角切换，`node tests/coast.mjs` 和 `node tests/voyage.mjs` 覆盖水线落点、沿岸通行和航行接管。

## 第二十二阶段 · 第一人称身体感

[北岸平台](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=shore#roam) · [北岸窄梯](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=steps#roam) · [第一环台](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=leap#roam) · [冰封水线](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=ice&start=waterline#roam)

在北岸平台按住 W 走两秒，松开后原地按空格。换到第一环台，再原地跳一次。触屏上轻推左侧摇杆行走，松手站稳后点「跳跃」。起跳速度同为每秒 2.35 米，北岸约 0.86 秒落地，第一环台约 8.53 秒。助跑起跳会保留水平速度，在狭窄的环台上可能跳出边缘。

- **步伐与视线**　正常步速每秒 1.6 米，松键后约走出 10 厘米。转头有轻微阻尼，走下台阶时视线逐渐降低，落地时随触地速度轻轻下沉。滚轮和长距离加速不叠加到起跳速度。系统开启「减少动态效果」后，步行与转向直接响应，关闭镜头起伏和落地缓冲，保留实际跳跃轨迹。
- **脚步声**　默认静音。点顶部扬声器开启，沿北岸窄梯走向柱面海，也可以在水线处切换「冰封」与「白昼」。按脚下实际接触的表面和行走距离产生声音。腾空、悬停或被墙挡住时没有连续脚步声。音色和镜头动作是模拟效果，声音在浏览器内实时合成。
- **检查**　运行 `node tests/gait.mjs` 和 `node tests/contacts.mjs`，检查不同帧率的启停距离、转向、台阶、撞墙、落地、脚下材质和超宽视角下的近裁剪面。

## 第二十三阶段 · 全局性能优化

[北岸水线](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=waterline#roam) · [纽约岛街面](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=new-york#roam) · [阿尔法气闸](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&start=alpha#roam)

在水线附近连续移动、转头，再停下看岸边细浪。可以用「前往」直接转到纽约岛，或切换到「外壳」查看全船。精度随绘制负荷自动调整，无需手动选择画质。

- **动态精度**　漫游、拖动、缩放、自转和连续导览共用帧时间采样。持续吃力时，三维画面的宽高逐级调整到原绘制尺寸的 88%、76% 或 60%，小窗口有最低像素保护。连续多帧稳定后逐级回升，停稳后恢复原分辨率。文字和操作按钮始终按页面尺寸显示。
- **分区加载**　直接进入船内时暂缓生成外壳和端盖贴图，按路线创建考察装备。城市、环台和宇航服按画面占比使用近景或远景网格。碰撞单独沿整段移动路径建立空间索引，即使物体在视野之外，也使用完整三角面。索引缓存通常保留至多 24 万个三角面，单次大范围检测可临时超出。
- **柱面海**　负荷较高时，近海网格从 63,266 个三角面减至 24,486 个，保留中心前后左右各 4 米内的 25 厘米采样间隔和远端环向接缝。船体浮动、波速和人物运动沿用原来的计算。
- **显存管理**　通过帧缓冲检测后，优先用紧凑的浮点颜色格式保存室内光照。设备不支持时沿用兼容格式。远景网格、云雾贴图和离屏缓冲在离开相应场景后释放，临近视角复用已生成的资源。
- **检查**　运行 `node tests/render-budget.mjs`、`node tests/regions.mjs`、`node tests/zones.mjs`、`node tests/air-budget.mjs` 和 `node tests/water-budget.mjs`。这些测试覆盖精度恢复、分区与整船碰撞结果对比、远景切换、显存资源释放、海面接缝和小筏位置。网格数量和绘制像素数反映各自的工作量，实际帧率取决于设备。

## 第二十四阶段 · 巨构与人体尺度

[纽约岛环街](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=new-york#roam) · [仰望管道](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=pipes#roam) · [北岸平台](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=shore#roam)

在环街入口找一找第二名队员。两人穿着同样高的宇航服，一人离你约 12 米，另一人在约 116 米外的弯道上。站立眼高仍为 1.68 米。宽屏和竖屏只调整起步时的视线，保留原有视场和建筑比例。

- **管道下方**　在「前往」选「纽约岛 · 仰望管道」。起点在第一组管道前约 35 米，三根管道的中心线离街面约 53 至 57 米。稍微低头向前走，穿过管影再仰望。阴影来自管道和墙体的实际几何，靴底的接触阴影单独按米计算。
- **近处与远处**　环街路面沿弧线留有细微的抛光纹，距离拉远时逐渐淡出。北岸平台的靴印和扶手上的防滑垫提供近处参照。抬眼越过栏杆，可以看到柱面海沿两侧船壁升起。白昼漫游根据视距调整雾色和逆光亮度。
- **推定与检查**　队员站位、材质磨损和主光方向属于美术推演。细节复用原有纹理。运行 `node tests/scale.mjs` 检查眼高、队员透视、管道遮挡及投影，并沿街连续步行 70.4 米，验证脚下贴地且能依次从三根管道下通过。

## 第二十五阶段 · 六道灯谷的光与影

[中轴看黎明](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=dawn&view=axis) · [直谷谷底](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=floor#roam) · [北岸望海](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=shore#roam) · [纽约岛管道](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=pipes#roam)

先在中轴打开「黎明」，再切到「白昼」，观察六道光带之间的海面和南端轮廓。到直谷谷底后，沿坡脚看向远处。抬头能看到对面筒壁的灯带，低头能看到发光地面在坡壁上的反光。

- **灯谷与空气**　每道直谷长约 10 公里，开口宽约 100 米，深约 40 米。发光谷底的宽度由坡角与圆角推算。斜着看时，谷沿会遮住部分发光面。光束在直谷两端渐弱。视线从一侧筒壁穿过中轴时，更多采样落在两端较浓的尘雾里。
- **海面与街道**　海面倒影同时考虑岸崖、谷口和谷底的遮挡。环街内，阳光能照到的路面向两侧高墙和管道下缘反射暖光。云层变厚或路面被挡住时，反光随之减弱。
- **适应明暗**　细长灯带掠过视野时，周围亮度变化更小。走出阴影，大面积亮处会让眼睛更快适应。光晕按视角计算，缩放和动态分辨率切换时保持稳定。
- **推定与检查**　主光方向、空气散射和局部反光是美术近似。仍用同一组阴影、空气和测光缓冲区。运行 `node tests/air-budget.mjs` 和 `node tests/coast.mjs` 核对光束位置、光晕尺度、倒影开口和六处谷底几何。

## 第二十六阶段 · 材质精细化

[管道近景](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=collar#roam) · [摸索墙面](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=wallDetail) · [贴近路面](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&landing=streetLevel) · [巴黎长街](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=paris#roam) · [伦敦罐群](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=london#roam)

在「漫游 → 前往」里选「纽约岛 · 管道近景」。起点悬在环街上方约 60 米，能看到三根管道嵌进同一面墙。左右移动，看冷色和暖色金属上的亮带经过弧形接头。原地按 Q 降到街面，再抬头看三根管道离地有多高。

- **金属**　108 根管道各自沿弧线展开纹理。管身有纵向细纹，接头收窄的地方更暗，两边的凸缘更亮。纹理绕管身一周时保持连续。
- **墙与地面**　纽约岛的墙体保留封闭曲面，斜光下可以看到像熔体冷却留下的浅纹。街面有两层疏密不同的细纹，随视距和观察角度淡出。巴黎灰墙的反光较宽，其他五座城市的金属罐体和管路比底座更亮。
- **推定与检查**　合金色泽、纹理和反光强度是美术推演。沿用原有尺寸、碰撞面和共享纹理。运行 `node tests/conduits.mjs` 和 `node tests/scale.mjs` 检查纹理坐标、接头封闭性、近景构图、靠近管壁和降回街面的过程。

## 第二十七阶段 · 环境生命感

[小筏前的水汽](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=mist&start=raft#roam) · [环墙凝水](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=cloud&start=ringwall#roam) · [管道上的水痕](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=cloud&start=collar#roam) · [白昼的环街](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=new-york#roam) · [中轴看云筒](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=cloud&view=axis)

在「起雾」时从决心号小筏望向纽约岛。船头前的薄雾贴水横移，远处蒸汽从固定位置升起，越接近中轴，弯曲越明显。切换到「云筒」，从中轴看云层内缘的细卷逐渐越过后面的云团。

- **冷凝水**　在「漫游 → 前往」里选「纽约岛 · 环墙近景」，把光照切到「起雾」或「云筒」。沿墙走几步，能看到凝珠沿墙面滑下。管道两侧的水痕绕着管身朝街面汇聚。切回「白昼」后表面恢复干燥。
- **微尘**　在白昼的纽约岛环街或巴黎长街停下，逆光看缓慢漂浮的亮点。它们随空气移动，受墙体遮挡。浓雾、水下和望远放大时逐渐淡出。
- **范围与检查**　雾的浓度、流速和凝珠分布是美术推演。沿用原有天气、阴影和深度缓冲，跟随系统的「减少动态效果」设置。运行 `node tests/air-budget.mjs` 检查水线附近的雾层范围、微尘显隐和资源回收，运行 `node tests/scale.mjs` 检查环墙近景的视线与沿墙通行。

## 第二十八阶段 · 沉浸式空间音效

[北岸水线](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=waterline#roam) · [纽约岛环墙](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=ringwall#roam) · [五百米长廊](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=gallery#roam) · [北平原](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=foot#roam) · [第五环台瀑布](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=cloud&start=waterfall#roam)

从北岸水线出发，戴上耳机，点顶部扬声器开启声音。原地转半圈，听拍岸声移向另一侧。切到「冰封」，水声沉寂，头盔里的呼吸还在。声音默认关闭，导览和漫游在同一页面内共用开关。

- **空腔回声**　在五百米长廊里走几步，停下，再到北平原试一次。近墙的反射来得早，平原则留下更长的尾音。纽约岛环街的墙体还会挡住大部分海声。
- **柱面海与瀑布**　近岸的浪涌和水沫随波面起伏，离岸后高频细响先淡去。北端瀑布有独立的声源位置。在第五环台转动视角，能听出水流来自哪个方向。
- **宇航服**　呼吸和调压阀的气流声留在头盔内。快步行走会让呼吸变重、变急，停步后逐渐平复。切换地点会清除上一处的回声，离开漫游后停止播放。
- **模拟范围**　浏览器用 Web Audio 实时合成，无需录音文件或麦克风。近墙反射按估算距离和方位混合，远处混响按空间开阔程度压缩到数秒。运行 `node tests/sound-field.mjs` 检查声源方向与遮挡，在浏览器打开 `tests/acoustics.html` 离线检查回声衰减与呼吸强度。

## 第二十九阶段 · 低头看见自己

[北岸窄梯](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=steps&look=down#roam) · [北平原的影子](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=foot&look=down#roam) · [纽约岛环街](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=new-york&look=down#roam) · [第一环台低重力跳跃](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=leap&look=down#roam)

在北岸窄梯低头，沿阶梯慢走几步。点扬声器，听哪只靴子先落地。抬头看向对岸，双手自然离开视野。上面的链接用 `look=down` 设定初始视线，普通漫游仍从原来的角度开始。

- **脚下和身侧**　眼睛离地 1.68 米。手套、护膝、靴子和胸前束具共 13 个活动部件。手臂与对侧的腿同步向前，动作按实际位移计算。贴墙时收短动作，靴底分别寻找踏面。
- **离地与落地**　在第一环台原地起跳，观察手臂抬起和双腿收拢。落地后屈膝缓冲。系统开启「减少动态效果」时保留稳定站姿。
- **脚边的影子**　近处按头盔、躯干和关节位置近似投影，影子沿地面、台阶和墙面折转，随光线变暗或离地升高而淡出。开放水面不接收这层投影。
- **范围与检查**　宇航服在自由步行、跳跃和升降时显示。中轴失重飞行、蜻蜓号和章节导览保留各自的视角。运行 `node tests/walker.mjs` 和 `node tests/gait.mjs` 检查落脚、动作范围、投影、停步和转向。

## 第三十阶段 · 生机人

在「漫游 → 前往 → 生机人」选择地点，或直接打开下面的白昼视角。四种生机人各自忙着工作。站在陆地生机人的行进路线上，它会停步等你让开。

- [南平原 · 六足回收者](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=crab#roam)　留在原地看约 34 秒。它用双螯剪下蜻蜓号残翼的一截管件，转身走到三道螺旋坡道围成的井口，把管件抛进去，再回到残翼边。这里仅建出回收口的上部，不能下井。
- [柱面海 · 九臂海星](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=starfish#roam)　从筏上看向水面。海星的两条臂从不同的关节处折断，两只龙虾状生机人分别在断端旁作业。每条臂随各自位置的波浪起伏。
- [阿尔法营地 · 三眼蜘蛛](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=spider#roam)　球形生机人以三足交替行走。靠近器材箱和气瓶时，它转动眼睛所在的球壳，伸出三条卷须探查表面。

外形特征和行为参考[《与罗摩相会》分镜记录](https://github.com/DolomitiAugust/library/blob/main/rama/01-rendezvous-with-rama/storyboard.md)第 29、32、33 章。个体尺寸、材质配色、具体坐标、路径和作业节奏均为建模推演。三个观察点分别重现不同章节的片段。

模型按地点加载。普通漫游在白昼靠近时也能遇见它们，离开时同步撤去碰撞体。系统开启「减少动态效果」时保留静态姿态。运行 `node tests/biots.mjs` 检查拾取和抛投、交替落脚、波浪联动、避让与高速碰撞。

## 第三十一阶段 · 性能与加载

[剖面](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh) · [外壳](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&view=exterior) · [纽约岛街面](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh&light=day&start=new-york#roam)

- **按视角加载**　剖面和外壳先加载共用模型。选择中轴、纽约岛、漫游和登陆时，再加载相应的光照、行走和考察代码。通过直达链接打开时，浏览器会提前请求该视角需要的文件。连续切换时，按最后一次选择显示。
- **外壳直达**　只建立外部可见的 29 个网格。首次转入剖面或船内时再补齐内部结构，后续切换复用同一艘船。与第 30 阶段相比，首次只看外壳可暂缓分配约 41.1 MiB 的几何数组和 17.5 MiB 的画布像素。船内直达也会省去约 5.5 MiB 的剖面专用贴图。数值按数组长度和 RGBA 像素计算，实际内存用量因设备而异。
- **贴图和大气**　支持后台画布的浏览器可以在建立几何时并行绘制贴图，完成后直接移交图像并关闭工作线程。无法启用后台画布时，主线程按相同种子和分辨率绘制。大气光场按纵向位置和横截面复用计算结果。
- **视野之外**　把大型连续网格分段检查，逐帧建立边界，只略去确定在视野之外的部分。更新阴影时保留完整投影物，碰撞始终使用原始几何。纽约岛街面起点预热后，石材与金属两组建筑网格每帧提交的三角面合计由 203,604 减至 114,004（16∶9）或 103,252（390∶810）。这是两组网格的绘制量，整页帧率还取决于像素数、光照和设备。
- **检查**　运行 `node tests/loading.mjs`、`node tests/diagram.mjs` 和 `node tests/visibility.mjs`，分别验证脚本依赖与贴图传输、视角切换和资源复用、可见三角面与阴影恢复。

## 第一人称漫游

点「漫游」从北岸平台出发，穿上 1.85 米高的宇航服后，眼睛离地约 1.68 米。面向南端，正前方约 3.5 公里是纽约岛北墙，岛中央离岸约 5 公里。按每秒 1.6 米行走，走完前 3.5 公里约需 36 分钟。可以加速，也可以在「前往」里直接选择北岸、纽约岛、六座城市、北端大扶梯或南端尖塔。

- 电脑用 WASD 移动，拖动或用方向键环顾。按住 Shift 渐进加速，开阔处持续 10 秒达到每秒 120 米。E 上升，Q 下降。滚轮前后移动。双击可让鼠标直接控制视线，按 Esc 释放。自由光标下按 Esc 返回上一个视角。地面漫游时 R 回北岸，第一环台跳跃、瀑布、失重与蜻蜓号使用 R 回到各自的起点。
- 触屏用左侧摇杆控制方向，推满加速。在画面上滑动环顾，长按右侧箭头升降。再点「漫游」可回到当前地标的起点。
- 模型以公里为单位，漫游和剖面使用同一套几何体。移动时显示速度及至中轴的距离。局部上方指向中轴，沿周向走一圈时会自然翻转。碰撞范围随当地重力方向转动，宽约 64 厘米，允许跨上约 23 厘米以内的小台阶。遇到墙面和护栏会停下或贴边滑动。升空越过障碍时要给脚下留出足够空间，下落会停在首先接触的表面。升空后可保持半径，在两端尖塔和船壁之间穿行。模型未模拟人体损伤、游泳或建筑内部。
- 漫游坐标只存在当前页的内存中。网址的 `#roam` 可直接打开漫游，`start` 参数记录所选地标。页面不自动下载 Blender 文件。

白昼的漫游视角用斜射的暖光与冷色反光表现筒壁的弧度。站在北岸可以对照脚下的钢板、柱面海里的倒影和远处的尖塔。巴黎保留无窗、连续的墙面，纽约岛和伦敦的构筑物可近看金属接缝与格栅。雾、灯光和材质为美术推演。灯谷、崖壁和岛岸的倒影采用几何近似计算。

## 内部展开图

[![北端梯脚和南端平原之间，柱面海横贯整幅图。纽约岛上并列三组环形建筑。](rama-map.webp)](rama-map.webp)

图版 01 根据[《与罗摩相会》插画项目](https://github.com/DolomitiAugust/library/tree/main/rama/01-rendezvous-with-rama)的中文改写、分镜与场记整理。横版从上到下依次是北平原、柱面海、南平原，左右边缘接合。竖屏将北端转向左侧，此时上下边缘相接。沿接缝卷起内壁，直谷顺着轴线排列，海水在腰部围成闭环。两端碗壁另需投影，本图只标出北端三道梯脚。

点选地标可查看说明与对应分镜，也可由展开图的 12 处地标进入三维。用 [纽约岛](https://dolomitiaugust.github.io/personal-web-collection/rama/map.html?lang=zh&place=new-york) 这样的链接能在打开图时直接定位。双击、滚轮或双指缩放，放大后拖动平移。全图直接显示六座城和纽约岛，放大可看探险路线。按 Esc 关闭说明或返回全图。右上角可下载当前语言的完整 SVG，图版保持北端朝上，保留矢量建筑、坐标、比例尺与图例。

## 坐标与尺寸

在 [map.json](map.json) 中，长度用公里，角度用度。以下区分分镜记录、几何推算和暂定布局。镜号链接指向读图位置。

| 对象 | 本图处理 | 依据 |
| --- | --- | --- |
| 外壳与内腔 | 外长约 50、外径 20，内径约 16。按参考半径 8 计算，环长为 16π，约 50.27 | [03-16](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#03-16) · [09-03](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#09-03) |
| 柱段 | 北平原约 15，海宽 10，南平原暂按对称取 15。展开段约 40 是工作估值。第 18 章的井深类比只供参考 | [15-06](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#15-06) · [16-19](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#16-19) · [18-33](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#18-33) |
| 柱面海 | 画在轴向 15 到 25 公里。北岸崖高约 50 米，南岸约 500 米。平面符号不表示崖宽 | [09-12](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#09-12) · [15-10](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#15-10) |
| 直谷 | 两岸各三条，间隔 120°，南北对齐。长约 10 公里，宽约 100 米，深约 40 米。距岸 1.5 公里、相对扶梯向西偏 1 公里暂定 | [13-10](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#13-10) · [14-07](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#14-07) · [18-22](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#18-22) |
| 纽约岛 | 约 10 × 3 公里，三组环形建筑各分三部。中组北侧设码头。长轴沿环向、具体经度及建筑细部为设计推定 | [09-13](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#09-13) · [22-56](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#22-56) · [23-26](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#23-26) |

将北平原与端壁交界处设为 z = 0，向南递增。x 是从接缝向东量的参考弧长。阿尔法梯脚定为 180°，另两座梯脚按 120° 等分，其先后次序暂定。用下面的关系将展开坐标卷回以飞船中心为原点的三维空间。角度 θ 在公式中使用弧度。

```text
R = 8 km
θ = (x mod 2πR) / R
(X, Y, Z) = (r cos θ, r sin θ, z − 20)
```

同一角度在图中共用一列。三维建模时用局部半径 r 恢复高差。若水面半径为 r₀，两个崖顶分别取 r₀ − 0.05 和 r₀ − 0.50 公里。本版暂取北平原、水面和南平原半径分别为 8、8.05 和 7.55 公里。在 Three.js 场景中，将上述坐标按 (Z, X, Y) 的顺序排列，长轴沿场景 X 轴，北极在负方向。

## 参照核对

[第 9 章](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#09-03)把内腔概称为长 50 公里、宽 16 公里。结合第 7 章的北端通道，模型把 50 公里设为外长，端盖厚度按两端各 500 米估算，得到内腔长约 49 公里。真实尺寸的精度受分镜描述限制。[第 15 章](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#15-06)提到探险队走过的平原没有接缝，漫游保留连续的地表，钢板接缝用于另设的观景台和构筑物。

两个公开项目提供了环形海和旋转空间的其他表现方式。[The Vessel from Afar 的配置](https://github.com/gildsonrj/vesselfromafar/blob/3a0d0b51cf383bc6b1c2dfdba93538c7fb89cac0/src/config.js)将舰长设为约 25 公里，平原半径为 3895.6 米。[Rama Simulator 的配置](https://github.com/vitojph/rama-simulator/blob/090ac0eacc02811ce7b6227003094234a705ae7b/src/config.js)采用 1200 米的长度与 320 米的平原半径。这两组数值用于各自的互动场景。本项目的尺寸仍取自分镜和上表列出的推算，未引入第三方模型。

## 位置置信度

- 巴黎距离阿尔法梯脚约 8 公里，位于探访的直谷东侧。伦敦可据后段撤离路线推测在北平原。这两座城的中心点和大小均有不确定性。见 [12-39](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#12-39)、[14-08](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#14-08)、[16-23](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#16-23) 和[分镜表](https://github.com/DolomitiAugust/library/blob/main/rama/01-rendezvous-with-rama/storyboard.md) 42-01、43-01。
- 罗马、北京、东京、莫斯科在 [09-15](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#09-15) 中有名称。图中菱形仅作占位，南北归属也可调整。程序读取时请检查 `cities[].status`，不要把 `placeholder` 用作已确认的建筑落点。
- 橙色虚线合绘数次行动，分别表示从营地绕访直谷后去巴黎、从营地抵达北岸沿崖向东，以及后来乘筏登岛。没有逐米轨迹。路网与疑似双轨的位置待考，底图的金属纹理、光晕与刻线没有地形含义。

## 模型细节与推定

船体轴向长约 50 公里，剖面视角移去一段外壳，同时隐藏其内壁上的伦敦、北京和一对灯谷。其余四个视角都会恢复完整船体。浅灰色外壳上的环槽、板缝、切口的多层桁架和机械细节是美术设计。切口仅供观察内部。

与分镜核对的尺度包括下列几项。

- [北端通道](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#07-16)长约 500 米。南端暂按相同厚度处理，直筒段以外的碗壁各深 4.5 公里，内腔轴向通长约 49 公里。
- [北端扶梯](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#10-24)首圈平台周长约 5 公里，宽 10 米，扶手约 1 米高。大扶梯采用连续坡面和踏步纹理，净宽 6 米、踏步间隔 36 厘米为推定。
- [巴黎](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#14-09)无窗方屋高 35 米。324 栋、约 20 米宽的街道和墙脚圆弧半径均为建模选择。
- [纽约岛](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#22-73)环墙顶宽 10 米，向内经坡道和台阶降到 20 米下的街面。[塔高为数百米](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#22-55)，主塔暂取 500 米，副塔约 336 和 221 米。街面高出海面 67 米为视觉推定。

北岸观景台用于提供近景尺度参照。建筑立面、管网、波纹和照明是美术推演。六座城市与纽约岛都可在街面和空中观察。

## 文件与运行

从仓库根目录运行 `python -m http.server 8000`，打开 `http://localhost:8000/rama/?lang=zh`。无需安装依赖。网页复用档案馆的语言设置及字体。

- `index.html` 和 `viewer.js` 管理视角、光照和手势。`optics.js` 处理视场和镜头朝向。苏醒、云雾和近海细浪按需更新，切到后台时暂停。`cutaway.webp` 是初始视角的渲染图。
- `landing.js` 控制登陆过程，`inbound.js` 和 `starlight.js` 处理抵近镜头与星空，`passage.js` 定义长廊中的速度和视线。`flare.js` 驱动手套、投掷物、引信和局部光源。用 `node tests/inbound.mjs`、`node tests/landing.mjs`、`node tests/flare.mjs` 检查外部间距与开门、平台通行、倒放定位、视角接管和照明弹轨迹。
- `north-profile.js` 为北端模型和路线提供同一组断面。`descent-path.js` 和 `descent-motion.js` 计算行进路线、速度、朝向和重力。`climber.js` 生成近身宇航服，`trail.js` 生成队员、灯束和微尘。运行 `node tests/descent.mjs` 检查定位、交界、速度与漫游接管。
- `bank.js` 共享坡面断面，`survey.js` 把路线投回柱面并转换播放时间。`expedition.js` 和 `survey-kit.js` 生成队员与近景装备，`foley.js` 生成环境音。运行 `node tests/survey.mjs` 检查梯脚衔接、镜头连续性、碰撞和接管。
- `spring.js` 控制守夜与破冰，`alpha-camp.js`、`dispatch.js` 生成营地与预警终端，`floes.js` 生成冰板和涌浪，`ascent.js` 与 `ascent-gear.js` 控制撤离路线及装备。运行 `node tests/spring.mjs` 检查光束落点、接管、计时、横档和黎明。
- `dawn.js` 和 `dawn-path.js` 控制两次回望、攀登、漂移和望远镜。`dawn-view.js` 处理队员和视觉适应。`dawn-gear.js` 生成手套、搭钩与绳索。`distance-detail.js` 管理城市远景。用 `node tests/dawn.mjs` 检查章节衔接、镜头转动、惯性漂移、视点接管和精度切换。
- `storm.js` 在下降路线上安排制动、停留与观察。`storm-crew.js` 和 `storm-meter.js` 生成三人的姿势和空气分析仪。`node tests/storm.mjs` 检查两种时钟、接管位置、观察方向和水滴的落点。
- `voyage.js` 计算试航、渡海、登堤路线与两套时钟。`resolution.js`、`voyage-crew.js` 和 `voyage-kit.js` 组合船具、乘员与仪表。`wake.js` 依过去九秒的船位重建尾迹。运行 `node tests/voyage.mjs` 检查计时、航向、接管位置与实景几何。
- `city-walk.js` 计算纽约岛行程和视线，`city-scene.js`、`city-crew.js` 和 `city-kit.js` 处理码头、同伴和手部接触。运行 `node tests/city-walk.mjs` 检查两章衔接、镜头连续性和沿途漫游接管。
- `guide.js` 串联地标、章节、插画与展开图。`landmarks.js` 按剖口边界计算标注可见性，`chapters.js` 保存中英文场景和镜号，`approach.js` 控制北端盘和手轮的近景。用 `node tests/guide.mjs` 可核对链接解析、地点、时段、剖口遮挡和近景轨道。
- `mechanics.js` 与 `spin.js` 计算自由运动与自转，`cascade.js` 生成水流，`dragonfly.js`、`flight.js`、`airframe.js` 分别负责机体、操纵和空中防碰撞。运行 `node tests/physics.mjs` 和 `node tests/airframe.mjs` 可复测跳跃、贴壁滑动、失重、巡航和机翼安全距离。
- `roam.js` 处理漫游操作，`travel.js` 控制柱坐标下的移动和视线，`clearance.js` 确定初始落点，`collision.js` 沿移动路径连续检测身体与三角面的接触。`lookout.js` 生成北岸平台，`closeup.js` 添加近景纹理。
- `awakening.js` 控制时间线，`searchlight.js` 和 `shafts.js` 生成灯架和光束。`node tests/awakening.mjs` 检查灯光时序、三处新落点、眼高、朝向与多种画幅下的岛屿投影。
- `interior.js` 在进入和退出内部视角时切换材质。`patina.js` 生成表面纹理，`ocean.js` 计算水面反射，`atmosphere.js` 根据视线深度计算空气散射、接触阴影与光晕。纹理在内存中生成，回到剖面或外壳会释放离屏渲染缓冲。
- `white.html` 为白模入口，`white/` 下的 `body.js`、`cities.js` 与 `polar.js` 分别生成分段船体、城市与两极构筑物。用 Node.js 24 在本目录依次执行 `node tests/movement.mjs`、`node tests/north.mjs`、`node tests/poles.mjs`、`node tests/coast.mjs`、`node tests/cities.mjs`、`node tests/quays.mjs` 可复测移动、气闸往返、环台、尖角碰撞、两岸高差、直谷、窄梯往返、海面一整圈的衔接、六城入口、纽约岛环街和堤岸通行。
- `model.js` 生成船体、活动剖面和两片平原。`coast.js` 生成两岸和窄梯，`valleys.js` 生成六道直谷，`raft.js` 和 `crew.js` 生成小筏和科考队员。`disks.js` 生成端盖，`poles.js` 生成碗壁、扶梯和尖塔，`surfaces.js` 生成材质和星空。
- `settlements.js` 生成巴黎、伦敦和纽约岛，`terraces.js` 生成罗马和北京，`spires.js` 生成莫斯科和东京，`quays.js` 生成北侧码头、堤岸台阶和坡道。
- `north.js`、`north-gallery.js` 和 `north-metal.js` 生成阿尔法气闸、通道和头灯照明。`discharge.js` 在选中南极放电视角时生成电弧。
- `vendor/three.module.min.js` 由 Three.js 0.187.0 的 ES 模块构建，附 [MIT 许可证](vendor/three-LICENSE.txt)。所有三维资源均从本站加载。
- `map.html` 是交互展开图。`map.json` 保存尺寸、布局、镜号和置信度。
- `chart.js` 计算展开坐标并绘制图版，`engraving.js` 绘制岛城细部，`ground.js` 以固定种子绘制表面底纹。
- `atlas.js` 管理浏览和 SVG 导出。静态图为中文版导出稿的 WebP 快照。
