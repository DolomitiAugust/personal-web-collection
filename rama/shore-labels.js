const labels={
  party:['劳拉的考察队','Laura’s party'],plain:['走向柱面海','Towards the sea'],
  approach:['北岸断崖','Northern cliff'],shadow:['冰上的巨影','Shadows on ice'],
  curve:['弯向天空的海','A sea overhead'],beacon:['移动探照灯','The sweeping beam'],
  scope:['纽约岛','New York'],east:['沿崖向东','East along the cliff'],
  ledge:['崖壁上的窄梯','A stair on the wall'],lip:['踏上窄梯','On the ledge'],
  stair:['沿崖下降','Descending'],pivot:['冰面的边缘','At ice level'],
  boot:['第一步','First steps'],onIce:['柱面海','Cylindrical Sea'],
  kneel:['俯身观察','Examining the ice'],chip:['凿开冰层','Chipping the ice'],
  collect:['夹取冰样','Collecting a sample'],vial:['样品瓶','The vial'],stand:['离开冰面','Leaving the ice'],
  return:['回到梯脚','Back to the steps'],climb:['攀回崖顶','The climb back'],
  rejoin:['会合','Together again'],breeze:['返程','Homeward']
};
export function shoreLabel(p,t){
  const {kind,x,step,time,optic}=p;
  const title=time>=214?t('第一缕风','The first breeze'):t(...labels[kind]);
  const measure=time<44?t('距北岸 ','To shore ')+(x< -1000?(-x/1000).toFixed(1)+' km':Math.round(-x)+' m'):
    time<59?t('北崖 50 米 · 南崖 500 米','Cliffs N 50 m · S 500 m'):
    time<67?t('周长 50.58 公里','50.58 km around'):
    time<88?t('最近的岛墙约 3.5 公里','Nearest wall ≈ 3.5 km'):
    time<111?t('梯宽 1.6 米','1.6 m wide'):
    kind==='stair'||kind==='climb'?minStep(step)+' / 250　·　'+Math.round(p.drop)+' m':
    time<187?t('距轴 8.05 公里','8.05 km from axis'):time<214?t('北平原','Northern plain'):'';
  return [title,measure+(optic>1.4?'　·　'+Math.round(optic*2)/2+'×':'')];
}
const minStep=n=>Math.min(250,Math.floor(n)+1);
