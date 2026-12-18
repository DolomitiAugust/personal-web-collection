// Encode the interactive copy only. The editable GLB stays full resolution.
import {pack} from 'gltfpack';
import {writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
export async function encode(raw,scene=new URL('../',import.meta.url)){
const json=b=>JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString('utf8'));
const model=json(raw);
for(const n of model.nodes)if(n.mesh!=null&&!n.extras&&!n.children)delete n.name;
for(const m of model.meshes)delete m.name;
const meta=Buffer.from(JSON.stringify(model));
const len=(meta.length+3)&~3,tail=raw.subarray(20+raw.readUInt32LE(12));
const buffer=Buffer.alloc(20+len+tail.length,32);
raw.copy(buffer,0,0,20);
meta.copy(buffer,20);tail.copy(buffer,20+len);
buffer.writeUInt32LE(len,12);buffer.writeUInt32LE(buffer.length,8);
// Repack the baked texture maps before compression, preserving their original UVs.
const images=spawnSync(process.env.PYTHON||'python',['-B',fileURLToPath(new URL('../../fourth-floor-milano/model/webtextures.py',import.meta.url))],{input:buffer,maxBuffer:128*1024*1024});
if(images.status!==0)throw Error(String(images.stderr));
let packed;
await pack(['-i','house.glb','-o','walk.glb','-cc','-ce','ext','-kn','-mm','-km','-ke','-vp','16','-vt','14','-vn','10','-si','0.72','-se','0.0005'],{
 read:()=>images.stdout,write:(name,bytes)=>{packed=Buffer.from(bytes)}
});
const data=json(packed);
assert(data.nodes.filter(o=>Number.isFinite(o.extras?.openAngle)).length===18);
for(const k of ['WallsUpper','HighLights','WindowsUpper','DoorsUpper','Bedroom05','Kitchen'])assert(data.nodes.some(n=>n.name===k),k);
console.log('Encoded',raw.length,packed.length,data.meshes.length,data.nodes.length,data.extensionsRequired);
writeFileSync(new URL('walk.glb',scene),packed);
const {writeMotion}=await import('./motion.mjs');
await writeMotion(scene);

}
