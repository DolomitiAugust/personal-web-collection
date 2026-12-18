// Builds an offline folder for one project. A portable copy has its own
// language script, local file links and image thumbnails, without a server.
import {readFileSync as read, writeFileSync as write, mkdirSync as mkdir, copyFileSync as copy, readdirSync as list} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join,resolve} from 'node:path';
import {renderCatalog} from '../src/catalog-page.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const dest=resolve(process.argv[2]||'home-archive');
mkdir(dest,{recursive:true});
const scenes=[];
for(const id of list(join(root,'scenes'))){
  const dir=join(root,'scenes',id);
  const scene={...JSON.parse(read(join(dir,'scene.json'),'utf8')),id};
  if(scene.project?.id!=='fourth-floor')continue;
  const file=scene.offlinePage||id+'.html';
  const folder=join(dest,'scenes',id);
  mkdir(folder,{recursive:true});
  for(const {day,evening} of scene.rooms){
    for(const name of [day,evening].filter(Boolean))copy(join(dir,name),join(folder,name));
  }
  const separate=id!=='walnut-house';
  if(separate)copy(join(dir,scene.model),join(dest,file.replace(/\.html$/,'.glb')));
  execFileSync(process.execPath,['model/offline.mjs',join(dest,file),...(separate?['--archive']:[])],{cwd:dir,stdio:'inherit'});
  if(id==='walnut-house'){
    // The original viewer hid its archive link for single-file downloads.
    const page=join(dest,file);
    let html=read(page,'utf8').replace('href="../../"','href="index.html"');
    html=html.replace('</body>','<script>document.getElementById("archive").hidden=false;<\/script></body>');
    write(page,html);
    copy(join(dir,'lighting.html'),join(dest,'四楼住宅-灯光前后对照.html'));
    copy(join(dir,'bedrooms.html'),join(dest,'四楼住宅-卧室前后对照.html'));
  }
  // Offline viewers link back to the selected style in the local catalog.
  const viewerPath=join(dest,file);
  const viewer=read(viewerPath,'utf8').replace(/(id="archive" data-lang-link href=")(?:\.\/)?index\.html"/,
    '$1./index.html?style='+encodeURIComponent(scene.edition)+'"');
  write(viewerPath,viewer);
  if(id==='fourth-floor-milano'){
    execFileSync(process.execPath,['model/milano-compare.mjs',join(dest,'B-Compare.html')],{cwd:dir,stdio:'inherit'});
    scene.offlineComparison='B-Compare.html';
  }
  if(scene.comparison && id!=='fourth-floor-milano'){
    const comparison=scene.edition+'-Compare.html';
    execFileSync(process.execPath,['model/compare.mjs',join(dest,comparison)],{cwd:dir,stdio:'inherit'});
    scene.offlineComparison=comparison;
  }
  scenes.push({...scene,offlineViewer:'./'+file});
}
const language=read(join(root,'../../assets/language.js'),'utf8').replace("requested() || saved() || 'en'","requested() || 'zh'");
const page=renderCatalog(scenes)
 .replace('href="./"','href="./index.html"')
 .replace('<script src="../assets/language.js"></script>',()=>'<script>'+language+'</script>');
write(join(dest,'index.html'),page);
console.log('Portable project:',dest,scenes.length);
