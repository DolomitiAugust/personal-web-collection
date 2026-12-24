// Stage the whole Pages site in a new directory outside the checkout.
// Preserve the other archives exactly. Only spaces/ has generated files.
import {execFileSync} from 'node:child_process';
import {mkdir,copyFile,readFile,stat} from 'node:fs/promises';
import {resolve,dirname,join,relative,isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {buildArchive} from '../build.mjs';

const root=fileURLToPath(new URL('../../../',import.meta.url));
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:8*1024*1024});
const preview=process.argv.includes('--spaces-only');
assert(process.argv[2] && !process.argv[2].startsWith('-'),'Pass a new staging directory');
const out=resolve(process.argv[2]);
const rel=relative(root,out);
assert(isAbsolute(rel)||rel.split(/[\\/]/)[0]==='..','Stage outside the source tree');
await mkdir(out);
const archive=join(out,'spaces');
const files=git('ls-files','-z').split('\0').filter(Boolean);
const generated=/^spaces\/(?:scenes\/|source\/|index\.html$|viewer-language\.js$|three-LICENSE\.txt$|\.nojekyll$)/;
let copied=0;
for(const file of files){
 if(generated.test(file)||file.startsWith('.github/')||file==='.gitignore')continue;
 if(preview&&!file.startsWith('spaces/')&&!file.startsWith('assets/'))continue;
 const dest=join(out,file);
 await mkdir(dirname(dest),{recursive:true});
 await copyFile(join(root,file),dest);
 copied++;
}
console.log('Copied',copied,'tracked static site files');
await buildArchive({outDir:archive});
await copyFile(join(root,'spaces/source/scenes/dorm-606/README.md'),join(archive,'scenes/dorm-606/README.md'));

// Old tabs may still hold the pre-migration viewer or its preload links.
// Include these small modules while rolling out the shared loader.
for(const file of files.filter(f=>/^spaces\/scenes\/[^/]+\/(engine|chunk)-[A-Z0-9]+\.js$/.test(f))){
 await copyFile(join(root,file),join(out,file));
}

const digest=async file=>createHash('sha256').update(await readFile(file)).digest('hex');
const manifest=JSON.parse(await readFile(join(archive,'scenes/.generated-files.json')));
let checked=0;
for(const key of manifest){
 const target=join(archive,key);
 assert((await stat(target)).size>0,key);
 if(!/\.(glb|webp|jpg|bin|hdr|png)$/.test(key)||/\/walk-[a-f0-9]+\.bin$/.test(key))continue;
 const src=join(root,'spaces/source',key);
 assert.equal(await digest(target),await digest(src),key);
 checked++;
}
const routes=['spaces/index.html','spaces/preview.webp','spaces/dorm-room.glb','spaces/scenes/dorm-606/index.html',
 'spaces/scenes/fourth-floor/offline.zip','spaces/scenes/fourth-floor-paris/compare.html','assets/language.js'];
if(!preview)routes.push('index.html','archives/index.html','scores/index.html','futures/index.html');
for(const key of routes)assert((await stat(join(out,key))).size>0,key);
console.log('Verified',checked,'unchanged scene assets and',routes.length,'entry points');
