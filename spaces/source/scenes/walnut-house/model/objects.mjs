import {softGoods} from './upholstery.mjs';
export function tableware(api){
 const {THREE:T,mesh,P}=api;
 const {tube}=softGoods(api);
 const wheel=(n,x,z,h,m,profile,scale=1)=>{
   let points=profile.map(([r,y])=>new T.Vector2(r*scale/P,y*scale/P));
   return mesh(n,new T.LatheGeometry(points,48),m,x,z,h);
 };
 function cup(f,a,h,m='ceramic',scale=1){
   const q=(n,y,material,points)=>wheel(n,...f.p(0,0,h+y*scale),material,points,scale);
   q('Porcelain saucer',0,'ceramic',[[0,.08],[2,.08],[2,0],[2.19,0],[2.26,.12],[3,.2],[3.55,.35],[4.42,.61],[4.54,.72],[4.5,.81],[4.42,.84],[3.54,.57],[3.1,.46],[2.25,.32],[0,.3]]);
   q('Hand thrown cup',.3,m,[[0,.06],[1.18,.06],[1.2,0],[1.41,0],[1.48,.22],[1.81,.58],[2.09,1.08],[2.33,1.8],[2.52,2.9],[2.56,3.66],[2.6,3.85],[2.54,3.9],[2.46,3.9],[2.4,3.82],[2.37,3.11],[2.31,2.64],[2.18,1.93],[1.95,1.2],[1.55,.64],[1.15,.43],[0,.43]]);
   q('Brewed espresso',.3,'coffee',[[0,2.95],[2.37,2.95],[2.38,3.23],[2.32,3.14],[2.16,3.1],[0,3.09]]);
   q('Crema',.3,'caramel',[[2.32,3.16],[2.15,3.11],[1.95,3.102]]);
   tube(f,a,[[2.37,3.44],[3.45,3.51],[3.93,3.21],[4,2.65],[3.61,1.98],[2.03,1.33]].map(([x,y])=>[x*scale,0,h+y*scale]),.215*scale,m,'Porcelain loop');
 }
 return {wheel,cup};
}
