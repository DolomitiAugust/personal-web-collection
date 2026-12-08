# 空间建模笔记

根据现场照片整理的个人 3D 空间模型集。每个空间有自己的网址、封面、建模说明和可下载模型。[打开空间目录](https://dolomitiaugust.github.io/personal-web-collection/spaces/)

## 首个模型 · 606 寝室

根据 23 张照片重建，从走廊入口、两侧书桌一直记录到阳台洗手台。尺寸按照片估算。[交互模型](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/dorm-606/) · [建模笔记](scenes/dorm-606/README.md) · [下载 GLB](https://dolomitiaugust.github.io/personal-web-collection/spaces/dorm-room.glb)

旧的寝室视角链接会进入同一视角，原有 GLB 下载地址继续可用。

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

在仓库根目录运行：

```sh
npm ci
npm run build
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

打开 `http://127.0.0.1:8000/` 查看目录。场景源码和素材放在 `scenes/`，共用目录与浏览器放在 `src/`。`docs/` 是生成的站点，寝室原有的下载文件和图版继续放在它的根目录。

推送到 `main` 后，GitHub Actions 会用两个临时模型检查目录排序、模型切换、缩放复位、下载和加载失败时的表现，再验证寝室的十二个视角、自由行走和旧链接。通过后发布到 GitHub Pages。测试用的模型不会出现在公开目录。
