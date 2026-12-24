// Publish only after checks pass. Nothing here writes to the checkout.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';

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
 assert(process.env.GH_TOKEN,'Missing release credentials');
 assert.match(sha,/^[a-f0-9]{40}$/);
 const gh=(...args)=>execFileSync('gh',args,{encoding:'utf8',stdio:['ignore','pipe','inherit']}).trim();
 const api='repos/'+repo+'/releases';
 // List drafts too, so a retry can finish an interrupted upload. Never
 // replace a published asset or change the repository's latest release.
 const find=()=>gh('api',api+'?per_page=100','--paginate','--jq',
  '.[] | select(.tag_name=="'+tag+'") | .id');
 let id=find();
 if(!id){
  // The list endpoint can lag behind a newly-created draft. Use the ID
  // returned by POST and address this exact release throughout the upload.
  id=gh('api',api,'--method','POST','--jq','.id',
   '-f','tag_name='+tag,'-f','target_commitish='+sha,'-F','draft=true',
   '-f','name=3D 空间档案馆 · '+tag.slice(7,15),
   '-f','body=单套住宅或 606 寝室可下载 HTML 双击打开。五套住宅合集请下载 ZIP，完整解压后打开 index.html。');
 }
 assert.match(id,/^\d+$/);
 const details=()=>JSON.parse(gh('api',api+'/'+id));
 let release=details();
 const matches=f=>release.assets.some(a=>a.name===f.name && a.state==='uploaded' && a.size===f.size && a.digest===f.digest);
 if(release.draft){
  const pause=ms=>new Promise(done=>setTimeout(done,ms));
  for(const file of files.filter(f=>!matches(f))){
   const existing=release.assets.find(a=>a.name===file.name);
   if(existing){
    // A failed connection can leave an empty starter asset on a draft.
    assert(existing.state==='starter' && existing.size===0,'Unexpected draft asset: '+file.name);
    gh('api',api+'/assets/'+existing.id,'--method','DELETE');
   }
   const upload=new URL('https://uploads.github.com/'+api+'/'+id+'/assets');
   upload.searchParams.set('name',file.name);
   const bytes=await readFile(join(dir,file.path));
   assert.equal('sha256:'+sum(bytes),file.digest);
   const response=await fetch(upload,{method:'POST',redirect:'error',body:bytes,
    headers:{Authorization:'Bearer '+process.env.GH_TOKEN, 'Content-Type':'application/octet-stream',
     Accept:'application/vnd.github+json','User-Agent':'spaces-release'}});
   assert(response.ok,'Upload of '+file.name+' failed with HTTP '+response.status);
   const uploaded=await response.json();
   assert.equal(uploaded.size,file.size);
   console.log('Uploaded',file.name);
  }
  for(const delay of [0,1500,3000,6000,12000]){
   if(delay)await pause(delay);
   release=details();
   if(files.every(matches))break;
  }
  assert(files.every(matches),'Uploaded files failed SHA-256 verification');
  release=JSON.parse(gh('api',api+'/'+id,'--method','PATCH','-F','draft=false',
   '-f','target_commitish='+sha,'-f','make_latest=false'));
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
