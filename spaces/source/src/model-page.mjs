const entities = { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' };
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => entities[char]);

// Model and poster URLs belong to the same directory as this scene's page.
function assetPath(value) {
  const raw = String(value ?? '').trim();
  const base = new URL('https://scene.invalid/scenes/item/');
  const resolved = new URL(raw, base);
  if (!raw || /^[a-z][a-z\d+.-]*:|^[\\/]/i.test(raw) || raw.includes('\\') ||
      resolved.origin !== base.origin || !resolved.pathname.startsWith(base.pathname)) {
    throw new Error('Expected a scene-relative asset path: ' + raw);
  }
  return escape(raw);
}

export function renderModelPage(scene) {
  const title = escape(scene.title);
  const category = escape(scene.category);
  const summary = escape(scene.summary);
  const en = scene.en ?? {};
  const englishTitle = escape(en.title ?? scene.title);
  const englishSummary = escape(en.summary ?? scene.summary);
  const categoryLabel = category && `<span data-en="${escape(en.category ?? scene.category)}">${category}</span>`;
  const model = assetPath(scene.model);
  const cover = assetPath(scene.cover);
  const date = escape(scene.date);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <script src="../../../assets/language.js"></script>
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#20374a">
  <meta name="description" data-en-content="${englishSummary}" content="${summary}">
  <link rel="icon" href="data:,">
  <link rel="stylesheet" href="../../model.css">
  <title data-en="${englishTitle} · Spaces Archive">${title} · 空间建模笔记</title>
</head>
<body>
  <header class="mast"><div class="wrap mast-row">
    <a class="return" data-lang-link href="../../"><span aria-hidden="true">←</span> <span data-en="Spaces">场景目录</span></a>
    <a class="download" href="${model}" download><span data-en="Download GLB">下载 GLB</span> <span aria-hidden="true">↓</span></a>
    <select data-language aria-label="Language"><option value="en" lang="en">English</option><option value="zh" lang="zh-CN">中文</option></select>
  </div></header>
  <main class="wrap">
    <div class="heading">
      <div class="meta">${[categoryLabel,date && `<time datetime="${date}">${date}</time>`].filter(Boolean).join('<span aria-hidden="true"> / </span>')}</div>
      <h1 data-en="${englishTitle}">${title}</h1>
      ${summary ? `<p class="summary" data-en="${englishSummary}">${summary}</p>` : ''}
    </div>
    <section id="model-sheet" aria-label="三维模型" data-en-aria="3D model" data-scene-id="${escape(scene.id)}" data-model="${model}">
      <h2 class="sheet-head" data-en="Model view">模型视图</h2>
      <div class="viewport">
        <img id="model-poster" data-en-alt="${escape(en.alt ?? en.title ?? scene.alt ?? scene.title)}" src="${cover}" alt="${escape(scene.alt || scene.title)}">
        <canvas id="model" tabindex="0" aria-label="${title}，可旋转和缩放的三维模型" data-en-aria="${englishTitle}, a 3D model you can rotate and zoom" aria-describedby="model-hint" hidden></canvas>
        <div id="model-tools" class="tools" aria-label="观察工具" data-en-aria="View controls" role="group" hidden>
          <button type="button" id="zoom-in" aria-label="放大" title="放大" data-en-title="Zoom in" data-en-aria="Zoom in">+</button>
          <button type="button" id="zoom-out" aria-label="缩小" title="缩小" data-en-title="Zoom out" data-en-aria="Zoom out">−</button>
          <button type="button" id="reset-view" title="恢复初始视角" data-en-title="Reset the camera" data-en="Reset">复位</button>
        </div>
      </div>
      <div class="caption">
        <p id="model-status" role="status" aria-live="polite">模型预览</p>
        <p id="model-hint" hidden data-en="Drag to rotate. Scroll or pinch to zoom.">拖动旋转，滚轮或双指缩放。</p>
        <button type="button" id="model-retry" hidden data-en="Retry">重新加载</button>
      </div>
      <noscript><p>Enable JavaScript for the 3D view. 启用 JavaScript 可操作三维模型。</p></noscript>
    </section>
  </main>
  <script type="module" src="../../model-viewer.js"></script>
  <script type="module" src="../../viewer-language.js"></script>
</body>
</html>\n`;
}
