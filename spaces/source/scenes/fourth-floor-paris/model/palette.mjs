// Worn metal and stone are not evenly polished. Align their gloss with the
// same pigment boundaries, including the tight satellite veins in the marble.
import {makeSurface} from '../../fourth-floor-milano/model/surface-kit.mjs';
const {sin,cos,exp,abs,round,max,min,PI}=Math,tau=2*PI;
const stripe=t=>abs(t-round(t));
const sat=x=>min(1,max(0,x));

export function leftBank(add,g){
 const finish=(name,targets,size,normal,roughness,seed,sample)=>
  makeSurface(add,g,{name,targets,size,normal,roughness,seed,sample});

 finish('Breche violette',['marble'],768,.24,.45,1388,(u,v,N)=>{
   const cloud=N(u,v,4)+.46*N(u,v,11)+.17*N(u,v,28)+.082*N(u,v,65);
   const m=u+v*2+.61*cloud+.14*sin(tau*v)+.016*N(u,v,97);
   const line=stripe(m), inclusion=stripe(u+3*v-.53*cloud);
   const hair=stripe(m+.033+.052*N(u,v,10));
   const wash=exp(-line*19)*(.45+.44*N(u,v,13));
   const grey=wash+exp(-line*158)*.68+exp(-hair*162)*.48;
   const ochre=exp(-inclusion*118)*(.36+.5*N(u,v,7));
   const calcite=N(u,v,79)+.46*N(u,v,198);
   const c=245+cloud*22+calcite*10-grey*87-ochre*52;
   return [c-grey*3+ochre*17,c-grey*8,c+grey*5-ochre*29,
     .5+.07*cloud+.025*calcite-.148*grey-.052*ochre,148+38*cloud+74*grey+41*ochre+15*calcite];
 });

 // Alternating flecks sit on top of wider changes in nap direction.
 finish('Lyon silk velvet',['velvet','wine','powder','rose'],384,.56,.89,1894,(u,v,N)=>{
   const stroke=N(u,v,8,4)+.47*N(u,v,26,9);
   const fold=v+.036*stroke+.006*sin(3*tau*u);
   const nap=N(u,fold,39,17)+.48*N(u,fold,85,30);
   const tuft=N(u,fold,179,83),pick=N(u,v,218);
   const c=231+stroke*26+nap*30+tuft*21+pick*17;
   return [c+4,c,c+2,.52+.11*stroke+.16*nap+.29*tuft+.18*pick,
     198+56*stroke-47*nap+29*tuft+17*pick];
 });

 finish('Ormolu',['gilt','brass','bronze'],320,.34,.58,1778,(u,v,N)=>{
   const cloud=N(u,v,5,8)+.58*N(u,v,14)+.41*N(u,v,39);
   const patina=sat((cloud-.085)*3.4);
   const burnish=N(u,v,7,105),pit=sat((N(u,v,157)-.27)*7)*(.23+patina);
   const c=242+12*cloud+burnish*23-patina*43-53*pit;
   return [c+4-22*patina,c+3*patina,c-5+10*patina,
     .52+.064*burnish-.14*patina-.27*pit,137+89*patina-32*burnish+42*pit,252-74*patina-36*pit];
 });
 // Chalk suspended in the moulding ground, with a few air holes where the
 // plaster met the mould. Keep the relief below the scale of the carved bead.
 finish('Gesso',['ivory','wallEdge'],256,.31,.87,43,(u,v,N)=>{
   const bloom=N(u,v,7)+.53*N(u,v,18);
   const chalk=N(u,v,114),pin=sat((chalk-.33)*9);
   const k=249+12*bloom+9*chalk-19*pin;
   return [k+1,k,k-1,.49+.095*bloom+.105*chalk-.19*pin,219+18*bloom+23*chalk+18*pin];
 });
 finish('Lime distemper',['wall'],384,.43,.98,1870,(u,v,N)=>{
   const sweep=N(u,v,7,4)+.39*N(u,v,11,9);
   const fines=N(u,v,161),lime=N(u+.033*sweep,v,32,8);
   const k=241+22*sweep+12*lime+21*fines;
   return [k,k-1,k-2,.5+.17*sweep+.12*lime+.14*fines,218+32*sweep+20*fines];
 });
}

// Powder blue also appears on china and cabinetry. Give these pieces their
// own material before merging by UUID so they never inherit the velvet nap.
export function separateFinishes(scene){
 const variants=new Map();
 scene.traverse(o=>{
   if(!o.isMesh||!['wine','rose','powder'].includes(o.material.name))return;
   if(/pillow|welt|tuft|embroidered|throw|selvedge|ribbon|rolled binding|piping|cushion|padded|covered button|silk|cord|rolled end|upholstered|dobby|towels|napkin|felt/i.test(o.name))return;
   const glaze=/potiche|porcelain|border|rim|flacon|parfum|blue band|glaze|confit jar|lozenge|enamel/i.test(o.name);
   const key=o.material.name+(glaze?'-glaze':'-solid');
   if(!variants.has(key)){
     const mat=o.material.clone();
     mat.name=key;
     mat.roughness=glaze?.21:.54;
     variants.set(key,mat);
   }
   o.material=variants.get(key);
 });
}
