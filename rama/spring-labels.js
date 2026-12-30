const names={
  camp:['阿尔法营地','Camp Alpha'],warning:['地球来电','A warning from Earth'],
  outposts:['四公里外的灯','Two distant lights'],watch:['午夜值守','Night watch'],
  shock:['来自海边的巨响','A crash from the sea'],sweep:['沿岸追光','Following the beam'],
  fracture:['冰盖断裂','The ice gives way'],door:['冰门升起','The ice door'],
  surge:['冰下涌浪','The surge'],pack:['迟来的春天','Spring at last'],
  gust:['又起风了','A stronger wind'],retreat:['最后离开平原','Last off the plain'],
  departure:['走向大扶梯','Back to the stairs'],treads:['攀回中轴','Climbing to the axis'],
  terrace:['环台','Terrace'],oxygen:['穿戴供氧装备','Oxygen stop'],muster:['清点人数','Roll call'],
  ladder:['阿尔法直梯','Alpha ladder']
};
export function springLabel(p,t){
  const {kind,time,optic}=p;
  if(p.light>0)return [t('罗摩，天亮了','Dawn on Rama'),t('第 1250 根横档','Rung 1,250')];
  let detail='';
  if(time<15)detail=t('诺顿船长 · 北平原','Captain Norton · North plain');
  else if(time<23)detail=t('预报风速可达 200 km/h','Winds up to 200 km/h forecast');
  else if(time>=41&&time<53)detail=t('探照灯 · 四分之一圈','Searchlight · Quarter turn');
  else if(time>=53&&time<96){
    detail=kind==='door'?t('冰板宽约 250 米','Slab width ≈ 250 m'):
      kind==='pack'?t('海面一周约 50.58 公里','50.58 km around'):t('柱面海','Cylindrical Sea');
    if(optic>1.3)detail+='　·　'+Math.round(optic)+'×';
  }else if(time>=122){
    const g='　·　'+p.gravity.toFixed(p.gravity<.1?3:2)+' g';
    detail=(kind==='ladder'?t('第 '+Math.floor(p.rung)+' 根','Rung '+Math.floor(p.rung)):
      t('距轴 ','To axis ')+Math.hypot(p.eye.y,p.eye.z).toFixed(2)+' km')+g;
  }
  return [t(...(names[kind]??names.treads)),detail];
}
