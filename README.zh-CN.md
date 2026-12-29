# 个人档案馆

[English](README.md) · **中文**

从总目录可以按兴趣进入不同的馆。各馆的网页、素材和资料来源都在本仓库维护。[打开档案馆目录](https://dolomitiaugust.github.io/personal-web-collection/archives/)

| 馆藏 | 内容 | 入口 |
| --- | --- | --- |
| 鸟类档案馆 | 按照片、鸟名、学名和分类查阅鸟种 | [浏览鸟馆](https://dolomitiaugust.github.io/personal-web-collection/) |
| 百年前，人们画出的未来 | 以 16 个生活领域整理 1804–1929 年间的未来想象图像 | [浏览图册](https://dolomitiaugust.github.io/personal-web-collection/futures/) · [资料说明](futures/README.md) |
| 游戏作品区 | 原创网页游戏源码归档：像素小鸡跑酷、实时多人联机博饼 | [查看游戏区](games/README.md) |
| 空间档案馆 | 四楼住宅的室内设计与 606 寝室的实景重建 | [四楼住宅 3D](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/walnut-house/?lang=zh#bedrooms-3d) · [灯光对照](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/walnut-house/lighting.html?lang=zh) · [卧室对照](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/walnut-house/bedrooms.html) · [606 寝室](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/dorm-606/?lang=zh) · [浏览空间馆](https://dolomitiaugust.github.io/personal-web-collection/spaces/?lang=zh) |
| 乐谱档案馆 | 按曲目整理乐谱、实时跟谱教学网页和配套素材 | [浏览乐谱档案馆](https://dolomitiaugust.github.io/personal-web-collection/scores/) · [收录说明](scores/README.md) |
| 罗摩 | 《与罗摩相会》的飞船剖面、柱面海和纽约岛 | [三维模型](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh) · [内壁展开图](https://dolomitiaugust.github.io/personal-web-collection/rama/map.html?lang=zh) · [坐标与依据](rama/README.md) |

### 界面语言

首次访问默认英文。在任一档案馆切换语言后，网站会在本机记住选择。[中文目录](https://dolomitiaugust.github.io/personal-web-collection/archives/?lang=zh)和[英文目录](https://dolomitiaugust.github.io/personal-web-collection/archives/?lang=en)可以直接分享。图片、PDF 和来源文献保留原文。

### 以后添加新馆

在仓库根目录为新馆建一个独立目录，放入它的 `index.html` 和所需素材，再在 [目录清单](archives/catalog.json) 末尾添加一条记录。可以复制已有条目：`title` 是馆名，`href` 是入口，`description` 是一句简介，`cover`、`alt` 和 `caption` 分别是封面路径、图片描述和图注。在同一条目的 `en` 对象中填写英文的 `title`、`description`、`alt` 和 `caption`。路径相对于 `archives/`，例如名为 `maps` 的子目录，其入口写作 `../maps/`。登记后目录会自动显示新馆；各馆页首可用相对链接返回总目录。

鸟馆使用仓库根路径，未来图册使用 `futures/`，游戏源码归入 `games/`，三维空间归入 `spaces/`，乐谱与跟谱教学归入 `scores/`。后续更新直接提交到本仓库对应的目录。用下方命令启动本地服务后，可从 `http://localhost:8000/archives/` 浏览总目录。

### 空间档案馆

[四楼住宅](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/walnut-house/?lang=zh#bedrooms) 依据平面图建模，可[比较五间卧室](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/walnut-house/bedrooms.html)、[从厨房进入 3D](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/walnut-house/?lang=zh#kitchen-3d)，或直接查看[灶台备菜](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/walnut-house/?lang=zh#prep)、[窗边水槽](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/walnut-house/?lang=zh#sink)和[厨房晚灯](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/walnut-house/?lang=zh#supper)。[606 寝室](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/dorm-606/?lang=zh) 依据 23 张现场照片重建，可从床间过道走到阳台。

GitHub Actions 从 `spaces/source/` 构建整个空间馆。要在本地浏览，请先在该目录依次运行 `npm ci` 和 `npm run build:local`，然后从仓库根目录启动本地服务。详见[空间馆说明](spaces/README.md)。

### 游戏源码区

`games/` 收录个人开发的网页游戏，每个游戏一个独立子目录，保留完整源码与运行说明。这里保存的是游戏源码。请在对应目录 `npm install` 后本地运行，或自行构建部署。新增游戏与归类方式见 [games/README.md](games/README.md)。

## 鸟类档案馆

按真实摄影浏览鸟种，也可以按鸟名、学名或分类查阅全球名录。[打开档案馆](https://dolomitiaugust.github.io/personal-web-collection/)

首次访问默认英文和暗色。页首可切换为中文。切换会保留当前档案、筛选条件和页码，语言与明暗偏好分别保存。也可直接打开[中文版](https://dolomitiaugust.github.io/personal-web-collection/?lang=zh)。

封面照片可直接打开对应档案。图库左侧是分类目录，右侧的照片签列鸟名与学名，窄屏上简化为鸟名。打开档案可查分类、英文分布原文、已有简介、照片出处和使用许可。在全球名录中，可用中文名、地区别名、英文名或学名检索，也可按目、科或照片收录情况筛选。没有可靠照片的物种同样保留独立档案。[查看照片待补的物种](https://dolomitiaugust.github.io/personal-web-collection/#checklist?media=missing)

## 本地运行

在仓库根目录运行以下命令，然后打开浏览器访问本机的 8000 端口。

```sh
python -m http.server 8000
```

## 照片与署名

页首和扉页使用蓝脚鲣鸟实拍。点击扉页照片可打开该物种档案。

这是个人非商业档案馆。照片各自遵循其文件页的许可，包括只允许非商业使用的作品。选集和全球图库都保留摄影者、来源页、许可链接和图像处理说明。总览使用本地缩略图。点进物种档案，优先显示馆内保存的大图或摄影者上传的同一张原片。馆藏标本和历史影像单独标记。[摄影来源和筛选方式](data/OBSERVATIONS.md)

## 资料与维护

- 分类、分布和目科英文名采用 AviList v2026。[名录说明](data/AVILIST.md)
- 中文名、区域别名及目科名分别记录了来源和许可。[中文名索引](data/CHINESE-NAMES.md)
- 物种简介按档案加载，并保留语言和出处。[摘录说明](data/ACCOUNTS.md)
- 外部物种资料以已核实的编号关联 eBird、BirdLife、Birds of the World、iNaturalist 和 GBIF。[外部资料索引](data/references.json)

Python 3.10 及以上版本可运行维护脚本。照片下载和检查还需要 Pillow。以下命令适用于已经克隆的仓库。

```sh
python -m pip install Pillow
python scripts/sync_photos.py --verify-only
python scripts/apply_photo_review.py --verify-only
python scripts/check_archive.py --gaps data/gaps.csv --english-gaps data/gaps-en.csv
```

补充选集时，先在 `data/photos.json` 登记物种、原始照片页、摄影者和逐图许可，再运行 `python scripts/sync_photos.py`。更新全球图库时按摄影索引的说明合并来源快照，再缓存缩略图。已有图片经检查后复用。最后运行覆盖检查，提交索引和图片。GitHub Pages 从 `main` 分支根目录发布。[全球图库维护步骤](data/OBSERVATIONS.md) · [Commons 实拍复核记录](data/COMMONS-PHOTOS.md)

原有 `/bird-archive/` 网页地址仍可访问，由个人主页定时同步本仓库内容。
