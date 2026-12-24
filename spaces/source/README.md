# 空间建模笔记

根据现场照片整理的个人 3D 空间模型集。每个空间有自己的网址、封面、建模说明和可下载模型。[打开空间目录](https://dolomitiaugust.github.io/personal-web-collection/spaces/)

## 首个模型 · 606 寝室

根据 23 张照片重建，从走廊入口、两侧书桌一直记录到阳台洗手台。尺寸按照片估算。[交互模型](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/dorm-606/) · [建模笔记](scenes/dorm-606/README.md) · [下载 GLB](https://dolomitiaugust.github.io/personal-web-collection/spaces/dorm-room.glb)

旧的寝室视角链接会进入同一视角，原有 GLB 下载地址继续可用。

## 目录导航

首页以剖切图列出住宅和寝室。选择住宅进入 `#fourth-floor`，点击风格预览同一房间，选择「对比方案」并排浏览。筛选和离线下载按需展开。已有的 `?room=…&time=…` 住宅链接、寝室视角锚点和单一住宅的离线目录仍可使用。

`src/catalog-page.mjs` 生成页面，引入 `src/catalog.css` 和 `src/catalog-view.mjs`。页面生成时将样式和交互程序内联，首页不加载三维引擎。构建时用 sharp 把住宅封面和每套方案的左厅缩略图嵌入目录，访客切换房间时只请求选中方案的大图。看图和对比页共用带版本号的图片地址。

## 同一住宅的不同装修方案

一个实际户型对应一个 `project.id`。四楼住宅统一用 `fourth-floor`，其他住宅另建项目。没有 project 的场景（例如 606 寝室）沿用旧目录方式。

- 风格用 `theme.id` 与项目内固定的 `edition` 区分。A 是 `bauhaus-walnut`，B 是 `italian-minimal`，C 是 `wabi-sabi`，D 是 `modern-song`，E 是 `french-vintage`。新风格使用独立场景目录、新标识与新字母。
- 同一风格的小改动沿用主题和字母，递增 `version`。保留多个修订时给每个修订单独的场景目录和离线文件名。目录在各风格下按版本号从新到旧排列。
- `materials` 与 `rooms` 用稳定标识和中英文名。相同房间复用同一个标识。日光图填入 `day`，晚灯图存在时再填 `evening`。封面列入 `cover`，其余文件列入 `assets`。可选的 `comparison` 与 `comparisonLabel` 指向对应方案的对照页。
- 新主题先画平面布局，说明坐向、活动分区和通道，再设计独立的主家具、固定收纳、照明和材质。保留原户型及同机位对照。仅改变配色、面材或装饰时归入原风格修订。
- 整屋检查应包括门窗开启、主要家具的碰撞边界、默认视角和日夜灯光。使用 `npm run check:themes` 校验标识、版本号、双语标签和图片文件。使用 `npm run pack:residence -- <输出目录>` 生成四楼住宅离线档案。

[意式极简的配置](scenes/fourth-floor-milano/scene.json) · [意式极简说明](scenes/fourth-floor-milano/README.md) · [日式侘寂的配置](scenes/fourth-floor-wabi/scene.json) · [日式侘寂说明](scenes/fourth-floor-wabi/README.md)

[现代宋式的配置](scenes/fourth-floor-song/scene.json) · [现代宋式设计与建模说明](scenes/fourth-floor-song/README.md)

[法式复古的配置](scenes/fourth-floor-paris/scene.json) · [法式复古设计与建模说明](scenes/fourth-floor-paris/README.md)

## 室内行走

五套住宅沿用各自的机位、家具边界和门扇位置。进入房间时保留原构图。移动后视线会平缓过渡到行走高度，单独转头或在原地被墙挡住不会触发起身。可在「设置 → 行走视高」选择 1.20 至 1.85 米之间的六档高度，默认 1.54 米。浏览器允许本地存储时，五套在线方案共用这个选择。

键盘用 WASD 或方向键行走，按住 Shift 加快步速，Q 和 E 左右转头。触屏用摇杆控制速度与方向，单指拖动转头，双指缩放。选择房间或复位会回到原预设机位。启用系统的「减弱动态效果」后，速度和视高直接切换。

在 `spaces/source` 运行 `node scripts/check-walk-motion.mjs` 检查短按、转向、不同帧率和视高过渡。用 `node scripts/check-walk-collision.mjs` 检查家具、墙角和动态门扇，再用 `npm run check:scale` 复核整屋连通性。

## 家居交互

室内漫游时打开「空间控制 → 家居」（Controls → Home）。按距离排列的列表中，点名称可切到近景，点右侧开关可留在原地操作。也可以在画面中点物件，或使用近景下方的按钮。打开柜门和抽屉前要留出活动空间。

五套方案共 102 个操作项，包括 21 个柜门和抽屉、32 组窗帘及遮阳构件、38 处水龙头和 11 台电器及灶具。窗帘按所在窗户调节室内天光。切换机位会保留开关状态，刷新页面会恢复初始状态。在线和离线 HTML 均支持交互，单独导出的 GLB 为静态模型。

在 `spaces/source` 运行 `node scripts/check-cabinets.mjs`、`node scripts/check-curtains.mjs`、`node scripts/check-taps.mjs` 和 `node scripts/check-appliances.mjs` 检查五套模型的交互。窗户采光测试在 `scripts/check-lighting.mjs` 中。

## 漫游音效

进入室内后，在「设置 → 漫游音效」打开声音。新页面默认静音。切回鸟瞰、效果图或离开标签页时停止播放，回到当前漫游时沿用开关状态。五套在线和离线版本都使用浏览器本地合成，无需下载音频。

脚步按碰撞处理后的位移触发。木地板、石砖与织物各有音色，地毯、榻榻米和浴垫的范围在 `src/footing.js` 中。改动地面铺装时请同步更新。门窗以实际开合进度发声。窗外声根据时段、窗扇位置和视线方向变化，墙体和关闭的门会衰减声音。这是对室内听感的近似，不能用于测算建筑隔声量。

在 `spaces/source` 运行 `node scripts/check-footing.mjs` 复核铺装，运行 `node scripts/check-room-sound.mjs` 检查方向、遮挡、开合、步频和合成音量。

## 四楼住宅材质

各版的 `model/palette.mjs` 分别描述木纹、石材、织物和金属表面。比如黑胡桃的光泽来自木皮扫描图，宋式青瓷的颜色、起伏和粗糙度来自同一组开片纹。修改某一版时先看它的配方和 `model/textures.mjs` 中的物件分配。共用的 [贴图生成器](scenes/fourth-floor-milano/model/surface-kit.mjs) 提供无缝采样和法线计算。

[模型导出](src/residence-materials.mjs) 为两种 GLB 设置清漆和织物光泽，移除被替代的贴图。[离线渲染](src/cycles_finishes.py) 保留已连接的贴图。重新生成完整模型和漫游模型后，在 `spaces/source` 执行 `node scripts/check-materials.mjs`，也可以加上版本字母单独检查，例如 `node scripts/check-materials.mjs D E`。检查范围包括材质分配、纹理坐标、贴图像素和光泽参数。

## 住宅首次加载

普通看图时先请求当前房间的效果图。进入 3D 后，引擎、光照资源和漫游模型并行加载，画出第一帧后才收起效果图。直接打开 `#living-3d` 等链接时，浏览器可提前请求引擎和前三个模型分片。浏览器已缓存完整模型时会跳过分片预加载。

构建时将 `walk.glb` 用 gzip 无损压缩，再按大小分成最多 6 个 `walk-<内容摘要>.bin` 静态文件。首次进入时并行请求各分片，连接中断时用 Range 补齐缺失的字节。服务器忽略 Range 时仅重取受影响的分片。支持 Web Crypto 的浏览器会校验分片和完整模型的 SHA-256，缓存命中时也会校验模型。分片重试或解压失败时回退到原始 GLB。访客离线包内嵌模型，无需额外下载分片。

构建脚本从每套漫游模型提取实际使用的材质组合。浏览器确认需要下载，且 150 毫秒后仍在等待模型时，若支持并行编译，就利用这段时间准备环境光和材质着色器。正式场景接手后释放临时材质。缓存命中、离线打开或不支持并行编译时，直接由正式场景准备着色器。鸟瞰视角第一次进入室内时才生成窗外景物。

室内视角下，被整面墙挡住的家具暂时移到图层 1。观察相机只看图层 0，太阳的阴影相机同时看图层 0 和 1。每帧结束后恢复原图层。运行 `node scripts/check-first-light.mjs` 验证材质组合、预编译与回退，再运行 `node scripts/check-visibility.mjs` 检查五套住宅的投影对象及图层恢复。

在 `spaces/source` 下运行 `node scripts/check-walk-transfer.mjs` 验证分段、网络中断、文件完整性和回退。发布使用 `node --input-type=module -e "import {buildArchive} from './build.mjs'; await buildArchive({outDir:'..'})"`。

## 访客离线版

构建时由 `scripts/offline-visitor.mjs` 生成每个住宅方案的 `offline.html`。文件内嵌漫游模型、灯光、碰撞、效果图、语言脚本和 Three.js，按需解码，不包含原尺寸 GLB。606 寝室由 `scripts/offline-dorm.mjs` 打包程序化建模代码和七幅插图。`scripts/offline-project.mjs` 还会生成住宅整套 ZIP，包含独立播放器、目录、五版对照和对应图片。

在 `spaces/source` 执行 `node scripts/check-downloads.mjs ..` 可验证发布目录，默认参数验证 docs。测试与 check-catalog 共用 playwright-core 和可选的 CHROME_EXECUTABLE，会点击目录下载并在禁用网络的独立浏览器环境里打开文件。

## 添加一个空间

例如准备发布工位时，在 `scenes/workstation/` 放入模型、封面和 `scene.json`。目录名使用小写英文字母、数字和连字符，它也是公开网址的最后一段。

```text
scenes/workstation/
  scene.json
  model.glb
  cover.webp
```

下面是清单示例。将内容和日期换成该次记录的实际信息。

```json
{
  "title": "我的工位",
  "category": "工作空间",
  "summary": "从座位看桌面设备、桌下收纳和走道。",
  "date": "2026-11-29",
  "model": "model.glb",
  "cover": "cover.webp",
  "alt": "从椅子后方看到的工位模型"
}
```

模型采用自带纹理的 GLB，封面支持 WebP、PNG、JPEG 和 AVIF。路径相对于本场景目录。提交后，首页按记录日期从新到旧列出场景。新模型自动获得旋转、缩放、复位和下载功能，无需改首页或寝室代码。浏览目录只加载封面，打开详情才加载所选模型。

`scene.json` 以外的工作草稿可以单独保存；只有清单中声明的素材会复制到发布目录。此仓库是公开的，私人照片请保存在仓库外。需要自由行走、交互门窗等定制功能时，可参考 [606 寝室](scenes/dorm-606/) 的 `type: "notebook"` 结构，在本场景的 `src/` 放页面、样式和入口脚本。额外发布的静态素材可在清单 `assets` 数组中列出。

## 本地预览与发布

在 `spaces/source` 运行 `npm ci` 和 `npm run build:local`，再从仓库根目录启动本地服务器。完整步骤和发布说明见[空间馆说明](../README.md)。以下命令用于检查一次性构建，输出目录须位于仓库外且尚未创建。

```sh
node scripts/stage-site.mjs /tmp/collection-preview --spaces-only
node scripts/check-downloads.mjs /tmp/collection-preview/spaces
```

浏览器测试使用 `playwright-core` 和 Chrome。可设置 `PLAYWRIGHT_CORE_MODULE` 和 `CHROME_EXECUTABLE` 指向本机模块和浏览器。启动 HTTP 服务后，运行 `node scripts/check-published-tours.mjs http://127.0.0.1:8000/spaces/ --shared` 验证五套在线漫游和共享引擎。完整站点构建使用非稀疏检出并省略 `--spaces-only`。
