import {finishResidence} from '../../../src/residence-materials.mjs';
import {makeEdges} from '../../../src/edge-profiles.mjs';
import {addCraft} from '../../../src/furniture-craft.mjs';
import {craft} from './craft.mjs';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeVertices,mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {readFileSync,writeFileSync} from 'node:fs';
import {bedrooms} from './bedrooms.mjs';
import {service} from './service.mjs';
import {architecture} from './architecture.mjs';
import {living} from './living.mjs';
import {dining} from './dining.mjs';
import {loungelife} from './loungelife.mjs';
import {bedlife} from './bedlife.mjs';
import {bathlife} from './bathlife.mjs';
import {records} from './records.mjs';
import {milanoClothLabel as clothLabel} from './softfinish.mjs';
import {textiles} from './textiles.mjs';
import {joinery} from './joinery.mjs';
import {millwork} from './millwork.mjs';
import {finish} from './textures.mjs';
const plan=JSON.parse(readFileSync(new URL('plan.json',import.meta.url)));
// B · Milano. Neutral substrates, open-pore oak, warm travertine and brushed titanium.
const colors={
 glow:'fff1cc',cove:'fff5df',coffee:'372116',caramel:'bd8050',arcPrint:'ffffff',bauPrint:'ffffff',midPrint:'ffffff',
 wall:'eee9df',wallEdge:'d4cfc5',plaster:'f6f4ef',foundation:'99948e',tiles:'d1b598',wetTiles:'9b958c',
 wood:'786554',woodDark:'4a4038',woodLight:'b29c83',woodPanel:'867568',woodTop:'816e5b',
 olive:'716e5e',pine:'494941',sage:'9d9e93',green:'637957',leaf:'355843',leafLight:'86975b',leafDark:'233b27',
 sofa:'d1cac0',linen:'ded7ca',fabric:'b7ada1',taupe:'9e9082',oat:'cfc5b9',cushion:'6d5a4d',curtain:'f3f1ec',
 rug:'c4beb5',darkRug:'9a928a',seam:'918375',cream:'f4eee2',white:'faf9f5',book:'d3bfa0',
 marble:'e5d8c5',soap:'c4c0b7',celadon:'c1b7a7',ceramic:'f2f0e8',enamel:'d4cec4',brass:'746457',
 oxide:'3c3937',aluminium:'625e59',chrome:'9d9c98',steel:'999892',ink:'252423',black:'191a1b',
 readout:'b2dfca',smoke:'242a2f',recess:'111616',broth:'714e28',ochre:'9e6446',gray:'938f88',
 slate:'7e8281',honey:'aa8161',blue:'495255',teal:'535853',glass:'aacace',light:'fff1cc',mirror:'9cb2b6',screen:'172329',
 frost:'c4d3cd',trim:'bfb4a4',cap:'d4c7b7'
};
const materials=new Map(),geos=new Map(),groups=new Map();
const scene=new THREE.Scene();scene.name='Milano | Travertino e rovere';
const P=48.775, u=1/P;
function mat(k){
  if(k?.isMaterial)return k;
  if(!colors[k]) throw Error('Unknown finish '+k);
  if(!materials.has(k)){
    const metal=['chrome','brass','ink','steel','mirror','aluminium','oxide'].includes(k);
    const m=new THREE.MeshStandardMaterial({color:'#'+colors[k],roughness:metal?.32:k==='glass'?.1:k==='ceramic'?.33:k.startsWith('wood')?.56:.84,metalness:metal?(k==='ink'?.38:.74):0});
    m.name=k;
    if(['glass','frost'].includes(k)){m.transparent=true;m.opacity=k==='glass'?.17:.49;m.depthWrite=false;}
    if(k.startsWith('wood'))m.roughness= k==='woodTop'?.40:k==='woodPanel'?.56:.48;
    if(k==='brass'){m.roughness=.41;m.metalness=.84;}
    if(k==='marble')m.roughness=.51;
    if(k==='celadon')m.roughness=.46;
    if(k==='tiles')m.roughness=.60;
    if(k==='wetTiles')m.roughness=.79;
    if(k==='smoke'){m.metalness=.43;m.roughness=.14;}
    if(k==='enamel'){m.metalness=.1;m.roughness=.29;}
    if(k==='readout'){m.emissive.set('#a6d7cb');m.emissiveIntensity=.82;}
    if(k==='cove'){m.emissive.set('#ffe4ba');m.emissiveIntensity=.62;}
    if(k==='light'){m.emissive.set('#ffebc0');m.emissiveIntensity=.45;}
    materials.set(k,m);
  }return materials.get(k);
}
let current;
function group(k){if(!groups.has(k)){let g=new THREE.Group();g.name=k;groups.set(k,g);scene.add(g);}current=groups.get(k);return current}
function geo(k,create){if(!geos.has(k)){let g=create();g.clearGroups();geos.set(k,g);}return geos.get(k)}
function mesh(n,g,m,x,z,h,a=0){
 const o=new THREE.Mesh(g,mat(m));o.name=n;o.position.set((x-24)*u,h*u,(z-23.5)*u);o.rotation.y=-a;current.add(o);return o;
}
const edition='B',edges=makeEdges(edition,P);
function box(n,x,z,h,w,d,t,m,r=0,a=0){
 if(!(w>0&&d>0&&t>0))throw Error(n+' invalid dimensions');
 const surface=edges.slab(n,w,d,t,r);
 if(surface)return mesh(n,surface,m,x,z,h,a);
 r=edges.ease(n,w,d,t,m,r);
 r=Math.min(r,w*.48,d*.48,t*.48);
 const g=r>0?geo([w,d,t,r].join('_'),()=>mergeVertices(new RoundedBoxGeometry(w*u,t*u,d*u,r>1.45?3:r>.7?2:1,r*u),.000005)):geo('box',()=>new THREE.BoxGeometry());
 const o=mesh(n,g,m,x,z,h,a); if(!r)o.scale.set(w*u,t*u,d*u);
 // Project grain and weave at consistent world scales on boards and soft goods.
 if(['wood','woodDark','woodLight','woodPanel','woodTop','marble','celadon','sofa','linen','rug','curtain','taupe','fabric'].includes(m) && Math.max(w,d,t)>5){
   const grain=m.startsWith('wood'),sz=grain?79:m==='marble'?P:m==='celadon'?P*.64:m==='rug'?24:32;
   const panel=m==='woodPanel'||n==='Bookmatched walnut door';
   const seed=grain?Math.abs(Math.round(x*7+z*13+h))%23:n.length%5;
   const key=[w,d,t,r,sz,seed,panel].join(':');
   o.geometry=geo(key,()=>{
    const copy=g.clone(),{uv,position,normal}=copy.attributes;
    const span=[w,t,d], off=seed*.171;
    for(let i=0;i<uv.count;i++){
     const norm=[Math.abs(normal.getX(i)),Math.abs(normal.getY(i)),Math.abs(normal.getZ(i))];
     const axes=[0,1,2].filter(j=>j!==norm.indexOf(Math.max(...norm)));
     if(panel&&axes.includes(1)){if(axes[1]===1)axes.reverse();}
     else if(span[axes[1]]>span[axes[0]])axes.reverse();
     const coords=[position.getX(i),position.getY(i),position.getZ(i)];
     const q=j=>coords[j]*(r?P:span[j])/sz;
     uv.setXY(i,q(axes[0])+off,q(axes[1])+off);
    }
    return copy;
   });
 }
 return o;
}
function ball(n,x,z,h,w,d,t,m,a=0){let o=mesh(n,Math.max(w,d,t)>8?geo('large orb',()=>new THREE.SphereGeometry(.5,48,30)):geo('ball',()=>new THREE.SphereGeometry(.5,20,12)),m,x,z,h,a);o.scale.set(w*u,t*u,d*u);return o}
function cyl(n,x,z,h,r,t,m,top=r){
 const disk=top===r&&edges.slab(n,2*r,2*r,t,0,true);
 if(disk)return mesh(n,disk,m,x,z,h);
 let count=r>4?36:r>1?20:12;const q=top/r;let o=mesh(n,geo('c'+q+'_'+count,()=>new THREE.CylinderGeometry(q,1,1,count)),m,x,z,h);o.scale.set(r*u,t*u,r*u);return o}
function rod(n,a,b,r,m){
 const v=new THREE.Vector3(b[0]-a[0],b[2]-a[2],b[1]-a[1]);let o=cyl(n,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,v.length(),m);
 o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return o;
}
function prism(n,points,bottom,top,m){
 const shape=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x/1000,-y/1000)));
 const g=new THREE.ExtrudeGeometry(shape,{depth:top-bottom,bevelEnabled:false});g.rotateX(-Math.PI/2);g.clearGroups();
 const o=new THREE.Mesh(g,mat(m));o.name=n;o.position.y=bottom;current.add(o);return o;
}
const api={edition,THREE,scene,plan,mat,group,box,ball,cyl,rod,prism,mesh,P};
architecture(api);bedrooms(api);service(api);dining(api);living(api);records(api);loungelife(api);bedlife(api);bathlife(api);
textiles(api);joinery(api);millwork(api);
addCraft(api,craft);
for(const [k,g] of groups)console.log(k,g.children.length);
let objs=0,tris=0;
scene.updateMatrixWorld();
scene.traverse(o=>{if(!o.isMesh)return;objs++;tris+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;
if(!o.matrixWorld.elements.every(Number.isFinite))throw Error(o.name);});
console.log({objs,tris,dimensions:new THREE.Box3().setFromObject(scene,true).getSize(new THREE.Vector3())});
globalThis.FileReader=class {readAsArrayBuffer(blob){blob.arrayBuffer().then(r=>{this.result=r;this.onloadend()})}};
const data=await new GLTFExporter().parseAsync(scene,{binary:true,trs:true,onlyVisible:false});
writeFileSync(new URL('../model.glb',import.meta.url),await finishResidence(finish(Buffer.from(data)),'B'));
// Merge independent static meshes before encoding for the web. Each hinged
// sash keeps its own parent so animation can use the original local axis.
if(process.argv.includes('--web')){
 const targets=[];
 scene.traverse(o=>{if(o.children.some(p=>p.isMesh))targets.push(o)});
 for(const parent of targets){
  const buckets=new Map();
  for(const o of parent.children){
   if(!o.isMesh||o.children.length||o.material.transparent||!o.geometry.index||o.name==='Porcelain')continue;
   const cloth=/^(linen|oat|olive|pine|sage|taupe|fabric|cushion|slate|honey)$/.test(o.material.name)&&clothLabel.test(o.name);
   const key=o.material.uuid+Object.keys(o.geometry.attributes).sort().join()+cloth;
   if(!buckets.has(key))buckets.set(key,[]);
   buckets.get(key).push(o);
  }
  for(const nodes of buckets.values()){
   if(nodes.length<2)continue;
   const geometry=mergeGeometries(nodes.map(o=>o.geometry.clone().applyMatrix4(o.matrix)),false);
   if(!geometry)continue;
   parent.remove(...nodes);
   const combined=new THREE.Mesh(geometry,nodes[0].material);
   combined.name=nodes[0].name;
   parent.add(combined);
  }
 }
 const web=await new GLTFExporter().parseAsync(scene,{binary:true,trs:true,onlyVisible:false});
 const {encode}=await import('./webmodel.mjs');
 await encode(await finishResidence(finish(Buffer.from(web)),'B',true));
}
