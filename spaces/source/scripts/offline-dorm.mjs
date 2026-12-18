import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { build } from 'esbuild';

// The notebook creates its model in JavaScript. Only its study plates and
// fallback poster come from the published archive outside the source tree.
export async function buildDormOffline({ dir, root, language }) {
  const src = path.join(dir, 'src');
  const text = name => readFile(path.join(src, name), 'utf8');
  const [template, styles, viewer, translations, license] = await Promise.all([
    text('index.html'), text('style.css'), text('viewer.js'),
    readFile(path.join(root, 'src/viewer-language.js'), 'utf8'),
    readFile(path.join(root, 'node_modules/three/LICENSE'), 'utf8')
  ]);

  // Drop the build-only ?export branch before bundling. No GLB or dynamic
  // import is needed when opening this page directly from a file manager.
  const { outputFiles } = await build({
    stdin: {
      contents: viewer.replace("new URLSearchParams(location.search).has('export')", 'false'),
      resolveDir: src, sourcefile: 'viewer.js'
    },
    bundle: true, write: false, minify: true, target: 'es2020', format: 'iife',
    legalComments: 'eof'
  });

  let html = template
    .replace(/<a class="brand"[^>]*>.*?<\/a>/s,
      '<span class="brand"><span data-icon="notebook" aria-hidden="true"></span>' +
      '<span data-en="Offline copy">离线版</span></span>')
    .replace(/<noscript>.*?<\/noscript>/s,
      '<noscript>Enable JavaScript to explore the model. 请启用 JavaScript 操作模型。</noscript>')
    .replace(/<a\b[^>]*\bhref="(?!#)[^"]*"[^>]*>.*?<\/a>/gs, '')
    .replace(/<script\b[^>]*\bsrc="[^"]*"[^>]*><\/script>/g, '')
    .replace(/<link rel="stylesheet"[^>]*>/, '');

  const files = new Set([...html.matchAll(/<img\b[^>]*\bsrc="\.\.\/\.\.\/([\w-]+\.webp)"/g),
    ...styles.matchAll(/url\(['"]?\.\.\/\.\.\/([\w-]+\.webp)/g)].map(match => match[1]));
  const images = new Map(await Promise.all(Array.from(files, async name => {
    const bytes = await readFile(path.resolve(root, '..', name));
    return [name, 'data:image/webp;base64,' + bytes.toString('base64')];
  })));
  const embed = content => content.replace(/\.\.\/\.\.\/([\w-]+\.webp)/g, (_, name) => images.get(name));
  html = embed(html);
  const css = embed(styles);
  if (/\b(?:src|href)="(?!#|data:)/.test(html) || /url\((?!['"]?data:)/.test(css)) {
    throw Error('606 离线页仍有未嵌入的资源或链接');
  }

  const script = code => '<script>' + code.replace(/<\/script/gi, '<\\/script') + '\n</script>';
  const policy = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:";
  return html.replace('</head>', () =>
    `<meta http-equiv="Content-Security-Policy" content="${policy}">\n` +
    script(language) + '\n<style>' + css + '</style>\n</head>')
    .replace('</body>', () => '<!-- three.js\n' + license + '-->\n' +
      script(outputFiles[0].text) + '\n' + script('(()=>{\n' + translations + '\n})();') + '\n</body>');
}
