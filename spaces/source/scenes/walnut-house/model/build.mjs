import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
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
import {finish} from './textures.mjs';
const plan=JSON.parse(readFileSync(new URL('plan.json',import.meta.url)));
const colors={glow:'fff1cc',cove:'fff5df',coffee:'372116',caramel:'bd8050',arcPrint:'ffffff',bauPrint:'ffffff',midPrint:'ffffff',olive:'73734d',marble:'ede9df',leafLight:'86975b',leafDark:'233b27',fabric:'b9ab8b',taupe:'9e856d',wall:'edeae2', wallEdge:'e9e0d1', plaster:'f7f3ec',foundation:'afa69a',wood:'a5998a',woodDark:'786457',woodLight:'b79470',pine:'374f44',oat:'d5c7b0',oxide:'343635',aluminium:'666861',soap:'becebc',enamel:'e4e2d8',readout:'b2dfca',smoke:'242a2f',recess:'111616',broth:'714e28',ochre:'d89c49',ink:'252727',chrome:'a7afb0',linen:'dfd2bc',cream:'f6eddb',white:'faf9f5',gray:'938f88',blue:'274565',teal:'285957',sage:'82937a',leaf:'355843',glass:'aacace',light:'fff1cc',ceramic:'f6f4ed',brass:'bc8950',rug:'d6c2a3',book:'d3bfa0',mirror:'9cb2b6',black:'191a1b',steel:'9e9e9a',tiles:'d7cfc0',wetTiles:'c8c1b3',screen:'172329',sofa:'ded5c6',frost:'c4d3cd',trim:'bfb4a4',curtain:'efe6d7',cushion:'756c53',green:'637957',cap:'d4c7b7',darkRug:'b2a99a',seam:'ae9b87'};
const materials=new Map(),geos=new Map(),groups=new Map();
const scene=new THREE.Scene();scene.name='Walnut House';
const P=48.775, u=1/P;
function mat(k){
  if(k?.isMaterial)return k;
  if(!colors[k]) throw Error('Unknown finish '+k);
  if(!materials.has(k)){
    const metal=['chrome','brass','ink','steel','mirror','aluminium','oxide'].includes(k);
    const m=new THREE.MeshStandardMaterial({color:'#'+colors[k],roughness:metal?.32:k==='glass'?.1:k==='ceramic'?.33:k.startsWith('wood')?.56:.84,metalness:metal?(k==='ink'?.38:.74):0});
    m.name=k;
    if(['glass','frost'].includes(k)){m.transparent=true;m.opacity=k==='glass'?.17:.49;m.depthWrite=false;}
    if(k==='smoke'){m.metalness=.43;m.roughness=.14;}
    if(k==='enamel'){m.metalness=.1;m.roughness=.29;}
    if(k==='readout'){m.emissive.set('#a6d7cb');m.emissiveIntensity=.82;}
    if(k==='cove'){m.emissive.set('#ffe4ba');m.emissiveIntensity=2.2;}
    if(k==='light'){m.emissive.set('#ffebc0');m.emissiveIntensity=.68;}
    materials.set(k,m);
  }return materials.get(k);
}
let current;
function group(k){if(!groups.has(k)){let g=new THREE.Group();g.name=k;groups.set(k,g);scene.add(g);}current=groups.get(k);return current}
function geo(k,create){if(!geos.has(k)){let g=create();g.clearGroups();geos.set(k,g);}return geos.get(k)}
function mesh(n,g,m,x,z,h,a=0){
 const o=new THREE.Mesh(g,mat(m));o.name=n;o.position.set((x-24)*u,h*u,(z-23.5)*u);o.rotation.y=-a;current.add(o);return o;
}
function box(n,x,z,h,w,d,t,m,r=0,a=0){
 if(!(w>0&&d>0&&t>0))throw Error(n+' invalid dimensions');
 r=Math.min(r,w*.48,d*.48,t*.48);
 const g=r>0?geo([w,d,t,r].join('_'),()=>mergeVertices(new RoundedBoxGeometry(w*u,t*u,d*u,r>1.45?3:r>.7?2:1,r*u),.000005)):geo('box',()=>new THREE.BoxGeometry());
 const o=mesh(n,g,m,x,z,h,a); if(!r)o.scale.set(w*u,t*u,d*u);
 // Project grain and weave at consistent world scales on boards and soft goods.
 if(['wood','woodDark','woodLight','sofa','linen','rug','curtain','taupe','fabric'].includes(m) && Math.max(w,d,t)>5){
   const grain=m.startsWith('wood'),sz=grain?65:(m==='rug'?24:32);
   const key=[w,d,t,r,sz,(n.length%5)].join(':');
   o.geometry=geo(key,()=>{
    const copy=g.clone(),{uv,position,normal}=copy.attributes;
    const span=[w,t,d], off=(n.length%5)*.171;
    for(let i=0;i<uv.count;i++){
     const norm=[Math.abs(normal.getX(i)),Math.abs(normal.getY(i)),Math.abs(normal.getZ(i))];
     const axes=[0,1,2].filter(j=>j!==norm.indexOf(Math.max(...norm)));
     if(span[axes[1]]>span[axes[0]])axes.reverse();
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
function cyl(n,x,z,h,r,t,m,top=r){let count=r>4?36:r>1?20:12;const q=top/r;let o=mesh(n,geo('c'+q+'_'+count,()=>new THREE.CylinderGeometry(q,1,1,count)),m,x,z,h);o.scale.set(r*u,t*u,r*u);return o}
function rod(n,a,b,r,m){
 const v=new THREE.Vector3(b[0]-a[0],b[2]-a[2],b[1]-a[1]);let o=cyl(n,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,v.length(),m);
 o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return o;
}
function prism(n,points,bottom,top,m){
 const shape=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x/1000,-y/1000)));
 const g=new THREE.ExtrudeGeometry(shape,{depth:top-bottom,bevelEnabled:false});g.rotateX(-Math.PI/2);g.clearGroups();
 const o=new THREE.Mesh(g,mat(m));o.name=n;o.position.y=bottom;current.add(o);return o;
}
const api={THREE,scene,plan,mat,group,box,ball,cyl,rod,prism,mesh,P};
architecture(api);bedrooms(api);service(api);dining(api);living(api);records(api);loungelife(api);bedlife(api);bathlife(api);
for(const [k,g] of groups)console.log(k,g.children.length);
let objs=0,tris=0;
scene.updateMatrixWorld();
scene.traverse(o=>{if(!o.isMesh)return;objs++;tris+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;
if(!o.matrixWorld.elements.every(Number.isFinite))throw Error(o.name);});
console.log({objs,tris,dimensions:new THREE.Box3().setFromObject(scene,true).getSize(new THREE.Vector3())});
globalThis.FileReader=class {readAsArrayBuffer(blob){blob.arrayBuffer().then(r=>{this.result=r;this.onloadend()})}};
const data=await new GLTFExporter().parseAsync(scene,{binary:true,trs:true,onlyVisible:false});
writeFileSync(new URL('../model.glb',import.meta.url),finish(Buffer.from(data)));
