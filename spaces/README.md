# 空间档案馆

依据现场照片或平面图制作的个人三维空间笔记。第一个空间是 **606 寝室**：从走廊入口、两侧书桌、床尾到阳台洗手台，依据 23 张现场照片整理，尺寸按照片比例估算。[打开空间馆](https://dolomitiaugust.github.io/personal-web-collection/spaces/)

## 四楼住宅的装修方案

[五版正俯视对照](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/fourth-floor-paris/compare.html?lang=zh&room=plan&layout=grid) · [法式复古「左岸花园」](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/fourth-floor-paris/?lang=zh#living) · [E 版设计说明](source/scenes/fourth-floor-paris/README.md)

[四版正俯视对照](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/fourth-floor-song/compare.html?lang=zh&room=plan&layout=grid) · [现代宋式「汀山」](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/fourth-floor-song/?lang=zh#living) · [D 版设计说明](source/scenes/fourth-floor-song/README.md)

[三版正俯视对照](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/fourth-floor-wabi/compare.html?lang=zh&room=plan) · [进入六席茶间](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/fourth-floor-wabi/?lang=zh#east-3d) · [日式侘寂建模说明](source/scenes/fourth-floor-wabi/README.md)

四楼住宅按同一户型归档。A 版为包豪斯与黑胡桃，B 版为意式极简，C 版为日式侘寂，D 版为现代宋式，E 版为法式复古。在[住宅目录](https://dolomitiaugust.github.io/personal-web-collection/spaces/?lang=zh#fourth-floor)点选风格可切换大图，展开「筛选」可选房间、材质和时段。正俯视用于比较家具位置和动线，各版室内机位按实际坐向调整。

E 版 1.1 有 28 张效果图，左厅以装饰壁炉为中心，右厅放小三角钢琴，窗前设双人咖啡席。进入五版对照页可以查看同一房间的不同布置，也可以切换日景和晚灯。

C 版 1.1 有 28 张效果图和 22 个室内漫游机位。右厅为六席茶间与高座阅读角，左厅面向斜窗，主卧折窗下留静坐席。B 版 1.1 保留原有的 33 张效果图和 27 个室内机位。

[原 A / B 两版对照](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/fourth-floor-milano/compare.html) · [意式极简模型](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/fourth-floor-milano/) · [意式极简建模说明](source/scenes/fourth-floor-milano/README.md)

### 在电脑上离线浏览

从[空间档案馆](https://dolomitiaugust.github.io/personal-web-collection/spaces/?lang=zh)打开右上角的「离线下载」，选择一套方案。双击保存的 HTML 文件即可查看单个空间。住宅默认进入流畅画质，可切换到高清。轻量版包含漫游模型和效果图，原始 GLB 仍可在在线模型页单独下载。

[整套住宅下载](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/fourth-floor/offline.zip)包含 A、B、C、D、E 和五版对照页。完整解压后打开 `index.html`，保留同目录的文件与 `scenes` 文件夹。离线浏览需要启用 JavaScript，三维模式需要支持 WebGL 的浏览器。

## 收录空间

| 空间 | 类别 | 记录日期 | 入口 |
| --- | --- | --- | --- |
| 四楼住宅 | 住宅设计 | 2026-12-13 | [灯光对照](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/walnut-house/lighting.html?lang=zh) · [晚灯 3D](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/walnut-house/?lang=zh#evening-3d) · [五间卧室](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/walnut-house/?lang=zh#bedrooms-3d) · [卧室前后对照](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/walnut-house/bedrooms.html) · [从厨房进入 3D](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/walnut-house/?lang=zh#kitchen-3d) · [全屋鸟瞰](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/walnut-house/?lang=zh#overview) · [建模说明](source/scenes/walnut-house/README.md) |
| 606 寝室 | 居住空间 | 2026-11-28 | [交互模型](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/dorm-606/) · [建模笔记](source/scenes/dorm-606/README.md) |

寝室的旧视角链接会进入同一视角，原 `dorm-room.glb` 下载地址继续可用（新址见下）。

## 更新空间

住宅的源文件、模型和效果图放在 [source/scenes](source/scenes/)，共用的目录和漫游代码放在 [source/src](source/src/)。606 寝室沿用本目录的 `dorm-room.glb`、`preview.webp` 和 `study-*.webp`。新增空间时请参考[场景清单说明](source/README.md)。

本地预览使用 Node.js 24。从仓库根目录运行以下命令，在浏览器打开 `http://127.0.0.1:8000/spaces/`。

```sh
cd spaces/source
npm ci
npm run build:local
cd ../..
python -m http.server 8000 --bind 127.0.0.1
```

只提交源文件和素材。推送到 `main` 后，[发布工作流](../.github/workflows/pages.yml)会复制其余站点，在临时目录构建空间馆，校验模型、漫游和离线下载，最后发布整个站点。生成的网页、模型副本和压缩包不再提交到 Git。

[GitHub Releases](https://github.com/DolomitiAugust/personal-web-collection/releases) 提供离线文件，内容不变时复用已有版本。下载窗口中可勾选「改用站内下载」，原有站内链接及每套住宅的直接下载按钮继续可用。

## 来源与迁移

本馆由原独立仓库 `DolomitiAugust/dorm-room-3d` 整体迁入，迁入日期 2026-12-09。48 个原始文件按上述结构重新归档，逐文件映射记录见 `_migration_manifest.json`。原仓库在迁移验证通过后删除，页面与源码中的旧链接已统一改写到本馆：

- 空间目录：`https://dolomitiaugust.github.io/personal-web-collection/spaces/`
- 606 寝室：`https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/dorm-606/`
- 模型下载：`https://dolomitiaugust.github.io/personal-web-collection/spaces/dorm-room.glb`
- 源码归档：`https://github.com/DolomitiAugust/personal-web-collection/tree/main/spaces/source`

`source/.github/workflows/pages.yml` 是原仓库工作流的存档，当前发布配置在仓库根目录的 `.github/workflows/pages.yml`。
