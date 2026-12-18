// Public, single-file players. Keep the high-resolution authoring GLB out of
// these downloads. The normal, online viewer still offers that original file.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {build} from 'esbuild';
import {buildDormOffline} from './offline-dorm.mjs';

const mime={'.webp':'image/webp','.jpg':'image/jpeg','.bin':'application/octet-stream','.glb':'model/gltf-binary'};
function embeddedFiles(entries) {
 const files=window.HOUSE_FILES=Object.create(null);
 // Only decode the still being viewed. The walker and decoder are local.
 for(const [name,type,data] of entries) {
  Object.defineProperty(files,name,{configurable:true,get(){
   const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(data):Uint8Array.from(atob(data),c=>c.charCodeAt(0));
   const url=URL.createObjectURL(new Blob([bytes],{type}));
   Object.defineProperty(files,name,{value:url});
   return url;
  }});
 }
 // The offline "GLB" action exports the very same mesh used to walk around.
 Object.defineProperty(files,'model.glb',{get(){return files['walk.glb']}});
}

async function buildResidence({dir,scene,inputs,root,language}){
 const text=name=>readFile(path.join(dir,'src',name),'utf8');
 const [template,styles,bundle,license]=await Promise.all([
  text('index.html'),text('style.css'),
  build({entryPoints:[path.join(dir,'src/viewer.js')],format:'iife',target:'es2020',
    define:{__WALK_PACK__:'null'},
    bundle:true,write:false,minify:true,legalComments:'eof'}),
  readFile(path.join(root,'node_modules/three/LICENSE'),'utf8')
 ]);
 const files=[];
 for(const [name,source] of inputs){
  if(name===scene.model||name.endsWith('.html'))continue;
  const type=mime[path.extname(name)];
  if(!type)throw new Error('Unknown offline asset '+name);
  files.push([name,type,(await readFile(source)).toString('base64')]);
 }
 const inline=source=>'<script>'+source.replace(/<\/script/gi,'<\\/script')+'\n</script>';
 const head='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' \'wasm-unsafe-eval\'; style-src \'unsafe-inline\'; img-src blob: data:; connect-src blob:; worker-src blob:">';
 const setup='('+embeddedFiles.toString()+')('+JSON.stringify(files)+');';
 const title=scene.edition+' · v'+scene.version;
 const label='<span style="margin-right:auto"><span data-en="Offline">离线版</span> · '+title+'</span>';
 // Retain the DOM targets the shared viewer updates, but hide links to pages
 // outside the downloaded file. Keep both languages and all room controls.
 return template
  .replace('<script src="../../../assets/language.js"></script>',()=>head+'\n'+inline(language))
  .replace('<link rel="stylesheet" href="./style.css">',()=>'<style>'+styles+'</style>')
  .replace('<a id="archive"',label+'<a hidden id="archive"')
  .replace('<nav class="bed-links"','<nav hidden class="bed-links"')
  .replace(/download="[^"]+\.glb"/,'download="'+scene.id+'-walk.glb"')
  .replace('<span data-en="Download GLB">下载 GLB</span>','<span data-en="Web GLB">轻量 GLB</span>')
  .replace('<option value="smooth"','<option selected value="smooth"')
  .replace('<script type="module" src="./viewer.js"></script>',()=>
    inline(setup)+inline(bundle.outputFiles[0].text)+
    inline('if(!location.hash)document.getElementById("mode").click();')+
    '<template id="three-license">'+license+'</template>');
}

export async function visitorPage({scene,dir,root,inputs,language}){
 const dorm=scene.id==='dorm-606';
 if(!dorm && !(scene.project?.id==='fourth-floor'&&scene.assets?.includes('walk.glb')))return;
 const make=dorm?buildDormOffline:buildResidence;
 // Use the same line endings as the published HTML when fingerprinting.
 const html=(await make({scene,dir,root,inputs,language})).replace(/\r\n/g,'\n').replace(/^[ \t]+$/gm,'');
 const name=dorm?'Dorm-606.html':scene.offlinePage;
 const size=(Buffer.byteLength(html)/1e6).toFixed(1);
 const tag=createHash('sha256').update(html).digest('hex').slice(0,12);
 return {html,info:{name,size,tag}};
}

const icon='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>';
export function addVisitorButton(html,scene){
 const {name,tag,size}=scene.visitor;
 const dorm=scene.id==='dorm-606';
 const help='保存 HTML 后双击即可离线浏览 · '+size+' MB';
 const helpEn='Save and open the HTML file offline · '+size+' MB';
 const a='<a class="offline-copy" href="./offline.html?v='+tag+'" download="'+name+'" title="'+help+'" data-en-title="'+helpEn+'">'+icon+
  '<span data-en="Save offline">下载离线版</span><small>'+size+' MB</small></a>';
 const css=`
 .offline-copy{display:inline-flex;align-items:center;gap:6px;white-space:nowrap;font-weight:600;padding:7px 10px;border:1px solid currentColor;border-radius:4px}
 .offline-copy small{font-weight:400;opacity:.8;font-size:11px}
 @media(max-width:850px){.offline-copy small{display:none}.offline-copy{padding:6px 8px}}
 @media(max-width:620px){
  .utility{gap:12px}
  #archive svg,.offline-copy svg,.resources .offline-copy svg{display:none}
  .utility #download span,.resources .download span{font-size:0}
  .utility #download span:after,.resources .download span:last-child:after{content:"GLB";font:500 12px/1.2 sans-serif}
  .resources a[href^="https://github.com/"]{display:none}
  .mast #archive,.utility #download,.utility .offline-copy{gap:3px;white-space:nowrap}
 }
 @media(max-width:420px){
  .utility{gap:9px}.utility #download svg{display:none}
  .mast #archive span{font-size:0}.mast #archive svg{display:block;width:19px;height:19px}
  .utility .offline-copy{font-size:12px}
  .resources .offline-copy{font-size:11px;padding:4px}
 }`;
 const marker=dorm?'<a class="download"':'<a id="download"';
 if(!html.includes(marker))throw Error('Missing download area for '+scene.id);
 return html.replace(marker,a+'\n      '+marker).replace('</head>','<style>'+css+'</style>\n</head>');
}
