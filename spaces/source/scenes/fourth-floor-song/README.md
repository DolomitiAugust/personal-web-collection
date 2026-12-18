# 四楼住宅 · D 版「汀山」

[左厅看棋局](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/fourth-floor-song/?lang=zh#living-3d) · [临窗书茶案](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/fourth-floor-song/?lang=zh#tea) · [四版对照](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/fourth-floor-song/compare.html?lang=zh&room=plan&layout=grid)

## 现代宋式 1.2

主景改为约 1.5 米高的站立视角，日景和晚景分别取景。近景保留原有焦距，开始行走后镜头自动过渡到站立视角。手动调整的俯仰和缩放会保留。

把斜窗客房的木椅挪到窗边。按家具占地估算，椅子与床侧的最近距离从约 15 厘米增至 60 厘米。数值按模型估算，施工前请现场复尺。

这套方案围绕两种相处方式展开。左厅适合围坐交谈、下棋，右厅可以安静写字、点茶、抚琴。两边都采用正常坐高，主通道从座位外侧经过。深栗木构件有意做细，青瓷色只在椅面、靠枕与少量器皿上重复。墙面大块留白，由一幅横向山水确定左厅的视线高度。

| 空间 | 布置与尺度 | 取舍 |
| --- | --- | --- |
| 玄关 | 透空格扇围住圆镜和换鞋凳，旁设通高鞋柜 | 侧面格扇可透光，不能完全遮挡视线 |
| 左厅 | 约 2.21 米长榻贴实墙，两把圈椅朝向约 74 × 100 厘米的棋几。十九路棋盘两端摆黑白棋罐 | 榻旁低灯可单开。这套布局没有固定电视位 |
| 右厅 | 约 2.40 × 0.90 米的四人书茶案，点茶和纸墨分居两端。古琴另设约 1.60 米窄案，圆光格架靠对墙 | 长案使用时，通往主卧的过道仍在桌椅北侧。点茶和写字共用桌面，收水后再铺大幅纸张 |
| 餐厅 | 直径约 1.25 米的中央柱脚圆桌，六把弧背椅。餐柜下部收纳，上部陈列梅瓶 | 六人同时入座较紧，靠柜一侧拉椅时需留意柜门 |
| 厨房与洗衣 | 高柜和烤箱在西侧，东侧设灶台，水槽顺斜窗。叠放洗烘机，旁设小洗池 | 窗扇、柜门和电器维护空间按实际型号再核 |
| 主卧及四间次卧 | 主卧三扇床屏配翠鸟竹枝图，折窗榻中间放书几。其余四间分别用扶手椅、颜彩画案、书架和妆台区分 | 主卧榻前保留活动面。次卧有床和家具，调整用途时应一起核对过道 |
| 卫浴 | 五处台下盆，主卫双镜，镜前灯和淋浴灯单独控制 | 防潮、上下水、通风及干湿分区待现场核实 |

## 1.1 的近景

从左厅的棋局开始看。木面顺着构件长边走纹，桌边嵌细线，棋罐的漆盖翻出弧面。圈椅扶手磨圆收口，长榻一端的菱纹织毯顺着坐垫垂到前沿。餐桌上插一枝白梅，墙上挂窄幅墨竹。

右厅茶案上，青瓷壶和深色建盏的反光不同。靠近能看到釉色深浅、茶面细沫、竹筅的细丝和漆托沿口。移到主卧看床尾，铺巾顺着被褥起伏，边缘织带随之弯折。厨房、洗衣区和卫浴补了电器旋钮、门圈、盆沿和龙头连接处。

## 浏览与尺度

28 张图包含正俯视、剖切鸟瞰、22 个室内视角和 4 个晚灯场景。进入 3D 可用平面图跳转，用方向键行走，按 Q/E 转头，也可以用屏幕摇杆。支持 13 樘门、18 扇活动窗与 39 路灯光。柜门、格扇、琴弦和棋子为固定模型。离线轻量网页使用压缩网格，网页实时光照与渲染图略有差别。

在线漫游首次打开时下载约 6.4 MB 的模型。若服务器支持字节范围且能确认文件版本，下载中断或连续 12 秒没有进度时，会从已收到的位置续传，最多三次。离线网页直接读取内嵌模型。

外墙、柱子、门洞及 16 段窗沿用四楼户型图。中部未定区域保持留空。外轮廓最大约 22.072 × 13.881 米，层高暂定 2.8 米，普通窗台按 0.9 米。尺寸供方案比较，实际落地需复测。动线测试使用网页中的碰撞范围，不能替代现场通行或无障碍验收。

### 重建与检查

保留独立家具模型、材质、灯位、机位和碰撞配置。D 与 C 共用建筑外壳、漫游程序和网页模型压缩工具。门窗、织物、环境素材及贴图来源见 [B 版说明](../fourth-floor-milano/README.md)。横幅山水由 `model/landscape.mjs` 绘制，墨竹由 `model/west-textiles.mjs` 绘制。

1. 在 `spaces/source` 下安装锁定的依赖和 sharp。从本场景目录运行下述命令，PYTHON 和 python 指向装有 bpy 4.4、NumPy、Pillow、embreex 的环境。
2. 可选运行 `node model/landscape.mjs` 重绘横幅。依次运行 `node model/build.mjs --web`、`python -B ../fourth-floor-wabi/model/shade.py .`、`node model/check-paths.mjs`、`node model/check-lamps.mjs` 和 `node model/check-reader.mjs`。
3. 以 `python -B model/render.py --view living --width 1320 --samples 10 --output renders/living.png` 为例。机位名见 layout.json，棋局与茶具特写宽 1536，采样 13 次。plan 和 overview 宽 1734。鸟瞰可加 `--save-blend D-Song.blend`。批量渲染可给 SONG_IMPORT_CACHE 设置临时 .blend 文件路径。
4. 运行 `node ../fourth-floor-wabi/model/plates.mjs renders .` 和 `node model/compare.mjs --web`。回到 spaces/source 校验主题和构建网站。离线档案与下载检查见上层 README。
