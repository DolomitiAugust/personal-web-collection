# 乐谱档案馆

[打开乐谱档案馆](https://dolomitiaugust.github.io/personal-web-collection/scores/) · [返回总目录](https://dolomitiaugust.github.io/personal-web-collection/archives/)

每首曲目放在 `pieces/` 下的独立文件夹中。可以只放乐谱、只放实时跟谱教学网页，也可以同时提供两者。目录页只读取 [catalog.json](catalog.json)，点击曲目入口后才加载对应的文件。

## 添加曲目

1. 在 `pieces/` 下新建曲目文件夹。建议用小写英文和短横线命名。同一首曲子的不同编配可以分开建文件夹。
2. 放入乐谱和教学网页。教学页用相对路径引用同目录的音频、图片或脚本，例如 `./piano.mp3`。从教学页回到乐谱档案馆可以链接到 `../../`。
3. 在 [catalog.json](catalog.json) 的数组中添加一条记录。页面按数组顺序展示，提交到 `main` 后由 GitHub Pages 发布，无需另外构建或修改总目录。

以下文件名仅作示例。

```text
pieces/
  example-piece/
    score.pdf
    index.html
    piano.mp3
```

```json
[
  {
    "title": "曲名",
    "credit": "作曲者 · 编配者",
    "score": "example-piece/score.pdf",
    "lesson": "example-piece/index.html",
    "en": { "title": "Piece title", "credit": "Composer · Arranger" }
  }
]
```

`title` 是曲目名，`credit` 可省略。`score` 和 `lesson` 至少填写一个，路径都从 `pieces/` 算起。缺少的入口不会显示。乐谱可以是 PDF、图片或独立的 HTML 看谱页。实时跟谱由各曲目的教学 HTML 实现。

目录默认以英文展示。中英文名称不同时，原字段保留中文，在 `en` 下提供译名。英文版缺少译名时沿用原字段。

本仓库公开发布，收录前请确认乐谱与音频可以公开分享。

## 本地预览

在仓库根目录运行 `python -m http.server 8000`，打开 [乐谱档案馆](http://localhost:8000/scores/)。直接双击目录页时，浏览器可能阻止读取曲目清单。
