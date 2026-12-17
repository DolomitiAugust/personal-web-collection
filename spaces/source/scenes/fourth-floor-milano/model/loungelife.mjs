import {tableware} from './objects.mjs';

// Two individual still lifes follow the heights of the new nesting tables.
export function loungelife(api){
  const {group,box,cyl,rod,THREE:T,P,mesh}=api;
  group('WestLounge');
  function volume(x,z,angle,h,w,d,t,cloth){
    const pt=(u,v,y)=>[x+u*Math.cos(angle)-v*Math.sin(angle),z+u*Math.sin(angle)+v*Math.cos(angle),y];
    const panel=(n,u,v,y,W,D,H,m,r=.034)=>box(n,...pt(u,v,y),W,D,H,m,r,angle);
    for(const y of [h+.076,h+t-.076])panel('Buckram',0,0,y,w,d,.152,cloth);
    panel('Paper block',.03,0,h+t/2,w-.46,d-.51,t-.304,'cream');
    panel('Rounded spine',-w/2+.145,0,h+t/2,.29,d,t,cloth,.145);
    for(let i=0;i<3;i++)panel('Foil title',-2.12,-d*.272+.48*i,h+t+.013,
      5.83-i*.35,.23,.026,'cream');
    panel('Blind tooling',0,d*.19,h+t+.019,w*.74,d*.38,.038,'ochre');
    cyl('Stamped copper sun',...pt(1,d*.19,h+t+.056),1.54,.044,'brass');
  }
  volume(367,393,.18,16.18,15.81,18.23,1.61,'linen');
  volume(366,393,.046,17.79,14.1,16.92,1.46,'ink');
  const guide=(u,v,y)=>[367+u*Math.cos(.12)-v*Math.sin(.12),395+u*Math.sin(.12)+v*Math.cos(.12),y];
  for(const s of [-1,1]){
    const ring=new T.TorusGeometry(1.23/P,.061/P,7,40);
    ring.scale(1,.86,1);ring.rotateX(-Math.PI/2);
    mesh('Round spectacle frame',ring,'brass',...guide(s*1.57,0,19.76),.12);
    rod('Temple',guide(s*2.86,0,19.76),guide(-s*1.91,.53,19.36),.069,'ink');
    rod('Acetate ear tip',guide(-s*1.91,.53,19.36),guide(-s*2.39,.85,19.36),.112,'ink');
  }
  rod('Bridge',guide(-.42,0,19.76),guide(.42,0,19.76),.062,'brass');
  const frame={p:(u,v,h)=>[386+u,365+v,h]};
  tableware(api).cup(frame,0,22.59,'cream',1.02);
  const remote=(u,v,h,w,d,t,m,r)=>box('Media remote',380.4+u,396+v,h,w,d,t,m,r);
  remote(0,0,16.51,2.74,9.22,.66,'oxide',.31);
  remote(0,0,16.85,2.56,8.9,.18,'ink',.08);
  cyl('Shuttle dial',380.4,394,16.99,.89,.19,'steel');
  cyl('Recessed button',380.4,394,17.08,.54,.11,'ink');
  for(const side of [-1,1])for(let j=0;j<4;j++)
    remote(.57*side,.11+j*.96,17.03,.68,.49,.18,'gray',.081);
}
