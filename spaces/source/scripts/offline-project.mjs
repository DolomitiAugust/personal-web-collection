// Reuse the fourth-floor players in an optional comparison bundle. Keep it out
// of the browsing path: the browser requests the ZIP only on a download click.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {zipSync,strToU8} from 'three/addons/libs/fflate.module.js';
import {renderCatalog} from '../src/catalog-page.mjs';

export async function buildVisitorPack(list,outDir,language,generated){
 const designs=list.filter(s=>s.project?.id==='fourth-floor'&&s.visitor)
  .sort((a,b)=>a.edition.localeCompare(b.edition));
 if(designs.length<2)return;
 const {renderComparison}=await import('../scenes/fourth-floor-wabi/model/compare.mjs');
 const files=Object.create(null),pages=[];
 for(const scene of designs){
  const {visitor, ...data}=scene;
  const folder=join(outDir,'scenes',scene.id);
  const player=await readFile(join(folder,'offline.html'),'utf8');
  // The ZIP contains the catalog and comparison. Restore the relevant
  // navigation on each page without making the single-file copies depend on it.
  const home='<a data-lang-link href="./index.html?style='+encodeURIComponent(scene.edition)+'" data-en="← Archive">← 住宅档案</a>';
  files[visitor.name]=strToU8(player.replace('<header class="mast wrap">','<header class="mast wrap" style="gap:14px">'+home));
  for(const room of data.rooms)for(const file of [room.day,room.evening].filter(Boolean)){
   files['scenes/'+scene.id+'/'+file]=[new Uint8Array(await readFile(join(folder,file))),{level:0}];
  }
  pages.push({...data,offlineViewer:'./'+visitor.name,offlineComparison:'Compare.html'});
 }
 const offlineLanguage=language.replace("requested() || saved() || 'en'","requested() || saved() || 'zh'");
 const home=renderCatalog(pages)
  .replace('href="./"','href="./index.html"')
  .replace(/<a class="source".*?<\/a>/,'')
  .replace('<script src="../assets/language.js"></script>',()=>'<script>'+offlineLanguage+'</script>');
 files['index.html']=strToU8(home);
 files['Compare.html']=strToU8(renderComparison(false,pages));
 const zip=zipSync(files,{level:5,mtime:new Date(2020,0,1)});
 const key='scenes/fourth-floor/offline.zip';
 await mkdir(join(outDir,'scenes/fourth-floor'),{recursive:true});
 await writeFile(join(outDir,key),zip);
 generated.add(key);
 designs[0].visitorPack={tag:createHash('sha256').update(zip).digest('hex').slice(0,12),size:(zip.length/1e6).toFixed(1)};
}
