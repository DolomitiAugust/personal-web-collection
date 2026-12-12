# 四楼住宅 · 黑胡桃木与暖米灰

[浏览模型与效果图](../../../scenes/walnut-house/) · [通用 GLB 文件](model.glb)

根据四楼变动布局建模，保留斜外墙、折窗、两处起居室、餐厨区和五间卧室。图纸中部未注明用途的空间留空。两厅保留图纸中的墙、门和窗，重新安排坐席和视听设备。五间卫浴和外置台盆区各自成组。

北美黑胡桃木色的实木家具搭配燕麦色布艺和暖米灰哑光砖。左厅用约 3 米宽的低座沙发、不规则弧边胡桃木茶几和黄铜褶罩落地灯，朝向电视和低柜。右厅沿原电视墙放置约 3.36 米宽的黑胡桃木书柜。唱机和两只音箱共用中部开放格，底柜收纳黑胶。深棕皮椅配独立脚凳，旁边是橄榄绿软包木椅和共用边几。去窗边茶桌的通道留在书墙一侧。

餐厅六把黑胡桃木餐椅配弧框藤编靠背和燕麦色坐垫，餐边柜两扇长虹玻璃门之间设三层抽屉。餐桌上方用分层吊灯，沙发边和餐边柜分别摆放乳白色、深绿色蘑菇灯。厨房配置洗碗机、烤箱和四门冰箱。图纸未标独立阳台，厨房外沿斜窗的第二组台面改作洗衣台，保留小水槽。

网页可看 26 张效果图，在 22 个室内位置环顾，也可以切换到 24 个鸟瞰角度。推拉窗有双轨、窗锁、密封条和拉手，折窗两侧短玻璃固定。按「推开窗」可同步滑动活动窗扇。日光和晚灯共用同一套材质，静态效果图使用光线追踪，网页用简化光照模拟灯槽反射。

## 尺寸与假设

- 平面坐标按毫米整理，模型以米为单位。建筑外轮廓最宽 22.072 米，含折窗最深约 13.881 米。门洞 13 处，窗分 16 段。
- 室内净高暂按 2.80 米，普通窗台按 0.90 米，卫浴高窗和折窗另按 1.35 米、0.53 米估计。周边吊顶下落约 154 毫米，中间保持原高度。门窗的开启量用于展示。
- 普通空间暖米灰地砖按 1500 × 750 毫米排缝，湿区按 600 × 300 毫米。饰面、灯光、门窗立面、柜体及软装均为拟定方案。图中的太阳方向和室外景观用于效果演示。
- 本页用于比较装修效果。图纸的平面轮廓和房间安排可在文件中还原，公开前请确认分享范围。

## 修改与重建

在 `spaces/source` 中执行 `npm ci`，再切换到本目录。建筑毫米坐标保存在 `model/plan.json`，家具按原平面参照坐标换算。建模模块按区域分开，材质、纹理和墙体在独立模块管理。

```sh
node model/build.mjs
node model/offline.mjs Walnut-House.html
```

第一条重建 GLB，第二条把已有图片和最新模型嵌入离线网页。页面使用本地 Three.js，打包后无需联网。更改模型后需要另行重新渲染效果图。

使用包含 bpy 4.4 的 Python 或 Blender 后台渲染。示例中的 `--output` 指定 PNG，网页使用同一效果图转换的 WebP。只需生成 Blender 文件时，可指定 `--save-blend` 并加 `--save-only`。

```sh
python -B model/render.py --view living --width 1840 --samples 20 --output living.png
python -B model/render.py --view evening --width 1600 --samples 20 --output evening.png
python -B model/render.py --view east --save-blend Walnut-Music.blend --save-only
python -B model/render.py --view overview --save-blend Walnut-House.blend --save-only
```

机位包括 `overview`、`plan`、`living`、`evening`、`cinema`、`stereo`、`studio`、`listening`、`chair`、`credenza`、`lamp`、`records`、`reading`、`laundry`、`pantry`、`east`、`dining`、`tea`、`kitchen`、`bathroom`、`detail`。五间卧室依次对应 `sw`、`nw`、`bedroom`、`ne`、`bay`。鸟瞰图使用 `cover.webp`，其余图片使用对应机位名。

## 素材

扫描贴图及环境光来自 Poly Haven 的 [Black Walnut Veneer 02](https://polyhaven.com/a/black_walnut_veneer_02)、[Rough Linen](https://polyhaven.com/a/rough_linen) 和 [Lythwood Terrace](https://polyhaven.com/a/lythwood_terrace)，按 [CC0](https://polyhaven.com/license) 使用。网页用的室外全景由同一环境贴图转换。家具、装饰画和植栽由本目录的建模程序生成。
