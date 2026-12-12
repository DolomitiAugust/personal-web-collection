// Build a portable one-file viewer from this scene's source and the archive language helper.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
const here=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=name=>fs.readFileSync(path.join(here,name),'utf8');
const meta=JSON.parse(read('scene.json'));
const target=process.argv[2]||'Walnut-House.html';
const sources={};
for(const file of [meta.cover,...meta.assets,meta.model]){
 if(file.endsWith('.html'))continue;
 const mime=file.endsWith('.bin')?'application/octet-stream':file.endsWith('.glb')?'model/gltf-binary':file.endsWith('.jpg')?'image/jpeg':'image/webp';
 sources[file]=[mime,fs.readFileSync(path.join(here,file)).toString('base64')];
}
// Decode an embedded asset only when it is first requested.
const data='window.HOUSE_FILES={};for(const [file,[mime,encoded]] of Object.entries('+JSON.stringify(sources)+')){Object.defineProperty(window.HOUSE_FILES,file,{configurable:true,get(){const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(encoded):Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));const url=URL.createObjectURL(new Blob([bytes],{type:mime}));Object.defineProperty(window.HOUSE_FILES,file,{value:url});return url}});}';
const bundle=await build({entryPoints:[path.join(here,'src/viewer.js')],bundle:true,format:'iife',minify:true,write:false,target:'es2020',legalComments:'eof'});
const script=value=>'<script>'+value.replaceAll('</script>','<\\/script>')+'\n</script>';
const language=read('../../../../assets/language.js').replace("requested() || saved() || 'en'","requested() || 'zh'");
const html=read('src/index.html')
 .replace('<script src="../../../assets/language.js"></script>',()=>script(language))
 .replace('<link rel="stylesheet" href="./style.css">',()=>'<style>'+read('src/style.css')+'</style>')
 .replace('<script type="module" src="./viewer.js"></script>',()=>script(data)+script(bundle.outputFiles[0].text))
 .replace('href="./lighting.html"','href="四楼住宅-灯光前后对照.html"')
 .replace('href="./bedrooms.html"','href="四楼住宅-卧室前后对照.html"')
 .replace('</body>',()=>'<template id="three-license">'+read('../../node_modules/three/LICENSE')+'</template></body>');
fs.writeFileSync(target,html);
console.log('Offline viewer:',target,fs.statSync(target).size);
