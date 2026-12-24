// Publish only after checks pass. Nothing here writes to the checkout.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {copyFile,mkdtemp,readFile,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';

const {GITHUB_REPOSITORY:repo,GITHUB_SHA:sha}=process.env;
const dry=process.argv.includes('--dry-run');
assert(process.argv[2] && /^[\w.-]+\/[\w.-]+$/.test(repo));
const dir=resolve(process.argv[2],'spaces');
const home=join(dir,'index.html');
const html=await readFile(home,'utf8');
const sum=data=>createHash('sha256').update(data).digest('hex');
const files=[];
for(const [,path,name] of html.matchAll(/<a class="save-offline[^"]*" href="\.\/(scenes\/[a-z0-9-]+\/offline\.(?:html|zip))\?v=[a-f0-9]+" download="([\w-]+\.(?:html|zip))"/g)){
 const bytes=await readFile(join(dir,path));
 files.push({path,name,size:bytes.length,digest:'sha256:'+sum(bytes)});
}
assert(files.length>=7 && files.length===html.match(/class="save-offline/g).length);
assert.equal(new Set(files.map(f=>f.name)).size,files.length);
files.sort((a,b)=>a.name.localeCompare(b.name,'en'));
const tag='spaces-'+sum(JSON.stringify(files)).slice(0,16);
const url='https://github.com/'+repo+'/releases/download/'+tag+'/';
console.log('Offline edition',tag,files.map(f=>f.name).join(' '));

if(!dry){
 assert.equal(process.env.GITHUB_REF,'refs/heads/main');
 assert.match(sha,/^[a-f0-9]{40}$/);
 const gh=(...args)=>execFileSync('gh',args,{encoding:'utf8',stdio:['ignore','pipe','inherit']}).trim();
 const api='repos/'+repo+'/releases';
 // List drafts too, so a retry can finish an interrupted upload. Never
 // replace a published asset or change the repository's latest release.
 const find=()=>gh('api',api+'?per_page=100','--paginate','--jq',
  '.[] | select(.tag_name=="'+tag+'") | .id');
 let id=find();
 if(!id){
  gh('release','create',tag,'--target',sha,'--draft','--latest=false',
     '--title','3D 空间档案馆 · '+tag.slice(7,15),
     '--notes','单套住宅或 606 寝室可下载 HTML 双击打开。五套住宅合集请下载 ZIP，完整解压后打开 index.html。');
  id=find();
 }
 assert.match(id,/^\d+$/);
 const details=()=>JSON.parse(gh('api',api+'/'+id));
 let release=details();
 const matches=f=>release.assets.some(a=>a.name===f.name && a.state==='uploaded' && a.size===f.size && a.digest===f.digest);
 if(release.draft){
  const folder=await mkdtemp(join(tmpdir(),'spaces-downloads-'));
  for(const file of files.filter(f=>!matches(f))){
   const dest=join(folder,file.name);
   await copyFile(join(dir,file.path),dest);
   gh('release','upload',tag,dest,'--clobber');
  }
  release=details();
  assert(files.every(matches),'Uploaded files failed SHA-256 verification');
  gh('release','edit',tag,'--draft=false','--latest=false');
  release=details();
 }
 assert(!release.draft && files.every(matches),'Published assets do not match the tested downloads');
 console.log('Verified',release.html_url);
}

// Keep stable Pages URLs for bookmarks, the individual tour pages and
// networks where github.com or its release download host is unavailable.
function enableMirrors(){
 const box=document.querySelector('#use-pages');
 const links=Array.from(document.querySelectorAll('#downloads a[data-release]'));
 function select(){
  for(const a of links)a.href=box.checked?a.dataset.pages:a.dataset.release;
 }
 box.addEventListener('change',select);
 window.addEventListener('pageshow',select);
 select();
}
const toggle='<label style="display:flex;gap:8px;align-items:center;font-size:13px;padding:10px 6px"><input id="use-pages" type="checkbox">'+
 '<span data-en="Use the site mirror if GitHub is slow">GitHub 下载慢时，改用站内下载</span></label>';
let catalog=html;
for(const {name,path} of files){
 const marker='href="./'+path+'?v=';
 assert(catalog.includes(marker));
 catalog=catalog.replace(marker,'href="'+url+name+'" data-release="'+url+name+'" data-pages="./'+path+'?v=');
}
assert(catalog.includes('</dialog>'));
catalog=catalog.replace('</dialog>',()=>toggle+'</dialog><script>('+enableMirrors.toString()+')()</script>');
await writeFile(home,catalog);
