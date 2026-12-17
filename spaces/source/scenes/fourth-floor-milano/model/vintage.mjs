// Rolled rims, turned columns and spun reflectors are separate from the diffusers.
function turn(api,x,z,y,s=1){
 const {THREE:T,P,mesh}=api;
 return (name,m,profile,grain=false)=>{
   const section=profile.map(([r,h])=>new T.Vector2(s*r/P,s*h/P));
   const g=new T.LatheGeometry(section,80);
   if(grain){
    const {position:p,uv}=g.attributes;
    for(let i=0;i<p.count;i++)uv.setXY(i,.52+p.getX(i)*P/63,.39+(p.getZ(i)+p.getY(i)*.21)*P/63);
   }
   return mesh(name,g,m,x,z,y);
 };
}

export function mushroom(api,x,z,y,s=1,green=false){
 const {mat,rod,ball}=api,spin=turn(api,x,z,y,s);
 const shell=mat('enamel').clone();
 shell.name=green?'Bottle green enamel':'Milk glass';
 shell.color.set(green?'#455746':'#f0dfbc');
 if(!green){shell.emissive.set('#ffcf89');shell.emissiveIntensity=.28;}
 shell.roughness=green?.235:.31;
 spin('Chrome foot','chrome',[[0,0],[5.27,0],[5.55,.13],[5.55,.32],[5.46,.51],[0,.52]]);
 spin('Trumpet foot',shell,[[0,.45],[5.46,.45],[5.43,.59],[5.21,.82],[4.81,1.03],
   [4.34,1.35],[3.89,1.82],[3.55,2.44],[3.18,3.58],[2.82,5.3],[2.31,9.73],[2.24,10.52],[0,10.56]]);
 spin('Socket collar','brass',[[0,10.48],[2.27,10.48],[2.28,10.93],[2.12,11.15],[1.88,11.34],[1.88,13.76],[0,13.76]]);
 const shield=[[9.67,12.1],[9.82,12.16],[9.89,12.39],[9.83,13],[9.69,13.87],[9.35,14.97],
   [8.75,16.1],[7.86,17.22],[6.74,18.19],[5.51,18.92],[4.22,19.43],[2.88,19.74],[1.35,19.93],[0,19.98]];
 spin('Mushroom shade',shell,shield);
 spin('Diffusing liner','light',[[1.87,13.42],[5.42,13.23],[8.24,12.6],[9.71,12.12]]);
 spin('Slim brass lip','brass',[[9.6,12.2],[9.64,12.04],[9.77,12.02],[9.84,12.13],[9.8,12.23]]);
 const p=h=>[x+s*5.21,z+s*2.45,y+s*h];
 rod('Pull chain',p(13.18),p(6.1),.043*s,'brass');
 ball('Pull chain weight',...p(6.1),.78*s,.78*s,1.33*s,'brass');
}

export function tripod(api,x,z){
 const spin=turn(api,x,z,0);
 spin('Tray with raised rim','wood',[[0,21.14],[10.8,21.14],[11.97,21.51],[12.61,22.05],
   [12.91,22.61],[12.97,23.41],[12.84,23.84],[12.57,24.04],[12.08,24.01],[11.65,23.61],[11.15,23.5],[0,23.5]],true);
 spin('Tray edge inlay','brass',[[12.89,22.68],[12.98,22.76],[13,22.94],[12.91,23.06]]);
 spin('Turned hub','woodDark',[[0,18.42],[5.43,18.42],[6.71,19.21],[7.14,21.36],[0,21.36]],true);
 for(let i=0;i<3;i++){
  const a=i*Math.PI*2/3+.41,c=Math.cos(a),d=Math.sin(a);
  const p=(r,h)=>[x+c*r,z+d*r,h];
  const leg=api.cyl('Splayed side table leg',...p(7.72,10.44),.79,18.75,'wood',1.54);
  leg.quaternion.setFromUnitVectors(new api.THREE.Vector3(0,1,0),new api.THREE.Vector3(-c*5.1,18,-d*5.1).normalize());
  api.rod('Brass socket',p(10.65,.22),p(10.21,1.79),.833,'brass');
 }
 mushroom(api,x,z,23.5);
}

// Retain the architecture entry point and switched lighting group.
export function saucerPendant(api,x,z){
 const spin=turn(api,x,z,0);
 spin('Brushed ceiling plate','oxide',[[0,134.41],[8.1,134.41],[8.38,134.65],[8.38,135.57],[0,135.57]]);
 for(const [u,v,h,r] of [[-2.8,-17,87.2,9.2],[2,.35,82.1,11.15],[-1.5,17.4,93.12,7.81]]){
   const a=x+u,b=z+v;
   api.rod('Tension cord',[a,b,h+6],[a,b,134.91],.085,'oxide');
   api.cyl('Ceiling ferrule',a,b,135.04,.73,1,'brass');
   api.cyl('Pendant stem',a,b,h+5.53,.55,4.21,'brass');
   const shape=turn(api,a,b,h);
   shape('Spun graphite disc','oxide',[[0,3.77],[r*.9,3.77],[r,3.86],[r,4.14],[r*.8,4.49],[1.22,5.11],[0,5.11]]);
   shape('Polished rim','brass',[[r-.1,3.7],[r+.03,3.78],[r+.03,3.99],[r-.05,4.05]]);
   api.ball('Opaline lens',a,b,h+2.17,1.42*r,1.42*r,4.32,'light');
 }
}
