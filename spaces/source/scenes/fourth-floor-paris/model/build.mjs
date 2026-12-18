import {separateFinishes} from './palette.mjs';
import {finishResidence} from '../../../src/residence-materials.mjs';
import {makeEdges} from '../../../src/edge-profiles.mjs';
import {addCraft} from '../../../src/furniture-craft.mjs';
import {craft} from './craft.mjs';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeVertices,mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {readFileSync,writeFileSync} from 'node:fs';
import {architecture} from '../../fourth-floor-wabi/model/architecture.mjs';
import {rooms,coordinates} from './rooms.mjs';
import {joinery} from '../../fourth-floor-milano/model/joinery.mjs';
import {clothLabel} from '../../fourth-floor-milano/model/softfinish.mjs';
import {finish} from './textures.mjs';
const plan=JSON.parse(readFileSync(new URL('plan.json',import.meta.url)));
// E · Painted boiserie, velvet, French walnut, veined stone and gilt bronze. The keys are
// shared by the shell, casements and fittings in all contemporary editions.
const colors={
 pastry:'bc6326',pastryLight:'eba858',pastryDark:'873a11',score:'ffffff',bookLeather:'68342a',clockface:'ffffff',
 gilt:'be9451',ivory:'f4ead8',wine:'763343',velvet:'812e41',powder:'91a9b7',rose:'be8180',
 cane:'e3bd88',walnut:'734633',stripe:'f5e7ce',porcelain:'fffbee',floral:'fff9f0',
 ebony:'211d21',copper:'b16540',metro:'f6eee1',cast:'252527',oil:'ffffff',aubusson:'ffffff',
 garnet:'622536',hardcover:'44545b',wax:'ffefc6',moss:'4f664f',burgundy:'55262d',
 bambooScroll:'ffffff',landscape:'ffffff',jian:'594339',matcha:'b4bd79',lacquer:'38211d',bamboo:'d7ad6c',bronze:'927646',
 blackStone:'2b2928',shellStone:'f2e9db',celadonRim:'bdb58b',silk:'dfcd9d',damask:'95aaa1',tatami:'c8b690',shoji:'f4eddf',sumi:'282621',clay:'8d4732',cedar:'ad8052',earth:'b8b8a9',paper:'fff2d8',scroll:'ffffff',river:'414944',straw:'d7b279',
 glow:'fff1cc',cove:'fff5df',coffee:'372116',caramel:'bd8050',arcPrint:'ffffff',bauPrint:'ffffff',midPrint:'ffffff',
 wall:'f0e5d3',wallEdge:'cebda5',plaster:'f6edde',foundation:'959896',tiles:'debb92',wetTiles:'fffdf9',
 wood:'74402a',woodDark:'46291f',woodLight:'cea66c',woodPanel:'7f4c35',woodTop:'895734',
 olive:'746e4e',pine:'355647',sage:'95a699',green:'53764a',leaf:'405c37',leafLight:'778955',leafDark:'233b27',
 sofa:'e6e0cf',linen:'f4efdb',fabric:'9dafaa',taupe:'bbaa93',oat:'ddd1b7',cushion:'506c62',curtain:'f2dfc6',
 rug:'d1c8ac',darkRug:'5f7a74',seam:'918375',cream:'f4eee2',white:'faf9f5',book:'d3bfa0',
 marble:'f6eddb',soap:'c4c0b7',celadon:'97c6b4',ceramic:'f8f4e6',enamel:'e0dacb',brass:'b1884d',
 oxide:'3c3937',aluminium:'625e59',chrome:'9d9c98',steel:'999892',ink:'252423',black:'191a1b',
 readout:'b2dfca',smoke:'242a2f',recess:'111616',broth:'714e28',ochre:'9e6446',gray:'938f88',
 slate:'7e8281',honey:'aa8161',blue:'495255',teal:'426961',glass:'aacace',light:'fff1cc',mirror:'9cb2b6',screen:'172329',
 frost:'c4d3cd',trim:'bfb4a4',cap:'d4c7b7'
};
const materials=new Map(),geos=new Map(),groups=new Map();
const scene=new THREE.Scene();scene.name='Fourth Floor E | Left Bank Garden';
const P=48.775, u=1/P;
function mat(k){
  if(k?.isMaterial)return k;
  if(!colors[k]) throw Error('Unknown finish '+k);
  if(!materials.has(k)){
    const metal=['chrome','brass','ink','steel','mirror','aluminium','oxide'].includes(k);
    const m=new THREE.MeshStandardMaterial({color:'#'+colors[k],roughness:metal?.32:k==='glass'?.1:k==='ceramic'?.33:k.startsWith('wood')?.56:.84,metalness:metal?(k==='ink'?.38:.74):0});
    m.name=k;
    if(['glass','frost'].includes(k)){m.transparent=true;m.opacity=k==='glass'?.17:.49;m.depthWrite=false;}
    if(k.startsWith('wood')||k==='cedar')m.roughness=.44;
    if(k==='shoji'||k==='paper')m.side=THREE.DoubleSide;
    if(['gilt','copper'].includes(k)){m.metalness=.81;m.roughness=.34}
    if(['ebony','porcelain','metro'].includes(k))m.roughness=k==='ebony'?.18:.25;
    if(k==='walnut')m.roughness=.36;
    if(k==='clockface')m.roughness=.27;
    if(k==='bookLeather')m.roughness=.49;
    if(k==='velvet'||k==='powder')m.roughness=.72;
    if(k==='cane')m.roughness=.6;
    if(k==='cast'){m.roughness=.55;m.metalness=.41}
    if(k==='brass'){m.roughness=.41;m.metalness=.84;}
    if(k==='marble')m.roughness=.315;
    if(k==='celadon'||k==='jian')m.roughness=.21;
    if(k==='blackStone'||k==='shellStone'||k==='lacquer')m.roughness=k==='shellStone'?.31:.24;
    if(k==='bronze'){m.roughness=.38;m.metalness=.76}
    if(k==='bamboo')m.roughness=.48;
    if(k==='tiles')m.roughness=.49;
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
const edition='E',edges=makeEdges(edition,P);
function box(n,x,z,h,w,d,t,m,r=0,a=0){
 if(!(w>0&&d>0&&t>0))throw Error(n+' invalid dimensions');
 const surface=edges.slab(n,w,d,t,r);
 if(surface)return mesh(n,surface,m,x,z,h,a);
 r=edges.ease(n,w,d,t,m,r);
 // Break exposed millwork edges, leaving wall returns and door pivots exact.
 if(!r&&typeof m==='string'&&/^(wood|cedar|marble|lacquer)/.test(m)&&Math.max(w,d,t)>9&&Math.min(w,d,t)>.64)r=.115;
 r=Math.min(r,w*.48,d*.48,t*.48);
 const g=r>0?geo([w,d,t,r].join('_'),()=>mergeVertices(new RoundedBoxGeometry(w*u,t*u,d*u,r>1.45?3:r>.7?2:1,r*u),.000005)):geo('box',()=>new THREE.BoxGeometry());
 const o=mesh(n,g,m,x,z,h,a); if(!r)o.scale.set(w*u,t*u,d*u);
 // Project grain and weave at consistent world scales on boards and soft goods.
 if(['walnut','floral','cane','metro','stripe','velvet','powder','bamboo','damask','silk','cedar','tatami','sumi','earth','paper','shoji','wood','woodDark','woodLight','woodPanel','woodTop','marble','celadon','sofa','linen','rug','curtain','taupe','fabric'].includes(m) && Math.max(w,d,t)>5){
   const grain=m.startsWith('wood')||m==='cedar'||m==='bamboo'||m==='walnut',sz=grain?69:m==='metro'?36:m==='tatami'?24:m==='marble'?P*1.26:m==='cane'?22:m==='celadon'?P*.64:m==='rug'?24:32;
   const panel=m==='woodPanel'||n==='Bookmatched walnut door';
   const seed=grain?Math.abs(Math.round(x*7+z*13+h))%23:n.length%5;
   const key=[w,d,t,r,sz,seed,panel,grain].join(':');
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
     uv.setXY(i,q(axes[0])+off,q(axes[1])*(grain?1.55:1)+off);
    }
    return copy;
   });
 }
 return o;
}
function ball(n,x,z,h,w,d,t,m,a=0){let o=mesh(n,Math.max(w,d,t)>8?geo('large orb',()=>new THREE.SphereGeometry(.5,48,30)):Math.max(w,d,t)>1.6?geo('ball',()=>new THREE.SphereGeometry(.5,20,12)):geo('bead',()=>new THREE.SphereGeometry(.5,12,7)),m,x,z,h,a);o.scale.set(w*u,t*u,d*u);return o}
function cyl(n,x,z,h,r,t,m,top=r){
 const disk=top===r&&edges.slab(n,2*r,2*r,t,0,true);
 if(disk)return mesh(n,disk,m,x,z,h);

 // Run fibres lengthwise up a turned spindle. Caps keep their planar UVs.
 const count=r>13?96:r>4?64:r>1?28:r>.41?14:9,q=top/r;
 const grain=typeof m==='string'&&/^(wood|walnut|bamboo|cedar)/.test(m);
 const g=geo(['c',q,count,grain?r:0,grain?t:0].join(':'),()=>{
  const geo=new THREE.CylinderGeometry(q,1,1,count);
  if(grain){
   const uv=geo.attributes.uv;
   for(let i=0;i<=2*count+1;i++){
    const u=uv.getX(i),v=uv.getY(i);
    uv.setXY(i,v*t/65,u*2*Math.PI*r/37);
   }
  }
  return geo;
 });
 const o=mesh(n,g,m,x,z,h);o.scale.set(r*u,t*u,r*u);return o
}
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
architecture(api);
const parquet=groups.get('Floor').children.find(o=>o.name==='Porcelain');
const {position,uv}=parquet.geometry.attributes;
for(let i=0;i<position.count;i++)uv.setXY(i,position.getX(i)/2.12,position.getZ(i)/2.12);
parquet.name='Herringbone parquet';
joinery(api);rooms(api);
writeFileSync(new URL('layout.json',import.meta.url),JSON.stringify(coordinates,null,2)+'\n');
addCraft(api,craft);
separateFinishes(scene);
for(const [k,g] of groups)console.log(k,g.children.length);
let objs=0,tris=0;
scene.updateMatrixWorld();
scene.traverse(o=>{if(!o.isMesh)return;objs++;tris+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;
if(!o.matrixWorld.elements.every(Number.isFinite))throw Error(o.name);
 // A collapsed end of a sewn seam may have a zero-area fan of triangles.
 // Borrow the direction of a neighbouring vertex only at these poles.
 const normal=o.geometry.attributes.normal;
 if(normal)for(let i=0;i<normal.count;i++){
  const v=new THREE.Vector3().fromBufferAttribute(normal,i),length2=v.lengthSq();
  if(!Number.isFinite(length2))throw Error(o.name+' invalid normal');
  if(Math.abs(1-length2)<.0001)continue;
  if(!length2){
   for(let d=1;d<normal.count&&!v.lengthSq();d++)v.fromBufferAttribute(normal,(i+d)%normal.count);
   if(!v.lengthSq())throw Error(o.name+' degenerate geometry');
  }
  v.normalize();normal.setXYZ(i,v.x,v.y,v.z);
 }});
console.log({objs,tris,dimensions:new THREE.Box3().setFromObject(scene,true).getSize(new THREE.Vector3())});
globalThis.FileReader=class {readAsArrayBuffer(blob){blob.arrayBuffer().then(r=>{this.result=r;this.onloadend()})}};
const data=await new GLTFExporter().parseAsync(scene,{binary:true,trs:true,onlyVisible:false});
writeFileSync(new URL('../model.glb',import.meta.url),await finishResidence(finish(Buffer.from(data)),'E'));
// Merge independent static meshes before encoding for the web. Each hinged
// sash keeps its own parent so animation can use the original local axis.
if(process.argv.includes('--web')){
 const targets=[];
 scene.traverse(o=>{if(o.children.some(p=>p.isMesh))targets.push(o)});
 for(const parent of targets){
  const buckets=new Map();
  for(const o of parent.children){
   if(!o.isMesh||o.children.length||o.material.transparent||!o.geometry.index||o.name==='Herringbone parquet')continue;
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
 const {encode}=await import('../../fourth-floor-wabi/model/webmodel.mjs');
 await encode(await finishResidence(finish(Buffer.from(web)),'E',true),new URL('../',import.meta.url));
}
