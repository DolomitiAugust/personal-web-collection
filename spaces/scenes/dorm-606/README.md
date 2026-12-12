# 606 寝室建模笔记

[打开寝室模型](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/dorm-606/) · [返回空间目录](https://dolomitiaugust.github.io/personal-web-collection/spaces/)

[下载 GLB 模型](https://dolomitiaugust.github.io/personal-web-collection/spaces/dorm-room.glb)

[查看黑帘床尾](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/dorm-606/#bed-end) · [查看左侧书桌](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/dorm-606/#left) · [查看右侧书桌](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/dorm-606/#right) · [查看阳台洗漱区](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/dorm-606/#balcony) · [从走廊看入口](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/dorm-606/#entrance) · [从阳台回看寝室](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/dorm-606/#balcony-return) · [查看洗手台近景](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/dorm-606/#vanity)

![寝室、阳台和卫生间的三维剖视图](https://dolomitiaugust.github.io/personal-web-collection/spaces/preview.webp)

模型根据 23 张照片确定布局，再用 Three.js 生成几何和材质。两侧带床帘的床沿过道摆放，靠灰门一端是书桌和挂衣架。左书架背靠灰门所在墙面，开口朝床和阳台。右书架沿长墙摆在蓝帘床尾。另一端的玻璃门通向阳台，面向栏杆时，左边是洗手台，右边是带淋浴和蹲厕的卫生间。所有尺寸均按照片估算。围帘内部和室外楼景缺少完整依据，已简化。发布的纹理由程序绘制，原始照片保存在本机。

黑帘床尾有灰色拉链网纱，行李箱上搭着两件外套。左桌的柜门敞开，柜内放着金属层架和书，台灯照向显示器后方。右桌紧挨蓝色床帘，桌上放着合起的笔记本和独立支起的平板，上方搁板摆着一大一小两台风扇。

从走廊看，灰门退在门洞里，外侧把手靠门扇右边。门右的黑框横窗、窗下的 606 门牌与深灰色门槛取自门外照片。门洞深度和窗高按照片比例估算，走廊只建了门前拍到的一段。

从阳台回望，深灰框玻璃门在左，带横档的纱窗在右。窗前的方腿凳托着橙色包装箱，白色塑料洗衣盆放在箱顶。黑石台面沿镜墙延伸到栏杆边，椭圆洗手盆嵌在靠外端。镜面反射对面的门窗和盆架。

## 阅读图页

从空间总览中的 A 至 F 标记或下方六张局部图版，可直接进入左右书桌、黑帘床尾、阳台洗漱区、走廊入口及阳台门窗的近景。平面索引中的红色箭头随观察位置变化，图页旁的笔记说明当前视角对应的照片细节。

- 选择观察位置可切换总览、俯视、室内和走廊机位。拖动旋转视角，滚轮或双指缩放。
- 选择“自由走动”进入第一人称。拖动环视，用 WASD、方向键或屏幕方向按钮行走。选择“退出走动”或按 Esc 返回。
- “阳台回望”按照片合上玻璃门和门后帘，选择“打开玻璃门”可查看两种状态。“自由走动”保留玻璃门当前的开合状态。打开玻璃门后，可以从寝室过道走到阳台，再转向卫生间。俯视时保留寝室与阳台、卫生间与阳台之间的两面隔墙和门窗。卫生间门靠近外栏杆，向卫生间内开启。

## 本地运行

安装 Node.js 和 npm 后，在仓库根目录运行：

```sh
npm ci
npm run build
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

浏览器打开 `http://127.0.0.1:8000/scenes/dorm-606/`。网页运行时所需的脚本均随站点提供。

## 本场景的模型源码

下表中的路径均以本场景目录为起点。

| 文件 | 内容 |
| --- | --- |
| `src/room.js` | 主体墙面、两扇门、空调、风扇和灯具 |
| `src/entrance.js` | 入口外立面、门洞、门槛、横窗和门牌 |
| `src/beds.js` | 床架、程序生成的图案和褶皱床帘 |
| `src/bed-end-detail.js` | 黑帘床尾网纱、行李箱、衣物和纸袋 |
| `src/left-desk-detail.js`、`src/right-desk-detail.js` | 两张书桌各自的设备、收纳和椅子 |
| `src/furniture-finishes.js` | 家具木纹与织物纹理 |
| `src/furniture.js` | 书桌柜、椅子、行李和双层挂衣架 |
| `src/balcony.js` | 阳台、洗手台、实时镜面、晾衣物和栏杆 |
| `src/balcony-laundry.js` | 盆架、包装箱、洗衣盆和台下衣物 |
| `src/bathroom.js` | 卫生间、淋浴、蹲厕和排气扇 |
| `src/notebook-plan.js` | 平面索引图、门扇开启方向和观察点 |
| `src/viewer.js`、`src/walk.js` | 视角、墙体剖切、空间示意图与走动范围 |

改动后运行 `npm run build` 更新网页。如需同步可下载模型，在本地打开 `http://127.0.0.1:8000/scenes/dorm-606/?export`，于浏览器开发者控制台运行 `await window.exportDormModel()`，用下载的文件更新 `docs/dorm-room.glb`。导出包含完整墙面和顶面。镜面在网页里实时反射，在 GLB 中使用可移植的金属材质。每次推送到 main，GitHub Actions 会重新构建网页，在 Chromium 中检查十二个视角和走动操作，生成模型、总览图和六张局部图版，并将验证通过的版本部署到 GitHub Pages。
