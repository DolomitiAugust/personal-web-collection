// The north face of the cross-wall is at z=314.1. Face the bench away from
// the lounge; keep the hinge and the full sweep of door 28D8 to its west.
export const entryBlocks=[[777,302.35,51.6,23.3],[839.1,304.6,72.2,18.8]];

export function arrival({group,box,rod,mesh,THREE:T,P},bouquet) {
  group('Entry');
  const oak='woodPanel', edge='oxide';
  // A deep seat, with no protruding pulls. The lower rack is open on the
  // approach side so everyday shoes can be taken off without opening a door.
  box('Entry wall lining',777,313,58.4,51.6,2,116.8,'woodDark',.09);
  for(let i=0;i<28;i++)
    box('Ribbed oak',752.16+i*1.84,311.61,65.9,1.68,.9,95.2,oak,.14);
  for(const x of [752.1,801.9])
    box('Bench return',x,302.33,9.12,1.62,23,18.24,oak,.16);
  for(const z of [296,307.2])
    box('Shoe rack bearer',777,z,2.47,48.4,1.22,1.32,edge,.12);
  for(let i=0;i<7;i++)
    box('Open oak shoe slat',777,294.15+2.49*i,3.55,48.41,2.03,.84,'woodTop',.15);
  box('Bench apron',777,301.1,17.12,49.45,20.6,2.26,oak,.23);
  box('Edge welt',777,301.08,18.57,51.13,20.65,.65,'cushion',.31);
  box('Saddle cushion',777,301.08,20.62,51.4,20.74,3.93,'taupe',1.49);
  for(const [x,h] of [[762,81],[777,67],[792,81]]){
    rod('Coat peg',[x,311.34,h],[x,308.1,h],.58,edge);
    rod('Turned peg cap',[x,308.1,h],[x,307.6,h],1.74,'brass');
    rod('Leather peg face',[x,307.61,h],[x,307.5,h],1.49,'cushion');
  }
  box('Entry cornice',777,307.4,114.6,51.68,12.83,2,oak,.13);
  box('Opal strip over hooks',777,305,113.51,47.7,.78,.22,'light',.08);
  box('Low light channel',777,295.2,15.9,46,.64,.23,'light',.07);

  // Floating valet and a flush cabinet. Low shoes store on the level shelves.
  box('Stone back',822.15,313.02,58.45,38.36,1.76,116.9,'marble',.09);
  box('Drawer body',822.14,304.86,40.48,38.23,15.42,8.22,oak,.26);
  box('Drawer finger recess',822.14,296.86,40.34,37.6,.57,7.98,edge,.09);
  box('Valet drawer',822.14,296.16,39.83,37.48,1.02,6.77,oak,.17);
  box('Valet slab',822.14,304.57,45.2,38.32,18.32,1.31,'marble',.24);
  // Two solid profiles give the mirror a consistent thin metal edge in orbit.
  for(const [r,z,finish] of [[13.72,311.56,'brass'],[13.29,311.13,'mirror']]){
    const path=new T.Shape();
    path.absarc(0,11/P,r/P,0,Math.PI);
    path.absarc(0,-11/P,r/P,Math.PI,Math.PI*2);
    path.closePath();
    const profile=new T.ExtrudeGeometry(path,{depth:.34/P,bevelEnabled:false,curveSegments:28});
    profile.clearGroups();
    mesh('Capsule mirror',profile,finish,822.1,z,79.3,Math.PI);
  }
  // Small lathed dish with an actual recessed centre and a pair of keys.
  const profile=[[0,45.86],[3.39,45.86],[4.54,46.63],[4.75,47.32],[4.48,47.43],[3.95,46.93],[3,46.39],[0,46.39]];
  mesh('Valet bowl',new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r/P,h/P)),48),'celadon',815,302,0);
  mesh('Key ring',new T.TorusGeometry(1.17/P,.088/P,7,28),'brass',815,302,46.5).rotation.x=Math.PI/2;
  for(const s of [-1,1]){
    box('Key stem',815+s*1.78,302+s*.48,46.52,2,.37,.19,'brass',.08,.2);
    box('Key tooth',815+s*2.6,302+s*.73,46.52,.3,.7,.19,'brass',.08);
  }
  bouquet(831.1,304.5,45.87,.76);
  box('Tower recessed base',858.37,305.9,2.27,31.5,14.9,4.54,edge,.11);
  box('Shoe cabinet carcass',858.37,305.48,60.75,33.63,16.96,112.43,oak,.13);
  for(const s of [-1,1]){
    box('Full length shoe cabinet front',858.37+s*8.48,296.18,60.7,16.62,1.37,112.18,oak,.11);
    box('Edge pull',858.37+s*.71,295.37,49,.48,.48,25.3,edge,.064);
  }
}
