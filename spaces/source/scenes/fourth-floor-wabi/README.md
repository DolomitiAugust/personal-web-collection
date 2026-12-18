# 四楼住宅 · C 版「木与土」

[六席茶间](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/fourth-floor-wabi/?lang=zh#east-3d) · [夜间灯光](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/fourth-floor-wabi/?lang=zh#listening) · [俯视对照](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/fourth-floor-wabi/compare.html?lang=zh&room=plan&layout=grid)

## 日式侘寂 1.1

本次修订补上玄关帆布袋和室内鞋、编织竹筛、线装书与扶手盖毯。茶席放置茶则、茶巾和和果子，画室新增笔墨近景。障子在起居室一端重叠收起，给洗衣机留出开门空间。

从玄关走到右厅，先看到窗前的茶席，再看到壁龛里的挂轴和枝瓶。茶席以外保留木地板，家人去主卧无需穿过坐垫。左厅留给看窗景和聊天。两间厅都能坐在椅子上休息。

| 位置 | 本版布置 | 需要取舍的地方 |
| --- | --- | --- |
| 玄关 | 石面与木地板做平，设置靠墙换鞋凳、通长搁板、立镜、挂钩和格栅鞋柜 | 没有高差挡灰，石面要勤清理 |
| 左厅 | 木框长椅斜向窗景，配编织靠背单椅、自然边茶几、纸吊灯和落地行灯 | 取消固定电视位，适合交谈、阅读和听音乐 |
| 右厅 | 六张约 1.80 × 0.90 米的榻榻米错缝铺设，总尺寸约 3.61 × 2.71 米。桌边有四个坐垫，靠书架有一把扶手椅 | 低茶桌主要供席地使用。对起身不便的人，高座和餐桌更方便 |
| 餐厅 | 约 1.79 × 0.82 米的长桌，一侧为可移动的长凳，另一侧是三把椅子。餐边柜上层摆碗盘 | 桌面比 B 版窄，长凳中间的位置进出需让座 |
| 厨房和洗衣区 | 水槽顺斜窗，灶台和备餐面分列两侧，烤箱放低，洗衣机和洗衣盆并排 | 烤箱取物要弯腰，需核对设备开门和散热尺寸 |
| 主卧 | 低床面朝折窗，用半高床头隔出过道，折窗下设静坐席 | 窗下不做固定储物柜，留给人活动 |
| 其他四卧 | 客房地铺、临窗画桌、格栅读写区、圆镜梳妆台 | 地铺需要通风，客房若常住长者，建议换成常规高度的床 |
| 五处卫浴 | 陶盆、木格柜、圆镜、局部磨砂隔断和独立照明 | 台上盆高度、防潮收口与玻璃固定方式需要现场复核 |

### 怎么看

- 先看正俯视，比对三版的走道与坐向。室内机位随家具调整，透视图不能直接用来量尺寸。
- 28 张效果图包含正俯视、剖切鸟瞰、22 个室内视角和 4 个晚灯视角。点击「进入 3D」，可从平面图选房间，用方向键或摇杆走动，拖动查看四周。
- 门窗灯面板有 13 樘门、18 扇可动窗和 38 路灯，日间和夜间分别记录本次浏览中的开灯状态。障子、柜门和软装为固定模型。
- 对照页按空间和时段配对。25 组视图可在三版间切换，另外 8 组只有两版。侧把壶、挂轴壁龛等 C 版独有细节，可在本版的视角菜单里查看。

### 模型依据

沿用四楼 DWG 的墙柱、外轮廓、门洞和 16 段窗，外轮廓最大约 22.072 × 13.881 米。图中用途未定的中部区域留空。层高暂按 2.8 米、普通窗台按 0.9 米。尺寸取自概念模型，窗外景色、灯光、设备与水电位置仅作示意。下单或施工前需实测净宽、标高、开扇范围与机电点位。

Blender 文件默认显示剖切鸟瞰。查看完整模型时，打开 WallsUpper、WindowsUpper、DoorsUpper、HighLights 四个集合。网页漫游用压缩模型，材质和光影与离线渲染会有差别。

### 重建与检查

本目录按独立场景归档。平面沿用同一份图纸，门窗五金、基础构件、织物、植物、环境贴图和部分漫游模块使用同仓库的相对路径。木作、家具组合、茶器、壁龛、房间布局、灯具和主要表面由本目录生成。原有环境与织物素材见 [B 版说明](../fourth-floor-milano/README.md)。

1. 在 `spaces/source` 执行 `npm ci`。仓库已包含网页所需模型和渲染图，常规网站构建不用运行 Blender。
2. 如要修改几何，将环境变量 `PYTHON` 指向安装 Pillow、NumPy、embreex 和 bpy 4.4 的解释器。从本场景目录依次运行 `node model/build.mjs --web`、`python -B model/shade.py`、`node model/check-lamps.mjs`。模型、漫游索引、阴影及 layout.json 需匹配同一次构建。
3. 运行 `python -B model/render.py --view east --width 1188 --samples 8 --output renders/east.png`。其余视角见 scene.json，去掉扩展名，cover 改用 overview。俯视和鸟瞰用 1692 像素宽，后者可加 `--save-blend C-Wabi.blend`。环境变量 `WABI_IMPORT_CACHE` 可指定一个独立的临时 .blend 缓存路径。
4. 用可选依赖 sharp 运行 `node model/plates.mjs renders`，再运行 `node model/compare.mjs --web`。回到 `spaces/source` 执行 `npm run check:themes` 和 `npm run build`。用 `npm run pack:residence -- <输出目录>` 生成离线档案，保留网页旁的 GLB 和 scenes 子目录。
