// WebP export for the stills rendered by render.py. Supply a render directory
// or let it use the scene's renders/ folder. Requires the optional sharp package.
import {readFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';
const root=process.argv[3]?resolve(process.argv[3]):fileURLToPath(new URL('../',import.meta.url));
const input=resolve(process.argv[2]||join(root,'renders'));
const {rooms}=JSON.parse(readFileSync(join(root,'scene.json'),'utf8'));
for (const {day,evening} of rooms) {
 for (const file of [day,evening].filter(Boolean)) {
  const view=file==='cover.webp'?'overview':file.slice(0,-5);
  const image=await sharp(join(input,view+'.png')).webp({quality:91,effort:5}).toFile(join(root,file));
  console.log(view,image.width,image.height,image.size);
 }
}
