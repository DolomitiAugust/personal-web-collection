// Run from this directory with Node.js and sharp installed. Never overwrite source scans.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

async function build() {
  const root = __dirname;
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const files = [...html.matchAll(/data-src="images\/([\w.-]+)"/g)].map(match => match[1]);
  const output = path.join(root, 'thumbs');
  const names = new Set();
  fs.mkdirSync(output, { recursive: true });
  for (const file of files) {
    const name = path.parse(file).name + '.webp';
    if (names.has(name)) throw Error('Duplicate thumbnail: ' + name);
    await sharp(path.join(root, 'images', file))
      .rotate()
      .resize(512, 360, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 72, effort: 5 })
      .toFile(path.join(output, name));
    names.add(name);
  }
  if (!names.size || names.size !== (html.match(/class="imgbtn"/g) || []).length) {
    throw Error('Check original paths in the gallery');
  }
  console.log('Generated', names.size, 'previews');
}
build().catch(error => { console.error(error); process.exitCode = 1; });
